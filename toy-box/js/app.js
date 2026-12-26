// Tiki Getaway: the game screen. Slide the wooden blocks along their length so the tiki mask gets out
// through the gap in the right-hand side of the box. Levels come from js/levels.js (made and checked
// by tools/make-levels.html): every one is solvable, and each knows its fewest possible moves.
(function () {
  "use strict";
  const T = window.TOYBOX, A = window.ART, L = window.LEVELS;
  const $ = (id) => document.getElementById(id);
  const S = A.S, N = T.N, W = A.WALL;
  const DIFFS = ["easy", "medium", "hard"], DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let showTimers = [];   // the win show's pending timers

  // ---------- saved progress ----------
  const KEY = "toy-box-v1";
  const store = Object.assign({ diff: "easy", level: { easy: 0, medium: 0, hard: 0 }, best: {}, boards: {}, sound: true, seenHow: false,
    mode: "levels", endless: { easy: null, medium: null, hard: null }, endlessNext: { easy: null, medium: null, hard: null }, endlessDone: { easy: 0, medium: 0, hard: 0 } },
    (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
  // a damaged save never stops the game: anything that isn't the right shape goes back to its fresh value
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!DIFFS.includes(store.diff)) store.diff = "easy";
    if (store.mode !== "endless") store.mode = "levels";
    for (const k of ["level", "best", "boards", "endless", "endlessNext", "endlessDone"]) if (!obj(store[k])) store[k] = {};
    const okPuz = (q) => obj(q) && typeof q.str === "string" && q.str.length === N * N && Number.isInteger(q.best) && q.str.includes("x");
    for (const d of DIFFS) {
      if (!Number.isInteger(store.level[d])) store.level[d] = 0;
      if (!okPuz(store.endless[d])) store.endless[d] = null;
      if (!okPuz(store.endlessNext[d])) store.endlessNext[d] = null;
    }
  }
  const endless = () => store.mode === "endless";
  const lkey = (d = store.diff, i = store.level[d]) => (endless() ? `e-${d}` : `${d}-${i}`);

  // ---------- the current level ----------
  let blocks, start, fewest, pos, moves = 0, hist = [], done = false;

  function openLevel() {
    if (endless()) { openEndless(); return; }
    const d = store.diff, i = Math.max(0, Math.min(store.level[d] || 0, L[d].length - 1));
    store.level[d] = i;
    const [str, best] = L[d][i];
    loadBoard(str, best);
  }
  function loadBoard(str, best) {
    if (store.owed) { delete store.owed; save(); }
    $("loading").hidden = true;
    blocks = T.parse(str); start = blocks.map((b) => b.pos); fewest = best;
    const saved = store.boards[lkey()];
    if (saved && Array.isArray(saved.pos) && saved.pos.length === blocks.length && T.occupancyOk(blocks, saved.pos)) {
      pos = saved.pos.slice(); moves = saved.moves || 0; hist = saved.hist || [];
    } else { pos = start.slice(); moves = 0; hist = []; }
    done = false; hideWin(); clearHint();
    $("board-wrap").classList.remove("won");
    build(); updateBars(); defaultHint();
  }

  // ---------- endless: a fresh puzzle every time, carved by a Web Worker (js/maker.js) ----------
  let maker = null, makerId = 0;
  const waiting = new Map();   // request id -> callback
  function carve(d, cb) {
    const id = ++makerId, seed = (Math.random() * 4294967296) >>> 0;
    try {
      if (!maker) {
        maker = new Worker("js/maker.js?v=10");
        maker.onmessage = (e) => { const f = waiting.get(e.data.id); waiting.delete(e.data.id); if (f) f(e.data.error ? null : e.data); };
        maker.onerror = () => { maker = null; waiting.forEach((f) => f(null)); waiting.clear(); };
      }
      waiting.set(id, (r) => cb(r || fallback(d)));
      maker.postMessage({ id, diff: d, seed });
    } catch (e) { cb(fallback(d)); }
  }
  // if the worker can't run, pick one of the made levels at random (still solvable, still rated)
  function fallback(d) { const [str, best] = L[d][Math.floor(Math.random() * L[d].length)]; return { diff: d, str, best }; }
  const asked = { easy: false, medium: false, hard: false };
  function prefetch(d) {   // carve the next one quietly while this one is being played
    if (store.endlessNext[d] || asked[d]) return;
    asked[d] = true;
    carve(d, (r) => { asked[d] = false; store.endlessNext[d] = { str: r.str, best: r.best }; save(); });
  }
  function openEndless() {
    const d = store.diff;
    if (!store.endless[d] && store.endlessNext[d]) { store.endless[d] = store.endlessNext[d]; store.endlessNext[d] = null; save(); }
    const cur = store.endless[d];
    if (cur) { loadBoard(cur.str, cur.best); prefetch(d); return; }
    $("loading").hidden = false; updateBars();
    asked[d] = true;
    // Hard puzzles can take a while to carve on a phone: if this one is slow, start on one of the
    // made levels straight away and keep the carved one for next time.
    let settled = false;
    const use = (r) => { store.endless[d] = { str: r.str, best: r.best }; save(); if (endless() && store.diff === d) openEndless(); };
    const timer = setTimeout(() => { if (!settled) { settled = true; use(fallback(d)); } }, 2500);
    carve(d, (r) => {
      asked[d] = false;
      if (settled) { if (!store.endlessNext[d]) { store.endlessNext[d] = { str: r.str, best: r.best }; save(); } return; }
      settled = true; clearTimeout(timer); use(r);
    });
  }
  function persist() {
    if (done || (!moves && !hist.length)) delete store.boards[lkey()];
    else store.boards[lkey()] = { pos, moves, hist: hist.slice(-200) };
    save();
  }

  // ---------- drawing ----------
  const board = $("board");
  const blockSize = (b) => [b.h ? b.len * S : S, b.h ? S : b.len * S];
  const xy = (b, p) => (b.h ? [p * S, b.lane * S] : [b.lane * S, p * S]);
  const el = (k) => board.querySelector(`.blk[data-k="${k}"]`);
  function place(k, p) {
    const b = blocks[k], [x, y] = xy(b, p), e = el(k);
    if (e) e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
  }
  function build() {
    const size = N * S;
    A.mask = (endless() ? store.endlessDone[store.diff] || 0 : store.level[store.diff] || 0) % A.MASKS;   // the hero wears a different carved mask from level to level
    board.setAttribute("viewBox", `${-W} ${-W} ${size + 2 * W} ${size + 2 * W}`);
    let g = `<g>${A.box(N, T.EXIT_ROW)}${A.exitArrow(N, T.EXIT_ROW)}</g><g id="blocks">`;
    blocks.forEach((b, k) => {
      const [w, h] = blockSize(b);
      g += `<g class="blk${k === 0 ? " hero" : ""}" data-k="${k}"><g class="lift">${A.block(w, h, k === 0 ? "hero" : "wood", b.id.charCodeAt(0) * 7 + k)}</g></g>`;
    });
    board.innerHTML = g + `</g>`;
    blocks.forEach((b, k) => place(k, pos[k]));
  }

  // ---------- dragging ----------
  let drag = null;
  function pt(e) {
    const m = board.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }
  board.addEventListener("pointerdown", (e) => {
    // a block we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let that block go first
    if (drag && (e.pointerId === drag.id || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
    // the solved board after Admire: a tap brings the card back (on a phone it holds the only Next button)
    if (done && $("win").hidden && !showTimers.length) { $("win").hidden = false; return; }
    if (done || drag || (e.pointerType === "mouse" && e.button !== 0)) return;
    const p = pt(e), c = Math.floor(p.x / S), r = Math.floor(p.y / S);
    let k = -1;
    if (c >= 0 && c < N && r >= 0 && r < N) k = T.occupancy(blocks, pos)[r * N + c];
    if (k < 0) return;
    e.preventDefault();
    try { board.setPointerCapture(e.pointerId); } catch (err) { /* still works without capture */ }
    const b = blocks[k], [lo, hi] = T.range(blocks, pos, k);
    drag = { k, id: e.pointerId, from: b.h ? p.x : p.y, p0: pos[k], lo, hi, f: pos[k] };
    el(k).classList.add("drag");
    clearHint();
    SND.pick();
  });
  board.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const b = blocks[drag.k], p = pt(e);
    let f = drag.p0 + ((b.h ? p.x : p.y) - drag.from) / S;
    // a soft stop: the block can lean a tiny way past where it's blocked, like wood bumping wood
    if (f < drag.lo) f = drag.lo - Math.min(0.06, (drag.lo - f) * 0.12);
    if (f > drag.hi) f = drag.hi + Math.min(0.06, (f - drag.hi) * 0.12);
    drag.f = f;
    place(drag.k, f);
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { k, p0, lo, hi } = drag;
    const to = Math.max(lo, Math.min(hi, Math.round(drag.f)));
    el(k).classList.remove("drag");
    drag = null;
    place(k, to);
    if (to === p0) return;
    hist.push([k, p0, to]); pos[k] = to; moves++;
    SND.knock(Math.abs(to - p0), blocks[k].len, k === 0);
    afterMove();
  }
  board.addEventListener("pointerup", endDrag);
  board.addEventListener("pointercancel", endDrag);
  window.addEventListener("pointerup", endDrag);   // a finger lifted off the board still drops the block
  window.addEventListener("pointermove", (e) => { if (drag && e.target !== board && !board.contains(e.target)) board.dispatchEvent(new PointerEvent("pointermove", e)); });
  board.addEventListener("lostpointercapture", endDrag);
  // safety net: some phones (in the app) now and then never say the finger lifted, and the block stayed "held", so the
  // whole board stopped answering. With no finger on the glass nothing is held, and nothing stays held when the
  // game goes to the background. The block settles where it was let go, the same as a normal drop.
  function dropStale() { if (drag) endDrag({ pointerId: drag.id }); }
  window.addEventListener("touchend", (e) => { if (drag && e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", (e) => { if (drag && e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", dropStale);
  window.addEventListener("blur", dropStale);

  function afterMove() {
    persist(); updateStatus();
    if (T.solved(pos)) win(); else defaultHint();
  }

  // ---------- undo, restart, hint ----------
  // while an Endless puzzle is being carved, the last board is still under the "carving" cover: hands off it
  const carving = () => !$("loading").hidden;
  $("undo-btn").addEventListener("click", () => {
    if (done || carving() || !hist.length) return;
    const h = hist.pop();
    if (h[0] === "restart") { pos = h[1].slice(); moves = h[2]; blocks.forEach((b, k) => place(k, pos[k])); }
    else { const [k, from] = h; pos[k] = from; moves = Math.max(0, moves - 1); place(k, from); }
    SND.tick(); clearHint(); persist(); updateStatus(); defaultHint();
  });
  $("restart-btn").addEventListener("click", () => {
    if (carving()) return;
    if (done) {   // play a finished level again from the start
      pos = start.slice(); moves = 0; hist = []; done = false;
      hideWin(); $("board-wrap").classList.remove("won");
      build(); SND.tick(); persist(); updateStatus();
      say(`Here it is again. Can you get out in ${fewest} moves?`);
      return;
    }
    if (!moves && pos.every((p, k) => p === start[k])) return;
    hist.push(["restart", pos.slice(), moves]);   // so Undo can bring it back
    pos = start.slice(); moves = 0;
    blocks.forEach((b, k) => place(k, pos[k]));
    SND.tick(); clearHint(); persist(); updateStatus();
    say("Back to the start. Undo brings your moves back.");
  });
  let hintTimer = 0;
  function clearHint() {
    clearTimeout(hintTimer);
    board.querySelectorAll(".hint-ring, .hint-arrow").forEach((n) => n.remove());
  }
  $("hint-btn").addEventListener("click", () => {
    if (done || carving()) return;
    clearHint();
    const s = T.solve(blocks, pos);
    if (!s || !s.moves.length) { say("Hmm, no way out from here. Try Undo or Restart."); return; }
    const [k, to] = s.moves[0], b = blocks[k], [w, h] = blockSize(b);
    const dir = b.h ? (to > pos[k] ? "right" : "left") : (to > pos[k] ? "down" : "up");
    el(k).querySelector(".lift").insertAdjacentHTML("beforeend", A.hintRing(w, h) + A.hintArrow(w, h, dir));
    hintTimer = setTimeout(clearHint, 4200);
    const who = k === 0 ? `the ${A.hero}` : "the glowing block";
    const left = s.moves.length;
    say(`Try sliding ${who} ${dir}. From here it takes ${left} more move${left === 1 ? "" : "s"}.`);
    SND.chime();
  });

  // ---------- winning ----------
  function win() {
    done = true;
    const key = lkey(), prev = endless() ? null : store.best[key];
    const newBest = prev == null || moves < prev;
    if (endless()) store.endlessDone[store.diff] = (store.endlessDone[store.diff] || 0) + 1;
    else if (newBest) store.best[key] = moves;
    delete store.boards[key];
    store.owed = key;   // solved but not moved on from: coming back opens the next one (see the start)
    save(); updateBars();
    $("board-wrap").classList.add("won");
    // the mask whooshes out through the gap with fire in its eyes, the torches flare, and the others give a little hop
    const hero = el(0);
    endShow();
    if (!reduced()) {
      hero.classList.add("out");   // its eyes light up first, then it slides out
      showTimers.push(setTimeout(() => { if (done) { heroOut(); sparks(); } }, 450));
      blocks.forEach((b, k) => { if (k) { const e = el(k); e.style.setProperty("--d", (0.25 + Math.random() * 0.25).toFixed(2) + "s"); e.classList.add("hop"); } });
      showTimers.push(setTimeout(() => { confetti(); SND.buzz("medium"); SND.burst(); }, 750));   // the leaves and flowers burst out of the gap
      // a tap or a key press anywhere skips straight to the card
      window.addEventListener("pointerdown", skipShow, true); window.addEventListener("keydown", skipShow, true);
    }
    $("win-art").innerHTML = A.winArt();
    SND.out();
    const perfect = moves === fewest;
    $("win-moves").textContent = perfect ? `Perfect! You got out in ${moves} moves.` : `You got out in ${moves} moves.`;   // the fewest possible is already shown above the board
    if (endless()) {
      const n = store.endlessDone[store.diff];
      $("win-best").textContent = `${n} endless ${DIFF_NAME[store.diff].toLowerCase()} puzzle${n === 1 ? "" : "s"} solved`;
      $("win-next").textContent = "New puzzle";
    } else {
      $("win-best").textContent = newBest && prev != null ? "A new best for this level!" : (prev != null ? `Your best here: ${Math.min(prev, moves)} moves` : "");
      $("win-next").textContent = "Next level";
      $("win-all-done").hidden = !nextUnsolved().again;
    }
    say(perfect ? "Out in the fewest moves possible. Lovely!" : `It got away! Can you do it in ${fewest}? Tap Restart to try again.`);
    showTimers.push(setTimeout(() => { if (done) showCard(); }, reduced() ? 200 : 2500));
  }
  function heroOut() { el(0).style.transform = `translate(${(N + 0.9) * S}px, ${T.EXIT_ROW * S}px)`; }
  function endShow() {
    showTimers.forEach(clearTimeout); showTimers = [];
    window.removeEventListener("pointerdown", skipShow, true); window.removeEventListener("keydown", skipShow, true);
  }
  function showCard() { endShow(); SND.win(0.05); $("win").hidden = false; }
  function skipShow(e) {
    if (!done) { endShow(); return; }
    e.preventDefault(); e.stopPropagation();
    heroOut(); fxStop();
    showCard();
    if (e.type === "pointerdown") {   // swallow the click that follows this tap, so it can't hit the card
      const eat = (c) => { c.preventDefault(); c.stopPropagation(); };
      window.addEventListener("click", eat, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", eat, true), 700);
    }
  }
  // ---------- the win show: leaves and flowers spray out of the gap across the whole board, and the torches throw
  // up a fountain of sparks. Hundreds of bits, so they are drawn on one canvas rather than as page elements.
  let fxParts = [], fxRaf = 0, fxLast = 0;
  function fxCanvas() {
    const cv = $("winfx"), dpr = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    cv.hidden = false;
    return cv;
  }
  function fxAdd(parts) {
    fxCanvas(); fxParts.push(...parts);
    if (!fxRaf) { fxLast = performance.now(); fxRaf = requestAnimationFrame(fxTick); }
  }
  function fxStop() {
    cancelAnimationFrame(fxRaf); fxRaf = 0; fxParts = [];
    const cv = $("winfx"); cv.getContext("2d").clearRect(0, 0, cv.width, cv.height); cv.hidden = true;
  }
  function fxTick(now) {
    const dt = Math.min(0.05, (now - fxLast) / 1000); fxLast = now;
    const cv = $("winfx"), ctx = cv.getContext("2d"), dpr = cv.width / innerWidth;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.lineWidth = 2; ctx.strokeStyle = A.colors.outline || "#7a4e32"; ctx.lineJoin = "round";
    let live = 0;
    for (const p of fxParts) {
      p.t += dt;
      if (p.t < 0) { fxParts[live++] = p; continue; }
      if (p.t > p.life) continue;
      fxParts[live++] = p;
      if (p.leaf != null) {   // confetti: flies on its arc to its spot on the board, then flutters down
        if (p.t < p.fly) { p.vy += p.g * dt; }
        else { p.vx *= 1 - 2.5 * dt; p.vy += (p.fall - p.vy) * 4 * dt; p.x += Math.sin(p.t * 6 + p.ph) * 30 * p.k * dt; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        const a = Math.min(1, p.t / 0.08, (p.life - p.t) / 0.35), sc = p.k * Math.cos(p.t * p.flip + p.ph);
        const c = Math.cos(p.rot), s = Math.sin(p.rot);
        ctx.globalAlpha = Math.max(0, a);
        ctx.setTransform(dpr * c, dpr * s, -dpr * s * sc, dpr * c * sc, dpr * p.x, dpr * p.y);
        ctx.beginPath();
        if (p.leaf) { ctx.moveTo(-9 * p.k, 5 * p.k); ctx.quadraticCurveTo(-9 * p.k, -5 * p.k, 9 * p.k, -5 * p.k); ctx.quadraticCurveTo(9 * p.k, 5 * p.k, -9 * p.k, 5 * p.k); }
        else { const r = 6 * p.k; ctx.moveTo(-r, r); ctx.lineTo(-r, 0); ctx.arc(0, 0, r, Math.PI, Math.PI * 2.5); ctx.closePath(); }
        ctx.fillStyle = p.col; ctx.fill(); ctx.setTransform(dpr, 0, 0, dpr, dpr * p.x, dpr * p.y); ctx.stroke();
      } else {   // a spark: shoots up out of the flame, slows, falls back and flickers out
        p.vy += p.g * dt; p.vx *= 1 - 0.9 * dt; p.vy *= 1 - 0.9 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const fade = Math.min(1, p.t / 0.06, (p.life - p.t) / 0.4);
        ctx.globalAlpha = Math.max(0, fade * (0.55 + 0.45 * Math.abs(Math.sin(p.t * p.flick + p.ph))));
        ctx.setTransform(dpr, 0, 0, dpr, dpr * p.x, dpr * p.y);
        const r = p.r * (1 - 0.4 * p.t / p.life);
        ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.closePath();
        ctx.fillStyle = p.col; ctx.fill();
        if (p.big) ctx.stroke();
      }
    }
    fxParts.length = live;
    ctx.globalAlpha = 1;
    if (live) fxRaf = requestAnimationFrame(fxTick);
    else fxStop();
  }
  function boardBox() {
    const r = $("board").getBoundingClientRect();
    return { r, k: Math.max(0.8, Math.min(1.5, r.width / 360)) };
  }
  function confetti() {
    // leaves and flowers burst out of the gap and fly to every corner of the screen (Jaime: "spanning the whole
    // height and width"), then flutter down
    const { r, k } = boardBox(), cols = [A.colors.leaf, A.colors.flower, A.colors.leaf, A.colors.flame, "#6d9a5f", A.colors.flameCore];
    const x0 = r.left + r.width * (N * S + W * 2 - 4) / (N * S + 2 * W), y0 = r.top + r.height * ((T.EXIT_ROW + 0.5) * S + W) / (N * S + 2 * W);
    const parts = [], g = 700 * k;
    for (let j = 0; j < 170; j++) {
      const delay = Math.random() * 0.5, fly = 0.75 + Math.random() * 0.5;
      const tx = innerWidth * (-0.02 + Math.random() * 1.04), ty = innerHeight * (0.02 + Math.random() * 0.93);
      parts.push({ leaf: j % 2 === 0, col: cols[j % cols.length], k, x: x0, y: y0, t: -delay, fly, g, life: fly + 1.1 + Math.random() * 1.1,
        vx: (tx - x0) / fly, vy: (ty - y0 - 0.5 * g * fly * fly) / fly, fall: (70 + Math.random() * 60) * k,
        rot: Math.random() * 6.3, vr: (Math.random() * 8 - 4), flip: 5 + Math.random() * 6, ph: Math.random() * 6.3 });
    }
    fxAdd(parts);
  }
  function sparks() {
    // a fountain of sparks and embers out of each torch flame as the mask gets away, the tallest reaching the top
    // of the screen and the widest out to its sides
    const { r: br, k } = boardBox(), cols = [A.colors.flame, A.colors.flameCore, A.colors.hero, A.colors.flame, A.colors.flameCore, "#fff1c9"];
    const parts = [];
    document.querySelectorAll("#board .torch .flame").forEach((f) => {
      const fr = f.getBoundingClientRect(), x = fr.left + fr.width / 2, y = fr.top + fr.height * 0.3;
      const inward = x > br.left + br.width / 2 ? 1 : -1;   // lean the fountain in over the board
      const reach = Math.sqrt(2 * 520 * k * (y + 30)) * 1.25;   // fast enough (with the drag) to climb off the top
      for (let j = 0; j < 360; j++) {
        const ang = -Math.PI / 2 - inward * 0.3 + (Math.random() - 0.5) * 2.5, sp = (0.3 + 0.7 * Math.pow(Math.random(), 0.7)) * Math.max(550 * k, reach), big = j % 11 === 0;
        parts.push({ x: x + (Math.random() * 8 - 4) * k, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: 520 * k,
          t: -Math.pow(Math.random(), 1.6) * 1.1, life: 1.0 + Math.random() * 1.0, col: cols[j % cols.length], big,
          r: (big ? 5.5 : 2.2 + Math.random() * 2.2) * k, flick: 14 + Math.random() * 20, ph: Math.random() * 6.3 });
      }
    });
    fxAdd(parts);
  }
  function hideWin() { endShow(); fxStop(); $("win").hidden = true; }
  $("admire-btn").addEventListener("click", () => { hideWin(); if (done) say("Tap the board when you're ready for the next one."); });
  function nextLevel() {
    const d = store.diff;
    if (endless()) { store.endless[d] = null; delete store.boards[lkey()]; save(); hideWin(); openEndless(); return; }
    const nx = nextUnsolved();
    store.diff = nx.d; store.level[nx.d] = nx.i; save(); openLevel();
  }
  // "Next level" goes to the first unsolved level after this one (wrapping round to earlier ones), then the first
  // unsolved one in the harder (and then easier) boxes; with every level solved it is simply the next one in order.
  // `again` says every level is solved.
  function nextUnsolved() {
    const d0 = store.diff, i0 = store.level[d0], di = DIFFS.indexOf(d0);
    for (let s = 0; s < DIFFS.length; s++) {
      const d = DIFFS[(di + s) % DIFFS.length], N = L[d].length;
      for (let k = 0; k < N; k++) { const i = s ? k : (i0 + 1 + k) % N; if (store.best[`${d}-${i}`] == null) return { d, i, again: false }; }
    }
    return { d: d0, i: (i0 + 1) % L[d0].length, again: true };
  }
  $("win-next").addEventListener("click", nextLevel);
  $("go-next").addEventListener("click", () => { SND.tap(); nextLevel(); });

  // ---------- bars, pickers ----------
  const doneCount = (d) => L[d].reduce((n, _, i) => n + (store.best[`${d}-${i}`] != null ? 1 : 0), 0);
  function updateBars() {
    const E = endless();
    $("modes").innerHTML = [["levels", "Levels"], ["endless", "Endless"]].map(([m, t]) =>
      `<button class="mode${store.mode === m ? " on" : ""}" role="radio" data-m="${m}" aria-checked="${store.mode === m}">${t}</button>`).join("");
    $("diffs").innerHTML = DIFFS.map((d) => `<button class="pm-card${d === store.diff ? " on" : ""}" role="radio" data-d="${d}" aria-checked="${d === store.diff}">` +
      `<span class="nm">${DIFF_NAME[d]}</span><span class="ds">${E ? `${store.endlessDone[d] || 0} solved` : `${doneCount(d)} of ${L[d].length} done`}</span></button>`).join("");
    const d = store.diff, i = store.level[d], b = E ? null : store.best[lkey()];
    document.querySelector(".levelrow").classList.toggle("endless", E);
    $("level-btn").disabled = E;
    $("level-name").textContent = E ? `Endless · ${DIFF_NAME[d]} · Puzzle ${(store.endlessDone[d] || 0) + (done ? 0 : 1)}` : `Level ${i + 1} · ${DIFF_NAME[d]}`;
    $("prev-btn").disabled = i <= 0;
    $("next-btn").disabled = i >= L[d].length - 1;
    $("go-next").textContent = E ? "New puzzle" : i >= L[d].length - 1 ? "All levels" : "Next level";
    $("best-pill").hidden = E;
    $("best").textContent = b != null ? b : "–";
    $("best-pill").title = "Your best for this level";
    $("best-pill").classList.toggle("match", b != null && b === fewest);
    updateStatus();
  }
  function updateStatus() {
    if (!blocks) return;
    $("moves").textContent = moves;
    $("fewest").textContent = fewest;
    const busy = carving();
    $("undo-btn").disabled = done || busy || !hist.length;
    $("restart-btn").disabled = busy || (!done && !moves && pos.every((p, k) => p === start[k]));
    $("hint-btn").disabled = done || busy;
  }
  $("modes").addEventListener("click", (e) => {
    const t = e.target.closest("[data-m]");
    if (!t || t.dataset.m === store.mode) return;
    store.mode = t.dataset.m; save(); SND.tap(); openLevel();
  });
  $("diffs").addEventListener("click", (e) => {
    const t = e.target.closest("[data-d]");
    if (!t || t.dataset.d === store.diff) return;
    store.diff = t.dataset.d; save(); SND.tap(); openLevel();
  });
  $("prev-btn").addEventListener("click", () => { if (store.level[store.diff] > 0) { store.level[store.diff]--; save(); SND.tap(); openLevel(); } });
  $("next-btn").addEventListener("click", () => { if (store.level[store.diff] < L[store.diff].length - 1) { store.level[store.diff]++; save(); SND.tap(); openLevel(); } });

  function openLevels() {
    const d = store.diff;
    $("levels-title").textContent = `${DIFF_NAME[d]} levels`;
    $("levels-sub").textContent = `${doneCount(d)} of ${L[d].length} done. A star means you matched the fewest possible moves.`;
    $("level-grid").innerHTML = L[d].map(([, best], i) => {
      const b = store.best[`${d}-${i}`];
      const cls = b == null ? "" : b <= best ? " perfect" : " done";
      const label = `Level ${i + 1}${b == null ? "" : b <= best ? ", done in the fewest moves" : ", done"}`;
      return `<button class="lv${cls}${i === store.level[d] ? " cur" : ""}" data-i="${i}" aria-label="${label}">${i + 1}</button>`;
    }).join("");
    $("levels").showModal();
    const cur = $("level-grid").querySelector(".cur");
    if (cur) cur.scrollIntoView({ block: "center" });
  }
  $("level-btn").addEventListener("click", () => { if (endless()) return; SND.tap(); openLevels(); });
  $("level-grid").addEventListener("click", (e) => {
    const t = e.target.closest("[data-i]");
    if (!t) return;
    store.level[store.diff] = +t.dataset.i; save(); $("levels").close(); openLevel();
  });

  // ---------- the friendly hint line ----------
  function say(t) { $("hint").textContent = t; }
  function defaultHint() {
    if (done) return;
    const [, hi] = T.range(blocks, pos, 0);
    if (hi === T.GOAL) say(`The way is clear! Slide the ${A.hero} out through the gap.`);
    else if (!moves) say(`Drag a block to slide it. Clear a path so the ${A.hero} can get out through the gap.`);
    else {
      const tips = ["Blocks only slide along their length.", "Sliding one block, however far, is one move.", "Stuck? Hint shows a good next move.", "Long blocks in the way often need to go right to the top or bottom."];
      say(tips[Math.floor(moves / 3) % tips.length]);
    }
  }

  // ---------- how to play and settings ----------
  function howPic() {
    // a little 4x4 box: the tall block slides down, then the tiki mask slides out
    const n = 4, size = n * S;
    const blk = (cls, x, y, w, h, kind, seed) => `<g class="${cls}"><g transform="translate(${x} ${y})">${A.block(w, h, kind, seed)}</g></g>`;
    return `<svg viewBox="${-W} ${-W} ${size + 2 * W + 30} ${size + 2 * W}" aria-hidden="true">${A.box(n, 1)}${A.exitArrow(n, 1)}` +
      blk("", 0, 3 * S, 2 * S, S, "wood", 3) + blk("", 3 * S, 2 * S, S, 2 * S, "wood", 5) +
      blk("demo-v", 2 * S, 0, S, 2 * S, "wood", 1) + blk("demo-h", 0, S, 2 * S, S, "hero", 0) + `</svg>`;
  }
  $("help-btn").addEventListener("click", () => { $("help").showModal(); $("help").scrollTop = 0; });
  // How to play closes on a tap anywhere: on the sheet itself or on the dimmed page around it (Escape too)
  $("help").addEventListener("click", () => { if ($("help").open) $("help").close(); });
  $("help").addEventListener("close", () => { if (!store.seenHow) { store.seenHow = true; save(); } });
  $("settings-btn").addEventListener("click", () => { $("opt-sound").checked = store.sound; $("settings").showModal(); });
  $("opt-sound").addEventListener("change", (e) => { store.sound = e.target.checked; SND.set(store.sound); save(); });
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); $("undo-btn").click(); }
  });

  // ---------- start ----------
  T.occupancyOk = (bs, ps) => {   // a saved board is only used if its blocks still fit
    const occ = new Int8Array(N * N);
    for (let k = 0; k < bs.length; k++) {
      const b = bs[k], p = ps[k];
      if (!(p >= 0 && p + b.len <= N)) return false;
      for (let j = 0; j < b.len; j++) { const c = b.h ? b.lane * N + p + j : (p + j) * N + b.lane; if (occ[c]) return false; occ[c] = 1; }
    }
    return true;
  };
  document.title = `${A.NAME} · ${A.TAG}`;
  $("game-name").textContent = A.NAME;
  $("game-tag").textContent = A.TAG;
  $("orn").innerHTML = A.ornament();
  $("win-art").innerHTML = A.winArt();
  $("win-title").textContent = A.winTitle;
  $("how-pic").innerHTML = howPic();
  SND.set(store.sound);
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());
  // left after a win (often on the card): the finished one is counted already, so open the next one, as the card's
  // Next level / New puzzle would have; after the last level, the level list
  let toList = false;
  if (store.owed && store.owed === lkey()) {
    const d = store.diff;
    if (endless()) store.endless[d] = null;
    else if (store.level[d] < L[d].length - 1) store.level[d]++;
    else toList = true;
    delete store.owed; save();
  }
  openLevel();
  if (toList && store.seenHow) openLevels();
  if (!store.seenHow) { $("help").showModal(); $("help").scrollTop = 0; }
  window.TOYBOX_APP = { get pos() { return pos; }, get blocks() { return blocks; }, get moves() { return moves; }, get done() { return done; }, get fewest() { return fewest; }, get fx() { return fxParts.length; }, store, openLevel };   // for testing
  // for the test robot, on this computer only: play the win show of the open level
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__toybox = { win() { if (done || !blocks.length) return false; win(); return true; } };
})();
