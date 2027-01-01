/* Word Square Garden: plant the letter seeds from the seed tray in the garden bed so that every row across and every
 * column down reads a word (a double word square; Hard has little box hedges in the corners, like a mini crossword).
 * Puzzles come from the shared word-grid maker (house/js/wordgrid.js): each has exactly one answer. Saving, hints,
 * undo, dragging and the win show (one build to one finale: sprouts, flowers, a snail and fireflies building to one
 * big leap of every seed) live here. */
(function () {
  "use strict";
  // ?burst=new: the new climax burst on trial (the snail races a loop round the board on a sparkly trail); read once at load, old flowers by default
  const NEW_BURST = !/[?&]burst=old(&|$)/.test(location.search);   // Jaime chose the new burst 2026-12-30; ?burst=old shows the retired poof
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "word-square-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board"), wrap = $("board-wrap"), trayEl = $("tray");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const SQ = WordGrid.square;
  const { U } = ART;
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  PLANT_REWARD.init("word-square");

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ diff: "easy", sound: true, games: {}, next: {}, stats: {}, bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  // place[cell] = the tray seed planted there (-1 none); a seed is in at most one cell; givens and hedges stay -1
  const okPlace = (p, a) => {
    if (!Array.isArray(a) || a.length !== p.n * p.n) return false;
    const used = new Set();
    return a.every((t, i) => t === -1 || (Number.isInteger(t) && t >= 0 && t < p.tray.length && p.sol[i] !== "#" && !p.givens.includes(i) && !used.has(t) && used.add(t)));
  };
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "next", "stats", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.next) if (!SQ.valid(store.next[k])) delete store.next[k];
    for (const k in store.games) {
      const g = store.games[k], p = g && g.puzzle;
      if (!obj(g) || !SQ.valid(p)) { delete store.games[k]; continue; }
      if (!okPlace(p, g.place)) g.place = new Array(p.n * p.n).fill(-1);
      g.hist = Array.isArray(g.hist) ? g.hist.filter((h) => okPlace(p, h)).slice(-300) : [];
      if (g.before && !okPlace(p, g.before)) g.before = null;
      g.hints = g.hints | 0; g.t = g.t > 0 ? g.t : 0;
      g.solved = g.solved === true && full(p, g.place) && allWords(p, g.place);
    }
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; s.clean = s.clean | 0; }
  }
  function letterAt(p, place, i) { return p.sol[i] === "#" ? "#" : p.givens.includes(i) ? p.sol[i] : place[i] >= 0 ? p.tray[place[i]] : ""; }
  function full(p, place) { for (let i = 0; i < p.n * p.n; i++) if (!letterAt(p, place, i)) return false; return true; }
  function runWord(p, place, ru) { return ru.cells.map((c) => letterAt(p, place, c) || "?").join(""); }
  function allWords(p, place) { return SQ.runs(p).every((ru) => WordGrid.isWord(runWord(p, place, ru))); }

  /* ---------- making puzzles (in a worker, so the page never stalls) ---------- */
  const WORKER_URL = "../house/js/wordgrid-worker.js?v=1";
  function startWorker(onDead) {
    let w;
    try { w = new Worker(WORKER_URL); } catch (e) { return null; }
    let ready = false, dead = false;
    const die = () => { if (dead) return; dead = true; clearTimeout(t); try { w.terminate(); } catch (e) { /* gone */ } onDead(); };
    const t = setTimeout(() => { if (!ready) die(); }, 10000);
    w.addEventListener("message", (e) => { if (e.data && e.data.ready) { ready = true; clearTimeout(t); } });
    w.addEventListener("error", die);
    return w;
  }
  let reqId = 0;
  const waiting = new Map();
  let worker = startWorker(() => { worker = null; const jobs = [...waiting.values()]; waiting.clear(); jobs.forEach((f) => f()); });
  function make(diff, seed) {
    return new Promise((resolve) => {
      const local = () => setTimeout(() => { try { resolve(SQ.generate(diff, seed)); } catch (e) { resolve(null); } }, 0);
      if (!worker) return local();
      const id = ++reqId, w = worker;
      const onMsg = (e) => { if (e.data.id !== id) return; w.removeEventListener("message", onMsg); waiting.delete(id); e.data.p ? resolve(e.data.p) : local(); };
      waiting.set(id, () => { w.removeEventListener("message", onMsg); local(); });
      w.addEventListener("message", onMsg);
      w.postMessage({ id, kind: "square", diff, seed });
    });
  }
  const newSeed = () => (Math.random() * 2 ** 31) >>> 0;
  function makeAhead() {
    const k = store.diff;
    if (DEMO || store.next[k]) return;
    make(k, newSeed()).then((p) => { if (!store.next[k] && SQ.valid(p)) { store.next[k] = p; saveStore(); } }).catch(() => {});
  }

  /* ---------- game state ---------- */
  let game = null;   // { puzzle, place, hist, before, hints, solved }
  let geo = null, layers = {}, show = null, busy = false, selCell = -1, selSeed = -1, runs = [];
  const P = () => game.puzzle;
  // the house clock (house-clock.js, consistency pass 2026-12-30): TIME and this difficulty's BEST in the status strip.
  // The seconds played are kept with the bed (game.t); the bests live in store.bestTimes[diff] (seconds).
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) game.t = sec; } });
  function clockBoard() {   // a bed opens: count on from its saved time (a solved bed shows its time, stopped)
    const b = store.bestTimes[P().diff]; clock.best = b > 0 ? b : null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t || 0);
  }
  let winPrev = null;
  function persist() {
    if (!game) return;
    if (game.solved && clock.running) {   // the win: the clock stops and the best for this difficulty may improve
      const sec = clock.stop(), d = P().diff; game.t = sec;
      winPrev = store.bestTimes[d] > 0 ? store.bestTimes[d] : null;   // the best before this win (the card's line)
      if (!(store.bestTimes[d] <= sec)) store.bestTimes[d] = sec;
      clock.best = store.bestTimes[d];
    } else if (!game.solved) game.t = clock.sec;
    store.games[P().diff] = game; saveStore();
  }
  function freshGame(p) { return { puzzle: p, place: new Array(p.n * p.n).fill(-1), hist: [], before: null, hints: 0, solved: false }; }
  let making = 0;
  function newGame() {
    const k = store.diff, mine = ++making;
    stopShow(); Sfx.stopWin();
    const p = store.next[k];
    delete store.next[k];
    if (p && SQ.valid(p)) { startGame(freshGame(p)); return; }
    tip("Digging a new garden bed...");
    busy = true; syncButtons();
    make(k, newSeed()).then((q) => { if (mine !== making) return; busy = false; startGame(freshGame(q)); });
  }
  function startGame(g) {
    game = g; busy = false; selCell = -1; selSeed = -1;
    stopShow(); Sfx.stopWin();
    $("win-modal").hidden = true;
    buildBoard();
    clockBoard();
    if (game.solved) finishedLook();
    else if (!game.place.some((t) => t >= 0)) tip(store.played ? "" : "Tap a seed, then tap a square in the bed. Make every row and column a word.", 7000);
    else tip("");
    updateStatus();
    persist();
    makeAhead();
  }
  function openCurrent() {
    syncPickers();
    const saved = store.games[store.diff];
    if (saved && saved.puzzle) startGame(saved); else newGame();
  }

  /* ---------- drawing ---------- */
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  function buildBoard() {
    const p = P();
    geo = ART.geometry(p);
    runs = SQ.runs(p);
    board.setAttribute("viewBox", geo.vb);
    board.innerHTML = "";
    layers = {};
    ["bed", "flowers", "sel", "tiles", "sprouts", "fx", "top"].forEach((k) => { layers[k] = el("g", { class: k }, board); });
    let s = ART.bed(geo, p);
    for (let i = 0; i < p.n * p.n; i++) if (p.sol[i] === "#") { const [x, y] = geo.at(i); s += ART.hedge(x, y, p.seed + i); }
    layers.bed.innerHTML = s;
    drawAll();
    fitBoard();
  }
  // which runs read words now; tiles in a word go green, and a sprout comes up beside its row or column
  let lastOk = null;
  function drawAll() {
    const p = P(), n = p.n, ok = runs.map((ru) => full2(ru) && WordGrid.isWord(runWord(p, game.place, ru)));
    // green only when EVERY word through a square is a real word (2026-12-31 jumpfix: a square in one good column went
    // green even though its row was not a word, so a wrong row could look all green)
    const inWord = new Set(), bad = new Set();
    runs.forEach((ru, k) => ru.cells.forEach((c) => { if (ok[k]) inWord.add(c); else bad.add(c); }));
    bad.forEach((c) => inWord.delete(c));
    let t = "";
    for (let i = 0; i < n * n; i++) {
      if (p.sol[i] === "#") continue;
      const [x, y] = geo.at(i), ch = letterAt(p, game.place, i), given = p.givens.includes(i);
      t += `<g class="cell" data-i="${i}">${ch ? `<g class="tile${given ? " given" : ""}">${ART.tile(x, y, ch, inWord.has(i) ? "glow" : "in", given)}</g>` : ART.hole(x, y)}</g>`;
    }
    layers.tiles.innerHTML = t;
    let sp = "";
    runs.forEach((ru, k) => {
      if (!ok[k]) return;
      const [x, y] = spotOf(ru), fresh = lastOk && !lastOk[k] && !reduceMotion();
      sp += `<g transform="translate(${x} ${y})"><g class="${fresh ? "pop" : ""}">${ART.sprout(0, 0, 1, k)}</g></g>`;
    });
    layers.sprouts.innerHTML = sp;
    const fresh = lastOk ? ok.filter((v, k) => v && !lastOk[k]).length : 0;
    lastOk = ok;
    drawSel();
    drawTray();
    return { ok, fresh };
  }
  const full2 = (ru) => ru.cells.every((c) => letterAt(P(), game.place, c));
  // the sprout's spot: on the right plank beside a row, on the bottom plank below a column
  function spotOf(ru) {
    const last = ru.cells[ru.cells.length - 1], [x, y] = geo.at(last);
    return ru.dir === "a" ? [geo.W - ART.B / 2 - 2, y] : [x, geo.H - ART.B / 2 - 2];
  }
  function drawSel() {
    const g = layers.sel; g.innerHTML = "";
    if (!game || game.solved || show || selCell < 0) return;
    const [x, y] = geo.at(selCell);
    g.innerHTML = `<rect x="${x - 47}" y="${y - 47}" width="94" height="94" rx="20" fill="#f6d77a" opacity="0.55"/><rect x="${x - 47}" y="${y - 47}" width="94" height="94" rx="20" fill="none" stroke="#ffe08a" stroke-width="6" stroke-dasharray="14 9" stroke-linecap="round"/>`;
  }
  // the seed tray: one little compartment per seed; a planted seed leaves its compartment empty
  function drawTray() {
    const p = P(), used = new Set(game.place.filter((t) => t >= 0));
    // every seed planted: the empty tray fades away (it keeps its room, so the bed doesn't jump)
    document.querySelector(".tray-wrap").classList.toggle("empty", used.size >= p.tray.length);
    let h = "";
    for (let t = 0; t < p.tray.length; t++) {
      const out = used.has(t);
      h += `<button class="seed${out ? " gone" : ""}${t === selSeed ? " sel" : ""}" data-t="${t}" ${out ? 'aria-hidden="true" tabindex="-1"' : `aria-label="Seed ${p.tray[t]}"`}><span>${out ? "" : p.tray[t]}</span></button>`;
    }
    trayEl.innerHTML = h;
    const cols = Math.min(p.tray.length, p.n <= 3 ? 7 : 8);
    trayEl.style.setProperty("--cols", String(cols));
    trayEl.style.setProperty("--rows", String(Math.ceil(p.tray.length / cols)));   // fixed rows: the tray keeps its full height as seeds leave it (2026-12-31 jumpfix: a 2-row tray dropped to 1 and the bed jumped)
  }

  /* ---------- planting ---------- */
  const canPlay = () => game && !game.solved && !show && !busy;
  const open = (i) => i >= 0 && P().sol[i] !== "#" && !P().givens.includes(i);
  function commit(nextPlace, sound) {
    game.hist.push(game.place.slice()); if (game.hist.length > 300) game.hist.shift();
    game.before = null;
    game.place = nextPlace;
    store.played = true;
    const { ok, fresh } = drawAll();
    if (sound === "plant") Sfx.plant(); else if (sound === "lift") Sfx.lift();
    if (fresh && !ok.every(Boolean)) Sfx.word(ok.filter(Boolean).length);
    persist(); updateStatus();
    if (full(P(), game.place)) {
      if (ok.every(Boolean)) { record(); syncButtons(); selCell = -1; selSeed = -1; drawSel(); setTimeout(win, reduceMotion() ? 100 : 380); return; }
      tip("Every seed is planted, but some rows or columns aren't words yet. Swap a few around.", 4000);
    }
  }
  // put tray seed t into cell i (a seed already there goes back to the tray)
  function plant(t, i) {
    if (!canPlay() || !open(i) || t < 0) return;
    const pl = game.place.slice();
    const from = pl.indexOf(t);   // the square the seed comes from, when it is dragged across the bed
    if (from === i) return;
    const there = pl[i];          // a seed already in the square: it swaps over, or goes back to the tray
    pl[i] = t;
    if (from >= 0) pl[from] = there;
    selSeed = -1;
    commit(pl, "plant");
    bounce(i);
  }
  function lift(i) {
    if (!canPlay() || !open(i) || game.place[i] < 0) return;
    const pl = game.place.slice(); pl[i] = -1;
    commit(pl, "lift");
  }
  function bounce(i) {
    if (reduceMotion()) return;
    const g = layers.tiles.querySelector(`.cell[data-i="${i}"] .tile`);
    if (g) { g.classList.remove("plop"); void g.getBoundingClientRect(); g.classList.add("plop"); }
  }
  // the next square to fill after planting: along the row, then on down (skipping filled squares, givens and hedges)
  function nextEmpty(i) {
    const p = P(), N = p.n * p.n;
    for (let k = 1; k <= N; k++) { const j = (i + k) % N; if (open(j) && game.place[j] < 0) return j; }
    return -1;
  }
  function tapCell(i) {
    if (!canPlay()) return;
    const p = P();
    if (p.sol[i] === "#") { tip("A little box hedge. Words stop at the hedges.", 2600); Sfx.bonk(); return; }
    if (p.givens.includes(i)) { wobble(i); tip("This seed was planted for you. It's already in the right place.", 2800); return; }
    if (selSeed >= 0) { const t = selSeed; plant(t, i); selCell = nextEmpty(i); drawSel(); return; }
    if (game.place[i] >= 0) { lift(i); selCell = i; drawSel(); return; }
    selCell = selCell === i ? -1 : i; drawSel(); drawTray(); Sfx.tap();
  }
  function tapSeed(t) {
    if (!canPlay()) return;
    if (game.place.includes(t)) return;
    if (selCell >= 0 && open(selCell)) { const i = selCell; plant(t, i); selCell = nextEmpty(i); drawSel(); return; }
    selSeed = selSeed === t ? -1 : t;
    Sfx.tap(); drawTray();
  }
  function wobble(i) {
    const g = layers.tiles.querySelector(`.cell[data-i="${i}"]`);
    if (g) { g.classList.remove("wobble"); void g.getBoundingClientRect(); g.classList.add("wobble"); }
    Sfx.bonk();
  }
  function undo() {
    if (!game || game.solved || show || busy) return;
    if (game.hist.length) game.place = game.hist.pop();
    else if (game.before) { game.place = game.before; game.before = null; tip("Back where you were before the restart.", 2500); }
    else return;
    selSeed = -1;
    Sfx.undo(); lastOk = null;
    drawAll(); updateStatus(); persist();
  }
  function restart() {
    if (!canPlay() || !game.place.some((t) => t >= 0)) return;
    game.before = game.place.slice(); game.hist = [];
    game.place = game.place.map(() => -1);
    selSeed = -1; selCell = -1;
    Sfx.undo(); lastOk = null;
    drawAll(); updateStatus(); persist();
    tip("Every seed is back in the tray. (Undo brings them back.)", 3000);
  }

  /* ---------- input: taps, drags and keys ---------- */
  function cellAt(x, y) {
    const m = board.getScreenCTM(); if (!m) return -1;
    const pt = new DOMPoint(x, y).matrixTransform(m.inverse());
    const n = P().n, c = Math.floor((pt.x - ART.B) / U), r = Math.floor((pt.y - ART.B) / U);
    if (c < 0 || r < 0 || c >= n || r >= n) return -1;
    return r * n + c;
  }
  let drag = null, ghost = null;
  const hold = HOUSE_KIT.hold({ end: (cancelled) => endDrag(cancelled) });
  function startPress(ev, from) {   // from: { seed: t } or { cell: i }
    if (ev.button > 0 || !canPlay()) return;
    if (!hold.start(ev)) return;
    ev.preventDefault();
    drag = Object.assign({ id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, moved: false }, from);
  }
  trayEl.addEventListener("pointerdown", (ev) => {
    const b = ev.target.closest(".seed"); if (!b || b.classList.contains("gone")) return;
    startPress(ev, { seed: +b.dataset.t });
  });
  wrap.addEventListener("pointerdown", (ev) => {
    if (!game) return;
    const i = cellAt(ev.clientX, ev.clientY);
    if (i < 0) return;
    startPress(ev, { cell: i });
  });
  document.addEventListener("pointermove", (ev) => {
    if (!drag || ev.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) < 9) return;
      const t = drag.seed != null ? drag.seed : drag.cell != null && open(drag.cell) ? game.place[drag.cell] : -1;
      if (t == null || t < 0) { drag.dead = true; drag.moved = true; return; }
      drag.moved = true; drag.t = t;
      ghost = document.createElement("div"); ghost.className = "seed ghost"; ghost.innerHTML = `<span>${P().tray[t]}</span>`;
      document.body.appendChild(ghost);
      Sfx.lift();
    }
    if (ghost) {
      const touch = ev.pointerType !== "mouse";
      ghost.style.transform = `translate(${ev.clientX - 26}px, ${ev.clientY - (touch ? 78 : 26)}px)`;   // above the finger
      const i = cellAt(ev.clientX, ev.clientY - (touch ? 52 : 0));
      if (i !== drag.over) { drag.over = i; selCell = open(i) ? i : -1; drawSel(); }
      drag.lx = ev.clientX; drag.ly = ev.clientY - (touch ? 52 : 0);
    }
  });
  function endDrag(cancelled) {
    const d = drag; drag = null; hold.clear();
    if (ghost) { ghost.remove(); ghost = null; }
    if (!d || !game) return;
    if (!d.moved) { if (cancelled) return; if (d.seed != null) tapSeed(d.seed); else tapCell(d.cell); return; }
    if (d.dead || cancelled) { drawSel(); return; }
    const i = d.lx != null ? cellAt(d.lx, d.ly) : -1;
    const overTray = (() => { const r = trayEl.getBoundingClientRect(); return d.lx >= r.left - 10 && d.lx <= r.right + 10 && d.ly >= r.top - 20 && d.ly <= r.bottom + 30; })();
    if (open(i)) { plant(d.t, i); selCell = -1; drawSel(); }
    else if (overTray && d.cell != null) { lift(d.cell); selCell = -1; drawSel(); }
    else { selCell = -1; drawSel(); Sfx.bonk(); }
  }
  document.addEventListener("pointerup", (ev) => { if (drag && ev.pointerId === drag.id) endDrag(false); });
  document.addEventListener("pointercancel", () => { if (drag) hold.cancel(); });

  /* ---------- hints: take back wrong seeds first, then plant one right one ---------- */
  function hint() {
    if (!canPlay()) return;
    const p = P();
    const wrong = [];
    game.place.forEach((t, i) => { if (t >= 0 && p.tray[t] !== p.sol[i]) wrong.push(i); });
    if (wrong.length) {
      const pl = game.place.slice(); wrong.forEach((i) => { pl[i] = -1; });
      game.hints++;
      commit(pl, "lift");
      Sfx.hint();
      wrong.forEach((i) => ring(i));
      tip(wrong.length === 1 ? "Hint: that seed was in the wrong square, so it's back in the tray." : `Hint: ${wrong.length} seeds were in the wrong squares, so they're back in the tray.`, 4500);
      return;
    }
    // the empty square in the fullest word, so the hint finishes something if it can
    const empty = []; for (let i = 0; i < p.n * p.n; i++) if (open(i) && game.place[i] < 0) empty.push(i);
    if (!empty.length) return;
    const fill = (i) => Math.max(...runs.filter((ru) => ru.cells.includes(i)).map((ru) => ru.cells.filter((c) => letterAt(p, game.place, c)).length / ru.cells.length));
    const i = empty.sort((a, b) => fill(b) - fill(a) || a - b)[0];
    const used = new Set(game.place.filter((t) => t >= 0));
    let t = -1; for (let k = 0; k < p.tray.length; k++) if (!used.has(k) && p.tray[k] === p.sol[i]) { t = k; break; }
    if (t < 0) return;
    game.hints++;
    const pl = game.place.slice(); pl[i] = t;
    selSeed = -1;
    commit(pl, "plant");
    Sfx.hint(); ring(i); bounce(i);
    if (!game.solved) tip(`Hint: the ${p.sol[i]} goes here.`, 3000);
  }
  function ring(i) {
    const [x, y] = geo.at(i), g = el("g", { class: "hint-ring" }, layers.top);
    g.innerHTML = `<rect x="${x - 47}" y="${y - 47}" width="94" height="94" rx="20" fill="none" stroke="${ART.O}" stroke-width="13"/><rect x="${x - 47}" y="${y - 47}" width="94" height="94" rx="20" fill="none" stroke="#ffd45e" stroke-width="7"/>`;
    setTimeout(() => g.remove(), 3000);
  }

  /* ---------- status ---------- */
  function updateStatus() {
    const p = P(), ok = runs.filter((ru) => full2(ru) && WordGrid.isWord(runWord(p, game.place, ru))).length;
    const planted = game.place.filter((t) => t >= 0).length;
    HOUSE_STATUS.chip($("prog"), [["Words", `${game.solved ? runs.length : ok}/${runs.length}`], ["Planted", `${game.solved ? p.tray.length : planted}/${p.tray.length}`]]);
    syncButtons();
  }
  function syncButtons() {
    const g = game, off = !g || g.solved || busy || !!show;
    $("undo-btn").disabled = off || !(g.hist.length || g.before);
    $("restart-btn").disabled = off || !g.place.some((t) => t >= 0);
    $("hint-btn").disabled = off;
  }
  let tipTimer = 0;
  function tip(text, ms = 0, bad = false) {
    const t = $("hint-toast");
    clearTimeout(tipTimer);
    if (!text) { t.hidden = true; return; }
    t.textContent = text; t.hidden = false;
    t.classList.toggle("bad", !!bad);
    t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    if (ms) tipTimer = setTimeout(() => { t.hidden = true; }, ms);
  }
  function fitBoard() {
    if (!geo) return;
    const top = wrap.getBoundingClientRect().top + scrollY;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const below = side ? 0 : [".tray-wrap", ".hint-slot", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const vb = geo.vb.split(" ").map(Number), aspect = vb[2] / vb[3];
    const h = Math.max(160, innerHeight - (side ? Math.max(8, top) : top) - below - pad - 6);
    wrap.style.setProperty("--fit-w", Math.floor(h * aspect) + "px");
  }
  addEventListener("resize", () => { fitBoard(); drawWall(); });

  /* ---------- the win show ---------- */
  // One build to one finale: a sprout rings beside every word while the light starts turning golden, fireflies gather
  // and a snail sets off along the bottom plank; the bed bursts into flowers in a wave, the plank sprouts bloom, the
  // words ring faster and faster, and at THE climax every seed leaps at once as flowers burst out of the bed. The
  // same length at every size. 1.2 s of grace, then a tap skips to the end.
  let pending = null, cardAt = 0, reward = null;
  function record() {
    game.solved = true;
    const s = store.stats[P().diff] || (store.stats[P().diff] = { solved: 0, clean: 0 });
    s.solved++; if (!game.hints) s.clean++;
    reward = PLANT_REWARD.give(!!DEMO);
    winPrev = null; persist();
    pending = { winT: game.t, prevBest: winPrev };
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    (show.anims || []).forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } });
    document.removeEventListener("pointerdown", show.skip, true);
    document.removeEventListener("keydown", show.skip, true);
    if (show.chip) show.chip.remove();
    show = null;
  }
  function swallowNextClick() {
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener("click", eat, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.removeEventListener("click", eat, true), 600);
  }
  // a flower under every seed (petals peek out round the tile), built once; delay by the diagonal
  function flowersHTML(still, span = 1.6) {
    const p = P(), n = p.n, r = ART.rngOf(p.seed + 31);
    let s = "";
    for (let i = 0; i < n * n; i++) {
      if (p.sol[i] === "#") continue;
      const [x, y] = geo.at(i), d = ((((i / n) | 0) + (i % n)) / (2 * n - 2 || 1)) * span;
      s += `<g transform="translate(${x} ${y}) rotate(${(r() * 40 - 20).toFixed(0)})"><g class="${still ? "" : "bloom-in"}" style="animation-delay:${d.toFixed(2)}s">${ART.flower(0, 0, 58, (i * 3 + 1) % ART.BLOOM.length, 8)}</g></g>`;
    }
    return s;
  }
  function plankBlooms(still, step = 0.07) {
    return runs.map((ru, k) => { const [x, y] = spotOf(ru); return `<g transform="translate(${x} ${y})"><g class="${still ? "" : "bloom-in"}" style="animation-delay:${(k * step).toFixed(2)}s">${ART.leaf(0, 0, -160, 24, 13)}${ART.leaf(0, 0, -20, 24, 13)}${ART.flower(0, 0, 17, k % 5)}</g></g>`; }).join("");
  }
  function fireflies(still, t0 = 0, t1 = 0) {
    const p = P(), r = ART.rngOf(p.seed + 77), { W, H } = geo;
    let s = "";
    for (let k = 0; k < 10; k++) {
      // on the lines between the squares (and the planks), never on a letter
      const x = ART.B + (k % (p.n + 1)) * ART.U + (r() - 0.5) * 6, y = H * 0.55 + r() * (H * 0.45 - ART.B);   // the lower bed, so they never drift up over the header
      s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g class="${still ? "ff-still" : "ff-rise"}" style="animation-delay:${(t1 ? t0 + (t1 - t0) * Math.pow(k / 9, 0.85) : k * 0.18).toFixed(2)}s"><g class="ff-bob" style="animation-delay:${(-r() * 2).toFixed(2)}s">${ART.firefly(0, 0, 1.6)}</g></g></g>`;
    }
    return s;
  }
  const warmRect = (op = 0.18) => `<rect x="-10" y="-10" width="${geo.W + 20}" height="${geo.H + 20}" rx="18" fill="#ffc860" opacity="${op}"/>`;
  const snailAt = (cls) => `<g transform="translate(${geo.W * 0.5} ${geo.H - ART.B / 2 + 4})"><g class="${cls}">${ART.snail(0, 0, 0.9)}</g></g>`;
  // a flat four-point sparkle
  const sparkle = (r, col) => { const c = (r * 0.2).toFixed(1), R = r.toFixed(1); return `<path d="M0 -${R}Q${c} -${c} ${R} 0Q${c} ${c} 0 ${R}Q-${c} ${c} -${R} 0Q-${c} -${c} 0 -${R}Z" fill="${col}" stroke="${ART.O}" stroke-width="2.2" stroke-linejoin="round"/>`; };
  const ease = (s) => (s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2);   // close to the snail's ease-in-out lap
  // the snail's lap: from its spot on the bottom plank, right, up the right plank, along the top, down the left and
  // home, turning to follow the track. kf: keyframes for the snail (relative to its spot); sparks: points on its trail.
  const FOOT = 12.6;   // the snail's foot line below its spot (ART.snail at scale .9)
  function snailLoop() {
    const { W, H } = geo, B = ART.B, x0 = W * 0.5, y0 = H - B / 2 + 4, L = B / 2, Rt = W - B / 2, T = B / 2 + 4, rc = 34;
    const segs = [];   // straight runs and quarter turns, as [length, fn(t) -> [x, y, heading]]
    const line = (ax, ay, bx2, by2, h) => segs.push([Math.hypot(bx2 - ax, by2 - ay), (t) => [ax + (bx2 - ax) * t, ay + (by2 - ay) * t, h]]);
    const turn = (cx2, cy2, a0, h0) => segs.push([Math.PI * rc / 2, (t) => { const a = a0 - t * Math.PI / 2; return [cx2 + Math.cos(a) * rc, cy2 + Math.sin(a) * rc, h0 - t * 90]; }]);
    line(x0, y0, Rt - rc, y0, 0); turn(Rt - rc, y0 - rc, Math.PI / 2, 0);
    line(Rt, y0 - rc, Rt, T + rc, -90); turn(Rt - rc, T + rc, 0, -90);
    line(Rt - rc, T, L + rc, T, -180); turn(L + rc, T + rc, -Math.PI / 2, -180);
    line(L, T + rc, L, y0 - rc, -270); turn(L + rc, y0 - rc, -Math.PI, -270);
    line(L + rc, y0, x0, y0, -360);
    const tot = segs.reduce((a, q) => a + q[0], 0);
    const at2 = (s) => { let d = s * tot; for (const [len, fn] of segs) { if (d <= len + 1e-6) return fn(len ? d / len : 0); d -= len; } return segs[segs.length - 1][1](1); };
    const kf = [], sparks = [];
    for (let i = 0; i <= 48; i++) { const s = i / 48, [x, y, h] = at2(s); const k = Math.min(1, s / 0.08, (1 - s) / 0.08); kf.push({ offset: s, transform: `translate(${(x - x0).toFixed(1)}px, ${(y - y0).toFixed(1)}px) rotate(${h.toFixed(1)}deg) scale(${(1 + 0.45 * k).toFixed(2)})` }); }
    const r = ART.rngOf(P().seed + 9);
    for (let i = 0; i < 46; i++) {
      const s = (i + 0.5) / 46, [x, y] = at2(s);   // under the snail's foot (it turns about its foot), a little scattered
      sparks.push({ s, x: x + (r() - 0.5) * 22, y: y + FOOT + (r() - 0.5) * 22 });
    }
    return { kf, sparks };
  }
  function finishedLook() {
    stopShow();
    lastOk = null; drawAll();
    layers.sel.innerHTML = ""; layers.top.innerHTML = "";
    layers.flowers.innerHTML = flowersHTML(true);
    layers.sprouts.innerHTML = plankBlooms(true);
    layers.fx.innerHTML = warmRect() + snailAt("") + fireflies(true);
    updateStatus();
  }
  // a bob that grows smoothly (one animation): each swing a little bigger and quicker than the last
  function rampBob(secs, px0, px1, ms0, ms1) {
    const kf = [{ transform: "translateY(0px)", offset: 0 }], tot = secs * 1000;
    let t = 0;
    while (t < tot - 1) { const u = t / tot, ms = ms0 + (ms1 - ms0) * u, px = px0 + (px1 - px0) * u; kf.push({ transform: `translateY(${(-px).toFixed(1)}px)`, offset: Math.min(1, (t + ms / 2) / tot) }); t += ms; kf.push({ transform: "translateY(0px)", offset: Math.min(1, t / tot) }); }
    kf[kf.length - 1].offset = 1;
    return kf.filter((k, i) => i === 0 || k.offset > kf[i - 1].offset || i === kf.length - 1);
  }
  function win() {
    if (!game || !pending) return;
    const { winT, prevBest } = pending; pending = null;
    stopShow(); Sfx.stopWin(); tip("");
    fillWinCard(winT, prevBest);
    PLANT_REWARD.ready().then(() => { if (game && game.solved) fillWinCard(winT, prevBest); });   // the plant drawings may still be on their way
    const toCard = () => { stopShow(); if (game && game.solved) { finishedLook(); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { finishedLook(); setTimeout(toCard, 900); return; }
    // ONE build to ONE finale (Jaime, 12-30: no false endings). Every beat starts before the last one ends; the golden
    // light, the fireflies and the snail start early and only ever grow; the words ring faster and faster in the
    // run-up; THE climax: every seed leaps at once, every flower swells and a burst of flowers blows out of the bed on
    // the biggest chord; a short settle, then the card. The same length at every size.
    const n = runs.length, wordStep = 1.6 / n, words = 0.3, bloom = 1.9, planks = 2.5, snail = 1.0, glow = 0.2, run = 4.9, climax = 7.0, end = 8.6;
    const plan = { words, wordStep, n, bloom, planks, snail, glow, run, climax, end };
    Sfx.win(plan);
    const timers = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000)), anims = [];
    const ring = (ru, big) => ru.cells.forEach((c, q) => { const g = layers.tiles.querySelector(`.cell[data-i="${c}"] .tile`); if (g) { g.style.animationDelay = big ? "0s" : (q * 0.05).toFixed(2) + "s"; g.classList.remove("plop"); void g.getBoundingClientRect(); g.classList.add("plop"); } });
    // 1. every word rings in turn: its seeds hop and its sprout pops
    runs.forEach((ru, k) => at(words + k * wordStep, () => {
      ring(ru);
      const sp = layers.sprouts.children[k]; if (sp && sp.firstChild) { sp.firstChild.classList.remove("pop"); void sp.getBoundingClientRect(); sp.firstChild.classList.add("pop"); }
    }));
    // 2. the bed bursts into flowers from the top-left corner (while the last words still ring)
    at(bloom, () => { layers.flowers.innerHTML = flowersHTML(false, 2.6); });
    // 3. the sprouts on the planks open into flowers, one after another
    at(planks, () => { layers.sprouts.innerHTML = plankBlooms(false, 1.6 / Math.max(1, n)); });
    // the golden light, the fireflies and the snail: from the start, only ever growing until the climax
    const w = el("g", {}, layers.fx); w.innerHTML = warmRect(0.3);
    const c = climax / end;
    anims.push(w.animate([{ opacity: 0 }, { opacity: 0.3, offset: c * 0.6 }, { opacity: 0.55, offset: c * 0.97 }, { opacity: 1, offset: c + 0.03 }, { opacity: 0.6 }], { duration: end * 1000, fill: "forwards" }));
    let snailG = null;
    at(snail, () => { const sn = el("g", {}, layers.fx); sn.innerHTML = snailAt("snail-in"); const s1 = sn.querySelector(".snail-in"); if (s1) { s1.style.animationDuration = "4.5s"; } snailG = s1; });
    el("g", {}, layers.fx).innerHTML = fireflies(false, 1.2, climax - 0.9);
    // a burst of flowers, built once and parked in the middle of the bed until the climax
    const rr = ART.rngOf(P().seed + 5), burst = el("g", {}, layers.fx);
    // the new climax: a loop of track round the board on the planks (the snail's own spot, round every corner and home),
    // with flat sparkles parked along it that twinkle on as the snail passes
    const loop = NEW_BURST ? snailLoop() : null;
    if (loop) burst.innerHTML = loop.sparks.map((q, k) => `<g transform="translate(${q.x.toFixed(0)} ${q.y.toFixed(0)})"><g class="bb" style="opacity:0">${k % 3 === 1 ? `<circle r="5" fill="#ffe680" stroke="${ART.O}" stroke-width="1.8"/>` : sparkle(k % 4 === 0 ? 17 : 12, ["#ffd34d", "#fff1c4", "#ff9fb8", "#9fd3f0"][k % 4])}</g></g>`).join("");
    else burst.innerHTML = Array.from({ length: 26 }, (_, k) => `<g transform="translate(${(geo.W / 2).toFixed(0)} ${(geo.H / 2).toFixed(0)})"><g class="bb" style="opacity:0">${ART.flower(0, 0, 15 + rr() * 8, k % 5)}</g></g>`).join("");
    // 4. the run-up: the words ring faster and faster
    let t = run, gap = 0.4, k = 0;
    while (t < climax - 0.12) { const ru = runs[k % n]; at(t, () => ring(ru)); t += gap; gap = Math.max(0.09, gap * 0.88); k++; }
    // under the build: the seeds start to bob, gently and then more (added on top of their hops)
    const kfT = rampBob(climax - 1.9, 2, 6, 700, 360);
    at(1.9, () => layers.tiles.querySelectorAll(".cell .tile").forEach((g, q) => anims.push(g.animate(kfT, { duration: (climax - 1.9) * 1000, delay: (q % 4) * 60, easing: "ease-in-out", composite: "add" }))));
    // 5. THE CLIMAX: every seed leaps at once, every flower swells, the flowers burst out
    at(climax, () => {
      runs.forEach((ru) => ring(ru, true));
      layers.tiles.querySelectorAll(".cell .tile").forEach((g) => anims.push(g.animate([{ transform: "none" }, { transform: "translateY(-14px) scale(1.24)", offset: 0.35 }, { transform: "translateY(1px) scale(.97)", offset: 0.7 }, { transform: "none" }], { duration: 760, easing: "ease-out" })));
      $("board").querySelectorAll(".bloom-in").forEach((b) => anims.push(b.animate([{ transform: "scale(1)" }, { transform: "scale(1.25) rotate(8deg)", offset: 0.35 }, { transform: "scale(1)" }], { duration: 700, easing: "ease-out" })));
      if (loop) {
        const LAP = 1250;
        if (snailG) {   // turn about its foot, so it keeps to the planks round the corners
          const bb = snailG.getBBox();
          snailG.style.transformBox = "fill-box"; snailG.style.transformOrigin = `${(-bb.x).toFixed(1)}px ${(FOOT - bb.y).toFixed(1)}px`;
          anims.push(snailG.animate(loop.kf, { duration: LAP, easing: "ease-in-out" }));
        }
        burst.querySelectorAll(".bb").forEach((b, q) => {
          const sp = loop.sparks[q], tw = (q % 2 ? 1 : -1) * 40;
          anims.push(b.animate([{ opacity: 0, transform: "scale(.2) rotate(0deg)" }, { opacity: 1, transform: `scale(1.35) rotate(${tw}deg)`, offset: 0.25 }, { opacity: 1, transform: `scale(.9) rotate(${tw * 1.5}deg)`, offset: 0.6 }, { opacity: 0, transform: `scale(.5) rotate(${tw * 2}deg)` }], { duration: 900, delay: ease(sp.s) * LAP, easing: "ease-out", fill: "both" }));
        });
      }
      else burst.querySelectorAll(".bb").forEach((b, q) => {
        const a = (q / 26) * 6.283 + rr() * 0.3, d = 170 + rr() * 150, dx = Math.cos(a) * d, dy = Math.sin(a) * d;
        anims.push(b.animate([{ opacity: 0, transform: `translate(${(dx * 0.35).toFixed(0)}px, ${(dy * 0.35).toFixed(0)}px) scale(.3)` }, { opacity: 1, transform: `translate(${(dx * 0.85).toFixed(0)}px, ${(dy * 0.85).toFixed(0)}px) scale(1.1) rotate(90deg)`, offset: 0.35 }, { opacity: 0, transform: `translate(${dx.toFixed(0)}px, ${(dy + 70).toFixed(0)}px) scale(.8) rotate(200deg)` }], { duration: 1500, easing: "ease-out", fill: "forwards" }));
      });
    });
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(end + 0.3, toCard);
    const finish = () => { Sfx.stopWin(); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) {
        if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); }
        return;
      }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, skip, finish, chip, anims };
    syncButtons();
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  function fillWinCard(winT, prevBest) {
    const p = P(), hints = game.hints | 0, plant = reward;
    $("win-thumb").innerHTML = plant && plant.svg ? plant.svg(130) : `<svg viewBox="-30 -30 60 60">${ART.flower(0, 0, 26, 0, 8)}</svg>`;
    const across = runs.filter((ru) => ru.dir === "a").map((ru) => runWord(p, game.place, ru)), down = runs.filter((ru) => ru.dir === "d").map((ru) => runWord(p, game.place, ru));
    $("win-words").innerHTML = `<b>Across</b> ${across.join(" · ")}<br><b>Down</b> ${down.join(" · ")}`;
    $("win-info").textContent = `${runs.length} words` + (hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
    $("win-plant").innerHTML = plant && plant.name ? `${plant.fresh ? "A new plant:" : "An old favourite:"} <b>${plant.name.replace(/[&<>]/g, "")}</b><small>${plant.line}</small>` : "";
    $("win-plant").hidden = !(plant && plant.name);
    if (window.FIND_CARD && plant && plant.name) $("win-plant").appendChild(FIND_CARD.readButton(() => FIND_CARD.plant(plant)));   // its plaque, as in the museum (house/js/find-card.js)
    const st = store.stats[p.diff] || { solved: 1 };
    $("win-best").textContent = `${DIFF_NAME[p.diff]} gardens in bloom: ${st.solved}`;
    HOUSE_CLOCK.bestLine($("win-best-t"), winT, prevBest);   // the house "New best time!" line, only on a real new best
  }
  function cardOverBoard() {
    const card = $("win-modal").querySelector(".win-card");
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const o = card.offsetParent ? card.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    if (!b.height || h > innerHeight - 16) return;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 8, b.top + b.height / 2 - h / 2));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  addEventListener("resize", cardOverBoard);
  function showWinCard() { $("win-modal").hidden = false; cardAt = performance.now(); cardOverBoard(); $("win-new-btn").focus({ preventScroll: true }); }
  function closeWinCard() { $("win-modal").hidden = true; }

  /* ---------- how to play ---------- */
  const sv = (vb, s) => `<svg viewBox="${vb}" aria-hidden="true">${s}</svg>`;
  // a little 3 x 3 bed: sol "CAT/APE/BET"-like; letters "" for empty; glow marks the words
  function miniBed(sol, shown, extra = "") {
    const p = { n: Math.round(Math.sqrt(sol.length)), seed: 4, sol, givens: [] };
    const g = ART.geometry(p), rr = SQ.runs(p), place = [...shown];
    const ok = rr.map((ru) => ru.cells.every((c) => place[c] && place[c] !== " ") && WordGrid.isWord(ru.cells.map((c) => place[c]).join("")));
    const inW = new Set(); rr.forEach((ru, k) => { if (ok[k]) ru.cells.forEach((c) => inW.add(c)); });
    let s = ART.bed(g, p);
    for (let i = 0; i < sol.length; i++) { const [x, y] = g.at(i); s += sol[i] === "#" ? ART.hedge(x, y, i + 3) : place[i] && place[i] !== " " ? ART.tile(x, y, place[i], inW.has(i) ? "glow" : "in") : ART.hole(x, y); }
    rr.forEach((ru, k) => { if (!ok[k]) return; const last = ru.cells[ru.cells.length - 1], [x, y] = g.at(last); s += ART.sprout(ru.dir === "a" ? g.W - ART.B / 2 - 2 : x, ru.dir === "a" ? y : g.H - ART.B / 2 - 2, 1, k); });
    return sv(g.vb, s + extra);
  }
  const seedRow = (letters) => `<div class="how-seeds">${letters.split("").map((ch) => `<span class="seed mini"><span>${ch}</span></span>`).join("")}</div>`;
  const HSOL = "CATAPETEN";   // CAT APE TEN across; CAT APE TEN down too (a word square, for the picture)
  const HOW = [
    () => ({ pic: miniBed(HSOL, "CAT      ") + seedRow("APETEN"), text: "<b>Tap a seed</b> in the tray, then <b>tap a square</b> in the bed to plant it. Or drag it there. Tap a planted seed to send it back." }),
    () => ({ pic: miniBed(HSOL, "CATAPE   "), text: "Make <b>every row across</b> and <b>every column down</b> read a word. A word's seeds turn <b>green</b> and a sprout comes up beside it." }),
    () => ({ pic: miniBed(HSOL, HSOL), text: "Every seed planted and every line a word: the garden blooms. Each bed has <b>one answer</b>, and a few seeds may be planted for you. Every bed you solve finds a new <b>plant</b>, mostly cacti and succulents, and it grows in the museum <b>Conservatory</b>. All five plant games fill the same 100." }),
    () => ({ pic: hardPic(), text: "On <b>Hard</b>, little <b>box hedges</b> sit in some corners, like a mini crossword: words stop at a hedge. <b>Hint</b> takes back a seed in the wrong square, or plants a right one. Typing works too." }),
  ];
  // a Hard bed with its hedges, the top two rows planted (the same bed every time)
  function hardPic() {
    const hp = SQ.generate("hard", 12);
    return miniBed(hp.sol, [...hp.sol].map((ch, i) => (ch !== "#" && i < hp.n * 2 ? ch : " ")).join(""));
  }
  let howAt = 0;
  function drawHow() {
    const pg = HOW[howAt]();
    $("how-page").innerHTML = pg.pic + `<p>${pg.text}</p>`;
    $("how-dots").innerHTML = HOW.map((_, k) => `<i class="${k === howAt ? "on" : ""}"></i>`).join("");
    $("how-back").disabled = howAt === 0;
    $("how-next").textContent = howAt === HOW.length - 1 ? "Play" : "Next";
  }
  function openHow() { if (show) show.finish(); howAt = 0; drawHow(); $("how-modal").hidden = false; $("how-modal").querySelector(".card").scrollTop = 0; $("how-next").focus({ preventScroll: true }); }
  function closeHow() { $("how-modal").hidden = true; }
  HOUSE_CLOCK.mountSwitch($("how-foot"), $("how-close"));   // "Show the clock", one switch for the whole arcade
  $("how-btn").onclick = openHow;
  $("how-next").addEventListener("click", (ev) => { ev.stopPropagation(); if (howAt < HOW.length - 1) { howAt++; drawHow(); Sfx.tap(); } else closeHow(); });
  $("how-back").addEventListener("click", (ev) => { ev.stopPropagation(); if (howAt > 0) { howAt--; drawHow(); Sfx.tap(); } });
  $("how-modal").addEventListener("click", () => { $("how-modal").hidden = true; });

  /* ---------- buttons ---------- */
  function ask(text, yes) {
    $("confirm-text").textContent = text;
    $("confirm-modal").hidden = false;
    $("confirm-yes").onclick = () => { $("confirm-modal").hidden = true; yes(); };
    $("confirm-no").onclick = () => { $("confirm-modal").hidden = true; };
    $("confirm-no").focus();
  }
  $("confirm-modal").addEventListener("click", (ev) => { if (ev.target === $("confirm-modal")) $("confirm-modal").hidden = true; });
  const inProgress = () => game && !game.solved && game.place.some((t) => t >= 0);
  $("undo-btn").onclick = undo;
  $("restart-btn").onclick = restart;
  $("hint-btn").onclick = hint;
  function syncSound() {
    Sfx.setEnabled(store.sound);
    const b = $("sound-btn");
    b.setAttribute("aria-pressed", String(store.sound)); b.setAttribute("aria-label", store.sound ? "Sound on" : "Sound off"); b.title = store.sound ? "Sound on" : "Sound off";
  }
  $("sound-btn").onclick = () => { store.sound = !store.sound; saveStore(); syncSound(); if (store.sound) Sfx.tap(); };
  syncSound();
  $("new-btn").onclick = () => {
    if (inProgress()) ask("Start a new puzzle? This garden bed will be lost.", () => { delete store.games[store.diff]; newGame(); });
    else { delete store.games[store.diff]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[store.diff]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("The garden in bloom. Tap New for a fresh bed.", 4000); };
  $("win-modal").addEventListener("click", (ev) => {
    if (ev.target !== $("win-modal") || performance.now() - cardAt < 400) return;
    $("admire-btn").click();
  });
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (!$("confirm-modal").hidden) $("confirm-no").click();
      else if (!$("win-modal").hidden) $("admire-btn").click();
      else if (!$("how-modal").hidden) closeHow();
      else if (selCell >= 0 || selSeed >= 0) { selCell = -1; selSeed = -1; drawSel(); drawTray(); }
      return;
    }
    if (modalOpen() || !game) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey || !canPlay()) return;
    const p = P(), n = p.n, k = ev.key;
    const moveSel = (dr, dc) => {
      let i = selCell < 0 ? 0 : selCell;
      for (let s = 0; s < n * n; s++) { const r = (((i / n) | 0) + dr + n) % n, c = ((i % n) + dc + n) % n; i = r * n + c; if (p.sol[i] !== "#") break; }
      selCell = i; drawSel();
    };
    if (k === "ArrowLeft") { ev.preventDefault(); moveSel(0, -1); }
    else if (k === "ArrowRight") { ev.preventDefault(); moveSel(0, 1); }
    else if (k === "ArrowUp") { ev.preventDefault(); moveSel(-1, 0); }
    else if (k === "ArrowDown") { ev.preventDefault(); moveSel(1, 0); }
    else if (k === "Backspace" || k === "Delete") {
      ev.preventDefault();
      if (selCell >= 0 && open(selCell) && game.place[selCell] >= 0) lift(selCell);
      else { let i = selCell; for (let s = 0; s < n * n && i > 0; s++) { i--; if (open(i) && game.place[i] >= 0) { lift(i); selCell = i; drawSel(); break; } } }
    } else if (/^[a-zA-Z]$/.test(k)) {
      const ch = k.toUpperCase(), used = new Set(game.place.filter((t) => t >= 0));
      let t = -1; for (let q = 0; q < p.tray.length; q++) if (!used.has(q) && p.tray[q] === ch) { t = q; break; }
      if (selCell < 0 || !open(selCell)) selCell = nextEmpty(-1);
      if (t < 0) { tip(`No ${ch} left in the tray.`, 2000); Sfx.bonk(); return; }
      if (selCell >= 0) { const i = selCell; plant(t, i); if (!game.solved) { selCell = nextEmpty(i); drawSel(); } }
    }
  });
  function syncPickers() { document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff))); }
  function switchTo(change) { persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => persist());

  /* ---------- the wall ---------- */
  function drawWall() { const w = innerWidth, h = innerHeight, svg = $("page-wall"); svg.setAttribute("viewBox", `0 0 ${w} ${h}`); svg.innerHTML = ART.wall(w, h, 4242); }
  drawWall();
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBoard);

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.played = true; store.games = {}; store.next = {};
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = SQ.generate(store.diff, +(Q.get("seed") || 4242));
    const g = freshGame(p);
    if (DEMO === "mid") {   // plant all but `left` seeds in their right squares
      const left = +Q.get("left") || 3, used = new Set();
      const cells = []; for (let i = 0; i < p.n * p.n; i++) if (p.sol[i] !== "#" && !p.givens.includes(i)) cells.push(i);
      cells.slice(0, Math.max(0, cells.length - left)).forEach((i) => { for (let t = 0; t < p.tray.length; t++) if (!used.has(t) && p.tray[t] === p.sol[i]) { used.add(t); g.place[i] = t; break; } });
    }
    startGame(g);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  window.__square = {
    get game() { return game; }, store, hint, undo, restart, plant, tapCell, tapSeed,
    // plant every seed but one in its right square, then the last one for real, so the show plays as in a game
    demoWin() {
      if (!game || game.solved) return 0;
      if (!$("how-modal").hidden) closeHow();
      const p = P(), pl = new Array(p.n * p.n).fill(-1), used = new Set();
      const cells = []; for (let i = 0; i < p.n * p.n; i++) if (p.sol[i] !== "#" && !p.givens.includes(i)) cells.push(i);
      cells.forEach((i) => { for (let t = 0; t < p.tray.length; t++) if (!used.has(t) && p.tray[t] === p.sol[i]) { used.add(t); pl[i] = t; break; } });
      const last = cells[cells.length - 1], lt = pl[last]; pl[last] = -1;
      game.place = pl; lastOk = null; drawAll(); updateStatus();
      plant(lt, last);
      return 1;
    },
    // the robot's tap check: a touch tap on a tray seed, then on an empty square, through the real handlers
    touchTap() {
      if (!$("how-modal").hidden) closeHow();
      const seed = trayEl.querySelector(".seed:not(.gone)"); if (!seed) throw new Error("no seed in the tray");
      const t = +seed.dataset.t, i = nextEmpty(-1);
      const tap = (target, x, y) => { const o = { clientX: x, clientY: y, pointerId: 5, pointerType: "touch", isPrimary: true, button: 0, bubbles: true, cancelable: true }; target.dispatchEvent(new PointerEvent("pointerdown", o)); target.dispatchEvent(new PointerEvent("pointerup", o)); };
      const r = seed.getBoundingClientRect(); tap(seed, r.x + r.width / 2, r.y + r.height / 2);
      const [x, y] = geo.at(i), m = board.getScreenCTM(), pt = new DOMPoint(x, y).matrixTransform(m);
      tap(board, pt.x, pt.y);
      if (game.place[i] !== t) throw new Error("a touch tap on a seed and then a square did not plant it");
      return 1;
    },
  };
})();
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
