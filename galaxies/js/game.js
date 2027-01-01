// The game: board drawing, painting by drag, undo, hints, saving and the win moment. Endless only (Jaime,
// 2026-12-27): every puzzle is a fresh one at the chosen size and difficulty, like Little Constellations.
(() => {
  "use strict";
  // The look (2026-12-31): Lantern Graveyard (the default) or Firefly Bayou, from art.js. TH is the one in use.
  const X = window.Galaxies, THEMES = window.THEMES;
  let TH = THEMES[THEMES.DEFAULT];
  const SIZES = [5, 7, 10], DIFFS = ["easy", "medium", "hard"];
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const KEY = "galaxies:v1";
  const U = 10, M = 0;              // board units: one square is 10 (features may reach past the edge, over the wall)
  const NCOL = TH.colours.length;
  const $ = id => document.getElementById(id);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- saved state ----------
  const blank = () => ({ cur: { n: 5, diff: "easy" }, games: {}, best: {}, endless: {},
    opts: { mistakes: true, sound: true, mirror: false }, seenHelp: false, v: 2 });
  let S;
  const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
  try { const raw = JSON.parse(localStorage.getItem(KEY)); S = Object.assign(blank(), isObj(raw) ? raw : {}); } catch { S = blank(); }
  for (const k of ["cur", "games", "best", "endless"]) if (!isObj(S[k])) S[k] = blank()[k];   // a damaged save can't stop the game
  S.opts = Object.assign(blank().opts, isObj(S.opts) ? S.opts : {});
  if ((S.v || 1) < 2) { S.opts.mirror = false; S.v = 2; }   // the mirror helper is now off unless you switch it on
  // An old save (with numbered puzzles and a Daily) lets them go quietly: its endless boards, endless best times and
  // counts stay, and everything it ever solved is kept as one wins count for the arcade card.
  if (!Number.isFinite(S.wins) || S.wins < 0) {
    let w = 0;
    try {
      if (isObj(S.solved)) Object.values(S.solved).forEach(v => { if (Array.isArray(v)) w += v.length; });
      Object.values(S.endless).forEach(v => { if (Number.isFinite(v) && v > 0) w += v; });
      if (isObj(S.daily)) w += Object.values(S.daily).filter(Boolean).length;
    } catch { /* a damaged old save: start the count afresh */ }
    S.wins = w;
  }
  delete S.mode; delete S.solved; delete S.daily;
  Object.keys(S.games).forEach(k => { if (!k.startsWith("E-")) delete S.games[k]; });
  Object.keys(S.best).forEach(k => { if (!k.startsWith("endless-")) delete S.best[k]; });
  if (!SIZES.includes(S.cur.n)) S.cur.n = 5;
  if (!DIFFS.includes(S.cur.diff)) S.cur.diff = "easy";
  if (!THEMES[S.theme] || !THEMES.order.includes(S.theme)) S.theme = THEMES.DEFAULT;   // the first visit is always the Graveyard
  TH = THEMES[S.theme];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private browsing: play on without saving */ } };

  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const sd = (n, d) => n + "-" + d;
  const gameKey = (n, d) => `E-${sd(n, d)}`;
  const bestKey = (n, d) => `endless-${sd(n, d)}`;

  // ---------- the current game ----------
  let n, diff, G, P, sol, own, coreOf, col, hist, done, busy = false, hintsUsed;
  const undressed = new Set();   // during the win show: monsters still waiting for their dress-up beat
  const popAt = new Map();   // monster -> when its hide re-popped at the win (so a redraw keeps the pop running)
  let el = {};

  // A new player's very first puzzle (5x5 Easy) is hand-picked to teach: a 3 by 3 monster with its eye in the middle of a square,
  // and straight monsters whose eyes sit on lines. Checked: plain logic solves it and it has one answer.
  const TEACH = { dots: [{ x: 3, y: 3 }, { x: 5, y: 9 }, { x: 4, y: 7 }, { x: 9, y: 4 }, { x: 7, y: 3 }],
    solution: "0004300043000432222311111".split("").map(Number) };
  const isTeach = g => g && g.teach;
  function makeFor(nn, dd, first) {
    if (first && nn === 5 && dd === "easy") return Object.assign({ teach: true }, TEACH);
    let seed = (Math.random() * 2 ** 31) | 0;
    for (;;) { const pz = X.generate(nn, nn, dd, seed); if (pz) return pz; seed = (seed + 7919) >>> 0; }
  }

  /* Tips: first 3 games only (house rule, handbook style-guide.md "Tips: first 3 games only").
     Copied, not shared. KEY must start with one of this game's saves: prefixes in arcade/js/games.js so
     Move my progress carries it. SEL picks the static tip element(s). Call firstTips.done(id) once per game
     that ends: won, or left unfinished for a new one (the id stops one game counting twice).
     After the 3rd, the tip fades out once; on later loads it's hidden from the start. visibility, not
     display, so nothing around it moves. */
  const firstTips = (function (KEY, SEL) {
    const LIMIT = 3;
    let last = null;
    const count = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
    function hide(fade) {
      if (!SEL) return;   // no element to hide: callers gate the text with firstTips.on
      document.querySelectorAll(SEL).forEach((el) => {
        if (!fade) { el.style.visibility = "hidden"; return; }
        el.style.transition = "opacity .9s ease";
        el.style.opacity = "0";
        setTimeout(() => { if (el.matches(SEL)) el.style.visibility = "hidden"; else el.style.opacity = ""; }, 950);   // a feedback line came in meanwhile: keep it
      });
    }
    if (count() >= LIMIT) hide(false);
    return {
      get on() { return count() < LIMIT; },
      done(id) {
        if (id !== undefined && id === last) return;
        last = id;
        const n = count();
        if (n >= LIMIT) return;
        try { localStorage.setItem(KEY, String(n + 1)); } catch (e) {}
        if (n + 1 >= LIMIT) hide(true);
      },
    };
  })("galaxies:tips", null);
  const tipId = g => JSON.stringify(g.dots);   // one puzzle counts once for firstTips

  // open the game for this size and difficulty: carry on a saved one, or make a fresh puzzle
  function loadGame(nn, dd, fresh) {
    n = nn; diff = dd; S.cur = { n, diff };
    const k = gameKey(n, diff), saved = S.games[k];
    if (fresh && isObj(saved) && !saved.done && Array.isArray(saved.dots) && saved.hist && saved.hist.length) firstTips.done(tipId(saved));   // New leaves this one unfinished
    const carry = !fresh && isObj(saved) && Array.isArray(saved.sol) && saved.sol.length === n * n && Array.isArray(saved.dots) && saved.dots.length > 0 && !saved.done;
    hideRibbon(); stopEyeRain();
    if (carry) return start(saved);
    busy = true; $("board").classList.add("busy");
    setTimeout(() => {   // let the "making a puzzle" note paint first
      const pz = makeFor(n, diff, !fresh && !S.wins);
      busy = false; $("board").classList.remove("busy");
      start({ idx: -1, dots: pz.dots, sol: pz.solution, own: null, hist: [], time: 0, done: false, hints: 0, teach: !!pz.teach });
    }, 30);
  }

  function start(g) {
    SND.stopWin();
    G = g;
    P = { w: n, h: n, dots: g.dots };
    sol = g.sol;
    const N = n * n, D = P.dots.length;
    coreOf = new Int16Array(N).fill(-1);
    for (let d = 0; d < D; d++) X.core(P, d).forEach(i => { coreOf[i] = d; });
    own = Int16Array.from(coreOf);
    if (g.own && g.own.length === N) for (let i = 0; i < N; i++) own[i] = coreOf[i] >= 0 ? coreOf[i] : g.own[i];
    col = X.colourise({ w: n, h: n, dots: P.dots, solution: sol }, NCOL);   // also each monster's type (neighbours differ)
    undressed.clear();
    hist = g.hist || []; done = !!g.done; hintsUsed = g.hints || 0;
    fullNoted = own.every(v => v >= 0);   // a saved full board says "so close" only after a new move
    elapsed = g.time || 0;
    clock.reset(elapsed / 1000);
    sel = -1;
    stopWinShow();
    lfFloor = null;
    hangArt();
    buildBoard();
    renderAll();
    renderChrome();
    fitBoard();
    if (done) showWonBoard(true);
    persist();
    startTimer();
  }

  function persist() {
    if (!G) return;
    if (clock.running && !done) elapsed = Math.max(elapsed, clock.sec * 1000);
    Object.assign(G, { own: Array.from(own), hist: hist.slice(-400), time: Math.round(elapsed), done, hints: hintsUsed });
    S.games[gameKey(n, diff)] = G;
    save();
  }

  // ---------- timer: the house clock (house-clock.js, consistency pass 2026-12-30) ----------
  // It pauses by itself while the tab is hidden or a sheet is open; the "Show the clock" switch can hide it (the
  // best still counts). elapsed stays in ms, as the saves always had it.
  let elapsed = 0;
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: s => { if (!done) elapsed = Math.max(elapsed, s * 1000); } });
  function startTimer() { if (!done) clock.start(elapsed / 1000); }
  const fmt = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(ss).padStart(2, "0"); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });
  window.addEventListener("pagehide", persist);
  setInterval(() => { if (!done && G) persist(); }, 5000);

  // ---------- drawing the board ----------
  const eyeXY = d => [P.dots[d].x * U / 2, P.dots[d].y * U / 2];
  // Each monster is one creature of its type (TH.species[col[d]]: neighbours are always different types), drawn by
  // art.js from the squares it has so far: its body, then its features (over every body), then its face and eyes
  // (their own layers, so they can blink, look at your finger, chomp and cheer). Nothing here looks at the answer.
  // the unsure face: a wide wobbly mouth and a sweat drop (shown by .face.unsure in style.css)
  // (2026-12-31: its worried brows and sweat drop now sit with the eyes, in the eye layer, where they show)
  const HMM = `<g class="hmm"><path class="wob" d="M-2.4 3.9q.6-.9 1.2 0t1.2 0t1.2 0t1.2 0"/></g>`;
  // the three moods, readable at a glance (2026-12-31, Jaime: after the redesign happy and not-happy looked too alike):
  //  - happy (exactly right, .on): eyes shut in happy arcs, a big open smile, rosy cheeks, a soft glow round the face;
  //  - unsure (closed in, balanced, wrong shape): sad lids, raised worried brows, a sweat drop, a wobbly mouth;
  //  - growing: its own open eyes and a calm flat mouth.
  // The face layer holds the mouths; each eye holds its three looks (.lid, .joy, .worry) and wears the same classes.
  const HALO = `<circle class="halo" r="5.8" fill="url(#joyglow)"/>`;
  const GLOW = `<defs><radialGradient id="joyglow"><stop offset="0" stop-color="#fffbe8" stop-opacity=".34"/><stop offset=".6" stop-color="#fffbe8" stop-opacity=".14"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></radialGradient></defs>`;
  const eyeLooks = (sp, body, brow) => `<g class="joy">${TH.joySvg(sp, sp.fill)}</g><g class="worry">${TH.eyesSvg(sp, body, brow, "worry")}</g>`;
  const specOf = d => TH.species[col[d] % TH.species.length];
  function buildBoard() {
    const W = n * U, svg = $("svg"), D = P.dots.length;
    svg.setAttribute("viewBox", `0 0 ${W} ${W}`);
    let grid = "", faces = "", eyes = "", flashes = "", bads = "";
    for (let k = 0; k < n * n; k++) {
      const r = Math.floor(k / n), c = k % n;
      flashes += `<rect class="flash" data-k="${k}" x="${c * U + .8}" y="${r * U + .8}" width="${U - 1.6}" height="${U - 1.6}" rx="2"/>`;
      bads += `<circle class="bad" data-k="${k}" cx="${c * U + U / 2}" cy="${r * U + U / 2}" r="1" opacity="0"/>`;
    }
    for (let i = 1; i < n; i++) grid += `M${i * U} .6V${n * U - .6}M.6 ${i * U}H${n * U - .6}`;
    for (let d = 0; d < D; d++) {
      const [x, y] = eyeXY(d), sp = specOf(d);
      faces += `<g class="face" data-d="${d}" transform="translate(${x} ${y})"><g class="marks"></g><g class="fin">${HALO}<g class="shut">${TH.smileSvg(sp)}</g><g class="open">${TH.openSvg(sp)}</g></g><g class="mute">${TH.shutSvg(sp)}</g>${HMM}</g>`;
      // every eye blinks on its own little timer
      const dur = 5 + ((d * 37) % 23) / 5, delay = -((d * 53) % 47) / 5;
      eyes += `<g class="eye" data-d="${d}" transform="translate(${x} ${y})"><circle class="selring" r="3.7"/><g class="lid" style="animation-duration:${dur}s;animation-delay:${delay}s">${TH.eyesSvg(sp, sp.light, sp.fill)}</g>${eyeLooks(sp, sp.light, sp.fill)}</g>`;
    }
    svg.innerHTML = `${GLOW}<rect class="field" width="${W}" height="${W}"/><path class="grid" d="${grid}"/><g id="bodies"></g><g id="feats"></g><g>${flashes}</g><g>${bads}</g><g>${faces}</g><g>${eyes}</g>`;
    const pick = (sel, attr, len) => { const a = new Array(len); svg.querySelectorAll(sel).forEach(x => a[+x.dataset[attr]] = x); return a; };
    el = { flash: pick(".flash", "k", n * n), bad: pick(".bad", "k", n * n), face: pick(".face", "d", D), eye: pick(".eye", "d", D), bodies: $("bodies"), feats: $("feats") };
    el.look = el.eye.map(e => [...e.querySelectorAll(".look")]);
    el.skins = el.eye.map(e => [...e.querySelectorAll(".skin")]);
    el.brow = el.eye.map(e => e.querySelector(".brow"));
    el.marks = el.face.map(g => g.querySelector(".marks"));
    $("board").classList.remove("won");
    fitBoard();
  }
  // every monster's body and features, from the squares painted so far. full: finished (its own colour, all its
  // features, its own mouth, its full hide); otherwise growing (the light tint, its top feature, a shut mouth). At the
  // win each hide re-pops on its dress-up beat.
  function drawBodies(fin) {
    const D = P.dots.length, cells = Array.from({ length: D }, () => []);
    for (let k = 0; k < n * n; k++) if (own[k] >= 0) cells[own[k]].push([k % n, Math.floor(k / n)]);
    const boxes = P.dots.map(dt => TH.faceBox(dt, U, 0, 0));
    let b = "", o = "";
    for (let d = 0; d < D; d++) {
      const full = done || !!(fin && fin[d]), pa = popAt.get(d), age = pa == null ? -1 : performance.now() - pa;
      const r = TH.creature(specOf(d), cells[d], P.dots[d], U, 0, 0, full, boxes.filter((_, j) => j !== d), { hide: full, pop: age >= 0 && age < 420 ? age : -1, id: `hd${d}` });
      b += r.body; o += r.over;
    }
    el.bodies.innerHTML = b; el.feats.innerHTML = o;
  }

  const TABLET = matchMedia("(min-width: 700px) and (min-height: 700px)");
  // The crypt (or the dock) under the board: the lawn (or the water) sits in its wall, the churchyard (or the swamp)
  // stands behind the buttons, and the crypt's front with the monster in its door is at the very bottom, reaching
  // into the home-bar space. It only appears where it costs the board at most 9% of its size; on short screens it
  // hides and nothing moves. (The old bed's layout, with new art.)
  const SHORT = matchMedia("(max-height: 620px)"), BED = $("bed"), ROOM = document.querySelector(".room");
  // the wall round the board (behind it), and the ivy, crows or posts on it (in front)
  const FRAME = document.createElement("div"); FRAME.className = "bframe"; FRAME.setAttribute("aria-hidden", "true"); $("app").prepend(FRAME);
  const FOVER = document.createElement("div"); FOVER.className = "bframe-over"; FOVER.setAttribute("aria-hidden", "true"); $("app").appendChild(FOVER);
  // the scenery behind everything: the churchyard (or swamp) behind the buttons, the moon, the boughs across the top
  const YARD = document.createElement("div"); YARD.className = "yard"; ROOM.appendChild(YARD);
  const MOONEL = document.createElement("div"); MOONEL.className = "moon"; ROOM.appendChild(MOONEL);
  const TOPEL = document.createElement("div"); TOPEL.className = "topart"; ROOM.prepend(TOPEL);
  let frameKey = "", yardKey = "", topKey = "";
  const WIDE = matchMedia("(min-width: 700px) and (min-height: 700px) and (orientation: landscape)");
  const BED_GAP = 10;   // between the buttons and the crypt's top (.bed-on .bed margin-top in style.css)
  const frameW = () => TABLET.matches ? 17 : 12;   // the wall round the board, each side
  let bedH = 0, padBottom = 0, bubble = false, bedKey = "";
  function fitBoard() {
    if (!n) return;
    const wrap = $("board-wrap"), body = document.body, tip = $("hint"), FR = frameW();
    // measure the room as it is with no crypt, then decide
    body.classList.remove("bed-on", "bubble"); BED.style.height = "0"; tip.style.cssText = "";
    const padB = padBottom = parseFloat(getComputedStyle($("app")).paddingBottom) || 0;
    // where the tip sits under the buttons it becomes the lurker's speech bubble, so its line is free for the crypt
    const tipH = WIDE.matches || !tip.offsetHeight ? 0 : tip.offsetHeight + (parseFloat(getComputedStyle(tip).marginTop) || 0);
    const w = wrap.clientWidth - 10 - 2 * FR, h = wrap.clientHeight - 16 - 2 * FR;
    const cap = TABLET.matches ? Math.min(820, n * 110 + 180) : n * 70 + 80;   // iPad: the board grows to fill the screen
    let bw = Math.floor(Math.max(200, Math.min(w, h, cap))), nb = 0;
    if (!SHORT.matches && bw > 200) {
      const can = Math.max(0, h - Math.min(w, cap)) + bw * .09 + padB + tipH - BED_GAP;
      if (can >= (tipH ? 58 : 46)) { nb = Math.round(Math.min(TABLET.matches ? 100 : 72, can)); bw = Math.floor(Math.max(200, Math.min(w, cap, h - Math.max(0, nb + BED_GAP - padB - tipH)))); }
    }
    bedH = nb; bubble = nb > 0 && tipH > 0;
    body.classList.toggle("bed-on", nb > 0); body.classList.toggle("bubble", bubble);
    BED.style.height = nb + "px";
    document.documentElement.style.setProperty("--bw", bw + "px");
    document.documentElement.style.setProperty("--fr", FR + "px");
    placeScene();
  }
  // line the scenery up with the board: the wall round it, the crypt, the speech bubble, the churchyard, the moon
  function placeScene() {
    const a = $("app").getBoundingClientRect(), b = $("board").getBoundingClientRect(), FR = frameW(), W = innerWidth, H = innerHeight;
    if (!b.width) return;
    let floor = SHORT.matches ? H * .7 : b.top + b.height * .62;
    const cr = document.querySelector(".controls").getBoundingClientRect();
    if (bedH) {
      const bwid = Math.round(b.width), key = TH.id + bwid + "x" + bedH + bubble + lfFloor;
      if (key !== bedKey) { bedKey = key; BED.innerHTML = TH.room.bed(bwid, bedH, bubble, lfFloor); }
      const bd = BED.getBoundingClientRect();
      floor = bd.top;
      if (bubble) {   // the tip, as the lurker's speech bubble: clear of the home bar at the very bottom
        const g = TH.room.bedGeom(bwid, bedH, true), off = g.bubbleOff ? g.bubbleOff(!!lfFloor) : (lfFloor ? (LF.DX + 15) : 37) * g.k;
        const left = b.left + g.mx + off + 13, right = b.right - g.leg - 5;
        const bottom = bd.bottom - (padBottom >= 20 ? 19 : 8), topB = Math.min(bd.top + g.gy + 3, bottom - 52);
        $("hint").style.cssText = `left:${(left - a.left).toFixed(1)}px;width:${(right - left).toFixed(1)}px;top:${(topB - a.top).toFixed(1)}px;height:${(bottom - topB).toFixed(1)}px`;
        fitTip();
      }
    }
    document.documentElement.style.setProperty("--floor-y", Math.round(floor) + "px");
    // the wall round the board, and what sits on it
    const fw = Math.round(b.width) + 2 * FR, fk = TH.id + fw + "x" + FR;
    if (fk !== frameKey) { frameKey = fk; FRAME.innerHTML = TH.room.frame(fw, FR); FOVER.innerHTML = TH.room.frameOver(fw, FR); }
    const fl = (b.left - a.left - FR).toFixed(1), ft = (b.top - a.top - FR).toFixed(1);
    FRAME.style.cssText = FOVER.style.cssText = `left:${fl}px;top:${ft}px`;
    // the moon, in the free space left of the size row (hidden where there is none)
    const sr = $("sizes").getBoundingClientRect(), free = sr.left - 6, mw = Math.min(TABLET.matches ? 92 : 70, free - 10);
    let moonX = null;
    if (mw >= 44 && sr.width) { const mh = mw * 62 / 96, ml = Math.max(4, (free - mw) / 2 + 2);
      MOONEL.style.cssText = `left:${ml.toFixed(1)}px;top:${(sr.top + sr.height / 2 - mh / 2).toFixed(1)}px;width:${mw.toFixed(1)}px;height:${mh.toFixed(1)}px`;
      moonX = ml + mw * .57;
    } else MOONEL.style.cssText = "display:none";
    if (!MOONEL.firstChild || MOONEL.dataset.t !== TH.id) { MOONEL.innerHTML = TH.room.moonArt(); MOONEL.dataset.t = TH.id; }
    // the churchyard (or swamp): its ground where the buttons stand (or just above the crypt beside the board on an
    // iPad on its side), down to the crypt's top; the board hides whatever reaches up behind it
    const k = Math.max(.85, Math.min(1.6, W / 390));
    const bottom = bedH ? floor : H;
    const below = cr.top > b.bottom - 4 && cr.top < bottom;
    let base = below ? cr.top + 6 : Math.min(bottom - 14, b.bottom + 54 * k);
    base = Math.min(base, bottom - 14);
    const gy = Math.round(bottom - base), yh = Math.round(gy + 128 * k), yk = [TH.id, W, yh, gy, k.toFixed(2), moonX == null ? "" : Math.round(moonX)].join();
    if (yk !== yardKey) { yardKey = yk; YARD.innerHTML = TH.room.yard(W, yh, k, gy, moonX); }
    YARD.style.cssText = `top:${(bottom - yh).toFixed(1)}px`;
    const tk = TH.id + W;
    if (tk !== topKey) { topKey = tk; TOPEL.innerHTML = TH.room.top ? TH.room.top(W, Math.max(.9, Math.min(1.5, W / 390))) : ""; }
    // the crows (or fireflies) on the sky keep well clear of every button, pill, word and the board (they drift a few px)
    const ui = [...document.querySelectorAll(".hf-plate, .hf-orn, .hf-btn, .tab, .theme-seg, .hs-chip, .btn, .hint, .wallart svg, .moon, .bframe")].map(e => e.getBoundingClientRect()).filter(r => r.width);
    for (const f of document.querySelectorAll(".room .ff")) { f.style.visibility = ""; const r = f.getBoundingClientRect(); if (!r.width) continue;
      if (ui.some(u => r.right + 18 > u.left && r.left - 18 < u.right && r.bottom + 18 > u.top && r.top - 18 < u.bottom) || r.bottom + 10 > bottom - yh + 40 * k) f.style.visibility = "hidden"; }
  }
  window.addEventListener("resize", fitBoard);
  if (window.ResizeObserver) new ResizeObserver(fitBoard).observe($("board-wrap"));
  // the bed and the quilt drop follow the board itself too, so they are never drawn to a board that is still settling
  if (window.ResizeObserver) new ResizeObserver(() => { if (n) placeScene(); }).observe($("board"));
  window.addEventListener("load", fitBoard);
  if (document.fonts) document.fonts.ready.then(fitBoard);

  // Which monsters smile (2026-12-26, Jaime: a smile used to come for any closed, balanced shape, even a wrong one).
  // A smile now always means "this monster is exactly right":
  //  - fin: its squares are exactly its answer shape, and you've grown it (so an empty board gives nothing away),
  //    or it is a ready-made little one whose eye already covers its whole answer (happy from the start);
  //  - unsure: closed in (no empty square beside it) and balanced, but not the right shape: a wobbly mouth, no smile.
  // Every puzzle has one answer, so a full board of smiles is exactly the win.
  function finished() {
    const res = X.check(P, Array.from(own)), D = P.dots.length;
    const exact = new Array(D).fill(true), grown = new Array(D).fill(false), closed = new Array(D).fill(true), ready = new Array(D).fill(true);
    for (let i = 0; i < n * n; i++) {
      if (own[i] >= 0 && own[i] !== sol[i]) exact[own[i]] = false;
      if (own[i] !== sol[i]) exact[sol[i]] = false;
      if (own[i] >= 0 && coreOf[i] < 0) grown[own[i]] = true;
      if (coreOf[i] !== sol[i]) ready[sol[i]] = false;   // its answer is more than the squares its eye touches
      if (own[i] < 0) for (const j of X.neighbours(P, i)) if (own[j] >= 0) closed[own[j]] = false;
    }
    const fin = res.ok.map((ok, d) => ok && exact[d] && (grown[d] || ready[d]));
    const unsure = res.ok.map((ok, d) => ok && closed[d] && grown[d] && !exact[d]);
    return { fin, unsure, ready, solved: res.solved };
  }
  // Missing twins: a painted square whose twin straight across its eye is off the board or already another
  // monster's gets a small pink dot (Show missing twins, on by default). Jaime, 2026-12-26: the dashed ghost twins
  // tried in between read as confusing (ghosts squashed against the board edge), so the old dots are back, and the
  // words now say what a dot really means: "no twin across the eye", not "wrong square".
  const broken = k => { const d = own[k]; if (d < 0) return false; const m = X.mirror(P, k, d); return m < 0 || (own[m] >= 0 && own[m] !== d); };

  function renderAll() {
    const { fin, unsure, ready } = finished();
    for (let k = 0; k < n * n; k++) el.bad[k].setAttribute("opacity", S.opts.mistakes && !done && broken(k) ? "1" : "0");
    drawBodies(fin);
    el.face.forEach((f, d) => {
      const full = done || fin[d], sp = specOf(d);
      f.classList.toggle("on", full); f.classList.toggle("unsure", !full && unsure[d]);
      el.eye[d].classList.toggle("on", full); el.eye[d].classList.toggle("unsure", !full && unsure[d]);
      if (f._full !== full) {   // a finished monster's eyelids, brow and marks take its own colour
        f._full = full;
        el.marks[d].innerHTML = TH.marksSvg(sp, full);
        el.skins[d].forEach(s => { s.style.fill = full ? sp.fill : sp.light; });
        if (el.brow[d]) el.brow[d].style.fill = full ? sp.deep : sp.fill;
      }
    });
    const left = own.reduce((a, v) => a + (v < 0 ? 1 : 0), 0);
    $("svg").setAttribute("aria-label", `Puzzle board, ${n} by ${n}, with ${P.dots.length} monsters. ${left} squares still to fill.`);
    $("undo-btn").disabled = !hist.length || done;
    $("restart-btn").disabled = done || !own.some((v, k) => v >= 0 && coreOf[k] < 0);
    $("hint-btn").disabled = done;
    if (!own.every(v => v >= 0)) fullNoted = false;
    updateTip(fin, unsure, ready);
  }

  // the friendly tip under the board
  const TIPS = [
    "The face is always bang in the middle of its monster.",
    "Every square on one side of a face has a twin on the other side.",
    "A square no other monster can reach must belong to the one that can.",
    "Edges and corners are handy: a monster can't spill off the board.",
    "Stuck? Hint fills in a square you can be sure of.",
  ];
  let tipOverride = "", tipTimer = 0, fullNoted = false;
  function say(msg, ms = 3200) { tipOverride = msg; clearTimeout(tipTimer); tipTimer = setTimeout(() => { tipOverride = ""; if (G) renderAll(); }, ms); $("hint").textContent = msg; $("hint").style.visibility = ""; fitTip(); }
  // the speech bubble has a fixed size: a longer tip steps its letters down a little rather than spilling out of it
  function fitTip() {
    const h = $("hint"); h.style.fontSize = "";
    if (!document.body.classList.contains("bubble")) return;
    for (let f = 12; h.scrollHeight > h.clientHeight + 1 && f >= 9.5; f -= .5) h.style.fontSize = f + "px";
  }
  function updateTip(fin, unsure, ready) {
    if (tipOverride) return;
    let t, how = false;
    const anyPainted = own.some((v, k) => v >= 0 && coreOf[k] < 0);
    if (done) t = "Solved! Tap New for another.";
    else if (isTeach(G) && !fin[0]) t = "Tip: the top-left face is in the middle of a square, so grow that monster the same amount on every side.";
    else if (isTeach(G)) t = "Lovely! Every face is the exact centre of its monster, even when it sits on a line.";
    else if (!anyPainted) t = ready.some(Boolean) ? "Some little monsters are happy already. Tap another face to start." : TH.words.startTip, how = true;
    else if (S.opts.mistakes && own.some((v, k) => broken(k))) t = "Pink dot: that square's twin across the face is blocked or off the board.";
    else if (own.every(v => v >= 0)) t = "So close! The monsters without a smile need another look.";
    else if (unsure.some(Boolean)) t = "Wobbly mouth: balanced, but not the right shape yet.";
    else t = TIPS[Math.floor(hist.length / 6) % TIPS.length], how = true;
    // the how-to lines (start line, rotating tips) show for your first 3 games only; the bubble hides while it would
    // hold just those, but still comes for feedback (pink dot, so close, solved...). visibility, so nothing moves.
    $("hint").style.visibility = how && !firstTips.on ? "hidden" : "";
    if ($("hint").textContent !== t) { $("hint").textContent = t; fitTip(); }
  }

  // ---------- making moves ----------
  // a move is a list of [square, before, after]
  let lastSound = 0;
  function sound(kind) {
    const now = performance.now(); if (now - lastSound < 55) return; lastSound = now;
    SND.buzz("select");   // one tick per new square, inside the same throttle as the sound
    if (kind === "paint") SND.sun(); else if (kind === "erase") SND.tick(); else SND.tap();
  }
  function commit(move) {
    if (!move.length) return;
    hist.push(move);
    const was = el.face.map(g => g.classList.contains("on")), wasUnsure = el.face.map(g => g.classList.contains("unsure"));
    renderAll();
    persist();
    checkWin();
    soClose();
    if (!done && !reduced()) el.face.forEach((g, d) => { if (!was[d] && g.classList.contains("on")) hop(d); });
    // a monster that has just closed in balanced but wrong: a little unsure wobble, and (once ever) a word on what it means
    const nowUnsure = el.face.filter((g, d) => !done && !wasUnsure[d] && g.classList.contains("unsure") && !g.classList.contains("on"));
    if (nowUnsure.length && !reduced()) nowUnsure.forEach(g => { g.classList.remove("wobble"); void g.getBBox(); g.classList.add("wobble"); setTimeout(() => g.classList.remove("wobble"), 700); });
    if (nowUnsure.length && !S.seenWobble && !own.every(v => v >= 0)) { S.seenWobble = true; save(); say("Wobbly mouth: balanced, but not the right shape yet.", 4200); }
  }
  // set one square (and, with the mirror helper, its twin); `rec` remembers each square's value before the stroke
  function paint(k, d, rec) {
    if (k < 0 || coreOf[k] >= 0 || own[k] === d) return false;
    const set = (i, v) => { if (!rec.has(i)) rec.set(i, own[i]); own[i] = v; };
    set(k, d);
    if (S.opts.mirror) { const m = X.mirror(P, k, d); if (m >= 0 && coreOf[m] < 0) set(m, d); }
    return true;
  }
  function erase(k, rec) {
    if (k < 0 || coreOf[k] >= 0 || own[k] < 0) return false;
    const d = own[k], set = (i) => { if (!rec.has(i)) rec.set(i, own[i]); own[i] = -1; };
    set(k);
    if (S.opts.mirror) { const m = X.mirror(P, k, d); if (m >= 0 && own[m] === d && coreOf[m] < 0) set(m); }
    return true;
  }
  const toMove = rec => { const mv = []; rec.forEach((prev, i) => { if (own[i] !== prev) mv.push([i, prev, own[i]]); }); return mv; };

  function undo() {
    if (done || !hist.length) return;
    const move = hist.pop();
    for (let i = move.length - 1; i >= 0; i--) own[move[i][0]] = move[i][1];
    SND.tick(); SND.buzz("light"); renderAll(); persist();
  }
  function restart() {
    if (done) return;
    const rec = new Map();
    for (let k = 0; k < n * n; k++) if (coreOf[k] < 0 && own[k] >= 0) { rec.set(k, own[k]); own[k] = -1; }
    if (!rec.size) return;
    hist.push(toMove(rec)); SND.tick(); SND.buzz("light"); renderAll(); persist();
    say("All clear. Undo brings it back if you like.");
  }

  // ---------- pointer: press a monster, drag to paint; tap to clear ----------
  const svg = $("svg");
  function toUnits(ev) {
    const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse()); return { x: p.x, y: p.y };
  }
  const cellAt = p => { const c = Math.floor(p.x / U), r = Math.floor(p.y / U); return c < 0 || r < 0 || c >= n || r >= n ? -1 : r * n + c; };
  function dotAt(p) {
    let best = -1, bd = 3.4;
    P.dots.forEach((_, d) => { const [x, y] = eyeXY(d), dd = Math.hypot(p.x - x, p.y - y); if (dd < bd) { bd = dd; best = d; } });
    return best;
  }
  // every monster watches your finger
  function look(p) {
    el.eye.forEach((e, d) => {
      let dx = 0, dy = 0;
      if (p) { const [x, y] = eyeXY(d); dx = p.x - x; dy = p.y - y; const L = Math.hypot(dx, dy) || 1, s = Math.min(1, L / 6) * TH.eyes[col[d] % TH.eyes.length].look / L; dx *= s; dy *= s; }
      el.look[d].forEach(l => l.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`);
    });
  }
  function pickEye(d) {
    const e = el.eye[d]; if (!e || reduced()) return;
    e.classList.remove("pick"); void e.getBBox(); e.classList.add("pick");   // it blinks at you
    clearTimeout(e._pick); e._pick = setTimeout(() => e.classList.remove("pick"), 420);
  }
  // a monster that has just got its smile does one small hop (never on the winning move: the win show is its own thing)
  function hop(d) {
    [el.eye[d], el.face[d]].forEach(g => { if (!g) return; g.classList.remove("hop"); void g.getBBox(); g.classList.add("hop");
      clearTimeout(g._hop); g._hop = setTimeout(() => g.classList.remove("hop"), 560); });
  }

  let ptr = null, sel = -1;
  function select(d) {
    sel = d;
    el.eye.forEach((e, i) => e.classList.toggle("sel", i === d));
    pickEye(d);
  }
  svg.addEventListener("contextmenu", ev => ev.preventDefault());
  svg.addEventListener("pointerdown", ev => {
    // a stroke we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if (ptr && (ev.pointerId === ptr.id || (ev.pointerType !== "mouse" && ev.isPrimary))) dropStale();
    if (done || busy || ptr || ev.button !== 0) return;
    ev.preventDefault();
    const p = toUnits(ev), k = cellAt(p), dot = dotAt(p);
    let d = dot >= 0 ? dot : k >= 0 ? own[k] : -1;
    const fromEmpty = d < 0 && k >= 0;
    if (fromEmpty) d = sel;          // starting on an empty square paints with the chosen monster
    if (d < 0 && k < 0) return;
    try { svg.setPointerCapture(ev.pointerId); } catch { /* fine */ }
    ptr = { id: ev.pointerId, p0: p, k0: k, onDot: dot >= 0, d, fromEmpty, lastK: k, drag: false, rec: new Map() };
    look(p);
  });
  svg.addEventListener("pointermove", ev => {
    if (!ptr) { if (ev.pointerType === "mouse" && !done) look(toUnits(ev)); return; }
    if (ev.pointerId !== ptr.id) return;
    const p = toUnits(ev);
    look(p);
    if (!ptr.drag) {
      if (Math.hypot(p.x - ptr.p0.x, p.y - ptr.p0.y) < 0.4 * U) return;
      ptr.drag = true;
      if (ptr.d >= 0 && !ptr.fromEmpty && ptr.d !== sel) select(ptr.d);
      if (ptr.d >= 0 && ptr.lastK >= 0 && (ptr.onDot || ptr.fromEmpty) && own[ptr.lastK] !== ptr.d && coreOf[ptr.lastK] < 0) ptr.lastK = -1;
    }
    dragTo(p);
  });
  svg.addEventListener("pointerleave", ev => { if (!ptr && ev.pointerType === "mouse") look(null); });
  const endPtr = ev => {
    if (!ptr || ev.pointerId !== ptr.id) return;
    const q = ptr; ptr = null;
    setTimeout(() => { if (!ptr) look(null); }, 900);
    if (ev.type === "pointercancel") { q.rec.forEach((prev, i) => { own[i] = prev; }); renderAll(); return; }
    if (q.drag) { commit(toMove(q.rec)); return; }
    // a tap
    if (q.onDot || (q.k0 >= 0 && coreOf[q.k0] >= 0)) {
      const d = q.onDot ? q.d : coreOf[q.k0];
      select(d); sound("tap"); say("Monster chosen! Now tap empty squares to give them to it, or drag across several."); return;
    }
    if (q.k0 < 0) return;
    if (own[q.k0] < 0) {
      if (sel < 0) { say("Tap a monster's face first to choose it, then tap squares to give them to it."); return; }
      paint(q.k0, sel, q.rec); sound("paint"); commit(toMove(q.rec)); return;
    }
    if (own[q.k0] === sel) { erase(q.k0, q.rec); sound("erase"); commit(toMove(q.rec)); return; }
    select(own[q.k0]); sound("tap"); say("Chose this monster. Tap one of its squares again to clear it.");
  };
  svg.addEventListener("pointerup", endPtr);
  svg.addEventListener("pointercancel", endPtr);
  // squares painted so far stay, as on a normal lift; a press that never moved is just forgotten
  function dropStale() { if (ptr) endPtr({ pointerId: ptr.id, type: ptr.drag ? "pointerup" : "pointercancel" }); }
  // safety net: some phones (in the app) now and then never say the finger lifted, and the stroke stayed "held", so the
  // board stopped answering. With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener("touchend", e => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", e => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());

  function dragTo(p) {
    const target = cellAt({ x: Math.min(n * U - .01, Math.max(0, p.x)), y: Math.min(n * U - .01, Math.max(0, p.y)) });
    if (target < 0 || target === ptr.lastK) return;
    // walk there one square at a time so fast swipes don't skip any
    const steps = [];
    if (ptr.lastK < 0) steps.push(target);
    else {
      let r = Math.floor(ptr.lastK / n), c = ptr.lastK % n;
      const tr = Math.floor(target / n), tc = target % n;
      while (c !== tc || r !== tr) {
        if (Math.abs(tc - c) >= Math.abs(tr - r)) c += Math.sign(tc - c); else r += Math.sign(tr - r);
        steps.push(r * n + c);
      }
    }
    let changed = false;
    for (const k of steps) {
      if (ptr.d >= 0) { if (paint(k, ptr.d, ptr.rec)) { changed = true; sound("paint"); } }
      else if (erase(k, ptr.rec)) { changed = true; sound("erase"); }
    }
    ptr.lastK = target;
    if (changed) renderAll();
  }

  // ---------- hint ----------
  function flash(k, bad) {
    const f = el.flash[k]; f.classList.toggle("bad", !!bad); f.classList.remove("on"); void f.getBBox(); f.classList.add("on");
  }
  function hint() {
    if (done || busy) return;
    const wrong = [];
    for (let k = 0; k < n * n; k++) if (own[k] >= 0 && own[k] !== sol[k]) wrong.push(k);
    if (wrong.length) {
      wrong.forEach(k => flash(k, true)); SND.boop();
      say(wrong.length === 1 ? "This square belongs to a different monster. Tap it to clear it." : `These ${wrong.length} squares belong to different monsters.`);
      return;
    }
    // something logic can be sure of next, preferring a square right beside its own monster
    const sure = X.deduce(P, Array.from(own));
    let cand = [];
    for (let k = 0; k < n * n; k++) if (own[k] < 0 && sure[k] >= 0) cand.push(k);
    if (!cand.length) for (let k = 0; k < n * n; k++) if (own[k] < 0) cand.push(k);
    if (!cand.length) return;
    const touching = cand.filter(k => X.neighbours(P, k).some(j => own[j] === sol[k]));
    const k = (touching.length ? touching : cand)[0];
    hintsUsed++;
    const rec = new Map();
    paint(k, sol[k], rec);
    sound("paint");
    rec.forEach((_, i) => flash(i));
    pickEye(sol[k]);
    commit(toMove(rec));
    if (!done) say("Here's a square you can be sure of.");
  }

  // the board has just filled up but isn't the answer: say so gently (never a buzz) and light the monsters that don't fit
  function soClose() {
    if (done || fullNoted || !own.every(v => v >= 0)) return;
    fullNoted = true;
    const { fin } = finished();
    for (let k = 0; k < n * n; k++) if (!fin[own[k]]) flash(k);
    SND.tap();
    say("So close! The monsters without a smile need another look.", 4200);
  }

  // ---------- the win ----------
  function checkWin() {
    if (!own.every(v => v >= 0) || !finished().solved) return;
    done = true; tipOverride = ""; clearTimeout(tipTimer);
    firstTips.done(tipId(G));
    elapsed = Math.max(elapsed, clock.stop() * 1000); clock.reset(elapsed / 1000);   // the clock and the card show the same time
    const bk = bestKey(n, diff), prevBest = S.best[bk], newBest = !prevBest || elapsed < prevBest;
    if (newBest) S.best[bk] = Math.round(elapsed);
    S.endless[sd(n, diff)] = (S.endless[sd(n, diff)] || 0) + 1;
    S.wins = (S.wins || 0) + 1;
    const find = pickFind();
    persist();
    family = [...new Set(col)].slice(0, 3);   // for the portrait on the wall (shown from the next puzzle on; not saved)
    SND.win();
    showWonBoard(false, newBest ? prevBest : null, find);
  }

  function showWonBoard(instant, prevBest, find) {   // prevBest: the board's best before a new best (ms), else null
    $("board").classList.add("won");
    look(null);
    el.eye.forEach(e => e.classList.remove("sel", "pick", "hop"));
    el.face.forEach(g => g.classList.remove("hop", "yawn"));
    const D = P.dots.length;
    // each monster's fur, scales or stripes pop again, one after another
    const order = [...Array(D).keys()].sort((a, b) => (P.dots[a].y + P.dots[a].x) - (P.dots[b].y + P.dots[b].x));
    const dress = d => {
      if (undressed.delete(d)) { popAt.set(d, performance.now()); drawBodies(null); }
      el.face[d].classList.add("on"); el.eye[d].classList.add("on");
      if (!instant && !reduced()) { const e = el.eye[d]; e.classList.remove("cheer"); void e.getBBox(); e.classList.add("cheer"); }
    };
    stopWinShow();
    const show = !instant && !reduced();
    if (!show) { undressed.clear(); renderAll(); order.forEach(dress); }
    else {
      // paint the finished look over the light tints step by step
      const was = done; done = false; renderAll(); done = was;
      P.dots.forEach((_, d) => undressed.add(d));
      winShow = { timers: [], skip: null };
      // the scenery cheers too (art only): the lanterns flare and the mist rolls back, or the fireflies rise and the
      // moon's reflection ripples, for the same 2 s as the monsters' stomp
      document.body.classList.remove("winfx"); void document.body.offsetWidth; document.body.classList.add("winfx");
      winShow.timers.push(setTimeout(() => document.body.classList.remove("winfx"), 2100));
      // the dressing-up takes the same time on every size (as the busiest 5x5 board): more monsters dress quicker
      const STEP = D > 1 ? Math.min(120, 720 / (D - 1)) : 0;
      order.forEach((d, i) => winShow.timers.push(setTimeout(() => dress(d), STEP * i)));
      winShow.timers.push(setTimeout(() => { undressed.clear(); renderAll(); }, STEP * (D - 1) + 140));
      // and they all react together, in time with Monster Stomp: a chomp on each of its three stomps, a big open
      // mouth for its roar, wings flapping all the while; then they rest (about 1.8 s, a hair apart)
      el.face.forEach((f, d) => { f.classList.remove("react"); f.style.setProperty("--rd", `${(hashStr(`r-${d}`) % 5) * 12}ms`); });
      void $("svg").getBBox();
      el.face.forEach(f => f.classList.add("react"));
    }
    renderChrome();
    const subs = TH.words.winSubs;
    let sub = `${subs[Math.floor(Math.random() * subs.length)]} ${fmt(elapsed)}`;
    if (hintsUsed) sub += hintsUsed === 1 ? ", with 1 hint" : `, with ${hintsUsed} hints`;
    const bl = prevBest ? HOUSE_CLOCK.bestHTML(elapsed / 1000, prevBest / 1000) : "";   // the house "New best time!" line
    if (bl) sub += "<br>" + bl;
    $("r-title").textContent = TH.words.winTitle;
    $("r-sub").innerHTML = sub;
    if (instant) return;
    let lfRan = false;
    const toCard = () => { lfStop(true); stopWinShow(); placeRibbon(); $("ribbon").classList.add("show"); cardAt = performance.now(); SND.buzz("success", show || lfRan ? 0 : 2.2); /* the very end of the win show (after the stomp tune when motion is reduced) */ if (show) setTimeout(eyeRain, 150); };
    // then the monster under the bed brings out what he found (Lost and found), and the card comes up after him
    const finder = (still) => { lfRan = true; const ms = lostFound(find, still); winShow.timers.push(setTimeout(toCard, ms)); };
    if (!show) {
      if (!find) { setTimeout(toCard, 0); return; }
      winShow = { timers: [], skip: null };
      winShow.timers.push(setTimeout(() => finder(true), 300));
    }
    // the card waits about 2 s so the dressed-up monsters and their cheer are seen (the same on every size)
    else winShow.timers.push(setTimeout(() => { if (find) finder(false); else toCard(); }, 2110));
    // a tap or key during the show skips to the card: everyone dressed at once, and the click after it is swallowed.
    // The house 1.2 s grace first (the move that finished the face never skips it), then the "Tap to skip" chip.
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip); winShow.chip = chip;
    winShow.timers.push(setTimeout(() => { chip.hidden = false; }, GRACE));
    winShow.skip = ev => {
      if (performance.now() - t0 < GRACE) return;
      ev.preventDefault(); ev.stopPropagation();
      winShow.timers.forEach(clearTimeout);
      undressed.clear(); document.body.classList.remove("winfx");
      popAt.clear(); renderAll();   // done is set, so every monster shows its hide, no pops left
      el.face.forEach(f => { f.classList.add("on"); f.classList.remove("react"); }); el.eye.forEach(e => e.classList.add("on"));
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowClick();
      toCard();
    };
    document.addEventListener("pointerdown", winShow.skip, true);
    document.addEventListener("keydown", winShow.skip, true);
  }
  let winShow = null;   // { timers, skip } while the win show runs

  // Googly-eye rain (Jaime's pick): when the win card comes up, about 25 loose googly eyes (the monsters' own five
  // eye styles, mixed colours) drop from the top of the screen, bonk off the card's top and sides with Wobble
  // Rock's coconut bounce, and tumble away off the bottom. Pupils lag and wobble as they bounce, and roll as they
  // spin. After three bonks an eye falls past the card, in front of it, so they never pile up. Not with reduced motion.
  const EYE_COUNT = 25;
  let eyeRun = null;   // { layer, raf } while eyes are falling
  function stopEyeRain() { if (!eyeRun) return; cancelAnimationFrame(eyeRun.raf); eyeRun.layer.remove(); eyeRun = null; }
  function eyeRain() {
    stopEyeRain();
    const NS = "http://www.w3.org/2000/svg", rnd = (a, b) => a + Math.random() * (b - a);
    const layer = document.createElement("div");
    layer.className = "eye-rain"; layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
    const run = eyeRun = { layer, raf: 0, buzzAt: 0, bonkAt: 0, bonks: 0 };
    let eyes = [], last = performance.now();
    let plan = Array.from({ length: EYE_COUNT }, () => ({ t: last + rnd(0, 2200) }));
    function make(e) {
      const st = TH.eyes[e.style], c = TH.colours[e.col % TH.colours.length];
      const sv = document.createElementNS(NS, "svg"), vb = 3.4;   // the white is r 2.5 (3.05 wide): room for the outline
      sv.setAttribute("viewBox", `${-vb} ${-vb} ${vb * 2} ${vb * 2}`);
      sv.setAttribute("width", e.R * 2 * vb / 2.5); sv.setAttribute("height", e.R * 2 * vb / 2.5);
      sv.innerHTML = `<g class="eye"><g class="spin">${st.svg(c)}</g></g>`;
      layer.appendChild(sv);
      e.el = sv; e.spinG = sv.querySelector(".spin"); e.look = sv.querySelector(".look"); e.lim = st.look; e.half = e.R * vb / 2.5;
    }
    function step(now) {
      if (eyeRun !== run) return;
      const f = Math.max(0, Math.min(3, (now - last) / (1000 / 60))); last = now;
      const rb = $("ribbon"), up = rb.classList.contains("show"), card = rb.getBoundingClientRect();   // Admire: no card to bonk
      const W = innerWidth, H = innerHeight;
      plan = plan.filter(p => {
        if (now < p.t) return true;
        const R = rnd(11, 17), aim = up && Math.random() < 0.7;
        const e = { R, x: aim ? rnd(card.left + 10, card.right - 10) : rnd(R, W - R), y: -R * 2 - rnd(0, 60), vx: rnd(-0.6, 0.6), vy: rnd(1, 3),
          a: rnd(0, 6.3), va: rnd(-0.06, 0.06), px: 0, py: 0, pvx: 0, pvy: 0, hits: 0,
          style: Math.floor(Math.random() * TH.eyes.length), col: Math.floor(Math.random() * 8) };
        make(e); eyes.push(e); return false;
      });
      eyes = eyes.filter(e => {
        const ovx = e.vx, ovy = e.vy, R = e.R;
        // the coconut's fall (gravity 0.42 a frame), with a lower top speed so a bonk stays near the card
        e.vy = Math.min(10, e.vy + 0.42 * f); e.x += e.vx * f; e.y += e.vy * f; e.a += e.va * f;
        if (up && e.hits < 3) {   // the card is a solid block: its nearest point to the eye's centre
          const nx = Math.max(card.left, Math.min(card.right, e.x)), ny = Math.max(card.top, Math.min(card.bottom, e.y));
          let dx = e.x - nx, dy = e.y - ny, d = Math.hypot(dx, dy);
          if (d < R) {
            if (d < 0.01) { dx = 0; dy = -1; d = 1; }   // centre inside: push up and out
            const ux = dx / d, uy = dy / d;
            e.x = nx + ux * R; e.y = ny + uy * R;
            const vn = e.vx * ux + e.vy * uy;
            if (vn < 0) {
              if (uy < -0.6) {   // on top: the coconut's bonk, sent out toward the nearer side
                const half = (card.right - card.left) / 2, cx = card.left + half;
                e.vy = -(Math.abs(e.vy) * 0.55 + 1.8);
                e.vx = (e.x - cx) / half * 2.6 + rnd(-1.2, 1.2) + Math.sign(e.x - cx || 1) * (0.4 + e.hits * 0.7);
              } else { e.vx -= 1.62 * vn * ux; e.vy -= 1.62 * vn * uy; }   // off a side or a corner
              // haptics: a bonk on the frame an eye first hits the card; the very first is a medium thud, then
              // light ones at most every 0.25 s, so the rain is felt without buzzing on all 25 eyes x 3 bonks
              if (!e.hits && now - run.buzzAt >= 250) { SND.buzz(run.buzzAt ? "light" : "medium"); run.buzzAt = now; }
              // and a soft boop for every bonk: an eye's first is the clearest, its later ones quieter; never two
              // within 60 ms, and the pitch walks gently up and down as they go
              if (now - run.bonkAt >= 60) { SND.bonk(run.bonks++, e.hits ? 0.6 : 1); run.bonkAt = now; }
              e.va = e.vx * 0.04; e.hits++;
            }
          }
        }
        // the screen's edges: a soft bounce back in, so they tumble down beside the card and off the bottom
        if (e.x < R && e.vx < 0) { e.x = R; e.vx = -e.vx * 0.45; e.va = e.vx * 0.04; }
        if (e.x > W - R && e.vx > 0) { e.x = W - R; e.vx = -e.vx * 0.45; e.va = e.vx * 0.04; }
        // pupils: a springy lag behind the eye's own jolts, kept inside the white
        const ax = (e.vx - ovx) / Math.max(f, 0.01), ay = (e.vy - ovy) / Math.max(f, 0.01) - 0.42;
        e.pvx += (-e.px * 0.16 - ax * 0.09) * f; e.pvy += (-e.py * 0.16 - ay * 0.09) * f;
        e.pvx *= Math.pow(0.86, f); e.pvy *= Math.pow(0.86, f);
        e.px += e.pvx * f; e.py += e.pvy * f;
        const L = Math.hypot(e.px, e.py); if (L > e.lim) { e.px *= e.lim / L; e.py *= e.lim / L; e.pvx *= -0.4; e.pvy *= -0.4; }
        // the pupil stays steady against the eye's spin (it rolls round the white as the eye turns)
        const ca = Math.cos(-e.a), sa = Math.sin(-e.a), lx = e.px * ca - e.py * sa, ly = e.px * sa + e.py * ca;
        e.spinG.setAttribute("transform", `rotate(${(e.a * 180 / Math.PI).toFixed(1)})`);
        if (e.look) e.look.setAttribute("transform", `translate(${lx.toFixed(2)} ${(ly + 0.35).toFixed(2)})`);
        e.el.style.transform = `translate(${(e.x - e.half).toFixed(1)}px, ${(e.y - e.half).toFixed(1)}px)`;
        if (e.y - R > H + 10) { e.el.remove(); return false; }
        return true;
      });
      if (eyes.length || plan.length) run.raf = requestAnimationFrame(step); else stopEyeRain();
    }
    run.raf = requestAnimationFrame(step);
  }
  // ---------- Lost and found (Jaime's pick C, 2026-12-27) ----------
  // After the dress-up and stomp, the monster under the bed rustles about, finds something lost from another arcade
  // game, pops out to show it off and hand it over, leaves it on the floor between his paws and dives back under in
  // puffs, then the card comes up (about 4 s). A different find each win, in turn; the save remembers which have been
  // found (S.lf). Without the bed (short screens) he peeks up from the bottom edge with it instead; with reduced
  // motion he simply fades in and out holding it. A tap skips straight to the card, as before.
  let LF = TH.room.lf; const NS_SVG = "http://www.w3.org/2000/svg";
  let lfRun = null, lfFloor = null;
  function pickFind() {
    if (!isObj(S.lf)) S.lf = { n: 0, found: {} };
    if (!isObj(S.lf.found)) S.lf.found = {};
    const i = Number.isFinite(S.lf.n) && S.lf.n >= 0 ? Math.floor(S.lf.n) : 0, f = LF.FINDS[i % LF.FINDS.length];
    S.lf.n = i + 1; S.lf.found[f.id] = (S.lf.found[f.id] || 0) + 1;
    return f;
  }
  const lerp = (a, b, u) => a + (b - a) * u, ease = u => u * u * (3 - 2 * u);
  // a pose at time t from a list of keys: numbers glide from one key to the next, words (eye, mouth) switch at a key
  function poseAt(keys, t) {
    let i = 0; while (i < keys.length - 1 && keys[i + 1].t <= t) i++;
    const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], u = b === a ? 0 : ease(Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))));
    const p = Object.assign({}, a);
    for (const k in a) if (typeof a[k] === "number" && typeof b[k] === "number") p[k] = lerp(a[k], b[k], u);
    return p;
  }
  const OUT_KEYS = (() => {
    const up = { aL: 120, aR: 160, lx: 0, ly: -2, fh: 0, eye: "sparkle", mouth: "wide", sx: 1, sy: 1, y: 0 };
    const front = { aL: -30, aR: -30, lx: 0, ly: 2.5, fh: 1, eye: "sparkle", mouth: "open", sx: 1, sy: 1, y: 0 };
    const down = { aL: 14, aR: 62, lx: 5, ly: 4.5, fh: 2, eye: "open", mouth: "smile", sx: 1, sy: 1, y: 0 };
    return [
      Object.assign({}, up, { t: 1.25, y: 55, sx: .94, sy: 1.08 }), Object.assign({}, up, { t: 1.45, y: -9, sx: .97, sy: 1.05 }),
      Object.assign({}, up, { t: 1.62 }), Object.assign({}, up, { t: 2.0 }),
      Object.assign({}, front, { t: 2.28 }), Object.assign({}, front, { t: 2.5, y: -5, sx: .98, sy: 1.04 }), Object.assign({}, front, { t: 2.7 }),
      Object.assign({}, front, { t: 2.9 }), Object.assign({}, down, { t: 3.3 }),
      Object.assign({}, down, { t: 3.42, sx: 1.1, sy: .86 }), Object.assign({}, down, { t: 3.64, y: 120, sx: .92, sy: 1.08 }),
    ];
  })();
  const PEEK_KEYS = (() => {
    const up = { aL: 120, aR: 160, lx: 0, ly: -2, fh: 0, eye: "sparkle", mouth: "wide", sx: 1, sy: 1, y: 0 };
    return [
      Object.assign({}, up, { t: .5, y: 110, sx: .94, sy: 1.08 }), Object.assign({}, up, { t: .78, y: -8, sx: .97, sy: 1.05 }),
      Object.assign({}, up, { t: .95 }), Object.assign({}, up, { t: 1.5, eye: "happy" }), Object.assign({}, up, { t: 1.64, y: -5, aL: 138, eye: "happy" }),
      Object.assign({}, up, { t: 1.8 }), Object.assign({}, up, { t: 2.2 }),
      Object.assign({}, up, { t: 2.32, sx: 1.08, sy: .9 }), Object.assign({}, up, { t: 2.6, y: 120, sx: .94, sy: 1.06 }),
    ];
  })();
  // where the find sits in his hands, in his own units: held up beside his head (it follows that arm) or hugged to his belly
  function heldAt(p) {
    const [tx, ty] = LF.tip(1, p.aR), up = [tx + 1.5, ty - 4, 1.15, 8], front = [0, -5, 1.35, 0], u = Math.min(1, p.fh);
    return up.map((v, i) => lerp(v, front[i], u));
  }
  function lostFound(find, still) {
    const bed = bedH > 0, T = still ? 2.5 : bed ? 4.0 : 3.0;
    const ov = document.createElementNS(NS_SVG, "svg");
    ov.setAttribute("class", "lf-ov"); ov.setAttribute("aria-hidden", "true");
    document.body.appendChild(ov);
    document.body.classList.add("lf-on");
    if (bed) BED.classList.add("lf-hide");
    const run = lfRun = { ov, raf: 0, find, bed, t0: performance.now() };
    const at = (s, fn) => winShow.timers.push(setTimeout(() => { if (lfRun === run) fn(); }, s * 1000));
    const rustle = () => { SND.rustle(); SND.buzz("light"); }, chime = () => { SND.chime(0); SND.buzz("medium"); }, puff = () => { SND.tick(); SND.buzz("light"); };
    const back = () => { lfSay(run); document.body.classList.remove("lf-on"); };
    const home = () => {   // the find stays on the floor and he is back in his gap, rising from below
      lfDrop(find.id); if (!still) BED.classList.add("duck"); BED.classList.remove("lf-hide");
      BED.querySelectorAll(".ub-lf, .ub-lfp").forEach(g => { g.innerHTML = ""; });
      if (!still) { void BED.offsetWidth; BED.classList.remove("duck"); }
    };
    if (still) { at(0, rustle); at(.3, chime); at(1.8, puff); if (bed) at(2.2, home); at(2.2, back); }
    else if (bed) { at(.05, rustle); at(.45, rustle); at(.85, chime); at(3.42, puff); at(3.64, home); at(3.86, back); }
    else { at(.05, rustle); at(.35, rustle); at(.8, chime); at(2.36, puff); at(2.85, back); }
    const frame = () => {
      if (lfRun !== run) return;
      lfDraw(run, (performance.now() - run.t0) / 1000, still);
      run.raf = requestAnimationFrame(frame);
    };
    frame();
    return T * 1000;
  }
  function lfDraw(run, t, still) {
    const W = innerWidth, H = innerHeight, f = run.find, fsvg = LF.findSvg(f.id);
    run.ov.setAttribute("viewBox", `0 0 ${W} ${H}`);
    let s = "", op = 1;
    if (still) op = t < .4 ? t / .4 : t < 1.8 ? 1 : Math.max(0, 1 - (t - 1.8) / .4);
    const art = run.bed && BED.querySelector(".bed-art");
    if (art) {
      const w = +art.getAttribute("width"), h = +art.getAttribute("height"), g = TH.room.bedGeom(w, h, bubble);
      const R = art.getBoundingClientRect(), k = g.k, K = k * 1.18, gx = R.left + g.mx, ground = Math.min(R.bottom, H) - 5;
      const fx = gx + LF.DX * k, fy = R.top + h - 6 + 3 * k, fs = 1.1 * k;   // the find's spot on the floor, beside him (as the bed draws it)
      const gap = BED.querySelector(".ub-lf"), paws = BED.querySelector(".ub-lfp");
      const inGap = (p, dx = 0, dy = 0) => `<g transform="translate(${dx.toFixed(2)} ${(44 + dy).toFixed(2)})">${LF.monster(p)}</g>`;
      if (still) {
        const p = { aL: -30, aR: -30, eye: "sparkle", ly: 2.5, mouth: "smile", fh: 1 }, [hx, hy, hs] = heldAt(p);
        p.front = `<g transform="translate(${hx} ${hy}) scale(${hs})">${fsvg}</g>`;
        s += `<g opacity="${op.toFixed(3)}" transform="translate(${gx.toFixed(1)} ${ground.toFixed(1)}) scale(${K.toFixed(3)})">${LF.monster(p)}</g>`;
      } else if (t < 1.25) {
        let gs = "", ps = "";
        if (t < .85) {   // rustle, rustle: he shuffles about in the dark, looking this way and that
          const ph = Math.sin(t * Math.PI * 2 * 1.55), dx = 13 * ph, dy = 1.6 * Math.abs(Math.cos(t * Math.PI * 2 * 1.55));
          gs = inGap({ eye: "open", lx: 6 * Math.cos(t * Math.PI * 2 * 1.55 - .6), ly: 1 }, dx, dy);
          ps = LF.paw(-25 + dx * .8) + LF.paw(25 + dx * .8);
          const side = Math.cos(t * Math.PI * 2 * 1.55);
          if (Math.abs(side) > .35) s += `<g transform="translate(${gx.toFixed(1)} ${(R.top + g.gy + 2).toFixed(1)}) scale(${k.toFixed(3)})">${LF.ticks(side > 0 ? dx + 50 : dx - 50, 8, .85, side > 0 ? 30 : -30)}</g>`;
        } else {         // found it!
          const pop = Math.min(1, (t - .85) / .14);
          gs = inGap({ eye: "sparkle", lx: 4, ly: -3 }, 0, 0);
          ps = LF.paw(-25) + `<g transform="translate(44 ${(-2 + 8 * (1 - pop)).toFixed(2)}) rotate(-14) scale(1.3)">${fsvg}</g>` + LF.upPaw(30, -10 + 8 * (1 - pop));
          const tw = 1 + .15 * Math.sin(t * 22);
          s += `<g transform="translate(${gx.toFixed(1)} ${(R.top + g.gy).toFixed(1)}) scale(${k.toFixed(3)})">${LF.star(64, 0, 7 * pop * tw)}${LF.star(84, -10, 5 * pop / tw, "#ffcdbd")}</g>`;
        }
        if (gap) gap.innerHTML = gs;
        if (paws) paws.innerHTML = ps;
      } else {
        if (gap && gap.innerHTML) { gap.innerHTML = ""; if (paws) paws.innerHTML = ""; }
        if (t < 3.64) {
          const p = poseAt(OUT_KEYS, t), y = ground + p.y * K;
          let free = "";
          if (p.fh < 2) {   // in his hands; on the way down to the floor it glides from his belly to its spot
            let [hx, hy, hs] = heldAt(p);
            if (p.fh > 1) { const u = p.fh - 1; hx = lerp(hx, (fx - gx) / K / p.sx, u); hy = lerp(hy, (fy - y) / K / p.sy, u); hs = lerp(hs, fs / K, u); }
            p.front = `<g transform="translate(${hx.toFixed(2)} ${hy.toFixed(2)}) scale(${hs.toFixed(3)})">${fsvg}</g>`;
          } else free = `<g transform="translate(${fx.toFixed(1)} ${fy.toFixed(1)}) scale(${fs.toFixed(3)})">${fsvg}</g>`;
          s += `<g transform="translate(${gx.toFixed(1)} ${y.toFixed(1)}) scale(${K.toFixed(3)})">${LF.monster(p)}`;
          if (t > 1.5 && t < 2.1) { const tw = Math.sin((t - 1.5) * 9); s += LF.star(64, -84, 7 + 1.4 * tw) + LF.star(58, -108, 5 - tw, "#ffcdbd"); }
          if (t > 2.3 && t < 2.9) { const tw = Math.sin((t - 2.3) * 9); s += LF.star(38, -14, 6 + tw) + LF.star(-40, -8, 4.6 - tw, "#ffcdbd"); }
          s += `</g>` + free;
        }
        // the dive: three flat puff clouds where he went, which then fade
        if (t > 3.4 && t < 4) {
          const u = ease(Math.min(1, (t - 3.4) / .18)), o = t < 3.76 ? 1 : Math.max(0, 1 - (t - 3.76) / .22);
          s += `<g opacity="${o.toFixed(3)}">${LF.puff(gx - 36 * K, ground - 4 * K, K * (.4 + .7 * u))}${LF.puff(gx + 2 * K, ground - 2 * K, K * (.5 + .85 * u))}${LF.puff(gx + 28 * K, ground - 4 * K, K * (.4 + .65 * u))}</g>`;
        }
      }
    } else {
      // no bed (short screens): he peeks up from the bottom edge of the screen with it, then sinks back down
      const b = $("board").getBoundingClientRect(), K = Math.max(.85, Math.min(1.15, W / 360));
      const x = Math.max(56 * K, Math.min(W - 70 * K, b.left + 58 * K)), ground = H + 34 * K;
      if (!still && t < .5) s += `<g transform="translate(${x.toFixed(1)} ${H}) scale(${K.toFixed(3)})">${LF.ticks(t < .25 ? -26 : 26, -2, .85, t < .25 ? -30 : 30)}</g>`;
      if (still || (t >= .5 && t < 2.6)) {
        const p = still ? Object.assign({ aL: 120, aR: 160, lx: 0, ly: -2, fh: 0, eye: "sparkle", mouth: "smile", sx: 1, sy: 1, y: 0 }) : poseAt(PEEK_KEYS, t);
        const [hx, hy, hs] = heldAt(p);
        p.front = `<g transform="translate(${hx.toFixed(2)} ${hy.toFixed(2)}) scale(${hs.toFixed(3)})">${fsvg}</g>`;
        s += `<g opacity="${op.toFixed(3)}" transform="translate(${x.toFixed(1)} ${(ground + p.y * K).toFixed(1)}) scale(${K.toFixed(3)})">${LF.monster(p)}`;
        if (!still && t > .8 && t < 2.25) { const tw = Math.sin((t - .8) * 9); s += LF.star(64, -84, 7 + 1.4 * tw) + LF.star(58, -108, 5 - tw, "#ffcdbd"); }
        s += `</g>`;
      }
      if (!still && t > 2.36 && t < 2.98) {
        const u = ease(Math.min(1, (t - 2.36) / .16)), o = t < 2.74 ? 1 : Math.max(0, 1 - (t - 2.74) / .22);
        s += `<g opacity="${o.toFixed(3)}">${LF.puff(x - 36 * K, H - 2, K * (.4 + .7 * u))}${LF.puff(x, H - 1, K * (.5 + .85 * u))}${LF.puff(x + 34 * K, H - 2, K * (.4 + .65 * u))}</g>`;
      }
    }
    run.ov.innerHTML = s;
  }
  // put the find on the floor by the bed (the bed's own drawing keeps it there until the next puzzle)
  function lfDrop(id) { if (lfFloor === id) return; lfFloor = id; if (bedH) placeScene(); }
  function lfStop(finish) {
    const run = lfRun; if (!run) return;
    lfRun = null;
    cancelAnimationFrame(run.raf); run.ov.remove();
    document.body.classList.remove("lf-on");
    BED.classList.remove("lf-hide", "duck");
    BED.querySelectorAll(".ub-lf, .ub-lfp").forEach(g => { g.innerHTML = ""; });
    if (finish) { if (run.bed) lfDrop(run.find.id); lfSay(run); }
  }
  function lfSay(run) {
    if (run.said) return; run.said = true;
    say(run.bed ? `Found it: ${run.find.name}! It's ${TH.id === "bayou" ? "on the dock" : "by the crypt"} for you.` : `Found it: ${run.find.name}!`, 9000);
  }
  function stopWinShow() {
    lfStop(false);
    document.body.classList.remove("winfx");
    undressed.clear();
    if (!winShow) return;
    winShow.timers.forEach(clearTimeout);
    if (winShow.chip) winShow.chip.remove();
    if (winShow.skip) { document.removeEventListener("pointerdown", winShow.skip, true); document.removeEventListener("keydown", winShow.skip, true); }
    winShow = null;
  }
  function swallowClick() {
    const eat = ev => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener("click", eat, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.removeEventListener("click", eat, true), 600);
  }
  function hideRibbon() { $("ribbon").classList.remove("show"); }
  // the win card sits right over the middle of the board
  // (kept inside the screen, so on a short landscape phone its buttons can't end up below the edge)
  function placeRibbon() {
    const r = $("board").getBoundingClientRect(), rb = $("ribbon");
    const fit = (v, half, max) => Math.max(half + 8, Math.min(max - half - 8, v));
    rb.style.setProperty("--rx", `${fit(r.left + r.width / 2, rb.offsetWidth / 2, innerWidth)}px`);
    rb.style.setProperty("--ry", `${fit(r.top + r.height / 2, rb.offsetHeight / 2, innerHeight)}px`);
  }
  window.addEventListener("resize", () => { if ($("ribbon").classList.contains("show")) placeRibbon(); });
  window.addEventListener("scroll", () => { if ($("ribbon").classList.contains("show")) placeRibbon(); }, { passive: true });

  // ---------- size and difficulty pickers ----------
  function renderChrome() {
    $("sizes").innerHTML = SIZES.map(s => `<button class="tab ${s === n ? "active" : ""}" data-n="${s}">${s}×${s}</button>`).join("");
    $("diffs").innerHTML = DIFFS.map(d => `<button class="tab ${d === diff ? "active" : ""}" data-d="${d}">${DIFF_NAME[d]}</button>`).join("");
    const best = S.best[bestKey(n, diff)];
    clock.best = best ? best / 1000 : null;
    HOUSE_STATUS.chip($("num"), [["Solved", S.endless[sd(n, diff)] || 0]]);
  }

  $("sizes").addEventListener("click", ev => {
    const b = ev.target.closest("[data-n]"); if (!b || busy || +b.dataset.n === n) return;
    persist(); SND.tap(); loadGame(+b.dataset.n, diff);
  });
  $("diffs").addEventListener("click", ev => {
    const b = ev.target.closest("[data-d]"); if (!b || busy || b.dataset.d === diff) return;
    persist(); SND.tap(); loadGame(n, b.dataset.d);
  });

  function next() {
    if (busy) return;
    SND.tap();
    loadGame(n, diff, true);
  }
  // New asks first in the house sheet, but only when this board has monsters grown on it
  $("new-btn").addEventListener("click", () => {
    if (busy) return;
    if (!done && own && own.some((v, k) => v >= 0 && coreOf[k] < 0)) { SND.tap(); $("new-ask").returnValue = ""; $("new-ask").showModal(); }
    else next();
  });
  $("new-ask").addEventListener("close", () => { if ($("new-ask").returnValue === "yes") next(); });
  $("next-btn").addEventListener("click", next);
  $("admire-btn").addEventListener("click", () => { SND.tap(); hideRibbon(); });
  // a tap around the win card closes it, the same as Admire it (wins.md); a tap on the card or a button does what it did.
  // A tap in the card's first moment is ignored, so the tap that skipped the show never closes the card it brought.
  let cardAt = 0;
  document.addEventListener("click", (e) => {
    if (!$("ribbon").classList.contains("show") || performance.now() - cardAt < 400) return;
    if (e.target.closest("#ribbon, button, a, input, select, label, dialog")) return;
    $("admire-btn").click();
  });
  $("undo-btn").addEventListener("click", undo);
  $("restart-btn").addEventListener("click", restart);
  $("hint-btn").addEventListener("click", hint);
  document.addEventListener("keydown", ev => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
  });

  // ---------- help and settings ----------
  // ---------- How to play: six short pages, each with a little board drawn the game's own way ----------
  // (2026-12-26, Jaime: this game's help was briefer than the others'.) The house pattern from Snowfall Stars and
  // Circuit Trace: a picture that plays the rule out, a line or two of words, page dots, Back and Next. The boards
  // use the real board's parts (blob walls, eyes, faces, pink dots) at a small size.
  // A little board: n squares a side; mons: { eye: [x, y] in half squares like P.dots, cells: extra [c, r] squares,
  // col, look (eye style), fin (filled in), lift (raise the mouth clear of the edge), face ("on" smiles, "unsure" wobbles), mouth, sel (chosen) };
  // dots: [c, r] squares with a pink dot; over: extra drawing (rings, lines); spin: { angle, x, y } turns the monster.
  const MH = 3;   // the help pictures keep a little margin, so features at the edge still show
  const cen = (c, r) => [c * U + U / 2, r * U + U / 2];
  let miniN = 0;
  function miniBoard(b) {
    const N = b.n, W = N * U, cells = b.mons.map(() => []), own = new Array(N * N).fill(-1);
    b.mons.forEach((m, d) => {
      const [ex, ey] = m.eye, core = new Set();
      for (const c of new Set([Math.floor((ex - 1) / 2), Math.ceil((ex - 1) / 2)]))
        for (const r of new Set([Math.floor((ey - 1) / 2), Math.ceil((ey - 1) / 2)])) core.add(r * N + c);
      [...core, ...(m.cells || []).map(([c, r]) => r * N + c)].forEach(k => { if (own[k] < 0) { own[k] = d; cells[d].push([k % N, Math.floor(k / N)]); } });
    });
    const boxes = b.mons.map(m => TH.faceBox({ x: m.eye[0], y: m.eye[1] }, U, 0, 0));
    let grid = "", bodies = "", over = "", faces = "", eyes = "", dots = "";
    for (let i = 1; i < N; i++) grid += `M${i * U} .6V${W - .6}M.6 ${i * U}H${W - .6}`;
    (b.dots || []).forEach(([c, r]) => { const [x, y] = cen(c, r); dots += `<circle class="bad" cx="${x}" cy="${y}" r="1"/>`; });
    b.mons.forEach((m, d) => {
      const x = m.eye[0] * U / 2, y = m.eye[1] * U / 2, sp = TH.species[m.col % TH.species.length], full = !!m.fin;
      const r = TH.creature(sp, cells[d], { x: m.eye[0], y: m.eye[1] }, U, 0, 0, full, boxes.filter((_, j) => j !== d), { id: `mh${++miniN}` });
      bodies += r.body; over += r.over;
      faces += `<g class="face ${m.face || ""}" transform="translate(${x} ${y})"><g class="marks">${TH.marksSvg(sp, full)}</g><g class="fin">${HALO}<g class="shut">${TH.smileSvg(sp)}</g></g><g class="mute">${TH.shutSvg(sp)}</g>${HMM}</g>`;
      eyes += `<g class="eye${m.sel ? " sel" : ""} ${m.face || ""}" transform="translate(${x} ${y})"><circle class="selring" r="3.7"/><g class="lid" style="animation-delay:${-d * 1.7}s">${TH.eyesSvg(sp, full ? sp.fill : sp.light, full ? sp.deep : sp.fill)}</g>${eyeLooks(sp, full ? sp.fill : sp.light, full ? sp.deep : sp.fill)}</g>`;
    });
    const rot = b.spin ? ` transform="rotate(${b.spin.angle} ${b.spin.x} ${b.spin.y})"` : "";
    return `<svg class="hb-svg" viewBox="${-MH} ${-MH} ${W + 2 * MH} ${W + 2 * MH}"><rect class="frame" x="${-MH}" y="${-MH}" width="${W + 2 * MH}" height="${W + 2 * MH}"/>`
      + `<rect width="${W}" height="${W}" class="field"/><path class="grid" d="${grid}"/>`
      + `<g class="spin"${rot}>${bodies}${over}${dots}</g>${b.over || ""}<g class="spin"${rot}>${faces}${eyes}</g></svg>`;
  }
  // a ring round a square, and a line from one square's middle to another point (through the eye)
  const ring = (c, r) => `<rect class="how-ring" x="${c * U + 1.5}" y="${r * U + 1.5}" width="${U - 3}" height="${U - 3}" rx="2"/>`;
  const link = (a, b) => `<path class="how-link" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/>`;
  const HAND = `<g transform="rotate(-28)"><rect x="-1.9" y="-.4" width="3.8" height="11" rx="1.9" fill="#fffdf8" stroke="#2a2034" stroke-width=".55"/><path d="M-.9 1.1h1.8" stroke="#2a2034" stroke-width=".35" stroke-linecap="round" opacity=".5"/></g>`;

  // page 1: the little 4x4 from the old help, its monsters growing in turn (the two one-square ones smile from the start)
  const GOAL = [   // eye, squares beyond the eye's own, colour, eye style, mouth, when it is grown (0: ready-made)
    [[1, 1], [], 0, 0, 3, 0], [[3, 2], [[1, 0], [2, 0], [0, 1], [1, 1]], 1, 1, 0, 1], [[6, 3], [[3, 0], [2, 1], [3, 1], [2, 2]], 3, 2, 1, 2],
    [[2, 5], [[0, 2], [1, 2]], 2, 3, 4, 1], [[7, 5], [], 4, 4, 4, 0], [[4, 7], [[0, 3], [1, 3], [2, 3], [3, 3]], 5, 0, 4, 3]];
  const goalBoard = f => ({ n: 4, mons: GOAL.map(([eye, cells, col, look, mouth, when]) => {
    const on = when <= f;
    return { eye, cells: on ? cells : [], col, look, mouth, lift: eye[1] === 7, fin: on, face: on ? "on" : "" };
  }) });
  // page 2: a staircase monster spins halfway round its eye and looks the same; then its twin squares, pair by pair
  const STAIR = { eye: [4, 3], cells: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], col: 1, look: 0, mouth: 1, fin: true };
  const PAIRS = [[[0, 0], [3, 2]], [[1, 0], [2, 2]], [[1, 1], [2, 1]]];
  let spinAngle = 0, spinRaf = 0;
  const stairBoard = (pair, face) => ({ n: 4, spin: { angle: spinAngle, x: 20, y: 15 }, mons: [Object.assign({}, STAIR, { face: face ? "on" : "" })],
    over: pair < 0 ? "" : PAIRS[pair].map(([c, r]) => ring(c, r)).join("") + link(cen(...PAIRS[pair][0]), cen(...PAIRS[pair][1])) });
  // page 4: a monster takes a square whose twin is another monster's, then grows down to one whose twin would be off the board
  const DOTS = [{ cells: [], dots: [] }, { cells: [[1, 1]], dots: [[1, 1]], over: ring(3, 1) + link(cen(1, 1), cen(3, 1)) },
    { cells: [[1, 1], [2, 2], [2, 3]], dots: [[1, 1], [2, 3]], over: ring(3, 1) + link(cen(1, 1), cen(3, 1)) + link(cen(2, 3), [25, -MH + .9]) }];
  const dotsBoard = f => ({ n: 4, dots: DOTS[f].dots, over: DOTS[f].over,
    mons: [{ eye: [5, 3], cells: DOTS[f].cells, col: 0, look: 0 }, { eye: [7, 2], cells: [], col: 3, look: 2 }] });
  // page 6: a pointer taps an eye, drags out two squares, taps one more, then taps one to clear it
  const CTRL = [
    { at: [8, 34], cells: [], cap: "" },
    { at: [15, 15], cells: [], sel: true, cap: "Tap a face" },
    { at: [25, 15], cells: [[2, 1]], sel: true, cap: "Drag over squares" },
    { at: [25, 5], cells: [[2, 1], [2, 0]], sel: true, cap: "Drag over squares" },
    { at: [5, 15], cells: [[2, 1], [2, 0], [0, 1]], sel: true, cap: "Or tap them" },
    { at: [25, 5], cells: [[2, 1], [0, 1]], sel: true, cap: "Tap again to clear" },
  ];
  const ctrlBoard = f => ({ n: 4, mons: [{ eye: [3, 3], cells: CTRL[f].cells, col: 1, look: 4, sel: CTRL[f].sel }, { eye: [7, 6], cells: [], col: 4, look: 1 }] });

  const PAGES = [
    { text: "Share out <b>every square</b> between the monsters. Each monster has <b>exactly one face</b>. Every puzzle has exactly one answer.",
      frames: 4, figs: f => [{ b: goalBoard(f) }] },
    { text: "Spin a monster <b>halfway round its face</b> and it looks <b>just the same</b>. So every square has a <b>twin</b> straight across the face.",
      frames: 5, still: 4, figs: f => [{ b: stairBoard(f - 2, f !== 1) }], after: (f, stage) => { if (f === 1) spinOnce(stage); } },
    { text: "A face sits in the middle of a <b>square</b>, on a <b>line</b> or on a <b>corner</b>. Every square it touches belongs to its monster.",
      frames: 4, still: 0, figs: f => [
        { b: { n: 3, mons: [{ eye: [3, 3], cells: [[1, 0], [0, 1], [2, 1], [1, 2]], col: 2, look: 1, mouth: 0, fin: true, face: "on" }], over: f === 1 ? ring(1, 1) : "" }, cap: "in a square" },
        { b: { n: 3, mons: [{ eye: [3, 2], cells: [[0, 0], [2, 1]], col: 0, look: 4, mouth: 3, fin: true, face: "on" }], over: f === 2 ? ring(1, 0) + ring(1, 1) : "" }, cap: "on a line" },
        { b: { n: 3, mons: [{ eye: [4, 4], cells: [], col: 1, look: 2, mouth: 4, fin: true, face: "on" }], over: f === 3 ? ring(1, 1) + ring(2, 1) + ring(1, 2) + ring(2, 2) : "" }, cap: "on a corner" }] },
    { text: "<i class=\"pdot\"></i>A <b>pink dot</b> means a square has <b>no twin</b> straight across its monster's eye: another monster is in the way, or the twin would be <b>off the board</b>.",
      frames: 3, figs: f => [{ b: dotsBoard(f), cap: ["", "its twin's square is taken", "and this twin would be off the board"][f] }] },
    { text: "A <b>smile</b> means a monster is <b>exactly right</b>. A <b>wobbly mouth</b> and a sweat drop mean it's balanced, but not the right shape yet. Some little ones smile <b>from the start</b>.",
      frames: 2, still: 0, figs: f => [
        { b: { n: 3, mons: [{ eye: [3, 3], cells: [[1, 0], [0, 1], [2, 1], [1, 2]], col: 3, look: 0, mouth: 1, fin: true, face: "on" }] }, cap: "the answer" },
        { b: { n: 3, mons: [{ eye: [3, 3], cells: [[0, 1], [2, 1]], col: 3, look: 0, face: f === 1 ? "unsure wobble" : "unsure" }] }, cap: "balanced, not the answer" },
        { b: { n: 3, mons: [{ eye: [3, 2], cells: [], col: 2, look: 0, mouth: 1, fin: true, face: "on" }] }, cap: "happy from the start" }] },
    { text: "<b>Tap a face</b> to choose its monster, then <b>tap or drag</b> over empty squares to give them to it. Tap one of its squares again to clear it.",
      frames: CTRL.length, still: 4, hand: f => CTRL[f].at, figs: f => [{ b: ctrlBoard(f), cap: CTRL[f].cap }] },
  ];

  let page = 0, frame = 0, howTimer = 0;
  const stageEl = $("how-stage");
  function spinOnce(stage) {
    cancelAnimationFrame(spinRaf);
    const gs = stage.querySelectorAll(".spin"), from = spinAngle, to = spinAngle + 180, t0 = performance.now(), ms = 1100;
    const step = now => {
      const p = Math.min(1, (now - t0) / ms), e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, a = from + (to - from) * e;
      gs.forEach(g => g.setAttribute("transform", `rotate(${a.toFixed(1)} 20 15)`));
      if (p < 1) spinRaf = requestAnimationFrame(step);
      else { spinAngle = to % 360; const fc = stage.querySelector(".face"); if (fc) fc.classList.add("on"); }
    };
    spinRaf = requestAnimationFrame(step);
  }
  function drawPage(fresh) {
    const pg = PAGES[page], figs = pg.figs(frame);
    if (fresh) {
      stageEl.innerHTML = `<div class="how-figs n${figs.length}">` + figs.map(f => `<figure class="hb-fig"><div class="hb">${miniBoard(f.b)}`
        + (pg.hand ? `<svg class="hb-hand" viewBox="${-MH} ${-MH} ${f.b.n * U + 2 * MH} ${f.b.n * U + 2 * MH}"><g class="hand">${HAND}</g></svg>` : "")
        + `</div><figcaption></figcaption></figure>`).join("") + `</div>`;
    }
    stageEl.querySelectorAll(".hb-fig").forEach((fig, i) => {
      const f = figs[i];
      if (!fresh) fig.querySelector(".hb-svg").outerHTML = miniBoard(f.b);
      fig.querySelector("figcaption").textContent = f.cap || "";
      const h = fig.querySelector(".hand");
      if (h) { const [x, y] = pg.hand(frame); h.style.transform = `translate(${x}px, ${y}px)`; if (fresh) { h.style.transition = "none"; void h.getBoundingClientRect(); h.style.transition = ""; } }
    });
    if (pg.after && !reduced()) pg.after(frame, stageEl);
  }
  function showPage(i) {
    page = i; cancelAnimationFrame(spinRaf);
    const pg = PAGES[i], still = reduced();
    frame = still ? (pg.still != null ? pg.still : pg.frames - 1) : 0;
    $("how-text").innerHTML = pg.text;
    $("how-dots").innerHTML = PAGES.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("");
    $("how-back").disabled = i === 0;
    $("how-next").textContent = i === PAGES.length - 1 ? "Let's play!" : "Next";
    drawPage(true);
    clearInterval(howTimer);
    if (still) return;
    let beat = 0;
    howTimer = setInterval(() => {
      if (++beat > pg.frames) { beat = 0; }   // one extra beat on the last picture, then round again
      if (beat >= pg.frames) return;
      frame = beat; drawPage(false);
    }, 1500);
  }
  function openHelp() {
    $("help").showModal(); $("help").scrollTop = 0;
    showPage(0);
    $("how-next").focus();
  }
  $("help-btn").addEventListener("click", () => { SND.tap(); openHelp(); });
  $("how-next").addEventListener("click", () => { SND.tap(); if (page === PAGES.length - 1) $("help").close(); else showPage(page + 1); });
  $("how-back").addEventListener("click", () => { if (page > 0) { SND.tap(); showPage(page - 1); } });
  // How to play closes on a tap anywhere, the card included (house rule, 2026-12-23); only Back and Next turn pages
  $("help").addEventListener("click", ev => { if (!ev.target.closest("#how-back, #how-next")) $("help").close(); });
  $("help").addEventListener("keydown", ev => {
    if (ev.key === "ArrowRight") { ev.preventDefault(); $("how-next").click(); }
    else if (ev.key === "ArrowLeft") { ev.preventDefault(); $("how-back").click(); }
  });
  $("help").addEventListener("close", () => {
    clearInterval(howTimer); cancelAnimationFrame(spinRaf);
    if (!S.seenHelp) { S.seenHelp = true; save(); }
  });
  $("settings-btn").addEventListener("click", () => {
    SND.tap();
    $("opt-sound").checked = S.opts.sound; $("opt-mistakes").checked = S.opts.mistakes; $("opt-mirror").checked = S.opts.mirror;
    $("settings").showModal();
  });
  HOUSE_CLOCK.mountSwitch($("settings"), $("settings-done"));   // "Show the clock", one switch for the whole arcade
  $("opt-sound").addEventListener("change", e => { S.opts.sound = e.target.checked; SND.set(S.opts.sound); save(); if (S.opts.sound) SND.tap(); });
  $("opt-mistakes").addEventListener("change", e => { S.opts.mistakes = e.target.checked; save(); renderAll(); });
  $("opt-mirror").addEventListener("change", e => { S.opts.mirror = e.target.checked; save(); });

  // ---------- the scenery: the wall art, the monster under things, a lost sock, a sleepy yawn ----------
  let family = null, hung;
  function hangArt() {
    const key = TH.id + (family ? family.join() : "");
    if (key === hung) return; hung = key;
    document.querySelectorAll(".wallart").forEach(a => { a.innerHTML = TH.room.moonArt() + TH.room.portrait(family); });
  }
  // ---------- the two looks (house rule "Theme toggles", 2026-12-31) ----------
  // The two-way pill at the right end of the size row: Lantern Graveyard (the default, and always the first visit)
  // or Firefly Bayou, remembered in this game's own save. Switching keeps the puzzle; only the art changes.
  function applyTheme() {
    TH = THEMES[S.theme] || THEMES[THEMES.DEFAULT]; LF = TH.room.lf;
    const root = document.documentElement;
    root.dataset.theme = TH.id;
    for (const k in TH.css) root.style.setProperty(k, TH.css[k]);
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = TH.sky;
    document.title = `${TH.name} · ${TH.tag}`;
    $("game-name").textContent = TH.name; $("game-tag").textContent = TH.tag;
    $("ornament").innerHTML = TH.ornament(); $("r-art").innerHTML = TH.ribbonArt(); $("favicon").href = TH.favicon;
    document.querySelectorAll("#theme-seg button").forEach(b => b.setAttribute("aria-checked", String(b.dataset.theme === TH.id)));
    document.querySelectorAll(".room .ff").forEach(e => e.remove());
    ROOM.insertAdjacentHTML("beforeend", TH.room.decor());
    hangArt();
  }
  document.querySelectorAll("#theme-seg button").forEach(b => {
    const th = THEMES[b.dataset.theme]; if (th) b.innerHTML = th.icon;
    b.addEventListener("click", () => {
      if (b.dataset.theme === S.theme || !THEMES[b.dataset.theme]) return;
      SND.tap(); stopWinShow(); stopEyeRain();
      S.theme = b.dataset.theme; save(); applyTheme();
      if (G) { buildBoard(); renderAll(); if (done) $("board").classList.add("won"); look(null); if (sel >= 0) select(sel); }
      fitBoard();
    });
  });
  $("theme-seg").addEventListener("keydown", ev => {   // the arrow keys move between the two, as a radio group does
    if (!/^Arrow(Left|Right|Up|Down)$/.test(ev.key)) return; ev.preventDefault();
    const bs = [...document.querySelectorAll("#theme-seg button")], i = bs.findIndex(b => b.dataset.theme === S.theme), nb = bs[(i + 1) % bs.length];
    nb.click(); nb.focus();
  });
  applyTheme();
  // its one big eye follows your finger, wherever it is on the screen
  // looking up (your finger is nearly always above him), his sly lids lift and the pupils rise a little less, so
  // they stay in the open part of the eye instead of sliding up under the lids
  let ubRaf = 0, ubAt = null, ubRest = 0, lidGo = 0, lidRaf = 0;
  function ubLids() {
    lidRaf = 0;
    const lid = BED.querySelector(".ub-lid");
    if (!lid) return;
    let u = lid.u || 0;   // kept on the lid itself, so a redrawn bed starts from his usual look
    u += (lidGo - u) * .28;
    if (Math.abs(lidGo - u) < .01) u = lidGo; else lidRaf = requestAnimationFrame(ubLids);
    lid.u = u; lid.setAttribute("d", TH.room.lf.lids(u));
  }
  function ubLook() {
    ubRaf = 0;
    const lk = BED.querySelector(".ub-look"), eye = BED.querySelector(".ub-eye");
    if (!lk || !bedH) return;
    let tx = 0, ty = 0;
    if (ubAt) {
      const r = eye.getBoundingClientRect(), dx = ubAt[0] - (r.left + r.width / 2), dy = ubAt[1] - (r.top + r.height / 2);
      const L = Math.hypot(dx, dy) || 1, near = Math.min(1, L / 50), s = near * 5.2 / L;
      tx = dx * s; ty = dy * s * (dy < 0 ? .72 : 1);
      lidGo = Math.max(0, -dy / L) * near;
    } else lidGo = 0;
    lk.style.transform = ubAt ? `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px)` : "";
    if (!lidRaf && lidGo !== (BED.querySelector(".ub-lid")?.u || 0)) lidRaf = requestAnimationFrame(ubLids);
  }
  const ubSee = ev => { ubAt = [ev.clientX, ev.clientY]; clearTimeout(ubRest); if (!ubRaf) ubRaf = requestAnimationFrame(ubLook); };
  const ubAway = () => { clearTimeout(ubRest); ubRest = setTimeout(() => { ubAt = null; ubLook(); }, 1200); };
  let lastTouch = performance.now();
  document.addEventListener("pointerdown", ev => { lastTouch = performance.now(); ubSee(ev); }, true);
  document.addEventListener("pointermove", ubSee, { capture: true, passive: true });
  document.addEventListener("pointerup", ev => { if (ev.pointerType !== "mouse") ubAway(); }, true);
  document.addEventListener("pointercancel", ubAway, true);
  // tap it and it ducks out of sight for a moment; tap the sock and it is pulled back under
  let duckT = 0, sockT = 0;
  function sockLater(ms) { clearTimeout(sockT); sockT = setTimeout(() => {
    if (document.hidden || !bedH || bubble || BED.classList.contains("duck")) { BED.classList.remove("sock"); return sockLater(8000); }
    const out = BED.classList.toggle("sock");
    sockLater(out ? 24000 : 50000 + Math.random() * 30000);   // it lies there a while, then is quietly taken back
  }, ms); }
  sockLater(22000 + Math.random() * 14000);
  BED.addEventListener("pointerdown", ev => {
    if (ev.target.closest(".sock-hit") && BED.classList.contains("sock")) {
      BED.classList.remove("sock"); SND.tick(); SND.buzz("light"); sockLater(50000 + Math.random() * 30000); return;
    }
    if (!ev.target.closest(".ub-hit")) return;
    BED.classList.add("duck"); SND.tap(); SND.buzz("light");
    clearTimeout(duckT); duckT = setTimeout(() => BED.classList.remove("duck"), 1500);
  });
  // nothing touched for 20 seconds: one finished monster has a yawn (its own wide-open mouth)
  let lastYawn = 0;
  setInterval(() => {
    const now = performance.now();
    if (done || busy || !G || document.hidden || reduced() || now - lastTouch < 20000 || now - lastYawn < 20000) return;
    const awake = el.face.filter(g => g.classList.contains("on"));
    if (!awake.length) return;
    const g = awake[Math.floor(Math.random() * awake.length)];
    lastYawn = now; g.classList.add("yawn"); setTimeout(() => g.classList.remove("yawn"), 2000);
  }, 4000);

  // ---------- go ----------
  // for testing on a local server only
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__monsters = { get dots() { return G && G.dots; }, get done() { return done; }, get n() { return n; }, get sol() { return Array.from(sol); }, get own() { return Array.from(own); }, solveIt() { for (let i = 0; i < n * n; i++) own[i] = sol[i]; renderAll(); checkWin(); }, get P() { return P; }, paint(a) { for (let i = 0; i < n * n; i++) own[i] = a[i]; renderAll(); }, partial(f) { const k = Math.round(n * n * f); for (let i = 0; i < k; i++) own[i] = sol[i]; renderAll(); }, nextFind(id) { const i = LF.FINDS.findIndex(f => f.id === id); if (i >= 0) { if (!isObj(S.lf)) S.lf = { n: 0, found: {} }; S.lf.n = i; } return i; }, get lf() { return S.lf; } };
  loadGame(S.cur.n, S.cur.diff);
  if (!S.seenHelp) openHelp();
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());   // the soft tap on buttons that made no sound
})();
