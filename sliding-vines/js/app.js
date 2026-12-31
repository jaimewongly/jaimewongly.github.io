/* Sliding Vines: letter vines hang from a pergola; slide each one up or down until every row across the frame reads a
 * word. Puzzles come from the shared word-grid maker (house/js/wordgrid.js): each has exactly one answer. Saving,
 * hints, undo and the win show (one build to one finale: the rows ring, the vines blossom, the light warms and
 * fireflies gather, the rows hop faster and faster, then every row leaps at once as blossoms burst) live here. */
(function () {
  "use strict";
  // ?burst=new: the new climax burst on trial (the fireflies swirl up in a glowing spiral); read once at load, old blossoms by default
  const NEW_BURST = !/[?&]burst=old(&|$)/.test(location.search);   // Jaime chose the new burst 2026-12-30; ?burst=old shows the retired poof
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "sliding-vines-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board"), wrap = $("board-wrap");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const V = WordGrid.vines;
  const { U } = ART;
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  PLANT_REWARD.init("sliding-vines");

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ diff: "easy", sound: true, games: {}, next: {}, stats: {}, bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  const okOffs = (p, a) => Array.isArray(a) && a.length === p.len && a.every((o) => Number.isInteger(o) && o >= 0 && o <= p.extra);
  // a damaged save never stops the game: unknown settings go back to the defaults, broken puzzles are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "next", "stats", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.next) if (!V.valid(store.next[k])) delete store.next[k];
    for (const k in store.games) {
      const g = store.games[k], p = g && g.puzzle;
      if (!obj(g) || !V.valid(p)) { delete store.games[k]; continue; }
      if (!okOffs(p, g.offs)) g.offs = p.start.slice();
      g.hist = Array.isArray(g.hist) ? g.hist.filter((h) => okOffs(p, h)).slice(-200) : [];
      if (g.before && !okOffs(p, g.before.offs)) g.before = null;
      g.hints = g.hints | 0; g.moves = g.moves | 0; g.t = g.t > 0 ? g.t : 0;
      g.solved = g.solved === true && V.rowsAt(p, g.offs).every(WordGrid.isWord);
    }
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; s.clean = s.clean | 0; }
  }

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
      const local = () => setTimeout(() => { try { resolve(V.generate(diff, seed)); } catch (e) { resolve(null); } }, 0);
      if (!worker) return local();
      const id = ++reqId, w = worker;
      const onMsg = (e) => { if (e.data.id !== id) return; w.removeEventListener("message", onMsg); waiting.delete(id); e.data.p ? resolve(e.data.p) : local(); };
      waiting.set(id, () => { w.removeEventListener("message", onMsg); local(); });
      w.addEventListener("message", onMsg);
      w.postMessage({ id, kind: "vines", diff, seed });
    });
  }
  const newSeed = () => (Math.random() * 2 ** 31) >>> 0;
  function makeAhead() {
    const k = store.diff;
    if (DEMO || store.next[k]) return;
    make(k, newSeed()).then((p) => { if (!store.next[k] && V.valid(p)) { store.next[k] = p; saveStore(); } }).catch(() => {});
  }

  /* ---------- game state ---------- */
  let game = null;   // { puzzle, offs, hist, before, hints, moves, solved }
  let geo = null, layers = {}, show = null, busy = false, sel = -1;
  const P = () => game.puzzle;
  const words = () => V.rowsAt(P(), game.offs).map(WordGrid.isAnswer);
  // the house clock (house-clock.js, consistency pass 2026-12-30): TIME and this difficulty's BEST in the status strip.
  // The seconds played are kept with the board (game.t); the bests live in store.bestTimes[diff] (seconds).
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) game.t = sec; } });
  function clockBoard() {   // a board opens: count on from its saved time (a solved board shows its time, stopped)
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
  function freshGame(p) { return { puzzle: p, offs: p.start.slice(), hist: [], before: null, hints: 0, moves: 0, solved: false }; }
  let making = 0;
  function newGame() {
    const k = store.diff, mine = ++making;
    stopShow(); Sfx.stopWin();
    const p = store.next[k];
    delete store.next[k];
    if (p && V.valid(p)) { startGame(freshGame(p)); return; }
    tip("Hanging new vines...");
    busy = true; syncButtons();
    make(k, newSeed()).then((q) => { if (mine !== making) return; busy = false; startGame(freshGame(q)); });
  }
  function startGame(g) {
    game = g; busy = false; sel = -1;
    stopShow(); Sfx.stopWin();
    $("win-modal").hidden = true;
    buildBoard();
    clockBoard();
    if (game.solved) finishedLook();
    else if (!game.moves) tip(store.played ? "" : "Drag a vine up or down. Make every row in the frame read a word.", 7000);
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
  const shiftOf = (o) => (P().extra - o) * U;   // how far down a vine hangs at offset o
  function buildBoard() {
    const p = P();
    geo = ART.geometry(p);
    board.setAttribute("viewBox", geo.vb);
    board.innerHTML = "";
    layers = {};
    ["back", "frame", "bands", "vines", "frameTop", "beam", "sel", "fx", "top"].forEach((k) => { layers[k] = el("g", { class: k }, board); });
    layers.back.innerHTML = ART.back(geo, p) + `<clipPath id="sv-vines"><rect x="-20" y="${ART.BEAM - 20}" width="${geo.W + 40}" height="${geo.H}"/></clipPath>`;
    layers.vines.setAttribute("clip-path", "url(#sv-vines)");
    layers.frame.innerHTML = ART.frame(geo, p);
    layers.frameTop.innerHTML = ART.frameTop(geo);
    layers.beam.innerHTML = ART.beam(geo, p) + p.vines.map((_, j) => ART.hook(geo.colX(j))).join("");
    let bd = "";
    for (let i = 0; i < p.rows; i++) bd += `<g class="band" data-i="${i}" opacity="0">${ART.band(geo, p, i)}</g>`;
    layers.bands.innerHTML = bd;
    // each vine: an outer group that slides (translate only) and an inner one for the little sways
    let vs = "";
    p.vines.forEach((v, j) => { vs += `<g class="vine-pos" data-j="${j}" style="transform:translateY(${shiftOf(game.offs[j])}px)"><g class="vine-in"><g class="stem">${ART.vine(geo, p, j, v.split(""), geo.slotY(0))}</g><g class="tiles"></g><g class="blooms"></g></g></g>`; });
    layers.vines.innerHTML = vs;
    drawTiles();
    fitBoard();
  }
  const vineG = (j) => layers.vines.querySelector(`.vine-pos[data-j="${j}"]`);
  // tiles show where they hang: in the frame, outside it, or green in a row that reads a word
  function drawTiles(offs = game.offs) {
    const p = P(), w = V.rowsAt(p, offs).map(WordGrid.isAnswer);
    p.vines.forEach((v, j) => {
      let s = "";
      for (let k = 0; k < v.length; k++) {
        const i = k - offs[j], state = i < 0 || i >= p.rows ? "out" : w[i] ? "glow" : "in";
        s += `<g class="tl" data-k="${k}"${state === "out" ? ' data-out="1"' : ""}>${ART.tile(geo.colX(j), geo.slotY(k), v[k], state)}</g>`;
      }
      vineG(j).querySelector(".tiles").innerHTML = s;
    });
    layers.bands.querySelectorAll(".band").forEach((b, i) => b.setAttribute("opacity", w[i] ? "1" : "0"));
    drawSel();
    return w;
  }
  function drawSel() {
    const g = layers.sel; g.innerHTML = "";
    if (sel < 0 || !game || game.solved || show) return;
    const { win } = geo, x = geo.colX(sel);
    g.innerHTML = `<rect x="${x - 46}" y="${win.y - 4}" width="92" height="${win.h + 8}" rx="20" fill="none" stroke="${ART.O}" stroke-width="10" opacity="0.55"/><rect x="${x - 46}" y="${win.y - 4}" width="92" height="${win.h + 8}" rx="20" fill="none" stroke="#ffe08a" stroke-width="5" stroke-dasharray="14 10" stroke-linecap="round"/>`;
  }

  /* ---------- sliding ---------- */
  const canPlay = () => game && !game.solved && !show && !busy;
  let lastWords = null;
  // set vine j to offset o (as one move); animate the slide; ring out any row that has just become a word
  function setOffset(j, o, opts = {}) {
    const p = P();
    o = Math.max(0, Math.min(p.extra, o));
    const was = game.offs[j];
    const g = vineG(j);
    if (o === was) { g.style.transition = ""; g.style.transform = `translateY(${shiftOf(o)}px)`; return false; }
    if (!opts.noHist) { game.hist.push(game.offs.slice()); if (game.hist.length > 200) game.hist.shift(); game.before = null; game.moves++; }
    const before = words();
    game.offs[j] = o;
    g.style.transition = opts.instant || reduceMotion() ? "none" : "";
    g.style.transform = `translateY(${shiftOf(o)}px)`;
    store.played = true;
    if (!opts.quiet) Sfx.slide(Math.abs(o - was));
    const now = drawTiles();
    const newly = now.map((x, i) => x && !before[i]).filter(Boolean).length;
    now.forEach((x, i) => { if (x && !before[i]) ringRow(i); });
    if (newly && !opts.quiet && !now.every(Boolean)) Sfx.word(now.filter(Boolean).length);
    persist(); updateStatus();
    if (now.every(Boolean)) { record(); syncButtons(); setTimeout(win, reduceMotion() ? 100 : 380); }
    return true;
  }
  function ringRow(i) {
    if (reduceMotion()) return;
    const b = layers.bands.querySelector(`.band[data-i="${i}"]`);
    if (b) { b.classList.remove("ring"); void b.getBoundingClientRect(); b.classList.add("ring"); }
    const p = P();
    p.vines.forEach((v, j) => {
      const t = vineG(j).querySelector(`.tl[data-k="${i + game.offs[j]}"]`);
      if (t) { t.style.animationDelay = (j * 0.05).toFixed(2) + "s"; t.classList.remove("hop"); void t.getBoundingClientRect(); t.classList.add("hop"); }
    });
  }
  function undo() {
    if (!game || game.solved || show || busy) return;
    if (game.hist.length) { game.offs = game.hist.pop(); game.moves = Math.max(0, game.moves - 1); }
    else if (game.before) { game.offs = game.before.offs; game.moves = game.before.moves; game.hist = game.before.hist || []; game.before = null; tip("Back where you were before the restart.", 2500); }
    else return;
    Sfx.undo();
    placeAll(); drawTiles(); updateStatus(); persist();
  }
  function restart() {
    if (!canPlay() || (!game.moves && !game.hist.length)) return;
    game.before = { offs: game.offs.slice(), moves: game.moves, hist: game.hist };
    game.offs = P().start.slice(); game.hist = []; game.moves = 0;
    Sfx.undo();
    placeAll(); drawTiles(); updateStatus(); persist();
    tip("The vines are back where they started. (Undo brings your moves back.)", 3000);
  }
  function placeAll() { P().vines.forEach((_, j) => { const g = vineG(j); g.style.transition = ""; g.style.transform = `translateY(${shiftOf(game.offs[j])}px)`; }); }

  /* ---------- input: drag a vine, tap a hanging letter, keys ---------- */
  function boardPt(ev) {
    const m = board.getScreenCTM(); if (!m) return null;
    return new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
  }
  const colAt = (pt) => { const j = Math.floor((pt.x - ART.P) / U); return pt && j >= 0 && j < P().len ? j : -1; };
  const scale = () => { const m = board.getScreenCTM(); return m ? m.d : 1; };
  let drag = null;
  const hold = HOUSE_KIT.hold({ end: (cancelled) => endDrag(cancelled) });
  wrap.addEventListener("pointerdown", (ev) => {
    if (ev.button > 0 || !canPlay()) return;
    const pt = boardPt(ev); if (!pt) return;
    const j = colAt(pt); if (j < 0) return;
    if (!hold.start(ev)) return;   // a second finger: ignore it
    ev.preventDefault();
    drag = { j, id: ev.pointerId, y0: ev.clientY, x0: ev.clientX, pt, o0: game.offs[j], live: game.offs[j], moved: false };
    try { wrap.setPointerCapture(ev.pointerId); } catch (e) { /* fine */ }
    sel = j; drawSel();
  });
  wrap.addEventListener("pointermove", (ev) => {
    if (!drag || ev.pointerId !== drag.id) return;
    const dy = (ev.clientY - drag.y0) / scale();
    if (!drag.moved && Math.abs(ev.clientY - drag.y0) < 8) return;
    if (!drag.moved) { drag.moved = true; vineG(drag.j).style.transition = "none"; }
    const p = P(), lo = 0, hi = p.extra * U;
    let pos = shiftOf(drag.o0) + dy;
    if (pos < lo) pos = lo - Math.min(34, (lo - pos) * 0.3); else if (pos > hi) pos = hi + Math.min(34, (pos - hi) * 0.3);
    vineG(drag.j).style.transform = `translateY(${pos.toFixed(1)}px)`;
    const o = Math.max(0, Math.min(p.extra, p.extra - Math.round(pos / U)));
    if (o !== drag.live) {   // live feedback: a tick for each slot, and the rows light as they read words
      drag.live = o; Sfx.tick();
      const offs = game.offs.slice(); offs[drag.j] = o; drawTiles(offs);
    }
  });
  function endDrag(cancelled) {
    const d = drag; drag = null; hold.clear();
    if (!d || !game) return;
    if (!d.moved) { if (!cancelled) tapAt(d.j, d.pt); return; }
    const o = cancelled ? d.o0 : d.live;
    vineG(d.j).style.transition = "";
    if (o === d.o0) { placeAll(); drawTiles(); if (!cancelled) Sfx.bonk(); return; }
    setOffset(d.j, o, { quiet: true });
    Sfx.settle();
  }
  wrap.addEventListener("pointerup", (ev) => { if (drag && ev.pointerId === drag.id) endDrag(false); });
  wrap.addEventListener("pointercancel", () => { if (drag) hold.cancel(); });
  wrap.addEventListener("lostpointercapture", (ev) => { if (drag && ev.pointerId === drag.id) endDrag(false); });
  // a tap on a hanging letter pulls it into the nearest edge of the frame
  function tapAt(j, pt) {
    const p = P(), s = Math.floor((pt.y - ART.TOP) / U), k = s - (p.extra - game.offs[j]);
    if (k < 0 || k >= p.vines[j].length) { tip("Drag a vine up or down, or tap one of its hanging letters.", 2800); return; }
    const i = k - game.offs[j];
    if (i < 0) setOffset(j, k);
    else if (i >= p.rows) setOffset(j, k - p.rows + 1);
    else { wobble(j); tip("That letter is in the frame. Drag the vine, or tap a letter hanging above or below.", 3000); }
  }
  function wobble(j) {
    const g = vineG(j).querySelector(".vine-in");
    g.classList.remove("wobble"); void g.getBoundingClientRect(); g.classList.add("wobble");
    Sfx.bonk();
  }
  function nudge(dir) {   // dir: -1 = the vine goes up, +1 = down
    if (!canPlay()) return;
    if (sel < 0) { sel = 0; drawSel(); return; }
    if (!setOffset(sel, game.offs[sel] - dir)) wobble(sel);
  }

  /* ---------- hints: slide one vine into its place ---------- */
  function hint() {
    if (!canPlay()) return;
    const p = P();
    const wrong = p.sol.map((o, j) => (o !== game.offs[j] ? j : -1)).filter((j) => j >= 0);
    if (!wrong.length) return;
    // the vine whose move makes the most rows right (ties: the leftmost)
    const score = (j) => { const offs = game.offs.slice(); offs[j] = p.sol[j]; return V.rowsAt(p, offs).filter((w, i) => [...w].every((ch, jj) => p.vines[jj][i + p.sol[jj]] === ch || jj !== j)).length; };
    const j = wrong.sort((a, b) => score(b) - score(a) || a - b)[0];
    game.hints++;
    sel = j;
    Sfx.hint();
    const { win } = geo, x = geo.colX(j);
    const g = el("g", { class: "hint-ring" }, layers.top);
    g.innerHTML = `<rect x="${x - 48}" y="${win.y - 6}" width="96" height="${win.h + 12}" rx="22" fill="none" stroke="${ART.O}" stroke-width="14"/><rect x="${x - 48}" y="${win.y - 6}" width="96" height="${win.h + 12}" rx="22" fill="none" stroke="#ffd45e" stroke-width="8"/>`;
    setTimeout(() => g.remove(), 3000);
    const left = wrong.length - 1;
    tip(left ? `Hint: this vine belongs here. ${left} more ${left === 1 ? "vine is" : "vines are"} out of place.` : "Hint: this was the last vine out of place.", 4000);
    setOffset(j, p.sol[j], { quiet: true });
    persist();
  }

  /* ---------- status ---------- */
  function updateStatus() {
    const p = P(), n = game.solved ? p.rows : words().filter(Boolean).length;
    HOUSE_STATUS.chip($("prog"), [["Words", `${n}/${p.rows}`], ["Moves", game.moves]]);
    syncButtons();
  }
  function syncButtons() {
    const g = game, off = !g || g.solved || busy || !!show;
    $("undo-btn").disabled = off || !(g.hist.length || g.before);
    $("restart-btn").disabled = off || !(g.moves || g.hist.length);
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
  // fit the trellis so the header, tip line and buttons all stay in view
  function fitBoard() {
    if (!geo) return;
    const top = wrap.getBoundingClientRect().top + scrollY;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const below = side ? 0 : [".hint-slot", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const vb = geo.vb.split(" ").map(Number), aspect = vb[2] / vb[3];
    const h = Math.max(160, innerHeight - (side ? Math.max(8, top) : top) - below - pad - 6);
    wrap.style.setProperty("--fit-w", Math.floor(h * aspect) + "px");
  }
  addEventListener("resize", () => { fitBoard(); drawWall(); });

  /* ---------- the win show ---------- */
  // One build to one finale: every row rings out in turn while the light starts turning golden and fireflies gather;
  // the vines blossom vine by vine, buds open along the beam, the rows hop faster and faster, and at THE climax every
  // row leaps at once as blossoms burst out of the trellis. The same length at every size. 1.2 s of grace, then a tap
  // skips to the end.
  let pending = null, cardAt = 0, reward = null;
  function record() {
    game.solved = true;
    const s = store.stats[P().diff] || (store.stats[P().diff] = { solved: 0, clean: 0 });
    s.solved++; if (!game.hints) s.clean++;
    reward = PLANT_REWARD.give(!!DEMO);
    winPrev = null; persist();
    pending = { moves: game.moves, winT: game.t, prevBest: winPrev };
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
  // the blossoms on vine j: at every leaf node inside the board, built once (a fixed pool)
  function bloomHTML(j, delay0, step, still) {
    const p = P(), r = ART.rngOf(p.seed + j * 17), n = p.vines[j].length, o = game.offs[j];
    let s = "";
    for (let k = 0; k < n; k++) {
      const y = geo.slotY(k) + U / 2, sd = (k + j) % 2 ? 1 : -1, x = geo.colX(j) + sd * 30, kind = (j + k) % 4;
      const d = (delay0 + k * step).toFixed(2), cls = still ? "" : "bloom-in";
      // a hanging letter outside the frame bursts into a big flower
      if (k - o < 0 || k - o >= p.rows) {
        s += `<g transform="translate(${geo.colX(j)} ${geo.slotY(k)})"><g class="${cls}" style="animation-delay:${d}s">${ART.leaf(-6, 6, 150, 30, 15)}${ART.leaf(6, 6, 30, 30, 15)}${ART.blossom(0, 0, 30, kind)}</g></g>`;
      }
      if (k < n - 1) s += `<g transform="translate(${x} ${y})"><g class="${cls}" style="animation-delay:${d}s">${ART.blossom(0, 0, 15 + r() * 3, kind + 1)}</g></g>`;
      if (k < n - 1 && r() < 0.6) s += `<g transform="translate(${geo.colX(j) - sd * 32} ${y + 10})"><g class="${cls}" style="animation-delay:${(+d + 0.2).toFixed(2)}s">${ART.bud(0, 0, 8, kind + 2)}</g></g>`;
    }
    return s;
  }
  function hideOut(j, fade) {
    vineG(j).querySelectorAll('.tl[data-out="1"]').forEach((t) => { if (fade) t.classList.add("fade-out"); else t.style.display = "none"; });
  }
  function beamBlooms(still, span = 0.7) {
    const { W } = geo, n = Math.max(4, Math.round(W / 70));
    let s = "";
    for (let k = 0; k < n; k++) {
      const x = 24 + (k * (W - 48)) / (n - 1), y = ART.BEAM - 30 + (k % 2) * 8;
      s += `<g transform="translate(${x.toFixed(0)} ${y})"><g class="${still ? "" : "bloom-in"}" style="animation-delay:${(k * span / (n - 1)).toFixed(2)}s">${ART.blossom(0, 0, 12, k % 4)}</g></g>`;
    }
    return s;
  }
  function fireflies(still, t0 = 0, t1 = 0) {
    const p = P(), r = ART.rngOf(p.seed + 77), { W, H } = geo;
    let s = "";
    for (let k = 0; k < 12; k++) {
      // in the gaps between the vines (and at the sides), never on a letter
      // over the trellis below the frame, in the gaps between the vines: never on a letter
      const x = ART.P + (k % (p.len + 1)) * ART.U + (r() - 0.5) * 6, w = geo.win, y = w.y + w.h + 30 + r() * Math.max(10, H - 60 - (w.y + w.h + 30));
      s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g class="${still ? "ff-still" : "ff-rise"}" style="animation-delay:${(t1 ? t0 + (t1 - t0) * Math.pow(k / 11, 0.85) : k * 0.18).toFixed(2)}s"><g class="ff-bob" style="animation-delay:${(-r() * 2).toFixed(2)}s">${ART.firefly(0, 0, 1.7)}</g></g></g>`;
    }
    return s;
  }
  const warmRect = (op = 0.2) => `<g class="warm"><rect x="-14" y="-8" width="${geo.W + 28}" height="${geo.H + 14}" fill="#ffc860" opacity="${op}"/></g>`;
  function finishedLook() {
    stopShow();
    placeAll(); drawTiles();
    layers.sel.innerHTML = ""; layers.fx.innerHTML = ""; layers.top.innerHTML = "";
    P().vines.forEach((_, j) => { vineG(j).querySelector(".blooms").innerHTML = bloomHTML(j, 0, 0, true); hideOut(j, false); });
    layers.fx.innerHTML = warmRect() + beamBlooms(true) + fireflies(true);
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
    const { moves, winT, prevBest } = pending; pending = null;
    stopShow(); Sfx.stopWin(); tip(""); sel = -1; drawSel();
    fillWinCard(moves, winT, prevBest);
    PLANT_REWARD.ready().then(() => { if (game && game.solved) fillWinCard(moves, winT, prevBest); });   // the plant drawings may still be on their way
    const toCard = () => { stopShow(); if (game && game.solved) { finishedLook(); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { finishedLook(); setTimeout(toCard, 900); return; }

    const p = P();
    // ONE build to ONE finale (Jaime, 12-30: no false endings). Every beat starts before the last one ends; the golden
    // light and the fireflies start at once and only ever grow; the rows hop faster and faster in the run-up; THE
    // climax: every row leaps at once, every bloom swells and a burst of blossoms blows out of the trellis on the
    // biggest chord; a short settle, then the card. The same length at every size.
    const rowStep = 1.5 / p.rows, rows = 0.3, bloom = 1.5, vineStep = 2.6 / p.len, beamAt = 3.4, run = 4.5, climax = 6.6, glow = 0.2, end = 8.2;
    const plan = { rows, rowStep, n: p.rows, bloom, vineStep, len: p.len, beam: beamAt, glow, run, climax, end };
    Sfx.win(plan);
    const timers = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000)), anims = [];
    // 1. each row rings out in turn
    for (let i = 0; i < p.rows; i++) at(rows + i * rowStep, () => ringRow(i));
    // 2. the vines blossom from the beam down, one after another (each vine sways as it blooms)
    p.vines.forEach((_, j) => at(bloom + j * vineStep, () => {
      vineG(j).querySelector(".blooms").innerHTML = bloomHTML(j, 0, 0.75 / p.vines[j].length);
      hideOut(j, true);
      const g = vineG(j).querySelector(".vine-in"); g.classList.remove("sway"); void g.getBoundingClientRect(); g.classList.add("sway");
    }));
    // 3. buds open all along the beam
    at(beamAt, () => { el("g", {}, layers.fx).innerHTML = beamBlooms(false, 1.4); });
    // the golden light and the fireflies: from the first moment, only ever growing until the climax
    const w = el("g", {}, layers.fx); w.innerHTML = warmRect(0.34);
    const c = climax / end;
    anims.push(w.animate([{ opacity: 0 }, { opacity: 0.3, offset: c * 0.6 }, { opacity: 0.55, offset: c * 0.97 }, { opacity: 1, offset: c + 0.03 }, { opacity: 0.6 }], { duration: end * 1000, fill: "forwards" }));
    el("g", {}, layers.fx).innerHTML = fireflies(false, 0.8, climax - 1.2);
    // a burst of blossoms, built once and parked under the word rows until the climax (they blow down and out, never over the words)
    const bw = geo.win, bx = bw.x + bw.w / 2, by = bw.y + bw.h + 22, rr = ART.rngOf(p.seed + 5), burst = el("g", {}, layers.fx);
    // the new climax: flat glow dots and a few fireflies, parked in the same spot, that swirl up in a two-armed spiral
    const glowDot = (k) => `<circle r="${k % 3 ? 22 : 28}" fill="#ffe066" opacity=".32"/><circle r="${k % 3 ? 13 : 17}" fill="#ffe680" opacity=".55"/><circle r="${k % 3 ? 7 : 9}" fill="#fff3b0"/>`;
    if (NEW_BURST) burst.innerHTML = Array.from({ length: 44 }, (_, k) => `<g transform="translate(${bx.toFixed(0)} ${by.toFixed(0)})"><g class="bb" style="opacity:0">${k % 5 === 2 ? ART.firefly(0, 0, 2.2) : glowDot(k)}</g></g>`).join("");
    else burst.innerHTML = Array.from({ length: 44 }, (_, k) => `<g transform="translate(${bx.toFixed(0)} ${by.toFixed(0)})"><g class="bb" style="opacity:0">${ART.blossom(0, 0, 14 + rr() * 8, k % 4)}</g></g>`).join("");
    // under the build: the letters start to bob, gently and then more (added on top of their hops)
    const kfL = rampBob(climax - 2.2, 1.5, 5, 700, 360);
    at(2.2, () => $("board").querySelectorAll(".tl").forEach((tl, q) => { if (tl.style.display === "none") return; anims.push(tl.animate(kfL, { duration: (climax - 2.2) * 1000, delay: (q % 5) * 50, easing: "ease-in-out", composite: "add" })); }));
    // 4. the run-up: the rows hop faster and faster
    let t = run, gap = 0.36, k = 0;
    while (t < climax - 0.12) { const i = k % p.rows; at(t, () => ringRow(i)); t += gap; gap = Math.max(0.1, gap * 0.85); k++; }
    // 5. THE CLIMAX: every row leaps at once, every bloom swells, the blossoms burst out
    at(climax, () => {
      for (let i = 0; i < p.rows; i++) ringRow(i);
      $("board").querySelectorAll(".tl").forEach((t) => { if (t.style.display === "none") return; t.style.transformBox = "fill-box"; t.style.transformOrigin = "50% 100%"; anims.push(t.animate([{ transform: "none" }, { transform: "translateY(-26px) scale(1.18)", offset: 0.35 }, { transform: "translateY(2px) scale(1.04, .94)", offset: 0.7 }, { transform: "none" }], { duration: 760, easing: "ease-out" })); });
      $("board").querySelectorAll(".blooms .bloom-in").forEach((b) => anims.push(b.animate([{ transform: "scale(1)" }, { transform: "scale(1.35) rotate(10deg)", offset: 0.35 }, { transform: "scale(1)" }], { duration: 700, easing: "ease-out" })));
      if (NEW_BURST) burst.querySelectorAll(".bb").forEach((b, q) => {
        // along one of two spiral arms: the farther along, the wider and higher it goes, the whole swirl turning
        const u = (q >> 1) / 21, a0 = (q & 1) * Math.PI + u * 1.6, R = bw.w * 0.8 * (0.5 + 0.5 * u), rise = by - (bw.y + bw.h * 0.35), kf = [], jr = 0.8 + rr() * 0.4, ja = (rr() - 0.5) * 0.5;
        for (let i = 0; i <= 10; i++) {
          const s = i / 10, e = 1 - Math.pow(1 - s, 2), a = a0 + ja + e * 4.2, rad = 10 + e * R * jr;
          kf.push({ opacity: i === 0 ? 0 : i < 8 ? 1 : i === 10 ? 0 : 0.7, offset: s, transform: `translate(${(Math.cos(a) * rad).toFixed(0)}px, ${(Math.sin(a) * rad * 0.62 - e * rise).toFixed(0)}px) scale(${(0.5 + e * 0.7).toFixed(2)})` });
        }
        anims.push(b.animate(kf, { duration: 1500, delay: u * 260, easing: "linear", fill: "both" }));
      });
      else burst.querySelectorAll(".bb").forEach((b, q) => {
        const a = -0.5 + (q / 43) * (Math.PI + 1.0) + (rr() - 0.5) * 0.2, d = 130 + rr() * 220, dx = Math.cos(a) * d, dy = Math.sin(a) * d;
        anims.push(b.animate([{ opacity: 0, transform: "translate(0px, 0px) scale(.3)" }, { opacity: 1, transform: `translate(${(dx * 0.7).toFixed(0)}px, ${(dy * 0.7).toFixed(0)}px) scale(1.1) rotate(90deg)`, offset: 0.35 }, { opacity: 0, transform: `translate(${dx.toFixed(0)}px, ${(dy + 70).toFixed(0)}px) scale(.8) rotate(200deg)` }], { duration: 1500, easing: "ease-out", fill: "forwards" }));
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
      if (performance.now() - t0 < GRACE) {   // the move that won never skips the show, and never reaches a button either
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
  function fillWinCard(moves, winT, prevBest) {
    const p = P(), hints = game.hints | 0, best = p.extra * p.len;
    const plant = reward;
    $("win-thumb").innerHTML = plant && plant.svg ? plant.svg(130) : `<svg viewBox="0 0 100 ${100 + 3 * U}">${ART.vineThumb("VINE".slice(0, 3), true)}</svg>`;
    $("win-info").textContent = `${p.rows} words in ${moves} ${moves === 1 ? "move" : "moves"}` + (hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
    $("win-plant").innerHTML = plant && plant.name ? `${plant.fresh ? "A new plant:" : "An old favourite:"} <b>${plant.name.replace(/[&<>]/g, "")}</b><small>${plant.line}</small>` : "";
    $("win-plant").hidden = !(plant && plant.name);
    if (window.FIND_CARD && plant && plant.name) $("win-plant").appendChild(FIND_CARD.readButton(() => FIND_CARD.plant(plant)));   // its plaque, as in the museum (house/js/find-card.js)
    const st = store.stats[p.diff] || { solved: 1 };
    $("win-best").textContent = `${DIFF_NAME[p.diff]} trellises in bloom: ${st.solved}` + (best ? "" : "");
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

  /* ---------- how to play: a few pages, each a picture and a caption ---------- */
  const sv = (vb, s) => `<svg viewBox="${vb}" aria-hidden="true">${s}</svg>`;
  // a little trellis of two rows and three vines (the frame in the middle), for the pictures
  function miniTrellis(vines, offs, arrows = -1) {
    const p = { seed: 11, rows: 2, len: vines.length, extra: 1, vines };
    const g = ART.geometry(p);
    let s = ART.back(g, p) + ART.frame(g, p);
    const glowRows = V.rowsAt(p, offs).map((w, i) => (WordGrid.isAnswer(w) ? i : -1));
    for (let i = 0; i < p.rows; i++) if (glowRows.includes(i)) s += ART.band(g, p, i);
    s += `<clipPath id="sv-vines-mini"><rect x="-20" y="${ART.BEAM - 20}" width="${g.W + 40}" height="${g.H}"/></clipPath><g clip-path="url(#sv-vines-mini)">`;
    vines.forEach((v, j) => {
      let t = `<g transform="translate(0 ${(p.extra - offs[j]) * U})">${ART.vine(g, p, j, v.split(""), g.slotY(0))}`;
      for (let k = 0; k < v.length; k++) { const i = k - offs[j]; t += ART.tile(g.colX(j), g.slotY(k), v[k], i < 0 || i >= p.rows ? "out" : glowRows.includes(i) ? "glow" : "in"); }
      s += t + "</g>";
    });
    s += "</g>";
    s += ART.frameTop(g) + ART.beam(g, p) + vines.map((_, j) => ART.hook(g.colX(j))).join("");
    if (arrows >= 0) {
      const x = g.W + 40, y = g.win.y + g.win.h / 2;
      s += `<path d="M${x} ${y - 70}V${y + 70}" stroke="${ART.O}" stroke-width="13" stroke-linecap="round"/><path d="M${x} ${y - 70}V${y + 70}" stroke="#ffd45e" stroke-width="6" stroke-linecap="round"/>`
        + `<path d="M${x - 16} ${y - 56}L${x} ${y - 78}L${x + 16} ${y - 56}Z M${x - 16} ${y + 56}L${x} ${y + 78}L${x + 16} ${y + 56}Z" fill="#ffd45e" stroke="${ART.O}" stroke-width="4" stroke-linejoin="round"/>`;
    }
    return sv(arrows >= 0 ? `-80 -8 ${g.W + 160} ${g.H + 14}` : g.vb, s);
  }
  const HV = ["COE", "SAW", "TLE"];   // CAT over OWL when solved; OAT on the way
  const HOW = [
    () => ({ pic: miniTrellis(HV, [1, 0, 1], 1), text: "Each vine hangs from the beam. <b>Drag a vine up or down</b> to slide its letters. Only the letters <b>inside the frame</b> count." }),
    () => ({ pic: miniTrellis(HV, [1, 1, 0]), text: "Slide them until <b>every row across reads a word</b>. A row that reads a word turns <b>green</b>." }),
    () => ({ pic: miniTrellis(HV, [0, 1, 0]), text: "Every row green and the trellis blooms. Each puzzle has <b>one answer</b>, and every word is an everyday one. Every trellis you solve finds a new <b>plant</b>, mostly trees and palms, and it grows in the museum <b>Conservatory</b>. All five plant games fill the same 100." }),
    () => ({ pic: miniTrellis(HV, [0, 0, 1]), text: "<b>Tap a letter hanging above or below</b> the frame to pull it in. <b>Undo</b> is free, <b>Restart</b> puts the vines back, and <b>Hint</b> slides one vine into place. Arrow keys work too." }),
  ];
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
  $("how-modal").addEventListener("click", () => { $("how-modal").hidden = true; });   // a tap anywhere else closes it

  /* ---------- buttons ---------- */
  function ask(text, yes) {
    $("confirm-text").textContent = text;
    $("confirm-modal").hidden = false;
    $("confirm-yes").onclick = () => { $("confirm-modal").hidden = true; yes(); };
    $("confirm-no").onclick = () => { $("confirm-modal").hidden = true; };
    $("confirm-no").focus();
  }
  $("confirm-modal").addEventListener("click", (ev) => { if (ev.target === $("confirm-modal")) $("confirm-modal").hidden = true; });
  const inProgress = () => game && !game.solved && game.moves > 0;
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
    if (inProgress()) ask("Start a new puzzle? These vines will be lost.", () => { delete store.games[store.diff]; newGame(); });
    else { delete store.games[store.diff]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[store.diff]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("The trellis in bloom. Tap New for fresh vines.", 4000); };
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
      return;
    }
    if (modalOpen() || !game) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const k = ev.key;
    if (k === "ArrowLeft" || k === "ArrowRight") { ev.preventDefault(); if (!canPlay()) return; sel = sel < 0 ? 0 : (sel + (k === "ArrowRight" ? 1 : -1) + P().len) % P().len; drawSel(); Sfx.tick(); }
    else if (k === "ArrowUp" || k === "w" || k === "W") { ev.preventDefault(); nudge(-1); }
    else if (k === "ArrowDown" || k === "s" || k === "S") { ev.preventDefault(); nudge(1); }
  });
  function syncPickers() {
    document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff)));
  }
  function switchTo(change) { persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => persist());

  /* ---------- the wall ---------- */
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = ART.wall(w, h, 5151);
  }
  drawWall();
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBoard);

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.played = true; store.games = {}; store.next = {};
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = V.generate(store.diff, +(Q.get("seed") || 4242));
    const g = freshGame(p);
    if (DEMO === "mid") { const left = +Q.get("left") || 1; let n = 0; g.offs = p.sol.map((o, j) => (j >= left ? o : p.start[j])); g.moves = p.len - left; n++; }
    startGame(g);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  // test hooks (the smoke robot, the checker and the console)
  window.__vines = {
    get game() { return game; }, store, hint, undo, restart, setOffset: (j, o) => setOffset(j, o), nudge,
    // slide every vine but one into place, then the last one for real, so the show plays as in a game
    demoWin() {
      if (!game || game.solved) return 0;
      if (!$("how-modal").hidden) closeHow();
      const p = P();
      let last = p.sol.findIndex((o, j) => o !== game.offs[j]);
      if (last < 0) return 0;
      p.sol.forEach((o, j) => { if (j !== last) game.offs[j] = o; });
      placeAll(); drawTiles(); updateStatus();
      setOffset(last, p.sol[last]);
      return 1;
    },
    // the robot's tap check: a touch drag on the first vine that moves it one slot, through the real handlers
    touchDrag() {
      if (!$("how-modal").hidden) closeHow();
      const p = P(), j = 0, o = game.offs[j], dir = o > 0 ? 1 : -1;   // down if it can go down
      const r = vineG(j).getBoundingClientRect(), x = r.x + r.width / 2, y0 = board.getBoundingClientRect().y + board.getBoundingClientRect().height / 2;
      const px = U * board.getScreenCTM().d, base = { pointerId: 9, pointerType: "touch", isPrimary: true, button: 0, bubbles: true, cancelable: true, clientX: x };
      wrap.dispatchEvent(new PointerEvent("pointerdown", Object.assign({ clientY: y0 }, base)));
      wrap.dispatchEvent(new PointerEvent("pointermove", Object.assign({ clientY: y0 + dir * px * 0.5 }, base)));
      wrap.dispatchEvent(new PointerEvent("pointermove", Object.assign({ clientY: y0 + dir * px }, base)));
      wrap.dispatchEvent(new PointerEvent("pointerup", Object.assign({ clientY: y0 + dir * px }, base)));
      if (game.offs[j] !== o - dir) throw new Error("a touch drag on a vine did not slide it");
      return 1;
    },
  };
})();
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
