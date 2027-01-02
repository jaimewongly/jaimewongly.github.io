/* Shunting Yard: the yard on screen, taps, trips, saving, hints and the win show (the train leaves through the tunnel,
 * then puffs across the countryside to the town station with Baba waving). */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "shunting-yard-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const { P, CAR, ENG, carOffset, f1 } = ART;
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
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
  })("shunting-yard-tips", null);

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "small", diff: "easy", sound: true, games: {}, next: {}, stats: {}, bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  // a damaged save never stops the game: unknown settings go back to the defaults, broken puzzles are dropped
  const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
  {
    if (!Yard.SIZES.includes(store.size)) store.size = "small";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "next", "stats", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.next) { try { if (!Yard.valid(store.next[k])) delete store.next[k]; } catch (e) { delete store.next[k]; } }
    for (const k in store.games) {
      const g = store.games[k];
      let ok = false;
      try { ok = obj(g) && Yard.valid(g.puzzle); } catch (e) { ok = false; }
      if (!ok) { delete store.games[k]; continue; }
      const L = Yard.LAYOUTS[g.puzzle.lay];
      // the moves must replay from the start; any that don't are dropped from there on
      let st = g.puzzle.start; const good = [];
      for (const m of Array.isArray(g.moves) ? g.moves : []) { if (!Yard.validMove(st, L, m)) break; good.push(m.turn ? { s: m.s, turn: true } : { s: m.s, j: m.j }); st = Yard.apply(st, m); }
      g.moves = good; g.hints = g.hints | 0; g.solved = g.solved === true && Yard.solved(st);
      g.t = Math.max(0, +g.t || 0);   // the seconds on the clock so far (consistency pass 2026-12-30)
    }
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; s.perfect = s.perfect | 0; }
    for (const k in store.bestTimes) if (!(store.bestTimes[k] > 0)) delete store.bestTimes[k];
  }
  const keyOf = () => `${store.size}-${store.diff}`;

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, moves, hints, solved }
  let st = null, geo = null, L = null, layers = {}, show = null, finished = false;
  let sel = -1;      // the first selected car on the train (it and every car behind it), or -1
  function persist() { if (game) { if (!game.solved && clock.running) game.t = clock.sec; store.games[game.key] = game; saveStore(); } }
  // the house clock (house-clock.js): TIME and this size + difficulty's BEST; it pauses by itself while the tab is
  // hidden or a pop-up is open, and the seconds are kept with the yard (bests in store.bestTimes["<size>-<diff>"])
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) { game.t = sec; if (sec % 5 === 0) persist(); } } });
  const stateOf = (g) => g.moves.reduce((s, m) => Yard.apply(s, m), g.puzzle.start);

  // the cars of this size and difficulty's latest yard, so the next one can bring in the colours that sat out
  const lastCars = (k) => { const g = game && game.key === k ? game : store.games[k]; return g && g.puzzle ? g.puzzle.cars : null; };
  // the next puzzle for this size and difficulty is made ahead and kept in the save, so New puzzle is instant
  function makeAhead() {
    const k = keyOf();
    if (DEMO || store.next[k]) return;
    setTimeout(() => {
      if (store.next[k] || keyOf() !== k) return;
      try { store.next[k] = Yard.generate(store.size, store.diff, (Math.random() * 2 ** 32) >>> 0, lastCars(k)); saveStore(); } catch (e) { /* made when needed instead */ }
    }, 600);
  }
  function freshGame(p) { return { key: keyOf(), puzzle: p, moves: [], hints: 0, solved: false, t: 0 }; }
  function newGame(seed) {
    const k = keyOf();
    stopAll(); clock.reset(0);
    let p = seed == null ? store.next[k] : null;
    delete store.next[k];
    if (!p || !Yard.valid(p)) p = Yard.generate(store.size, store.diff, seed != null ? seed >>> 0 : (Math.random() * 2 ** 32) >>> 0, seed != null ? null : lastCars(k));
    startGame(freshGame(p));
  }
  function startGame(g) {
    stopAll();
    game = g;
    $("win-modal").hidden = true;
    L = Yard.LAYOUTS[g.puzzle.lay];
    st = stateOf(g);
    sel = -1;
    buildBoard();
    finished = false;
    clock.best = store.bestTimes[game.key] || null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t || 0);
    if (game.solved) finishedLook();
    else tip(game.moves.length || !firstTips.on ? "" : "Tap a siding car: it and the cars in front come out. Tap a train car, then a siding, to leave cars.");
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
  let vehicles = {};   // car number -> { g, inner }, plus "eng"
  function buildBoard() {
    geo = ART.geometry(L);
    board.setAttribute("viewBox", `0 0 ${ART.W} ${geo.H}`);
    board.innerHTML = `<defs><clipPath id="sy-clip"><rect x="0" y="0" width="${ART.W}" height="${geo.H}" rx="14"/></clipPath></defs>`;
    const root = el("g", { "clip-path": "url(#sy-clip)" }, board);
    layers = { root };
    layers.yard = el("g", { class: "yard" }, root);
    layers.ground = el("g", { class: "ground" }, layers.yard);
    const gr = ART.yardGround(geo), base = el("g", { class: "base" }, layers.ground), lay = game.puzzle.lay;
    base.innerHTML = gr;
    ART.bakeGround(lay, gr, (url) => { if (base.isConnected) base.innerHTML = `<image href="${url}" x="0" y="0" width="${ART.W}" height="${geo.H}"/>`; });
    el("g", { class: "marks" }, layers.ground).innerHTML = ART.yardMarks(geo);
    layers.hi = el("g", { class: "hi" }, layers.yard);
    layers.tt = el("g", { class: "tt" }, layers.yard);
    layers.cars = el("g", { class: "cars" }, layers.yard);
    layers.steam = el("g", { class: "steam" }, layers.yard);
    layers.front = el("g", { class: "front" }, layers.yard);
    layers.front.innerHTML = ART.tunnel(true) + ART.signal(false);
    layers.ui = el("g", { class: "ui" }, layers.yard);
    layers.country = el("g", { class: "country", opacity: 0, style: "display:none" }, root);
    // the turntable's bridge (it turns, carrying the cars on it) and its button
    const tsd = geo.sidings.find((s) => s.isTT);
    if (tsd) {
      layers.bridge = el("g", { class: "bridge", transform: `translate(${tsd.pit.x} ${tsd.pit.y})` }, layers.tt);
      layers.bridge.innerHTML = ART.bridge();
      const b = el("g", { class: "turn-btn", transform: `translate(${geo.btn.x} ${geo.btn.y})`, role: "button", "aria-label": "Turn the turntable" }, layers.ui);
      b.innerHTML = `<circle r="27" fill="transparent"/>` + ART.turnButton();
    }
    // the border on top
    el("rect", { x: 1, y: 1, width: ART.W - 2, height: geo.H - 2, rx: 14, fill: "none", stroke: "#7a4e32", "stroke-width": 3 }, board);
    // the vehicles
    vehicles = {};
    layers.cars.innerHTML = "";
    const mk = (k, body, top) => {
      const g = el("g", { class: k === "eng" ? "veh eng" : "veh car", "data-c": k }, layers.cars);
      if (k !== "eng") el("rect", { class: "shadow", x: -33, y: -16, width: 76, height: 44, rx: 6, fill: "#7a4e32" }, g);
      const sel = el("g", { class: "lift" }, g);
      sel.innerHTML = body;
      const up = el("g", { class: "upright" }, sel);
      up.innerHTML = top;
      vehicles[k] = { g, lift: sel, up };
    };
    game.puzzle.cars.forEach((ci, k) => mk(k, ART.car(ci), ART.carMark(ci)));
    mk("eng", ART.engine(), ART.babaHead());
    layoutRest();
    drawBoardSign();
    if (typeof fitBoard === "function") fitBoard();
  }
  // put every vehicle where the state says: the train waiting clear of the switches, the cars in their sidings
  const restEngine = () => geo.home;
  function place(k, route, s, extra = 0) {
    const v = vehicles[k]; if (!v) return;
    const p = route.at(s), a = (p.a * 180) / Math.PI + extra;
    v.g.setAttribute("transform", `translate(${f1(p.x)} ${f1(p.y)}) rotate(${f1(a)})`);
    if (k !== "eng") v.g.style.setProperty("--a", f1(-a) + "deg");   // the cargo stays right way up
    v.up.setAttribute("transform", (k === "eng" ? `translate(${ART.CAB_X} 0) ` : "") + `rotate(${f1(-a)})`);
    v.at = { x: p.x, y: p.y, a };
  }
  function placeTrain(route, e, cars) {
    place("eng", route, e);
    cars.forEach((c, k) => place(c, route, e + carOffset(k)));
  }
  function placeSiding(i, cars) {
    const sd = geo.sidings[i];
    cars.forEach((c, k) => place(c, sd.route, sd.slot(cars.length - 1 - k)));
  }
  function layoutRest() {
    placeTrain(geo.sidings[0].route, restEngine(st[0].length), st[0]);
    st.slice(1).forEach((cars, i) => placeSiding(i, cars));
    if (layers.bridge) { const tsd = geo.sidings.find((s) => s.isTT); layers.bridge.setAttribute("transform", `translate(${tsd.pit.x} ${tsd.pit.y})`); }
    markSel();
  }

  /* ---------- the station board: the order the train must leave in ---------- */
  function drawBoardSign() {
    const p = game.puzzle;
    $("order").innerHTML = `<span class="ord-eng">${ART.boardEngine()}</span>` + p.cars.map((ci, k) => `<span class="ord" data-k="${k}">${ART.badge(ci)}<b>${k + 1}</b></span>`).join("");
    $("order").setAttribute("aria-label", "Leaving for town in this order: " + p.cars.map((ci) => ART.look(ci).name + (ART.marksOn() ? " " + ART.look(ci).mark : "")).join(", "));
    lightBoard();
  }
  // a lamp lights over each place on the board the train already has right, counted from the engine
  function lightBoard() {
    let k = 0; while (k < st[0].length && st[0][k] === k) k++;
    $("order").querySelectorAll(".ord").forEach((o) => o.classList.toggle("on", +o.dataset.k < k));
  }

  /* ---------- trips ---------- */
  let anim = null;
  const easeIO = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  function tween(dur, fn, ease = easeIO) {
    return new Promise((ok) => {
      if (dur <= 0) { fn(1); ok(); return; }
      const t0 = performance.now(), a = anim;
      const f = (now) => {
        if (anim !== a) return ok();
        const x = Math.min(1, (now - t0) / dur);
        fn(ease(x));
        if (x < 1) a.raf = requestAnimationFrame(f); else ok();
      };
      a.raf = requestAnimationFrame(f);
    });
  }
  const wait = (ms) => new Promise((ok) => { const a = anim; const t = setTimeout(ok, ms); if (a) a.timers.push(t); });
  // finish any trip at once (a new tap never waits for the engine)
  function snap() {
    if (!anim) return;
    const a = anim; anim = null;
    cancelAnimationFrame(a.raf); a.timers.forEach(clearTimeout);
    Sfx.stopChuff();
    layoutRest();
    if (a.after) a.after();
  }
  // steam: a puff from the chimney now and then while the engine moves
  function puffAt(x, y, big) {
    if (reduceMotion()) return;
    const g = el("g", { class: "puff", transform: `translate(${f1(x)} ${f1(y)})` }, layers.steam);
    g.innerHTML = ART.puff(big ? 5.5 : 4);
    setTimeout(() => g.remove(), 1300);
  }
  function chimney() { const v = vehicles.eng.at; if (!v) return [0, 0]; const a = (v.a * Math.PI) / 180; return [v.x - Math.cos(a) * 35, v.y - Math.sin(a) * 35 - 6]; }
  // drive the engine from e0 to e1 on a route, its train in tow, chuffing
  function drive(route, e0, e1, cars, speed = 1.05) {
    const dist = Math.abs(e1 - e0), dur = reduceMotion() ? 80 : Math.max(420, 380 + dist / speed);
    let last = 0;
    Sfx.chuff(dur / 1000);
    return tween(dur, (x) => {
      placeTrain(route, e0 + (e1 - e0) * x, cars);
      const now = performance.now();
      if (now - last > 260) { last = now; const [px, py] = chimney(); puffAt(px, py); }
    });
  }
  function setSwitches(i) {
    const prev = setSwitches.was == null ? 0 : setSwitches.was;
    setSwitches.was = i;
    if (prev !== i) Sfx.points();
  }
  // one trip: in to the siding until the train touches its cars (or the buffer), couple, then out again with j cars
  async function trip(m) {
    const sd = geo.sidings[m.s], T = st[0], S = st[m.s + 1], C = T.concat(S);
    const e0 = restEngine(T.length), e1 = sd.route.len - 3 - CAR / 2 - carOffset(C.length - 1);
    st = Yard.apply(st, m);   // the state moves on now; the trip only shows it (a tap mid-trip jumps to the end)
    setSwitches(m.s);
    anim = { raf: 0, timers: [], after: null };
    const a = anim;
    await wait(reduceMotion() ? 0 : 140);
    if (anim !== a) return;
    await drive(sd.route, e0, e1, T);
    if (anim !== a) return;
    Sfx.clank(); bump(C.slice(T.length).concat(T.slice(m.j)));
    await wait(reduceMotion() ? 40 : 220);
    if (anim !== a) return;
    if (m.j < T.length) Sfx.uncouple();
    const keep = C.slice(0, m.j);
    await drive(sd.route, e1, restEngine(keep.length), keep);
    if (anim !== a) return;
    anim = null; Sfx.stopChuff();
    layoutRest();
    if (a.after) a.after();
  }
  // a little shove when cars couple
  function bump(cars) {
    if (reduceMotion()) return;
    cars.forEach((c) => { const v = vehicles[c]; if (!v) return; v.lift.classList.remove("bump"); void v.lift.getBoundingClientRect(); v.lift.classList.add("bump"); });
  }
  // the turntable turns half way round, the bridge and its cars with it
  async function turnTable(m) {
    const sd = geo.sidings[m.s], cars = st[m.s + 1], pit = sd.pit;
    anim = { raf: 0, timers: [], after: null };
    const a = anim;
    st = Yard.apply(st, m);
    Sfx.turn();
    const home = cars.map((c) => vehicles[c].at);
    await tween(reduceMotion() ? 0 : 1300, (x) => {
      const deg = 180 * x, r = (deg * Math.PI) / 180;
      layers.bridge.setAttribute("transform", `translate(${pit.x} ${pit.y}) rotate(${f1(deg)})`);
      cars.forEach((c, k) => {
        const h = home[k], dx = h.x - pit.x, dy = h.y - pit.y;
        const X = pit.x + dx * Math.cos(r) - dy * Math.sin(r), Y = pit.y + dx * Math.sin(r) + dy * Math.cos(r), A = h.a + deg;
        const v = vehicles[c];
        v.g.setAttribute("transform", `translate(${f1(X)} ${f1(Y)}) rotate(${f1(A)})`);
        v.up.setAttribute("transform", `rotate(${f1(-A)})`);
      });
    });
    if (anim !== a) return;
    anim = null;
    Sfx.clunk();
    layoutRest();
    if (a.after) a.after();
  }
  function play(m, opts = {}) {
    if (!game || game.solved || show) return;
    snap();
    clearHint();
    sel = -1;
    if (!opts.undo) game.moves.push(m);
    persist();
    updateStatus();
    tip("");
    (m.turn ? turnTable(m) : trip(m));
    anim.after = afterMove;
  }
  function afterMove() {
    markSel(); lightBoard();
    if (Yard.solved(st) && !game.solved) { record(); setTimeout(win, 250); }
  }
  // undo: the engine makes the trip that puts things back (or the turntable turns back)
  function undo() {
    if (!game || game.solved || show || !game.moves.length) return;
    snap();
    const m = game.moves.pop(), prev = stateOf(game);
    Sfx.undo();
    if (m.turn) { play(m, { undo: true }); return; }
    play({ s: m.s, j: prev[0].length }, { undo: true });
  }
  function restart() {
    if (!game || game.solved || show || !game.moves.length) return;
    snap(); clearHint();
    game.moves = []; st = stateOf(game); sel = -1;
    Sfx.undo();
    layers.cars.classList.remove("fade-in"); void layers.cars.getBoundingClientRect(); layers.cars.classList.add("fade-in");
    layoutRest(); lightBoard();
    tip("Back to the start.", 2500); updateStatus(); persist();
  }

  /* ---------- taps ---------- */
  function svgPoint(ev) {
    const m = board.getScreenCTM(); if (!m) return null;
    const pt = board.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    return pt.matrixTransform(m.inverse());
  }
  // which thing a point is on: the turn button, a car on the train, the engine, or a siding (and which of its cars)
  function hitTest(q) {
    const tb = layers.ui.querySelector(".turn-btn");
    if (tb && Math.hypot(q.x - geo.btn.x, q.y - geo.btn.y) < 27) return { turn: geo.sidings.find((s) => s.isTT).i };
    const inCar = (k, rx, ry) => {
      const v = vehicles[k] && vehicles[k].at; if (!v) return false;
      const a = (-v.a * Math.PI) / 180, dx = q.x - v.x, dy = q.y - v.y;
      const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
      return Math.abs(lx) <= rx && Math.abs(ly) <= ry;
    };
    for (let k = st[0].length - 1; k >= 0; k--) if (inCar(st[0][k], 41, 28)) return { train: k };
    if (inCar("eng", 52, 32)) return { engine: true };
    for (const sd of geo.sidings) {
      const S = st[sd.i + 1];
      for (let k = 0; k < S.length; k++) if (inCar(S[k], 41, 32)) return { siding: sd.i, car: k };
      if (sd.isTT) { if (Math.hypot(q.x - sd.pit.x, q.y - sd.pit.y) < sd.pit.r + 4) return { siding: sd.i, car: -1 }; continue; }
      if (Math.abs(q.x - sd.x) < 33 && q.y > 62 && q.y < sd.end + 30) return { siding: sd.i, car: -1 };
    }
    return null;
  }
  board.addEventListener("click", (ev) => {
    if (!game || show || game.solved || finished) return;
    const q = svgPoint(ev); if (!q) return;
    // a car tapped while the train is still rolling is the car under the finger, not whatever is there once it stops
    const live = anim ? hitTest(q) : null;
    snap();
    const h = live && (live.train != null || live.car >= 0) ? live : hitTest(q);
    if (!h) { if (sel >= 0) { sel = -1; markSel(); Sfx.tap(); } return; }
    if (h.turn != null) {
      const S = st[h.turn + 1];
      if (S.length < 2) { tip("The turntable turns two cars around. Leave two cars on it first.", 3800); Sfx.nope(); return; }
      play({ s: h.turn, turn: true }); return;
    }
    if (h.train != null) {
      if (sel === h.train) { sel = -1; markSel(); Sfx.tap(); tip(""); return; }
      sel = h.train; markSel(); Sfx.pick();
      const n = st[0].length - sel;
      tip(`${n === 1 ? "That car is" : `Those ${n} cars are`} ready to drop. Tap a siding to leave ${n === 1 ? "it" : "them"} there.`, 0);
      return;
    }
    if (h.engine) { if (sel >= 0) { sel = -1; markSel(); } tip(st[0].length ? "Tap a car on the train to choose what to leave behind." : "Tap a car in a siding and Baba fetches it.", 3500); Sfx.tap(); return; }
    if (h.siding != null) {
      const i = h.siding, S = st[i + 1], cap = L.caps[i];
      if (sel >= 0) {
        const n = st[0].length - sel;
        if (S.length + n > cap) {
          const room = cap - S.length;
          tip(room ? `Siding ${i + 1} only has room for ${room} more car${room === 1 ? "" : "s"}.` : `Siding ${i + 1} is full.`, 3200); Sfx.nope(); shake(i); return;
        }
        play({ s: i, j: sel }); return;
      }
      if (h.car < 0) {
        tip(S.length ? `Tap a car to fetch it, with the car${S.length > 1 ? "s" : ""} in front of it.` : st[0].length ? "Tap a car on the train first, then this siding, to leave it here." : "This siding is empty.", 3500);
        Sfx.tap(); return;
      }
      play({ s: i, j: st[0].length + h.car + 1 }); return;
    }
  });
  /* ---------- drag and drop (added on top of tapping; a tap is still a tap) ---------- */
  // Press a train car and drag: the cars ride above the finger as a ghost, the siding under it lights green when the
  // move is legal, and letting go there runs the same move as tapping it. Press a car already in the selection and the
  // whole selection goes; press an unselected car and it picks what a tap would (that car and every car behind it).
  let drag = null;
  const DRAG_SLOP = 6;
  // pulling cars out of a siding: there is one move, to fetch that car and the ones in front of it, and the train is where it lands
  function nearTrain(q) { return st[0].concat("eng").some((c) => { const v = vehicles[c] && vehicles[c].at; return v && Math.hypot(q.x - v.x, q.y - v.y) < 62; }); }
  function dragTarget(q, d) {   // the siding under the finger and whether the cars fit
    if (d && d.fetch) return { fetch: true, ok: nearTrain(q) };
    const h = hitTest(q);
    if (!h || h.siding == null) return null;
    const n = st[0].length - sel;
    return { i: h.siding, ok: st[h.siding + 1].length + n <= L.caps[h.siding] };
  }
  function dragLight(t) {
    layers.ground.querySelectorAll(".bay.drop").forEach((b) => b.classList.remove("drop"));
    layers.cars.querySelectorAll(".veh.drop").forEach((b) => b.classList.remove("drop"));
    if (layers.bridge) layers.bridge.classList.remove("drop");
    if (t && t.fetch) { if (t.ok) st[0].concat("eng").forEach((c) => vehicles[c].g.classList.add("drop")); return; }
    if (!t || !t.ok) return;
    const tsd = geo.sidings.find((s) => s.isTT);
    if (tsd && tsd.i === t.i) { if (layers.bridge) layers.bridge.classList.add("drop"); }
    layers.ground.querySelectorAll(`.bay[data-s="${t.i}"]`).forEach((b) => b.classList.add("drop"));
  }
  function dragEnd(ev, cancel) {
    const d = drag; if (!d) return;
    drag = null;
    window.removeEventListener("pointermove", dragMove, true);
    window.removeEventListener("pointerup", dragUp, true);
    window.removeEventListener("pointercancel", dragCancel, true);
    if (!d.on) return;
    if (d.ghost) d.ghost.remove();
    board.classList.remove("dragging");
    dragLight(null);
    swallowClick();
    if (game !== d.game) return;
    const q = cancel ? null : svgPoint(ev), t = q && dragTarget(q, d);
    if (d.fetch) {   // a fetch: dropped on the train it is the tapped move, anywhere else nothing changes
      if (t && t.ok) { window.cozyHaptic && cozyHaptic("light"); Sfx.tap(); play({ s: d.fetch.i, j: st[0].length + d.fetch.k + 1 }); }
      else tip("");
      return;
    }
    if (t && t.ok) { window.cozyHaptic && cozyHaptic("light"); Sfx.tap(); play({ s: t.i, j: sel }); return; }
    let told = false;
    if (t) {   // over a siding with no room: the same answer as tapping it
      const room = L.caps[t.i] - st[t.i + 1].length;
      tip(room ? `Siding ${t.i + 1} only has room for ${room} more car${room === 1 ? "" : "s"}.` : `Siding ${t.i + 1} is full.`, 3200); Sfx.nope(); shake(t.i); told = true;
    }
    sel = d.prevSel; markSel();   // cancelled: the selection stays as it was
    if (d.prevSel < 0 && !told) tip("");
  }
  const dragUp = (ev) => { if (drag && ev.pointerId === drag.id) dragEnd(ev, false); };
  const dragCancel = (ev) => { if (drag && ev.pointerId === drag.id) dragEnd(ev, true); };
  function dragMove(ev) {
    const d = drag; if (!d || ev.pointerId !== d.id) return;
    if (!d.on) {
      if (Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) < DRAG_SLOP) return;
      if (game !== d.game || show || game.solved || finished) { dragEnd(ev, true); return; }
      snap(); clearHint();
      d.on = true;
      d.prevSel = sel;
      // a siding car leaves the selection alone (a tap on a siding with cars selected means "drop them here", so the fetch is the only meaning left)
      if (d.fetch) { Sfx.pick(); tip("Drop on the train to fetch."); }
      else { if (!(sel >= 0 && d.car >= sel)) { sel = d.car; Sfx.pick(); } markSel(); tip(""); }
      const g = el("g", { class: "drag-ghost", "pointer-events": "none" }, layers.yard);
      (d.fetch ? st[d.fetch.i + 1].slice(0, d.fetch.k + 1) : st[0].slice(sel)).forEach((c) => { const v = vehicles[c]; if (!v || !v.at) return; const cl = v.g.cloneNode(true); cl.removeAttribute("data-c"); cl.setAttribute("class", "veh car ghost"); cl.dataset.t = v.g.getAttribute("transform"); g.appendChild(cl); });
      d.ghost = g;
      board.classList.add("dragging");
      try { board.setPointerCapture(d.id); } catch (e) { /* fine */ }
    }
    ev.preventDefault();
    const q = svgPoint(ev); if (!q) return;
    const sc = board.getBoundingClientRect().width / ART.W || 1;
    const dx = q.x - d.q0.x, dy = q.y - d.q0.y - d.lift / sc;
    d.ghost.querySelectorAll(".ghost").forEach((cl) => cl.setAttribute("transform", `translate(${f1(dx)} ${f1(dy)}) ${cl.dataset.t}`));
    dragLight(dragTarget(q, d));
  }
  function swallowClick() {   // the click a finished drag leaves behind must not also tap
    const eat = (e) => { e.preventDefault(); e.stopPropagation(); board.removeEventListener("click", eat, true); };
    board.addEventListener("click", eat, true);
    setTimeout(() => board.removeEventListener("click", eat, true), 400);
  }
  board.addEventListener("pointerdown", (ev) => {
    if (drag || !game || show || game.solved || finished || (ev.pointerType === "mouse" && ev.button !== 0)) return;
    const q = svgPoint(ev); if (!q) return;
    const h = hitTest(q);
    if (!h || (h.train == null && !(h.siding != null && h.car >= 0))) return;
    drag = { fetch: h.train == null ? { i: h.siding, k: h.car } : null, id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, q0: q, car: h.train, on: false, game, lift: ev.pointerType === "mouse" ? 30 : 64 };
    window.addEventListener("pointermove", dragMove, true);
    window.addEventListener("pointerup", dragUp, true);
    window.addEventListener("pointercancel", dragCancel, true);
  });
  board.addEventListener("dragstart", (ev) => ev.preventDefault());
  // the selected cars lift a little and the sidings with room show it
  function shake(i) {
    const b = layers.ground.querySelector(`.bays[data-s="${i}"]`); if (!b) return;
    b.classList.remove("shake"); void b.getBBox(); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 400);
  }
  function markSel() {
    Object.values(vehicles).forEach((v) => v.g.classList.remove("sel", "stay"));
    if (sel >= 0) st[0].slice(0, sel).forEach((c) => vehicles[c].g.classList.add("stay"));
    const n = sel >= 0 ? st[0].length - sel : 0;
    if (sel >= 0) st[0].slice(sel).forEach((c) => vehicles[c].g.classList.add("sel"));
    layers.ground.querySelectorAll(".bay").forEach((b) => {
      const i = +b.dataset.s, S = st[i + 1];
      b.classList.toggle("room", n > 0 && S.length + n <= L.caps[i]);
    });
    const tsd = geo.sidings.find((s) => s.isTT);
    if (tsd && layers.bridge) layers.bridge.classList.toggle("room", n > 0 && st[tsd.i + 1].length + n <= 2);
  }

  /* ---------- hints ---------- */
  function clearHint() { layers.hi.innerHTML = ""; layers.ui.querySelectorAll(".turn-btn").forEach((b) => b.classList.remove("point")); }
  function hint() {
    if (!game || game.solved || show) return;
    snap();
    const best = Yard.bestMoves(game.puzzle, st);
    if (!best.length) return;
    // prefer a fetch or a drop over a turn when both are best
    const m = best.find((x) => !x.turn) || best[0], k = Yard.kind(st, m);
    game.hints++;
    clearHint();
    Sfx.hint();
    const left = Yard.fewest(game.puzzle, st), more = left === 1 ? "That's the last move!" : `${left} moves to go from here.`;
    if (k.turn) {
      layers.ui.querySelector(".turn-btn").classList.add("point");
      tip(`Hint: turn the turntable. ${more}`, 5000);
    } else if (k.pick) {
      const c = st[m.s + 1][k.n - 1], v = vehicles[c].at;
      ring(v.x, v.y);
      tip(`Hint: fetch ${k.n === 1 ? "the first car" : `the first ${k.n} cars`} from siding ${m.s + 1}. ${more}`, 5000);
    } else {
      sel = m.j; markSel();
      const sd = geo.sidings[m.s], p = sd.isTT ? { x: sd.pit.x, y: sd.pit.y } : sd.route.at(sd.slot(st[m.s + 1].length));
      ring(p.x, p.y);
      tip(`Hint: leave ${k.n === 1 ? "the last car" : `the last ${k.n} cars`} in siding ${m.s + 1}. Tap the siding.`, 5000);
    }
    persist();
  }
  function ring(x, y) { layers.yard.appendChild(layers.hi); layers.hi.innerHTML = `<circle class="hint-ring in" cx="${f1(x)}" cy="${f1(y)}" r="42"/><circle class="hint-ring" cx="${f1(x)}" cy="${f1(y)}" r="46"/><circle class="hint-ring in" cx="${f1(x)}" cy="${f1(y)}" r="50"/>`; }

  /* ---------- status ---------- */
  function updateStatus() {
    HOUSE_STATUS.chip($("moves"), [["Moves", game.moves.length]]);
    $("undo-btn").disabled = game.solved || !game.moves.length;
    $("restart-btn").disabled = game.solved || !game.moves.length;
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
  // fit the yard so the header, board, tip line and buttons all stay in view
  function fitBoard() {
    const wrap = $("board-wrap");
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    // (measured from the foot of the header: the yard itself sits centred in the room left over, so its own top moves)
    const top = (side ? 8 : document.querySelector("#play-screen > .top").getBoundingClientRect().bottom + 8) + scrollY;
    const below = side ? 0 : [".hint-slot", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e && getComputedStyle(e).position !== "absolute" ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
    const strip = document.querySelector(".hs-strip"); document.documentElement.style.setProperty("--strip-y", Math.round(strip.getBoundingClientRect().top + scrollY) + "px");
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const h = Math.max(180, innerHeight - top - below - pad - 6);
    // beside the controls (phones held sideways, iPads), the yard also fits the width left over
    const big = matchMedia("(min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const wMax = side ? innerWidth - (big ? 498 : 344) - 28 : Infinity;
    wrap.style.setProperty("--fit-w", Math.floor(Math.min((h * ART.W) / (geo ? geo.H : ART.H), wMax)) + "px");
  }
  addEventListener("resize", () => { fitBoard(); drawWall(); });

  /* ---------- the win show ---------- */
  // The board's lamps light one by one, the signal by the tunnel lifts, Baba whistles and the train pulls out through
  // the tunnel. Then the countryside: the train puffs in from the left over the stream bridge, Baba waving from the cab,
  // whistles again and comes to rest at the town station. 1.2 s of grace, then a tap skips to the end.
  let pending = null, cardAt = 0;
  function record() {
    game.solved = true;
    if (!DEMO) firstTips.done(game.puzzle);
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0, perfect: 0 });
    const n = game.moves.length, perfect = n <= game.puzzle.best;
    s.solved++; if (perfect) s.perfect++;
    const prevBest = store.bestTimes[game.key] > 0 ? store.bestTimes[game.key] : null;   // for the card's New best time! line
    game.t = clock.stop();
    if (game.t > 0 && !(store.bestTimes[game.key] <= game.t)) store.bestTimes[game.key] = game.t;
    clock.best = store.bestTimes[game.key] || null;
    persist();
    pending = { n, stamp: s.solved === 1, prev: prevBest };   // the first finish of this yard, whatever the moves, inks its stamp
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
  function stopAll() { snap(); stopShow(); Sfx.stopWin(); Sfx.stopChuff(); }
  function swallowNextClick() {
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener("click", eat, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.removeEventListener("click", eat, true), 600);
  }
  function showTween(dur, fn, rafs, ease = (x) => x) {
    return new Promise((ok) => {
      const t0 = performance.now();
      const f = (now) => { if (!show) return ok(); const x = Math.min(1, (now - t0) / dur); fn(ease(x)); if (x < 1) rafs.push(requestAnimationFrame(f)); else ok(); };
      rafs.push(requestAnimationFrame(f));
    });
  }
  // the countryside scene with the side-view train; x = the engine's place on the rail
  let side = null;
  function buildCountry() {
    const c = layers.country;
    c.innerHTML = ART.countryside(geo.H);
    const train = el("g", { class: "side-train" }, c);
    train.innerHTML = ART.sideTrain(game.puzzle.cars, "tada");
    const puffs = el("g", { class: "side-puffs" }, c);
    side = Object.assign({ train, puffs }, ART.sideFit(game.puzzle.cars.length, geo.H));
    waveArm(train);
    return side;
  }
  // Baba's raised arm waves (his drawing's ta-da arm, swung gently from the shoulder)
  function waveArm(train) {
    const svg = train.querySelector(".side-engine svg"); if (!svg) return;
    svg.classList.add("baba-wave");
  }
  function placeSide(x) { if (side) side.train.setAttribute("transform", `translate(${f1(x)} ${side.y}) scale(${f1(side.k)})`); }
  function sidePuff(x, big) {
    if (!side || reduceMotion()) return;
    const k = side.k, g = el("g", { class: "side-puff", transform: `translate(${f1(x - 13.5 * k)} ${f1(side.y - 33 * k)})` }, side.puffs);
    g.innerHTML = ART.puff(big ? 7 : 5);
    setTimeout(() => g.remove(), 1600);
  }
  function showCountry(on) {
    layers.country.style.display = on ? "" : "none";
    layers.country.setAttribute("opacity", on ? 1 : 0);
    layers.yard.style.display = on ? "none" : "";
  }
  // the last moment of the ride: the view eases in on the engine so Baba's wave from the cab shows
  function zoomTo(z) {
    if (!side) return;
    const cx = side.stopX - 10, cy = side.y - 24 * side.k;
    layers.country.setAttribute("transform", z === 1 ? "" : `translate(${f1(cx)} ${f1(cy)}) scale(${z.toFixed(3)}) translate(${f1(-cx)} ${f1(-cy)})`);
  }
  const ZOOM = 1.4;
  function finishedLook() {
    buildCountry(); placeSide(side.stopX); showCountry(true); zoomTo(1);
    finished = true; tip("");
    $("order").querySelectorAll(".ord").forEach((o) => o.classList.add("on"));
    updateStatus();
  }

  function win() {
    if (!game || !pending) return;
    const { n, stamp, prev } = pending; pending = null;
    stopShow(); Sfx.stopWin(); tip(""); clearHint();
    fillWinCard(n, stamp, prev);
    const toCard = () => { stopShow(); if (game && game.solved) { if (!finished) finishedLook(); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { lightBoard(); finishedLook(); setTimeout(toCard, 900); return; }

    const N = game.puzzle.cars.length;
    // the same length at every size: more lamps light a little faster
    const lampStep = Math.min(0.2, 1 / N);
    const plan = { lamps: 0.2, lampStep, n: N, signal: 0.35 + N * lampStep, whistle: 0, depart: 0, fade: 0, enter: 0, whistle2: 0, stop: 0, end: 0 };
    plan.whistle = plan.signal + 0.5; plan.depart = plan.whistle + 0.55; plan.fade = plan.depart + 3.4;
    plan.enter = plan.fade + 0.5; plan.whistle2 = plan.enter + 2.2; plan.stop = plan.enter + 5.0; plan.end = plan.stop + 0.9;
    Sfx.win(plan);
    const timers = [], rafs = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    const ords = [...$("order").querySelectorAll(".ord")];
    // the lamps are already lit (the last move lit them): each one gives a little hop in turn, never going dark
    ords.forEach((o, k) => at(plan.lamps + k * lampStep, () => { o.classList.remove("pop"); void o.offsetWidth; o.classList.add("on", "pop"); }));
    at(plan.signal, () => {
      const arm = layers.front.querySelector(".sig-arm"), lamp = layers.front.querySelector(".sig-lamp");
      if (arm) { arm.style.transition = "transform .45s ease-out"; arm.style.transform = "rotate(40deg)"; }
      if (lamp) lamp.setAttribute("fill", "#7fd36b");
    });
    at(plan.whistle, () => { const [x, y] = chimney(); puffAt(x, y, true); setTimeout(() => { const [x2, y2] = chimney(); puffAt(x2, y2, true); }, 220); });
    // out through the tunnel: the engine pulls away slowly, then faster; the cars follow it in
    at(plan.depart, () => {
      const route = geo.sidings[0].route, e0 = restEngine(N), e1 = geo.x0 - carOffset(N - 1) - CAR / 2 - 14;
      let last = 0;
      showTween(3400, (x) => {
        placeTrain(route, e0 + (e1 - e0) * x, st[0]);
        const now = performance.now();
        if (now - last > 300 - 160 * x) { last = now; const [px, py] = chimney(); if (px > 10) puffAt(px, py); }
      }, rafs, (x) => 0.35 * x + 0.65 * x * x);   // pulls away gently, then picks up speed
    });
    // the countryside fades in, the train comes in from the left and slows to a stop at the town station
    at(plan.fade, () => {
      buildCountry(); placeSide(side.fromX); zoomTo(1);
      layers.country.style.display = "";
      showTween(500, (x) => layers.country.setAttribute("opacity", x.toFixed(2)), rafs).then(() => { if (show) layers.yard.style.display = "none"; });
    });
    at(plan.enter, () => {
      const x0 = side.fromX, x1 = side.stopX;
      let last = 0;
      showTween(5000, (x) => {
        const X = x0 + (x1 - x0) * x; placeSide(X);
        const now = performance.now();
        if (now - last > 240 + 260 * x * x) { last = now; sidePuff(X, false); }
      }, rafs, (x) => 1 - Math.pow(1 - x, 2.2));
    });
    at(plan.whistle2, () => { if (side) { const tr = side.train.getAttribute("transform") || ""; const m = /translate\(([-\d.]+)/.exec(tr); if (m) { sidePuff(+m[1], true); setTimeout(() => sidePuff(+m[1] - 20, true), 200); } } });
    at(plan.stop - 0.6, () => showTween(2600, (x) => zoomTo(1 + (ZOOM - 1) * Math.sin(Math.PI * x) ** 2), rafs, (x) => x));   // in on Baba's wave, then back out to the whole train
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(plan.end + 0.6, toCard);
    const finish = () => { Sfx.stopWin(); finishedLook(); toCard(); };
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
  // the six ticket stamps, one for each size and difficulty, inked the first time that yard is solved (any finish: no
  // par since 2026-12-30, Jaime: more fun to just play and experiment; stamps inked on par before then stay inked)
  function fillStamps(fresh) {
    const D = { easy: "Easy", medium: "Medium", hard: "Hard" };
    let k = 0;
    $("win-stamps").innerHTML = Yard.DIFFS.map((d) => Yard.SIZES.map((z) => {
      const L = Yard.layoutOf(z, d), key = `${z}-${d}`, got = !!(store.stats[key] && (store.stats[key].solved > 0 || store.stats[key].perfect > 0)), now = fresh && key === game.key;
      const what = L.tt >= 0 ? "turntable" : `${L.cars} cars`;
      return `<span class="stamp${got ? " got" : ""}${now ? " new" : ""}">${ART.ticket(got, k++ % 6)}<span>${D[d]}, ${what}</span></span>`;
    }).join("")).join("");
  }
  function fillWinCard(n, fresh, prev) {
    fillStamps(fresh);
    HOUSE_CLOCK.bestLine($("win-best-t"), game.t, prev);
    const p = game.puzzle, hints = game.hints | 0;
    $("win-thumb").innerHTML = ART.thumb(p.cars);
    $("win-info").textContent = `Done in ${n} ${n === 1 ? "move" : "moves"}` + (hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
    $("win-best").textContent = fresh ? "A new ticket stamp for this yard!" : "";
    $("win-best").hidden = !fresh;
  }
  // the win card sits over the middle of the board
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

  /* ---------- how to play: four short pages, each a little looping picture in the yard's own art ---------- */
  // Each picture is a straight bit of yard: a siding on the left (its numbered buffer stop and dashed bays), the open
  // track on the right where Baba waits, as in the game. SMIL loops show one move; under reduced motion every
  // animation is left out and the picture shows the move done, with its label.
  const HOW_D = 6.5;   // seconds per loop
  function howPicture(kind) {
    const ART = window.ART.small, M = (x) => 340 - x;   // the pictures are laid out with Baba on the right, then flipped with M: he waits on the LEFT, as on the station board
    const still = reduceMotion(), O = "#7a4e32", Y = 46;
    const ease = (vals) => vals.slice(1).map((v, k) => (v === vals[k] ? "0 0 1 1" : "0.45 0 0.55 1")).join(";");
    // an animation (left out under reduced motion); the element's own attribute is the finished picture
    const anim = (attr, vals, times) => still ? "" : `<animate attributeName="${attr}" values="${vals.join(";")}" keyTimes="${times.join(";")}" dur="${HOW_D}s" repeatCount="indefinite"/>`;
    const slide = (vals, times) => still ? "" : `<animateTransform attributeName="transform" type="translate" values="${vals.map((v) => v + " 0").join(";")}" keyTimes="${times.join(";")}" calcMode="spline" keySplines="${ease(vals)}" dur="${HOW_D}s" repeatCount="indefinite"/>`;
    // a group that slides along the track: drawn where it starts, its transform is where it ends up
    const mover = (dx, vals, times, body) => `<g transform="translate(${-dx} 0)">${slide(vals.map((v) => -v), times)}${body}</g>`;
    const shown = (vals, times, body, end = 1) => `<g opacity="${end}">${anim("opacity", vals, times)}${body}</g>`;
    const HP = ART.pal, themed = ART.theme !== "now";
    const track = (x0, x1, y = Y) => ART.trackLine(M(x1), M(x0), y);
    const buffer = (x, n) => `<g transform="translate(${M(x - 2)} ${Y})">${ART.bufferStop()}</g>` + ART.plaque(M(x - 15), Y, n);
    const bay = (x, room) => `<rect x="${M(x) - 20}" y="${Y - 13}" width="40" height="26" rx="4.5" fill="${room ? "#f6d68a" : "rgba(255,250,235,.16)"}" stroke="${room ? "#e0a020" : "#fff4d8"}" stroke-width="${room ? 2.6 : 1.6}" stroke-dasharray="4 3.4"/>`;
    const ring = `<rect x="-20" y="-13" width="40" height="26" rx="4.5" fill="none" stroke="#f2b632" stroke-width="3.6"/>`;
    const car = (x, ci, gold) => `<g transform="translate(${M(x)} ${Y})">${ART.car(ci)}${gold || ""}${ART.carMark(ci)}</g>`;
    // Baba's engine facing right (front to +x), his head upright over the cab
    const engine = (x, y = Y) => `<g transform="translate(${M(x)} ${y})">${ART.engine()}<g transform="translate(${ART.CAB_X} 0)">${ART.babaHead()}</g></g>`;
    const tap = (cx, cy, vals, times, r = 22) => `<circle class="how-tap" cx="${M(cx)}" cy="${cy}" r="${r}" opacity="0">${anim("opacity", vals, times)}${anim("r", [r - 4, r + 2, r - 4], [0, 0.5, 1].map(String))}</circle>`;
    // a cream label with a little arrow, the plain words for what just happened
    const label = (x, y, text, w, arrow = "") => `<g transform="translate(${M(x)} ${y})"><rect x="${-w / 2}" y="-11" width="${w}" height="22" rx="11" fill="#fffaf3" stroke="${O}" stroke-width="2"/>` +
      (arrow ? `<path d="${arrow}" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : "") +
      `<text x="${arrow ? 8 : 0}" y="4.6" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="13" fill="#5a3a22">${text}</text></g>`;
    const grass = (h) => ART.meadow(h);
    // a siding's own patch of ground, so it reads apart from the open track where Baba waits
    const pad = () => "";
    // the whole moving picture fades out at the end of a loop and back in at the start
    const loop = (body) => shown(["0", "1", "1", "0"], ["0", "0.03", "0.95", "1"], body);
    const T = (a) => a.map(String);
    let s = "", h = 84;

    if (kind === "goal") {
      // the station board on top; below it Baba's finished train, facing right as it does in the yard. Little numbers
      // tie each board tile to its car (counted from the engine), and the lamps light car by car before it leaves.
      h = 136;
      const order = [4, 0, 1];
      const num = (x, y, n, fill, ink) => `<g transform="translate(${x} ${y})"><circle r="7" fill="${fill}" stroke="${O}" stroke-width="1.4"/><text y="3.6" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="10" fill="${ink}">${n}</text></g>`;
      s += grass(h) + `<rect x="30" y="6" width="280" height="62" rx="10" fill="#2f6f53" stroke="${O}" stroke-width="2.6"/><rect x="34" y="10" width="272" height="54" rx="7" fill="none" stroke="#e9bf58" stroke-width="1.6"/>` +
        `<g transform="translate(78 32) scale(1.15)">${ART.engine()}<g transform="translate(${ART.CAB_X} 0)">${ART.babaHead()}</g></g>`;
      order.forEach((ci, k) => {
        const x = 146 + k * 56, on = 0.18 + k * 0.12;
        s += `<g transform="translate(${x} 0)"><rect x="-26" y="13" width="52" height="48" rx="8" fill="#f6c64f" stroke="${O}" stroke-width="2">${anim("opacity", ["0", "0", "1", "1"], T([0, on, on + 0.02, 1]))}</rect><g transform="translate(0 30) scale(1.15)">${ART.car(ci)}${ART.carMark(ci)}</g></g>` + num(x, 52, k + 1, "#fff8e4", "#5a3a22");
      });
      const ty = 102, ex = 48;
      s += track(0, 340, ty);
      let train = engine(340 - ex, ty);
      order.forEach((ci, k) => {
        const on = 0.18 + k * 0.12, x = ex + ART.carOffset(k);
        train += `<g transform="translate(${x} ${ty})">${ART.car(ci)}${shown(["0", "0", "1", "1"], T([0, on, on + 0.02, 1]), ring)}${ART.carMark(ci)}</g>` + num(x, ty + 24, k + 1, "#fffaf3", "#5a3a22");
      });
      // it waits while the places light, car by car, then chuffs off to town
      s += still ? train : loop(mover(0, [0, 0, 330, 330], T([0, 0.62, 0.88, 1]), train));
    }

    if (kind === "fetch") {
      // siding 1 holds three cars; tap the middle one and Baba fetches it AND the car in front of it, in one move
      s += grass(h) + pad(172) + track(24, 340) + buffer(28, 1) + [54, 100, 146].map((x) => bay(x)).join("");
      const go = [0.32, 0.5], back = [0.56, 0.76];
      const lit = (on) => shown(["0", "0", "1", "1"], T([0, on, on + 0.02, 1]), ring);
      s += car(54, 3);
      const fetched = car(100, 1, lit(0.2)) + car(146, 0, lit(0.2));
      const eng = engine(300);
      s += still ? `<g transform="translate(-103 0)">${fetched}</g>` + eng
        : loop(mover(103, [0, 0, 103, 103], T([0, back[0], back[1], 1]), fetched) + mover(0, [0, 0, -103, -103, 0, 0], T([0, go[0], go[1], back[0], back[1], 1]), eng));
      s += tap(100, Y, ["0", "0", "1", "1", "0", "0"], T([0, 0.06, 0.09, 0.26, 0.3, 1]));
      s += shown(["0", "0", "1", "1", "0"], T([0, 0.78, 0.8, 0.95, 1]), label(226, 15, "2 cars, 1 move", 126, "M-43 0 H-54 M-50 -4 L-54 0 L-50 4"));
      s += `<text x="240" y="78" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="11" fill="${HP.label}">siding 1</text>`;
    }

    if (kind === "drop") {
      // the train has three cars; tap the 2nd and it and the car behind it lift; tap the siding; Baba leaves them there
      s += grass(h) + pad(126) + track(24, 340) + buffer(28, 2);
      s += [54, 100].map((x) => `<g>${bay(x)}${still ? "" : `<g opacity="0">${anim("opacity", ["0", "0", "0.6", "0.6", "0", "0"], T([0, 0.2, 0.24, 0.42, 0.44, 1]))}${bay(x, true)}</g>`}</g>`).join("");
      const lit = shown(["0", "0", "1", "1"], T([0, 0.15, 0.17, 1]), ring);
      const push = [0.46, 0.62], back = [0.66, 0.84];
      const left = car(203, 1, lit) + car(157, 3, lit);
      const stay = car(249, 0) + engine(300);
      s += still ? `<g transform="translate(103 0)">${left}</g>` + stay
        : loop(mover(-103, [0, 0, -103, -103], T([0, push[0], push[1], 1]), left) + mover(0, [0, 0, -103, -103, 0, 0], T([0, push[0], push[1], back[0], back[1], 1]), stay));
      s += tap(203, Y, ["0", "0", "1", "1", "0", "0"], T([0, 0.04, 0.07, 0.17, 0.2, 1]));
      s += `<text x="263" y="78" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="11" fill="${HP.label}">siding 2</text><text x="112" y="78" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="11" fill="${HP.label}">Baba's train</text>`;
      s += tap(77, Y, ["0", "0", "1", "1", "0", "0"], T([0, 0.28, 0.31, 0.42, 0.45, 1]), 24);
      s += shown(["0", "0", "1", "1", "0"], T([0, 0.86, 0.88, 0.95, 1]), label(110, 15, "2 cars left, 1 move", 150));
    }

    if (kind === "turn") {
      // two cars on the turntable; tap the brass button and the bridge turns half way round: they swap places
      const k = 0.8, px = 130, py = 42, r = 49;
      s += grass(h) + track(px + r * k - 2, 340, py) + `<g transform="translate(${M(px)} ${py}) scale(${k})">` +
        (themed ? ART.pit(0, 0, r) : `<circle r="${r + 2}" fill="#d9c39a" stroke="${O}" stroke-width="2.4"/><circle r="${r - 4}" fill="none" stroke="#86766c" stroke-width="2.4"/><circle r="5" fill="#86766c" stroke="${O}" stroke-width="1.4"/>`) +
        `<g transform="rotate(180)">${still ? "" : `<animateTransform attributeName="transform" type="rotate" values="0;0;180;180" keyTimes="0;0.3;0.6;1" calcMode="spline" keySplines="0 0 1 1;0.45 0 0.55 1;0 0 1 1" dur="${HOW_D}s" repeatCount="indefinite"/>`}` +
        ART.bridge(2 * r - 2) +
        [[-23, 5], [23, 4]].map(([x, ci]) => `<g transform="translate(${x} 0)">${ART.car(ci)}<g transform="rotate(-180)">${still ? "" : `<animateTransform attributeName="transform" type="rotate" values="0;0;-180;-180" keyTimes="0;0.3;0.6;1" calcMode="spline" keySplines="0 0 1 1;0.45 0 0.55 1;0 0 1 1" dur="${HOW_D}s" repeatCount="indefinite"/>`}${ART.carMark(ci)}</g></g>`).join("") +
        `</g><g transform="translate(${-r - 26} ${r * 0.62})">${ART.turnButton()}</g></g>`;
      s += engine(300, py);
      const bx = px + (r + 26) * k, by = py + r * 0.62 * k;
      s += tap(bx, by, ["0", "0", "1", "1", "0", "0"], T([0, 0.08, 0.11, 0.26, 0.3, 1]), 19);
      s += shown(["0", "0", "1", "1", "0"], T([0, 0.62, 0.64, 0.95, 1]), label(250, 14, "swapped places", 122));
    }
    return `<svg viewBox="0 0 340 ${h}" aria-hidden="true">${s}</svg>`;
  }
  const HOW_PAGES = [
    { head: "The goal", pic: "goal", text: "Line up every car behind Baba in the order on the <b>station board</b>: car 1 right behind his engine, then 2, then 3. Then the train is off to town. Take as many moves as you like." },
    { head: "Fetch cars: several at once", pic: "fetch", text: "Tap any car in a siding. Baba pulls it out <b>with every car between it and him</b>, all in one move, onto the back of his train. The cars deeper in the siding stay put." },
    { head: "Leave cars in a siding", pic: "drop", text: "Tap a car on the train: it <b>and every car farther from Baba</b> light up. Then tap a siding with enough empty slots, and Baba leaves them all there in one move. Park cars, then fetch them back in the order you need." },
    { head: "Hard: the turntable", pic: "turn", text: "On <b>Hard</b>, choose the <b>Turntable</b> yard (top of the screen). The turntable is a siding for two cars: leave two there, tap its brass button, and they swap places (one move). <b>Hint</b> and <b>Undo</b> are always there." },
  ];
  let howPage = 0;
  function showHowPage(i) {
    howPage = Math.max(0, Math.min(HOW_PAGES.length - 1, i));
    const p = HOW_PAGES[howPage];
    $("how-head").textContent = `${howPage + 1}. ${p.head}`;
    $("how-pic").innerHTML = howPicture(p.pic);
    $("how-text").innerHTML = p.text;
    $("how-dots").innerHTML = HOW_PAGES.map((_, k) => `<i class="${k === howPage ? "on" : ""}"></i>`).join("");
    $("how-back").style.visibility = howPage === 0 ? "hidden" : "";
    $("how-next").textContent = howPage === HOW_PAGES.length - 1 ? "Let's play" : "Next";
    const svg = $("how-pic").firstElementChild; if (svg && svg.setCurrentTime) svg.setCurrentTime(0);   // each picture starts from the top
  }
  function openHow() { if (show) show.finish(); showHowPage(0); $("how-modal").hidden = false; $("how-next").focus({ preventScroll: true }); }
  function closeHow() { $("how-modal").hidden = true; }
  function howNext() { if (howPage === HOW_PAGES.length - 1) closeHow(); else showHowPage(howPage + 1); }
  $("how-btn").onclick = openHow;
  // the colour-blind marks switch (one setting for the whole arcade, off by default): redraws the cars and the board
  function syncMarks() { $("marks-btn").setAttribute("aria-checked", String(ART.marksOn())); }
  $("marks-btn").onclick = (ev) => {
    ev.stopPropagation();
    ART.setMarks(!ART.marksOn()); syncMarks(); Sfx.tap();
    if (game) { buildBoard(); layoutRest(); drawBoardSign(); if (game.solved) finishedLook(); }
    showHowPage(howPage);
  };
  syncMarks();
  HOUSE_CLOCK.mountSwitch($("how-cb"), $("marks-btn"));   // "Show the clock", one switch for the whole arcade
  // a tap around the card closes it; a tap on the card turns the page (Back goes back; on the last page it closes)
  $("how-modal").addEventListener("click", (ev) => {
    if (!ev.target.closest(".card")) return closeHow();
    if (ev.target.closest("#how-back")) { if (howPage > 0) showHowPage(howPage - 1); return; }
    howNext();
  });
  $("how-modal").addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowRight") { ev.preventDefault(); if (howPage < HOW_PAGES.length - 1) showHowPage(howPage + 1); }
    if (ev.key === "ArrowLeft") { ev.preventDefault(); showHowPage(howPage - 1); }
  });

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
    if (inProgress()) ask("Start a new puzzle? This one will be lost.", () => { if (!DEMO) firstTips.done(game.puzzle); delete store.games[keyOf()]; newGame(); });
    else { delete store.games[keyOf()]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[keyOf()]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("Safe in town. Tap New for another yard.", 4000); };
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
      else if (sel >= 0) { sel = -1; markSel(); }
      return;
    }
    if (modalOpen()) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
  });
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  function syncPickers() {
    document.querySelectorAll("#size-seg button").forEach((b) => {
      b.setAttribute("aria-checked", String(b.dataset.size === store.size));
      const Lx = Yard.layoutOf(b.dataset.size, store.diff);
      b.textContent = Lx.tt >= 0 ? "Turntable" : `${Lx.cars} cars`;
    });
    document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff)));
  }
  function switchTo(change) { snap(); persist(); stopAll(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#size-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.size !== store.size || !game) switchTo({ size: b.dataset.size }); }; });
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => { snap(); persist(); });

  /* ---------- the wall: a warm brick-red station wall with cream-painted timetable boards and lamps ---------- */
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall"), r = Yard.rng(5151);
    if (ART.pageWall) { svg.setAttribute("viewBox", `0 0 ${w} ${h}`); svg.innerHTML = ART.pageWall(w, h); return; }
    let s = `<rect width="${w}" height="${h}" fill="#6f8f6a"/>`;
    // soft patches of a darker green, then a loose scatter of little sleepers and rail spikes (never a grid)
    for (let i = 0; i < Math.ceil((w * h) / 90000) + 3; i++) {
      const x = r() * w, y = r() * h, rr = 60 + r() * 90;
      s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rr.toFixed(0)}" ry="${(rr * 0.7).toFixed(0)}" fill="${i % 2 ? "#6a8964" : "#74946e"}"/>`;
    }
    const n = Math.ceil((w * h) / 9000);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, t = r(), a = Math.round(r() * 60 - 30);
      s += t < 0.5 ? `<rect x="${(x - 7).toFixed(1)}" y="${(y - 2).toFixed(1)}" width="14" height="4" rx="1.5" fill="#5f7d5a" transform="rotate(${a} ${x.toFixed(1)} ${y.toFixed(1)})"/>`
        : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.2 + t * 1.6).toFixed(2)}" fill="#86a37f"/>`;
    }
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = s;
  }
  drawWall();
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBoard);

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.games = {}; store.next = {};
    if (Yard.SIZES.includes(Q.get("size"))) store.size = Q.get("size");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = Yard.generate(store.size, store.diff, +(Q.get("seed") || 4242));
    const g = freshGame(p);
    if (DEMO === "mid") {
      // a few moves along a shortest way, two from the end... or three, so the board shows some cars on the train
      const way = Yard.solution(p, p.start), go = Math.max(0, Math.min(way.length - 2, Math.ceil(way.length / 2) + 1));
      g.moves = way.slice(0, go);
    }
    startGame(g);
    if (DEMO === "solved") setTimeout(() => window.__yard.solveIt(true), 0);
    if (DEMO === "sel" && st[0].length) { sel = Math.max(0, st[0].length - 2); markSel(); }
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }
  fitBoard();

  // test hooks (the smoke robot, the checker and the console)
  window.__yard = {
    get game() { return game; }, get state() { return st; }, get geo() { return geo; }, store, play, undo, hint, restart, snap,
    // play a shortest way to the finished train (one trip at a time, or all at once with instant)
    solveIt(instant) {
      if (!game || game.solved) return 0;
      snap();
      const way = Yard.solution(game.puzzle, st);
      if (!way) return 0;
      if (instant) {
        way.forEach((m) => { game.moves.push(m); st = Yard.apply(st, m); });
        layoutRest(); lightBoard();
        record(); win(); if (show) show.finish();
        return 1;
      }
      const next = () => { if (!game || game.solved) return; const b = Yard.bestMoves(game.puzzle, st)[0]; if (!b) return; play(b); const a = anim; if (a) { const f = a.after; a.after = () => { f && f(); setTimeout(next, 150); }; } };
      next();
      return 1;
    },
    demoWin() {
      if (!game || game.solved) return 0;
      snap();
      // all but the last move at once, then the last one for real, so the show plays as it does in a game
      const way = Yard.solution(game.puzzle, st);
      way.slice(0, -1).forEach((m) => { game.moves.push(m); st = Yard.apply(st, m); });
      layoutRest(); lightBoard();
      play(way[way.length - 1]);
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
