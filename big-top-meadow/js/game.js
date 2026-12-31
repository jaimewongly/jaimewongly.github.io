// Big Top Meadow: a Tents (Tents and Trees) logic puzzle. UI, controls, saving and the win parade.
(() => {
  "use strict";
  const SIZES = [6, 8, 10, 12], DIFFS = ["easy", "medium", "hard"];
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const KEY = "circus-tents.v1";
  const U = 0, T = 1, G = 2;
  const COLORS = ["red", "pink", "teal"];
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = id => document.getElementById(id);

  // ---------- saved state ----------
  const blank = () => ({ cur: { n: 6, diff: "easy" }, games: {}, best: {}, endless: {}, opts: { auto: false, mistakes: true, sound: true }, seenHelp: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = blank(); }
  // a damaged save never stops the game: anything malformed is dropped
  const obj = o => !!o && typeof o === "object" && !Array.isArray(o);
  for (const k of ["cur", "games", "best", "endless", "opts"]) if (!obj(S[k])) S[k] = blank()[k];
  for (const k of Object.keys(S.games)) if (!obj(S.games[k])) delete S.games[k];
  S.opts = Object.assign(blank().opts, S.opts);
  // endless only now (Jaime, 2026-12-27: no ready-made shows in games that make their own puzzles): an old save's
  // shows progress is let go quietly; its endless boards, best times and counts stay
  {
    let old = false;
    for (const k of ["mode", "solved"]) if (k in S) { delete S[k]; old = true; }
    for (const o of [S.games, S.best]) for (const k of Object.keys(o)) if (!k.startsWith("endless-")) { delete o[k]; old = true; }
    if (old) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode */ } }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: play on without saving */ } };
  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  const key = (n, d) => n + "-" + d;
  // each size and difficulty keeps its own saved game, best time and count, under "endless-<size>-<diff>"
  const gk = (n, d) => "endless-" + key(n, d);
  const fresh = (n, d) => TentsGen.generate(n, d, (Math.random() * 4294967296) >>> 0).p;

  // ---------- current game ----------
  let n, diff, puz, tree, sol, rows, cols, grid, hist, elapsed, done, hintCount = 0;
  let cells = [], focusIdx = 0, pending = [], prevOk = new Set(), prevErr = new Set(), lay = {};
  const orth = [], king = [];

  function nbrs() {
    orth.length = king.length = 0;
    for (let i = 0; i < n * n; i++) {
      const r = Math.floor(i / n), c = i % n, o = [], k = [];
      for (const [a, b] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) if (a >= 0 && b >= 0 && a < n && b < n) o.push(a * n + b);
      for (let a = r - 1; a <= r + 1; a++) for (let b = c - 1; b <= c + 1; b++) if ((a !== r || b !== c) && a >= 0 && b >= 0 && a < n && b < n) k.push(a * n + b);
      orth.push(o); king.push(k);
    }
  }

  // force: "same" replays this puzzle and "new" makes a fresh one; with neither, a saved game carries on
  function loadGame(nn, dd, force) {
    n = nn; diff = dd; S.cur = { n, diff };
    const k = gk(n, diff), saved = S.games[k];
    const usable = saved && !saved.done && typeof saved.grid === "string" && saved.grid.length === n * n &&
      typeof saved.p === "string" && saved.p.length === n * n;
    const prevPuz = puz;
    grid = null;
    if (force === undefined && usable) {
      puz = saved.p; grid = saved.grid.split("").map(Number); hist = Array.isArray(saved.hist) ? saved.hist : []; elapsed = saved.time || 0; done = false; hintCount = saved.hints || 0;
    } else {
      hist = []; elapsed = 0; done = false; hintCount = 0;
      puz = force === "same" && prevPuz && prevPuz.length === n * n ? prevPuz : fresh(n, diff);
    }
    tree = puz.split("").map(ch => ch === "T");
    sol = puz.split("").map(ch => ch === "A");
    rows = Array.from({ length: n }, (_, r) => sol.slice(r * n, r * n + n).filter(Boolean).length);
    cols = Array.from({ length: n }, (_, c) => sol.filter((v, i) => v && i % n === c).length);
    if (!grid || grid.length !== n * n) grid = Array(n * n).fill(U);
    nbrs();
    prevOk = new Set(); prevErr = new Set(); nudged = false; hideToast();
    focusIdx = Math.min(focusIdx, n * n - 1);
    $("win").hidden = true;
    clearFx();
    persist();
    buildBoard();
    const a = analyze(); prevOk = a.ok; prevErr = a.err;
    clock.reset(elapsed / 1000);
    renderChrome();
    setRunning(true);
  }

  function persist() {
    if (clock.running && !done) elapsed = Math.max(elapsed, clock.sec * 1000);
    S.games[gk(n, diff)] = { p: puz, grid: grid.join(""), hist: hist.slice(-300), time: Math.round(elapsed), done, hints: hintCount };
    save();
  }

  // ---------- timer: the house clock (house-clock.js, consistency pass 2026-12-30) ----------
  // It also pauses by itself while the tab is hidden or a box is open; the "Show the clock" switch can hide it
  // (the best still counts). elapsed stays in ms, as the saves always had it.
  const fmt = ms => { const s = Math.floor(ms / 1000), m = Math.floor(s / 60); return m + ":" + String(s % 60).padStart(2, "0"); };
  function modalOpen() { return !$("help").hidden || !$("settings").hidden || !$("new-ask").hidden; }
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: s => { if (!done && n) elapsed = Math.max(elapsed, s * 1000); } });
  function setRunning(want) {
    const go = want && !done && !modalOpen() && !document.hidden;
    if (go === clock.running) return;
    if (go) clock.start(elapsed / 1000);
    else { elapsed = Math.max(elapsed, clock.stop() * 1000); if (n) persist(); }
  }
  document.addEventListener("visibilitychange", () => setRunning(!document.hidden));

  // ---------- layout ----------
  function measure() {
    // iPad (2026-12-23): a bigger board, with room for the bigger buttons; held sideways the board has the
    // left of the screen to itself and the buttons sit in a column on the right (style.css)
    const big = matchMedia("(min-width: 700px) and (min-height: 700px)").matches;
    const side = big && matchMedia("(min-width: 1000px) and (orientation: landscape)").matches;
    const W = side ? Math.min(window.innerWidth, 1400) - 48 - 28 - 440 - 10 : big ? Math.min(window.innerWidth - 64, 1000) : Math.min(window.innerWidth, 760) - 18;
    const H = window.innerHeight - (side ? 240 - 290 : big ? 480 - 290 : 0);
    let cs = big ? 100 : 56;
    for (; cs > 18; cs--) {
      const small = cs < 30, gap = small ? 2 : 3, rim = rimFor(cs), pad = Math.round(gap * 2.3) + rim, bw = small ? 2.5 : 3;
      const clue = small ? 21 : Math.round(cs * 0.8);
      const w = clue + gap + 2 * (pad + bw) + n * cs + (n - 1) * gap;
      const h = w + 290;
      if (w <= W && (h <= H || cs <= 30)) {
        lay = { cs, small, gap, pad, bw, rim, clue, short: small ? cs - 3 : Math.round(cs * 0.66) };
        return;
      }
    }
    lay = { cs: 18, small: true, gap: 2, pad: 5 + rimFor(18), bw: 2.5, rim: rimFor(18), clue: 20, short: 16 };
  }
  // the wooden fence rim round the board (glow-up 2026-12-29): a little thicker on bigger squares
  function rimFor(cs) { return cs >= 70 ? 10 : cs >= 40 ? 8 : cs >= 30 ? 6 : 5; }

  function buildBoard() {
    measure();
    const { cs, small, gap, pad, bw, clue, rim } = lay;
    const bwrap = $("bwrap");
    bwrap.style.setProperty("--c", cs + "px");
    bwrap.style.setProperty("--gap", gap + "px");
    bwrap.style.gridTemplateColumns = `${clue}px auto`;
    bwrap.style.gridTemplateRows = `${clue}px auto`;
    const edge = pad + bw;
    let h = `<div></div><div class="colclues" id="colclues" style="grid-template-columns:repeat(${n},${cs}px);padding:0 ${edge}px"></div>`;
    h += `<div class="rowclues" id="rowclues" style="grid-template-rows:repeat(${n},${cs}px);padding:${edge}px 0"></div>`;
    h += `<div class="board ${small ? "tiny" : ""} ${done ? "won" : ""}" id="board" role="grid" aria-label="Puzzle board, ${n} by ${n}" style="grid-template-columns:repeat(${n},${cs}px);--rimw:${rim}px;--capw:${rim + 6}px">`;
    // a round gold cap on each corner post of the fence
    const cp = Math.round(rim / 2 - (rim + 6) / 2 - bw);
    for (const [a, b] of [["left", "top"], ["right", "top"], ["left", "bottom"], ["right", "bottom"]]) h += `<i class="post" aria-hidden="true" style="${a}:${cp}px;${b}:${cp}px"></i>`;
    for (let i = 0; i < n * n; i++) h += `<div class="cell" role="gridcell" data-i="${i}" tabindex="${i === focusIdx ? 0 : -1}"></div>`;
    bwrap.innerHTML = h + `</div>`;
    cells = Array.from(bwrap.querySelectorAll(".cell"));
    $("colclues").innerHTML = cols.map(() => "<div></div>").join("");
    $("rowclues").innerHTML = rows.map(() => "<div></div>").join("");
    bindBoard($("board"));
    renderAll();
    if (window.__btmScene) window.__btmScene();
  }

  // ---------- analysis + rendering ----------
  const tentColor = i => { const r = Math.floor(i / n), c = i % n; return COLORS[(r * 2 + c * 5 + ((r * c) % 3)) % 3]; };
  function lineCount(isRow, k) {
    let t = 0;
    for (let j = 0; j < n; j++) if (grid[isRow ? k * n + j : j * n + k] === T) t++;
    return t;
  }
  function analyze() {
    const err = new Set(), ok = new Set(), over = new Set();
    for (let i = 0; i < n * n; i++) if (grid[i] === T && king[i].some(j => grid[j] === T)) err.add(i);
    for (let k = 0; k < n; k++) {
      const a = lineCount(true, k), b = lineCount(false, k);
      if (a === rows[k]) ok.add("r" + k); else if (a > rows[k]) over.add("r" + k);
      if (b === cols[k]) ok.add("c" + k); else if (b > cols[k]) over.add("c" + k);
    }
    // gentle pairing hints: a tent with no tree beside it (up/down/left/right),
    // and a tree that can no longer get a tent (every side is grass, a tree or the edge)
    const lonely = new Set(), stuck = new Set();
    for (let i = 0; i < n * n; i++) {
      if (grid[i] === T && !orth[i].some(j => tree[j])) lonely.add(i);
      if (tree[i] && !orth[i].some(j => !tree[j] && grid[j] !== G)) stuck.add(i);
    }
    const allOk = ok.size === 2 * n;
    return { err, ok, over, lonely, stuck, allOk };
  }

  let A = { err: new Set(), ok: new Set(), over: new Set(), lonely: new Set(), stuck: new Set(), allOk: false };
  const hints = () => S.opts.mistakes || A.allOk;
  function renderCell(i) {
    const el = cells[i]; if (!el) return;
    const v = grid[i], m = S.opts.mistakes;
    const bad = m && A.err.has(i);
    let k, html = "";
    if (tree[i]) { k = "tree" + (lay.small ? "s" : ""); html = ART.tree(i, lay.small); }
    else if (v === T) { const mood = done ? "happy" : bad ? "worried" : "idle"; k = "t" + mood; html = ART.tent(tentColor(i), { mood }); }
    else if (v === G) { k = "g"; html = ART.grass(); }
    else k = "u";
    el.classList.toggle("tree", tree[i]);
    el.classList.toggle("grass", !tree[i] && v === G);
    el.classList.toggle("err", !!bad);
    const h = !done && hints();
    el.classList.toggle("lonely", h && A.lonely.has(i));
    el.classList.toggle("stuck", h && A.stuck.has(i));
    if (el.dataset.k !== k) { el.innerHTML = html; el.dataset.k = k; }
    const r = Math.floor(i / n) + 1, c = (i % n) + 1;
    el.setAttribute("aria-label", `row ${r}, column ${c}: ${tree[i] ? "tree" : v === T ? "tent" : v === G ? "grass" : "empty"}`);
  }
  function renderClues() {
    const m = S.opts.mistakes, { short, clue, small } = lay;
    const st = id => !m ? "" : A.ok.has(id) ? "ok" : A.over.has(id) ? "over" : "";
    const fs = small ? 14 : 0;
    const cc = $("colclues").children, rc = $("rowclues").children;
    for (let k = 0; k < n; k++) {
      const a = st("c" + k), b = st("r" + k);
      if (cc[k].dataset.s !== a) { cc[k].innerHTML = ART.ticket(cols[k], short, clue, a, true, fs); cc[k].dataset.s = a; }
      if (rc[k].dataset.s !== b) { rc[k].innerHTML = ART.ticket(rows[k], clue, short, b, false, fs); rc[k].dataset.s = b; }
    }
  }
  function renderAll() {
    A = analyze();
    for (let i = 0; i < n * n; i++) renderCell(i);
    renderClues();
  }

  function renderChrome() {
    $("sizes").innerHTML = SIZES.map(s => `<button class="tab" data-n="${s}" aria-pressed="${s === n}">${s}×${s}</button>`).join("");
    $("diffs").innerHTML = DIFFS.map(d => `<button class="tab" data-d="${d}" aria-pressed="${d === diff}">${DIFF_NAME[d]}</button>`).join("");
    const b = S.best[gk(n, diff)];
    clock.best = b ? b / 1000 : null;
    HOUSE_STATUS.chip($("num"), [["Solved", S.endless[key(n, diff)] || 0]]);
    $("undo-btn").disabled = !hist.length || done;
    $("hint-btn").disabled = done;
  }

  // ---------- making moves ----------
  function setCell(i, v, sound = true) {
    if (tree[i] || grid[i] === v || done) return;
    pending.push([i, grid[i], v]);
    grid[i] = v;
    if (sound) { (v === T ? SND.pop() : v === G ? SND.rustle() : SND.tick()); SND.buzz("select"); }   // one tick per square, also in a drag
    renderCell(i);
    if (v === T && !reduced()) { const el = cells[i]; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  }

  function autoGrass() {
    if (!S.opts.auto) return;
    for (let k = 0; k < n; k++) {
      if (lineCount(true, k) === rows[k]) for (let j = 0; j < n; j++) if (grid[k * n + j] === U && !tree[k * n + j]) setCell(k * n + j, G, false);
      if (lineCount(false, k) === cols[k]) for (let j = 0; j < n; j++) if (grid[j * n + k] === U && !tree[j * n + k]) setCell(j * n + k, G, false);
    }
  }

  function commit() {
    if (!pending.length) return;
    autoGrass();
    hist.push(pending);
    pending = [];
    afterChange(true);
  }

  function afterChange(withSounds) {
    A = analyze();
    for (let i = 0; i < n * n; i++) renderCell(i);
    renderClues();
    if (withSounds && S.opts.mistakes) {
      if ([...A.err].some(i => !prevErr.has(i))) SND.boop();
      else if ([...A.ok].some(id => !prevOk.has(id))) { SND.chime(); SND.buzz("light", 0.05); }   // a clue ticket turns green
    }
    prevErr = A.err; prevOk = A.ok;
    persist();
    renderChrome();
    if (isSolved()) celebrate();
    else if (A.allOk && !nudged) nudge();
  }

  // every ticket matches but it isn't solved: say why, once per puzzle
  let nudged = false, toastTimer = 0;
  function nudge() {
    nudged = true;
    const touching = A.err.size > 0;
    toast(A.lonely.size ? "Every tent needs its own tree right next to it: up, down, left or right, not diagonal."
      : touching ? "Tents can't touch each other, not even diagonally."
      : "Each tree needs its very own tent beside it.");
  }
  function toast(msg) {
    const t = $("toast"); if (!t) return;
    t.textContent = msg; t.hidden = false; t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, 6500);
  }
  function hideToast() { const t = $("toast"); if (t) { t.classList.remove("show"); t.hidden = true; } }

  function undo() {
    if (done || !hist.length) return;
    const e = hist.pop();
    for (let k = e.length - 1; k >= 0; k--) grid[e[k][0]] = e[k][1];
    SND.tick(); SND.buzz("light");
    afterChange(false);
  }
  function restart() {
    if (done) { loadGame(n, diff, "same"); return; }
    for (let i = 0; i < n * n; i++) if (grid[i] !== U) setCell(i, U, false);
    if (pending.length) { hist.push(pending); pending = []; SND.tick(); SND.buzz("light"); afterChange(false); }
  }

  // tents must pair one-to-one with trees: a perfect matching
  function matched() {
    const trees = [], match = new Map();
    for (let i = 0; i < n * n; i++) if (tree[i]) trees.push(i);
    const aug = (t, seen) => {
      for (const x of orth[t]) if (grid[x] === T && !seen.has(x)) {
        seen.add(x);
        if (!match.has(x) || aug(match.get(x), seen)) { match.set(x, t); return true; }
      }
      return false;
    };
    return trees.every(t => aug(t, new Set()));
  }
  function isSolved() {
    let tents = 0, trees = 0;
    for (let i = 0; i < n * n; i++) { if (grid[i] === T) tents++; if (tree[i]) trees++; }
    if (tents !== trees) return false;
    for (let k = 0; k < n; k++) if (lineCount(true, k) !== rows[k] || lineCount(false, k) !== cols[k]) return false;
    for (let i = 0; i < n * n; i++) if (grid[i] === T && king[i].some(j => grid[j] === T)) return false;
    return matched();
  }

  // ---------- hint ----------
  // One gentle step, no penalty: a wrong mark put right first; else a square the puzzle's own logic
  // solver (js/gen.js) can work out from the marks so far, close to her progress if it can; else
  // one tent straight from the answer.
  const STEPS = [["t_around_tents", "Tents never touch, not even corner to corner, so this square is grass."],
    ["t_line_counts", null], ["t_lonely_tree", "This tree has just one free side left, so its tent goes here."],
    ["t_pairing", null], ["t_tree_choices", "Whichever side this tree's tent goes, it would touch this square, so it's grass."],
    ["t_tree_pairs", null], ["t_line_logic", null], ["t_two_lines", null],
    ["t_no_tree", "No tree right beside this square, so it can only be grass."]];
  const want = i => (sol[i] ? T : G);
  const nearMarks = i => king[i].some(j => !tree[j] && grid[j] !== U);
  function hintStep() {
    // 1. a mistake: a tent where there's no tent, or grass where a tent goes
    const wrong = [];
    for (let i = 0; i < n * n; i++) if (!tree[i] && grid[i] !== U && grid[i] !== want(i)) wrong.push(i);
    if (wrong.length) {
      wrong.sort((a, b) => (grid[b] === T) - (grid[a] === T));
      const i = wrong[0];
      return { i, v: want(i), msg: grid[i] === T ? "That tent didn't belong there, so Pip rolled out grass instead." : "A tent goes where that grass was. Pip pitched it for you." };
    }
    // 2. a step the rules force, from the marks so far
    const solver = new TentsGen.Solver(n, tree, rows, cols);
    for (let i = 0; i < n * n; i++) if (!tree[i] && grid[i] !== U) solver.v[i] = grid[i];
    try { solver.apply(solver.t_no_tree()); } catch { /* fine: the techniques below still work */ }
    let best = null;
    STEPS.forEach(([name, why], rank) => {
      let ded = [];
      try { ded = name === "t_no_tree" ? new TentsGen.Solver(n, tree, rows, cols).t_no_tree() : solver[name](); } catch { ded = []; }
      for (const [i, v] of ded) {
        if (tree[i] || grid[i] !== U || v !== want(i)) continue;
        const score = (nearMarks(i) ? 2 : 0) + (v === T ? 1 : 0);
        if (!best || score > best.score || (score === best.score && rank < best.rank)) best = { i, v, score, rank, why };
      }
    });
    if (best) {
      const { i, v } = best;
      const msg = best.why || (STEPS[best.rank][0] === "t_line_counts" ? (v === G ? "This row or column already has all its tents, so this square is grass."
        : "This row or column needs every open square left for its tents.")
        : v === T ? "Pip worked it out: a tent has to go here." : "Pip worked it out: no tent can go here, so it's grass.");
      return { i, v, msg };
    }
    // 3. nothing forced right now: one tent from the answer, next to her progress if possible
    const left = [];
    for (let i = 0; i < n * n; i++) if (sol[i] && grid[i] !== T) left.push(i);
    if (!left.length) return null;
    left.sort((a, b) => nearMarks(b) - nearMarks(a));
    return { i: left[0], v: T, msg: "Pip peeked at the answer: a tent goes here." };
  }
  let hintTimer = 0;
  function hint() {
    if (done || ptr) return;
    const h = hintStep();
    if (!h) return;
    hintCount++;
    SND.buzz("select");
    setCell(h.i, h.v, false);
    commit();
    if (done) return;   // that step finished the puzzle: the win takes over
    SND.hint();
    toast(h.msg);
    cells.forEach(el => el.classList.remove("hinted"));
    const el = cells[h.i];
    if (el) { void el.offsetWidth; el.classList.add("hinted"); clearTimeout(hintTimer); hintTimer = setTimeout(() => el.classList.remove("hinted"), 2400); }
    if (el && !reduced()) focusCell(h.i, false);
  }

  // ---------- pointer + touch input ----------
  let ptr = null;
  // which square is under a point; the thin gaps between squares count as the nearest square
  const cellAt = (x, y) => {
    const b = $("board"); if (!b) return -1;
    const r = b.getBoundingClientRect(), edge = lay.pad + lay.bw, step = lay.cs + lay.gap;
    const px = x - r.left - edge, py = y - r.top - edge;
    const slack = lay.gap + 2;
    if (px < -slack || py < -slack || px > n * step - lay.gap + slack || py > n * step - lay.gap + slack) return -1;
    const c = Math.min(n - 1, Math.max(0, Math.floor((px + lay.gap / 2) / step)));
    const rr = Math.min(n - 1, Math.max(0, Math.floor((py + lay.gap / 2) / step)));
    return rr * n + c;
  };
  // the row and column under a point, held to the board's edge: a drag that slips off the side keeps going along its line
  const lineAt = (x, y) => {
    const r = $("board").getBoundingClientRect(), edge = lay.pad + lay.bw, step = lay.cs + lay.gap;
    const at = v => Math.min(n - 1, Math.max(0, Math.floor((v - edge + lay.gap / 2) / step)));
    return [at(y - r.top), at(x - r.left)];
  };
  function startPaint(i) {
    // toggles one square's grass and decides whether this stroke paints or erases grass
    const now = grid[i] === G ? U : G;
    ptr.mode = now === G ? "grass" : "erase";
    ptr.painting = true;
    setCell(i, now);
  }
  function paint(i) {
    if (tree[i]) return;
    if (ptr.mode === "grass" && grid[i] === U) setCell(i, G);
    else if (ptr.mode === "erase" && grid[i] === G) setCell(i, U);
  }
  const capture = (el, id) => { try { el.setPointerCapture(id); } catch { /* fine without it */ } };
  function bindBoard(board) {
    board.addEventListener("contextmenu", e => e.preventDefault()); // the right-click action happens on pointerdown only
    board.addEventListener("pointerdown", e => {
      // a press we think is still held, but this is the same pointer pressing again or the only finger on the glass:
      // the phone never told us the last finger lifted, so let it go first
      if (ptr && (e.pointerId === ptr.id || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
      if (done || ptr) return;
      const i = cellAt(e.clientX, e.clientY);
      if (i < 0) return;
      focusCell(i, false);
      if (tree[i] && e.button !== 2) { ptr = { id: e.pointerId, start: i, last: i, painting: false, lp: 0, lpFired: false, tree: true, x: e.clientX, y: e.clientY, axis: null }; capture(board, e.pointerId); return; }
      if (e.button !== 0 && e.button !== 2) return;
      e.preventDefault();
      capture(board, e.pointerId);
      ptr = { id: e.pointerId, start: i, last: i, painting: false, lp: 0, lpFired: false, x: e.clientX, y: e.clientY, axis: null };
      if (e.button === 2) { if (!tree[i]) startPaint(i); else ptr.tree = true; return; }
      ptr.lp = setTimeout(() => {
        if (ptr && !ptr.painting && !ptr.tree) { ptr.lpFired = true; startPaint(ptr.start); SND.buzz("select"); }
      }, 380);
    });
    board.addEventListener("pointermove", e => {
      if (!ptr || e.pointerId !== ptr.id) return;
      // A drag stays in one straight line, like a ruler: along the row or the column it first heads down.
      if (!ptr.axis) {
        const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < (lay.cs + lay.gap) / 2) return;   // not really moving yet
        ptr.axis = Math.abs(dx) >= Math.abs(dy) ? "row" : "col";
      }
      const [r, c] = lineAt(e.clientX, e.clientY);
      const r0 = Math.floor(ptr.start / n), c0 = ptr.start % n;
      const i = ptr.axis === "row" ? r0 * n + c : r * n + c0;
      if (i === ptr.last) return;
      if (!ptr.painting) {
        clearTimeout(ptr.lp);
        if (ptr.tree) { ptr.mode = "grass"; ptr.painting = true; ptr.tree = false; }
        else startPaint(ptr.start);
      }
      // walk the line square by square, so a fast drag skips none
      const step = (ptr.axis === "row" ? 1 : n) * Math.sign(i - ptr.last);
      for (let k = ptr.last + step; k !== i + step; k += step) paint(k);
      ptr.last = i;
    });
    const end = e => {
      if (!ptr || e.pointerId !== ptr.id) return;
      clearTimeout(ptr.lp);
      if (e.type === "pointerup" && !ptr.painting && !ptr.lpFired && !ptr.tree) {
        const i = ptr.start;
        setCell(i, grid[i] === T ? U : T);
      }
      ptr = null;
      commit();
    };
    board.addEventListener("pointerup", end);
    board.addEventListener("pointercancel", end);
    board.addEventListener("keydown", onKey);
  }

  // what was painted so far stays, as on a normal lift
  function dropStale() { if (!ptr) return; clearTimeout(ptr.lp); ptr = null; commit(); }
  // safety net: some phones (in the app) now and then never say the finger lifted, and the press stayed "held", so the
  // board stopped answering. With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener("touchend", e => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", e => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());

  // ---------- keyboard ----------
  function focusCell(i, move = true) {
    if (cells[focusIdx]) cells[focusIdx].tabIndex = -1;
    focusIdx = i;
    cells[i].tabIndex = 0;
    if (move) cells[i].focus();
  }
  function onKey(e) {
    const r = Math.floor(focusIdx / n), c = focusIdx % n;
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (mv) { e.preventDefault(); const a = Math.min(n - 1, Math.max(0, r + mv[0])), b = Math.min(n - 1, Math.max(0, c + mv[1])); focusCell(a * n + b); return; }
    if (done || tree[focusIdx]) return;
    if (e.key === " " || e.key === "Enter" || e.key.toLowerCase() === "t") { e.preventDefault(); setCell(focusIdx, grid[focusIdx] === T ? U : T); commit(); }
    else if (e.key.toLowerCase() === "g") { e.preventDefault(); setCell(focusIdx, grid[focusIdx] === G ? U : G); commit(); }
    else if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); setCell(focusIdx, U); commit(); }
  }
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !modalOpen()) { e.preventDefault(); undo(); }
    if (e.key === "Escape") document.querySelectorAll(".modal:not([hidden])").forEach(m => closeModal(m));
  });

  // ---------- the win ----------
  let winTimers = [];
  function later(fn, ms) { winTimers.push(setTimeout(fn, ms)); }
  function clearFx() {
    skipOff();
    SND.stopWin();
    winTimers.forEach(clearTimeout); winTimers = [];
    $("fx").innerHTML = ""; clearLane(); parked = null;
    $("controls").classList.remove("hide");
    $("pip").classList.remove("cheer", "waving");
    $("pip").innerHTML = ART.seal({ mood: "idle" });
    pipHome(); document.querySelector(".foot").classList.remove("won");
    if (runRaf) cancelAnimationFrame(runRaf);
  }
  function celebrate() {
    setRunning(false);
    const ms = Math.round(elapsed);
    done = true;
    clock.reset(ms / 1000);   // the clock and the card show the same time
    const k = gk(n, diff);
    const prev = S.best[k], isBest = !prev || ms < prev;
    if (isBest) S.best[k] = ms;
    if (isBest) clock.won(ms / 1000); clock.best = S.best[k] / 1000;   // the chip's BEST after a win (a new one also goes to the friends' letters)
    S.endless[key(n, diff)] = (S.endless[key(n, diff)] || 0) + 1;
    persist();
    $("board").classList.add("won");
    renderAll(); renderChrome();
    $("win-what").textContent = `${n}×${n} · ${DIFF_NAME[diff]} · endless show ${S.endless[key(n, diff)]}` + (hintCount ? ` · ${hintCount} hint${hintCount > 1 ? "s" : ""}` : "");
    $("win-time").innerHTML = HOUSE_ICONS.svg("timer") + " " + fmt(ms);
    HOUSE_CLOCK.bestLine($("win-best"), ms / 1000, prev ? prev / 1000 : null);   // the house "New best time!" line, only on a new best
    $("win-bear").innerHTML = ART.tent("red", { mood: "happy" });   // the game's own piece: friends stay off the win cards
    $("pip").innerHTML = ART.seal({ mood: "happy" });
    document.querySelector(".foot").classList.add("won");
    sweepGrass();
    $("controls").classList.add("hide");
    if (reduced()) { const tr = makeTrain(false); parkTrain(tr, false); later(showCard, 300); return; }
    $("pip").classList.add("cheer");
    burst();
    SND.win();
    $("controls").classList.add("hide");
    later(runTrain, 450);
    skipOn();
  }
  // a tap or key press during the show skips to the end: train parked, tents happy, card up
  // Taps and keys do nothing for the first 1.2 s (the tap that placed the last tent mustn't skip it), then a small
  // "Tap to skip" chip shows and a tap, Enter, Space or Escape skips (wins.md)
  const GRACE = 1200;
  let skipT0 = 0, skipChip = null, skipChipT = 0;
  function skipShow(e) {
    if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
    if (performance.now() - skipT0 < GRACE) return;
    if (e.type === "keydown") e.preventDefault();
    skipOff();
    if (!done || !$("win").hidden) return;
    winTimers.forEach(clearTimeout); winTimers = [];
    if (runRaf) cancelAnimationFrame(runRaf);
    SND.hush();
    $("fx").innerHTML = "";
    for (let i = 0; i < n * n; i++) if (!tree[i] && grid[i] === U) { grid[i] = G; renderCell(i); }
    persist();
    cells.forEach(el => el.classList.remove("wave", "pop"));
    $("pip").classList.remove("cheer");
    parkTrain(makeTrain(false), false);
    showCard();
    // the tap that skipped mustn't also land on the card (its backdrop closes it)
    const eat = ev => { ev.stopPropagation(); ev.preventDefault(); off(); };
    const off = () => { document.removeEventListener("click", eat, true); document.removeEventListener(e.type, off, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.addEventListener(e.type, off, true));
  }
  function skipOn() {
    skipT0 = performance.now();
    skipChip = document.createElement("div"); skipChip.className = "skip-chip"; skipChip.textContent = "Tap to skip"; skipChip.hidden = true; document.body.appendChild(skipChip);
    skipChipT = setTimeout(() => { if (skipChip) skipChip.hidden = false; }, GRACE);
    document.addEventListener("pointerdown", skipShow, true); document.addEventListener("keydown", skipShow, true);
  }
  function skipOff() {
    clearTimeout(skipChipT); if (skipChip) { skipChip.remove(); skipChip = null; }
    document.removeEventListener("pointerdown", skipShow, true); document.removeEventListener("keydown", skipShow, true);
  }
  // the win card sits in the middle of the board, kept on screen
  function cardOverBoard(card, board) {
    if (!card || !board) return;
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const p = card.offsetParent, o = p ? p.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    if (!b.height || h > innerHeight - 16) return;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 8, b.top + b.height / 2 - h / 2));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  const winOverBoard = () => cardOverBoard($("win").querySelector(".wincard"), $("board"));

  function showCard() {
    skipOff();
    SND.buzz("success");   // the very end of the win: the card comes up
    if (!parked) $("controls").classList.remove("hide");
    $("win").hidden = false;
    placeCard();
    $("next-btn").focus();
  }
  function placeCard() {
    const card = $("win").querySelector(".wincard"), run = $("lane").querySelector(".runner");
    card.style.top = card.style.left = "";
    winOverBoard();
    // lift the card if it would sit on top of the parked train
    // sit the card over the middle of the grid itself (not the grid plus its tickets),
    // kept on screen and lifted clear of the parked train
    const c = card.getBoundingClientRect(), b = $("board").getBoundingClientRect();
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    let dx = (b.left + b.width / 2) - (c.left + c.width / 2), dy = (b.top + b.height / 2) - (c.top + c.height / 2);
    dx = Math.max(8 - c.left, Math.min(vw - 8 - c.right, dx));
    dy = Math.max(8 - c.top, Math.min(vh - 8 - c.bottom, dy));
    if (run) { const r = run.getBoundingClientRect(), hit = c.bottom + dy - (r.top + 4); if (hit > 0) dy = Math.max(8 - c.top, dy - hit); }
    card.style.left = `${Math.round(dx)}px`; card.style.top = `${Math.round(dy)}px`;
    const pc = card.getBoundingClientRect(), pr = $("pipspot").getBoundingClientRect();
    if (pc.left < pr.right && pc.right > pr.left && pc.top < pr.bottom && pc.bottom > pr.top) $("pipspot").classList.add("gone");
  }
  // solved with squares still empty: grass ripples in across them for her
  function sweepGrass() {
    const empty = [];
    for (let i = 0; i < n * n; i++) if (!tree[i] && grid[i] === U) empty.push(i);
    if (!empty.length) return;
    const fill = i => { grid[i] = G; renderCell(i); };
    if (reduced()) { empty.forEach(fill); persist(); return; }
    let lastWave = -1;
    empty.forEach(i => {
      const wave = Math.floor(i / n) + (i % n);
      later(() => {
        fill(i);
        const el = cells[i]; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
        if (wave !== lastWave) { lastWave = wave; SND.rustle(); }
      }, 60 + wave * 40);
    });
    later(persist, 120 + 2 * n * 40);
  }
  function burst() {
    const fx = $("fx"), bw = $("board").getBoundingClientRect(), wrap = $("board-wrap").getBoundingClientRect();
    const ox = bw.left - wrap.left, oy = bw.top - wrap.top;
    const tents = cells.map((el, i) => grid[i] === T ? el : null).filter(Boolean);
    const pal = ["#ff7b6e", "#5ccbc0", "#ffd45e", "#ff9fc2", "#c9b6f0"];
    let h = "";
    const R = Math.random, kern = `<svg viewBox="-7 -7 14 14">${ART.kernel(0, 0, 1)}</svg>`;
    const piece = (x, y, dx, up, delay, size = 26) => {
      const rot = (R() * 2 - 1) * 320, fall = 220 + R() * 200;
      return `<div class="k" style="left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;--dx:${dx}px;--up:${up}px;--fall:${fall}px;--r:${rot}deg;animation-delay:${delay.toFixed(2)}s">${kern}</div>`;
    };
    // so much popcorn: every tent pops a handful, in two waves...
    const per = tents.length > 18 ? 6 : 8;
    tents.forEach((el, k) => {
      const r = el.getBoundingClientRect(), x = r.left - wrap.left + r.width / 2, y = r.top - wrap.top + r.height / 3;
      for (let j = 0; j < per; j++) {
        const dx = (R() * 2 - 1) * 110, up = -(80 + R() * 170), delay = k * 0.03 + (j % 2) * 0.55 + R() * 0.2;
        h += piece(x, y, dx, up, delay, 22 + R() * 10);
        if (j % 2 === 0) h += `<div class="cf" style="left:${x}px;top:${y}px;background:${pal[(k + j) % pal.length]};--dx:${dx * 1.4}px;--up:${up * 1.2}px;--fall:${120 + R() * 160}px;--r:${(R() * 2 - 1) * 600}deg;animation-delay:${delay.toFixed(2)}s"></div>`;
      }
    });
    // ...and a big fountain shoots up from under the board
    const bx = ox + bw.width / 2, by = oy + bw.height;
    for (let j = 0; j < 70; j++) {
      const dx = (R() * 2 - 1) * Math.min(260, bw.width * 0.75), up = -(bw.height * 0.6 + R() * bw.height * 0.7);
      h += piece(bx + (R() * 2 - 1) * 30, by, dx, up, 0.25 + R() * 1.1, 24 + R() * 12);
    }
    fx.innerHTML = h;
    later(() => { fx.innerHTML = ""; }, 4600);
    void ox; void oy;
  }
  // the 🎈 button: a bunch of balloons floats up from the bottom of the screen
  const BALLOON_COLORS = ["#ff7b6e", "#ffd45e", "#8ec9f2", "#c9b6f0", "#ff9fc2", "#5ccbc0"];
  function releaseBalloons() {
    const sky = $("sky"); if (!sky) return;
    if (sky.childElementCount > 40) return;
    const vw = document.documentElement.clientWidth, R = Math.random, calm = reduced();
    const count = vw < 500 ? 16 : 26;
    SND.whee();
    for (let i = 0; i < count; i++) {
      const b = document.createElement("div");
      const w = (vw < 500 ? 50 : 62) + R() * 34, dur = 4.5 + R() * 2.5, delay = R() * 1.1;
      b.className = "sky-b";
      b.style.cssText = `left:${(i + R() * 0.8) / count * 100}%;width:${w}px;--dur:${dur}s;--sway:${(R() * 2 - 1) * 40}px;animation-delay:${delay}s` +
        (calm ? `;bottom:${8 + R() * 50}%` : "");
      b.innerHTML = `<div class="sway" style="animation-delay:${-R() * 2}s">${ART.oneBalloon(BALLOON_COLORS[i % BALLOON_COLORS.length])}</div>`;
      sky.appendChild(b);
      setTimeout(() => b.remove(), calm ? 1800 : (dur + delay) * 1000 + 300);
    }
  }
  let runRaf = 0, laneT = 0;
  // the train and its track leave together: a quick fade, never a blink (reduced motion: straight away)
  function clearLane() {
    const lane = $("lane");
    clearTimeout(laneT); lane.classList.remove("parked");
    if (!lane.firstChild || reduced()) { lane.innerHTML = ""; lane.classList.remove("fading"); return; }
    lane.classList.add("fading");
    laneT = setTimeout(() => { lane.innerHTML = ""; lane.classList.remove("fading"); }, 480);
  }
  // build the train in the lane, sized so its parking spot stays clear of Pip.
  // lay = the track is laid left to right ahead of the train; a skip or reduced motion has it there already
  function makeTrain(lay = true) {
    const lane = $("lane"), vw = document.documentElement.clientWidth;
    clearTimeout(laneT); lane.classList.remove("fading");
    const units = ART.PARADE.length * 64 + 86;
    let tw = Math.min(440, Math.max(300, vw * 0.9));
    lane.innerHTML = `<div class="runner" style="transform:translateX(-300vw)">${ART.train()}</div>`;
    const runner = lane.firstChild, svg = runner.firstChild;
    const size = () => { const th = tw * 86 / units; runner.style.width = tw + "px"; runner.style.height = th + "px"; svg.setAttribute("width", tw); svg.setAttribute("height", th); };
    size();
    // keep the whole train on screen when the lane sits low on a short window
    const over = runner.getBoundingClientRect().bottom - (window.innerHeight - 6);
    if (over > 0) runner.style.top = `${-6 - over}px`;
    // the rails it runs on (glow-up 2026-12-29: art only, so the parade never floats in the sky); laid just before it
    const rails = document.createElement("div"); rails.className = lay ? "rails" : "rails laid";
    rails.style.top = `${Math.round((parseFloat(runner.style.top) || -6) + parseFloat(runner.style.height) * 82 / 86 - 1)}px`;
    lane.insertBefore(rails, runner);   // under the train by order, not a negative z-index
    const band = runner.getBoundingClientRect();
    pipAside(band.top - 6, band.bottom + 6);
    return { lane, runner, rails, tw, vw, laneLeft: lane.getBoundingClientRect().left, parkX: Math.max(6, (vw - tw) / 2) };
  }
  const placeTrain = (tr, x) => { tr.runner.style.transform = `translateX(${x - tr.laneLeft}px)`; };
  // Pip hops out of the train's band: below it if there's room, else beside the board, else he
  // fades out for a moment. He waves at the train and comes home for the next show.
  function pipAside(top, bottom) {
    const spot = $("pipspot"), pip = $("pip");
    const r = spot.getBoundingClientRect(), vh = window.innerHeight;
    spot.classList.remove("gone");
    if (r.bottom <= top || r.top >= bottom) { pip.classList.add("waving"); return; }   // already clear
    if (reduced()) { spot.classList.add("gone"); return; }
    let dx = null, dy = null;
    if (bottom + r.height + 4 <= vh) { dx = 0; dy = bottom - r.top; }                   // duck below the tracks
    else {
      const clues = $("rowclues").getBoundingClientRect(), x = clues.left - r.width - 14;
      if (x >= 4) { dx = x - r.left; dy = top - r.height - r.top; }                     // up beside the board
    }
    if (dx === null) { spot.classList.add("gone"); return; }
    spot.style.setProperty("--px", `${Math.round(dx)}px`); spot.style.setProperty("--py", `${Math.round(dy)}px`);
    spot.classList.add("aside");
    later(() => { pip.classList.remove("cheer"); pip.innerHTML = ART.seal({ mood: "happy", wave: true }); pip.classList.add("waving"); }, 500);
  }
  function pipHome() {
    const spot = $("pipspot"), pip = $("pip");
    spot.classList.remove("aside", "gone");
    if (pip.classList.contains("waving")) { pip.classList.remove("waving"); pip.innerHTML = ART.seal({ mood: done ? "happy" : "idle" }); }
  }
  let parked = null;
  // after "Admire it": the parked train toots and chugs off, then the buttons come back
  function driveOff() {
    const tr = parked; parked = null;
    if (!tr) return;
    const done = () => { tr.lane.innerHTML = ""; tr.lane.classList.remove("parked"); $("controls").classList.remove("hide"); pipHome(); };
    if (reduced()) { done(); return; }
    tr.runner.classList.remove("toot", "parked");
    SND.toot(); SND.chuff(0.3, 7, 0.26, false);
    const t0 = performance.now(), d = 2200, to = tr.vw + 10;
    // the track is taken up behind the last wagon, so it's gone the moment the train is
    tr.rails.classList.add("laid");
    const step = t => {
      const p = Math.min(1, (t - t0) / d), x = tr.parkX + (to - tr.parkX) * p * p;
      placeTrain(tr, x);
      tr.rails.style.clipPath = `inset(0 0 0 ${Math.max(0, Math.round(x - tr.laneLeft))}px)`;
      if (p < 1) runRaf = requestAnimationFrame(step); else done();
    };
    runRaf = requestAnimationFrame(step);
  }
  function parkTrain(tr, toot = true) {
    parked = tr;
    placeTrain(tr, tr.parkX);
    tr.lane.classList.add("parked"); tr.runner.classList.add("parked");
    if (toot) { tr.runner.classList.add("toot"); SND.toot(); }
  }
  // the win parade: chug slowly across, loop back round, then park on screen with a toot
  function runTrain() {
    const tr = makeTrain(), { tw, vw } = tr;
    const from = -tw - 10, to = vw + 10;
    const d1 = Math.min(6400, Math.max(4400, (vw + tw) / 0.26)), d2 = 2800, gap = 500;
    const tentCells = cells.map((el, i) => grid[i] === T ? el : null).filter(Boolean).map(el => ({ el, x: el.getBoundingClientRect().left + el.offsetWidth / 2, waved: false }));
    // the first lap rides under the win sound (Calliope Galop has the whistle); the lap back chuffs
    SND.parade((d1 + gap) / 1000, 8, 0.34, false);
    const ease = p => 1 - Math.pow(1 - p, 3), t0 = performance.now();
    const step = t => {
      const e = t - t0;
      if (e < d1) {
        const x = from + (to - from) * (e / d1);
        placeTrain(tr, x);
        tentCells.forEach(c => { if (!c.waved && x + tw >= c.x) { c.waved = true; c.el.classList.add("wave"); } });
      } else if (e < d1 + gap) placeTrain(tr, to);
      else if (e < d1 + gap + d2) placeTrain(tr, from + (tr.parkX - from) * ease((e - d1 - gap) / d2));
      else { parkTrain(tr); later(showCard, 450); later(() => cells.forEach(el => el.classList.remove("wave")), 600); return; }
      runRaf = requestAnimationFrame(step);
    };
    runRaf = requestAnimationFrame(step);
  }

  // ---------- modals ----------
  let lastFocus = null;
  function openModal(m) { lastFocus = document.activeElement; m.hidden = false; setRunning(false); const sh = m.querySelector(".sheet"); if (sh) sh.scrollTop = 0; const b = m.querySelector("[data-close], .btn"); if (b) b.focus({ preventScroll: true }); }
  function closeModal(m) {
    m.hidden = true;
    if (m.id === "help" && !S.seenHelp) { S.seenHelp = true; save(); }
    if (m.id === "win") driveOff();
    setRunning(true);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll(".modal").forEach(m => {
    // How to play closes on a tap anywhere (2026-12-23, like every house game); the others on their backdrop or button
    m.addEventListener("click", e => { if (m.id === "help" || e.target === m || e.target.closest("[data-close]")) closeModal(m); });
  });

  function mini(rowsArt, badge) {
    const w = rowsArt[0].length;
    let m = `<div class="mini"><div class="board" style="grid-template-columns:repeat(${w},34px)">`;
    rowsArt.join("").split("").forEach((ch, j) => {
      if (ch === "T") m += `<div class="cell tree">${ART.tree(j * 3 + w)}</div>`;
      else if (ch === "A") m += `<div class="cell">${ART.tent("red")}</div>`;
      else if (ch === "B") m += `<div class="cell">${ART.tent("teal")}</div>`;
      else if (ch === "X") m += `<div class="cell err">${ART.tent("pink", { mood: "worried" })}</div>`;
      else if (ch === "g") m += `<div class="cell grass">${ART.grass()}</div>`;
      else m += `<div class="cell"></div>`;
    });
    m += `</div>`;
    if (badge) m += `<div class="badge ${badge === "yes" ? "yes" : "no"}" aria-label="${badge === "yes" ? "allowed" : "not allowed"}">${HOUSE_ICONS.svg(badge === "yes" ? "check" : "no")}</div>`;
    return m + `</div>`;
  }
  const pic = (inner, lab) => `<div class="pic">${inner}<div>${lab}</div></div>`;
  const rule = (num, text, pics) => `<div class="rule"><div class="rt"><span class="rnum">${num}</span><span>${text}</span></div><div class="pics">${pics}</div></div>`;
  $("rules").innerHTML =
    rule(1, "Every tree gets <b>its own tent</b>, right next to it: up, down, left or right. One tree, one tent.",
      pic(mini(["TA"], "yes"), "next to its tree") + pic(mini(["T.", ".A"], "no"), "corners don't count")) +
    rule(2, "<b>Tents never touch each other.</b> Not side by side, and <b>not even corner to corner</b>, even when each tent has its own tree.",
      pic(mini(["TT", "XX"], "no"), "side by side") + pic(mini(["TX", "XT"], "no"), "corner to corner") + pic(mini(["T.T", "A.B"], "yes"), "a gap between")) +
    rule(3, "The <b>tickets</b> say how many tents are in each row and column.",
      pic(`<div style="display:flex;gap:4px;align-items:center">${ART.ticket(2, 30, 26)}${mini(["A.B"], "")}</div>`, "2 tents in this row")) +
    rule(4, "<b>Tap</b> to pitch or take down a tent. <b>Long-press</b> or <b>right-click</b> for grass, a note that says \"no tent here\". <b>Drag</b> to paint grass across many squares: a drag goes straight along one row or column.",
      pic(mini(["Agg"], ""), "tent · grass · grass"));

  // ---------- settings ----------
  const opt = (id, name, apply) => {
    const el = $(id);
    el.checked = !!S.opts[name];
    el.addEventListener("change", () => { S.opts[name] = el.checked; save(); apply && apply(); });
  };
  opt("opt-auto", "auto", () => { if (S.opts.auto && !done) { autoGrass(); if (pending.length) { hist.push(pending); pending = []; afterChange(false); } } });
  opt("opt-mistakes", "mistakes", () => { renderAll(); prevErr = A.err; prevOk = A.ok; });
  opt("opt-sound", "sound", () => { SND.set(S.opts.sound); if (S.opts.sound) SND.pop(); });

  // ---------- wiring ----------
  $("sizes").addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (b && +b.dataset.n !== n) { clearFx(); setRunning(false); loadGame(+b.dataset.n, diff); } });
  $("diffs").addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (b && b.dataset.d !== diff) { clearFx(); setRunning(false); loadGame(n, b.dataset.d); } });
  $("undo-btn").addEventListener("click", undo);
  $("hint-btn").addEventListener("click", hint);
  $("restart-btn").addEventListener("click", () => { clearFx(); restart(); });
  // New asks first in the house box, but only when the meadow has tents or grass of yours on it
  $("new-btn").addEventListener("click", () => {
    if (!done && grid && grid.some(v => v !== U)) openModal($("new-ask"));
    else { clearFx(); setRunning(false); loadGame(n, diff, "new"); }
  });
  $("ask-yes").addEventListener("click", () => { $("new-ask").hidden = true; clearFx(); setRunning(false); loadGame(n, diff, "new"); });
  HOUSE_CLOCK.mountSwitch($("settings-done").parentNode, $("settings-done"));   // "Show the clock", one switch for the whole arcade
  $("help-btn").addEventListener("click", () => openModal($("help")));
  $("balloon-btn").addEventListener("click", releaseBalloons);
  $("settings-btn").addEventListener("click", () => openModal($("settings")));
  $("admire-btn").addEventListener("click", () => { $("win").hidden = true; driveOff(); });
  $("next-btn").addEventListener("click", () => { $("win").hidden = true; clearFx(); loadGame(n, diff, "new"); });
  $("win").addEventListener("click", e => { if (e.target === $("win")) { $("win").hidden = true; driveOff(); } });

  function frame() {
    const w = document.documentElement.clientWidth;
    const narrow = w < 480;
    // one banner across the top: a single strand of long flags
    $("bunting").innerHTML = ART.bunting(w, Math.max(6, Math.round(w / (narrow ? 38 : 52))), narrow ? 52 : 66, narrow ? 34 : 46, 1, narrow ? 10 : 14);
  }
  let rz = 0;
  window.addEventListener("resize", () => {
    clearTimeout(rz);
    // a turn or resize while the card is up places it afresh (its old offsets were for the old screen)
    rz = setTimeout(() => { frame(); if (!ptr) { buildBoard(); } if (!$("win").hidden) placeCard(); }, 120);
  });

  // ---------- the scenery (glow-up 2026-12-29): house clouds in open sky, and the meadow with the big top ----------
  // Placed at runtime only where nothing is: never behind a button, tab, ticket, the board or the tip, never cut by
  // an edge. The meadow fills the free space under the tip (and tucks behind the bottom when there is none).
  (function scenery() {
    const sky = $("scene-sky"), md = $("meadow");
    const UI = "header .hf-btn, .hf-plate, .bunting, .tab, .hs-chip, #bwrap, .controls .btn, .pip, .hint";
    let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    let mk = "";
    function paint() {
      const W = innerWidth, H = innerHeight, big = W >= 700 && H >= 700, side = big && W >= 1000 && W > H;
      const foot = document.querySelector(".foot").getBoundingClientRect();
      const free = H - foot.bottom + scrollY * 0;
      let h = side ? Math.max(150, free + 24) : Math.max(0, free) + (big ? 40 : 22);
      h = Math.round(Math.min(big ? 280 : 240, h));
      const show = h >= 70 && !(W > H && H < 500);
      const key = [W, H, h, show].join("x");
      if (key !== mk) { mk = key; md.style.height = show ? h + "px" : "0"; md.innerHTML = show ? ART.meadow(W, h, side ? "side" : big ? "tall" : "phone") : ""; }
      const meadowTop = show ? H - h + 20 : H;
      const busy = [...document.querySelectorAll(UI)].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height)
        .map(r => ({ l: r.left - 10, t: r.top - 10, r: r.right + 10, b: r.bottom + 10 }));
      const fits = (x, y, w, hh) => x >= 4 && y >= 4 && x + w <= W - 4 && y + hh <= meadowTop && !busy.some(o => x < o.r && x + w > o.l && y < o.b && y + hh > o.t);
      seed = 5 + Math.round(W) * 31 + Math.round(H);
      const CLD = [80, 60, 92, 66, 74, 58];
      const nC = big ? 5 : W >= 700 ? 4 : 2, sc = big ? 1.25 : W < 700 ? 0.8 : 1;
      let html = ""; const placed = [];
      for (let i = 0, k = 0; i < CLD.length && k < nC; i++) {
        const w = Math.round(CLD[i] * sc), hh = Math.round(w * 32 / 66);
        let at = null;
        for (let t = 0; t < 1500 && !at; t++) {
          const x = rnd() * (W - w - 24), y = rnd() * (meadowTop - hh);
          if (fits(x - 12, y, w + 24, hh + 4) && !placed.some(([l, r]) => x - 30 < r && x + w + 30 > l)) at = [x, y];
        }
        if (!at) continue; k++;
        busy.push({ l: at[0] - 30, t: at[1] - 24, r: at[0] + w + 30, b: at[1] + hh + 24 }); placed.push([at[0], at[0] + w]);
        html += `<span class="cl" style="left:${at[0].toFixed(0)}px;top:${at[1].toFixed(0)}px;animation-duration:${13 + i * 3}s;animation-delay:-${i * 4}s">${ART.cloud(w)}</span>`;
      }
      sky.innerHTML = html;
    }
    let t = 0;
    const all = () => { clearTimeout(t); t = setTimeout(paint, 160); };
    window.addEventListener("resize", all); window.addEventListener("load", all);
    if (document.fonts) document.fonts.ready.then(all);
    window.__btmScene = all;
  })();

  frame();
  $("pip").innerHTML = ART.seal({ mood: "idle" });
  const cur = S.cur && SIZES.includes(S.cur.n) && DIFFS.includes(S.cur.diff) ? S.cur : { n: 6, diff: "easy" };
  loadGame(cur.n, cur.diff);
  if (!S.seenHelp) openModal($("help"));

  // for testing on a local server only
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__tents = { get grid() { return grid; }, put(list) { for (const [i, v] of list) setCell(i, v, false); commit(); }, solveIt() { for (let i = 0; i < n * n; i++) if (!tree[i]) setCell(i, sol[i] ? T : G, false); commit(); } };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());
