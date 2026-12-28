/* Stained Glass: the board, taps, timer, saving, the win show and the Window gallery. */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "stained-glass-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SIZE_NAME = { small: "5×6", medium: "6×7", large: "7×8" };
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const { U, COL, MIX } = ART;
  const cname = (c) => COL[c] ? COL[c].name : "clear";

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "medium", diff: "easy", sound: true, games: {}, best: {}, gallery: [] }, loadStore());
  const DEMO = new URLSearchParams(location.search).get("demo");   // test pages never save
  // frame looks being tried out (?look=a|b|c, 2026-12-28); none is the default yet
  const LOOK = ({ a: "a", b: "b", c: "c" })[new URLSearchParams(location.search).get("look")] || null;
  ART.setLook(LOOK);
  if (LOOK) document.documentElement.dataset.look = LOOK;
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
    for (const k in store.games) {
      const sg = store.games[k];
      if (!obj(sg) || !okPuzzle(sg.puzzle) || !bits(sg.states, sg.puzzle.mirrors.length)) { delete store.games[k]; continue; }
      if (!Array.isArray(sg.undo)) sg.undo = [];
      sg.undo = sg.undo.filter((i) => Number.isInteger(i) && i >= 0 && i < sg.puzzle.mirrors.length);
      if (!Number.isFinite(sg.elapsed)) sg.elapsed = 0;
      sg.hints = sg.hints | 0;
    }
  }

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, states, undo, elapsed, solved, hints, winId }
  let sim = null, angles = [], runStart = null, geo = null, design = null;
  const keyOf = () => `${store.size}-${store.diff}`;

  /* ---------- timer ---------- */
  function elapsed() { return game ? game.elapsed + (runStart ? performance.now() - runStart : 0) : 0; }
  function fmt(ms) {
    const s = Math.floor(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60), ss = String(s % 60).padStart(2, "0");
    return h ? `${h}:${String(m % 60).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
  }
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  function pauseTimer() { if (runStart && game) { game.elapsed += performance.now() - runStart; runStart = null; } }
  function resumeTimer() { if (!runStart && game && !game.solved && document.visibilityState === "visible" && !modalOpen()) runStart = performance.now(); }
  let shown = "";
  setInterval(() => { const t = fmt(elapsed()); if (t !== shown) { shown = t; $("timer").textContent = t; } }, 250);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") resumeTimer(); else { pauseTimer(); persist(); } });
  window.addEventListener("pagehide", () => { pauseTimer(); persist(); });
  function persist() {
    if (!game) return;
    store.games[game.key] = Object.assign({}, game, { elapsed: elapsed() });
    saveStore();
  }

  /* ---------- making puzzles (in a worker, so the page never freezes) ---------- */
  let worker = null, reqId = 0;
  try { if (location.protocol.startsWith("http")) worker = new Worker("js/worker.js"); } catch (e) { worker = null; }
  function makePuzzle(size, diff, seed) {
    return new Promise((resolve) => {
      const local = () => setTimeout(() => { try { resolve(Glass.generate(size, diff, seed)); } catch (e) { resolve(null); } }, 30);
      if (!worker) return local();
      const id = ++reqId;
      const onMsg = (e) => { if (e.data.id !== id) return; worker.removeEventListener("message", onMsg); e.data.puzzle ? resolve(e.data.puzzle) : local(); };
      worker.addEventListener("message", onMsg);
      worker.postMessage({ id, size, diff, seed });
    });
  }
  let loadingFor = null;
  async function newGame(seedIn) {
    const key = keyOf(), size = store.size, diff = store.diff;
    const seed = seedIn != null ? seedIn >>> 0 : (Math.random() * 2 ** 32) >>> 0;
    pauseTimer(); stopShow(); Sfx.stopWin();
    loadingFor = key;
    $("loading").hidden = false;
    const p = await makePuzzle(size, diff, seed);
    if (loadingFor !== key || keyOf() !== key || !p) return;
    loadingFor = null;
    $("loading").hidden = true;
    startGame({ key, puzzle: p, states: p.start.slice(), undo: [], elapsed: 0, solved: false, hints: 0 });
  }
  function startGame(saved) {
    game = saved;
    runStart = null;
    $("win-modal").hidden = true;
    stopShow(); Sfx.stopWin(); pendingWin = null;
    angles = game.states.map((s) => (s ? 45 : -45));
    design = Glass.design(game.puzzle, game.puzzle.goal);
    buildBoard();
    sim = Glass.simulate(game.puzzle, game.states);
    render(false);
    if (game.solved) finishedLook();
    else tip(firstTip());
    updateBest();
    persist();
    resumeTimer();
  }
  function openCurrent() {
    syncPickers();
    const saved = store.games[keyOf()];
    loadingFor = null;
    if (saved && saved.puzzle) { $("loading").hidden = true; startGame(saved); } else newGame();
  }
  function firstTip() {
    return game.puzzle.mirrors.length && !game.undo.length ? "Tap a mirror to turn it. Light each lantern." : "";
  }

  /* ---------- drawing ---------- */
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  const cellXY = (ci) => [ci % game.puzzle.w, Math.floor(ci / game.puzzle.w)];
  let layers = {};
  function buildBoard() {
    const p = game.puzzle, g = (geo = ART.geometry(p.w, p.h));
    const lp = ART.lookPad();
    board.setAttribute("viewBox", `-14 ${-4 - lp} ${g.vw + 28} ${g.vh + 6 + lp + ART.lookPadBottom()}`);
    board.innerHTML = "";
    layers = {};
    ["frame", "glass", "deco", "leads", "tints", "beams", "panesyms", "prisms", "mirrors", "lanterns", "shine", "suns", "fx"].forEach((n) => { layers[n] = el("g", { class: n }, board); });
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
    p.mirrors.forEach((ci, i) => { const [x, y] = cellXY(ci); mi += ART.mirror(g.GX + x * U + U / 2, g.GY + y * U + U / 2, angles[i], i); });
    layers.glass.insertAdjacentHTML("beforeend", pn);
    layers.panesyms.innerHTML = ps;
    layers.prisms.innerHTML = pr;
    layers.mirrors.innerHTML = mi;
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
  let lastLit = new Set();
  function render(sounds) {
    const p = game.puzzle, g = geo;
    sim = Glass.simulate(p, game.states);
    layers.beams.innerHTML = sim.pieces.map((pc) => ART.beam(pc.pts, pc.col, g.GX, g.GY)).join("");
    // restart the beams' quick fade-in
    layers.beams.style.animation = "none"; void layers.beams.getBoundingClientRect(); layers.beams.style.animation = "";
    let ln = "", tints = "";
    Glass.lanterns(p).forEach((ci) => {
      const [x, y] = cellXY(ci), c = +p.cells[ci][1], lit = sim.lit.has(ci);
      const cx = g.GX + x * U + U / 2, cy = g.GY + y * U + U / 2 + 3;
      if (lit) tints += `<rect x="${g.GX + x * U + 1}" y="${g.GY + y * U + 1}" width="${U - 2}" height="${U - 2}" fill="${COL[c].glass}"/>`;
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
    $("tally").textContent = `Lanterns lit: ${sim.lit.size} of ${L}`;
    $("undo-btn").disabled = !game.undo.length || game.solved;
    $("restart-btn").disabled = game.solved || game.states.every((v, i) => v === game.puzzle.start[i]);
    $("hint-btn").disabled = game.solved;
  }

  // fit the board so the header, tip line, key and buttons all stay in view
  function fitBoard() {
    if (!geo) return;
    const wrap = $("board-wrap"), top = wrap.getBoundingClientRect().top + scrollY;
    const below = ["hint-slot", "key", "tools"].reduce((n, c) => { const e = document.querySelector("." + c) || $(c); return n + (e ? e.getBoundingClientRect().height + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    // a phone held sideways puts the board in its own column beside the controls (css), so it can use the full height
    const side = matchMedia("(orientation: landscape) and (max-height: 520px)").matches;
    // (a look's frame is taller, so its floor is lower: on a 320x568 phone New window still fits)
    const floor = LOOK ? 150 : 200;
    const h = side ? Math.max(floor, innerHeight - top - pad - 4) : Math.max(floor, innerHeight - top - below - pad - 4);
    const lp = ART.lookPad(), w = h * (geo.vw + 28) / (geo.vh + 6 + lp + ART.lookPadBottom());
    wrap.style.setProperty("--fit-w", Math.floor(Math.max(LOOK ? 150 : 180, w)) + "px");
  }
  addEventListener("resize", () => { fitBoard(); drawWall(); });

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
    if (game.solved) { if (c === "M" || c[0] === "L") tip("This window is finished. Tap New window for another.", 3500); return; }
    if (c === "M") { turn(game.puzzle.mirrors.indexOf(ci), false); return; }
    if (c[0] === "L") { Sfx.peek(); tip(lanternTip(ci), 5000); return; }
    if (c[0] === "G") { Sfx.peek(); tip(`A ${cname(+c[1])} pane adds ${cname(+c[1])} to any light passing through.`, 4500); return; }
    if (c === "P") { Sfx.peek(); tip("A prism splits clear light: red turns left, yellow goes on, blue turns right.", 5000); }
  });
  board.addEventListener("contextmenu", (ev) => ev.preventDefault());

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
    const i = game.undo.pop();
    game.states[i] ^= 1; angles[i] -= 90;
    const arm = layers.mirrors.querySelector(`.mirror[data-m="${i}"] .mirror-arm`);
    if (arm) arm.style.transform = `rotate(${angles[i]}deg)`;
    Sfx.undo();
    render(true); persist();
  }
  function restart() {
    if (!game || game.solved || game.states.every((v, i) => v === game.puzzle.start[i])) return;
    ask("Turn every mirror back to how this window started?", () => {
      game.states = game.puzzle.start.slice(); game.undo = [];
      angles = game.states.map((s) => (s ? 45 : -45));
      buildBoard(); render(false); persist(); resumeTimer();
    });
  }
  let hintTimer = 0;
  function hint() {
    if (!game || game.solved || show) return;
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
    const d = Glass.design(game.puzzle, game.states);
    return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: Date.now(), ms: Math.round(game.elapsed), hints: game.hints | 0,
      size: store.size, diff: store.diff, w: d.w, h: d.h, colours: d.colours, glyphs: d.glyphs, gcol: d.gcol, motif: d.motif, frame: d.frame, tones: d.tones, name: d.name };
  }
  // the bookkeeping of a solve happens the moment the last lantern lights (best time, gallery entry), so leaving
  // or reloading before the show starts never loses it
  let pendingWin = null;
  function record() {
    pauseTimer();
    game.solved = true;
    const t = game.elapsed, prev = store.best[game.key], isBest = !prev || t < prev;
    if (isBest) store.best[game.key] = t;
    const entry = galleryEntry();
    store.made = (store.made | 0) + 1;
    entry.no = store.made;
    store.gallery.unshift(entry);
    if (store.gallery.length > 300) store.gallery.length = 300;
    game.winId = entry.id;
    persist();
    pendingWin = { entry, bestText: isBest ? (prev ? "A new best time!" : `Your first ${SIZE_NAME[store.size]} ${DIFF_NAME[store.diff]} window!`) : `Best: ${fmt(prev)}` };
  }
  function win() {
    if (!game || !pendingWin) return;
    const { entry, bestText } = pendingWin; pendingWin = null;
    render(false);
    tip("");
    stopShow(); Sfx.stopWin();
    updateBest();
    fillWinCard(entry, bestText);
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
    at(1.2, () => { if (show) tip("Tap to skip"); });
    at(plan.end + 0.7, () => { layers.shine.innerHTML = ""; toCard(); });
    const t0 = performance.now();
    const finish = () => { Sfx.stopWin(); finishedLook(); toCard(); };
    const skip = (ev) => {
      if (performance.now() - t0 < 1200) {   // the last tap never skips the show, and it never reaches a button either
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
  function fillWinCard(entry, bestText) {
    const n = entry.hints || 0;
    $("win-thumb").innerHTML = ART.thumb(entry);
    $("win-name").textContent = `${entry.name}, No. ${entry.no || store.gallery.length}`;
    $("win-time").textContent = `Time: ${fmt(entry.ms)}` + (n ? ` · ${n} ${n === 1 ? "hint" : "hints"}` : "");
    $("win-best").textContent = bestText;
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
  function showWinCard() { finishedLook(); $("win-modal").hidden = false; cardOverBoard(); $("win-new-btn").focus(); }
  function closeWinCard() { $("win-modal").hidden = true; }
  function updateBest() { const b = store.best[keyOf()]; $("best").textContent = b ? `Best ${fmt(b)}` : ""; }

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
  $("key").innerHTML = mixRow(1, 4, 5) + mixRow(2, 4, 6) + mixRow(1, 2, 3);
  $("palette").innerHTML = [[1, 4, 5], [2, 4, 6], [1, 2, 3]].map(([a, b, c]) =>
    `<div class="row">${ART.chip(a)}<b>+</b>${ART.chip(b)}<b>=</b>${ART.chip(c)}<span>${cname(a)} + ${cname(b)} = ${cname(c)}</span></div>`).join("");
  // a small example window: the prism splits the sun's light; yellow goes through a blue pane and turns green
  function howPicture() {
    // the prism sits at (0,1): red goes up to (0,0), blue down to (0,2), yellow on through the blue pane to (3,1)
    const p = { w: 4, h: 3, suns: [{ side: "L", r: 1 }], cells: ["L1", ".", ".", ".", "P", ".", "G4", "L6", "L4", ".", ".", "."], mirrors: [], goal: [], start: [] };
    const r = Glass.simulate(p, []), GX = 48, GY = 8, W = 4 * U, H = 3 * U;
    let s = `<rect x="${GX - 10}" y="${GY - 10}" width="${W + 20}" height="${H + 20}" rx="6" fill="#fffdf8" ${ART.ST(2.5)}/>`;
    for (let ci = 0; ci < 12; ci++) { const x = ci % 4, y = Math.floor(ci / 4); s += `<rect x="${GX + x * U}" y="${GY + y * U}" width="${U}" height="${U}" fill="${ART.clearAt(x, y)}" stroke="${ART.LEAD}" stroke-width="2" vector-effect="non-scaling-stroke"/>`; }
    s += ART.pane(GX + 2 * U, GY + U, 4);
    s += r.pieces.map((pc) => ART.beam(pc.pts, pc.col, GX, GY)).join("");
    s += ART.prism(GX + U / 2, GY + U * 1.5 + 2);
    [[0, 1], [7, 6], [8, 4]].forEach(([ci, c]) => { const x = ci % 4, y = Math.floor(ci / 4); s += ART.lantern(GX + x * U + U / 2, GY + y * U + U / 2 + 3, c, true); });
    s += ART.sun(GX - 30, GY + U * 1.5, true);
    return `<svg viewBox="0 0 ${GX + W + 24} ${H + 26}" aria-hidden="true">${s}</svg>`;
  }
  $("how-pic").innerHTML = howPicture();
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
  const inProgress = () => game && !game.solved && game.undo.length > 0;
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
    if (inProgress()) ask("Start a new window? This one will be lost.", () => { delete store.games[keyOf()]; newGame(); });
    else { delete store.games[keyOf()]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[keyOf()]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("Your finished window. Tap New window for another.", 4000); };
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

  /* ---------- the wall behind the window: carved wooden panelling (Jaime, 2026-12-28) ---------- */
  // Warm wood panels with carved mouldings, corner rosettes and an engraved vine in each panel. All flat: a carving is
  // a darker groove with a lighter edge beside it. The grain is a single soft curve per panel, never stripes.
  const WOOD = { wall: "#a36639", panel: "#ad6f41", groove: "#7a4424", deep: "#64361c", edge: "#c98b55", grain: "#a5683b" };
  function carvedLeaf(x, y, ang, len) {
    const r = len / 2, d = `M0,0 C${r * 0.5},${-r * 0.55} ${r * 1.5},${-r * 0.55} ${len},0 C${r * 1.5},${r * 0.55} ${r * 0.5},${r * 0.55} 0,0Z`;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang})"><path d="${d}" fill="${WOOD.groove}"/>` +
      `<path d="M${r * 0.3},${r * 0.28} C${r * 0.8},${r * 0.5} ${r * 1.4},${r * 0.45} ${len * 0.92},${r * 0.08}" fill="none" stroke="${WOOD.edge}" stroke-width="1.3" stroke-linecap="round"/>` +
      `<path d="M${r * 0.2},0 L${len * 0.8},0" stroke="${WOOD.deep}" stroke-width="1" stroke-linecap="round"/></g>`;
  }
  function carvedFlower(x, y, r) {
    let p = "";
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; p += `<circle cx="${(x + r * 0.62 * Math.cos(a)).toFixed(1)}" cy="${(y + r * 0.62 * Math.sin(a)).toFixed(1)}" r="${(r * 0.5).toFixed(1)}" fill="${WOOD.groove}"/>`; }
    return p + `<circle cx="${x}" cy="${y}" r="${(r * 0.36).toFixed(1)}" fill="${WOOD.edge}"/><circle cx="${x}" cy="${y}" r="${(r * 0.36).toFixed(1)}" fill="none" stroke="${WOOD.deep}" stroke-width="1.2"/>`;
  }
  // an engraved vine climbing the middle of a panel, with leaves on both sides and a flower at each end
  function carvedVine(x, y, w, h) {
    const cx = x + w / 2, amp = Math.min(w * 0.16, 16), n = Math.max(2, Math.round(h / 70)), step = (h - 36) / n;
    let d = `M${cx},${y + h - 18}`, leaves = "";
    for (let i = 0; i < n; i++) {
      const y0 = y + h - 18 - i * step, y1 = y0 - step, sgn = i % 2 ? 1 : -1;
      d += ` C${cx + sgn * amp},${(y0 - step * 0.3).toFixed(1)} ${cx + sgn * amp},${(y1 + step * 0.3).toFixed(1)} ${cx},${y1.toFixed(1)}`;
      const ly = y0 - step / 2;
      leaves += carvedLeaf(cx + sgn * amp * 0.75, ly, sgn > 0 ? -25 : 205, Math.min(22, w * 0.2));
      if (w > 120) leaves += carvedLeaf(cx + sgn * amp * 0.75, ly + 8, sgn > 0 ? 30 : 150, Math.min(16, w * 0.14));
    }
    return `<path d="${d}" fill="none" stroke="${WOOD.groove}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="${WOOD.edge}" stroke-width="1.1" stroke-linecap="round" transform="translate(1.6 1.2)"/>` +
      leaves + carvedFlower(cx, y + h - 16, 8) + carvedFlower(cx, y + 18, 8);
  }
  // a rosette where the frame pieces cross
  function rosette(x, y, r) {
    let p = `<circle cx="${x}" cy="${y}" r="${r}" fill="${WOOD.edge}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${WOOD.deep}" stroke-width="1.6"/>`;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p += `<path d="M${x},${y} L${(x + r * 0.85 * Math.cos(a - 0.22)).toFixed(1)},${(y + r * 0.85 * Math.sin(a - 0.22)).toFixed(1)} L${(x + r * 0.85 * Math.cos(a + 0.22)).toFixed(1)},${(y + r * 0.85 * Math.sin(a + 0.22)).toFixed(1)}Z" fill="${WOOD.groove}"/>`; }
    return p + `<circle cx="${x}" cy="${y}" r="${(r * 0.3).toFixed(1)}" fill="${WOOD.edge}" stroke="${WOOD.deep}" stroke-width="1.2"/>`;
  }
  function drawWall() {
    if (LOOK) return drawLookWall(LOOK);
    const w = innerWidth, h = innerHeight, svg = $("page-wall"), SK = 34, st = 16;
    const cols = Math.max(2, Math.round(w / 230)), rows = Math.max(2, Math.round((h - SK) / 270));
    const pw = (w - st * (cols + 1)) / cols, ph = (h - SK - st * (rows + 1)) / rows;
    let s = `<rect width="${w}" height="${h}" fill="${WOOD.wall}"/>`;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = st + c * (pw + st), y = st + r * (ph + st), R = (n) => n.toFixed(1);
      // the raised panel: a dark groove round it, a light edge inside, then an inner carved moulding
      s += `<rect x="${R(x)}" y="${R(y)}" width="${R(pw)}" height="${R(ph)}" rx="10" fill="${WOOD.panel}" stroke="${WOOD.groove}" stroke-width="3"/>` +
        `<rect x="${R(x + 3)}" y="${R(y + 3)}" width="${R(pw - 6)}" height="${R(ph - 6)}" rx="8" fill="none" stroke="${WOOD.edge}" stroke-width="1.5"/>` +
        `<path d="M${R(x + 22)},${R(y + ph * 0.3)} C${R(x + pw * 0.4)},${R(y + ph * 0.36)} ${R(x + pw * 0.5)},${R(y + ph * 0.18)} ${R(x + pw - 20)},${R(y + ph * 0.24)}" fill="none" stroke="${WOOD.grain}" stroke-width="2" stroke-linecap="round"/>` +
        `<rect x="${R(x + 13)}" y="${R(y + 13)}" width="${R(pw - 26)}" height="${R(ph - 26)}" rx="6" fill="none" stroke="${WOOD.groove}" stroke-width="2.2"/>` +
        `<rect x="${R(x + 15)}" y="${R(y + 15)}" width="${R(pw - 30)}" height="${R(ph - 30)}" rx="5" fill="none" stroke="${WOOD.edge}" stroke-width="1.1"/>` +
        carvedVine(x + 15, y + 15, pw - 30, ph - 30);
    }
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) s += rosette(st / 2 + c * (pw + st), st / 2 + r * (ph + st), 6.5);
    // the skirting board, with the window's jewel light falling on it
    s += `<rect y="${h - SK}" width="${w}" height="${SK}" fill="${WOOD.deep}"/><rect y="${h - SK}" width="${w}" height="3" fill="${WOOD.edge}"/>` +
      `<rect y="${h - SK + 7}" width="${w}" height="2" fill="${WOOD.groove}"/>`;
    const jw = ["#ff4a68", "#ffd43b", "#3f8fff", "#22d47c", "#b462ff"], pc = Math.min(5, Math.max(3, Math.floor(w / 90))), x0 = w / 2 - pc * 21;
    for (let i = 0; i < pc; i++) { const x = x0 + i * 42; s += `<path d="M${x + 6},${h - SK + 12} h30 l-8,${SK - 14} h-30Z" fill="${jw[i % 5]}" opacity="0.5"/>`; }
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = s;
  }
  // the wall for a look being tried (?look=a|b|c): quiet raised panels, carved only round their edges, with a rosette
  // where the frame pieces cross. A walnut, B mahogany with brass studs, C honey oak.
  const LOOK_WALLS = {
    a: { wall: "#3d2416", panel: "#472b1a", groove: "#1f1109", edge: "#6e4529", skirt: "#24140b", ros: ["#c9963e", "#7a5418", "#e8c070"], studLine: "#24140b" },
    b: { wall: "#5e3a26", panel: "#68412a", groove: "#3d2414", edge: "#82583a", skirt: "#3d2414", ros: ["#e3ab3c", "#b98222", "#f8dc8a"], studLine: "#7a4e32" },
    c: { wall: "#c4904f", panel: "#cf9d60", groove: "#9a6634", edge: "#e6bb80", skirt: "#8a5a2e", ros: ["#e3ab3c", "#9c6a18", "#f8dc8a"], studLine: "#7a4e32" },
  };
  function drawLookWall(look) {
    const P = LOOK_WALLS[look], w = innerWidth, h = innerHeight, svg = $("page-wall"), SK = 34, st = 16, R = (n) => n.toFixed(1);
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
    const [rf, rc, re] = P.ros, line = P.studLine || P.groove;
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
      startGame({ key: keyOf(), puzzle: p, states: p.start.slice(), undo: [], elapsed: 95000, solved: false, hints: 0 });
      if (demo === "mid") {   // all but one lantern lit, one mirror turned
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
    get game() { return game; }, get sim() { return sim; }, store, hint, undo,
    solveIt(instant) {
      if (!game || game.solved) return 0;
      game.states = game.puzzle.goal.slice(); angles = game.states.map((s) => (s ? 45 : -45));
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
