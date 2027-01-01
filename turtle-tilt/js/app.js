/* Turtle Tilt (it was Snail Mail until 2027-01-01): the garden, tilting, saving, hints and the win show (every turtle wiggles on its
 * pool, ripples link the pools along the channels, petals drift, then the turtles bloom together under a shower of petals). */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "turtle-tilt-v1", OLD_STORE = "snail-mail-v1";   // the game was Snail Mail: the first visit carries that save over
  const $ = (id) => document.getElementById(id);
  const board = $("board"), wrap = $("board-wrap");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const { U } = ART;
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  const WORD = { up: "up", down: "down", left: "left", right: "right" };

  /* ---------- saved data ---------- */
  function loadStore() {
    try {
      let raw = localStorage.getItem(STORE);
      if (raw === null) { raw = localStorage.getItem(OLD_STORE); if (raw !== null && !DEMO) localStorage.setItem(STORE, raw); }   // migrate the Snail Mail save
      return JSON.parse(raw) || {};
    } catch (e) { return {}; }
  }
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
    worker = new Worker("js/worker.js?v=7");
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
    tip("Filling a new pond garden...");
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
    else tip(game.moves.length ? "" : "Swipe the garden, or tap an arrow, to tilt it. Every turtle slides at once.", 6000);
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
    let chan = "";   // the water channels between the stones, as thin strips: the win's ripples are clipped to them
    for (let gx = 0; gx <= p.w; gx++) chan += `<rect x="${gx * ART.U - 6}" y="0" width="12" height="${p.h * ART.U}"/>`;
    for (let gy = 0; gy <= p.h; gy++) chan += `<rect x="0" y="${gy * ART.U - 6}" width="${p.w * ART.U}" height="12"/>`;
    board.innerHTML = `<defs><clipPath id="tt-chan">${chan}</clipPath></defs>`;
    layers = {};
    layers.ground = el("g", { class: "ground" }, board);
    layers.ground.innerHTML = ART.ground(p);
    layers.mats = el("g", { class: "mats" }, board);
    layers.trail = el("g", { class: "trails" }, board);
    layers.things = el("g", { class: "things" }, board);
    layers.boxes = el("g", { class: "boxes" }, board);
    layers.winfx = el("g", { class: "win-fx" }, board);   // the win's glows, ripples and petals: over the pools, under every turtle (never over a face)
    layers.snails = el("g", { class: "snails" }, board);
    layers.fx = el("g", { class: "fx" }, board);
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
    HOUSE_STATUS.chip($("prog"), [["Tilts", game.moves.length]]);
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
  // Every turtle gives a happy wiggle on its pool in turn (its lotus opens wider, its pool glows and ripples in its own colour),
  // the ripples spread along the water channels linking the pools while petals drift on them and the jungle sways, then all the
  // turtles bloom together and a shower of petals in the four flower colours falls over the garden. 1.2 s of grace, then a
  // tap skips to the end.
  let pending = null, cardAt = 0;
  function record() {
    game.solved = true;
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0, perfect: 0 });
    const n = game.moves.length, perfect = n <= game.puzzle.best;
    s.solved++; if (perfect) s.perfect++;
    const prevBest = store.bestTimes[game.key] > 0 ? store.bestTimes[game.key] : null;   // for the card's New best time! line
    game.t = clock.stop();
    if (game.t > 0 && !(store.bestTimes[game.key] <= game.t)) store.bestTimes[game.key] = game.t;
    clock.best = store.bestTimes[game.key] || null;
    persist();
    pending = { n, perfect, prev: prevBest };
    updateStatus();
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    show.rafs.forEach(cancelAnimationFrame);
    document.removeEventListener("pointerdown", show.skip, true);
    document.removeEventListener("keydown", show.skip, true);
    if (show.chip) show.chip.remove();
    document.getElementById("page-wall").classList.remove("breeze");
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
  const clearSnailClasses = () => game.pos.forEach((c, i) => { const n = snailEl(i); if (n) n.querySelector(".sn-in").classList.remove("hop", "squish", "sway", "jig", "lift"); });
  function finishedLook() {
    stopShow();
    layers.top.innerHTML = ""; layers.winfx.innerHTML = ""; layers.fx.innerHTML = "";
    clearSnailClasses();
    homeWas = [];
    markHomes(false);
    game.puzzle.homes.forEach((c, i) => { const b = layers.boxes.querySelector(`.box[data-i="${i}"]`); if (b) b.innerHTML = ART.mailbox(i, 1, true); });
    updateStatus();
  }

  // the win show's pieces (all CSS transforms and opacity on a few nodes; nothing is rebuilt while it plays)
  const PETAL = (s) => `M0 ${-s}C${f2(s * 0.62)} ${f2(-s * 0.6)} ${f2(s * 0.62)} ${f2(s * 0.5)} 0 ${s}C${f2(-s * 0.62)} ${f2(s * 0.5)} ${f2(-s * 0.62)} ${f2(-s * 0.6)} 0 ${-s}Z`;
  const f2 = (n) => Math.round(n * 100) / 100;
  function winGlow(i, big) {   // the home pool lights up in its own colour
    const S = ART.TURTLES[i % ART.TURTLES.length], [x, y] = geo.at(game.puzzle.homes[i]);
    const g = el("g", { transform: `translate(${x} ${y})` }, layers.winfx);
    g.innerHTML = `<rect class="w-halo${big ? " big" : ""}" x="-46.5" y="-46.5" width="93" height="93" rx="19" fill="${S.rim}" stroke="${S.tip}" stroke-width="3"/>`;
  }
  function winRings(chan, i, n, delay) {   // rings in the turtle's colour spreading along the channels
    const S = ART.TURTLES[i % ART.TURTLES.length], [x, y] = geo.at(game.puzzle.homes[i]);
    let s = "";
    for (let k = 0; k < n; k++) s += `<circle class="w-ring" style="animation-delay:${(delay + k * 0.45).toFixed(2)}s" cx="${x}" cy="${y}" r="46" fill="none" stroke="${S.rim}" stroke-width="5" vector-effect="non-scaling-stroke"/>`;
    chan.insertAdjacentHTML("beforeend", s);
  }
  function drifters(chan, rnd) {   // lotus petals floating along the channels
    const p = game.puzzle, U = ART.U, n = Math.min(16, 6 + p.w * p.h), T = ART.TURTLES;
    let s = "";
    for (let k = 0; k < n; k++) {
      const vert = rnd() < 0.5, line = Math.floor(rnd() * ((vert ? p.w : p.h) + 1)), along = 20 + rnd() * ((vert ? p.h : p.w) * U - 40);
      const x = vert ? line * U : along, y = vert ? along : line * U, sz = 7 + rnd() * 4, S = T[k % T.length], run = (vert ? "" : "-") + (34 + rnd() * 20).toFixed(0);
      s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path class="w-drift" style="--dx:${vert ? 0 : run}px;--dy:${vert ? run : 0}px;--r:${((rnd() - 0.5) * 160).toFixed(0)}deg;animation-delay:${(-rnd() * 4.5).toFixed(2)}s" d="${PETAL(sz)}" fill="${S.petal}" stroke="${ART.O}" stroke-width="2" stroke-linejoin="round"/></g>`;
    }
    chan.insertAdjacentHTML("beforeend", s);
  }
  function petalShower(rnd) {   // the finale: petals in the four flower colours fall over the garden
    const p = game.puzzle, U = ART.U, M = ART.M, W = p.w * U, H = p.h * U, T = ART.TURTLES, n = Math.min(48, 26 + p.w * 3), g = el("g", { class: "w-shower" }, layers.winfx);
    let s = "";
    for (let k = 0; k < n; k++) {
      const x = -M + 8 + rnd() * (W + 2 * M - 16), sz = 11 + rnd() * 7, S = T[k % T.length], fall = H + 2 * M + 30;
      s += `<g transform="translate(${x.toFixed(1)} ${-M - 14})"><path class="w-petal" style="--fall:${fall}px;--sx:${((rnd() - 0.5) * 70).toFixed(0)}px;--r:${((rnd() - 0.5) * 300).toFixed(0)}deg;animation-duration:${(2.6 + rnd() * 1.2).toFixed(2)}s;animation-delay:${(rnd() * 1.3).toFixed(2)}s" d="${PETAL(sz)}" fill="${S.petal}" stroke="${ART.O}" stroke-width="2" stroke-linejoin="round"/></g>`;
    }
    g.innerHTML = s;
  }

  function win() {
    if (!game || !pending) return;
    const { n, prev } = pending; pending = null;
    stopShow(); Sfx.stopWin(); pointDir(null); tip("");
    fillWinCard(n, prev);
    const toCard = () => { stopShow(); if (game && game.solved) { finishedLook(); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { finishedLook(); setTimeout(toCard, 900); return; }

    const p = game.puzzle, k = p.homes.length, rnd = ART.rngOf((p.seed | 0) + 5);
    // the same length at every size: more turtles go a little faster
    const step = Math.min(0.5, 1.8 / k), wig = [...Array(k).keys()].map((i) => 0.3 + i * step);
    const link = wig[k - 1] + 0.9, drift = link + 0.5, bloom = drift + 2.4, end = bloom + 3.2;
    const plan = { wig, link, drift, bloom, end };
    Sfx.win(plan);
    const timers = [], rafs = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    const inner = (i) => snailEl(i).querySelector(".sn-in");
    const chan = el("g", { class: "w-chan", "clip-path": "url(#tt-chan)" }, layers.winfx);
    // 1. each turtle wiggles on its pool in turn: its lotus opens wider, the pool glows and ripples in its colour
    wig.forEach((t, i) => at(t, () => {
      const c = inner(i); c.classList.remove("hop", "squish", "jig"); void c.getBoundingClientRect(); c.classList.add("jig");
      winGlow(i, false); winRings(chan, i, 1, 0);
    }));
    // 2. the ripples spread out along the channels, linking the pools
    at(link, () => {
      let m = ""; for (let gx = 0; gx <= p.w; gx++) m += `M${gx * ART.U} 0V${p.h * ART.U}`; for (let gy = 0; gy <= p.h; gy++) m += `M0 ${gy * ART.U}H${p.w * ART.U}`;
      chan.insertAdjacentHTML("afterbegin", `<path class="w-link" d="${m}" fill="none" stroke="#e6fbf5" stroke-width="9" stroke-linecap="round"/>`);
      for (let i = 0; i < k; i++) winRings(chan, i, 2, i * 0.12);
    });
    // 3. petals drift on the channels and the jungle sways a little more
    at(drift, () => { drifters(chan, rnd); document.getElementById("page-wall").classList.add("breeze"); });
    // 4. the finale: every turtle lifts together, every pool blooms, and a shower of petals falls over the garden
    at(bloom, () => {
      for (let i = 0; i < k; i++) { const c = inner(i); c.classList.remove("jig"); void c.getBoundingClientRect(); c.classList.add("lift"); winGlow(i, true); winRings(chan, i, 1, 0); }
      petalShower(rnd);
    });
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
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
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  // no stars or par here (2026-12-30, Jaime: more fun to just play and experiment): a plain done check and the count
  function fillWinCard(n, prev) {
    const hints = game.hints | 0;
    HOUSE_CLOCK.bestLine($("win-best-t"), game.t, prev);
    $("win-thumb").innerHTML = ART.thumb();
    $("win-info").textContent = `Solved in ${n} ${n === 1 ? "tilt" : "tilts"}` + (hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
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
    for (let x = 1; x < 5; x++) s += `<path d="M${x * 100} 6V94" stroke="#566b5a" stroke-width="2.4"/>`;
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
  $("new-btn").onclick = () => { delete store.games[keyOf()]; newGame(); };   // New acts at once, with no "are you sure" (house rule)
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[keyOf()]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("Every turtle is home. Tap New for another garden.", 4000); };
  // a tap anywhere around the win card closes it, the same as Admire it (wins.md); a tap on the card does nothing
  $("win-modal").addEventListener("click", (ev) => {
    if (ev.target !== $("win-modal") || performance.now() - cardAt < 400) return;
    $("admire-btn").click();
  });
  const KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (!$("win-modal").hidden) $("admire-btn").click();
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

  /* ---------- the jungle round the garden: baked pictures, placed and scaled (js/jungle.js, img/jg-*.webp) ----------
   * The top band (behind the header) and the bottom band (under the garden) are pictures, not live drawings, so the page stays
   * light: only a few big palms and the two hanging pothos sway, each a flat picture turned by the browser's compositor, and
   * four leaves drift down. Nothing here ever moves over the pieces. */
  const JG = window.JUNGLE;
  const jgRoots = {};
  function jgEl(tag, cls, css, parent, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; if (html) e.innerHTML = html; parent.appendChild(e); return e; }
  const jgImg = (file, x, y, w, h, parent) => { const e = jgEl("img", "jg-img", `left:${x}px;top:${y}px;width:${w}px;height:${h}px`, parent); e.alt = ""; e.decoding = "async"; e.draggable = false; e.src = file; return e; };
  function jgSprite(sp, parent) {
    const c = sp.c, at = JG.atlas;
    return jgEl("i", "jg-sp amb-sway", `left:${(sp.cx + c.dx).toFixed(1)}px;top:${(sp.y + c.dy).toFixed(1)}px;width:${c.w}px;height:${c.h}px;background-size:${at[1]}px ${at[2]}px;background-position:${-c.ax / JG.S}px ${-c.ay / JG.S}px;transform-origin:${(-c.dx).toFixed(1)}px ${(-c.dy).toFixed(1)}px;animation-delay:${sp.d}s`, parent);
  }
  // one band (kind "roof" or "mead") at design scale: variant v, copies 2m+1 wide (every other copy mirrored), rebuilt only when that changes
  function jgBuild(kind, v, m) {
    const root = jgRoots[kind] || (jgRoots[kind] = jgEl("div", "jg-root", "", $("page-wall"))), B = JG[v], W = B.W;
    root.innerHTML = "";
    for (let i = -m; i <= m; i++) {
      const c = jgEl("div", "jg-c", `left:${i * W}px;width:${W}px;${i & 1 ? "transform:scaleX(-1);" : ""}`, root);
      if (kind === "roof") {
        jgImg(B.roofBg, 0, 0, W, JG.roof.H, c);
        B.roofSp.filter((sp) => sp.y >= 0).forEach((sp) => jgSprite(sp, c));
        jgImg(B.roofFront, 0, 0, W, JG.roof.H, c);
        B.roofSp.filter((sp) => sp.y < 0).forEach((sp) => jgSprite(sp, c));
        B.leaves.forEach((l) => jgEl("span", "jg-leaf amb-leaf", `left:${l.x - 14}px;top:${l.y - 9}px;--dx:${l.dx}px;--dy:${l.dy}px;animation-duration:${l.dur}s;animation-delay:${l.del}s`, c, `<svg viewBox="-14 -9 28 18" width="28" height="18">${ART.leaf(0, 0, l.rot, l.c, 0.85, "#7a4e32")}</svg>`));
      } else {
        jgImg(B.meadBg, 0, 0, W, JG.mead.B + 6, c);
        B.meadSp.forEach((sp) => jgSprite(sp, c));
        jgEl("div", "jg-floor", `left:0;top:${JG.mead.B}px;width:${W}px`, c);
        jgImg(B.meadFront, 0, -JG.mead.above, W, JG.mead.B + JG.mead.below + JG.mead.above, c);
      }
    }
    root.dataset.key = `${v}|${m}`;
    return root;
  }
  // put a band on screen: scale s, its plants' foot line at y (screen px), centred; or hide it (s = 0)
  function jgPlace(kind, s, footY, designFoot, designW) {
    let root = jgRoots[kind];
    if (!s || !JG) { if (root) root.hidden = true; return; }
    const vw = innerWidth, v = vw / s <= 500 ? "n" : "w", W = JG[v].W, m = Math.max(0, Math.ceil((vw / s - W) / (2 * W)));
    if (!root || root.dataset.key !== `${v}|${m}`) root = jgBuild(kind, v, m);
    root.hidden = false;
    root.style.transform = `translate(${((vw - W * s) / 2).toFixed(1)}px,${(footY - s * designFoot).toFixed(1)}px) scale(${s.toFixed(4)})`;
  }
  const sideLayout = () => matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
  // the top band grows up from behind the garden's far edge; the bottom band from behind its near edge
  function drawWall() {
    const w = innerWidth, h = innerHeight;
    // top
    let foot = 0;
    const st = document.querySelector(".hs-strip");
    if (st) { const side = sideLayout(), wr = wrap.getBoundingClientRect(); foot = side ? st.getBoundingClientRect().bottom + 10 : Math.max(st.getBoundingClientRect().bottom + 18, wr.top + 4); if (foot < 60) foot = 0; }
    jgPlace("roof", foot ? foot / JG.roof.foot : 0, foot + 12, JG.roof.B);
    // bottom
    let band = 0, y0 = 0;
    if (geo) {
      const side = sideLayout(), wr = wrap.getBoundingClientRect(), pad = $("tilt-pad").getBoundingClientRect(), tools = document.querySelector(".tools").getBoundingClientRect();
      let y1;
      if (side) { y0 = tools.bottom + 6; y1 = h - 4; if (wr.left < 160) y1 = 0; } else { y0 = wr.bottom + 4; y1 = pad.top - 2; }
      band = y1 - y0; if (band < 44 || w < 160) band = 0;
    }
    jgPlace("mead", band ? (band + 20) / (JG.mead.band + 20) : 0, y0 + band + 22, JG.mead.B);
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
    if (DEMO === "solved") setTimeout(() => window.__turtle.solveIt(true), 0);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  // test hooks (the smoke robot, the checker and the console)
  window.__turtle = {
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
