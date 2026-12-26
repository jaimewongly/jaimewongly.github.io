// Fish Tanks: an Aquarium logic puzzle.
// A tank's state is its water level L (a row number): every square of the tank in row >= L is water.
(() => {
  const A = window.ART, P = window.PUZZLES;
  const $ = id => document.getElementById(id);
  const SIZES = ["6", "8", "10", "12"];
  const DIFFS = [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]];
  const FISH_NAMES = ["coral", "sunny", "lilac", "mint"];
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- saving ----------
  const KEY = "fishtanks.v1";
  let save;
  try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { save = {}; }
  // a damaged save never stops the game: anything malformed is dropped
  const isObj = o => !!o && typeof o === "object" && !Array.isArray(o);
  if (!isObj(save)) save = {};
  for (const k of ["progress", "best", "done"]) if (!isObj(save[k])) save[k] = {};
  for (const k of Object.keys(save.done)) if (!isObj(save.done[k]) && save.done[k] !== true) delete save.done[k];
  for (const k of Object.keys(save.progress)) if (!isObj(save.progress[k])) delete save.progress[k];
  // Endless, per board ("6-easy"): { n: solved, best: seconds, cur: the puzzle being played }; ready: made ahead
  if (!save.endless || typeof save.endless !== "object") save.endless = {};
  if (!save.ready || typeof save.ready !== "object") save.ready = {};
  save.colours ??= true;
  if (!SIZES.includes(save.size)) save.size = "6";
  if (!DIFFS.some(d => d[0] === save.diff)) save.diff = "easy";
  if (save.mode !== "endless") save.mode = "levels";
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

  const fmt = s => { s = Math.floor(s); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, "0")}`; };
  const pkey = (n, d, i) => `${n}-${d}-${i}`;

  // ---------- menu ----------
  function tabs(el, items, cur, pick) {
    el.innerHTML = items.map(([v, label]) =>
      `<button class="tab${v === cur ? " active" : ""}" role="tab" aria-selected="${v === cur}" data-v="${v}">${label}</button>`).join("");
    el.querySelectorAll("button").forEach(b => b.onclick = () => pick(b.dataset.v));
  }
  function showMenu() {
    stopTimer();
    stopShow();
    $("play").hidden = true; $("menu").hidden = false; $("win").hidden = true;
    tabs($("sizeTabs"), SIZES.map(s => [s, `${s}×${s}`]), save.size, v => { save.size = v; store(); showMenu(); });
    tabs($("diffTabs"), DIFFS, save.diff, v => { save.diff = v; store(); showMenu(); });
    const list = P[save.size][save.diff];
    let done = 0, nextIdx = -1;
    const endless = save.mode === "endless";
    document.querySelectorAll("#modes .pm-card").forEach(b => { const on = b.dataset.m === save.mode; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    const allDone = Object.keys(save.done).length, eAll = Object.values(save.endless).reduce((a, e) => a + (e && e.n || 0), 0);
    $("stLevels").textContent = `${allDone} solved`;
    $("stEndless").textContent = eAll ? `${eAll} solved` : "Never runs out";
    const board = `${save.size}×${save.size} ${DIFFS.find(x => x[0] === save.diff)[1]}`;
    $("panelTitle").innerHTML = (endless ? HOUSE_ICONS.svg("endless") + " Endless · " : "Levels · ") + board;
    $("list").hidden = endless; $("endlessPanel").hidden = !endless;
    renderEndless();
    $("list").innerHTML = list.map((_, i) => {
      const k = pkey(save.size, save.diff, i), d = save.done[k];
      if (d) done++; else if (nextIdx < 0) nextIdx = i;
      const busy = !d && save.progress[k] ? `<span class="busy" title="in progress"></span>` : "";
      const icon = d ? A.fish(FISH_NAMES[i % 4], "joy", 'class="ic"') : `<span class="n">${i + 1}</span>`;
      const t = d ? `<span class="t">${i + 1} · ${fmt(save.best[k] || 0)}</span>` : "";
      return `<button class="pz${d ? " done" : ""}" data-i="${i}" aria-label="Puzzle ${i + 1}${d ? ", solved" : ""}">${busy}${icon}${t}</button>`;
    }).join("");
    if (nextIdx >= 0) $("list").children[nextIdx].classList.add("next");
    $("list").querySelectorAll(".pz").forEach(b => b.onclick = () => openPuzzle(save.size, save.diff, +b.dataset.i));
    $("menuNote").innerHTML = endless ? "never runs out" : done === list.length ? `All ${list.length} solved! ${HOUSE_ICONS.svg("fish")}` :
      `${done} of ${list.length} solved`;
  }

  // ---------- Endless: a fresh puzzle every time ----------
  // A Web Worker runs the same search and checks as tools/generate.py; one puzzle per board is kept ready.
  const bk = (n, d) => n + "-" + d;
  const goodP = (p, N) => p && typeof p.r === "string" && p.r.length === N * N && Array.isArray(p.rows) && p.rows.length === N && Array.isArray(p.cols) && p.cols.length === N;
  const E = (n, d) => { const k = bk(n, d); return (save.endless[k] = save.endless[k] && typeof save.endless[k] === "object" ? save.endless[k] : {}); };
  let worker = null, making = null, waitingFor = null;
  function fill(n, d) {
    const k = bk(n, d);
    if (making || goodP(save.ready[k], +n)) return;
    if (worker === null) {
      try { worker = new Worker("js/worker.js?v=20261221"); worker.onmessage = (e) => made(e.data); }
      catch (e) { worker = false; }
    }
    making = k;
    const seed = (Math.random() * 4294967296) >>> 0;
    if (worker) worker.postMessage({ n: +n, diff: d, seed });
    else setTimeout(() => made({ n: +n, diff: d, p: TankGen.generate(+n, d, seed) }), 0);
  }
  function made({ n, diff: d, p }) {
    const k = bk(n, d);
    making = null;
    if (goodP(p, n)) { save.ready[k] = p; store(); }
    if (waitingFor === k) { waitingFor = null; if (!$("menu").hidden && save.size === String(n) && save.diff === d) openEndless(String(n), d, true); else renderEndless(); }
    else if (!$("menu").hidden) renderEndless();
    fill(save.size, save.diff);   // keep the board she's on ready
  }
  function renderEndless() {
    const e = E(save.size, save.diff), k = bk(save.size, save.diff), wait = waitingFor === k;
    $("endlessBtn").classList.toggle("waiting", wait);
    $("endlessTitle").textContent = wait ? "Filling new tanks…" : "Play a new puzzle";
    $("endlessSub").textContent = wait ? "Just a moment" : "";
    $("carryBtn").hidden = wait || !(goodP(e.cur, +save.size) && save.progress["endless-" + k]);
    $("eSolved").textContent = e.n || 0; $("eBest").textContent = e.best ? fmt(e.best) : "–";
    fill(save.size, save.diff);
  }
  function openEndless(n, d, fresh) {
    const e = E(n, d), k = bk(n, d);
    if (fresh || !goodP(e.cur, +n)) {
      if (!goodP(save.ready[k], +n)) { waitingFor = k; renderEndless(); fill(n, d); return; }
      e.cur = save.ready[k]; delete save.ready[k];
      delete save.progress["endless-" + k];
      store();
      fill(n, d);
    }
    openPuzzle(n, d, -1, false, e.cur);
  }
  $("endlessBtn").onclick = () => { if (waitingFor !== bk(save.size, save.diff)) openEndless(save.size, save.diff, true); };
  $("carryBtn").onclick = () => openEndless(save.size, save.diff, false);
  document.querySelectorAll("#modes .pm-card").forEach(b => b.onclick = () => { save.mode = b.dataset.m; store(); showMenu(); });

  // ---------- a puzzle ----------
  let G = null; // current game

  // i = the puzzle's number in the curated list, or -1 with `endless` = the Endless puzzle to play
  function openPuzzle(n, d, i, fresh = false, endless = null) {
    endWin();
    const p = endless || P[n][d][i], N = +n;
    const regions = [...Array(N)].map((_, r) => p.r.slice(r * N, r * N + N).split(""));
    const tanks = {};
    regions.forEach((row, r) => row.forEach((t, c) => {
      (tanks[t] ||= { cells: [], top: r, bot: r }).cells.push([r, c]);
      tanks[t].top = Math.min(tanks[t].top, r); tanks[t].bot = Math.max(tanks[t].bot, r);
    }));
    const k = endless ? "endless-" + bk(n, d) : pkey(n, d, i), saved = save.progress[k], solved = !endless && !!save.done[k] && !fresh && !saved;
    const num = endless ? (E(n, d).n || 0) + 1 : i + 1;
    G = { n, d, i: endless ? num - 1 : i, N, k, p, regions, tanks, level: {}, air: new Set(), undo: [], elapsed: 0, done: solved, prevOk: null, endless: !!endless };
    for (const t in tanks) G.level[t] = tanks[t].bot + 1;
    if (saved) { Object.assign(G.level, saved.lv); G.air = new Set(Array.isArray(saved.air) ? saved.air : []); G.elapsed = saved.t || 0; }
    if (G.done) { // show the solved board
      Object.assign(G.level, save.done[k].lv || {});
      G.elapsed = save.best[k] || 0;
    }
    save.size = n; save.diff = d; store();
    $("board").classList.remove("settled");
    $("menu").hidden = true; $("play").hidden = false; $("win").hidden = true; $("play").classList.remove("won");
    $("pTitle").innerHTML = endless ? `${DIFFS.find(x => x[0] === d)[1]} · ${HOUSE_ICONS.svg("endless")} ${num}` : `${DIFFS.find(x => x[0] === d)[1]} · Puzzle ${i + 1}`;
    $("pSub").textContent = `${N} × ${N}`;
    setMode("water");
    render({});
    G.prevOk = okSets();
    updateTools();
    $("timer").textContent = fmt(G.elapsed);
    if (G.done) { $("board").classList.add("locked"); status(`Solved in ${fmt(save.best[k] || 0)}. Restart to play it again.`); }
    else { $("board").classList.remove("locked"); status(saved ? "Welcome back! Your tanks are just as you left them." : "Tap a square to fill its tank up to there."); startTimer(); }
  }

  function waterGrid(level = G.level) {
    return G.regions.map((row, r) => row.map((t, c) => r >= level[t] ? 1 : (G.air.has(r + "," + c) ? -1 : 0)));
  }
  function counts(w) {
    return { rows: w.map(row => row.filter(v => v === 1).length),
             cols: w[0].map((_, c) => w.filter(row => row[c] === 1).length) };
  }
  function okSets(w = waterGrid()) {
    const c = counts(w), s = new Set();
    c.rows.forEach((h, r) => h === G.p.rows[r] && s.add("r" + r));
    c.cols.forEach((h, k) => h === G.p.cols[k] && s.add("c" + k));
    return s;
  }

  function render(anim, extra = {}) {
    const w = waterGrid(), c = counts(w);
    const st = (h, want) => !save.colours && !extra.allOk ? "" : h === want ? "ok" : h > want ? "over" : "";
    const ok = okSets(w), pop = new Set(), newOk = [], newOver = [];
    if (G.prevOk && save.colours) ok.forEach(x => G.prevOk.has(x) || (pop.add(x), newOk.push(x)));
    if (extra.allOk) ok.forEach(x => pop.add(x));
    const over = new Set();
    c.rows.forEach((h, r) => h > G.p.rows[r] && over.add("r" + r));
    c.cols.forEach((h, k) => h > G.p.cols[k] && over.add("c" + k));
    if (G.prevOver && save.colours) over.forEach(x => G.prevOver.has(x) || newOver.push(x));
    G.prevOk = ok; G.prevOver = over;
    $("board").innerHTML = A.board(G.regions, w, {
      tints: true, clues: { rows: G.p.rows, cols: G.p.cols }, bigClues: G.N >= 10, wall: G.N >= 10 ? 0.1 : 0.085,
      rowState: c.rows.map((h, r) => st(h, G.p.rows[r])), colState: c.cols.map((h, k) => st(h, G.p.cols[k])),
      rise: anim.rise, drain: anim.drain, pour: anim.pour, pop,
    });
    G.svg = $("board").querySelector("svg");
    if (G.hoverT) highlight(G.hoverT);
    return { newOk, newOver };
  }

  // ---------- changing the water ----------
  function snapshot() { return { level: { ...G.level }, air: [...G.air] }; }
  function pushUndo() { G.undo.push(snapshot()); if (G.undo.length > 300) G.undo.shift(); }

  function setLevel(t, L, tapCol) {
    const old = G.level[t];
    if (L === old) return false;
    if (L < old) SND.fill(1 - L / G.N, old - L); else SND.drain(L - old);
    SND.buzz("select");
    const tk = G.tanks[t], anim = {};
    if (L < old) {           // rising
      anim.rise = {};
      tk.cells.forEach(([r, c]) => {
        if (r >= L && r < old) { anim.rise[r + "," + c] = reduced() ? 0 : (old - 1 - r) * 90; G.air.delete(r + "," + c); }
      });
      if (tapCol !== undefined && !reduced()) {
        let from = L;   // pour from the highest square straight above that is still this tank
        while (from > 0 && G.regions[from - 1][tapCol] === t) from--;
        anim.pour = { c: tapCol, from, to: L };
      }
    } else {                 // draining
      anim.drain = tk.cells.filter(([r]) => r >= old && r < L);
      if (reduced()) anim.drain = [];
    }
    G.level[t] = L;
    G.anim = anim;
    return true;
  }

  function tapWater(r, c) {
    const t = G.regions[r][c], L = G.level[t];
    pushUndo();
    let changed;
    if (r === L) { changed = setLevel(t, r + 1); }    // the top water row: lower one level
    else changed = setLevel(t, r, c);                  // fill (or drain) to this row
    if (!changed) { G.undo.pop(); return; }
    afterChange();
  }

  // Air marks cover a tank's whole row (water is flat, so those squares always match).
  function rowCells(t, r) { return G.tanks[t].cells.filter(([rr]) => rr === r).map(([rr, cc]) => rr + "," + cc); }
  function airAt(r, c, paint) {
    const t = G.regions[r][c];
    const keys = rowCells(t, r);
    if (paint === undefined) paint = !G.air.has(r + "," + c) || r >= G.level[t];
    let changed = false;
    if (paint && r >= G.level[t]) { setLevel(t, r + 1); changed = true; }
    keys.forEach(k => {
      if (paint && !G.air.has(k)) { G.air.add(k); changed = true; }
      if (!paint && G.air.has(k)) { G.air.delete(k); changed = true; }
    });
    return { changed, paint };
  }

  function afterChange() {
    const fb = render(G.anim || {});
    G.anim = null;
    saveProgress();
    updateTools();
    if (okSets().size === G.N * 2) win();
    else {
      hint();
      clearTimeout(G.fbTimer);
      if (fb.newOver.length) G.fbTimer = setTimeout(() => SND.boop(), 260);
      else if (fb.newOk.length) G.fbTimer = setTimeout(() => SND.chime(), 280);
    }
  }
  function hint() {
    const c = counts(waterGrid());
    const over = c.rows.some((h, r) => h > G.p.rows[r]) || c.cols.some((h, k) => h > G.p.cols[k]);
    status(over && save.colours ? "A red number has too much water." : "");
  }
  function status(t) { $("status").textContent = t; }
  function saveProgress() {
    if (G.done) return;
    save.progress[G.k] = { lv: G.level, air: [...G.air], t: Math.floor(G.elapsed) };
    store();
  }
  function updateTools() {
    $("undoBtn").disabled = !G.undo.length || G.done;
  }

  // ---------- pointer input ----------
  function cellAt(e) {
    const svg = G.svg, pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const S = +svg.dataset.s, ox = +svg.dataset.ox, oy = +svg.dataset.oy;
    const c = Math.floor((p.x - ox) / S), r = Math.floor((p.y - oy) / S);
    return r >= 0 && c >= 0 && r < G.N && c < G.N ? [r, c] : null;
  }
  let press = null;
  const board = $("board");
  board.addEventListener("contextmenu", e => e.preventDefault());
  board.addEventListener("pointerdown", e => {
    if (!G || G.done || !G.svg) return;
    const cell = cellAt(e);
    if (!cell) return;
    e.preventDefault();
    try { board.setPointerCapture(e.pointerId); } catch (err) {}
    const airClick = e.button === 2 || G.mode === "air";
    press = { id: e.pointerId, cell, air: airClick, last: cell.join(), long: null, paint: undefined, x: e.clientX, y: e.clientY };
    if (airClick) startAirPaint(cell);
    else if (e.pointerType !== "mouse") {
      press.long = setTimeout(() => { if (press) { press.air = true; startAirPaint(press.cell); navigator.vibrate?.(15); } }, 450);
    }
  });
  function startAirPaint(cell) {
    clearTimeout(press.long);
    pushUndo();
    const res = airAt(cell[0], cell[1]);
    press.paint = res.paint; press.air = true; press.changedAny = res.changed;
    if (res.changed) { SND.plip(); SND.buzz("select"); }
    if (res.changed) { render(G.anim || {}); G.anim = null; }
  }
  board.addEventListener("pointermove", e => {
    if (!G || !G.svg) return;
    if (e.pointerType === "mouse" && !press) { const cell = cellAt(e); highlight(cell && !G.done ? G.regions[cell[0]][cell[1]] : null); }
    if (!press || press.id !== e.pointerId) return;
    if (!press.air) {
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) clearTimeout(press.long);
      return;
    }
    const cell = cellAt(e);
    if (!cell || cell.join() === press.last) return;
    press.last = cell.join();
    const [r, c] = cell;
    if (r >= G.level[G.regions[r][c]]) return; // drags skip water
    const res = airAt(r, c, press.paint);
    if (res.changed) { press.changedAny = true; render({}); SND.plip(true); SND.buzz("select"); }
  });
  board.addEventListener("pointerleave", () => highlight(null));
  const endPress = e => {
    if (!press || press.id !== e.pointerId) return;
    clearTimeout(press.long);
    const p = press; press = null;
    // an air paint is already on the board, so it is finished (and checked for the win) even when the
    // phone cancels the touch; a cancelled tap does nothing
    if (p.air) {
      if (!p.changedAny) G.undo.pop();
      afterChange();
    } else if (e.type !== "pointercancel") {
      const cell = cellAt(e);
      if (cell && cell.join() === p.cell.join()) tapWater(cell[0], cell[1]);
    }
  };
  board.addEventListener("pointerup", endPress);
  board.addEventListener("pointercancel", endPress);

  function highlight(t) {
    G.hoverT = t;
    let css = $("hlStyle");
    if (!css) { css = document.createElement("style"); css.id = "hlStyle"; document.head.appendChild(css); }
    css.textContent = t ? `#board rect.g[data-t="${t}"]{fill:#dff1f6}` : "";
  }

  // ---------- modes, undo, restart ----------
  function setMode(m) {
    if (G) G.mode = m;
    $("modeWater").classList.toggle("on", m === "water"); $("modeWater").setAttribute("aria-checked", m === "water");
    $("modeAir").classList.toggle("on", m === "air"); $("modeAir").setAttribute("aria-checked", m === "air");
  }
  $("modeWater").onclick = () => setMode("water");
  $("modeAir").onclick = () => setMode("air");
  function undo() {
    if (!G || G.done || !G.undo.length) return;
    const s = G.undo.pop();
    G.level = s.level; G.air = new Set(s.air);
    SND.tick(); SND.buzz("light");
    render({}); saveProgress(); updateTools(); hint();
  }
  $("undoBtn").onclick = undo;
  $("restartBtn").onclick = () => {
    if (!G) return;
    if (G.done) { // play a solved puzzle again
      delete save.progress[G.k]; store();
      if (G.endless) { E(G.n, G.d).cur = G.p; store(); openEndless(G.n, G.d, false); return; }   // play it again
      openPuzzle(G.n, G.d, G.i, true);   // solved mark and best time are kept
      return;
    }
    pushUndo();
    SND.buzz("light");
    if (Object.keys(G.tanks).some(t => G.level[t] <= G.tanks[t].bot)) SND.drain(3);
    for (const t in G.tanks) G.level[t] = G.tanks[t].bot + 1;
    G.air.clear();
    render({}); saveProgress(); updateTools(); status("Fresh, empty tanks. Undo brings your water back.");
  };
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
    if (e.key === "Escape") { ["howto", "settings"].forEach(id => $(id).hidden = true); stopHowto(); }
  });
  $("backBtn").onclick = () => { if (G && !G.done) saveProgress(); showMenu(); };
  $("mascot").onclick = () => { const m = $("mascot"); m.classList.remove("hop"); void m.offsetWidth; m.classList.add("hop"); if (!$("play").hidden) { if (!G.done) saveProgress(); showMenu(); } };

  // ---------- timer ----------
  let tick = null, lastT = 0;
  function startTimer() {
    stopTimer(); lastT = performance.now();
    tick = setInterval(() => {
      const now = performance.now();
      if (!document.hidden && $("howto").hidden) G.elapsed += (now - lastT) / 1000;
      lastT = now;
      $("timer").textContent = fmt(G.elapsed);
      if (Math.floor(G.elapsed) % 5 === 0) saveProgress();
    }, 250);
  }
  function stopTimer() { clearInterval(tick); tick = null; }

  // ---------- the win ----------
  // The card sits BELOW the board (in the place of the tools), so the fish and the water stay in view.
  // During the show a tap or key anywhere skips to the card; the click that follows that tap is eaten.
  let showT = [], showOn = false, ateTap = false, winSndT = 0, skyT = 0;
  // Ends a win that is still playing, all of it: the show, its timers, the bubbles and the sounds
  // (a puzzle opens; Restart pressed mid-win comes through here too).
  function endWin() {
    stopShow();
    clearTimeout(winSndT); clearTimeout(skyT);
    document.querySelectorAll(".fount-sky").forEach(f => f.remove());
    SND.hush();
  }
  // Restart is the one button that is not "skip to the card" during the show: it restarts straight away.
  const onRestart = e => !!(e.target && e.target.closest && e.target.closest("#restartBtn")) &&
    (e.type !== "keydown" || e.key === "Enter" || e.key === " ");
  function startShow() {
    showOn = true; ateTap = false;
    ["pointerdown", "keydown", "click"].forEach(t => document.addEventListener(t, skipShow, true));
  }
  function stopShow() {
    showT.forEach(clearTimeout); showT = [];
    if (!showOn) return;
    showOn = false;
    ["pointerdown", "keydown"].forEach(t => document.removeEventListener(t, skipShow, true));
    if (!ateTap) document.removeEventListener("click", skipShow, true);
  }
  function skipShow(e) {
    if (showOn && onRestart(e)) return;
    if (e.type === "click") {
      if (ateTap) { e.preventDefault(); e.stopPropagation(); ateTap = false; }
      if (!showOn) document.removeEventListener("click", skipShow, true);
      return;
    }
    if (!showOn) return;
    e.preventDefault(); e.stopPropagation();
    ateTap = e.type === "pointerdown";
    $("board").classList.add("settled");
    document.querySelectorAll(".fount-sky").forEach(f => f.remove());
    showCard();
  }
  function showCard() {
    stopShow();
    flatten();   // a skipped slosh gives the lid-full tanks their flat brims back
    if (!G.done || $("play").hidden) return;
    $("play").classList.add("won"); $("win").hidden = false;
    SND.buzz("success");   // the very end of the win show
    $("nextBtn").focus({ preventScroll: true });
    $("win").scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" });
  }

  function win() {
    stopTimer();
    clearTimeout(G.fbTimer);
    G.done = true;
    $("board").classList.add("locked");
    highlight(null);
    const secs = Math.max(1, Math.round(G.elapsed));
    $("timer").textContent = fmt(secs);   // the clock and the win card always show the same time
    let prev, newBest;
    if (G.endless) {
      const e = E(G.n, G.d);
      prev = e.best; newBest = !prev || secs < prev;
      if (newBest) e.best = secs;
      e.n = (e.n || 0) + 1; e.cur = null;
    } else {
      prev = save.best[G.k]; newBest = !prev || secs < prev;
      if (newBest) save.best[G.k] = secs;
      save.done[G.k] = { lv: { ...G.level } };
    }
    delete save.progress[G.k];
    store();
    updateTools();
    render({}, { allOk: true });
    status("");
    const delay = swimFish();
    if (!reduced()) { slosh(); startShow(); }
    clearTimeout(winSndT); winSndT = setTimeout(() => SND.win(), 150);
    $("winFish").innerHTML = A.fish(FISH_NAMES[G.i % 4], "joy");
    $("winTime").innerHTML = `${G.N}×${G.N} ${G.d}${G.endless ? " · endless " + E(G.n, G.d).n : ""} · ${fmt(secs)}` +
      (newBest && prev ? ` · <span class="new-best">new best!</span>` : prev ? ` · best ${fmt(prev)}` : "");
    const list = P[G.n][G.d];
    $("nextBtn").textContent = G.endless || G.i + 1 < list.length ? "Next puzzle" : "All puzzles";
    showT.push(setTimeout(showCard, delay));
  }

  // The water in every tank sloshes up and settles, in a wave that rolls across the tanks from the left,
  // and bubbles fountain up out of each tank.
  function slosh() {
    const S = +G.svg.dataset.s, ox = +G.svg.dataset.ox, oy = +G.svg.dataset.oy;
    let last = 0;
    // the wave crosses the board in the same time on every size (as on 6x6): wider boards roll a little quicker
    const COL = 85 * 5 / Math.max(1, G.N - 1);
    G.svg.querySelectorAll(".wc.top, .wc.brim").forEach(w => {
      const d = +w.dataset.c * COL; last = Math.max(last, d);
      // a tank full to the lid borrows a wavy surface while it sloshes (scaled to the brim at rest)
      if (w.classList.contains("brim")) { const r = w.firstElementChild; w.dataset.flat = w.innerHTML; w.innerHTML = A.surface(+r.getAttribute("x"), +r.getAttribute("y"), S, r.getAttribute("fill")); }
      w.classList.add("slosh"); w.style.animationDelay = d + "ms";
    });
    showT.push(setTimeout(flatten, last + 1250));
    const per = innerWidth < 600 ? 9 : 11;
    // the bubbles rise in a layer over the whole page (not inside the board, which would clip them),
    // past the header and right off the top of the screen; taps go straight through
    const m = G.svg.getScreenCTM(), k = m ? m.a : 1;
    const toScreen = (x, y) => m ? [m.a * x + m.e, m.d * y + m.f] : [x, y];
    let h = "", end = 0;
    Object.keys(G.tanks).forEach(t => {
      const top = G.level[t], cells = G.tanks[t].cells.filter(([r]) => r === top);
      if (!cells.length) return;
      for (let b = 0; b < per; b++) {
        const [r, c] = cells[b % cells.length], bs = S * (0.2 + Math.random() * 0.24) * k;
        const [x, y] = toScreen(ox + (c + 0.2 + Math.random() * 0.6) * S, oy + (r + 0.45) * S);
        // up past the top edge of the screen (the bubble's own size and a bit more), drifting a little sideways
        const dx = (Math.random() - 0.5) * S * k * 2.2, dy = -(y + bs + 20 + Math.random() * 60);
        const delay = 150 + c * COL + b * 120 + Math.random() * 80;
        // the same lively speed near the tank, so a longer way up takes a little longer
        const dur = (1.2 + Math.random() * 0.6) * Math.max(1, Math.sqrt(-dy / (S * k * 3)));
        end = Math.max(end, delay + dur * 1000);
        h += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="fount" style="--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px;animation-delay:${delay.toFixed(0)}ms;animation-duration:${dur.toFixed(2)}s">` +
          `<g transform="scale(${(bs / 20).toFixed(3)}) translate(-10 -10)">${A.inner(A.bubble())}</g></g></g>`;
      }
    });
    document.querySelectorAll(".fount-sky").forEach(f => f.remove());
    const W = document.documentElement.clientWidth, H = innerHeight;
    document.body.insertAdjacentHTML("beforeend", `<svg class="fount-sky" aria-hidden="true" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><g class="fountain">${h}</g></svg>`);
    const sky = document.body.lastElementChild;
    // its own timer (not showT): the card can come up while the last bubbles are still rising
    clearTimeout(skyT); skyT = setTimeout(() => sky.remove(), end + 200);
  }
  function flatten() {
    G.svg && G.svg.querySelectorAll(".wc.slosh").forEach(w => { if (w.dataset.flat) { w.innerHTML = w.dataset.flat; delete w.dataset.flat; } w.classList.remove("slosh"); });
  }

  // Little fish swim into the fullest tanks, with bubbles.
  function swimFish() {
    const layer = G.svg.querySelector(".fishlayer");
    const S = +G.svg.dataset.s, ox = +G.svg.dataset.ox, oy = +G.svg.dataset.oy;
    const water = Object.keys(G.tanks).map(t => {
      const cells = G.tanks[t].cells.filter(([r]) => r >= G.level[t]);
      return { t, cells };
    }).filter(x => x.cells.length).sort((a, b) => b.cells.length - a.cells.length);
    const nFish = Math.min(water.length, 3 + Math.round(G.N / 3));
    let html = "";
    const rm = reduced();
    water.slice(0, nFish).forEach((tk, k) => {
      // a square in the tank's bottom-most water row, preferring one with water beside it
      const maxR = Math.max(...tk.cells.map(([r]) => r));
      const row = tk.cells.filter(([r]) => r === maxR);
      const [r, c] = row[Math.floor(row.length / 2)];
      const fromLeft = (k + G.i) % 2 === 0;
      const fs = S * 0.86, x = ox + c * S + (S - fs) / 2, y = oy + r * S + S * 0.1;
      const from = (fromLeft ? -1 : 1) * (S * 2.5 + (fromLeft ? x : (ox + G.N * S - x)));
      const name = FISH_NAMES[(k + G.i) % 4];
      const fishSvg = A.inner(A.fish(name, "joy"));
      const d0 = nFish > 1 ? k * 880 / (nFish - 1) : 0;   // the fish arrive over the same time on every size
      SND.bubbles((rm ? 0.4 : 1.35) + d0 / 1000 + 0.15 * (k % 2), 2 + (k % 2));
      let bubbles = "";
      if (!rm) for (let b = 0; b < 3; b++) {
        const bs = S * (0.14 + b * 0.05);
        const bx = fromLeft ? fs * 0.95 : fs * 0.05;
        bubbles += `<g transform="translate(${bx - bs / 2 + (b % 2) * S * 0.08} ${fs * 0.1 - b * S * 0.05})"><g class="rise-bubble" style="animation-delay:${1500 + d0 + b * 700}ms"><g transform="scale(${bs / 20})">${A.inner(A.bubble())}</g></g></g>`;
      }
      html += `<g transform="translate(${x} ${y})"><g class="swim" style="--from:${from}px;animation-delay:${rm ? 0 : d0}ms">` +
        `<g class="bobber" style="animation-delay:${-k * 0.6}s"><g transform="scale(${fs / 40})"><g transform="${fromLeft ? "" : "translate(40 0) scale(-1 1)"}">${fishSvg}</g></g></g>${bubbles}</g></g>`;
    });
    layer.innerHTML = html;
    return rm ? 500 : 1500 + 1100 + 300;
  }
  $("admireBtn").onclick = () => { $("win").hidden = true; $("play").classList.remove("won"); status("All done! Every fish has a home."); };
  $("nextBtn").onclick = () => {
    const list = P[G.n][G.d];
    if (G.endless) { openEndless(G.n, G.d, true); if (waitingFor) showMenu(); }
    else if (G.i + 1 < list.length) openPuzzle(G.n, G.d, G.i + 1); else showMenu();
  };

  // ---------- sound ----------
  save.sound ??= true;
  SND.set(save.sound);
  function soundBtn() {
    const b = $("soundBtn");
    b.setAttribute("aria-pressed", save.sound);
    b.setAttribute("aria-label", save.sound ? "Sound on" : "Sound off");
    b.classList.toggle("muted", !save.sound);
    b.innerHTML = A.soundIcon(save.sound) + `<span>${save.sound ? "Sound" : "Muted"}</span>`;
  }
  $("soundBtn").onclick = () => { save.sound = !save.sound; store(); SND.set(save.sound); soundBtn(); if (save.sound) SND.plip(); };
  soundBtn();

  // ---------- settings ----------
  $("setBtn").onclick = () => { $("optColours").checked = save.colours; $("settings").hidden = false; $("setClose").focus(); };
  $("setClose").onclick = () => $("settings").hidden = true;
  $("optColours").onchange = e => { save.colours = e.target.checked; store(); if (G && !$("play").hidden) { G.prevOk = null; render({}); hint(); } };
  $("resetAll").onclick = () => {
    if (!confirm("Forget every solved puzzle, best time and saved board?")) return;
    save.progress = {}; save.best = {}; save.done = {}; store();
    $("settings").hidden = true; showMenu();
  };
  $("settings").addEventListener("click", e => { if (e.target.id === "settings") $("settings").hidden = true; });
  // How to play closes on a tap anywhere, on the sheet or around it (its Back and Next buttons still turn the pages)
  $("howto").addEventListener("click", e => { if (e.target.closest("button")) return; $("howto").hidden = true; stopHowto(); save.seenHow = true; store(); });

  // ---------- how to play (animated) ----------
  const HR = [["a", "a", "b"], ["a", "b", "b"], ["a", "a", "b"]];
  const HC = { rows: [0, 1, 3], cols: [2, 1, 1] };
  const HT = { a: { top: 0, bot: 2 }, b: { top: 0, bot: 2 } };
  const STEPS = [
    { text: "<b>Tap a square</b>: its tank fills up to that row. Water is flat, so the <b>whole row</b> of the tank fills together.",
      frames: [[{ a: 3, b: 3 }, null], [{ a: 2, b: 3 }, [2, 0]]] },
    { text: "Tap <b>higher</b> to raise the water. Tap the <b>top water row</b> to lower it again.",
      frames: [[{ a: 2, b: 3 }, null], [{ a: 1, b: 3 }, [1, 0]], [{ a: 2, b: 3 }, [1, 0]], [{ a: 1, b: 3 }, [1, 0]]] },
    { text: "Each number counts the <b>water squares</b> in its row or column. Make every number <b>green</b>!",
      frames: [[{ a: 1, b: 3 }, null], [{ a: 1, b: 2 }, [2, 2]], [{ a: 1, b: 2 }, "fish"]] },
  ];
  let howStep = 0, howTimer = null;
  function howDraw(lv, tap, prevLv) {
    const w = HR.map((row, r) => row.map(t => r >= lv[t] ? 1 : 0));
    const c = { rows: w.map(r => r.filter(Boolean).length), cols: [0, 1, 2].map(k => w.filter(r => r[k]).length) };
    const st = (h, x) => h === x ? "ok" : h > x ? "over" : "";
    const anim = {};
    if (prevLv && tap && Array.isArray(tap) && !reduced()) {
      const t = HR[tap[0]][tap[1]];
      if (lv[t] < prevLv[t]) {
        anim.rise = {}; HR.forEach((row, r) => row.forEach((tt, cc) => { if (tt === t && r >= lv[t] && r < prevLv[t]) anim.rise[r + "," + cc] = (prevLv[t] - 1 - r) * 90; }));
        anim.pour = { c: tap[1], from: 0, to: lv[t] };
      } else if (lv[t] > prevLv[t]) {
        anim.drain = []; HR.forEach((row, r) => row.forEach((tt, cc) => { if (tt === t && r >= prevLv[t] && r < lv[t]) anim.drain.push([r, cc]); }));
      }
    }
    let html = A.board(HR, w, { tints: true, clues: HC, rowState: c.rows.map((h, i) => st(h, HC.rows[i])), colState: c.cols.map((h, i) => st(h, HC.cols[i])), ...anim });
    if (Array.isArray(tap)) {
      const S = 50, pad = S * 0.9, cx = pad + tap[1] * S + S / 2, cy = pad + tap[0] * S + S / 2;
      const end = html.lastIndexOf("</svg>");
      html = html.slice(0, end) + `<g opacity=".9"><circle cx="${cx}" cy="${cy}" r="${S * 0.36}" fill="none" stroke="#7a4e32" stroke-width="3" opacity=".4"/><circle cx="${cx}" cy="${cy}" r="${S * 0.18}" fill="#fff" stroke="#7a4e32" stroke-width="3"/></g></svg>`;
    }
    if (tap === "fish") {
      const fishSvg = A.inner(A.fish("coral", "joy"));
      html = html.replace(`<g class="fishlayer"></g>`, `<g class="fishlayer"><g transform="translate(${45 + 3} ${45 + 103})"><g class="swim" style="--from:-140px"><g class="bobber"><g transform="scale(1.1)">${fishSvg}</g></g></g></g></g>`);
    }
    $("howBoard").innerHTML = html;
  }
  function howShow(i) {
    howStep = i; clearTimeout(howTimer);
    const s = STEPS[i];
    $("howText").innerHTML = s.text;
    $("howDots").innerHTML = STEPS.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("");
    $("howPrev").style.visibility = i ? "visible" : "hidden";
    $("howNext").textContent = i === STEPS.length - 1 ? "Let's play!" : "Next";
    let f = 0;
    const play = () => {
      const [lv, tap] = s.frames[f];
      howDraw(lv, tap, f ? s.frames[f - 1][0] : null);
      f++;
      howTimer = setTimeout(f < s.frames.length ? play : () => { f = 0; play(); }, f < s.frames.length ? 1300 : 2600);
    };
    if (reduced()) { const last = s.frames[s.frames.length - 1]; howDraw(last[0], last[1]); }
    else play();
  }
  function openHowto() { $("howto").hidden = false; $("howto").querySelector(".sheet").scrollTop = 0; howShow(0); $("howNext").focus(); }
  function stopHowto() { clearTimeout(howTimer); }
  $("helpBtn").onclick = openHowto;
  $("howPrev").onclick = () => howShow(Math.max(0, howStep - 1));
  $("howNext").onclick = () => {
    if (howStep < STEPS.length - 1) howShow(howStep + 1);
    else { $("howto").hidden = true; stopHowto(); save.seenHow = true; store(); }
  };

  // ---------- start ----------
  $("mascot").innerHTML = A.fish("coral", "happy");
  showMenu();
  if (!save.seenHow) openHowto();
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tick());
