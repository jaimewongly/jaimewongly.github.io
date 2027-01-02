// The arcade's cast in the pizzeria: Lion is the chef, everyone else comes in for pizza.
// The friends are the Dress-Up Closet's own drawings (its visit.js: the same art every game shows,
// in whatever outfit Jaime has saved for them), never redrawn here. This file only
//   - frames each friend on their BODY (all centred on it now; Hazel and Skunky used to be drawn a little to the right),
//   - adds a feeling (worried or cross brows, happy closed eyes, a little mark by the head),
//   - and dresses Lion in a chef's hat and apron, tucked under his chin like a closet outfit.
//
//   PIZZA_CAST.ready                 a Promise: resolves when the drawings can be had (never rejects)
//   PIZZA_CAST.customers             [{ id, name }], everyone but the chef
//   PIZZA_CAST.svg(id, mood)         an SVG string, 250 x 300 units, feet at FEET; mood: wait, meh, grumpy, happy, wow
//   PIZZA_CAST.chef(mood)            Lion in his whites, 250 x 330 units
//   PIZZA_CAST.face(id)              where their eyes are, for the food critic's glasses
//   PIZZA_CAST.texture(scene, key, svg, w, h, then)   draws an SVG into a Phaser picture, then calls then()

const PIZZA_CAST = (() => {
  const OL = '#7a4e32';
  const BOX = { w: 280, h: 300, top: -45, feet: 238 };          // customers (wide enough for Skunky's and Hazel's tails)
  const CHEF = { w: 250, h: 330, top: -75, feet: 238 };         // the chef (room for the hat)
  const NAMES = { tumble: 'Tumble', capy: 'Capy', baba: 'Baba', skunky: 'Skunky', leelee: 'Leelee', jingles: 'Jingles', daisy: 'Daisy',
    mabel: 'Mabel', snowball: 'Pudding', hazel: 'Hazel', pepper: 'Pepper', pip: 'Pip', luigi: 'Luigi', lenteja: 'Lenteja', snowpig: 'Snowball', blueberry: 'Blueberry', cheese: 'Cheese', rosie: 'Rosie', gator: 'Pickle', camel: 'Camel', typhoon: 'Typhoon' };
  const api = { BOX, CHEF, customers: [], ok: false };
  let V = null, stage = null, n = 0;
  const cache = {}, info = {};

  // ---------- the closet's drawings ----------
  function script(src, ms) {
    return new Promise((done) => {
      const s = document.createElement('script'); s.async = true; s.src = src;
      const t = setTimeout(() => done(false), ms);
      s.onerror = () => { clearTimeout(t); done(false); };
      s.onload = () => { clearTimeout(t); done(true); };
      document.head.appendChild(s);
    });
  }
  const good = () => { const C = window.COZY_VISIT; return !!(C && C.drawFriend && typeof C.drawFriend('lion') === 'string'); };
  // The closet lives next door (../dress-up/js/visit.js) on the website AND in the iPhone app's bundle, so every
  // host loads the SAME shared file first (like Cookie Box and Sweet Sleuth): a new friend shows up here with no
  // copy to refresh. Only if that can't be had at all (offline before it was ever kept) do the stand-ins below appear.
  api.ready = (async () => {
    try {
      await script('../dress-up/js/visit.js', 8000);
      if (good()) {
        V = window.COZY_VISIT;
        stage = document.createElement('div');
        stage.style.cssText = 'position:absolute;left:-9999px;top:0;width:250px;height:300px;visibility:hidden;pointer-events:none';
        document.body.appendChild(stage);
        // every friend in the closet comes for pizza (each once), except Lion, who's the chef; a friend
        // added to the closet later joins in by themselves
        const seen = {};
        api.customers = V.friends().filter((f) => f && f.id && f.id !== 'lion' && !seen[f.id] && (seen[f.id] = true) && measure(f.id))
          .map((f) => ({ id: f.id, name: f.name || NAMES[f.id] || f.id }));
        api.ok = !!measure('lion');
      }
    } catch (e) { /* fall through to the stand-ins */ }
    if (!api.customers.length) api.customers = [{ id: 'pal-1', name: 'Biscuit' }, { id: 'pal-2', name: 'Olive' }, { id: 'pal-3', name: 'Basil' }, { id: 'pal-4', name: 'Pesto' }];
    return api;
  })();

  // Draw a friend with only their usual visiting look (for the chef: his whites replace the closet outfit).
  function plain(id) {
    const P = Storage.prototype, get = P.getItem;
    P.getItem = function (k) { return k === 'cozy.wardrobe' ? '{"v":2}' : get.call(this, k); };
    try { return V.drawFriend(id); } finally { P.getItem = get; }
  }

  // A friend's drawing, parsed, with where their body and eyes are (in the drawing's own units).
  function measure(id, bare) {
    const key = id + (bare ? '|bare' : '');
    if (key in info) return info[key];
    let out = null;
    try {
      const text = bare ? plain(id) : V.drawFriend(id);
      stage.innerHTML = text;
      const s = stage.querySelector('svg');
      s.setAttribute('viewBox', '0 -45 250 300'); s.setAttribute('width', '250'); s.setAttribute('height', '300');
      const inv = s.getScreenCTM().inverse();
      const box = (el) => {
        const b = el.getBBox(), m = inv.multiply(el.getScreenCTM());
        const pt = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
        const [x0, y0] = pt(b.x, b.y), [x1, y1] = pt(b.x + b.width, b.y + b.height);
        return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
      };
      const live = (el) => !el.closest('defs,clipPath,mask');
      const body = [...s.querySelectorAll('path')].find((p) => live(p) && /^M70,158/.test(p.getAttribute('d') || ''));
      const bodyCx = body ? box(body).cx : 100;
      const pupils = [...s.querySelectorAll('ellipse')].filter((e) => live(e) && e.getAttribute('rx') === '5.33' && e.getAttribute('ry') === '10.4');
      const eyes = pupils.length === 2 ? pupils.map((e) => box(e)).map((b) => ({ x: b.cx, y: b.cy })).sort((a, b) => a.x - b.x) : null;
      const head = [...s.querySelectorAll('path')].find((p) => live(p) && /^M100,52 C146,52/.test(p.getAttribute('d') || ''));
      // how much bigger than the house body this friend is drawn (Hazel and Skunky: a little)
      const k = body ? (box(body).x1 - box(body).x0) / 83 : 1;
      out = { text, bodyCx, eyes, k, headTop: head ? box(head).y0 : 46,
        // without eyes we can find (Capy's sleepy ones, Jingles' smile), brows and marks go where the house face has them
        face: eyes || [{ x: bodyCx - 23 * k, y: 104 }, { x: bodyCx + 23 * k, y: 104 }] };
      stage.innerHTML = '';
    } catch (e) { out = null; }
    info[key] = out;
    return out;
  }

  const brow = (x, y, side, mood, k) => {
    const sw = mood === 'grumpy' ? 5 : 3.8;
    // side: -1 the left eye, 1 the right. Cross: the inner end dips. Worried: the inner end lifts.
    const a = mood === 'grumpy' ? [[-8.5, -20.5], [7.5, -15]] : [[-8, -15.5], [7, -20]];
    const [p, q] = a.map(([dx, dy]) => [x + side * -dx * k, y + dy * k]);
    return `<path d="M${p[0].toFixed(1)},${p[1].toFixed(1)} L${q[0].toFixed(1)},${q[1].toFixed(1)}" fill="none" stroke="${OL}" stroke-width="${(sw * k).toFixed(1)}" stroke-linecap="round"/>`;
  };
  const smileEye = (x, y, k, c = OL) => `<path d="M${(x - 7.5 * k).toFixed(1)},${(y + 3 * k).toFixed(1)} Q${x.toFixed(1)},${(y - 9.5 * k).toFixed(1)} ${(x + 7.5 * k).toFixed(1)},${(y + 3 * k).toFixed(1)}" fill="none" stroke="${c}" stroke-width="${(3.8 * k).toFixed(1)}" stroke-linecap="round"/>`;
  // a closed eye's lash: from just inside the arc's outer end, out and up (side: -1 the left eye, 1 the right; up -1 for
  // the turned-over sleeping arcs, which are flipped after, so it still ends up pointing up)
  const closedLash = (x, y, side, k, c, up = 1) => `<path d="M${(x + side * 6.6 * k).toFixed(1)},${(y + 1 * k).toFixed(1)} L${(x + side * 11.6 * k).toFixed(1)},${(y + (up > 0 ? -2 : 4) * k).toFixed(1)}" fill="none" stroke="${c}" stroke-width="${(2.6 * k).toFixed(1)}" stroke-linecap="round"/>`;
  // the closet's open-eye lashes: one path, two short straight lines
  const LASH = /^M[-\d.]+,[-\d.]+ L[-\d.]+,[-\d.]+ M[-\d.]+,[-\d.]+ L[-\d.]+,[-\d.]+$/;

  // Put a feeling on a parsed drawing (in the stage), then hand back its text framed on the body.
  function finish(M, mood, frame, extra) {
    stage.innerHTML = M.text;
    const s = stage.querySelector('svg');
    const NS = 'http://www.w3.org/2000/svg';
    const addTop = (markup) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = markup; s.appendChild(g); return g; };
    // the soft shadow belongs under the body, wherever the body is
    const sh = [...s.querySelectorAll('ellipse')].find((e) => e.getAttribute('opacity') === '.08' && !e.closest('defs,clipPath'));
    if (sh) sh.setAttribute('cx', M.bodyCx.toFixed(1));
    if (extra && extra.under) {
      // tucked under the chin: just after the belly, before the head is drawn over it
      const belly = [...s.querySelectorAll('g[clip-path] > ellipse')].find((e) => e.getAttribute('cx') === '100' && !e.closest('defs'));
      const g = document.createElementNS(NS, 'g'); g.innerHTML = extra.under;
      if (belly) belly.parentNode.after(g); else s.appendChild(g);
    }
    if ((mood === 'happy' || mood === 'wow' || mood === 'sleep') && M.eyes) {
      // closed, smiling eyes: the open ones (ring, pupil, sparkle) come off
      [...s.querySelectorAll('ellipse, circle')].forEach((e) => {
        if (e.closest('defs,clipPath,mask')) return;
        const rx = e.getAttribute('rx'), ry = e.getAttribute('ry'), r = e.getAttribute('r');
        if ((rx === '5.33' && ry === '10.4') || (rx === '8' && ry === '13') || r === '1.71') e.remove();
      });
      // the closet's lash (one at each eye's outer top corner, the same short line for everyone who has one) comes off too,
      // and a lash grows from the outer end of each closed eye instead, as Rosie's does in Teacup Cryptics (Jaime, 2026-12-23).
      // On Leelee's dark eye patches the closed eyes are white, like her lashes, so they show.
      let lashC = null;
      [...s.querySelectorAll('path[stroke-width="2.6"]')].forEach((p) => {
        if (p.closest('defs,clipPath,mask') || !LASH.test(p.getAttribute('d') || '')) return;
        lashC = p.getAttribute('stroke') || OL; p.remove();
      });
      const lineC = lashC && lashC !== OL ? lashC : OL;
      // (asleep, the arcs turn over: eyes shut, not smiling)
      addTop(mood === 'sleep' ? `<g transform="translate(0 ${(2 * (M.eyes[0].y + 2)).toFixed(1)}) scale(1 -1)">${M.eyes.map((e, i) => smileEye(e.x, e.y + 3, M.k, lineC) + (lashC ? closedLash(e.x, e.y + 3, i ? 1 : -1, M.k, lashC, -1) : '')).join('')}</g>`
        : M.eyes.map((e, i) => smileEye(e.x, e.y + 1, M.k, lineC) + (lashC ? closedLash(e.x, e.y + 1, i ? 1 : -1, M.k, lashC) : '')).join(''));
    } else if (mood === 'happy' || mood === 'wow') {
      // The friends whose eyes are drawn their own way get their own happy faces.
      const live = (sel) => [...s.querySelectorAll(sel)].filter((e) => !e.closest('defs,clipPath,mask'));
      const arch = (x, y, w, h) => `M${x - w},${y + h / 2} Q${x},${y - h * 1.1} ${x + w},${y + h / 2}`;
      // Cheese: his big round eyes squeeze shut into two smiles
      const big = live('ellipse').filter((e) => e.getAttribute('rx') === '8.2' && e.getAttribute('ry') === '13.2');
      if (big.length === 2) {
        big.forEach((e) => {
          const p = document.createElementNS(NS, 'path');
          p.setAttribute('d', arch(+e.getAttribute('cx'), +e.getAttribute('cy') + 1, 9, 9));
          p.setAttribute('fill', 'none'); p.setAttribute('stroke', OL); p.setAttribute('stroke-width', '5'); p.setAttribute('stroke-linecap', 'round');
          e.after(p);
        });
        live('ellipse').filter((e) => (e.getAttribute('rx') === '8.2' && e.getAttribute('ry') === '13.2') || (e.getAttribute('rx') === '5.6' && e.getAttribute('ry') === '10.6')).forEach((e) => e.remove());
        live('circle').filter((e) => e.getAttribute('r') === '1.9').forEach((e) => e.remove());
      }
      live('path').forEach((e) => {
        const d = e.getAttribute('d') || '';
        // Capy: her sleepy eyes turn up into smiles
        if (/^M63,102 Q72,111 81,102/.test(d)) e.setAttribute('d', arch(72, 104, 10, 9));
        else if (/^M119,102 Q128,111 137,102/.test(d)) e.setAttribute('d', arch(128, 104, 10, 9));
        // Jingles: his smiling eyes crinkle up bigger
        else if (/^M70,114 Q78,104 86,114/.test(d)) { e.setAttribute('d', arch(78, 111, 10.5, 10) + ' ' + arch(122, 111, 10.5, 10)); e.setAttribute('stroke-linecap', 'round'); }
      });
    }
    if (mood === 'meh' || mood === 'grumpy') addTop(M.face.map((e, i) => brow(e.x, e.y, i ? 1 : -1, mood, M.k)).join(''));
    if (mood === 'grumpy') {
      // puffed, cross cheeks: the friend's own cheeks, redder and rounder, so anything drawn over them
      // (Cheese's crumbs) stays on top
      const own = [...s.querySelectorAll('ellipse')].filter((e) => !e.closest('defs,clipPath,mask') && /^#ffb0c0$/i.test(e.getAttribute('fill') || ''));
      if (own.length === 2) own.forEach((e) => {
        e.setAttribute('rx', (+e.getAttribute('rx') * 1.22).toFixed(1)); e.setAttribute('ry', (+e.getAttribute('ry') * 1.42).toFixed(1));
        e.setAttribute('fill', '#f2857a'); e.setAttribute('stroke', OL); e.setAttribute('stroke-width', '3.2');
      });
      else {
        const k = M.k, cy = (M.face[0].y + M.face[1].y) / 2 + 24 * k;
        addTop(M.face.map((e, i) => `<ellipse cx="${(e.x + (i ? 1 : -1) * 15 * k).toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(13.5 * k).toFixed(1)}" ry="${(9.5 * k).toFixed(1)}" fill="#f2857a" stroke="${OL}" stroke-width="${(3.2 * k).toFixed(1)}"/>`).join(''));
      }
    }
    if (extra && extra.over) addTop(extra.over);
    if (mood && mood !== 'wait' && !(extra && extra.noMark)) {
      const ex = Math.min(M.bodyCx + 66 * M.k, M.bodyCx + frame.w / 2 - 24), ey = Math.max(frame.top + 28, M.headTop + 12);
      addTop(`<g transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)}) scale(1.6)">${PIZZA_ART.emoteBody(mood)}</g>`);
    }
    s.setAttribute('viewBox', `${(M.bodyCx - frame.w / 2).toFixed(1)} ${frame.top} ${frame.w} ${frame.h}`);
    s.setAttribute('width', frame.w); s.setAttribute('height', frame.h);
    s.setAttribute('xmlns', NS);
    s.removeAttribute('class'); s.removeAttribute('style');
    // every id in this copy gets its own number, so two pictures never share a clip
    const tag = 'pc' + (++n) + '-';
    let text = new XMLSerializer().serializeToString(s);
    text = text.replace(/\bid="([^"]+)"/g, (m, a) => `id="${tag}${a}"`).replace(/url\(#([^)]+)\)/g, (m, a) => `url(#${tag}${a})`)
      .replace(/href="#([^"]+)"/g, (m, a) => `href="#${tag}${a}"`);
    stage.innerHTML = '';
    return text;
  }

  // A plain stand-in friend, only if the closet's drawings can't be had at all.
  function standIn(id, mood, chef) {
    const fur = { 'pal-1': '#f3d7ae', 'pal-2': '#cfe3bf', 'pal-3': '#c9d9f0', 'pal-4': '#f6c5b0' }[id] || '#ffcf7a';
    const F = chef ? CHEF : BOX;
    const eyes = mood === 'happy' || mood === 'wow' ? smileEye(102, 108, 1) + smileEye(148, 108, 1)
      : `<ellipse cx="102" cy="106" rx="5.33" ry="10.4" fill="${OL}"/><ellipse cx="148" cy="106" rx="5.33" ry="10.4" fill="${OL}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${F.w}" height="${F.h}" viewBox="0 ${F.top} ${F.w} ${F.h}">`
      + `<ellipse cx="125" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>`
      + `<g stroke="${OL}" stroke-width="5" stroke-linejoin="round" fill="${fur}"><circle cx="76" cy="58" r="16"/><circle cx="174" cy="58" r="16"/>`
      + `<path d="M95,158 C85,182 81,206 85,222 C88,236 115,238 121,230 L129,230 C135,238 162,236 165,222 C169,206 165,182 155,158 Z"/>`
      + `<path d="M125,46 C171,46 197,68 197,106 C197,144 167,162 125,162 C83,162 53,144 53,106 C53,68 79,46 125,46 Z"/></g>`
      + (chef ? PIZZA_ART.apron(125) + PIZZA_ART.toque(125, 46) : '')
      + eyes + `<ellipse cx="80" cy="126" rx="11" ry="6.5" fill="#ffb0c0"/><ellipse cx="170" cy="126" rx="11" ry="6.5" fill="#ffb0c0"/>`
      + `<path d="M116,132 Q120.5,137 125,132 Q129.5,137 134,132" fill="none" stroke="${OL}" stroke-width="3.2" stroke-linecap="round"/></svg>`;
  }

  // The food critic's things: round glasses and a notepad.
  function criticBits(M) {
    const [a, b] = M.face, k = M.k, r = 14.5 * k, y = (a.y + b.y) / 2;
    const lens = (e) => `<circle cx="${e.x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#eef7f3" fill-opacity=".4" stroke="${OL}" stroke-width="${(3.6 * k).toFixed(1)}"/>`;
    const px = M.bodyCx + 56 * k, py = 192;
    return lens(a) + lens(b)
      + `<path d="M${(a.x + r).toFixed(1)},${y.toFixed(1)} L${(b.x - r).toFixed(1)},${y.toFixed(1)}" stroke="${OL}" stroke-width="${(3.6 * k).toFixed(1)}" stroke-linecap="round"/>`
      + `<g transform="translate(${px.toFixed(1)} ${py}) rotate(8)"><rect x="-15" y="-19" width="30" height="38" rx="5" fill="#fffaf3" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`
      + `<path d="M-8,-5 H8 M-8,3 H8 M-8,11 H3" stroke="#d9c7a6" stroke-width="3" stroke-linecap="round"/><rect x="-15" y="-19" width="30" height="9" rx="4" fill="#e5534b" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/></g>`;
  }

  api.svg = function (id, mood = 'wait', critic) {
    const key = id + '|' + mood + (critic ? '|critic' : '');
    if (cache[key]) return cache[key];
    const M = V && measure(id);
    return (cache[key] = M ? finish(M, mood, BOX, critic ? { over: criticBits(M) } : null) : standIn(id, mood, false));
  };
  // Lion the chef. mood: wait (his everyday face), happy, meh (worried: something's about to burn) or sleep.
  // He wears the hat and apron picked in the decor shop (a chef's hat and a cream apron to begin with).
  const outfit = () => { try { return { hat: decorLook('hat').id, apron: decorLook('apron') }; } catch (e) { return { hat: 'toque', apron: null }; } };
  api.chefKey = (mood = 'wait') => { const o = outfit(); return 'chef-' + mood + '-' + o.hat + '-' + (o.apron ? o.apron.id : 'cream'); };
  api.chef = function (mood = 'wait') {
    const o = outfit(), key = 'chef|' + mood + '|' + o.hat + '|' + (o.apron ? o.apron.id : 'cream');
    if (cache[key]) return cache[key];
    const M = V && measure('lion', true);
    if (!M) return (cache[key] = standIn('chef', mood, true));
    return (cache[key] = finish(M, mood, CHEF, { under: PIZZA_ART.apronStyled(M.bodyCx, o.apron), over: PIZZA_ART.hat(o.hat, M.bodyCx, M.headTop), noMark: true }));
  };
  // Lion in a given hat and apron (for the decor shop's cards: a look on him before it's bought).
  api.chefDressed = function (hat, apron, mood = 'happy') {
    const key = 'chefD|' + mood + '|' + hat + '|' + (apron ? apron.id : 'cream');
    if (cache[key]) return cache[key];
    const M = V && measure('lion', true);
    if (!M) return (cache[key] = standIn('chef', mood, true));
    return (cache[key] = finish(M, mood, CHEF, { under: PIZZA_ART.apronStyled(M.bodyCx, apron), over: PIZZA_ART.hat(hat, M.bodyCx, M.headTop), noMark: true }));
  };
  api.chefFur = '#ffcf7a';
  // The favourite friends pinned on the closet's Photo wall (five at most: with more pinned, a random five each visit), as square photos for a string of
  // Polaroids: [{ id, svg }], framed on the face the way the closet's own Photo wall frames them.
  const FACE = { hazel: [100, 101, 180], skunky: [100, 101, 180],   // (2026-12-23) Hazel and Skunky are drawn centred now
    lion: [100, 106, 198], rosie: [100, 146, 196], cheese: [100, 110, 184] };
  api.favourites = function (px) {
    const out = [];
    try {
      if (!V) return out;
      for (const id of (V.someFavourites ? V.someFavourites(5) : V.favourites() || []).slice(0, 5)) {
        const [cx, cy] = FACE[id] || [100, 104, 176], dy = cy - 104;
        const svg = V.drawFriend(id, { viewBox: [cx - 112, -30 + (Math.abs(dy) > 10 ? dy : 0), 224, 224].join(' '), px });
        if (typeof svg === 'string' && /^\s*<svg[\s>]/.test(svg)) out.push({ id, svg });
      }
    } catch (e) { /* no photos, then */ }
    return out;
  };
  api.face = (id) => { const M = V && measure(id); return M ? { eyes: M.face, bodyCx: M.bodyCx, k: M.k } : { eyes: [{ x: 102, y: 106 }, { x: 148, y: 106 }], bodyCx: 125, k: 1 }; };

  // Draw an SVG into a Phaser picture of w x h pixels. then() runs once it's there.
  api.texture = function (scene, key, text, w, h, then) {
    if (scene.textures.exists(key)) { if (then) then(); return; }
    const im = new Image();
    im.onload = () => {
      if (!scene.sys || !scene.textures || scene.textures.exists(key)) { if (then && scene.textures && scene.textures.exists(key)) then(); return; }
      const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      scene.textures.addCanvas(key, c);
      if (then) then();
    };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text);
  };
  // Queue the chef's pictures in a scene's preload().
  api.preloadChef = function (scene, px) {
    const h = Math.round(px), w = Math.round(h * CHEF.w / CHEF.h);
    ['wait', 'happy', 'meh', 'sleep'].forEach((m) => {
      const key = api.chefKey(m);
      if (scene.textures.exists(key)) return;
      scene.load.svg(key, URL.createObjectURL(new Blob([api.chef(m)], { type: 'image/svg+xml' })), { width: w, height: h });
    });
    if (!scene.textures.exists('chef-paws')) scene.load.svg('chef-paws', URL.createObjectURL(new Blob([PIZZA_ART.pawPair(api.chefFur)], { type: 'image/svg+xml' })), { width: 240, height: 80 });
    if (!scene.textures.exists('chef-paw')) scene.load.svg('chef-paw', URL.createObjectURL(new Blob([PIZZA_ART.paws(api.chefFur)], { type: 'image/svg+xml' })), { width: 90, height: 80 });
  };
  return api;
})();
