/* Snail Mail: the garden, tilting, saving, hints and the win show (Camel the postman brings every snail a letter, the
 * sun comes out and a rainbow arches over the garden). */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "snail-mail-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board"), wrap = $("board-wrap");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const { U } = ART;
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  const WORD = { up: "up", down: "down", left: "left", right: "right" };

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "small", diff: "easy", sound: true, games: {}, next: {}, stats: {}, bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  // a damaged save never stops the game: unknown settings go back to the defaults, broken gardens are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!Garden.SIZES[store.size]) store.size = "small";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "next", "stats", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.next) if (!Garden.valid(store.next[k])) delete store.next[k];
    for (const k in store.games) {
      const g = store.games[k], p = g && g.puzzle;
      if (!obj(g) || !Garden.valid(p)) { delete store.games[k]; continue; }
      if (!Array.isArray(g.moves) || !g.moves.every((d) => Garden.DIRS[d])) g.moves = [];
      g.hints = g.hints | 0;
      g.t = Math.max(0, +g.t || 0);   // the seconds on the clock so far (consistency pass 2026-12-30)
      // the tilts must lead from the start to where the snails are; if not, the snails go back to the start
      let cur = p.start.slice(); g.moves.forEach((d) => { cur = Garden.tilt(p, cur, d); });
      if (!Array.isArray(g.pos) || !Garden.same(cur, g.pos)) { g.pos = p.start.slice(); g.moves = []; }
      g.solved = g.solved === true && Garden.solved(p, g.pos);
    }
    for (const k in store.bestTimes) if (!(store.bestTimes[k] > 0)) delete store.bestTimes[k];
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; s.perfect = s.perfect | 0; }
  }
  const keyOf = () => `${store.size}-${store.diff}`;

  /* ---------- making gardens (in a worker, so the page never stalls) ---------- */
  let worker = null, wid = 0;
  const waiting = new Map();
  try {
    worker = new Worker("js/worker.js?v=1");
    worker.onmessage = (ev) => { const w = waiting.get(ev.data.id); if (w) { waiting.delete(ev.data.id); ev.data.p ? w.ok(ev.data.p) : w.no(); } };
    worker.onerror = () => { worker = null; waiting.forEach((w) => w.no()); waiting.clear(); };
  } catch (e) { worker = null; }
  function make(size, diff, seed) {
    if (!worker) return new Promise((ok) => setTimeout(() => ok(Garden.generate(size, diff, seed)), 0));
    return new Promise((ok, no) => { const id = ++wid; waiting.set(id, { ok, no }); worker.postMessage({ id, size, diff, seed }); })
      .catch(() => Garden.generate(size, diff, seed));
  }
  const newSeed = () => (Math.random() * 2 ** 32) >>> 0;
  // the next garden for this size and difficulty is made ahead and kept in the save, so New puzzle is instant
  function makeAhead() {
    const k = keyOf(), size = store.size, diff = store.diff;
    if (DEMO || store.next[k]) return;
    make(size, diff, newSeed()).then((p) => { if (!store.next[k] && Garden.valid(p)) { store.next[k] = p; saveStore(); } }).catch(() => {});
  }

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, pos, moves, hints, solved }
  let sol = null, geo = null, layers = {}, show = null, busy = false, homeWas = [];
  function persist() { if (game) { if (!game.solved && clock.running) game.t = clock.sec; store.games[game.key] = game; saveStore(); } }
  function freshGame(p) { return { key: `${p.size}-${p.diff}`, puzzle: p, pos: p.start.slice(), moves: [], hints: 0, solved: false, t: 0 }; }
  // the house clock (house-clock.js): TIME and this size + difficulty's BEST; it pauses by itself while the tab is
  // hidden or a pop-up is open, and the seconds are kept with the garden (bests in store.bestTimes["<size>-<diff>"])
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) { game.t = sec; if (sec % 5 === 0) persist(); } } });
  let making = 0;
  function newGame() {
    const k = keyOf(), mine = ++making;
    stopShow(); Sfx.stopWin(); clock.reset(0);
    const p = store.next[k];
    delete store.next[k];
    if (p && Garden.valid(p)) { startGame(freshGame(p)); return; }
    tip("Raking a new garden...");
    busy = true; syncButtons();
    make(store.size, store.diff, newSeed()).then((q) => { if (mine !== making) return; busy = false; startGame(freshGame(q)); });
  }
  function startGame(g) {
    game = g; sol = null; busy = false;
    stopShow(); Sfx.stopWin(); snap();
    $("win-modal").hidden = true;
    buildBoard();
    clock.best = store.bestTimes[game.key] || null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t || 0);
    if (game.solved) finishedLook();
    else tip(game.moves.length ? "" : "Swipe the garden, or tap an arrow, to tilt it. Every snail slides at once.", 6000);
    updateStatus();
    persist();
    makeAhead();
  }
  function openCurrent() {
    syncPickers();
    const saved = store.games[keyOf()];
    if (saved && saved.puzzle) startGame(saved); else newGame();
  }
  // the helper for hints, made the first time it's needed
  const solver = () => sol || (sol = Garden.solver(game.puzzle));

  /* ---------- drawing ---------- */
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  function buildBoard() {
    const p = game.puzzle;
    geo = ART.geometry(p);
    board.setAttribute("viewBox", geo.vb);
    board.innerHTML = `<defs><clipPath id="sm-camel"><rect x="0" y="0" width="0" height="0"/></clipPath></defs>`;
    layers = {};
    layers.ground = el("g", { class: "ground" }, board);
    layers.ground.innerHTML = ART.ground(p);
    layers.rainbow = el("g", { class: "rainbow-layer" }, board);   // the win's rainbow: on the lawn, behind every piece, its feet under the frame
    layers.mats = el("g", { class: "mats" }, board);
    layers.trail = el("g", { class: "trails" }, board);
    layers.things = el("g", { class: "things" }, board);
    layers.boxes = el("g", { class: "boxes" }, board);
    layers.snails = el("g", { class: "snails" }, board);
    layers.fx = el("g", { class: "fx" }, board);
    layers.camel = el("g", { class: "camel-layer", "clip-path": "url(#sm-camel)" }, board);
    layers.frame = el("g", { class: "frame" }, board);
    layers.top = el("g", { class: "top-fx" }, board);
    layers.frame.innerHTML = ART.frame(p);
    // stones, pots and logs
    let things = "", v = 0;
    [...p.cells].forEach((c, i) => { if (c === "o" || c === "p" || c === "l") { const [x, y] = geo.at(i); things += `<g transform="translate(${x} ${y})">${ART.block(c, (v++ * 7 + i) % 6)}</g>`; } });
    layers.things.innerHTML = things;
    // the mats and mailboxes
    p.homes.forEach((c, i) => {
      const [x, y] = geo.at(c);
      el("g", { transform: `translate(${x} ${y})`, class: "mat", "data-i": i }, layers.mats).innerHTML = ART.mat(i);
      el("g", { transform: `translate(${x} ${y})`, class: "box", "data-i": i }, layers.boxes).innerHTML = ART.mailbox(i, 0, false);
    });
    // the snails: an outer group places them, an inner one leans and squishes
    game.pos.forEach((c, i) => {
      const g = el("g", { class: "sn", "data-i": i }, layers.snails);
      el("g", { class: "sn-in" }, g).innerHTML = ART.snail(i);
    });
    placeSnails(game.pos.map((c) => geo.at(c)));
    homeWas = [];
    markHomes(false);
    fitBoard();
  }
  function snailEl(i) { return layers.snails.querySelector(`.sn[data-i="${i}"]`); }
  function placeSnails(xy) { xy.forEach(([x, y], i) => { const g = snailEl(i); if (g) g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); }); }
  function face(i, look) { const g = snailEl(i); if (g) g.querySelector(".sn-in").innerHTML = ART.snail(i, look); }
  // who is home: a happy face, the mailbox flag up (and a chime when it's new)
  function markHomes(sounds) {
    const p = game.puzzle, now = game.pos.map((c, i) => c === p.homes[i]);
    now.forEach((h, i) => {
      if (h === homeWas[i]) return;
      face(i, h ? "happy" : "");
      const b = layers.boxes.querySelector(`.box[data-i="${i}"]`);
      if (b) b.innerHTML = ART.mailbox(i, h ? 1 : 0, game.solved && !show ? true : false);
      if (h && sounds) {
        Sfx.home(i);
        const [x, y] = geo.at(p.homes[i]);
        const s = el("g", { class: "home-burst" }, layers.fx);
        s.innerHTML = [ART.sparkle(x - 36, y - 34, 9), ART.sparkle(x + 40, y - 6, 7), ART.sparkle(x - 30, y + 26, 6)].map((e) => `<g>${e}</g>`).join("");   // each in a group: the CSS pop must not replace the path's own transform
        setTimeout(() => s.remove(), 900);
      }
    });
    homeWas = now;
    const n = now.filter(Boolean).length;
    HOUSE_STATUS.chip($("home-count"), [["Home", `${n}/${now.length}`]]);
  }

  /* ---------- tilting ---------- */
  let anim = null;
  function snap() { if (anim) { cancelAnimationFrame(anim.raf); anim.done(); } }
  const easeIn = (x) => x * x * (2.2 - 1.2 * x);   // picks up speed, then a soft stop
  // glide every snail from where it is to where it slides; the ones that went furthest take a little longer
  function glide(from, to, dir, after) {
    snap();
    const a = from.map((c) => geo.at(c)), b = to.map((c) => geo.at(c));
    const cells = from.map((c, i) => Math.abs((c % game.puzzle.w) - (to[i] % game.puzzle.w)) + Math.abs(Math.floor(c / game.puzzle.w) - Math.floor(to[i] / game.puzzle.w)));
    const durs = cells.map((d) => (d ? (reduceMotion() ? 60 : 150 + 80 * Math.min(d, 6)) : 0)), dur = Math.max(1, ...durs);
    const lean = { left: -8, right: 8, up: 0, down: 0 }[dir];
    // lean into the slide, and leave a shiny trail behind
    from.forEach((c, i) => {
      if (!cells[i]) return;
      const inner = snailEl(i).querySelector(".sn-in");
      inner.classList.remove("squish", "wobble"); inner.style.transform = `rotate(${lean}deg) scale(${dir === "up" || dir === "down" ? "0.96, 1.05" : "1.04, 0.97"})`;
      if (!reduceMotion()) trail(a[i], b[i], durs[i]);
      face(i, "");
    });
    const t0 = performance.now(), landed = from.map(() => false);
    const land = (i) => {
      landed[i] = true;
      const inner = snailEl(i).querySelector(".sn-in");
      inner.style.transform = "";
      inner.classList.remove("squish"); void inner.getBoundingClientRect(); inner.classList.add("squish");
      face(i, to[i] === game.puzzle.homes[i] ? "happy" : "bump");
      if (to[i] !== game.puzzle.homes[i]) setTimeout(() => { if (game && game.pos[i] === to[i] && to[i] !== game.puzzle.homes[i]) face(i, ""); }, 380);
    };
    let bumped = false;
    const step = (now) => {
      const t = now - t0;
      placeSnails(a.map(([x, y], i) => {
        if (!durs[i]) return [x, y];
        const k = Math.min(1, t / durs[i]), e = easeIn(k);
        if (k >= 1 && !landed[i]) { land(i); if (!bumped) { bumped = true; Sfx.bump(); } }
        return [x + (b[i][0] - x) * e, y + (b[i][1] - y) * e];
      }));
      if (t < dur) anim.raf = requestAnimationFrame(step); else done();
    };
    const done = () => {
      if (!anim) return;
      placeSnails(b); from.forEach((c, i) => { if (cells[i] && !landed[i]) land(i); });
      const f = anim.after; anim = null; if (f) f();
    };
    anim = { raf: requestAnimationFrame(step), done, after };
    Sfx.slide(dur / 1000);
  }
  // the slime trail: a pale shiny streak behind the foot that fades, with a glint running along it
  function trail([x1, y1], [x2, y2], ms) {
    const g = el("g", { class: "trail" }, layers.trail), fy = 27;
    el("path", { d: `M${x1} ${y1 + fy}L${x2} ${y2 + fy}`, stroke: "#d9eec4", "stroke-width": 16, "stroke-linecap": "round", fill: "none" }, g);
    el("path", { d: `M${x1} ${y1 + fy}L${x2} ${y2 + fy}`, stroke: "#eef7e2", "stroke-width": 5, "stroke-linecap": "round", fill: "none" }, g);
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / U));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, s = el("g", { class: "glint" }, g);
      s.style.animationDelay = `${((ms * t) / 1000).toFixed(2)}s`;
      s.innerHTML = ART.sparkle(x1 + (x2 - x1) * t + (k % 2 ? 6 : -6), y1 + (y2 - y1) * t + fy - 4, 6, "#fffaf0");
    }
    setTimeout(() => g.remove(), ms + 1300);
  }
  function tiltBoard(dir, hard) {
    if (reduceMotion()) return;
    wrap.classList.remove("tilt-up", "tilt-down", "tilt-left", "tilt-right", "nudge-up", "nudge-down", "nudge-left", "nudge-right");
    void wrap.offsetWidth;
    wrap.classList.add((hard ? "tilt-" : "nudge-") + dir);
  }
  function tilt(dir) {
    if (!game || game.solved || show || busy) return;
    snap();
    const p = game.puzzle, next = Garden.tilt(p, game.pos, dir);
    pointDir(null);
    if (Garden.same(next, game.pos)) {
      // nothing can move this way: a little wobble, and it doesn't count
      tiltBoard(dir, false); Sfx.bonk();
      game.pos.forEach((c, i) => { const inner = snailEl(i).querySelector(".sn-in"); inner.classList.remove("wobble"); void inner.getBoundingClientRect(); inner.classList.add("wobble"); });
      tip("Nobody can slide that way.", 1800);
      return;
    }
    const from = game.pos;
    game.pos = next; game.moves.push(dir);
    tiltBoard(dir, true); Sfx.tilt();
    glide(from, next, dir, afterMove);
    tip(""); updateStatus(); persist();
  }
  function afterMove() {
    markHomes(true);
    if (Garden.solved(game.puzzle, game.pos) && !game.solved) { record(); setTimeout(win, 420); }
  }
  function undo() {
    if (!game || game.solved || show || !game.moves.length) return;
    const p = game.puzzle;
    snap(); pointDir(null);
    game.moves.pop();
    let cur = p.start.slice(); game.moves.forEach((d) => { cur = Garden.tilt(p, cur, d); });
    const from = game.pos; game.pos = cur;
    Sfx.undo();
    backGlide(from, cur);
    tip(""); updateStatus(); persist();
  }
  // undo and restart: the snails glide straight back (no trail; it isn't a slide)
  function backGlide(from, to) {
    snap();
    const a = from.map((c) => geo.at(c)), b = to.map((c) => geo.at(c)), dur = reduceMotion() ? 60 : 300, t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = k * k * (3 - 2 * k);
      placeSnails(a.map(([x, y], i) => [x + (b[i][0] - x) * e, y + (b[i][1] - y) * e]));
      if (k < 1) anim.raf = requestAnimationFrame(step); else done();
    };
    const done = () => { if (!anim) return; placeSnails(b); anim = null; markHomes(false); };
    anim = { raf: requestAnimationFrame(step), done, after: null };
  }
  function restart() {
    if (!game || game.solved || show || !game.moves.length) return;
    snap(); pointDir(null);
    const from = game.pos;
    game.pos = game.puzzle.start.slice(); game.moves = [];
    Sfx.undo();
    backGlide(from, game.pos);
    tip("Back to the start.", 2500); updateStatus(); persist();
  }
  function hint() {
    if (!game || game.solved || show || busy) return;
    snap();
    const s = solver(), best = s.best(game.pos);
    if (!best.length) return;
    game.hints++;
    pointDir(best[0]);
    Sfx.hint();
    const left = s.left(game.pos);
    tip(`Hint: tilt it ${WORD[best[0]]}. ${left === 1 ? "That's the last tilt!" : `${left} tilts to go from here.`}`, 5000);
    persist();
  }
  // the Hint's arrow: its tilt button pulses, and a big arrow shows on the garden for a moment
  function pointDir(dir) {
    document.querySelectorAll(".tilt").forEach((b) => b.classList.toggle("point", b.dataset.dir === dir));
    layers.top && layers.top.querySelectorAll(".hint-arrow").forEach((e) => e.remove());
    if (!dir) return;
    const g = el("g", { class: "hint-arrow" }, layers.top), rot = { right: 0, down: 90, left: 180, up: 270 }[dir];
    g.innerHTML = `<g transform="translate(${geo.W / 2} ${geo.H / 2}) rotate(${rot})"><path d="M-46 -16H10V-40L52 0 10 40V16H-46Z" fill="#fff4e0" stroke="#7a4e32" stroke-width="5" stroke-linejoin="round"/></g>`;
    setTimeout(() => g.remove(), 1500);
  }

  /* ---------- swiping and keys ---------- */
  let swipe = null;
  wrap.addEventListener("pointerdown", (ev) => { if (ev.isPrimary === false) return; swipe = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, done: false }; });
  wrap.addEventListener("pointermove", (ev) => {
    if (!swipe || swipe.done || ev.pointerId !== swipe.id) return;
    const dx = ev.clientX - swipe.x, dy = ev.clientY - swipe.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
    swipe.done = true;
    tilt(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((t) => wrap.addEventListener(t, () => { swipe = null; }));
  document.querySelectorAll(".tilt").forEach((b) => { b.innerHTML = ART.arrow(b.dataset.dir); b.onclick = () => tilt(b.dataset.dir); });

  /* ---------- status ---------- */
  function updateStatus() {
    HOUSE_STATUS.chip($("prog"), [["Tilts", game.moves.length], ["Par", game.puzzle.best]]);
    syncButtons();
  }
  function syncButtons() {
    const g = game, off = !g || g.solved || busy;
    $("undo-btn").disabled = off || !g.moves.length;
    $("restart-btn").disabled = off || !g.moves.length;
    $("hint-btn").disabled = off;
    document.querySelectorAll(".tilt").forEach((b) => { b.disabled = off; });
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

  // fit the garden so the header, tip line, arrows and buttons all stay in view
  function fitBoard() {
    if (!geo) return;
    const top = wrap.getBoundingClientRect().top + scrollY;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const below = side ? 0 : [".hint-slot", "#tilt-pad", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const vb = geo.vb.split(" ").map(Number), aspect = vb[2] / vb[3];
    const h = Math.max(160, innerHeight - (side ? Math.max(8, top) : top) - below - pad - 6);
    wrap.style.setProperty("--fit-w", Math.floor(h * aspect) + "px");
    drawWall();   // the garden beyond the planter fills whatever space the garden leaves
  }
  addEventListener("resize", fitBoard);

  /* ---------- the win show ---------- */
  // Every snail hops for joy in turn, then Camel the postman pops up from the bottom of the garden with his satchel and
  // sends a letter flying into each mailbox (each snail gets a little heart). He ducks away, the sun comes out over the
  // corner, the puddles sparkle, a rainbow arches over the garden, and the snails sway together. 1.2 s of grace, then a
  // tap skips to the end.
  let pending = null, cardAt = 0;
  function stars(n, best) { return n <= best ? 3 : n <= best + 3 ? 2 : 1; }
  function record() {
    game.solved = true;
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0, perfect: 0 });
    const n = game.moves.length, perfect = n <= game.puzzle.best;
    s.solved++; if (perfect) s.perfect++;
    game.t = clock.stop();
    if (game.t > 0 && !(store.bestTimes[game.key] <= game.t)) store.bestTimes[game.key] = game.t;
    clock.best = store.bestTimes[game.key] || null;
    persist();
    pending = { n, perfect };
    updateStatus();
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    show.rafs.forEach(cancelAnimationFrame);
    document.removeEventListener("pointerdown", show.skip, true);
    document.removeEventListener("keydown", show.skip, true);
    if (show.chip) show.chip.remove();
    wrap.classList.remove("winning");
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
  // Camel's box at full size (garden units). His drawing fills x 19-81% of it and, standing, shows from his cap (22%
  // down) to the ground (86% down: the rest stays hidden below the ground line).
  const CAMEL_K = 1.2, CAMEL_W = 240 * CAMEL_K, CAMEL_H = 290 * CAMEL_K;
  const CAMEL_SHOW_W = CAMEL_W * 0.64, CAMEL_SHOW_H = CAMEL_H * (0.86 - 0.2) + 8;
  // Where Camel stands (polish 2026-12-29: he used to pop up inside the garden and cover its bottom cells). Now he
  // never covers a cell. Upright, he pops up out of the lawn under the garden (the garden scene), his feet at the
  // arrows. Where that is too short he pops up from the bottom of the screen below the garden, or beside it on the
  // left when the phone or iPad is held sideways, kept clear of the "Tap to skip" chip. He shrinks to fit a short
  // space. Every number is in the garden's own units, so the letters still fly from his satchel to the mailboxes.
  function camelPlace() {
    const vb = geo.vb.split(" ").map(Number), r = wrap.getBoundingClientRect(), k = r.width / vb[2] || 1;
    const ux = (px) => vb[0] + (px - r.left) / k, uy = (py) => vb[1] + (py - r.top) / k;
    const gap = 6 / k, frameL = vb[0], frameB = vb[1] + vb[3], wide = (innerWidth - 8) / k / CAMEL_SHOW_W;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const fit = (ground) => Math.min(1, (ground - frameB - gap) / CAMEL_SHOW_H, wide);
    const lawn = uy($("tilt-pad").getBoundingClientRect().top + 6), bottom = uy(innerHeight);
    let pl;
    const under = uy(document.querySelector(".tools").getBoundingClientRect().bottom + 4);
    const sideLawn = Math.min(1, (bottom - under) / CAMEL_SHOW_H, (r.left - 10) / k / CAMEL_SHOW_W);
    if (!side && fit(lawn) >= 0.62) pl = { s: fit(lawn), ground: lawn, side: false };
    else if (side && sideLawn >= 0.42) pl = { s: sideLawn, ground: bottom, side: true, lawn: true };
    else {
      const below = { s: fit(bottom), ground: bottom, side: false };
      const left = { s: Math.min(1, (r.left - 10) / k / CAMEL_SHOW_W, (innerHeight - 8) / k / CAMEL_SHOW_H), ground: bottom, side: true };
      pl = left.s > below.s + 0.05 ? left : below;
    }
    let s = Math.max(0.3, pl.s), half = (CAMEL_SHOW_W * s) / 2;
    let cx = pl.side ? frameL - gap - 30 / k - half : geo.W / 2;   // sideways: his letters clear of the board's rim
    // upright with a lawn: the "Tap to skip" chip sits on the lawn's left, just above the arrows (never on a button),
    // and Camel stands clear of it
    let chip = null;
    const padTop = $("tilt-pad").getBoundingClientRect().top;
    if (!side && padTop - r.bottom >= 44) {
      chip = { left: 16, bottom: innerHeight - padTop + 8 };   // over the open lawn on the left
      const c1 = ux(16 + 170);
      if (cx - half < c1) cx = Math.min(ux(innerWidth - 4) - half, c1 + half);
    }
    if (pl.ground > uy(innerHeight - 104) && !pl.lawn && !chip) {   // clear of the skip chip (fixed, bottom middle, about 140 px wide)
      const c0 = ux(innerWidth / 2 - 74), c1 = ux(innerWidth / 2 + 74), lo = ux(4) + half, hi = Math.min(ux(innerWidth - 4) - half, pl.side ? frameL - gap - half : Infinity);
      if (cx + half > c0 && cx - half < c1) { const a = c0 - half, b = c1 + half; cx = a >= lo ? (b <= hi && b - cx < cx - a ? b : a) : b <= hi ? b : cx;
        if (cx === a || cx === b || pl.side) { /* placed */ } else { s = Math.max(0.3, Math.min(s, (c0 - ux(4)) / CAMEL_SHOW_W)); half = (CAMEL_SHOW_W * s) / 2; cx = c0 - half; }   // a narrow phone: a little smaller, left of the chip
      }
    }
    const clip = pl.side ? { x: ux(0) - 50, y: uy(0), w: frameL - gap - ux(0) + 50, h: pl.ground - uy(0) }
      : { x: ux(0) - 50, y: frameB + gap, w: innerWidth / k + 100, h: pl.ground - frameB - gap };
    return { s, cx, ground: pl.ground, clip, chip };
  }
  function camel(pl) {
    if (!window.CAMEL_ART) return null;
    const c = board.querySelector("#sm-camel rect");
    if (c) { c.setAttribute("x", pl.clip.x.toFixed(1)); c.setAttribute("y", pl.clip.y.toFixed(1)); c.setAttribute("width", Math.max(0, pl.clip.w).toFixed(1)); c.setAttribute("height", Math.max(0, pl.clip.h).toFixed(1)); }
    const g = el("g", { class: "camel" }, layers.camel);
    const inner = window.CAMEL_ART.replace(/<svg[^>]*>/, (m) => m.replace(/\swidth="[^"]*"/, "").replace(/\sheight="[^"]*"/, ""));
    g.innerHTML = inner.replace(/fill="#fff"/g, 'fill="#fffaf3"');   // eye shines cream, never pure white
    const s = g.querySelector("svg"), w = CAMEL_W * pl.s, h = CAMEL_H * pl.s;
    if (s) { s.setAttribute("x", (pl.cx - w / 2).toFixed(1)); s.setAttribute("y", "0"); s.setAttribute("width", w.toFixed(1)); s.setAttribute("height", h.toFixed(1)); s.setAttribute("viewBox", "-20 -40 240 290"); s.setAttribute("overflow", "visible"); }
    return g;
  }
  // Camel's height: 0 hidden below the ground line, 1 standing with his satchel in view
  const camelY = (pl, x) => pl.ground + 8 * pl.s - x * (CAMEL_H * pl.s * 0.86);
  function finishedLook() {
    stopShow();
    layers.camel.innerHTML = ""; layers.top.innerHTML = ""; layers.rainbow.innerHTML = ""; layers.fx.innerHTML = "";
    homeWas = [];
    markHomes(false);
    game.puzzle.homes.forEach((c, i) => { const b = layers.boxes.querySelector(`.box[data-i="${i}"]`); if (b) b.innerHTML = ART.mailbox(i, 1, true); });
    const sun = el("g", { class: "sun" }, layers.top); sun.innerHTML = `<g transform="translate(${geo.W + ART.M - 26} ${-ART.M + 8}) scale(0.72)">${ART.sun(0, 0)}</g>`;
    updateStatus();
  }

  function win() {
    if (!game || !pending) return;
    const { n, perfect } = pending; pending = null;
    stopShow(); Sfx.stopWin(); pointDir(null); tip("");
    fillWinCard(n, perfect);
    const toCard = () => { stopShow(); if (game && game.solved) { finishedLook(); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { finishedLook(); setTimeout(toCard, 900); return; }

    const p = game.puzzle, k = p.homes.length;
    // the same length at every size: more snails go a little faster
    const hopStep = Math.min(0.4, 1.3 / k), hops = [...Array(k).keys()].map((i) => 0.25 + i * hopStep);
    const camelIn = 1.85, letStep = Math.min(0.8, 2.6 / k), letters = [...Array(k).keys()].map((i) => camelIn + 0.95 + i * letStep);
    const camelOut = letters[k - 1] + 1.3, sunAt = camelOut - 0.5, rainbow = sunAt + 0.55, sway = rainbow + 1.6, end = sway + 1.6;
    const plan = { hops, camelIn, letters, camelOut, sun: sunAt, rainbow, sway, end };
    Sfx.win(plan);
    const timers = [], rafs = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    // 1. each snail hops for joy in its turn
    hops.forEach((t, i) => at(t, () => {
      const inner = snailEl(i).querySelector(".sn-in"); inner.classList.remove("hop", "squish"); void inner.getBoundingClientRect(); inner.classList.add("hop");
      const [x, y] = geo.at(p.homes[i]); const s = el("g", { class: "pop-in" }, layers.fx); s.innerHTML = `<g>${ART.sparkle(x - 30, y - 44, 8)}</g><g>${ART.sparkle(x + 34, y - 40, 6)}</g>`;
    }));
    // 2. Camel pops up from the bottom of the screen, below (or beside) the garden
    const pl = camelPlace(), cx = pl.cx;
    let cam = null;
    at(camelIn, () => { cam = camel(pl); if (!cam) return; cam.setAttribute("transform", `translate(0 ${camelY(pl, 0).toFixed(1)})`); tween(650, (x) => cam && cam.setAttribute("transform", `translate(0 ${camelY(pl, easeOut(x)).toFixed(1)})`), rafs); });
    // 3. a letter flies from his satchel into each mailbox
    letters.forEach((t, i) => at(t, () => {
      const [hx, hy] = geo.at(p.homes[i]), tx = hx + 31, ty = hy - 30;
      const sx = cx + 40 * CAMEL_K * pl.s, sy = camelY(pl, 1) + CAMEL_H * pl.s * 0.76;
      const g = el("g", { class: "letter" }, layers.top);
      g.innerHTML = ART.envelope(i);
      const peak = Math.min(sy, ty) - 120;
      tween(950, (x) => {
        const e = x * x * (3 - 2 * x), X = sx + (tx - sx) * e, Y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * peak + e * e * ty;
        g.setAttribute("transform", `translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${(Math.sin(x * Math.PI) * 18 - 4).toFixed(1)}) scale(${(1.9 - 1.1 * e).toFixed(2)})`);
      }, rafs).then(() => {
        g.remove();
        if (!show) return;
        const b = layers.boxes.querySelector(`.box[data-i="${i}"]`); if (b) b.innerHTML = ART.mailbox(i, 1, true);
        const h = el("g", { class: "heart-up" }, layers.fx); h.innerHTML = `<g>${ART.heart(hx + 6, hy - 50, 15)}</g>`;
        const inner = snailEl(i).querySelector(".sn-in"); inner.classList.remove("hop", "squish"); void inner.getBoundingClientRect(); inner.classList.add("squish");
      });
    }));
    // 4. Camel ducks away; the sun comes out and the puddles and leaves sparkle
    at(camelOut, () => { const c = cam; if (!c) return; tween(550, (x) => c.setAttribute("transform", `translate(0 ${camelY(pl, 1 - x * x).toFixed(1)})`), rafs).then(() => c.remove()); });
    at(sunAt, () => {
      const s = el("g", { class: "sun sun-in" }, layers.top); s.innerHTML = `<g transform="translate(${geo.W + ART.M - 26} ${-ART.M + 8}) scale(0.72)">${ART.sun(0, 0)}</g>`;
      const r = ART.rngOf((p.seed | 0) + 5), g = el("g", { class: "twinkles" }, layers.fx);
      let list = [];
      [...p.cells].forEach((c, i) => { const [x, y] = geo.at(i); if (c === "~") list.push([x - 14, y - 4, 9], [x + 20, y + 8, 6]); else if (c === "." && r() < 0.3) list.push([x - 30 + r() * 60, y - 30 + r() * 60, 5 + r() * 3]); });
      g.innerHTML = list.map(([x, y, rr], k2) => `<g class="tw" style="animation-delay:${(k2 * 0.06).toFixed(2)}s">${ART.sparkle(x, y, rr)}</g>`).join("");
    });
    // 5. the rainbow arches over the garden, band by band, then fades
    at(rainbow, () => {
      const g = el("g", { class: "rainbow" }, layers.rainbow);
      ART.rainbowBands(p).forEach((b, k2) => {
        const o = el("path", { d: b.d, fill: "none", stroke: "#7a4e32", "stroke-width": 10, "stroke-linecap": "round" }, g);
        const c = el("path", { d: b.d, fill: "none", stroke: b.c, "stroke-width": 6.5, "stroke-linecap": "round" }, g);
        [o, c].forEach((e) => { e.style.strokeDasharray = b.len.toFixed(0); e.style.strokeDashoffset = b.len.toFixed(0); e.style.transition = `stroke-dashoffset 1.3s ease-in-out ${(k2 * 0.07).toFixed(2)}s`; });
        requestAnimationFrame(() => requestAnimationFrame(() => { o.style.strokeDashoffset = "0"; c.style.strokeDashoffset = "0"; }));
      });
      timers.push(setTimeout(() => g.classList.add("fade"), (end - rainbow - 0.4) * 1000));
    });
    // 6. the snails sway together
    at(sway, () => game.pos.forEach((c, i) => { const inner = snailEl(i).querySelector(".sn-in"); inner.classList.remove("hop", "squish"); inner.style.animationDelay = `${(i * 0.12).toFixed(2)}s`; inner.classList.add("sway"); }));
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    if (pl.chip) Object.assign(chip.style, { left: pl.chip.left + "px", bottom: pl.chip.bottom + "px", transform: "none" });
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(end + 0.6, toCard);
    const finish = () => { Sfx.stopWin(); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) {   // the last tilt never skips the show, and it never reaches a button either
        if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); }
        return;
      }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, rafs, skip, finish, chip };
    wrap.classList.add("winning");   // Camel, his letters and the rainbow show over the buttons below the garden
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  function fillWinCard(n, perfect) {
    const p = game.puzzle, hints = game.hints | 0, st = stars(n, p.best);
    $("win-thumb").innerHTML = ART.thumb();
    $("win-stars").innerHTML = [0, 1, 2].map((k) => HOUSE_ICONS.svg(k < st ? "star" : "star-empty")).join("");
    $("win-stars").setAttribute("aria-label", `${st} of 3 stars`);
    $("win-info").textContent = `Solved in ${n} ${n === 1 ? "tilt" : "tilts"}` + (hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
    $("win-best").textContent = perfect ? "Right on par: that's the fewest it can take!" : `Par is ${p.best}. ${st === 2 ? "So close!" : "Try a new one, or go again for three stars."}`;
  }
  // the win card sits over the middle of the garden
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
  function howPicture() {
    // two snails in a little row of garden: tilt right and they slide until they bump the stone
    const g = (x, s) => `<g transform="translate(${x} 50)">${s}</g>`;
    let s = `<rect x="0" y="0" width="500" height="100" fill="${ART.GRASS}"/>`;
    for (let x = 1; x < 5; x++) s += `<path d="M${x * 100} 6V94" stroke="#97c87d" stroke-width="2.4"/>`;
    s += g(450, ART.block("o", 0)) + g(350, ART.mat(1)) + g(350, ART.mailbox(1)) + g(50, ART.snail(0)) + g(150, ART.snail(1));
    s += `<rect x="0" y="0" width="500" height="100" fill="none" stroke="#7a4e32" stroke-width="3"/>`;
    s += `<g transform="translate(170 -40)"><path d="M0 0H120" stroke="#7a4e32" stroke-width="9" stroke-linecap="round"/><path d="M0 0H120" stroke="#fff4e0" stroke-width="4" stroke-linecap="round"/><path d="M116 -12L136 0 116 12Z" fill="#fff4e0" stroke="#7a4e32" stroke-width="3" stroke-linejoin="round"/></g>`;
    return `<svg viewBox="-10 -60 520 168" aria-hidden="true">${s}</svg>`;
  }
  $("how-pic").innerHTML = howPicture();
  function openHow() { if (show) show.finish(); $("how-modal").hidden = false; $("how-modal").querySelector(".card").scrollTop = 0; $("how-close").focus({ preventScroll: true }); }
  function closeHow() { $("how-modal").hidden = true; }
  $("how-btn").onclick = openHow;
  $("how-modal").addEventListener("click", () => { $("how-modal").hidden = true; });   // a tap anywhere closes it
  // the colour-blind marks switch (one setting for the whole arcade, off by default): redraws the garden
  function syncMarks() { $("marks-btn").setAttribute("aria-checked", String(ART.marksOn())); }
  $("marks-btn").addEventListener("click", (ev) => {
    ev.stopPropagation();
    ART.setMarks(!ART.marksOn()); syncMarks(); Sfx.tap();
    $("how-pic").innerHTML = howPicture();
    if (game && !show && !busy) { buildBoard(); if (game.solved) finishedLook(); }
  });
  syncMarks();
  HOUSE_CLOCK.mountSwitch($("how-sws"));   // "Show the clock", one switch for the whole arcade, beside the marks switch

  /* ---------- buttons ---------- */
  function ask(text, yes) {
    $("confirm-text").textContent = text;
    $("confirm-modal").hidden = false;
    $("confirm-yes").onclick = () => { $("confirm-modal").hidden = true; yes(); };
    $("confirm-no").onclick = () => { $("confirm-modal").hidden = true; };
    $("confirm-no").focus();
  }
  $("confirm-modal").addEventListener("click", (ev) => { if (ev.target === $("confirm-modal")) $("confirm-modal").hidden = true; });
  const inProgress = () => game && !game.solved && game.moves.length > 0;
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
    if (inProgress()) ask("Start a new puzzle? This one will be lost.", () => { delete store.games[keyOf()]; newGame(); });
    else { delete store.games[keyOf()]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[keyOf()]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("Every snail has its letter. Tap New for another garden.", 4000); };
  // a tap anywhere around the win card closes it, the same as Admire it (wins.md); a tap on the card does nothing
  $("win-modal").addEventListener("click", (ev) => {
    if (ev.target !== $("win-modal") || performance.now() - cardAt < 400) return;
    $("admire-btn").click();
  });
  const KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (!$("confirm-modal").hidden) $("confirm-no").click();
      else if (!$("win-modal").hidden) $("admire-btn").click();
      else if (!$("how-modal").hidden) closeHow();
      return;
    }
    if (modalOpen()) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); return; }
    const d = KEYS[ev.key] || KEYS[ev.key.toLowerCase && ev.key.toLowerCase()];
    if (d && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); tilt(d); }
  });
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  function syncPickers() {
    document.querySelectorAll("#size-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.size === store.size)));
    document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff)));
  }
  function switchTo(change) { snap(); persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#size-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.size !== store.size || !game) switchTo({ size: b.dataset.size }); }; });
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => { snap(); persist(); });

  // the sky after the rain behind the header (glow-up 2026-12-29): a flat pale sky, far hills along its foot, and
  // cream house clouds only where they touch no button, picker or sign
  function sky(w) {
    const st = document.querySelector(".hs-strip"); if (!st) return "";
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const wr = wrap.getBoundingClientRect(), r = Garden.rng(77);
    const foot = side ? st.getBoundingClientRect().bottom + 10 : Math.max(st.getBoundingClientRect().bottom + 18, wr.top + 4);
    if (foot < 60) return "";
    const hx1 = side ? wr.left + 10 : w + 4;   // sideways the hills stop behind the garden's rim
    const yAt = (x) => foot - 16 + Math.sin(x / 70 + 1.3) * 6 + Math.sin(x / 31) * 2.5;
    let hill = `M-4 ${foot + 30}L-4 ${yAt(-4).toFixed(1)}`; for (let x = 0; x <= hx1; x += 8) hill += `L${x} ${yAt(x).toFixed(1)}`; hill += `L${hx1} ${foot + 30}Z`;
    let out = `<rect width="${w}" height="${(foot + 20).toFixed(0)}" fill="#d9edf0"/><path d="${hill}" fill="#bfdea8" stroke="#7a4e32" stroke-width="2.5" stroke-linejoin="round"/>`;
    const busy = [...document.querySelectorAll(".hf-btn, .hf-plate, .seg, .hs-new, .hs-chip")].map((e) => e.getBoundingClientRect()).filter((b) => b.width);
    const free = (x, y, cw, ch) => x > 2 && x + cw < w - 2 && y > 2 && y + ch < foot - 18 && busy.every((b) => x + cw + 6 < b.left || x - 6 > b.right || y + ch + 5 < b.top || y - 5 > b.bottom);
    // two cloud shapes, the first try big, then smaller ones
    const CL = ["M-30 0Q-30 -14 -14 -13Q-6 -28 10 -20Q30 -20 30 0Z", "M-31 0Q-33 -11 -21 -12Q-17 -24 -4 -21Q4 -30 16 -21Q31 -22 30 0Z"];
    let n = 0;
    for (let k = 0; k < 260 && n < Math.max(3, Math.round(w / 200)); k++) {
      const cw = (n === 0 && k < 120 ? 66 + r() * 24 : 30 + r() * 26), ch = cw * 32 / 66, x = r() * (w - cw), y = 4 + r() * Math.max(1, foot - 26 - ch);
      if (!free(x, y, cw, ch)) continue;
      busy.push({ left: x - 16, right: x + cw + 16, top: y - 8, bottom: y + ch + 8 }); n++;
      out += `<svg x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${cw.toFixed(0)}" height="${ch.toFixed(0)}" viewBox="-33 -30 66 32"><path d="${CL[n % 2]}" fill="#fffaf3" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
    }
    return out;
  }

  // the garden beyond the planter, in the spare space under the garden (upright) or under the buttons (sideways)
  function scene(w, h) {
    if (!geo) return "";
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const wr = wrap.getBoundingClientRect(), pad = $("tilt-pad").getBoundingClientRect(), tools = document.querySelector(".tools").getBoundingClientRect();
    let x0 = 0, x1 = w, y0, y1;
    if (side) { y0 = tools.bottom + 6; y1 = h - 4; if (wr.left < 160) return ""; }   // the lawn runs on behind the garden
    else { y0 = wr.bottom + 4; y1 = pad.top - 2; }
    const band = y1 - y0;
    if (band < 44 || x1 - x0 < 160) return "";
    return ART.meadow(x0, y0, x1 - x0, band, h);
  }

  /* ---------- the wall: a damp garden lawn with fallen leaves and a few raindrops ---------- */
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall"), r = Garden.rng(5151);
    let s = `<rect width="${w}" height="${h}" fill="#cfe5c0"/>`;
    for (let i = 0; i < Math.ceil((w * h) / 90000) + 3; i++) {
      const x = r() * w, y = r() * h, rr = 60 + r() * 90;
      s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rr.toFixed(0)}" ry="${(rr * 0.7).toFixed(0)}" fill="${i % 2 ? "#c7e0b6" : "#d5e9c8"}"/>`;
    }
    const n = Math.ceil((w * h) / 9000);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, t = r();
      if (t < 0.4) s += ART.leaf(x, y, r() * 180, ART.WALL_LEAVES[Math.floor(r() * 4)], 0.8 + r() * 0.4, "#a9a372");   // solid, softly coloured (no see-through)
      else if (t < 0.7) s += `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(0.55)" d="M0-10C4 -4.5 7.5-0.5 7.5 3.2A7.5 7.5 0 0 1-7.5 3.2C-7.5-0.5-4-4.5 0-10Z" fill="#b9d8e6"/>`;
      else s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.4 + t * 1.4).toFixed(2)}" fill="#b6d3a4"/>`;
    }
    s += sky(w) + scene(w, h);
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = s;
  }
  drawWall();
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBoard);

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.games = {}; store.next = {};
    if (Garden.SIZES[Q.get("size")]) store.size = Q.get("size");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = Garden.generate(store.size, store.diff, +(Q.get("seed") || 4242));
    const g = freshGame(p);
    if (DEMO === "mid") {
      // a few tilts along a shortest way home, two from the end
      const way = Garden.solver(p).way(p.start);
      way.slice(0, Math.max(0, way.length - (+Q.get("left") || 2))).forEach((d) => { g.pos = Garden.tilt(p, g.pos, d); g.moves.push(d); });
    }
    startGame(g);
    if (DEMO === "solved") setTimeout(() => window.__snail.solveIt(true), 0);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  // test hooks (the smoke robot, the checker and the console)
  window.__snail = {
    get game() { return game; }, store, tilt, undo, hint, restart,
    // play a shortest way home, one tilt at a time (or all at once with instant)
    solveIt(instant) {
      if (!game || game.solved) return 0;
      const way = solver().way(game.pos);
      if (instant) {
        way.forEach((d) => { game.pos = Garden.tilt(game.puzzle, game.pos, d); game.moves.push(d); });
        placeSnails(game.pos.map((c) => geo.at(c))); markHomes(false);
        record(); win(); if (show) show.finish();
        return 1;
      }
      way.forEach((d, k) => setTimeout(() => tilt(d), k * 750));
      return 1;
    },
    demoWin() {
      if (!game || game.solved) return 0;
      // all but the last tilt at once, then the last one for real, so the show plays as it does in a game
      const way = solver().way(game.pos);
      way.slice(0, -1).forEach((d) => { game.pos = Garden.tilt(game.puzzle, game.pos, d); game.moves.push(d); });
      placeSnails(game.pos.map((c) => geo.at(c))); homeWas = []; markHomes(false);
      tilt(way[way.length - 1]);
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
