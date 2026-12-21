// Bath Time: the board, controls, saving, hints and the win.
// Square marks the player makes: 0 = not sure yet, 1 = a toy, 2 = bubbles (no toy).
(() => {
  "use strict";
  const E = window.ENGINE, T = window.THEME;
  const SIZES = { small: "6×6", medium: "8×8", large: "10×10" };
  const DIFFS = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const DAILY = { size: "medium", diff: "medium" };
  const KEY = "bathtime:v1";
  const $ = (id) => document.getElementById(id);
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const today = () => new Date().toLocaleDateString("en-CA");
  const dayBefore = (d) => { const t = new Date(d + "T12:00:00"); t.setDate(t.getDate() - 1); return t.toLocaleDateString("en-CA"); };

  // ---------- name, ornament, tab icon ----------
  document.title = `${T.NAME} · ${T.TAGLINE}`;
  $("game-name").textContent = T.NAME;
  $("game-tag").textContent = T.TAGLINE;
  $("orn").innerHTML = T.ornament();
  const ico = document.createElement("link"); ico.rel = "icon"; ico.href = T.favicon(); document.head.appendChild(ico);

  // ---------- saved state ----------
  const blank = () => ({ mode: "endless", size: "small", diff: "easy", games: {}, best: {}, solved: {}, daily: { date: "", streak: 0 }, opts: { sound: true, mistakes: true }, seenHelp: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { S = blank(); }
  if (!["endless", "daily"].includes(S.mode)) S.mode = "endless";
  if (!SIZES[S.size]) S.size = "small";
  if (!DIFFS[S.diff]) S.diff = "easy";
  S.opts = Object.assign({ sound: true, mistakes: true }, S.opts);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private browsing: play on without saving */ } };
  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  const daily = () => S.mode === "daily";
  const cfg = () => (daily() ? DAILY : { size: S.size, diff: S.diff });
  const gameKey = () => (daily() ? "d-" + today() : "e-" + S.size + "-" + S.diff);
  const bestKey = () => (daily() ? "daily" : S.size + "-" + S.diff);

  // ---------- making puzzles (in a helper worker when the browser allows it) ----------
  let worker = null, wantId = 0;
  try { worker = new Worker("js/maker.js?v=20261221b"); } catch (e) { worker = null; }
  function makePuzzle(size, diff, seed, then) {
    const id = ++wantId;
    const done = (p) => { if (id === wantId) then(p); };
    if (worker) {
      const onMsg = (e) => { if (e.data.id === id) { worker.removeEventListener("message", onMsg); done(e.data.p); } };
      worker.addEventListener("message", onMsg);
      worker.onerror = () => { worker = null; setTimeout(() => done(E.make(size, diff, seed)), 20); };
      worker.postMessage({ id, size, diff, seed });
    } else setTimeout(() => done(E.make(size, diff, seed)), 30);
  }

  // ---------- the current game ----------
  let P = null, n = 0, grid = [], hist = [], elapsed = 0, won = false, busy = false, hintsUsed = 0;
  let cells = [], rowClues = [], colClues = [], focusIdx = 0;
  const given = (i) => P.given[i];
  const isGiven = (i) => P.given[i] !== undefined;

  function loadGame(fresh) {
    const k = gameKey(), saved = S.games[k];
    hideRibbon();
    if (!fresh && saved && saved.p && Array.isArray(saved.grid)) { start(saved.p, saved); return; }
    busy = true; P = null;
    $("board").innerHTML = ""; $("board").classList.add("filling");
    $("fleet").innerHTML = "";
    setHint("Filling the bath…");
    renderChrome();
    const { size, diff } = cfg();
    const seed = daily() ? "daily-" + today() : Math.random().toString(36).slice(2) + Date.now();
    makePuzzle(size, diff, seed, (p) => start(p, null));
  }

  function start(p, saved) {
    P = p; n = p.n; busy = false;
    grid = saved ? saved.grid.slice() : new Array(n * n).fill(0);
    hist = saved ? (saved.hist || []) : [];
    elapsed = saved ? saved.time || 0 : 0;
    won = saved ? !!saved.done : false;
    hintsUsed = saved ? saved.hints || 0 : 0;
    $("board").classList.remove("filling");
    buildBoard(); renderAll(); renderChrome(); persist();
    setHint(won ? "All found! Tap New puzzle for another bath." : tipFor());
    if (won) { $("board").classList.add("won"); }
    startTimer();
  }

  function persist() {
    if (!P) return;
    S.games[gameKey()] = { p: P, grid, hist: hist.slice(-200), time: Math.round(elapsed), done: won, hints: hintsUsed };
    // keep old Daily baths from piling up
    for (const k of Object.keys(S.games)) if (k.startsWith("d-") && k !== "d-" + today()) delete S.games[k];
    save();
  }

  // ---------- timer ----------
  let timerId = 0, tickAt = 0;
  function startTimer() { clearInterval(timerId); tickAt = performance.now(); timerId = setInterval(tick, 250); showTime(); }
  function tick() {
    const now = performance.now();
    if (!won && !busy && !document.hidden) elapsed += now - tickAt;
    tickAt = now; showTime();
  }
  const fmt = (ms) => { const s = Math.floor(ms / 1000), m = Math.floor(s / 60); return m + ":" + String(s % 60).padStart(2, "0"); };
  const showTime = () => { $("time").textContent = fmt(elapsed); };
  document.addEventListener("visibilitychange", () => { tickAt = performance.now(); if (document.hidden) persist(); });
  addEventListener("pagehide", persist);
  setInterval(() => { if (!won && P) persist(); }, 5000);

  // ---------- board ----------
  function buildBoard() {
    const b = $("board");
    b.className = "board";
    b.style.gridTemplateColumns = `var(--clue) repeat(${n}, var(--cell))`;
    b.style.gridTemplateRows = `var(--clue) repeat(${n}, var(--cell))`;
    b.innerHTML = "";
    cells = []; rowClues = []; colClues = []; shapeCache.length = 0;
    const corner = document.createElement("div"); corner.className = "corner"; b.appendChild(corner);
    for (let c = 0; c < n; c++) {
      const k = document.createElement("button"); k.className = "clue col"; k.dataset.col = c; k.tabIndex = -1;
      b.appendChild(k); colClues.push(k);
    }
    for (let r = 0; r < n; r++) {
      const k = document.createElement("button"); k.className = "clue row"; k.dataset.row = r; k.tabIndex = -1;
      b.appendChild(k); rowClues.push(k);
      for (let c = 0; c < n; c++) {
        const i = r * n + c, el = document.createElement("button");
        el.className = "cell"; el.dataset.i = i; el.setAttribute("role", "gridcell"); el.tabIndex = -1;
        b.appendChild(el); cells.push(el);
      }
    }
    if (focusIdx >= n * n) focusIdx = 0;
    cells[focusIdx].tabIndex = 0;
    fitBoard();
  }
  function fitBoard() {
    if (!n) return;
    const wrap = $("board-wrap");
    const gap = n >= 10 ? 2 : 3;
    document.documentElement.style.setProperty("--gap", gap + "px");
    const w = wrap.clientWidth - 6, h = wrap.clientHeight - 10;
    const chrome = gap * 4.8 + 7 + n * gap;
    const units = n + 0.72;
    const cell = Math.floor(Math.max(22, Math.min(68, (w - chrome) / units, (h - chrome) / units)));
    document.documentElement.style.setProperty("--cell", cell + "px");
    document.documentElement.style.setProperty("--clue", Math.round(cell * 0.72) + "px");
  }
  addEventListener("resize", fitBoard);
  addEventListener("load", fitBoard);
  if (document.fonts) document.fonts.ready.then(fitBoard);

  // what a square holds: is it a toy, and is it known to be "closed" (bubbles or the bath's edge)?
  const toyAt = (i) => (isGiven(i) ? given(i) !== "w" : grid[i] === 1);
  const rc = (i) => [Math.floor(i / n), i % n];
  function at(r, c) { return r < 0 || c < 0 || r >= n || c >= n ? -1 : r * n + c; }
  const toyRC = (r, c) => { const i = at(r, c); return i >= 0 && toyAt(i); };
  const closedRC = (r, c) => { const i = at(r, c); return i < 0 || (isGiven(i) ? given(i) === "w" : grid[i] === 2); };

  // which picture a toy square shows: the boat bends itself to its neighbours, a lone toy boxed in by bubbles is a duck
  function shapeAt(i) {
    const [r, c] = rc(i);
    const L = toyRC(r, c - 1), R = toyRC(r, c + 1), U = toyRC(r - 1, c), D = toyRC(r + 1, c);
    if (isGiven(i)) {
      const g = given(i);
      if (g !== "M") return g;
      if (L || R || (closedRC(r - 1, c) && closedRC(r + 1, c))) return "MH";
      if (U || D || (closedRC(r, c - 1) && closedRC(r, c + 1))) return "MV";
      return "M";
    }
    const h = L || R, v = U || D;
    if (h && v) return "toy";
    if (h) return L && R ? "MH" : R ? (closedRC(r, c - 1) ? "L" : "MH") : (closedRC(r, c + 1) ? "R" : "MH");
    if (v) return U && D ? "MV" : D ? (closedRC(r - 1, c) ? "T" : "MV") : (closedRC(r + 1, c) ? "B" : "MV");
    if (closedRC(r, c - 1) && closedRC(r, c + 1) && closedRC(r - 1, c) && closedRC(r + 1, c)) return "c";
    return "toy";
  }

  // rule checks, used for the pink "rule break" marks, the clue colours and the fleet list
  function check() {
    const bad = new Set(), rows = [], cols = [];
    const maxLen = Math.max(...P.fleet);
    for (let i = 0; i < n * n; i++) {
      if (!toyAt(i)) continue;
      const [r, c] = rc(i);
      if (toyRC(r - 1, c - 1) || toyRC(r - 1, c + 1) || toyRC(r + 1, c - 1) || toyRC(r + 1, c + 1)) bad.add(i);
      if ((toyRC(r, c - 1) || toyRC(r, c + 1)) && (toyRC(r - 1, c) || toyRC(r + 1, c))) bad.add(i);
    }
    // straight runs: too long, and finished toys for the list
    const found = {};
    const runs = (step, lines) => {
      for (let a = 0; a < n; a++) {
        let run = [];
        for (let b = 0; b <= n; b++) {
          const i = b < n ? lines(a, b) : -1;
          if (i >= 0 && toyAt(i)) { run.push(i); continue; }
          if (run.length > maxLen) run.forEach((j) => bad.add(j));
          if (run.length >= 2 && step) closedToy(run, step, found);
          run = [];
        }
      }
    };
    runs("h", (r, c) => r * n + c);
    runs("v", (c, r) => r * n + c);
    for (let i = 0; i < n * n; i++) if (toyAt(i) && shapeAt(i) === "c") found[1] = (found[1] || 0) + 1;
    for (let k = 0; k < n; k++) {
      let rt = 0, rw = 0, ct = 0, cw = 0;
      for (let j = 0; j < n; j++) {
        const a = k * n + j, b = j * n + k;
        if (toyAt(a)) rt++; else if (closedRC(k, j)) rw++;
        if (toyAt(b)) ct++; else if (closedRC(j, k)) cw++;
      }
      rows.push({ toys: rt, water: rw, need: P.rows[k] });
      cols.push({ toys: ct, water: cw, need: P.cols[k] });
    }
    return { bad, rows, cols, found };
  }
  // a run of toy squares counts as a found boat when both its ends and both its sides are bubbles or the edge
  function closedToy(run, step, found) {
    const [r0, c0] = rc(run[0]), [r1, c1] = rc(run[run.length - 1]);
    if (step === "h") {
      if (!closedRC(r0, c0 - 1) || !closedRC(r1, c1 + 1)) return;
      if (run.some((i) => { const [r, c] = rc(i); return !closedRC(r - 1, c) || !closedRC(r + 1, c); })) return;
    } else {
      if (!closedRC(r0 - 1, c0) || !closedRC(r1 + 1, c1)) return;
      if (run.some((i) => { const [r, c] = rc(i); return !closedRC(r, c - 1) || !closedRC(r, c + 1); })) return;
    }
    found[run.length] = (found[run.length] || 0) + 1;
  }

  const shapeCache = [];
  function renderAll() {
    if (!P) return;
    const k = check(), show = S.opts.mistakes;
    for (let i = 0; i < n * n; i++) {
      const el = cells[i], g = isGiven(i);
      const kind = toyAt(i) ? shapeAt(i) : (g ? given(i) === "w" : grid[i] === 2) ? "w" : "";
      if (shapeCache[i] !== kind) { el.innerHTML = kind ? T.piece(kind) : ""; shapeCache[i] = kind; }
      el.classList.toggle("given", g);
      el.classList.toggle("toy", toyAt(i));
      el.classList.toggle("water", kind === "w");
      el.classList.toggle("err", show && k.bad.has(i));
      const [r, c] = rc(i);
      el.setAttribute("aria-label", `row ${r + 1}, column ${c + 1}: ${kind === "" ? "not sure yet" : kind === "w" ? "bubbles" : kind === "c" ? "a duck" : "part of a toy"}${g ? ", shown at the start" : ""}`);
    }
    const clue = (el, s, label) => {
      el.textContent = s.need;
      const full = s.toys === s.need, over = s.toys > s.need || s.water > n - s.need;
      el.classList.toggle("full", full && !over);
      el.classList.toggle("over", show && over);
      el.classList.toggle("can-fill", full && !over && s.toys + s.water < n && !won);
      el.setAttribute("aria-label", `${label}: ${s.need} toy square${s.need === 1 ? "" : "s"}${full && s.toys + s.water < n ? ". Tap to fill the rest with bubbles" : ""}`);
    };
    k.rows.forEach((s, r) => clue(rowClues[r], s, "row " + (r + 1)));
    k.cols.forEach((s, c) => clue(colClues[c], s, "column " + (c + 1)));
    renderFleet(k.found);
    $("undo-btn").disabled = !hist.length || won;
    $("restart-btn").disabled = won || grid.every((v) => v === 0);
    $("hint-btn").disabled = won;
  }

  function renderFleet(found) {
    const counts = {};
    P.fleet.forEach((len) => { counts[len] = (counts[len] || 0) + 1; });
    const lens = Object.keys(counts).map(Number).sort((a, b) => b - a);
    let html = "";
    for (const len of lens) {
      const got = Math.min(found[len] || 0, counts[len]);
      for (let j = 0; j < counts[len]; j++) {
        const ok = won || j < got;
        html += `<span class="ft${ok ? " got" : ""}" style="--len:${len}" title="${len === 1 ? "a duck" : "a boat " + len + " squares long"}${ok ? ", found" : ""}">${T.toyPicture(len)}</span>`;
      }
    }
    $("fleet").innerHTML = html;
    const total = P.fleet.length, have = won ? total : lens.reduce((a, l) => a + Math.min(found[l] || 0, counts[l]), 0);
    $("fleet").setAttribute("aria-label", `Toys to find: ${have} of ${total} found`);
  }

  function renderChrome() {
    $("modes").innerHTML = [
      ["endless", HOUSE_ICONS.svg("endless") + " Endless", "A new bath every time"],
      ["daily", HOUSE_ICONS.svg("daily") + " Daily", "Today's bath, the same for everyone"],
    ].map(([m, t, ds]) => `<button class="pm-card${m === S.mode ? " on" : ""}" role="radio" data-m="${m}" aria-checked="${m === S.mode}"><span class="nm">${t}</span><span class="ds">${ds}</span></button>`).join("");
    $("sizes").innerHTML = Object.entries(SIZES).map(([k, v]) => `<button class="tab${k === S.size ? " active" : ""}" data-s="${k}" aria-pressed="${k === S.size}">${v}</button>`).join("");
    $("diffs").innerHTML = Object.entries(DIFFS).map(([k, v]) => `<button class="tab${k === S.diff ? " active" : ""}" data-d="${k}" aria-pressed="${k === S.diff}">${v}</button>`).join("");
    document.querySelectorAll(".optrow").forEach((r) => { r.hidden = daily(); });
    $("daily-row").hidden = !daily();
    $("daily-info").textContent = `${new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })} · 8×8 Medium` +
      (S.daily.streak && (S.daily.date === today() || S.daily.date === dayBefore(today())) ? ` · ${S.daily.streak}-day streak` : "");
    const best = S.best[bestKey()];
    $("best").textContent = best ? fmt(best) : "–";
    $("best-pill").classList.remove("new-best");
    $("new-btn").hidden = daily();
  }

  // ---------- making marks ----------
  const forward = (v) => (v + 1) % 3;
  const backward = (v) => (v + 2) % 3;
  let lastSnap = null;
  function beginMove() { lastSnap = grid.slice(); }
  function endMove() {
    if (!lastSnap) return;
    if (lastSnap.some((v, i) => v !== grid[i])) { hist.push(lastSnap); afterMove(); }
    lastSnap = null;
  }
  // put a mark on one square, mid-move (no history entry of its own)
  function mark(i, v) {
    if (won || busy || isGiven(i) || grid[i] === v) return false;
    const before = check();
    grid[i] = v;
    renderAll();
    if (v === 1) SND.toy(); else if (v === 2) SND.bubble(); else SND.tick();
    const after = check();
    if (S.opts.mistakes && after.bad.size > before.bad.size) SND.boop();
    else if (lineFinished(before, after, i)) SND.chime();
    const el = cells[i];
    if (v && !reduced()) { el.classList.remove("placed"); void el.offsetWidth; el.classList.add("placed"); }
    return true;
  }
  function lineFinished(b, a, i) {
    const [r, c] = rc(i);
    const ok = (s) => s.toys === s.need && s.toys + s.water === n;
    return (!ok(b.rows[r]) && ok(a.rows[r])) || (!ok(b.cols[c]) && ok(a.cols[c]));
  }
  function afterMove() {
    renderAll(); persist();
    if (hist.length === 3) setHint(tipFor());
    checkWin();
  }
  function undo() {
    if (won || busy || !hist.length) return;
    grid = hist.pop(); SND.tick(); renderAll(); persist();
  }
  function restart() {
    if (won || busy || grid.every((v) => v === 0)) return;
    hist.push(grid.slice()); grid = new Array(n * n).fill(0); SND.tick(); renderAll(); persist();
    setHint("A fresh bath. The numbers are all still true!");
  }
  // tap a full row or column number: the rest of that line is bubbles
  function fillLine(isRow, k) {
    if (won || busy) return;
    const s = check()[isRow ? "rows" : "cols"][k];
    if (s.toys !== s.need) { setHint(s.toys > s.need ? "That line has too many toys already." : `That line still needs ${s.need - s.toys} more toy square${s.need - s.toys === 1 ? "" : "s"}.`); nudge(isRow ? rowClues[k] : colClues[k]); return; }
    beginMove();
    let any = false;
    for (let j = 0; j < n; j++) { const i = isRow ? k * n + j : j * n + k; if (!isGiven(i) && grid[i] === 0) { grid[i] = 2; any = true; } }
    if (any) SND.bubble();
    endMove();
  }

  // ---------- pointer: tap cycles, drag paints the same mark, right-click goes back ----------
  const board = $("board");
  let drag = null;
  board.addEventListener("pointerdown", (e) => {
    const cl = e.target.closest(".clue");
    if (cl) { if (cl.dataset.row !== undefined) fillLine(true, +cl.dataset.row); else fillLine(false, +cl.dataset.col); return; }
    const el = e.target.closest(".cell");
    if (!el || (e.pointerType === "mouse" && e.button !== 0)) return;
    const i = +el.dataset.i;
    focusCell(i, false);
    if (won || busy) return;
    if (isGiven(i)) { nudge(el); setHint("That square was shown at the start, so it can't change."); return; }
    e.preventDefault();
    board.setPointerCapture && board.setPointerCapture(e.pointerId);
    beginMove();
    const v = forward(grid[i]);
    drag = { id: e.pointerId, v, seen: new Set([i]), x: e.clientX, y: e.clientY };
    mark(i, v);
  });
  board.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    // a fast finger skips squares between two moves: visit the points in between too
    const step = Math.max(6, cells[0].offsetWidth / 3);
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = Math.max(1, Math.ceil(Math.hypot(dx, dy) / step));
    for (let s = 1; s <= k; s++) {
      const el = document.elementFromPoint(drag.x + dx * s / k, drag.y + dy * s / k);
      const c = el && el.closest && el.closest(".cell");
      if (!c) continue;
      const i = +c.dataset.i;
      if (drag.seen.has(i)) continue;
      drag.seen.add(i);
      mark(i, drag.v);
    }
    drag.x = e.clientX; drag.y = e.clientY;
  });
  const endDrag = (e) => { if (drag && e.pointerId === drag.id) { drag = null; endMove(); } };
  board.addEventListener("pointerup", endDrag);
  board.addEventListener("pointercancel", endDrag);
  board.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const el = e.target.closest(".cell");
    if (!el || won || busy) return;
    const i = +el.dataset.i;
    if (isGiven(i)) { nudge(el); return; }
    beginMove(); mark(i, backward(grid[i])); endMove();
  });
  function nudge(el) {
    if (reduced() || !el) return;
    el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-3px)" }, { transform: "translateX(3px)" }, { transform: "translateX(0)" }], { duration: 220 });
  }

  // ---------- keyboard ----------
  function focusCell(i, move = true) {
    if (cells[focusIdx]) cells[focusIdx].tabIndex = -1;
    focusIdx = i; cells[i].tabIndex = 0;
    if (move) cells[i].focus();
  }
  board.addEventListener("keydown", (e) => {
    const el = e.target.closest(".cell");
    if (!el) return;
    const i = +el.dataset.i, [r, c] = rc(i), k = e.key;
    let to = -1;
    if (k === "ArrowLeft" && c > 0) to = i - 1;
    else if (k === "ArrowRight" && c < n - 1) to = i + 1;
    else if (k === "ArrowUp" && r > 0) to = i - n;
    else if (k === "ArrowDown" && r < n - 1) to = i + n;
    if (to >= 0) { e.preventDefault(); focusCell(to); return; }
    let v = -1;
    if (k === " " || k === "Enter") { e.preventDefault(); v = e.shiftKey ? backward(grid[i]) : forward(grid[i]); }
    else if (k === "t" || k === "T") v = 1;
    else if (k === "b" || k === "B") v = 2;
    else if (k === "Backspace" || k === "Delete") { e.preventDefault(); v = 0; }
    if (v >= 0) {
      if (isGiven(i)) { nudge(el); return; }
      beginMove(); mark(i, v); endMove();
    }
  });
  document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); undo(); } });

  // ---------- hint line and Hint button ----------
  function setHint(s) { $("hint").textContent = s; }
  const TIPS = [
    "Tap a square: toy, then bubbles, then empty again. Drag to paint several.",
    "A 0 means that whole row or column is bubbles.",
    "Squares touching a toy corner to corner are always bubbles.",
    "When a number has all its toys, tap it to fill the rest with bubbles.",
    "A duck is one square with bubbles all around it.",
  ];
  const tipFor = () => TIPS[(hist.length + n) % TIPS.length];

  function hint() {
    if (won || busy || !P) return;
    // first, kindly point out a mark that doesn't match the answer
    const wrong = [];
    for (let i = 0; i < n * n; i++) if (!isGiven(i) && grid[i] && (grid[i] === 1) !== (P.sol[i] !== "w")) wrong.push(i);
    if (wrong.length) {
      const i = wrong[0], [r, c] = rc(i);
      focusCell(i);
      flash(cells[i]);
      setHint(`Row ${r + 1}, column ${c + 1} doesn't look quite right. Have another look!`);
      return;
    }
    // then a square that follows from what's already there, else any square of the answer
    const easy = sureSquare();
    const i = easy >= 0 ? easy : pickUnknown();
    if (i < 0) return;
    hintsUsed++;
    beginMove(); mark(i, P.sol[i] === "w" ? 2 : 1); endMove();
    focusCell(i);
    flash(cells[i]);
    const [r, c] = rc(i);
    setHint(easy >= 0 ? reason(i) : `Row ${r + 1}, column ${c + 1} has ${P.sol[i] === "w" ? "bubbles" : "a toy"}.`);
  }
  function flash(el) { el.classList.remove("hinted"); void el.offsetWidth; el.classList.add("hinted"); }
  // a square the player could already know: next to a toy at a corner, or in a full row or column
  function sureSquare() {
    const k = check();
    for (let i = 0; i < n * n; i++) {
      if (isGiven(i) || grid[i] !== 0) continue;
      const [r, c] = rc(i);
      if (toyRC(r - 1, c - 1) || toyRC(r - 1, c + 1) || toyRC(r + 1, c - 1) || toyRC(r + 1, c + 1)) return i;
      if (k.rows[r].toys === k.rows[r].need || k.cols[c].toys === k.cols[c].need) return i;
    }
    return -1;
  }
  function reason(i) {
    const [r, c] = rc(i), k = check();
    if (k.rows[r].toys === k.rows[r].need) return `Row ${r + 1} already has all its toys, so the rest is bubbles.`;
    if (k.cols[c].toys === k.cols[c].need) return `Column ${c + 1} already has all its toys, so the rest is bubbles.`;
    return "Toys never touch, not even at a corner, so that square is bubbles.";
  }
  function pickUnknown() {
    const left = [];
    for (let i = 0; i < n * n; i++) if (!isGiven(i) && grid[i] === 0) left.push(i);
    const toys = left.filter((i) => P.sol[i] !== "w");
    const from = toys.length ? toys : left;
    return from.length ? from[Math.floor(Math.random() * from.length)] : -1;
  }

  // ---------- the win ----------
  function checkWin() {
    for (let i = 0; i < n * n; i++) if (toyAt(i) !== (P.sol[i] !== "w")) return;
    won = true;
    for (let i = 0; i < n * n; i++) if (!isGiven(i) && grid[i] === 0) grid[i] = 2;
    const t = Math.round(elapsed), bk = bestKey(), prev = S.best[bk], isBest = !prev || t < prev;
    if (isBest) S.best[bk] = t;
    S.solved[bk] = (S.solved[bk] || 0) + 1;
    if (daily() && S.daily.date !== today()) {
      S.daily.streak = S.daily.date === dayBefore(today()) ? S.daily.streak + 1 : 1;
      S.daily.date = today();
    }
    persist();
    renderAll();
    celebrate(() => showRibbon(t, isBest, !prev));
  }
  function celebrate(then) {
    const b = $("board");
    b.classList.add("won");
    SND.win();
    $("orn").classList.add("cheer");
    if (reduced()) { setTimeout(then, 300); return; }
    let last = 0;
    cells.forEach((el, i) => {
      const [r, c] = rc(i), d = (r + c) * 45;
      last = Math.max(last, d);
      setTimeout(() => el.classList.add(toyAt(i) ? "bob" : "pop"), d);
    });
    setTimeout(then, last + 500);
  }
  function showRibbon(t, isBest, first) {
    $("r-art").innerHTML = T.toyPicture(1) + T.toyPicture(2);
    const what = daily() ? "Daily bath" : `${SIZES[S.size]} · ${DIFFS[S.diff]}`;
    $("r-sub").innerHTML = `${what} · ${fmt(t)}` +
      (isBest ? `<br><span class="nb">${first ? "Your first bath here!" : "New best time!"}</span>` : `<br>Best ${fmt(S.best[bestKey()])}`) +
      (daily() && S.daily.streak > 1 ? ` · ${S.daily.streak}-day streak` : "");
    $("best").textContent = fmt(S.best[bestKey()]);
    $("best-pill").classList.toggle("new-best", isBest);
    $("next-btn").textContent = daily() ? "Play Endless" : "Next puzzle";
    $("ribbon").classList.add("show");
    setHint("All found! Every toy is safe and sound.");
    setTimeout(() => $("next-btn").focus({ preventScroll: true }), 300);
  }
  function hideRibbon() { $("ribbon").classList.remove("show"); $("orn").classList.remove("cheer"); }

  // ---------- buttons ----------
  $("modes").addEventListener("click", (e) => {
    const t = e.target.closest("[data-m]");
    if (!t || t.dataset.m === S.mode) return;
    persist(); S.mode = t.dataset.m; save(); loadGame(false);
  });
  $("sizes").addEventListener("click", (e) => { const t = e.target.closest("[data-s]"); if (t && t.dataset.s !== S.size) { persist(); S.size = t.dataset.s; save(); loadGame(false); } });
  $("diffs").addEventListener("click", (e) => { const t = e.target.closest("[data-d]"); if (t && t.dataset.d !== S.diff) { persist(); S.diff = t.dataset.d; save(); loadGame(false); } });
  $("undo-btn").addEventListener("click", undo);
  $("restart-btn").addEventListener("click", restart);
  $("hint-btn").addEventListener("click", hint);
  $("new-btn").addEventListener("click", () => { persist(); loadGame(true); });
  $("next-btn").addEventListener("click", () => {
    if (daily()) { S.mode = "endless"; save(); loadGame(false); } else loadGame(true);
  });
  $("admire-btn").addEventListener("click", () => { hideRibbon(); setHint("Lovely! Tap New puzzle when you're ready for another bath."); });

  // help pictures
  const mini = (kinds, cls = "") => `<span class="mini ${cls}">${kinds.map((k) => `<span class="mc${k === "w" ? " water" : k ? " toy" : ""}">${k ? T.piece(k) : ""}</span>`).join("")}</span>`;
  $("rule-1").innerHTML = `<span class="mini-num">2</span>` + mini(["c", "w", "w", "c"]);
  $("rule-2").innerHTML = mini(["c"]) + mini(["L", "MH", "R"]);
  $("rule-3").innerHTML = `<span class="mini grid2">${["c", "w", "w", "c"].map((k) => `<span class="mc${k === "w" ? " water" : " toy oops"}">${T.piece(k)}</span>`).join("")}</span>` + HOUSE_ICONS.svg("no");
  $("help-btn").addEventListener("click", () => $("help").showModal());
  $("settings-btn").addEventListener("click", () => { $("opt-sound").checked = S.opts.sound; $("opt-mistakes").checked = S.opts.mistakes; $("settings").showModal(); });
  $("opt-sound").addEventListener("change", (e) => { S.opts.sound = e.target.checked; save(); SND.set(S.opts.sound); if (S.opts.sound) SND.toy(); });
  $("opt-mistakes").addEventListener("change", (e) => { S.opts.mistakes = e.target.checked; save(); renderAll(); });

  // ---------- go ----------
  renderChrome();
  loadGame(false);
  if (!S.seenHelp) { S.seenHelp = true; save(); $("help").showModal(); }
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());
