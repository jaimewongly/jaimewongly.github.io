/* Hanagrams ("Petal Swap"): the board, tap-tap and drag swaps, the colours, saving, undo, hints, How to play and the
 * win show (one build to one finale: the tiles pop in a wave, the mat opens a second ring of petals, the sapling and
 * the big branches flower while petals drift in thicker and thicker and the light warms, then every tile leaps at
 * once as petals burst from the flower's heart). Each flower bloomed finds a
 * plant for the museum Conservatory, in the one shared plant book (house/js/plant-reward.js: plants.found). For B. */
(function () {
  "use strict";
  // ?burst=new: the new climax burst on trial (a swirl of whole sakura and petals); read once at load, old poof by default
  const NEW_BURST = !/[?&]burst=old(&|$)/.test(location.search);   // Jaime chose the new burst 2026-12-30; ?burst=old shows the retired poof
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "hanagrams-v1", MARKS = "cozy.colour-marks";
  const $ = (id) => document.getElementById(id);
  const board = $("board"), wrap = $("board-wrap");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  const n = ART.n;

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ diff: "easy", sound: true, games: {}, stats: {}, bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "stats", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.games) {
      const g = store.games[k];
      if (!DIFF_NAME[k] || !obj(g) || !HANA.valid(g.puzzle) || !Array.isArray(g.path) || !replay(g.puzzle, g.path)) { delete store.games[k]; continue; }
      g.hints = g.hints | 0; g.solved = g.solved === true && HANA.wordsDone(g.puzzle, replay(g.puzzle, g.path)) === g.puzzle.words.length;
    }
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.bloomed = s.bloomed | 0; s.perfect = s.perfect | 0; }
  }
  function replay(p, path) {
    const cur = p.start.slice();
    for (const sw of path) {
      if (!Array.isArray(sw) || sw.length !== 2) return null;
      const [i, j] = sw; if (!(i in cur) || !(j in cur) || i === j) return null;
      [cur[i], cur[j]] = [cur[j], cur[i]];
    }
    return cur;
  }
  const marksOn = () => { try { return localStorage.getItem(MARKS) === "on"; } catch (e) { return false; } };

  /* ---------- the game ---------- */
  let game = null, cur = [], sel = null, busy = false, show = null, pending = null, cardAt = 0;
  const P = () => game.puzzle;
  function freshGame(p) { return { key: p.diff, puzzle: p, path: [], hints: 0, solved: false }; }
  function newSeed() { return (Math.random() * 2 ** 31) >>> 0 || 7; }
  function make(diff, seed) { let p = null; for (let t = 0; t < 8 && !p; t++) p = HANA.make(diff, seed + t * 7919); return p; }
  // the house clock (house-clock.js, consistency pass 2026-12-30): TIME and this difficulty's BEST in the status strip.
  // The seconds played are kept with the flower (game.t); the bests live in store.bestTimes[diff] (seconds).
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) game.t = sec; } });
  function clockBoard() {   // a flower opens: count on from its saved time (a bloomed one shows its time, stopped)
    const b = store.bestTimes[P().diff]; clock.best = b > 0 ? b : null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t > 0 ? game.t : 0);
  }
  let winPrev = null;
  function persist() {
    if (!game) return;
    if (game.solved && clock.running) {   // the win: the clock stops and the best for this difficulty may improve
      const sec = clock.stop(), d = P().diff; game.t = sec;
      winPrev = !DEMO && store.bestTimes[d] > 0 ? store.bestTimes[d] : null;   // the best before this win (the card's line)
      if (!DEMO && !(store.bestTimes[d] <= sec)) store.bestTimes[d] = sec;
      clock.best = store.bestTimes[d] || null;
    } else if (!game.solved) game.t = clock.sec;
    if (!DEMO) { store.games[game.key] = game; saveStore(); }
  }
  function newGame() { startGame(freshGame(make(store.diff, newSeed()))); persist(); }
  function openCurrent() {
    syncPickers();
    const g = store.games[store.diff];
    if (g) startGame(g); else newGame();
  }
  function startGame(g) {
    stopShow(); Sfx.stopWin(); closeWinCard();
    game = g; cur = replay(g.puzzle, g.path); sel = null; busy = false;
    buildBoard(); drawSapling(); updateStatus(); clockBoard(); tip("");
    if (game.solved) finishedLook();
  }

  /* ---------- the board ---------- */
  const U = 100, GAP = 10, PITCH = U + GAP;
  let geo = null;
  const el = (tag, attrs, parent) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const layers = {};
  const cellXY = (ci) => { const [r, c] = P().cells[ci]; return [c * PITCH, r * PITCH]; };
  function buildBoard() {
    const p = P(), gw = p.w * PITCH - GAP, gh = p.h * PITCH - GAP, R = gw * (p.diff === "easy" ? 0.6 : p.w === 7 ? 0.52 : 0.58);
    const M = p.diff === "easy" ? 48 : Math.max(30, R - gw / 2 + 8);   // Easy's pinwheel arms reach onto the petals; the petal tips may run past the board's box
    geo = { gw, gh, R, M };
    board.setAttribute("viewBox", `${n(-M)} ${n(-M)} ${n(gw + 2 * M)} ${n(gh + 2 * M)}`);
    board.innerHTML = "";
    ["mat", "tiles", "arrow", "fx"].forEach((k) => { layers[k] = el("g", { class: "layer-" + k }, board); });
    layers.mat.innerHTML = ART.mat(gw / 2, gh / 2 + R * 0.04, R, 5);
    p.cells.forEach((_, ci) => {
      const [x, y] = cellXY(ci), g = el("g", { class: "tile", "data-i": ci, transform: `translate(${x} ${y})` }, layers.tiles);
      el("g", { class: "ti" }, g);
    });
    drawTiles();
    fitBoard();
  }
  function drawTiles() {
    const col = HANA.colours(P(), cur), mk = marksOn();
    layers.tiles.querySelectorAll(".tile").forEach((g) => {
      const ci = +g.dataset.i, st = col[ci];
      g.classList.toggle("fixed", st === "g");
      g.querySelector(".ti").innerHTML = ART.tile(U, cur[ci], st, { marks: mk, lift: sel === ci, ring: sel === ci });
      g.setAttribute("aria-label", `${cur[ci].toUpperCase()}, ${st === "g" ? "right spot" : st === "y" ? "in this word, wrong spot" : "not in this word"}`);
    });
    // the picked tile sits on top
    if (sel != null) { const s = layers.tiles.querySelector(`.tile[data-i="${sel}"]`); if (s) layers.tiles.appendChild(s); }
  }
  function fitBoard() {
    if (!geo) return;
    const ar = (geo.gw + 2 * geo.M) / (geo.gh + 2 * geo.M);
    const top = document.querySelector("#play-screen > .top").getBoundingClientRect().bottom + scrollY, below = document.querySelector(".tools").offsetHeight + document.querySelector(".hint-slot").offsetHeight + 40;
    const landscape = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const availH = landscape ? innerHeight - 64 : Math.max(220, innerHeight - top - below);
    const big = innerWidth >= 700 && innerHeight >= 700;
    let w = Math.min(availH * ar, big ? 820 : 640);
    if (matchMedia("(min-width: 1000px) and (min-aspect-ratio: 5/4)").matches) {   // an iPad lying down: the flower sits right of the fixed 470px controls column, never wider than the room left there (it was cut off, 2026-12-30)
      const app = document.getElementById("app"), cs = getComputedStyle(app), ps = document.getElementById("play-screen");
      const room = Math.min(1200, app.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));   // #play-screen is at most 1200 wide
      w = Math.min(w, room - document.querySelector("#play-screen > .top").offsetWidth - (parseFloat(getComputedStyle(ps).columnGap) || 0) - 4);
    }
    const cell = (w / (geo.gw + 2 * geo.M)) * U, capCell = big ? 96 : 66;
    if (cell > capCell) w = (geo.gw + 2 * geo.M) * capCell / U;   // tiles never get huge
    wrap.style.setProperty("--fit-w", Math.floor(w) + "px");
  }
  addEventListener("resize", () => { fitBoard(); drawWall(); });

  /* ---------- the sapling and the status ---------- */
  let shownWords = 0;
  function drawSapling(opening) {
    const k = HANA.wordsDone(P(), cur), all = P().words.length;
    $("sapling").innerHTML = ART.sapling(game.solved ? all : k, all);
    if (opening) $("sapling").querySelectorAll(".sap-b.on").forEach((b, q, list) => { if (q >= opening) b.classList.add("open-now"); });
    shownWords = k;
  }
  function updateStatus() {
    const p = P(), used = game.path.length, left = p.allow - used;
    HOUSE_STATUS.chip($("prog"), [[left >= 0 ? "Swaps left" : "Extra swaps", left >= 0 ? left : -left], ["Words", `${HANA.wordsDone(p, cur)}/${p.words.length}`]]);
    $("prog").classList.toggle("out", left < 0);
    syncButtons();
  }
  function syncButtons() {
    $("undo-btn").disabled = !game || game.solved || !game.path.length || !!show;
    $("hint-btn").disabled = !game || game.solved || !!show;
    $("restart-btn").disabled = !game || !!show || (!game.path.length && !game.solved);
  }

  /* ---------- swapping ---------- */
  function tileEl(ci) { return layers.tiles.querySelector(`.tile[data-i="${ci}"]`); }
  function poke(ci, cls) { const t = tileEl(ci); if (!t) return; t.classList.remove(cls); void t.getBoundingClientRect(); t.classList.add(cls); }
  function pick(ci) { sel = ci; drawTiles(); }
  function tapTile(ci) {
    if (!game || game.solved || busy || show) return;
    const col = HANA.colours(P(), cur);
    if (col[ci] === "g") { poke(ci, "wob"); Sfx.bonk(); return; }
    if (sel == null) { pick(ci); Sfx.pick(); return; }
    if (sel === ci) { pick(null); Sfx.drop(); return; }
    const a = sel; sel = null;
    swap(a, ci, false);
  }
  const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  // two tiles glide past each other on a little arc, then trade letters
  function swap(a, b, undoing, after) {
    busy = true; tip("");
    const before = HANA.colours(P(), cur), wordsBefore = HANA.wordsDone(P(), cur);
    const A = tileEl(a), B = tileEl(b), [ax, ay] = cellXY(a), [bx, by] = cellXY(b);
    layers.tiles.appendChild(A); layers.tiles.appendChild(B);
    const finish = () => {
      A.setAttribute("transform", `translate(${ax} ${ay})`); B.setAttribute("transform", `translate(${bx} ${by})`);
      [cur[a], cur[b]] = [cur[b], cur[a]];
      if (undoing) game.path.pop(); else game.path.push([a, b]);
      drawTiles();
      const now = HANA.colours(P(), cur), newly = [a, b].filter((ci) => now[ci] === "g" && before[ci] !== "g");
      const wordsNow = HANA.wordsDone(P(), cur);
      if (!undoing) newly.forEach((ci) => poke(ci, "pop"));
      if (undoing) Sfx.undo(); else Sfx.swap();
      if (!undoing && newly.length) Sfx.green(newly.length);
      if (!undoing && wordsNow > wordsBefore) {
        Sfx.word();
        P().words.forEach((wd, wi) => { if (HANA.wordDone(P(), cur, wi) && wd.some((ci) => ci === a || ci === b)) wd.forEach((ci, q) => setTimeout(() => poke(ci, "pop"), 90 + q * 60)); });
      }
      const opened = wordsNow > shownWords ? Math.round((shownWords / P().words.length) * 8) : 0;
      drawSapling(wordsNow > shownWords ? opened : 0);
      const left = P().allow - game.path.length;
      if (!undoing && left === 0 && wordsNow < P().words.length) { tip("That was the last spare swap. Keep going: it still blooms, the extra swaps are just counted.", 5000); Sfx.spent(); }
      updateStatus(); persist(); busy = false;
      if (wordsNow === P().words.length && !undoing) { record(); win(); }
      if (after) after();
    };
    if (reduceMotion()) { finish(); return; }
    const t0 = performance.now(), dur = 230, dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, arc = Math.min(60, len * 0.18);
    const frame = (now) => {
      const t = Math.min(1, (now - t0) / dur), e = ease(t), lift = Math.sin(Math.PI * t) * arc;
      A.setAttribute("transform", `translate(${n(ax + dx * e + nx * lift)} ${n(ay + dy * e + ny * lift)})`);
      B.setAttribute("transform", `translate(${n(bx - dx * e - nx * lift)} ${n(by - dy * e - ny * lift)})`);
      if (t < 1) requestAnimationFrame(frame); else finish();
    };
    requestAnimationFrame(frame);
  }
  function undo() {
    if (!game || game.solved || busy || show || !game.path.length) return;
    sel = null;
    const [a, b] = game.path[game.path.length - 1];
    swap(a, b, true);
  }
  // Restart: the same flower back to its first letters (like Garden Strands). An unfinished flower keeps its clock
  // counting; a bloomed one starts again from 0.
  function restart() {
    if (!game || busy || show || (!game.path.length && !game.solved)) return;
    const was = game.solved;
    Object.assign(game, { path: [], hints: 0, solved: false, t: was ? 0 : clock.sec });
    pending = null; layers.arrow && (layers.arrow.innerHTML = "");
    startGame(game); Sfx.undo(); persist();
  }
  // a hint makes one good swap for you: a soft arrow shows it first. It never wastes a swap: it is always on a
  // shortest way from where the flower is now.
  function hint() {
    if (!game || game.solved || busy || show) return;
    const h = HANA.bestSwap(P(), cur);
    if (!h) return;
    sel = null; drawTiles();
    game.hints++;
    Sfx.hint();
    drawArrow(h[0], h[1]);
    busy = true;
    setTimeout(() => { layers.arrow.innerHTML = ""; busy = false; swap(h[0], h[1], false); }, reduceMotion() ? 200 : 750);
  }
  function drawArrow(a, b) {
    const [ax, ay] = cellXY(a), [bx, by] = cellXY(b), x1 = ax + U / 2, y1 = ay + U / 2, x2 = bx + U / 2, y2 = by + U / 2;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, k = Math.min(110, len * 0.34);
    // bow the arrow to whichever side crosses fewer letters
    const over = (cx, cy) => { let hits = 0; for (let t = 0.2; t <= 0.8; t += 0.05) { const qx = (1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * cx + t * t * x2, qy = (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * cy + t * t * y2;
      P().cells.forEach((_, ci) => { const [tx, ty] = cellXY(ci); if (ci !== a && ci !== b && qx > tx + 8 && qx < tx + U - 8 && qy > ty + 8 && qy < ty + U - 8) hits++; }); } return hits; };
    const s1 = [mx - dy / len * k, my + dx / len * k], s2 = [mx + dy / len * k, my - dx / len * k], [cx, cy] = over(...s1) <= over(...s2) ? s1 : s2;
    // stop short of the tile's middle, with a head pointing along the curve's end
    const ex = x2 - (x2 - cx) / Math.hypot(x2 - cx, y2 - cy) * 34, ey = y2 - (y2 - cy) / Math.hypot(x2 - cx, y2 - cy) * 34;
    const sx = x1 + (cx - x1) / Math.hypot(cx - x1, cy - y1) * 30, sy = y1 + (cy - y1) / Math.hypot(cx - x1, cy - y1) * 30;
    const ang = Math.atan2(ey - cy, ex - cx), hx = Math.cos(ang), hy = Math.sin(ang), H = 26;
    const head = `M${n(ex - hx * H - hy * H * .7)},${n(ey - hy * H + hx * H * .7)} L${n(ex + hx * 6)},${n(ey + hy * 6)} L${n(ex - hx * H + hy * H * .7)},${n(ey - hy * H - hx * H * .7)}Z`;
    layers.arrow.innerHTML = `<g class="hint-arrow"><path d="M${n(sx)},${n(sy)} Q${n(cx)},${n(cy)} ${n(ex)},${n(ey)}" fill="none" stroke="${ART.O}" stroke-width="20" stroke-linecap="round"/>` +
      `<path d="M${n(sx)},${n(sy)} Q${n(cx)},${n(cy)} ${n(ex)},${n(ey)}" fill="none" stroke="#fbdde4" stroke-width="10" stroke-linecap="round" stroke-dasharray="20 16"/>` +
      `<path d="${head}" fill="#f2a9bb" stroke="${ART.O}" stroke-width="6" stroke-linejoin="round"/></g>`;
  }

  /* ---------- taps and drags ---------- */
  const svgPt = (ev) => { const m = board.getScreenCTM(); if (!m) return [0, 0]; const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()); return [pt.x, pt.y]; };
  function tileAt([x, y], skip) {
    let best = -1, bd = 1e9;
    P().cells.forEach((_, ci) => {
      if (ci === skip) return;
      const [cx, cy] = cellXY(ci), d = Math.hypot(x - cx - U / 2, y - cy - U / 2);
      if (x > cx - GAP / 2 - 6 && x < cx + U + GAP / 2 + 6 && y > cy - GAP / 2 - 6 && y < cy + U + GAP / 2 + 6 && d < bd) { bd = d; best = ci; }
    });
    return best;
  }
  let drag = null;
  const hold = window.HOUSE_KIT ? HOUSE_KIT.hold({ end: (cancelled) => endDrag(null, cancelled) }) : { start: () => true, clear() {}, cancel() {} };
  board.addEventListener("pointerdown", (ev) => {
    if (!game || game.solved || busy || show || (ev.button && ev.button !== 0)) return;
    if (!hold.start(ev)) return;
    const pt = svgPt(ev), ci = tileAt(pt);
    if (ci < 0) { hold.clear(); if (sel != null) { pick(null); Sfx.drop(); } return; }
    ev.preventDefault();
    drag = { ci, x0: ev.clientX, y0: ev.clientY, p0: pt, moved: false, id: ev.pointerId };
  });
  document.addEventListener("pointermove", (ev) => {
    if (!drag || ev.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) < 10) return;
    if (!drag.moved) {
      const col = HANA.colours(P(), cur);
      if (col[drag.ci] === "g") return;   // green tiles stay put
      drag.moved = true; sel = drag.ci; drawTiles(); Sfx.pick();
      tileEl(drag.ci).classList.add("dragging");
    }
    const pt = svgPt(ev), [cx, cy] = cellXY(drag.ci);
    tileEl(drag.ci).setAttribute("transform", `translate(${n(cx + pt[0] - drag.p0[0])} ${n(cy + pt[1] - drag.p0[1] - 30)})`);
  });
  function endDrag(ev, cancelled) {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moved) { if (!cancelled) tapTile(d.ci); return; }
    const t = tileEl(d.ci), [cx, cy] = cellXY(d.ci);
    t.classList.remove("dragging");
    const target = ev && !cancelled ? tileAt(svgPt(ev), d.ci) : -1, col = HANA.colours(P(), cur);
    if (target >= 0 && col[target] !== "g") {
      // the dragged tile already sits over its target: the swap starts from here
      t.setAttribute("transform", `translate(${cx} ${cy})`); sel = null; swap(d.ci, target, false);
    } else { t.setAttribute("transform", `translate(${cx} ${cy})`); sel = null; drawTiles(); Sfx.drop(); }
  }
  document.addEventListener("pointerup", (ev) => { if (drag && ev.pointerId === drag.id) { hold.clear(); endDrag(ev, false); } });
  document.addEventListener("pointercancel", () => hold.cancel());

  /* ---------- winning ---------- */
  // the plant this flower finds: one for the shared Conservatory book, mostly flowers and blossoms (house/js/plant-reward.js)
  PLANT_REWARD.init("hanagrams");
  const findPlant = () => PLANT_REWARD.give(!!DEMO);
  function record() {
    const p = P(), used = game.path.length;
    game.solved = true;
    const s = store.stats[p.diff] || (store.stats[p.diff] = { bloomed: 0, perfect: 0 });
    s.bloomed++;   // (s.perfect is no longer counted or shown; old saves keep theirs)
    winPrev = null; persist();
    pending = { used, plant: findPlant(), winT: game.t, prevBest: winPrev };
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    if (show.raf) cancelAnimationFrame(show.raf);
    document.removeEventListener("pointerdown", show.skip, true);
    document.removeEventListener("keydown", show.skip, true);
    if (show.chip) show.chip.remove();
    if (show.glow) show.glow.remove();
    (show.anims || []).forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } });
    $("storm").innerHTML = ""; $("storm").style.opacity = "";
    show = null;
    syncButtons();
  }
  function swallowNextClick() {
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener("click", eat, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.removeEventListener("click", eat, true), 600);
  }
  const wallLate = () => [...$("page-wall").querySelectorAll(".late")];
  function finishedLook() {
    stopShow();
    sel = null; drawTiles(); layers.arrow.innerHTML = "";
    const back = board.querySelector(".mat-back"); if (back) back.setAttribute("opacity", "1");
    drawSapling();
    wallLate().forEach((g) => g.setAttribute("opacity", "1"));
    updateStatus();
  }
  function win() {
    if (!game || !pending) return;
    const info = pending; pending = null;
    stopShow(); Sfx.stopWin(); tip("");
    fillWinCard(info);
    PLANT_REWARD.ready().then(() => { if (game && game.solved) fillWinCard(info); });   // the plant drawings may still be on their way
    const toCard = () => { stopShow(); if (game && game.solved) { finishedLook(); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { finishedLook(); setTimeout(toCard, 900); return; }

    // ONE build to ONE finale (Jaime, 12-30: no false endings). Every beat starts before the last one ends, the warm
    // light and the drifting petals start at once and only ever grow, and everything peaks together at the climax:
    // every tile leaps at once, the flower swells and a burst of petals blows out of its heart on the biggest chord.
    // Then a short settle (the petals blow away, the light eases) and the card.
    const plan = { ripple: 0, mat: 0.85, sap: 1.55, tree: 2.0, treeLen: 2.2, drift: 0.35, climax: 6.2, end: 7.9 };
    Sfx.win(plan);
    const timers = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    // 1. every tile pops, in a wave from the flower's middle (a bigger flower steps faster: the same length)
    const p = P(), mid = [geo.gw / 2, geo.gh / 2], tiles = [...layers.tiles.querySelectorAll(".tile")];
    const far = Math.max(...tiles.map((t) => { const [x, y] = cellXY(+t.dataset.i); return Math.hypot(x + U / 2 - mid[0], y + U / 2 - mid[1]); })) || 1;
    tiles.forEach((t) => {
      const [x, y] = cellXY(+t.dataset.i), d = Math.hypot(x + U / 2 - mid[0], y + U / 2 - mid[1]) / far;
      at(plan.ripple + 0.1 + d * 1.0, () => t.querySelector(".ti").animate([{ transform: "scale(1)" }, { transform: "scale(1.16) rotate(-4deg)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" }));
    });
    // 2. the mat opens a second ring of petals behind the first (while the wave is still running)
    at(plan.mat, () => {
      const back = board.querySelector(".mat-back"), inn = board.querySelector(".mat-back-in");
      if (back) back.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, fill: "forwards" });
      if (inn) inn.animate([{ transform: "scale(.55) rotate(-24deg)" }, { transform: "scale(1.06) rotate(3deg)" }, { transform: "scale(1)" }], { duration: 1100, easing: "ease-out" });
    });
    // 3. the sapling flowers
    at(plan.sap, () => { $("sapling").innerHTML = ART.sapling(p.words.length, p.words.length, { all: true }); $("sapling").querySelectorAll(".sap-b").forEach((b, q) => { b.style.animationDelay = (q * 0.09) + "s"; b.classList.add("open-now"); }); });
    // 4. the big branches burst into blossom, one flower after another, right up to the climax's run-up
    const late = wallLate();
    late.forEach((g, k) => at(plan.tree + k * (plan.treeLen / Math.max(1, late.length)), () => {
      g.setAttribute("opacity", "1");
      const inn = g.querySelector(".late-in"); if (inn) inn.animate([{ transform: "scale(.2) rotate(-40deg)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: 520, easing: "ease-out" });
    }));
    // 5. the run-up: the tiles start to sway, faster and faster, as the light swells
    // (from the middle of the branches on: a gentle sway that grows into a quick, big one)
    const sway = (from, to, deg, ms) => at(from, () => tiles.forEach((t, k) => {
      const a = t.querySelector(".ti").animate([{ transform: "rotate(0deg) scale(1)" }, { transform: `rotate(${-deg}deg) scale(${1 + deg / 60})` }, { transform: `rotate(${deg}deg) scale(${1 + deg / 60})` }, { transform: "rotate(0deg) scale(1)" }], { duration: ms, delay: (k % 5) * 30, iterations: Math.max(1, Math.ceil((to - from) * 1000 / ms)), easing: "ease-in-out" });
      if (show) show.anims.push(a);
    }));
    sway(1.8, 3.6, 2.2, 600); sway(3.6, 4.9, 3.5, 460); sway(4.9, plan.climax, 5, 340);
    // 6. THE CLIMAX: every tile leaps at once, the whole flower swells, and petals burst out of its heart
    at(plan.climax, () => {
      tiles.forEach((t) => t.querySelector(".ti").animate([{ transform: "scale(1)" }, { transform: "scale(1.34) rotate(-6deg)", offset: 0.35 }, { transform: "scale(0.96) rotate(2deg)", offset: 0.7 }, { transform: "scale(1)" }], { duration: 760, easing: "ease-out" }));
      board.querySelectorAll(".mat-front, .mat-back-in").forEach((m) => m.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)", offset: 0.35 }, { transform: "scale(1)" }], { duration: 820, easing: "ease-out" }));
      $("sapling").animate([{ transform: "scale(1)" }, { transform: "scale(1.18) rotate(-3deg)", offset: 0.35 }, { transform: "scale(1)" }], { duration: 760, easing: "ease-out" });
    });
    // the warm light and the petals: from the first moment, only ever growing until the climax
    const glow = document.createElement("div"); glow.className = "win-glow"; document.body.appendChild(glow);
    const c = plan.climax / plan.end;
    glow.animate([{ opacity: 0 }, { opacity: 0.1, offset: c * 0.6 }, { opacity: 0.17, offset: c * 0.97 }, { opacity: 0.3, offset: Math.min(0.99, c + 0.025) }, { opacity: 0.08 }], { duration: plan.end * 1000, fill: "forwards", easing: "linear" });
    at(plan.drift, () => storm(plan));
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(plan.end, toCard);
    const finish = () => { Sfx.stopWin(); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) {   // the swap that won never skips the show, and never reaches a button either
        if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); }
        return;
      }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, skip, finish, chip, glow, anims: [], raf: 0 };
    syncButtons();
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  // the petals: one fixed pool, built once. A stream drifts in from the first moment, thicker and thicker until the
  // climax; then a burst blows out of the flower's heart, and in the settle the lot fades away. Each frame only moves them.
  function storm(plan) {
    const svg = $("storm"), w = innerWidth, h = innerHeight, r = ART.rngOf((P().seed | 0) + 5), N = innerWidth > 700 ? 240 : 170;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`); svg.style.opacity = "";
    const bb = board.getBoundingClientRect(), cx = bb.left + bb.width / 2, cy = bb.top + bb.height / 2;
    const t1 = plan.climax - plan.drift, BURST = Math.round(N * 0.5);
    const pool = Array.from({ length: N }, (_, k) => {
      const size = 9 + r() * 9, deep = k % 3 === 0, spin = (r() - .5) * 540, ph = r() * 6.28;
      if (k < BURST && NEW_BURST) {   // the new burst: whole flowers and petals spiral out of the heart in three arms
        const arm = k % 3, v = 220 + r() * 680, flower = k % 3 === 1;
        return { burst: true, swirl: true, ts: t1 + r() * 0.08, x0: cx, y0: cy, a0: arm * 2.094 + (r() - .5) * 0.3, v, wob: 0, ph, spin: spin * 0.8, size: flower ? 17 + r() * 8 : size + 3, deep, flower };
      }
      if (k < BURST) {   // the burst: out of the heart, fast, slowing, then falling
        const a = r() * 6.283, v = 380 + r() * 520;
        return { burst: true, ts: t1 + r() * 0.12, x0: cx, y0: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, wob: 10 + r() * 20, ph, spin: spin * 1.6, size, deep };
      }
      const ts = t1 * Math.pow(r(), 0.55), top = r() < 0.45;   // more and more of them as the climax nears
      return { ts, x0: top ? r() * w * 0.8 : -30, y0: top ? -30 : -40 + r() * h * 0.8, vx: w * (0.24 + r() * 0.16) * 1.25, vy: h * (0.05 + r() * 0.1) * 1.25 + (top ? 40 : 0), wob: 20 + r() * 40, ph, spin, size, deep };
    });
    svg.innerHTML = pool.map((q) => `<g class="sp" display="none">${q.flower ? ART.blossom(0, 0, q.size * 0.62, 0, { lw: 1.3, deep: q.deep }) : `<g transform="scale(${n(q.size / 9)})">${ART.loosePetal(0, 0, 9, 0, q.deep ? ART.C.pet2 : ART.C.pet, 1.3)}</g>`}</g>`).join("");
    const els = [...svg.querySelectorAll(".sp")], t0 = performance.now(), secs = plan.end - plan.drift;
    const fade = svg.animate([{ opacity: 1 }, { opacity: 1, offset: (plan.climax + 0.9 - plan.drift) / secs }, { opacity: 0 }], { duration: secs * 1000, fill: "forwards" });
    if (show) show.anims.push(fade);
    const frame = (now) => {
      if (!show) return;
      const t = (now - t0) / 1000;
      els.forEach((e, k) => {
        const q = pool[k], tt = t - q.ts;
        if (tt < 0) { e.setAttribute("display", "none"); return; }
        let x, y;
        if (q.swirl) {   // a spiral arm: the farther out, the further round (so the arms keep their curl), and the whole swirl turns
          const d = (1 - Math.exp(-2.2 * tt)) / 2.2, rad = q.v * d, a = q.a0 + rad / 140 + d * 2.6;
          x = q.x0 + Math.cos(a) * rad; y = q.y0 + Math.sin(a) * rad + 55 * tt * tt;
        } else if (q.burst) { const d = (1 - Math.exp(-2.4 * tt)) / 2.4; x = q.x0 + q.vx * d + Math.sin(tt * 3 + q.ph) * q.wob * Math.min(1, tt); y = q.y0 + q.vy * d + 70 * tt * tt; }
        else { x = q.x0 + q.vx * tt; y = q.y0 + q.vy * tt + Math.sin(tt * 2.7 + q.ph) * q.wob; }
        if (x < -30 || x > w + 30 || y > h + 30) { e.setAttribute("display", "none"); return; }
        e.setAttribute("display", "inline"); e.setAttribute("transform", `translate(${n(x)} ${n(y)}) rotate(${n(q.spin * tt + q.ph * 50)})`);
      });
      if (t < secs) show.raf = requestAnimationFrame(frame); else svg.innerHTML = "";
    };
    show.raf = requestAnimationFrame(frame);
  }
  function fillWinCard(info) {
    const p = P(), hints = game.hints | 0, used = info.used, plant = info.plant;
    const art = plant && plant.svg ? plant.svg(132) : "";
    $("win-thumb").innerHTML = art ? art : `<svg viewBox="-30 -30 60 60">${ART.blossom(0, 0, 26, 0, { lw: 2 })}</svg>`;
    $("win-title").textContent = "In full bloom!";
    $("win-info").textContent = `${p.words.length} words in ${used} ${used === 1 ? "swap" : "swaps"}` + (hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
    $("win-best").textContent = "Every letter is home.";
    HOUSE_CLOCK.bestLine($("win-best-t"), info.winT, info.prevBest);   // the house "New best time!" line, only on a real new best
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    $("win-found").innerHTML = plant && plant.name ? `${plant.fresh ? "A new plant:" : "An old favourite:"} <b class="plant-name">${esc(plant.name)}</b><br><small>${esc(plant.line)}</small>` : "";
    $("win-found").hidden = !(plant && plant.name);
    if (window.FIND_CARD && plant && plant.name) $("win-found").appendChild(FIND_CARD.readButton(() => FIND_CARD.plant(plant)));   // its plaque, as in the museum (house/js/find-card.js)
  }
  function cardOverBoard() {
    const card = $("win-modal").querySelector(".win-card");
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const o = card.offsetParent ? card.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    if (!b.height || h > innerHeight - 16) return;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 8, b.top + b.height * 0.5 - h / 2));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  addEventListener("resize", cardOverBoard);
  function showWinCard() { $("win-modal").hidden = false; cardAt = performance.now(); cardOverBoard(); $("win-new-btn").focus({ preventScroll: true }); }
  function closeWinCard() { $("win-modal").hidden = true; }

  /* ---------- how to play ---------- */
  const sv = (vb, s, cls = "") => `<svg viewBox="${vb}" aria-hidden="true" class="${cls}">${s}</svg>`;
  const mini = (list, o = {}) => list.map(([ch, st, x, y, extra]) => `<g transform="translate(${x} ${y})">${ART.tile(100, ch, st, Object.assign({ marks: marksOn() }, extra || {}))}</g>`).join("");
  const word = (w, sts, y, x0 = 0, extra = {}) => mini([...w].map((ch, i) => [ch, sts[i], x0 + i * 110, y, extra[i]]));
  const HOW = [
    () => ({ pic: sv("-20 -20 590 380", ART.mat(275, 170, 230, 5) + word("ltepa", "nygny", 0) + word("calil", "ynygn", 240) + mini([["e", "y", 0, 120], ["a", "n", 220, 120], ["l", "g", 440, 120]])),
      text: "Every line of tiles in the flower, across and down, is a <b>word</b>, but all the letters are <b>mixed up</b>." }),
    () => ({ pic: sv("-30 -50 580 240", word("pteal", "gnygg", 40, 0, { 1: { lift: true, ring: true } }) + `<path d="M170,30 Q220,-40 270,30" fill="none" stroke="${ART.O}" stroke-width="18" stroke-linecap="round"/><path d="M170,30 Q220,-40 270,30" fill="none" stroke="#fbdde4" stroke-width="8" stroke-linecap="round"/><path d="M250,14 L276,38 L284,4Z" fill="#f2a9bb" stroke="${ART.O}" stroke-width="6" stroke-linejoin="round"/>`),
      text: "<b>Tap</b> a letter, then tap another to <b>swap</b> them. Or <b>drag</b> one onto the other." }),
    () => ({ pic: sv("-20 -20 560 160", word("patlo", "gygyn", 0)) + `<div class="key"><span>${sv("-8 -8 116 124", ART.tile(100, "", "g", { marks: marksOn() }))} right spot</span><span>${sv("-8 -8 116 124", ART.tile(100, "", "y", { marks: marksOn() }))} in this word, wrong spot</span><span>${sv("-8 -8 116 124", ART.tile(100, "", "n"))} not in this word</span></div>`,
      text: "Here the word is PETAL. <b>Green</b> letters are home and stay put. A <b>gold</b> letter belongs in a word through its tile, just somewhere else. Where two words cross, it can be either one." }),
    () => ({ pic: sv("0 0 300 150", `<g transform="translate(40 18) scale(1.2)">${ART.sapling(3, 6)}</g><text x="170" y="70" font-family="Fredoka, sans-serif" font-size="26" font-weight="600" fill="#5a3a26">Swaps left</text><text x="210" y="112" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="40" font-weight="700" fill="#5a3a26">9</text>`),
      text: "Try to finish within your <b>swaps</b>. Run out and you can keep going. <b>Undo</b> is free, and <b>Hint</b> makes one good swap for you." }),
    () => ({ pic: sv("-34 -34 68 68", ART.blossom(0, 0, 28, 0, { lw: 2.2 })),
      text: "Every flower you bloom finds a new <b>plant</b> for the museum <b>Conservatory</b>, mostly flowers and blossoms. All five plant games fill the same 100. Easy, Medium or Hard: a bigger flower, fewer spare swaps.<br><span class=\"ded\">For B, who loves a crossword.</span>" }),
  ];
  let howAt = 0;
  function drawHow() {
    const pg = HOW[howAt]();
    $("how-page").innerHTML = pg.pic + `<p>${pg.text}</p>`;
    $("how-dots").innerHTML = HOW.map((_, k) => `<i class="${k === howAt ? "on" : ""}"></i>`).join("");
    $("how-back").disabled = howAt === 0;
    $("how-next").textContent = howAt === HOW.length - 1 ? "Play" : "Next";
    $("marks-btn").setAttribute("aria-checked", String(marksOn()));
  }
  function openHow() { if (show) show.finish(); howAt = 0; drawHow(); $("how-modal").hidden = false; $("how-modal").querySelector(".card").scrollTop = 0; $("how-next").focus({ preventScroll: true }); }
  function closeHow() { $("how-modal").hidden = true; }
  HOUSE_CLOCK.mountSwitch($("how-foot"));   // "Show the clock", one switch for the whole arcade, beside the colour-blind marks
  $("how-btn").onclick = openHow;
  $("how-next").addEventListener("click", (ev) => { ev.stopPropagation(); if (howAt < HOW.length - 1) { howAt++; drawHow(); Sfx.tap(); } else closeHow(); });
  $("how-back").addEventListener("click", (ev) => { ev.stopPropagation(); if (howAt > 0) { howAt--; drawHow(); Sfx.tap(); } });
  $("marks-btn").addEventListener("click", (ev) => {
    ev.stopPropagation();
    try { localStorage.setItem(MARKS, marksOn() ? "off" : "on"); } catch (e) { /* private mode */ }
    Sfx.tap(); drawHow(); if (game) drawTiles();
  });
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
  const inProgress = () => game && !game.solved && game.path.length > 0;
  $("undo-btn").onclick = undo;
  $("hint-btn").onclick = hint;
  $("restart-btn").onclick = restart;
  function syncSound() {
    Sfx.setEnabled(store.sound);
    const b = $("sound-btn");
    b.setAttribute("aria-pressed", String(store.sound)); b.setAttribute("aria-label", store.sound ? "Sound on" : "Sound off"); b.title = store.sound ? "Sound on" : "Sound off";
  }
  $("sound-btn").onclick = () => { store.sound = !store.sound; saveStore(); syncSound(); if (store.sound) Sfx.tap(); };
  syncSound();
  $("new-btn").onclick = () => {
    if (inProgress()) ask("Start a new flower? These swaps will be lost.", () => { delete store.games[store.diff]; newGame(); });
    else { delete store.games[store.diff]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[store.diff]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("In full bloom! Tap New for the next one.", 4000); };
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
      else if (sel != null) { pick(null); Sfx.drop(); }
      return;
    }
    if (modalOpen() || !game) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
  });
  function syncPickers() { document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff))); }
  function switchTo(change) { persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => persist());
  let tipT = 0;
  function tip(text, ms = 0) {
    const t = $("hint-toast"); clearTimeout(tipT);
    if (!text) { t.hidden = true; return; }
    t.textContent = text; t.hidden = false; t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    if (ms) tipT = setTimeout(() => { t.hidden = true; }, ms);
  }

  /* ---------- the page wall ---------- */
  let wallSize = "";
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall");
    if (wallSize === w + "x" + h) return;
    wallSize = w + "x" + h;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = ART.pageWall(w, h);
    if (game && game.solved && !show) wallLate().forEach((g) => g.setAttribute("opacity", "1"));
  }
  drawWall();
  $("drifts").innerHTML = ART.driftHTML(innerWidth > 700 ? 16 : 11);
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitBoard());

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.games = {};
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = make(store.diff, +(Q.get("seed") || 4242)), g = freshGame(p);
    // mid: play shortest swaps until `left` remain to the finish (and optionally `extra` wasted swaps first)
    if (DEMO === "mid") {
      let c = p.start.slice();
      for (let k = 0; k < (+Q.get("waste") || 0); k++) { const i = c.findIndex((ch, q) => ch !== p.sol[q]), j = c.findIndex((ch, q) => q > i && ch !== p.sol[q] && ch !== c[i]); if (i < 0 || j < 0) break; [c[i], c[j]] = [c[j], c[i]]; g.path.push([i, j]); }
      const left = Q.get("left") != null ? +Q.get("left") : 3;
      while (HANA.minSwaps(p.sol, c) > left) { const s = HANA.bestSwap(p, c); if (!s) break; [c[s[0]], c[s[1]]] = [c[s[1]], c[s[0]]]; g.path.push(s); }
    }
    startGame(g);
    if (Q.get("pick") != null) { const ci = Q.get("pick") === "auto" ? (HANA.bestSwap(P(), cur) || [0])[0] : +Q.get("pick"); pick(ci); }
    if (Q.get("arrow") != null) { const s = HANA.bestSwap(P(), cur); if (s) { if (Q.get("pick") === "auto") pick(s[0]); drawArrow(s[0], s[1]); } }
    if (Q.get("how") != null) { howAt = Math.max(0, Math.min(HOW.length - 1, +Q.get("how"))); drawHow(); $("how-modal").hidden = false; }
    if (DEMO === "solved") setTimeout(() => window.__hana.solveIt(true), 0);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  // test hooks (the smoke robot, the checker and the console)
  window.__hana = {
    get game() { return game; }, get cur() { return cur; }, store, tapTile, hint, undo, restart, newGame, swap: (a, b) => swap(a, b, false),
    // play the shortest swaps (instant: and finish at once)
    solveIt(instant) {
      if (!game || game.solved) return 0;
      let s; while ((s = HANA.bestSwap(P(), cur))) { [cur[s[0]], cur[s[1]]] = [cur[s[1]], cur[s[0]]]; game.path.push(s); }
      drawTiles(); drawSapling(); updateStatus(); persist();
      if (instant) { record(); win(); if (show) show.finish(); }
      return 1;
    },
    // the robot's tap check: a touch press and lift on a tile that can move picks it up
    touchTap() {
      if (!$("how-modal").hidden) closeHow();
      const col = HANA.colours(P(), cur), ci = col.findIndex((c) => c !== "g"), r = tileEl(ci).getBoundingClientRect();
      const o = { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, pointerId: 7, pointerType: "touch", isPrimary: true, button: 0, bubbles: true, cancelable: true };
      board.dispatchEvent(new PointerEvent("pointerdown", o));
      document.dispatchEvent(new PointerEvent("pointerup", o));
      if (sel !== ci) throw new Error("a touch tap on a tile did not pick it up");
      return 1;
    },
    // play the shortest swaps to one from the end, then make the last swap for real, so the show plays as in a game
    demoWin() {
      if (!game || game.solved) return 0;
      if (!$("how-modal").hidden) closeHow();
      let s;
      while (HANA.minSwaps(P().sol, cur) > 1 && (s = HANA.bestSwap(P(), cur))) { [cur[s[0]], cur[s[1]]] = [cur[s[1]], cur[s[0]]]; game.path.push(s); }
      drawTiles(); drawSapling(); updateStatus();
      s = HANA.bestSwap(P(), cur); if (s) swap(s[0], s[1], false);
      return 1;
    },
  };
})();
// Han's photo (2026-12-31): Hanagrams is named for her, so her blossom-pink photo (js/han-photo.js) stands on the
// clock chip when the clock has its own row (phones), or just left of it when they share one (wide screens), or
// beside the swaps chip with the clock hidden. Placed from where the chips really are; never over a button or text.
(function () {
  const strip = document.querySelector(".hs-strip"), clock = document.getElementById("clock"), left = strip && strip.querySelector(".hs-left");
  if (!window.HAN_PHOTO || !strip || !clock || !left) return;
  const el = document.createElement("div"); el.className = "han-photo"; el.setAttribute("aria-hidden", "true");
  strip.appendChild(el);
  let drawnW = 0, lastKey = "", inMeadow = false;
  const place = () => {
    const s = strip.getBoundingClientRect(), c = clock.getBoundingClientRect(), l = left.getBoundingClientRect();
    // the meadow search below hit-tests thousands of points, so it runs again only when the layout really changed: the
    // clock chip's width wobbles as its digits tick (its observer fires about every second), which re-ran the whole
    // search and made frames crawl, so for the clock and the swaps chip (which slides beside it) only their rows count
    const bd = document.getElementById("board"), wr = document.getElementById("board-wrap"), tl = document.querySelector(".tools");
    const r4 = (r) => r ? [r.left, r.top, r.width, r.height].map(Math.round).join(",") : "-";
    const key = [innerWidth, innerHeight, r4(s), Math.round(c.top), Math.round(c.height), Math.round(l.top), Math.round(l.height), wr && r4(wr.getBoundingClientRect()), tl && r4(tl.getBoundingClientRect()), el.hidden,
      getComputedStyle(clock).display, getComputedStyle(clock).visibility, bd && bd.getAttribute("viewBox"), bd && bd.childElementCount].join("|");
    const again = key === lastKey; lastKey = key;
    if (again && inMeadow) return;
    const seg = document.getElementById("diff-seg"), above = seg ? seg.getBoundingClientRect().bottom : s.top - 40;
    const big = innerWidth >= 700, k = 48 / 46;               // the frame's box is 46 x 48
    let w = big ? 40 : 32, x, base;
    // big first (Jaime: "WAY too small!", then "even bigger"): a proper photo standing in the meadow, about 80-100px
    // on phones and up to 150px on iPads. It tries three roomy spots (the grass below the flower's left petals, the
    // grass below its right petals, the hillside under the swaps chip) and takes whichever fits the biggest photo,
    // testing the real page so it never covers a petal, a letter, a chip, a button or any text.
    const wrap = document.getElementById("board-wrap"), tools = document.querySelector(".tools"), board = document.getElementById("board");
    if (!again && wrap && tools && board && !el.hidden) {
      const b = wrap.getBoundingClientRect(), t = tools.getBoundingClientRect(), lb = l;
      const cap = big ? 150 : 100, pad = big ? 14 : 6;
      el.style.display = "none";                                // out of the way while the spots are tested
      const shown = new Map();                                  // an invisible layer (opacity 0, like the mat's back) still hit-tests
      const seen = (e) => { if (!shown.has(e)) shown.set(e, e === board || (getComputedStyle(e).opacity !== "0" && seen(e.parentNode))); return shown.get(e); };
      const blocked = (x, y) => document.elementsFromPoint(x, y).some((e) => (e !== board && board.contains(e) && seen(e)) ||
        e.closest("button, a, .hs-chip, #sapling, .hf-plate, .hint-toast, .seg"));
      const clear = (x0, y0, w, h) => {                         // the frame's box, plus a few px of air
        if (x0 < 2 || x0 + w > innerWidth - 2 || y0 < 0) return false;
        const nx = Math.max(3, Math.ceil(w / 8)), ny = Math.max(3, Math.ceil(h / 8));
        for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++)
          if (blocked(x0 - 3 + (w + 6) * i / nx, y0 - 3 + (h + 6) * j / ny)) return false;
        return true;
      };
      // each spot: where the frame stands for a width w -> [left, top]
      const spots = [
        (w) => [pad, t.top - pad - w * k],                     // grass, bottom left
        (w) => [innerWidth - pad - w, t.top - pad - w * k],       // grass, bottom right
        (w) => [pad, lb.bottom + 8],                           // hillside under the swaps chip
      ];
      let best = null;
      spots.forEach((at, i) => {
        let lo = 0, hi = cap;
        if (clear(...at(40), 40, 40 * k)) {                     // the biggest width that fits here
          lo = 40; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (clear(...at(m), m, m * k)) lo = m; else hi = m; }
          if (lo === cap - 1 && clear(...at(cap), cap, cap * k)) lo = cap;
        }
        if (lo >= 40 && (!best || lo > best.w + 4)) best = { w: lo, i };   // ties go to the earlier spot
      });
      if (best) {
        const gw = best.w, [gx, gy] = spots[best.i](gw);
        if (gw !== drawnW) { drawnW = gw; el.innerHTML = HAN_PHOTO.svg("petal", drawnW); }
        el.style.display = ""; el.classList.add("meadow"); inMeadow = true;
        el.style.left = Math.round(gx - s.left) + "px"; el.style.top = Math.round(gy - s.top) + "px";
        return;
      }
    }
    el.classList.remove("meadow"); inMeadow = false;
    const clockOn = c.width > 0 && getComputedStyle(clock).display !== "none" && getComputedStyle(clock).visibility !== "hidden";
    if (clockOn && c.top >= l.bottom - 2) {                    // the clock on its own row: stand on its top edge
      w = Math.min(w, (c.top - above - 4) / k); x = Math.max(c.left, l.right) + 10; base = c.top + 1;
    } else if (clockOn) {                                      // one row: stand on the strip's floor, left of the clock
      x = c.left - 12 - w; base = c.bottom; if (x < l.right + 10) w = 0;
    } else { x = l.right + 10; base = l.bottom; }              // no clock: beside the swaps chip
    if (w < 24 || x + w > s.right + 2) { el.style.display = "none"; return; }
    el.style.display = "";
    if (Math.round(w) !== drawnW) { drawnW = Math.round(w); el.innerHTML = HAN_PHOTO.svg("petal", drawnW); }
    el.style.left = Math.round(x - s.left) + "px"; el.style.top = Math.round(base - s.top - drawnW * k) + "px";
  };
  let queued = 0;
  const later = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; place(); }); };   // one search per frame at most
  addEventListener("resize", later); if (window.ResizeObserver) { const ro = new ResizeObserver(later); [strip, clock, left, document.getElementById("board-wrap"), document.querySelector(".tools")].forEach((e) => e && ro.observe(e)); }
  if (window.MutationObserver) {
    new MutationObserver(later).observe(clock, { attributes: true, attributeFilter: ["hidden", "style", "class"] });
    const bd = document.getElementById("board"); if (bd) new MutationObserver(later).observe(bd, { attributes: true, attributeFilter: ["viewBox"] });   // a new flower
  }
  place(); setTimeout(place, 400);
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
