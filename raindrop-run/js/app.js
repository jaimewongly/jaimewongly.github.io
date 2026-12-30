/* Raindrop Run: the garden, placing pieces, the rain, saving, hints and the win show (every flower blooms, the clouds
 * part, the sun comes out, the whole garden flowers and a rainbow arches over the sky). */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "raindrop-run-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board"), wrap = $("board-wrap");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const NAME = { L: "leaf", R: "leaf", G: "gutter", S: "splitter", B: "bucket" };
  const LONG = { L: "left-hand leaf", R: "right-hand leaf", G: "gutter", S: "splitter", B: "bucket" };
  const ORDER = ["L", "R", "G", "S", "B"];
  const { U } = ART;
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  const STEP = 150;   // ms for the rain to run through one cell

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "small", diff: "easy", sound: true, games: {}, next: {}, stats: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  const okPl = (p, pl) => Array.isArray(pl) && pl.length === p.w * p.h && pl.every((t, i) => t === "" || (Rain.isPiece(t) && p.cells[i] === "."));
  const countOf = (p, pl, t) => (p.tray[t] | 0) - pl.filter((x) => x === t).length;
  // a damaged save never stops the game: unknown settings go back to the defaults, broken puzzles are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!Rain.SIZES[store.size]) store.size = "small";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "next", "stats"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.next) if (!Rain.valid(store.next[k])) delete store.next[k];
    for (const k in store.games) {
      const g = store.games[k], p = g && g.puzzle;
      if (!obj(g) || !Rain.valid(p)) { delete store.games[k]; continue; }
      if (!okPl(p, g.pl) || ORDER.some((t) => countOf(p, g.pl, t) < 0)) g.pl = new Array(p.w * p.h).fill("");
      if (!Array.isArray(g.hist) || !g.hist.every((h) => okPl(p, h))) g.hist = [];
      g.tries = g.tries | 0; g.hints = g.hints | 0;
      g.solved = g.solved === true && Rain.wins(p, g.pl);
    }
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; s.perfect = s.perfect | 0; }
  }
  const keyOf = () => `${store.size}-${store.diff}`;

  /* ---------- making puzzles (in a worker, so the page never stalls) ---------- */
  let worker = null, wid = 0;
  const waiting = new Map();
  try {
    worker = new Worker("js/worker.js?v=1");
    worker.onmessage = (ev) => { const w = waiting.get(ev.data.id); if (w) { waiting.delete(ev.data.id); ev.data.p ? w.ok(ev.data.p) : w.no(); } };
    worker.onerror = () => { worker = null; waiting.forEach((w) => w.no()); waiting.clear(); };
  } catch (e) { worker = null; }
  function make(size, diff, seed) {
    if (!worker) return new Promise((ok) => setTimeout(() => ok(Rain.generate(size, diff, seed)), 0));
    return new Promise((ok, no) => { const id = ++wid; waiting.set(id, { ok, no }); worker.postMessage({ id, size, diff, seed }); })
      .catch(() => Rain.generate(size, diff, seed));
  }
  const newSeed = () => (Math.random() * 2 ** 32) >>> 0;
  // the next puzzle for this size and difficulty is made ahead and kept in the save, so New puzzle is instant
  function makeAhead() {
    const k = keyOf(), size = store.size, diff = store.diff;
    if (DEMO || store.next[k]) return;
    make(size, diff, newSeed()).then((p) => { if (!store.next[k] && Rain.valid(p)) { store.next[k] = p; saveStore(); } }).catch(() => {});
  }

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, pl, hist, tries, hints, solved }
  let geo = null, layers = {}, show = null, busy = false, sel = null, shown = null, raining = null;
  function persist() { if (game) { store.games[game.key] = game; saveStore(); } }
  function freshGame(p) { return { key: `${p.size}-${p.diff}`, puzzle: p, pl: new Array(p.w * p.h).fill(""), hist: [], tries: 0, hints: 0, solved: false }; }
  let making = 0;
  function newGame() {
    const k = keyOf(), mine = ++making;
    stopShow(); stopRain(); Sfx.stopWin();
    const p = store.next[k];
    delete store.next[k];
    if (p && Rain.valid(p)) { startGame(freshGame(p)); return; }
    tip("Gathering the rain clouds...");
    busy = true; syncButtons();
    make(store.size, store.diff, newSeed()).then((q) => { if (mine !== making) return; busy = false; startGame(freshGame(q)); });
  }
  function startGame(g) {
    game = g; busy = false; sel = null; shown = null;
    stopShow(); stopRain(); Sfx.stopWin();
    $("win-modal").hidden = true;
    buildBoard();
    if (game.solved) finishedLook();
    else tip(game.pl.some(Boolean) || game.tries ? "" : "Drag the pieces into the garden, then press Let it rain.", 6000);
    renderTray(); updateStatus();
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
  function buildBoard() {
    const p = game.puzzle;
    geo = ART.geometry(p);
    board.setAttribute("viewBox", geo.vb);
    board.innerHTML = `<defs><clipPath id="rr-sky"><rect x="-6" y="${-ART.SKY + 2}" width="${geo.W + 12}" height="${ART.SKY - 12}" rx="16"/></clipPath></defs>`;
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
      s += `<rect class="tg${on ? "" : " target"}" x="${x - 41}" y="${y - 41}" width="82" height="82" rx="11" fill="${on ? "#d8ecfa" : "none"}" fill-opacity="${on ? 0.75 : 0}" stroke="#4f86b8" stroke-width="${on ? 4.5 : 3}" stroke-dasharray="${on ? "" : "7 7"}" stroke-linecap="round" pointer-events="none"/>`;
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
      for (let y = geo.cloudY + 34; y < y1 - 6; y += 22) s += `<path d="M${x} ${y - 6}C${x - 4.5} ${y} ${x - 4.5} ${y + 4} ${x} ${y + 4.5}C${x + 4.5} ${y + 4} ${x + 4.5} ${y} ${x} ${y - 6}Z" fill="#4f8fc8" opacity="0.9"/>`;
      if (r < p.h) s += `<path d="M${x - 9} ${y1 - 2}L${x} ${y1 + 6}L${x + 9} ${y1 - 2}" fill="none" stroke="#4f8fc8" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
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
    bad.forEach((i) => { const [x, y] = geo.at(i); s += `<rect class="bad bad-ring pulse" x="${x - 47}" y="${y - 47}" width="94" height="94" rx="15" fill="none" stroke="#e5534b" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/>`; });
    layers.marks.insertAdjacentHTML("beforeend", s);
  }

  /* ---------- the tray ---------- */
  function renderTray() {
    const p = game.puzzle, tray = $("tray");
    const types = ORDER.filter((t) => p.tray[t]);
    tray.innerHTML = types.map((t) => {
      const n = countOf(p, game.pl, t);
      return `<button class="slot${n ? "" : " empty"}${sel === t ? " sel" : ""}" data-t="${t}" aria-label="${LONG[t]}, ${n} left" aria-pressed="${sel === t}">${ART.trayPiece(t)}<span class="n">${n}</span></button>`;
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
    const say = { "#": "A rock: water that lands on it just stops.", F: "A flower: it wants exactly one stream of rain.",
      X: "A paper lantern: keep the rain off it!", C: "A sleeping caterpillar: keep the rain off him!" }[c];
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
    if (countOf(game.puzzle, game.pl, t) <= 0) { tip(`Every ${NAME[t]} is in the garden. Tap one to pick it back up.`, 2600); Sfx.bonk(); return; }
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
        const x = c * U + 50 + (k - 2) * 13 + (k % 2 ? 3 : -3);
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
    tip(left ? `Here comes the rain (with ${left} ${left === 1 ? "piece" : "pieces"} still in the tray)...` : "Here comes the rain...");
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
      const why = res.splash.length ? (p.cells[res.splash[0]] === "C" ? "The red-ringed caterpillar got splashed awake!" : "The red-ringed lantern got splashed!")
        : res.flooded.length ? "The red-ringed flower got two streams and flooded." : `${res.dry.length === 1 ? "The red-ringed flower" : `The ${res.dry.length} red-ringed flowers`} stayed dry.`;
      tip(`${why} Try again!`, 0, true);
      updateStatus();
    }, reduceMotion() ? 200 : ms));
  }

  /* ---------- hints ---------- */
  function hint() {
    if (!canEdit()) return;
    const p = game.puzzle, sol = new Map(p.sol.map(([i, t]) => [i, t]));
    const ring = (i) => { const [x, y] = geo.at(i), g = el("g", { class: "hint-ring" }, layers.top); g.innerHTML = `<rect x="${x - 48}" y="${y - 48}" width="96" height="96" rx="16" fill="none" stroke="#4f86b8" stroke-width="5"/>`; setTimeout(() => g.remove(), 3400); };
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
    if (!miss) { tip("Every piece is in its spot. Let it rain!", 3500); pointRain(); return; }
    game.hints++;
    const [i, t] = miss;
    place(t, i); ring(i); Sfx.hint();
    const left = p.sol.filter(([j, u]) => game.pl[j] !== u).length;
    tip(`Hint: a ${LONG[t]} goes here. ${left ? `${left} more to place.` : "That's every piece. Let it rain!"}`, 5000);
    if (!left) pointRain();
    persist();
  }
  function pointRain() { const b = $("rain-btn"); b.classList.remove("point"); void b.offsetWidth; b.classList.add("point"); setTimeout(() => b.classList.remove("point"), 2800); }

  /* ---------- status ---------- */
  function updateStatus() {
    const p = game.puzzle, n = p.cells.split("F").length - 1, k = shown ? Object.values(shown.drink).filter((x) => x === 1).length : game.solved ? n : 0;
    $("flower-count").innerHTML = `<svg viewBox="-16 -18 32 34" aria-hidden="true">${ART.bloom(0, 4, 0, 1.25)}</svg><span><b>${k}</b>/${n} watered</span>`;
    $("tries").textContent = game.tries;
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
    if (!text) { t.hidden = true; return; }
    t.textContent = text; t.hidden = false;
    t.classList.toggle("bad", !!bad);
    t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    if (ms) tipTimer = setTimeout(() => { t.hidden = true; }, ms);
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
  }
  addEventListener("resize", () => { fitBoard(); drawWall(); });

  /* ---------- the win show ---------- */
  // The rain stops and the clouds smile. Every flower bursts into full bloom in turn, the clouds drift apart and the
  // sun comes up in the sky, the puddles and the pond sparkle, little flowers pop up all over the garden in a wave, a
  // rainbow arches over the sky, the caterpillars wake and the lanterns sway. 1.2 s of grace, then a tap skips to the end.
  let pending = null, cardAt = 0;
  function stars(n) { return n <= 1 ? 3 : n <= 3 ? 2 : 1; }
  function record() {
    game.solved = true;
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0, perfect: 0 });
    const n = game.tries, perfect = n <= 1;
    s.solved++; if (perfect) s.perfect++;
    persist();
    pending = { n, perfect };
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
    const { n, perfect } = pending; pending = null;
    stopShow(); Sfx.stopWin(); tip("");
    fillWinCard(n, perfect);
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
        c.animate([{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${dir * (geo.W * 0.6)}px, -6px)`, opacity: 0 }], { duration: 1500, easing: "ease-in", fill: "forwards" });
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
      const g = el("g", { class: "rainbow", opacity: 0.82 }, layers.top);   // a touch see-through, so the flowers show under it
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
  function fillWinCard(n, perfect) {
    const hints = game.hints | 0, st = stars(n);
    $("win-thumb").innerHTML = ART.thumb();
    $("win-stars").innerHTML = [0, 1, 2].map((k) => HOUSE_ICONS.svg(k < st ? "star" : "star-empty")).join("");
    $("win-stars").setAttribute("aria-label", `${st} of 3 stars`);
    $("win-info").textContent = `Watered on ${n === 1 ? "the first rain" : `rain number ${n}`}` + (hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
    $("win-best").textContent = perfect ? "Three stars for a perfect garden." : st === 2 ? "So close! Water it on the first rain for three stars." : "Try a new one, and see if the first rain can do it.";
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
    // the five pieces, each on its tile with an arrow showing what it does with the rain
    const types = ["L", "R", "G", "S", "B"], labels = ["left leaf", "right leaf", "gutter", "splitter", "bucket"];
    const arrow = (d) => `<path d="${d}" fill="none" stroke="${ART.O}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${ART.WATER}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    const ways = { L: ["M0 -62V-30Q0 -4 -38 -4"], R: ["M0 -62V-30Q0 -4 38 -4"], G: ["M-62 -4H58"], S: ["M0 -62V-30Q-6 -10 -40 -6", "M0 -30Q6 -10 40 -6"], B: ["M0 -62V-22"] };
    const heads = { L: [-40, -4, 180], R: [40, -4, 0], G: [58, -4, 0], S: [-42, -6, 180], B: null };
    let s = "";
    types.forEach((t, k) => {
      const x = 60 + k * 112;
      s += `<g transform="translate(${x} 70)">${ART.piece(t, "wet")}${ways[t].map(arrow).join("")}`;
      const h = heads[t];
      const tip = (hx, hy, rot) => `<path transform="translate(${hx} ${hy}) rotate(${rot})" d="M-2 -9L10 0L-2 9Z" fill="${ART.WATER}" stroke="${ART.O}" stroke-width="2.4" stroke-linejoin="round"/>`;
      if (h) s += tip(...h);
      if (t === "S") s += tip(42, -6, 0);
      s += `</g><text x="${x}" y="146" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="21" font-weight="600" fill="#5a4636">${labels[k]}</text>`;
    });
    return `<svg viewBox="0 0 564 156" aria-hidden="true">${s}</svg>`;
  }
  $("how-pic").innerHTML = howPicture();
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
    if (inProgress()) ask("Start a new puzzle? This one will be lost.", () => { delete store.games[keyOf()]; newGame(); });
    else { delete store.games[keyOf()]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[keyOf()]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("The whole garden is in bloom. Tap New puzzle for another.", 4000); };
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

  /* ---------- the wall: a rainy-day garden wall, soft blue-green, with fallen leaves and raindrops ---------- */
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall"), r = Rain.rng(7373);
    let s = `<rect width="${w}" height="${h}" fill="#d4e8f0"/>`;
    for (let i = 0; i < Math.ceil((w * h) / 90000) + 3; i++) {
      const x = r() * w, y = r() * h, rr = 60 + r() * 90;
      s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rr.toFixed(0)}" ry="${(rr * 0.7).toFixed(0)}" fill="${i % 2 ? "#cde3ec" : "#d9ebf2"}"/>`;
    }
    const n = Math.ceil((w * h) / 9000);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, t = r();
      if (t < 0.32) s += `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(r() * 180) | 0}) scale(${(0.8 + r() * 0.4).toFixed(2)})" d="M-9 0C-5 -6.5 5 -6.5 9 0 5 6.5 -5 6.5 -9 0Z" fill="${r() < 0.5 ? "#b9d9b0" : "#c4dfa6"}"/>`;
      else if (t < 0.7) s += `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(0.55)" d="M0-10C4 -4.5 7.5-0.5 7.5 3.2A7.5 7.5 0 0 1-7.5 3.2C-7.5-0.5-4-4.5 0-10Z" fill="#b3d3e6"/>`;
      else s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.4 + t * 1.4).toFixed(2)}" fill="#bcd8e4"/>`;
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
    if (Rain.SIZES[Q.get("size")]) store.size = Q.get("size");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = Rain.generate(store.size, store.diff, +(Q.get("seed") || 4242));
    const g = freshGame(p);
    if (DEMO === "mid") p.sol.slice(0, Math.max(0, p.sol.length - (+Q.get("left") || 1))).forEach(([i, t]) => { g.pl[i] = t; });
    startGame(g);
    if (DEMO === "solved") setTimeout(() => window.__rain.solveIt(true), 0);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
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
