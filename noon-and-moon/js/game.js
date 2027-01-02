// Noon & Moon: a sun-and-moon logic grid. UI, controls, saving and the win sweep.
(() => {
  "use strict";
  const B = window.Binairo, ART = window.ART;
  const SIZES = [6, 8, 10, 12], DIFFS = ["easy", "medium", "hard"];
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const KEY = "sunmoon:v1";
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = id => document.getElementById(id);

  // ---------- saved state ----------
  const blank = () => ({ cur: { n: 6, diff: "easy" }, games: {}, best: {}, endless: {}, opts: { mistakes: true, sound: true }, seenHelp: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = blank(); }
  // a damaged save never stops the game: anything malformed goes back to its fresh value
  const obj = o => !!o && typeof o === "object" && !Array.isArray(o);
  if (!obj(S)) S = blank();
  for (const k of ["games", "best", "endless", "opts"]) if (!obj(S[k])) S[k] = blank()[k];
  for (const k of Object.keys(S.games)) if (!obj(S.games[k])) delete S.games[k];
  // endless only now (Jaime, 2026-12-27: no ready-made sets in games that make their own puzzles): an old save's
  // ready-made puzzle progress is let go quietly; its endless boards, best times and counts stay
  {
    let old = false;
    for (const k of ["mode", "solved"]) if (k in S) { delete S[k]; old = true; }
    for (const o of [S.games, S.best]) for (const k of Object.keys(o)) if (!k.startsWith("endless-")) { delete o[k]; old = true; }
    if (old) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode */ } }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: play on without saving */ } };

  if (S.opts.sound === undefined) S.opts.sound = true;
  SND.set(S.opts.sound);
  // browsers only allow sound after a tap or key press
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  const key = (n, d) => n + "-" + d;
  // ---------- a fresh puzzle each time; each size and difficulty has its own saved game, best time and count ----------
  const gk = (n, d) => "endless-" + key(n, d);
  // solved by logic at its level, not by the easier solver, and exactly one answer
  function fresh(n, d) {
    const [maxL, needL] = B.LEVELS[d];
    for (let seed = (Math.random() * 1e9) | 0; ; seed++) {
      const p = B.generate(n, d, seed);
      if (!p) continue;
      if (!B.solve(p.givens, n, maxL).solved) continue;
      if (d !== "easy" && needL > 1 && B.solve(p.givens, n, needL - 1).solved) continue;
      if (B.countSolutions(p.givens, n, 2) !== 1) continue;
      return B.encode(p.givens);
    }
  }

  // the current game
  let n, diff, puz, givens, grid, hist, elapsed, done, hints, sol;
  let cells = [], focusIdx = 0, sweeping = false, tickStart = 0;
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
  })("sunmoon:tips", "#hint");


  // fresh: a new puzzle; without it, a saved game for this size and difficulty carries on
  function loadGame(nn, dd, anew) {
    SND.hush();
    n = nn; diff = dd; S.cur = { n, diff };
    const k = gk(n, diff), saved = S.games[k];
    const usable = saved && !saved.done && Array.isArray(saved.grid) && typeof saved.p === "string" && saved.p.length === n * n;
    if (anew && usable && Array.isArray(saved.hist) && saved.hist.length) firstTips.done(saved.p);   // New leaves this one unfinished
    if (!anew && usable) {
      puz = saved.p; grid = saved.grid.slice(); hist = Array.isArray(saved.hist) ? saved.hist : []; elapsed = saved.time || 0; done = false; hints = saved.hints || 0;
    } else {
      puz = fresh(n, diff); grid = null; hist = []; elapsed = 0; done = false; hints = 0;
    }
    givens = B.decode(puz);
    sol = null;
    if (!grid || grid.length !== n * n || grid.some(v => v !== -1 && v !== 0 && v !== 1)) grid = givens.slice();
    sweeping = false;
    clock.reset(elapsed / 1000);
    persist();
    buildBoard();
    renderAll();
    renderChrome();
    hideRibbon();
    startTimer();
  }

  function persist() {
    if (clock.running && !done) elapsed = Math.max(elapsed, clock.sec * 1000);
    S.games[gk(n, diff)] = { p: puz, grid, hist: hist.slice(-300), time: Math.round(elapsed), done, hints };
    save();
  }

  // ---------- timer: the house clock (house-clock.js, consistency pass 2026-12-30) ----------
  // It pauses by itself while the tab is hidden or a sheet is open; the "Show the clock" switch can hide it (the
  // best still counts). elapsed stays in ms, as the saves always had it.
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: s => { if (!done) elapsed = Math.max(elapsed, s * 1000); } });
  function startTimer() { if (!done) clock.start(elapsed / 1000); }
  const fmt = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(ss).padStart(2, "0"); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });
  window.addEventListener("pagehide", persist);
  setInterval(() => { if (!done) persist(); }, 5000);

  // ---------- board ----------
  function buildBoard() {
    const b = $("board");
    b.className = "board";
    b.style.gridTemplateColumns = `repeat(${n}, var(--cell))`;
    b.innerHTML = "";
    cells = [];
    moodCache.length = 0;
    for (let i = 0; i < n * n; i++) {
      const c = document.createElement("button");
      c.className = "cell";
      c.setAttribute("role", "gridcell");
      c.tabIndex = i === focusIdx ? 0 : -1;
      c.dataset.i = i;
      b.appendChild(c);
      cells.push(c);
    }
    if (focusIdx >= n * n) focusIdx = 0;
    cells[focusIdx].tabIndex = 0;
    fitBoard();
  }

  function fitBoard() {
    const wrap = $("board-wrap");
    const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--gap")) || 3;
    wrap.style.minHeight = ""; document.documentElement.classList.remove("nm-tall");
    // the window's arched top (style.css .board::before) sits above the board: keep room for it
    const root = document.documentElement.style;
    root.setProperty("--arch", "0px");
    const w = wrap.clientWidth - 4, h0 = wrap.clientHeight - 12;
    // the arch only takes room the board doesn't need: on a phone with too little height it shrinks, then goes
    const MIN = 28;
    const tablet = matchMedia("(min-width: 700px) and (min-height: 700px)").matches;
    const cap = tablet ? 120 : 64, ww = tablet ? Math.min(w, 800) : w;
    const chrome = gap * 4.8 + 6 + (n - 1) * gap;
    let arch = Math.round(Math.max(22, Math.min(64, Math.min(w, h0) * .11)));
    if (!tablet) { const fit = Math.floor(Math.min(cap, (ww - chrome) / n)) * n + chrome; arch = Math.min(arch, Math.round(h0 - fit)); if (arch < 16) arch = 0; }
    root.setProperty("--arch", arch + "px");
    const h = h0 - arch;
    // a short screen (a small phone, or one turned sideways) leaves too little height for the board: rather than
    // shrink it under the buttons, keep the squares a comfortable size and let the page scroll
    // a tablet (iPad) lets the squares grow well past phone size, with the board no wider than 800px
    const cell = Math.floor(Math.max(18, Math.min(cap, (ww - chrome) / n, Math.max((h - chrome) / n, MIN))));
    document.documentElement.style.setProperty("--cell", cell + "px");
    const need = cell * n + chrome + 12 + arch;
    if (need > h0 + 12) { wrap.style.minHeight = need + "px"; document.documentElement.classList.add("nm-tall"); }
  }
  window.addEventListener("resize", () => { if (n) fitBoard(); });
  // the house title plate settles once its font arrives: fit the board again then
  window.addEventListener("load", () => { if (n) fitBoard(); });
  if (document.fonts) document.fonts.ready.then(() => { if (n) fitBoard(); });

  const moodCache = [];
  function renderAll() {
    const chk = B.check(grid, n);
    const soft = new Set();
    if (S.opts.mistakes) {
      const L = B.lines(n);
      chk.over.forEach(o => L[o.line].forEach(i => soft.add(i)));
      chk.dups.forEach(([a, b]) => { L[a].forEach(i => soft.add(i)); L[b].forEach(i => soft.add(i)); });
    }
    for (let i = 0; i < n * n; i++) {
      const v = grid[i], given = givens[i] !== -1;
      const err = S.opts.mistakes && chk.triples.has(i);
      const worried = err || (S.opts.mistakes && soft.has(i) && v !== -1 && isOffender(i, v, chk));
      const mood = done && !sweeping ? "happy" : worried ? "worried" : "idle";
      const sig = v + mood;
      const c = cells[i];
      if (moodCache[i] !== sig) {
        c.innerHTML = v === -1 ? "" : v === 0 ? ART.sun(mood) : ART.moon(mood);
        moodCache[i] = sig;
      }
      c.classList.toggle("given", given);
      c.classList.toggle("s", v === 0);
      c.classList.toggle("m", v === 1);
      c.classList.toggle("err", !!err);
      c.classList.toggle("soft", !err && soft.has(i));
      c.setAttribute("aria-label", `row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}: ${v === -1 ? "empty" : v === 0 ? "sun" : "moon"}${given ? " (given)" : ""}${err ? ", three in a row" : ""}`);
    }
    $("undo-btn").disabled = !hist.length || done;
    $("hint-btn").disabled = done;
    $("restart-btn").disabled = done || grid.every((v, i) => v === givens[i]);
  }
  // in an overfull line, the symbol that is overfull looks worried
  function isOffender(i, v, chk) {
    const r = Math.floor(i / n), c = i % n;
    return chk.over.some(o => o.sym === v && (o.line === r || o.line === n + c)) ||
      chk.dups.some(([a, b]) => a === r || b === r || a === n + c || b === n + c);
  }

  function renderChrome() {
    $("sizes").innerHTML = SIZES.map(s => `<button class="tab ${s === n ? "active" : ""}" data-n="${s}">${s}×${s}</button>`).join("");
    $("diffs").innerHTML = DIFFS.map(d => `<button class="tab ${d === diff ? "active" : ""}" data-d="${d}">${DIFF_NAME[d]}</button>`).join("");
    const best = S.best[gk(n, diff)];
    clock.best = best ? best / 1000 : null;
    HOUSE_STATUS.chip($("num"), [["Solved", S.endless[key(n, diff)] || 0]]);
    $("hint").style.visibility = hist.length > 6 || !firstTips.on ? "hidden" : "";
  }

  // ---------- moves ----------
  function setCell(i, v, record = true) {
    if (done || sweeping || givens[i] !== -1 || grid[i] === v) return;
    if (record) hist.push([i, grid[i]]);
    const errBefore = errCount(), r = Math.floor(i / n), col = i % n;
    const goodBefore = [lineGood(r), lineGood(n + col)];
    grid[i] = v;
    renderAll();
    // sounds: the piece, then a gentle boop for a new rule break or a chime for a finished line
    if (v === 0) SND.sun(); else if (v === 1) SND.moon(); else SND.tick();
    SND.buzz("select");
    if (S.opts.mistakes && errCount() > errBefore) SND.boop();
    else if (!B.isFull(grid) && ((!goodBefore[0] && lineGood(r)) || (!goodBefore[1] && lineGood(n + col)))) { SND.chime(); SND.buzz("light", 0.05); }
    const c = cells[i];
    if (v !== -1 && !reduced()) { c.classList.remove("placed"); void c.offsetWidth; c.classList.add("placed"); }
    if (hist.length === 7) $("hint").style.visibility = "hidden";
    persist();
    checkWin();
  }
  const errCount = () => { const k = B.check(grid, n); return k.triples.size + k.over.length + k.dups.length; };
  // a row or column (line index) that is full and follows every rule
  function lineGood(li) {
    const L = B.lines(n), idx = L[li];
    if (idx.some(i => grid[i] === -1)) return false;
    let suns = 0;
    for (let k = 0; k < n; k++) {
      const v = grid[idx[k]];
      if (v === 0) suns++;
      if (k >= 2 && v === grid[idx[k - 1]] && v === grid[idx[k - 2]]) return false;
    }
    if (suns !== n / 2) return false;
    const me = idx.map(i => grid[i]).join(""), base = li < n ? 0 : n;
    for (let o = base; o < base + n; o++)
      if (o !== li && L[o].map(i => grid[i]).join("") === me) return false;
    return true;
  }
  const forward = v => (v === -1 ? 0 : v === 0 ? 1 : -1);
  const backward = v => (v === -1 ? 1 : v === 1 ? 0 : -1);

  function undo() {
    if (done || sweeping || !hist.length) return;
    const h = hist.pop();
    if (h[0] === "snap") grid = h[1].slice(); else grid[h[0]] = h[1];
    SND.tick(); SND.buzz("light");
    renderAll(); persist();
  }
  function restart() {
    if (done || sweeping) return;
    if (grid.every((v, i) => v === givens[i])) return;
    hist.push(["snap", grid.slice()]);
    grid = givens.slice();
    SND.tick(); SND.buzz("light");
    renderAll(); persist();
  }

  // ---------- hint: fix one wrong piece, or show one square the rules force ----------
  // The answer comes from the game's own logic solver (every puzzle is solvable by logic alone).
  function solution() {
    if (!sol) { const r = B.solve(givens, n, 3); sol = r.solved ? r.grid : null; }
    return sol;
  }
  const SYM = v => (v === 0 ? "sun" : "moon");
  function hint() {
    if (done || sweeping) return;
    const ans = solution();
    if (!ans) return;
    const free = i => givens[i] === -1;
    // 1. a wrong piece comes first: one that breaks a rule, else the one placed most recently
    const wrong = [];
    for (let i = 0; i < n * n; i++) if (free(i) && grid[i] !== -1 && grid[i] !== ans[i]) wrong.push(i);
    if (wrong.length) {
      const trip = B.check(grid, n).triples, order = hist.map(h => h[0]);
      wrong.sort((a, b) => trip.has(b) - trip.has(a) || order.lastIndexOf(b) - order.lastIndexOf(a));
      const i = wrong[0];
      giveHint(i, ans[i], `That one should be a <b>${SYM(ans[i])}</b>, so I've turned it over.`);
      return;
    }
    // 2. a square the rules force from here, close to where the player has been working
    const step = B.nextStep(grid, n, 3);
    let pool = step && step.cells.length ? step.cells.filter(([i, v]) => v === ans[i]) : [];
    let why = !step ? "" : step.level === 1 ? "Its neighbours decide it" : step.level === 2 ? "Its row or column only works one way" : "No two rows or columns can match";
    if (!pool.length) {   // nothing forced on its own: take one square from the answer
      pool = []; for (let i = 0; i < n * n; i++) if (grid[i] === -1) pool.push([i, ans[i]]);
      why = "Here's one to build on";
    }
    if (!pool.length) return;
    const near = nearProgress();
    pool.sort((a, b) => near(a[0]) - near(b[0]) || a[0] - b[0]);
    const [i, v] = pool[0];
    giveHint(i, v, `${why}: this one must be a <b>${SYM(v)}</b>.`);
  }
  // distance from a square to the player's latest move (or any piece they have placed)
  function nearProgress() {
    const last = [...hist].reverse().find(h => typeof h[0] === "number" && grid[h[0]] !== -1);
    const mine = [];
    for (let i = 0; i < n * n; i++) if (givens[i] === -1 && grid[i] !== -1) mine.push(i);
    const d = (a, b) => Math.abs(Math.floor(a / n) - Math.floor(b / n)) + Math.abs((a % n) - (b % n));
    return i => (last ? d(i, last[0]) * 100 : 0) + (mine.length ? Math.min(...mine.map(j => d(i, j))) : 0);
  }
  function giveHint(i, v, msg) {
    hist.push([i, grid[i]]);
    grid[i] = v;
    hints++;
    focusCell(i, false);
    renderAll();
    SND.hint(); SND.buzz("select");
    const c = cells[i];
    if (!reduced()) { c.classList.remove("placed", "hinted"); void c.offsetWidth; c.classList.add("placed", "hinted"); }
    toast(msg);
    persist();
    checkWin();
  }
  let toastT = 0;
  function toast(html) {
    const t = $("toast");
    t.innerHTML = html;
    const r = document.querySelector(".status").getBoundingClientRect();   // over the time pills, clear of the board
    t.style.top = Math.round(r.top + r.height / 2) + "px";
    t.style.left = Math.round(r.left + r.width / 2) + "px";   // iPad landscape: the pills sit in the left column
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // ---------- pointer controls: tap = forward, long-press / right-click = backward ----------
  const LONG = 430;
  let press = null;
  const board = $("board");
  board.addEventListener("animationend", e => { if (e.animationName === "hintpulse") e.target.classList.remove("hinted"); });
  board.addEventListener("pointerdown", e => {
    const c = e.target.closest(".cell");
    if (!c || (e.pointerType === "mouse" && e.button !== 0)) return;
    const i = +c.dataset.i;
    focusCell(i, false);
    if (givens[i] !== -1 || done || sweeping) { if (!done && !sweeping) nudge(c); return; }
    c.classList.add("pressing");
    press = { i, c, id: e.pointerId, x: e.clientX, y: e.clientY, long: false,
      t: setTimeout(() => { press.long = true; c.classList.remove("pressing"); setCell(i, backward(grid[i])); }, LONG) };
  });
  const endPress = (e, apply) => {
    if (!press || e.pointerId !== press.id) return;
    clearTimeout(press.t);
    press.c.classList.remove("pressing");
    if (apply && !press.long) setCell(press.i, forward(grid[press.i]));
    press = null;
  };
  board.addEventListener("pointerup", e => endPress(e, true));
  board.addEventListener("pointercancel", e => endPress(e, false));
  board.addEventListener("pointermove", e => {
    if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 14) endPress(e, false);
  });
  board.addEventListener("contextmenu", e => {
    e.preventDefault();
    const c = e.target.closest(".cell");
    if (!c || press) return;
    const i = +c.dataset.i;
    focusCell(i, false);
    if (givens[i] !== -1) { nudge(c); return; }
    setCell(i, backward(grid[i]));
  });
  function nudge(c) {
    if (reduced()) return;
    c.animate([{ transform: "translateX(0)" }, { transform: "translateX(-3px)" }, { transform: "translateX(3px)" }, { transform: "translateX(0)" }], { duration: 220 });
  }

  // ---------- keyboard ----------
  function focusCell(i, move = true) {
    if (cells[focusIdx]) cells[focusIdx].tabIndex = -1;
    focusIdx = i;
    cells[i].tabIndex = 0;
    if (move) cells[i].focus();
  }
  board.addEventListener("keydown", e => {
    const c = e.target.closest(".cell");
    if (!c) return;
    const i = +c.dataset.i, r = Math.floor(i / n), col = i % n;
    const k = e.key;
    let to = -1;
    if (k === "ArrowLeft" && col > 0) to = i - 1;
    else if (k === "ArrowRight" && col < n - 1) to = i + 1;
    else if (k === "ArrowUp" && r > 0) to = i - n;
    else if (k === "ArrowDown" && r < n - 1) to = i + n;
    if (to >= 0) { e.preventDefault(); focusCell(to); return; }
    if (k === " " || k === "Enter") { e.preventDefault(); setCell(i, e.shiftKey ? backward(grid[i]) : forward(grid[i])); }
    else if (k === "s" || k === "S" || k === "1") setCell(i, 0);
    else if (k === "m" || k === "M" || k === "2") setCell(i, 1);
    else if (k === "Backspace" || k === "Delete" || k === "0") { e.preventDefault(); setCell(i, -1); }
  });
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); undo(); }
  });

  // ---------- win ----------
  function checkWin() {
    if (!B.isFull(grid) || !B.check(grid, n).ok) return;
    done = true;
    firstTips.done(puz);
    elapsed = Math.max(elapsed, clock.stop() * 1000); clock.reset(elapsed / 1000);   // the clock and the card show the same time
    const k = gk(n, diff);
    const prev = S.best[k], t = Math.round(elapsed), isBest = !prev || t < prev;
    if (isBest) S.best[k] = t;
    S.endless[key(n, diff)] = (S.endless[key(n, diff)] || 0) + 1;
    persist();
    sweep(() => showRibbon(t, prev));
  }

  // The show: the night-to-dawn sweep runs over the board while a big sun and a big moon float in and
  // meet above it (meet() below), then the "Solved!" ribbon comes.
  // A tap or key press during the show skips to the end (the ribbon at once).
  let showT = [], skipOn = null, skipChip = null;
  const later = (fn, ms) => showT.push(setTimeout(fn, ms));
  function endShow() {
    showT.forEach(clearTimeout); showT = [];
    if (skipChip) { skipChip.remove(); skipChip = null; }
    if (skipOn) { window.removeEventListener("pointerdown", skipOn, true); window.removeEventListener("keydown", skipOn, true); skipOn = null; }
  }

  function sweep(then) {
    endShow();
    sweeping = true;
    const b = $("board");
    b.classList.add("won");
    renderAll();
    let finished = false;
    const finish = () => { if (finished) return; finished = true; SND.buzz("success"); endShow(); sweeping = false; then(); meetBye(reduced() ? 1500 : 900); };
    if (reduced()) {
      SND.win(0.1);
      cells.forEach((c, i) => c.classList.add("dawn"));
      meetStill(true);
      later(finish, 250);
      return;
    }
    const STEP = Math.max(55, 520 / n), NIGHT = 480;
    const star = `<span class="tstar"><svg viewBox="0 0 40 40">${ART.star(20, 20, 16)}</svg></span>`;
    let last = 0;
    SND.win();
    const dawn = (c, i) => {
      c.classList.remove("nt");
      c.classList.add("dawn");
      c.innerHTML = grid[i] === 0 ? ART.sun("happy") : ART.moon("happy");
    };
    cells.forEach((c, i) => {
      const r = Math.floor(i / n), col = i % n, at = (col + r * 0.6) * STEP;
      last = Math.max(last, at);
      later(() => {
        c.classList.add("nt");
        c.innerHTML = grid[i] === 0 ? ART.sun("sleepy") : ART.moon("happy");
        if ((r * 3 + col * 5) % 4 === 0) c.insertAdjacentHTML("beforeend", star);
      }, at);
      later(() => dawn(c, i), at + NIGHT);
    });
    $("mascot").classList.add("cheer");
    meet();
    later(finish, Math.max(last + NIGHT + 350, MEET_MS));
    // tap-to-skip after a 1.2 s grace (so the winning tap never skips it), with the house "Tap to skip" chip
    const GRACE = 1200, t0 = performance.now();
    skipChip = document.createElement("div"); skipChip.className = "skip-chip"; skipChip.textContent = "Tap to skip";
    skipChip.hidden = true; document.body.appendChild(skipChip);
    later(() => { if (skipChip) skipChip.hidden = false; }, GRACE);
    later(() => {
      skipOn = e => {
        if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
        if (performance.now() - t0 < GRACE) return;
        endShow();
        cells.forEach((c, i) => { if (!c.classList.contains("dawn")) dawn(c, i); });
        meetStill(false);
        // swallow the click that follows the tap, so it can't land on the ribbon
        if (e.type === "pointerdown") {
          const eat = ev => { ev.stopPropagation(); ev.preventDefault(); };
          window.addEventListener("click", eat, { capture: true, once: true });
          setTimeout(() => window.removeEventListener("click", eat, true), 600);
        } else e.preventDefault();
        finish();
      };
      window.addEventListener("pointerdown", skipOn, true);
      window.addEventListener("keydown", skipOn, true);
    }, 0);
  }

  // ---------- the sun and the moon meet (Jaime's idea) ----------
  // Above the board, a big sun floats in from the left and a big moon from the right; they meet with a
  // soft little nuzzle and a few flat hearts float up between them. About 2.5 s, then they rest there
  // (still) until the next game. Reduced motion: they sit side by side, still, with a few still hearts.
  const MEET_MS = 2550;
  const HEART_COLS = ["#ef7f62", "#ffd45e", "#ef7f62", "#ffa94d", "#ffd45e", "#ef7f62"];
  const heartSvg = col => `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20.2C6.2 15.8 2 12.4 2 7.6 2 4.6 4.3 2.4 7.1 2.4c2 0 3.7 1.1 4.9 2.9 1.2-1.8 2.9-2.9 4.9-2.9 2.8 0 5.1 2.2 5.1 5.2 0 4.8-4.2 8.2-10 12.6Z" fill="${col}" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
  let meetEl = null;
  let meetByeT = 0;
  function meetClear() { clearTimeout(meetByeT); if (meetEl) { meetEl.remove(); meetEl = null; } }
  // once the ribbon is up, the pair fades away so the controls under it are clear again
  function meetBye(ms) {
    clearTimeout(meetByeT);
    meetByeT = setTimeout(() => {
      const el = meetEl;
      if (!el) return;
      if (reduced()) { meetClear(); return; }
      el.classList.add("bye");
      meetByeT = setTimeout(() => { if (meetEl === el) meetClear(); }, 700);
    }, ms);
  }
  // where they meet: over the board's middle, in the space between the title and the board
  function meetGeo() {
    const br = $("board").getBoundingClientRect(), hr = document.querySelector("h1").getBoundingClientRect();
    const size = Math.round(Math.max(110, Math.min(innerWidth >= 700 && innerHeight >= 700 ? 190 : 140, innerWidth * 0.34)));
    const top = hr.bottom + 4, bottom = br.top - 4;
    let cy = (top + bottom) / 2;
    cy = Math.max(size / 2 + 4, Math.min(innerHeight - size / 2 - 4, cy));
    let cx = br.left + br.width / 2;
    // iPad landscape: the title sits in a column beside the board, so they meet above the title instead
    if (hr.right < br.left) { cx = hr.left + hr.width / 2; cy = Math.max(size / 2 + 4, hr.top / 2); }
    const apart = size * 0.41;
    return { size, cx, cy, sunX: cx - apart, moonX: cx + apart };
  }
  function meetLayer() {
    meetClear();
    const g = meetGeo();
    meetEl = document.createElement("div");
    meetEl.className = "meet";
    meetEl.setAttribute("aria-hidden", "true");
    meetEl.style.setProperty("--sz", g.size + "px");
    meetEl.innerHTML = `<div class="m-sun">${ART.sun("happy")}</div><div class="m-moon">${ART.moon("happy")}</div>`;
    const [sun, moon] = meetEl.children;
    sun.style.left = g.sunX + "px"; sun.style.top = g.cy + "px";
    moon.style.left = g.moonX + "px"; moon.style.top = g.cy + "px";
    document.body.appendChild(meetEl);
    return { g, sun, moon };
  }
  function heart(g, k, x, y, h) {
    const el = document.createElement("div");
    el.className = "m-heart";
    el.style.left = x + "px"; el.style.top = y + "px"; el.style.setProperty("--h", h + "px");
    el.innerHTML = heartSvg(HEART_COLS[k % HEART_COLS.length]);
    meetEl.appendChild(el);
    return el;
  }
  // the resting pose: side by side, still; with a few still hearts (reduced motion) or none (a skip)
  function meetStill(hearts) {
    const { g } = meetLayer();
    if (hearts) [[-0.2, -0.6, 0.2], [0.02, -0.78, 0.25], [0.22, -0.58, 0.19]].forEach(([dx, dy, h], k) => heart(g, k, g.cx + dx * g.size, g.cy + dy * g.size, Math.round(h * g.size)));
  }
  function meet() {
    const { g, sun, moon } = meetLayer();
    const IN = 1200, NUZ = 420, ease = "cubic-bezier(.4,0,.25,1)";
    // float in from the edges, with a soft little rise
    sun.animate([{ transform: `translate(${-(g.sunX + g.size)}px, 18px)` }, { transform: "translate(0, 0)" }], { duration: IN, easing: ease, fill: "backwards" });
    moon.animate([{ transform: `translate(${innerWidth - g.moonX + g.size}px, 18px)` }, { transform: "translate(0, 0)" }], { duration: IN, easing: ease, fill: "backwards" });
    // the nuzzle: each leans in a little, then settles
    const lean = g.size * 0.05;
    SND.buzz("light", IN / 1000);   // the nuzzle
    later(() => SND.nuzzle(), IN + 100);   // and its soft "mwah" (they touch about 190 ms into the lean); a skip cancels it
    sun.animate([{ transform: "none" }, { transform: `translateX(${lean}px) rotate(7deg)`, offset: 0.45 }, { transform: "none" }], { duration: NUZ, delay: IN, easing: "ease-in-out" });
    moon.animate([{ transform: "none" }, { transform: `translateX(${-lean}px) rotate(-7deg)`, offset: 0.45 }, { transform: "none" }], { duration: NUZ, delay: IN, easing: "ease-in-out" });
    // the hearts: six pop up between them, rise and fade
    const SPOTS = [[-0.14, 0.22, -48], [0.12, 0.26, -62], [-0.01, 0.2, -56], [0.22, 0.19, -42], [-0.24, 0.21, -58], [0.05, 0.23, -46]];
    SPOTS.forEach(([dx, h, rise], k) => {
      const el = heart(g, k, g.cx + dx * g.size, g.cy - g.size * 0.25, Math.round(h * g.size));
      const drift = dx * 40;
      el.animate([
        { transform: "translate(0, 0) scale(0)", opacity: 1 },
        { transform: `translate(${drift * 0.2}px, ${rise * 0.15}px) scale(1.12)`, opacity: 1, offset: 0.18 },
        { transform: `translate(${drift * 0.5}px, ${rise * 0.5}px) scale(1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${drift}px, ${rise}px) scale(.9)`, opacity: 0 },
      ], { duration: 900, delay: IN + 120 + k * 50, easing: "ease-out", fill: "both" });
    });
  }

  function showRibbon(t, prev) {   // prev: this size + difficulty's best (ms) before this win
    $("r-art").innerHTML = ART.sun("happy") + ART.moon("happy");
    const newBest = HOUSE_CLOCK.bestHTML(t / 1000, prev ? prev / 1000 : null);   // the house "New best time!" line, or ""
    $("r-sub").innerHTML = `${n}×${n} · ${DIFF_NAME[diff]} · Endless ${S.endless[key(n, diff)]} · ${fmt(t)}` +
      (hints ? ` · ${hints} hint${hints === 1 ? "" : "s"}` : "") +
      (newBest ? "<br>" + newBest : "");
    HOUSE_CLOCK.boardButton($("r-sub"));   // the app's Leaderboard button (house/js/leaderboard.js)
    clock.best = S.best[gk(n, diff)] / 1000;
    HOUSE_STATUS.chip($("num"), [["Solved", S.endless[key(n, diff)] || 0]]);
    $("ribbon").classList.add("show");
    renderMascot(true);
    setTimeout(() => $("next-btn").focus({ preventScroll: true }), 300);
  }
  function hideRibbon() { endShow(); meetClear(); $("toast").classList.remove("show"); $("ribbon").classList.remove("show"); $("mascot").classList.remove("cheer"); renderMascot(false); }

  function renderMascot(happy) {
    $("mascot").innerHTML = ART.sun(happy ? "happy" : "idle") + ART.moon(happy ? "happy" : "idle");
  }

  // ---------- chrome events ----------
  $("sizes").addEventListener("click", e => { const t = e.target.closest("[data-n]"); if (t && +t.dataset.n !== n) { persist(); loadGame(+t.dataset.n, diff); } });
  $("diffs").addEventListener("click", e => { const t = e.target.closest("[data-d]"); if (t && t.dataset.d !== diff) { persist(); loadGame(n, t.dataset.d); } });
  $("undo-btn").addEventListener("click", undo);
  $("restart-btn").addEventListener("click", restart);
  $("hint-btn").addEventListener("click", hint);
  // New asks first in the house sheet, but only when the board has suns or moons of yours on it
  $("new-btn").addEventListener("click", () => {
    if (!done && grid && !grid.every((v, i) => v === givens[i])) { $("new-ask").returnValue = ""; $("new-ask").showModal(); }
    else { persist(); loadGame(n, diff, true); }
  });
  $("new-ask").addEventListener("close", () => { if ($("new-ask").returnValue === "yes") { persist(); loadGame(n, diff, true); } });
  $("next-btn").addEventListener("click", () => loadGame(n, diff, true));

  // help dialog with little rule pictures
  const sm = (v, m) => (v ? ART.moon(m) : ART.sun(m));
  $("rule-1").innerHTML = sm(0) + sm(0) + sm(1);
  $("rule-2").innerHTML = sm(0) + sm(1) + sm(1) + sm(0);
  $("rule-3").innerHTML = `<span style="display:grid;gap:2px;grid-template-columns:repeat(4,26px)">${[0, 1, 0, 1, 1, 0, 1, 0].map(v => sm(v)).join("")}</span>`;
  $("help-btn").addEventListener("click", () => { $("help").showModal(); $("help").scrollTop = 0; });
  // How to play closes on a tap anywhere: the sheet itself or the dimmed page around it (plus its button and Escape)
  $("help").addEventListener("click", () => { if ($("help").open) $("help").close(); });
  $("settings-btn").addEventListener("click", () => { $("opt-mistakes").checked = S.opts.mistakes; $("opt-sound").checked = S.opts.sound; $("settings").showModal(); });
  HOUSE_CLOCK.mountSwitch($("settings"), $("settings-done"));   // "Show the clock", one switch for the whole arcade
  $("opt-sound").addEventListener("change", e => { S.opts.sound = e.target.checked; save(); SND.set(S.opts.sound); if (S.opts.sound) SND.sun(); });
  $("opt-mistakes").addEventListener("change", e => { S.opts.mistakes = e.target.checked; save(); renderAll(); });

  // ---------- go ----------
  renderMascot(false);
  const cur = S.cur && SIZES.includes(S.cur.n) && DIFFS.includes(S.cur.diff) ? S.cur : { n: 6, diff: "easy" };
  loadGame(cur.n, cur.diff);
  if (!S.seenHelp) { S.seenHelp = true; save(); $("help").showModal(); $("help").scrollTop = 0; }
  // for the smoke robot (tools/smoke/hooks.json): fill in the answer, so the win show plays
  window.__nm = { solveIt() { const a = solution(); if (!a || done || sweeping) return 0; for (let i = 0; i < n * n; i++) grid[i] = a[i]; renderAll(); checkWin(); return 1; },
    // for screenshot tools: fill a share of the free squares with the answer (one slip if asked), no win
    partial(f, slip) { const a = solution(); if (!a || done || sweeping) return 0; const fr = []; for (let i = 0; i < n * n; i++) if (givens[i] === -1) fr.push(i);
      fr.slice(0, Math.round(fr.length * f)).forEach(i => { grid[i] = a[i]; }); if (slip) { const j = fr[fr.length - 1]; grid[j] = 1 - a[j]; } renderAll(); return 1; } };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());
