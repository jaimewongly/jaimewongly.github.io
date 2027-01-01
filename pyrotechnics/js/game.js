/* Pyrotechnics: the game. Rules and puzzles are in gen.js, every drawing is in art.js, sounds in sound.js.
 * Nothing goes off while you place shells: the board only PREVIEWS (tinted squares for the shell you are placing,
 * faint dots for the others, gold outlines on the mortars the chain would reach). The show plays once, when the
 * whole chain works.
 * Test switches: ?nohelp  ?seed=N  ?size=small|big  ?diff=easy|medium|hard  ?demo=mid  ?demo=win   and window.__pyro.
 */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const C = window.CHAIN, A = window.ART, SND = window.SND;
  const Q = new URLSearchParams(location.search);
  const PFX = "pyrotechnics-", OLD = "chain-reaction-";
  // the game used to be called Chain Reaction: carry its saves over once
  try { ["save", "pick", "best", "opts", "seen"].forEach((k) => { const v = localStorage.getItem(OLD + k); if (v != null && localStorage.getItem(PFX + k) == null) localStorage.setItem(PFX + k, v); }); } catch (e) { /* private mode */ }
  const store = {
    get(k, d) { try { const v = localStorage.getItem(PFX + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del(k) { try { localStorage.removeItem(PFX + k); } catch (e) { /* ignore */ } },
  };
  const DIFFS = ["easy", "medium", "hard"], SIZES = ["small", "big"];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  // ---------------- state ----------------
  let pick = store.get("pick", { size: "big", diff: "easy" });
  if (SIZES.includes(Q.get("size"))) pick.size = Q.get("size");
  if (DIFFS.includes(Q.get("diff"))) pick.diff = Q.get("diff");
  let puz = null, placed = [], hist = [], sel = 0, focus = -1, ghost = null, hintFlag = -1;
  let seedMode = false, busy = true, won = false, admiring = false, show = null, geo = null, townTop = 0, cardAt = 0, noteTimer = 0, hintTimer = 0;
  const clock = HOUSE_CLOCK.make({ el: $("clock"), variant: () => pick.size + " " + pick.diff });
  const bestKey = () => pick.size + "-" + pick.diff;
  const bests = () => store.get("best", {});

  // a short message (hint results) in a pill under the header; there is no standing tip line
  function note(text, ms) {
    clearTimeout(noteTimer);
    const el = $("toast");
    if (!text) { el.classList.remove("show"); return; }
    el.textContent = text; el.classList.add("show"); noteTimer = setTimeout(() => el.classList.remove("show"), ms || 3200);
  }

  // ---------------- puzzle making (off the main thread) ----------------
  // Medium and Hard boards are only kept when the reasoning solver can finish them, so making one can take a while
  // (Big Hard most of all). So the NEXT board, same size and difficulty, is made in the worker while you play this one;
  // pressing New then shows it at once. "Lighting the fuses..." only shows when nothing is ready yet.
  let worker = null, wid = 0, next = null, genTok = 0; const waiting = {};
  const keyOf = (size, diff) => size + "-" + diff;
  const syncMake = (size, diff, seed) => { const p = C.make(size, diff, seed); return { puz: C.pack(p), stats: p.stats }; };
  function spawn() {
    worker = new Worker("js/worker.js?v=20270101pyro");
    worker.onmessage = (e) => { const r = waiting[e.data.id]; delete waiting[e.data.id]; if (r) r(e.data); };
    worker.onerror = () => { worker = null; Object.keys(waiting).forEach((k) => { const r = waiting[k], j = jobs[k]; delete waiting[k]; if (r && j) r(syncMake(j.size, j.diff, j.seed)); }); };
  }
  const jobs = {};
  function request(size, diff, seed) {
    return new Promise((resolve) => {
      try {
        if (!worker) spawn();
        const id = ++wid; waiting[id] = resolve; jobs[id] = { size, diff, seed }; worker.postMessage({ id, size, diff, seed });
      } catch (e) { worker = null; resolve(syncMake(size, diff, seed)); }
    });
  }
  function dropPrefetch() { if (next) { next = null; if (worker) { worker.terminate(); worker = null; Object.keys(waiting).forEach((k) => delete waiting[k]); } } }
  function prefetch() {
    if (typeof Worker === "undefined" || seedMode || !puz) return;
    const key = keyOf(pick.size, pick.diff);
    if (next && next.key === key) return;
    dropPrefetch();
    const n = next = { key, done: false };
    n.promise = request(pick.size, pick.diff, null).then((r) => { n.done = true; return r; });
  }
  const showLoading = () => { $("loading").hidden = false; $("board").style.visibility = "hidden"; };
  async function getPuzzle(seed) {
    const key = keyOf(pick.size, pick.diff);
    if (seed == null && next && next.key === key) { const n = next; next = null; if (!n.done) showLoading(); return n.promise; }
    dropPrefetch(); showLoading();
    return request(pick.size, pick.diff, seed);
  }

  // ---------------- layout and drawing ----------------
  // The board is drawn in reference units (one square = 42); the context is scaled so 42 units = one square on screen.
  const bctx = $("board").getContext("2d"), fctx = $("fx").getContext("2d");
  const dprOf = () => Math.min(3, window.devicePixelRatio || 1);
  function sizeCanvas(cv, w, h) { const d = dprOf(); cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + "px"; cv.style.height = h + "px"; return d; }
  let lastSt = null;
  function drawBackdrop() {
    const cv = $("bg"), W = innerWidth, H = innerHeight, d = sizeCanvas(cv, W, H), c = cv.getContext("2d");
    document.documentElement.style.setProperty("--town", Math.round(A.townGap(W, H)) + "px");
    c.setTransform(d, 0, 0, d, 0, 0); townTop = A.backdrop(c, W, H, d, () => { const c2 = $("bg").getContext("2d"); c2.setTransform(d, 0, 0, d, 0, 0); townTop = A.backdrop(c2, W, H, d); });
    const fx = $("fx"); fx.width = Math.round(W * d); fx.height = Math.round(H * d); fx.style.width = "100%"; fx.style.height = "100%";
  }
  function layout() {
    drawBackdrop();
    if (!puz) return;
    const st = $("stage"), sw = st.clientWidth, sh = st.clientHeight, bs = A.boardSize(puz.w, puz.h);
    const k = Math.max(0.3, Math.min(sw / bs.w, sh / bs.h, 1.6)), d = dprOf();
    $("board").width = Math.round(bs.w * k * d); $("board").height = Math.round(bs.h * k * d); $("board").style.width = bs.w * k + "px"; $("board").style.height = bs.h * k + "px";
    geo = { k, d, bs, flame: null, cs: 42 * k };
    A.setScale(k, d, () => draw(lastSt));
    draw(lastSt);
  }
  const mid = (m) => A.mid(puz.mortars[m][0], puz.mortars[m][1]);
  const cellCR = (ci) => [ci % puz.w, Math.floor(ci / puz.w)];
  const leftOf = (t) => puz.quota[t] - placed.filter((v) => v === t).length;
  const shellsLeft = () => placed.filter((v) => v < 0).length;

  // st: optional show state { fired: Set of mortar indexes that have gone off, all: true when the show is over }
  function draw(st) {
    lastSt = st || null;
    if (!puz || !geo) return;
    const c = bctx, { k, d, bs } = geo, n = puz.mortars.length;
    c.setTransform(d * k, 0, 0, d * k, 0, 0); c.clearRect(0, 0, bs.w, bs.h);
    A.frame(c, puz.w, puz.h);
    const asg = st ? puz.sol : placed, ch = C.chain(puz, asg);
    // the shell being placed (pressed) or just placed gets the strong tint; every shell shows its reach as dots
    const fs = ghost ? ghost : focus >= 0 && placed[focus] >= 0 && !st ? { m: focus, t: placed[focus] } : null;
    if (fs) puz.cells[fs.m][fs.t].forEach((ci) => { if (puz.at[ci] < 0) { const [q, r] = cellCR(ci); A.tint(c, q, r); } });
    if (!st) {
      const per = new Map();
      for (let m = 0; m < n; m++) if (placed[m] >= 0) puz.cells[m][placed[m]].forEach((ci) => { if (puz.at[ci] >= 0) return; const a = per.get(ci) || []; if (!a.includes(placed[m])) a.push(placed[m]); per.set(ci, a); });
      if (fs && fs.m !== undefined && ghost) puz.cells[fs.m][fs.t].forEach((ci) => { if (puz.at[ci] >= 0) return; const a = per.get(ci) || []; if (!a.includes(fs.t)) a.push(fs.t); per.set(ci, a); });
      per.forEach((kinds, ci) => { const [q, r] = cellCR(ci); A.dots(c, q, r, kinds); });
      // the chain so far: faint dotted links from each firing mortar to the mortars it reaches
      for (const m of ch.order) for (let j = 0; j < n; j++) if ((puz.lit[m][asg[m]] >> j & 1) && j !== m) { const a = mid(m), b = mid(j); A.link(c, a[0], a[1], b[0], b[1]); }
    }
    puz.block.forEach((ci) => { const [q, r] = cellCR(ci); A.cloud(c, q, r); });
    for (let m = 0; m < n; m++) {
      const [q, r] = puz.mortars[m], spent = st && (st.all || st.fired.has(m)), lit = st ? true : !!(ch.lit >> m & 1);
      A.mortar(c, q, r, st ? (spent ? -1 : puz.sol[m]) : placed[m], lit, m === puz.start);
      if (!st && hintFlag === m) A.hintRing(c, q, r);
      if (!st && dragHover === m) A.dropRing(c, q, r);
    }
    geo.flame = A.match(c, puz.w, puz.h, puz.mortars[puz.start][0], puz.mortars[puz.start][1]);
    if (st && st.all) { c.save(); c.globalCompositeOperation = "lighter"; puz.mortars.forEach(([q, r], m) => { const [x, y] = A.mid(q, r); FINALE.burst(c, { type: FINALE.TYPES[puz.sol[m]], x, y: y - 4, s: 0.3, seed: 11 + m }, 0.55); }); c.restore(); }
  }

  // ---------------- the tray and the strip ----------------
  function buildTray() {
    let h = '<i class="stud l"></i><i class="stud r"></i>';
    for (let t = 0; t < puz.ntypes; t++) h += `<button class="shell-btn" data-t="${t}" aria-pressed="false" aria-label="${A.TYPE_NAME[t]}"></button>`;
    $("tray").innerHTML = h;
  }
  function refresh() {
    if (!puz) return;
    if (sel >= 0 && leftOf(sel) <= 0) { const nx = [...Array(puz.ntypes).keys()].find((t) => leftOf(t) > 0); sel = nx === undefined ? -1 : nx; }
    $("tray").querySelectorAll(".shell-btn").forEach((b) => {
      const t = +b.dataset.t, l = leftOf(t);
      b.setAttribute("aria-pressed", String(t === sel)); b.disabled = l <= 0 && !won;
      const key = t + ":" + l + ":" + (t === sel); if (b.__k !== key) { b.__k = key; b.innerHTML = A.chipSvg(A.KINDS[t], l, l <= 0, t === sel); }
      b.setAttribute("aria-label", A.TYPE_NAME[t] + ", " + l + " left");
    });
    HOUSE_STATUS.chip($("left-chip"), [["Shells left", shellsLeft()]]);
    $("undo-btn").disabled = !hist.length || won; $("restart-btn").disabled = !placed.some((t) => t >= 0) || won; $("hint-btn").disabled = won || busy;
  }

  // ---------------- saving ----------------
  function save() { if (!puz || won) return; store.set("save", { pick, puz: C.pack(puz), placed, t: clock.sec }); store.set("pick", pick); }
  addEventListener("pagehide", save); document.addEventListener("visibilitychange", () => { document.documentElement.classList.toggle("tab-hidden", document.hidden); if (document.hidden) save(); });

  // ---------------- a new puzzle ----------------
  async function newPuzzle(opts) {
    busy = true; won = false; admiring = false; lastSt = null; endShow(true); $("win").hidden = true;
    store.set("pick", pick); store.del("save"); refresh();
    const seed = opts && opts.seed != null ? opts.seed : null, tok = ++genTok;
    const r = await getPuzzle(seed);
    if (tok !== genTok) return;   // another New came in while this one was being made
    setPuzzle(C.unpack(r.puz), null, 0); window.__pyro.stats = r.stats;
    if (opts && opts.demo === "mid") demoMid();
    if (opts && opts.demo === "win") demoWin();
  }
  function setPuzzle(p, placedIn, t) {
    lastSt = null; puz = p; placed = placedIn || new Array(p.mortars.length).fill(-1); hist = []; sel = 0; focus = -1; ghost = null; hintFlag = -1; won = false; admiring = false; busy = false;
    document.body.classList.remove("sky", "done"); $("fx").classList.remove("on");
    $("loading").hidden = true; $("board").style.visibility = "visible";
    buildTray();
    const b = bests()[bestKey()]; clock.reset(t || 0); clock.best = b == null ? null : b; clock.start(t || 0);
    layout(); refresh(); save(); prefetch();
  }

  // ---------------- playing ----------------
  function place(m, t, quiet) {
    hist.push({ m, from: placed[m], to: t }); placed[m] = t; focus = m; hintFlag = -1;
    if (!quiet) SND.place();
    refresh(); draw(); save(); checkWin();
  }
  function take(m) {
    const t = placed[m]; placed[m] = -1; hist.push({ m, from: t, to: -1 }); focus = -1; sel = t; SND.take();
    refresh(); draw(); save();
  }
  function undo() {
    if (won || busy || !hist.length) return;
    const e = hist.pop(); if (e.bulk) e.bulk.forEach((q) => { placed[q.m] = q.t; }); else placed[e.m] = e.from; focus = -1; hintFlag = -1; SND.take(); refresh(); draw(); save();
  }
  function restart() {
    if (won || busy || !hist.length) return;
    // straight away, no confirm: Undo brings every shell back
    const was = []; placed.forEach((t, m) => { if (t >= 0) was.push({ m, t }); });
    if (!was.length) return;
    placed.fill(-1); hist.push({ bulk: was }); focus = -1; hintFlag = -1; sel = 0; SND.take(); refresh(); draw(); save();
  }
  function mortarAtPoint(e) {
    const r = $("board").getBoundingClientRect(), x = (e.clientX - r.left) / geo.k - 12, y = (e.clientY - r.top) / geo.k - 12;
    const ix = Math.floor(x / 42), iy = Math.floor(y / 42);
    if (x < 0 || y < 0 || ix >= puz.w || iy >= puz.h) return -1;
    return puz.at[iy * puz.w + ix];
  }
  let downM = -2, dragHover = -1, drag = null, noClick = 0, downXY = null;
  $("board").addEventListener("pointerdown", (e) => {
    if (busy || won || show) { if (won && admiring && !show) showCard(); return; }
    downM = mortarAtPoint(e); downXY = [e.clientX, e.clientY];
    if (downM >= 0 && placed[downM] < 0 && sel >= 0 && leftOf(sel) > 0) { ghost = { m: downM, t: sel }; draw(); }
  });
  $("board").addEventListener("pointermove", (e) => {
    if (drag) return;
    if (downM >= 0 && placed[downM] >= 0 && downXY && Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) > 10) {   // pull a loaded shell out of its mortar
      const t = placed[downM]; take(downM); downM = -2; beginDrag(t, e); return;
    }
    if (!ghost) return;
    const m = mortarAtPoint(e);
    if (m >= 0 && placed[m] < 0 && m !== ghost.m) { ghost = { m, t: sel }; draw(); }
  });
  const endPress = (e, cancel) => {
    if (drag) return;
    if (busy || won || show || downM === -2) { ghost = null; downM = -2; return; }
    const m = mortarAtPoint(e), g = ghost; ghost = null;
    if (!cancel) {
      if (g && m === g.m && placed[m] < 0) { downM = -2; place(m, g.t); return; }
      if (m >= 0 && m === downM && placed[m] >= 0) { downM = -2; take(m); return; }
    }
    downM = -2; draw();
  };
  $("board").addEventListener("pointerup", (e) => endPress(e, false));
  $("board").addEventListener("pointercancel", (e) => endPress(e, true));

  // ---- drag a shell (from the tray, or out of a mortar) onto a mortar. The shell rides above the finger; the
  // mortar under it lights up with its spread preview; letting go on a mortar loads it, anywhere else cancels.
  const mortarAtXY = (x, y) => {
    const r = $("board").getBoundingClientRect(), bx = (x - r.left) / geo.k - 10, by = (y - r.top) / geo.k - 10, ix = Math.floor(bx / 42), iy = Math.floor(by / 42);
    if (bx < 0 || by < 0 || ix >= puz.w || iy >= puz.h) return -1;
    return puz.at[iy * puz.w + ix];
  };
  function beginDrag(t, e) {
    const el = document.createElement("div"); el.className = "drag-shell"; el.innerHTML = A.chipSvg(A.KINDS[t], null, false);
    document.body.appendChild(el);
    drag = { t, el, lift: e.pointerType === "mouse" ? 30 : 64, id: e.pointerId };
    sel = t; ghost = null; focus = -1; refresh(); moveDrag(e); SND.pick();
    addEventListener("pointermove", moveDrag); addEventListener("pointerup", endDrag); addEventListener("pointercancel", endDrag);
  }
  function moveDrag(e) {
    if (!drag) return;
    const x = e.clientX, y = e.clientY - drag.lift;
    drag.el.style.transform = `translate(${x - 39}px, ${y - 46}px)`;
    const m = mortarAtXY(x, y), ok = m >= 0;
    if (m !== dragHover) { dragHover = ok ? m : -1; ghost = ok ? { m, t: drag.t } : null; draw(); }
  }
  function endDrag(e) {
    if (!drag) return;
    removeEventListener("pointermove", moveDrag); removeEventListener("pointerup", endDrag); removeEventListener("pointercancel", endDrag);
    const d = drag, m = e.type === "pointercancel" ? -1 : mortarAtXY(e.clientX, e.clientY - d.lift);
    drag = null; d.el.remove(); dragHover = -1; ghost = null; downM = -2; noClick = performance.now();
    if (m >= 0 && !won && !busy && leftOf(d.t) > 0) place(m, d.t); else { refresh(); draw(); }
  }
  let trayDown = null;
  $("tray").addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".shell-btn"); if (!b || b.disabled || won || busy || show) return;
    trayDown = { t: +b.dataset.t, x: e.clientX, y: e.clientY };
  });
  addEventListener("pointermove", (e) => {
    if (trayDown && !drag && Math.hypot(e.clientX - trayDown.x, e.clientY - trayDown.y) > 8) { const t = trayDown.t; trayDown = null; if (leftOf(t) > 0) beginDrag(t, e); }
  });
  addEventListener("pointerup", () => { trayDown = null; }); addEventListener("pointercancel", () => { trayDown = null; });
  $("tray").addEventListener("click", (e) => { if (performance.now() - noClick < 400) return; const b = e.target.closest(".shell-btn"); if (!b || b.disabled || won) return; sel = +b.dataset.t; SND.pick(); refresh(); });

  // ---------------- hint: fill one correct shell, or flag a wrong one ----------------
  function hint() {
    if (won || busy) return;
    const good = C.solutions(puz, 300, placed);
    if (good.length) {
      const ord = C.chain(puz, good[0]).order, forced = (m) => good.every((s) => s[m] === good[0][m]);
      const open = ord.filter((m) => placed[m] < 0);
      const m = open.find(forced) !== undefined ? open.find(forced) : open[0];
      if (m === undefined) return;
      sel = good[0][m]; place(m, good[0][m], true); SND.hint();
      note("A " + A.TYPE_NAME[good[0][m]] + " goes here.");
    } else {
      const all = C.solutions(puz, 4000, null); let best = puz.sol, score = -1;
      all.forEach((s) => { const sc = s.filter((t, i) => placed[i] === t).length; if (sc > score) { score = sc; best = s; } });
      const wrong = C.chain(puz, best).order.find((m) => placed[m] >= 0 && placed[m] !== best[m]);
      if (wrong === undefined) return;
      hintFlag = wrong; focus = wrong; SND.hint(); note("This one doesn't fit the chain.", 3600); draw();
      clearTimeout(hintTimer); hintTimer = setTimeout(() => { hintFlag = -1; draw(); }, 3600);
    }
  }

  // ---------------- winning ----------------
  function checkWin() {
    if (won || !puz || placed.some((t) => t < 0) || !C.isWin(puz, placed)) return;
    won = true; busy = true; focus = -1; const sec = clock.stop(), b = bests(), prev = b[bestKey()];
    if (prev == null || sec < prev) { b[bestKey()] = sec; store.set("best", b); clock.best = sec; }
    $("win-info").textContent = cap(pick.diff) + " · " + cap(pick.size) + " · " + HOUSE_STATUS.fmt(sec);
    clock.bestLine($("win-best")); 
    store.del("save"); refresh(); draw(); SND.win();
    setTimeout(() => startShow(), 500);
  }

  // The show: one continuous build, "follow the chain". A spark runs up the fuse; then every shell rises from its real
  // mortar, in the real chain order, and bursts in its own type over the fading board; the grand finale's rockets are
  // already climbing as the last chain shell goes off, so the sky is never empty. js/finale-art.js draws the fireworks.
  const rnd = (seed) => C.rng(seed);
  const RISE = 0.45, FIN = [   // the grand finale's fixed sky slots: x, y (on the 390 x ~520 sky), type, size, colours
    [60, 130, "willow", 0.95], [335, 130, "spinner", 1], [105, 335, "ring", 1], [290, 350, "cross", 1], [200, 200, "peony", 1.15, ["pink", "gold"]],
    [40, 270, "peony", 0.6, ["teal", "white"]], [355, 250, "peony", 0.6, ["gold", "pink"]], [150, 70, "peony", 0.5, ["white", "gold"]],
    [255, 75, "peony", 0.5, ["pink", "gold"]], [195, 350, "willow", 0.8], [70, 380, "spinner", 0.7], [320, 400, "ring", 0.7]];
  const stage = FINALE.stage();
  function startShow() {
    if (!puz || !won) return;
    const ch = C.chain(puz, puz.sol), order = ch.order.slice(), n = order.length, rb = $("board").getBoundingClientRect();
    const W = innerWidth, H = innerHeight, S = Math.min(W / 390, 1.6), dx = (W - 390 * S) / 2, T0 = 0.6;
    const gap = n > 1 ? Math.min(0.4, 3.2 / (n - 1)) : 0, P = FINALE.PAL;
    const mortarPx = (m) => { const [x, y] = mid(m); return [rb.left + x * geo.k, rb.top + y * geo.k]; };
    const shots = order.map((m, i) => {
      const [mx, my] = mortarPx(m), type = FINALE.TYPES[puz.sol[m]], bt = T0 + RISE + i * gap;
      return { m, type, t: bt, rt: RISE, x: mx, y: Math.max(townTop * 0.18, my - 125 * S), fx: mx, fy: my, s: 0.72, seed: 100 + i * 7, kind: "chain" };
    });
    const lastT = shots.length ? shots[shots.length - 1].t : T0;
    const Tf = lastT + 0.2;   // the finale's first burst lands 0.2 s after the last chain shell
    FIN.forEach((q, i) => {
      const x = dx + q[0] * S, y = q[1] * townTop / 520, cols = q[4] && q[4].map((k) => P[k]);
      shots.push({ type: q[2], t: Tf + i * 0.1, rt: RISE, x, y, fx: x + (q[0] < 195 ? 12 : -12) * S, fy: townTop + 8 * S, s: q[3], cols, seed: 300 + i * 7, kind: "fin", i, big: i === 4 });
    });
    const END = Math.max(...shots.map((q) => q.t + FINALE.LIFE[q.type])) + 0.2;
    const msx = mortarPx(puz.start), flame = [rb.left + geo.flame[0] * geo.k, rb.top + geo.flame[1] * geo.k];
    show = { shots, END, T0, S, dx, flame, msx, t0: performance.now(), firedCount: -1, raf: 0, skipAt: GRACE / 1000, fadeOn: false, fuseSound: false, ema: 16, q: 2, last: 0 };
    SND.restore();
    $("fx").classList.add("on"); $("skip").hidden = true;
    show.raf = requestAnimationFrame(frame);
  }
  function frame() {
    if (!show) return;
    const now = performance.now(), t = (now - show.t0) / 1000;
    if (show.last) { show.ema = show.ema * 0.9 + (now - show.last) * 0.1; show.q = show.ema > 36 ? 0 : show.ema > 26 ? 1 : 2; }   // a slow phone drops the glow
    show.last = now;
    drawShow(Math.min(t, show.END), t < show.END);
    if (t >= show.skipAt && $("skip").hidden && t < show.END) $("skip").hidden = false;
    if (t >= show.END) { finishShow(); return; }
    show.raf = requestAnimationFrame(frame);
  }
  // the whole picture at show time t; live = the real thing (sounds, board redraws), not the frozen last frame
  function drawShow(t, live) {
    const s = show, W = innerWidth, H = innerHeight, d = geo.d;
    const L = stage.begin(W, H, s.q ? Math.min(d, 2) : 1);
    L.save(); L.translate(s.dx, 0); L.scale(s.S, s.S);
    const X = (px) => (px - s.dx) / s.S, Y = (py) => py / s.S;
    if (t < s.T0) {   // the spark up the fuse, from the match's flame to the first mortar
      if (live && !s.fuseSound) { s.fuseSound = true; SND.fuse(s.T0); }
      FINALE.rise(L, X(s.flame[0]), Y(s.flame[1]), X(s.msx[0]), Y(s.msx[1]), Math.min(0.999, t / s.T0), FINALE.PAL.gold);
    }
    let fired = 0;
    s.shots.forEach((b) => {
      const u = (t - (b.t - b.rt)) / b.rt;
      if (u > 0 && u < 1) {
        FINALE.rise(L, X(b.fx), Y(b.fy), X(b.x), Y(b.y), u, FINALE.RISEC[b.type]);
        if (live && !b.w) { b.w = 1; if (b.kind === "chain" || b.i % 2 === 0) SND.launch(b.rt, b.kind === "chain" ? 0.5 : 0.65); }
      }
      if (u > 0 && b.kind === "chain") fired++;
      if (t >= b.t) {
        FINALE.burst(L, { type: b.type, x: X(b.x), y: Y(b.y), s: b.s, seed: b.seed, cols: b.cols }, t - b.t);
        if (live && !b.s2) { b.s2 = 1; SND.boom({ far: b.kind === "chain", big: !!b.big, crackle: b.type === "willow" || b.type === "peony", gain: b.kind === "chain" ? 0.7 : b.big ? 1 : 0.85 }); }
      }
    });
    L.restore();
    const c = fctx; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); stage.end(c, s.q);
    if (fired !== s.firedCount) {   // each shell that lifts off empties its mortar on the fading board
      s.firedCount = fired; const set = new Set(); s.shots.forEach((b) => { if (b.kind === "chain" && t >= b.t - b.rt) set.add(b.m); }); draw({ fired: set });
    }
    if (!s.fadeOn && t >= s.T0 - 0.1) { s.fadeOn = true; document.body.classList.add("sky"); }
  }
  function finishShow() {
    const s = show; cancelAnimationFrame(s.raf); drawShow(s.END, false); $("skip").hidden = true;
    document.body.classList.add("sky", "done"); draw({ fired: new Set(), all: true });
    SND.done();
    show = { ...s, over: true, raf: 0 }; setTimeout(() => { if (show && show.over && !admiring) showCard(); }, 350);
  }
  const GRACE = 1200;   // taps and keys are ignored for the first 1.2 s, so the move that won never skips the show
  function skip() {
    if (!show || show.over) return;
    if (performance.now() - show.t0 < GRACE && show.skipAt > 0) return;
    SND.fadeOut(); finishShow();
  }
  function endShow(clear) { if (show) { cancelAnimationFrame(show.raf); show = null; } $("skip").hidden = true; if (clear) { fctx.clearRect(0, 0, 9999, 9999); } }
  addEventListener("pointerdown", () => { if (show && !show.over) skip(); }, true);
  addEventListener("keydown", (e) => { if (show && !show.over && ["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); skip(); } });

  function showCard() {
    // the game's own picture: the solved board with every mortar bloomed
    const cv = $("win-pic"), c = cv.getContext("2d"), src = $("board"), sc = Math.min(300 / src.width, 200 / src.height);
    cv.width = 300; cv.height = 200; c.clearRect(0, 0, 300, 200);
    c.drawImage(src, (300 - src.width * sc) / 2, (200 - src.height * sc) / 2, src.width * sc, src.height * sc);
    $("win").hidden = false; cardAt = performance.now(); admiring = false;
  }
  $("win").addEventListener("click", (e) => { if (e.target.id === "win" && performance.now() - cardAt > 400) $("admire-btn").click(); });
  $("admire-btn").addEventListener("click", () => { $("win").hidden = true; admiring = true; $("fx").classList.remove("on"); document.body.classList.remove("sky", "done"); draw({ fired: new Set(), all: true }); });
  $("win-new-btn").addEventListener("click", () => { newPuzzle(); });

  // ---------------- dialogs ----------------
  let askYes = null;
  // open a sheet at its top: focus the heading (not the last button), then reset the scroll
  function openSheet(d) { d.showModal(); const h = d.querySelector("h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } d.scrollTop = 0; requestAnimationFrame(() => { d.scrollTop = 0; }); }
  function ask(text, yes, cb) { $("ask-text").textContent = text; $("ask-yes").textContent = yes; askYes = cb; openSheet($("ask")); }
  $("ask-yes").addEventListener("click", () => { $("ask").close(); const f = askYes; askYes = null; if (f) f(); });
  $("ask-no").addEventListener("click", () => $("ask").close());
  const progress = () => puz && !won && hist.length > 0;
  // New puzzle sheet: size and difficulty live here, so the play screen keeps its room (and the town)
  let tmp = null;
  const paintSeg = () => { $("size-seg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.size === tmp.size))); $("diff-seg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === tmp.diff))); };
  function openNew() { tmp = { size: pick.size, diff: pick.diff }; paintSeg(); openSheet($("newsheet")); }
  $("size-seg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { tmp.size = b.dataset.size; paintSeg(); } });
  $("diff-seg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { tmp.diff = b.dataset.diff; paintSeg(); } });
  $("ns-no").addEventListener("click", () => $("newsheet").close());
  $("ns-go").addEventListener("click", () => { $("newsheet").close(); pick.size = tmp.size; pick.diff = tmp.diff; newPuzzle(); });
  $("new-btn").addEventListener("click", openNew);
  $("undo-btn").addEventListener("click", undo); $("hint-btn").addEventListener("click", hint); $("restart-btn").addEventListener("click", restart);
  const help = $("help");
  $("help-btn").addEventListener("click", () => openSheet(help));;
  help.addEventListener("click", () => help.close());
  $("how-shells").innerHTML = [["Ring", "lights the 8 squares exactly 2 away, jumping over anything in between."], ["Cross", "sparks run along its row and column until a cloud, lighting every mortar they pass."],
    ["Willow", "sparks fall straight down until a cloud."], ["Spinner", "sparks run along the diagonals until a cloud. Medium and Hard only."]]
    .map(([n, txt], t) => `<div class="row">${A.chipSvg(A.KINDS[t], null, false)}<span><b>${n}</b> ${txt}</span></div>`).join("");
  const opts = store.get("opts", { sound: true });
  SND.setOn(opts.sound !== false); $("opt-sound").checked = SND.on;
  $("opt-sound").addEventListener("change", () => { SND.setOn($("opt-sound").checked); opts.sound = SND.on; store.set("opts", opts); });
  $("set-btn").addEventListener("click", () => openSheet($("settings")));
  HOUSE_CLOCK.mountSwitch($("settings").querySelector("form").parentNode, $("settings").querySelector("form"));

  // ---------------- test switches ----------------
  function demoMid() {   // half the answer in, in chain order, for screenshots
    const ord = C.chain(puz, puz.sol).order; ord.slice(0, Math.ceil(ord.length / 2)).forEach((m) => { placed[m] = puz.sol[m]; hist.push({ m, from: -1, to: puz.sol[m] }); });
    focus = ord[Math.ceil(ord.length / 2) - 1]; sel = -1; refresh(); draw();
  }
  function demoWin() { puz.sol.forEach((t, m) => { hist.push({ m, from: placed[m], to: t }); placed[m] = t; }); refresh(); draw(); checkWin(); return 1; }
  const whenReady = (f) => () => new Promise((ok) => { const t0 = Date.now(), iv = setInterval(() => { if ((puz && !busy) || Date.now() - t0 > 8000) { clearInterval(iv); ok(puz ? f() : 0); } }, 100); });
  window.__pyro = { demoMid: whenReady(demoMid), demoWin: whenReady(demoWin), get puz() { return puz; }, get placed() { return placed; }, state: () => ({ won, busy, show: !!show, over: !!(show && show.over) }), skipNow() { if (show) { show.skipAt = 0; skip(); } } };

  // ---------------- start ----------------
  addEventListener("resize", () => { layout(); });
  if (window.ResizeObserver) new ResizeObserver(() => { if (puz) layout(); }).observe($("stage"));
  const seed = Q.get("seed") != null ? +Q.get("seed") : null, demo = Q.get("demo");
  seedMode = seed != null;
  const saved = store.get("save", null);
  const boot = () => {
    if (saved && saved.puz && seed == null && !demo) { pick = saved.pick || pick; setPuzzle(C.unpack(saved.puz), saved.placed, saved.t); }
    else newPuzzle({ seed, demo });
    if (!Q.has("nohelp") && !store.get("seen", false)) { store.set("seen", true); openSheet(help); }
  };
  layout(); boot();
})();
