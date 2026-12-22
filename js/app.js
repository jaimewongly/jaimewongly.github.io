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

  function afterMove() {
    persist(); updateStatus();
    if (T.solved(pos)) win(); else defaultHint();
  }

  // ---------- undo, restart, hint ----------
  $("undo-btn").addEventListener("click", () => {
    if (done || !hist.length) return;
    const h = hist.pop();
    if (h[0] === "restart") { pos = h[1].slice(); moves = h[2]; blocks.forEach((b, k) => place(k, pos[k])); }
    else { const [k, from] = h; pos[k] = from; moves = Math.max(0, moves - 1); place(k, from); }
    SND.tick(); clearHint(); persist(); updateStatus(); defaultHint();
  });
  $("restart-btn").addEventListener("click", () => {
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
    if (done) return;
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
    save(); updateBars();
    $("board-wrap").classList.add("won");
    // the mask whooshes out through the gap with fire in its eyes, the torches flare, and the others give a little hop
    const hero = el(0);
    endShow();
    if (!reduced()) {
      hero.classList.add("out");   // its eyes light up first, then it slides out
      showTimers.push(setTimeout(() => { if (done) { heroOut(); sparks(); } }, 450));
      blocks.forEach((b, k) => { if (k) { const e = el(k); e.style.setProperty("--d", (0.25 + Math.random() * 0.25).toFixed(2) + "s"); e.classList.add("hop"); } });
      showTimers.push(setTimeout(confetti, 750));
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
      const last = store.level[store.diff] >= L[store.diff].length - 1;
      $("win-next").textContent = last ? "Pick a level" : "Next level";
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
    heroOut(); $("confetti").innerHTML = ""; $("sparks").innerHTML = "";
    showCard();
    if (e.type === "pointerdown") {   // swallow the click that follows this tap, so it can't hit the card
      const eat = (c) => { c.preventDefault(); c.stopPropagation(); };
      window.addEventListener("click", eat, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", eat, true), 700);
    }
  }
  function confetti() {
    const fx = $("confetti"); fx.innerHTML = "";
    // leaves and flowers burst out of the gap
    const cols = [A.colors.leaf, A.colors.flower, A.colors.leaf, A.colors.flame, "#6d9a5f", A.colors.flameCore];
    const ex = ((N * S + W * 2 - 4) / (N * S + 2 * W)) * 100, ey = ((T.EXIT_ROW + 0.5) * S + W) / (N * S + 2 * W) * 100;
    for (let j = 0; j < 14; j++) {
      const s = document.createElement("span");
      s.style.left = ex + "%"; s.style.top = ey + "%";
      s.style.background = cols[j % cols.length];
      s.className = j % 2 ? "petal" : "leaf";
      s.style.animationDelay = (Math.random() * 0.25).toFixed(2) + "s";
      s.style.setProperty("--dx", (-30 - Math.random() * 150).toFixed(0) + "px");
      s.style.setProperty("--dy", (-60 - Math.random() * 120).toFixed(0) + "px");
      s.style.setProperty("--rot", (Math.random() * 360 - 180).toFixed(0) + "deg");
      fx.appendChild(s);
    }
    setTimeout(() => { fx.innerHTML = ""; }, 2200);
  }
  // sparks and embers rise from each torch flame as the mask gets away
  function sparks() {
    const fx = $("sparks"); fx.innerHTML = "";
    const box = fx.getBoundingClientRect();
    const cols = [A.colors.flame, A.colors.flameCore, A.colors.hero, A.colors.flame, A.colors.flameCore];
    document.querySelectorAll("#board .torch .flame").forEach((f) => {
      const r = f.getBoundingClientRect(), x = r.left + r.width / 2 - box.left, y = r.top + r.height * 0.3 - box.top;
      for (let j = 0; j < 14; j++) {
        const s = document.createElement("span"), big = j % 4 === 0;
        s.className = big ? "spark big" : "spark";
        s.style.left = (x + Math.random() * 8 - 4).toFixed(1) + "px"; s.style.top = y.toFixed(1) + "px";
        s.style.background = cols[j % cols.length];
        s.style.animationDelay = (Math.random() * 0.5).toFixed(2) + "s";
        s.style.animationDuration = (1 + Math.random() * 0.6).toFixed(2) + "s";
        s.style.setProperty("--dx", (Math.random() * 60 - 30).toFixed(0) + "px");
        s.style.setProperty("--dy", (-70 - Math.random() * 90).toFixed(0) + "px");
        fx.appendChild(s);
      }
    });
    setTimeout(() => { fx.innerHTML = ""; }, 2600);
  }
  function hideWin() { endShow(); $("win").hidden = true; }
  $("admire-btn").addEventListener("click", hideWin);
  function nextLevel() {
    const d = store.diff;
    if (endless()) { store.endless[d] = null; delete store.boards[lkey()]; save(); hideWin(); openEndless(); return; }
    if (store.level[d] >= L[d].length - 1) { hideWin(); openLevels(); return; }
    store.level[d]++; save(); openLevel();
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
    $("undo-btn").disabled = done || !hist.length;
    $("restart-btn").disabled = !done && !moves && pos.every((p, k) => p === start[k]);
    $("hint-btn").disabled = done;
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
  $("help-btn").addEventListener("click", () => $("help").showModal());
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
  openLevel();
  if (!store.seenHow) $("help").showModal();
  window.TOYBOX_APP = { get pos() { return pos; }, get blocks() { return blocks; }, get moves() { return moves; }, get done() { return done; }, get fewest() { return fewest; }, store, openLevel };   // for testing
})();
