/* Garden Strands: the page. Endless generated plots (js/strands.js), three sizes by difficulty.
 * Save: "garden-strands.v1" { sound, diff, seenHow, games: { easy: game, ... }, grown: { easy: n }, recent: [theme...] }
 *   game = { p: puzzle, found: [word index...], bonus: [word...], used: hints used, hint: word index | -1,
 *            order: shown the hinted word's order, log: [["w", i] | ["b", word]], solved }
 * A plant for every plot grown, in the one shared Conservatory book (house/js/plant-reward.js: plants.found; the old
 * "garden-strands.found" { found: { plantId: { at } } } is read once and merged in).
 * Test hooks: window.__gs (demoWin, solveAll, traceWord...). ?demo=mid|span&diff=&seed= opens a set plot part-solved. */
(function () {
  "use strict";
  // ?burst=new: the new climax burst on trial (sunflower seeds, golden pollen and a few petals); read once at load, old flowers by default
  const NEW_BURST = !/[?&]burst=old(&|$)/.test(location.search);   // Jaime chose the new burst 2026-12-30; ?burst=old shows the retired poof
  const $ = (id) => document.getElementById(id);
  const A = window.GS_ART, STORE = "garden-strands.v1";
  const Q = new URLSearchParams(location.search), DEMO = Q.get("demo");
  const DIFFS = ["easy", "medium", "hard"];
  const HINT_COST = 3;

  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ sound: true, diff: "medium", seenHow: false, games: {}, grown: {}, recent: [] }, loadStore());
  if (!DIFFS.includes(store.diff)) store.diff = "medium";
  if (!store.games || typeof store.games !== "object") store.games = {};
  if (!store.grown || typeof store.grown !== "object") store.grown = {};
  if (!Array.isArray(store.recent)) store.recent = [];
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }

  // ---------- the word list (unpacked once, on first use)
  let WORDS = null;
  function words() {
    if (WORDS) return WORDS;
    WORDS = new Set();
    const s = window.GS_WORDS || "", DIG = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let prev = "", i = 0;
    while (i < s.length) {
      const k = DIG.indexOf(s[i++]); let j = i;
      while (j < s.length && s[j] >= "a" && s[j] <= "z") j++;
      prev = prev.slice(0, k) + s.slice(i, j); i = j;
      WORDS.add(prev.toUpperCase());
    }
    return WORDS;
  }

  // ---------- game state
  let game = null, geo = null, show = null;
  const P = () => game.p;
  function newPuzzle(diff) {
    const T = window.GS_THEMES.length, avoid = new Set(store.recent.slice(-Math.min(60, T - 10)));
    let ti = Math.floor(Math.random() * T);
    for (let k = 0; k < 40 && avoid.has(ti); k++) ti = Math.floor(Math.random() * T);
    const p = GS.make(diff, (Math.random() * 1e9) | 0, ti) || GS.make(diff, (Math.random() * 1e9) | 0);
    store.recent.push(p.theme); store.recent = store.recent.slice(-80);
    return p;
  }
  const freshGame = (p) => ({ p, found: [], bonus: [], used: 0, hint: -1, order: false, log: [], solved: false });
  function validGame(g) {
    try { return g && g.p && Array.isArray(g.p.letters) && Array.isArray(g.p.words) && !GS.verify(g.p) && Array.isArray(g.found) && Array.isArray(g.bonus); } catch (e) { return false; }
  }
  // the house clock (house-clock.js, consistency pass 2026-12-30): TIME and this difficulty's BEST in the status strip.
  // The seconds played are kept with the plot (game.t); the bests live in store.bestTimes[diff] (seconds).
  if (!store.bestTimes || typeof store.bestTimes !== "object") store.bestTimes = {};
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) game.t = sec; } });
  function clockBoard() {   // a plot opens: count on from its saved time
    const b = store.bestTimes[store.diff]; clock.best = b > 0 ? b : null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t > 0 ? game.t : 0);
  }
  function persist() {
    if (!game) return;
    if (game.solved && clock.running) {   // the win: the clock stops and the best for this difficulty may improve
      const sec = clock.stop(); game.t = sec;
      if (!DEMO && !(store.bestTimes[store.diff] <= sec)) store.bestTimes[store.diff] = sec;
      clock.best = store.bestTimes[store.diff] || null;
    } else if (!game.solved) game.t = clock.sec;
    if (!DEMO) { store.games[store.diff] = game; saveStore(); }
  }
  function openCurrent() {
    const g = store.games[store.diff];
    game = validGame(g) && !g.solved ? Object.assign(freshGame(g.p), g) : freshGame(newPuzzle(store.diff));
    if (!Array.isArray(game.log)) game.log = [];
    startGame();
  }
  function startGame() {
    trace = []; tapMode = false;
    buildBoard(); drawAll(); updateStatus(); syncPickers(); clockBoard(); persist();
    requestAnimationFrame(fitBoard);
  }
  const earned = () => Math.floor(game.bonus.length / HINT_COST);
  const hintsLeft = () => earned() - game.used;
  const owner = () => { const o = new Array(P().letters.length).fill(-1); game.found.forEach((wi) => P().words[wi].cells.forEach((c) => { o[c] = wi; })); return o; };

  // ---------- the board
  const board = $("board"), wrap = $("board-wrap");
  // bigger discs on a slimmer oak frame (Jaime 2026-12-30: "make the board a little bigger"); SL = room round the frame for its corner posts and shadow
  const CELL = 64, PAD = 18, R = 26, SL = 11;
  const VB = () => ({ x: -PAD - SL, y: -PAD - SL, w: geo.W + PAD * 2 + SL * 2 + 4, h: geo.H + PAD * 2 + SL * 2 + 7 });
  let layers = {};
  function el(tag, attrs, parent) {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function buildBoard() {
    const p = P(), W = p.cols * CELL, H = p.rows * CELL;
    geo = { W, H, at: (i) => [(i % p.cols) * CELL + CELL / 2, Math.floor(i / p.cols) * CELL + CELL / 2] };
    { const v = VB(); board.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`); }
    board.innerHTML = "";
    layers = {};
    ["bed", "vines", "petals", "trace", "discs", "fx"].forEach((k) => { layers[k] = el("g", { class: "layer-" + k }, board); });
    layers.bed.innerHTML = A.bed(W, H, PAD, p.seed);
    board.setAttribute("aria-label", `A plot of ${p.rows} by ${p.cols} letters`);
  }
  function drawAll() {
    const p = P(), own = owner(), picked = new Set(trace);
    let v = "";
    game.found.forEach((wi) => { const w = p.words[wi]; v += `<g data-w="${wi}">${A.vine(w.cells.map(geo.at), CELL, w.span)}</g>`; });
    layers.vines.innerHTML = v;
    const hintSet = game.hint >= 0 && !game.found.includes(game.hint) ? new Set(p.words[game.hint].cells) : null;
    let d = "";
    p.letters.forEach((ch, i) => {
      const [x, y] = geo.at(i), wi = own[i];
      const st = picked.has(i) ? "pick" : wi >= 0 ? (p.words[wi].span ? "gold" : "vine") : "";
      d += `<g class="cellg" data-i="${i}">${A.disc(x, y, R, ch, st, hintSet && hintSet.has(i) && wi < 0)}</g>`;
    });
    if (hintSet && game.order) {
      const cells = p.words[game.hint].cells, [x, y] = geo.at(cells[0]);
      d += `<circle cx="${x}" cy="${y - R - 4}" r="7" fill="#e8a33a" stroke="${A.O}" stroke-width="2.2"/>`;
      layers.trace.innerHTML = `<path d="M${cells.map((c) => geo.at(c).join(" ")).join("L")}" fill="none" stroke="${A.C.hint}" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round" opacity="0.9"/>`;
    } else layers.trace.innerHTML = "";
    layers.discs.innerHTML = d;
    drawTrace();
  }
  function drawTrace() {
    const old = layers.trace.querySelector(".tr"); if (old) old.remove();
    if (trace.length > 1) { const g = el("g", { class: "tr" }, layers.trace); g.innerHTML = A.traceLine(trace.map(geo.at), CELL); }
    // the picked discs
    layers.discs.querySelectorAll(".cellg").forEach((g) => {
      const i = +g.dataset.i, want = trace.includes(i);
      if (want !== g.classList.contains("on")) {
        g.classList.toggle("on", want);
        const own = owner()[i], p = P();
        g.innerHTML = A.disc(...geo.at(i), R, p.letters[i], want ? "pick" : own >= 0 ? (p.words[own].span ? "gold" : "vine") : "", !want && own < 0 && game.hint >= 0 && !game.found.includes(game.hint) && p.words[game.hint].cells.includes(i));
      }
    });
    showWord();
  }

  // ---------- the status: seed packet, word tag, hint meter
  function updateStatus() {
    const p = P(), n = p.words.length, got = game.found.length;
    $("clue").textContent = p.clue;
    HOUSE_STATUS.chip($("count"), [["Theme words", `${got}/${n}`]]);
    const filled = game.bonus.length % HINT_COST, left = hintsLeft();
    $("hint-meter").innerHTML = (left > 0 ? `<span class="hint-n">${left}</span>` : "") + [0, 1, 2].map((k) => A.meterLeaf(k < filled)).join("");
    $("hint-btn").classList.toggle("ready", left > 0);
    $("hint-btn").setAttribute("aria-label", left > 0 ? `Hint (${left} ready)` : `Hint (${filled} of ${HINT_COST} leaves)`);
    $("undo-btn").disabled = !!show || (!trace.length && !game.log.length) || game.solved;
    $("restart-btn").disabled = !!show || (!game.log.length && !game.used);
    $("hint-btn").disabled = !!show || game.solved;
  }
  let tagTimer = 0;
  function showWord(msg, kind) {
    const t = $("word-tag");
    clearTimeout(tagTimer);
    if (msg) {
      t.textContent = msg; t.className = "word-tag say " + (kind || "");
      tagTimer = setTimeout(() => showWord(), 1700);
      return;
    }
    const s = trace.map((i) => P().letters[i]).join("");
    t.textContent = s; t.className = "word-tag" + (s ? " live" : "");
  }

  // ---------- tracing: drag across letters, or tap them one by one
  let trace = [], tapMode = false, drag = null;
  function cellAt(ev, strict) {
    const pt = board.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    const m = board.getScreenCTM(); if (!m) return -1;
    const q = pt.matrixTransform(m.inverse()), p = P();
    const c = Math.floor(q.x / CELL), r = Math.floor(q.y / CELL);
    if (c < 0 || r < 0 || c >= p.cols || r >= p.rows) return -1;
    const i = r * p.cols + c, [x, y] = geo.at(i);
    // while dragging, only count a letter once the finger is near its middle, so a diagonal never grabs a side square
    if (strict && Math.hypot(q.x - x, q.y - y) > CELL * 0.4) return -1;
    return i;
  }
  const adj = (a, b) => { const c = P().cols; return a !== b && Math.abs((a % c) - (b % c)) <= 1 && Math.abs(Math.floor(a / c) - Math.floor(b / c)) <= 1; };
  const free = (i) => owner()[i] < 0;
  function extend(i) {
    if (i < 0) return;
    const last = trace[trace.length - 1];
    if (i === last) return;
    if (trace.length > 1 && i === trace[trace.length - 2]) { trace.pop(); Sfx.unpick(); drawTrace(); return; }
    if (!free(i) || trace.includes(i) || (trace.length && !adj(last, i))) return;
    trace.push(i); Sfx.pick(trace.length - 1); drawTrace();
  }
  const hold = window.HOUSE_KIT && HOUSE_KIT.hold ? HOUSE_KIT.hold({ end: (cancelled) => endDrag(cancelled) }) : null;
  board.addEventListener("pointerdown", (ev) => {
    if (show || game.solved || ev.button > 0) return;
    if (hold && !hold.start(ev)) return;
    const i = cellAt(ev, false);
    if (i < 0 || !free(i)) { drag = null; if (hold) hold.clear(); return; }
    ev.preventDefault();
    try { board.setPointerCapture(ev.pointerId); } catch (e) { /* fine */ }
    const cont = tapMode && trace.length > 0 && (i === trace[trace.length - 1] || adj(trace[trace.length - 1], i) || trace.includes(i));
    drag = { start: i, moved: false, wasTap: cont, x: ev.clientX, y: ev.clientY };
    if (cont) return;   // a tap that carries on a tap-by-tap word decides on lift
    tapMode = false; trace = []; extend(i);
  });
  board.addEventListener("pointermove", (ev) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 8) return;
    if (!drag.moved) { drag.moved = true; if (drag.wasTap) { tapMode = false; if (!trace.includes(drag.start)) { trace = []; extend(drag.start); } else trace = trace.slice(0, trace.indexOf(drag.start) + 1); drawTrace(); } }
    extend(cellAt(ev, true));
  });
  function endDrag(cancelled) {
    if (!drag) return;
    const d = drag; drag = null;
    if (cancelled) { trace = []; tapMode = false; drawTrace(); return; }
    if (!d.moved) { tapAt(d.start, d.wasTap); return; }
    submit();
  }
  board.addEventListener("pointerup", () => { if (hold) hold.clear(); endDrag(false); });
  board.addEventListener("pointercancel", () => { if (hold) hold.cancel(); else endDrag(true); });
  function tapAt(i, wasTap) {
    if (!wasTap) { tapMode = true; drawTrace(); updateStatus(); return; }   // the first tap of a tap-by-tap word (already added)
    const last = trace[trace.length - 1];
    if (i === last) { submit(); return; }
    if (trace.includes(i)) { trace = trace.slice(0, trace.indexOf(i) + 1); Sfx.unpick(); drawTrace(); return; }
    if (trace.length && adj(last, i)) { trace.push(i); Sfx.pick(trace.length - 1); drawTrace(); updateStatus(); return; }
    trace = []; extend(i); tapMode = true; updateStatus();
  }

  function submit() {
    const p = P(), path = trace.slice();
    trace = []; tapMode = false;
    const s = path.map((i) => p.letters[i]).join("");
    if (path.length < 4) { drawTrace(); if (path.length > 1) { Sfx.nope(); showWord("Words need 4 letters or more", "soft"); } updateStatus(); return; }
    // a theme word: grows on its own squares (a near-copy traced through a twin letter snaps to the word's own squares)
    const wi = p.words.findIndex((w, k) => w.w === s && !game.found.includes(k));
    if (wi >= 0) { lockWord(wi); return; }
    if (p.words.some((w) => w.w === s) || game.bonus.includes(s)) { Sfx.nope(); drawTrace(); showWord("Found that one already", "soft"); return; }
    if (words().has(s)) {
      game.bonus.push(s); game.log.push(["b", s]);
      const full = game.bonus.length % HINT_COST === 0;
      Sfx.bonus(full); drawTrace(); updateStatus(); persist();
      showWord(full ? `${s}: a hint is ready` : `${s}: a hint leaf`, "good");
      $("hint-btn").classList.remove("grow"); void $("hint-btn").offsetWidth; $("hint-btn").classList.add("grow");
      return;
    }
    Sfx.nope(); drawTrace(); showWord("Not in the word list", "soft");
    wiggle(path);
  }
  function wiggle(path) {
    path.forEach((i) => { const g = layers.discs.querySelector(`.cellg[data-i="${i}"]`); if (g) { g.classList.remove("wobble"); void g.getBBox(); g.classList.add("wobble"); } });
  }
  function lockWord(wi) {
    const p = P(), w = p.words[wi];
    game.found.push(wi); game.log.push(["w", wi]);
    if (game.hint === wi) { game.hint = -1; game.order = false; }
    drawAll();
    const g = layers.vines.querySelector(`[data-w="${wi}"]`);
    if (g) g.classList.add("grow-in");
    w.cells.forEach((c, k) => { const d = layers.discs.querySelector(`.cellg[data-i="${c}"]`); if (d) { d.style.animationDelay = (k * 0.045).toFixed(2) + "s"; d.classList.add("pop"); } });
    if (w.span) Sfx.gold(); else Sfx.vine(w.w.length);
    showWord(w.span ? `${w.w}: the spanning word!` : w.w, w.span ? "gold" : "good");
    updateStatus(); persist();
    if (game.found.length === p.words.length) win();
  }

  // ---------- hint, undo, restart
  function hint() {
    if (show || game.solved) return;
    if (hintsLeft() <= 0) {
      const need = HINT_COST - (game.bonus.length % HINT_COST);
      Sfx.nope(); showWord(`Find ${need} more ${need === 1 ? "word" : "words"} outside the theme for a hint`, "soft");
      return;
    }
    const p = P();
    if (game.hint >= 0 && !game.found.includes(game.hint)) {
      if (game.order) { showWord("Follow the dotted line from the orange dot", "soft"); return; }
      game.order = true;
    } else {
      // the next theme word, top-left first; the spanning word last
      const left = p.words.map((w, k) => k).filter((k) => !game.found.includes(k));
      left.sort((a, b) => (p.words[a].span - p.words[b].span) || (Math.min(...p.words[a].cells) - Math.min(...p.words[b].cells)));
      game.hint = left[0]; game.order = false;
    }
    game.used++;
    trace = []; Sfx.hint(); drawAll(); updateStatus(); persist();
    showWord(game.order ? "Its first letter has the orange dot" : "A theme word is ringed", "good");
  }
  function undo() {
    if (show || game.solved) return;
    if (trace.length) { trace.pop(); Sfx.undo(); drawTrace(); updateStatus(); return; }
    const last = game.log.pop(); if (!last) return;
    if (last[0] === "w") game.found = game.found.filter((k) => k !== last[1]);
    else { const k = game.bonus.lastIndexOf(last[1]); if (k >= 0) game.bonus.splice(k, 1); }
    Sfx.undo(); drawAll(); updateStatus(); persist();
    showWord(last[0] === "w" ? "The vine is back in the soil" : "One hint leaf taken back", "soft");
  }
  function restart() {
    stopShow(); Sfx.stopWin(); closeWinCard();
    Object.assign(game, { found: [], bonus: [], used: 0, hint: -1, order: false, log: [], solved: false });
    trace = []; tapMode = false;
    if (!clock.running) clock.start(0);   // a grown plot dug over starts its clock again (an unfinished one keeps counting)
    Sfx.undo(); buildBoard(); drawAll(); updateStatus(); persist();
  }
  function newGame() {
    stopShow(); Sfx.stopWin(); closeWinCard();
    game = freshGame(newPuzzle(store.diff));
    startGame();
  }

  // ---------- the win show: the vines flower across the plot
  // 1. every vine stretches and its buds swell, word by word; 2. the buds open into flowers along each vine in turn;
  // 3. the spanning word's sunflowers open from one side to the other; 4. seedlings sprout in the gaps all over the
  // plot and open too, in a wave from the golden vine outward. About 9 s at every size; 1.2 s of grace, then a tap skips.
  let cardAt = 0, lastPlant = null;
  // a plant for the shared Conservatory book: mostly ferns, mosses and the forest floor (house/js/plant-reward.js)
  PLANT_REWARD.init("garden-strands");
  const plantReward = () => PLANT_REWARD.give(!!DEMO);
  function win() {
    game.solved = true;
    store.grown[store.diff] = (store.grown[store.diff] || 0) + 1;
    const plant = plantReward(); lastPlant = plant;
    persist();
    playShow();
    fillWinCard(plant);
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout); show.anims.forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } });
    document.removeEventListener("pointerdown", show.skip, true); document.removeEventListener("keydown", show.skip, true);
    if (show.chip) show.chip.remove();
    layers.fx.innerHTML = ""; layers.petals.innerHTML = "";
    show = null;
  }
  function swallowNextClick() {
    const eat = (e) => { e.stopPropagation(); e.preventDefault(); document.removeEventListener("click", eat, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.removeEventListener("click", eat, true), 500);
  }
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  // a bob that grows smoothly (one animation): each swing a little bigger and quicker than the last
  function rampBob(secs, px0, px1, ms0, ms1) {
    const kf = [{ transform: "translateY(0px)", offset: 0 }], tot = secs * 1000;
    let t = 0;
    while (t < tot - 1) { const u = t / tot, ms = ms0 + (ms1 - ms0) * u, px = px0 + (px1 - px0) * u; kf.push({ transform: `translateY(${(-px).toFixed(1)}px)`, offset: Math.min(1, (t + ms / 2) / tot) }); t += ms; kf.push({ transform: "translateY(0px)", offset: Math.min(1, t / tot) }); }
    kf[kf.length - 1].offset = 1;
    return kf.filter((k, i) => i === 0 || k.offset > kf[i - 1].offset || i === kf.length - 1);
  }
  function playShow() {
    const p = P(), timers = [], anims = [];
    const at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    const order = game.found.filter((k) => !p.words[k].span), span = p.words.findIndex((w) => w.span);
    const lite = reduced();
    // timings (seconds) are the same at every size: more words just step faster
    // ONE build to ONE finale (Jaime, 12-30: no false endings): the vines flower one after another while the seedlings
    // start popping up between them and a warm light swells; the golden word's sunflowers open one by one as the run-up;
    // THE climax: the whole plot leaps at once and petals burst out of the golden word; a short settle; the card.
    const bloom = 0.4, per = Math.min(0.55, 2.8 / Math.max(1, order.length)), meadow = bloom + 1.0, gold = bloom + per * order.length, climax = gold + 2.6, end = climax + 1.6;
    const plan = { bloom, words: order.map((k, j) => bloom + j * per), gold, meadow, climax, end };
    Sfx.win(plan);
    // build every flower once (a fixed pool), parked where it ends up, hidden until its moment
    const fx = layers.fx; fx.innerHTML = ""; layers.petals.innerHTML = "";
    const pool = [];
    // three garden colours only (blush, apricot, lilac) so the gold spanning word still stands out
    const WIN_BLOOMS = [["#e88f86", "#f6d78a"], ["#f3a77a", "#fff1c8"], ["#b79ad6", "#f6d78a"]];
    const add = (x, y, inner, t, dur, kind, under) => {
      const outer = el("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, under ? layers.petals : fx);
      const g = el("g", { class: "fl", style: "opacity:0" }, outer); g.innerHTML = inner;
      pool.push({ g, t, dur, kind });
    };
    const r = A.rng(p.seed + 11);
    order.forEach((k, j) => {
      const w = p.words[k], col = WIN_BLOOMS[j % WIN_BLOOMS.length];
      w.cells.forEach((c, q) => {
        const [x, y] = geo.at(c), t = plan.words[j] + q * (per / w.cells.length);
        add(x, y, A.petalRing(R * 0.8, col[0], 8, r() * 45, col[1]), t, 0.6, "spin", true);
        if (q) { const [ax, ay] = geo.at(w.cells[q - 1]); add((ax + x) / 2, (ay + y) / 2, A.leaf(0, 6, (r() - 0.5) * 60, 15, 7, A.C.leaf, A.C.leafLight, 1.5), t + 0.1, 0.45, "pop"); }
      });
    });
    const sw = p.words[span], sc = sw.cells.slice().sort((a, b) => geo.at(a)[0] - geo.at(b)[0] || geo.at(a)[1] - geo.at(b)[1]);
    sc.forEach((c, q) => { const [x, y] = geo.at(c); add(x, y, A.petalRing(R * 0.88, A.C.goldLight, 12, 0, "#f8e3a0"), gold + (climax - gold - 0.2) * Math.pow(q / Math.max(1, sc.length - 1), 0.75), 0.6, "spin", true); });
    // seedlings in the gaps between four discs, opening in a wave out from the golden vine
    const mid = sw.cells.map(geo.at);
    for (let rr = 1; rr < p.rows; rr++) for (let cc = 1; cc < p.cols; cc++) {
      const x = cc * CELL, y = rr * CELL, dist = Math.min(...mid.map(([mx, my]) => Math.hypot(mx - x, my - y))) / CELL;
      const col = WIN_BLOOMS[(rr + cc) % WIN_BLOOMS.length];
      add(x, y, A.flower(11, col[0], col[1], r() * 72, 1.4), meadow + (climax - 0.4 - meadow) * Math.min(1, Math.sqrt(r() * 0.85 + Math.min(1, dist * 0.08) * 0.15)), 0.55, "pop", true);
    }
    if (lite) {   // reduced motion: everything simply fades in at its moment
      pool.forEach((it) => at(Math.min(it.t, 3), () => { it.g.style.opacity = 1; }));
    } else {
      pool.forEach((it) => at(it.t, () => {
        const kf = it.kind === "spin"
          ? [{ opacity: 0, transform: "scale(0.2) rotate(-60deg)" }, { opacity: 1, transform: "scale(1.15) rotate(8deg)", offset: 0.7 }, { opacity: 1, transform: "scale(1) rotate(0deg)" }]
          : [{ opacity: 0, transform: "scale(0.2)" }, { opacity: 1, transform: "scale(1.45)", offset: 0.6 }, { opacity: 1, transform: "scale(1)" }];
        const a = it.g.animate(kf, { duration: it.dur * 1000, easing: "ease-out", fill: "forwards" });
        anims.push(a);
      }));
      // each vine gives a small happy sway as it flowers; the golden vine last
      order.forEach((k, j) => at(plan.words[j], () => { const v = layers.vines.querySelector(`[data-w="${k}"]`); if (v) anims.push(v.animate([{ transform: "translateY(0)" }, { transform: "translateY(-3px)" }, { transform: "translateY(0)" }], { duration: 600, easing: "ease-in-out" })); }));
      at(gold, () => { const v = layers.vines.querySelector(`[data-w="${span}"]`); if (v) anims.push(v.animate([{ transform: "translateY(0)" }, { transform: "translateY(-4px)" }, { transform: "translateY(0)" }], { duration: 800, easing: "ease-in-out", iterations: 2 })); });
    }
    // the warm light, the run-up and THE CLIMAX (fixed pieces, built once: the glow and a burst of petals)
    const extra = [];
    const vb = VB(), glow = el("rect", { x: vb.x, y: vb.y, width: vb.w, height: vb.h, rx: 18, fill: "#ffc860", opacity: 0, class: "win-glow" }, fx);
    fx.prepend(glow);
    const cx = mid.reduce((a, q) => a + q[0], 0) / mid.length, cy = mid.reduce((a, q) => a + q[1], 0) / mid.length, burst = [];
    if (!lite && NEW_BURST) for (let k = 0; k < 68; k++) {   // 0-27 seeds, 28-57 pollen, 58-67 sunflower petals
      const kind = k < 28 ? "seed" : k < 58 ? "pollen" : "petal", outer = el("g", { transform: `translate(${cx.toFixed(1)} ${cy.toFixed(1)})` }, fx), g = el("g", { style: "opacity:0" }, outer);
      const a = r() * 6.283, d = kind === "pollen" ? 40 + r() * 170 : kind === "seed" ? 130 + r() * 190 : 120 + r() * 150, rot = r() * 360;
      g.innerHTML = kind === "seed" ? `<g transform="rotate(${rot.toFixed(0)}) scale(${(2 + r() * 0.6).toFixed(2)})"><path d="M0 -6C3.6 -6 4 1 0 6C-4 1 -3.6 -6 0 -6Z" fill="${k % 3 ? "#4a3f38" : "#8c8172"}" stroke="${A.O}" stroke-width="0.8"/><path d="M0 -4L0 3.6M-1.8 -3L-1.6 2M1.8 -3L1.6 2" stroke="${k % 3 ? "#f1e6c8" : "#4a3f38"}" stroke-width="0.7" stroke-linecap="round"/></g>`
        : kind === "pollen" ? `<circle r="${(4.5 + r() * 3.5).toFixed(1)}" fill="${k % 3 ? "#ffe066" : "#fff0a6"}" stroke="${A.O}" stroke-width="1.3"/>`
        : `<ellipse rx="6.5" ry="15" transform="rotate(${rot.toFixed(0)})" fill="${k % 2 ? A.C.goldLight : "#e8b33a"}" stroke="${A.O}" stroke-width="1.6"/>`;
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d, sp = (r() - 0.5) * 2, f0 = (v) => v.toFixed(0);
      burst.push({ outer, g, dx, dy, kf: kind === "seed"   // seeds fly out fast and tumble down
        ? [{ opacity: 0, transform: "translate(0px, 0px) scale(.5)" }, { opacity: 1, transform: `translate(${f0(dx * 0.75)}px, ${f0(dy * 0.75 - 24)}px) rotate(${f0(sp * 260)}deg)`, offset: 0.3 }, { opacity: 0, transform: `translate(${f0(dx)}px, ${f0(dy + 110)}px) rotate(${f0(sp * 620)}deg)` }]
        : kind === "pollen"   // pollen puffs out, then floats up and drifts like dust in the sun
          ? [{ opacity: 0, transform: "translate(0px, 0px) scale(.4)" }, { opacity: 1, transform: `translate(${f0(dx * 0.6)}px, ${f0(dy * 0.6)}px) scale(1.2)`, offset: 0.3 }, { opacity: 0.9, transform: `translate(${f0(dx * 0.8 + sp * 14)}px, ${f0(dy * 0.8 - 26)}px) scale(1)`, offset: 0.7 }, { opacity: 0, transform: `translate(${f0(dx * 0.9 - sp * 10)}px, ${f0(dy * 0.9 - 50)}px) scale(.7)` }]
          : [{ opacity: 0, transform: "translate(0px, 0px) scale(.4)" }, { opacity: 1, transform: `translate(${f0(dx * 0.7)}px, ${f0(dy * 0.7)}px) scale(1.1) rotate(${f0(sp * 140)}deg)`, offset: 0.35 }, { opacity: 0, transform: `translate(${f0(dx + sp * 30)}px, ${f0(dy + 70)}px) scale(.85) rotate(${f0(sp * 420)}deg)` }],
        dur: kind === "pollen" ? 1700 : 1500 });
    }
    else if (!lite) for (let k = 0; k < 30; k++) {
      const outer = el("g", { transform: `translate(${cx.toFixed(1)} ${cy.toFixed(1)})` }, fx), g = el("g", { style: "opacity:0" }, outer), a = (k / 30) * 6.283 + r() * 0.2, d = 120 + r() * 170;
      g.innerHTML = A.flower(11 + r() * 5, WIN_BLOOMS[k % 3][0], WIN_BLOOMS[k % 3][1], r() * 72, 1.3);
      burst.push({ outer, g, dx: Math.cos(a) * d, dy: Math.sin(a) * d });
    }
    // petals drift down over the plot from early on, more and more of them as the climax nears (built once)
    const drift = [];
    if (!lite) for (let k = 0; k < 34; k++) {
      const x = 10 + r() * (geo.W - 20), outer = el("g", { transform: `translate(${x.toFixed(1)} ${-PAD})` }, fx), g = el("g", { style: "opacity:0" }, outer);
      g.innerHTML = A.flower(8 + r() * 4, WIN_BLOOMS[k % 3][0], WIN_BLOOMS[k % 3][1], r() * 72, 1.2);
      drift.push(outer);
      const t = 0.6 + (climax - 0.9) * Math.sqrt((k + 0.5) / 34), sw = (k % 2 ? 1 : -1) * (14 + r() * 16), fall = geo.H + PAD * 1.5;
      at(t, () => extra.push(g.animate([{ opacity: 0, transform: "translate(0px, 0px) rotate(0deg)" }, { opacity: 1, transform: `translate(${sw.toFixed(0)}px, ${(fall * 0.12).toFixed(0)}px) rotate(40deg)`, offset: 0.1 }, { opacity: 1, transform: `translate(${(-sw).toFixed(0)}px, ${(fall * 0.6).toFixed(0)}px) rotate(160deg)`, offset: 0.6 }, { opacity: 0, transform: `translate(${(sw * 0.5).toFixed(0)}px, ${fall.toFixed(0)}px) rotate(260deg)` }], { duration: 3200, easing: "linear", fill: "forwards" })));
    }
    const c = climax / end;
    if (!lite) {
      extra.push(glow.animate([{ opacity: 0 }, { opacity: 0.1, offset: c * 0.6 }, { opacity: 0.17, offset: c * 0.97 }, { opacity: 0.3, offset: c + 0.03 }, { opacity: 0.1 }], { duration: end * 1000, fill: "forwards" }));
      // under the build: the discs start to bob, gently and then more (added on top of everything else)
      const kfD = rampBob(climax - 1.8, 1.5, 5, 700, 360);
      at(1.8, () => layers.discs.querySelectorAll(".cellg").forEach((d, q) => { d.style.transformBox = "fill-box"; d.style.transformOrigin = "center"; extra.push(d.animate(kfD, { duration: (climax - 1.8) * 1000, delay: (q % 5) * 50, easing: "ease-in-out", composite: "add" })); }));
      at(climax, () => {
        pool.forEach((it) => extra.push(it.g.animate([{ transform: "scale(1)" }, { transform: "scale(1.35) rotate(10deg)", offset: 0.35 }, { transform: "scale(0.95)", offset: 0.7 }, { transform: "scale(1)" }], { duration: 720, easing: "ease-out" })));
        layers.discs.querySelectorAll(".cellg").forEach((d) => { d.style.transformBox = "fill-box"; d.style.transformOrigin = "center"; extra.push(d.animate([{ transform: "none" }, { transform: "translateY(-7px) scale(1.12)", offset: 0.35 }, { transform: "none" }], { duration: 640, easing: "ease-out" })); });
        burst.forEach((b) => extra.push(b.kf ? b.g.animate(b.kf, { duration: b.dur, easing: "ease-out", fill: "forwards" }) : b.g.animate([{ opacity: 0, transform: "translate(0px, 0px) scale(.3)" }, { opacity: 1, transform: `translate(${(b.dx * 0.7).toFixed(0)}px, ${(b.dy * 0.7).toFixed(0)}px) scale(1.1) rotate(90deg)`, offset: 0.35 }, { opacity: 0, transform: `translate(${b.dx.toFixed(0)}px, ${(b.dy + 60).toFixed(0)}px) scale(.8) rotate(200deg)` }], { duration: 1500, easing: "ease-out", fill: "forwards" })));
        const v = layers.vines.querySelector(`[data-w="${span}"]`); if (v) extra.push(v.animate([{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }], { duration: 700, easing: "ease-out" }));
      });
    } else glow.setAttribute("opacity", "0.1");
    showWord(`${sw.w}`, "gold");
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    const toCard = () => {
      extra.forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } }); extra.length = 0;
      glow.setAttribute("opacity", "0.1"); burst.forEach((b) => b.outer.remove()); drift.forEach((d) => d.remove());
      const keep = pool.map((it) => it.g);
      stopShowKeep(keep);
      Sfx.chime(); showWinCard();
    };
    at(end + 0.3, toCard);
    const finish = () => { Sfx.stopWin(); pool.forEach((it) => { it.g.getAnimations().forEach((a) => a.finish()); it.g.style.opacity = 1; }); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) { if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); } return; }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, anims, skip, finish, chip };
    updateStatus();
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  // end the show but keep the flowers on the plot (Admire it shows the plot in bloom)
  function stopShowKeep(keep) {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    keep.forEach((g) => { g.getAnimations().forEach((a) => { try { a.finish(); } catch (e) { /* done */ } }); g.style.opacity = 1; });
    document.removeEventListener("pointerdown", show.skip, true); document.removeEventListener("keydown", show.skip, true);
    if (show.chip) show.chip.remove();
    show = null;
    updateStatus();
  }
  function fillWinCard() {
    const p = P(), sw = p.words.find((w) => w.span), n = p.words.length, extra = game.bonus.length, h = game.used;
    $("win-thumb").innerHTML = A.winThumb(sw.w);
    $("win-info").textContent = `${n} theme words` + (extra ? ` · ${extra} more found` : "") + (h ? ` · ${h} ${h === 1 ? "hint" : "hints"}` : "");
    const g = store.grown[store.diff] || 0, nm = { easy: "Easy", medium: "Medium", hard: "Hard" }[store.diff];
    $("win-best").textContent = `${p.clue}. Plots grown on ${nm}: ${g}`;
    clock.bestLine($("win-best-t"));   // the house "New best time!" line: the time just stopped against the BEST it beat
    const pl = lastPlant, wp = $("win-plant"), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    wp.innerHTML = pl && pl.name ? `<span class="wp-art">${pl.svg(64)}</span><span class="wp-tx">${pl.fresh ? "A new plant:" : "An old favourite:"} <b>${esc(pl.name)}</b><small>${esc(pl.line)}</small></span>` : "";
    wp.hidden = !(pl && pl.name);
    if (window.FIND_CARD && pl && pl.name) wp.querySelector(".wp-tx").appendChild(FIND_CARD.readButton(() => FIND_CARD.plant(pl)));   // its plaque, as in the museum (house/js/find-card.js)
  }
  function cardOverBoard() {
    const card = $("win-modal").querySelector(".win-card");
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const o = card.offsetParent ? card.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, hh = card.offsetHeight;
    if (!b.height || hh > innerHeight - 16) return;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - hh - 8, b.top + b.height / 2 - hh / 2));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  addEventListener("resize", cardOverBoard);
  function showWinCard() { if (lastPlant) fillWinCard(); $("win-modal").hidden = false; cardAt = performance.now(); cardOverBoard(); $("win-new-btn").focus({ preventScroll: true }); }
  function closeWinCard() { $("win-modal").hidden = true; }

  // ---------- fit the plot so the header and buttons stay in view
  function fitBoard() {
    if (!geo) return;
    const top = wrap.getBoundingClientRect().top + scrollY;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const tools = document.querySelector(".tools").getBoundingClientRect().height;
    // leave the flower border at the foot of the wall clear of the buttons (its height as drawn in art.js)
    // (on the very shortest phones the buttons may rest on the flower tops, so the plot is not squeezed tiny)
    const border = side ? 0 : Math.round(Math.min(64, Math.max(40, innerWidth / 14)) * (innerHeight < 620 ? 0.55 : 1.15));
    const below = side ? 0 : tools + 10 + border;
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const vb = board.getAttribute("viewBox").split(" ").map(Number), aspect = vb[2] / vb[3];
    const h = Math.max(160, innerHeight - (side ? Math.max(8, top) : top) - below - pad - 4);
    wrap.style.setProperty("--fit-w", Math.floor(h * aspect) + "px");
  }
  addEventListener("resize", () => { fitBoard(); drawWall(); });

  // ---------- how to play
  function openHow() { const d = $("help"); $("how-pic").innerHTML = A.howPic(); if (!d.open) d.showModal(); d.scrollTop = 0; }
  $("how-btn").addEventListener("click", openHow);
  $("help").addEventListener("click", () => $("help").close());
  HOUSE_CLOCK.mountSwitch($("how-foot"), $("how-close"));   // "Show the clock", one switch for the whole arcade

  // ---------- buttons and keys
  $("undo-btn").onclick = undo;
  $("restart-btn").onclick = restart;
  $("hint-btn").onclick = hint;
  // New asks first once the plot has words in it (house rule); a fresh or finished plot just changes
  const inProgress = () => game && !game.solved && !show && game.log.length > 0;
  $("new-btn").onclick = () => { if (inProgress()) { $("confirm-modal").hidden = false; $("confirm-no").focus(); } else newGame(); };
  $("confirm-yes").onclick = () => { $("confirm-modal").hidden = true; newGame(); };
  $("confirm-no").onclick = () => { $("confirm-modal").hidden = true; };
  $("confirm-modal").addEventListener("click", (ev) => { if (ev.target === $("confirm-modal")) $("confirm-modal").hidden = true; });
  $("win-new-btn").onclick = newGame;
  $("admire-btn").onclick = () => { closeWinCard(); showWord("In full bloom. New for another plot", "gold"); };
  $("win-modal").addEventListener("click", (ev) => { if (ev.target !== $("win-modal") || performance.now() - cardAt < 400) return; $("admire-btn").click(); });
  function syncSound() {
    Sfx.setEnabled(store.sound);
    const b = $("sound-btn");
    b.setAttribute("aria-pressed", String(store.sound)); b.setAttribute("aria-label", store.sound ? "Sound on" : "Sound off"); b.title = store.sound ? "Sound on" : "Sound off";
  }
  $("sound-btn").onclick = () => { store.sound = !store.sound; saveStore(); syncSound(); if (store.sound) Sfx.tap(); };
  syncSound();
  function syncPickers() { document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff))); }
  document.querySelectorAll("#diff-seg button").forEach((b) => {
    b.onclick = () => { if (b.dataset.diff === store.diff) return; persist(); stopShow(); Sfx.stopWin(); closeWinCard(); store.diff = b.dataset.diff; saveStore(); openCurrent(); };
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !$("confirm-modal").hidden) { $("confirm-no").click(); return; }
    if (ev.key === "Escape" && !$("win-modal").hidden) { $("admire-btn").click(); return; }
    if ($("help").open || !$("win-modal").hidden || !$("confirm-modal").hidden || show) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
  });
  addEventListener("pagehide", () => persist());

  // ---------- the wall
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = A.wall(w, h);
  }
  drawWall();
  $("orn").innerHTML = A.ornament();
  $("packet-pic").innerHTML = A.packetPic();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitBoard(); if (game) drawAll(); });

  // ---------- start
  if (DEMO) {
    store.seenHow = true;
    if (DIFFS.includes(Q.get("diff"))) store.diff = Q.get("diff");
    const p = GS.make(store.diff, +(Q.get("seed") || 7), Q.get("theme") != null ? +Q.get("theme") : null);
    game = freshGame(p);
    const nw = p.words.length, span = p.words.findIndex((w) => w.span);
    if (DEMO === "mid" || DEMO === "span") {
      const others = p.words.map((w, k) => k).filter((k) => k !== span);
      const take = others.slice(0, Math.max(1, Math.floor(others.length / 2)));
      if (DEMO === "span") take.push(span);
      take.forEach((k) => { game.found.push(k); game.log.push(["w", k]); });
      const extra = ["TEAS", "REST", "NOTE"].slice(0, +(Q.get("bonus") || 2));
      extra.forEach((s) => { game.bonus.push(s); game.log.push(["b", s]); });
    }
    syncPickers(); startGame();
    if (Q.get("trace")) { const left = p.words.map((w, k) => k).filter((k) => !game.found.includes(k)); if (left.length) { trace = p.words[left[0]].cells.slice(0, Math.max(2, p.words[left[0]].cells.length - 2)); drawTrace(); } }
    void nw;
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  // ---------- test hooks (the smoke robot, the checker and the console)
  function traceWord(k) {   // trace a word's own squares through the real submit
    const w = P().words[k]; trace = w.cells.slice(); submit();
  }
  window.__gs = {
    get game() { return game; }, store, hint, undo, restart, newGame, traceWord, words,
    solveAll() { P().words.forEach((w, k) => { if (!game.found.includes(k)) traceWord(k); }); return 1; },
    demoWin() {
      if (!game || game.solved) return 0;
      if ($("help").open) $("help").close();
      const left = P().words.map((w, k) => k).filter((k) => !game.found.includes(k));
      left.slice(0, -1).forEach((k) => { game.found.push(k); game.log.push(["w", k]); });
      drawAll(); updateStatus();
      traceWord(left[left.length - 1]);
      return 1;
    },
    // a touch drag over a word's squares through the real pointer handlers; throws if the word did not lock in
    touchTrace() {
      if ($("help").open) $("help").close();
      const k = P().words.findIndex((w, j) => !game.found.includes(j));
      if (k < 0) return 0;
      const cells = P().words[k].cells, pt = (c) => { const g = layers.discs.querySelector(`.cellg[data-i="${c}"] circle:last-of-type`), r = g.getBoundingClientRect(); return { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }; };
      const base = { pointerId: 9, pointerType: "touch", isPrimary: true, button: 0, bubbles: true, cancelable: true };
      board.dispatchEvent(new PointerEvent("pointerdown", Object.assign({}, base, pt(cells[0]))));
      cells.slice(1).forEach((c) => board.dispatchEvent(new PointerEvent("pointermove", Object.assign({}, base, pt(c)))));
      board.dispatchEvent(new PointerEvent("pointerup", Object.assign({}, base, pt(cells[cells.length - 1]))));
      if (!game.found.includes(k)) throw new Error("a touch drag over a theme word did not lock it in");
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
