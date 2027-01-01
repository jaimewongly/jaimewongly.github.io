/* Tide Pools: the rock pools, the crab's steps and the rising tide, saving, hints and the win show (the tide goes out,
 * the crab tries on its shells and keeps the best one, little fish swim in the pools and the sun goes down). */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "tide-pools-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board"), wrap = $("board-wrap");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const DIR_NAME = { N: "up", E: "right", S: "down", W: "left" };
  const { U } = ART;
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "small", diff: "easy", sound: true, games: {}, next: {}, stats: {}, bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  // a damaged save never stops the game: unknown settings go back to the defaults, broken puzzles are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    const okPath = (p, path) => Array.isArray(path) && path.every(Number.isInteger) && Tide.replay(p, path).ok;
    if (!Tide.SIZES[store.size]) store.size = "small";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "next", "stats", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.next) if (!Tide.valid(store.next[k])) delete store.next[k];
    for (const k in store.games) {
      const g = store.games[k], p = g && g.puzzle;
      if (!obj(g) || !Tide.valid(p)) { delete store.games[k]; continue; }
      if (!okPath(p, g.path)) g.path = [];
      if (g.before && !okPath(p, g.before)) g.before = null;
      g.hints = g.hints | 0;
      g.t = Math.max(0, +g.t || 0);   // the seconds on the clock so far (consistency pass 2026-12-30)
      g.solved = g.solved === true && Tide.replay(p, g.path).won;
      if (!Number.isInteger(g.look)) g.look = -1;
    }
    for (const k in store.bestTimes) if (!(store.bestTimes[k] > 0)) delete store.bestTimes[k];
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; s.par = s.par | 0; }
  }
  const keyOf = () => `${store.size}-${store.diff}`;

  /* ---------- making puzzles (in a worker, so the page never stalls) ---------- */
  // Workers run on the web and in the iPhone app. If one can't start, throws, fires "error" or never says "ready",
  // the job is done on the page instead (Stained Glass's pattern).
  const WORKER_URL = "js/worker.js?v=9";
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
  function make(size, diff, seed) {
    return new Promise((resolve) => {
      const local = () => setTimeout(() => { try { resolve(Tide.generate(size, diff, seed)); } catch (e) { resolve(null); } }, 0);
      if (!worker) return local();
      const id = ++reqId, w = worker;
      const onMsg = (e) => { if (e.data.id !== id) return; w.removeEventListener("message", onMsg); waiting.delete(id); e.data.p ? resolve(e.data.p) : local(); };
      waiting.set(id, () => { w.removeEventListener("message", onMsg); local(); });
      w.addEventListener("message", onMsg);
      w.postMessage({ id, size, diff, seed });
    });
  }
  const newSeed = () => (Math.random() * 2 ** 32) >>> 0;
  // the next beach for this size and difficulty is made ahead and kept in the save, so New puzzle is instant
  function makeAhead() {
    const k = keyOf(), size = store.size, diff = store.diff;
    if (DEMO || store.next[k]) return;
    make(size, diff, newSeed()).then((p) => { if (!store.next[k] && Tide.valid(p)) { store.next[k] = p; saveStore(); } }).catch(() => {});
  }

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, path, before, hints, solved, look }
  let geo = null, layers = {}, show = null, busy = false, cur = null, warned = 0;
  const P = () => game.puzzle;
  const state = () => Tide.replay(P(), game.path);   // { at, mask, T }
  function persist() { if (game) { if (!game.solved && clock.running) game.t = clock.sec; store.games[game.key] = game; saveStore(); } }
  function freshGame(p) { return { key: `${p.size}-${p.diff}`, puzzle: p, path: [], before: null, hints: 0, solved: false, look: -1, t: 0 }; }
  // the house clock (house-clock.js): TIME and this size + difficulty's BEST; it pauses by itself while the tab is
  // hidden or a pop-up is open, and the seconds are kept with the beach (bests in store.bestTimes["<size>-<diff>"])
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) { game.t = sec; if (sec % 5 === 0) persist(); } } });
  let making = 0;
  function newGame() {
    const k = keyOf(), mine = ++making;
    stopShow(); Sfx.stopWin(); clock.reset(0);
    const p = store.next[k];
    delete store.next[k];
    if (p && Tide.valid(p)) { startGame(freshGame(p)); return; }
    tip("Finding a new stretch of beach...");
    busy = true; syncButtons();
    make(store.size, store.diff, newSeed()).then((q) => { if (mine !== making) return; busy = false; startGame(freshGame(q)); });
  }
  function startGame(g) {
    game = g; busy = false; warned = 0;
    stopShow(); Sfx.stopWin();
    $("win-modal").hidden = true;
    buildBoard();
    clock.best = store.bestTimes[game.key] || null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t || 0);
    if (game.solved) finishedLook();
    else if (!game.path.length) tip(store.played ? "" : "Tap a rock next to the crab to scuttle there. Every step, the tide rises one.", 7000);
    else tip("");
    updateStatus();
    persist();
    makeAhead();
    if (!DEMO && P().cur.replace(/\./g, "") && !store.seenCurrent && !game.solved) setTimeout(() => { if ($("how-modal").hidden) showTip(); }, 350);
  }
  function openCurrent() {
    syncPickers();
    const saved = store.games[keyOf()];
    if (saved && saved.puzzle) startGame(saved); else newGame();
  }

  /* ---------- drawing ---------- */
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  const top = () => P().hts[P().home];
  function rockState(i, T) { const h = P().hts[i]; return h <= T ? "under" : h === T + 1 ? "next" : "dry"; }
  const tallOf = (h) => { const f = h / top(); return f < 0.4 ? 0 : f < 0.72 ? 1 : 2; };
  // a shell on its rock (2026-12-31, Jaime: "way bigger, even if they take up the whole rock", so they read on Hard):
  // nearly the rock's size, a little right of and below the centre so the height badge stays clear; still inside
  // its own square, so neighbours never touch. The dotted step rings are drawn over the shells.
  const SH_DX = 6, SH_DY = 8, SH_K = 1.75;
  function buildBoard() {
    const p = P();
    geo = ART.geometry(p);
    board.setAttribute("viewBox", geo.vb);
    board.innerHTML = "";
    layers = {};
    ["sky", "rim", "sea", "pools", "ripples", "currents", "rocks", "warm", "shells", "marks", "fish", "crab", "badges", "fx", "top"].forEach((k) => { layers[k] = el("g", { class: k }, board); });
    layers.sky.innerHTML = ART.sky(geo.W, "day");
    layers.rim.innerHTML = ART.frame(geo.W, geo.H);
    layers.sea.innerHTML = ART.water(geo.W, geo.H, 0);
    let rp = "", cu = "";
    for (let i = 0; i < p.w * p.h; i++) {
      if (p.hts[i]) continue;
      const [x, y] = geo.at(i);
      if (p.cur[i] !== ".") cu += `<g transform="translate(${x} ${y})">${ART.current(p.cur[i], i)}</g>`;
      else rp += ART.ripples(i, x, y);
    }
    layers.ripples.innerHTML = rp;
    layers.currents.innerHTML = cu;
    layers.crab.innerHTML = `<g class="crab-pos"><g class="crab-hop"><g class="crab-idle"><g transform="translate(4 0) scale(0.82)" class="crab-g"></g></g></g></g>`;
    cur = null;
    drawAll(true);
    fitBoard();
    requestAnimationFrame(drawWall);
  }
  // shown: what the board shows (normally the game's own state); quiet: no tide animation
  function drawAll(quiet, T0) {
    const p = P(), s = state(), T = T0 != null ? T0 : s.T;
    const before = cur;
    cur = { T, at: s.at, mask: s.mask };
    layers.sea.firstChild.setAttribute("fill", ART.seaColour(T / top()));
    let rk = "", bd = "", sh = "";
    for (let i = 0; i < p.w * p.h; i++) {
      const h = p.hts[i]; if (!h) continue;
      const [x, y] = geo.at(i), stt = rockState(i, T), home = i === p.home;
      const was = before && !quiet ? (P().hts[i] <= before.T ? "under" : P().hts[i] === before.T + 1 ? "next" : "dry") : stt;
      const cls = was !== stt && !reduceMotion() ? (stt === "under" ? " rising" : was === "under" ? " rising" : " pop") : "";
      rk += `<g class="cellg" data-i="${i}" transform="translate(${x} ${y})"><g class="ci${cls}">${ART.rock(i, stt, tallOf(h), home)}${home && stt !== "under" ? ART.starfish(24, 22, 0.9) : ""}</g></g>`;
      bd += `<g transform="translate(${x} ${y})">${ART.badge(h, stt, home)}</g>`;
      const k = p.shells.indexOf(i);
      if (k >= 0 && !(s.mask & (1 << k))) sh += `<g transform="translate(${x + SH_DX} ${y + SH_DY})"><g class="sh" data-k="${k}">${ART.shell(p.kinds[k], SH_K, stt === "under")}</g></g>`;
    }
    layers.rocks.innerHTML = rk;
    layers.badges.innerHTML = bd;
    layers.shells.innerHTML = sh;
    placeCrab(s.at, game.solved ? game.look : -1, stuck() ? "wet" : "");
    drawMarks();
  }
  // big: the win show's close-up (the crab grows on its home rock so its new shell can be seen)
  function crabSize(big) { if (big) board.insertBefore(layers.crab, layers.fx); const g = layers.crab.querySelector(".crab-g"); g.setAttribute("transform", big ? "translate(12 -30) scale(1.24)" : "translate(4 0) scale(0.82)"); }
  function placeCrab(i, look, mood) {
    const [x, y] = geo.at(i);
    layers.crab.querySelector(".crab-pos").style.transform = `translate(${x}px, ${y}px)`;
    layers.crab.querySelector(".crab-g").innerHTML = `<g class="crab-in">${ART.crab(look, mood)}</g>`;   // animations go on the inner group, never on the one that holds the size
  }
  // dotted rings on the rocks the crab can step to (and the current it would ride)
  function drawMarks() {
    const g = layers.marks; g.innerHTML = "";
    if (!game || game.solved || show || busy) return;
    const p = P(), s = state();
    let out = "";
    Tide.moves(p, s.at, s.T).forEach((m) => {
      const [x, y] = geo.at(m.to);
      out += `<circle class="ring" cx="${x}" cy="${y}" r="46" fill="none" stroke="${ART.O}" stroke-width="10" opacity="0.6"/><circle class="ring" cx="${x}" cy="${y}" r="46" fill="none" stroke="#fffaf3" stroke-width="6" stroke-dasharray="10 8" stroke-linecap="round"/>`;
      const n = Tide.nb(p, s.at, m.d);
      if (n !== m.to) { const [cx, cy] = geo.at(n); out += `<rect class="ring" x="${cx - 44}" y="${cy - 38}" width="88" height="76" rx="30" fill="none" stroke="#fffaf3" stroke-width="4" stroke-dasharray="7 9" stroke-linecap="round"/>`; }
    });
    g.innerHTML = out;
  }
  const stuck = () => { if (!game || game.solved) return false; const s = state(); return !Tide.moves(P(), s.at, s.T).length; };

  /* ---------- stepping ---------- */
  const canPlay = () => game && !game.solved && !show && !busy;
  let lastStepAt = 0;
  function stepTo(m) {
    if (!canPlay()) return;
    const p = P(), s = state();
    const ride = Tide.nb(p, s.at, m.d) !== m.to;
    game.path.push(m.to); game.before = null;
    store.played = true;
    const k = p.shells.indexOf(m.to), got = k >= 0 && !(s.mask & (1 << k));
    tip("");
    Sfx.step(); if (ride) Sfx.ride();
    // the crab scuttles (a hop, or a sway along the current), then the tide comes up behind it
    const [x, y] = geo.at(m.to), pos = layers.crab.querySelector(".crab-pos"), hop = layers.crab.querySelector(".crab-hop");
    pos.style.transitionDuration = ride ? "0.5s" : "";
    pos.style.transform = `translate(${x}px, ${y}px)`;
    hop.classList.remove("hop", "ride"); void hop.getBoundingClientRect(); hop.classList.add(ride ? "ride" : "hop");
    if (got) {
      const sh = layers.shells.querySelector(`.sh[data-k="${k}"]`);
      if (sh) sh.classList.add("got");
      Sfx.shell(Tide.maskOf(p, game.path).toString(2).replace(/0/g, "").length - 1);
    }
    persist();
    const at = (lastStepAt = performance.now());
    setTimeout(() => {
      if (at !== lastStepAt || !game) return;
      const sunk = riseTide();
      afterStep(got, sunk);
    }, reduceMotion() ? 0 : ride ? 420 : 200);
    syncButtons();
  }
  // the tide comes up one: the sea deepens, a ripple runs out from each rock that goes under
  function riseTide() {
    const p = P(), T = state().T;
    const sunk = [];
    for (let i = 0; i < p.w * p.h; i++) if (p.hts[i] === T) sunk.push(i);
    drawAll(false);
    Sfx.tide(); if (sunk.length) Sfx.sink();
    if (!reduceMotion()) {
      const g = el("g", {}, layers.fx);
      g.innerHTML = sunk.map((i) => { const [x, y] = geo.at(i); return `<g transform="translate(${x} ${y})"><circle class="wave" r="40" fill="none" stroke="#e8f8f5" stroke-width="4"/></g>`; }).join("");
      setTimeout(() => g.remove(), 1000);
    }
    return sunk;
  }
  function afterStep(got, sunk) {
    const p = P(), s = state();
    updateStatus();
    if (s.won) { record(); syncButtons(); setTimeout(win, reduceMotion() ? 100 : 420); return; }
    // gentle words when the tide has won from here (never a game over: undo is free)
    const lost = p.shells.findIndex((c, k) => !(s.mask & (1 << k)) && p.hts[c] <= s.T + 1);
    if (stuck()) { Sfx.fail(); tip("The water's all around the crab! Undo a step or two and try another way.", 0, true); placeCrab(s.at, -1, "wet"); return; }
    if (lost >= 0 && warned !== game.path.length) {
      warned = game.path.length;
      Sfx.fail();
      tip(p.hts[p.shells[lost]] <= s.T ? "A shell has gone under the tide. Undo back a few steps to reach it sooner." : `The shell on rock ${p.hts[p.shells[lost]]} is going under. Undo to get there sooner.`, 0, true);
      return;
    }
    if (!store.seenNext && Tide.moves(p, s.at, s.T).length && p.hts.some((h) => h === s.T + 1)) {
      store.seenNext = true; saveStore();
      tip("Rocks with ripples go under with your next step, so the crab can't step onto them.", 5500);
      return;
    }
    if (got && s.mask === (1 << p.shells.length) - 1) tip(`Every shell! Now back to the home rock with the starfish before tide ${top()}.`, 4500);
  }
  function tryDir(d) {
    if (!canPlay()) return;
    const p = P(), s = state(), m = Tide.moves(p, s.at, s.T).find((x) => x.d === d);
    if (m) { stepTo(m); return; }
    explain(Tide.nb(p, s.at, d), d);
  }
  function tapCell(i) {
    if (!canPlay() || i < 0) return;
    const p = P(), s = state();
    if (i === s.at) { tip(stuck() ? "The crab is stuck. Undo a step or two." : "Tap a rock with a dotted ring to scuttle there.", 2600); wobble(i); return; }
    const m = Tide.moves(p, s.at, s.T).find((x) => x.to === i || Tide.nb(p, s.at, x.d) === i);
    if (m) { stepTo(m); return; }
    const d = "NESW".split("").find((dd) => Tide.nb(p, s.at, dd) === i);
    if (d) explain(i, d);
    else { tip("The crab can only scuttle to a rock right next to it.", 2600); Sfx.bonk(); }
  }
  function explain(n, d) {
    Sfx.bonk();
    if (n < 0) return;
    const p = P(), T = state().T, h = p.hts[n];
    let say;
    if (h) say = h <= T ? "That rock is under the tide now." : `That rock goes under as the tide rises to ${T + 1}. The crab needs a rock taller than that.`;
    else if (p.cur[n] !== "." && p.cur[n] === Tide.BACK[d]) say = "That current flows the other way: the crab can't swim against it.";
    else if (p.cur[n] !== ".") say = "That current would carry the crab to a rock that's going under.";
    else say = "That's open water: this crab doesn't swim.";
    tip(say, 3200);
    wobble(n);
  }
  function wobble(i) {
    const g = layers.rocks.querySelector(`.cellg[data-i="${i}"] > .ci`);
    if (g) { g.classList.remove("wobble"); void g.getBoundingClientRect(); g.classList.add("wobble"); }
  }
  function undo() {
    if (!game || game.solved || show || busy) return;
    if (game.path.length) game.path.pop();
    else if (game.before) { game.path = game.before; game.before = null; tip("Back where you were before the restart.", 2500); }
    else return;
    warned = 0;
    Sfx.undo();
    drawAll(true); updateStatus(); persist();
    if (!stuck()) tip("");
  }
  function restart() {
    if (!canPlay() || !game.path.length) return;
    game.before = game.path; game.path = []; warned = 0;
    Sfx.undo();
    drawAll(true); updateStatus(); persist();
    tip("Back home at low tide. (Undo brings your route back.)", 3000);
  }

  /* ---------- input: taps, swipes, keys ---------- */
  function cellAt(ev) {
    const m = board.getScreenCTM(); if (!m) return -1;
    const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    const c = Math.floor(pt.x / U), r = Math.floor(pt.y / U), p = P();
    if (c < 0 || r < 0 || c >= p.w || r >= p.h) return -1;
    return r * p.w + c;
  }
  let press = null;
  wrap.addEventListener("pointerdown", (ev) => {
    if (ev.button > 0 || !game) return;
    ev.preventDefault();
    press = { x: ev.clientX, y: ev.clientY, id: ev.pointerId };
  });
  document.addEventListener("pointerup", (ev) => {
    if (!press || ev.pointerId !== press.id) return;
    const dx = ev.clientX - press.x, dy = ev.clientY - press.y, pr = press; press = null;
    if (Math.hypot(dx, dy) >= 24) tryDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "E" : "W") : (dy > 0 ? "S" : "N"));
    else tapCell(cellAt({ clientX: pr.x, clientY: pr.y }));   // the press point (pr holds x/y, not clientX/clientY)
  });
  document.addEventListener("pointercancel", () => { press = null; });

  /* ---------- hints ---------- */
  function hint() {
    if (!canPlay()) return;
    const p = P();
    let s = state(), sol = Tide.solve(p, s.at, s.mask, s.T), back = 0;
    if (!sol) {   // the tide wins from here: go back to the last step that can still make it
      while (game.path.length) { game.path.pop(); back++; s = state(); sol = Tide.solve(p, s.at, s.mask, s.T); if (sol) break; }
      if (!sol) { s = state(); sol = Tide.solve(p, s.at, s.mask, s.T); }
      drawAll(true);
    }
    if (!sol) return;
    game.hints++; warned = 0;
    const to = sol.path[0], [x, y] = geo.at(to);
    const g = el("g", { class: "hint-ring" }, layers.top);
    g.innerHTML = `<circle cx="${x}" cy="${y}" r="47" fill="none" stroke="${ART.O}" stroke-width="15"/><circle cx="${x}" cy="${y}" r="47" fill="none" stroke="#ffd45e" stroke-width="9"/>`;
    setTimeout(() => g.remove(), 3400);
    Sfx.hint();
    const nextShell = sol.path.find((c) => p.shells.includes(c) && !(s.mask & Tide.shellBit(p, c)));
    const left = (nextShell != null ? `Next shell: the one on rock ${p.hts[nextShell]}${p.hts[nextShell] - s.T <= 4 ? `, which goes under soon` : ""}. ` : "Every shell is found: head home. ") + `${sol.n} ${sol.n === 1 ? "step" : "steps"} to finish.`;
    tip(back ? `Hint: the tide would win from there, so the crab went back ${back} ${back === 1 ? "step" : "steps"}. Scuttle to the gold ring next. ${left}` : `Hint: scuttle to the gold ring next. ${left}`, 6000);
    updateStatus(); persist();
  }

  /* ---------- status ---------- */
  function updateStatus() {
    const p = P(), s = state(), n = p.shells.length, k = s.mask.toString(2).replace(/0/g, "").length;
    HOUSE_STATUS.chip($("shell-count"), [["Shells", `${game.solved ? n : k}/${n}`]]);
    HOUSE_STATUS.chip($("tide-read"), [["Tide", s.T]]);
    $("tide-read").setAttribute("aria-label", `Tide ${s.T}; the home rock goes under at ${top()}`);
    syncButtons();
  }
  function syncButtons() {
    const g = game, off = !g || g.solved || busy || !!show;
    $("undo-btn").disabled = off || !(g.path.length || g.before);
    $("restart-btn").disabled = off || !g.path.length;
    $("hint-btn").disabled = off;
    if (game) drawMarks();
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

  // fit the beach so the header, tip line and buttons all stay in view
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
  // The crab cheers on its home rock. The tide goes out: the sea drains down, every rock comes back up and the open
  // water turns into little pools on the sand. Fish appear in the pools. The crab tries on the shells it found, one
  // after another, and keeps the best. Then the sky turns to sunset and the sun goes down over the far sea.
  // 1.2 s of grace, then a tap skips to the end.
  let pending = null, cardAt = 0;
  function record() {
    const p = P(), n = game.path.length;
    game.solved = true;
    // the crab's pick: the pink turban if it found one, else the first shell it found
    const kinds = p.kinds.slice();
    game.look = kinds.includes(0) ? 0 : kinds[0];
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0, par: 0 });
    s.solved++; if (n <= p.par) s.par++;
    const prevBest = store.bestTimes[game.key] > 0 ? store.bestTimes[game.key] : null;   // for the card's New best time! line
    game.t = clock.stop();
    if (game.t > 0 && !(store.bestTimes[game.key] <= game.t)) store.bestTimes[game.key] = game.t;
    clock.best = store.bestTimes[game.key] || null;
    persist();
    pending = { n, prev: prevBest };
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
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
  const waterCells = () => { const p = P(), out = []; for (let i = 0; i < p.w * p.h; i++) if (!p.hts[i]) out.push(i); return out; };
  // the fish: a fixed set, one or two in each pool (up to 9), built once
  function fishHTML(fade) {
    const p = P(), r = ART.rngOf((p.seed | 0) + 17), pools = waterCells();
    const pick = pools.slice().sort(() => r() - 0.5).slice(0, 9);
    return pick.map((i, k) => {
      const [x, y] = geo.at(i), dir = r() < 0.5 ? 1 : -1, dx = (r() - 0.5) * 30, dy = (r() - 0.5) * 30;
      return `<g transform="translate(${(x + dx).toFixed(0)} ${(y + dy).toFixed(0)})"><g class="${fade ? "fish-in " : ""}" style="animation-delay:${(k * 0.12).toFixed(2)}s"><g class="swim" style="animation-delay:${(-r() * 2).toFixed(2)}s"><g class="bob">${ART.fish(k, dir, 1.15)}</g></g></g></g>`;
    }).join("");
  }
  function tideOutLook() {
    layers.sea.firstChild.setAttribute("fill", ART.SAND);
    layers.ripples.style.opacity = "0";
    layers.currents.style.opacity = "0";
    layers.pools.innerHTML = waterCells().map((i) => { const [x, y] = geo.at(i); return `<g transform="translate(${x} ${y})">${ART.pool(i)}</g>`; }).join("");
  }
  function finishedLook() {
    stopShow();
    drawAll(true, 0);
    tideOutLook();
    layers.marks.innerHTML = ""; layers.fx.innerHTML = ""; layers.top.innerHTML = "";
    layers.fish.innerHTML = fishHTML(false);
    layers.sky.innerHTML = ART.sky(geo.W, "sunset");
    layers.warm.innerHTML = `<rect x="-11" y="-11" width="${geo.W + 22}" height="${geo.H + 22}" rx="28" fill="#f8a868" opacity="0.16"/>`;
    placeCrab(P().home, game.look, "happy"); crabSize(true);
    updateStatus();
  }
  function win() {
    if (!game || !pending) return;
    const { n, prev } = pending; pending = null;
    stopShow(); Sfx.stopWin(); tip("");
    fillWinCard(n, prev);
    const toCard = () => { stopShow(); if (game && game.solved) { finishedLook(); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { finishedLook(); setTimeout(toCard, 900); return; }

    const p = P(), T = state().T, kinds = [...new Set(p.kinds)];
    // the shells it tries: up to three, the keeper last
    const tryList = kinds.filter((k) => k !== game.look).slice(0, 2).concat([game.look]);
    const out = 0.5, fishAt = out + 2.3, tries = tryList.map((_, k) => fishAt + 0.7 + k * 0.8), pick = tries[tries.length - 1] + 0.25, sunset = pick + 1.0, end = sunset + 3.2;
    const plan = { out, fish: fishAt, tries, pick, sunset, end };
    Sfx.win(plan);
    const timers = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    layers.marks.innerHTML = "";
    const hop = layers.crab.querySelector(".crab-hop");
    // 1. the crab cheers on its home rock
    placeCrab(p.home, -1, "happy");
    hop.classList.remove("hop", "ride"); void hop.getBoundingClientRect(); hop.classList.add("cheer");
    { const [x, y] = geo.at(p.home), s = el("g", {}, layers.fx); s.innerHTML = [[-44, -40, 9], [44, -36, 8], [0, -66, 8]].map(([dx, dy, rr], q) => `<g class="tw" style="animation-delay:${(q * 0.1).toFixed(2)}s">${ART.sparkle(x + dx, y + dy, rr)}</g>`).join(""); }
    // 2. the tide goes out: the same length at every height (more levels drain a little faster)
    const stepT = 1.9 / Math.max(1, T);
    for (let k = 1; k <= T; k++) at(out + k * stepT, () => { drawAll(false, T - k); placeCrab(p.home, -1, "happy"); layers.marks.innerHTML = ""; });
    at(out + 1.95, () => { layers.pools.style.opacity = "0"; tideOutLook(); layers.pools.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: "forwards" }); });
    // 3. little fish in the pools
    at(fishAt, () => { layers.fish.innerHTML = fishHTML(true); });
    // 4. the crab tries on its shells, keeping the best (it grows a little first, so the shells can be seen)
    at(tries[0] - 0.45, () => { const g = layers.crab.querySelector(".crab-g"); crabSize(true); g.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 350 }); });
    tryList.forEach((look, k) => at(tries[k], () => {
      placeCrab(p.home, look, "happy");
      const g = layers.crab.querySelector(".crab-in"); void g.getBoundingClientRect(); g.classList.add("try-on");
      const [x, y] = geo.at(p.home), s = el("g", {}, layers.fx);
      s.innerHTML = [[-36, -44, 8], [40, -36, 7]].map(([dx, dy, rr], q) => `<g class="tw" style="animation-delay:${(q * 0.1).toFixed(2)}s">${ART.sparkle(x + dx, y + dy, rr)}</g>`).join("");
    }));
    at(pick, () => {
      hop.classList.remove("cheer"); void hop.getBoundingClientRect(); hop.classList.add("cheer");
      const [x, y] = geo.at(p.home), s = el("g", {}, layers.fx);
      s.innerHTML = [[-48, -30, 10], [48, -40, 9], [-30, 40, 7], [42, 30, 8], [0, -62, 9]].map(([dx, dy, rr], q) => `<g class="tw" style="animation-delay:${(q * 0.08).toFixed(2)}s">${ART.sparkle(x + dx, y + dy, rr)}</g>`).join("");
    });
    // 5. the sunset: the sky warms, the sun goes down over the far sea, the beach glows
    at(sunset, () => {
      const g = el("g", {}, layers.sky); g.innerHTML = ART.sky(geo.W, "sunset");
      g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1400, fill: "forwards" });
      const sunG = g.querySelector(".sky-sun");
      if (sunG) sunG.animate([{ transform: "translateY(-34px)" }, { transform: "translateY(0)" }], { duration: 3000, easing: "ease-out", fill: "both" });
      layers.warm.innerHTML = `<rect x="-11" y="-11" width="${geo.W + 22}" height="${geo.H + 22}" rx="28" fill="#f8a868" opacity="0.16"/>`;
      layers.warm.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, fill: "forwards" });
      const r = ART.rngOf((p.seed | 0) + 5), list = waterCells().slice(0, 10).map((i) => { const [x, y] = geo.at(i); return [x + (r() - 0.5) * 40, y + (r() - 0.5) * 40, 6 + r() * 3]; });
      const tw = el("g", {}, layers.fx);
      tw.innerHTML = list.map(([x, y, rr], q) => `<g class="tw" style="animation-delay:${(0.6 + q * 0.15).toFixed(2)}s">${ART.sparkle(x, y, rr)}</g>`).join("");
    });
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(end + 0.4, toCard);
    const finish = () => { Sfx.stopWin(); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) {   // the step that won never skips the show, and never reaches a button either
        if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); }
        return;
      }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, skip, finish, chip };
    syncButtons();
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  // no stars or par here (2026-12-30, Jaime: more fun to just play and experiment): a plain done check and the count
  function fillWinCard(n, prev) {
    const hints = game.hints | 0;
    HOUSE_CLOCK.bestLine($("win-best-t"), game.t, prev);
    $("win-thumb").innerHTML = ART.thumb(game.look);
    $("win-info").textContent = `Home in ${n} steps` + (hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
  }
  // the win card sits over the middle of the beach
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
  const cellPic = (x, y, i, h, stt, extra = "", home = false) => `<g transform="translate(${x} ${y})">${ART.rock(i, stt, 1, home)}${home && stt !== "under" ? ART.starfish(24, 22, 0.9) : ""}${extra}${ART.badge(h, stt, home)}</g>`;
  const sea = (w, h, f) => `<rect x="0" y="0" width="${w}" height="${h}" rx="20" fill="${ART.seaColour(f)}" stroke="${ART.O}" stroke-width="4.5"/>`;
  const arrow = (x1, x2, y) => `<path d="M${x1} ${y}H${x2}" stroke="${ART.O}" stroke-width="11" stroke-linecap="round"/><path d="M${x1} ${y}H${x2}" stroke="#ffd45e" stroke-width="5" stroke-linecap="round"/><path d="M${x2 - 8} ${y - 12}L${x2 + 6} ${y}L${x2 - 8} ${y + 12}" fill="#ffd45e" stroke="${ART.O}" stroke-width="3.5" stroke-linejoin="round"/>`;
  const crabAt = (x, y, look = -1, mood = "") => `<g transform="translate(${x + 4} ${y + 2}) scale(0.74)">${ART.crab(look, mood)}</g>`;
  const label = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="24" fill="#5a4636">${t}</text>`;
  const HOW = [
    () => ({ pic: sv("-10 -10 340 140", sea(320, 120, 0.2) + cellPic(60, 60, 1, 12, "dry", "", true) + crabAt(60, 60) + cellPic(160, 60, 2, 7, "dry") + cellPic(260, 60, 3, 6, "dry", `<g transform="translate(${SH_DX} ${SH_DY})">${ART.shell(0, SH_K)}</g>`) + `<circle cx="160" cy="60" r="45" fill="none" stroke="#fffaf3" stroke-width="4.5" stroke-dasharray="9 9"/>`),
      text: "<b>Tap a rock next to the crab</b> (or swipe) to scuttle there. Pick up <b>every shell</b>, then come back to the <b>home rock</b> with the starfish." }),
    () => ({ pic: sv("-10 -10 340 166", `${label(75, 150, "tide 0")}${label(247, 150, "tide 3")}` + `<g>${sea(150, 120, 0.1)}${cellPic(75, 60, 4, 3, "dry")}</g>` + arrow(156, 166, 60) + `<g transform="translate(172 0)">${sea(150, 120, 0.6)}${cellPic(75, 60, 4, 3, "under")}</g>`),
      text: "Every step, the <b>tide rises one</b>. Each rock's number is its height: once the tide reaches it, the rock is <b>under the water</b>." }),
    () => ({ pic: sv("-10 -10 340 166", sea(320, 120, 0.35) + cellPic(60, 60, 5, 6, "dry") + crabAt(60, 60) + cellPic(160, 60, 6, 3, "next") + cellPic(260, 60, 7, 8, "dry") + label(160, 150, "tide 2")),
      text: "With the tide at 2, rocks of height 3 get <b>ripples</b>: they go under with the next step, so the crab <b>can't step onto them</b>. Be off them in time!" }),
    () => ({ pic: sv("-10 -10 240 166", sea(220, 120, 0.4) + cellPic(60, 60, 8, 14, "dry", "", true) + crabAt(60, 60, -1, "happy") + `<g transform="translate(160 60)">${ART.tideStick(9, 14).replace("<svg", '<svg x="-26" y="-44" width="52" height="88"')}</g>` + label(160, 142, "the tide")),
      text: "The <b>home rock</b> is the highest: get back before the tide reaches its number. <b>Tide</b>, up top, counts your steps. <b>Undo</b> is free, and <b>Hint</b> shows the next step." }),
    () => ({ pic: sv("-10 -10 340 166", sea(320, 120, 0.2) + cellPic(60, 60, 11, 3, "dry", `<g transform="translate(${SH_DX} ${SH_DY})">${ART.shell(3, SH_K)}</g>`) + cellPic(160, 60, 12, 9, "dry") + crabAt(160, 60) + cellPic(260, 60, 13, 12, "dry", `<g transform="translate(${SH_DX} ${SH_DY})">${ART.shell(1, SH_K)}</g>`) + label(60, 150, "first!") + label(260, 150, "can wait")),
      text: "<b>The trick:</b> each number is a countdown. <b>Low rocks go under first</b>, so fetch their shells early; tall rocks can wait. Plan the order, then take the shortest way." }),
    () => ({ pic: currentPic(), text: "On Medium and Hard, arrows in the water are <b>currents</b>. Step in and it carries the crab to the rock at its end, all in <b>one step</b>. Never against the arrow." }),
  ];
  function currentPic() {
    return sv("-10 -10 340 140", sea(320, 120, 0.3) + cellPic(60, 60, 9, 9, "dry") + crabAt(60, 60) + `<g transform="translate(160 60)">${ART.current("E", 3)}</g>` + cellPic(260, 60, 10, 8, "dry") + `<circle cx="260" cy="60" r="45" fill="none" stroke="#fffaf3" stroke-width="4.5" stroke-dasharray="9 9"/>`);
  }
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
  $("how-btn").onclick = openHow;
  HOUSE_CLOCK.mountSwitch($("how-foot"));   // "Show the clock", one switch for the whole arcade
  $("how-next").addEventListener("click", (ev) => { ev.stopPropagation(); if (howAt < HOW.length - 1) { howAt++; drawHow(); Sfx.tap(); } else closeHow(); });
  $("how-back").addEventListener("click", (ev) => { ev.stopPropagation(); if (howAt > 0) { howAt--; drawHow(); Sfx.tap(); } });
  $("how-modal").addEventListener("click", () => { $("how-modal").hidden = true; });   // a tap anywhere else closes it

  // the one-time tip the first time a beach has a current
  function showTip() {
    store.seenCurrent = true; saveStore();
    $("tip-pic").innerHTML = currentPic();
    $("tip-text").innerHTML = "The arrows in the water are <b>currents</b>. Step in and the current carries the crab to the rock at its end, all in <b>one step</b> of the tide. It never works against the arrow.";
    $("tip-modal").hidden = false;
    $("tip-ok").focus({ preventScroll: true });
  }
  $("tip-modal").addEventListener("click", () => { $("tip-modal").hidden = true; });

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
    if (inProgress()) ask("Start a new puzzle? This beach will be lost.", () => { delete store.games[keyOf()]; newGame(); });
    else { delete store.games[keyOf()]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[keyOf()]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("Low tide at sunset. Tap New for another beach.", 4000); };
  // a tap anywhere around the win card closes it, the same as Admire it (wins.md); a tap on the card does nothing
  $("win-modal").addEventListener("click", (ev) => {
    if (ev.target !== $("win-modal") || performance.now() - cardAt < 400) return;
    $("admire-btn").click();
  });
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  const KEYS = { ArrowUp: "N", ArrowRight: "E", ArrowDown: "S", ArrowLeft: "W", w: "N", d: "E", s: "S", a: "W", W: "N", D: "E", S: "S", A: "W" };
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (!$("confirm-modal").hidden) $("confirm-no").click();
      else if (!$("win-modal").hidden) $("admire-btn").click();
      else if (!$("how-modal").hidden) closeHow();
      else if (!$("tip-modal").hidden) $("tip-modal").hidden = true;
      return;
    }
    if (modalOpen()) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); return; }
    if (KEYS[ev.key] && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); tryDir(KEYS[ev.key]); }
  });
  function syncPickers() {
    document.querySelectorAll("#size-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.size === store.size)));
    document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff)));
  }
  function switchTo(change) { persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#size-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.size !== store.size || !game) switchTo({ size: b.dataset.size }); }; });
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => persist());

  /* ---------- the wall: warm sand with pebbles and little shell bits (no stripes); glow-up G2 (2026-12-31): the sea's
     edge comes in behind the buttons, and a bucket and spade, driftwood, shore rocks and shells sit on the sand in the
     band under the board (and down the sides when there is room). Scenery only: it never covers the board. ---------- */
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall"), r = Tide.rng(5151);
    let s = `<rect width="${w}" height="${h}" fill="#f1dfba"/>`;
    for (let i = 0; i < Math.ceil((w * h) / 90000) + 3; i++) {
      const x = r() * w, y = r() * h, rr = 60 + r() * 90;
      s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rr.toFixed(0)}" ry="${(rr * 0.6).toFixed(0)}" fill="${i % 2 ? "#eed9b0" : "#f4e4c4"}"/>`;
    }
    const n = Math.ceil((w * h) / 9000);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, t = r();
      if (t < 0.12) s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(r() * 360) | 0}) scale(0.32)" opacity="0.45">${ART.shell((i % 4), 1)}</g>`;
      else if (t < 0.22) s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q8 -5 16 0t16 0" fill="none" stroke="#e4cc9c" stroke-width="2.4" stroke-linecap="round"/>`;
      else if (t < 0.5) s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(2.5 + t * 4).toFixed(1)}" ry="${(1.8 + t * 3).toFixed(1)}" fill="${r() < 0.5 ? "#dcc49a" : "#e3cfa8"}"/>`;
      else s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + t * 1.2).toFixed(2)}" fill="#e2cb9f"/>`;
    }
    const tl = document.querySelector(".tools"), bw = $("board-wrap");
    const tb = tl && tl.getBoundingClientRect(), bb = bw && bw.getBoundingClientRect();
    if (tb && bb && bb.height > 40) {
      const seaY = Math.round(Math.min(h - 40, tb.top - 16));
      s += ART.seaEdge(w, seaY, h, r);
      // the props stand on the dry sand just above the wet edge; sized to the band under the board
      const gy = seaY - 4, room = gy - bb.bottom;
      const k = Math.max(0.5, Math.min(1, (room + 26) / 70));
      const put = (x, art, kk = k) => { s += `<g transform="translate(${x.toFixed(0)} ${gy}) scale(${kk.toFixed(2)})">${art}</g>`; };
      const lx = Math.max(34 * k, Math.min(70, bb.left + 34)), rx = w - Math.max(56 * k, Math.min(90, w - bb.right + 50));
      put(lx, ART.bucket()); put(lx + 38 * k, ART.spade());
      put(rx, ART.driftwood());
      put(lx + 70 * k, ART.sandShell(1, 0.42));
      put(rx - 70 * k, ART.starfish(0, -8, 0.7) + "", k);
      // down the sides of the board when the screen has room for them (tablets, wide phones in landscape)
      const side = bb.left;
      if (side > 110) {
        const kk = Math.min(1.2, side / 150);
        s += `<g transform="translate(${(side * 0.5).toFixed(0)} ${(bb.top + bb.height * 0.45).toFixed(0)}) scale(${kk.toFixed(2)})">${ART.shoreRocks()}</g>`;
        s += `<g transform="translate(${(w - side * 0.5).toFixed(0)} ${(bb.top + bb.height * 0.7).toFixed(0)}) scale(${kk.toFixed(2)})">${ART.sandShell(0, 0.6)}</g>`;
        s += `<g transform="translate(${(w - side * 0.55).toFixed(0)} ${(bb.top + bb.height * 0.25).toFixed(0)}) scale(${kk.toFixed(2)})">${ART.starfish(0, 0, 0.9)}</g>`;
      }
    }
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = s;
  }
  drawWall();
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitBoard(); requestAnimationFrame(drawWall); });

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.seenCurrent = true; store.seenNext = true; store.played = true; store.games = {}; store.next = {};
    if (Tide.SIZES[Q.get("size")]) store.size = Q.get("size");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = Tide.generate(store.size, store.diff, +(Q.get("seed") || 4242));
    const g = freshGame(p);
    if (DEMO === "mid") g.path = p.sol.slice(0, Math.max(0, p.sol.length - (+Q.get("left") || 1)));
    startGame(g);
    if (DEMO === "solved") setTimeout(() => window.__tide.solveIt(true), 0);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  // test hooks (the smoke robot, the checker and the console)
  window.__tide = {
    get game() { return game; }, store, showTip, tryDir, tapCell, hint, undo, restart, state: () => game && state(),
    // walk the par route (instant: and finish at once)
    solveIt(instant) {
      if (!game || game.solved) return 0;
      const s = state(), sol = Tide.solve(P(), s.at, s.mask, s.T) || { path: P().sol };
      if (!Tide.solve(P(), s.at, s.mask, s.T)) game.path = [];
      game.path = game.path.concat(sol.path);
      drawAll(true); updateStatus(); persist();
      if (instant) { record(); win(); if (show) show.finish(); }
      return 1;
    },
    // the robot's tap check: a touch press and lift (no movement) on a rock next to the crab, through the real
    // pointer handlers; throws if the crab did not move (tools/smoke/hooks.json "tap")
    touchTap() {
      if (!$("how-modal").hidden) closeHow();
      $("tip-modal").hidden = true;
      const p = P(), s = state(), m = Tide.moves(p, s.at, s.T)[0];
      if (!m) throw new Error("no move from the crab's rock");
      const g = layers.rocks.querySelector(`.cellg[data-i="${Tide.nb(p, s.at, m.d)}"]`), r = g.getBoundingClientRect();
      const o = { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, pointerId: 7, pointerType: "touch", isPrimary: true, button: 0, bubbles: true, cancelable: true };
      const n = game.path.length;
      g.dispatchEvent(new PointerEvent("pointerdown", o));
      g.dispatchEvent(new PointerEvent("pointerup", o));
      if (game.path.length !== n + 1 || state().at !== m.to) throw new Error("a touch tap on a rock next to the crab did not move it");
      return 1;
    },
    demoWin() {
      if (!game || game.solved) return 0;
      // walk the route to one step from home, then take the last step for real, so the show plays as in a game
      if (!$("how-modal").hidden) closeHow();
      $("tip-modal").hidden = true;
      let s = state(), sol = Tide.solve(P(), s.at, s.mask, s.T);
      if (!sol) { game.path = []; s = state(); sol = Tide.solve(P(), s.at, s.mask, s.T); }
      game.path = game.path.concat(sol.path.slice(0, -1));
      drawAll(true); updateStatus();
      s = state();
      const last = Tide.moves(P(), s.at, s.T).find((m) => m.to === sol.path[sol.path.length - 1]);
      stepTo(last);
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
