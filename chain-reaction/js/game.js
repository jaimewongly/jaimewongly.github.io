/* Chain Reaction: the game. Rules and puzzles are in gen.js, every drawing is in art.js, sounds in sound.js.
 * Nothing goes off while you place shells: the board only PREVIEWS (tinted squares for the shell you are placing,
 * faint dots for the others, gold outlines on the mortars the chain would reach). The show plays once, when the
 * whole chain works.
 * Test switches: ?nohelp  ?seed=N  ?size=small|big  ?diff=easy|medium|hard  ?demo=mid  ?demo=win   and window.__chain.
 */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const C = window.CHAIN, A = window.ART, SND = window.SND;
  const Q = new URLSearchParams(location.search);
  const PFX = "chain-reaction-";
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

  // ---------------- first 3 games: tips (house rule; copied from Hoodoo Digs) ----------------
  const firstTips = (() => {
    const KEY = PFX + "tips", LIMIT = 3; let last = null;
    const count = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
    return {
      get on() { return count() < LIMIT; },
      done(id) { if (id === last) return; last = id; const n = count(); if (n >= LIMIT) return; try { localStorage.setItem(KEY, String(n + 1)); } catch (e) { /* ignore */ } },
    };
  })();
  const TIP = "Each burst lights the shells its sparks touch.";
  function note(text, ms) {
    clearTimeout(noteTimer);
    const el = $("tip");
    if (text) { el.textContent = text; el.style.visibility = "visible"; noteTimer = setTimeout(() => note(""), ms || 3200); return; }
    el.textContent = TIP; el.style.visibility = firstTips.on ? "visible" : "hidden";
  }

  // ---------------- puzzle making (off the main thread) ----------------
  // Medium and Hard boards are only kept when the reasoning solver can finish them, so making one can take a while
  // (Big Hard most of all). So the NEXT board, same size and difficulty, is made in the worker while you play this one;
  // pressing New then shows it at once. "Lighting the fuses..." only shows when nothing is ready yet.
  let worker = null, wid = 0, next = null, genTok = 0; const waiting = {};
  const keyOf = (size, diff) => size + "-" + diff;
  const syncMake = (size, diff, seed) => { const p = C.make(size, diff, seed); return { puz: C.pack(p), stats: p.stats }; };
  function spawn() {
    worker = new Worker("js/worker.js?v=20270101solve");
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
  const bctx = $("board").getContext("2d"), fctx = $("fx").getContext("2d");
  const dprOf = () => Math.min(3, window.devicePixelRatio || 1);
  function sizeCanvas(cv, w, h) { const d = dprOf(); cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + "px"; cv.style.height = h + "px"; return d; }
  function drawBackdrop() {
    const cv = $("bg"), W = innerWidth, H = innerHeight, d = sizeCanvas(cv, W, H), c = cv.getContext("2d");
    c.setTransform(d, 0, 0, d, 0, 0); townTop = A.backdrop(c, W, H);
    const fx = $("fx"); fx.width = Math.round(W * d); fx.height = Math.round(H * d); fx.style.width = "100%"; fx.style.height = "100%";
  }
  function layout() {
    drawBackdrop();
    if (!puz) return;
    const st = $("stage"), sw = st.clientWidth, sh = st.clientHeight, { w, h } = puz, pad = 8, post = 0.9;
    const cs = Math.max(16, Math.floor(Math.min((sw - 2 * pad - 2) / w, (sh - 2 * pad - 2) / (h + post))));
    const W = w * cs + 2 * pad, H = h * cs + 2 * pad + Math.round(cs * post);
    const d = sizeCanvas($("board"), W, H);
    geo = { cs, pad, W, H, d, plateH: h * cs + 2 * pad };
    bctx.setTransform(d, 0, 0, d, 0, 0);
    draw();
  }
  const cellXY = (i) => ({ x: geo.pad + (i % puz.w) * geo.cs, y: geo.pad + Math.floor(i / puz.w) * geo.cs });
  const mortarXY = (m) => { const [x, y] = puz.mortars[m]; return { x: geo.pad + x * geo.cs, y: geo.pad + y * geo.cs }; };
  const center = (m) => { const p = mortarXY(m); return [p.x + geo.cs / 2, p.y + geo.cs / 2]; };
  const leftOf = (t) => puz.quota[t] - placed.filter((v) => v === t).length;
  const shellsLeft = () => placed.filter((v) => v < 0).length;

  // st: optional show state { fired: Set of mortar indexes that have gone off, all: true when the show is over }
  function draw(st) {
    if (!puz || !geo) return;
    const c = bctx, { cs, pad, W, H, plateH } = geo, n = puz.mortars.length;
    c.setTransform(geo.d, 0, 0, geo.d, 0, 0); c.clearRect(0, 0, W, H);
    A.plate(c, 0, 0, W, plateH);
    for (let i = 0; i < puz.w * puz.h; i++) { const p = cellXY(i); A.cell(c, p.x, p.y, cs); }
    const asg = st ? puz.sol : placed, ch = C.chain(puz, asg);
    // tint: only for the shell being placed (pressed) or just placed
    const fs = ghost ? ghost : focus >= 0 && placed[focus] >= 0 && !st ? { m: focus, t: placed[focus] } : null;
    if (fs) puz.cells[fs.m][fs.t].forEach((ci) => { const p = cellXY(ci); A.wash(c, p.x, p.y, cs, A.TYPE_COL[fs.t], 0.4); });
    // everyone else's reach: faint dots, side by side (never blended)
    if (!st) {
      const per = new Map();
      for (let m = 0; m < n; m++) {
        if (placed[m] < 0 || (fs && fs.m === m)) continue;
        const col = A.TYPE_COL[placed[m]], fired = ch.fired >> m & 1;
        puz.cells[m][placed[m]].forEach((ci) => { const e = per.get(ci) || { cols: [], fired: false }; if (!e.cols.includes(col)) e.cols.push(col); e.fired = e.fired || !!fired; per.set(ci, e); });
      }
      per.forEach((e, ci) => { const p = cellXY(ci); A.dots(c, p.x, p.y, cs, e.cols, e.fired ? 0.85 : 0.5); });
    }
    puz.block.forEach((ci) => { const p = cellXY(ci); A.cloud(c, p.x + cs / 2, p.y + cs / 2, cs); });
    // the fuse from the match post up into the first mortar
    const [sx, sy] = center(puz.start), mx = sx, my = geo.plateH + cs * 0.1;
    A.fuse(c, mx, my, sx, sy + cs * 0.1, cs, true);
    // the chain so far: dotted gold links from each firing mortar to the mortars it reaches
    if (!st) for (const m of ch.order) for (let k = 0; k < n; k++) if ((puz.lit[m][asg[m]] >> k & 1) && k !== m) { const a = center(m), b = center(k); A.link(c, a[0], a[1], b[0], b[1], cs); }
    for (let m = 0; m < n; m++) {
      const p = mortarXY(m), litNow = st ? true : !!(ch.lit >> m & 1);
      const spent = st && (st.all || st.fired.has(m));
      A.mortar(c, p.x, p.y, cs, { type: st ? (spent ? -1 : puz.sol[m]) : placed[m], lit: litNow, fizz: !litNow, pulse: !st && hintFlag === m });
      if (st && st.all) A.bloom(c, p.x + cs / 2, p.y + cs * 0.3, cs * 0.6, 0.5, puz.sol[m], 11 + m, [A.TYPE_COL[puz.sol[m]]].concat(A.FIRE));
    }
    A.matchPost(c, geo.pad + puz.match[0] * cs, plateH - 2, cs, !!st);
  }

  // ---------------- the tray and the strip ----------------
  function buildTray() {
    const nt = puz.ntypes; let h = "";
    for (let t = 0; t < nt; t++) h += `<button class="shell-btn" data-t="${t}" aria-pressed="false"><span class="sb-ic">${A.shellSvg(t, 26)}${A.patternSvg(t, 26)}</span><span class="sb-txt"><span class="sb-name">${A.TYPE_NAME[t]}</span> <span class="sb-n"></span></span></button>`;
    $("tray").innerHTML = h;
  }
  function refresh() {
    if (!puz) return;
    if (sel >= 0 && leftOf(sel) <= 0) { const nx = [...Array(puz.ntypes).keys()].find((t) => leftOf(t) > 0); sel = nx === undefined ? -1 : nx; }
    $("tray").querySelectorAll(".shell-btn").forEach((b) => {
      const t = +b.dataset.t, l = leftOf(t);
      b.setAttribute("aria-pressed", String(t === sel)); b.disabled = l <= 0 && !won; b.querySelector(".sb-n").textContent = "x" + l;
    });
    HOUSE_STATUS.chip($("diff-chip"), [["", cap(pick.diff) + " · " + cap(pick.size)]]);
    HOUSE_STATUS.chip($("left-chip"), [["Shells left", shellsLeft()]]);
    $("undo-btn").disabled = !hist.length || won; $("restart-btn").disabled = !hist.length || won; $("hint-btn").disabled = won || busy;
    $("size-seg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.size === pick.size)));
    $("diff-seg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === pick.diff)));
  }

  // ---------------- saving ----------------
  function save() { if (!puz || won) return; store.set("save", { pick, puz: C.pack(puz), placed, t: clock.sec }); store.set("pick", pick); }
  addEventListener("pagehide", save); document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });

  // ---------------- a new puzzle ----------------
  async function newPuzzle(opts) {
    busy = true; won = false; admiring = false; endShow(true); $("win").hidden = true;
    store.set("pick", pick); store.del("save"); refresh();
    const seed = opts && opts.seed != null ? opts.seed : null, tok = ++genTok;
    const r = await getPuzzle(seed);
    if (tok !== genTok) return;   // another New came in while this one was being made
    setPuzzle(C.unpack(r.puz), null, 0); window.__chain.stats = r.stats;
    if (opts && opts.demo === "mid") demoMid();
    if (opts && opts.demo === "win") demoWin();
  }
  function setPuzzle(p, placedIn, t) {
    puz = p; placed = placedIn || new Array(p.mortars.length).fill(-1); hist = []; sel = 0; focus = -1; ghost = null; hintFlag = -1; won = false; admiring = false; busy = false;
    document.body.classList.remove("sky"); $("fx").classList.remove("on");
    $("loading").hidden = true; $("board").style.visibility = "visible";
    buildTray();
    const b = bests()[bestKey()]; clock.reset(t || 0); clock.best = b == null ? null : b; clock.start(t || 0);
    layout(); refresh(); note(""); save(); prefetch();
  }

  // ---------------- playing ----------------
  function place(m, t, quiet) {
    placed[m] = t; hist.push({ m, from: -1, to: t }); focus = m; hintFlag = -1;
    if (!quiet) SND.place();
    refresh(); draw(); save(); checkWin();
  }
  function take(m) {
    const t = placed[m]; placed[m] = -1; hist.push({ m, from: t, to: -1 }); focus = -1; sel = t; SND.take();
    refresh(); draw(); save();
  }
  function undo() {
    if (won || busy || !hist.length) return;
    const e = hist.pop(); placed[e.m] = e.from; focus = -1; hintFlag = -1; SND.take(); refresh(); draw(); save();
  }
  function restart() {
    if (won || busy || !hist.length) return;
    ask("Take every shell back out? The puzzle stays the same.", "Restart", () => { placed.fill(-1); hist = []; focus = -1; hintFlag = -1; sel = 0; refresh(); draw(); save(); });
  }
  function mortarAtPoint(e) {
    const r = $("board").getBoundingClientRect(), x = e.clientX - r.left - geo.pad, y = e.clientY - r.top - geo.pad;
    const ix = Math.floor(x / geo.cs), iy = Math.floor(y / geo.cs);
    if (x < 0 || y < 0 || ix >= puz.w || iy >= puz.h) return -1;
    return puz.at[iy * puz.w + ix];
  }
  let downM = -2;
  $("board").addEventListener("pointerdown", (e) => {
    if (busy || won || show) { if (won && admiring && !show) showCard(); return; }
    downM = mortarAtPoint(e);
    if (downM >= 0 && placed[downM] < 0 && sel >= 0 && leftOf(sel) > 0) { ghost = { m: downM, t: sel }; draw(); }
  });
  $("board").addEventListener("pointermove", (e) => {
    if (!ghost) return;
    const m = mortarAtPoint(e);
    if (m >= 0 && placed[m] < 0 && m !== ghost.m) { ghost = { m, t: sel }; draw(); }
  });
  const endPress = (e, cancel) => {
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
  $("tray").addEventListener("click", (e) => { const b = e.target.closest(".shell-btn"); if (!b || b.disabled || won) return; sel = +b.dataset.t; SND.pick(); refresh(); });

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
    clock.bestLine($("win-best")); firstTips.done(puz.mortars.join());
    store.del("save"); refresh(); draw(); SND.win();
    setTimeout(() => startShow(), 500);
  }

  // The show: one continuous build. A spark runs up the fuse, the chain goes off across the board, the board
  // fades away, and the whole sky above Sunville fills with bursts, ending on one huge one.
  const rnd = (seed) => C.rng(seed);
  function startShow() {
    if (!puz || !won) return;
    const ch = C.chain(puz, puz.sol), n = puz.mortars.length;
    let D = 0; ch.depth.forEach((d) => { if (d > D) D = d; });
    const step = Math.min(1.1, 5.5 / Math.max(1, D)), T0 = 0.9, rb = $("board").getBoundingClientRect();
    const pos = (m) => { const [x, y] = center(m); return [rb.left + x, rb.top + y]; };
    const ev = [];   // chain bursts, in firing order
    const rank = {};
    ch.order.forEach((m) => { const d = ch.depth[m]; rank[d] = (rank[d] || 0) + 1; ev.push({ m, t: T0 + d * step + (rank[d] - 1) * 0.07 }); });
    const fireT = {}; ev.forEach((e) => { fireT[e.m] = e.t; });
    const comets = [];   // from each firing mortar to every mortar its sparks reach
    ev.forEach((e) => { for (let k = 0; k < n; k++) if (k !== e.m && (puz.lit[e.m][puz.sol[e.m]] >> k & 1)) comets.push({ a: e.m, b: k, t0: e.t, t1: Math.max(e.t + 0.25, fireT[k] === undefined ? e.t + step * 0.85 : Math.min(fireT[k], e.t + step * 0.95)) }); });
    const skyStart = T0 + D * step + 1.0, END = Math.max(13.5, skyStart + 4.5);
    const W = innerWidth, H = innerHeight, r = rnd(991), sky = [], N = 46, span = END - 1.3 - skyStart;
    for (let k = 0; k < N; k++) {
      const f = Math.pow((k + 1) / N, 1.7), grow = 0.55 + 0.45 * (k / N);
      sky.push({ t: skyStart + span * f, x: W * (0.08 + r() * 0.84), y: townTop * (0.1 + r() * 0.62), R: Math.min(W, townTop) * 0.2 * grow, kind: [4, 0, 1, 2, 3, 4][k % 6], seed: 500 + k, life: 3.0 });
    }
    for (let k = 0; k < 5; k++) sky.push({ t: END - 1.6 + k * 0.12, x: W * (0.15 + k * 0.175), y: townTop * (0.25 + (k % 2) * 0.3), R: Math.min(W, townTop) * 0.27, kind: 4, seed: 700 + k, life: 3.0 });
    sky.push({ t: END - 0.9, x: W / 2, y: townTop * 0.42, R: Math.min(W, townTop) * 0.5, kind: 4, seed: 777, life: 3.4, big: true });
    sky.sort((a, b) => a.t - b.t);
    show = { ev, comets, sky, pos, fireT, END, skyStart, T0, t0: performance.now(), done: 0, firedCount: -1, soundK: 0, skyK: 0, fuseSound: false, raf: 0, skipAt: GRACE / 1000, fadeOn: false, msx: pos(puz.start), mm: [rb.left + geo.pad + puz.match[0] * geo.cs + geo.cs / 2, rb.top + geo.plateH + geo.cs * 0.1], last: 0 };
    $("fx").classList.add("on"); $("skip").hidden = true;
    show.raf = requestAnimationFrame(frame);
  }
  function frame() {
    if (!show) return;
    const t = (performance.now() - show.t0) / 1000;
    drawShow(Math.min(t, show.END), t < show.END);
    if (t >= show.skipAt && $("skip").hidden && t < show.END) $("skip").hidden = false;
    if (t >= show.END) { finishShow(); return; }
    show.raf = requestAnimationFrame(frame);
  }
  function drawShow(t, live) {
    const s = show, c = fctx, d = geo.d, W = innerWidth, H = innerHeight;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    // the spark up the fuse
    if (t < s.T0) {
      if (live && !s.fuseSound) { s.fuseSound = true; SND.fuse(s.T0); }
      const p = t / s.T0; A.comet(c, s.mm[0], s.mm[1], s.msx[0], s.msx[1], Math.min(0.999, p), "#ffe9a0", 5);
    }
    s.comets.forEach((k) => { if (t >= k.t0 && t < k.t1) { const a = s.pos(k.a), b = s.pos(k.b); A.comet(c, a[0], a[1], b[0], b[1], (t - k.t0) / (k.t1 - k.t0), A.TYPE_COL[puz.sol[k.a]], 4); } });
    let fired = new Set();
    s.ev.forEach((e, i) => {
      if (t >= e.t) {
        fired.add(e.m); const p = (t - e.t) / 2.1, [x, y] = s.pos(e.m), ty = puz.sol[e.m];
        A.bloom(c, x, y, geo.cs * 2.4, p, ty, 11 + e.m, [A.TYPE_COL[ty]].concat(A.FIRE));
        if (live && i >= s.soundK) { SND.burst(i, ty); s.soundK = i + 1; }
      }
    });
    if (fired.size !== s.firedCount) { s.firedCount = fired.size; draw({ fired }); }
    if (t >= s.skyStart - 0.5 && !s.fadeOn) { s.fadeOn = true; document.body.classList.add("sky"); }
    s.sky.forEach((b, i) => {
      const rt = 0.6;   // the rocket rises first
      if (t >= b.t - rt && t < b.t) { A.comet(c, b.x, townTop, b.x, b.y, (t - (b.t - rt)) / rt, "#fff1c0", 3); if (live && !b.w) { b.w = 1; SND.whistle(0, rt); } }
      if (t >= b.t) { A.bloom(c, b.x, b.y, b.R, (t - b.t) / b.life, b.kind, b.seed); if (live && !b.s) { b.s = 1; if (b.big) SND.big(0); else if (i % 3 === 0) SND.burst(i, b.kind % 4); } }
    });
  }
  function finishShow() {
    const s = show; cancelAnimationFrame(s.raf); drawShow(s.END, false); $("skip").hidden = true;
    document.body.classList.add("sky"); draw({ fired: new Set(), all: true });
    show = { ...s, over: true, raf: 0 }; setTimeout(() => { if (show && show.over && !admiring) showCard(); }, 350);
  }
  const GRACE = 1200;   // taps and keys are ignored for the first 1.2 s, so the move that won never skips the show
  function skip() {
    if (!show || show.over) return;
    if (performance.now() - show.t0 < GRACE && show.skipAt > 0) return;
    SND.soft(); finishShow();
  }
  function endShow(clear) { if (show) { cancelAnimationFrame(show.raf); show = null; } $("skip").hidden = true; if (clear) { fctx.clearRect(0, 0, 9999, 9999); } }
  addEventListener("pointerdown", () => { if (show && !show.over) skip(); }, true);
  addEventListener("keydown", (e) => { if (show && !show.over && ["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); skip(); } });

  function showCard() {
    // the game's own picture: the solved board, every mortar bloomed
    const cv = $("win-pic"), c = cv.getContext("2d"), s = Math.floor(Math.min(200 / puz.h, 290 / puz.w)), pw = puz.w * s + 10, ph = puz.h * s + 10;
    cv.width = 300; cv.height = 200; c.clearRect(0, 0, 300, 200); c.save(); c.translate((300 - pw) / 2, (200 - ph) / 2);
    A.plate(c, 0, 0, pw, ph);
    for (let i = 0; i < puz.w * puz.h; i++) A.cell(c, 5 + (i % puz.w) * s, 5 + Math.floor(i / puz.w) * s, s);
    puz.block.forEach((ci) => A.cloud(c, 5 + (ci % puz.w) * s + s / 2, 5 + Math.floor(ci / puz.w) * s + s / 2, s));
    puz.mortars.forEach(([x, y], m) => A.bloom(c, 5 + x * s + s / 2, 5 + y * s + s / 2, s * 0.95, 0.5, puz.sol[m], 11 + m, [A.TYPE_COL[puz.sol[m]]].concat(A.FIRE)));
    c.restore();
    $("win").hidden = false; cardAt = performance.now(); admiring = false;
  }
  $("win").addEventListener("click", (e) => { if (e.target.id === "win" && performance.now() - cardAt > 400) $("admire-btn").click(); });
  $("admire-btn").addEventListener("click", () => { $("win").hidden = true; admiring = true; $("fx").classList.remove("on"); document.body.classList.remove("sky"); draw({ fired: new Set(), all: true }); });
  $("win-new-btn").addEventListener("click", () => { newPuzzle(); });

  // ---------------- dialogs ----------------
  let askYes = null;
  function ask(text, yes, cb) { $("ask-text").textContent = text; $("ask-yes").textContent = yes; askYes = cb; $("ask").showModal(); }
  $("ask-yes").addEventListener("click", () => { $("ask").close(); const f = askYes; askYes = null; if (f) f(); });
  $("ask-no").addEventListener("click", () => $("ask").close());
  const progress = () => puz && !won && hist.length > 0;
  function changePick(k, v) {
    const go = () => { pick[k] = v; newPuzzle(); };
    if (pick[k] === v && !won) return;
    if (progress()) ask("Start a new puzzle? This one will be lost.", "New puzzle", go); else go();
  }
  $("size-seg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) changePick("size", b.dataset.size); });
  $("diff-seg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) changePick("diff", b.dataset.diff); });
  $("new-btn").addEventListener("click", () => { if (progress()) ask("Start a new puzzle? This one will be lost.", "New puzzle", () => newPuzzle()); else newPuzzle(); });
  $("undo-btn").addEventListener("click", undo); $("hint-btn").addEventListener("click", hint); $("restart-btn").addEventListener("click", restart);
  const help = $("help");
  $("help-btn").addEventListener("click", () => { help.showModal(); help.scrollTop = 0; });
  help.addEventListener("click", () => help.close());
  $("how-shells").innerHTML = [["Ring", "lights the 8 squares exactly 2 away, jumping over anything between."], ["Cross", "sparks run along its row and column until a cloud, lighting every mortar they pass."],
    ["Willow", "sparks fall straight down until a cloud."], ["Spinner", "sparks run along the diagonals until a cloud. Medium and Hard only."]]
    .map(([n, txt], t) => `<div class="row">${A.shellSvg(t, 38)}${A.patternSvg(t, 38)}<span><b>${n}</b> ${txt}</span></div>`).join("");
  const opts = store.get("opts", { sound: true });
  SND.setOn(opts.sound !== false); $("opt-sound").checked = SND.on;
  $("opt-sound").addEventListener("change", () => { SND.setOn($("opt-sound").checked); opts.sound = SND.on; store.set("opts", opts); });
  $("set-btn").addEventListener("click", () => $("settings").showModal());
  HOUSE_CLOCK.mountSwitch($("settings").querySelector("form").parentNode, $("settings").querySelector("form"));

  // ---------------- test switches ----------------
  function demoMid() {   // half the answer in, in chain order, for screenshots
    const ord = C.chain(puz, puz.sol).order; ord.slice(0, Math.ceil(ord.length / 2)).forEach((m) => { placed[m] = puz.sol[m]; hist.push({ m, from: -1, to: puz.sol[m] }); });
    focus = ord[Math.ceil(ord.length / 2) - 1]; sel = -1; refresh(); draw();
  }
  function demoWin() { puz.sol.forEach((t, m) => { placed[m] = t; hist.push({ m, from: -1, to: t }); }); refresh(); draw(); checkWin(); return 1; }
  const whenReady = (f) => () => new Promise((ok) => { const t0 = Date.now(), iv = setInterval(() => { if ((puz && !busy) || Date.now() - t0 > 8000) { clearInterval(iv); ok(puz ? f() : 0); } }, 100); });
  window.__chain = { demoMid: whenReady(demoMid), demoWin: whenReady(demoWin), get puz() { return puz; }, get placed() { return placed; }, state: () => ({ won, busy, show: !!show, over: !!(show && show.over) }), skipNow() { if (show) { show.skipAt = 0; skip(); } } };

  // ---------------- start ----------------
  addEventListener("resize", () => { layout(); });
  if (window.ResizeObserver) new ResizeObserver(() => { if (puz) layout(); }).observe($("stage"));
  const seed = Q.get("seed") != null ? +Q.get("seed") : null, demo = Q.get("demo");
  seedMode = seed != null;
  const saved = store.get("save", null);
  const boot = () => {
    if (saved && saved.puz && seed == null && !demo) { pick = saved.pick || pick; setPuzzle(C.unpack(saved.puz), saved.placed, saved.t); }
    else newPuzzle({ seed, demo });
    if (!Q.has("nohelp") && !store.get("seen", false)) { store.set("seen", true); help.showModal(); }
  };
  layout(); boot();
})();
