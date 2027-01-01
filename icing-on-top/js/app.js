/* Pudding & Co.: the shop counter, the stencils (tap to dust), the layers row (tap to lift, drag to swap), saving,
 * hints and the win show (the finished cake steps forward on its stand, a warm glow rises, the flavour's finishing
 * toppings land one by one round the back of the cake, sparkles twinkle, a little icing sugar falls, then the card). */
(function () {
  "use strict";
  const STORE = "icing-on-top-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board"), wrap = $("board-wrap");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" }, SIZE_NAME = { petite: "Petite", grand: "Grand" };
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  const W = 390, H = 372, CX = 195, CY = 216, ROOM = 194;   // the room is 22 taller than the old 350 board: more of the painted wall shows
  // the stand sits 20 lower (CY 196 -> 216) on a slightly shorter stem, so the order card above it can be bigger
  const STEM = 19;
  const SCALE = { petite: 1.06, grand: 1.14 }, WIN_K = { petite: 1.2, grand: 1.23 }, WIN_CY = 202, SQ = ART.SQ;
  const OL = ART.OL, f2 = ICING.f2;
  document.title = ICING.NAME; $("hf-name").textContent = ICING.NAME; $("hf-tag").textContent = ICING.TAG;

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ size: "petite", diff: "easy", sound: true, games: {}, stats: {}, bestTimes: {}, prev: {}, next: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
  const okList = (a, n) => Array.isArray(a) && a.length <= n && a.every((i) => Number.isInteger(i) && i >= 0 && i < n) && new Set(a).size === a.length;
  function cleanGame(g, k) {
    if (!obj(g) || !ICING.valid(g.puzzle) || k !== `${g.puzzle.size}-${g.puzzle.diff}`) return null;
    const n = g.puzzle.st.length;
    if (!okList(g.layers, n)) g.layers = [];
    g.undo = Array.isArray(g.undo) ? g.undo.filter((u) => okList(u, n)).slice(-200) : [];
    g.hints = g.hints | 0; g.t = Math.max(0, +g.t || 0); g.solved = g.solved === true; g.key = k;
    return g;
  }
  // a damaged save never stops the game: unknown settings go back to the defaults, broken cakes are dropped
  {
    if (!SIZE_NAME[store.size]) store.size = "petite";
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "stats", "bestTimes", "prev", "next"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.games) if (!cleanGame(store.games[k], k)) delete store.games[k];
    for (const k in store.prev) if (!cleanGame(store.prev[k], k)) delete store.prev[k];
    for (const k in store.next) { const p = store.next[k]; if (!ICING.valid(p) || k !== `${p.size}-${p.diff}`) delete store.next[k]; }
    for (const k in store.bestTimes) if (!(store.bestTimes[k] > 0)) delete store.bestTimes[k];
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.solved = s.solved | 0; }
    // cakes: every flavour finished at least once (flavour ids), for the museum café's cake cabinet. A finished cake
    // still in the save counts too, so cakes made before this list (2026-12-31) are not lost.
    const ids = ICING.FLAVOUR_IDS || [];
    store.cakes = Array.isArray(store.cakes) ? store.cakes.filter((id, i, a) => ids.includes(id) && a.indexOf(id) === i) : [];
    for (const k in store.games) { const g = store.games[k]; if (g.solved && ids.includes(g.puzzle.fl) && !store.cakes.includes(g.puzzle.fl)) store.cakes.push(g.puzzle.fl); }
  }
  const keyOf = () => `${store.size}-${store.diff}`;
  const newSeed = () => (Math.random() * 2 ** 32) >>> 0;

  /* ---------- game state ---------- */
  let game = null, M = null, target = null, show = null, busy = false;
  const P = () => game.puzzle;
  const k = () => SCALE[P().size] || 1.06;
  function persist() { if (game) { if (!game.solved && clock.running) game.t = clock.sec; store.games[game.key] = game; saveStore(); } }
  function freshGame(p) { return { key: `${p.size}-${p.diff}`, puzzle: p, layers: [], undo: [], hints: 0, solved: false, t: 0 }; }
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) { game.t = sec; if (sec % 5 === 0) persist(); } } });

  // a fresh cake: the one made ahead of time if there is one, or a new one (made a slice at a time)
  let making = 0;
  function newGame() {
    stopShow(); Sfx.stopWin(); clock.reset(0);
    const key = keyOf(), ready = store.next[key];
    if (ready) { delete store.next[key]; startGame(freshGame(ready)); return; }
    const ticket = ++making; busy = true; syncButtons();
    tip("Mixing the sugar...", 0);
    ICING.makeAsync(store.size, store.diff, newSeed()).catch(() => ICING.makeAsync("petite", "easy", newSeed())).then((p) => {
      if (ticket !== making) return;
      busy = false; tip(""); startGame(freshGame(p));
    });
  }
  // the next cake for this size and difficulty, made quietly while this one is played
  let ahead = 0;
  function makeAhead() {
    const key = keyOf();
    if (DEMO || store.next[key] || ahead) return;
    ahead = 1;
    setTimeout(() => ICING.makeAsync(store.size, store.diff, newSeed()).then((p) => { ahead = 0; if (!store.next[`${p.size}-${p.diff}`]) { store.next[`${p.size}-${p.diff}`] = p; saveStore(); } }).catch(() => { ahead = 0; }), 1500);
  }
  function startGame(g) {
    game = g; stopShow(); Sfx.stopWin(); making++; busy = false;
    M = ICING.masks(g.puzzle); target = ICING.compose(M, g.puzzle.ans);
    $("served").hidden = true; $("dock").hidden = false; $("peek").hidden = true;
    buildBoard(); drawTray(); drawLayers();
    clock.best = store.bestTimes[game.key] || null;
    if (game.solved) { clock.reset(game.t || 0); finishedLook(); }
    else { clock.start(game.t || 0); tip(game.layers.length ? "" : "Tap a stencil to dust its sugar on the cake.", 5000); }
    updateStatus(); persist(); fitBoard(); makeAhead();
  }
  function openCurrent() {
    syncPickers();
    const saved = store.games[keyOf()];
    if (saved && saved.puzzle) startGame(saved); else newGame();
  }

  /* ---------- the board ---------- */
  const SVGNS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const a in attrs) n.setAttribute(a, attrs[a]); if (parent) parent.appendChild(n); return n; };
  const ORDER_AT = [322, 17];   // the card hangs as big as it can: its lower left corner stays just clear of the biggest cake's back edge
  let G = {}, TX = null;
  function buildBoard() {
    snapDrop();
    board.innerHTML = "";
    G = {};
    TX = ART.defs(P());
    G.defs = el("g", {}, board); G.defs.innerHTML = TX.svg;
    G.room = el("g", { id: "g-room" }, board);
    G.room.innerHTML = ART.room(W, ROOM, [262, 382, 14]) + ART.counter(W, H, ROOM);
    G.glow = el("ellipse", { cx: CX, cy: WIN_CY + 30, rx: 0, ry: 0, fill: "#fff6dc", opacity: 0.5, visibility: "hidden" }, board);
    G.stage = el("g", { id: "g-stage", transform: `translate(${CX} ${CY})` }, board);
    G.cake = el("g", { id: "g-cake" }, G.stage);
    G.tops = el("g", { id: "g-tops" }, G.stage);
    G.order = el("g", { id: "g-order", transform: orderAt(0), role: "button", "aria-label": "The order card: tap to see it up close" }, board);
    G.order.innerHTML = ART.orderCard(P(), P().ans);
    G.sugar = el("g", { id: "g-sugar" }, board);
    G.grains = Array.from({ length: 14 }, () => el("circle", { r: 2.4, cx: 0, cy: 0, fill: "#f6efe3", stroke: OL, "stroke-width": 1, opacity: 0 }, G.sugar));
    G.show = el("g", { id: "g-show" }, board);
    G.order.addEventListener("click", () => { if (!show && !game.solved) openPeek(); });
    drawCake();
  }
  const orderAt = (a) => `translate(${ORDER_AT[0]} ${f2(ORDER_AT[1] - 170 * a)}) rotate(4)`;
  function drawCake(fresh) {
    G.cake.innerHTML = ART.cake3q(P(), game.layers, { k: k(), ids: TX.ids, stem: STEM });
    if (fresh != null) { const n = G.cake.querySelector(`.lay[data-n="${fresh}"]`); if (n) n.classList.add("lay-in"); }
  }
  // a quick sugar shimmer as the layer lands: a few grains of its sugar settle over where it goes (no tool over the cake)
  function dustAnim(s) {
    if (reduceMotion()) return;
    const box = M.st[s].box, bx = CX + ((box[0] + box[2]) / 2) * k(), by = CY + ((box[1] + box[3]) / 2) * k() * SQ;
    const bw = Math.max(24, (box[2] - box[0]) * k() * 0.4), col = ART.colOf(P(), P().st[s]);
    G.grains.forEach((c, i) => {
      const x = bx + ((((i * 37) % 11) - 5) / 5) * bw, y = by - 14 + ((i * 13) % 5) * 3;
      c.setAttribute("cx", f2(x)); c.setAttribute("cy", f2(y)); c.setAttribute("fill", col);
      c.getAnimations().forEach((a) => a.cancel());
      c.animate([{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "translateY(0px)", offset: 0.3 }, { opacity: 0, transform: "translateY(12px)" }],
        { duration: 460, delay: (i % 6) * 40, easing: "ease-out" });
    });
  }
  function liftAnim(n) {
    if (reduceMotion()) return;
    const old = G.cake.querySelector(`.lay[data-n="${n}"]`);
    if (!old) return;
    const ghost = old.cloneNode(true); ghost.classList.add("lay-out"); ghost.removeAttribute("data-n");
    return ghost;
  }

  /* ---------- the stencil tray and the layers row ---------- */
  const pics = {}, chips = {};
  const pic = (s) => pics[s] || (pics[s] = ART.cardPic(P(), s, M.st[s].box));
  const chip = (s) => chips[s] || (chips[s] = ART.cardPic(P(), s, M.st[s].box, true));
  const stencilName = (s) => `${ICING.sugarOf(P(), P().st[s]).word.toLowerCase()} ${ICING.MOTIF[P().st[s].k].toLowerCase()}`;
  function drawTray() {
    for (const kk in pics) delete pics[kk];
    for (const kk in chips) delete chips[kk];
    $("tray").innerHTML = P().tray.map((s) => `<button class="stc" data-s="${s}">${pic(s)}<span class="num" hidden></span></button>`).join("");
    $("tray").querySelectorAll(".stc").forEach((b) => { b.onclick = () => tapStencil(+b.dataset.s); });
    syncTray();
  }
  function syncTray() {
    $("tray").querySelectorAll(".stc").forEach((b) => {
      const s = +b.dataset.s, n = game.layers.indexOf(s), num = b.querySelector(".num");
      b.classList.toggle("used", n >= 0); num.hidden = n < 0; num.textContent = n + 1;
      b.setAttribute("aria-label", `${stencilName(s)} stencil${n >= 0 ? `, layer ${n + 1}: tap to lift it` : ""}`);
    });
  }
  function drawLayers(fresh) {
    const L = game.layers, n = Math.max(P().ans.length, L.length);
    let s = "";
    for (let i = 0; i < n; i++) s += i < L.length ? `<button class="lchip${i === fresh ? " fresh" : ""}" data-n="${i}" aria-label="Layer ${i + 1}, ${stencilName(L[i])}: tap to lift it, or drag it onto another layer to swap">${chip(L[i])}<span class="num">${i + 1}</span></button>` : `<span class="lslot">${i + 1}</span>`;
    $("layers").innerHTML = s;
  }

  /* ---------- moves ---------- */
  function snap() { game.undo.push(game.layers.slice()); if (game.undo.length > 200) game.undo.shift(); }
  const playable = () => game && !game.solved && !show && !busy;
  function tapStencil(s) {
    if (!playable()) { if (game && game.solved && !show) showCard(); return; }
    const n = game.layers.indexOf(s);
    if (n >= 0) { lift(n); return; }
    snap(); game.layers.push(s);
    Sfx.press(game.layers.length - 1);
    dustAnim(s);
    after(game.layers.length - 1);
  }
  function lift(n) {
    if (!playable() || n < 0 || n >= game.layers.length) return;
    const ghost = liftAnim(n);
    snap(); game.layers.splice(n, 1);
    Sfx.lift();
    after(null);
    if (ghost) { G.cake.querySelector(".lays").appendChild(ghost); setTimeout(() => ghost.remove(), 320); }
  }
  function swap(a, b) {
    if (!playable() || a === b) return;
    snap(); const L = game.layers; [L[a], L[b]] = [L[b], L[a]];
    Sfx.swap();
    after(null);
  }
  function after(fresh) {
    drawCake(fresh); drawLayers(fresh); syncTray(); tip("");
    if (matches(game.layers)) { record(); win(); }
    else if (game.layers.length >= P().ans.length && fresh != null && game.layers.length === P().ans.length) tip("Not quite the order yet. Compare where the shapes cross.", 3200);
    updateStatus(); persist();
  }
  function matches(L) {
    const p = P();
    if (p.sols.some((s) => s.length === L.length && s.every((v, i) => v === L[i]))) return true;
    return L.length === p.ans.length && ICING.keyOf(M, L) === ICING.keyOf(M, p.ans) && ICING.solidDiff(ICING.compose(M, L), target) < p.T;
  }
  function undo() {
    if (!game || show || busy) return;
    if (game.solved) return;
    if (game.undo.length) { game.layers = game.undo.pop(); Sfx.undo(); drawCake(); drawLayers(); syncTray(); updateStatus(); persist(); return; }
    // nothing to undo on this cake: Undo brings back the cake that New replaced
    const prev = store.prev[game.key];
    if (prev && !game.layers.length) { delete store.prev[game.key]; store.next[game.key] = store.next[game.key] || game.puzzle; Sfx.undo(); startGame(prev); tip("The last cake is back.", 2200); }
  }
  function restart() {
    if (!playable() || !game.layers.length) return;
    snap(); game.layers = [];   // straight away, no question: Undo brings the layers back
    Sfx.lift(); drawCake(); drawLayers(); syncTray(); updateStatus(); persist();
  }
  // a hint: lift the first layer that's wrong, or dust the next right one
  function hint() {
    if (!playable()) return;
    const L = game.layers, p = P();
    let best = p.sols[0], len = 0;
    for (const s of p.sols) { let i = 0; while (i < L.length && i < s.length && s[i] === L[i]) i++; if (i > len) { len = i; best = s; } }
    game.hints++;
    if (len < L.length) {
      const s = L[len], spare = !p.ans.includes(s);
      lift(len);
      tip(spare ? `The ${stencilName(s)} is a spare: the cake doesn't need it.` : `Not yet: the ${stencilName(s)} goes on later.`, 3000);
      Sfx.hint(); return;
    }
    const s = best[len]; if (s == null) return;
    const b = $("tray").querySelector(`.stc[data-s="${s}"]`);
    tapStencil(s); Sfx.hint();
    if (b) { b.classList.remove("hinted"); void b.offsetWidth; b.classList.add("hinted"); }
    if (!game.solved) tip(`Layer ${len + 1} is the ${stencilName(s)}.`, 2600);
  }

  /* ---------- the layers row: tap to lift, drag onto another to swap ---------- */
  let drag = null;
  const hold = HOUSE_KIT.hold ? HOUSE_KIT.hold({ end: (cancelled) => endDrag(cancelled) }) : null;
  const chipAt = (x) => { let best = -1, d = 1e9; $("layers").querySelectorAll(".lchip").forEach((c) => { if (c === (drag && drag.node)) return; const r = c.getBoundingClientRect(), m = Math.abs(x - (r.left + r.width / 2)); if (m < d && m < r.width * 0.75) { d = m; best = +c.dataset.n; } }); return best; };
  $("layers").addEventListener("pointerdown", (ev) => {
    const c = ev.target.closest(".lchip");
    if (!c || !playable() || ev.button > 0) return;
    if (hold && !hold.start(ev)) return;
    drag = { node: c, n: +c.dataset.n, x: ev.clientX, y: ev.clientY, id: ev.pointerId, moved: false, over: -1 };
    try { c.setPointerCapture(ev.pointerId); } catch (e) { /* fine */ }
    ev.preventDefault();
  });
  $("layers").addEventListener("pointermove", (ev) => {
    if (!drag || ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 7) { drag.moved = true; drag.node.classList.add("drag"); Sfx.pick(); }
    if (!drag.moved) return;
    drag.node.style.transform = `translate(${dx}px, ${dy - 6}px) scale(1.1)`;
    const o = chipAt(ev.clientX);
    if (o !== drag.over) { $("layers").querySelectorAll(".lchip.over").forEach((c) => c.classList.remove("over")); drag.over = o; if (o >= 0) $("layers").querySelector(`.lchip[data-n="${o}"]`).classList.add("over"); }
  });
  function endDrag(cancelled) {
    const d = drag; drag = null;
    if (hold) hold.clear();
    if (!d) return;
    d.node.classList.remove("drag"); d.node.style.transform = "";
    if (!d.moved) { if (!cancelled) lift(d.n); return; }
    if (!cancelled && d.over >= 0 && d.over !== d.n) swap(d.n, d.over); else drawLayers();
  }
  $("layers").addEventListener("pointerup", (ev) => { if (drag && ev.pointerId === drag.id) endDrag(false); });
  $("layers").addEventListener("pointercancel", () => { if (hold) hold.cancel(); else endDrag(true); });
  $("layers").addEventListener("keydown", (ev) => { const c = ev.target.closest(".lchip"); if (c && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); lift(+c.dataset.n); } });

  /* ---------- the order card up close ---------- */
  function openPeek() {
    Sfx.look();
    $("peek-pic").innerHTML = `<svg viewBox="-108 -108 216 216">${ART.cakeTop(P(), P().ans)}</svg>`;
    $("peek").hidden = false;
  }
  $("peek").addEventListener("click", () => { $("peek").hidden = true; });

  /* ---------- status ---------- */
  function updateStatus() {
    const n = game.solved ? P().ans.length : game.layers.length;
    HOUSE_STATUS.chip($("prog"), [["Layers", `${n} of ${P().ans.length}`]]);
    syncButtons();
  }
  function syncButtons() {
    const g = game, off = !g || g.solved || !!show || busy;
    $("undo-btn").disabled = off || !(g.undo.length || (store.prev[g.key] && !g.layers.length));
    $("restart-btn").disabled = off || !g.layers.length;
    $("hint-btn").disabled = off;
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
  // fit the counter so the header, the layers, the tray and the buttons all stay in view
  function fitBoard() {
    const top = wrap.getBoundingClientRect().top + scrollY;
    const side = matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
    const below = side ? 0 : [".hint-slot", game && game.solved && !$("served").hidden ? ".served" : ".dock", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 7 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const h = Math.max(170, innerHeight - (side ? Math.max(8, top) : top) - below - pad - 6);
    let fw = Math.floor(h * W / H);
    if (side) fw = Math.min(fw, innerWidth - (innerWidth >= 1000 ? 548 : 314) - 24);   // beside the controls: never wider than the room left
    wrap.style.setProperty("--fit-w", fw + "px");
    wrap.classList.toggle("bleed", !side && innerWidth <= 520 && fw >= innerWidth + 5);
  }
  addEventListener("resize", () => { fitBoard(); drawWall(); });

  /* ---------- the win show ---------- */
  // One build to one finale, times in seconds. Same length at every size and difficulty. (The names are the sound's
  // cue points: spin = the cake steps forward, tilt = the glow, dots = the toppings, light = three sparkles,
  // dome = the icing sugar falling, glide = the glow swells, name and box = the last sparkles.)
  const T = { away: 0.45, spin0: 0.35, spin1: 1.95, tilt0: 1.95, tilt1: 2.85, dots0: 2.9, dots1: 4.2, rise0: 4.25, rise1: 4.7, light: [4.8, 5.1, 5.4],
    dome0: 5.65, dome1: 6.35, glide0: 6.5, glide1: 7.9, name0: 8.0, box0: 8.3, end: 9.2 };
  const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const popc = (x) => { x = Math.max(0, Math.min(1, x)); return x <= 0 ? 0 : x < 0.6 ? (x / 0.6) * 1.18 : 1.18 - 0.18 * ((x - 0.6) / 0.4); };
  function record() {
    game.solved = true;
    const s = store.stats[game.key] || (store.stats[game.key] = { solved: 0 });
    s.solved++;
    game.t = clock.stop();
    const was = store.bestTimes[game.key];
    game.prevBest = was || null;
    if (game.t > 0 && !(was <= game.t)) store.bestTimes[game.key] = game.t;
    clock.best = store.bestTimes[game.key] || null;
    delete store.prev[game.key];
    if (!store.cakes.includes(P().fl)) store.cakes.push(P().fl);   // this flavour's cake joins the museum café's cabinet
    persist(); updateStatus();
  }
  function stopShow() {
    if (!show) return;
    snapDrop();
    cancelAnimationFrame(show.raf); show.timers.forEach(clearTimeout);
    document.removeEventListener("pointerdown", show.skip, true);
    document.removeEventListener("keydown", show.skip, true);
    if (show.chip) show.chip.remove();
    show = null;
    syncButtons();
  }
  function swallowNextClick() {
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener("click", eat, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.removeEventListener("click", eat, true), 600);
  }
  // every piece of the show is made once, then each frame only moves it (a fixed pool)
  let S = null;
  const SPARKS = [[52, 10, 9, 0], [338, 48, 7, 0], [36, 158, 6, 1], [356, 178, 10, 0], [112, -8, 5, 1]];
  function buildStage() {
    const p = P(), F = ART.flav(p), kk = k(), g = G.show, sc = kk / (WIN_K[p.size] || 1.2);
    g.innerHTML = ""; G.tops.innerHTML = "";
    drawCake();
    S = {};
    // the toppings, back to front, each in its own spot round the back of the top
    const spots = ART.toppingSpots(p, F.tops.length);
    S.tops = F.tops.map((spec, i) => ({ spec, i, x: spots[i][0] * kk, y: spots[i][1] * kk * SQ })).sort((a, b) => a.y - b.y).map((o) => {
      const w = el("g", { visibility: "hidden" }, G.tops), inner = el("g", {}, w);
      inner.innerHTML = ART.topping(o.spec);
      return Object.assign(o, { w, inner, sc });
    });
    S.order = S.tops.slice().sort((a, b) => a.i - b.i);
    const cream = ART.flav(p).P.pipe, gold = ART.shop().sparkle || ART.shop().accent;
    S.sparks = SPARKS.map(([x, y, r, c]) => { const w = el("g", { visibility: "hidden" }, g); w.innerHTML = ART.sparkle(r, c ? "#f6efe3" : gold); return { x, y: WIN_CY + y - 46, w }; });
    S.cream = cream;
  }
  // Snapshot and grow: the stage (a busy SVG of patterns, clips and lace) would be re-rasterised every frame of the grow, which
  // is choppy on phones. So the cake is drawn ONCE into a canvas at its final size and only that canvas is moved and scaled
  // (a GPU-composited CSS transform). If anything goes wrong or it isn't ready in time, the old vector path runs.
  let SNAP = null;
  function snapDrop() {
    if (SNAP) { SNAP.dead = true; if (SNAP.lay) SNAP.lay.remove(); }
    SNAP = null;
    if (G.stage) G.stage.removeAttribute("visibility");
  }
  function snapPrepare() {
    snapDrop();
    try {
      const p = P(), kk = k(), fs = (WIN_K[p.size] || 1.2) / kk;
      const r = board.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      if (!(r.width > 0) || !window.XMLSerializer || !window.Blob || !window.URL || !URL.createObjectURL) return;
      const bb = G.cake.getBBox(), pad = 6, x = bb.x - pad, y = bb.y - pad, w = bb.width + 2 * pad, h = bb.height + 2 * pad;
      if (!(w > 0 && h > 0)) return;
      const ppu = r.width / W;
      let dpr = Math.min(3, window.devicePixelRatio || 1);
      const cssW = w * fs * ppu, cssH = h * fs * ppu;
      dpr = Math.min(dpr, 2600 / Math.max(cssW, cssH));
      const cw = Math.max(1, Math.round(cssW * dpr)), ch = Math.max(1, Math.round(cssH * dpr));
      const ser = new XMLSerializer();
      const xml = `<svg xmlns="${SVGNS}" viewBox="${f2(x)} ${f2(y)} ${f2(w)} ${f2(h)}" width="${cw}" height="${ch}">${ser.serializeToString(G.defs)}${ser.serializeToString(G.cake)}</svg>`
        // the lace and stand outlines are non-scaling strokes (a width in screen pixels): widen them to this canvas's pixels
        .replace(/<(?:circle|path|ellipse)\b[^>]*vector-effect="non-scaling-stroke"[^>]*>/g, (tag) => tag.replace(/stroke-width="([\d.]+)"/, (m, n) => `stroke-width="${f2(n * dpr)}"`));
      const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
      const lay = document.createElement("div");
      lay.style.cssText = `position:absolute;left:${r.left - wr.left}px;top:${r.top - wr.top}px;width:${r.width}px;height:${r.height}px;overflow:hidden;border-radius:13px;pointer-events:none;visibility:hidden`;
      const cv = document.createElement("canvas");
      cv.width = cw; cv.height = ch;
      cv.style.cssText = `position:absolute;left:0;top:0;width:${cssW}px;height:${cssH}px;transform-origin:0 0;will-change:transform`;
      lay.appendChild(cv); wrap.appendChild(lay);
      const sn = SNAP = { lay, cv, x, y, fs, ppu, bw: r.width, ready: false, on: false, dead: false };
      const img = new Image();
      img.onload = () => {
        try { if (!sn.dead) { cv.getContext("2d").drawImage(img, 0, 0, cw, ch); sn.ready = true; } } catch (e) { sn.dead = true; }
        URL.revokeObjectURL(url);
      };
      img.onerror = () => { sn.dead = true; URL.revokeObjectURL(url); };
      img.src = url;
    } catch (e) { SNAP = null; }
  }
  // true when the canvas is carrying the grow this frame (so the vector stage is left alone)
  function snapGrow(on, sc, cy) {
    const sn = SNAP;
    if (!sn || sn.dead || !sn.ready || Math.abs(board.getBoundingClientRect().width - sn.bw) > 1) on = false;
    if (!on) {
      if (sn && sn.on) { sn.on = false; sn.lay.style.visibility = "hidden"; G.stage.removeAttribute("visibility"); }
      return false;
    }
    if (!sn.on) { sn.on = true; sn.lay.style.visibility = "visible"; G.stage.setAttribute("visibility", "hidden"); }
    const m = sc / sn.fs;
    sn.cv.style.transform = `translate3d(${((CX + sn.x * sc) * sn.ppu).toFixed(2)}px,${((cy + sn.y * sc) * sn.ppu).toFixed(2)}px,0) scale(${m.toFixed(4)})`;
    return true;
  }
  function render(t) {
    const p = P(), kk = k(), wk = WIN_K[p.size] || 1.2;
    // the order card is unclipped and lifted away, then the cake steps forward on its stand
    G.order.setAttribute("transform", orderAt(ease(t / T.away)));
    const g = ease((t - T.spin0) / (T.tilt1 - T.spin0)), sc = lerp(1, wk / kk, g);
    const cyy = lerp(CY, WIN_CY, g);
    if (!snapGrow(t > T.spin0 && t < T.tilt1, sc, cyy)) G.stage.setAttribute("transform", `translate(${CX} ${f2(cyy)}) scale(${f2(sc)})`);
    // a warm glow rises behind it, and swells a little near the end
    const gl = ease((t - T.tilt0) / (T.tilt1 - T.tilt0)), sw = 1 + 0.05 * ease((t - T.glide0) / (T.glide1 - T.glide0));
    G.glow.setAttribute("visibility", gl > 0 ? "visible" : "hidden");
    G.glow.setAttribute("rx", f2(190 * gl * sw)); G.glow.setAttribute("ry", f2(140 * gl * sw));
    // the toppings land one at a time, dropping in with a little pop
    const n = S.order.length;
    S.order.forEach((o, i) => {
      const t0 = T.dots0 + (i / n) * (T.dots1 - T.dots0 - 0.2), pp = popc((t - t0) / 0.26), drop = 1 - ease((t - t0) / 0.2);
      o.w.setAttribute("visibility", pp > 0 ? "visible" : "hidden");
      o.w.setAttribute("transform", `translate(${f2(o.x)} ${f2(o.y - 34 * drop)})`);
      o.inner.setAttribute("transform", `scale(${f2(o.sc * pp)})`);
    });
    // three sparkles, then the last two with the closing chord
    const at = [T.light[0], T.light[1], T.light[2], T.name0, T.box0];
    S.sparks.forEach((sp, i) => { const pp = popc((t - at[i]) / 0.3); sp.w.setAttribute("visibility", pp > 0 ? "visible" : "hidden"); sp.w.setAttribute("transform", `translate(${sp.x} ${f2(sp.y)}) scale(${f2(pp)})`); });
  }
  function finishedLook() {
    stopShow(); buildStage(); render(T.end + 1); showCard();
  }
  function showCard() {
    const p = P();
    $("dock").hidden = true; $("served").hidden = false;
    $("served-title").textContent = p.name;
    $("served-line").textContent = `${p.ans.length} layers · ${DIFF_NAME[p.diff]} · ${HOUSE_CLOCK.fmt(game.t)}${game.hints ? ` · ${game.hints} ${game.hints === 1 ? "hint" : "hints"}` : ""}`;
    HOUSE_CLOCK.bestLine($("served-best"), game.t, game.prevBest);
    cardAt = performance.now(); tip(""); fitBoard();
  }
  let cardAt = 0;
  function admire() { $("served").hidden = true; tip("Tap the cake to see the card again.", 2600); fitBoard(); }
  function win() {
    stopShow(); Sfx.stopWin(); tip("");
    const toCard = () => { stopShow(); if (game && game.solved) { render(T.end + 1); showCard(); Sfx.chime(); $("next-btn").focus({ preventScroll: true }); } };
    buildStage();
    const LEAD = 0.55;   // the last layer settles first
    if (reduceMotion()) { render(T.end + 1); setTimeout(toCard, 700); return; }
    render(-LEAD);
    snapPrepare();
    Sfx.win(Object.assign({ lead: LEAD, n: S.order.length }, T));
    const t0 = performance.now(), timers = [];
    const frame = () => { const t = (performance.now() - t0) / 1000 - LEAD; render(t); if (t >= T.end) { toCard(); return; } show.raf = requestAnimationFrame(frame); };
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    timers.push(setTimeout(() => { chip.hidden = false; }, GRACE));
    const finish = () => { Sfx.stopWin(); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) { if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); } return; }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, skip, finish, chip, raf: requestAnimationFrame(frame) };
    syncButtons();
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  // after the show: a tap on the window brings the card back; a tap around the card closes it (as Admire it)
  board.addEventListener("click", () => { if (game && game.solved && !show && $("served").hidden) { showCard(); Sfx.tap(); } });
  document.addEventListener("click", (ev) => {
    if ($("served").hidden || show || performance.now() - cardAt < 400) return;
    if (ev.target.closest("#served, button, a, input, select, label, dialog, .modal, #board-wrap")) return;
    admire();
  });

  /* ---------- how to play ---------- */
  function howPicture() {
    const demo = { fl: "berry", cake: "round", base: 0, st: [{ k: "rosette", r: 76, n: 6, c: 3, rot: 30 }, { k: "lace", r: 58, n: 12, holes: true, c: 0 }, { k: "ruffles", r: 0, n: 1, rr: 26, c: 1 }] };
    const card = (i, x) => `<g transform="translate(${x} 22)"><rect width="56" height="66" rx="8" fill="#f8f1e4" stroke="${OL}" stroke-width="2.4"/><g transform="translate(28 33) scale(0.24)">${ART.layer(ICING.geom(demo.st[i]), ART.colOf(demo, demo.st[i]))}</g><circle cx="52" cy="4" r="10" fill="#fffaf3" stroke="${OL}" stroke-width="2.2"/><text x="52" y="8.5" text-anchor="middle" font-weight="700" font-size="12" fill="#5a4636">${i + 1}</text></g>`;
    return `<svg viewBox="0 0 300 140" aria-hidden="true"><rect width="300" height="140" rx="12" fill="#ece4d6"/>${card(0, 10)}${card(1, 72)}${card(2, 134)}` +
      `<path d="M198 62h18" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path d="M212 54l8 8-8 8" fill="none" stroke="${OL}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<g transform="translate(260 70) scale(0.36)">${ART.cakeTop(demo, [0, 1, 2])}</g></svg>`;
  }
  $("how-pic").innerHTML = howPicture();
  function openHow() { if (show) show.finish(); $("how-modal").hidden = false; $("how-modal").querySelector(".card").scrollTop = 0; $("how-close").focus({ preventScroll: true }); }
  function closeHow() { $("how-modal").hidden = true; }
  $("how-btn").onclick = openHow;
  $("how-modal").addEventListener("click", () => { $("how-modal").hidden = true; });   // a tap anywhere closes it
  HOUSE_CLOCK.mountSwitch($("how-sws"));   // "Show the clock", one switch for the whole arcade

  /* ---------- buttons ---------- */
  $("undo-btn").onclick = undo;
  $("restart-btn").onclick = restart;
  $("hint-btn").onclick = hint;
  $("admire-btn").onclick = admire;
  function syncSound() {
    Sfx.setEnabled(store.sound);
    const b = $("sound-btn");
    b.setAttribute("aria-pressed", String(store.sound)); b.setAttribute("aria-label", store.sound ? "Sound on" : "Sound off"); b.title = store.sound ? "Sound on" : "Sound off";
  }
  $("sound-btn").onclick = () => { store.sound = !store.sound; saveStore(); syncSound(); if (store.sound) Sfx.tap(); };
  syncSound();
  // New and Next act straight away; Undo brings back a cake that had layers on it
  function goNew() {
    if (busy) return;
    if (game && !game.solved && game.layers.length) store.prev[game.key] = JSON.parse(JSON.stringify(game)); else if (game) delete store.prev[game.key];
    delete store.games[keyOf()]; newGame();
  }
  $("new-btn").onclick = goNew;
  $("next-btn").onclick = goNew;
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (!$("how-modal").hidden) closeHow();
      else if (!$("cake-modal").hidden) closeCake();
      else if (!$("peek").hidden) $("peek").hidden = true;
      return;
    }
    if (modalOpen()) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
  });
  function openCake() { if (show) show.finish(); $("cake-modal").hidden = false; $("cake-done").focus({ preventScroll: true }); }
  function closeCake() { $("cake-modal").hidden = true; }
  $("cake-btn").onclick = openCake;
  $("cake-done").onclick = closeCake;
  $("cake-modal").addEventListener("click", (ev) => { if (ev.target === $("cake-modal")) closeCake(); });
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  function syncPickers() {
    $("cake-size").textContent = SIZE_NAME[store.size];
    $("cake-diff").textContent = DIFF_NAME[store.diff];
    document.querySelectorAll("#size-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.size === store.size)));
    document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff)));
  }
  function switchTo(change) { persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); fitBoard(); }
  document.querySelectorAll("#size-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.size !== store.size || !game) switchTo({ size: b.dataset.size }); }; });
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => persist());

  /* ---------- the patisserie wall ---------- */
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = ART.backdrop(w, h);
  }
  // the shop's own page colours (buttons, tray, wall) come from the swappable shop palette
  Object.entries(ART.shop().css || {}).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
  drawWall();
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBoard);

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.games = {}; store.next = {}; store.prev = {};
    if (SIZE_NAME[Q.get("size")]) store.size = Q.get("size");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = ICING.make(store.size, store.diff, +(Q.get("seed") || 4242), Q.get("fl"));
    const g = freshGame(p);
    if (DEMO === "mid") g.layers = p.ans.slice(0, Math.ceil(p.ans.length / 2));
    else if (DEMO === "near") g.layers = p.ans.slice(0, p.ans.length - 1);
    else if (DEMO === "wrong") g.layers = p.ans.slice().reverse().slice(0, p.ans.length);
    startGame(g);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }
  fitBoard();

  // test hooks (the smoke robot, the checker and the console)
  window.__icing = {
    get game() { return game; }, store, tapStencil, lift, swap, undo, hint, restart, matches, render: (t) => { buildStage(); render(t); },
    // press every layer but the last at once, then the last one for real, so the show plays as it does in a game
    demoWin() {
      if (!game || game.solved || busy) return 0;
      game.layers = P().ans.slice(0, -1); drawCake(); drawLayers(); syncTray();
      tapStencil(P().ans[P().ans.length - 1]);
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
