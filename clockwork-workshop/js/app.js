/* Clockwork Workshop: the wall, the tray, placing gears (tap or drag), the crank test, saving, hints and the win show
 * (every clock strikes twelve together, the workshop bell strikes three, the gears glint). */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "clockwork-workshop-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board");
  const { U, COL } = ART;
  const { KINDS, ORDER, CRANK, SPEED } = Gears;
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const SIZE_NAME = { small: "Small wall", big: "Big wall" };
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  const F = 0.62 * U;   // the frame round the wall

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "small", diff: "easy", sound: true, games: {}, stats: {}, bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  const okPlace = (p, pl) => Array.isArray(pl) && pl.length === p.pegs.length && pl.every((k) => k === null || KINDS[k]) &&
    ORDER.every((k) => Gears.trayLeft(p, pl)[k] >= 0) && pl.every((k, i) => !k || !Gears.canPlace(p, pl, i, k));
  // a damaged save never stops the game: unknown settings go back to the defaults, broken boards are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!SIZE_NAME[store.size]) store.size = "small";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "stats", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.games) {
      const g = store.games[k];
      if (!obj(g) || !Gears.valid(g.puzzle)) { delete store.games[k]; continue; }
      if (!okPlace(g.puzzle, g.place)) g.place = g.puzzle.pegs.map(() => null);
      g.hist = Array.isArray(g.hist) ? g.hist.filter((h) => okPlace(g.puzzle, h)).slice(-80) : [];
      g.hints = g.hints | 0; g.solved = g.solved === true && Gears.solved(g.puzzle, g.place);
      g.t = Math.max(0, +g.t || 0);   // the seconds on the clock so far (consistency pass 2026-12-30)
    }
    for (const k in store.bestTimes) if (!(store.bestTimes[k] > 0)) delete store.bestTimes[k];
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; }
  }
  const keyOf = () => `${store.size}-${store.diff}`;

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, place, hist, hints, solved }
  let sel = null;    // the tray gear picked up (a kind), or null
  let show = null, testing = null, marks = [];
  function persist() { if (game) { if (!game.solved && clock.running) game.t = clock.sec; store.games[game.key] = game; saveStore(); } }
  const P = () => game.puzzle;
  // the house clock (house-clock.js): TIME and this size + difficulty's BEST; it pauses by itself while the tab is
  // hidden or a pop-up is open, and the seconds are kept with the wall (bests in store.bestTimes["<size>-<diff>"])
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) { game.t = sec; if (sec % 5 === 0) persist(); } } });

  function freshGame(p) { return { key: keyOf(), puzzle: p, place: p.pegs.map(() => null), hist: [], hints: 0, solved: false, t: 0 }; }
  function newGame(seed) {
    stopShow(); Sfx.stopWin(); clock.reset(0);
    const p = Gears.generate(store.size, store.diff, seed != null ? seed >>> 0 : (Math.random() * 2 ** 32) >>> 0);
    startGame(freshGame(p));
    persist();
  }
  function startGame(g) {
    game = g; sel = null; marks = [];
    stopShow(); stopTest(); Sfx.stopWin();
    $("win-modal").hidden = true;
    buildBoard();
    clock.best = store.bestTimes[game.key] || null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t || 0);
    if (game.solved) finishedLook();
    else tip(game.place.some(Boolean) || !firstTips.on ? "" : "Put the tray gears on the pegs, then turn the crank.", 0, true);
    syncPickers(); fitBoard();
  }
  function openCurrent() {
    const g = store.games[keyOf()];
    if (g) startGame(g); else newGame();
  }

  /* ---------- the board ---------- */
  const el = (tag, attrs, parent) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  let L = {};          // layers
  let gearEls = {};    // peg index (or "c" for the crank) -> { outer, rot, hand }
  let phase = {};
  let tiny = 1;   // on a small screen the pegs, clock plates and marks are drawn a little bigger, so they stay readable
  const pos = (i) => (i === "c" ? P().crank : P().pegs[i]);
  const kindAt = (i) => (i === "c" ? CRANK : game.place[i]);
  function buildBoard() {
    const p = P(), w = p.w * U, h = p.h * U;
    board.setAttribute("viewBox", `${-F - 4} ${-F - 4} ${w + 2 * F + 8} ${h + 2 * F + 8}`);
    board.innerHTML = "";
    L = {};
    ["wall", "pegs", "gears", "dials", "crank", "ghosts", "marks", "fx", "bell"].forEach((n) => { L[n] = el("g", { class: "l-" + n }, board); });
    L.wall.innerHTML = ART.wall(p.w, p.h);
    drawAll();
  }
  const phases = (place) => ART.phases(P(), place);
  function drawAll() {
    const p = P();
    phase = phases(game.place);
    // pegs (a peg under a gear is hidden by the gear)
    L.pegs.innerHTML = p.pegs.map((g) => `<g transform="translate(${g.x * U} ${g.y * U}) scale(${tiny.toFixed(2)})">${ART.peg(0, 0)}</g>`).join("");
    L.gears.innerHTML = ""; L.dials.innerHTML = ""; L.crank.innerHTML = "";
    gearEls = {};
    const add = (i, k, crank) => {
      const g = pos(i), outer = el("g", { transform: `translate(${g.x * U} ${g.y * U})`, class: "gear" + (crank ? " crank" : ""), "data-i": i }, crank ? L.crank : L.gears);
      const pop = el("g", { class: "pop" }, outer);
      const rot = el("g", { transform: `rotate(${(phase[i] || 0).toFixed(2)})` }, pop);
      rot.innerHTML = ART.gear(k, { crank });
      pop.insertAdjacentHTML("beforeend", ART.gearShine(k, { crank }));
      let arm = null;
      if (crank) { arm = el("g", {}, pop); arm.innerHTML = ART.crankArm(); }
      gearEls[i] = { outer, pop, rot, arm, k };
    };
    add("c", CRANK, true);
    p.pegs.forEach((_, i) => { if (game.place[i]) add(i, game.place[i]); });
    // an empty clock peg gets a dashed ring: a gear goes under this clock
    // (drawn over the gears, so a neighbour's teeth never hide it)
    p.pegs.forEach((g, i) => { if (g.clock && !game.place[i]) L.dials.insertAdjacentHTML("beforeend", `<circle cx="${g.x * U}" cy="${g.y * U}" r="${(1.12 * U).toFixed(1)}" fill="none" stroke="#a87a52" stroke-width="3" stroke-dasharray="7 6" pointer-events="none"/>`); });
    // clock faces sit on their pegs whether or not a gear is behind them
    const cs = ART.clockStyles(p);
    p.pegs.forEach((g, i) => {
      if (!g.clock) return;
      const d = el("g", { transform: `translate(${g.x * U} ${g.y * U})`, class: "clock", "data-i": i }, L.dials);
      const sh = el("g", { class: "shake" }, d);
      sh.innerHTML = ART.dial(g.clock, null, cs[i]);
      const hand = el("g", { class: "hand" }, sh); hand.innerHTML = ART.hand(cs[i]);
      const pl = el("g", { transform: `scale(${tiny.toFixed(2)})` }, sh); pl.innerHTML = ART.plate(g.clock, SPEED[g.clock.k], ART.plateSpot(p, i, tiny));
      if (gearEls[i]) gearEls[i].hand = hand; else gearEls["h" + i] = { hand };
      gearEls[i] = gearEls[i] || { hand };
      gearEls[i].dial = d; gearEls[i].shake = sh; gearEls[i].hand = hand;
    });
    drawGhosts(); drawMarks(); drawTray();
  }
  // where the picked-up gear fits: a dashed ring on each free peg it fits on
  function drawGhosts(k = sel, over = -1) {
    if (!L.ghosts) return;
    let s = "";
    if (k && game && !game.solved) {
      P().pegs.forEach((g, i) => {
        if (game.place[i]) return;
        const ok = !Gears.canPlace(P(), game.place, i, k);
        if (!ok) return;
        const x = g.x * U, y = g.y * U;
        s += `<circle cx="${x}" cy="${y}" r="${KINDS[k].r * U}" fill="${i === over ? "rgba(255,250,243,0.45)" : "none"}" stroke="#fffaf3" stroke-width="${i === over ? 4 : 3}" stroke-dasharray="9 7" class="ghost"/>`;
      });
    }
    L.ghosts.innerHTML = s;
  }
  function drawMarks() {
    if (!L.marks) return;
    L.marks.innerHTML = marks.map((m) => `<g transform="translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) scale(${tiny.toFixed(2)})" class="mark-in">${ART.mark(m.ok)}</g>`).join("");
  }
  function clearMarks() { if (marks.length) { marks = []; drawMarks(); } }
  function setAngles(theta, dirs) {
    for (const i in gearEls) {
      const e = gearEls[i];
      if (!e.rot && !e.hand) continue;
      const k = kindAt(i === "c" ? "c" : +i), d = dirs ? dirs[i === "c" ? P().pegs.length : +i] || 0 : 0;
      const sp = k ? KINDS[CRANK].t / KINDS[k].t : 0, a = d * sp * theta;
      if (e.rot) e.rot.setAttribute("transform", `rotate(${((phase[i] || 0) + a).toFixed(2)})`);
      if (e.arm) e.arm.setAttribute("transform", `rotate(${a.toFixed(2)})`);
      if (e.hand) e.hand.setAttribute("transform", `rotate(${(a % 360).toFixed(2)})`);
    }
  }

  /* ---------- the tray ---------- */
  function drawTray() {
    const left = Gears.trayLeft(P(), game.place), tray = $("tray");
    const kinds = ORDER.filter((k) => P().tray[k]);
    tray.innerHTML = kinds.map((k) => `<button class="chip${sel === k ? " sel" : ""}${left[k] ? "" : " empty"}" data-k="${k}" aria-pressed="${sel === k}" aria-label="${KINDS[k].name} gear, ${left[k]} left, turns ${SPEED[k]}">` +
      `<span class="chip-pic k-${k}">${ART.chipGear(k)}</span><span class="chip-speed">${SPEED[k]}</span><span class="chip-n">${left[k]}</span></button>`).join("");
    $("crank-btn").classList.toggle("ready", ORDER.every((k) => !left[k]) && !game.solved);
  }
  function pick(k) {
    if (game.solved || testing) return;
    const left = Gears.trayLeft(P(), game.place);
    if (sel === k || !left[k]) sel = null; else { sel = k; Sfx.pick(); }
    drawTray(); drawGhosts();
  }

  /* ---------- moves ---------- */
  function commit(next, how) {
    game.hist.push(game.place.slice()); if (game.hist.length > 80) game.hist.shift();
    game.place = next;
    clearMarks(); L.fx.querySelectorAll(".point-ring").forEach((e) => e.remove());
    const left = Gears.trayLeft(P(), game.place);
    if (sel && !left[sel]) sel = null;
    drawAll(); persist(); tip("");
    if (how === "place") Sfx.place(); else if (how === "lift") Sfx.lift();
  }
  function tryPlace(k, i, from) {
    const p = P();
    if (game.place[i] && from !== i) { bump(i); tip("That peg already has a gear. Tap it to lift it off."); return false; }
    const next = game.place.slice(); if (from != null && from !== "tray") next[from] = null;
    const why = Gears.canPlace(p, next, i, k);
    if (why) { bump(i); Sfx.nope(); tip(why === "edge" ? `A ${KINDS[k].name} gear won't fit here: it would stick off the wall.` : `No room here: a ${KINDS[k].name} gear would bump into another gear.`, 3200); return false; }
    next[i] = k;
    commit(next, "place");
    popGear(i);
    return true;
  }
  function lift(i) {
    const k = game.place[i]; if (!k) return;
    const next = game.place.slice(); next[i] = null;
    commit(next, "lift");
    sel = k; drawTray(); drawGhosts();
  }
  function undo() {
    if (!game || game.solved || testing || !game.hist.length) return;
    game.place = game.hist.pop(); sel = null; clearMarks(); drawAll(); persist(); Sfx.undo(); tip("");
  }
  function restart() {
    if (!game || game.solved || testing || !game.place.some(Boolean)) return;
    game.hist.push(game.place.slice()); game.place = game.place.map(() => null); sel = null;
    clearMarks(); drawAll(); persist(); Sfx.undo(); tip("All the gears are back in the tray. Undo puts them back.", 3200);
  }
  function popGear(i) { const e = gearEls[i]; if (!e) return; e.pop.classList.remove("pop-in"); void e.pop.getBoundingClientRect(); e.pop.classList.add("pop-in"); }
  function bump(i) {
    const g = P().pegs[i]; if (!g) return;
    const r = el("circle", { cx: g.x * U, cy: g.y * U, r: 16, class: "tap-ring" }, L.fx); setTimeout(() => r.remove(), 600);
  }

  /* ---------- hint: a wrong gear comes off first, else one right gear goes on ---------- */
  function hint() {
    if (!game || game.solved || testing) return;
    const p = P(), a = p.answer;
    // wrong: a gear of the wrong size on an answer peg, or a spare that gets in the answer's way (it overlaps an
    // answer gear, or it jams the train). A spare that's in nobody's way stays: spare gears are fine.
    const inTheWay = (i) => {
      const cfg = a.slice(); cfg[i] = game.place[i];
      if (a.some((k, j) => k && j !== i && Gears.touch(p.pegs[i], game.place[i], p.pegs[j], k) === 2)) return true;
      return !Gears.run(p, cfg).ok;
    };
    const wrong = game.place.map((k, i) => (k && (a[i] ? k !== a[i] : inTheWay(i)) ? i : -1)).filter((i) => i >= 0);
    game.hints++;
    if (wrong.length) {
      const i = wrong[0], g = p.pegs[i];
      const next = game.place.slice(); next[i] = null;
      commit(next, "lift"); Sfx.hint();
      marks = [{ x: g.x * U + 0.6 * U, y: g.y * U + 0.6 * U, ok: false }]; drawMarks();
      tip(`That ${KINDS[game.hist[game.hist.length - 1][i]].name} gear didn't belong there. It's back in the tray.`, 4200);
      return;
    }
    // the next missing gear along the answer's train, nearest the crank first
    const miss = a.map((k, i) => (k && !game.place[i] ? i : -1)).filter((i) => i >= 0);
    if (!miss.length) { game.hints--; tip("Every gear it needs is in place. Turn the crank!", 3000); $("crank-btn").classList.add("nudge"); setTimeout(() => $("crank-btn").classList.remove("nudge"), 1800); return; }
    const touchesTrain = (i) => [{ x: p.crank.x, y: p.crank.y, k: CRANK }].concat(p.pegs.map((g, j) => ({ x: g.x, y: g.y, k: game.place[j] })).filter((g) => g.k))
      .some((g) => Gears.touch(p.pegs[i], a[i], g, g.k) === 1);
    const d2c = (i) => (p.pegs[i].x - p.crank.x) ** 2 + (p.pegs[i].y - p.crank.y) ** 2;
    miss.sort((x, y) => (touchesTrain(y) - touchesTrain(x)) || d2c(x) - d2c(y));
    const i = miss[0], next = game.place.slice(); next[i] = a[i];
    commit(next, "place"); popGear(i); Sfx.hint();
    const ck = p.pegs[i].clock;
    tip(ck ? `This clock wants ${SPEED[ck.k]}, so a ${KINDS[a[i]].name} gear goes under it.` : `Here's one: a ${KINDS[a[i]].name} gear goes on this peg.`, 3600);
    persist();
  }

  /* ---------- the crank: test the train ---------- */
  function where(i) {
    const p = P(), g = p.pegs[i], clocks = p.pegs.filter((q) => q.clock);
    if (clocks.length < 2) return "The clock";
    const col = g.x < p.w / 3 ? "left" : g.x > (2 * p.w) / 3 ? "right" : "middle", row = g.y < p.h / 3 ? "top" : g.y > (2 * p.h) / 3 ? "bottom" : "middle";
    const same = (f) => clocks.filter((q) => f(q) === f(g)).length;
    const cf = (q) => (q.x < p.w / 3 ? 0 : q.x > (2 * p.w) / 3 ? 2 : 1), rf = (q) => (q.y < p.h / 3 ? 0 : q.y > (2 * p.h) / 3 ? 2 : 1);
    if (same(rf) === 1 && row !== "middle") return `The ${row} clock`;
    if (same(cf) === 1 && col !== "middle") return `The clock on the ${col}`;
    return row === "middle" && col === "middle" ? "The middle clock" : `The ${row === "middle" ? "" : row + " "}${col === "middle" ? "middle" : col} clock`.replace("  ", " ");
  }
  function verdict(r) {
    const p = P();
    const wrongClocks = r.clocks.filter((c) => c.why);
    if (r.clocks.some((c) => c.why === "empty")) { const c = r.clocks.find((x) => x.why === "empty"); return `${where(c.i)} needs a gear on its peg to turn its hand.`; }
    if (r.jam) return "Jammed! These gears make a ring and push against each other. Take one out of the ring.";
    const c = wrongClocks[0];
    if (c) {
      const g = p.pegs[c.i], more = wrongClocks.length > 1 ? ` (${wrongClocks.length} clocks aren't right yet.)` : "";
      if (c.why === "still") return `${where(c.i)} isn't turning: its gear doesn't reach the crank's gears.${more}`;
      if (c.why === "fast") return `${where(c.i)} turns too fast: it wants ${SPEED[g.clock.k]}. Try a bigger gear.${more}`;
      if (c.why === "slow") return `${where(c.i)} turns too slowly: it wants ${SPEED[g.clock.k]}. Try a smaller gear.${more}`;
    }
    return "";
  }
  function stopTest() { if (testing) { cancelAnimationFrame(testing.raf); testing = null; } }
  function turnCrank() {
    if (!game || testing || show) return;
    if (game.solved) { tip("Every clock is right. Tap New for another wall.", 3000); return; }
    sel = null; drawTray(); drawGhosts(); clearMarks();
    const p = P(), r = Gears.run(p, game.place), n = p.pegs.length;
    const dirs = r.dir.slice();
    if (r.ok) { record(); win(); return; }
    Sfx.crank(r.jam ? 0.6 : 3);
    const t0 = performance.now(), dur = r.jam ? 900 : 3000;
    const done = () => {
      testing = null;
      setAngles(0, null);
      // marks: a tick on each right clock, a cross and a shake on each wrong one; crosses on a jam's meshes
      marks = [];
      r.clocks.forEach((c) => {
        const g = p.pegs[c.i];
        marks.push({ x: g.x * U + 0.62 * U, y: g.y * U + 0.62 * U, ok: !c.why });
        if (c.why) { const sh = gearEls[c.i] && gearEls[c.i].shake; if (sh) { sh.classList.remove("shake-no"); void sh.getBoundingClientRect(); sh.classList.add("shake-no"); } }
      });
      if (r.jam) r.jamEdges.forEach(([a, b]) => { const A = a === n ? p.crank : p.pegs[a], B = b === n ? p.crank : p.pegs[b]; marks.push({ x: ((A.x + B.x) / 2) * U, y: ((A.y + B.y) / 2) * U, ok: false }); });
      // a clock that isn't turning: cross the gears that don't reach the crank, so the gap in the train shows
      else if (r.clocks.some((c) => c.why === "still")) r.idle.forEach((i) => { if (!p.pegs[i].clock) { const g = p.pegs[i]; marks.push({ x: g.x * U, y: g.y * U, ok: false }); } });
      drawMarks();
      const text = verdict(r);
      const about = r.clocks.find((c) => c.why === "empty") || (!r.jam && r.clocks.find((c) => c.why));
      if (about) { const g = p.pegs[about.i]; el("circle", { cx: g.x * U, cy: g.y * U, r: ART.DIAL + 8, class: "point-ring" }, L.fx); }
      if (r.clocks.some((c) => !c.why) && !r.clocks.some((c) => c.why)) Sfx.good(); else Sfx.nope();
      tip(text, 0);
      drawTray();
    };
    if (reduceMotion()) { done(); return; }
    const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    const frame = (now) => {
      const x = Math.min(1, (now - t0) / dur);
      if (r.jam) {
        // it tries to turn and springs back, twice
        const a = Math.sin(x * Math.PI * 2) * 9 * (1 - x * 0.3);
        const e = gearEls.c; e.rot.setAttribute("transform", `rotate(${(phase.c + a).toFixed(2)})`); e.arm.setAttribute("transform", `rotate(${a.toFixed(2)})`);
      } else setAngles(720 * ease(x), dirs);
      if (x < 1) testing.raf = requestAnimationFrame(frame); else done();
    };
    testing = { raf: requestAnimationFrame(frame) };
    tip(r.jam ? "" : "Turning...", 0);
  }

  /* ---------- messages ---------- */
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
  })("clockwork-workshop-tips", "#hint-toast.tipline");
  let tipTimer = 0;
  function tip(text, ms = 0, isTip = false) {   // isTip: the opening how-to line (first 3 games only)
    const t = $("hint-toast");
    t.classList.toggle("tipline", isTip); t.style.visibility = ""; t.style.opacity = "";
    clearTimeout(tipTimer);
    if (!text) { t.hidden = true; return; }
    t.textContent = text; t.hidden = false;
    t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    if (ms) tipTimer = setTimeout(() => { t.hidden = true; }, ms);
  }

  /* ---------- fitting the wall to the screen ---------- */
  function fitBoard() {
    if (!game) return;
    const wrap = $("board-wrap"), top = wrap.getBoundingClientRect().top + scrollY;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const below = side ? 0 : [".hint-slot", ".shelf", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const padTop = parseFloat(getComputedStyle($("app")).paddingTop) || 10;
    const h = Math.max(160, side ? innerHeight - padTop - pad - 8 : innerHeight - top - below - pad - 6);
    const p = P(), ratio = (p.w * U + 2 * F + 8) / (p.h * U + 2 * F + 8);
    wrap.style.setProperty("--fit-w", Math.floor(h * ratio) + "px");
    const ppu = (board.getBoundingClientRect().width / (p.w * U + 2 * F + 8)) * U;
    const t = ppu > 0 ? Math.max(1, Math.min(1.5, 25 / ppu)) : 1;
    if (Math.abs(t - tiny) > 0.04) { tiny = t; if (!testing && !show) { if (game.solved) { drawAll(); finishedLook(); } else drawAll(); } }
    drawWall();
  }
  addEventListener("resize", () => { fitBoard(); });

  /* ---------- pointer: tap a tray gear then a peg, or drag; tap a placed gear to lift it; tap the crank to test ---------- */
  function svgPoint(ev) {
    const m = board.getScreenCTM(); if (!m) return null;
    const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    return { x: pt.x / U, y: pt.y / U, scale: m.a };
  }
  // what's under a point on the wall: a placed gear, the crank, or the nearest peg within reach
  function hitAt(pt) {
    if (!pt) return null;
    const p = P(), px = (24 / pt.scale) / U;
    const dd = (g) => Math.hypot(g.x - pt.x, g.y - pt.y);
    if (dd(p.crank) <= KINDS[CRANK].r + 0.1) return { crank: true };
    let best = null, bd = 1e9;
    p.pegs.forEach((g, i) => {
      const d = dd(g), k = game.place[i];
      if (k && d <= Math.max(KINDS[k].r + 0.1, px) && d < bd) { best = i; bd = d; }
    });
    if (best != null) return { peg: best };
    p.pegs.forEach((g, i) => { const d = dd(g), reach = Math.max(0.95, px, g.clock ? ART.DIAL / U + 0.05 : 0); if (!game.place[i] && d <= reach && d < bd) { best = i; bd = d; } });
    return best != null ? { peg: best } : null;
  }
  let drag = null;   // { k, from: "tray" | peg, x0, y0, id, moving, ghost }
  const hold = HOUSE_KIT.hold({ end: (cancelled) => endDrag(null, cancelled) });
  function startPress(ev, k, from) {
    if (!game || game.solved || testing || show) return;
    if (!hold.start(ev)) return;
    drag = { k, from, x0: ev.clientX, y0: ev.clientY, id: ev.pointerId, moving: false, ghost: null, over: -1 };
  }
  function ghostAt(ev) {
    const m = board.getScreenCTM(), sc = m ? m.a : 1, R = (KINDS[drag.k].r + 0.18) * U * sc;
    if (!drag.ghost) {
      const d = document.createElement("div"); d.className = "drag-ghost";
      d.innerHTML = `<svg viewBox="${-(KINDS[drag.k].r + 0.18) * U} ${-(KINDS[drag.k].r + 0.18) * U} ${2 * (KINDS[drag.k].r + 0.18) * U} ${2 * (KINDS[drag.k].r + 0.18) * U}">${ART.gear(drag.k)}</svg>`;
      document.body.appendChild(d); drag.ghost = d;
    }
    const lift = ev.pointerType === "mouse" ? 0 : Math.min(56, 22 + R * 0.4);
    drag.gx = ev.clientX; drag.gy = ev.clientY - lift;
    Object.assign(drag.ghost.style, { width: 2 * R + "px", height: 2 * R + "px", left: drag.gx - R + "px", top: drag.gy - R + "px" });
  }
  function moveDrag(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    if (!drag.moving && Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) > 9) {
      drag.moving = true; sel = null;
      if (drag.from !== "tray") {   // lift the gear off its peg while it's held
        const e = gearEls[drag.from]; if (e && e.outer) e.outer.style.opacity = "0.25";
      }
      Sfx.pick(); drawTray();
    }
    if (!drag.moving) return;
    ev.preventDefault();
    ghostAt(ev);
    const h = hitAt(svgPoint({ clientX: drag.gx, clientY: drag.gy }));
    const over = h && h.peg != null && (game.place[h.peg] == null || h.peg === drag.from) ? h.peg : -1;
    if (over !== drag.over) { drag.over = over; drawGhosts(drag.k, over); }
    else if (!L.ghosts.childNodes.length) drawGhosts(drag.k, over);
  }
  function endDrag(ev, cancelled) {
    const d = drag; drag = null; hold.clear();
    if (!d) return;
    if (d.ghost) d.ghost.remove();
    if (d.from !== "tray" && gearEls[d.from] && gearEls[d.from].outer) gearEls[d.from].outer.style.opacity = "";
    if (cancelled) { drawGhosts(); drawTray(); return; }
    if (!d.moving) {   // a tap
      if (d.from === "tray") pick(d.k);
      else lift(d.from);
      return;
    }
    const h = hitAt(svgPoint({ clientX: d.gx, clientY: d.gy }));
    if (h && h.peg != null && h.peg !== d.from) { if (!tryPlace(d.k, h.peg, d.from)) drawGhosts(); }
    else if (h && h.peg === d.from) { drawGhosts(); }
    else if (d.from !== "tray") { const next = game.place.slice(); next[d.from] = null; commit(next, "lift"); }
    else drawGhosts();
    drawTray();
  }
  $("tray").addEventListener("pointerdown", (ev) => {
    const b = ev.target.closest(".chip"); if (!b) return;
    ev.preventDefault();
    const k = b.dataset.k, left = Gears.trayLeft(P(), game.place);
    if (!left[k]) { if (sel === k) pick(k); tip(`No ${KINDS[k].name} gears left in the tray.`, 2200); return; }
    startPress(ev, k, "tray");
  });
  board.addEventListener("pointerdown", (ev) => {
    if (!game || show) return;
    if (game.solved) return;
    const h = hitAt(svgPoint(ev));
    if (!h) return;
    ev.preventDefault();
    if (h.crank) { turnCrank(); return; }
    const i = h.peg;
    if (game.place[i]) { startPress(ev, game.place[i], i); return; }
    // an empty peg: put the picked gear on it (or the only kind left)
    if (testing) return;
    const left = Gears.trayLeft(P(), game.place), kinds = ORDER.filter((k) => left[k]);
    const k = sel || (kinds.length === 1 ? kinds[0] : null);
    if (!k) { bump(i); tip(kinds.length ? "Pick a gear from the tray first, then tap a peg." : "The tray is empty. Turn the crank to test!", 2600); if (kinds.length) { $("tray").classList.remove("wiggle"); void $("tray").offsetWidth; $("tray").classList.add("wiggle"); } return; }
    tryPlace(k, i, "tray");
  });
  addEventListener("pointermove", moveDrag, { passive: false });
  addEventListener("pointerup", (ev) => { if (drag && ev.pointerId === drag.id) endDrag(ev, false); });
  addEventListener("pointercancel", (ev) => { if (drag && ev.pointerId === drag.id) hold.cancel(); });
  $("crank-btn").addEventListener("click", turnCrank);

  /* ---------- the win show ----------
   * The crank turns twice and every gear with it; every clock hand comes round to twelve at the same moment and all
   * the clocks chime a quarter phrase together; the brass workshop bell comes down on its chain over the wall and its
   * little hammer strikes it three times; glints run round the gears. 1.2 s of grace, then a tap skips to the end. */
  let cardAt = 0;
  function record() {
    game.solved = true;
    firstTips.done(game.puzzle);
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0 });
    s.solved++;
    store.made = (store.made | 0) + 1;
    game.t = clock.stop();
    if (game.t > 0 && !(store.bestTimes[game.key] <= game.t)) store.bestTimes[game.key] = game.t;
    clock.best = store.bestTimes[game.key] || null;
    persist();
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
  // the workshop bell: built once, hung on its chain from the top of the wall, over a spot that hides no clock
  function bellSpot() {
    const p = P(), w = p.w * U, h = p.h * U, B = ART.BELL_BOX, s = Math.min(1.5, Math.max(1.0, (p.w / 8) * 0.85));
    const clocks = p.pegs.filter((g) => g.clock).map((g) => ({ x: g.x * U, y: g.y * U, r: ART.DIAL + 0.95 * U }));
    let best = null;
    for (let cx = -B.x0 * s; cx <= w - B.x1 * s; cx += U / 4) {
      for (let cy = 12 - B.y0 * s; cy <= h - 6 - B.y1 * s; cy += U / 4) {
        const L0 = cx + B.x0 * s, R0 = cx + B.x1 * s, T0 = cy + B.y0 * s, D0 = cy + B.y1 * s;
        let hit = 0;
        clocks.forEach((c) => {
          const dx = Math.max(0, Math.max(L0 - c.x, c.x - R0)), dy = Math.max(0, Math.max(T0 - c.y, c.y - D0)), d = Math.hypot(dx, dy);
          if (d < c.r) hit += c.r - d;
          // the chain above the stand mustn't cross a clock either
          const cd = Math.abs(c.x - cx); if (c.y < T0 + c.r && cd < c.r * 0.8) hit += c.r * 0.8 - cd;
        });
        const score = hit * 100 + (cy + B.y0 * s) * 0.4 + Math.abs(cx - w / 2) * 0.25;
        if (!best || score < best.score) best = { cx, cy, s, score };
      }
    }
    return best || { cx: w / 2, cy: 12 - B.y0 * s, s };
  }
  function hangBell() {
    const { cx, cy, s } = bellSpot(), p = P();
    L.bell.innerHTML = "";
    // the bell comes in from behind the top of the frame: everything is clipped to the wall
    const cid = "bl-clip-" + Math.random().toString(36).slice(2, 7);
    el("defs", {}, L.bell).innerHTML = `<clipPath id="${cid}"><rect x="0" y="0" width="${p.w * U}" height="${p.h * U}"/></clipPath>`;
    const clip = el("g", { "clip-path": `url(#${cid})` }, L.bell);
    const swing = el("g", { class: "bl-swing" }, clip);
    const place = el("g", { transform: `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${s.toFixed(2)})` }, swing);
    const parts = ART.bell();
    // the chain: brass links from the top of the wall down to the eye
    const top = -cy / s - 4, links = [];
    for (let y = -87, k = 0; y > top; y -= 7, k++) links.push(k % 2 ? `<rect x="-1.6" y="${(y - 6).toFixed(1)}" width="3.2" height="8" rx="1.6" fill="#b98222" stroke="${ART.INK}" stroke-width="1.4"/>` : `<ellipse cx="0" cy="${(y - 2).toFixed(1)}" rx="3.4" ry="4.6" fill="none" stroke="#b98222" stroke-width="2.4"/>`);
    el("g", {}, place).innerHTML = links.join("");
    el("g", {}, place).innerHTML = parts.frame;
    const rings = el("g", { class: "bl-rings" }, place); rings.innerHTML = parts.rings;
    const bellG = el("g", { class: "bl-bell" }, place); bellG.innerHTML = parts.bell;
    const hammer = el("g", { class: "bl-hammer" }, place); hammer.innerHTML = parts.hammer;
    // down it comes (a bounce on the chain), all the way from above the wall
    const fall = cy + ART.BELL_BOX.y1 * s + 10;
    swing.animate([{ transform: `translateY(${-fall}px)` }, { transform: "translateY(8px)", offset: 0.6 }, { transform: "translateY(-4px)", offset: 0.8 }, { transform: "translateY(0px)" }],
      { duration: 1100, easing: "cubic-bezier(.3, 1.1, .5, 1)", fill: "both" });
    return { swing, bell: bellG, hammer, rings, fall };
  }
  function liftBell(b) { b.swing.animate([{ transform: "translateY(0px)" }, { transform: `translateY(${-b.fall}px)` }], { duration: 700, easing: "ease-in", fill: "both" }); }
  // one strike: the mallet draws back and taps (contact at the strike's time), the bell swings, the arcs step out
  function strikeBell(b) {
    [[b.hammer, "tap"], [b.bell, "ring"], [b.rings, "spread"]].forEach(([e, c]) => { e.classList.remove(c); void e.getBoundingClientRect(); e.classList.add(c); });
  }
  function finishedLook() {
    stopTest();
    setAngles(0, null);
    clearMarks();
    // a tick on every clock
    const p = P();
    marks = p.pegs.map((g) => (g.clock ? { x: g.x * U + 0.62 * U, y: g.y * U + 0.62 * U, ok: true } : null)).filter(Boolean);
    drawMarks();
    L.bell.innerHTML = "";   // the bell only visits for the show, so the finished wall is all in view
    drawTray(); drawGhosts(null);
  }
  function win() {
    stopShow(); Sfx.stopWin(); tip("");
    fillWinCard();
    const toCard = () => { stopShow(); if (game && game.solved) { finishedLook(); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { finishedLook(); setTimeout(toCard, 900); return; }
    const p = P(), r = Gears.run(p, game.place), dirs = r.dir, clocks = p.pegs.map((g, i) => (g.clock ? i : -1)).filter((i) => i >= 0);
    const gearIds = Object.keys(gearEls).filter((i) => gearEls[i].rot);
    // the plan (seconds): the crank's two turns, the clocks' chime, the bell's drop, its three strikes, the glints, the end
    const plan = { turn: 3.0, chime: 3.05, drop: 3.5, strikes: [4.6, 5.25, 5.9], glints: 4.0, end: 8.0 };
    plan.clocks = clocks.length;
    Sfx.win(plan);
    const timers = [], rafs = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    const t0 = performance.now(), ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    // the gears: two eased turns, then a slow steady turn for the rest of the show
    const spin = (now) => {
      const s = (now - t0) / 1000;
      const th = s < plan.turn ? 720 * ease(s / plan.turn) : 720 + (s - plan.turn) * 40 * Math.min(1, (s - plan.turn) / 0.8) - (s > plan.turn + 0.8 ? 0 : 0);
      setAngles(Math.min(th, 720 + (plan.end - plan.turn) * 40), dirs);
      if (s < plan.end) rafs.push(requestAnimationFrame(spin));
    };
    rafs.push(requestAnimationFrame(spin));
    // the hands come to twelve: every clock strikes, a gold ring bursts round each face
    at(plan.chime, () => {
      clocks.forEach((i, k) => {
        const g = p.pegs[i], e = gearEls[i];
        if (e && e.shake) { e.shake.classList.remove("strike"); void e.shake.getBoundingClientRect(); e.shake.classList.add("strike"); }
        const ring = el("circle", { cx: g.x * U, cy: g.y * U, r: ART.DIAL + 4, class: "chime-ring" }, L.fx);
        ring.style.animationDelay = k * 0.06 + "s";
        marks.push({ x: g.x * U + 0.62 * U, y: g.y * U + 0.62 * U, ok: true });
      });
      drawMarks();
    });
    let bl = null;
    at(plan.drop, () => { bl = hangBell(); });
    at(plan.end - 0.8, () => { if (bl) liftBell(bl); });   // and goes back up
    // the hammer's tap lands on each strike (its swing starts 0.2 s before)
    plan.strikes.forEach((t) => at(t - 0.2, () => { if (bl) strikeBell(bl); }));
    // glints: one after another round the gears, each at a tooth tip
    const R0 = P().pegs.length;
    gearIds.forEach((id, k) => {
      const tt = plan.glints + (k / Math.max(1, gearIds.length)) * 3.2;
      at(tt, () => {
        const g = pos(id === "c" ? "c" : +id), kk = kindAt(id === "c" ? "c" : +id), rr = KINDS[kk].r * U + 6, a = ((k * 137) % 360) * Math.PI / 180;
        const gl = el("g", { transform: `translate(${(g.x * U + rr * Math.sin(a)).toFixed(1)} ${(g.y * U - rr * Math.cos(a)).toFixed(1)})` }, L.fx);
        const inner = el("g", { class: "glint" }, gl); inner.innerHTML = ART.glint(kk === "s" ? 9 : 12);
        at(1.0, () => gl.remove());
      });
    });
    void R0;
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(plan.end + 0.4, toCard);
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
  function thumb() {
    // a small picture of the finished wall (no plates: the card is small)
    const sc = ART.scene(P(), game.place, { sw: 4, plates: false });
    return `<svg viewBox="${sc.viewBox}" aria-hidden="true">${sc.svg}</svg>`;
  }
  function fillWinCard() {
    const p = P(), hints = game.hints | 0, n = store.stats[game.key] ? store.stats[game.key].solved : 1;
    const gears = game.place.filter(Boolean).length, clocks = p.pegs.filter((g) => g.clock).length;
    $("win-thumb").innerHTML = thumb();
    $("win-info").textContent = `${DIFF_NAME[p.diff]} · ${gears} gears, ${clocks} ${clocks === 1 ? "clock" : "clocks"}` + (hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
    $("win-best").textContent = `Walls finished on ${DIFF_NAME[p.diff]}, ${SIZE_NAME[p.size].toLowerCase()}: ${n}`;
    clock.bestLine($("win-best-t"));   // the house "New best time!" line: the time just stopped against the BEST it beat
  }
  function cardOverBoard() {
    const card = $("win-modal").querySelector(".win-card"), r = $("board-wrap").getBoundingClientRect();
    card.style.marginTop = "";
    const c = card.getBoundingClientRect(), want = r.top + r.height / 2 - c.height / 2;
    const top = Math.max(8, Math.min(innerHeight - c.height - 8, want));
    card.style.marginTop = (top - c.top) * 2 + "px";
  }
  function showWinCard() { $("win-modal").hidden = false; cardAt = performance.now(); cardOverBoard(); $("win-new-btn").focus({ preventScroll: true }); }
  function closeWinCard() { $("win-modal").hidden = true; }

  /* ---------- How to play: three captioned pictures, a tap anywhere closes it ---------- */
  let howPage = 0;
  function howPics() {
    // gear(x, y, kind, resting angle, spin class): the resting angles put meshed teeth between each other
    const g = (x, y, k, a, spin, crank) => `<g transform="translate(${x} ${y}) rotate(${a})"><g class="${spin}">${ART.gear(k, { crank })}${crank ? ART.crankArm() : ""}</g></g>`;
    const bg = (w, h) => `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="16" fill="${COL.board}" stroke="${ART.INK}" stroke-width="4"/>`;
    const tag = (x, y, t, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-27" y="-16" width="54" height="32" rx="16" fill="#f8e2a0" stroke="${ART.INK}" stroke-width="2.6"/><text y="8" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="22" fill="#4a2f1c">${t}</text></g>`;
    // 1: the crank and a gear that touches it: one turns the other
    const p1 = `<svg viewBox="0 0 340 200">${bg(340, 200)}${g(90, 100, "m", 0, "sp-cw", true)}${g(250, 100, "m", 258.75, "sp-ccw")}</svg>`;
    // 2: sizes and speeds: a small gear turns twice as fast as the crank, a big one half as fast
    const p2 = `<svg viewBox="0 0 540 340">${bg(540, 340)}${g(130, 190, "m", 0, "sp-cw", true)}${g(130, 70, "s", 157.5, "sp-ccw2")}${g(370, 190, "l", 264.38, "sp-ccw5")}` +
      `${tag(205, 70, "x2", 1.5)}${tag(130, 290, "x1", 1.5)}${tag(370, 190, "x\u00bd", 1.6)}</svg>`;
    // 3: a clock: its plate shows how fast it must turn; a small gear behind turns it x2
    const p3 = `<svg viewBox="0 0 340 200">${bg(340, 200)}${g(110, 110, "m", 0, "sp-cw", true)}${g(230, 110, "s", 247.5, "sp-ccw2")}` +
      `<g transform="translate(230 110)">${ART.dial({ dir: -1, k: "s" })}<g class="sp-ccw2">${ART.hand()}</g>${ART.plate({ dir: -1, k: "s" }, "x2")}</g></svg>`;
    return [p1, p2, p3];
  }
  const HOW = [
    ["<b>Put gears</b> from the tray on the pegs: tap a gear, then a peg (or drag it). Gears that touch <b>turn each other</b>.", 0],
    ["<b>Small gears spin fast, big ones slow.</b> A small gear turns twice as fast as the crank (x2), a middle one the same (x1), a big one half as fast (x\u00bd).", 1],
    ["Each <b>clock needs a gear under it</b>: the gear's size sets its speed, and the plate shows <b>how fast</b> it must turn. Gears can't overlap. <b>Spare gears are fine.</b> Then <b>turn the crank</b>!", 2],
  ];
  function setHow(i) {
    howPage = Math.max(0, Math.min(HOW.length - 1, i));
    const pics = howPics();
    $("how-pic").innerHTML = pics[HOW[howPage][1]];
    $("how-cap").innerHTML = HOW[howPage][0];
    $("how-dots").innerHTML = HOW.map((_, k) => `<span class="${k === howPage ? "on" : ""}"></span>`).join("");
    $("how-back").disabled = howPage === 0;
    $("how-next").textContent = howPage === HOW.length - 1 ? "Got it" : "Next";
  }
  function openHow() { if (show) show.finish(); setHow(0); $("how-modal").hidden = false; $("how-modal").querySelector(".card").scrollTop = 0; $("how-next").focus({ preventScroll: true }); }
  function closeHow() { $("how-modal").hidden = true; }
  $("how-btn").onclick = openHow;
  HOUSE_CLOCK.mountSwitch($("how-sw"));   // "Show the clock", one switch for the whole arcade
  $("how-next").addEventListener("click", (ev) => { ev.stopPropagation(); if (howPage === HOW.length - 1) closeHow(); else { setHow(howPage + 1); Sfx.tap(); } });
  $("how-back").addEventListener("click", (ev) => { ev.stopPropagation(); setHow(howPage - 1); Sfx.tap(); });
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
  const inProgress = () => game && !game.solved && game.place.some(Boolean);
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
    if (inProgress()) ask("Start a new wall? This one will be lost.", () => { firstTips.done(game.puzzle); delete store.games[keyOf()]; newGame(); });
    else { delete store.games[keyOf()]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[keyOf()]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("Every clock is right. Tap New for another wall.", 4000); };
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
      else if (sel) { sel = null; drawTray(); drawGhosts(); }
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
  function switchTo(change) { stopTest(); persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#size-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.size !== store.size || !game) switchTo({ size: b.dataset.size }); }; });
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => { persist(); });

  /* ---------- the clockmaker's room behind everything (js/room.js): wallpaper, the workbench under the tray, and
     a window, clocks and a lamp wherever the screen has open wall ---------- */
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall");
    const rect = (q, m = 0) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left - m, y: r.top - m, w: r.width + 2 * m, h: r.height + 2 * m } : null; };
    const busy = [rect(".hf"), rect(".pickers"), rect(".hs-clock"), rect("#board-wrap", 18), rect(".shelf"), rect(".tools")].filter(Boolean);
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const shelf = rect(".shelf"), tools = rect(".tools");
    let benchY = null;
    if (shelf && !side) benchY = shelf.y - 20;
    else if (tools && h - (tools.y + tools.h) > 56) benchY = h - Math.min(130, Math.max(44, (h - tools.y - tools.h) * 0.45));
    // on a phone or a tall iPad the board hangs on two chains from a picture rail in the gap above it
    const bw = rect("#board-wrap"), pk = rect(".top .hs-strip") || rect(".pickers");
    const hang = !side && bw && pk ? { top: pk.y + pk.h, y: bw.y + bw.h * 0.012, x0: bw.x + bw.w * 0.16, x1: bw.x + bw.w * 0.84 } : null;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const tight = [rect(".hf"), rect(".pickers"), rect(".hs-clock"), rect("#board-wrap", 2), rect(".shelf"), rect(".tools")].filter(Boolean);
    svg.innerHTML = ROOM.svg(w, h, busy, benchY, hang, tight, rect("#board-wrap"));
  }
  drawWall();
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBoard);

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.games = {};
    if (SIZE_NAME[Q.get("size")]) store.size = Q.get("size");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = Gears.generate(store.size, store.diff, +(Q.get("seed") || 4242));
    const g = freshGame(p);
    if (DEMO === "mid") {
      // about half the gears placed (the ones nearest the crank), so a picture shows the game under way
      const order = p.answer.map((k, i) => (k ? i : -1)).filter((i) => i >= 0).sort((a, b) => ((p.pegs[a].x - p.crank.x) ** 2 + (p.pegs[a].y - p.crank.y) ** 2) - ((p.pegs[b].x - p.crank.x) ** 2 + (p.pegs[b].y - p.crank.y) ** 2));
      order.slice(0, Math.ceil(order.length / 2)).forEach((i) => { g.place[i] = p.answer[i]; });
    }
    startGame(g);
    if (DEMO === "solved") { game.place = p.answer.slice(); record(); drawAll(); finishedLook(); }
    if (DEMO === "win") setTimeout(() => window.__clock.demoWin(), 0);
    if (Q.get("how")) openHow();
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  // test hooks (the smoke robot, the checker and the console)
  window.__clock = {
    get game() { return game; }, store, undo, hint, restart, turnCrank, tryPlace, lift, pick, setHow, openHow,
    demoWin() {
      if (!game || game.solved) return 0;
      // every gear on its peg, then the crank turns for real, so the show plays as it does in a game
      game.place = P().answer.slice(); drawAll(); persist();
      turnCrank();
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
