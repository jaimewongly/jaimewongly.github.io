// Fish Tanks: an Aquarium logic puzzle.
// A tank's state is its water level L (a row number): every square of the tank in row >= L is water.
(() => {
  const A = window.ART;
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
  // per board ("6-easy"), endless: { n: solved, best: seconds, cur: the puzzle being played }; progress: its water so
  // far (under "endless-6-easy"); ready: one made ahead
  for (const k of ["progress", "endless", "ready"]) if (!isObj(save[k])) save[k] = {};
  for (const k of Object.keys(save.progress)) if (!isObj(save.progress[k])) delete save.progress[k];
  // endless only now (Jaime, 2026-12-27: no ready-made levels in games that make their own puzzles): an old save's
  // levels progress is let go quietly; its endless boards, best times and counts stay
  {
    let old = false;
    for (const k of ["mode", "done", "best"]) if (k in save) { delete save[k]; old = true; }
    for (const k of Object.keys(save.progress)) if (!k.startsWith("endless-")) { delete save.progress[k]; old = true; }
    if (old) { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  }
  save.colours ??= true;
  if (!SIZES.includes(save.size)) save.size = "6";
  if (!DIFFS.some(d => d[0] === save.diff)) save.diff = "easy";
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

  const fmt = s => { s = Math.floor(s); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, "0")}`; };

  // ---------- the top: the size and the difficulty, always there while she plays (like Little Constellations) ----------
  // (2026-12-30: there is no menu screen any more.) A tap keeps the puzzle she is on, just as it is, and opens the
  // other board's own puzzle where she left it, or a fresh one; nothing is lost, so nothing needs asking.
  function tabs(el, items, cur, pick) {
    el.innerHTML = items.map(([v, label]) =>
      `<button class="tab${v === cur ? " active" : ""}" role="radio" aria-checked="${v === cur}" data-v="${v}">${label}</button>`).join("");
    el.querySelectorAll("button").forEach(b => b.onclick = () => pick(b.dataset.v));
  }
  function syncTabs() {
    tabs($("sizeTabs"), SIZES.map(s => [s, `${s}×${s}`]), save.size, v => switchTo({ size: v }));
    tabs($("diffTabs"), DIFFS, save.diff, v => switchTo({ diff: v }));
  }
  function switchTo(change) {
    if (G && !G.done) saveProgress();
    if (underWay() && ((change.size && change.size !== save.size) || (change.diff && change.diff !== save.diff))) firstTips.done(G.p.r);   // left unfinished for another kind

    Object.assign(save, change); store();
    $("newAsk").hidden = true;
    openEndless(save.size, save.diff, false);
  }

  // ---------- a fresh puzzle every time ----------
  // A Web Worker runs the search and its checks (js/gen.js); one puzzle per board is kept ready.
  const bk = (n, d) => n + "-" + d;
  const goodP = (p, N) => p && typeof p.r === "string" && p.r.length === N * N && Array.isArray(p.rows) && p.rows.length === N && Array.isArray(p.cols) && p.cols.length === N;
  const E = (n, d) => { const k = bk(n, d); return (save.endless[k] = save.endless[k] && typeof save.endless[k] === "object" ? save.endless[k] : {}); };
  let worker = null, making = null, waitingFor = null;
  function fill(n, d) {
    const k = bk(n, d);
    if (making || goodP(save.ready[k], +n)) return;
    if (worker === null) {
      try { worker = new Worker("js/worker.js?v=20261231nowhatif"); worker.onmessage = (e) => made(e.data); }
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
    if (waitingFor === k) { waitingFor = null; if (save.size === String(n) && save.diff === d) openEndless(String(n), d, true); }
    fill(save.size, save.diff);   // keep the board she's on ready
  }
  const isWaiting = () => waitingFor !== null && waitingFor === bk(save.size, save.diff);
  // while a fresh puzzle is being made, the board makes way for a little note (the top stays, so she can switch)
  function showWaiting() {
    stopTimer(); endWin();
    syncTabs();
    $("win").hidden = true; $("play").classList.remove("won"); $("play").classList.add("waiting");
    $("loading").hidden = false;
    clock.reset(0); clock.best = null;
    status("");
  }
  function openEndless(n, d, fresh) {
    const e = E(n, d), k = bk(n, d);
    if (k !== waitingFor) waitingFor = null;
    if (fresh || !goodP(e.cur, +n)) {
      if (!goodP(save.ready[k], +n)) { waitingFor = k; G = null; showWaiting(); fill(n, d); return; }
      e.cur = save.ready[k]; delete save.ready[k];
      delete save.progress["endless-" + k];
      store();
      fill(n, d);
    }
    openPuzzle(n, d, e.cur);
  }
  // New: a fresh puzzle of this kind; a puzzle with water or air marks in it asks first
  const underWay = () => G && !G.done && (G.air.size > 0 || Object.keys(G.tanks).some(t => G.level[t] <= G.tanks[t].bot));
  $("newBtn").onclick = () => {
    if (isWaiting()) return;
    if (underWay()) { $("newAsk").hidden = false; $("newNo").focus(); }
    else openEndless(save.size, save.diff, true);
  };
  $("newNo").onclick = () => { $("newAsk").hidden = true; };
  $("newYes").onclick = () => { $("newAsk").hidden = true; firstTips.done(G.p.r); delete save.progress[G.k]; store(); openEndless(save.size, save.diff, true); };
  $("newAsk").addEventListener("click", e => { if (e.target.id === "newAsk") $("newAsk").hidden = true; });

  // ---------- a puzzle ----------
  let G = null; // current game
  // the house clock (house-clock.js): it pauses by itself while the tab is hidden or a sheet is open, and the
  // "Show the clock" switch can hide it (the best still counts)
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: s => { if (G && !G.done) { G.elapsed = s; if (s % 5 === 0) saveProgress(); } } });

  // p: the puzzle to play on the n×n, d board
  function openPuzzle(n, d, p) {
    endWin();
    const N = +n;
    const regions = [...Array(N)].map((_, r) => p.r.slice(r * N, r * N + N).split(""));
    const tanks = {};
    regions.forEach((row, r) => row.forEach((t, c) => {
      (tanks[t] ||= { cells: [], top: r, bot: r }).cells.push([r, c]);
      tanks[t].top = Math.min(tanks[t].top, r); tanks[t].bot = Math.max(tanks[t].bot, r);
    }));
    const k = "endless-" + bk(n, d), saved = save.progress[k];
    const num = (E(n, d).n || 0) + 1;
    G = { n, d, i: num - 1, N, k, p, regions, tanks, level: {}, air: new Set(), undo: [], elapsed: 0, done: false, prevOk: null };
    for (const t in tanks) G.level[t] = tanks[t].bot + 1;
    if (saved) { Object.assign(G.level, saved.lv); G.air = new Set(Array.isArray(saved.air) ? saved.air : []); G.elapsed = saved.t || 0; }
    save.size = n; save.diff = d; store();
    syncTabs();
    $("board").classList.remove("settled");
    $("loading").hidden = true; $("play").classList.remove("waiting");
    $("win").hidden = true; $("play").classList.remove("won");
    showBest();
    setMode("water");
    render({});
    G.prevOk = okSets();
    updateTools();
    clock.reset(G.elapsed);
    $("board").classList.remove("locked"); status(saved ? "Welcome back! Your tanks are just as you left them." : OPEN_TIP); startTimer();
  }

  // under the clock: this kind's best time so far
  function showBest() {
    const best = E(G.n, G.d).best;
    clock.best = best || null;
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
        setTimeout(() => { if (el.matches(SEL)) el.style.visibility = "hidden"; else el.style.opacity = ""; }, 950);   // unless a line that isn't a tip came in meanwhile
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
  })("fishtanks.tips", "#status.tipline");
  const OPEN_TIP = "Tap a square to fill its tank up to there.";
  function status(t) {
    const s = $("status"); s.textContent = t;
    // the opening line is a tip (first 3 games only); the other lines always show
    const tip = t === OPEN_TIP, off = tip && !firstTips.on;
    s.classList.toggle("tipline", tip); s.style.visibility = off ? "hidden" : ""; if (!off) s.style.opacity = "";
  }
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
      press.long = setTimeout(() => { if (press) { press.air = true; startAirPaint(press.cell); SND.buzz("select"); } }, 450);   // the app's buzz only (the website never buzzes)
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
      delete save.progress[G.k]; E(G.n, G.d).cur = G.p; store();
      openEndless(G.n, G.d, false);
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
    if (e.key === "Escape") { ["howto", "settings", "resetAsk", "newAsk"].forEach(id => $(id).hidden = true); stopHowto(); }
  });
  $("mascot").onclick = () => { const m = $("mascot"); m.classList.remove("hop"); void m.offsetWidth; m.classList.add("hop"); };

  // ---------- timer ----------
  function startTimer() { clock.start(G.elapsed); }
  function stopTimer() { if (clock.running && G && !G.done) G.elapsed = clock.sec; clock.stop(); }

  // ---------- the win ----------
  // The card sits BELOW the board (in the place of the tools), so the fish and the water stay in view.
  // During the show a tap (or Enter, Space, Escape) skips to the card once the 1.2 s grace is over, so the move that
  // finished the puzzle never skips it; a "Tap to skip" chip shows then. The click that follows a tap is eaten.
  const GRACE = 1200;
  let showT = [], showOn = false, ateTap = false, winSndT = 0, skyT = 0, showT0 = 0, chip = null, chipT = 0;
  // Ends a win that is still playing, all of it: the show, its timers, the bubbles and the sounds
  // (a puzzle opens; Restart pressed mid-win comes through here too).
  function endWin() {
    stopShow();
    clearTimeout(winSndT); clearTimeout(skyT);
    document.querySelectorAll(".fount-sky, .burst-sky").forEach(f => f.remove());
    SND.hush();
  }
  // Restart is the one button that is not "skip to the card" during the show: it restarts straight away.
  const onRestart = e => !!(e.target && e.target.closest && e.target.closest("#restartBtn")) &&
    (e.type !== "keydown" || e.key === "Enter" || e.key === " ");
  function startShow() {
    showOn = true; ateTap = false; showT0 = performance.now();
    ["pointerdown", "keydown", "click"].forEach(t => document.addEventListener(t, skipShow, true));
    if (!chip) { chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; document.body.appendChild(chip); }
    chip.hidden = true; clearTimeout(chipT); chipT = setTimeout(() => { if (showOn) chip.hidden = false; }, GRACE);
  }
  function stopShow() {
    showT.forEach(clearTimeout); showT = [];
    clearTimeout(chipT); if (chip) chip.hidden = true;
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
    if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    ateTap = e.type === "pointerdown";
    if (performance.now() - showT0 < GRACE) return;   // the grace: the tap is eaten, the show goes on
    $("board").classList.add("settled");
    document.querySelectorAll(".fount-sky, .burst-sky").forEach(f => f.remove());
    showCard();
  }
  function showCard() {
    stopShow();
    flatten();   // a skipped slosh gives the lid-full tanks their flat brims back
    if (G && G.done && G.svg) G.svg.classList.add("lit");   // the final picture always has its tank lights on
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
    clock.reset(secs);   // the clock and the win card always show the same time
    const e = E(G.n, G.d), prev = e.best, newBest = !prev || secs < prev;
    if (newBest) e.best = secs;
    if (newBest) clock.won(secs); clock.best = e.best;   // the chip's BEST after a win (a new one also goes to the friends' letters)
    e.n = (e.n || 0) + 1; e.cur = null;
    firstTips.done(G.p.r);
    delete save.progress[G.k];
    store();
    fill(G.n, G.d);   // the next one starts being made now
    updateTools();
    render({}, { allOk: true });
    status("");
    const delay = swimFish();
    if (!reduced()) { slosh(); startShow(); showT.push(setTimeout(finale, FINALE)); }
    clearTimeout(winSndT); winSndT = setTimeout(() => SND.win(), 150);
    $("winFish").innerHTML = A.fish(FISH_NAMES[G.i % 4], "joy");
    $("winTime").textContent = `${G.N}×${G.N} ${G.d} · endless ${E(G.n, G.d).n} · ${fmt(secs)}`;
    HOUSE_CLOCK.bestLine($("winBestT"), secs, prev);   // the house "New best time!" line, only on a new best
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
  // (glow-up 2) the one finale, once every fish is home and the wave has rolled across: the tank lights flick on
  // and a burst of bubbles, little shells and sea glass bursts out of the middle of the board, over the whole page.
  // Same moment on every size; the card still comes at the end of the show, as before.
  const FINALE = 2050;
  const BURST_COLS = ["#5bbfd0", "#5fc48a", "#f2b84b", "#9a80d8", "#e8736a"];
  function finale() {
    if (!G || !G.done || !G.svg) return;
    G.svg.classList.add("lit");
    // the tanks' own rectangle on screen: the burst stays inside it, so it never covers a clue tag
    const m = G.svg.getScreenCTM(), S = +G.svg.dataset.s, ox = +G.svg.dataset.ox, oy = +G.svg.dataset.oy;
    const tx = m.a * ox + m.e, ty = m.d * oy + m.f, tw = m.a * S * G.N, th = m.d * S * G.N;
    const cx = tx + tw / 2, cy = ty + th / 2, span = Math.max(tw, th) * 0.75, O = A.O, f1 = n => n.toFixed(1);
    // first a big bubble swells in the middle of the tanks, two little ones riding on it, and pops
    const bigR = Math.min(tw, th) * 0.22;
    let h = `<defs><clipPath id="burstClip"><rect x="${f1(tx)}" y="${f1(ty)}" width="${f1(tw)}" height="${f1(th)}"/></clipPath></defs><g clip-path="url(#burstClip)">` +
      `<g transform="translate(${f1(cx)} ${f1(cy)})"><g class="bb"><circle r="${f1(bigR)}" fill="#8fdbe6" stroke="${O}" stroke-width="5"/><circle r="${f1(bigR * 0.78)}" fill="none" stroke="#b9ebf1" stroke-width="${f1(bigR * 0.08)}"/>` +
      `<path d="M${f1(-bigR * 0.6)} ${f1(-bigR * 0.2)} A${f1(bigR * 0.65)} ${f1(bigR * 0.65)} 0 0 1 ${f1(-bigR * 0.15)} ${f1(-bigR * 0.62)}" fill="none" stroke="#f4fbfb" stroke-width="${f1(Math.max(5, bigR * 0.12))}" stroke-linecap="round"/>` +
      `<circle cx="${f1(bigR * 0.42)}" cy="${f1(-bigR * 0.5)}" r="${f1(bigR * 0.08)}" fill="#f4fbfb"/>` +
      `<circle cx="${f1(bigR * 0.9)}" cy="${f1(-bigR * 0.95)}" r="${f1(bigR * 0.16)}" fill="#d4f4f7" stroke="${O}" stroke-width="2.5"/>` +
      `<circle cx="${f1(bigR * 1.2)}" cy="${f1(-bigR * 1.32)}" r="${f1(bigR * 0.09)}" fill="#d4f4f7" stroke="${O}" stroke-width="2"/></g></g>`;
    // then the pieces burst out across the tanks
    const N = 32;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + Math.random() * 0.15, d = span * (0.35 + Math.random() * 0.4);
      const bx = Math.cos(a) * d, by = Math.sin(a) * d * 0.85, rot = (Math.random() - 0.5) * 540;
      const t = (1.1 + Math.random() * 0.5).toFixed(2), dl = 470 + Math.floor(Math.random() * 120), k = i % 3, sz = 24 + Math.random() * 20;
      let piece;
      if (k === 0) piece = `<g transform="scale(${(sz / 20).toFixed(2)}) translate(-10 -10)">${A.inner(A.bubble())}</g>`;
      else if (k === 1) {   // a little fan shell
        const q = sz * 0.5, col = ["#f2b84b", "#ff9f80", "#f6d6b4"][i % 3];
        piece = `<path d="M${-q} 0 A${q} ${q} 0 0 1 ${q} 0 Q0 ${q * 0.5} ${-q} 0 Z" fill="${col}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 ${q * 0.2} V${-q * 0.8} M0 ${q * 0.2} L${-q * 0.6} ${-q * 0.55} M0 ${q * 0.2} L${q * 0.6} ${-q * 0.55}" stroke="${O}" stroke-width="1.1" stroke-linecap="round"/>`;
      } else {              // a smooth piece of sea glass
        const q = sz * 0.42;
        piece = `<path d="M${-q} ${-q * 0.3} Q${-q * 0.6} ${-q} 0 ${-q * 0.8} Q${q} ${-q * 0.7} ${q} 0 Q${q * 0.8} ${q * 0.9} 0 ${q * 0.7} Q${-q} ${q * 0.7} ${-q} ${-q * 0.3} Z" fill="${BURST_COLS[i % BURST_COLS.length]}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${-q * 0.5} ${-q * 0.25} Q${-q * 0.3} ${-q * 0.55} 0 ${-q * 0.5}" stroke="#f4fbfb" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
      }
      // the wrapper keeps the piece where it starts; only the inner group travels (wins.md: never rest at 0,0)
      h += `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})"><g class="bp" style="--bx:${bx.toFixed(1)}px;--by:${by.toFixed(1)}px;--br:${rot.toFixed(0)}deg;--t:${t}s;--d:${dl}ms">${piece}</g></g>`;
    }
    h += `</g>`;
    document.querySelectorAll(".burst-sky").forEach(f => f.remove());
    const W = document.documentElement.clientWidth, H = innerHeight;
    document.body.insertAdjacentHTML("beforeend", `<svg class="burst-sky" aria-hidden="true" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${h}</svg>`);
    const sky = document.body.lastElementChild;
    setTimeout(() => sky.remove(), 2400);
    SND.buzz("medium");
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
  $("nextBtn").onclick = () => openEndless(G.n, G.d, true);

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
  HOUSE_CLOCK.mountSwitch($("resetAll").parentNode, $("resetAll"));   // "Show the clock", one switch for the whole arcade
  $("optColours").onchange = e => { save.colours = e.target.checked; store(); if (G && !$("play").hidden) { G.prevOk = null; render({}); hint(); } };
  $("resetAll").onclick = () => { $("settings").hidden = true; $("resetAsk").hidden = false; $("resetNo").focus(); };
  $("resetNo").onclick = () => { $("resetAsk").hidden = true; };
  $("resetYes").onclick = () => {
    save.progress = {}; save.endless = {}; store();
    $("resetAsk").hidden = true; G = null; openEndless(save.size, save.diff, false);
  };
  $("resetAsk").addEventListener("click", e => { if (e.target.id === "resetAsk") $("resetAsk").hidden = true; });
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
      html = html.slice(0, end) + `<g opacity=".9"><circle cx="${cx}" cy="${cy}" r="${S * 0.36}" fill="none" stroke="#7a4e32" stroke-width="3" opacity=".4"/><circle cx="${cx}" cy="${cy}" r="${S * 0.18}" fill="#fffaf3" stroke="#7a4e32" stroke-width="3"/></g></svg>`;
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

  // the smoke robot's win hook (tools/smoke/hooks.json): fills the open puzzle's answer, which wins it
  window.__fish = {
    solveIt() {
      if (!G || G.done || $("play").hidden) return 0;
      const b = new TankGen.Board(G.regions), res = TankGen.solve(b, b.targets(G.p.rows, G.p.cols));
      if (!res.ok) return 0;
      for (const [t, i] of b.idx) G.level[t] = res.levels[i];
      G.air = new Set(); afterChange();
      return 1;
    },
  };

  // ---------- start ----------
  $("mascot").innerHTML = A.fish("coral", "happy");
  openEndless(save.size, save.diff, false);   // straight into her last kind of puzzle, resumed if she had one going
  if (!save.seenHow) openHowto();
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tick());
