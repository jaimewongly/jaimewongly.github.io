// Teeny Golf: the world map, playing a hole, saves, the caddie and the cards.
(() => {
  'use strict';
  const PHY = window.TG_PHYS, PH = PHY.PH, ART = window.ART, SND = window.SND;
  const $ = (id) => document.getElementById(id);
  const CW = 360, CH = 600, TAU = Math.PI * 2;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);
  const MANUAL = params.has('rec');             // test hook: frames are stepped by hand
  const AIM = { MAX_PX: 150, DEAD_PX: 14 };
  const SKIP_AFTER = 3;                          // an optional Skip hole shows from par + 3 (never forced)
  const GRACE = 1200;   // ms: taps and keys are ignored this long, so the finishing putt never skips the show

  // ---------- the worlds on the map (Clock world first; the Bakery is world 10) ----------
  // sign art and spots come from the artist's manifest (img/manifest.json: worldOrder + mapPositions)
  const MAP = [
    { id: 'clock', sign: 'clock', name: 'Cuckoo Workshop' }, { id: 'train', sign: 'train', name: 'Train station' },
    { id: 'choc', sign: 'chocolate', name: 'Chocolate box' }, { id: 'castle', sign: 'castle', name: 'Castle' },
    { id: 'tree', sign: 'treetop', name: 'Treetop' }, { id: 'space', sign: 'space', name: 'Space and the moon' },
    { id: 'tea', sign: 'tea', name: 'Tea party' }, { id: 'harbour', sign: 'harbour', name: 'Harbour' }, { id: 'fair', sign: 'carousel', name: 'Carousel' },
    { id: 'bakery', sign: 'bakery', name: 'Bakery' },
    // worlds 11 to 18 add themselves (js/worlds/<id>.js sets order and mapName)
    ...Object.values(window.TG_WORLDS || {}).filter((w) => w.order > 10).sort((a, b) => a.order - b.order).map((w) => ({ id: w.id, sign: w.sign || w.id, name: w.mapName || w.name })),
  ];
  // the first ten spots match the map art; past ten, provisional spots carry on the zigzag until the 18-spot map lands
  const MAP_POS = [[92, 96], [214, 150], [116, 232], [250, 290], [104, 356], [236, 428], [96, 494], [226, 560], [130, 632], [240, 706],
    [112, 776], [246, 846], [104, 918], [236, 990], [110, 1062], [244, 1132], [108, 1204], [226, 1276], [112, 1348], [236, 1420], [112, 1492], [236, 1564]];   // the 22-spot map art
  const MAP_H = 1648;   // img/ui/world-map.svg is 360 x 1648
  const O = '#7a4e32';

  // ---------- saves (a damaged save never stops the game loading) ----------
  const KEY = 'teeny-golf.v1';
  let SAVE = {};
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s && typeof s === 'object' && !Array.isArray(s)) SAVE = s; } catch (e) { SAVE = {}; }
  if (!SAVE.worlds || typeof SAVE.worlds !== 'object') SAVE.worlds = {};
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { /* private mode: play on */ } };
  function wsave(id) {
    let w = SAVE.worlds[id];
    const n = (window.TG_WORLDS[id] || { holes: [] }).holes.length;
    if (!w || typeof w !== 'object') w = SAVE.worlds[id] = {};
    if (!Array.isArray(w.scores)) w.scores = [];
    w.scores = w.scores.slice(0, n).map((v) => (Number.isFinite(v) && v > 0 ? Math.round(v) : null));
    if (!Number.isInteger(w.at) || w.at < 0 || w.at > n) w.at = 0;
    if (!Number.isFinite(w.best)) w.best = null;
    if (w.cur && !(Number.isInteger(w.cur.hole) && Number.isFinite(w.cur.x) && Number.isFinite(w.cur.y) && Number.isInteger(w.cur.strokes))) w.cur = null;
    // each hole's own best (w.hb[i]; a 1 is that hole's ace), from rounds and single-hole practice alike.
    // A save from before hole records starts from the scores of the round it holds.
    if (!Array.isArray(w.hb)) w.hb = w.scores.slice();
    w.hb = Array.from({ length: n }, (_, i) => (Number.isFinite(w.hb[i]) && w.hb[i] > 0 ? Math.round(w.hb[i]) : null));
    return w;
  }

  // ---------- state ----------
  const S = {
    world: null, wid: null, hi: 0, h: null, ball: null, t: 0, strokes: 0,
    phase: 'ready',    // ready | roll | sinking | card
    aim: null, trail: [], fx: [], sinkT: 0, flagHop: 0, rollT: 0, from: null,
  };
  const prepped = {};
  function hole(wid, i) {
    const key = wid + i;
    if (!prepped[key]) {
      const h = JSON.parse(JSON.stringify(window.TG_WORLDS[wid].holes[i]));
      // space: the rocket standing beside the cup is solid, on the side away from the caddie (as kit-art places it)
      if (wid === 'space') {
        const xs = h.course.map((p) => p[0]), sd = Math.max(...xs) - h.cup[0] < 52 ? -1 : 1;
        h.bumpers = (h.bumpers || []).concat([{ x: h.cup[0] - sd * 34, y: h.cup[1] - 2, r: 11, kind: 'rocket', feel: 'firm', hide: true }]);
      }
      prepped[key] = PHY.prep(h);
    }
    return prepped[key];
  }

  // ---------- faces from the Dress-Up Closet (falls back to a plain cream circle) ----------
  let VISIT = null;
  function loadVisit() {
    return new Promise((res) => {
      if (window.COZY_VISIT) return res(window.COZY_VISIT);
      const s = document.createElement('script'); s.src = '../dress-up/js/visit.js';
      s.onload = () => (window.COZY_VISIT ? window.COZY_VISIT.ready.then(() => res(window.COZY_VISIT), () => res(null)) : res(null));
      s.onerror = () => res(null);
      document.head.appendChild(s);
    });
  }
  // Capy's Teeny Golf look: a golf ball in place of the yuzu (placeholder until the artist's version lands)
  const GOLF_BALL = '<g class="tg-ball"><circle cx="100" cy="30" r="17" fill="#fffaf3" stroke="#7a4e32" stroke-width="4"/>' +
    '<circle cx="94" cy="25" r="2.4" fill="#e6d9c4"/><circle cx="104" cy="24" r="2.4" fill="#e6d9c4"/><circle cx="99" cy="33" r="2.4" fill="#e6d9c4"/><circle cx="108" cy="32" r="2.4" fill="#e6d9c4"/><circle cx="91" cy="34" r="2.4" fill="#e6d9c4"/></g>';
  const HAT = '<g transform="translate(104 46)"><circle r="17" fill="#fffaf2"/><path d="M-15.6 6.6A17 17 0 0 0 15.6 6.6A21 21 0 0 1 -15.6 6.6Z" fill="#e6ddd0"/><circle r="17" fill="none" stroke="#7a4e32" stroke-width="3.6"/>' +
    [[-6, -6], [2, -9], [8, -3], [-2, -1], [5, 4], [-8, 2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#d9cfc0"/>`).join('') + '</g>';
  // Space world: Capy wears a little ringed planet instead (Jaime's idea); placeholder until the artist's version
  const PLANET = '<g transform="translate(104 44) rotate(-14)"><ellipse rx="27" ry="8" fill="none" stroke="#7a4e32" stroke-width="7"/><ellipse rx="27" ry="8" fill="none" stroke="#f6d36b" stroke-width="3.4"/>' +
    '<circle r="16" fill="#8fc8ee" stroke="#7a4e32" stroke-width="3.6"/><path d="M-12-6q10 4 22-2M-14 4q12 5 27-1" fill="none" stroke="#6aa9d8" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M-27 0A27 8 0 0 0 27 0" fill="none" stroke="#7a4e32" stroke-width="7"/><path d="M-27 0A27 8 0 0 0 27 0" fill="none" stroke="#f6d36b" stroke-width="3.4"/></g>';
  function withHat(svg, hat) {
    if (!svg || !hat) return svg;
    const piece = hat === 'planet' ? PLANET : HAT;
    const key = '<g transform="translate(110 50) rotate(10) scale(1.05)">', a = svg.indexOf(key);
    if (a >= 0) { const b = svg.indexOf('</g>', a) + 4; return svg.slice(0, a) + piece + svg.slice(b); }   // the yuzu, swapped
    return svg.replace(/<\/svg>\s*$/, (hat === 'planet' ? PLANET : GOLF_BALL) + '</svg>');             // fallback: sits on top
  }
  async function face(el, id, hat) {
    if (!VISIT) return;
    let svg = VISIT.drawFriend(id);
    if (!svg) return;
    if (hat) svg = withHat(svg, hat === true ? 'golf' : hat);
    let vb = null;
    try { vb = await VISIT.portrait(id, svg); } catch (e) { vb = VISIT.faceBox(id); }
    if (vb) svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${vb}"`);
    el.innerHTML = svg;
  }
  const soloCapy = () => !!S.world && (S.world.caddie || 'mabel') === 'capy';
  // the artists' baked faces show at once (and stay if the Closet can't load), so a face circle is never empty
  function bakedFaces() {
    const solo = soloCapy(), cad = S.world.caddie || 'mabel', P = (window.KIT_PIECES || {})[S.wid];
    const capySrc = solo ? 'img/space/capy-space-face.svg' : 'img/cast/capy-face.svg';
    const cadSrc = P && P['cad-face'] ? 'img/' + P['cad-face'][0] : 'img/cast/' + cad + '-face.svg';
    const img = (src) => `<img src="${src}?v=tg94" alt="" style="width:100%;height:100%;display:block">`;
    if (!$('capyFace').firstChild) $('capyFace').innerHTML = img(capySrc);
    if (!solo && !$('caddieFace').firstChild) $('caddieFace').innerHTML = img(cadSrc);
  }
  function faces() {
    face($('capyFace'), 'capy', soloCapy() ? (S.world.caddieHat || 'planet') : 'golf');
    // a world that dresses its caddie (Hazel's Leaf in Treetop, Luigi's goggles in Blimp Skyport, Snowball's bell in Greenhouse Garden) keeps the world's
    // own face drawing: the Closet's live drawing would show her without it
    if (!soloCapy() && !S.world.caddieLook) face($('caddieFace'), S.world.caddie || 'mabel', S.world.caddieHat || false);
  }

  // ---------- the header ornament: a little cuckoo house whose bird pops out on a sink ----------
  $('orn').innerHTML = `<img src="img/clock/header-cuckoo-house.svg?v=tg94" alt="">
    <svg viewBox="0 0 36 40" aria-hidden="true"><g class="orn-bird"><circle cx="18" cy="14" r="5.2" fill="#c99560" stroke="${O}" stroke-width="1.6"/><path d="M16.6 14.6 18 16.8l1.4-2.2Z" fill="#ffad5c" stroke="${O}" stroke-width="1"/><ellipse cx="16" cy="12.6" rx=".9" ry="1.4" fill="${O}"/><ellipse cx="20" cy="12.6" rx=".9" ry="1.4" fill="${O}"/></g></svg>`;
  // the header's little ornament: the cuckoo house, or each world's own (train signal, chocolate, acorn...)
  const ORN_HOME = $('orn').innerHTML;
  function setOrn(W) {
    const src = W && W.header;
    $('orn').innerHTML = src ? `<img src="${src}?v=tg94" alt="">` : ORN_HOME;
    const home = 'img/clock/header-cuckoo-house.svg?v=tg94', card = document.querySelector('.card-house');
    const im = $('orn').querySelector('img');   // a world whose ornament isn't drawn yet keeps the cuckoo house
    if (im) im.onerror = () => { im.onerror = null; im.src = home; };
    card.onerror = () => { card.onerror = null; card.src = home; };
    card.src = src ? src + '?v=tg94' : home;
  }
  function ornPop() { const o = $('orn'); o.classList.remove('orn-pop'); void o.offsetWidth; if (!REDUCED) o.classList.add('orn-pop'); }

  // ---------- canvas ----------
  const cv = $('cv'), ctx = cv.getContext('2d');
  const layer = document.createElement('canvas'), lctx = layer.getContext('2d');
  let scale = 1, dpr = 1, VIEW = [0, 0, 360, 600];
  // the part of the 360 x 600 board to show: the course with room for its rails and the caddie's flag
  const SHORT = () => (innerHeight >= innerWidth ? innerHeight <= 700 : innerHeight <= 540);
  // decor that belongs in the picture even when cropped (the castle windows, the harbour lighthouse and its beam)
  const KEEP = { window: [30, 160], lighthouse: [30, 100], 'lighthouse-top': [20, 20] };
  function viewOf(h) {
    if (!SHORT()) return [0, 0, CW, CH];   // normal phones and iPad: the whole board with all its decor
    const xs = h.course.map((p) => p[0]), ys = h.course.map((p) => p[1]), M = 16, d = h.decor || {};
    for (const pr of [...(d.props || []), ...(d.back || [])]) {
      const k = KEEP[pr.k]; if (!k) continue; const sc = pr.s || 1;
      xs.push(pr.x - k[0] * sc, pr.x + k[0] * sc); ys.push(pr.y - k[1] * sc, pr.y);
    }
    if (d.beam) { xs.push(d.beam.x - 22, d.beam.x + 22); ys.push(d.beam.y - 22, d.beam.y + 22); }
    const x0 = Math.max(0, Math.min(...xs) - M), x1 = Math.min(CW, Math.max(...xs) + M);
    const y0 = Math.max(0, Math.min(...ys, h.cup[1] - 52) - M), y1 = Math.min(CH, Math.max(...ys) + M);
    return [x0, y0, x1 - x0, y1 - y0];
  }
  const px = (n) => n / scale;
  function resize() {
    const st = $('stage');
    if ($('play').hidden || !S.h) return;
    const w = st.clientWidth, hgt = st.clientHeight;
    VIEW = viewOf(S.h);   // only the hole and its rails, so the course fills the stage on small screens
    scale = Math.max(0.3, Math.min(w / VIEW[2], hgt / VIEW[3]));
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.style.width = VIEW[2] * scale + 'px'; cv.style.height = VIEW[3] * scale + 'px';
    cv.width = layer.width = Math.round(VIEW[2] * scale * dpr); cv.height = layer.height = Math.round(VIEW[3] * scale * dpr);
    lctx.setTransform(scale * dpr, 0, 0, scale * dpr, -VIEW[0] * scale * dpr, -VIEW[1] * scale * dpr);
    lctx.clearRect(0, 0, CW, CH);
    ART.drawStatic(lctx, S.h, px);
    draw();
  }
  window.addEventListener('resize', resize);

  function draw() {
    if (!S.h) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (S.wid !== 'clock' && window.KIT_ART && KIT_ART.waiting(S.wid)) return;   // art still arriving: a moment of plain wall
    ctx.drawImage(layer, 0, 0);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, -VIEW[0] * scale * dpr, -VIEW[1] * scale * dpr);
    if (window.TG_TOUCH) TG_TOUCH.floor(ctx, S, px, REDUCED);
    ART.drawLive(ctx, S, px, REDUCED);
    if (window.TG_TOUCH) TG_TOUCH.draw(ctx, S, px, REDUCED);
    ART.drawAim(ctx, S, px);
    ART.drawBall(ctx, S, px);
    ART.drawFx(ctx, S.fx, px);
    drawAce(ctx);
  }

  // ---------- the caddie ----------
  let sayT = 0;
  // who's talking: Capy cheers and reacts; the world's caddie gives the hole's tip (in Space, Capy does both)
  function say(text, keep, from) {
    const b = $('say'); b.textContent = text; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    const tip = from === 'caddie' && !soloCapy();
    b.classList.toggle('tip', tip);
    if (tip) { const c = $('caddieFace'); c.classList.remove('talk'); void c.offsetWidth; c.classList.add('talk'); }
    clearTimeout(sayT);
    if (!keep) sayT = setTimeout(() => { if (S.h && S.phase !== 'card') say(S.h.tip, true, 'caddie'); }, 3200);
  }
  // Capy's reactions: watching a putt roll, cheering a drop, a ta-da on a hole in one
  function capy(mood) {
    const c = $('capyFace'); if (!c) return;
    c.classList.remove('watch', 'cheer', 'tada'); void c.offsetWidth;
    if (mood && !REDUCED) c.classList.add(mood);
  }
  const pick = (a) => a[(Math.random() * a.length) | 0];
  $('caddieFace').addEventListener('click', () => { SND.tap(); if (S.h) say(S.h.tip, true, 'caddie'); });

  // ---------- screens ----------
  function show(id) {
    $('map').hidden = id !== 'map'; $('play').hidden = id !== 'play';
    $('tagLine').textContent = id === 'play' && S.world ? S.world.name : 'a cozy little putting game';
    if (id === 'play') requestAnimationFrame(resize); else requestAnimationFrame(sizeMap);
  }

  // a phone held sideways lays the map out sideways too (img/ui/world-map-wide.svg is the same map turned a quarter
  // turn): the signs run left to right and the map scrolls across, so several show at once (golf audit, 2026-12-26)
  const SIDEWAYS = window.matchMedia('(orientation: landscape) and (max-height: 540px)');
  // an iPad: the map grows to fill the screen; sideways it uses the left-to-right map too (iPad wave 1, 2026-12-31)
  const IPAD = window.matchMedia('(min-width: 700px) and (min-height: 700px)');
  function sizeMap() {
    const wrap = $('mapWrap'), box = $('mapBox');
    if ($('map').hidden) return;
    const pad = IPAD.matches, side = SIDEWAYS.matches || (pad && innerWidth > innerHeight), inn = $('worlds');
    box.classList.toggle('wide', side);
    inn.querySelectorAll('.sign').forEach((b) => {
      const x = +b.dataset.x, y = +b.dataset.y;
      b.style.left = (side ? y : x) + 'px'; b.style.top = (side ? 360 - x : y) - 84 + 'px';
    });
    let sizer = box.querySelector('.map-sizer');
    if (!sizer) { sizer = document.createElement('div'); sizer.className = 'map-sizer'; box.appendChild(sizer); }
    const here = inn.querySelector('.here');
    if (side) {
      const availH = wrap.clientHeight - 10, availW = wrap.clientWidth - 6;
      const k = Math.max(0.5, Math.min((availH - 6) / 360, pad ? 1.6 : 1.2)), full = MAP_H * k, scrolls = full + 6 > availW;
      sizer.style.height = '1px'; sizer.style.width = full + (scrolls ? 18 : 0) + 'px';
      box.style.height = 360 * k + 6 + 'px'; box.style.width = (scrolls ? (pad ? Math.min(availW, 1100) : availW) : full + 6) + 'px';
      box.style.backgroundSize = `${full}px 100%`; box.classList.toggle('scrolls', scrolls);
      inn.style.transform = `scale(${k})`; inn.style.height = '360px'; inn.style.width = MAP_H + 'px';
      if (here && scrolls && sizeMap.scrolled !== 'side') { sizeMap.scrolled = 'side'; box.scrollLeft = Math.max(0, (parseFloat(here.style.left)) * k - availW / 2); }
      return;
    }
    // the whole map fits when it can; a long map fits the width and scrolls inside its own frame (rounded, with a
    // bottom edge and a little room under the last sign), opening at the world you're on. Fit-all only when the map
    // stays near full size: on an iPad in portrait it shrank to about two-thirds, with 9 px labels (fit audit, 2026-12-25)
    const avail = wrap.clientHeight - 10;
    const fit = Math.min((wrap.clientWidth - 6) / 360, (avail - 4) / MAP_H, 1.35), wide = Math.min((wrap.clientWidth - 6) / 360, 1.35);
    const k = pad ? Math.min((wrap.clientWidth - 6) / 360, 1.75) : Math.max(0.3, fit < 0.85 ? wide : fit), full = MAP_H * k, scrolls = full + 6 > avail;
    sizer.style.width = ''; sizer.style.height = full + (scrolls ? 18 : 0) + 'px';
    box.style.width = 360 * k + 6 + 'px'; box.style.height = (scrolls ? avail : full + 6) + 'px';
    box.style.backgroundSize = `100% ${full}px`; box.classList.toggle('scrolls', scrolls);
    inn.style.transform = `scale(${k})`; inn.style.height = MAP_H + 'px'; inn.style.width = '';
    if (here && scrolls && sizeMap.scrolled !== 'tall') { sizeMap.scrolled = 'tall'; box.scrollTop = Math.max(0, (parseFloat(here.style.top) + 60) * k - avail / 2); }
  }
  window.addEventListener('resize', sizeMap);
  // In the iOS app the notch and home-bar insets arrive a moment after load with no resize event, and the map was
  // sized for a bare screen (cut off at the bottom). Watch the insets, and the map's own box, and size again.
  if (window.ResizeObserver) {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:1px;visibility:hidden;pointer-events:none;height:calc(1px + env(safe-area-inset-top) + env(safe-area-inset-bottom) + env(safe-area-inset-left) + env(safe-area-inset-right))';
    document.body.appendChild(probe);
    const again = () => requestAnimationFrame(() => { if (!$('map').hidden) sizeMap(); else if (S.h) resize(); });
    const ro = new ResizeObserver(again); ro.observe(probe); ro.observe($('mapWrap'));
  }
  // "New!" on newly added worlds, for a player who was here before them: someone who has played an older world.
  // A world's tag goes once it has been opened. Each wave of new worlds keeps its own end date.
  // Wave 1: the worlds added on 2026-12-24 (Jaime, 2026-12-25), until 2027-01-31. Wave 2: the worlds added on 2026-12-29.
  // Wave 3: Storybook Library (world 21, 2026-12-29), its own wave so a player who first came for wave 2 still sees it new.
  // Wave 4: Rainy Day Attic (world 22, 2026-12-29), the same way.
  // A player who first came after a wave (nothing older played yet) is marked in the save (knew18, knew20, knew21, knew22), so their
  // second visit doesn't call the worlds they've always had new.
  // (The arcade's games.js ARCADE_UPDATED has the newest wave's list, for the tile's "New worlds!" ribbon.)
  const NEW_WAVES = [
    { ids: ['bakery', 'dimsum', 'toys', 'sky', 'ski', 'sea', 'garden', 'market', 'music'], flag: 'knew18', until: new Date(2027, 0, 31, 23, 59) },
    { ids: ['west', 'fossil'], flag: 'knew20', until: new Date(2027, 1, 28, 23, 59) },
    { ids: ['library'], flag: 'knew21', until: new Date(2027, 1, 28, 23, 59) },
    { ids: ['attic'], flag: 'knew22', until: new Date(2027, 1, 28, 23, 59) },
  ];
  const went = (id) => { const w = SAVE.worlds[id]; return (Array.isArray(SAVE.recent) && SAVE.recent.includes(id)) || !!(w && typeof w === 'object' && (w.best || w.at > 0 || w.cur || (Array.isArray(w.scores) && w.scores.some((x) => x)))); };
  for (const wv of NEW_WAVES) {   // checked once, before this visit adds anything
    wv.old = params.has('newtag') || (!SAVE[wv.flag] && new Date() <= wv.until && Object.keys(SAVE.worlds).some((id) => !wv.ids.includes(id) && went(id)));
    if (!wv.old && !SAVE[wv.flag] && !params.has('rec')) { SAVE[wv.flag] = true; persist(); }
  }
  const isFresh = (id) => NEW_WAVES.some((wv) => wv.old && wv.ids.includes(id)) && !went(id);
  function buildMap() {
    const box = $('worlds'); box.innerHTML = '';
    sizeMap.scrolled = false;
    MAP.forEach((m, i) => {
      if (!MAP_POS[i]) return;
      const ready = !!window.TG_WORLDS[m.id];
      const b = document.createElement(ready ? 'button' : 'div');
      b.className = 'sign' + (ready ? (m.id === curWorld() ? ' here' : '') : ' soon'); b.setAttribute('role', 'listitem');
      const [x, y] = MAP_POS[i];
      b.dataset.x = x; b.dataset.y = y; b.style.left = x + 'px'; b.style.top = y - 84 + 'px';
      let note = 'On its way';
      if (ready) { const w = wsave(m.id); note = w.at > 0 && w.at < 9 ? `Hole ${w.at + 1} of 9` : w.best ? `Best: ${w.best}` : '9 holes'; }
      const fresh = ready && isFresh(m.id);
      b.innerHTML = `<img src="img/ui/sign-${m.sign}.svg?v=tg94" alt="">${fresh ? '<b class="w-new">New!</b>' : ''}<span>${m.name}</span><span class="w-note">${note}</span>`;
      if (ready) { b.setAttribute('aria-label', `${m.name}${fresh ? ', new' : ''}, ${note}`); b.addEventListener('click', () => { SND.tap(); startWorld(m.id); }); }
      box.appendChild(b);
    });
    const lw = curWorld(), W = window.TG_WORLDS[lw], w = wsave(lw), nm = (MAP.find((m) => m.id === lw) || W).name;   // the map's name for it
    const mid = startedAt(w, W);
    const played = MAP.some((m) => { const v = SAVE.worlds[m.id]; return v && (v.best || v.at > 0 || (Array.isArray(v.scores) && v.scores.some((x) => x))); });   // any world played at all
    $('playBtn').textContent = mid ? `Carry on: hole ${w.at + 1}` : 'Play';   // also partway through hole 1
    $('freshBtn').hidden = !mid;
    $('hostSay').textContent = owesShow(w, W) ? `Welcome back! You finished the ${nm}. Tap Play for your scorecard!`
      : mid ? `Welcome back! You were on hole ${w.at + 1} in the ${nm}.`
      : w.best ? `Your best in the ${nm} is ${w.best}. Another round?`
      : played ? `Welcome back! Next stop: the ${nm}.`
      : lw === 'clock' ? "Hi! I'm Capy. Let's start in the Cuckoo Workshop!" : `Next stop: the ${nm}!`;
    requestAnimationFrame(sizeMap);
  }
  // a finished round whose world show never played: all nine holes are in, and the show is marked as owed
  // (or, for a round finished before that mark existed, the round would be a first or a new best)
  function owesShow(w, W) {
    const n = W.holes.length;
    if (!n || w.at < n || w.scores.length < n || !w.scores.slice(0, n).every((v) => v > 0)) return false;
    return !!w.owed || !w.best || w.scores.slice(0, n).reduce((a, b) => a + b, 0) < w.best;
  }
  // partway through a world: past hole 1, or at least one putt into the hole you're on
  const startedAt = (w, W) => w.at < W.holes.length && (w.at > 0 || !!(w.cur && w.cur.hole === w.at && w.cur.strokes > 0));
  // the world to offer on the map: the one you're partway through, else the first you haven't finished
  function curWorld() {
    if (SAVE.last && window.TG_WORLDS[SAVE.last] && owesShow(wsave(SAVE.last), window.TG_WORLDS[SAVE.last])) return SAVE.last;   // its show is waiting
    if (SAVE.last && window.TG_WORLDS[SAVE.last] && startedAt(wsave(SAVE.last), window.TG_WORLDS[SAVE.last])) return SAVE.last;
    // else the most recently played world you haven't finished yet, then the first unfinished one in map order
    const recent = (Array.isArray(SAVE.recent) ? SAVE.recent : []).find((id) => window.TG_WORLDS[id] && !wsave(id).best && startedAt(wsave(id), window.TG_WORLDS[id]));
    if (recent) return recent;
    const fresh = MAP.find((m) => window.TG_WORLDS[m.id] && !wsave(m.id).best);
    return fresh ? fresh.id : (SAVE.last && window.TG_WORLDS[SAVE.last] ? SAVE.last : 'clock');
  }
  $('playBtn').addEventListener('click', () => startWorld(curWorld()));
  $('freshBtn').addEventListener('click', () => { const id = curWorld(), w = wsave(id); w.at = 0; w.scores = []; w.cur = null; persist(); startWorld(id); });

  function startWorld(id) {
    S.practice = false;
    S.wid = id; S.world = window.TG_WORLDS[id]; ART.use(id); setOrn(S.world);
    SAVE.last = id; SAVE.recent = [id, ...(Array.isArray(SAVE.recent) ? SAVE.recent : []).filter((x) => x !== id && typeof x === 'string')].slice(0, 18); persist();
    document.body.className = 'w-' + id;
    // worlds 11 onward carry their own wall: { color, deep, img }
    const wl = S.world.wall, bs = document.body.style;
    bs.removeProperty('--wall'); bs.removeProperty('--wall-deep'); bs.backgroundImage = '';
    if (wl) { bs.setProperty('--wall', wl.color); bs.setProperty('--wall-deep', wl.deep || wl.color); if (wl.img) bs.backgroundImage = `url("${wl.img}?v=tg94")`; }
    $('caddieFace').innerHTML = ''; $('capyFace').innerHTML = '';
    $('caddieFace').hidden = soloCapy();
    bakedFaces();
    if (VISIT) faces();
    const w = wsave(id);
    // back in a world whose round was finished but whose show never played (the game was closed on the last card):
    // the show plays now, over the last hole, before anything is reset
    if (owesShow(w, S.world)) {
      show('play');
      loadHole(S.world.holes.length - 1);
      S.phase = 'card';
      worldWin();
      return;
    }
    if (w.at >= S.world.holes.length) { w.at = 0; w.scores = []; w.cur = null; persist(); }
    show('play');
    loadHole(w.at, w.cur && w.cur.hole === w.at ? w.cur : null);
    if (!SAVE.seenHelp) { SAVE.seenHelp = true; persist(); openHelp(); }
  }

  function loadHole(i, cur) {
    S.hi = i; S.h = hole(S.wid, i); S.h.bumpers.forEach((c) => { c.lit = false; }); PHY.reset(S.h);   // bales back, gates shut
    S.ball = { x: S.h.tee[0], y: S.h.tee[1], vx: 0, vy: 0, s: 1 };
    S.strokes = 0; S.phase = 'ready'; S.aim = null; S.trail = []; S.fx = []; S.flagHop = 0; S.t = 0; S.from = null; S.ace = null;
    if (window.TG_TOUCH) TG_TOUCH.place(S.h, S.wid, i).forEach((o) => { o.hitT = -99; o.gone = false; o.on = false; });
    if (cur) { S.ball.x = cur.x; S.ball.y = cur.y; S.strokes = cur.strokes; }
    $('holeCard').hidden = true; $('holeAgainBtn').hidden = true; $('holePickBtn').hidden = true;
    $('caddie').style.minHeight = '';
    say(S.h.tip, true, 'caddie'); capy(null);
    // the caddie row keeps the tip's height while you play the hole, so a shorter line never makes the board jump
    requestAnimationFrame(() => { const c = $('caddie'); if (c && S.h) { c.style.minHeight = ''; c.style.minHeight = c.offsetHeight + 'px'; } });
    $('caddieFace').setAttribute('aria-label', `${S.h.tip} (tap to hear it again)`);
    chips(); resize();
  }
  function chips() {
    $('holeChip').textContent = S.practice ? `Practice: hole ${S.hi + 1}` : `Hole ${S.hi + 1} of ${S.world.holes.length}`;
    $('mapBtn').textContent = S.practice ? (startedAt(wsave(S.wid), S.world) ? 'Back to round' : 'Full round') : 'World map';
    $('parChip').textContent = `Par ${S.h.par}`;
    $('strokeChip').textContent = `Strokes ${S.strokes}`;
    $('skipBtn').hidden = S.practice || !(S.phase === 'ready' && S.strokes >= S.h.par + SKIP_AFTER);
  }
  function saveCur() {
    if (S.practice) return;   // a single practice hole never moves the round's place
    const w = wsave(S.wid), at = S.phase === 'roll' && S.from ? S.from : [S.ball.x, S.ball.y];   // mid-roll: where it was putted from
    w.at = S.hi; w.cur = { hole: S.hi, strokes: S.strokes, x: Math.round(at[0] * 10) / 10, y: Math.round(at[1] * 10) / 10 };
    persist();
  }

  // the ball dropping in (under a second) finishes first, so the hole is counted and its card comes
  $('restartBtn').addEventListener('click', () => { if (S.phase === 'card' || S.phase === 'sinking') return; loadHole(S.hi); saveCur(); });
  $('mapBtn').addEventListener('click', () => { if (S.phase === 'sinking') return; if (S.practice) { S.practice = false; startWorld(S.wid); return; } if (S.phase === 'roll' || S.phase === 'ready') saveCur(); buildMap(); show('map'); });
  $('skipBtn').addEventListener('click', () => {
    if (S.phase !== 'ready') return;
    const n = S.strokes + 1;
    holeDone(n, 'On to the next!', `We'll count it as ${n}. This one was tricky.`, false);
  });

  // ---------- input: pull back from anywhere, let go to putt, tap to cancel ----------
  const maxPx = () => AIM.MAX_PX * PHY.clamp(scale, 1, 1.4);
  const busy = () => $('play').hidden || $('help').open || $('settings').open || $('holes').open || !$('holeCard').hidden || !$('winHost').hidden;
  function onDown(e) {
    if (busy() || e.target.closest('button, a, .card, .caddie, dialog')) return;
    if (skipAce()) return;
    // an aim we think is still held, but this is the same pointer again or the only finger on the glass: the phone
    // never told us the last finger lifted, so quietly let the old aim go and start fresh
    if (S.aim && (e.pointerId === S.aim.id || (e.pointerType !== 'mouse' && e.isPrimary))) S.aim = null;
    if (S.aim) { S.aim = null; SND.cancel(); say('No putt. Line it up again!'); return; }   // a real second finger cancels
    if (S.phase !== 'ready') return;
    S.aim = { touch: e.pointerType !== 'mouse', t: performance.now(), id: e.pointerId, sx: e.clientX, sy: e.clientY, power: 0, dirx: 0, diry: 0, tick: 0 };
    e.preventDefault();
  }
  function onMove(e) {
    const a = S.aim; if (!a || e.pointerId !== a.id) return;
    const dx = a.sx - e.clientX, dy = a.sy - e.clientY, d = Math.hypot(dx, dy);
    if (d < AIM.DEAD_PX) { a.power = 0; a.tick = 0; if (MANUAL) draw(); return; }
    a.dirx = dx / d; a.diry = dy / d;
    // past the full ring the pull keeps going, at the same rate, into the extra-hard putt (up to PH.PMAX): ticks 5 and 6
    a.power = PHY.clamp((d - AIM.DEAD_PX) / (maxPx() - AIM.DEAD_PX), 0, PH.PMAX);
    const tick = a.power <= 1 ? Math.min(4, Math.floor(a.power * 4 + 0.001)) : a.power < PH.PMAX - 0.001 ? 5 : 6;
    if (tick > a.tick) { SND.buzz(tick > 4 ? 'medium' : 'select'); SND.tick(tick); }
    a.tick = tick;
    if (MANUAL) draw();
  }
  function onUp(e) {
    const a = S.aim; if (!a || e.pointerId !== a.id) return;
    S.aim = null;
    if (a.power <= 0) { SND.cancel(); say('No putt. Line it up again!'); if (MANUAL) draw(); return; }
    putt(a.dirx, a.diry, a.power);
  }
  function putt(dx, dy, power) {
    const v = PHY.launch(power);
    S.from = [S.ball.x, S.ball.y];
    S.ball.vx = dx * v; S.ball.vy = dy * v; S.ball.nudges = 0;
    S.strokes++; S.phase = 'roll'; S.rollT = 0; chips(); capy('watch');
    saveCur();   // a reload mid-roll keeps the stroke and puts the ball back where it was putted from
    SND.putt(power);
  }
  window.addEventListener('pointerdown', onDown, { passive: false });
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', (e) => { if (S.aim && e.pointerId === S.aim.id) S.aim = null; });
  // safety net (as in Snug Lunch): with no finger on the glass nothing can be held. If the lift never arrived,
  // putt with the aim as it was (or drop it), and never keep an aim while the app is in the background.
  document.addEventListener('touchend', (e) => {
    if (S.aim && S.aim.touch && e.touches.length === 0) setTimeout(() => { const a = S.aim; if (a && a.touch) { S.aim = null; if (a.power > 0 && S.phase === 'ready') putt(a.dirx, a.diry, a.power); else if (MANUAL) draw(); } }, 0);
  });
  document.addEventListener('touchcancel', (e) => { if (S.aim && S.aim.touch && e.touches.length === 0) S.aim = null; });
  document.addEventListener('touchstart', (e) => {   // a fresh first finger while we think one is already down: the old aim is stale
    if (S.aim && S.aim.touch && e.touches.length === 1 && e.changedTouches.length === 1 && performance.now() - S.aim.t > 250) S.aim = null;
  }, { capture: true });
  const letGo = () => { S.aim = null; if (!$('play').hidden && (S.phase === 'ready' || S.phase === 'roll')) saveCur(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); });
  window.addEventListener('pagehide', letGo);
  window.addEventListener('blur', () => { S.aim = null; });
  document.addEventListener('touchmove', (e) => { if (!$('play').hidden && !busy()) e.preventDefault(); }, { passive: false });

  // ---------- sink, cards ----------
  let lastBuzz = 0, lastSnd = 0;
  // what each bump sounds like: the world can name a voice per kind (world.sounds); else a sensible default
  const VOICE = { cog: 'clink', cone: 'thup', bob: 'bonk', hand: 'bonk', door: 'knock', shuttle: 'thup', orbit: 'boing' };
  function feel(kind, imp, obj) {
    const now = performance.now(), quiet = now - lastSnd < 60, can = now - lastBuzz > 90;
    const hap = (k) => { if (can) { SND.buzz(k); lastBuzz = now; } };
    if (kind === 'wall') { if (!quiet) SND.wall(imp, S.world.rail); if (imp > 140) hap('light'); }
    else if (kind === 'tunnel') { SND.hit('whoosh', imp); hap('light'); }
    else if (kind === 'tile') { SND.note(obj && obj.note); hap('select'); if (obj) obj.glow = 1; }
    else if (kind === 'boost') { if (obj && obj.note != null) SND.note(obj.note); else if (obj && obj.turn) SND.hit('whoosh', 240); else SND.hit('boing', 420); hap(obj && obj.turn ? 'select' : 'light'); if (obj) obj.glow = 1; }
    else if (kind === 'board') { SND.hit(S.world.boardSound || 'toot', 380); hap('light'); }
    else if (kind === 'hop') { SND.hit('whoosh', 300); hap('light'); }   // off a jump ramp
    else if (kind === 'land') { SND.hit('thup', 260); hap('medium'); }
    else if (kind === 'swish') { SND.hit('whoosh', 180); hap('select'); }   // a chocolate ribbon catches the ball
    else if (kind === 'touch') { const v = window.TG_TOUCH.soundOf(obj); if (v === 'note') SND.note((obj.x / 40) | 0); else SND.hit(v, 260); hap('select'); }   // a delight touch: just for fun
    else if (kind === 'drop') { SND.hit(S.world.drop || 'whoosh', 400); hap('medium'); }
    else {
      const v = (S.world.sounds && S.world.sounds[kind]) || VOICE[kind] || 'thup';
      if (obj && obj.note != null) SND.note(obj.note); else if (!quiet) SND.hit(v, imp);   // a lantern rings its own note
      hap(obj && obj.r && TG_PHYS.feelOf(obj) === 'bouncy' ? 'medium' : 'light');
      if (obj) { obj.hit = 1; obj.lit = true; }   // (lanterns stay lit once touched)
    }
    lastSnd = now;
  }
  function sink() {
    S.phase = 'sinking'; S.sinkT = 0; S.aim = null;
    SND.sink(0, S.world.sinkVoice || 'cuckoo'); ornPop(); capy(S.strokes === 1 ? 'tada' : 'cheer');
    // a hole in one gets its own show (golden rays, a banner, fireworks and a sparkle tune); tap to skip
    S.ace = S.strokes === 1 ? { line: (S.world.ace || '').replace(/^A hole in one!\s*/i, ''), boom: 0 } : null;
    if (S.ace) SND.ace(0.35);
    if (S.ace && window.HOUSE_BESTS) HOUSE_BESTS.record('teeny-golf', 'ace', 'event', 1, S.world.name);   // for the friends' letters
  }
  const ACE_END = () => (REDUCED ? 1.6 : 4.4);
  function aceBoom() {   // a firework of the world's confetti over the course
    const T = ART.T, kinds = S.world.confetti || ['star', 'cog', 'leaf', 'dot'];
    const x = VIEW[0] + VIEW[2] * (0.22 + Math.random() * 0.56), y = VIEW[1] + VIEW[3] * (0.18 + Math.random() * 0.3);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU, sp = 90 + Math.random() * 60;
      S.fx.push({ kind: i % 2 ? 'star' : kinds[i % 4], x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, r: 2.6 + Math.random() * 2, c: T.confetti[i % T.confetti.length], life: 1.4 + Math.random() * 0.5, rot: Math.random() * 6 });
    }
  }
  function drawAce(ctx) {
    const a = S.ace; if (!a || S.phase !== 'sinking') return;
    const t = S.sinkT, [cx, cy] = S.h.cup, fade = Math.min(1, t / 0.3) * Math.min(1, (ACE_END() - t) / 0.4);
    ctx.save(); ctx.globalAlpha = 0.55 * fade;   // golden rays turning slowly behind the cup, on the course only
    ctx.beginPath(); S.h.course.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
    const rot = REDUCED ? 0 : t * 0.5, R = 260;
    for (let i = 0; i < 12; i++) { const a0 = rot + (i / 12) * TAU; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a0 + TAU / 24); ctx.closePath(); ctx.fillStyle = i % 2 ? '#ffe9a6' : '#fff4cf'; ctx.fill(); }
    ctx.restore();
    // the banner pops in (a little overshoot), holds, then fades
    const u = Math.min(1, Math.max(0, (t - 0.35) / 0.45)), pop = u < 1 ? 1 + Math.sin(u * Math.PI) * 0.18 - (1 - u) * 0.6 : 1;
    if (u <= 0) return;
    const bx = VIEW[0] + VIEW[2] / 2, by = VIEW[1] + VIEW[3] * 0.42, w = Math.min(280, VIEW[2] - 30), hgt = a.line ? 74 : 58;
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(bx, by); ctx.scale(pop, pop);
    ctx.lineJoin = 'round'; ctx.lineWidth = px(3); ctx.strokeStyle = O;
    [-1, 1].forEach((d) => { ctx.beginPath(); ctx.moveTo(d * (w / 2 - 6), -hgt / 2 + 12); ctx.lineTo(d * (w / 2 + 22), -hgt / 2 + 12); ctx.lineTo(d * (w / 2 + 10), 6); ctx.lineTo(d * (w / 2 + 22), hgt / 2 + 2); ctx.lineTo(d * (w / 2 - 6), hgt / 2 + 2); ctx.closePath(); ctx.fillStyle = '#d9824f'; ctx.fill(); ctx.stroke(); });
    ctx.beginPath(); ctx.roundRect(-w / 2, -hgt / 2, w, hgt, 14); ctx.fillStyle = '#f1a35f'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -hgt / 2 + 6, w - 12, hgt - 12, 10); ctx.strokeStyle = 'rgba(255,244,214,.8)'; ctx.lineWidth = px(1.6); ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = O; ctx.lineWidth = px(4); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '600 30px Fredoka, sans-serif'; const ty = a.line ? -10 : 0;
    ctx.strokeText('Hole in one!', 0, ty); ctx.fillText('Hole in one!', 0, ty);
    if (a.line) { ctx.font = '500 15px Fredoka, sans-serif'; ctx.lineWidth = px(3); ctx.strokeText(a.line, 0, 20); ctx.fillText(a.line, 0, 20); }
    // two little stars twinkling on the banner's corners
    if (!REDUCED) [[-w / 2 + 4, -hgt / 2 - 2, 0], [w / 2 - 4, -hgt / 2 - 2, 1.3]].forEach(([x, y, ph]) => { const k = 0.75 + 0.35 * Math.sin(t * 6 + ph); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 4.4 : 10; ctx.lineTo(Math.cos(q) * r, Math.sin(q) * r); } ctx.closePath(); ctx.fillStyle = '#ffe28a'; ctx.fill(); ctx.lineWidth = px(2); ctx.stroke(); ctx.restore(); });
    ctx.restore();
  }
  function skipAce() { if (S.ace && S.phase === 'sinking' && S.sinkT > 0.8) { S.sinkT = Math.max(S.sinkT, ACE_END()); return true; } return false; }
  function burst() {
    const [cx, cy] = S.h.cup, T = ART.T, n = REDUCED ? 0 : (S.strokes === 1 ? 44 : 28);
    const kinds = S.world.confetti || ['star', 'cog', 'leaf', 'dot'];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + Math.random() * 0.2, sp = 110 + Math.random() * 170;
      S.fx.push({ kind: kinds[i % 4], x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, r: 3 + Math.random() * 3,
        c: T.confetti[i % T.confetti.length], life: 2.4 + Math.random() * 0.9, rot: Math.random() * 6 });
    }
    S.flagHop = 1;
  }
  function verdict(n, par) {
    if (n === 1) return 'Hole in one!';
    if (n <= par - 1) return 'Under par!';
    if (n === par) return 'Right on par';
    return 'In it goes!';
  }
  let cardAt = 0;
  // a sunk ball counts for the hole's own record (its best strokes; a 1 marks the hole's ace)
  function recordHole(i, n) {
    const w = wsave(S.wid), was = w.hb[i];
    if (!was || n < was) w.hb[i] = n;
    return was;
  }
  function holeDone(score, title, sub, sunk) {
    if (S.practice) return practiceDone(score, title);
    const w = wsave(S.wid);
    if (sunk) recordHole(S.hi, score);
    w.scores[S.hi] = score; w.at = S.hi + 1; w.cur = null;
    // the last hole: the round counts at once (best score, world done), so closing the game on this card can't lose it.
    // The world's show is still owed (w.owed) and plays from "Finish the world", or the next time the world is opened.
    if (S.hi + 1 >= S.world.holes.length) {
      const total = w.scores.slice(0, S.world.holes.length).reduce((a, b) => a + (b || 0), 0);
      w.prev = w.best; w.owed = true;
      if (!w.best || total < w.best) { w.best = total; if (window.HOUSE_BESTS) HOUSE_BESTS.record('teeny-golf', 'round:' + S.wid, 'strokes', total, S.world.name); }
    }
    persist();
    S.phase = 'card'; cardAt = performance.now();
    $('holeTitle').textContent = title; $('holeSub').textContent = sub; $('holeSub').hidden = sunk;
    $('holeStrokes').textContent = `Strokes ${score}`; $('holePar').textContent = `Par ${S.h.par}`;
    const last = S.hi + 1 >= S.world.holes.length;
    $('nextBtn').textContent = last ? (S.world.finish || 'Finish the world') : 'Next hole';
    $('holeSkip').classList.remove('on');
    $('holeCard').hidden = false;
    $('skipBtn').hidden = true;
    if (sunk) SND.card(0.05);
    setTimeout(() => { if (S.phase === 'card' && (S.fx.length || S.flagHop)) $('holeSkip').classList.add('on'); }, GRACE);
  }
  $('holeCard').addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    if (performance.now() - cardAt < GRACE) return;          // the finishing taps never skip the show
    S.fx = []; S.flagHop = 0; $('holeSkip').classList.remove('on');
  });
  $('nextBtn').addEventListener('click', () => {
    if (S.practice) return loadHole((S.hi + 1) % S.world.holes.length);
    if (S.hi + 1 >= S.world.holes.length) worldWin();
    else loadHole(S.hi + 1);
  });

  // ---------- practice: play any single hole on its own (Jaime, 2026-12-27: chasing an ace on every hole) ----------
  // Only the hole's own record changes; the round (its place, scores and best) is never touched.
  function practiceDone(score, title) {
    const was = recordHole(S.hi, score); persist();
    S.phase = 'card'; cardAt = performance.now();
    const n = S.world.holes.length;
    $('holeTitle').textContent = title;
    $('holeSub').textContent = score === 1 ? (was === 1 ? 'This hole is already aced.' : 'This hole is aced now!')
      : !was ? `Your first time on this hole. Best: ${score}.` : score < was ? `A new best for this hole (it was ${was}).` : `Your best here: ${was}.`;
    $('holeSub').hidden = false;
    $('holeStrokes').textContent = `Strokes ${score}`; $('holePar').textContent = `Par ${S.h.par}`;
    $('nextBtn').textContent = S.hi + 1 >= n ? 'Hole 1' : 'Next hole';
    $('holeAgainBtn').hidden = false; $('holePickBtn').hidden = false;
    $('holeSkip').classList.remove('on');
    $('holeCard').hidden = false;
    $('skipBtn').hidden = true;
    SND.card(0.05);
    setTimeout(() => { if (S.phase === 'card' && (S.fx.length || S.flagHop)) $('holeSkip').classList.add('on'); }, GRACE);
  }
  function practise(i) {
    closeWin(); $('winSkip').textContent = 'Tap to skip';
    if ($('holes').open) $('holes').close();
    S.practice = true; show('play'); loadHole(i);
  }
  const STAR = (on) => (window.HOUSE_ICONS ? HOUSE_ICONS.svg(on ? 'star' : 'star-empty') : '');
  function openHoles() {
    const W = S.world, w = wsave(S.wid), aces = w.hb.filter((v) => v === 1).length;
    $('holesTitle').textContent = (MAP.find((m) => m.id === S.wid) || W).name;
    $('holesSub').textContent = aces === W.holes.length ? `Every hole aced! Play any one again.` : `Aces: ${aces} of ${W.holes.length}. Pick a hole to play it on its own.`;
    $('holesGrid').innerHTML = W.holes.map((h, i) => {
      const b = w.hb[i], ace = b === 1;
      return `<button class="hole-tile${ace ? ' ace' : ''}" data-i="${i}" aria-label="Play hole ${i + 1}, par ${h.par}, ${ace ? 'aced' : b ? 'best ' + b : 'not played yet'}">` +
        `<span class="ht-top"><b>${i + 1}</b>${STAR(ace)}</span><span class="ht-note">${ace ? 'Ace!' : b ? 'Best ' + b : 'Par ' + h.par}</span></button>`;
    }).join('');
    $('holes').showModal();
  }
  $('holesGrid').addEventListener('click', (e) => { const t = e.target.closest('.hole-tile'); if (t) { SND.tap(); practise(+t.dataset.i); } });
  $('holes').addEventListener('click', (e) => { if (e.target === $('holes')) $('holes').close(); });
  $('holesMapBtn').addEventListener('click', () => { $('holes').close(); if (!S.practice && (S.phase === 'roll' || S.phase === 'ready')) saveCur(); S.practice = false; closeWin(); $('winSkip').textContent = 'Tap to skip'; buildMap(); show('map'); });
  $('holesBtn').addEventListener('click', () => { if (S.phase !== 'ready' && S.phase !== 'roll') return; saveCur(); S.aim = null; openHoles(); });
  $('holeAgainBtn').addEventListener('click', () => loadHole(S.hi));
  $('holePickBtn').addEventListener('click', () => openHoles());
  $('scorecard').addEventListener('click', (e) => { const c = e.target.closest('[data-i]'); if (c) { SND.tap(); practise(+c.dataset.i); } });

  // ---------- the world win ----------
  let show2 = null;
  function worldWin() {
    $('holeCard').hidden = true;
    const w = wsave(S.wid), scores = w.scores.slice(0, 9).map((v) => v || 0), total = scores.reduce((a, b) => a + b, 0);
    const par = S.world.holes.reduce((a, h) => a + h.par, 0);
    const prevBest = w.owed ? (Number.isFinite(w.prev) ? w.prev : null) : w.best;   // the best before this round
    if (!w.best || total < w.best) w.best = total;
    w.at = S.world.holes.length; w.cur = null; delete w.owed; delete w.prev; persist();
    $('worldTitle').textContent = S.world.name;
    const diff = total - par;
    $('worldTotal').textContent = `${total} strokes, par ${par}`;
    if (window.HOUSE_BOARD) HOUSE_BOARD.button($('worldSub'), S.wid);   // the app's Leaderboard button (house/js/leaderboard.js)
    $('worldSub').textContent = (diff < 0 ? 'Under par! ' : diff === 0 ? 'Right on par! ' : '') +
      (prevBest && total < prevBest ? `A new best (it was ${prevBest}).` : prevBest ? `Your best: ${w.best}.` : `Your first round in the ${(MAP.find((m) => m.id === S.wid) || S.world).name}!`);
    // each box is a way back into that hole on its own (practice); a star on every hole that's been aced, in any round
    $('scorecard').innerHTML = scores.map((v, i) => `<div class="${v === 1 ? 'ace' : ''}" style="--i:${i}" data-i="${i}" role="button" tabindex="0" aria-label="Hole ${i + 1}: ${v}. Play it again on its own"><i>${i + 1}</i><b>${v}</b>${w.hb[i] === 1 ? STAR(true) : ''}</div>`).join('');
    // the stamp for this round, in the world's own shape; it thunks down once, when the card first arrives
    $('worldStamp').innerHTML = window.TG_STAMP ? window.TG_STAMP.svg(S.wid, window.TG_STAMP.words(total, par, prevBest)) : '';
    $('worldCard').classList.remove('thunk'); stamped = false;
    const nextW = MAP[MAP.findIndex((m) => m.id === S.wid) + 1];
    $('mapBtn2').textContent = nextW && window.TG_WORLDS[nextW.id] ? 'Next world' : 'World map';
    $('worldCard').hidden = true;
    // the show is the world's own drawing: no cheering friends over it (Jaime, 2026-12-27: grown-up, not kiddish)
    $('winFriend').classList.remove('on', 'duo'); $('winFriend').innerHTML = ''; $('winFriend').hidden = true;
    $('winHost').hidden = false;
    const show = S.wid === 'clock' ? window.WINS.world : (window.WINS_KIT && window.WINS_KIT[S.wid]) || (S.world.win && window.WINS_KIT && ((o) => window.WINS_KIT.stage(o, S.world.win()))) || window.WINS.generic;
    show2 = show({ world: S.world, wid: S.wid, host: $('winHost'), cv: $('winCv'), friend: $('winFriend'), skip: $('winSkip'), card: $('worldCard'),
      theme: ART.T, scores, reduced: REDUCED, manual: MANUAL, onCard: () => { $('worldCard').hidden = false; stampCard(); } });
  }
  // the numbers hop into their boxes, then the stamp thunks down with a small card shake (reduced motion: already stamped)
  let stamped = false, stampT = 0;
  function stampCard() {
    if (stamped) return; stamped = true;
    if (REDUCED) return;
    const card = $('worldCard'); card.classList.add('thunk');
    clearTimeout(stampT);
    stampT = setTimeout(() => { if (!$('winHost').hidden && !card.hidden) { SND.hit('stamp', 500); SND.buzz('medium'); } }, 700);
    $('worldStamp').addEventListener('animationend', () => card.classList.remove('thunk'), { once: true });
  }
  function closeWin() { if (show2) show2.stop(); show2 = null; $('winHost').hidden = true; }
  $('admireBtn').addEventListener('click', () => { $('worldCard').hidden = true; $('winSkip').textContent = 'Tap to bring the card back'; $('winSkip').classList.add('on'); });
  $('againBtn').addEventListener('click', () => { closeWin(); const w = wsave(S.wid); w.at = 0; w.scores = []; persist(); $('winSkip').textContent = 'Tap to skip'; startWorld(S.wid); });
  $('mapBtn2').addEventListener('click', () => {
    closeWin(); $('winSkip').textContent = 'Tap to skip';
    const nextW = MAP[MAP.findIndex((m) => m.id === S.wid) + 1];
    if (nextW && window.TG_WORLDS[nextW.id]) startWorld(nextW.id); else { buildMap(); show('map'); }
  });
  window.addEventListener('keydown', (e) => {
    if (!$('holeCard').hidden && ['Enter', ' ', 'Escape'].includes(e.key) && performance.now() - cardAt >= GRACE) { S.fx = []; S.flagHop = 0; $('holeSkip').classList.remove('on'); }
  });

  // ---------- update loop ----------
  let acc = 0, doorWas = {}, ambT = 6;
  function update(dt) {
    acc += dt;
    // each world's quiet background sound, now and then while you play (never during a card or the win)
    if (S.world && S.world.amb && (S.phase === 'ready' || S.phase === 'roll') && !MANUAL && (ambT -= dt) < 0) { ambT = 9 + Math.random() * 8; SND.amb(S.world.amb); }
    const ev = [];
    while (acc >= PH.DT) {
      acc -= PH.DT;
      S.t += PH.DT;
      if (S.phase === 'ready' || S.phase === 'roll') {
        ev.length = 0;
        const rodeWas = S.ball.ride;
        const r = PHY.step(S.ball, S.h, S.t, PH.DT, ev);
        if (S.ball.ride && S.ball.ride !== rodeWas && S.ball.ride.kind && S.phase === 'roll') feel('board', 0, S.ball.ride);
        for (const [k, imp, obj] of ev) feel(k, imp, obj);
        if (window.TG_TOUCH) for (const o of TG_TOUCH.check(S.h, S.ball, S.t)) feel('touch', 0, o);
        if (S.phase === 'roll' && (S.rollT += PH.DT) > PH.MAX_ROLL) { S.ball.vx = 0; S.ball.vy = 0; }
        if (r === 'sink') { sink(); acc = 0; break; }
        if (r === 'out' && S.from) {
          S.ball.x = S.from[0]; S.ball.y = S.from[1]; S.ball.vx = 0; S.ball.vy = 0; S.trail = [];
          feel('drop'); say(pick(S.world.dropLines || ['Oops! Back you come.', 'Whoops! Here it is again.']));
        }   // back where it was putted from, no extra stroke
        const moving = S.ball.vx !== 0 || S.ball.vy !== 0;
        if (!moving && S.phase === 'roll') {
          S.phase = 'ready'; chips(); saveCur(); capy(null);
        }
      }
    }
    // a cuckoo door peeps when it opens, but only while your ball is rolling, so it never nags
    S.h.movers.forEach((m, i) => {
      if (m.type !== 'door' || !m.cuckoo) return;
      const open = PHY.doorShut(m, S.t) < 0.05;
      if (open && !doorWas[i] && S.phase === 'roll') SND.peep();
      doorWas[i] = open;
    });
    if (S.phase === 'roll') { S.trail.push([S.ball.x, S.ball.y]); if (S.trail.length > 9) S.trail.shift(); }
    else if (S.trail.length) S.trail.shift();
    if (S.phase === 'sinking') {
      S.sinkT += dt;
      const k = PHY.clamp(S.sinkT / 0.28, 0, 1);
      S.ball.x += (S.h.cup[0] - S.ball.x) * 0.35; S.ball.y += (S.h.cup[1] - S.ball.y) * 0.35;
      if (S.ball.s > 0) S.ball.s = 1 - 0.55 * k;
      if (S.sinkT >= 0.28 && S.ball.s > 0) { S.ball.s = 0; burst(); }
      if (S.ace && !REDUCED && S.ace.boom < 4 && S.sinkT >= 0.9 + S.ace.boom * 0.55) { S.ace.boom++; aceBoom(); }
      if (S.sinkT >= (S.ace ? ACE_END() : 0.95)) holeDone(S.strokes, verdict(S.strokes, S.h.par), `${S.strokes} stroke${S.strokes > 1 ? 's' : ''}, par ${S.h.par}`, true);
    }
    for (const f of S.fx) { f.vy += 140 * dt; f.vx *= 0.985; f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt; f.rot += dt * 3; }
    S.fx = S.fx.filter((f) => f.life > 0);
    if (S.phase === 'card' && !S.fx.length && !S.flagHop) $('holeSkip').classList.remove('on');
    for (const c of S.h.bumpers) if (c.hit) c.hit = Math.max(0, c.hit - dt * 5);
    if (S.flagHop) S.flagHop = Math.max(0, S.flagHop - dt * 0.6);
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!$('play').hidden && S.h) { update(dt); draw(); }
    requestAnimationFrame(frame);
  }

  // ---------- how to play (opens on the first visit; a tap anywhere closes it) ----------
  const help = $('help');
  function openHelp() { if (help.open) return; help.showModal(); help.scrollTop = 0; }
  help.addEventListener('click', () => help.close());             // a tap anywhere closes it
  $('helpBtn').addEventListener('click', openHelp);

  // ---------- settings ----------
  const sets = $('settings');
  $('setBtn').addEventListener('click', () => {
    $('optSound').checked = SND.on;
    sets.showModal();
  });
  sets.addEventListener('click', (e) => { if (e.target === sets) sets.close(); });
  $('optSound').addEventListener('change', (e) => { SND.set(e.target.checked); SAVE.sound = e.target.checked; persist(); if (e.target.checked) SND.tap(); });

  // ---------- start ----------
  if (SAVE.sound === false) SND.set(false);
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());
  ART.onReady = () => { if (S.h) resize(); };
  // only the world on screen redraws when its pieces land (every background world landing redrew the hole, 35 ms each)
  if (window.KIT_ART) KIT_ART.onReady = (w) => { if (S.h && (!w || w === S.wid)) resize(); };
  buildMap(); show('map');
  loadVisit().then((v) => {
    VISIT = v;
    face($('hostFace'), 'capy', true);
    // on a phone the map's host is all of Capy, standing beside the note (the iPad keeps the face circle)
    const whole = v && v.drawFriend('capy', { viewBox: '22 12 156 242' });
    if (whole) $('hostCapy').innerHTML = withHat(whole, 'golf');
    if (S.world) faces();
  });
  if (!MANUAL) requestAnimationFrame(frame);

  // test hooks (used by the shot finder, the par bot and the GIF recorder)
  window.__tg = {
    S, PH, SAVE, hole, startWorld, loadHole, putt, maxPx, scale: () => scale, view: () => VIEW,
    frames(n = 1) { for (let i = 0; i < n; i++) update(1 / 60); draw(); return S.phase; },
    win: () => show2,
    // the smoke robot's forced win: a finished round at par in one world, straight to its world show
    demoWin(id = 'clock') {
      if (!window.TG_WORLDS[id]) return 0;
      startWorld(id);
      if ($('help').open) $('help').close();   // (the first visit opens How to play as the world starts)
      const w = wsave(id); w.scores = S.world.holes.map((h) => h.par); persist();
      show('play'); loadHole(S.world.holes.length - 1); S.phase = 'card'; worldWin();
      return 1;
    },
    findShot(opts = {}) {
      const out = [];
      for (let deg = 0; deg < 360; deg += opts.da || 1) for (let p = 0.1; p <= PH.PMAX + 0.001; p += opts.dp || 0.03) {
        const a = (deg * Math.PI) / 180, v = PHY.launch(p);
        const r = PHY.simulate(S.h, S.ball.x, S.ball.y, Math.cos(a) * v, Math.sin(a) * v, S.t);
        if (r.sink) out.push({ deg, power: +p.toFixed(3), walls: r.walls, bumps: r.bumps, t: +r.t.toFixed(2) });
      }
      return out;
    },
  };
})();
