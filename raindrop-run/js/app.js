/* Drip Drop (was Raindrop Run; the grotto 2026-12-31; inside the code the cave is still "the garden", the drips "the rain"): the garden, placing pieces, the rain, saving, hints and the win show (every flower blooms, the clouds
 * part, the sun comes out, the whole garden flowers and a rainbow arches over the sky). */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "raindrop-run-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board"), wrap = $("board-wrap");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const NAME = { L: "ledge", R: "ledge", G: "pipe", S: "crystal", B: "basin" };
  const LONG = { L: "left-hand ledge", R: "right-hand ledge", G: "stone pipe", S: "crystal", B: "stone basin" };
  const ORDER = ["L", "R", "G", "S", "B"];
  // what a garden can hold, each with its one-time "new" tip the first time it shows up (2026-12-29)
  const THINGS = ["leaf", "flower", "lantern", "rock", "caterpillar", "gutter", "screwed", "splitter", "bucket"];
  const { U } = ART;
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
  })("raindrop-run-tips", null);
  const STEP = 150;   // ms for the rain to run through one cell

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "small", diff: "easy", sound: true, games: {}, next: {}, stats: {}, bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  const okPl = (p, pl) => Array.isArray(pl) && pl.length === p.w * p.h && pl.every((t, i) => t === "" || (Rain.isPiece(t) && p.cells[i] === "."));
  const countOf = (p, pl, t) => (p.tray[t] | 0) - pl.filter((x) => x === t).length;
  // a damaged save never stops the game: unknown settings go back to the defaults, broken puzzles are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!Rain.SIZES[store.size]) store.size = "small";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "next", "stats", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.next) if (!Rain.valid(store.next[k])) delete store.next[k];
    for (const k in store.games) {
      const g = store.games[k], p = g && g.puzzle;
      if (!obj(g) || !Rain.valid(p)) { delete store.games[k]; continue; }
      if (!okPl(p, g.pl) || ORDER.some((t) => countOf(p, g.pl, t) < 0)) g.pl = new Array(p.w * p.h).fill("");
      if (!Array.isArray(g.hist) || !g.hist.every((h) => okPl(p, h))) g.hist = [];
      g.tries = g.tries | 0; g.hints = g.hints | 0;
      g.t = Math.max(0, +g.t || 0);   // the seconds on the clock so far (consistency pass 2026-12-30)
      g.solved = g.solved === true && Rain.wins(p, g.pl);
    }
    for (const k in store.bestTimes) if (!(store.bestTimes[k] > 0)) delete store.bestTimes[k];
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; s.perfect = s.perfect | 0; }
    // the first gardens' lessons (2026-12-29): a new player starts at the first; someone who has already watered
    // gardens has met everything, so the lessons are skipped for them
    if (!Number.isInteger(store.learn)) store.learn = Object.values(store.stats).some((x) => x.solved > 0) ? Rain.LESSONS.length : 0;
    store.learn = Math.max(0, Math.min(Rain.LESSONS.length, store.learn));
    if (!obj(store.seen)) store.seen = store.learn >= Rain.LESSONS.length ? Object.fromEntries(THINGS.map((t) => [t, 1])) : {};
  }
  const keyOf = () => `${store.size}-${store.diff}`;
  // Easy Small's lesson for the next garden (an index into Rain.LESSONS), or null for the usual mix
  const lessonNow = () => (store.size === "small" && store.diff === "easy" && store.learn < Rain.LESSONS.length ? store.learn : null);
  // the failed-rain line names every problem the red rings show, e.g. "The lantern got splashed and 2 flowers stayed dry."
  function whatWentWrong(p, res) {
    const n = (k, one, many) => (k === 1 ? one : `${k} ${many}`);
    const sp = [...new Set(res.splash)], lan = sp.filter((i) => p.cells[i] !== "C").length, cat = sp.length - lan, parts = [];
    if (lan) parts.push(`${n(lan, "the lantern", "lanterns")} got splashed`);
    if (cat) parts.push(`${n(cat, "Baba", "sleeping bears")} got splashed awake`);
    if (res.flooded.length) parts.push(`${n(res.flooded.length, "a flower", "flowers")} got two streams and flooded`);
    if (res.dry.length) parts.push(`${n(res.dry.length, "a flower", "flowers")} stayed dry`);
    if (!parts.length) return "The cave isn't quite right yet.";
    const line = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0];
    return line[0].toUpperCase() + line.slice(1) + ".";
  }

  // the tip line under each lesson garden names its new thing (it stays until the first move)
  const LESSON_TIP = ["The dotted drops show where the drips fall. Put a ledge in their path to turn them to the flower.",
    "Each flower wants just one stream, and the lanterns stay dry.", "Boulders just stop the water. That's fine.",
    "Baba is asleep for the winter. Keep him dry too.", "A stone pipe carries water sideways: a ledge can pour into it.",
    "Pieces with screws are already in place. Work round them."];
  const lessonOf = (p) => (Number.isInteger(p && p.lesson) ? p.lesson : null);

  /* ---------- making puzzles (in a worker, so the page never stalls) ---------- */
  let worker = null, wid = 0;
  const waiting = new Map();
  try {
    worker = new Worker("js/worker.js?v=14");
    worker.onmessage = (ev) => { const w = waiting.get(ev.data.id); if (w) { waiting.delete(ev.data.id); ev.data.p ? w.ok(ev.data.p) : w.no(); } };
    worker.onerror = () => { worker = null; waiting.forEach((w) => w.no()); waiting.clear(); };
  } catch (e) { worker = null; }
  function make(size, diff, seed, lesson = null) {
    const here = () => Rain.generate(size, diff, seed, lesson == null ? undefined : lesson);
    if (!worker) return new Promise((ok) => setTimeout(() => ok(here()), 0));
    return new Promise((ok, no) => { const id = ++wid; waiting.set(id, { ok, no }); worker.postMessage({ id, size, diff, seed, lesson }); })
      .catch(here);
  }
  const newSeed = () => (Math.random() * 2 ** 32) >>> 0;
  // the next puzzle for this size and difficulty is made ahead and kept in the save, so New puzzle is instant
  function makeAhead() {
    const k = keyOf(), size = store.size, diff = store.diff, L = lessonNow();
    if (DEMO || (store.next[k] && lessonOf(store.next[k]) === L)) return;
    make(size, diff, newSeed(), L).then((p) => { if (Rain.valid(p) && lessonOf(p) === lessonNow()) { store.next[k] = p; saveStore(); } }).catch(() => {});
  }

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, pl, hist, tries, hints, solved }
  let geo = null, layers = {}, show = null, busy = false, sel = null, shown = null, raining = null;
  function persist() { if (game) { if (!game.solved && clock.running) game.t = clock.sec; store.games[game.key] = game; saveStore(); } }
  function freshGame(p) { return { key: `${p.size}-${p.diff}`, puzzle: p, pl: new Array(p.w * p.h).fill(""), hist: [], tries: 0, hints: 0, solved: false, t: 0 }; }
  // the house clock (house-clock.js): TIME and this size + difficulty's BEST; it pauses by itself while the tab is
  // hidden or a pop-up is open, and the seconds are kept with the garden (bests in store.bestTimes["<size>-<diff>"])
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) { game.t = sec; if (sec % 5 === 0) persist(); } } });
  let making = 0;
  function newGame() {
    const k = keyOf(), mine = ++making;
    stopShow(); stopRain(); Sfx.stopWin(); clock.reset(0);
    const p = store.next[k], L = lessonNow();
    delete store.next[k];
    if (p && Rain.valid(p) && lessonOf(p) === L) { startGame(freshGame(p)); return; }
    tip("Listening for the drips...");
    busy = true; syncButtons();
    make(store.size, store.diff, newSeed(), L).then((q) => { if (mine !== making) return; busy = false; startGame(freshGame(q)); });
  }
  function startGame(g) {
    game = g; busy = false; sel = null; shown = null;
    stopShow(); stopRain(); Sfx.stopWin();
    $("win-modal").hidden = true;
    buildBoard();
    clock.best = store.bestTimes[game.key] || null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t || 0);
    if (game.solved) finishedLook();
    else tip(game.pl.some(Boolean) || game.tries ? "" : LESSON_TIP[lessonOf(game.puzzle)] || (firstTips.on ? "Drag the pieces into the cave, then press Let it drip." : ""), lessonOf(game.puzzle) != null ? 0 : 6000);
    renderTray(); updateStatus();
    persist();
    makeAhead();
    setTimeout(newTips, 0);
  }
  function openCurrent() {
    syncPickers();
    const saved = store.games[keyOf()];
    if (saved && saved.puzzle) startGame(saved); else newGame();
  }

  /* ---------- drawing ---------- */
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  function buildBoard() {
    const p = game.puzzle;
    geo = ART.geometry(p);
    board.setAttribute("viewBox", geo.vb);
    board.innerHTML = `<defs><clipPath id="rr-sky"><rect x="-17" y="${-ART.SKY + 2}" width="${geo.W + 34}" height="${ART.SKY - 12}" rx="16"/></clipPath></defs>`;
    layers = {};
    ["sky", "clouds", "drizzle", "ground", "cells", "guides", "wetOut", "wetIn", "puddles", "marks", "fx", "top"].forEach((k) => { layers[k] = el("g", { class: k }, board); });
    layers.clouds.setAttribute("clip-path", "url(#rr-sky)");   // the clouds drift away inside the sky strip
    layers.sky.innerHTML = ART.sky(p);
    layers.ground.innerHTML = ART.ground(p);
    drawClouds("");
    drawCells();
    fitBoard();
  }
  function drawClouds(look) {
    layers.clouds.innerHTML = game.puzzle.clouds.map((c) => `<g class="cloud-bob" data-c="${c}">${ART.cloud(c * U + 50, geo.cloudY, look)}</g>`).join("");
  }
  // what one cell shows: res is the last rain's water (or null before any rain)
  function cellArt(i, res, stage) {
    const p = game.puzzle, c = p.cells[i], t = game.pl[i];
    const wet = res && res.wet[i] ? "wet" : "dry";
    if (c === "." && t) return ART.piece(t, wet, false, res && res.catches.includes(i));
    if (c === ".") return ART.slot(i * 7 + (p.seed | 0));
    if (c === "#") return ART.rock(i % 3);
    if (c === "F") {
      const k = res ? res.drink[i] || 0 : -1, v = p.cells.slice(0, i).split("F").length - 1;
      return ART.flowerBed(v, stage != null ? stage : k === 1 ? 1 : 0, k === 0 ? "dry" : k > 1 ? "flood" : "");
    }
    if (c === "X") return ART.lantern(res && res.splash.includes(i) ? "splash" : "");
    if (c === "C") return ART.caterpillar(res && res.splash.includes(i) ? "splash" : "");
    return ART.piece(c, wet, true, res && res.catches.includes(i));
  }
  function drawCells(res = shown) {
    const p = game.puzzle;
    let s = "";
    for (let i = 0; i < p.w * p.h; i++) {
      const [x, y] = geo.at(i);
      s += `<g class="cell" data-i="${i}" transform="translate(${x} ${y})"><g class="ci">${cellArt(i, res)}</g></g>`;
    }
    layers.cells.innerHTML = s;
    drawTargets();
  }
  // a cell's inner group: animations go on it, so they never undo the cell's own place on the board
  const cellG = (i) => layers.cells.querySelector(`.cell[data-i="${i}"] > .ci`);
  function redrawCell(i, res = shown, cls) {
    const g = cellG(i);
    if (!g) return;
    g.innerHTML = cellArt(i, res);
    if (cls) { g.classList.remove(cls); void g.getBoundingClientRect(); g.classList.add(cls); }
  }
  // the dotted rings on the empty cells a picked-up piece can go to
  function drawTargets(over = -1) {
    layers.marks.querySelectorAll(".tg").forEach((e) => e.remove());
    if (!game || game.solved || !(sel || (drag && drag.moved))) return;
    const p = game.puzzle;
    let s = "";
    for (let i = 0; i < p.w * p.h; i++) {
      if (p.cells[i] !== "." || (game.pl[i] && !(drag && drag.from === i))) continue;
      const [x, y] = geo.at(i), on = i === over;
      s += `<rect class="tg${on ? "" : " target"}" x="${x - 41}" y="${y - 41}" width="82" height="82" rx="11" fill="${on ? "#4a6a9a" : "none"}" fill-opacity="${on ? 0.75 : 0}" stroke="#8fe4f4" stroke-width="${on ? 4.5 : 3}" stroke-dasharray="${on ? "" : "7 7"}" stroke-linecap="round" pointer-events="none"/>`;
    }
    layers.marks.insertAdjacentHTML("afterbegin", s);
  }

  // before a rain: a faint dotted line of drops from each cloud straight down to the first thing in its way, so the
  // player can see where each cloud's rain starts out
  function drawGuides() {
    const g = layers.guides; if (!g) return;
    g.innerHTML = "";
    if (!game || game.solved || shown || raining || show) return;
    const p = game.puzzle;
    let s = "";
    p.clouds.forEach((c) => {
      let r = 0;
      while (r < p.h && p.cells[r * p.w + c] === "." && !game.pl[r * p.w + c]) r++;
      const x = c * U + 50, y1 = r < p.h ? r * U + 8 : geo.H + 12;
      for (let y = geo.cloudY + 34; y < y1 - 6; y += 22) s += `<path d="M${x} ${y - 6}C${x - 4.5} ${y} ${x - 4.5} ${y + 4} ${x} ${y + 4.5}C${x + 4.5} ${y + 4} ${x + 4.5} ${y} ${x} ${y - 6}Z" fill="#8fe4f4"/>`;
      if (r < p.h) s += `<path d="M${x - 9} ${y1 - 2}L${x} ${y1 + 6}L${x + 9} ${y1 - 2}" fill="none" stroke="#8fe4f4" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    g.innerHTML = s;
  }

  /* ---------- the water ---------- */
  // Draws the rain's water. animate: the streams run in step by step (ms per cell = STEP), else it's all there at once.
  // Returns when the last of it arrives (ms).
  function drawWater(res, animate) {
    const p = game.puzzle, out = layers.wetOut, inn = layers.wetIn, pud = layers.puddles;
    out.innerHTML = ""; inn.innerHTML = ""; pud.innerHTML = "";
    const anims = [];
    const stream = (d, tx, ty, n, t0, t1) => {
      const wO = n > 1 ? 15 : 10.5, wI = n > 1 ? 10.5 : 6.5;
      const a = el("path", { d, transform: `translate(${tx} ${ty})`, fill: "none", stroke: ART.WATER_D, "stroke-width": wO, "stroke-linecap": "round", "stroke-linejoin": "round", pathLength: 1 }, out);
      const b = el("path", { d, transform: `translate(${tx} ${ty})`, fill: "none", stroke: ART.WATER, "stroke-width": wI, "stroke-linecap": "round", "stroke-linejoin": "round", pathLength: 1 }, inn);
      // the running glints: little light dashes that keep moving along the stream, the way the water goes
      const gl = el("path", { d, transform: `translate(${tx} ${ty})`, fill: "none", stroke: "#e4f3fd", "stroke-width": n > 1 ? 3 : 2.2, "stroke-linecap": "round", "stroke-dasharray": "3 11 6 19 2 14", class: "glint" }, inn);
      if (animate) { [a, b].forEach((e) => { e.setAttribute("class", "flow"); anims.push([e, t0, t1]); }); gl.style.opacity = 0; anims.push([gl, t1, t1 + 200, "fade"]); }
    };
    const at = (t) => (t + 1) * STEP;   // the clouds' own drop comes first
    // from each cloud down to the garden
    p.clouds.forEach((c) => stream(`M0 ${geo.cloudY + 12}V0`, c * U + 50, 0, 1, 0, at(0)));
    res.segs.forEach((s) => {
      const type = Rain.typeAt(p, game.pl, s.i), [x, y] = geo.at(s.i), t0 = at(s.t), t1 = at(s.t + 1);
      const d = ART.streamPath(s, type);
      if (s.to === "WE") {
        stream(d, x, y, s.n, t0, t0 + STEP / 2);
        ART.splitBranches().forEach((b) => stream(b, x, y, s.n, t0 + STEP / 2, t1));
      } else stream(d, x, y, s.n, t0, s.to === "S" || s.to === "W" || s.to === "E" ? t1 : t0 + STEP * 0.6);
      if (s.to === "stop") {
        const [px, py] = ART.stopSpot(s, type), g = el("g", { class: "pud" }, pud);
        g.innerHTML = ART.puddle(x + px, y + py, 0.8);
        if (animate) { g.style.opacity = 0; anims.push([g, t0 + STEP * 0.6, t0 + STEP, "fade"]); }
      }
    });
    res.bottoms.forEach((b) => {
      const x = b.c * U + 50;
      stream(`M0 0V24`, x, geo.H, b.n, at(b.t), at(b.t) + STEP * 0.7);
      const g = el("g", { class: "pud" }, pud);
      g.innerHTML = `<ellipse cx="${x}" cy="${geo.H + 34}" rx="20" ry="6" fill="none" stroke="#e8f4fc" stroke-width="3.4"/>`;
      if (animate) { g.style.opacity = 0; anims.push([g, at(b.t) + STEP * 0.6, at(b.t) + STEP, "fade"]); }
    });
    res.sides.forEach((s) => {
      const y = s.r * U + 50 + ART.SY, k = s.side === "L" ? -1 : 1, x = s.side === "L" ? 0 : geo.W;
      stream(`M0 0H${k * 12}Q${k * 18} 0 ${k * 18} 14V30`, x, y, s.n, at(s.t), at(s.t) + STEP);
    });
    if (animate && !reduceMotion()) {
      anims.forEach(([e, t0, t1, kind]) => {
        if (kind === "fade") e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: Math.max(60, t1 - t0), delay: t0, fill: "both" });
        else e.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: Math.max(40, t1 - t0), delay: t0, fill: "both", easing: "linear" });
      });
      return at(res.end) + 120;
    }
    out.querySelectorAll(".flow").forEach((e) => e.removeAttribute("class")); inn.querySelectorAll(".flow").forEach((e) => e.removeAttribute("class"));
    return 0;
  }
  function clearWater() {
    if (!layers.wetOut) return;
    layers.wetOut.innerHTML = ""; layers.wetIn.innerHTML = ""; layers.puddles.innerHTML = "";
    layers.marks.querySelectorAll(".bad").forEach((e) => e.remove());
  }
  // a finished rain that went wrong: rings round what's wrong, a soft sound and a kind line
  function markProblems(res) {
    const bad = [...res.dry, ...res.flooded, ...res.splash];
    let s = "";
    // a flooded flower also wears a little "2" (two streams reached it)
    res.flooded.forEach((i) => { const [x, y] = geo.at(i); s += `<g class="bad"><circle cx="${x + 32}" cy="${y - 32}" r="15" fill="#fde3d6" stroke="${ART.O}" stroke-width="3"/><text x="${x + 32}" y="${y - 25.5}" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="20" font-weight="700" fill="#b8402f">${res.drink[i]}</text></g>`; });
    bad.forEach((i) => { const [x, y] = geo.at(i); s += `<rect class="bad bad-ring pulse" x="${x - 47}" y="${y - 47}" width="94" height="94" rx="15" fill="none" stroke="#e5534b" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/>`; });
    layers.marks.insertAdjacentHTML("beforeend", s);
  }

  /* ---------- the tray ---------- */
  function renderTray() {
    const p = game.puzzle, tray = $("tray");
    const types = ORDER.filter((t) => p.tray[t]);
    tray.innerHTML = types.map((t) => {
      const n = countOf(p, game.pl, t);
      return `<button class="slot${n ? "" : " empty"}${sel === t ? " sel" : ""}" data-t="${t}" aria-label="${LONG[t]}, ${n} left" aria-pressed="${sel === t}">${ART.trayPiece(t, !n)}<span class="n">${n}</span></button>`;
    }).join("");
    syncButtons();
  }
  function select(t) {
    sel = sel === t ? null : t;
    renderTray(); drawTargets();
    if (sel) tip(`Now tap an empty spot for the ${LONG[sel]}.`, 3500);
  }

  /* ---------- placing and picking up ---------- */
  function snapshot() { game.hist.push(game.pl.slice()); if (game.hist.length > 80) game.hist.shift(); }
  function edited() {
    if (shown) { shown = null; clearWater(); drawClouds(""); drawCells(null); }
    renderTray(); updateStatus(); persist();
  }
  const canEdit = () => game && !game.solved && !show && !raining && !busy;
  function place(t, i) {
    const p = game.puzzle;
    if (!canEdit() || p.cells[i] !== "." || countOf(p, game.pl, t) <= 0 && game.pl[i] !== t) return false;
    snapshot();
    game.pl[i] = t;
    if (sel && countOf(p, game.pl, sel) <= 0) sel = null;
    Sfx.place();
    edited();
    redrawCell(i, null, "pop");
    return true;
  }
  function pickUp(i, quiet) {
    if (!canEdit() || !game.pl[i]) return;
    snapshot();
    game.pl[i] = "";
    if (!quiet) Sfx.pick();
    edited();
    redrawCell(i, null, "pop");
  }
  function move(from, to) {
    const p = game.puzzle;
    if (!canEdit() || from === to || p.cells[to] !== ".") return;
    snapshot();
    const t = game.pl[from], there = game.pl[to];
    game.pl[from] = there || ""; game.pl[to] = t;   // a piece already there swaps places with it
    Sfx.place();
    edited();
    redrawCell(to, null, "pop");
  }
  function undo() {
    if (!canEdit() || !game.hist.length) return;
    game.pl = game.hist.pop();
    Sfx.undo();
    if (sel && countOf(game.puzzle, game.pl, sel) <= 0) sel = null;
    shown = null; clearWater(); drawClouds(""); drawCells(null);
    tip(""); renderTray(); updateStatus(); persist();
  }
  function clearAll() {
    if (!canEdit() || !game.pl.some(Boolean)) return;
    snapshot();
    game.pl = game.pl.map(() => "");
    Sfx.undo();
    shown = null; clearWater(); drawClouds(""); drawCells(null);
    tip("Every piece is back in the tray.", 2500); renderTray(); updateStatus(); persist();
  }
  // where on the garden a pointer is: a cell index, or -1
  function cellAt(ev) {
    const m = board.getScreenCTM(); if (!m) return -1;
    const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    const c = Math.floor(pt.x / U), r = Math.floor(pt.y / U), p = game.puzzle;
    if (c < 0 || r < 0 || c >= p.w || r >= p.h) return -1;
    const lx = pt.x - c * U, ly = pt.y - r * U;
    if (lx < 2 || ly < 2 || lx > U - 2 || ly > U - 2) return -1;
    return r * p.w + c;
  }
  function explain(i) {
    const c = game.puzzle.cells[i];
    const say = { "#": "A boulder: water that lands on it just stops.", F: "A cave flower: it wants exactly one stream of drips.",
      X: "A candle lantern: keep the drips off it!", C: "Baba, asleep for the winter: keep the drips off him!" }[c];
    if (say) tip(say, 3200);
    else if (Rain.isPiece(c)) tip(`That ${NAME[c]} is screwed down: it stays where it is.`, 3200);
    const g = cellG(i);
    if (g) { g.classList.remove("wobble"); void g.getBoundingClientRect(); g.classList.add("wobble"); }
    Sfx.bonk();
  }

  /* ---------- dragging (the house stuck-finger helper lets go if a lift is never reported) ---------- */
  let drag = null;   // { type, from: "tray" | cell, x0, y0, id, moved, over }
  const ghost = $("ghost");
  const hold = HOUSE_KIT.hold({ end: (cancelled) => endDrag(null, cancelled) });
  function startDrag(ev, type, from) {
    if (!hold.start(ev)) return false;
    drag = { type, from, x0: ev.clientX, y0: ev.clientY, id: ev.pointerId, moved: false, over: -1 };
    return true;
  }
  function moveDrag(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) < 9) return;
      drag.moved = true;
      ghost.innerHTML = ART.trayPiece(drag.type); ghost.hidden = false;
      const cellPx = board.getBoundingClientRect().width / (game.puzzle.w + 2 * ART.M / U) || 60;
      ghost.style.width = ghost.style.height = Math.round(Math.max(52, Math.min(96, cellPx * 1.1))) + "px";
      if (drag.from !== "tray") { const g = cellG(drag.from); if (g) g.innerHTML = ART.slot(drag.from * 7 + (game.puzzle.seed | 0)); }
      Sfx.pick();
    }
    ghost.style.transform = `translate(${ev.clientX}px, ${ev.clientY - 18}px)`;   // held above the finger
    const i = cellAt({ clientX: ev.clientX, clientY: ev.clientY - 18 - parseFloat(ghost.style.height) / 2 });
    const ok = i >= 0 && game.puzzle.cells[i] === ".";
    ghost.classList.toggle("off", !ok);
    if ((ok ? i : -1) !== drag.over) { drag.over = ok ? i : -1; drawTargets(drag.over); }
  }
  function endDrag(ev, cancelled) {
    const d = drag; if (!d) return;
    drag = null; hold.clear();
    ghost.hidden = true;
    if (cancelled) { if (d.from !== "tray") redrawCell(d.from); drawTargets(); return; }
    if (!d.moved) {
      if (d.from === "tray") select(d.type);
      else pickUp(d.from);
      return;
    }
    const to = d.over;
    if (d.from === "tray") { if (to >= 0) place(d.type, to); }   // a piece already there goes back to the tray
    else if (to >= 0 && to !== d.from) move(d.from, to);
    else if (to === d.from) redrawCell(d.from);
    else pickUp(d.from);   // dropped off the garden: back to the tray
    drawTargets();
  }
  wrap.addEventListener("pointerdown", (ev) => {
    if (ev.button > 0 || !canEdit()) return;
    const i = cellAt(ev);
    if (i < 0) return;
    const p = game.puzzle;
    if (game.pl[i]) { ev.preventDefault(); startDrag(ev, game.pl[i], i); return; }
    if (p.cells[i] === ".") {
      if (sel) place(sel, i);
      else if (Object.keys(p.tray).some((t) => countOf(p, game.pl, t) > 0)) tip("Pick a piece from the tray first (or drag one here).", 2600);
      return;
    }
    explain(i);
  });
  $("tray").addEventListener("pointerdown", (ev) => {
    const b = ev.target.closest(".slot");
    if (!b || !canEdit()) return;
    ev.preventDefault();
    const t = b.dataset.t;
    if (countOf(game.puzzle, game.pl, t) <= 0) { tip(`Every ${NAME[t]} is in the cave. Tap one to pick it back up.`, 2600); Sfx.bonk(); return; }
    startDrag(ev, t, "tray");
  });
  document.addEventListener("pointermove", moveDrag);
  document.addEventListener("pointerup", (ev) => { if (drag && ev.pointerId === drag.id) endDrag(ev, false); });
  document.addEventListener("pointercancel", (ev) => { if (drag && ev.pointerId === drag.id) hold.cancel(); });

  /* ---------- the rain ---------- */
  function stopRain() {
    if (!raining) return;
    raining.timers.forEach(clearTimeout);
    raining = null;
    if (layers.drizzle) layers.drizzle.innerHTML = "";
    Sfx.stopRain();
  }
  function drizzle(on) {
    const g = layers.drizzle; if (!g) return;
    if (!on) { g.innerHTML = ""; return; }
    let s = "";
    game.puzzle.clouds.forEach((c) => {
      for (let k = 0; k < 5; k++) {
        const x = c * U + 50 + (k % 2 ? 1.5 : -1.5);   // the grotto: every drip falls from the stalactite's tip
        s += `<g class="drizzle" style="animation-delay:${(k * 0.17).toFixed(2)}s">${ART.drop(x, geo.cloudY + 26, 0.5)}</g>`;
      }
    });
    g.innerHTML = s;
  }
  function letItRain() {
    if (!canEdit()) return;
    const p = game.puzzle, left = ORDER.reduce((a, t) => a + Math.max(0, countOf(p, game.pl, t)), 0);
    sel = null; renderTray(); drawTargets();
    clearWater();
    const res = Rain.sim(p, game.pl);
    game.tries++;
    shown = res;
    drawClouds("rain"); drawCells(null);
    tip(left ? `Here come the drips (with ${left} ${left === 1 ? "piece" : "pieces"} still in the tray)...` : "Here come the drips...");
    const ms = drawWater(res, true);
    drizzle(true);
    Sfx.rain(ms / 1000);
    const timers = [];
    raining = { timers };
    // each thing the water reaches changes as it gets there: pieces brighten, flowers open, lanterns get splashed
    const seen = new Set();
    res.segs.forEach((s) => {
      if (seen.has(s.i)) return; seen.add(s.i);
      const tt = reduceMotion() ? 0 : (s.t + 1) * STEP + STEP * 0.6;
      timers.push(setTimeout(() => {
        const c = p.cells[s.i];
        redrawCell(s.i, res, c === "F" || c === "X" || c === "C" ? "pop" : "");
        if (c === "F") (res.drink[s.i] === 1 ? Sfx.drink(p.cells.slice(0, s.i).split("F").length - 1) : Sfx.splash());
        else if (c === "X" || c === "C") Sfx.splash();
      }, tt));
    });
    syncButtons(); updateStatus(); persist();
    timers.push(setTimeout(() => {
      raining = null; drizzle(false); syncButtons();
      drawCells(res);   // dry flowers wilt now that the rain has passed them by
      if (res.win) {
        drawClouds("happy");
        record(); updateStatus();
        timers.push(setTimeout(win, 380));
        return;
      }
      drawClouds("");
      markProblems(res);
      Sfx.fail();
      tip(`${whatWentWrong(p, res)} Try again!`, 0, true);
      updateStatus();
    }, reduceMotion() ? 200 : ms));
  }

  /* ---------- hints ---------- */
  function hint() {
    if (!canEdit()) return;
    const p = game.puzzle, sol = new Map(p.sol.map(([i, t]) => [i, t]));
    const ring = (i) => { const [x, y] = geo.at(i), g = el("g", { class: "hint-ring" }, layers.top); g.innerHTML = `<rect x="${x - 48}" y="${y - 48}" width="96" height="96" rx="16" fill="none" stroke="#8fe4f4" stroke-width="5"/>`; setTimeout(() => g.remove(), 3400); };
    const wrong = game.pl.findIndex((t, i) => t && sol.get(i) !== t);
    if (wrong >= 0) {
      const t = game.pl[wrong];
      game.hints++;
      pickUp(wrong, true); ring(wrong); Sfx.hint();
      tip(`Hint: the ${NAME[t]} here isn't part of the answer, so it's back in the tray.`, 5000);
      persist();
      return;
    }
    const miss = p.sol.find(([i, t]) => game.pl[i] !== t);
    if (!miss) { tip("Every piece is in its spot. Let it drip!", 3500); pointRain(); return; }
    game.hints++;
    const [i, t] = miss;
    place(t, i); ring(i); Sfx.hint();
    const left = p.sol.filter(([j, u]) => game.pl[j] !== u).length;
    tip(`Hint: a ${LONG[t]} goes here. ${left ? `${left} more to place.` : "That's every piece. Let it drip!"}`, 5000);
    if (!left) pointRain();
    persist();
  }
  function pointRain() { const b = $("rain-btn"); b.classList.remove("point"); void b.offsetWidth; b.classList.add("point"); setTimeout(() => b.classList.remove("point"), 2800); }

  /* ---------- status ---------- */
  function updateStatus() {
    const p = game.puzzle, n = p.cells.split("F").length - 1, k = shown ? Object.values(shown.drink).filter((x) => x === 1).length : game.solved ? n : 0;
    HOUSE_STATUS.chip($("flower-count"), [["Watered", `${k}/${n}`], ["Tries", game.tries]]);
    syncButtons();
  }
  function syncButtons() {
    drawGuides();
    const g = game, off = !g || g.solved || busy || !!raining || !!show;
    $("undo-btn").disabled = off || !g.hist.length;
    $("clear-btn").disabled = off || !g.pl.some(Boolean);
    $("hint-btn").disabled = off;
    $("rain-btn").disabled = off;
  }
  let tipTimer = 0;
  function tip(text, ms = 0, bad = false) {
    const t = $("hint-toast");
    clearTimeout(tipTimer);
    // short phones lay a quick tip over the garden's foot; a lesson garden, a tip that stays (the rain's result) and a
    // long one (the opening line, a hint) get their own room above the tray instead, so they never cover the bottom row
    // or the pond (only short phones have the overlay; elsewhere the slot always has room)
    const room = lessonOf(game && game.puzzle) != null || (!!text && (!ms || ms >= 5000));
    if (document.body.classList.contains("tip-room") !== room) { document.body.classList.toggle("tip-room", room); requestAnimationFrame(fitBoard); }
    requestAnimationFrame(drawWall);   // the lawn's low detail steps out from under a tip that shows
    if (!text) { t.hidden = true; return; }
    t.textContent = text; t.hidden = false;
    if (room) requestAnimationFrame(fitBoard);
    t.classList.toggle("bad", !!bad);
    t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    if (ms) tipTimer = setTimeout(() => { t.hidden = true; if (room && lessonOf(game && game.puzzle) == null) { document.body.classList.remove("tip-room"); fitBoard(); } drawWall(); }, ms);
  }

  // fit the garden so the header, tip line, tray and buttons all stay in view
  function fitBoard() {
    if (!geo) return;
    const top = wrap.getBoundingClientRect().top + scrollY;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const below = side ? 0 : [".hint-slot", ".tray-row", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const vb = geo.vb.split(" ").map(Number), aspect = vb[2] / vb[3];
    const h = Math.max(160, innerHeight - (side ? Math.max(8, top) : top) - below - pad - 6);
    wrap.style.setProperty("--fit-w", Math.floor(h * aspect) + "px");
    requestAnimationFrame(drawWall);
  }
  addEventListener("resize", () => { fitBoard(); drawWall(); });

  /* ---------- the win show ---------- */
  // The rain stops and the clouds smile. Every flower bursts into full bloom in turn, the clouds drift apart and the
  // sun comes up in the sky, the puddles and the pond sparkle, little flowers pop up all over the garden in a wave, a
  // rainbow arches over the sky, the caterpillars wake and the lanterns sway. 1.2 s of grace, then a tap skips to the end.
  let pending = null, cardAt = 0;
  function record() {
    game.solved = true;
    if (!DEMO) firstTips.done(game.puzzle);
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0, perfect: 0 });
    const n = game.tries, perfect = n <= 1;
    s.solved++; if (perfect) s.perfect++;
    game.t = clock.stop();
    const prevBest = store.bestTimes[game.key] || null;   // this board's best before this win (the card's line)
    if (game.t > 0 && !(store.bestTimes[game.key] <= game.t)) store.bestTimes[game.key] = game.t;
    clock.best = store.bestTimes[game.key] || null;
    if (lessonOf(game.puzzle) != null && lessonOf(game.puzzle) >= store.learn) store.learn = lessonOf(game.puzzle) + 1;
    persist();
    pending = { n, perfect, winT: game.t, prevBest };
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
  const flowerCells = () => { const p = game.puzzle, out = []; for (let i = 0; i < p.w * p.h; i++) if (p.cells[i] === "F") out.push(i); return out; };
  // the little flowers that pop up all over the garden: one or two in each open, piece-free cell, kept off the water
  function gardenBlooms() {
    const p = game.puzzle, r = ART.rngOf((p.seed | 0) + 91), out = [], res = shown || Rain.sim(p, game.pl);
    for (let i = 0; i < p.w * p.h; i++) {
      if (p.cells[i] !== "." || game.pl[i] || res.wet[i]) continue;
      const [x, y] = geo.at(i), v = Math.floor(r() * 4), m = r() < 0.5 ? -1 : 1, kind = Math.floor(r() * 3);
      // a little clump: a tall one and one or two smaller, in a few shapes, mirrored at random, mixed colours
      const shape = [[[0, -4, 1.15], [-20, 14, 0.85], [20, 14, 0.85]], [[-10, -6, 1.1], [18, 12, 0.9]], [[-16, -12, 0.95], [12, 2, 1.12], [-14, 22, 0.8]]][kind];
      shape.forEach(([dx, dy, k], q) => out.push({ i, x: x + m * dx + (r() - 0.5) * 6, y: y + dy + (r() - 0.5) * 4, v: (v + q * (1 + (kind & 1))) % 4, k: k * (0.92 + r() * 0.16) }));
    }
    return out;
  }
  function finishedLook() {
    stopShow(); stopRain();
    const p = game.puzzle, res = Rain.sim(p, game.pl);
    shown = res;
    drawClouds("happy");
    layers.clouds.style.opacity = "0";
    layers.sky.innerHTML = ART.sky(p, true);
    layers.top.innerHTML = ""; layers.fx.innerHTML = "";
    drawCells(res);
    flowerCells().forEach((i) => { const g = cellG(i); if (g) g.innerHTML = cellArt(i, res, 2); });
    drawWater(res, false);
    const sun = el("g", { class: "sun" }, layers.top); sun.innerHTML = ART.sun(geo.W - 62, -46, 0.82);
    const b = el("g", { class: "blooms" }, layers.fx); b.innerHTML = gardenBlooms().map((f) => ART.bloom(f.x, f.y, f.v, f.k)).join("");
    updateStatus();
  }
  function win() {
    if (!game || !pending) return;
    const { n, perfect, winT, prevBest } = pending; pending = null;
    stopShow(); Sfx.stopWin(); tip("");
    fillWinCard(winT, prevBest);
    const toCard = () => { stopShow(); if (game && game.solved) { finishedLook(); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { finishedLook(); setTimeout(toCard, 900); return; }

    const p = game.puzzle, fl = flowerCells(), k = fl.length, res = shown;
    // the same length at every size: more flowers bloom a little faster
    const bStep = Math.min(0.45, 1.6 / k), blooms = fl.map((_, j) => 0.3 + j * bStep);
    const part = blooms[k - 1] + 0.6, sunAt = part + 0.35, sparkleAt = sunAt + 0.5, garden = sparkleAt + 0.4, rainbow = garden + 1.2, wake = rainbow + 0.9, end = wake + 1.8;
    const plan = { blooms, part, sun: sunAt, sparkle: sparkleAt, garden, rainbow, wake, end };
    Sfx.win(plan);
    const timers = [], rafs = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    // 1. each flower bursts into full bloom
    fl.forEach((i, j) => at(blooms[j], () => {
      const g = cellG(i); if (!g) return;
      g.innerHTML = cellArt(i, res, 2); g.classList.remove("pop"); void g.getBoundingClientRect(); g.classList.add("pop");
      const [x, y] = geo.at(i), s = el("g", { class: "sparks" }, layers.fx);
      s.innerHTML = [[-36, -38, 9], [38, -30, 7], [-30, 30, 6]].map(([dx, dy, rr], q) => `<g class="tw" style="animation-delay:${(q * 0.08).toFixed(2)}s">${ART.sparkle(x + dx, y + dy, rr)}</g>`).join("");
    }));
    // 2. the clouds drift apart and the sun comes up
    at(part, () => {
      [...layers.clouds.children].forEach((c) => {
        const cx = +c.dataset.c * U + 50, dir = cx < geo.W / 2 ? -1 : 1;
        c.classList.remove("cloud-bob");
        c.animate([{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${dir * 2}px, -14px)`, opacity: 0 }], { duration: 1500, easing: "ease-in", fill: "forwards" });   // the grotto: the drips are done, the stalactites draw back into the roof
      });
    });
    at(sunAt, () => {
      layers.sky.innerHTML = ART.sky(p, true);
      const s = el("g", { class: "sun sun-in" }, layers.top); s.innerHTML = ART.sun(geo.W - 62, -46, 0.82);
    });
    // 3. the puddles, the pond and the wet pieces sparkle
    at(sparkleAt, () => {
      const r = ART.rngOf((p.seed | 0) + 5), list = [];
      layers.puddles.querySelectorAll(".pud").forEach((e) => { const b = e.getBBox(); list.push([b.x + b.width * 0.7, b.y, 7]); });
      for (let c = 0; c < p.w; c++) if (r() < 0.7) list.push([c * U + 30 + r() * 40, geo.H + 30 + r() * 10, 6 + r() * 3]);
      for (let i = 0; i < p.w * p.h; i++) if (res.wet[i] && (game.pl[i] || Rain.isPiece(p.cells[i])) && r() < 0.6) { const [x, y] = geo.at(i); list.push([x + 24, y - 26, 6]); }
      const g = el("g", { class: "twinkles" }, layers.fx);
      g.innerHTML = list.map(([x, y, rr], q) => `<g class="tw" style="animation-delay:${(q * 0.05).toFixed(2)}s">${ART.sparkle(x, y, rr)}</g>`).join("");
    });
    // 4. little flowers pop up all over the garden, in a wave from the top left
    at(garden, () => {
      const bl = gardenBlooms(), g = el("g", { class: "blooms" }, layers.fx);
      g.innerHTML = bl.map((f) => { const r0 = Math.floor(f.i / p.w), c0 = f.i % p.w, d = r0 * 0.17 + c0 * 0.03 + (f.x % 100 > 50 ? 0.05 : 0); return `<g class="bloom-in" style="animation-delay:${d.toFixed(2)}s">${ART.bloom(f.x, f.y, f.v, f.k)}</g>`; }).join("");
    });
    // 5. the rainbow arches over the sky, band by band, and later fades
    at(rainbow, () => {
      const g = el("g", { class: "rainbow" }, layers.top);   // flat and solid (glow-up 2026-12-29: no see-through bands)
      layers.top.insertBefore(g, layers.top.firstChild);
      ART.rainbowBands(p).forEach((b, q) => {
        // both halves' outlines first, then their colours, so no outline cuts across where they meet at the top
        const ps = [...b.d.map((d) => el("path", { d, fill: "none", stroke: ART.O, "stroke-width": 12, "stroke-linecap": "round", pathLength: 1 }, g)),
          ...b.d.map((d) => el("path", { d, fill: "none", stroke: b.c, "stroke-width": 8, "stroke-linecap": "round", pathLength: 1 }, g))];
        ps.forEach((e) => { e.style.strokeDasharray = "1 1"; e.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1300, delay: q * 70, easing: "ease-in-out", fill: "both" }); });
      });
      timers.push(setTimeout(() => g.classList.add("fade"), (end - rainbow - 0.3) * 1000));
    });
    // 6. the caterpillars wake up happy, the lanterns sway, the flowers sway together
    at(wake, () => {
      for (let i = 0; i < p.w * p.h; i++) {
        const c = p.cells[i], g = cellG(i);
        if (!g) continue;
        if (c === "C") { g.innerHTML = ART.caterpillar("awake"); g.classList.add("sway"); }
        else if (c === "X") g.classList.add("lan-sway");
        else if (c === "F") { g.style.animationDelay = `${(fl.indexOf(i) * 0.12).toFixed(2)}s`; g.classList.remove("pop"); g.classList.add("sway"); }
      }
    });
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(end + 0.5, toCard);
    const finish = () => { Sfx.stopWin(); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) {   // the rain button's tap never skips the show, and never reaches a button either
        if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); }
        return;
      }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, rafs, skip, finish, chip };
    syncButtons();
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  // no stars or scores here (2026-12-30, Jaime: more fun to just play and experiment): the card only says the garden is happy
  function fillWinCard(winT, prevBest) {
    $("win-thumb").innerHTML = ART.thumb();
    $("win-info").textContent = "Every flower got its drink, and Baba slept right through it.";
    HOUSE_CLOCK.bestLine($("win-best-t"), winT, prevBest);   // the house "New best time!" line, only on a real new best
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

  /* ---------- how to play, and the one-time "new" tips (2026-12-29) ---------- */
  // a water arrow over a picture: the way the rain goes (an outlined blue line with a head)
  const arrow = (d) => `<path d="${d}" fill="none" stroke="${ART.O}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${ART.WATER}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const head = (x, y, rot) => `<path transform="translate(${x} ${y}) rotate(${rot})" d="M-3 -10L11 0L-3 10Z" fill="${ART.WATER}" stroke="${ART.O}" stroke-width="2.6" stroke-linejoin="round"/>`;
  // a water arrow that keeps running in (a 2.4 s loop), for the gutter and splitter cards
  const run = (d) => `<path d="${d}" pathLength="1" class="hx-run" fill="none" stroke="${ART.O}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" pathLength="1" class="hx-run" fill="none" stroke="${ART.WATER}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const stop = (x, y) => `<path d="M${x - 9} ${y}H${x + 9}" stroke="${ART.O}" stroke-width="5" stroke-linecap="round"/>`;
  // each thing: its picture (a 100-unit cell, with arrows for what it does to the rain), its name and one line
  const THING = {
    leaf: { name: "Ledge", say: "A drip from above runs down it, out the low end, then falls again from the next spot.",
      pic: () => `<g transform="translate(-58 0) scale(0.92)">${ART.piece("L", "wet")}${arrow("M0 -60V-30L-36 -10")}${head(-40, -8, 150)}</g><g transform="translate(58 0) scale(0.92)">${ART.piece("R", "wet")}${arrow("M0 -60V-30L36 -10")}${head(40, -8, 30)}</g>`, wide: true },
    gutter: { name: "Stone pipe", say: "Water that runs into an open end flows through it, either way. Drips from above just stop on it.", wide: true,
      pic: () => `<g transform="translate(-50 0)">${ART.piece("R", "wet")}</g><g transform="translate(50 0)">${ART.piece("G", "wet")}</g>${run("M-50 -64V-30L-12 -8H96", 0)}${head(98, -4, 0)}` },
    splitter: { name: "Crystal", say: "Parts a drip from above into two streams, one down each side.",
      pic: () => `${ART.piece("S", "wet")}${run("M0 -62V-38L-42 -10", 0)}${run("M0 -38L42 -10", 0)}${head(-45, -8, 146)}${head(45, -8, 34)}` },
    bucket: { name: "Stone basin", say: "Catches a stream you don't need, so it can't splash anything below.", pic: () => `${ART.piece("B", "wet", false, true)}${arrow("M0 -62V-30")}${head(0, -28, 90)}` },
    flower: { name: "Cave flower", say: "Wants exactly one stream. Two flood it.", pic: () => `${ART.flowerBed(1, 1)}${arrow("M0 -62V-42")}${head(0, -40, 90)}` },
    lantern: { name: "Candle lantern", say: "Keep the drips off it.", pic: () => ART.lantern() },
    caterpillar: { name: "Baba, asleep", say: "Our black bear is sleeping the winter away. Keep the drips off him too.", pic: () => ART.caterpillar() },
    rock: { name: "Boulder", say: "Water that reaches it just stops. That's fine.", pic: () => `${ART.rock(0)}${arrow("M0 -62V-30")}${stop(0, -24)}` },
    screwed: { name: "Bolted-down piece", say: "Already in place. It works like a normal piece, but can't be moved.", pic: () => ART.piece("R", "dry", true) },
    edge: { name: "Off the edge", say: "Water that runs off the side or into the pond is fine.", pic: () => `${ART.slot(1)}${arrow("M0 -62V40")}${head(0, 42, 90)}` },
  };
  const thingSvg = (k) => { const t = THING[k]; return `<svg viewBox="${t.wide ? "-118 -66 236 124" : "-60 -66 120 124"}" aria-hidden="true">${t.pic()}</svg>`; };
  const thingRow = (k, extra = "") => { const t = THING[k]; return `<li class="${THING[k].wide ? "wide" : ""}"><span class="how-mark">${thingSvg(k)}</span><span><b>${t.name}</b>${extra}: ${t.say[0].toLowerCase() + t.say.slice(1)}</span></li>`; };
  function fillHowPages() {
    $("how-pieces").innerHTML = thingRow("leaf") + thingRow("gutter") + thingRow("splitter", " (Medium)") + thingRow("bucket", " (Hard)");
    $("how-garden").innerHTML = thingRow("lantern") + thingRow("caterpillar") + thingRow("rock") + thingRow("screwed") + thingRow("edge");
  }
  // page 1's worked example, looping: a cloud's rain would land on the lantern; a leaf pops in, turns the rain aside,
  // and it runs down to the flower, which opens. (CSS keyframes on a 6 s loop: the leaf grows in, the water draws in.)
  function howPicture() {
    const U2 = 100, cell = (c, r, inner, cls = "") => `<g transform="translate(${c * U2 + 50} ${r * U2 + 50})"${cls ? ` class="${cls}"` : ""}>${inner}</g>`;
    let s = `<rect x="-8" y="-74" width="316" height="66" rx="16" fill="#3a4b73" stroke="${ART.O}" stroke-width="3"/>`;
    s += `<rect x="-8" y="-8" width="316" height="216" rx="16" fill="#1d2b4c" stroke="${ART.O}" stroke-width="3"/>`;
    s += ART.cloud(150, -40, "rain");
    s += cell(0, 0, ART.slot(0)) + cell(1, 0, ART.slot(2)) + cell(2, 0, ART.slot(4)) + cell(0, 1, ART.slot(1)) + cell(1, 1, ART.lantern()) + cell(2, 1, `<g class="hx-bud">${ART.flowerBed(0, 0)}</g><g class="hx-open">${ART.flowerBed(0, 1)}</g>`);
    s += `<g transform="translate(150 50)"><g class="hx-leaf">${ART.piece("R", "wet")}</g></g>`;
    // the water: from the cloud onto the leaf, off its tip, and down to the flower
    const water = (d, cls) => `<path class="hx-w ${cls}" d="${d}" pathLength="1" fill="none" stroke="${ART.WATER_D}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path class="hx-w ${cls}" d="${d}" pathLength="1" fill="none" stroke="${ART.WATER}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += water(`M150 -28V0Q150 ${50 + ART.SY} 200 ${50 + ART.SY}H250Q250 ${50 + ART.SY} 250 ${100 + 20}`, "hx-w1");
    // the dotted drops showing where the rain would fall with no leaf: onto the lantern
    s += `<g class="hx-guide">${[-6, 16, 38, 60, 82, 104].map((y) => `<path d="M150 ${y - 6}C145.5 ${y} 145.5 ${y + 4} 150 ${y + 4.5}C154.5 ${y + 4} 154.5 ${y} 150 ${y - 6}Z" fill="#8fe4f4"/>`).join("")}</g>`;
    return `<svg viewBox="-12 -78 324 290" aria-hidden="true">${s}</svg>`;
  }
  $("how-pic").innerHTML = howPicture();
  fillHowPages();
  function howPage(n) {
    [1, 2, 3].forEach((k) => { $("how-p" + k).hidden = k !== n; });
    $("how-modal").querySelector(".card").scrollTop = 0;
    const b = $("how-p" + n).querySelector(".tool.primary"); if (b) b.focus({ preventScroll: true });
  }
  function openHow(page = 1) { if (show) show.finish(); $("new-modal").hidden = true; $("how-modal").hidden = false; howPage(page); }
  function closeHow() { $("how-modal").hidden = true; setTimeout(newTips, 0); }
  $("how-btn").onclick = () => openHow(1);
  HOUSE_CLOCK.mountSwitch($("how-sws1"));   // "Show the clock", one switch for the whole arcade
  $("how-next").onclick = (ev) => { ev.stopPropagation(); howPage(2); };
  $("how-next2").onclick = (ev) => { ev.stopPropagation(); howPage(3); };
  $("how-back").onclick = (ev) => { ev.stopPropagation(); howPage(1); };
  $("how-modal").addEventListener("click", () => { $("how-modal").hidden = true; setTimeout(newTips, 0); });   // a tap anywhere else closes it

  // what this garden holds, by THINGS key
  function thingsIn(p) {
    const have = new Set();
    for (const c of p.cells) {
      if (c === "F") have.add("flower"); else if (c === "X") have.add("lantern"); else if (c === "C") have.add("caterpillar"); else if (c === "#") have.add("rock");
      else if (Rain.isPiece(c)) { have.add("screwed"); have.add(pieceThing(c)); }
    }
    Object.keys(p.tray).forEach((t) => { if (p.tray[t]) have.add(pieceThing(t)); });
    return THINGS.filter((k) => have.has(k));
  }
  function pieceThing(t) { return { L: "leaf", R: "leaf", G: "gutter", S: "splitter", B: "bucket" }[t]; }
  // the first time something turns up, a little card shows its picture and one line (never during a show or a pop-up)
  function newTips() {
    if (!game || game.solved || show || raining || modalOpen()) return;
    const fresh = thingsIn(game.puzzle).filter((k) => !store.seen[k]);
    if (!fresh.length) return;
    fresh.forEach((k) => { store.seen[k] = 1; }); saveStore();
    $("new-title").textContent = fresh.length === 1 ? `New: the ${THING[fresh[0]].name.toLowerCase()}` : "New in this cave";
    $("new-list").innerHTML = fresh.map((k) => thingRow(k)).join("");
    $("new-modal").hidden = false;
    $("new-close").focus({ preventScroll: true });
  }
  $("new-modal").addEventListener("click", () => { $("new-modal").hidden = true; });   // a tap anywhere closes it

  /* ---------- buttons ---------- */
  function ask(text, yes) {
    $("confirm-text").textContent = text;
    $("confirm-modal").hidden = false;
    $("confirm-yes").onclick = () => { $("confirm-modal").hidden = true; yes(); };
    $("confirm-no").onclick = () => { $("confirm-modal").hidden = true; };
    $("confirm-no").focus();
  }
  $("confirm-modal").addEventListener("click", (ev) => { if (ev.target === $("confirm-modal")) $("confirm-modal").hidden = true; });
  const inProgress = () => game && !game.solved && (game.pl.some(Boolean) || game.tries > 0);
  $("undo-btn").onclick = undo;
  $("clear-btn").onclick = clearAll;
  $("hint-btn").onclick = hint;
  $("rain-btn").onclick = letItRain;
  $("rain-btn").querySelector(".rain-ic").innerHTML = `<svg viewBox="-50 -26 100 64">${ART.cloud(0, 0, "rain")}${ART.drop(-18, 30, 0.6)}${ART.drop(2, 34, 0.6)}${ART.drop(20, 28, 0.6)}</svg>`;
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
  $("admire-btn").onclick = () => { closeWinCard(); tip("The whole cave is in bloom. Tap New for another.", 4000); };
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
      else if (!$("new-modal").hidden) $("new-modal").hidden = true;
      else if (sel) select(sel);
      return;
    }
    if (modalOpen()) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); return; }
    if ((ev.key === "r" || ev.key === "R") && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); letItRain(); }
  });
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  function syncPickers() {
    document.querySelectorAll("#size-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.size === store.size)));
    document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff)));
  }
  function switchTo(change) { persist(); stopShow(); stopRain(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#size-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.size !== store.size || !game) switchTo({ size: b.dataset.size }); }; });
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => persist());

  /* ---------- the scene round the garden (glow-up 2026-12-29): a rainy-day kitchen garden ----------
   A soft rain sky with house clouds over a clipped hedge and a lawn. The lawn's edge runs just under the pond, so the
   board sits in it; house trees (trees.js) stand on the hedge line and flower clumps (props.js) on the lawn. Everything
   is placed at runtime only where nothing is: never behind a button, the pickers, the sign, the tip, the tray or the
   board, never cut by the screen's edge. Flat fills, one outline, no stripes. */
  const SCENE_UI = ".hf-btn, .hf-plate, .seg, .hs-new, .hs-chip, #board-wrap, .hint-slot, .hint-toast:not([hidden]), .tray, .rain-btn, .tools .tool";   // (the tip's slot is kept clear even while it's empty)
  let wallKey = "";
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall");
    const br = wrap.getBoundingClientRect(), rects = (sel) => [...document.querySelectorAll(sel)].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
    const busy = rects(SCENE_UI), solid = rects(SCENE_UI.replace(", .hint-slot", "")), flank = rects(SCENE_UI.replace(", #board-wrap", ""));   // solid: what low ground detail must miss
    const key = [w, h, ...busy.map((r) => [r.left, r.top, r.width, r.height].map(Math.round).join(","))].join("|");
    if (key === wallKey) return;
    wallKey = key;
    const r = Rain.rng(7373 + Math.round(w) * 7 + Math.round(h));
    const side = br.width && br.right > w * 0.55 && br.left > w * 0.3;   // the garden on the right (phones sideways, big iPads)
    const vb0 = geo ? geo.vb.split(" ").map(Number) : null, sink = vb0 && br.width ? 34 * br.width / vb0[2] : 6;   // the pool sits sunk in the floor: its edge runs behind the pool's middle
    const hz = Math.round(br.height ? Math.min(h - 40, br.bottom - sink) : h * 0.75);   // the floor's edge
    const hitIn = (list) => (x0, y0, x1, y1, pad = 8) => x0 < 10 || y0 < 6 || x1 > w - 10 || y1 > h - 10 || list.some((b) => x0 < b.right + pad && x1 > b.left - pad && y0 < b.bottom + pad && y1 > b.top - pad);
    // tall things (trees, flowers, clouds) keep clear of everything, the tip's slot included; the lawn's own low
    // detail (tufts, stepping stones) may lie in the empty slot but never under a tip that is showing (the scene is
    // laid again whenever a tip comes or goes)
    const hit = hitIn(busy), hitLow = hitIn(solid);
    const O = ART.O, big = w >= 700;
    // the grotto (Drip Drop, 2026-12-31): a dark cave, its outer rock a dark navy (depth pass: the lighter blue board stands out from it; navy picked over violet 2026-12-31). Back: rock walls in two shades closing in from both sides,
    // the cave roof with its stalactites, a few crystal glints. Middle: the cave floor at the board's foot, with
    // stalagmites, crystal clusters, cave mushrooms and a lantern or two with a warm pool of light. Flat fills only.
    let s = `<rect width="${w}" height="${h}" fill="#0f1730"/>`;
    // the far rock walls: two bumpy bands down each side, the nearer one outlined
    const wallBand = (side, reach, col, line) => {
      let d = side < 0 ? `M-10 -10` : `M${w + 10} -10`;
      for (let y = -10; y <= h + 40; y += 46) { const x = side < 0 ? reach * (0.55 + r() * 0.45) : w - reach * (0.55 + r() * 0.45); d += `L${x.toFixed(0)} ${y}`; }
      d += side < 0 ? `L-10 ${h + 40}Z` : `L${w + 10} ${h + 40}Z`;
      return `<path d="${d}" fill="${col}"${line ? ` stroke="#080d1e" stroke-width="2" stroke-linejoin="round"` : ""}/>`;
    };
    s += wallBand(-1, w * 0.3, "#141e3b") + wallBand(1, w * 0.3, "#141e3b") + wallBand(-1, w * 0.13, "#1c2949", 1) + wallBand(1, w * 0.13, "#1c2949", 1);
    // strata lines and crystal glints on the walls (small, flat, where nothing sits in front)
    for (let k = 0; k < Math.round(h / 34); k++) {
      const x = r() < 0.5 ? 4 + r() * w * 0.1 : w - 4 - r() * w * 0.1, y = r() * h;
      s += `<path d="M${(x - 8).toFixed(0)} ${y.toFixed(0)}q8 -4 16 0" fill="none" stroke="#28385f" stroke-width="2" stroke-linecap="round"/>`;
    }
    // the sparkles (bigger, 2026-12-31: Jaime loves them): four-point stars in three sizes, a few with a tiny one beside
    const sparkle = (x, y, rr, col) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="M0 ${-rr}Q${(rr * 0.16).toFixed(1)} ${(-rr * 0.16).toFixed(1)} ${rr} 0Q${(rr * 0.16).toFixed(1)} ${(rr * 0.16).toFixed(1)} 0 ${rr}Q${(-rr * 0.16).toFixed(1)} ${(rr * 0.16).toFixed(1)} ${-rr} 0Q${(-rr * 0.16).toFixed(1)} ${(-rr * 0.16).toFixed(1)} 0 ${-rr}Z" fill="${col}"/>`;
    for (let k = 0, t = 0; k < Math.round((w * h) / (big ? 26000 : 14000)) && t < 1500; t++) {
      const rr = (big ? 1.4 : 1) * [6, 8, 10.5][k % 3] * (t > 900 ? 0.7 : 1), x = 6 + r() * (w - 12), y = 6 + r() * (h - 12);
      if (hit(x - rr, y - rr, x + rr, y + rr, 3)) continue;
      const col = ["#8fd8f0", "#b9a6ec", "#ffe08a", "#9fc4f4"][k % 4];
      s += sparkle(x, y, rr, col);
      if (k % 3 === 2) s += sparkle(x + rr * 1.2, y - rr * 0.9, rr * 0.4, col);
      k++;
    }
    // the cave roof along the top: a bumpy band of dark rock with stalactites of its own
    {
      const rh = big ? 34 : 24;
      let d = `M-10 -10H${w + 10}V${rh}`;
      for (let x = w + 10; x > -10;) { const bw = 30 + r() * 40; d += `Q${(x - bw / 2).toFixed(0)} ${(rh + 8 + r() * 12).toFixed(0)} ${(x - bw).toFixed(0)} ${rh}`; x -= bw; }
      s += `<path d="${d}Z" fill="#080d1e"/>`;
      for (let k = 0, t = 0; k < Math.ceil(w / 70) && t < 200; t++) {
        const x = 10 + r() * (w - 20), len = (big ? 40 : 24) + r() * (big ? 50 : 34), wd = len * 0.32;
        if (hit(x - wd, 0, x + wd, rh + len, 6)) continue;
        s += `<path d="M${(x - wd).toFixed(1)} ${rh - 6}L${x.toFixed(1)} ${(rh + len).toFixed(1)}L${(x + wd).toFixed(1)} ${rh - 6}Z" fill="#28385f" stroke="#080d1e" stroke-width="2" stroke-linejoin="round"/><path d="M${(x - wd * 0.5).toFixed(1)} ${rh}L${(x - 1).toFixed(1)} ${(rh + len * 0.7).toFixed(1)}" stroke="#354874" stroke-width="2.4" stroke-linecap="round"/>`;
        busy.push({ left: x - wd - 6, right: x + wd + 6, top: 0, bottom: rh + len + 6 }); k++;
      }
    }
    // the cave floor along the board's foot: a bumpy rock edge, pebbles on it
    {
      let d = `M-10 ${h + 10}V${hz}`;
      for (let x = -10; x < w + 10;) { const bw = 24 + r() * 30; d += `Q${(x + bw / 2).toFixed(0)} ${(hz - 8 - r() * 8).toFixed(0)} ${(x + bw).toFixed(0)} ${hz}`; x += bw; }
      s += `<path d="${d}V${h + 10}Z" fill="#1c2949" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += `<path d="M-10 ${hz + 8}H${w + 10}" stroke="#28385f" stroke-width="3" stroke-linecap="round" opacity="0"/>`;
      for (let k = 0; k < Math.ceil((w * (h - hz)) / 2600); k++) {
        const tx = r() * w, ty = hz + 10 + r() * (h - hz - 14);
        if (hitLow(tx - 6, ty - 4, tx + 6, ty + 4, 2)) continue;
        s += `<ellipse cx="${tx.toFixed(0)}" cy="${ty.toFixed(0)}" rx="${(3 + r() * 3).toFixed(1)}" ry="2.4" fill="#28385f"/>`;
      }
    }
    // stalagmites standing on the floor line, only where they are seen whole
    const stalag = (x, y, k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})"><path d="M-16 0C-14 -14 -8 -34 -3 -52Q0 -56 3 -52C8 -34 14 -14 16 0Z" fill="#40527f" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-9 -4C-8 -16 -5 -30 -2 -44" fill="none" stroke="#5d71a0" stroke-width="3.4" stroke-linecap="round"/><path d="M5 -14l3 4M2 -30l3 3" stroke="#2e3e66" stroke-width="2" stroke-linecap="round"/><path d="M8 0C9 -8 12 -14 14 -18C17 -12 20 -6 20 0Z" fill="#384a76" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></g>`;
    for (let t = 0, n = 0; t < 80 && n < Math.ceil(w / 160); t++) {
      const k = (side ? 1.3 : 1) * (0.8 + r() * 0.5), x = 20 + r() * (w - 40), y = hz + 2;
      if (hit(x - 18 * k, y - 58 * k, x + 22 * k, y, 12)) continue;
      s += stalag(x, y, k); n++;
      busy.push({ left: x - 20 * k, right: x + 24 * k, top: y - 60 * k, bottom: y + 4 });
    }
    // the stepping stones (as before, now slate): from the pool's foot across the floor
    const stone = (px, py, rx, ry, k) => `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${["#40527f", "#384a76", "#4a5c8a"][k % 3]}" stroke="${O}" stroke-width="2.4"/><path d="M${(px - rx * 0.5).toFixed(1)} ${(py - ry * 0.2).toFixed(1)}q${(rx * 0.3).toFixed(1)} ${(-ry * 0.45).toFixed(1)} ${(rx * 0.7).toFixed(1)} ${(-ry * 0.5).toFixed(1)}" fill="none" stroke="#5d71a0" stroke-width="2.4" stroke-linecap="round"/>`;
    const vb = geo ? geo.vb.split(" ").map(Number) : [-22, 0, 544, 1], ux = br.width / vb[2];
    const bW = vb[2] + 2 * vb[0], pondL = br.left + (-6 - vb[0]) * ux, pondR = br.left + (bW + 6 - vb[0]) * ux;
    let pathFrom = br.left;
    if (!side && br.width) {
      const tr = document.querySelector(".tray-row").getBoundingClientRect(), tray = document.querySelector(".tray").getBoundingClientRect();
      const gapL = tray.left - 8, gapR = w - 8 - document.querySelector(".rain-btn").getBoundingClientRect().right, dir = gapR > gapL + 4 ? 1 : -1;
      const gap = dir < 0 ? gapL : gapR, x2 = gap >= 44 ? (dir < 0 ? 4 + gap / 2 : w - 4 - gap / 2) : (dir < 0 ? 30 : w - 30);
      const x0 = dir < 0 ? pondL + br.width * 0.2 : pondR - br.width * 0.2, y0 = br.bottom + 22, y2 = Math.min(h - 18, tr.top + tr.height / 2);
      const x1 = x2, y1 = y0 + 8, path = [];
      for (let k = 0; k < 5; k++) {
        const t = k / 4, px = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * x1 + t * t * x2, py = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * y1 + t * t * y2;
        const rx = Math.min(19 - k * 1.6, gap >= 44 && k >= 3 ? gap / 2 - 9 - k : 99), ry = rx * 0.5;
        if (rx < 10 || hitLow(px - rx, py - ry, px + rx, py + ry, 12)) continue;
        path.push([px, py, rx, ry, k]);
      }
      if (path.length >= 4) path.forEach(([px, py, rx, ry, k]) => { s += stone(px, py, rx, ry, k); busy.push({ left: px - rx, right: px + rx, top: py - ry, bottom: py + ry }); });
    } else {
      const pathY = hz + Math.min(h - hz - 22, 22 + r() * 10), bg = w >= 1000 ? 1.25 : 1, path = [];
      for (let k = 0; k < 6; k++) {
        const rx = (19 - k * 1.1) * bg, ry = rx * 0.5, px = pathFrom - 14 - rx - k * 44 * bg, py = Math.min(h - 14, pathY + k * k * 0.9 - k * 2);
        if (px - rx < 14 || hitLow(px - rx, py - ry, px + rx, py + ry, 10)) continue;
        path.push([px, py, rx, ry, k]);
      }
      if (path.length >= 4) path.forEach(([px, py, rx, ry, k]) => { s += stone(px, py, rx, ry, k); busy.push({ left: px - rx - 6, right: px + rx + 6, top: py - ry - 6, bottom: py + ry + 6 }); });
    }
    // on the floor: crystal clusters, cave mushrooms and a lantern or two, each whole and clear of everything
    const crystals = (x, y, k, v) => {
      const C = [["#8fe8f2", "#c8f4fa", "#5fbfd6"], ["#c8b6f2", "#e4dafa", "#9f8ad6"], ["#f4a6d0", "#fbd2e8", "#d67fae"]][v % 3];
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})">` + [[-9, 22, -12], [0, 32, 0], [10, 18, 14]].map(([dx, hh, rot]) =>
        `<g transform="translate(${dx} 0) rotate(${rot})"><path d="M-5 0L-5 ${-hh + 6}L0 ${-hh}L5 ${-hh + 6}L5 0Z" fill="${C[0]}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-5 ${-hh + 6}L0 ${-hh}V0H-5Z" fill="${C[1]}"/><path d="M5 ${-hh + 6}L0 ${-hh}V0H5Z" fill="${C[2]}"/><path d="M-5 0L-5 ${-hh + 6}L0 ${-hh}L5 ${-hh + 6}L5 0Z" fill="none" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></g>`).join("") +
        `<ellipse cx="0" cy="1" rx="17" ry="4" fill="#28385f" stroke="${O}" stroke-width="2"/></g>`;
    };
    const mushrooms = (x, y, k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})"><path d="M-8 0V-12M7 0V-8" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M-8 0V-12M7 0V-8" stroke="#efe3cc" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M-19 -11Q-8 -28 3 -11Z" fill="#7fd0c6" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="-11" cy="-16" r="1.8" fill="#e4f8f4"/><circle cx="-4" cy="-19" r="1.5" fill="#e4f8f4"/>` +
      `<path d="M0 -7Q7 -19 15 -7Z" fill="#c8b6f2" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="7" cy="-12" r="1.5" fill="#f3edff"/></g>`;
    const lamp = (x, y, k) => `<ellipse cx="${x.toFixed(1)}" cy="${(y + 2).toFixed(1)}" rx="${(26 * k).toFixed(1)}" ry="${(6 * k).toFixed(1)}" fill="#6a6250"/>` + (window.HOUSE_PROPS ? HOUSE_PROPS.svg("lantern", { x, y, size: 34 * k, variant: 1 }) : "");
    {
      const kinds = ["crystals", "mushrooms", "lamp", "crystals", "mushrooms", "crystals"], placed = [];
      for (let t = 0, n = 0, m = 0; t < 900 && n < Math.ceil(w / 62); t++) {
        if (t && t % 40 === 0) m++;
        const kind = kinds[(n + m) % kinds.length], k = big ? 1.4 : 1, size = (kind === "lamp" ? 40 : 36) * k;
        const px = 10 + r() * (w - 20), py = hz + 14 + r() * Math.max(0, h - hz - 20);
        if (px - size * 0.62 < 10 || px + size * 0.62 > w - 10 || hit(px - size / 2, py - size, px + size / 2, py + 4, 12) || placed.some(([a, b2, , , sz]) => Math.abs(a - px) < (size + sz) * 0.6 && Math.abs(b2 - py) < (size + sz) * 0.45)) continue;
        placed.push([px, py, kind, n, size, k]); n++;
      }
      placed.sort((a, b2) => a[1] - b2[1]).forEach(([px, py, kind, n, , k]) => { s += kind === "crystals" ? crystals(px, py, k * 1.1, n) : kind === "mushrooms" ? mushrooms(px, py, k * 1.2) : lamp(px, py, k); });
    }
    // little stalactites with a drip hanging in the open space above (where the old clouds floated), never behind the
    // header or the board
    for (let k = 0, t = 0; k < Math.ceil(w / (big ? 260 : 330)) && t < 300; t++) {
      const kk = big ? 1.3 : 1, cx = 20 + r() * (w - 40), cy = 30 + r() * Math.max(0, Math.min(hz - 120, h * 0.4));
      if (hit(cx - 22 * kk, cy - 20 * kk, cx + 22 * kk, cy + 30 * kk, 14)) continue;
      s += `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${kk})"><path d="M-16 -14H16L3 18Q0 22 -3 18Z" fill="#28385f" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-10 -12L-2 12" stroke="#354874" stroke-width="3" stroke-linecap="round"/><path d="M-22 -14H22" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M0 25C3 29 4 31 4 32.5A4 4 0 0 1 -4 32.5C-4 31 -3 29 0 25Z" fill="${ART.WATER}" stroke="${O}" stroke-width="1.6"/></g>`;
      busy.push({ left: cx - 40, right: cx + 40, top: cy - 30, bottom: cy + 44 }); k++;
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
    store.seen = Q.get("tips") ? {} : Object.fromEntries(THINGS.map((t) => [t, 1]));
    if (Rain.SIZES[Q.get("size")]) store.size = Q.get("size");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const lz = Q.get("lesson"), p = Rain.generate(store.size, store.diff, +(Q.get("seed") || 4242), lz ? +lz - 1 : undefined);
    const g = freshGame(p);
    if (DEMO === "mid") p.sol.slice(0, Math.max(0, p.sol.length - (+Q.get("left") || 1))).forEach(([i, t]) => { g.pl[i] = t; });
    startGame(g);
    if (DEMO === "solved") setTimeout(() => window.__rain.solveIt(true), 0);
  } else {
    openCurrent();
    // the first visit opens How to play, whose worked example shows the leaf, the flower and the lantern
    if (!store.seenHow) { ["leaf", "flower", "lantern"].forEach((k) => { store.seen[k] = 1; }); openHow(1); store.seenHow = true; saveStore(); }
  }

  // test hooks (the smoke robot, the checker and the console)
  window.__rain = {
    get game() { return game; }, store, place, pickUp, letItRain, hint, undo,
    // put every piece in its spot (instant: and finish at once)
    solveIt(instant) {
      if (!game || game.solved) return 0;
      stopRain(); shown = null; clearWater();
      game.pl = game.pl.map(() => ""); game.puzzle.sol.forEach(([i, t]) => { game.pl[i] = t; });
      drawCells(null); renderTray(); persist();
      if (instant) { game.tries++; record(); win(); if (show) show.finish(); return 1; }
      return 1;
    },
    // the flip check (smoke hook "flip-check", 2026-12-29: a left leaf drew as a right leaf while it popped in). Puts
    // every piece, in every direction, dry, wet and screwed down, into an empty cell with the real placing pop, then
    // stops its animations at several moments and checks every shape sits in the same place, relative to the cell's
    // drawing, as it does once settled: a pop may grow and shrink the drawing, never mirror it or move a part of it.
    async flipCheck() {
      if (!game) return { ok: false, bad: ["no game"] };
      if (!$("how-modal").hidden) closeHow();
      stopShow(); stopRain(); shown = null; clearWater();
      const p = game.puzzle, keep = game.pl.slice(), bad = [];
      const open = []; for (let i = 0; i < p.w * p.h; i++) if (p.cells[i] === ".") open.push(i);
      // a left-edge, a middle and a right-edge cell, so every direction is drawn where it can really go
      const spots = [open.find((i) => i % p.w === 0), open.find((i) => i % p.w === Math.floor(p.w / 2)), open.find((i) => i % p.w === p.w - 1)].filter((i) => i != null);
      const shapes = (g) => {
        const box = g.getBoundingClientRect();
        return [...g.querySelectorAll("path, circle, ellipse, rect")].map((e) => { const r = e.getBoundingClientRect(); return [(r.left + r.right) / 2 - box.left, (r.top + r.bottom) / 2 - box.top].map((v, k) => v / ((k ? box.height : box.width) || 1)); });
      };
      // every piece in every direction, dry, wet and screwed down; and the garden's own things that pop when the rain reaches them
      const cases = [];
      Rain.TYPES.forEach((t) => ["dry", "wet", "fixed"].forEach((how) => cases.push([LONG[t], how, () => ART.piece(t, how === "wet" ? "wet" : "dry", how === "fixed", how === "wet" && t === "B")])));
      [0, 1, 2].forEach((st) => cases.push(["flower", "stage " + st, () => ART.flowerBed(1, st)]));
      ["dry", "flood"].forEach((lk) => cases.push(["flower", lk, () => ART.flowerBed(2, 0, lk)]));
      ["", "splash"].forEach((lk) => { cases.push(["lantern", lk || "still", () => ART.lantern(lk)]); cases.push(["caterpillar", lk || "asleep", () => ART.caterpillar(lk)]); });
      for (const i of spots) for (const [t, how, art] of cases) {
        const g = cellG(i); if (!g) continue;
        g.innerHTML = art();
        g.classList.remove("pop"); void g.getBoundingClientRect(); g.classList.add("pop");
        // the pop (on whatever it reached); the caterpillar's drifting "z" and other loops are held still
        const all = g.getAnimations({ subtree: true }), anims = all.filter((a) => a.animationName === "pop-in");
        all.filter((a) => !anims.includes(a)).forEach((a) => { a.pause(); a.currentTime = 0; });
        if (!anims.length && !reduceMotion()) { bad.push(`${t} ${how} cell ${i}: no pop`); continue; }
        anims.forEach((a) => a.pause());
        const len = Math.max(...anims.map((a) => (a.effect && a.effect.getComputedTiming().endTime) || 0), 1);
        anims.forEach((a) => { a.currentTime = len; });
        const end = shapes(g);
        for (const f of [0, 0.15, 0.35, 0.6, 0.85]) {
          anims.forEach((a) => { a.currentTime = len * f; });
          const now = shapes(g);
          const off = now.reduce((m, [x, y], k) => Math.max(m, Math.abs(x - end[k][0]), Math.abs(y - end[k][1])), 0);
          if (off > 0.06) { bad.push(`${t} ${how} in cell ${i} at ${Math.round(f * 100)}% of its pop (off by ${off.toFixed(2)})`); break; }
        }
        all.forEach((a) => a.cancel());
        g.classList.remove("pop");
      }
      game.pl = keep; drawCells(null); renderTray();
      return { ok: !bad.length, checked: spots.length * cases.length, bad };
    },
    demoWin() {
      if (!game || game.solved) return 0;
      // every piece in its spot, then a real rain, so the show plays as it does in a game
      if (!$("how-modal").hidden) closeHow();
      this.solveIt(false);
      letItRain();
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
