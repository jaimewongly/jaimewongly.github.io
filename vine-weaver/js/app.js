/* Vine Weaver: the game. Drag one vine out of its pot, peg to peg, wrapping every peg once (a Hamiltonian path).
 * Knots: turn here. The bud: end here. A missing slat: no way across. Endless generated trellises (js/gen.js),
 * each with exactly one answer. Every finished trellis finds a plant for the museum Conservatory.
 * Saves: vine-weaver.v1 { diff, games: { easy|medium|hard: { p, path, t } }, best: { diff: ms }, wins: { diff: n } },
 *        the plants found go in the one shared plant book (house/js/plant-reward.js: plants.found; the old vine-weaver.found
 *        is read once and merged in), vine-weaver.help ("seen"), vine-weaver.sound ("on"|"off").
 * Test switch: window.__vine.demoWin() solves the trellis and plays the win show. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const A = window.VW_ART, GEN = window.VW_GEN;
  { const kq = new URLSearchParams(location.search).get("knot"); if (kq === "1" || kq === "2") A.KNOT.style = +kq; }   // ?knot=1|2 compares the two knot looks
  const KEY = "vine-weaver.v1", HELP = "vine-weaver.help";
  const DIFFS = ["easy", "medium", "hard"], DNAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: play on */ } };
  const save = read(KEY, {});
  save.games = save.games || {}; save.best = save.best || {}; save.wins = save.wins || {};
  // the plants: the one shared Conservatory book every plant game fills (mostly vines, climbers and hanging plants here)
  PLANT_REWARD.init("vine-weaver");
  let found = PLANT_REWARD.found();

  let diff = DIFFS.includes(save.diff) ? save.diff : "easy";
  let P = null, g = null, path = [], undo = [], won = false, show = null;
  let hintTo = -1, knotSet = new Set(), gapSet = new Set();
  const svg = $("board");

  // ---------------------------------------------------------------- the puzzle
  const N = () => P.C * P.R;
  const adjacent = (a, b) => (b === a - P.C || b === a + P.C || (b === a + 1 && a % P.C !== P.C - 1) || (b === a - 1 && a % P.C !== 0));
  const open = (a, b) => adjacent(a, b) && !gapSet.has(Math.min(a, b) * N() + Math.max(a, b));
  const dirIn = () => path.length < 2 ? 0 : GEN.dirOf(P.C, path[path.length - 2], path[path.length - 1]);
  const head = () => path[path.length - 1];
  // can the vine go from its tip to cell c right now?
  function canGo(c) {
    if (won || c < 0 || path.includes(c)) return false;
    const h = head();
    if (!open(h, c)) return false;
    if (knotSet.has(h) && h !== P.start && (GEN.dirOf(P.C, h, c) & 1) === (dirIn() & 1)) return false;   // a knot: turn
    if (c === P.end && path.length !== N() - 1) return false;   // the bud is the last peg
    if (h === P.end) return false;
    return true;
  }
  const nextCells = () => { if (won) return []; const h = head(); return GEN.grid(P.C, P.R)[h].filter(canGo); };

  function setPuzzle(p, pth, t) {
    P = p; path = pth && pth.length ? pth.slice() : [P.start]; hclock.reset((t || 0) / 1000); undo = []; won = false; hintTo = -1;
    knotSet = new Set(P.knots); gapSet = new Set(P.gaps.map(([a, b]) => Math.min(a, b) * N() + Math.max(a, b)));
    g = A.geo(P);
    svg.setAttribute("viewBox", `0 0 ${g.W} ${g.H}`);
    $("gBack").innerHTML = A.back(P, g);
    $("gPegs").innerHTML = A.pegs(P, g);
    $("gFront").innerHTML = A.front(P, g);
    $("gWin").innerHTML = ""; $("gWin").classList.remove("done");
    legend(); fit(); draw(); clock();
  }
  // a new trellis, never opening the same way (first ten pegs, mirrored to the left pot) as one of the last few
  const opening = (p) => p.sol.slice(0, 10).map((i) => p.start % p.C ? ((i / p.C) | 0) * p.C + (p.C - 1 - i % p.C) : i).join();
  function fresh(d) {
    const recent = (save.recent && save.recent[d]) || [];
    let p = null;
    for (let i = 0; i < 8; i++) {
      const q = GEN.make(d, (Math.random() * 4294967296) >>> 0);
      if (!q) continue;
      p = q;
      if (!recent.includes(opening(q))) break;
    }
    if (p) { save.recent = save.recent || {}; save.recent[d] = recent.concat(opening(p)).slice(-8); }
    return p;
  }
  function start(d, makeNew) {
    stopShow(); hideCard();
    diff = d; save.diff = d;
    const st = save.games[d];
    if (!makeNew && st && st.p && st.p.C && Array.isArray(st.path) && !st.won) setPuzzle(st.p, st.path, st.t);
    else setPuzzle(fresh(d), null, 0);
    document.querySelectorAll("#diffSeg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === d)));
    persist();
  }
  function persist() {
    if (!P) return;
    save.games[diff] = { p: P, path, t: played(), won };
    write(KEY, save);
    hclock.best = save.best[diff] ? save.best[diff] / 1000 : null;   // BEST on the clock: this difficulty's best (ms in the save)
  }

  // ---------------------------------------------------------------- the clock
  // the house clock (house-clock.js, consistency pass 2026-12-30): TIME and this difficulty's BEST in the status strip.
  // It starts with the vine's first peg, pauses by itself while the tab is hidden or a sheet is open, and the time
  // played is kept with the trellis (t, in ms) and the bests in save.best[diff] (ms), as before.
  const hclock = HOUSE_CLOCK.make({ el: $("clock") });
  const played = () => hclock.sec * 1000;
  const fmt = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  function clock() { hclock.render(); }
  function run() { if (!hclock.running && !won) hclock.start(); }
  function pause() { hclock.stop(); }
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });

  // ---------------------------------------------------------------- drawing
  let trailTo = null;
  function draw() {
    $("gVine").innerHTML = A.vine(P, g, path, { done: won });
    $("gGlow").innerHTML = won ? "" : A.glows(g, nextCells());
    drawTop();
    HOUSE_STATUS.chip($("pegN"), [["Pegs", `${path.length}/${N()}`]]);
    $("undoBtn").disabled = won || path.length < 2;
    $("restartBtn").disabled = won ? false : path.length < 2;
    $("hintBtn").disabled = won;
  }
  function drawTop() {
    let top = "";
    if (!won || !show) top += A.bud(P, g);
    if (hintTo >= 0 && !won) top += A.hintMark(g, head(), hintTo);
    if (trailTo && !won) top += A.trail(g.at(head()), trailTo);
    $("gTop").innerHTML = won && show && show.burst ? "" : top;
  }
  function legend() {
    const chip = (ic, t) => `<span class="chip">${A.icon(ic)}<span>${t}</span></span>`;
    let s = "";
    if (P.knots.length) s += chip("knot", "<b>Knot:</b> turn here");
    s += chip("bud", "<b>Bud:</b> end here");
    s += P.gaps.length ? chip("gap", "<b>Gap:</b> no way across") : chip("next", "Next pegs");
    $("legend").innerHTML = s;
  }
  // fit the trellis into the space between the toolbar rows
  function fit() {
    if (!g) return;
    const r = $("boardWrap").getBoundingClientRect();
    const k = Math.max(0.3, Math.min(r.width / g.W, r.height / g.H, 2.1));
    svg.setAttribute("width", Math.floor(g.W * k)); svg.setAttribute("height", Math.floor(g.H * k));
    if (BGQ) paintWall();   // the backdrop options line up with the board
  }

  // ---------------------------------------------------------------- moves
  function extend(c) {
    undo.push({ ext: true }); if (undo.length > 400) undo.shift();
    path.push(c); hintTo = -1; run();
    SND.pluck(path.length - 2);
    if (path.length === N() && c === P.end) { win(); return; }
    draw(); persist();
  }
  function retract() {   // dragging back along the vine
    if (path.length < 2) return;
    path.pop(); hintTo = -1;
    if (undo.length && undo[undo.length - 1].ext) undo.pop();
    SND.rustle(); draw(); persist();
  }
  function trimTo(k, quiet) {
    if (k >= path.length - 1) return;
    undo.push({ path: path.slice() });
    path.length = k + 1; hintTo = -1;
    if (!quiet) SND.rustle();
    draw(); persist();
  }
  function doUndo() {
    if (won) return;
    const u = undo.pop();
    if (u && u.path) path = u.path.slice();
    else if (path.length > 1) path.pop();
    else return;
    hintTo = -1; SND.rustle(); draw(); persist();
  }
  function restart() {
    if (show) { stopShow(); hideCard(); won = false; }
    if (path.length < 2 && !won) return;
    won = false; undo = []; path = [P.start]; hclock.reset(0); hintTo = -1;
    $("gWin").innerHTML = ""; $("gWin").classList.remove("done"); hideCard();
    SND.rustle(); draw(); clock(); persist();
  }
  // the hint: trim a wrong turn back first, then show the next right peg
  function hint() {
    if (won) return;
    let k = 0;
    while (k + 1 < path.length && path[k + 1] === P.sol[k + 1]) k++;
    if (k < path.length - 1) { trimTo(k, true); toast("The vine took a wrong turn. It's back on track now."); }
    hintTo = P.sol[k + 1];
    SND.hint(); draw();
  }
  let toastT = 0;
  function toast(msg) {
    const t = $("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600);
  }

  // ---------------------------------------------------------------- dragging
  let drag = null;   // { pend: index of the vine peg pressed (re-route from there once the finger moves on) }
  const hold = window.HOUSE_KIT && HOUSE_KIT.hold ? HOUSE_KIT.hold({ end: () => endDrag() }) : null;
  function toBoard(e) {
    const m = svg.getScreenCTM(); if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  }
  function cellAt(pt, reach) {
    if (!pt) return -1;
    const c = Math.round((pt[0] - g.X(0)) / g.S), r = Math.round((pt[1] - g.Y(0)) / g.S);
    if (c < 0 || r < 0 || c >= P.C || r >= P.R) {
      // the pot counts as the first peg
      if (Math.abs(pt[0] - g.potX) < 40 && pt[1] > g.Y(P.R - 1) && pt[1] < g.H) return P.start;
      return -1;
    }
    const [x, y] = [g.X(c), g.Y(r)];
    return Math.hypot(pt[0] - x, pt[1] - y) <= g.S * reach ? r * P.C + c : -1;
  }
  // walk the tip towards cell t, one peg at a time, along the slats
  function walkTo(t) {
    for (let guard = 0; guard < 6 && t >= 0 && t !== head(); guard++) {
      if (path.length > 1 && t === path[path.length - 2]) { retract(); continue; }
      if (adjacent(head(), t)) { if (canGo(t)) { extend(t); continue; } break; }
      const h = head(), dc = (t % P.C) - (h % P.C), dr = ((t / P.C) | 0) - ((h / P.C) | 0);
      const steps = Math.abs(dc) >= Math.abs(dr) ? [[Math.sign(dc), 0], [0, Math.sign(dr)]] : [[0, Math.sign(dr)], [Math.sign(dc), 0]];
      let moved = false;
      for (const [sc, sr] of steps) {
        if (!sc && !sr) continue;
        const c = h + sr * P.C + sc;
        if (path.length > 1 && c === path[path.length - 2]) { retract(); moved = true; break; }
        if (canGo(c)) { extend(c); moved = true; break; }
      }
      if (!moved || won) break;
    }
  }
  svg.addEventListener("pointerdown", (e) => {
    if (won || !P) return;
    if (hold && !hold.start(e)) return;
    e.preventDefault();
    const c = cellAt(toBoard(e), 0.5);
    drag = { pend: -1 };
    try { svg.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
    if (c < 0) return;
    const at = path.indexOf(c);
    if (at >= 0 && at < path.length - 1) drag.pend = at;   // pressed on the vine: re-route from here if the finger moves on
    else if (at < 0 && canGo(c)) extend(c);
  });
  svg.addEventListener("pointermove", (e) => {
    if (!drag || won) return;
    const pt = toBoard(e), c = cellAt(pt, 0.42);
    if (drag.pend >= 0) {
      if (c < 0 || c === path[drag.pend]) return;
      const k = drag.pend;
      if (!adjacent(path[k], c) || path.slice(0, k + 1).includes(c)) return;   // keep waiting for a move off this peg
      drag.pend = -1;
      if (c === path[k + 1]) return;   // carrying on along the vine as it is: nothing to change
      const old = path.slice();
      trimTo(k);
      if (!canGo(c)) { path = old; undo.pop(); draw(); return; }
    }
    if (c >= 0) walkTo(c);
    if (!won && drag) { trailTo = pt; drawTop(); }
  });
  function endDrag() { drag = null; if (trailTo) { trailTo = null; if (P && !won) drawTop(); } }
  svg.addEventListener("pointerup", () => { if (hold) hold.clear(); endDrag(); });
  svg.addEventListener("pointercancel", () => { if (hold) hold.cancel(); else endDrag(); });
  svg.addEventListener("lostpointercapture", () => endDrag());

  // ---------------------------------------------------------------- plants
  // every plant can be found here (Jaime likes the flytrap's spines, 2026-12-30)
  const NOT_REWARD = [];
  function plantIds() {
    const ids = [];
    if (window.PLANTS) window.PLANTS.list.forEach((p) => { if (p.box && !NOT_REWARD.includes(p.id) && !ids.includes(p.id)) ids.push(p.id); });
    if (window.PLANT_STUDY) window.PLANT_STUDY.list.forEach((p) => { if (!NOT_REWARD.includes(p.id) && !ids.includes(p.id)) ids.push(p.id); });
    return ids;
  }
  function plantName(id) {
    const p = window.PLANTS && window.PLANTS.get(id);
    if (p && p.name) return p.name;
    const q = window.PLANT_STUDY && window.PLANT_STUDY.list.find((x) => x.id === id);
    return q ? q.name : "";
  }
  function pickPlant() {
    const r = PLANT_REWARD.give(false); found = PLANT_REWARD.found();
    return r ? { id: r.id, isNew: r.fresh, line: r.line, r } : { id: "", isNew: false };
  }
  // the potting bench shows the two newest plants found (a fern and a monstera before any)
  function bench() {
    const f = found.filter((id) => A.plantBox(id));
    if (f.length >= 2) return f.slice(-2);
    if (f.length === 1) return [f[0] === "bostonfern" ? "monstera" : "bostonfern", f[0]];
    return ["bostonfern", "monstera"];
  }
  function plantsCount() { $("plantN").textContent = found.length; $("plantWord").textContent = found.length === 1 ? "plant" : "plants"; }
  function openPlants() {
    const ids = plantIds(), got = ids.filter((id) => found.includes(id));
    $("plantsSub").textContent = ids.length ? `${got.length} of ${ids.length} growing in the museum Conservatory. Each trellis you finish finds a new one. Hanagrams, Garden Strands, Sliding Vines and Word Square Garden find plants for the same collection too.` : "Finish a trellis to find a plant.";
    $("plantGrid").innerHTML = got.map((id) => `<div class="plant-cell"><div class="pc-art">${A.plantSvg(id, 86, 64, true)}</div>${plantName(id)}</div>`).join("")
      + (got.length < ids.length ? `<div class="plant-cell none"><div class="pc-art">${ids.length - got.length}</div>still to find</div>` : "");
    $("plants").showModal(); $("plants").scrollTop = 0;
  }

  // ---------------------------------------------------------------- the win
  // ONE build to ONE finale (Jaime, 12-30: no false endings). The vine leafs out from the pot to the bud while
  // blossoms start drifting down (more and more of them) and a warm light swells; a ripple of light runs up the
  // blooms into the bud; THE climax: the bud bursts, every bloom and leaf leaps at once and a ring of petals blows
  // out; a short settle, then the card. Same length at every size: a bigger trellis steps faster. 1.2 s grace,
  // then a tap skips to the end.
  const GRACE = 1200;
  const GROW = 3.4, BURST = 4.5, FALL = 0.9, CARD = 6.1;
  let cardAt = 0, winInfo = null;
  function win() {
    won = true; pause(); hintTo = -1; trailTo = null; drag = null;
    const ms = played();
    save.wins[diff] = (save.wins[diff] | 0) + 1;
    const prev = save.best[diff], best = !prev || ms < prev;
    if (best) save.best[diff] = Math.round(ms);
    if (best) hclock.won(ms / 1000); hclock.best = save.best[diff] / 1000;   // the chip's BEST after a win (a new one also goes to the friends' letters)
    const pl = pickPlant();
    winInfo = { ms, best, prev, pl };
    persist(); plantsCount();
    playShow();
  }
  function playShow() {
    const step = GROW / Math.max(1, path.length);
    const host = $("gWin");
    host.classList.remove("done");
    host.innerHTML = A.winPieces(P, g, path, step, BURST);
    show = { timers: [], burst: false, h: null, t0: performance.now() };
    document.body.classList.add("showing");
    draw();
    const at = (s, fn) => show.timers.push(setTimeout(fn, s * 1000));
    at(BURST, () => { if (show) { show.burst = true; $("gTop").innerHTML = ""; } });
    // the warm light: swells from the start, peaks on the climax, eases in the settle
    const glow = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    Object.entries({ x: -20, y: -20, width: g.W + 40, height: g.H + 40, fill: "#ffc860", opacity: 0, class: "win-glow" }).forEach(([k, v]) => glow.setAttribute(k, v));
    host.prepend(glow);
    const c = BURST / CARD;
    show.anims = [];
    show.anims.push(glow.animate([{ opacity: 0 }, { opacity: 0.1, offset: c * 0.6 }, { opacity: 0.18, offset: c * 0.97 }, { opacity: 0.32, offset: c + 0.03 }, { opacity: 0.12 }], { duration: CARD * 1000, fill: "forwards" }));
    // the run-up: a ripple of light runs up the blooms from the pot into the bud, faster and faster
    const fl = [...host.querySelectorAll(".wp.flower, .wp.leaf")], runT = GROW + 0.05, runL = BURST - runT - 0.1;
    fl.forEach((el, i) => show.anims.push(el.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(1)" }], { duration: 380, delay: (runT + runL * Math.pow(i / Math.max(1, fl.length - 1), 0.8)) * 1000, easing: "ease-out" })));
    // THE CLIMAX: every bloom and leaf leaps at once
    fl.forEach((el) => show.anims.push(el.animate([{ transform: "scale(1)" }, { transform: "scale(1.4) rotate(-8deg)", offset: 0.35 }, { transform: "scale(.95)", offset: 0.7 }, { transform: "scale(1)" }], { duration: 720, delay: BURST * 1000, easing: "ease-out" })));
    // sound and buzzes
    const flowers = [...host.querySelectorAll(".wp.flower")].map((el) => parseFloat(el.style.animationDelay) || 0);
    try {
      const c = SND.ctx();
      if (c && SND.isOn() && window.WinSound) show.h = WinSound.play(c, SND.out(), SND.WIN_GAIN, { flowers, grow: GROW, burst: BURST, fall: FALL });
    } catch (e) { /* no sound: the show goes on */ }
    SND.buzz("medium");
    [1.1, 2.2, GROW].forEach((t) => SND.buzz("light", t)); SND.buzz("medium", BURST);
    at(CARD, () => finish(false));
    show.timers.push(setTimeout(() => { if (show) $("skipChip").hidden = false; }, GRACE));
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  function skip(e) {
    if (!show) return;
    if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
    if (e.target && e.target.closest && e.target.closest("#restartBtn, #newBtn, #diffSeg, .hf")) return;   // those still work mid-show
    e.preventDefault(); e.stopPropagation();
    if (performance.now() - show.t0 < GRACE) return;
    finish(true);
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    (show.anims || []).forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } });
    if (show.h) { try { show.h.stop(); } catch (e) { /* ignore */ } }
    show = null; $("skipChip").hidden = true; document.body.classList.remove("showing");
    document.removeEventListener("pointerdown", skip, true);
    document.removeEventListener("keydown", skip, true);
  }
  function finish(skipped) {
    if (!show) return;
    if (skipped && show.h) { try { show.h.stop(); } catch (e) { /* ignore */ } show.h = null; }
    show.timers.forEach(clearTimeout); show.timers = [];
    (show.anims || []).forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } });
    const gl = $("gWin").querySelector(".win-glow"); if (gl) gl.setAttribute("opacity", "0.12");
    $("gWin").classList.add("done"); $("gTop").innerHTML = "";
    show.burst = true;
    $("skipChip").hidden = true; document.body.classList.remove("showing");
    document.removeEventListener("pointerdown", skip, true);
    document.removeEventListener("keydown", skip, true);
    SND.buzz("success");
    showCard();
    const h = show.h; show = { burst: true, timers: [], h, t0: 0, over: true };
    paintWall();
  }
  function showCard() {
    const w = winInfo; if (!w) return;
    const name = plantName(w.pl.id);
    $("winPlant").innerHTML = w.pl.id ? A.plantSvg(w.pl.id, 180, 142) : "";
    $("winPlant").hidden = !w.pl.id;
    $("winTitle").textContent = w.pl.id ? (w.pl.isNew ? "A new plant!" : "Trellis woven!") : "Trellis woven!";
    $("winName").innerHTML = name ? `${w.pl.isNew ? "" : "An old favourite: "}<b>${name}</b><br><small>${w.pl.line || "Now growing in the Conservatory"}</small>` : "";
    if (window.FIND_CARD && name && w.pl.r) $("winName").appendChild(FIND_CARD.readButton(() => FIND_CARD.plant(w.pl.r)));   // its plaque, as in the museum (house/js/find-card.js)
    $("winTime").textContent = `${DNAME[diff]} trellis in ${fmt(w.ms)}`;
    HOUSE_CLOCK.bestLine($("winBest"), w.ms / 1000, w.prev ? w.prev / 1000 : null);   // the house "New best time!" line, only on a real new best (w.prev: ms, before this win)
    $("win").hidden = false; $("backCard").hidden = true; document.body.classList.remove("admiring"); cardAt = performance.now();
  }
  function hideCard() { $("win").hidden = true; $("backCard").hidden = true; document.body.classList.remove("admiring"); }
  function admire() { $("win").hidden = true; $("backCard").hidden = false; document.body.classList.add("admiring"); }
  const cardReady = () => performance.now() - cardAt > 400;   // the tap that skipped the show never presses a card button
  $("admireBtn").addEventListener("click", () => { if (cardReady()) admire(); });
  $("win").addEventListener("click", (e) => { if (e.target.id === "win" && performance.now() - cardAt > 400) admire(); });
  $("backCard").addEventListener("click", () => { $("win").hidden = false; $("backCard").hidden = true; document.body.classList.remove("admiring"); cardAt = performance.now(); });
  $("winNewBtn").addEventListener("click", () => { if (cardReady()) start(diff, true); });

  // ---------------------------------------------------------------- the wall and the screen
  // the greenhouse (b) is the backdrop (Jaime's pick, 2026-12-30); ?bg=a|c|d|brick shows the others for comparison
  const BGQ = (() => { const v = new URLSearchParams(location.search).get("bg") || ""; return v === "brick" ? "" : A.BG[v] ? v : "b"; })();
  if (BGQ) { document.body.style.background = A.BG[BGQ].page; const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = A.BG[BGQ].theme; }
  let wallKey = "";
  function paintWall() {
    const w = Math.ceil(window.innerWidth), h = Math.ceil(window.innerHeight), pl = bench();
    const r = BGQ && svg.getBoundingClientRect(), box = r && r.width ? { x0: Math.round(r.left), y0: Math.round(r.top), x1: Math.round(r.right), y1: Math.round(r.bottom) } : null;
    const key = `${w}x${h}:${pl.join(",")}:${box ? [box.x0, box.y0, box.x1, box.y1].join(",") : ""}`;
    if (key === wallKey) return; wallKey = key;
    const el = $("wall"); el.setAttribute("viewBox", `0 0 ${w} ${h}`);
    el.innerHTML = BGQ ? A.scene(BGQ, w, h, pl, box) : A.wall(w, h, pl);
  }
  let rT = 0;
  const onResize = () => { clearTimeout(rT); rT = setTimeout(() => { paintWall(); fit(); }, 80); fit(); };
  window.addEventListener("resize", onResize);
  window.addEventListener("house:insets", onResize);

  // ---------------------------------------------------------------- How to play (a little vine grows peg by peg)
  let howT = 0;
  function howPic() {
    const p = { C: 3, R: 3, start: 6, end: 2, knots: [5, 0], gaps: [[4, 7]], seed: 0 }, gg = A.geo(p);
    const sol = [6, 7, 8, 5, 4, 3, 0, 1, 2];
    const frame = (k) => `<svg viewBox="0 0 ${gg.W} ${gg.H}" xmlns="http://www.w3.org/2000/svg">${A.back(p, gg)}${A.pegs(p, gg)}${A.vine(p, gg, sol.slice(0, k), { done: k === sol.length })}${A.front(p, gg)}${k < sol.length ? A.bud(p, gg) : A.bloom(gg.X(2), gg.Y(0) - 2, 26, 0)}</svg>`;
    if (reduced()) { $("howPic").innerHTML = frame(sol.length); return; }
    let k = 1; $("howPic").innerHTML = frame(k);
    clearInterval(howT);
    howT = setInterval(() => { if (!$("help").open) { clearInterval(howT); return; } k = k >= sol.length + 2 ? 1 : k + 1; $("howPic").innerHTML = frame(Math.min(k, sol.length)); }, 650);
  }
  function openHelp() { $("help").showModal(); $("help").scrollTop = 0; howPic(); }
  $("helpBtn").addEventListener("click", openHelp);
  HOUSE_CLOCK.mountSwitch($("helpFoot"), $("helpClose"));   // "Show the clock", one switch for the whole arcade
  $("help").addEventListener("click", () => $("help").close());
  $("help").addEventListener("close", () => { clearInterval(howT); localStorage.setItem(HELP, "seen"); });
  $("plants").addEventListener("click", () => $("plants").close());
  $("plantsBtn").addEventListener("click", openPlants);

  // ---------------------------------------------------------------- buttons
  $("undoBtn").addEventListener("click", doUndo);
  $("restartBtn").addEventListener("click", restart);
  $("hintBtn").addEventListener("click", hint);
  // New asks first while a vine is growing on the trellis (house rule); a finished or empty trellis just changes
  $("newBtn").addEventListener("click", () => { if (!won && !show && path.length > 1) $("askNew").showModal(); else start(diff, true); });
  $("askNew").addEventListener("close", () => { if ($("askNew").returnValue === "yes") start(diff, true); $("askNew").returnValue = ""; });
  $("askNew").addEventListener("click", (e) => { if (e.target === $("askNew")) $("askNew").close(); });
  document.querySelectorAll("#diffSeg button").forEach((b) => b.addEventListener("click", () => { if (b.dataset.diff !== diff || won) { persist(); start(b.dataset.diff, false); } }));
  function soundBtn() { const on = SND.isOn(); $("soundBtn").setAttribute("aria-pressed", String(on)); $("soundBtn").setAttribute("aria-label", on ? "Sound on" : "Sound off"); }
  $("soundBtn").addEventListener("click", () => { SND.setOn(!SND.isOn()); soundBtn(); if (SND.isOn()) SND.pluck(3); });
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => { if (SND.isOn()) SND.pluck(0); });
  document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); doUndo(); } });
  window.addEventListener("pagehide", () => { pause(); persist(); });

  // ---------------------------------------------------------------- start up
  $("orn").innerHTML = A.icon("leaf");
  $("plantIc").innerHTML = A.icon("plant");
  soundBtn(); plantsCount(); paintWall();
  start(diff, false);
  if (localStorage.getItem(HELP) !== "seen") openHelp();

  // the test switch (smoke robot and the click-through): solve it and play the win
  window.__vine = {
    demoWin() {
      if ($("help").open) $("help").close();
      if (won) start(diff, true);
      path = P.sol.slice(0, -1); undo = []; run();
      extend(P.sol[P.sol.length - 1]);
      return 1;
    },
    state: () => ({ diff, C: P.C, R: P.R, path: path.slice(), sol: P.sol.slice(), knots: P.knots.slice(), gaps: P.gaps.slice(), won, next: nextCells() }),
    xy(i) { const [x, y] = g.at(i), m = svg.getScreenCTM(), p = new DOMPoint(x, y).matrixTransform(m); return [p.x, p.y]; },
    play: (cells) => { cells.forEach((c) => { if (canGo(c)) extend(c); }); return path.length; },
  };
})();
