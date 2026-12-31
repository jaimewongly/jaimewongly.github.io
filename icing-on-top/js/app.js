/* Icing on Top: the counter, the stencils (tap to dust), the layers row (tap to lift, drag to swap), saving, hints
 * and the win show (the cake spins on its turntable, tilts to a 3/4 view on its gold stand, piping goes round the rim,
 * three candles light, the glass dome lowers, and the cake glides into the Pudding & Co. window with its name card and
 * a gold-foil box). */
(function () {
  "use strict";
  const STORE = "icing-on-top-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board"), wrap = $("board-wrap");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" }, SIZE_NAME = { petite: "Petite", grand: "Grand" };
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  const W = 390, H = 350, CX = 195, CY = 168, PLATE = 146;
  const SCALE = { petite: 1.0, grand: 1.16 };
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
  }
  const keyOf = () => `${store.size}-${store.diff}`;
  const newSeed = () => (Math.random() * 2 ** 32) >>> 0;

  /* ---------- game state ---------- */
  let game = null, M = null, target = null, show = null, busy = false;
  const P = () => game.puzzle;
  const k = () => SCALE[P().size] || 1;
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
  const ORDER_AT = [4, 232];
  let G = {};
  function buildBoard() {
    board.innerHTML = "";
    G = {};
    G.counter = el("g", { id: "g-counter" }, board);
    G.counter.innerHTML = ART.counter(W, H) + `<g transform="translate(${CX} ${CY + 7})"><ellipse rx="${PLATE}" ry="${PLATE}" fill="${ART.C.goldD}"/></g><g transform="translate(${CX} ${CY})">${ART.plateTop(PLATE, PLATE)}</g>`;
    G.cake = el("g", { id: "g-cake", transform: `translate(${CX} ${CY}) scale(${k()})` }, board);
    G.order = el("g", { id: "g-order", transform: `translate(${ORDER_AT[0]} ${ORDER_AT[1]}) rotate(-5 48 56)`, role: "button", "aria-label": "The order card: tap to see it up close" }, board);
    G.order.innerHTML = ART.orderCard(P(), P().ans);
    G.sugar = el("g", { id: "g-sugar" }, board);
    G.grains = Array.from({ length: 12 }, () => el("circle", { r: 2.8, cx: 0, cy: 0, fill: "#fff", stroke: OL, "stroke-width": 1.2, opacity: 0 }, G.sugar));
    G.show = el("g", { id: "g-show" }, board);
    G.order.addEventListener("click", () => { if (!show && !game.solved) openPeek(); });
    drawCake();
  }
  function drawCake(fresh) {
    G.cake.innerHTML = ART.cakeTop(P(), game.layers);
    if (fresh != null) { const n = G.cake.querySelector(`.lay[data-n="${fresh}"]`); if (n) n.classList.add("lay-in"); }
  }
  // a quick sugar shimmer as the layer lands: a few grains of its sugar settle over where it goes (no tool over the cake)
  function dustAnim(s) {
    if (reduceMotion()) return;
    const box = M.st[s].box, bx = CX + ((box[0] + box[2]) / 2) * k(), by = CY + ((box[1] + box[3]) / 2) * k();
    const bw = Math.max(24, (box[2] - box[0]) * k() * 0.4), col = ART.colOf(P().st[s]);
    G.grains.forEach((c, i) => {
      const x = bx + ((((i * 37) % 11) - 5) / 5) * bw, y = by - 14 + ((i * 13) % 5) * 4;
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
  const pics = {};
  const pic = (s) => pics[s] || (pics[s] = ART.cardPic(P(), s, M.st[s].box));
  const stencilName = (s) => `${ICING.COLOURS[P().st[s].c].word.toLowerCase()} ${ICING.MOTIF[P().st[s].k].toLowerCase()}`;
  function drawTray() {
    for (const kk in pics) delete pics[kk];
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
    for (let i = 0; i < n; i++) s += i < L.length ? `<button class="lchip${i === fresh ? " fresh" : ""}" data-n="${i}" aria-label="Layer ${i + 1}, ${stencilName(L[i])}: tap to lift it, or drag it onto another layer to swap">${pic(L[i])}<span class="num">${i + 1}</span></button>` : `<span class="lslot">${i + 1}</span>`;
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
    if (ghost) { G.cake.querySelector("g[clip-path]").appendChild(ghost); setTimeout(() => ghost.remove(), 320); }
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
  // One build to one finale, times in seconds. Same length at every size and difficulty.
  const T = { away: 0.45, spin0: 0.35, spin1: 1.95, tilt0: 1.95, tilt1: 2.85, dots0: 2.9, dots1: 4.2, rise0: 4.25, rise1: 4.7, light: [4.8, 5.1, 5.4],
    dome0: 5.65, dome1: 6.35, glide0: 6.5, glide1: 7.9, name0: 8.0, box0: 8.3, end: 9.2 };
  const Q46 = 0.46, SHELF = 300, S_END = 0.64, SIDE = 24, PED = 118, NDOTS = 26;
  const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const popc = (x) => { x = Math.max(0, Math.min(1, x)); return x <= 0 ? 0 : x < 0.6 ? (x / 0.6) * 1.18 : 1.18 - 0.18 * ((x - 0.6) / 0.4); };
  // where the cake ends in the window: its gold foot stands on the marble shelf
  function endY() { const kk = k(), h = S_END * kk * SIDE, thk = 7 * S_END, foot = PED * S_END + 46 * S_END * Q46; return SHELF + 6 - (h + thk + foot); }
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
    persist(); updateStatus();
  }
  function stopShow() {
    if (!show) return;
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
  function buildStage() {
    const p = P(), kk = k(), b = ART.base(p), g = G.show;
    g.innerHTML = "";
    S = {};
    S.shop = el("g", {}, g); S.shop.innerHTML = ART.shop(W, H, SHELF);
    S.ped = el("g", { class: "nss" }, g); S.ped.innerHTML = ART.pedestal(PED, Q46, 1);
    S.plateSide = el("ellipse", { rx: 100, ry: 100, fill: ART.C.goldD, stroke: OL, "stroke-width": 2.6, class: "nss" }, g);
    S.plate = el("g", { class: "nss" }, g); S.plate.innerHTML = ART.plateTop(100, 100);
    const outer = ART.outline(p);
    S.sideInk = el("g", { class: "nss" }, g); S.sideFill = el("g", {}, g);
    S.copies = [];
    for (let j = 0; j < 10; j++) S.copies.push([el("path", { d: outer, fill: OL, stroke: OL, "stroke-width": 6, "stroke-linejoin": "round" }, S.sideInk), el("path", { d: outer, fill: p.cake === "tart" ? ART.C.pastry : b.side }, S.sideFill)]);
    S.top = el("g", {}, g); S.top.innerHTML = ART.cakeTop(p, p.ans);
    const rim = ICING.cakeGeom(p.cake).rim(NDOTS), light = parseInt(b.c.slice(1, 3), 16) > 200;
    S.dots = rim.map(([x, y]) => [x, y, el("circle", { r: 0, fill: light ? ART.C.piping.light : ART.C.piping.dark, stroke: OL, "stroke-width": 1.8 }, g)]);
    S.candles = [[-40, 12], [0, -14], [40, 12]].map(([x, y], i) => {
      const w = el("g", {}, g), stick = el("g", {}, w), fl = el("g", {}, w);
      stick.innerHTML = ART.candle(ART.C.candles[i]); fl.innerHTML = ART.flame();
      return { x, y, w, stick, fl };
    });
    S.dome = el("g", {}, g); S.domeIn = el("g", {}, S.dome);
    const drx = kk * 100 * 1.14; S.domeIn.innerHTML = ART.dome(drx, drx * Q46, 128);
    S.name = el("g", {}, g); S.nameIn = el("g", {}, S.name); S.nameIn.innerHTML = ART.nameCard(p.name);
    S.box = el("g", {}, g); S.boxIn = el("g", {}, S.box); S.boxIn.innerHTML = ART.foilBox();
    S.cyEnd = endY();
  }
  function render(t) {
    const kk = k(), u = ease((t - T.tilt0) / (T.tilt1 - T.tilt0)), gl = ease((t - T.glide0) / (T.glide1 - T.glide0));
    const sc = lerp(1, S_END, gl), cy = lerp(CY, S.cyEnd, gl), q = 1 - (1 - Q46) * u, th = 360 * ease((t - T.spin0) / (T.spin1 - T.spin0));
    const h = sc * kk * SIDE * u, prx = sc * lerp(PLATE, kk * 100 * 1.24, u), thk = 7 * sc * u, plateY = cy + h;
    // the play pieces step aside, then the counter slides away as the shop front comes down
    const aw = ease(t / T.away);
    G.order.setAttribute("transform", `translate(${f2(ORDER_AT[0] - 160 * aw)} ${f2(ORDER_AT[1] + 60 * aw)}) rotate(-5 48 56)`);
    G.cake.setAttribute("visibility", "hidden");
    G.counter.setAttribute("transform", `translate(0 ${f2((H + 30) * gl)})`);
    G.counter.querySelectorAll(":scope > g").forEach((n) => n.setAttribute("visibility", "hidden"));
    S.shop.setAttribute("transform", `translate(0 ${f2(-(H + 30) * (1 - gl))})`);
    // the gold stand, all at the cake's own tilt: the stem and foot grow below the plate as it tips
    S.ped.setAttribute("transform", `translate(${CX} ${f2(plateY + thk)}) scale(${f2(sc)} ${f2(sc * u)})`);
    S.ped.setAttribute("visibility", u > 0.02 ? "visible" : "hidden");
    S.plateSide.setAttribute("transform", `translate(${CX} ${f2(plateY + (u > 0.02 ? thk : 7))}) scale(${f2(prx / 100)} ${f2(prx * q / 100)})`);
    S.plate.setAttribute("transform", `translate(${CX} ${f2(plateY)}) scale(${f2(prx / 100)} ${f2(prx * q / 100)})`);
    // the cake's side wall: copies of its outline, stepped down
    S.copies.forEach(([a, b], j) => { const tr = `translate(${CX} ${f2(cy + (h * j) / 9)}) scale(${f2(sc * kk)} ${f2(sc * kk * q)})`; a.setAttribute("transform", tr); b.setAttribute("transform", tr); });
    S.sideInk.setAttribute("visibility", u > 0.02 ? "visible" : "hidden"); S.sideFill.setAttribute("visibility", u > 0.02 ? "visible" : "hidden");
    S.top.setAttribute("transform", `translate(${CX} ${f2(cy)}) scale(${f2(sc * kk)} ${f2(sc * kk * q)}) rotate(${f2(th)})`);
    // piping round the rim, one dot at a time
    const n = S.dots.length;
    S.dots.forEach(([x, y, c], i) => {
      const t0 = T.dots0 + (i / n) * (T.dots1 - T.dots0 - 0.2), pp = popc((t - t0) / 0.22);
      c.setAttribute("cx", f2(CX + x * sc * kk)); c.setAttribute("cy", f2(cy + y * sc * kk * q)); c.setAttribute("r", f2(4.6 * sc * pp));
    });
    // three candles rise, then light left to right
    const rise = ease((t - T.rise0) / (T.rise1 - T.rise0));
    S.candles.forEach((c, i) => {
      c.w.setAttribute("transform", `translate(${f2(CX + c.x * sc * kk)} ${f2(cy + c.y * sc * kk * q)}) scale(${f2(sc)})`);
      c.w.setAttribute("visibility", rise > 0 ? "visible" : "hidden");
      c.stick.setAttribute("transform", `scale(1 ${f2(rise)})`);
      const fp = popc((t - T.light[i]) / 0.3);
      c.fl.setAttribute("transform", `translate(0 -35) scale(${f2(fp)}) translate(0 35)`);
      c.fl.setAttribute("visibility", fp > 0 ? "visible" : "hidden");
    });
    // the glass dome lowers onto the plate
    const dd = ease((t - T.dome0) / (T.dome1 - T.dome0));
    S.dome.setAttribute("transform", `translate(${CX} ${f2(plateY)}) scale(${f2(sc)})`);
    S.domeIn.setAttribute("transform", `translate(0 ${f2(-320 * (1 - dd))})`);
    S.dome.setAttribute("visibility", t >= T.dome0 ? "visible" : "hidden");
    // the name card and the gold-foil box on the shelf
    const np = popc((t - T.name0) / 0.35), bp = popc((t - T.box0) / 0.35);
    S.name.setAttribute("transform", `translate(98 ${SHELF + 24})`); S.nameIn.setAttribute("transform", `scale(${f2(np)})`);
    S.box.setAttribute("transform", `translate(304 ${SHELF + 34})`); S.boxIn.setAttribute("transform", `scale(${f2(bp)})`);
    S.name.setAttribute("visibility", np > 0 ? "visible" : "hidden"); S.box.setAttribute("visibility", bp > 0 ? "visible" : "hidden");
  }
  function finishedLook() {
    stopShow(); buildStage(); render(T.end + 1); showCard();
  }
  function showCard() {
    const p = P();
    $("dock").hidden = true; $("served").hidden = false;
    $("served-title").textContent = p.name;
    $("served-line").textContent = `${p.ans.length} layers · ${HOUSE_CLOCK.fmt(game.t)}${game.hints ? ` · ${game.hints} ${game.hints === 1 ? "hint" : "hints"}` : ""}`;
    HOUSE_CLOCK.bestLine($("served-best"), game.t, game.prevBest);
    cardAt = performance.now(); tip(""); fitBoard();
  }
  let cardAt = 0;
  function admire() { $("served").hidden = true; tip("Tap the window to see the card again.", 2600); fitBoard(); }
  function win() {
    stopShow(); Sfx.stopWin(); tip("");
    const toCard = () => { stopShow(); if (game && game.solved) { render(T.end + 1); showCard(); Sfx.chime(); $("next-btn").focus({ preventScroll: true }); } };
    buildStage();
    const LEAD = 0.55;   // the last layer settles first
    if (reduceMotion()) { render(T.end + 1); setTimeout(toCard, 700); return; }
    render(-LEAD);
    Sfx.win(Object.assign({ lead: LEAD, n: S.dots.length }, T));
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
    const demo = { cake: "round", base: 1, st: [{ k: "rosette", r: 76, n: 6, c: 2, rot: 30 }, { k: "lace", r: 58, n: 12, holes: true, c: 3 }, { k: "flower", r: 34, n: 5, c: 5 }] };
    const card = (i, x) => `<g transform="translate(${x} 22)"><rect width="56" height="66" rx="8" fill="#fffaf3" stroke="#d9a84a" stroke-width="3"/><g transform="translate(28 33) scale(0.24)">${ART.layer(ICING.geom(demo.st[i]), ART.colOf(demo.st[i]))}</g><circle cx="52" cy="4" r="10" fill="#fffaf3" stroke="${OL}" stroke-width="2.2"/><text x="52" y="8.5" text-anchor="middle" font-weight="700" font-size="12" fill="#5a4636">${i + 1}</text></g>`;
    return `<svg viewBox="0 0 300 140" aria-hidden="true"><rect width="300" height="140" rx="12" fill="#efe9e2"/>${card(0, 10)}${card(1, 72)}${card(2, 134)}` +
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
  drawWall();
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBoard);

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.games = {}; store.next = {}; store.prev = {};
    if (SIZE_NAME[Q.get("size")]) store.size = Q.get("size");
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = ICING.make(store.size, store.diff, +(Q.get("seed") || 4242));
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
