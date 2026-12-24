// Lofty: an inequality Latin-square logic puzzle. Board, number pad, notes, hints, check, saving and the win.
(() => {
  "use strict";
  const HT = window.Heights, ART = window.ART, HI = window.HOUSE_ICONS;
  const SIZES = [4, 5, 6, 7], DIFFS = ["easy", "medium", "hard"];
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const LEVELS = 50;                       // numbered levels for each size and difficulty
  const KEY = "balloonheights:v1";
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = id => document.getElementById(id);
  document.title = `${ART.NAME} · ${ART.TAG}`;
  $("game-name").textContent = ART.NAME;
  $("game-tag").textContent = ART.TAG;

  // ---------- saved state ----------
  const blank = () => ({ cur: { n: 4, diff: "easy" }, mode: "levels", games: {}, best: {}, solved: {}, endless: {}, daily: {}, opts: { mistakes: true, sound: true }, seenHelp: false });
  let S;
  const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
  try { const raw = JSON.parse(localStorage.getItem(KEY)); S = Object.assign(blank(), isObj(raw) ? raw : {}); } catch { S = blank(); }
  for (const k of ["games", "best", "solved", "endless", "daily"]) if (!isObj(S[k])) S[k] = {};   // a damaged save can't stop the game
  if (!["levels", "daily", "endless"].includes(S.mode)) S.mode = "levels";
  S.opts = Object.assign({ mistakes: true, sound: true }, isObj(S.opts) ? S.opts : {});
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: play on without saving */ } };
  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  const key = (n, d) => n + "-" + d;
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const hash = str => { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // the day the Daily on screen belongs to. It is fixed when a game is loaded, so a Daily started before
  // midnight and finished after it is still saved under the day it was dealt for.
  let day = today();
  const gk = () => S.mode === "daily" ? `daily-${day}-${key(n, diff)}` : S.mode === "endless" ? `endless-${key(n, diff)}` : key(n, diff);
  const bestKey = () => (S.mode === "levels" ? "" : S.mode + "-") + key(n, diff);
  const dailyKey = () => day + "-" + key(n, diff);

  // ---------- making puzzles (in a worker when the browser has one) ----------
  let worker = null, jobId = 0, useWorker = true;
  let waiting = {};
  function newWorker() {
    try { worker = new Worker("js/worker.js?v=20261221a"); worker.onmessage = e => { const f = waiting[e.data.id]; delete waiting[e.data.id]; if (f) f(e.data.puz); }; worker.onerror = () => { worker = null; useWorker = false; }; }
    catch { worker = null; useWorker = false; }
  }
  newWorker();
  function make(nn, dd, seed) {
    // a puzzle still being made for an earlier pick is no longer wanted: start a fresh helper instead of waiting
    if (worker && Object.keys(waiting).length) { worker.terminate(); waiting = {}; newWorker(); }
    return new Promise(res => {
      if (worker && useWorker) { const id = ++jobId; waiting[id] = res; worker.postMessage({ id, n: nn, diff: dd, seed }); }
      else setTimeout(() => res(HT.generate(nn, dd, seed)), 30);
    });
  }

  // ---------- the current game ----------
  let n = 4, diff = "easy", idx = 0, seed = 0, puz = null, grid = [], notes = [], hist = [], elapsed = 0, done = false, hints = 0;
  let pick = -1, notesMode = false, celebrating = false, loadTicket = 0;
  let cells = [], hEls = [], vEls = [], offTimer = 0;

  async function loadGame(nn, dd, fresh) {
    n = nn; diff = dd; S.cur = { n, diff };
    day = today();
    const ticket = ++loadTicket;
    // a saved game is only used when it's whole (a damaged one is set aside and a fresh sky made)
    const N = nn * nn, arr = (v, len) => Array.isArray(v) && v.length === len;
    const whole = g => isObj(g) && isObj(g.puz) && g.puz.n === nn && arr(g.puz.givens, N) && arr(g.puz.sol, N) &&
      arr(g.puz.hs, nn * (nn - 1)) && arr(g.puz.vs, nn * (nn - 1)) && arr(g.grid, N) && (g.done || arr(g.notes, N));
    let saved = whole(S.games[gk()]) ? S.games[gk()] : null;
    // a Daily filed under the wrong day (one finished after midnight used to land on the next day) is set
    // aside, so today's can be played
    if (S.mode === "daily" && saved && Number.isInteger(saved.seed) && saved.seed !== hash(`daily-${day}-${n}-${diff}`)) { saved = null; delete S.games[gk()]; delete S.daily[dailyKey()]; }
    hideRibbon(); SND.hush();
    if (!fresh && saved && !saved.done && saved.puz && saved.puz.n === n) {
      ({ idx, seed, puz } = saved); if (!Number.isInteger(idx)) idx = 0; grid = saved.grid.slice(); notes = saved.notes.slice(); hist = Array.isArray(saved.hist) ? saved.hist : []; elapsed = saved.time || 0; hints = saved.hints || 0; done = false;
    } else {
      if (S.mode === "levels") { idx = typeof fresh === "number" ? fresh : nextUnsolved(saved && saved.done && Number.isInteger(saved.idx) ? saved.idx : -1); seed = hash(`balloon-${n}-${diff}-${idx}`); }
      else if (S.mode === "daily") { idx = 0; seed = hash(`daily-${day}-${n}-${diff}`); }
      else { idx = 0; seed = (Math.random() * 4294967296) >>> 0; }
      // a solved daily stays solved for the day: show it finished
      if (S.mode === "daily" && saved && saved.done && !fresh) { ({ puz } = saved); grid = saved.grid.slice(); notes = grid.map(() => 0); hist = []; elapsed = saved.time || 0; hints = saved.hints || 0; done = true; }
      else {
        $("board-wrap").classList.add("busy");
        renderChrome();
        const p = await make(n, diff, seed);
        if (ticket !== loadTicket) return;           // they picked something else while it was made
        $("board-wrap").classList.remove("busy");
        puz = p; grid = puz.givens.slice(); notes = grid.map(() => 0); hist = []; elapsed = 0; hints = 0; done = false;
      }
    }
    pick = -1; celebrating = false;
    persist();
    buildBoard();
    renderAll();
    renderChrome();
    startTimer();
    if (done) { $("board").classList.add("won"); setHint("Today's sky is all flown. Come back tomorrow for a new one, or try Levels or Endless.", true); }
    else setHint(TIPS[0]);
  }

  function nextUnsolved(after) {
    const solved = new Set(S.solved[key(n, diff)] || []);
    for (let s = 1; s <= LEVELS; s++) { const i = (after + s + LEVELS) % LEVELS; if (!solved.has(i)) return i; }
    return (after + 1 + LEVELS) % LEVELS;
  }

  function persist() {
    if (!puz) return;
    S.games[gk()] = { idx, seed, puz, grid, notes, hist: hist.slice(-200), time: Math.round(elapsed), hints, done };
    // keep only today's daily games
    for (const k of Object.keys(S.games)) if (k.startsWith("daily-") && !k.startsWith(`daily-${day}`)) delete S.games[k];
    save();
  }

  // ---------- timer ----------
  let timerId = 0, tickStart = 0;
  function startTimer() { clearInterval(timerId); tickStart = performance.now(); timerId = setInterval(tick, 250); showTime(); }
  function tick() {
    if (done || document.hidden || !puz) { tickStart = performance.now(); return; }
    const now = performance.now(); elapsed += now - tickStart; tickStart = now; showTime();
  }
  const fmt = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(ss).padStart(2, "0"); };
  function showTime() { $("time").textContent = fmt(elapsed); }
  document.addEventListener("visibilitychange", () => { tickStart = performance.now(); if (document.hidden) persist(); });
  window.addEventListener("pagehide", persist);
  setInterval(() => { if (!done && puz) persist(); }, 5000);

  // ---------- board ----------
  // A (2n-1) x (2n-1) grid: squares on the odd tracks, arrow strips between them.
  function buildBoard() {
    const b = $("board");
    b.className = "board";
    const tracks = `repeat(${n - 1}, var(--cell) var(--sg)) var(--cell)`;
    b.style.gridTemplateColumns = tracks;
    b.style.gridTemplateRows = tracks;
    b.innerHTML = `<div class="frame" aria-hidden="true"></div>`;
    cells = []; hEls = []; vEls = []; sigCache.clear();
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const i = r * n + c, el = document.createElement("button");
      el.className = "cell"; el.dataset.i = i; el.tabIndex = -1;
      el.setAttribute("role", "gridcell");
      el.style.gridArea = `${2 * r + 1} / ${2 * c + 1}`;
      cells[i] = el; b.appendChild(el);
    }
    for (let r = 0; r < n; r++) for (let c = 0; c < n - 1; c++) {
      const k = r * (n - 1) + c, s = puz.hs[k];
      if (!s) continue;
      const el = document.createElement("div"); el.className = "sg h"; el.style.gridArea = `${2 * r + 1} / ${2 * c + 2}`;
      hEls[k] = el; b.appendChild(el);
    }
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n; c++) {
      const k = r * n + c, s = puz.vs[k];
      if (!s) continue;
      const el = document.createElement("div"); el.className = "sg v"; el.style.gridArea = `${2 * r + 2} / ${2 * c + 1}`;
      vEls[k] = el; b.appendChild(el);
    }
    cells[0].tabIndex = 0;
    buildPad();
    fitBoard();
  }

  function fitBoard() {
    if (!cells.length) return;
    const wrap = $("board-wrap");
    const w = wrap.clientWidth - 20, h = wrap.clientHeight - 20;
    const SG = n >= 6 ? 0.3 : 0.36;                                   // an arrow strip is about a third of a square
    const cap = matchMedia("(min-width: 700px) and (min-height: 700px)").matches ? 180 : 70;   // iPad: the sky fills the screen
    const cell = Math.floor(Math.max(22, Math.min(cap, Math.min(w, h) / (n + (n - 1) * SG))));
    document.documentElement.style.setProperty("--cell", cell + "px");
    document.documentElement.style.setProperty("--sg", Math.round(cell * SG) + "px");
  }
  window.addEventListener("resize", fitBoard);
  window.addEventListener("load", fitBoard);
  if (document.fonts) document.fonts.ready.then(fitBoard);

  // every arrow as { el, a, b, hiCell, loCell, dir }
  function arrows() {
    const out = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n - 1; c++) {
      const k = r * (n - 1) + c, s = puz.hs[k]; if (!s) continue;
      const a = r * n + c, b = a + 1;
      out.push({ el: hEls[k], hi: s > 0 ? a : b, lo: s > 0 ? b : a, dir: s > 0 ? "left" : "right" });
    }
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n; c++) {
      const k = r * n + c, s = puz.vs[k]; if (!s) continue;
      const a = r * n + c, b = a + n;
      out.push({ el: vEls[k], hi: s > 0 ? a : b, lo: s > 0 ? b : a, dir: s > 0 ? "up" : "down" });
    }
    return out;
  }
  const broken = ar => grid[ar.hi] && grid[ar.lo] && grid[ar.hi] <= grid[ar.lo];

  // slips: the same height twice in a line, or both ends of an arrow filled the wrong way round
  function clashes() {
    const bad = new Set();
    for (let a = 0; a < n; a++) for (let b1 = 0; b1 < n; b1++) for (let b2 = b1 + 1; b2 < n; b2++) {
      const r1 = a * n + b1, r2 = a * n + b2, c1 = b1 * n + a, c2 = b2 * n + a;
      if (grid[r1] && grid[r1] === grid[r2]) { bad.add(r1); bad.add(r2); }
      if (grid[c1] && grid[c1] === grid[c2]) { bad.add(c1); bad.add(c2); }
    }
    for (const ar of arrows()) if (broken(ar)) { bad.add(ar.hi); bad.add(ar.lo); }
    return bad;
  }

  const sigCache = new Map();
  function renderAll() {
    const bad = S.opts.mistakes ? clashes() : new Set();
    const pr = pick >= 0 ? Math.floor(pick / n) : -1, pc = pick >= 0 ? pick % n : -1, pv = pick >= 0 ? grid[pick] : 0;
    for (let i = 0; i < n * n; i++) {
      const c = cells[i], v = grid[i], given = !!puz.givens[i];
      const sig = v + ":" + notes[i] + ":" + n;
      if (c.dataset.sig !== sig) {
        if (v) c.innerHTML = ART.balloon(v, n);
        else if (notes[i]) {
          let h = `<span class="notes${n === 4 ? " n4" : n === 7 ? " n7" : ""}">`;
          for (let d = 1; d <= n; d++) h += `<span>${notes[i] & (1 << d) ? d : ""}</span>`;
          c.innerHTML = h + "</span>";
        } else c.innerHTML = "";
        c.dataset.sig = sig;
      }
      const r = Math.floor(i / n), col = i % n;
      c.classList.toggle("given", given);
      c.classList.toggle("mine", !!v && !given);                 // a balloon the player put up: tap or drag it
      c.classList.toggle("pick", i === pick);
      c.classList.toggle("line", i !== pick && (r === pr || col === pc));
      c.classList.toggle("same", i !== pick && !!pv && v === pv);
      c.classList.toggle("err", bad.has(i));
      c.setAttribute("aria-label", `Row ${r + 1}, column ${col + 1}: ${v ? `balloon at height ${v}` : "empty"}${given ? ", already flying at the start" : ""}${bad.has(i) ? ", a slip" : ""}`);
    }
    for (const ar of arrows()) {
      const st = S.opts.mistakes && broken(ar) ? "bad" : "";
      const sig = ar.dir + st;
      if (sigCache.get(ar.el) !== sig) {
        ar.el.innerHTML = ART.arrow(ar.dir, st);
        sigCache.set(ar.el, sig);
      }
    }
    renderPad();
    $("undo-btn").disabled = !hist.length || done;
    $("hint-btn").disabled = done;
    $("check-btn").disabled = done;
    $("restart-btn").disabled = done || grid.every((v, i) => v === puz.givens[i]) && notes.every(x => !x);
  }

  // ---------- number pad ----------
  function buildPad() {
    let h = "";
    for (let d = 1; d <= n; d++) h += `<button class="key" data-d="${d}" aria-label="Height ${d}">${ART.key(d)}<span class="k">${d}</span></button>`;
    h += `<button class="key tool" id="notes-key" aria-pressed="false" aria-label="Notes">${HI.svg("pencil")}<span class="k">Notes</span></button>`;
    h += `<button class="key tool" data-d="0" aria-label="Clear the square">${HI.svg("close")}<span class="k">Clear</span></button>`;
    $("pad").innerHTML = h;
  }
  function renderPad() {
    const count = new Array(n + 1).fill(0);
    grid.forEach(v => { if (v) count[v]++; });
    const clean = !clashes().size;
    $("pad").querySelectorAll(".key[data-d]").forEach(k => {
      const d = +k.dataset.d;
      if (!d) return;
      k.classList.toggle("done", count[d] === n && clean);
      k.classList.toggle("cur", pick >= 0 && grid[pick] === d);
    });
    const nk = $("notes-key");
    nk.classList.toggle("on", notesMode); nk.setAttribute("aria-pressed", notesMode);
    $("pad").classList.toggle("notes-on", notesMode);
  }

  // ---------- moves ----------
  const snap = () => [grid.slice(), notes.slice()];
  function clearOff() { clearTimeout(offTimer); cells.forEach(c => c.classList.remove("off")); }
  function enter(d) {
    if (done || celebrating || !puz) return;
    if (pick < 0) { setHint("Tap a square in the sky first, then pick a height.", true); return; }
    if (puz.givens[pick]) { nudge(cells[pick]); setHint("That balloon was flying from the start, so it stays.", true); return; }
    const i = pick;
    clearOff();
    if (notesMode && d) {
      if (grid[i]) { nudge(cells[i]); return; }
      hist.push(snap());
      notes[i] ^= 1 << d;
      SND.pencil(); SND.buzz("select");
    } else {
      const v = d && grid[i] === d ? 0 : d;          // the same height again takes it off
      if (v === grid[i] && !notes[i]) return;
      hist.push(snap());
      const before = clashes().size, linesBefore = goodLines();
      grid[i] = v; notes[i] = 0;
      if (v) {
        // tidy notes: that height can't go anywhere else in this row or column
        const r = Math.floor(i / n), c = i % n;
        for (let t = 0; t < n; t++) { notes[r * n + t] &= ~(1 << v); notes[t * n + c] &= ~(1 << v); }
        SND.place(v);
        if (!reduced()) { const el = cells[i]; el.classList.remove("placed"); void el.offsetWidth; el.classList.add("placed"); }
      } else { SND.erase(); SND.buzz("select"); }
      renderAll();
      if (S.opts.mistakes && clashes().size > before) { SND.boop(); setHint(slipWhy(i), true); }
      else if (goodLines() > linesBefore && !full()) { SND.happy(); SND.buzz("light", 0.05); }   // a row or column done
      persist();
      checkWin();
      return;
    }
    renderAll(); persist();
  }
  const full = () => grid.every(v => v);
  // how many rows and columns are complete with no slips
  function goodLines() {
    const bad = clashes();
    let g = 0;
    for (let a = 0; a < n; a++) {
      let rowOk = true, colOk = true;
      for (let t = 0; t < n; t++) { const ri = a * n + t, ci = t * n + a; if (!grid[ri] || bad.has(ri)) rowOk = false; if (!grid[ci] || bad.has(ci)) colOk = false; }
      g += rowOk + colOk;
    }
    return g;
  }
  function slipWhy(i) {
    for (const ar of arrows()) if ((ar.hi === i || ar.lo === i) && broken(ar)) return "That wind gust blows toward the balloon that should fly higher. Try another height here.";
    return "Two balloons at the same height in one line. Each row and column has one of each height.";
  }

  function undo() {
    if (done || celebrating || !hist.length) return;
    clearOff();
    [grid, notes] = hist.pop();
    SND.tick(); SND.buzz("light"); renderAll(); persist();
  }
  function restart() {
    if (done || celebrating) return;
    clearOff();
    hist.push(snap());
    grid = puz.givens.slice(); notes = grid.map(() => 0);
    SND.erase(); SND.buzz("light"); renderAll(); persist();
    setHint("A clear sky. Take your time.");
  }

  // Check: gently rings any balloon at the wrong height. Nothing is taken away and nothing is counted.
  function check() {
    if (done || celebrating) return;
    clearOff();
    const placed = grid.filter((v, i) => v && !puz.givens[i]).length;
    if (!placed) { setHint("Nothing to check yet. Put a balloon up first.", true); SND.tick(); return; }
    const wrong = [];
    grid.forEach((v, i) => { if (v && !puz.givens[i] && v !== puz.sol[i]) wrong.push(i); });
    if (!wrong.length) { SND.check(); setHint(`All ${placed} ${placed === 1 ? "balloon you've put up is" : "balloons you've put up are"} at the right height. Lovely flying!`, true); return; }
    wrong.forEach(i => cells[i].classList.add("off"));
    SND.boop();
    setHint(wrong.length === 1 ? "One balloon is at a different height in the finished sky. It's ringed in orange: change it whenever you like."
      : `${wrong.length} balloons are at different heights in the finished sky. They're ringed in orange: change them whenever you like.`, true);
    offTimer = setTimeout(clearOff, 6000);
  }

  // Hint: first point out a balloon at the wrong height, otherwise set out the next one logic can place, and say why.
  function hint() {
    if (done || celebrating) return;
    clearOff();
    const wrong = grid.findIndex((v, i) => v && !puz.givens[i] && v !== puz.sol[i]);
    if (wrong >= 0) {
      select(wrong);
      cells[wrong].classList.add("off");
      setHint("This balloon is at a different height in the finished sky. Try clearing it, then look at its row, column and wind gusts again.", true);
      SND.boop();
      return;
    }
    const step = HT.nextStep(puz, grid);
    let i, v, why;
    if (step) {
      ({ i, v } = step);
      const near = arrows().some(ar => ar.hi === i || ar.lo === i);
      const base = step.kind === "hidden"
        ? `Height ${v} has only this one place left in its ${step.line}.`
        : `Its row${near ? ", column and wind gusts" : " and column"} leave only height ${v} for this square.`;
      why = step.level === 3 ? `A tricky one: trying other heights nearby soon gets stuck. ${base}`
        : step.level === 2 ? `Look for a pair: two squares in a line that can only hold the same two heights keep them to themselves. ${base}`
        : base;
    } else {
      // should never happen: every puzzle here is solved by logic. Just set out a balloon.
      i = grid.findIndex(x => !x); v = puz.sol[i];
      why = `Here's one to get you going: height ${v} flies here.`;
    }
    if (i < 0) return;
    hist.push(snap());
    hints++;
    grid[i] = v; notes[i] = 0;
    const r = Math.floor(i / n), c = i % n;
    for (let t = 0; t < n; t++) { notes[r * n + t] &= ~(1 << v); notes[t * n + c] &= ~(1 << v); }
    select(i);
    SND.place(v);
    if (!reduced()) { const el = cells[i]; el.classList.remove("hinted", "placed"); void el.offsetWidth; el.classList.add("hinted", "placed"); }
    setHint(why, true, 9000);
    persist();
    checkWin();
  }

  function select(i) {
    pick = i;
    cells.forEach((c, j) => { c.tabIndex = j === i ? 0 : -1; });
    renderAll();
  }
  function nudge(c) { if (reduced() || !c) return; c.classList.remove("nudge"); void c.offsetWidth; c.classList.add("nudge"); }

  // ---------- input ----------
  $("board").addEventListener("click", e => {
    const c = e.target.closest(".cell");
    if (!c || done || celebrating) return;
    if (boardDropped) { boardDropped = false; return; }        // that press was a drag on the board, already handled
    const i = +c.dataset.i;
    select(i);
    // Tapping a balloon you put up takes it down (Undo brings it back); the square stays picked for a new height.
    // Only for a real tap or click: Enter or Space on a focused square still just picks it.
    if (e.detail > 0 && grid[i] && !puz.givens[i]) { enter(0); return; }
    SND.tick(); SND.buzz("select");
  });
  $("pad").addEventListener("click", e => {
    const k = e.target.closest(".key");
    if (!k) return;
    if (dragJustDropped) { dragJustDropped = false; return; }    // that press was a drag, already handled
    if (k.id === "notes-key") { toggleNotes(); return; }
    enter(+k.dataset.d);
  });
  // Drag a balloon from the tray straight onto a square (tapping still works as before).
  // The drag starts once the finger or mouse moves a little; the square under it lights up.
  let drag = null, dragJustDropped = false;
  function cellAt(x, y) {
    const el = document.elementFromPoint(x, y), c = el && el.closest && el.closest(".cell");
    return c && !puz.givens[+c.dataset.i] ? c : null;
  }
  function endDrag() {
    if (!drag) return;
    if (drag.ghost) drag.ghost.remove();
    if (drag.over) drag.over.classList.remove("drop");
    drag = null;
  }
  $("pad").addEventListener("pointerdown", e => {
    // something we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if ((drag || bdrag) && (e.pointerId === (drag || bdrag).id || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
    const k = e.target.closest(".key[data-d]");
    if (!k || !+k.dataset.d || done || celebrating || !puz || e.button > 0) return;
    drag = { d: +k.dataset.d, x: e.clientX, y: e.clientY, ghost: null, over: null, id: e.pointerId, key: k };
  });
  window.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      drag.ghost = document.createElement("div");
      drag.ghost.className = "drag-ghost";
      drag.ghost.innerHTML = ART.key(drag.d);
      document.body.appendChild(drag.ghost);
      SND.tick();
    }
    drag.ghost.style.left = e.clientX + "px"; drag.ghost.style.top = e.clientY + "px";
    const c = cellAt(e.clientX, e.clientY);
    if (c !== drag.over) { if (drag.over) drag.over.classList.remove("drop"); if (c) c.classList.add("drop"); drag.over = c; }
  });
  window.addEventListener("pointerup", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const { ghost, over, d } = drag;
    endDrag();
    if (!ghost) return;                              // just a tap: the click handler places it
    dragJustDropped = true; setTimeout(() => { dragJustDropped = false; }, 400);
    if (!over) return;
    const i = +over.dataset.i;
    select(i);
    if (grid[i] !== d || notesMode) enter(d);
  });
  window.addEventListener("pointercancel", endDrag);

  // Drag a balloon you put up to another square: onto an empty square it moves there, onto another of your
  // balloons the two swap. Balloons that were up from the start stay put. A tap (moving less than 8px) is
  // never a drag: it takes the balloon down instead (see the click handler above).
  let bdrag = null, boardDropped = false;
  function endBoardDrag() {
    if (!bdrag) return;
    if (bdrag.ghost) bdrag.ghost.remove();
    if (bdrag.over) bdrag.over.classList.remove("drop");
    bdrag.from.classList.remove("lifting");
    bdrag = null;
  }
  function moveBalloon(a, b) {
    clearOff();
    hist.push(snap());
    const before = clashes().size, linesBefore = goodLines();
    const va = grid[a], vb = grid[b];
    grid[b] = va; grid[a] = vb; notes[a] = 0; notes[b] = 0;
    const tidy = (i, v) => { const r = Math.floor(i / n), c = i % n; for (let t = 0; t < n; t++) { notes[r * n + t] &= ~(1 << v); notes[t * n + c] &= ~(1 << v); } };
    tidy(b, va); if (vb) tidy(a, vb);
    select(b);
    SND.place(va);
    if (!reduced()) for (const i of vb ? [a, b] : [b]) { const el = cells[i]; el.classList.remove("placed"); void el.offsetWidth; el.classList.add("placed"); }
    if (S.opts.mistakes && clashes().size > before) { SND.boop(); setHint(slipWhy(b), true); }
    else if (goodLines() > linesBefore && !full()) { SND.happy(); SND.buzz("light", 0.05); }
    persist();
    checkWin();
  }
  $("board").addEventListener("pointerdown", e => {
    // something we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if ((drag || bdrag) && (e.pointerId === (drag || bdrag).id || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
    const c = e.target.closest(".cell");
    if (!c || done || celebrating || !puz || e.button > 0) return;
    const i = +c.dataset.i;
    if (!grid[i] || puz.givens[i]) return;
    bdrag = { i, v: grid[i], from: c, x: e.clientX, y: e.clientY, ghost: null, over: null, id: e.pointerId };
  });
  window.addEventListener("pointermove", e => {
    if (!bdrag || e.pointerId !== bdrag.id) return;
    if (!bdrag.ghost) {
      if (Math.hypot(e.clientX - bdrag.x, e.clientY - bdrag.y) < 8) return;
      bdrag.ghost = document.createElement("div");
      bdrag.ghost.className = "drag-ghost";
      bdrag.ghost.innerHTML = ART.key(bdrag.v);
      document.body.appendChild(bdrag.ghost);
      bdrag.from.classList.add("lifting");
      SND.tick();
    }
    bdrag.ghost.style.left = e.clientX + "px"; bdrag.ghost.style.top = e.clientY + "px";
    let c = cellAt(e.clientX, e.clientY);
    if (c === bdrag.from) c = null;
    if (c !== bdrag.over) { if (bdrag.over) bdrag.over.classList.remove("drop"); if (c) c.classList.add("drop"); bdrag.over = c; }
  });
  window.addEventListener("pointerup", e => {
    if (!bdrag || e.pointerId !== bdrag.id) return;
    const { ghost, over, i } = bdrag;
    endBoardDrag();
    if (!ghost) return;                              // just a tap: the click handler takes it down
    boardDropped = true; setTimeout(() => { boardDropped = false; }, 400);
    if (!over) { SND.tick(); return; }               // let go off the sky or back home: it stays where it was
    moveBalloon(i, +over.dataset.i);
  });
  window.addEventListener("pointercancel", endBoardDrag);
  function dropStale() { endDrag(); endBoardDrag(); }   // the balloon goes back where it came from
  // safety net: some phones (in the app) now and then never say the finger lifted, and the balloon stayed floating in the air.
  // With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener("touchend", e => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", e => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());

  function toggleNotes() {
    notesMode = !notesMode; SND.pencil(); renderPad();
    setHint(notesMode ? "Notes on: tap heights to jot them in the square. Tap Notes again to put balloons up." : "Notes off: heights put balloons up again.");
  }
  document.addEventListener("keydown", e => {
    if (e.target.closest && e.target.closest("dialog")) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); undo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || !puz || done) return;
    const k = e.key;
    const moves = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    if (moves[k]) {
      e.preventDefault();
      const cur = pick < 0 ? 0 : pick, r = Math.floor(cur / n), c = cur % n;
      const nr = Math.min(n - 1, Math.max(0, r + moves[k][0])), nc = Math.min(n - 1, Math.max(0, c + moves[k][1]));
      select(pick < 0 ? 0 : nr * n + nc); cells[pick].focus({ preventScroll: true });
      return;
    }
    if (/^[1-9]$/.test(k) && +k <= n) { e.preventDefault(); if (pick < 0) select(0); enter(+k); }
    else if (k === "Backspace" || k === "Delete" || k === "0") { e.preventDefault(); enter(0); }
    else if (k === "n" || k === "N") toggleNotes();
  });

  // ---------- hint line ----------
  const TIPS = [
    "Tap a square, then a height below. Each wind gust blows toward the higher balloon.",
    "A balloon with a gust blowing away from it can't be the highest one.",
    "A balloon that a gust blows toward can't be at height 1.",
    "Follow a chain of gusts: three in a row means the last balloon is at least 3 high.",
  ];
  let tipTimer = 0, tipIdx = 0;
  function setHint(t, kind, ms = 6000) {
    const h = $("hint"); h.textContent = t; h.classList.toggle("kind", !!kind);
    clearTimeout(tipTimer);
    if (kind) tipTimer = setTimeout(() => { if (!done) setHint(TIPS[1 + (tipIdx++ % 3)]); }, ms);
  }

  // ---------- win ----------
  function checkWin() {
    if (!full() || clashes().size) return;
    for (let i = 0; i < n * n; i++) if (puz.givens[i] && grid[i] !== puz.givens[i]) return;
    done = true;
    clearInterval(timerId);
    clearOff();
    const bk = bestKey(), prev = S.best[bk], t = Math.round(elapsed), isBest = !prev || t < prev;
    if (isBest) S.best[bk] = t;
    if (S.mode === "endless") S.endless[key(n, diff)] = (S.endless[key(n, diff)] || 0) + 1;
    else if (S.mode === "levels") S.solved[key(n, diff)] = [...new Set([...(S.solved[key(n, diff)] || []), idx])];
    else S.daily[dailyKey()] = true;
    pick = -1;
    persist();
    celebrate(() => showRibbon(t, isBest, !prev));
  }

  function celebrate(then) {
    celebrating = true;
    $("board").classList.add("won");
    renderAll();
    $("mascot").classList.add("cheer"); $("host").classList.add("cheer");
    SND.win();
    // if another puzzle is opened before the card is due, its card must not show up over the new puzzle
    const ticket = loadTicket, thenHere = () => { if (ticket === loadTicket) then(); };
    if (reduced()) { celebrating = false; setTimeout(thenHere, 200); return; }
    // every balloon lifts, in a wave from the bottom-left corner up to the top-right
    // the wave crosses every size in the same time (as on 4x4), so the card always comes at 1.26 s
    const STEP = 420 / Math.max(1, 2 * n - 2);
    cells.forEach((c, i) => {
      const r = Math.floor(i / n), col = i % n;
      setTimeout(() => { c.classList.remove("lift"); void c.offsetWidth; c.classList.add("lift"); }, ((n - 1 - r) + col) * STEP);
    });
    storm();
    setTimeout(() => { if (ticket === loadTicket) celebrating = false; thenHere(); }, 1260);
  }
  // The win: dozens of patterned balloons rise from the bottom, for about four seconds. A tap clears them.
  function storm() {
    const box = document.createElement("div"); box.className = "storm"; box.setAttribute("aria-hidden", "true");
    const W = innerWidth, count = Math.round(Math.min(46, Math.max(26, W / 22)));
    for (let s = 0; s < count; s++) {
      const i = document.createElement("i"), size = 34 + Math.random() * 62;
      i.innerHTML = ART.fancy(s + Math.random() * 1000);
      i.style.width = size + "px"; i.style.height = size * 38 / 28 + "px";
      i.style.left = (s / count * 104 - 4 + Math.random() * 4) + "%";
      i.style.setProperty("--t", (2.3 + Math.random() * 1.1 - size / 200).toFixed(2) + "s");
      i.style.setProperty("--d", (Math.random() * 1.3).toFixed(2) + "s");
      i.style.setProperty("--s", (4 + Math.random() * 10).toFixed(0) + "px");
      i.style.zIndex = Math.round(size);
      box.appendChild(i);
    }
    const end = () => { if (!box.isConnected) return; box.classList.add("go"); setTimeout(() => box.remove(), 320); };
    box.addEventListener("pointerdown", end);
    document.body.appendChild(box);
    daisyRide(box);
    setTimeout(end, 4300);
  }
  // Daisy rides up through the storm in her own balloon basket, big and clearly the star (in front of the storm's
  // balloons, behind the card): she rises from below the screen, sways, waves a paw over the rim and floats off the top.
  function daisyRide(box) {
    const O = "#7a4e32", W = Math.min(innerWidth >= 700 && innerHeight >= 700 ? 330 : 230, innerWidth * 0.6), H = W * 270 / 156;
    const d = document.createElement("div");
    d.className = "host cheer";
    d.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:500;pointer-events:none`;
    // a paw that waves over the basket's rim (in the host's own units: rim at y 132, basket x 20 to 80)
    const paw = `<g transform="translate(66 128)"><g class="wv"><path d="M0 4 C-1 -4 2 -12 7 -13 C12 -14 14 -8 12 -1 Z" fill="#f8e5d8" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M5 -12 V-8 M9 -12 V-8" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/></g></g>`;
    d.innerHTML = ART.host().replace('<rect x="20" y="132"', paw + '<rect x="20" y="132"');
    const svg = d.querySelector("svg"), wv = d.querySelector(".wv");
    if (!svg || !wv) return;
    svg.style.cssText = "width:100%;height:100%;overflow:visible;display:block";
    box.appendChild(d);
    const t0 = performance.now() + 150, DUR = 4100, x0 = innerWidth * 0.5 - W * 0.5;
    const step = (now) => {
      if (!d.isConnected) return;
      const t = Math.max(0, now - t0), u = Math.min(1, t / DUR);
      const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const y = innerHeight + 10 - e * (innerHeight + H + 30);
      const x = x0 + Math.sin(t / 900) * 22 + u * 30, tilt = Math.sin(t / 700) * 4;
      d.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
      wv.setAttribute("transform", `rotate(${(Math.sin(t / 140) * 22).toFixed(1)} 4 2)`);
      if (u < 1) requestAnimationFrame(step); else d.remove();
    };
    requestAnimationFrame(step);
  }
  function streamers() {
    const box = document.createElement("div"); box.className = "streamers";
    const cols = ART.ENV.slice(1);
    for (let s = 0; s < 40; s++) {
      const i = document.createElement("i");
      i.style.left = Math.random() * 100 + "%";
      i.style.background = cols[s % cols.length];
      i.style.animationDuration = 1.6 + Math.random() * 1.4 + "s";
      i.style.animationDelay = Math.random() * .6 + "s";
      i.style.setProperty("--spin", (Math.random() * 720 - 360) + "deg");
      box.appendChild(i);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3800);
  }

  function showRibbon(t, isBest, first) {
    $("r-art").innerHTML = ART.win();
    const what = S.mode === "daily" ? "Today's sky" : S.mode === "endless" ? `Endless ${S.endless[key(n, diff)]}` : `Level ${idx + 1}`;
    $("r-sub").innerHTML = `${what} · ${n}×${n} ${DIFF_NAME[diff]} · ${fmt(t)}${hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : ""}` +
      (isBest ? `<br><span class="nb">${first ? "First flight!" : "New best time!"}</span>` : `<br>Best ${fmt(S.best[bestKey()])}`);
    renderChrome();
    $("best-pill").classList.toggle("new-best", isBest);
    $("next-btn").textContent = S.mode === "daily" ? "Try Endless" : "Next puzzle";
    $("back-btn").textContent = $("next-btn").textContent;
    $("ribbon").classList.add("show");
    SND.buzz("success");   // the very end of the win: the card comes up
    $("back-btn").classList.remove("show");
    setHint("Every balloon is flying at just the right height. Lovely!");
    setTimeout(() => $("next-btn").focus({ preventScroll: true }), 300);
  }
  // the win card sits centred over the board, wherever the board is on this screen
  // (kept inside the screen, so on a short landscape phone its buttons can't end up below the edge)
  function centreRibbon() {
    const r = $("board-wrap").getBoundingClientRect(), el = $("ribbon"), rb = el.style;
    const fit = (v, half, max) => Math.max(half + 8, Math.min(max - half - 8, v));
    rb.setProperty("--rx", fit(r.left + r.width / 2, el.offsetWidth / 2, innerWidth) + "px");
    rb.setProperty("--ry", fit(r.top + r.height / 2, el.offsetHeight / 2, innerHeight) + "px");
  }
  window.addEventListener("resize", centreRibbon);
  window.addEventListener("scroll", () => { if ($("ribbon").classList.contains("show")) centreRibbon(); }, { passive: true });
  new MutationObserver(centreRibbon).observe($("ribbon"), { attributes: true, attributeFilter: ["class"] });
  function hideRibbon() { $("ribbon").classList.remove("show"); $("back-btn").classList.remove("show"); $("mascot").classList.remove("cheer"); $("host").classList.remove("cheer"); }
  function next() {
    hideRibbon();
    if (S.mode === "daily") { S.mode = "endless"; renderChrome(); }
    loadGame(n, diff, S.mode === "levels" ? nextUnsolved(idx) : true);
  }

  // ---------- chrome ----------
  function renderChrome() {
    $("sizes").innerHTML = SIZES.map(s => `<button class="tab ${s === n ? "active" : ""}" data-n="${s}" aria-pressed="${s === n}">${s}×${s}</button>`).join("");
    $("diffs").innerHTML = DIFFS.map(d => `<button class="tab ${d === diff ? "active" : ""}" data-d="${d}" aria-pressed="${d === diff}">${DIFF_NAME[d]}</button>`).join("");
    const solved = (S.solved[key(n, diff)] || []).length;
    $("modes").innerHTML = [
      ["levels", HI.svg("levels") + "Levels", `${solved} of ${LEVELS} flown`],
      ["daily", HI.svg("daily") + "Daily", S.daily[dailyKey()] ? "Today's is flown" : "Today's sky"],
      ["endless", HI.svg("endless") + "Endless", "A fresh sky each time"],
    ].map(([m, t, ds]) => `<button class="pm-card${m === S.mode ? " on" : ""}" role="radio" data-m="${m}" aria-checked="${m === S.mode}"><span class="nm">${t}</span><span class="ds">${ds}</span></button>`).join("");
    const best = S.best[bestKey()];
    $("best").textContent = best ? fmt(best) : "–";
    $("best-pill").classList.remove("new-best");
    $("num").innerHTML = S.mode === "daily" ? `${HI.svg("daily")} ${new Date().toLocaleDateString(undefined, { day: "numeric", month: "short" })}`
      : S.mode === "endless" ? `${HI.svg("endless")} ${(S.endless[key(n, diff)] || 0) + (done ? 0 : 1)}` : `Level ${idx + 1}`;
    $("new-btn").hidden = S.mode === "daily";
    soundIcon();
  }
  function soundIcon() {
    const b = $("sound-btn");
    b.innerHTML = HI.svg(S.opts.sound ? "sound" : "sound-off");
    b.setAttribute("aria-label", S.opts.sound ? "Sound on" : "Sound off");
    b.title = S.opts.sound ? "Sound on" : "Sound off";
  }
  function setSound(on) { S.opts.sound = on; save(); SND.set(on); if (on) SND.happy(); soundIcon(); }

  $("sizes").addEventListener("click", e => { const t = e.target.closest("[data-n]"); if (t && +t.dataset.n !== n) { persist(); loadGame(+t.dataset.n, diff); } });
  $("diffs").addEventListener("click", e => { const t = e.target.closest("[data-d]"); if (t && t.dataset.d !== diff) { persist(); loadGame(n, t.dataset.d); } });
  $("modes").addEventListener("click", e => { const t = e.target.closest("[data-m]"); if (t && t.dataset.m !== S.mode) { persist(); S.mode = t.dataset.m; loadGame(n, diff); } });
  $("undo-btn").addEventListener("click", undo);
  $("hint-btn").addEventListener("click", hint);
  $("check-btn").addEventListener("click", check);
  $("restart-btn").addEventListener("click", restart);
  $("new-btn").addEventListener("click", () => { persist(); loadGame(n, diff, S.mode === "levels" ? nextUnsolved(idx) : true); });
  $("next-btn").addEventListener("click", next);
  $("back-btn").addEventListener("click", next);
  $("admire-btn").addEventListener("click", () => { $("ribbon").classList.remove("show"); $("back-btn").classList.add("show"); });
  $("sound-btn").addEventListener("click", () => setSound(!S.opts.sound));

  // How to play, with little pictures: a row with one of each height, and an arrow pair
  $("rule-1").innerHTML = [2, 4, 1, 3].map(h => `<span class="mini">${ART.balloon(h, 4)}</span>`).join("");
  $("rule-2").innerHTML = `<span class="mini">${ART.balloon(3, 4)}</span><span class="ar">${ART.arrow("left", "")}</span><span class="mini">${ART.balloon(1, 4)}</span>`;
  $("help-btn").addEventListener("click", () => { $("help").showModal(); $("help").scrollTop = 0; });
  $("help").addEventListener("click", () => $("help").close());   // How to play closes on a tap anywhere, like every house game
  $("settings-btn").addEventListener("click", () => { $("opt-mistakes").checked = S.opts.mistakes; $("opt-sound").checked = S.opts.sound; $("settings").showModal(); });
  $("opt-sound").addEventListener("change", e => setSound(e.target.checked));
  $("opt-mistakes").addEventListener("change", e => { S.opts.mistakes = e.target.checked; save(); sigCache.clear(); if (puz) renderAll(); });

  // the sky behind: a few slow clouds
  (function clouds() {
    const sky = $("sky");
    const spots = [[8, 70, 95], [22, 54, 130], [46, 84, 110], [68, 60, 150], [86, 76, 120]];
    // two far-off balloons drifting up and down very slowly, and the meadow along the bottom
    const fars = [[3, 29, 34, 1], [88, 55, 28, 6], [82, 12, 22, 3]];
    sky.innerHTML = spots.map(([top, w, dur], j) => `<span class="cl" style="top:${top}%;animation-duration:${dur}s;animation-delay:-${(j * 37) % dur}s">${ART.cloud(w)}</span>`).join("") +
      fars.map(([left, top, w, h], j) => `<span class="far" style="left:${left}%;top:${top}%;width:${w}px;animation-delay:-${j * 4}s">${ART.far(h)}</span>`).join("");
    $("meadow").innerHTML = ART.meadow();
    $("host").innerHTML = ART.host();
  })();

  // ---------- go ----------
  $("mascot").innerHTML = ART.mascot();
  const cur = S.cur && SIZES.includes(S.cur.n) && DIFFS.includes(S.cur.diff) ? S.cur : { n: 4, diff: "easy" };
  renderChrome();
  // for testing on a local server only
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__lofty = { get puz() { return puz; }, get done() { return done; }, solveIt() { grid = puz.sol.slice(); renderAll(); checkWin(); } };
  loadGame(cur.n, cur.diff);
  if (!S.seenHelp) { S.seenHelp = true; save(); $("help").showModal(); $("help").scrollTop = 0; }
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tick());
