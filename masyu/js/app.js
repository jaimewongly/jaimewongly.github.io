// Breezy Blimp (a Masyu puzzle): the game screen. Draw one loop through the cell centres that passes every cloud.
// Endless only (Jaime, 2026-12-27): a fresh puzzle every time at the chosen size and difficulty, no Daily.
(function () {
  "use strict";
  const M = window.MASYU, A = window.ART, $ = (id) => document.getElementById(id);
  const S = 40, R = 13;   // board units: one cell, bead radius
  const SIZES = [6, 8, 10], DIFFS = ["easy", "medium", "hard"];
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const STORE = "masyu-v1";
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- saved things ----------
  const DEFAULTS = { n: 6, diff: "easy", sound: true, mistakes: true, seenHow: false, games: {}, best: {} };
  let store;
  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  try { const raw = JSON.parse(localStorage.getItem(STORE) || "{}"); store = Object.assign({}, DEFAULTS, isObj(raw) ? raw : {}); } catch (e) { store = Object.assign({}, DEFAULTS); }
  for (const k of ["games", "best"]) if (!isObj(store[k])) store[k] = {};   // a damaged save can't stop the game
  // An old save's Daily is let go quietly (its mode, its days and its puzzle); endless boards and best times stay.
  delete store.mode; delete store.daily; delete store.best.daily;
  for (const k of Object.keys(store.games)) if (!k.startsWith("e-")) delete store.games[k];
  if (!SIZES.includes(store.n)) store.n = 6;
  if (!DIFFS.includes(store.diff)) store.diff = "easy";
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* private mode */ } };

  const pad = (x) => String(x).padStart(2, "0");
  const fmt = (ms) => { const s = Math.floor(ms / 1000); return s >= 3600 ? `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`; };
  const keyFor = () => `e-${store.n}-${store.diff}`;
  const bestKey = () => `${store.n}-${store.diff}`;

  // ---------- game state ----------
  // G.edges: 0 nothing, 1 line, 2 "no line" mark
  let G = null, GKEY = "", undo = [], openToken = 0;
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
  })("masyu-tips", null);
  // (the empty-board line and the rotating how-to tips are the tips; the loop feedback always shows)

  // ---------- making puzzles (in a worker, so the page never freezes) ----------
  let worker = null, reqId = 0;
  const pending = new Map();
  function localMake(n, diff, seed) {
    let p = null, s = seed;
    for (let k = 0; !p && k < 20; k++) { p = M.generate(n, diff, s); if (s != null) s = (s * 31 + 7) >>> 0; }
    return p;
  }
  function makePuzzle(n, diff, seed) {
    return new Promise((resolve) => {
      try {
        if (!worker) {
          worker = new Worker("js/worker.js?v=20261231ng");
          worker.onmessage = (e) => { const f = pending.get(e.data.id); pending.delete(e.data.id); if (f) f.resolve(e.data.p || localMake(f.n, f.diff, f.seed)); };
          worker.onerror = () => { worker = null; for (const [, f] of pending) f.resolve(localMake(f.n, f.diff, f.seed)); pending.clear(); };
        }
        const id = ++reqId;
        pending.set(id, { resolve, n, diff, seed });
        worker.postMessage({ id, n, diff, seed });
      } catch (e) { setTimeout(() => resolve(localMake(n, diff, seed)), 30); }
    });
  }

  // ---------- the timer: the house clock (house-clock.js, consistency pass 2026-12-30) ----------
  // It counts from the first stroke, pauses by itself while the tab is hidden or a sheet is open, and the
  // "Show the clock" switch can hide it (the best still counts). G.time stays in ms, as the saves always had it.
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (s) => { if (G && !G.done) G.time = Math.max(G.time, s * 1000); } });
  function startClock() { if (!G || G.done || clock.running) return; clock.start(G.time / 1000); }
  function stopClock() { if (clock.running && G && !G.done) G.time = Math.max(G.time, clock.stop() * 1000); else clock.stop(); }
  function showTime() { if (!clock.running) clock.reset(G ? G.time / 1000 : 0); }
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });
  window.addEventListener("pagehide", () => persist());

  function persist() {
    if (!G) return;
    if (clock.running && !G.done) G.time = Math.max(G.time, clock.sec * 1000);
    store.games[GKEY] = G;
    save();
  }

  // ---------- opening a puzzle ----------
  async function openGame(fresh) {
    if (fresh && G && !G.done && G.edges && G.edges.some((v) => v)) firstTips.done(G);   // New leaves this one unfinished
    persist(); stopClock(); SND.stopWin();
    const token = ++openToken, key = keyFor();
    const { n, diff } = store;
    // a saved puzzle is only reopened when it's whole and the right size
    const g0 = store.games[key], N = n * n, E = M.grid(n).E;
    const saved = isObj(g0) && g0.n === n && Array.isArray(g0.beads) && g0.beads.length === N && Array.isArray(g0.solution) && g0.solution.length === E ? g0 : null;
    hideWin();
    if (saved && !fresh && !saved.done) { if (typeof saved.time !== "number") saved.time = 0; setGame(key, saved); return; }
    showLoading(true);
    const p = await makePuzzle(n, diff, null);
    if (token !== openToken) return;   // picked something else meanwhile
    showLoading(false);
    if (!p) { say("Hmm, that one didn't string together. Tap New to try again."); return; }
    setGame(key, { n, diff, beads: p.beads, solution: p.solution, edges: new Array(p.solution.length).fill(0), time: 0, done: false, started: false });
    persist();
  }

  function setGame(key, g) {
    GKEY = key; G = g; undo = [];
    clock.reset(G.time / 1000);
    if (!Array.isArray(G.edges) || G.edges.length !== G.solution.length) G.edges = new Array(G.solution.length).fill(0);
    showLoading(false);
    buildBoard(); refresh(true); updateBars();
    $("board-wrap").classList.toggle("won", !!G.done);
    if (G.done) { rainbow(true); sail(false); say("Solved! Tap New for another."); }
    else if (G.started) { startClock(); defaultHint(); }
    else defaultHint();
    showTime();
  }

  // ---------- drawing the board ----------
  const board = $("board");
  let layerLines, layerMarks, layerBeads, layerHalo, layerFx;
  // outline weight for the board pieces, on screen: light like Double Bubble's pieces (about 1.55px on a phone 6x6),
  // thinner on dense boards, never more than 1.7px (css/style.css reads --ol)
  function setLine() {
    const w = board.getBoundingClientRect().width, n = (G && G.n) || 6;
    if (w) board.style.setProperty("--ol", Math.min(1.7, Math.max(1.1, (w / n) * 0.026)).toFixed(2) + "px");
  }
  if (window.ResizeObserver) new ResizeObserver(() => setLine()).observe(board);
  const cx = (i) => (i % G.n) * S + S / 2, cy = (i) => Math.floor(i / G.n) * S + S / 2;

  function buildBoard() {
    const n = G.n, W = n * S, c = A.colors;
    board.setAttribute("viewBox", `0 0 ${W} ${W}`);
    const grid = A.sky(W, S);   // the sky, map lines and scenery (glow-up 2026-12-25; was a flat grid with dots)
    board.innerHTML = `<g>${grid}</g><g id="l-rain"></g><g id="l-halo"></g><g id="l-lines"></g><g id="l-marks"></g><g id="l-beads"></g><g id="l-fx"></g><g id="l-blimp"></g>`;
    sailTok++;   // a new board stops any blimp that was sailing the old one
    clearTimeout(haloT); keepHalos = false;
    disarmSkip(); clearTimeout(cardT);
    layerHalo = $("l-halo"); layerLines = $("l-lines"); layerMarks = $("l-marks"); layerBeads = $("l-beads"); layerFx = $("l-fx");
    setLine();
    board.setAttribute("aria-label", `${n} by ${n} puzzle board`);
  }

  const lineEdges = () => G.edges.map((v) => (v === 1 ? 1 : 0));
  function degrees(le) {
    const g = M.grid(G.n), deg = new Int8Array(g.N);
    for (let e = 0; e < g.E; e++) if (le[e]) { const [a, b] = g.edgeCells[e]; deg[a]++; deg[b]++; }
    return deg;
  }
  // a bead is happy when it has its two lines and its rule is visibly met
  function happyBeads(le) {
    const g = M.grid(G.n), out = new Set();
    const on = (e) => e >= 0 && le[e] === 1;
    const bad = new Set(M.beadBreaks(G.n, G.beads, le, false));
    for (let i = 0; i < g.N; i++) {
      const b = G.beads[i]; if (!b || bad.has(i)) continue;
      const es = g.cellEdge[i], nb = g.cellNb[i];
      if (es.filter(on).length !== 2) continue;
      if (b === 1) {
        const ax = on(es[1]) ? [1, 3] : [0, 2];
        const turns = ax.some((d) => { const j = nb[d]; return on(g.cellEdge[j][(d + 1) % 4]) || on(g.cellEdge[j][(d + 3) % 4]); });
        if (turns) out.add(i);
      } else {
        let ok = true;
        for (let d = 0; d < 4; d++) if (on(es[d]) && !on(g.cellEdge[nb[d]][d])) ok = false;
        if (ok) out.add(i);
      }
    }
    return { happy: out, bad };
  }

  let lastHappy = 0, lastBad = 0;
  function refresh(silent) {
    const g = M.grid(G.n), c = A.colors, le = lineEdges();
    // the loop: one brown outline pass, then the pastel core
    let d = "";
    for (let e = 0; e < g.E; e++) if (le[e]) { const [a, b] = g.edgeCells[e]; d += `M${cx(a)} ${cy(a)}L${cx(b)} ${cy(b)}`; }
    layerLines.innerHTML = d ? A.trail(d, G.done) : "";
    // "no line" marks
    let m = "";
    for (let e = 0; e < g.E; e++) if (G.edges[e] === 2) { const [a, b] = g.edgeCells[e]; m += A.cross((cx(a) + cx(b)) / 2, (cy(a) + cy(b)) / 2); }
    layerMarks.innerHTML = m;
    // beads and their halos
    const { happy, bad } = happyBeads(le), deg = degrees(le);
    const showBad = store.mistakes && !G.done;
    let h = "", bd = "";
    for (let i = 0; i < g.N; i++) {
      const forked = deg[i] > 2;
      if (showBad && (bad.has(i) || forked)) h += A.halo(cx(i), cy(i), R, c.bad);
      else if (G.beads[i] && happy.has(i) && (!G.done || keepHalos)) h += A.halo(cx(i), cy(i), R, c.good);
      if (G.beads[i]) bd += `<g class="bead" data-i="${i}" style="--d:${0}s">${A.bead(G.beads[i], cx(i), cy(i), R)}</g>`;
    }
    layerHalo.innerHTML = h; layerBeads.innerHTML = bd;
    if (!silent) {
      const badNow = showBad ? bad.size + [...deg].filter((x) => x > 2).length : 0;
      if (badNow > lastBad) SND.boop();
      else if (happy.size > lastHappy) SND.chime();
      lastBad = badNow;
    } else lastBad = showBad ? bad.size + [...deg].filter((x) => x > 2).length : 0;
    lastHappy = happy.size;
  }

  // ---------- the friendly hint line ----------
  function say(t) { $("hint").textContent = t; }
  function defaultHint() {
    if (!G) return;
    if (!G.edges.some((v) => v === 1)) say(firstTips.on ? `Drag from cell to cell to draw the ${A.words.loop}. It's one loop through every ${A.words.bead}.` : "");
    else say(statusLine());
  }
  function statusLine() {
    const le = lineEdges(), g = M.grid(G.n), deg = degrees(le);
    if ([...deg].some((x) => x > 2)) return "A line splits in three somewhere. Each cell only takes one way in and one way out.";
    const bad = M.beadBreaks(G.n, G.beads, le, false);
    if (bad.length && store.mistakes) return `A ${A.words.bead}'s rule is broken: look for the pink one.`;
    if ([...deg].every((x) => x !== 1)) {
      // no loose ends: count the loops
      const res = M.check(G.n, G.beads, le);
      const parent = Array.from({ length: g.N }, (_, i) => i), find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
      for (let e = 0; e < g.E; e++) if (le[e]) { const [a, b] = g.edgeCells[e]; parent[find(a)] = find(b); }
      const roots = new Set(); for (let i = 0; i < g.N; i++) if (deg[i]) roots.add(find(i));
      if (roots.size > 1) return `That's ${roots.size} little loops. It needs to be one big loop.`;
      if (res.missed && res.missed.length) return `Lovely loop! It just needs to pass through every ${A.words.bead} too.`;
      if (res.why === "bead") return `The loop is closed, but a ${A.words.bead}'s rule isn't met yet.`;
    }
    const tips = [
      `${cap(A.words.lights)}: go straight through, then turn in the cell just before or after.`,
      `${cap(A.words.darks)}: turn on the ${A.words.bead}, then go straight for two cells both ways.`,
      "Tap between two cells to mark \u201cno line here\u201d.",
      "Drag back along a line to rub it out.",
    ];
    return firstTips.on ? tips[(G.edges.filter((v) => v === 1).length >> 2) % tips.length] : "";
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- drawing with a finger or mouse ----------
  // A stroke walks from cell to cell. The first step decides: over an empty gap it draws,
  // over a line it rubs out. Walking back the way you came takes back that stroke's last step.
  let stroke = null;
  function boardPoint(ev) {
    const r = board.getBoundingClientRect(), W = G.n * S;
    return { x: ((ev.clientX - r.left) / r.width) * W, y: ((ev.clientY - r.top) / r.height) * W, k: r.width / W };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const cellAt = (p) => clamp(Math.floor(p.y / S), 0, G.n - 1) * G.n + clamp(Math.floor(p.x / S), 0, G.n - 1);

  board.addEventListener("pointerdown", (ev) => {
    if (!G || G.done || ev.button > 0 || $("loading").hidden === false) return;
    ev.preventDefault();
    // a second finger: the first finger's stroke is finished first (committed, so a loop it closed wins now)
    if (stroke) endStroke();
    if (!G || G.done) return;
    try { board.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
    const p = boardPoint(ev);
    stroke = { id: ev.pointerId, cur: cellAt(p), path: [cellAt(p)], drawn: [], mode: null, before: G.edges.slice(), changed: false, p0: p, moved: false, steps: 0 };
  });
  board.addEventListener("pointermove", (ev) => {
    if (!stroke || ev.pointerId !== stroke.id) return;
    const p = boardPoint(ev);
    if (!stroke.moved && Math.hypot(p.x - stroke.p0.x, p.y - stroke.p0.y) > S * 0.3) stroke.moved = true;
    // only leave a cell once the finger is well past its edge (no jitter on the border)
    const cur = stroke.cur, ccx = cx(cur), ccy = cy(cur);
    if (Math.abs(p.x - ccx) < S * 0.62 && Math.abs(p.y - ccy) < S * 0.62) return;
    const target = cellAt(p);
    let guard = 0;
    while (stroke.cur !== target && guard++ < 40) {
      const n = G.n, cr = Math.floor(stroke.cur / n), cc = stroke.cur % n, tr = Math.floor(target / n), tc = target % n;
      const dx = tc - cc, dy = tr - cr;
      const next = Math.abs(dx) >= Math.abs(dy) ? stroke.cur + Math.sign(dx) : stroke.cur + Math.sign(dy) * n;
      step(stroke.cur, next);
      stroke.cur = next;
    }
  });
  const endStroke = (ev) => {
    if (!stroke || (ev && ev.pointerId !== stroke.id)) return;
    const s = stroke; stroke = null;
    const real = s.before.some((v, i) => v !== G.edges[i]);
    if (!s.changed && !s.moved && ev && ev.type === "pointerup") tapAt(boardPoint(ev));
    else if (real) commit(s.before);
  };
  board.addEventListener("pointerup", endStroke);
  board.addEventListener("pointercancel", endStroke);
  board.addEventListener("contextmenu", (ev) => ev.preventDefault());

  function step(a, b) {
    const g = M.grid(G.n), e = g.between(a, b);
    if (e < 0) return;
    const s = stroke, path = s.path;
    // walking back: take back this stroke's last step
    if (path.length >= 2 && path[path.length - 2] === b && s.drawn.length && s.drawn[s.drawn.length - 1][0] === e) {
      const [, prev] = s.drawn.pop(); G.edges[e] = prev; path.pop();
      s.steps = Math.max(0, s.steps - 1);
      SND.tick(); SND.buzz("select"); changed(); return;
    }
    if (s.mode === null) s.mode = G.edges[e] === 1 ? "erase" : "draw";
    if (s.mode === "draw" && G.edges[e] !== 1) {
      s.drawn.push([e, G.edges[e]]); G.edges[e] = 1; SND.step(s.steps++); SND.buzz("select"); changed();
    } else if (s.mode === "erase" && G.edges[e] === 1) {
      s.drawn.push([e, 1]); G.edges[e] = 0; SND.tick(); SND.buzz("select"); changed();
    } else s.drawn.push([e, G.edges[e]]);
    path.push(b);
  }
  function changed() {
    stroke.changed = stroke.drawn.length > 0;
    if (!G.started) { G.started = true; startClock(); }
    refresh(); defaultHint();
  }

  // a tap between two cells cycles: line, "no line" mark, empty
  function tapAt(p) {
    const g = M.grid(G.n);
    let best = -1, bd = 1e9;
    for (let e = 0; e < g.E; e++) {
      const [a, b] = g.edgeCells[e], mx = (cx(a) + cx(b)) / 2, my = (cy(a) + cy(b)) / 2, dd = Math.hypot(p.x - mx, p.y - my);
      if (dd < bd) { bd = dd; best = e; }
    }
    if (best < 0 || bd > S * 0.36) return;
    const before = G.edges.slice();
    const v = G.edges[best];
    G.edges[best] = v === 0 ? 1 : v === 1 ? 2 : 0;
    if (G.edges[best] === 1) SND.step(0); else if (G.edges[best] === 2) SND.mark(); else SND.tick();
    SND.buzz("select");
    if (!G.started) { G.started = true; startClock(); }
    refresh(); defaultHint(); commit(before);
  }

  function commit(before) {
    undo.push(before); if (undo.length > 300) undo.shift();
    $("undo-btn").disabled = false;
    persist();
    if (M.check(G.n, G.beads, lineEdges()).ok) win();
  }

  // ---------- buttons ----------
  $("undo-btn").addEventListener("click", () => {
    if (!G || G.done || !undo.length) return;
    G.edges = undo.pop(); SND.tick(); SND.buzz("light"); refresh(true); defaultHint(); persist();
    $("undo-btn").disabled = !undo.length;
  });
  $("restart-btn").addEventListener("click", () => {
    if (!G || G.done || !G.edges.some((v) => v)) return;
    undo.push(G.edges.slice()); G.edges = G.edges.map(() => 0);
    SND.tick(); SND.buzz("light"); refresh(true); persist(); $("undo-btn").disabled = false;
    say("Fresh start! Undo brings your lines back.");
  });
  // New asks first in the house sheet, but only when this board has lines on it
  $("new-btn").addEventListener("click", () => {
    if (G && !G.done && G.edges.some((v) => v)) { $("new-ask").returnValue = ""; $("new-ask").showModal(); }
    else openGame(true);
  });
  $("new-ask").addEventListener("close", () => { if ($("new-ask").returnValue === "yes") openGame(true); });
  $("hint-btn").addEventListener("click", hint);

  // Hint: first point out a line that isn't part of the answer; otherwise draw one more piece of the loop
  function hint() {
    if (!G || G.done) return;
    const g = M.grid(G.n), sol = G.solution;
    const wrong = [];
    for (let e = 0; e < g.E; e++) if ((G.edges[e] === 1 && !sol[e]) || (G.edges[e] === 2 && sol[e])) wrong.push(e);
    if (wrong.length) {
      const e = wrong[0];
      flash(e);
      say(G.edges[e] === 1 ? "This line isn't part of the loop. Tap it, or drag back over it, to rub it out." : "This mark is hiding part of the loop. Tap it to clear it.");
      return;
    }
    // a missing piece of the answer: next to what's drawn if possible, else at a bead
    const le = lineEdges(), deg = degrees(le);
    let pick = -1;
    for (let e = 0; e < g.E && pick < 0; e++) if (sol[e] && !le[e]) { const [a, b] = g.edgeCells[e]; if (deg[a] === 1 || deg[b] === 1) pick = e; }
    for (let e = 0; e < g.E && pick < 0; e++) if (sol[e] && !le[e]) { const [a, b] = g.edgeCells[e]; if (G.beads[a] === 2 || G.beads[b] === 2) pick = e; }
    for (let e = 0; e < g.E && pick < 0; e++) if (sol[e] && !le[e]) pick = e;
    if (pick < 0) return;
    const before = G.edges.slice();
    G.edges[pick] = 1;
    if (!G.started) { G.started = true; startClock(); }
    SND.step(2); SND.buzz("select"); refresh(); flash(pick);
    say("Here's one more piece of the loop.");
    commit(before);
  }
  function flash(e) {
    const g = M.grid(G.n), [a, b] = g.edgeCells[e];
    const mx = (cx(a) + cx(b)) / 2, my = (cy(a) + cy(b)) / 2;
    const m = board.getScreenCTM(), k = m ? Math.hypot(m.a, m.b) || 1 : 1, f2 = (v) => +v.toFixed(2);   // the dashed ring stays 2.5px on screen
    layerFx.innerHTML = `<circle class="flash" cx="${mx}" cy="${my}" r="${S * 0.42}" fill="none" stroke="${A.colors.outline}" stroke-width="${f2(2.5 / k)}" stroke-dasharray="5 4"/>`;
    clearTimeout(flash.t); flash.t = setTimeout(() => { layerFx.innerHTML = ""; }, 2400);
  }

  // ---------- winning ----------
  function win() {
    SND.buzz("medium", 0.04);   // the solve (40 ms after the last move's tick, past the throttle)
    stopClock();
    G.done = true;
    firstTips.done(G);
    const t = G.time, bk = bestKey();
    clock.reset(t / 1000);   // the clock and the win card always show the same time
    const prevBest = store.best[bk];
    const newBest = !prevBest || t < prevBest;
    if (newBest) store.best[bk] = t;
    if (newBest) clock.won(t / 1000); clock.best = store.best[bk] / 1000;   // the chip's BEST after a win (a new one also goes to the friends' letters)
    keepHalos = !reduced();   // the green circles stay just long enough to shrink away (see shrinkHalos)
    persist(); refresh(true); updateBars();
    $("board-wrap").classList.add("won");
    const lap = celebrate();
    say(`Solved! Every ${A.words.bead} is on the ${A.words.loop}.`);
    $("win-time").textContent = `Time: ${fmt(t)}`;
    HOUSE_CLOCK.bestLine($("win-best"), t / 1000, prevBest ? prevBest / 1000 : null);   // the house "New best time!" line, only on a real new best (prevBest: ms, before this win)

    // the card comes up once the rainbow has drawn, the blimp has sailed its first lap and the last cloud
    // has settled back; a tap or key during the show brings it at once, rainbow whole and the blimp parked
    const showCard = () => { disarmSkip(); clearTimeout(cardT); if (G && G.done) { SND.win(0.1); $("win").hidden = false; cardAt = performance.now(); } };
    if (!reduced()) armSkip(() => { halosGone(); rainbowDone(); parkBlimp(); showCard(); });
    cardT = setTimeout(showCard, reduced() ? 200 : lap + 650);
  }
  let cardT = 0;
  function hideWin() { disarmSkip(); clearTimeout(cardT); $("win").hidden = true; }

  // tap-to-skip: after the 1.2 s grace (so the stroke that closed the loop never skips it) a "Tap to skip" chip
  // shows, and the next tap, Enter, Space or Escape finishes the lap; the click that follows is swallowed
  const GRACE = 1200;
  let skipOff = null, chip = null;
  function armSkip(finish) {
    disarmSkip();
    const t0 = performance.now();
    if (!chip) { chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; document.body.appendChild(chip); }
    chip.hidden = true;
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const onSkip = (e) => {
      if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
      if (e.type === "keydown") e.preventDefault();
      if (performance.now() - t0 < GRACE) return;
      disarmSkip();
      const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      addEventListener("click", eat, { capture: true, once: true });
      setTimeout(() => removeEventListener("click", eat, { capture: true }), 600);
      finish();
    };
    addEventListener("pointerdown", onSkip, true); addEventListener("keydown", onSkip, true);
    skipOff = () => { clearTimeout(chipT); chip.hidden = true; removeEventListener("pointerdown", onSkip, true); removeEventListener("keydown", onSkip, true); };
  }
  function disarmSkip() { if (skipOff) { skipOff(); skipOff = null; } }
  $("admire-btn").addEventListener("click", hideWin);
  // a tap around the card (on the dimmed backdrop) closes it, the same as Admire it (wins.md); a tap on the card does
  // nothing, and a tap in the card's first moment is ignored, so the tap that skipped the show never closes it
  let cardAt = 0;
  $("win").addEventListener("click", (e) => { if (e.target === $("win") && performance.now() - cardAt >= 400) $("admire-btn").click(); });
  $("win-new").addEventListener("click", () => {
    hideWin();
    openGame(true);
  });

  // the cells of the finished loop, in order, starting where the blimp can head off to the right
  function loopOrder() {
    const g = M.grid(G.n), le = lineEdges(), order = [];
    let start = -1;
    for (let i = 0; i < g.N && start < 0; i++) if (le[g.cellEdge[i][1]] && g.cellEdge[i][1] >= 0) start = i;   // leftmost cell of a rightward step
    if (start < 0) return order;
    let prev = -1, cur = start, guard = 0, first = true;
    do {
      order.push(cur);
      let next = -1;
      for (const d of first ? [1] : [0, 1, 2, 3]) { const e = g.cellEdge[cur][d]; if (e >= 0 && le[e] && g.cellNb[cur][d] !== prev) { next = g.cellNb[cur][d]; break; } }
      first = false; prev = cur; cur = next;
    } while (cur !== start && cur >= 0 && guard++ < g.N);
    return order;
  }

  // the blimp sails the finished loop: one brisk lap where each cloud swells gently as it passes,
  // then it keeps cruising slowly round while you admire it. Returns the first lap's length in ms.
  // It always faces along the path, turning smoothly through 90 degrees at each corner, exactly like the
  // engine in Choo-Choo Circuit: never mirrored or flipped (Jaime, 2026-12-23).
  const headingOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  const turnTo = (from, to) => from + ((((to - from) % 360) + 540) % 360 - 180);   // the short way round
  let sailTok = 0;
  function sail(firstLap, wait = 0) {
    const tok = ++sailTok, order = loopOrder(), N = order.length;
    const layer = $("l-blimp");
    if (!layer || N < 4) return 0;
    const pts = order.map((i) => [cx(i), cy(i)]);
    const hd = pts.map((p, i) => headingOf(p, pts[(i + 1) % N]));
    layer.innerHTML = `<g class="blimp-ride">${A.blimp(1.08)}</g>`;
    const ride = layer.firstChild;
    const place = (x, y, ang, sx) => ride.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${ang.toFixed(2)}) scale(${sx.toFixed(3)} 1)`);
    if (reduced()) { place(pts[0][0], pts[0][1] - 3, 0, 1); return 0; }
    const fast = Math.min(150, 4000 / N), slow = 520;   // ms per cell
    const lapMs = firstLap ? fast * N : 0;
    const h0 = hd[N - 1] + (turnTo(hd[N - 1], hd[0]) - hd[N - 1]) * 0.5;   // already facing its first move
    place(pts[0][0], pts[0][1] - 3, h0, 1);   // waiting at the start while the rainbow draws
    const C = 0.4, smooth = (u) => u * u * (3 - 2 * u);   // the corner turn starts 0.4 of a cell before the corner
    let t0 = null, last = 0, face = 1, sx = 1, lastK = -1, hops = 0, buzzed = -1e9;
    function frame(ts) {
      if (tok !== sailTok || !G || !G.done || !layer.isConnected) return;
      if (t0 === null) t0 = last = ts + wait;
      if (ts < t0) { last = ts; requestAnimationFrame(frame); return; }
      const el = ts - t0, dt = Math.min(100, ts - last); last = ts;
      const u = el < lapMs ? el / fast : N * (lapMs ? 1 : 0) + (el - lapMs) / slow;
      const k = Math.floor(u) % N, f = u - Math.floor(u);
      const [x0, y0] = pts[k], [x1, y1] = pts[(k + 1) % N];
      // the heading, eased round the corner either side of each cell centre
      let j = k, m = k, w = 0;
      if (f < C) { j = (k - 1 + N) % N; w = 0.5 + f / (2 * C); }
      else if (f > 1 - C) { m = (k + 1) % N; w = (f - (1 - C)) / (2 * C); }
      const h = hd[j] + (turnTo(hd[j], hd[m]) - hd[j]) * smooth(w);
      place(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - 3 + Math.sin(ts / 280) * 1.3, h, 1);
      // each cloud swells as the blimp passes through it (first lap only; catches up if frames were skipped)
      const reached = Math.min(Math.floor(u), N);
      while (firstLap && lastK < reached) {
        const cell = order[++lastK % N];
        if (lastK < N && G.beads[cell]) {
          const b = layerBeads.querySelector(`[data-i="${cell}"]`);
          if (b) { b.classList.remove("swell"); b.getBoundingClientRect(); b.classList.add("swell"); }
          SND.step(hops++ % 8);   // a little rising run of notes that starts over every eight clouds
          if (ts - buzzed >= 300) { buzzed = ts; SND.buzz("light"); }   // a soft tap as a cloud swells, a few a second at most
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return lapMs;
  }

  // a flat pastel rainbow across the sky behind the loop (under the trail, clouds and blimp): at the win it
  // draws itself quickly first, then the blimp sets off (Jaime: "rainbow first quickly, then she can fly").
  // It stays until the board is rebuilt for a new puzzle.
  const RAIN_MS = 750;
  const RAIN = ["#ff9f87", "#ffd45e", "#bfe8b4", "#9fd3f0", "#b9b3d6"];
  let rainTok = 0;
  function rainbow(still) {
    const g = $("l-rain"), tok = ++rainTok;
    if (!g) return 0;
    const W = G.n * S, bw = W * 0.045, x = W / 2, y = W * 0.98, R = W * 0.47;
    const arc = (r) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(x + r).toFixed(1)} ${y.toFixed(1)}`;
    // the brown outline is one wide stroke under the bands, a little wider than all five together
    let h = `<path d="${arc(R - (RAIN.length - 1) * bw / 2)}" fill="none" stroke="${A.colors.outline}" stroke-width="${(bw * RAIN.length + 2.4).toFixed(2)}" pathLength="1"/>`;
    RAIN.forEach((c, i) => { h += `<path d="${arc(R - i * bw)}" fill="none" stroke="${c}" stroke-width="${(bw + 0.3).toFixed(2)}" pathLength="1"/>`; });
    g.innerHTML = h;
    if (still || reduced()) return 0;
    const paths = [...g.children];
    const set = (e) => paths.forEach((p) => { p.style.strokeDasharray = "1 1"; p.style.strokeDashoffset = String(1 - e); });
    set(0);
    let t0 = null;
    const tick = (ts) => {
      if (tok !== rainTok || !g.isConnected) return;
      if (t0 === null) t0 = ts;
      const k = Math.min(1, (ts - t0) / RAIN_MS);
      set(k * k * (3 - 2 * k));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return RAIN_MS;
  }
  // skipping: the rainbow is shown whole at once
  function rainbowDone() {
    rainTok++;
    const g = $("l-rain");
    if (g) [...g.children].forEach((p) => { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; });
  }

  // the win opens with the green circles behind the clouds shrinking away, a little staggered, while the
  // rainbow starts to draw; once won they stay gone (a solved game reopens without them)
  let keepHalos = false, haloT = 0;
  function shrinkHalos() {
    const cs = [...layerHalo.children];
    if (reduced() || !cs.length) { halosGone(); return; }
    const step = Math.min(40, 240 / cs.length);
    cs.forEach((c, i) => { c.classList.add("halo-out"); c.style.animationDelay = `${(i * step) | 0}ms`; });
    clearTimeout(haloT);
    haloT = setTimeout(halosGone, 340 + cs.length * step + 60);
  }
  function halosGone() { clearTimeout(haloT); keepHalos = false; if (layerHalo) layerHalo.innerHTML = ""; }

  // the win: the rainbow draws, then the blimp's victory lap, where each cloud it passes swells gently and settles back.
  // Returns the time until the lap ends.
  function celebrate() {
    shrinkHalos();
    const wait = rainbow(false);
    return wait + sail(true, wait);
  }
  // skipping the lap: the blimp stops, parked still at the start of the loop
  function parkBlimp() {
    sailTok++;
    const order = loopOrder(), ride = $("l-blimp") && $("l-blimp").firstChild;
    if (ride && order.length) ride.setAttribute("transform", `translate(${cx(order[0])} ${cy(order[0]) - 3})`);
    layerBeads.querySelectorAll(".swell").forEach((b) => b.classList.remove("swell"));
  }

  // ---------- pickers and bars ----------
  function updateBars() {

    $("sizes").innerHTML = SIZES.map((n) => `<button class="tab${n === store.n ? " active" : ""}" data-n="${n}" aria-pressed="${n === store.n}">${n}×${n}</button>`).join("");
    $("diffs").innerHTML = DIFFS.map((d) => `<button class="tab${d === store.diff ? " active" : ""}" data-d="${d}" aria-pressed="${d === store.diff}">${DIFF_NAME[d]}</button>`).join("");
    const b = store.best[bestKey()];
    clock.best = b ? b / 1000 : null;
    lockTools();
  }
  function lockTools() {
    const done = !G || !!G.done;
    $("undo-btn").disabled = done || !undo.length;
    $("restart-btn").disabled = $("hint-btn").disabled = done;
  }

  $("sizes").addEventListener("click", (e) => { const t = e.target.closest("[data-n]"); if (t && +t.dataset.n !== store.n) { persist(); store.n = +t.dataset.n; save(); updateBars(); openGame(false); } });
  $("diffs").addEventListener("click", (e) => { const t = e.target.closest("[data-d]"); if (t && t.dataset.d !== store.diff) { persist(); store.diff = t.dataset.d; save(); updateBars(); openGame(false); } });

  function showLoading(on) { $("loading").hidden = !on; if (on) { $("loading").textContent = A.loading; } }

  // ---------- how to play and settings ----------
  function demo(cells, n, beadAt, path) {
    const s = 30, W = n * s, rows = cells;
    let g = `<rect x="1.5" y="1.5" width="${W - 3}" height="${rows * s - 3}" rx="8" fill="${A.colors.board}" stroke="${A.colors.outline}" stroke-width="2"/>`;
    for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) g += `<circle cx="${c * s + s / 2}" cy="${r * s + s / 2}" r="1.8" fill="${A.colors.dot}"/>`;
    const d = path.map(([r, c], k) => `${k ? "L" : "M"}${c * s + s / 2} ${r * s + s / 2}`).join("");
    // the dotted trail is revealed by a mask that draws itself along the path
    const id = "dm" + (demo.k = (demo.k || 0) + 1);
    g += `<mask id="${id}" maskUnits="userSpaceOnUse"><path class="demo-line" pathLength="1" d="${d}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></mask>`;
    g += `<g mask="url(#${id})">${A.trail(d, false, 0.75)}</g>`;
    for (const [t, r, c] of beadAt) g += A.bead(t, c * s + s / 2, r * s + s / 2, 9.5);
    return `<svg viewBox="0 0 ${W} ${rows * s}" aria-hidden="true">${g}</svg>`;
  }
  function fillHow() {
    $("how-light").innerHTML = demo(3, 4, [[1, 1, 1]], [[1, 0], [1, 1], [1, 2], [2, 2], [2, 3]]);
    $("how-dark").innerHTML = demo(4, 4, [[2, 1, 1]], [[3, 1], [2, 1], [1, 1], [1, 2], [1, 3]]);
    document.querySelectorAll("[data-word]").forEach((el) => { el.textContent = cap(A.words[el.dataset.word]); });
  }
  $("help-btn").addEventListener("click", () => { $("help").showModal(); $("help").scrollTop = 0; });
  $("settings-btn").addEventListener("click", () => {
    $("opt-sound").checked = store.sound; $("opt-mistakes").checked = store.mistakes; $("settings").showModal();
  });
  HOUSE_CLOCK.mountSwitch($("settings"), $("settings-done"));   // "Show the clock", one switch for the whole arcade
  $("opt-sound").addEventListener("change", (e) => { store.sound = e.target.checked; SND.set(store.sound); save(); });
  $("opt-mistakes").addEventListener("change", (e) => { store.mistakes = e.target.checked; save(); if (G) { refresh(true); defaultHint(); } });
  // How to play closes on a tap anywhere: the sheet itself or the dimmed page around it (plus its button and Escape)
  $("help").addEventListener("click", () => { if ($("help").open) $("help").close(); });
  $("help").addEventListener("close", () => { if (!store.seenHow) { store.seenHow = true; save(); } });

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); $("undo-btn").click(); }
  });

  // ---------- start ----------
  document.title = `${A.NAME} · ${A.TAG}`;
  $("game-name").textContent = A.NAME;
  $("game-tag").textContent = A.TAG;
  $("orn").innerHTML = A.ornament();
  $("host").innerHTML = A.host();   // Snowball, by the hint line
  $("win-art").innerHTML = A.winArt();
  $("win-title").textContent = A.winTitle;
  SND.set(store.sound);
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());
  fillHow(); updateBars(); openGame(false);
  if (!store.seenHow) { $("help").showModal(); $("help").scrollTop = 0; }
  window.MASYU_APP = { get G() { return G; }, store, win, openGame };   // for testing
  // the smoke robot's win hook (tools/smoke/hooks.json): draws the open puzzle's loop, which wins it
  window.__blimp = { solveIt() { if (!G || G.done || !G.solution) return 0; const before = G.edges.slice(); G.edges = G.solution.map((v) => (v === 1 ? 1 : 0)); if (!G.started) { G.started = true; startClock(); } refresh(); commit(before); return 1; } };
})();
