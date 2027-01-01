/* Rain Garden: the board, the cans and their water, saving, hints and the win show (rain clouds roll in, the rain
 * falls, every bed bursts into bloom and a rainbow comes out over the hill). */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "rain-garden-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", tricky: "Tricky" };
  const SIZE_NAME = { small: "5\u00d76", medium: "6\u00d77", large: "7\u00d78" };
  const { CELL, PAD, RIM, COL } = ART;
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test and picture pages never save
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
      if (!SEL) return;   // no element to hide: the static text is just not written once firstTips.on is false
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
  })("rain-garden-tips", null);

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "small", diff: "easy", sound: true, games: {}, next: {}, stats: {}, bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  // a damaged save never stops the game: unknown settings go back to the defaults, broken gardens are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!SIZE_NAME[store.size]) store.size = "small";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "next", "stats", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.next) if (!Garden.valid(store.next[k])) delete store.next[k];
    for (const k in store.games) {
      const g = store.games[k], p = g && g.puzzle;
      if (!obj(g) || !Garden.valid(p)) { delete store.games[k]; continue; }
      const beds = new Set(p.beds.map((b) => b[0])), N = p.R * p.C;
      if (!Array.isArray(g.cans)) g.cans = [];
      g.cans = [...new Set(g.cans.filter((i) => Number.isInteger(i) && i >= 0 && i < N && !beds.has(i)))].slice(0, p.cans);
      if (!Array.isArray(g.moves) || !g.moves.every((m) => m && (m.a === "mv" ? Number.isInteger(m.from) && Number.isInteger(m.to) : (m.a === "add" || m.a === "del") && Number.isInteger(m.i)))) g.moves = [];
      g.hints = g.hints | 0;
      g.t = Math.max(0, +g.t || 0);   // the seconds on the clock so far (consistency pass 2026-12-30)
      g.solved = g.solved === true && Garden.solved(p, g.cans);
    }
    for (const k in store.bestTimes) if (!(store.bestTimes[k] > 0)) delete store.bestTimes[k];
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; s.clean = s.clean | 0; }
  }
  const keyOf = () => `${store.size}-${store.diff}`;

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, cans, moves, hints, solved }
  let A = null, show = null, flowing = null, hintAt = null, states = new Map();
  function persist() { if (game) { if (!game.solved && clock.running) game.t = clock.sec; store.games[game.key] = game; saveStore(); } }
  // the house clock (house-clock.js): TIME and this size + difficulty's BEST; it pauses by itself while the tab is
  // hidden or a pop-up is open, and the seconds are kept with the garden (bests in store.bestTimes["<size>-<diff>"])
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) { game.t = sec; if (sec % 5 === 0) persist(); } } });

  // the next garden for this size and difficulty is made ahead and kept in the save, so New is instant
  function makeAhead() {
    const k = keyOf();
    if (DEMO || store.next[k]) return;
    setTimeout(() => {
      if (store.next[k]) return;
      try { const [sz, df] = k.split("-"); store.next[k] = Garden.generate(sz, df, (Math.random() * 2 ** 32) >>> 0); saveStore(); } catch (e) { /* made when needed instead */ }
    }, 400);
  }
  function freshGame(p) { return { key: keyOf(), puzzle: p, cans: [], moves: [], hints: 0, solved: false, t: 0 }; }
  function newGame(seed) {
    const k = keyOf();
    stopShow(); Sfx.stopWin();
    let p = seed == null ? store.next[k] : null;
    delete store.next[k];
    if (!p || !Garden.valid(p)) p = Garden.generate(store.size, store.diff, seed != null ? seed >>> 0 : (Math.random() * 2 ** 32) >>> 0);
    startGame(freshGame(p));
  }
  function startGame(g) {
    game = g;
    stopShow(); Sfx.stopWin(); snapFlow(true);
    $("win-modal").hidden = true;
    A = Garden.analyse(game.puzzle);
    hintAt = null;
    buildBoard();
    states = new Map();
    render(false);
    clock.best = store.bestTimes[game.key] || null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t || 0);
    if (game.solved) finishedLook();
    else tip(game.cans.length || !firstTips.on ? "" : "Tap the grass to set down a watering can.", 0);
    updateStatus();
    persist();
    makeAhead();
  }
  function openCurrent() {
    syncPickers();
    const saved = store.games[keyOf()];
    if (saved && saved.puzzle) startGame(saved); else newGame();
  }

  /* ---------- drawing ---------- */
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  let layers = {}, vb = null, SKY = 0;
  // a sky band over the plot when the screen is tall enough: idle clouds drift there, the botanical garden's glowing
  // palm house stands behind the plot's top edge, and the win's rain clouds and rainbow live there (short phones keep every bit of height for the garden)
  const skyFor = () => (innerHeight >= 700 ? 70 : 0);
  function buildBoard() {
    const p = game.puzzle, W = p.C * CELL, H = p.R * CELL;
    SKY = skyFor();
    vb = { x: -RIM - 5, y: -RIM - 5 - SKY, w: W + 2 * RIM + 10, h: H + 2 * RIM + 50 + SKY + (SKY ? 0 : 14) };
    board.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    board.innerHTML = `<defs><clipPath id="rg-foot"><rect x="${vb.x - 40}" y="${vb.y - 80}" width="${vb.w + 80}" height="${vb.h + 80}"/></clipPath></defs>`;
    layers = {};
    ["sky", "skyBow", "far", "plot", "brook", "water", "bow", "arrows", "beds", "cans", "marks", "fx", "win"].forEach((k) => { layers[k] = el("g", { class: k }, board); });
    layers.plot.innerHTML = ART.plot(p, p.g.length * 31 + p.beds.length);
    layers.brook.innerHTML = ART.brook(p);
    idleSky();
    horizon();
    wallSoon();
    fitBoard();
  }
  // two small cream clouds drifting slowly across the top of the sky band while you play
  function idleSky() {
    if (!SKY) { layers.sky.innerHTML = ""; return; }
    const W = game.puzzle.C * CELL;
    layers.sky.innerHTML = `<g class="drift a"><g transform="translate(${(W * 0.16).toFixed(0)} ${-RIM - 49})">${ART.cloud(0, 0, Math.min(78, W * 0.24), COL.cloud, ART.O)}</g></g>` +
      `<g class="drift b"><g transform="translate(${(W * 0.52).toFixed(0)} ${-RIM - 55})">${ART.cloud(0, 0, Math.min(60, W * 0.18), COL.cloud, ART.O)}</g></g>`;
  }
  // the garden's far edge (evening, 2026-12-31): the botanical garden's palm house glowing warm in the middle, lamp
  // posts either side, a stone fountain at each end, a few fireflies; the rainbow and the win's clouds pass behind it
  function horizon() {
    layers.far.innerHTML = "";
    if (!SKY) return;
    const W = game.puzzle.C * CELL, y = -RIM + 7, r = ART.rnd(game.puzzle.C * 13 + 5), mid = W / 2;
    const at = (x, yy, k, svg) => `<g transform="translate(${x.toFixed(1)} ${yy.toFixed(1)}) scale(${k})">${svg}</g>`;
    const k = 0.86, half = 80 * k, wx = Math.max(20, mid - half - 66), lx = (wx + 24 + mid - half) / 2;
    let s = at(wx, y - 3, 1.1, ART.fountain()) + at(W - wx, y - 3, 1.1, ART.fountain());
    s += at(lx, y + 2, 1, ART.lampPost()) + at(W - lx, y + 2, 1, ART.lampPost());
    s += at(mid, y, k, ART.palmHouse());
    for (let n = 0, t = 0; n < 4 && t < 40; t++) { const x = 8 + r() * (W - 16); if (Math.abs(x - mid) < half + 6) continue; s += ART.firefly(x, -RIM - 58 - r() * 12, 0.9, r() * 4); n++; }
    layers.far.innerHTML = s;
  }
  // the cans whose water is shown (a can still pouring isn't, until its stream reaches the brook)
  const shownCans = () => (flowing ? game.cans.filter((c) => c !== flowing.can) : game.cans);
  function bedCounts() {
    const got = Garden.drops(game.puzzle, shownCans());
    if (flowing) flowing.passed.forEach((b) => got.set(b, (got.get(b) || 0) + 1));
    return got;
  }
  function render(sounds, bigSet) {
    const p = game.puzzle, counts = bedCounts();
    const L = ART.layers(p, game.cans, { waterCans: shownCans(), counts, big: bigSet });
    layers.water.innerHTML = L.water;
    layers.arrows.innerHTML = L.arrows;
    layers.beds.innerHTML = L.beds;
    layers.cans.innerHTML = L.cans;
    layers.marks.innerHTML = L.marks;
    // beds that just became right pop and chime; beds that just got too much droop with a soft boop
    p.beds.forEach(([b, n], k) => {
      const have = counts.get(b) || 0, st = have === n ? "ok" : have > n ? "over" : "short", was = states.get(b);
      if (sounds && was && st !== was) {
        const g = layers.beds.querySelector(`.bed[data-i="${b}"]`);
        if (st === "ok") { Sfx.happy(k); if (g) g.classList.add("bed-pop"); }
        else if (st === "over") Sfx.soggy();
      }
      states.set(b, st);
    });
    drawHint();
  }
  function updateBedsOnly(newDot) {
    const p = game.puzzle, counts = bedCounts();
    const L = ART.layers(p, game.cans, { waterCans: shownCans(), counts });
    layers.beds.innerHTML = L.beds; layers.marks.innerHTML = L.marks;
    p.beds.forEach(([b, n], k) => {
      const have = counts.get(b) || 0, st = have === n ? "ok" : have > n ? "over" : "short", was = states.get(b);
      if (was && st !== was) {
        const g = layers.beds.querySelector(`.bed[data-i="${b}"]`);
        if (st === "ok") { Sfx.happy(k); if (g) g.classList.add("bed-pop"); }
        else if (st === "over") Sfx.soggy();
      }
      states.set(b, st);
    });
    if (newDot != null) {
      const m = layers.marks.querySelector(`.marks[data-i="${newDot}"]`), dots = m ? m.querySelectorAll(".dot.full") : [];
      if (dots.length) dots[dots.length - 1].classList.add("pop");
    }
  }

  /* ---------- the water: a new can's stream runs down the hill ---------- */
  const SPEED = 430;   // board units a second (about seven cells)
  function flow(c) {
    const p = game.puzzle, cells = Garden.path(p, c), pts = ART.streamPts(p, cells);
    const at = [0]; for (let k = 1; k < pts.length; k++) at.push(at[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    const len = at[at.length - 1], beds = new Set(p.beds.map((b) => b[0]));
    const hits = cells.map((k, j) => ({ b: k, d: at[j] })).filter((h) => beds.has(h.b));
    const d = "M" + pts.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" L");
    const g = el("g", { class: "pour" }, layers.fx);
    const w = 6;
    const a = el("path", { d, fill: "none", stroke: ART.O, "stroke-width": w + 5, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": `${len.toFixed(1)} ${(len + 20).toFixed(1)}`, "stroke-dashoffset": len.toFixed(1) }, g);
    const b = el("path", { d, fill: "none", stroke: COL.water, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": `${len.toFixed(1)} ${(len + 20).toFixed(1)}`, "stroke-dashoffset": len.toFixed(1) }, g);
    // the flowing stream goes over the arrows and under the beds and cans (the fx group sits on top, so move it down)
    layers.arrows.after(g);
    flowing = { can: c, passed: new Set(), raf: 0, g };
    const t0 = performance.now(), speed = reduceMotion() ? SPEED * 6 : SPEED;
    let k = 0;
    const step = (now) => {
      if (!flowing || flowing.g !== g) return;
      const x = Math.min(len, ((now - t0) / 1000) * speed);
      const off = (len - x).toFixed(1);
      a.setAttribute("stroke-dashoffset", off); b.setAttribute("stroke-dashoffset", off);
      while (k < hits.length && hits[k].d <= x) {
        flowing.passed.add(hits[k].b);
        const n = (Garden.drops(p, shownCans()).get(hits[k].b) || 0) + 1;
        Sfx.plip(n - 1);
        updateBedsOnly(hits[k].b);
        k++;
      }
      if (x < len) flowing.raf = requestAnimationFrame(step);
      else finishFlow();
    };
    flowing.raf = requestAnimationFrame(step);
  }
  function finishFlow() {
    if (!flowing) return;
    cancelAnimationFrame(flowing.raf);
    flowing.g.remove();
    flowing = null;
    render(true);
    afterChange();
  }
  // a new tap while water is still running: the running stream lands at once (quietly, if leaving the garden)
  function snapFlow(quiet) {
    if (!flowing) return;
    cancelAnimationFrame(flowing.raf);
    flowing.g.remove();
    flowing = null;
    if (!quiet && game) render(true);
  }

  /* ---------- tapping the garden ---------- */
  function svgPoint(ev) {
    const m = board.getScreenCTM(); if (!m) return null;
    const pt = board.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    return pt.matrixTransform(m.inverse());
  }
  board.addEventListener("click", (ev) => {
    if (performance.now() < noClickUntil) return;   // the click that ends a drag is not a tap
    if (!game || game.solved || show) return;
    const q = svgPoint(ev); if (!q) return;
    const p = game.puzzle, c = Math.floor(q.x / CELL), r = Math.floor(q.y / CELL);
    if (c < 0 || r < 0 || c >= p.C || r >= p.R) return;
    tapCell(r * p.C + c);
  });
  /* ---------- dragging (added 2027-01-01; tapping works as before) ----------
     Drag a new can from the Cans left chip onto a free cell, or drag a placed can to another free cell, or off the
     garden to pick it up. The can floats above the finger (64 px touch, 30 px mouse) and the cell under it lights up
     with the stream it would start. Dropping anywhere else cancels. A 6 px move starts a drag, so taps stay taps. */
  let noClickUntil = 0, drag = null;
  const DRAG_GAP = 6;
  const cellAt = (x, y) => {
    const q = svgPoint({ clientX: x, clientY: y }); if (!q) return -1;
    const p = game.puzzle, c = Math.floor(q.x / CELL), r = Math.floor(q.y / CELL);
    return (c < 0 || r < 0 || c >= p.C || r >= p.R) ? -1 : r * p.C + c;
  };
  const dropOk = (j) => {
    if (j < 0 || !game) return false;
    const p = game.puzzle;
    if (p.beds.some((b) => b[0] === j) || game.cans.includes(j)) return false;
    return drag.from >= 0 || game.cans.length < p.cans;
  };
  function dragDown(ev, from) {
    if (ev.button > 0 || drag || !game || game.solved || show) return;
    if (from < 0 && game.cans.length >= game.puzzle.cans) return;
    drag = { id: ev.pointerId, from, x0: ev.clientX, y0: ev.clientY, on: false, touch: ev.pointerType !== "mouse", ghost: null, hi: null, to: -1 };
    window.addEventListener("pointermove", dragMove);
    window.addEventListener("pointerup", dragUp);
    window.addEventListener("pointercancel", dragUp);
  }
  function dragStart() {
    snapFlow();
    drag.on = true;
    const p = game.puzzle, m = board.getScreenCTM(), px = m ? m.a * CELL : 50, size = Math.round(px * 1.5);
    const g = document.createElement("div");
    g.className = "drag-ghost";
    g.style.width = g.style.height = size + "px";
    g.innerHTML = `<svg viewBox="-34 -34 68 68" width="100%" height="100%" aria-hidden="true">${ART.can(0, 0, "R", 1)}</svg>`;
    document.body.appendChild(g);
    drag.ghost = g; drag.size = size;
    document.body.classList.add("dragging");
    if (drag.from >= 0) { const c = layers.cans.querySelector(`.can[data-i="${drag.from}"]`); if (c) c.style.opacity = "0.3"; }
    tip("");
  }
  function dragShow(ev) {
    const lift = drag.touch ? 64 : 30, cx = ev.clientX, cy = ev.clientY - lift;
    drag.ghost.style.transform = `translate(${(cx - drag.size / 2).toFixed(1)}px, ${(cy - drag.size / 2).toFixed(1)}px)`;
    const j = cellAt(cx, cy);
    if (j === drag.to) return;
    drag.to = j;
    if (drag.hi) { drag.hi.remove(); drag.hi = null; }
    if (!dropOk(j)) return;
    const p = game.puzzle, g = el("g", { class: "drop" }, layers.fx), [x, y] = ART.cell((j / p.C) | 0, j % p.C);
    el("rect", { x: x - CELL / 2 + 2, y: y - CELL / 2 + 2, width: CELL - 4, height: CELL - 4, rx: 10 }, g);
    const pts = ART.streamPts(p, Garden.path(p, j));
    el("path", { class: "drop-path", d: "M" + pts.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" L") }, g);
    drag.hi = g;
  }
  function dragMove(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    if (!drag.on) {
      if (Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) < DRAG_GAP) return;
      dragStart();
    }
    ev.preventDefault();
    dragShow(ev);
  }
  function dragUp(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    const d = drag; drag = null;
    window.removeEventListener("pointermove", dragMove);
    window.removeEventListener("pointerup", dragUp);
    window.removeEventListener("pointercancel", dragUp);
    if (!d.on) return;
    noClickUntil = performance.now() + 400;
    if (d.hi) d.hi.remove();
    d.ghost.remove();
    document.body.classList.remove("dragging");
    const src = d.from >= 0 ? layers.cans.querySelector(`.can[data-i="${d.from}"]`) : null;
    if (src) src.style.opacity = "";
    if (ev.type === "pointercancel" || !game || game.solved) return;
    d.to = cellAt(ev.clientX, ev.clientY - (d.touch ? 64 : 30));   // drop where the finger lifts, even if the last moves came too fast to track
    drag = d;   // dropOk reads drag.from
    const to = d.to, ok = dropOk(to), off = to < 0;
    drag = null;
    let did = false;
    if (d.from >= 0 && off) { tapCell(d.from); did = true; }                       // off the garden: pick it back up
    else if (ok && d.from >= 0) { tapCell(d.from); tapCell(to); game.moves.splice(-2, 2, { a: "mv", from: d.from, to }); updateStatus(); persist(); did = true; }      // a drag move is ONE undo step
    else if (ok) { tapCell(to); did = true; }
    if (did && window.cozyHaptic) cozyHaptic("light");
  }
  board.addEventListener("pointerdown", (ev) => {
    if (!game || game.solved || show) return;
    const i = cellAt(ev.clientX, ev.clientY);
    if (i >= 0 && game.cans.includes(i)) { if (ev.pointerType === "mouse") ev.preventDefault(); dragDown(ev, i); }
  });
  $("cans-left").addEventListener("pointerdown", (ev) => { if (ev.pointerType === "mouse") ev.preventDefault(); dragDown(ev, -1); });
  document.addEventListener("selectstart", (ev) => { if (drag) ev.preventDefault(); });

  function tapCell(i) {
    const p = game.puzzle, bed = p.beds.find((b) => b[0] === i);
    if (bed) { peekBed(bed); return; }
    snapFlow();
    const had = game.cans.indexOf(i);
    if (had >= 0) {
      game.cans.splice(had, 1); game.moves.push({ a: "del", i });
      clearHint(); Sfx.lift(); tapRing(i); render(true); afterChange();
      return;
    }
    if (game.cans.length >= p.cans) { tip(`All ${p.cans} cans are down. Tap a can to pick it up and move it.`, 3200); Sfx.peek(); return; }
    game.cans.push(i); game.moves.push({ a: "add", i });
    clearHint(); Sfx.place(); tip("");
    render(false);
    const g = layers.cans.querySelector(`.can[data-i="${i}"]`); if (g) g.classList.add("can-in");
    flow(i);
    updateStatus(); persist();
  }
  function tapRing(i) {
    const p = game.puzzle, [x, y] = ART.cell((i / p.C) | 0, i % p.C);
    const c = el("circle", { class: "tap-ring", cx: x, cy: y, r: 22 }, layers.fx);
    setTimeout(() => c.remove(), 500);
  }
  let peekT = 0;
  function peekBed([b, n]) {
    const have = bedCounts().get(b) || 0;
    Sfx.peek();
    // the streams that reach this bed light up (the house outline) for a moment, so you can trace where its drops come from
    clearTimeout(peekT); board.querySelectorAll(".peek-flow").forEach((e) => e.remove());
    const p = game.puzzle, feed = shownCans().filter((c) => Garden.path(p, c).includes(b));
    if (feed.length) {
      const segs = new Map();
      feed.forEach((c) => {
        const cells = Garden.path(p, c), pts = ART.streamPts(p, cells), stop = cells.indexOf(b);
        for (let k = 0; k < stop; k++) { const key = pts[k].join(",") + ">" + pts[k + 1].join(","); const sg = segs.get(key) || { a: pts[k], b: pts[k + 1], n: 0 }; sg.n++; segs.set(key, sg); }
      });
      const g = el("g", { class: "peek-flow" }); g.innerHTML = ART.streams([...segs.values()], true);
      layers.arrows.after(g);
      peekT = setTimeout(() => g.remove(), 1800);
    }
    tip(have === n ? `This bed has just the ${n} drop${n === 1 ? "" : "s"} it needs.` : have > n ? `This bed needs ${n} drop${n === 1 ? "" : "s"} but gets ${have}: a can above it is watering it too much.` : `This bed needs ${n} drop${n === 1 ? "" : "s"}${have ? ` and has ${have}` : ""}.`, 3600);
  }
  function afterChange() {
    updateStatus(); persist();
    if (!flowing && !game.solved && game.cans.length === game.puzzle.cans && !Garden.solved(game.puzzle, game.cans)) tip("All the cans are down, but not every bed is right yet. Tap a can to pick it up and move it.", 4200);
    if (!flowing && !game.solved && Garden.solved(game.puzzle, game.cans)) { record(); setTimeout(win, 520); }
  }

  /* ---------- undo, restart, hint ---------- */
  function undo() {
    if (!game || game.solved || show || !game.moves.length) return;
    snapFlow(true);
    const m = game.moves.pop();
    if (m.a === "mv") { game.cans = game.cans.filter((c) => c !== m.to); if (!game.cans.includes(m.from)) game.cans.push(m.from); }
    else if (m.a === "add") game.cans = game.cans.filter((c) => c !== m.i);
    else if (!game.cans.includes(m.i)) game.cans.push(m.i);
    clearHint(); Sfx.undo(); render(true); tip(""); afterChange();
  }
  function restart() {
    if (!game || game.solved || show || !game.cans.length) return;
    snapFlow(true);
    game.cans = []; game.moves = [];
    clearHint(); Sfx.undo(); render(true);
    tip("Back to the start: all the cans are back in hand.", 2600); afterChange();
  }
  function clearHint() { hintAt = null; drawHint(); }
  function drawHint() {
    layers.fx && layers.fx.querySelectorAll(".hint-ring").forEach((e) => e.remove());
    if (!hintAt || !game) return;
    const p = game.puzzle, [x, y] = ART.cell((hintAt.i / p.C) | 0, hintAt.i % p.C);
    el("circle", { class: "hint-ring" + (hintAt.kind === "lift" ? " warn" : ""), cx: x, cy: y, r: 25 }, layers.fx);
  }
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  function hint() {
    if (!game || game.solved || show) return;
    snapFlow();
    const p = game.puzzle, sh = Garden.shares(p, game.cans, A), need = new Map(p.beds.map(([b, n]) => [b, n]));
    // 1. a can that waters nothing, or one more can in a catchment than it needs: the newest such can first
    const wrong = [...game.cans].reverse().find((c) => { const b = A.first[c]; return b < 0 || sh.per.get(b) > A.own.get(b); });
    if (wrong != null) {
      if (hintAt && hintAt.i === wrong && hintAt.kind === "lift") { tapCell(wrong); tip("Lifted it. That can is back in hand.", 2600); return; }
      game.hints++; hintAt = { i: wrong, kind: "lift" }; drawHint(); Sfx.hint();
      const b = A.first[wrong];
      tip(b < 0 ? "Hint: this can's water misses every bed. Hint again lifts it."
        : `Hint: this can gives the ${need.get(b)} bed below too much. Hint again lifts it.`, 6000);
      persist(); return;
    }
    // 2. the highest bed on the hill still short of its own cans, and the free cell nearest above it
    const short = p.beds.map(([b]) => b).filter((b) => sh.per.get(b) < A.own.get(b)).sort((a, b) => A.depth.get(a) - A.depth.get(b) || a - b)[0];
    if (short == null) return;
    const dist = (i) => Garden.path(p, i).indexOf(short);
    const free = A.region.get(short).filter((i) => !game.cans.includes(i)).sort((a, b) => dist(a) - dist(b) || a - b);
    if (!free.length) return;
    const cell = free[0];
    if (hintAt && hintAt.i === cell && hintAt.kind === "place") { tapCell(cell); return; }
    game.hints++; hintAt = { i: cell, kind: "place" }; drawHint(); Sfx.hint();
    const n = need.get(short), own = A.own.get(short), above = n - own, left = own - sh.per.get(short);
    const why = above > 0 ? `this ${n} bed gets ${above} from above, so it needs ${plural(own, "can")} of its own.`
      : `this ${n} bed needs ${plural(own, "can")} of its own.`;
    tip(`Hint: ${why} Try one here (Hint again sets it down).`, 7000);
    persist();
  }

  /* ---------- status ---------- */
  function updateStatus() {
    const p = game.puzzle, got = Garden.drops(p, game.cans);
    const ok = p.beds.filter(([b, n]) => got.get(b) === n).length, left = p.cans - game.cans.length;
    HOUSE_STATUS.chip($("beds-ok"), [["Beds", `${ok}/${p.beds.length}`]]);
    HOUSE_STATUS.chip($("cans-left"), [["Cans left", left]]);
    $("undo-btn").disabled = game.solved || !game.moves.length;
    $("restart-btn").disabled = game.solved || !game.cans.length;
    $("hint-btn").disabled = game.solved;
  }
  let tipTimer = 0;
  function tip(text, ms = 0) {
    const t = $("hint-toast");
    clearTimeout(tipTimer);
    if (!text) { t.hidden = true; return; }
    t.textContent = text; t.hidden = false;
    t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    if (ms) tipTimer = setTimeout(() => { t.hidden = true; }, ms);
  }

  // fit the garden so the header, tip line and buttons all stay in view
  function fitBoard() {
    if (!vb || !$("board-wrap")) return;
    const wrap = $("board-wrap"), top = wrap.getBoundingClientRect().top + scrollY;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const below = side ? 0 : [".hint-slot", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const h = Math.max(200, innerHeight - (side ? 10 : top) - below - pad - 6);
    wrap.style.setProperty("--fit-w", Math.floor((h * vb.w) / vb.h) + "px");
  }
  addEventListener("resize", () => {
    if (game && vb && skyFor() !== SKY && !show) { snapFlow(true); buildBoard(); states = new Map(); render(false); if (game.solved) finishedLook(); }
    fitBoard(); wallSoon();
  });

  /* ---------- the win show ---------- */
  // Rain clouds roll in over the garden and the sky dims a little; the rain falls and the brook rises; every bed bursts
  // into a full bloom, one after another down the hill, and little meadow flowers open in the grass; the rain stops,
  // the clouds drift off and a rainbow draws itself over the hill; a snail comes out for a stroll along the bank.
  // 1.2 s of grace, then a tap skips to the end.
  let pending = null, cardAt = 0;
  function record() {
    game.solved = true;
    if (!DEMO) firstTips.done(game.puzzle);
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0, clean: 0 });
    s.solved++; if (!game.hints) s.clean++;
    game.t = clock.stop();
    const prevBest = store.bestTimes[game.key] || null;   // this size + difficulty's best before this win (the card's line)
    if (game.t > 0 && !(store.bestTimes[game.key] <= game.t)) store.bestTimes[game.key] = game.t;
    clock.best = store.bestTimes[game.key] || null;
    persist();
    pending = { hints: game.hints, solved: s.solved, winT: game.t, prevBest };
    clearHint();
    updateStatus();
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    show.rafs.forEach(cancelAnimationFrame);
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
  function tween(dur, fn, rafs) {
    return new Promise((ok) => {
      const t0 = performance.now();
      const f = (now) => { const x = Math.min(1, (now - t0) / dur); fn(x); if (x < 1) rafs.push(requestAnimationFrame(f)); else ok(); };
      rafs.push(requestAnimationFrame(f));
    });
  }
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  // the beds in the order they bloom: down the hill, left to right
  const bedOrder = () => game.puzzle.beds.map((b) => b[0]).sort((a, b) => a - b);
  // the little meadow flowers: about a third of the free grass cells get one, in a corner, the same every time
  function daisySpots() {
    const p = game.puzzle, r = ART.rnd(p.g.length * 977 + p.beds[0][0] * 31 + p.cans), beds = new Set(p.beds.map((b) => b[0])), out = [];
    const cols = [ART.PAPER, "#ffd45e", "#ffc2d0", "#9ec9f2"];
    for (let i = 0; i < p.R * p.C; i++) {
      if (beds.has(i) || game.cans.includes(i) || r() > 0.42) continue;
      const [x, y] = ART.cell((i / p.C) | 0, i % p.C);
      out.push({ x: x + (r() < 0.5 ? -17 : 17), y: y + (r() < 0.5 ? -16 : 17), c: cols[(r() * cols.length) | 0], s: 0.85 + r() * 0.3 });
    }
    return out;
  }
  function rainbowSvg(progress) {
    // progress: per band 0..1 (how much of it is drawn)
    const bands = ART.rainbowBands(game.puzzle, SKY);
    return bands.map((b, i) => {
      const pr = progress ? progress[i] : 1;
      if (pr <= 0) return "";
      return `<path class="rb" d="${b.d}" fill="none" stroke="${ART.O}" stroke-width="${(b.w + 4.4).toFixed(1)}" pathLength="100" stroke-dasharray="${(pr * 100).toFixed(2)} 200"/>`;
    }).join("") + bands.map((b, i) => {
      const pr = progress ? progress[i] : 1;
      if (pr <= 0) return "";
      return `<path class="rb" d="${b.d}" fill="none" stroke="${b.c}" stroke-width="${(b.w + 0.2).toFixed(1)}" pathLength="100" stroke-dasharray="${(pr * 100).toFixed(2)} 200"/>`;
    }).join("");
  }
  // the finished picture: every bed in full bloom, the meadow flowers out, the rainbow over the hill, the snail on the bank
  function finishedLook() {
    const p = game.puzzle;
    render(false, new Set(p.beds.map((b) => b[0])));
    layers.win.innerHTML = "";
    const w = el("g", { class: "after" }, layers.win);
    w.innerHTML = daisySpots().map((d) => ART.daisy(d.x, d.y, d.s, d.c)).join("") + snailAt(1);
    layers.bow.innerHTML = ""; layers.skyBow.innerHTML = ""; (SKY ? layers.skyBow : layers.bow).innerHTML = rainbowSvg();
    idleSky();
    layers.brook.innerHTML = ART.brook(p, 4);
    updateStatus();
  }
  function snailAt(x) {
    const p = game.puzzle, W = p.C * CELL, H = p.R * CELL;
    // along the top of the plot's frame on the left, sliding in from the edge
    // on the plot's top edge under the rainbow when there's a sky band, else along the brook bank
    const sx = -PAD - 30 + x * (W * 0.3), sy = SKY ? -RIM + 1 : H + RIM + 2;
    return `<g class="snail">${ART.snail(sx, sy, 1.25)}</g>`;
  }

  function win() {
    if (!game || !pending) return;
    const { hints, solved, winT, prevBest } = pending; pending = null;
    stopShow(); Sfx.stopWin(); tip("");
    fillWinCard(hints, solved, winT, prevBest);
    const toCard = () => { stopShow(); if (game && game.solved) { finishedLook(); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { finishedLook(); setTimeout(toCard, 900); return; }

    const p = game.puzzle, W = p.C * CELL, H = p.R * CELL, order = bedOrder();
    // the same length at every size: more beds bloom a little faster
    const step = Math.min(0.42, 2.5 / order.length);
    const plan = { clouds: 0.15, rain: 1.45, blooms: order.map((b, k) => 2.2 + k * step) };
    plan.bloomEnd = plan.blooms[plan.blooms.length - 1] + 0.3;
    plan.daisies = plan.bloomEnd + 0.1; plan.rainEnd = Math.max(5.2, plan.daisies + 1.2);
    plan.rainbow = plan.rainEnd + 0.5; plan.snail = plan.rainbow + 1.0; plan.end = plan.snail + 1.9;
    Sfx.win(plan);
    const timers = [], rafs = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    layers.win.innerHTML = ""; layers.bow.innerHTML = ""; layers.skyBow.innerHTML = "";
    // the sky dims a little under the clouds (a flat blue-grey veil over the plot)
    const veil = el("rect", { x: -RIM, y: -RIM, width: W + 2 * RIM, height: H + 2 * RIM, rx: 16, fill: "#5e4a72", opacity: 0 }, layers.win);
    const flowersG = el("g", {}, layers.win), rainG = el("g", {}, layers.win), bowG = SKY ? layers.skyBow : layers.bow, snailG = el("g", {}, layers.win), cloudG = el("g", {}, SKY ? layers.skyBow.parentNode.insertBefore(document.createElementNS(SVGNS, "g"), layers.plot) : layers.win);
    // three long flat clouds roll in from the sides
    const cy0 = SKY ? -PAD - 4 : 8, cw = SKY ? 0.34 : 0.4;
    const clouds = [{ x: W * 0.17, y: cy0 - 4, w: W * cw, from: -W * 0.55 }, { x: W * 0.5, y: cy0 - 16, w: W * (cw + 0.06), from: W * 1.6 }, { x: W * 0.83, y: cy0, w: W * (cw - 0.04), from: W * 1.75 }];
    layers.sky.innerHTML = "";
    const cg = clouds.map((c) => { const g = el("g", {}, cloudG); g.innerHTML = ART.cloud(0, 0, c.w); return g; });
    const placeClouds = (x, drift = 0) => clouds.forEach((c, k) => {
      const cx = c.from + (c.x - c.from) * easeOut(x) + (k === 0 ? -drift : drift) * W * 0.7, cy = c.y - drift * 30;
      cg[k].setAttribute("transform", `translate(${cx.toFixed(1)} ${cy.toFixed(1)})`);
    });
    placeClouds(0);
    at(plan.clouds, () => {
      tween(1300, (x) => placeClouds(x), rafs);
      tween(1300, (x) => veil.setAttribute("opacity", (0.16 * x).toFixed(3)), rafs);
    });
    // the rain: short streaks falling from under the clouds, each on its own loop
    at(plan.rain, () => {
      const r = ART.rnd(99), n = Math.round(12 + p.C * p.R * 0.4);
      let s = "";
      for (let i = 0; i < n; i++) {
        const x = r() * (W - 10) + 5, y = (SKY ? -PAD - 8 : -4) + r() * 26, dur = 0.7 + r() * 0.3;
        s += `<g class="rain-drop" style="--delay:${(r() * dur).toFixed(2)}s;--dur:${dur.toFixed(2)}s;--fall:${(H * (0.55 + r() * 0.45)).toFixed(0)}px">${ART.rain(x, y)}</g>`;
      }
      rainG.innerHTML = s;
      tween(2600, (x) => { layers.brook.innerHTML = ART.brook(p, 4 * x); }, rafs);
    });
    // each bed bursts into full bloom, down the hill
    const big = new Set();
    order.forEach((b, k) => at(plan.blooms[k], () => {
      big.add(b);
      const g = layers.beds.querySelector(`.bed[data-i="${b}"]`);
      if (!g) return;
      const [x, y] = ART.cell((b / p.C) | 0, b % p.C), n = p.beds.find((q) => q[0] === b)[1];
      g.innerHTML = `<g class="bloom-in">${ART.bed(x, y, n, n, b, true)}</g>`;
    }));
    // the meadow flowers open in the grass, in a wave from the top of the hill
    const ds = daisySpots();
    ds.forEach((d, k) => at(plan.daisies + (d.y / (H + 20)) * 1.1 + (k % 3) * 0.05, () => {
      const g = el("g", { class: "daisy-in" }, flowersG); g.innerHTML = ART.daisy(d.x, d.y, d.s, d.c);
    }));
    // the rain stops; the clouds turn white and drift away; the veil lifts
    at(plan.rainEnd, () => {
      rainG.querySelectorAll(".rain-drop").forEach((g) => { g.style.animationIterationCount = "1"; });
      setTimeout(() => { rainG.innerHTML = ""; }, 900);
      clouds.forEach((c, k) => { cg[k].innerHTML = ART.cloud(0, 0, c.w, COL.cloud, ART.O); });
      tween(1500, (x) => { placeClouds(1, easeIO(x)); veil.setAttribute("opacity", (0.16 * (1 - x)).toFixed(3)); }, rafs).then(() => { cloudG.remove(); veil.remove(); });
    });
    // the rainbow draws itself, band after band
    at(plan.rainbow, () => {
      const prog = ART.RAINBOW.map(() => 0);
      tween(1500, (x) => { prog.forEach((v, i) => { prog[i] = Math.max(0, Math.min(1, (x * 1.5 - i * 0.09) / 1.0)); }); bowG.innerHTML = rainbowSvg(prog); }, rafs);
    });
    // a snail slides out along the bank
    at(plan.snail, () => tween(1700, (x) => { snailG.innerHTML = snailAt(easeOut(x)); }, rafs));

    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(plan.end + 0.8, toCard);
    const finish = () => { Sfx.stopWin(); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) {   // the last tap never skips the show, and it never reaches a button either
        if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); }
        return;
      }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, rafs, skip, finish, chip };
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  function fillWinCard(hints, solved, winT, prevBest) {
    const p = game.puzzle;
    $("win-thumb").innerHTML = ART.thumb(p.beds[0][0]);
    $("win-info").textContent = `${plural(p.beds.length, "bed")} watered with ${plural(p.cans, "can")}` + (hints ? ` \u00b7 ${plural(hints, "hint")}` : "");
    $("win-best").textContent = `Gardens grown on ${DIFF_NAME[store.diff]} ${SIZE_NAME[store.size]}: ${solved}`;
    HOUSE_CLOCK.bestLine($("win-best-t"), winT, prevBest);   // the house "New best time!" line, only on a real new best
  }
  // the win card sits over the middle of the board
  function cardOverBoard() {
    const card = $("win-modal") && $("win-modal").querySelector(".win-card");
    if (!card) return;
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
  // three close-up worked pictures, drawn with the game's own art (a corner of a garden each, big enough to read): a
  // can just set down (its tap ring) with its water turning along the arrows, the beds it passes taking one drop each,
  // and two streams meeting in a 1 bed, which gets 2 and droops
  function howPicture(p, cans, ring) {
    const W = p.C * CELL, H = p.R * CELL, m = RIM + 2;
    let s = ART.picture(p, cans, { seed: 3 });
    if (ring != null) { const [x, y] = ART.cell((ring / p.C) | 0, ring % p.C); s += `<circle cx="${x}" cy="${y}" r="25" fill="none" stroke="${ART.PAPER}" stroke-width="3.6" stroke-dasharray="7 5"/>`; }
    return `<svg viewBox="${-m} ${-m} ${W + 2 * m} ${H + m + 14}" aria-hidden="true">${s}</svg>`;
  }
  $("how-a").innerHTML = howPicture({ R: 2, C: 2, g: "RD" + "DD", beds: [], cans: 1 }, [0], 0);
  $("how-b").innerHTML = howPicture({ R: 3, C: 1, g: "DDD", beds: [[1, 1], [2, 2]], cans: 1 }, [0]);
  $("how-c").innerHTML = howPicture({ R: 2, C: 3, g: "RDL" + "DDD", beds: [[4, 1]], cans: 2 }, [0, 2]);
  function openHow() { if (show) show.finish(); $("how-modal").hidden = false; $("how-modal").querySelector(".card").scrollTop = 0; $("how-close").focus({ preventScroll: true }); }
  function closeHow() { $("how-modal").hidden = true; }
  $("how-btn").onclick = openHow;
  HOUSE_CLOCK.mountSwitch($("how-sws"));   // "Show the clock", one switch for the whole arcade
  $("how-modal").addEventListener("click", () => { $("how-modal").hidden = true; });   // a tap anywhere closes it

  /* ---------- buttons ---------- */
  function ask(text, yes) {
    $("confirm-text").textContent = text;
    $("confirm-modal").hidden = false;
    $("confirm-yes").onclick = () => { $("confirm-modal").hidden = true; yes(); };
    $("confirm-no").onclick = () => { $("confirm-modal").hidden = true; };
    $("confirm-no").focus();
  }
  $("confirm-modal").addEventListener("click", (ev) => { if (ev.target === $("confirm-modal")) $("confirm-modal").hidden = true; });
  const inProgress = () => game && !game.solved && game.cans.length > 0;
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
    if (inProgress()) ask("Start a new garden? This one will be lost.", () => { if (!DEMO) firstTips.done(game.puzzle); delete store.games[keyOf()]; newGame(); });
    else { delete store.games[keyOf()]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[keyOf()]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("The garden is in bloom. Tap New for another.", 4000); };
  // a tap anywhere around the win card closes it, the same as Admire it (wins.md); a tap on the card does nothing
  $("win-modal").addEventListener("click", (ev) => {
    if (ev.target !== $("win-modal") || performance.now() - cardAt < 400) return;
    $("admire-btn").click();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (!$("confirm-modal").hidden) $("confirm-no").click();
      else if (!$("win-modal").hidden) $("admire-btn").click();
      else if (!$("how-modal").hidden) closeHow();
      return;
    }
    if (modalOpen()) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
  });
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  function syncPickers() {
    document.querySelectorAll("#size-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.size === store.size)));
    document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff)));
  }
  function switchTo(change) { snapFlow(true); persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#size-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.size !== store.size || !game) switchTo({ size: b.dataset.size }); }; });
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => { snapFlow(true); persist(); });

  /* ---------- the wall ---------- */
  // the hillside behind: trees and the flower border go only where nothing sits in front of them (busy boxes)
  const BUSY = "header .hf-btn, .hf-plate, .seg, .hs-new, .hs-chip, #board-wrap, .hint-toast:not([hidden]), .tools .tool";
  var wallKey = "", wallT = 0;
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall");
    const busy = [...document.querySelectorAll(BUSY)].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height)
      .map((r) => ({ l: r.left - 5, t: r.top - 5, r: r.right + 5, b: r.bottom + 5 }));
    const key = w + "x" + h + ":" + busy.map((o) => [o.l, o.t, o.r, o.b].map(Math.round).join(",")).join(";");
    if (key === wallKey) return;
    wallKey = key;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = ART.wall(w, h, busy);
  }
  function wallSoon() { clearTimeout(wallT); wallT = setTimeout(drawWall, 140); }
  drawWall();
  addEventListener("load", wallSoon);
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitBoard(); wallSoon(); });

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.games = {}; store.next = {};
    if (SIZE_NAME[Q.get("size")]) store.size = Q.get("size");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = Garden.generate(store.size, store.diff, +(Q.get("seed") || 4242));
    const g = freshGame(p);
    if (DEMO === "mid") {
      // one can short of the answer, plus one can in the wrong place (so a bed droops and one waits)
      g.cans = p.sol.slice(0, -1);
      const A2 = Garden.analyse(p), wrong = A2.region.get(A2.first[p.sol[0]]).find((i) => !p.sol.includes(i));
      if (Q.get("over") && wrong != null) g.cans.push(wrong);
      g.moves = g.cans.map((i) => ({ a: "add", i }));
    }
    startGame(g);
    if (DEMO === "solved" || DEMO === "win") setTimeout(() => window.__garden.solveIt(DEMO === "solved"), 0);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  // test hooks (the smoke robot, the checker and the console)
  window.__garden = {
    get game() { return game; }, store, tapCell, undo, hint, restart,
    // set down every can of the answer (instant: at once, then the win; else one by one)
    solveIt(instant) {
      if (!game || game.solved) return 0;
      snapFlow(true);
      game.cans = []; game.moves = [];
      if (instant) {
        game.cans = game.puzzle.sol.slice(); game.moves = game.cans.map((i) => ({ a: "add", i }));
        render(false); record(); win(); if (show) show.finish();
        return 1;
      }
      render(false);
      game.puzzle.sol.forEach((i, k) => setTimeout(() => tapCell(i), k * 700));
      return 1;
    },
    demoWin() {
      if (!game || game.solved) return 0;
      // all but the last can at once, then the last one for real, so the show plays as it does in a game
      snapFlow(true);
      const sol = game.puzzle.sol;
      game.cans = sol.slice(0, -1); game.moves = game.cans.map((i) => ({ a: "add", i }));
      render(false);
      tapCell(sol[sol.length - 1]);
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
