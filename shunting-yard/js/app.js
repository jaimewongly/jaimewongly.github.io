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

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "small", diff: "easy", sound: true, games: {}, next: {}, stats: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  // a damaged save never stops the game: unknown settings go back to the defaults, broken puzzles are dropped
  const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
  {
    if (!Yard.SIZES.includes(store.size)) store.size = "small";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "next", "stats"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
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
    }
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; s.perfect = s.perfect | 0; }
  }
  const keyOf = () => `${store.size}-${store.diff}`;

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, moves, hints, solved }
  let st = null, geo = null, L = null, layers = {}, show = null, finished = false;
  let sel = -1;      // the first selected car on the train (it and every car behind it), or -1
  function persist() { if (game) { store.games[game.key] = game; saveStore(); } }
  const stateOf = (g) => g.moves.reduce((s, m) => Yard.apply(s, m), g.puzzle.start);

  // the next puzzle for this size and difficulty is made ahead and kept in the save, so New puzzle is instant
  function makeAhead() {
    const k = keyOf();
    if (DEMO || store.next[k]) return;
    setTimeout(() => {
      if (store.next[k] || keyOf() !== k) return;
      try { store.next[k] = Yard.generate(store.size, store.diff, (Math.random() * 2 ** 32) >>> 0); saveStore(); } catch (e) { /* made when needed instead */ }
    }, 600);
  }
  function freshGame(p) { return { key: keyOf(), puzzle: p, moves: [], hints: 0, solved: false }; }
  function newGame(seed) {
    const k = keyOf();
    stopAll();
    let p = seed == null ? store.next[k] : null;
    delete store.next[k];
    if (!p || !Yard.valid(p)) p = Yard.generate(store.size, store.diff, seed != null ? seed >>> 0 : (Math.random() * 2 ** 32) >>> 0);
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
    if (game.solved) finishedLook();
    else tip(game.moves.length ? "" : "Tap a car in a siding to fetch it. Tap a car on the train, then a siding, to leave it there.");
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
    layers.ground.innerHTML = ART.yardGround(geo, (game.puzzle.seed | 0) % 97 + 3);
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
      layers.bridge.innerHTML = ART.bridge(2 * tsd.pit.r - 2);
      const b = el("g", { class: "turn-btn", transform: `translate(${tsd.pit.x + tsd.pit.r + 20} ${tsd.pit.y + 30})`, role: "button", "aria-label": "Turn the turntable" }, layers.ui);
      b.innerHTML = `<circle r="24" fill="transparent"/>` + ART.turnButton();
    }
    // the border on top
    el("rect", { x: 1, y: 1, width: ART.W - 2, height: geo.H - 2, rx: 14, fill: "none", stroke: "#7a4e32", "stroke-width": 3 }, board);
    // the vehicles
    vehicles = {};
    layers.cars.innerHTML = "";
    const mk = (k, body, top) => {
      const g = el("g", { class: k === "eng" ? "veh eng" : "veh car", "data-c": k }, layers.cars);
      if (k !== "eng") el("rect", { class: "shadow", x: -19, y: -10, width: 42, height: 28, rx: 5, fill: "#7a4e32" }, g);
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
  const restEngine = (n) => geo.sClear - (n ? carOffset(n - 1) + CAR / 2 : ENG / 2);
  function place(k, route, s, extra = 0) {
    const v = vehicles[k]; if (!v) return;
    const p = route.at(s), a = (p.a * 180) / Math.PI + extra;
    v.g.setAttribute("transform", `translate(${f1(p.x)} ${f1(p.y)}) rotate(${f1(a)})`);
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
    $("order").innerHTML = `<span class="ord-eng">${ART.boardEngine(38)}</span>` + p.cars.map((ci, k) => `<span class="ord" data-k="${k}"><i class="lamp"></i>${ART.badge(ci, 30)}</span>`).join("");
    $("order").setAttribute("aria-label", "Leaving for town in this order: " + p.cars.map((ci) => ART.look(ci).name + " " + ART.look(ci).mark).join(", "));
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
  function chimney() { const v = vehicles.eng.at; if (!v) return [0, 0]; const a = (v.a * Math.PI) / 180; return [v.x - Math.cos(a) * 15, v.y - Math.sin(a) * 15]; }
  // drive the engine from e0 to e1 on a route, its train in tow, chuffing
  function drive(route, e0, e1, cars, speed = 0.34) {
    const dist = Math.abs(e1 - e0), dur = reduceMotion() ? 80 : Math.max(260, 170 + dist / speed);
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
    if (tb) { const sd = geo.sidings.find((s) => s.isTT); const bx = sd.pit.x + sd.pit.r + 20, by = sd.pit.y + 30; if (Math.hypot(q.x - bx, q.y - by) < 25) return { turn: sd.i }; }
    const inCar = (k, rx, ry) => {
      const v = vehicles[k] && vehicles[k].at; if (!v) return false;
      const a = (-v.a * Math.PI) / 180, dx = q.x - v.x, dy = q.y - v.y;
      const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
      return Math.abs(lx) <= rx && Math.abs(ly) <= ry;
    };
    for (let k = st[0].length - 1; k >= 0; k--) if (inCar(st[0][k], 23, 30)) return { train: k };
    if (inCar("eng", 27, 30)) return { engine: true };
    for (const sd of geo.sidings) {
      const S = st[sd.i + 1];
      for (let k = 0; k < S.length; k++) if (inCar(S[k], 23, 36)) return { siding: sd.i, car: k };
      if (sd.isTT) { if (Math.hypot(q.x - sd.pit.x, q.y - sd.pit.y) < sd.pit.r + 4) return { siding: sd.i, car: -1 }; continue; }
      if (Math.abs(q.y - sd.y) < 36 && q.x > sd.end - 30 && q.x < sd.mouth + 12) return { siding: sd.i, car: -1 };
    }
    return null;
  }
  board.addEventListener("click", (ev) => {
    if (!game || show || game.solved || finished) return;
    const q = svgPoint(ev); if (!q) return;
    snap();
    const h = hitTest(q);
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
  function ring(x, y) { layers.hi.innerHTML = `<circle class="hint-ring" cx="${f1(x)}" cy="${f1(y)}" r="28"/><circle class="hint-ring in" cx="${f1(x)}" cy="${f1(y)}" r="30.5"/>`; }

  /* ---------- status ---------- */
  function updateStatus() {
    const p = game.puzzle;
    $("moves").textContent = game.moves.length;
    $("par").textContent = `Par ${p.best}`;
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
    const wrap = $("board-wrap"), top = wrap.getBoundingClientRect().top + scrollY;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const below = side ? 0 : [".hint-slot", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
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
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0, perfect: 0 });
    const n = game.moves.length, perfect = n <= game.puzzle.best;
    s.solved++; if (perfect) s.perfect++;
    persist();
    pending = { n, perfect, stamp: perfect && s.perfect === 1 };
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
    buildCountry(); placeSide(side.stopX); showCountry(true); zoomTo(ZOOM);
    finished = true; tip("");
    $("order").querySelectorAll(".ord").forEach((o) => o.classList.add("on"));
    updateStatus();
  }

  function win() {
    if (!game || !pending) return;
    const { n, perfect, stamp } = pending; pending = null;
    stopShow(); Sfx.stopWin(); tip(""); clearHint();
    fillWinCard(n, perfect, stamp);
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
      if (arm) { arm.style.transition = "transform .45s ease-out"; arm.style.transform = "rotate(-40deg)"; }
      if (lamp) lamp.setAttribute("fill", "#7fd36b");
    });
    at(plan.whistle, () => { const [x, y] = chimney(); puffAt(x, y, true); setTimeout(() => { const [x2, y2] = chimney(); puffAt(x2, y2, true); }, 220); });
    // out through the tunnel: the engine pulls away slowly, then faster; the cars follow it in
    at(plan.depart, () => {
      const route = geo.sidings[0].route, e0 = restEngine(N), e1 = 490 - carOffset(N - 1) - 30;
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
    at(plan.stop - 0.6, () => showTween(1300, (x) => zoomTo(1 + (ZOOM - 1) * x), rafs, easeIO));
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
  // the six ticket stamps, one for each size and difficulty, inked the first time that yard is solved on par
  function fillStamps(fresh) {
    const D = { easy: "Easy", medium: "Medium", hard: "Hard" };
    let k = 0;
    $("win-stamps").innerHTML = Yard.DIFFS.map((d) => Yard.SIZES.map((z) => {
      const L = Yard.layoutOf(z, d), key = `${z}-${d}`, got = !!(store.stats[key] && store.stats[key].perfect), now = fresh && key === game.key;
      const what = L.tt >= 0 ? "turntable" : `${L.cars} cars`;
      return `<span class="stamp${got ? " got" : ""}${now ? " new" : ""}">${ART.ticket(got, k++ % 6)}<span>${D[d]}, ${what}</span></span>`;
    }).join("")).join("");
  }
  function fillWinCard(n, perfect, fresh) {
    fillStamps(fresh);
    const p = game.puzzle, hints = game.hints | 0;
    $("win-thumb").innerHTML = ART.thumb(p.cars);
    $("win-info").textContent = `Done in ${n} ${n === 1 ? "move" : "moves"}` + (hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
    $("win-best").textContent = fresh ? "Right on par, and a new ticket stamp!" : perfect ? "Right on par: that's the fewest it can take!" : `Par is ${p.best}: the fewest it can take. Match it for this yard's ticket stamp.`;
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

  /* ---------- how to play ---------- */
  function howPicture(kind) {
    // a little bit of yard: the engine, one car on the train, and a siding with two cars; a tap ring shows where to tap
    const r = ART.sampler([{ t: "line", a: [-10, 30], b: [330, 30] }]);
    const at = (x) => r.at(x + 10);
    const ds = `M-10 30 H330`;
    const grd = `<rect x="-20" y="0" width="360" height="60" fill="#cfe3a6"/><path d="${ds}" stroke="#7a4e32" stroke-width="25" fill="none"/><path d="${ds}" stroke="#e8d6ae" stroke-width="22" fill="none"/><path d="${ds}" stroke="#b07f55" stroke-width="19" stroke-dasharray="4.2 5" fill="none"/><path d="M-10 25 H330 M-10 35 H330" stroke="#86766c" stroke-width="2.2"/>`;
    const v = (x, body, top) => { const p = at(x); return `<g transform="translate(${p.x} ${p.y})">${body}${top}</g>`; };
    const head = `<g transform="translate(${ART.CAB_X} 0)">${ART.babaHead()}</g>`;
    let s = grd + `<rect x="318" y="15" width="8" height="30" rx="2" fill="#e8655c" stroke="#7a4e32" stroke-width="1.8"/>`;
    if (kind === "fetch") {
      s += v(30, ART.engine(), head) + v(240, ART.car(1), ART.carMark(1)) + v(286, ART.car(4), ART.carMark(4));
      s += `<circle class="how-tap" cx="286" cy="30" r="22"/>`;
    } else {
      s += v(30, ART.engine(), head) + v(81, ART.car(0), ART.carMark(0)) + v(127, `<g class="sel-ring">${ART.car(2)}</g>`, ART.carMark(2)) + v(286, ART.car(4), ART.carMark(4));
      s += `<rect x="217" y="15" width="40" height="30" rx="5" fill="none" stroke="#f2b632" stroke-width="2.4" stroke-dasharray="4 3"/><circle class="how-tap" cx="237" cy="30" r="22"/>`;
    }
    return `<svg viewBox="-12 0 344 60" aria-hidden="true">${s}</svg>`;
  }
  $("how-pic1").innerHTML = howPicture("fetch");
  $("how-pic2").innerHTML = howPicture("drop");
  function openHow() { if (show) show.finish(); $("how-modal").hidden = false; $("how-modal").querySelector(".card").scrollTop = 0; $("how-close").focus({ preventScroll: true }); }
  function closeHow() { $("how-modal").hidden = true; }
  $("how-btn").onclick = openHow;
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
  $("admire-btn").onclick = () => { closeWinCard(); tip("Safe in town. Tap New puzzle for another yard.", 4000); };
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
