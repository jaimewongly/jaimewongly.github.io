/* Stained Glass: the board, taps, timer, saving, the win show and the Window gallery. */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "stained-glass-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SIZE_NAME = { small: "5×6", medium: "6×7", large: "7×8" };
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard", master: "Master" };
  const { U, COL, MIX } = ART;
  const cname = (c) => COL[c] ? COL[c].name : "clear";

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "medium", diff: "easy", sound: true, games: {}, best: {}, gallery: [], next: {} }, loadStore());
  const DEMO = new URLSearchParams(location.search).get("demo");   // test pages never save
  // small phones and phones held sideways get the slim gold frame, so the glass is as big as it ever was
  // the colour-blind shapes: one arcade-wide setting, "cozy.colour-marks" = "on", off by default. An old save that had
  // this game's own switch on turns the shared one on, once.
  const CB_KEY = "cozy.colour-marks";
  const cbGet = () => { try { return localStorage.getItem(CB_KEY); } catch (e) { return null; } };
  const cbSet = (on) => { if (DEMO) return; try { localStorage.setItem(CB_KEY, on ? "on" : "off"); } catch (e) { /* blocked */ } };
  if (cbGet() === null && store.shapes === true) cbSet(true);
  store.shapes = cbGet() === "on";
  if (DEMO && new URLSearchParams(location.search).get("shapes") === "1") store.shapes = true;   // test pages: ?shapes=1
  ART.setShapes(store.shapes === true);
  const slimFrame = () => innerWidth < 360 || innerHeight < 700;
  ART.setSlim(slimFrame());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  // a damaged save never stops the game: unknown settings go back to the defaults, broken boards are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!SIZE_NAME[store.size]) store.size = "medium";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    if (!obj(store.games)) store.games = {};
    if (!obj(store.best)) store.best = {};
    if (!Array.isArray(store.gallery)) store.gallery = [];
    store.gallery = store.gallery.filter((d) => obj(d) && Number.isInteger(d.w) && Number.isInteger(d.h) && Array.isArray(d.colours) &&
      d.colours.length === d.w * d.h && Array.isArray(d.tones) && d.tones.length === 3 && typeof d.frame === "string");
    store.gallery.forEach((d) => { if (!Array.isArray(d.glyphs) || d.glyphs.length !== d.colours.length || !Array.isArray(d.gcol) || d.gcol.length !== d.colours.length) { delete d.glyphs; delete d.gcol; } });
    store.gallery.forEach((d) => { try { Glass.upgrade(d); } catch (e) { /* keep it as it was */ } });   // old pastel windows -> jewel glass
    for (const k in store.best) if (!Number.isFinite(store.best[k])) delete store.best[k];
    const bits = (a, n) => Array.isArray(a) && a.length === n && a.every((v) => v === 0 || v === 1);
    const okPuzzle = (p) => obj(p) && Number.isInteger(p.w) && Number.isInteger(p.h) && Array.isArray(p.cells) && p.cells.length === p.w * p.h &&
      p.cells.every((c) => typeof c === "string" && /^(\.|M|P|G[124]|L[1-6])$/.test(c)) && Array.isArray(p.suns) && p.suns.length > 0 &&
      p.suns.every((s) => obj(s) && (s.side === "L" || s.side === "R") && Number.isInteger(s.r) && s.r >= 0 && s.r < p.h) &&
      Array.isArray(p.mirrors) && p.mirrors.every((i) => p.cells[i] === "M") && bits(p.goal, p.mirrors.length) && bits(p.start, p.mirrors.length);
    // Master boards: the fixed cells, the tray, the answer, and where the player has put each piece
    const okMaster = (p) => obj(p) && p.master === true && Number.isInteger(p.w) && Number.isInteger(p.h) && Array.isArray(p.cells) && p.cells.length === p.w * p.h &&
      p.cells.every((c) => typeof c === "string" && /^(\.|P|L[1-6])$/.test(c)) && Array.isArray(p.suns) && p.suns.length > 0 &&
      p.suns.every((s) => obj(s) && (s.side === "L" || s.side === "R") && Number.isInteger(s.r) && s.r >= 0 && s.r < p.h) &&
      Array.isArray(p.tray) && p.tray.length > 0 && p.tray.every((t) => /^(M|G[124])$/.test(t)) && Array.isArray(p.answer) && p.answer.length === p.tray.length &&
      p.answer.every((a) => obj(a) && Number.isInteger(a.ci) && p.cells[a.ci] === "." && p.tray.includes(a.t) && (a.s === 0 || a.s === 1));
    const okPlaced = (pl, p) => Array.isArray(pl) && pl.length === p.tray.length &&
      pl.every((x) => x === null || (obj(x) && Number.isInteger(x.ci) && p.cells[x.ci] === "." && (x.s === 0 || x.s === 1))) &&
      new Set(pl.filter(Boolean).map((x) => x.ci)).size === pl.filter(Boolean).length;
    if (!obj(store.next)) store.next = {};
    for (const k in store.next) if (!okMaster(store.next[k])) delete store.next[k];
    for (const k in store.games) {
      const sg = store.games[k];
      if (obj(sg) && obj(sg.puzzle) && sg.puzzle.master) {
        if (!okMaster(sg.puzzle) || !okPlaced(sg.placed, sg.puzzle)) { delete store.games[k]; continue; }
        if (!Array.isArray(sg.undo)) sg.undo = [];
        sg.undo = sg.undo.filter((u) => obj(u) && Number.isInteger(u.k) && u.k >= 0 && u.k < sg.puzzle.tray.length &&
          (u.before === null || (obj(u.before) && Number.isInteger(u.before.ci) && sg.puzzle.cells[u.before.ci] === "." && (u.before.s === 0 || u.before.s === 1))));
        if (!Number.isFinite(sg.elapsed)) sg.elapsed = 0;
        sg.hints = sg.hints | 0;
        continue;
      }
      if (!obj(sg) || !okPuzzle(sg.puzzle) || !bits(sg.states, sg.puzzle.mirrors.length)) { delete store.games[k]; continue; }
      if (!Array.isArray(sg.undo)) sg.undo = [];
      sg.undo = sg.undo.filter((i) => Number.isInteger(i) && i >= 0 && i < sg.puzzle.mirrors.length);
      if (!Number.isFinite(sg.elapsed)) sg.elapsed = 0;
      sg.hints = sg.hints | 0;
    }
  }

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, states, undo, elapsed, solved, hints, winId }; Master: placed instead of states
  let sim = null, angles = [], geo = null, design = null;
  // Master (the player places the pieces): game.placed[k] = { ci, s } or null for tray piece k; game.undo holds
  // { k, before } (piece k as it was before the move). view is the board as an ordinary puzzle, for the light.
  let view = null, sel = -1;
  const isM = () => !!(game && game.puzzle && game.puzzle.master);
  const pieceAt = (ci) => { if (!isM()) return -1; const k = game.placed.findIndex((pl) => pl && pl.ci === ci); return k; };
  const keyOf = () => `${store.size}-${store.diff}`;

  /* ---------- timer ----------
   * The house clock (house-clock.js, consistency pass 2026-12-30) counts and shows TIME and this size + difficulty's
   * BEST; it pauses by itself while the tab is hidden or any pop-up is open. The saves keep their old meaning:
   * game.elapsed and store.best["<size>-<diff>"] are milliseconds. */
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved && sec % 5 === 0) persist(); } });
  function elapsed() { return game ? (clock.running ? clock.sec * 1000 : game.elapsed) : 0; }
  function fmt(ms) {
    const s = Math.floor(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60), ss = String(s % 60).padStart(2, "0");
    return h ? `${h}:${String(m % 60).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
  }
  // the clock pauses itself (pop-ups, a hidden tab); these only copy its seconds into the window being played
  function pauseTimer() { if (game && clock.running) game.elapsed = clock.sec * 1000; }
  function resumeTimer() { /* the house clock carries on by itself */ }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible") { pauseTimer(); persist(); } });
  window.addEventListener("pagehide", () => { pauseTimer(); persist(); });
  function persist() {
    if (!game) return;
    store.games[game.key] = Object.assign({}, game, { elapsed: elapsed() });
    saveStore();
  }

  /* ---------- making puzzles (in a worker, so the page never freezes) ---------- */
  // Workers run on the web (http/https) and in the iPhone app (capacitor://). If one can't start (file://, or a
  // WebView that refuses it), it throws, fires "error", or never says "ready": then that job is done on the page
  // instead, a little slower but never stuck. No protocol check, so the app gets its workers too.
  const WORKER_URL = "js/worker.js?v=20261229app";
  function startWorker(onDead) {
    let w;
    try { w = new Worker(WORKER_URL); } catch (e) { return null; }
    let ready = false, dead = false;
    const die = () => { if (dead) return; dead = true; clearTimeout(t); try { w.terminate(); } catch (e) {} onDead(); };
    const t = setTimeout(() => { if (!ready) die(); }, 10000);
    w.addEventListener("message", (e) => { if (e.data && e.data.ready) { ready = true; clearTimeout(t); } });
    w.addEventListener("error", die);
    return w;
  }
  let reqId = 0;
  const waiting = new Map();   // id -> make it on the page instead, if the worker dies first
  let worker = startWorker(() => { worker = null; const jobs = [...waiting.values()]; waiting.clear(); jobs.forEach((f) => f()); });
  function makePuzzle(size, diff, seed) {
    return new Promise((resolve) => {
      const local = () => setTimeout(() => { try { resolve(Glass.generate(size, diff, seed)); } catch (e) { resolve(null); } }, 30);
      if (!worker) return local();
      const id = ++reqId, w = worker;
      const onMsg = (e) => { if (e.data.id !== id) return; w.removeEventListener("message", onMsg); waiting.delete(id); e.data.puzzle ? resolve(e.data.puzzle) : local(); };
      waiting.set(id, () => { w.removeEventListener("message", onMsg); local(); });
      w.addEventListener("message", onMsg);
      w.postMessage({ id, size, diff, seed });
    });
  }
  // Master windows take a moment to cut (the solver proves the one answer), so the next one for each size is made
  // ahead in a second worker and kept in the save: New window is then instant. This starts with the first window of
  // any difficulty, so switching to Master is instant too.
  const aheadBusy = {};
  let ahead = startWorker(() => { ahead = null; Object.keys(aheadBusy).forEach((k) => { aheadBusy[k] = false; }); });   // no making ahead without a worker
  function prefetch(size) {
    if (!ahead || DEMO || store.next[size] || aheadBusy[size]) return;
    aheadBusy[size] = true;
    const id = ++reqId, seed = (Math.random() * 2 ** 32) >>> 0;
    const onMsg = (e) => { if (e.data.id !== id) return; ahead.removeEventListener("message", onMsg); aheadBusy[size] = false; if (e.data.puzzle) { store.next[size] = e.data.puzzle; saveStore(); } };
    ahead.addEventListener("message", onMsg);
    ahead.postMessage({ id, size, diff: "master", seed });
  }
  const freshGame = (key, p) => p.master ? { key, puzzle: p, placed: p.tray.map(() => null), undo: [], elapsed: 0, solved: false, hints: 0 }
    : { key, puzzle: p, states: p.start.slice(), undo: [], elapsed: 0, solved: false, hints: 0 };
  let loadingFor = null;
  async function newGame(seedIn) {
    const key = keyOf(), size = store.size, diff = store.diff;
    const seed = seedIn != null ? seedIn >>> 0 : (Math.random() * 2 ** 32) >>> 0;
    pauseTimer(); clock.reset(0); stopShow(); Sfx.stopWin();
    if (diff === "master" && seedIn == null && store.next[size]) {
      const p = store.next[size]; delete store.next[size];
      loadingFor = null; $("loading").hidden = true;
      startGame(freshGame(key, p));
      return;
    }
    loadingFor = key;
    $("loading").textContent = "Cutting new glass…";
    $("loading").hidden = false;
    const p = await makePuzzle(size, diff, seed);
    if (loadingFor !== key || keyOf() !== key || !p) return;
    loadingFor = null;
    $("loading").hidden = true;
    startGame(freshGame(key, p));
  }
  function startGame(saved) {
    game = saved;
    clock.reset(0);
    $("win-modal").hidden = true;
    stopShow(); Sfx.stopWin(); pendingWin = null;
    sel = -1; endDrag(true);
    if (isM()) {
      angles = game.placed.map((pl) => (pl && pl.s ? 45 : -45));
      const a = Glass.compose(game.puzzle, Glass.answerPlaced(game.puzzle));
      design = Glass.design(a.pz, a.states);
    } else {
      angles = game.states.map((s) => (s ? 45 : -45));
      design = Glass.design(game.puzzle, game.puzzle.goal);
    }
    // the next Master window for this size first, then the other sizes, so New window and switching are instant
    [game.puzzle.size || store.size, "small", "medium", "large"].forEach(prefetch);
    buildBoard();
    render(false);
    if (game.solved) finishedLook();
    else tip(firstTip());
    updateBest();
    persist();
    if (game.solved) clock.reset((game.elapsed || 0) / 1000); else clock.start((game.elapsed || 0) / 1000);
  }
  function openCurrent() {
    syncPickers();
    const saved = store.games[keyOf()];
    loadingFor = null;
    if (saved && saved.puzzle) { $("loading").hidden = true; startGame(saved); } else newGame();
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
  })("stained-glass-tips", "#hint-toast.first-tip");
  // the opening line is a toast that closes on the first move, so only its text is gated (the selector above
  // matches nothing on purpose: hints and messages share the toast and always show)
  function firstTip() {
    if (!firstTips.on) return "";
    if (isM()) return !game.undo.length && game.placed.every((pl) => !pl) ? "Tap a piece, then a cell. Light each lantern." : "";
    return game.puzzle.mirrors.length && !game.undo.length ? "Tap a mirror to turn it. Light each lantern." : "";
  }

  /* ---------- drawing ---------- */
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  const cellXY = (ci) => [ci % game.puzzle.w, Math.floor(ci / game.puzzle.w)];
  let layers = {};
  function buildBoard() {
    const p = game.puzzle, g = (geo = ART.geometry(p.w, p.h));
    const fp = ART.framePad();
    board.setAttribute("viewBox", `-14 ${-4 - fp.top} ${g.vw + 28} ${g.vh + 6 + fp.top + fp.bottom}`);
    board.innerHTML = "";
    layers = {};
    ["frame", "glass", "ppanes", "deco", "leads", "tints", "beams", "panesyms", "spots", "prisms", "mirrors", "lanterns", "shine", "suns", "fx"].forEach((n) => { layers[n] = el("g", { class: n }, board); });
    board.classList.toggle("master", isM());
    layers.frame.innerHTML = ART.frame(p.w, p.h, null, false);
    // the glass: deep unlit panes with dark leading (so the light's colours pop), then the coloured panes
    let gl = "";
    for (let ci = 0; ci < p.cells.length; ci++) {
      const [x, y] = cellXY(ci), x0 = g.GX + x * U, y0 = g.GY + y * U;
      gl += `<rect class="glass" data-c="${ci}" x="${x0}" y="${y0}" width="${U}" height="${U}" fill="${ART.clearAt(x, y)}" stroke="${ART.LEAD}" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
    }
    gl += `<rect x="${g.GX}" y="${g.GY}" width="${g.W}" height="${g.H}" fill="none" ${ART.ST(2.5)}/>`;
    layers.glass.innerHTML = gl;
    let pn = "", pr = "", mi = "", ps = "";
    p.cells.forEach((c, ci) => {
      const [x, y] = cellXY(ci), x0 = g.GX + x * U, y0 = g.GY + y * U;
      if (c[0] === "G") { pn += `<g class="pane">${ART.pane(x0, y0, +c[1], true)}</g>`; ps += ART.paneSym(x0, y0, +c[1]); }
      if (c === "P") pr += ART.prism(x0 + U / 2, y0 + U / 2 + 2);
    });
    (p.mirrors || []).forEach((ci, i) => { const [x, y] = cellXY(ci); mi += ART.mirror(g.GX + x * U + U / 2, g.GY + y * U + U / 2, angles[i], i); });
    layers.glass.insertAdjacentHTML("beforeend", pn);
    layers.panesyms.innerHTML = ps;
    layers.prisms.innerHTML = pr;
    layers.mirrors.innerHTML = mi;
    if (isM()) drawPlaced();
    drawSuns(false);
    const clip = el("clipPath", { id: "sg-beam-clip" }, board);
    el("rect", { x: g.GX, y: g.GY, width: g.W, height: g.H }, clip);
    p.suns.forEach((s) => el("rect", { x: s.side === "L" ? g.GX - 40 : g.GX + g.W, y: g.GY + s.r * U, width: 40, height: U }, clip));
    layers.beams.setAttribute("clip-path", "url(#sg-beam-clip)");
    const gclip = el("clipPath", { id: "sg-glass-clip" }, board);   // the finished window's leads stay inside the glass
    el("rect", { x: g.GX, y: g.GY, width: g.W, height: g.H }, gclip);
    fitBoard();
  }
  function drawSuns(happy) {
    const p = game.puzzle, g = geo;
    layers.suns.innerHTML = p.suns.map((s) => ART.sun(s.side === "L" ? g.GX - 24 : g.GX + g.W + 24, g.GY + (s.r + 0.5) * U, happy)).join("");
  }
  // Master: the pieces the player has put on the window (mirrors keep their tray number as data-m)
  function drawPlaced() {
    const p = game.puzzle, g = geo;
    let mi = "", pn = "", ps = "";
    game.placed.forEach((pl, k) => {
      if (!pl) return;
      const [x, y] = cellXY(pl.ci), x0 = g.GX + x * U, y0 = g.GY + y * U, t = p.tray[k];
      if (t === "M") mi += ART.mirror(x0 + U / 2, y0 + U / 2, angles[k], k);
      else { pn += `<g class="pane placed" data-k="${k}">${ART.pane(x0, y0, +t[1], true)}</g>`; ps += ART.paneSym(x0, y0, +t[1]); }
    });
    layers.mirrors.innerHTML = mi; layers.ppanes.innerHTML = pn; layers.panesyms.innerHTML = ps;
    drawSpots();
  }
  // while a tray piece is picked, a small pale dot marks every empty cell it can go on
  function drawSpots() {
    if (!layers.spots) return;
    if (!isM() || sel < 0 || game.solved) { layers.spots.innerHTML = ""; return; }
    const p = game.puzzle; let s = "";
    p.cells.forEach((c, ci) => { if (c !== "." || pieceAt(ci) >= 0) return; const [x, y] = cellXY(ci); s += `<circle class="spot" cx="${geo.GX + x * U + U / 2}" cy="${geo.GY + y * U + U / 2}" r="4.5"/>`; });
    layers.spots.innerHTML = s;
  }
  let lastLit = new Set();
  function render(sounds) {
    const p = game.puzzle, g = geo;
    if (isM()) { view = Glass.compose(p, game.placed); sim = Glass.simulate(view.pz, view.states); }
    else sim = Glass.simulate(p, game.states);
    layers.beams.innerHTML = sim.pieces.map((pc) => ART.beam(pc.pts, pc.col, g.GX, g.GY)).join("");
    // restart the beams' quick fade-in
    layers.beams.style.animation = "none"; void layers.beams.getBoundingClientRect(); layers.beams.style.animation = "";
    let ln = "", tints = "";
    Glass.lanterns(p).forEach((ci) => {
      const [x, y] = cellXY(ci), c = +p.cells[ci][1], lit = sim.lit.has(ci);
      const cx = g.GX + x * U + U / 2, cy = g.GY + y * U + U / 2 + 3;
      // a lit lantern's light: a round flat pool of its colour behind it (not a square, which read like a pane)
      if (lit) tints += `<circle cx="${cx}" cy="${cy}" r="${U * 0.47}" fill="${COL[c].glass}" opacity="0.5"/>`;
      const pop = lit && sounds && !lastLit.has(ci);
      // lit lanterns keep swaying in step across redraws (a negative delay picks up the sway where it was)
      ln += ART.lantern(cx, cy, c, lit).replace('class="lantern', `data-l="${ci}" class="lantern${pop ? " pop" : ""}`)
        .replace(/style="transform-origin:([^"]*)"/, (m, o) => `style="transform-origin:${o};${lit && !pop ? `animation-delay:-${((performance.now() / 1000) % 3.6).toFixed(2)}s` : ""}"`);
    });
    layers.tints.innerHTML = tints;
    layers.lanterns.innerHTML = ln;
    if (sounds) {
      const now = [...sim.lit].filter((ci) => !lastLit.has(ci)), gone = [...lastLit].filter((ci) => !sim.lit.has(ci));
      now.forEach((ci, k) => setTimeout(() => Sfx.lit(+p.cells[ci][1]), 90 + k * 160));
      if (gone.length && !now.length) setTimeout(() => Sfx.dark(), 60);
    }
    lastLit = new Set(sim.lit);
    const L = Glass.lanterns(p).length;
    HOUSE_STATUS.chip($("tally"), [["Lanterns lit", `${sim.lit.size}/${L}`]]);
    $("tally").setAttribute("aria-label", `Lanterns lit: ${sim.lit.size} of ${L}`);
    $("undo-btn").disabled = !game.undo.length || game.solved;
    $("restart-btn").disabled = game.solved || (isM() ? game.placed.every((pl) => !pl) : game.states.every((v, i) => v === game.puzzle.start[i]));
    $("hint-btn").disabled = game.solved;
    drawTray();
  }

  // fit the board so the header, tip line, key and buttons all stay in view
  function fitBoard() {
    if (!geo) return;
    const wrap = $("board-wrap"), top = wrap.getBoundingClientRect().top + scrollY;
    // Master: the tray takes the colour key's row (css); on short phones the tip floats over the status plaque instead of taking a row
    const below = ["hint-slot", "tray", "key", "tools"].reduce((n, c) => { const e = document.querySelector("." + c) || $(c); const r = e && !e.hidden ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    // a phone held sideways puts the board in its own column beside the controls (css), so it can use the full height
    const side = matchMedia("(orientation: landscape) and (max-height: 520px)").matches;
    const under = side && isM() && !$("tray").hidden ? $("tray").getBoundingClientRect().height + 8 : 0;   // sideways: the tray sits under the window
    // an iPad held sideways (2026-12-31): the controls stand in the left column (css), the window takes the height below the header
    const wide = matchMedia("(min-width: 1000px) and (min-aspect-ratio: 5/4) and (min-height: 700px)").matches;
    const h = wide ? Math.max(200, innerHeight - $("play-screen").getBoundingClientRect().top - scrollY - pad - 6)
      : side ? Math.max(200, innerHeight - top - pad - 4 - under) : Math.max(200, innerHeight - top - below - pad - 4);
    const fp = ART.framePad();
    $("play-screen").style.setProperty("--board-h", Math.round(h) + "px");
    let w = h * (geo.vw + 28) / (geo.vh + 6 + fp.top + fp.bottom);
    wrap.style.setProperty("--fit-w", Math.floor(Math.max(180, w)) + "px");
  }
  addEventListener("resize", () => {
    // turning the phone can switch between the full and the slim frame: redraw the window in place
    // (mid win show: the next window picks it up instead)
    if (ART.setSlim(slimFrame()) && game && !show) { buildBoard(); render(false); if (game.solved && design) finishedLook(); }
    fitBoard(); drawWall();
  });

  /* ---------- tips ---------- */
  let tipTimer = 0;
  function tip(text, ms = 0) {
    const t = $("hint-toast");
    clearTimeout(tipTimer);
    if (!text) { t.hidden = true; return; }
    t.textContent = text; t.hidden = false;
    t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    if (ms) tipTimer = setTimeout(() => { t.hidden = true; }, ms);
  }
  function mixText(c) { return MIX[c] ? `${cname(MIX[c][0])} + ${cname(MIX[c][1])}` : ""; }
  function lanternTip(ci) {
    const c = +game.puzzle.cells[ci][1], got = sim.got.get(ci);
    const want = MIX[c] ? `${cname(c)} light (${mixText(c)})` : `${cname(c)} light`;
    if (sim.lit.has(ci)) return `This lantern is lit with ${cname(c)} light.`;
    if (got && got.size) return `This lantern is getting ${[...got].map((g) => (g ? cname(g) + " light" : "clear sunlight")).join(" and ")}, but wants ${want}.`;
    return `This lantern wants ${want}.`;
  }

  /* ---------- taps ---------- */
  function cellAt(ev) {
    const m = board.getScreenCTM(); if (!m) return -1;
    const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    const p = game.puzzle, x = Math.floor((pt.x - geo.GX) / U), y = Math.floor((pt.y - geo.GY) / U);
    if (x < 0 || y < 0 || x >= p.w || y >= p.h) {
      // a sun just outside the frame
      for (const s of p.suns) { const sx = s.side === "L" ? geo.GX - 24 : geo.GX + geo.W + 24, sy = geo.GY + (s.r + 0.5) * U; if (Math.hypot(pt.x - sx, pt.y - sy) < 30) return "sun"; }
      return -1;
    }
    return y * p.w + x;
  }
  let turnCount = 0;
  board.addEventListener("pointerdown", (ev) => {
    if (!game || show || !geo) return;
    if (ev.button > 0) return;
    const ci = cellAt(ev);
    if (ci === "sun") { Sfx.peek(); tip("Sunlight comes in clear. A prism splits it into red, yellow and blue.", 4500); return; }
    if (ci < 0) return;
    const c = game.puzzle.cells[ci];
    if (game.solved) { if (c === "M" || c[0] === "L" || pieceAt(ci) >= 0) tip("This window is finished. Tap New for another.", 3500); return; }
    if (isM() && c === ".") { masterDown(ev, ci); return; }
    if (c === "M") { turn(game.puzzle.mirrors.indexOf(ci), false); return; }
    if (c[0] === "L") { Sfx.peek(); tip(lanternTip(ci), 5000); return; }
    if (c[0] === "G") { Sfx.peek(); tip(`A ${cname(+c[1])} pane adds ${cname(+c[1])} to any light passing through.`, 4500); return; }
    if (c === "P") { Sfx.peek(); tip("A prism splits clear light: red turns left, yellow goes on, blue turns right.", 5000); }
  });
  board.addEventListener("contextmenu", (ev) => ev.preventDefault());

  /* ---------- Master: placing, moving, turning and taking back pieces ---------- */
  // Tap a tray piece to pick it, then tap an empty cell; or drag it there. On the window: tap a mirror to turn it,
  // tap a pane to send it back to the tray, drag a piece to move it (or drag it back to the tray).
  let drag = null;   // { k, from: "tray" | "board", id, x0, y0, moved, ghost, over }
  const hold = window.HOUSE_KIT && HOUSE_KIT.hold ? HOUSE_KIT.hold({ end: (cancelled) => endDrag(cancelled) }) : null;
  function pieceSvg(t, k) {
    const inner = t === "M" ? ART.mirror(25, 25, -45, "t" + k) : ART.pane(0, 0, +t[1]);
    return `<svg viewBox="0 0 50 50" aria-hidden="true">${inner}</svg>`;
  }
  const pieceName = (t) => t === "M" ? "mirror" : `${cname(+t[1])} pane`;
  // the tray: one slim chip per kind of piece, with a little number for how many are left (a mirror x4)
  const trayKinds = () => [...new Set(game.puzzle.tray)];
  const freeOf = (ty) => game.puzzle.tray.map((t, k) => k).filter((k) => game.puzzle.tray[k] === ty && !game.placed[k]);
  function drawTray() {
    const t = $("tray");
    $("play-screen").classList.toggle("is-master", isM());
    if (!isM()) { if (!t.hidden) { t.hidden = true; fitBoard(); } return; }
    const was = t.hidden;
    t.hidden = false;
    const selT = sel >= 0 ? game.puzzle.tray[sel] : null;
    t.innerHTML = trayKinds().map((ty) => {
      const free = freeOf(ty), n = free.length, name = pieceName(ty);
      return `<button class="piece${n ? "" : " used"}${selT === ty ? " sel" : ""}" data-t="${ty}" data-k="${n ? free[0] : -1}" aria-label="${n ? `${n} ${name}${n > 1 ? "s" : ""} left` : `Every ${name} is on the window`}" aria-pressed="${selT === ty}">${pieceSvg(ty, ty)}${n ? `<b class="n">${n}</b>` : ""}</button>`;
    }).join("");
    if (was) fitBoard();
  }
  function select(k) {
    sel = sel === k ? -1 : k;
    Sfx.peek();
    drawTray(); drawSpots();
    if (sel >= 0) tip(`Now tap an empty cell to put the ${pieceName(game.puzzle.tray[k])} there.`, 4000); else tip("");
  }
  $("tray").addEventListener("pointerdown", (ev) => {
    if (!game || !isM() || show || ev.button > 0) return;
    const b = ev.target.closest(".piece"); if (!b) return;
    ev.preventDefault();
    const k = +b.dataset.k;
    if (game.solved) return;
    if (hintTimer) return;
    if (k < 0 || game.placed[k]) { Sfx.peek(); tip(`Every ${pieceName(b.dataset.t)} is on the window. Drag one back here to take it off, or tap a pane.`, 4000); return; }
    startDrag(ev, k, "tray");
  });
  $("tray").addEventListener("contextmenu", (ev) => ev.preventDefault());
  // keyboard: Enter or Space on a tray piece picks it (pointer taps are handled on pointerup)
  $("tray").addEventListener("click", (ev) => {
    if (ev.detail !== 0 || !game || !isM() || game.solved || show) return;
    const b = ev.target.closest(".piece"); if (b && +b.dataset.k >= 0 && !game.placed[+b.dataset.k]) select(+b.dataset.k);
  });
  function masterDown(ev, ci) {
    const k = pieceAt(ci);
    if (k >= 0) { startDrag(ev, k, "board"); return; }
    if (sel >= 0) { place(sel, ci); return; }
    Sfx.peek();
    tip(game.placed.every(Boolean) ? "Every piece is on the window. Tap a mirror to turn it, or drag a piece to move it." : "Pick a piece from the tray first, then tap an empty cell.", 4000);
  }
  function startDrag(ev, k, from) {
    if (hold && !hold.start(ev)) return;
    drag = { k, from, id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, moved: false, ghost: null, over: -1, touch: ev.pointerType !== "mouse" };
  }
  // the cell under a point on the screen (or -1)
  function cellAtPoint(cx, cy) {
    const m = board.getScreenCTM(); if (!m || !geo) return -1;
    const pt = new DOMPoint(cx, cy).matrixTransform(m.inverse()), p = game.puzzle;
    const x = Math.floor((pt.x - geo.GX) / U), y = Math.floor((pt.y - geo.GY) / U);
    return x < 0 || y < 0 || x >= p.w || y >= p.h ? -1 : y * p.w + x;
  }
  const freeCell = (ci, k) => ci >= 0 && game.puzzle.cells[ci] === "." && (pieceAt(ci) < 0 || pieceAt(ci) === k);
  // a held piece sits above the finger, so the finger never hides where it will land
  const liftY = () => (drag && drag.touch ? 44 : 0);
  function dragMove(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) < 9) return;
      drag.moved = true;
      const g = document.createElement("div");
      g.className = "drag-ghost"; g.innerHTML = pieceSvg(game.puzzle.tray[drag.k], "g");
      if (drag.from === "board" && game.placed[drag.k] && game.placed[drag.k].s) g.querySelector(".mirror-arm") && (g.querySelector(".mirror-arm").style.transform = "rotate(45deg)");
      document.body.appendChild(g); drag.ghost = g;
      if (drag.from === "board") pieceEl(drag.k, (e) => { e.style.opacity = "0.25"; });
      else {   // the held piece leaves its chip: one fewer on the badge, or an empty seat when it was the last
        const tb = $("tray").querySelector(`.piece[data-k="${drag.k}"]`), nb = tb && tb.querySelector(".n");
        if (nb) { const left = +nb.textContent - 1; if (left > 0) nb.textContent = left; else { nb.remove(); tb.classList.add("lifting"); } }
      }
      if (sel >= 0) { sel = -1; drawTray(); drawSpots(); }
      tip(drag.from === "board" ? "Drop it on an empty cell, or off the window to take it back." : "Drop it on an empty cell.");
    }
    ev.preventDefault();
    const gx = ev.clientX, gy = ev.clientY - liftY();
    drag.ghost.style.transform = `translate(${gx - 29}px, ${gy - 29}px)`;
    const ci = cellAtPoint(gx, gy), over = freeCell(ci, drag.k) ? ci : -1;
    if (over !== drag.over) {
      drag.over = over;
      layers.fx.querySelectorAll(".drop-cell").forEach((n) => n.remove());
      if (over >= 0) { const [x, y] = cellXY(over); el("rect", { class: "drop-cell", x: geo.GX + x * U + 4, y: geo.GY + y * U + 4, width: U - 8, height: U - 8, rx: 6 }, layers.fx); }
    }
  }
  function pieceEl(k, fn) {
    const t = game.puzzle.tray[k];
    const e = t === "M" ? layers.mirrors.querySelector(`.mirror[data-m="${k}"]`) : layers.ppanes.querySelector(`.pane[data-k="${k}"]`);
    if (e) fn(e);
  }
  function dragUp(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    const d = drag;
    if (hold) hold.clear();
    cleanDrag();
    if (!game || game.solved || show) return;
    if (!d.moved) {   // a tap
      if (d.from === "tray") { select(d.k); return; }
      if (game.puzzle.tray[d.k] === "M") turnK(d.k);
      else { toTray(d.k); tip("The pane is back in the tray.", 2500); }
      return;
    }
    const gx = ev.clientX, gy = ev.clientY - (d.touch ? 44 : 0);
    const ci = cellAtPoint(gx, gy);
    if (freeCell(ci, d.k)) {
      if (d.from === "tray") place(d.k, ci);
      else if (game.placed[d.k] && game.placed[d.k].ci !== ci) movePiece(d.k, ci);
      else drawPlaced();
      return;
    }
    if (d.from === "board" && ci < 0) { toTray(d.k); return; }   // dropped off the glass (the tray, or anywhere else)
    drawPlaced();   // dropped on a lantern, a prism or another piece: it goes back where it was
  }
  function cleanDrag() {
    if (!drag) return;
    if (drag.ghost) drag.ghost.remove();
    if (layers.fx) layers.fx.querySelectorAll(".drop-cell").forEach((n) => n.remove());
    if (drag.from === "board" && game) pieceEl(drag.k, (e) => { e.style.opacity = ""; });
    const lifted = drag.moved && drag.from === "tray";
    drag = null;
    if (lifted && game && isM()) drawTray();   // put the badge count back (place() redraws it again if the piece went down)
  }
  function endDrag() { cleanDrag(); }
  document.addEventListener("pointermove", dragMove, { passive: false });
  document.addEventListener("pointerup", dragUp);
  document.addEventListener("pointercancel", () => { if (hold) hold.cancel(); else endDrag(true); });

  function moved(k, before) {
    game.undo.push({ k, before: before ? { ci: before.ci, s: before.s } : null });
    tip("");
  }
  function place(k, ci) {
    if (!freeCell(ci, k) || game.placed[k]) return;
    moved(k, null);
    game.placed[k] = { ci, s: 0 }; angles[k] = -45;
    sel = -1;
    Sfx.turn(turnCount++);
    drawPlaced();
    const [x, y] = cellXY(ci); ring(x, y, "tap-ring", 500);
    afterMove();
  }
  function movePiece(k, ci) {
    const was = game.placed[k];
    moved(k, was);
    game.placed[k] = { ci, s: was.s };
    Sfx.turn(turnCount++);
    drawPlaced();
    const [x, y] = cellXY(ci); ring(x, y, "tap-ring", 500);
    afterMove();
  }
  function toTray(k) {
    const was = game.placed[k]; if (!was) return;
    moved(k, was);
    game.placed[k] = null; angles[k] = -45;
    Sfx.undo();
    drawPlaced();
    afterMove();
  }
  function turnK(k, fromHint) {
    const was = game.placed[k]; if (!was) return;
    if (!fromHint) moved(k, was);
    game.placed[k] = { ci: was.ci, s: was.s ^ 1 };
    angles[k] += 90;
    const arm = layers.mirrors.querySelector(`.mirror[data-m="${k}"] .mirror-arm`);
    if (arm) arm.style.transform = `rotate(${angles[k]}deg)`;
    Sfx.turn(turnCount++);
    const [x, y] = cellXY(was.ci); ring(x, y, "tap-ring", 500);
    afterMove();
  }
  function undoMaster() {
    const u = game.undo.pop(), cur = game.placed[u.k];
    game.placed[u.k] = u.before ? { ci: u.before.ci, s: u.before.s } : null;
    if (cur && u.before && cur.ci === u.before.ci && cur.s !== u.before.s) {   // a turn: turn it back
      angles[u.k] -= 90;
      const arm = layers.mirrors.querySelector(`.mirror[data-m="${u.k}"] .mirror-arm`);
      if (arm) arm.style.transform = `rotate(${angles[u.k]}deg)`;
    } else { angles[u.k] = u.before && u.before.s ? 45 : -45; drawPlaced(); }
    sel = -1;
    Sfx.undo();
    render(true); persist();
  }
  // Master hint: a piece in the wrong place goes back to the tray first; then a mirror facing the wrong way is turned;
  // then one more piece is put where it belongs (the one nearest the sun along the light, so the answer grows from it)
  function hintMaster() {
    const p = game.puzzle, A = p.answer;
    const okAt = (k) => { const pl = game.placed[k]; return pl && A.some((a) => a.ci === pl.ci && a.t === p.tray[k]); };
    const placedKs = game.placed.map((pl, k) => (pl ? k : -1)).filter((k) => k >= 0);
    const wrong = placedKs.filter((k) => !okAt(k));
    const touched = (k) => sim.hit && view && (p.tray[k] !== "M" || [...sim.hit].some((mi) => view.pz.mirrors[mi] === game.placed[k].ci));
    let act = null;
    if (wrong.length) {
      const k = (wrong.filter(touched)[0] ?? wrong[0]);
      act = { k, ci: game.placed[k].ci, run: () => { toTray(k); dropUndo(k); return "Hint: that piece doesn't go there. It's back in the tray."; } };
    } else {
      const k = placedKs.find((k) => p.tray[k] === "M" && A.find((a) => a.ci === game.placed[k].ci).s !== game.placed[k].s);
      if (k !== undefined) act = { k, ci: game.placed[k].ci, run: () => { turnK(k, true); dropUndo(k); return "Hint: that mirror wanted to face the other way."; } };
      else {
        const a = A.find((a) => !game.placed.some((pl, k) => pl && pl.ci === a.ci && p.tray[k] === a.t));
        const k2 = a ? p.tray.findIndex((t, k) => t === a.t && !game.placed[k]) : -1;
        if (a && k2 >= 0) act = { k: k2, ci: a.ci, run: () => {
          game.placed[k2] = { ci: a.ci, s: a.s }; angles[k2] = a.s ? 45 : -45; dropUndo(k2);
          Sfx.turn(turnCount++); drawPlaced(); afterMove();
          return game.solved ? "" : `Hint: the ${pieceName(a.t)} goes here.`;
        } };
      }
    }
    if (!act) return;
    game.hints = (game.hints | 0) + 1;
    sel = -1; drawSpots(); drawTray(); tip("");
    Sfx.hint();
    const [x, y] = cellXY(act.ci);
    ring(x, y, "hint-ring", 2600);
    const g = game;
    hintTimer = setTimeout(() => {
      hintTimer = 0;
      if (game !== g || game.solved) return;
      const t = act.run();
      tip(game.solved ? "" : t, 4000);
    }, 380);
  }
  // a hint's move isn't the player's to undo: their older moves of that piece go too, so undo never puts a mistake back
  function dropUndo(k) { game.undo = game.undo.filter((u) => u.k !== k); render(false); persist(); }

  function turn(i, fromHint) {
    if (i < 0) return;
    game.states[i] ^= 1;
    angles[i] += 90;
    const arm = layers.mirrors.querySelector(`.mirror[data-m="${i}"] .mirror-arm`);
    if (arm) arm.style.transform = `rotate(${angles[i]}deg)`;
    if (!fromHint) game.undo.push(i);
    Sfx.turn(turnCount++);
    const [x, y] = cellXY(game.puzzle.mirrors[i]);
    ring(x, y, "tap-ring", 500);
    if (!fromHint) tip("");
    afterMove();
  }
  function ring(x, y, cls, ms) {
    const r = el("circle", { class: cls, cx: geo.GX + x * U + U / 2, cy: geo.GY + y * U + U / 2, r: 23 }, layers.fx);
    setTimeout(() => r.remove(), ms);
  }
  function afterMove() {
    render(true);
    persist();
    if (Glass.lanterns(game.puzzle).every((ci) => sim.lit.has(ci))) { record(); lockedWinTimer = setTimeout(win, 520); render(false); }
  }
  let lockedWinTimer = 0;

  function undo() {
    if (!game || game.solved || show || !game.undo.length) return;
    if (isM()) { undoMaster(); return; }
    const i = game.undo.pop();
    game.states[i] ^= 1; angles[i] -= 90;
    const arm = layers.mirrors.querySelector(`.mirror[data-m="${i}"] .mirror-arm`);
    if (arm) arm.style.transform = `rotate(${angles[i]}deg)`;
    Sfx.undo();
    render(true); persist();
  }
  function restart() {   // no confirm (Jaime, 2026-12-30: restart straight away, like the other games)
    if (!game || game.solved) return;
    if (isM()) {
      if (game.placed.every((pl) => !pl)) return;
      game.placed = game.placed.map(() => null); game.undo = []; sel = -1;
      angles = game.placed.map(() => -45);
      buildBoard(); render(false); persist(); resumeTimer();
      return;
    }
    if (game.states.every((v, i) => v === game.puzzle.start[i])) return;
    game.states = game.puzzle.start.slice(); game.undo = [];
    angles = game.states.map((s) => (s ? 45 : -45));
    buildBoard(); render(false); persist(); resumeTimer();
  }
  let hintTimer = 0;
  function hint() {
    if (!game || game.solved || show) return;
    if (isM()) { if (!hintTimer) hintMaster(); return; }
    const p = game.puzzle, wrong = p.mirrors.map((_, i) => i).filter((i) => game.states[i] !== p.goal[i]);
    if (!wrong.length) return;
    // the light-touched mirrors first: those are the ones the player can see doing something wrong
    const seen = wrong.filter((i) => sim.hit.has(i)), i = (seen.length ? seen : wrong)[0];
    if (hintTimer) return;   // one hint at a time
    game.hints = (game.hints | 0) + 1;
    Sfx.hint();
    const [x, y] = cellXY(p.mirrors[i]);
    ring(x, y, "hint-ring", 2600);
    const g = game;
    hintTimer = setTimeout(() => {
      hintTimer = 0;
      if (game !== g || game.solved || game.states[i] === p.goal[i]) return;
      turn(i, true);
      tip(game.solved ? "" : "Hint: that mirror wanted to face the other way.", 4000);
    }, 380);
  }

  /* ---------- the win show ---------- */
  // The beams fade, every pane lights in waves spreading from the sun with a chime each, the transom fills in,
  // a shimmer runs across the glass, then the card. 1.2 s of grace, then a tap skips to the end.
  let show = null;
  function stopShow() {
    clearTimeout(lockedWinTimer);
    clearTimeout(hintTimer); hintTimer = 0;
    if (!show) return;
    show.timers.forEach(clearTimeout);
    document.removeEventListener("pointerdown", show.skip, true);
    document.removeEventListener("keydown", show.skip, true);
    if ($("hint-toast").textContent === "Tap to skip") tip("");
    show = null;
  }
  function swallowNextClick() {
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener("click", eat, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.removeEventListener("click", eat, true), 600);
  }
  function waves() {
    // cells grouped by how far they are from the nearest sun
    const p = game.puzzle, out = new Map();
    for (let ci = 0; ci < p.cells.length; ci++) {
      const [x, y] = cellXY(ci);
      const d = Math.min(...p.suns.map((s) => Math.abs(y - s.r) + (s.side === "L" ? x : p.w - 1 - x)));
      if (!out.has(d)) out.set(d, []);
      out.get(d).push(ci);
    }
    return [...out.keys()].sort((a, b) => a - b).map((k) => out.get(k));
  }
  function lightCell(ci) {
    const r = layers.glass.querySelector(`.glass[data-c="${ci}"]`);
    if (r) r.style.fill = design.colours[ci];
    const k = design.glyphs && design.glyphs[ci];
    if (k && !layers.deco.querySelector(`[data-c="${ci}"]`)) {
      const [x, y] = cellXY(ci);
      layers.deco.insertAdjacentHTML("beforeend", `<g class="deco-cell" data-c="${ci}">${ART.glyph(k, geo.GX + x * U, geo.GY + y * U, U, ART.glyphFill(design, ci), 1.5)}</g>`);
    }
  }
  function spark(ci) {
    const [x, y] = cellXY(ci), cx = geo.GX + x * U + U / 2 + (Math.random() - 0.5) * 20, cy = geo.GY + y * U + U / 2 + (Math.random() - 0.5) * 20, r = 7 + Math.random() * 4;
    const s = el("path", { class: "spark", d: `M${cx},${cy - r} Q${cx + r * 0.2},${cy - r * 0.2} ${cx + r},${cy} Q${cx + r * 0.2},${cy + r * 0.2} ${cx},${cy + r} Q${cx - r * 0.2},${cy + r * 0.2} ${cx - r},${cy} Q${cx - r * 0.2},${cy - r * 0.2} ${cx},${cy - r}Z`, fill: "#fffdf8", stroke: ART.INK, "stroke-width": 1.5, "vector-effect": "non-scaling-stroke" }, layers.fx);
    setTimeout(() => s.remove(), 950);
  }
  // the finished window, all at once (after a skip, on reload, under reduced motion)
  function finishedLook() {
    const p = game.puzzle;
    for (let ci = 0; ci < p.cells.length; ci++) lightCell(ci);
    layers.beams.style.transition = ""; layers.beams.style.opacity = "0";
    layers.tints.innerHTML = "";
    layers.frame.innerHTML = ART.frame(p.w, p.h, design, true);
    drawSuns(true);
    layers.shine.innerHTML = "";
    hidePieces();
  }
  // once the window is done, the mirrors and prisms step away and the lead lines come in, so it reads as one
  // finished piece of stained glass (the lanterns stay, lit)
  function hidePieces() {
    [layers.mirrors, layers.prisms].forEach((l) => { l.style.transition = "opacity 0.6s ease"; l.style.opacity = "0"; });
    // the thin lead between two pieces of one colour melts away, so they read as one bigger piece, and the heavy
    // dark leads come in where two colours meet
    layers.glass.querySelectorAll(".glass").forEach((r) => { const c = design.colours[+r.dataset.c]; if (c) r.style.stroke = c; });
    layers.leads.setAttribute("clip-path", "url(#sg-glass-clip)");
    if (!layers.leads.innerHTML) layers.leads.innerHTML = ART.leads(design, geo.GX, geo.GY, U, 4.5, true);
  }
  function shimmer() {
    const p = game.puzzle;
    let s = "";
    for (let ci = 0; ci < p.cells.length; ci++) {
      const [x, y] = cellXY(ci);
      s += `<rect class="shine" x="${geo.GX + x * U + 4}" y="${geo.GY + y * U + 4}" width="${U - 8}" height="${U - 8}" rx="4" fill="#ffffff" opacity="0" style="animation:shine-cell 0.7s ease-in-out ${((x + y) * 0.07).toFixed(2)}s 1 both"/>`;
    }
    layers.shine.innerHTML = s;
  }
  function galleryEntry() {
    const v = isM() ? Glass.compose(game.puzzle, game.placed) : null;
    const d = v ? Glass.design(v.pz, v.states) : Glass.design(game.puzzle, game.states);
    return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: Date.now(), ms: Math.round(game.elapsed), hints: game.hints | 0,
      size: store.size, diff: store.diff, w: d.w, h: d.h, colours: d.colours, glyphs: d.glyphs, gcol: d.gcol, motif: d.motif, frame: d.frame, tones: d.tones, name: d.name };
  }
  // the bookkeeping of a solve happens the moment the last lantern lights (best time, gallery entry), so leaving
  // or reloading before the show starts never loses it
  let pendingWin = null;
  function record() {
    game.elapsed = clock.stop() * 1000;
    game.solved = true; firstTips.done(game);
    const t = game.elapsed, prev = store.best[game.key], isBest = !prev || t < prev;
    if (isBest) store.best[game.key] = t;
    const entry = galleryEntry();
    store.made = (store.made | 0) + 1;
    entry.no = store.made;
    store.gallery.unshift(entry);
    if (store.gallery.length > 300) store.gallery.length = 300;
    game.winId = entry.id;
    persist();
    pendingWin = { entry, winT: t, prevBest: prev || null };   // prevBest: this size + difficulty's best (ms) before this win
  }
  function win() {
    if (!game || !pendingWin) return;
    const { entry, winT, prevBest } = pendingWin; pendingWin = null;
    sel = -1; endDrag(true); drawSpots();
    render(false);
    tip("");
    stopShow(); Sfx.stopWin();
    updateBest();
    fillWinCard(entry, winT, prevBest);
    const toCard = () => { stopShow(); if (game.winId === entry.id) { showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { finishedLook(); setTimeout(toCard, 900); return; }

    const W = waves(), step = Math.max(0.12, Math.min(0.3, 2.8 / W.length)), light = W.length * step;
    const plan = { waves: W.length, step, light, transom: light + 0.3, shimmer: light + 1.2, end: light + 2.9 };
    Sfx.win(plan);
    const timers = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    layers.beams.style.transition = "opacity 0.6s ease"; layers.beams.style.opacity = "0.15";
    layers.tints.innerHTML = "";
    W.forEach((wave, i) => at(i * step, () => {
      wave.forEach(lightCell);
      for (let k = 0; k < Math.min(2, wave.length); k++) spark(wave[Math.floor(Math.random() * wave.length)]);
    }));
    at(plan.transom, () => { layers.frame.innerHTML = ART.frame(game.puzzle.w, game.puzzle.h, design, true); drawSuns(true); layers.beams.style.opacity = "0"; hidePieces(); });
    at(plan.shimmer, shimmer);
    at(plan.shimmer + 0.4, () => { for (let k = 0; k < 6; k++) spark(Math.floor(Math.random() * game.puzzle.cells.length)); });
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    at(GRACE / 1000, () => { if (show) tip("Tap to skip"); });
    at(plan.end + 0.7, () => { layers.shine.innerHTML = ""; toCard(); });
    const t0 = performance.now();
    const finish = () => { Sfx.stopWin(); finishedLook(); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) {   // the last tap never skips the show, and it never reaches a button either
        if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); }
        return;
      }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, skip, finish };
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  function fillWinCard(entry, winT, prevBest) {
    const n = entry.hints || 0;
    $("win-thumb").innerHTML = ART.thumb(entry);
    $("win-name").textContent = `${entry.name}, No. ${entry.no || store.gallery.length}`;
    $("win-time").textContent = `Time: ${fmt(entry.ms)}` + (n ? ` · ${n} ${n === 1 ? "hint" : "hints"}` : "");
    HOUSE_CLOCK.bestLine($("win-best"), winT / 1000, prevBest ? prevBest / 1000 : null);   // the house "New best time!" line, only on a real new best
  }
  // the win card sits over the middle of the board
  function cardOverBoard() {
    const card = $("win-modal").querySelector(".win-card");
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const p = card.offsetParent, o = p ? p.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    if (!b.height || h > innerHeight - 16) return;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 8, b.top + b.height / 2 - h / 2));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  addEventListener("resize", cardOverBoard);
  let cardAt = 0;
  function showWinCard() { finishedLook(); $("win-modal").hidden = false; cardAt = performance.now(); cardOverBoard(); $("win-new-btn").focus(); }
  function closeWinCard() { $("win-modal").hidden = true; }
  function updateBest() { const b = store.best[keyOf()]; clock.best = b ? b / 1000 : null; }

  /* ---------- the Window gallery ---------- */
  function openGallery() {
    if (show) show.finish();
    pauseTimer();
    const G = store.gallery, grid = $("gallery-grid");
    $("gallery-view").hidden = true; grid.hidden = false;
    $("gallery-sub").textContent = G.length ? `${G.length} ${G.length === 1 ? "window" : "windows"}, newest first.` : "";
    grid.innerHTML = G.length ? G.map((d, i) => `<button data-g="${i}" aria-label="${d.name}">${ART.thumb(d)}<span class="gname">${d.name}</span><span class="gno">No. ${d.no || G.length - i}</span></button>`).join("")
      : `<p class="gallery-empty">Finish a window and it will hang here. Each one keeps its own design.</p>`;
    $("gallery-modal").hidden = false;
    $("gallery-modal").querySelector(".card").scrollTop = 0;
  }
  function viewWindow(i) {
    const d = store.gallery[i]; if (!d) return;
    const when = new Date(d.date);
    $("gallery-view").innerHTML = `${ART.thumb(d)}<p class="gname">${d.name}, No. ${d.no || store.gallery.length - i}</p>` +
      `<p class="muted small">${SIZE_NAME[d.size] || ""} ${DIFF_NAME[d.diff] || ""} · ${fmt(d.ms || 0)} · ${when.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}</p>` +
      `<div class="card-btns"><button class="tool" id="gallery-back">All windows</button></div>`;
    $("gallery-view").hidden = false; $("gallery-grid").hidden = true;
    $("gallery-back").onclick = (ev) => { ev.stopPropagation(); $("gallery-view").hidden = true; $("gallery-grid").hidden = false; };
  }
  $("gallery-grid").addEventListener("click", (ev) => { const b = ev.target.closest("button[data-g]"); if (b) { ev.stopPropagation(); viewWindow(+b.dataset.g); } });
  function closeGallery() { $("gallery-modal").hidden = true; resumeTimer(); }
  $("gallery-btn").onclick = openGallery;
  $("gallery-close").onclick = closeGallery;
  $("gallery-modal").addEventListener("click", (ev) => { if (ev.target === $("gallery-modal")) closeGallery(); });

  /* ---------- how to play, the colour key ---------- */
  function mixRow(a, b, c) { return `<span class="mix">${ART.chip(a)}+${ART.chip(b)}=${ART.chip(c)}</span>`; }
  function drawKey() {
    $("key").innerHTML = mixRow(1, 4, 5) + mixRow(2, 4, 6) + mixRow(1, 2, 3);
    $("palette").innerHTML = [[1, 4, 5], [2, 4, 6], [1, 2, 3]].map(([a, b, c]) =>
      `<div class="row">${ART.chip(a)}<b>+</b>${ART.chip(b)}<b>=</b>${ART.chip(c)}<span>${cname(a)} + ${cname(b)} = ${cname(c)}</span></div>`).join("");
  }
  drawKey();
  // a small example window: the prism splits the sun's light; yellow goes through a blue pane and turns green
  function howPicture() {
    // the prism sits at (0,1): red goes up to (0,0), blue down to (0,2), yellow on through the blue pane to (3,1)
    const p = { w: 4, h: 3, suns: [{ side: "L", r: 1 }], cells: ["L1", ".", ".", ".", "P", ".", "G4", "L6", "L4", ".", ".", "."], mirrors: [], goal: [], start: [] };
    const r = Glass.simulate(p, []), GX = 48, GY = 8, W = 4 * U, H = 3 * U;
    // the window in the game's gold frame: a gold bead and a dark lead line round the glass
    const G = ART.GOLD;
    let s = `<rect x="${GX - 10}" y="${GY - 10}" width="${W + 20}" height="${H + 20}" rx="6" fill="${G.base}" ${ART.ST(2.5)}/>` +
      `<rect x="${GX - 6.5}" y="${GY - 6.5}" width="${W + 13}" height="${H + 13}" rx="4" fill="none" stroke="${G.light}" stroke-width="1.8" vector-effect="non-scaling-stroke"/>` +
      `<rect x="${GX - 2}" y="${GY - 2}" width="${W + 4}" height="${H + 4}" fill="none" stroke="${G.rule}" stroke-width="2.4" vector-effect="non-scaling-stroke"/>`;
    for (let ci = 0; ci < 12; ci++) { const x = ci % 4, y = Math.floor(ci / 4); s += `<rect x="${GX + x * U}" y="${GY + y * U}" width="${U}" height="${U}" fill="${ART.clearAt(x, y)}" stroke="${ART.LEAD}" stroke-width="2" vector-effect="non-scaling-stroke"/>`; }
    s += ART.pane(GX + 2 * U, GY + U, 4);
    s += r.pieces.map((pc) => ART.beam(pc.pts, pc.col, GX, GY)).join("");
    s += ART.prism(GX + U / 2, GY + U * 1.5 + 2);
    [[0, 1], [7, 6], [8, 4]].forEach(([ci, c]) => { const x = ci % 4, y = Math.floor(ci / 4); s += ART.lantern(GX + x * U + U / 2, GY + y * U + U / 2 + 3, c, true); });
    s += ART.sun(GX - 30, GY + U * 1.5, true);
    return `<svg viewBox="0 0 ${GX + W + 24} ${H + 26}" aria-hidden="true">${s}</svg>`;
  }
  $("how-pic").innerHTML = howPicture();
  // the colour-blind shapes switch (in How to play): saved, off by default, redraws everything that shows a colour
  function syncShapes() {
    $("shapes-btn").setAttribute("aria-checked", String(store.shapes));
  }
  syncShapes();
  HOUSE_CLOCK.mountSwitch($("how-btns"), $("how-close"));   // "Show the clock", one switch for the whole arcade
  $("shapes-btn").addEventListener("click", (ev) => {
    ev.stopPropagation();   // a tap anywhere else closes How to play; this one doesn't
    store.shapes = !store.shapes; cbSet(store.shapes); saveStore(); ART.setShapes(store.shapes); syncShapes();
    drawKey(); $("how-pic").innerHTML = howPicture();
    if (game && !show) { buildBoard(); render(false); if (game.solved && design) finishedLook(); }
  });
  function openHow() { if (show) show.finish(); pauseTimer(); $("how-modal").hidden = false; $("how-modal").querySelector(".card").scrollTop = 0; $("how-close").focus({ preventScroll: true }); }
  function closeHow() { $("how-modal").hidden = true; resumeTimer(); }
  $("how-btn").onclick = openHow;
  $("how-modal").addEventListener("click", closeHow);   // a tap anywhere closes it

  /* ---------- buttons ---------- */
  function ask(text, yes) {
    $("confirm-text").textContent = text;
    $("confirm-modal").hidden = false;
    $("confirm-yes").onclick = () => { $("confirm-modal").hidden = true; yes(); };
    $("confirm-no").onclick = () => { $("confirm-modal").hidden = true; resumeTimer(); };
    pauseTimer();
    $("confirm-no").focus();
  }
  // a window with any change from its start (a hint's turn too) asks before New
  const inProgress = () => game && !game.solved && (game.undo.length > 0 || (isM() ? game.placed.some(Boolean) : game.states.some((v, i) => v !== game.puzzle.start[i])));
  $("undo-btn").onclick = undo;
  $("restart-btn").onclick = restart;
  $("hint-btn").onclick = hint;
  function syncSound() {
    Sfx.setEnabled(store.sound);
    const b = $("sound-btn");
    b.setAttribute("aria-pressed", String(store.sound)); b.setAttribute("aria-label", store.sound ? "Sound on" : "Sound off"); b.title = store.sound ? "Sound on" : "Sound off";
  }
  $("sound-btn").onclick = () => { store.sound = !store.sound; saveStore(); syncSound(); if (store.sound) Sfx.turn(0); };
  syncSound();
  $("new-btn").onclick = () => {
    if (inProgress()) ask("Start a new window? This one will be lost.", () => { firstTips.done(game); delete store.games[keyOf()]; newGame(); });
    else { delete store.games[keyOf()]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[keyOf()]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("Your finished window. Tap New for another.", 4000); };
  // like the house win cards (wins.md): a tap anywhere around the card closes it, the same as Admire it; a tap on the
  // card itself does nothing (a tap in the card's first moment is ignored too, so a tap meant for the show never closes it)
  $("win-modal").addEventListener("click", (ev) => {
    if (ev.target !== $("win-modal") || performance.now() - cardAt < 400) return;
    $("admire-btn").click();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (!$("confirm-modal").hidden) $("confirm-no").click();
      else if (!$("win-modal").hidden) closeWinCard();
      else if (!$("how-modal").hidden) closeHow();
      else if (!$("gallery-modal").hidden) closeGallery();
    }
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
  });
  function syncPickers() {
    document.querySelectorAll("#size-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.size === store.size)));
    document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff)));
  }
  function switchTo(change) { pauseTimer(); persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#size-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.size !== store.size || !game) switchTo({ size: b.dataset.size }); }; });
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });

  /* ---------- the wall behind the window: mahogany panelling with brass studs (Jaime, 2026-12-28) ---------- */
  // Quiet raised panels, carved only round their edges, with a brass rosette stud where the frame pieces cross,
  // so the gilded window is the showpiece. All flat: a carving is a darker groove with a lighter edge beside it.
  const WOOD = { wall: "#5e3a26", panel: "#68412a", groove: "#3d2414", edge: "#82583a", skirt: "#3d2414", ros: ["#e3ab3c", "#b98222", "#f8dc8a"], studLine: "#7a4e32" };
  function drawWall() {
    const P = WOOD, w = innerWidth, h = innerHeight, svg = $("page-wall"), SK = 34, st = 16, R = (n) => n.toFixed(1);
    const cols = Math.max(2, Math.round(w / 230)), rows = Math.max(2, Math.round((h - SK) / 270));
    const pw = (w - st * (cols + 1)) / cols, ph = (h - SK - st * (rows + 1)) / rows;
    let s = `<rect width="${w}" height="${h}" fill="${P.wall}"/>`;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = st + c * (pw + st), y = st + r * (ph + st);
      s += `<rect x="${R(x)}" y="${R(y)}" width="${R(pw)}" height="${R(ph)}" rx="8" fill="${P.panel}" stroke="${P.groove}" stroke-width="3"/>` +
        `<rect x="${R(x + 3)}" y="${R(y + 3)}" width="${R(pw - 6)}" height="${R(ph - 6)}" rx="6" fill="none" stroke="${P.edge}" stroke-width="1.5"/>` +
        `<rect x="${R(x + 14)}" y="${R(y + 14)}" width="${R(pw - 28)}" height="${R(ph - 28)}" rx="5" fill="none" stroke="${P.groove}" stroke-width="2"/>` +
        `<rect x="${R(x + 16)}" y="${R(y + 16)}" width="${R(pw - 32)}" height="${R(ph - 32)}" rx="4" fill="none" stroke="${P.edge}" stroke-width="1"/>`;
    }
    const [rf, rc, re] = P.ros, line = P.studLine;
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      const x = st / 2 + c * (pw + st), y = st / 2 + r * (ph + st), rr = 6.5;
      s += `<circle cx="${R(x)}" cy="${R(y)}" r="${rr}" fill="${rf}" stroke="${line}" stroke-width="1.6"/>`;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; s += `<path d="M${R(x)},${R(y)} L${R(x + rr * 0.82 * Math.cos(a - 0.24))},${R(y + rr * 0.82 * Math.sin(a - 0.24))} L${R(x + rr * 0.82 * Math.cos(a + 0.24))},${R(y + rr * 0.82 * Math.sin(a + 0.24))}Z" fill="${rc}"/>`; }
      s += `<circle cx="${R(x)}" cy="${R(y)}" r="2.2" fill="${re}" stroke="${line}" stroke-width="1"/>`;
    }
    s += `<rect y="${h - SK}" width="${w}" height="${SK}" fill="${P.skirt}"/><rect y="${h - SK}" width="${w}" height="3" fill="${P.edge}"/>` +
      `<rect y="${h - SK + 7}" width="${w}" height="2" fill="${P.groove}"/>`;
    const jw = ["#ff4a68", "#ffd43b", "#3f8fff", "#22d47c", "#b462ff"], pc = Math.min(5, Math.max(3, Math.floor(w / 90))), x0 = w / 2 - pc * 21;
    for (let i = 0; i < pc; i++) { const x = x0 + i * 42; s += `<path d="M${x + 6},${h - SK + 12} h30 l-8,${SK - 14} h-30Z" fill="${jw[i % 5]}" opacity="0.45"/>`; }
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = s;
  }
  drawWall();
  $("orn").innerHTML = ART.ornament();

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBoard);

  /* ---------- start ---------- */
  const Q = new URLSearchParams(location.search);
  const demo = Q.get("demo");
  if (demo) { store.seenHow = true; if (Q.get("size")) store.size = Q.get("size"); if (Q.get("diff")) store.diff = Q.get("diff"); store.games = {}; }
  if (demo === "gallery") {
    // a test page: a few finished windows in the gallery (not saved)
    const sizes = ["small", "medium", "large"];
    store.gallery = [];
    for (let i = 0; i < 9; i++) {
      const p = Glass.generate(sizes[i % 3], "easy", 1000 + i * 77), d = Glass.design(p, p.goal);
      store.gallery.push({ id: "d" + i, date: Date.now() - i * 86400000, ms: 60000 + i * 9000, size: sizes[i % 3], diff: "easy", w: d.w, h: d.h, colours: d.colours, glyphs: d.glyphs, gcol: d.gcol, motif: d.motif, frame: d.frame, tones: d.tones, name: d.name });
    }
  }
  if (demo) {
    const seed = +(Q.get("seed") || 4242);
    syncPickers();
    makePuzzle(store.size, store.diff, seed).then((p) => {
      startGame(Object.assign(freshGame(keyOf(), p), { elapsed: 95000 }));
      if (demo === "mid" && p.master) {   // Master: every piece down but the last two, one mirror facing the wrong way
        const ans = Glass.answerPlaced(p), n = p.tray.length;
        game.placed = ans.map((pl, k) => (k >= n - 2 && p.tray[k] !== "M") || k === n - 1 ? null : { ci: pl.ci, s: pl.s });
        const mk = game.placed.findIndex((pl, k) => pl && p.tray[k] === "M");
        if (mk >= 0) game.placed[mk].s ^= 1;
        angles = game.placed.map((pl) => (pl && pl.s ? 45 : -45));
        sel = game.placed.findIndex((pl) => !pl);
        buildBoard(); render(false);
        if (sel >= 0) tip(`Now tap an empty cell to put the ${pieceName(p.tray[sel])} there.`);
      } else if (demo === "mid") {   // all but one lantern lit, one mirror turned
        // everything right but one mirror: the one that leaves the most lanterns lit
        let best = -1, bestLit = -1;
        p.mirrors.forEach((_, i) => { const st = p.goal.slice(); st[i] ^= 1; const n = Glass.simulate(p, st).lit.size; if (n > bestLit) { bestLit = n; best = i; } });
        game.states = p.goal.slice(); game.states[best] ^= 1;
        angles = game.states.map((s) => (s ? 45 : -45)); buildBoard(); render(false);
        tip(lanternTip(Glass.lanterns(p).find((ci) => !sim.lit.has(ci)) ?? Glass.lanterns(p)[0]));
      }
      if (demo === "solved" || demo === "win") window.__glass.solveIt(demo === "solved");
      if (demo === "gallery") openGallery();
    });
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  // test hooks (the smoke robot and the console)
  window.__glass = {
    get game() { return game; }, get sim() { return sim; }, get view() { return view; }, get sel() { return sel; }, store, hint, undo,
    solveIt(instant) {
      if (!game || game.solved) return 0;
      if (isM()) { game.placed = Glass.answerPlaced(game.puzzle); angles = game.placed.map((pl) => (pl.s ? 45 : -45)); }
      else { game.states = game.puzzle.goal.slice(); angles = game.states.map((s) => (s ? 45 : -45)); }
      buildBoard(); render(false);
      if (instant) { record(); win(); if (show) show.finish(); }
      else afterMove();
      return 1;
    },
    demoWin() { return this.solveIt(false); },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
