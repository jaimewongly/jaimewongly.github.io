// Tartlet (was Parcel Post; the folder, id and saves keep parcel-post): a Shikaku logic puzzle.
// Cutting fruit slices, saving, hints, the how-to and the win. A "parcel" in the code is one slice.
(() => {
  "use strict";
  const SIZES = [5, 7, 9, 12], DIFFS = ["easy", "medium", "hard"];
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const KEY = "parcel-post.v1";
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = id => document.getElementById(id);
  const O = TART.O, GX = TART.GX, WB = TART.WB;
  TART.mountDefs();

  // ---------- saved state ----------
  const blank = () => ({ cur: { n: 5, diff: "easy" }, games: {}, best: {}, solved: {}, opts: { mistakes: true, sound: true }, seenHelp: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = blank(); }
  if (!S || typeof S !== "object" || Array.isArray(S)) S = blank();
  S.opts = Object.assign(blank().opts, S.opts && typeof S.opts === "object" ? S.opts : {});
  ["games", "best", "solved"].forEach(k => { if (!S[k] || typeof S[k] !== "object" || Array.isArray(S[k])) S[k] = {}; });
  if (!S.cur || !SIZES.includes(S.cur.n) || !DIFFS.includes(S.cur.diff)) S.cur = blank().cur;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: play on without saving */ } };
  // endless only now (Jaime, 2026-12-27: no numbered sheets or daily in games that make their own puzzles): an old
  // save's sheet and daily progress is let go quietly. Its endless sheets, counts and best times stay, a numbered
  // sheet's best time joins the endless best for its size and difficulty, and every sheet ever wrapped still counts.
  {
    let old = false;
    const count = l => Array.isArray(l) ? l.length : Number(l) > 0 ? Number(l) : 0;
    if (typeof S.wins !== "number" || !(S.wins >= 0)) {
      S.wins = Object.values(S.solved).reduce((a, l) => a + count(l), 0) + (S.daily && typeof S.daily === "object" ? Object.keys(S.daily).length : 0);
      old = true;
    }
    for (const k of ["mode", "daily"]) if (k in S) { delete S[k]; old = true; }
    for (const k of Object.keys(S.games)) if (!k.startsWith("endless-")) { delete S.games[k]; old = true; }
    for (const k of Object.keys(S.solved)) if (!k.startsWith("endless-")) { delete S.solved[k]; old = true; }
    for (const k of Object.keys(S.best)) {
      if (k.startsWith("endless-")) continue;
      const t = S.best[k], e = "endless-" + k;
      if (/^\d+-(easy|medium|hard)$/.test(k) && Number(t) > 0 && !(S.best[e] > 0 && S.best[e] <= t)) S.best[e] = t;
      delete S.best[k]; old = true;
    }
    if (old) save();
  }
  SND.set(S.opts.sound);

  // ---------- making puzzles (in a Web Worker when we can) ----------
  let worker = null, reqId = 0;
  const waiting = new Map(), made = new Map();
  try {
    worker = new Worker("js/worker.js?v=1");
    worker.onmessage = e => { const w = waiting.get(e.data.id); if (w) { waiting.delete(e.data.id); w(e.data.p); } };
    worker.onerror = () => { worker = null; waiting.forEach((w, id) => { waiting.delete(id); w(null); }); };
  } catch { worker = null; }
  function makePuzzle(n, diff, seed) {
    const k = n + diff + seed;
    if (made.has(k)) return Promise.resolve(made.get(k));
    const done = p => { if (p) made.set(k, p); return p; };
    if (worker) {
      return new Promise(res => { const id = ++reqId; waiting.set(id, res); worker.postMessage({ id, n, diff, seed }); })
        .then(p => p || ParcelGen.generate(n, diff, seed)).then(done);
    }
    return new Promise(res => setTimeout(() => res(done(ParcelGen.generate(n, diff, seed))), 20));
  }

  // ---------- current game ----------
  let n, diff, puz, parcels, hist, elapsed, done, gameKey, loadToken = 0;
  let clueAt = []; // cell -> clue index, or -1
  let cs = 48, finKind = "strawberry";
  const comboKey = () => n + "-" + diff;
  const keyFor = () => "endless-" + comboKey();

  async function loadGame(nn, dd, force) {
    n = nn; diff = dd;
    S.cur = { n, diff };
    gameKey = keyFor();
    const saved = S.games[gameKey];
    // a saved sheet is only used when it's whole, so a damaged save can't stop the game
    const box = q => q && [q.r, q.c, q.h, q.w].every(Number.isInteger);
    const whole = q => !!q && typeof q === "object" && Array.isArray(q.parcels) && q.parcels.every(box);
    // a finished sheet has to really be finished: its parcels must wrap its own puzzle
    const usable = whole(saved) && saved.p && saved.p.n === n && Array.isArray(saved.p.clues) && Array.isArray(saved.p.sol) && (force === undefined || force === "keep")
      && (!saved.done || wraps(saved.p, saved.parcels));
    const token = ++loadToken;
    setRunning(false);
    clearFx();
    $("win").hidden = true;
    if (usable && !(saved.done && force !== "keep")) {
      puz = saved.p; parcels = saved.parcels; hist = Array.isArray(saved.hist) ? saved.hist : []; elapsed = saved.time || 0; done = !!saved.done;
      finKind = TART.FRUITS.includes(saved.fin) ? saved.fin : TART.FRUITS[0];
    } else {
      const seed = force === "same" && puz ? puz.seed : (Math.random() * 4294967296) >>> 0;
      $("loading").hidden = false;
      const p = await makePuzzle(n, diff, seed);
      if (token !== loadToken) return;
      $("loading").hidden = true;
      puz = p; parcels = []; hist = []; elapsed = 0; done = false;
    }
    $("loading").hidden = true;
    clueAt = Array(n * n).fill(-1);
    puz.clues.forEach(([r, c], i) => { clueAt[r * n + c] = i; });
    nudged = false; hideToast();
    say(done ? WIN_LINE : parcels.length ? "Welcome back! Pick up where you left off." : HINT0, done ? "yay" : "");
    focus = Math.min(focus, n * n - 1);
    persist();
    layout();
    renderAll();
    renderChrome();
    if (done) { $("board").classList.add("won"); finaleStill(); }
    clock.reset(elapsed / 1000);
    setRunning(true);
  }

  // do these parcels wrap this puzzle? Every square covered once, each parcel holding one stamp of its own size
  function wraps(p, list) {
    if (!p || !Array.isArray(p.clues) || !Array.isArray(list) || list.length !== p.clues.length) return false;
    const N = p.n, own = Array(N * N).fill(-1);
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (!b || ![b.r, b.c, b.h, b.w].every(Number.isInteger) || b.r < 0 || b.c < 0 || b.h < 1 || b.w < 1 || b.r + b.h > N || b.c + b.w > N) return false;
      for (let y = b.r; y < b.r + b.h; y++) for (let x = b.c; x < b.c + b.w; x++) { if (own[y * N + x] >= 0) return false; own[y * N + x] = i; }
    }
    if (own.includes(-1)) return false;
    const got = new Set();
    for (const [r, c, k] of p.clues) { const i = own[r * N + c], b = list[i]; if (got.has(i) || b.h * b.w !== k) return false; got.add(i); }
    return true;
  }

  function persist() {
    if (!puz) return;
    if (clock.running && !done) elapsed = Math.max(elapsed, clock.sec * 1000);
    S.games[gameKey] = { p: puz, parcels, hist: hist.slice(-200), time: Math.round(elapsed), done, fin: finKind };
    save();
  }

  // ---------- timer: the house clock (house-clock.js, consistency pass 2026-12-30) ----------
  // It also pauses by itself while the tab is hidden or a sheet is open; the "Show the clock" switch can hide it
  // (the best still counts). elapsed stays in ms, as the saves always had it.
  const fmt = ms => { const s = Math.floor(ms / 1000), m = Math.floor(s / 60); return m + ":" + String(s % 60).padStart(2, "0"); };
  const modalOpen = () => !$("help").hidden || !$("settings").hidden || !$("new-ask").hidden;
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: s => { if (!done && puz) elapsed = Math.max(elapsed, s * 1000); } });
  function setRunning(want) {
    const go = want && !done && !!puz && !modalOpen() && !document.hidden && $("loading").hidden;
    if (go === clock.running) return;
    if (go) clock.start(elapsed / 1000);
    else { elapsed = Math.max(elapsed, clock.stop() * 1000); if (puz) persist(); }
  }
  const now = () => clock.running ? Math.max(elapsed, clock.sec * 1000) : elapsed;
  document.addEventListener("visibilitychange", () => setRunning(!document.hidden));

  // ---------- layout ----------
  function layout() {
    // wide screens: the picker and Camel sit to the left, and the sheet takes most of the height
    // (css/style.css has the same two media queries)
    const wide = window.matchMedia("(min-width: 900px) and (min-height: 620px) and (orientation: landscape)").matches;
    // a tall tablet held upright (iPad): the phone layout, with the sheet grown into the screen
    const tall = !wide && window.matchMedia("(min-width: 700px) and (min-height: 1000px)").matches;
    const cw = document.documentElement.clientWidth;
    const W = wide ? Math.min(cw - 320 - 40 - 60, 860) : tall ? Math.min(cw - 64, 780) : Math.min(cw - 20, 620);
    // phones (2026-12-31): the height left after the header, tabs, buttons, Camel and the sheet's walnut tray, so a
    // small phone (375x667, 360x640) fits with no scrolling
    // sideways on an iPad (2026-12-31): the status bar and home bar insets come off the height too (the page pads by them),
    // so a home-screen iPad (1180x820) fits with no scrolling; with no insets nothing changes
    const ins = window.HOUSE_KIT && HOUSE_KIT.insets ? HOUSE_KIT.insets() : { top: 0, bottom: 0 };
    const sideIns = wide ? ins.top + Math.max(0, ins.bottom - 14) : 0;
    const H = wide ? window.innerHeight - 200 - sideIns : tall ? window.innerHeight - 500 : window.innerHeight - 384; // room for the title, buttons (and on phones, the tabs and Camel)
    // the tart's fluted shell takes a tenth more room round the squares
    const fit = Math.floor(Math.min(W - (wide || tall ? 0 : 16), Math.max(H, wide || tall ? 280 : 240)) / 1.1 / n);
    cs = Math.max(22, Math.min(wide || tall ? 150 : cw >= 600 ? 96 : 64, fit));
  }

  // ---------- rules ----------
  const cellsOf = p => { const out = []; for (let a = 0; a < p.h; a++) for (let b = 0; b < p.w; b++) out.push((p.r + a) * n + p.c + b); return out; };
  // how a parcel stands with the rules: the stamps inside it, and whether it's right
  function check(p) {
    const st = cellsOf(p).map(x => clueAt[x]).filter(i => i >= 0);
    const ok = st.length === 1 && puz.clues[st[0]][2] === p.w * p.h;
    return { st, ok };
  }
  function analyze() {
    const own = Array(n * n).fill(-1);
    parcels.forEach((p, i) => cellsOf(p).forEach(x => { own[x] = i; }));
    const bad = new Set(), badStamp = new Set(), inOk = new Set();
    parcels.forEach((p, i) => {
      const { st, ok } = check(p);
      if (ok) inOk.add(st[0]);
      else { bad.add(i); if (st.length) st.forEach(s => badStamp.add(s)); }
    });
    // a stamp with no room left: not in a right parcel, and every rectangle of its size bumps into
    // another parcel or another stamp
    const stuck = new Set();
    puz.clues.forEach(([r, c, k], i) => {
      if (inOk.has(i)) return;
      const mine = own[r * n + c];
      let room = false;
      for (let h = 1; h <= k && !room; h++) {
        if (k % h) continue;
        const w = k / h;
        if (h > n || w > n) continue;
        for (let r0 = Math.max(0, r - h + 1); r0 <= r && r0 + h <= n && !room; r0++) {
          for (let c0 = Math.max(0, c - w + 1); c0 <= c && c0 + w <= n && !room; c0++) {
            let fine = true;
            for (let a = 0; a < h && fine; a++) for (let b = 0; b < w; b++) {
              const x = (r0 + a) * n + c0 + b, o = own[x];
              if ((clueAt[x] >= 0 && clueAt[x] !== i) || (o >= 0 && o !== mine)) { fine = false; break; }
            }
            if (fine) room = true;
          }
        }
      }
      if (!room) stuck.add(i);
    });
    const full = own.every(v => v >= 0);
    return { own, bad, badStamp, stuck, full, won: full && bad.size === 0 };
  }

  // ---------- drawing the tart ----------
  // In tart units (viewBox 352 x 356, the custard square at GX..GX+WB): the shell is one still image, each slice is
  // its fruit's field image cut to the slice's real place (so the fruit lines up across the board), then the numbers
  // and the drag box on top. Returned as layers so a drag only redraws what changed.
  function sheetSVG(N, st, opt = {}) {
    const U = WB / N, id = opt.id || "pl";
    const sw = Math.max(1.3, 2.4 * U / 64), ins = Math.max(1.6, 3.5 * U / 64), rx = Math.max(3, 7 * U / 64);
    const shell = `<image href="${TART.shell(N)}" x="0" y="0" width="352" height="356"/>`;
    let sl = "";
    st.parcels.forEach((p, i) => {
      const x = GX + p.c * U + ins, y = GX + p.r * U + ins, w = p.w * U - 2 * ins, h = p.h * U - 2 * ins;
      const bad = st.bad && st.bad.has(i);
      sl += `<g class="parcel${opt.fresh === i ? " cut-in" : ""}" data-i="${i}"><rect x="${x + 1.5}" y="${y + 2.5}" width="${w}" height="${h}" rx="${rx}" fill="#5a3420" opacity=".24"/>`
        + `<clipPath id="${id}c${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath>`
        + `<image href="${TART.field(TART.FRUITS[(p.k || 0) % TART.FRUITS.length])}" x="0" y="0" width="352" height="356" clip-path="url(#${id}c${i})"/>`
        + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${O}" stroke-width="${sw}"/>`
        + (bad ? `<rect x="${x + sw * 1.2}" y="${y + sw * 1.2}" width="${w - sw * 2.4}" height="${h - sw * 2.4}" rx="${rx * .8}" fill="none" stroke="#ff6f8c" stroke-width="${sw * 1.5}" stroke-dasharray="${(U * .16).toFixed(1)} ${(U * .1).toFixed(1)}"/>` : "")
        + `</g>`;
    });
    let top = "";
    const ck = Math.min(.8, U * .62 / 42), hw = Math.max(3, U * .08);
    st.clues.forEach(([r, c, k], i) => {
      const state = st.badStamp && st.badStamp.has(i) ? "bad" : st.stuck && st.stuck.has(i) ? "stuck" : "";
      top += TART.clue(GX + c * U + U / 2, GX + r * U + U / 2, k, ck, state);
    });
    if (opt.hint != null) {
      const [r, c] = st.clues[opt.hint];
      top += `<circle class="stamp-hint" cx="${GX + c * U + U / 2}" cy="${GX + r * U + U / 2}" r="${U * .47}" fill="none" stroke="#f7b733" stroke-width="${hw}"/>`;
    }
    if (opt.hintParcel != null) {
      const p = st.parcels[opt.hintParcel];
      top += `<rect class="stamp-hint" x="${GX + p.c * U + 1}" y="${GX + p.r * U + 1}" width="${p.w * U - 2}" height="${p.h * U - 2}" rx="${rx}" fill="none" stroke="#f7b733" stroke-width="${hw}"/>`;
    }
    if (st.drag) {
      const d = st.drag, dw = Math.max(2, 3 * U / 52);
      top += `<rect class="drag-box" x="${GX + d.c * U + 2}" y="${GX + d.r * U + 2}" width="${d.w * U - 4}" height="${d.h * U - 4}" rx="${rx}" fill="rgba(255,250,240,.42)" stroke="${d.ok ? "#3f9e62" : d.n >= 2 ? "#e05a6c" : O}" stroke-width="${dw}" stroke-dasharray="8 6"/>`;
    }
    if (st.focus != null) {
      const r = Math.floor(st.focus / N), c = st.focus % N;
      top += `<rect class="focus-ring" x="${GX + c * U + 1}" y="${GX + r * U + 1}" width="${U - 2}" height="${U - 2}" rx="${rx}" fill="none" stroke="#5ccbc0" stroke-width="3"/>`;
    }
    return { shell, slices: sl, top };
  }

  let A = null, drag = null, fresh = -1, hintShow = null, keyFocus = false, focus = 0;
  const hints = () => S.opts.mistakes;
  function renderAll() {
    A = analyze();
    const st = {
      clues: puz.clues, parcels,
      bad: hints() ? A.bad : null, badStamp: hints() ? A.badStamp : null, stuck: hints() ? A.stuck : null,
      drag: drag && drag.box, focus: keyFocus && !done ? focus : null,
    };
    const L = sheetSVG(n, st, { fresh, hint: hintShow && hintShow.clue, hintParcel: hintShow && hintShow.parcel });
    fresh = -1;
    const b = $("board"), px = Math.round(n * cs * 352 / WB);
    b.setAttribute("viewBox", "0 0 352 356");
    b.setAttribute("width", px); b.setAttribute("height", Math.round(px * 356 / 352));
    if (!b.dataset.lay) { b.innerHTML = '<g class="l0"></g><g class="l1"></g><g class="l2"></g><g class="l3"></g>'; b.dataset.lay = "1"; }
    // only the layers that changed are redrawn (a drag redraws just the top one)
    [L.shell, L.slices, L.top].forEach((h, i) => { const g = b.children[i]; if (g._h !== h) { g.innerHTML = h; g._h = h; } });
    b.classList.toggle("won", !!done);
    b.setAttribute("aria-label", `Tart, ${n} by ${n}, ${parcels.length} slice${parcels.length === 1 ? "" : "s"} placed`);
  }

  // the top: just the size and the difficulty (endless only, like Little Constellations)
  function renderChrome() {
    $("sizes").innerHTML = SIZES.map(s => `<button class="tab" data-n="${s}" aria-pressed="${s === n}">${s}×${s}</button>`).join("");
    $("diffs").innerHTML = DIFFS.map(d => `<button class="tab" data-d="${d}" aria-pressed="${d === diff}">${DIFF_NAME[d]}</button>`).join("");
    const bk = bestKey();
    clock.best = S.best[bk] ? S.best[bk] / 1000 : null;
    HOUSE_STATUS.chip($("num"), [["Solved", Number(S.solved[bk]) || 0]]);
    $("undo-btn").disabled = !hist.length || done;
    $("restart-btn").disabled = (!parcels.length && !hist.length) || done;
    $("hint-btn").disabled = done;
    const sb = $("sound-btn");
    sb.innerHTML = HOUSE_ICONS.svg(S.opts.sound ? "sound" : "sound-off");
    sb.setAttribute("aria-pressed", String(!!S.opts.sound));
    sb.setAttribute("aria-label", S.opts.sound ? "Sound on" : "Sound off");
    sb.classList.toggle("muted", !S.opts.sound);
  }
  const bestKey = () => "endless-" + comboKey();

  // ---------- changing parcels ----------
  // pick a fruit no neighbouring slice uses
  function paperFor(p, list) {
    const used = new Set();
    list.forEach(q => {
      const touch = q.r <= p.r + p.h && q.r + q.h >= p.r && q.c <= p.c + p.w && q.c + q.w >= p.c;
      if (touch) used.add(q.k);
    });
    const st = cellsOf(p).map(x => clueAt[x]).find(i => i >= 0);
    const F = TART.FRUITS.length, pref = st != null && st >= 0 ? st % F : 0;
    for (let t = 0; t < F; t++) { const k = (pref + t) % F; if (!used.has(k)) return k; }
    return pref;
  }
  const snap = () => JSON.stringify(parcels);
  function commit(before) {
    if (before !== snap()) hist.push(before);
    if (hist.length > 200) hist.splice(0, hist.length - 200);
    afterChange();
  }
  function place(box) {
    const before = snap();
    const overl = q => q.r < box.r + box.h && q.r + q.h > box.r && q.c < box.c + box.w && q.c + q.w > box.c;
    const keep = parcels.filter(q => !overl(q));
    const p = { r: box.r, c: box.c, h: box.h, w: box.w };
    p.k = paperFor(p, keep);
    parcels = keep.concat([p]);
    fresh = parcels.length - 1;
    const { ok } = check(p);
    SND.wrap(ok);
    if (ok) SND.buzz("light", 0.04);   // the right size: the 'ding-ding'
    if (!ok && hints()) SND.boop();
    commit(before);
    react("place", p);
  }
  function unwrapAt(x) {
    const i = parcels.findIndex(q => cellsOf(q).includes(x));
    if (i < 0) return false;
    const before = snap();
    parcels = parcels.filter((_, j) => j !== i);
    SND.unwrap();
    commit(before);
    react("unwrap");
    return true;
  }
  function afterChange() {
    hintShow = null;
    renderAll();
    renderChrome();
    persist();
    if (A.won) { win(); return; }
    if (A.full) { say(hints() ? "Every square is filled, but a <b>pink</b> slice isn't right yet. Tap me for a clue!" : "Every square is filled, but a slice isn't right yet. Each needs one number, matching its size.", "oops"); pose("think", 1800); }
  }
  function undo() {
    if (!hist.length || done) return;
    parcels = JSON.parse(hist.pop());
    SND.tap(); SND.buzz("light");
    afterChange();
    react("undo");
  }
  function restart() {
    if (done || !parcels.length) return;
    hist.push(snap());
    parcels = [];
    SND.unwrap(); SND.buzz("light");
    afterChange();
    react("restart");
  }

  // ---------- toast ----------
  let nudged = false, toastT = 0;
  function toast(msg, ms = 3800) {
    const t = $("toast");
    t.innerHTML = msg; t.hidden = false;
    t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(hideToast, ms);
  }
  function hideToast() { const t = $("toast"); t.classList.remove("show"); t.hidden = true; }
  // ---------- Camel's line: the hint under the sheet changes with what you do ----------
  const HINT0 = "<b>Drag</b> to cut a slice. <b>Tap</b> one to lift it off. Stuck? Tap Hint.";
  const WIN_LINE = "<b>The tart is ready!</b> Every slice fits.";
  function say(html, kind = "") {
    const h = $("hint");
    if (h.innerHTML === html && h.dataset.kind === kind) return;
    h.innerHTML = html; h.dataset.kind = kind;
    h.className = "hint" + (kind ? " " + kind : "");
    if (!reduced()) { h.classList.remove("pop"); void h.offsetWidth; h.classList.add("pop"); }
  }
  // Camel strikes a pose for a moment, then goes back to idle
  let poseT = 0;
  function pose(p, ms) {
    if (done) return;
    const m = $("mabel");
    m.classList.remove("peek"); void m.offsetWidth; m.classList.add("peek");
    m.innerHTML = ART.camel(p);
    clearTimeout(poseT);
    poseT = setTimeout(() => { if (!done) m.innerHTML = ART.camel("idle"); }, ms);
  }
  const num = k => ["no", "one", "two", "three", "four"][k] || String(k);
  // why a parcel is wrong, in Camel's words
  function why(p) {
    const { st } = check(p), a = p.h * p.w;
    if (!st.length) return "That slice has <b>no number</b>. Every slice needs exactly one.";
    if (st.length > 1) return `That slice has <b>${num(st.length)} numbers</b>. Each one gets its own slice!`;
    const k = puz.clues[st[0]][2];
    return `That's <b>${a} square${a === 1 ? "" : "s"}</b>, but its number says <b>${k}</b>. ${a < k ? "Make it bigger!" : "Make it smaller!"}`;
  }
  // a plain count: no cheer in front of it (Jaime, 2026-12-28: grown-up, not kiddish)
  function progressLine() {
    const right = parcels.filter(p => check(p).ok).length, total = puz.clues.length;
    if (right === total - 1) return `Just <b>one</b> slice to go.`;
    return `<b>${right}</b> of ${total} slices placed.`;
  }
  // say something about the parcel just placed (p), or about the last action
  function react(what, p) {
    if (done) return;
    if (what === "place") {
      if (hints() && !check(p).ok) { say(why(p), "oops"); pose("think", 1800); return; }
      if (hints() && A.stuck.size) {
        const i = [...A.stuck][0];
        say(`Hmm, that <b>${puz.clues[i][2]}</b> has no room left. Lift off a neighbour to make space.`, "oops"); pose("think", 1800); return;
      }
      if (A.full) return; // afterChange says the full-sheet line
      say(hints() ? progressLine() : `Placed! <b>${parcels.length}</b> slice${parcels.length === 1 ? "" : "s"} so far.`);
    } else if (what === "unwrap") say("Lifted off. Try another shape for it.");
    else if (what === "undo") say(parcels.length ? "Undone. Back one step." : HINT0);
    else if (what === "restart") say("A fresh start. Cut anywhere you like!");
  }
  let soundHinted = false;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) soundHinted = false; });

  // ---------- pointer: drag to draw, tap to unwrap ----------
  const board = $("board");
  function cellAt(e, lift) {
    const rect = board.getBoundingClientRect(), U = WB / n;
    const scale = rect.width / 352;   // tart units
    const x = (e.clientX - rect.left) / scale - GX;
    const y = (e.clientY - rect.top) / scale - GX - (lift ? U * 0.28 : 0);
    const c = Math.max(0, Math.min(n - 1, Math.floor(x / U))), r = Math.max(0, Math.min(n - 1, Math.floor(y / U)));
    return { r, c, inside: x >= -U * 0.4 && y >= -U * 0.6 && x < n * U + U * 0.4 && y < n * U + U * 0.4 };
  }
  function boxOf(a, b) {
    const r = Math.min(a.r, b.r), c = Math.min(a.c, b.c), h = Math.abs(a.r - b.r) + 1, w = Math.abs(a.c - b.c) + 1;
    const box = { r, c, h, w };
    const st = []; for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) { const s = clueAt[(r + i) * n + c + j]; if (s >= 0) st.push(s); }
    box.n = st.length; box.ok = st.length === 1 && puz.clues[st[0]][2] === h * w;
    return box;
  }
  function showTag(box, at) {
    const t = $("tag");
    if (!box || (box.h * box.w === 1)) { t.hidden = true; return; }
    t.hidden = false;
    t.textContent = `${box.h} × ${box.w} = ${box.h * box.w}`;
    t.className = "sizetag" + (box.ok ? " ok" : box.n >= 2 ? "" : " plain");
    // float above the finger's square (or below it, near the top edge)
    const rect = board.getBoundingClientRect(), wrap = $("board-wrap").getBoundingClientRect();
    const scale = rect.width / 352, U = WB / n;
    let x = rect.left - wrap.left + (GX + (at.c + 0.5) * U) * scale;
    let y = rect.top - wrap.top + (GX + at.r * U) * scale - (drag && drag.touch ? U * 0.55 * scale + 18 : 8);
    if (y < -26) y = rect.top - wrap.top + (GX + (at.r + 1) * U) * scale + 40;
    x = Math.max(56, Math.min(wrap.width - 56, x));
    t.style.left = x + "px"; t.style.top = y + "px";
  }
  board.addEventListener("pointerdown", e => {
    if (done || !puz || e.button > 0) return;
    if (!e.isPrimary) { cancelDrag(); return; }
    e.preventDefault();
    try { board.setPointerCapture(e.pointerId); } catch { /* fine */ }
    keyFocus = false;
    const a = cellAt(e, false);
    drag = { a, b: a, moved: false, touch: e.pointerType !== "mouse", id: e.pointerId, box: null, area: 1 };
    if (S.opts.sound && SND.asleep() && !soundHinted) { soundHinted = true; toast(HOUSE_ICONS.svg("sound") + " Tap anywhere for sound", 2600); }
    SND.tick(1); SND.buzz("select");   // the first square (a tap to unwrap gets just this one)
  });
  board.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const b = cellAt(e, drag.touch);
    if (b.r === drag.b.r && b.c === drag.b.c) return;
    drag.b = b;
    if (b.r !== drag.a.r || b.c !== drag.a.c) drag.moved = true;
    drag.box = drag.moved ? boxOf(drag.a, b) : null;
    const area = drag.box ? drag.box.h * drag.box.w : 1;
    if (area !== drag.area) { drag.area = area; SND.tick(area); SND.buzz("select"); }   // one tick per new size
    renderAll();
    showTag(drag.box, b);
  });
  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag; drag = null;
    $("tag").hidden = true;
    if (d.moved && d.box) { place(d.box); return; }
    // a tap: unwrap the parcel here, or wrap a lone 1 stamp
    const x = d.a.r * n + d.a.c;
    if (unwrapAt(x)) return;
    const s = clueAt[x];
    if (s >= 0 && puz.clues[s][2] === 1) { place(boxOf(d.a, d.a)); return; }
    renderAll();
  }
  function cancelDrag() { if (drag) { drag = null; $("tag").hidden = true; renderAll(); } }
  board.addEventListener("pointerup", endDrag);
  board.addEventListener("pointercancel", cancelDrag);
  board.addEventListener("lostpointercapture", e => { if (drag && e.pointerId === drag.id) endDrag(e); });
  // only a box being drawn by a finger or the mouse (the keyboard's box has no pointer id): it is dropped, nothing is wrapped
  function dropStale() { if (drag && drag.id !== undefined) cancelDrag(); }
  // safety net: some phones (in the app) now and then never say the finger lifted, and the dashed box and its size tag
  // stayed on the sheet until it was touched again. With no finger on the glass nothing is held, and nothing stays held
  // in the background.
  window.addEventListener("touchend", e => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", e => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());
  board.addEventListener("contextmenu", e => e.preventDefault());

  // ---------- keyboard: arrows move, Enter starts and finishes a box, Delete unwraps ----------
  let kAnchor = null;
  board.addEventListener("focus", () => { if (!drag) { keyFocus = true; renderAll(); } });
  board.addEventListener("blur", () => { keyFocus = false; kAnchor = null; if (puz) renderAll(); });
  board.addEventListener("keydown", e => {
    if (done || !puz) return;
    const r = Math.floor(focus / n), c = focus % n;
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (mv) {
      e.preventDefault();
      const nr = Math.max(0, Math.min(n - 1, r + mv[0])), nc = Math.max(0, Math.min(n - 1, c + mv[1]));
      focus = nr * n + nc; keyFocus = true;
      if (kAnchor) { drag = { box: boxOf(kAnchor, { r: nr, c: nc }) }; SND.tick(drag.box.h * drag.box.w); }
      renderAll(); if (kAnchor) showTag(drag.box, { r: nr, c: nc });
      drag = null;
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!kAnchor) { kAnchor = { r, c }; SND.tick(1); return; }
      const box = boxOf(kAnchor, { r, c }); kAnchor = null; $("tag").hidden = true;
      if (box.h * box.w === 1) { if (!unwrapAt(focus) && clueAt[focus] >= 0 && puz.clues[clueAt[focus]][2] === 1) place(box); }
      else place(box);
    } else if (e.key === "Escape") { kAnchor = null; $("tag").hidden = true; renderAll(); }
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); unwrapAt(focus); }
  });
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !modalOpen()) { e.preventDefault(); undo(); }
    if (e.key === "Escape") { ["help", "settings", "new-ask"].forEach(id => { if (!$(id).hidden) closeModal($(id)); }); if (!$("win").hidden) admire(); }
  });

  // ---------- Camel's hint ----------
  let hintT = 0;
  function giveHint() {
    if (done || !puz) return;
    const m = $("mabel");
    m.classList.remove("peek"); void m.offsetWidth; m.classList.add("peek");
    m.innerHTML = ART.camel("think");
    clearTimeout(hintT); clearTimeout(poseT);
    hintT = setTimeout(() => { m.innerHTML = ART.camel("idle"); hintShow = null; if (puz) renderAll(); }, 3200);
    SND.hint(); SND.buzz("select");
    const A2 = analyze();
    const solOf = i => { const [r, c, h, w] = puz.sol[i]; return { r, c, h, w }; };
    const same = (p, q) => p.r === q.r && p.c === q.c && p.h === q.h && p.w === q.w;
    // 1: a parcel that breaks a rule
    const bad = parcels.findIndex((_, i) => A2.bad.has(i));
    if (bad >= 0) {
      const { st } = check(parcels[bad]);
      hintShow = { parcel: bad }; renderAll();
      tip(st.length === 0 ? "This slice has no number. Every slice needs exactly one." : st.length > 1 ? "This slice has more than one number. Each slice holds just one." : `This slice is ${parcels[bad].h * parcels[bad].w} squares, but its number says ${puz.clues[st[0]][2]}.`);
      return;
    }
    // 2: a right-sized parcel in the wrong spot
    const wrong = parcels.findIndex(p => { const { st } = check(p); return !same(p, solOf(st[0])); });
    if (wrong >= 0) {
      hintShow = { parcel: wrong }; renderAll();
      tip("This slice fits its number, but it won't work out here. Try another shape for it.");
      return;
    }
    // 3: the unwrapped stamp with the fewest ways to fit
    let best = -1, bestWays = 1e9;
    puz.clues.forEach(([r, c, k], i) => {
      if (parcels.some(p => same(p, solOf(i)))) return;
      let ways = 0;
      for (let h = 1; h <= k; h++) {
        if (k % h) continue;
        const w = k / h;
        for (let r0 = Math.max(0, r - h + 1); r0 <= r && r0 + h <= n; r0++) for (let c0 = Math.max(0, c - w + 1); c0 <= c && c0 + w <= n; c0++) {
          let fine = true;
          for (let a = 0; a < h && fine; a++) for (let b = 0; b < w; b++) { const x = (r0 + a) * n + c0 + b; if ((clueAt[x] >= 0 && clueAt[x] !== i) || A2.own[x] >= 0) { fine = false; break; } }
          if (fine) ways++;
        }
      }
      if (ways < bestWays) { bestWays = ways; best = i; }
    });
    if (best < 0) return;
    hintShow = { clue: best }; renderAll();
    const k = puz.clues[best][2];
    tip(k === 1 ? "A 1 is a slice all by itself. Tap it to place it." : bestWays === 1 ? `This ${k} has only one way to fit. Can you find it?` : `Try this ${k} next. It only has ${bestWays} ways to fit.`);
  }
  const tip = msg => say(msg, "tip");
  $("mabel").addEventListener("click", giveHint);

  // ---------- the win ----------
  // ONE continuous build to one finale, timed on Pudding & Co.'s win show (icing-on-top/js/app.js): one fruit takes
  // over the whole tart as its finale (a new fruit each tart, round the seven). Its glaze sweeps out from the top-left
  // corner over the patchwork as the numbers melt away and the tart steps forward and lifts in a warm glow; the corner
  // toppings land one by one, the cream dome and centrepiece rise, the gold leaf settles on it, and the P & Co. card
  // drops in with a small swing; the glow swells, then the card. A tap (after a short grace) skips to the end.
  let winTimers = [], raf = 0;
  const later = (fn, ms) => winTimers.push(setTimeout(fn, ms));
  const T = { sweep0: .35, sweep1: 2.0, fwd0: .35, fwd1: 2.85, glow0: 1.95, glow1: 2.85, tops0: 2.9, tops1: 4.2, rise0: 4.25, rise1: 4.7,
    gold0: 4.85, gold1: 5.3, card0: 5.65, card1: 6.35, swell0: 6.5, swell1: 7.9, end: 8.6 };
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const popc = x => { x = Math.max(0, Math.min(1, x)); return x <= 0 ? 0 : x < .6 ? (x / .6) * 1.18 : 1.18 - .18 * ((x - .6) / .4); };
  const GRACE = 1200;
  let showEnd = null, ateTap = false, showT0 = 0, skipChip = null;
  function chipOff() { if (skipChip) { skipChip.remove(); skipChip = null; } }
  function guardShow(e) {
    if (e.type === "click") { if (showEnd || ateTap) { e.preventDefault(); e.stopPropagation(); } ateTap = false; return; }
    if (e.type === "pointerdown") ateTap = false;
    if (!showEnd) return;
    if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    if (e.type === "pointerdown") ateTap = true;
    if (performance.now() - showT0 < GRACE) return;
    showEnd();
  }
  ["pointerdown", "click", "keydown"].forEach(t => document.addEventListener(t, guardShow, true));
  // the finale layer (the board's top layer): the finale base revealed by a growing circle, then the live pieces
  let F = null;
  function finaleBuild(kind) {
    const b = $("board");
    if (!b.dataset.lay) renderAll();
    const CX = TART.CX, CY = TART.CY;
    // the gold leaf is its own beat: lift it off the centrepiece (or give the centrepiece one)
    let show = TART.tartCentre(kind), gold = "";
    show = show.replace(/<g transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)"><use href="#gold_b"\/><\/g>/, (m, x, y, k) => { gold = `<g transform="translate(${CX + +x} ${CY + +y}) scale(${k})"><use href="#gold_b"/></g>`; return ""; });
    if (!gold) gold = `<g transform="translate(${CX + 6} ${CY - 5}) scale(1.7)"><use href="#gold_b"/></g>`;
    const tops = TART.tops(kind);
    const g = b.children[3];
    g.innerHTML = `<clipPath id="pl-rv"><circle cx="${GX}" cy="${GX}" r="0"/></clipPath>`
      + `<g clip-path="url(#pl-rv)"><image href="${TART.base(kind)}" x="0" y="0" width="352" height="356"/></g>`
      + `<clipPath id="pl-sc"><path d="${TART.shellClip}"/></clipPath><g clip-path="url(#pl-sc)"><circle class="f-ring" cx="${GX}" cy="${GX}" r="0" fill="none" stroke="${TART.glaze(kind)}" stroke-width="8" opacity=".35"/></g>`
      + tops.map(t => `<g class="f-top" style="display:none">${t.svg}</g>`).join("")
      + `<g class="f-show" style="display:none">${show}</g><g class="f-gold" style="display:none">${gold}</g><g class="f-card" style="display:none"></g>`;
    const goldAt = gold.match(/translate\(([-\d.]+) ([-\d.]+)\)/);
    F = { kind, g, rv: g.querySelector("#pl-rv circle"), ring: g.querySelector(".f-ring"), tops: [...g.querySelectorAll(".f-top")].map((el, i) => ({ el, x: tops[i].x, y: tops[i].y })),
      show: g.querySelector(".f-show"), gold: g.querySelector(".f-gold"), gx: +goldAt[1], gy: +goldAt[2], card: g.querySelector(".f-card"), CX, CY };
  }
  const about = (x, y, s, extra = "") => `translate(${x} ${y}) scale(${s.toFixed(3)})${extra} translate(${-x} ${-y})`;
  // draw the show at time t (seconds); still: no lift or glow (a finished tart reloaded)
  function frame(t, still) {
    if (!F) return;
    const b = $("board"), glow = $("glow");
    const g = still ? 0 : ease((t - T.fwd0) / (T.fwd1 - T.fwd0));
    b.style.transform = g ? `translateY(${(4 * g).toFixed(1)}px) scale(${(1 + .025 * g).toFixed(3)})` : "";   // a small step forward that never covers the chips above (Picky)
    const gl = still ? 0 : ease((t - T.glow0) / (T.glow1 - T.glow0)), sw = 1 + .05 * ease((t - T.swell0) / (T.swell1 - T.swell0));
    glow.style.opacity = gl.toFixed(3); glow.style.transform = `translate(-50%, -50%) scale(${(gl * sw).toFixed(3)})`;
    $("lift").style.opacity = (g * .9).toFixed(3); $("lift").style.transform = `translateX(-50%) scaleX(${(1 + .1 * g).toFixed(3)})`;
    const R = 470 * ease((t - T.sweep0) / (T.sweep1 - T.sweep0));
    F.rv.setAttribute("r", R.toFixed(1));
    F.ring.setAttribute("r", (R + 3).toFixed(1)); F.ring.style.display = R > 0 && R < 470 ? "" : "none";
    b.children[2].style.opacity = (1 - ease((t - .35) / 1.05)).toFixed(3);   // the numbers melt away
    F.tops.forEach((o, i) => {
      const t0 = T.tops0 + i / F.tops.length * (T.tops1 - T.tops0 - .2), p = popc((t - t0) / .26), drop = 1 - ease((t - t0) / .2);
      o.el.style.display = p > 0 ? "" : "none";
      if (p > 0) o.el.setAttribute("transform", `translate(0 ${(-34 * drop).toFixed(1)}) ` + about(o.x, o.y, p));
    });
    const ps = popc((t - T.rise0) / (T.rise1 - T.rise0));
    F.show.style.display = ps > 0 ? "" : "none";
    if (ps > 0) F.show.setAttribute("transform", about(F.CX, F.CY, ps));
    const qg = (t - T.gold0) / (T.gold1 - T.gold0), pg = popc(qg);
    F.gold.style.display = pg > 0 ? "" : "none";
    if (pg > 0) F.gold.setAttribute("transform", `translate(0 ${(-16 * (1 - ease(qg))).toFixed(1)}) ` + about(F.gx, F.gy, pg, ` rotate(${(-50 * (1 - ease(qg))).toFixed(1)})`));
    const q = (t - T.card0) / (T.card1 - T.card0);
    F.card.style.display = q > 0 ? "" : "none";
    if (q > 0) {
      const e = ease(q), swing = 10 * Math.sin(Math.min(1, q) * Math.PI * 2.2) * (1 - Math.min(1, q));
      F.card.setAttribute("transform", `translate(0 ${(-40 * (1 - e)).toFixed(1)})`); F.card.setAttribute("opacity", Math.min(1, q * 3).toFixed(2));
      F.card.innerHTML = TART.card(F.CX + 40, F.CY - 32, -8 + swing, 1.05);
    }
  }
  // a finished tart, as it's left after the show (a reload, or Admire)
  function finaleStill() { finaleBuild(finKind); frame(T.end, true); }
  function clearFx() {
    showEnd = null; chipOff();
    winTimers.forEach(clearTimeout); winTimers = [];
    cancelAnimationFrame(raf); raf = 0;
    F = null;
    const b = $("board");
    if (b.dataset.lay) { b.children[3].innerHTML = ""; b.children[2].style.opacity = ""; }
    b.style.transform = "";
    $("glow").style.opacity = "0"; $("lift").style.opacity = "0";
    $("controls").classList.remove("hide");
    $("foot").classList.remove("won");
    const m = $("mabel"); m.classList.remove("cheer", "waving"); m.innerHTML = ART.camel("idle");
  }
  function win() {
    SND.buzz("medium", 0.1);   // the solve (after the last slice's ding, past the 40 ms throttle)
    done = true;
    const t = Math.round(now());
    setRunning(false);
    elapsed = t; clock.reset(t / 1000);   // the clock and the card show the same time
    const bk = bestKey(), prev = S.best[bk];
    const isBest = !prev || t < prev;
    if (isBest) S.best[bk] = t;
    if (isBest) clock.won(t / 1000); clock.best = S.best[bk] / 1000;   // the chip's BEST after a win (a new one also goes to the friends' letters)
    S.solved[bk] = (Number(S.solved[bk]) || 0) + 1;
    S.wins = (S.wins || 0) + 1;   // every tart ever finished (read by the Arcade page)
    finKind = TART.FRUITS[(S.wins - 1) % TART.FRUITS.length];   // the finale fruit goes round the seven, tart by tart
    if (!Array.isArray(S.tarts)) S.tarts = [];
    if (!S.tarts.includes(finKind)) S.tarts.push(finKind);   // the menu and the museum: this tart is made
    persist();
    renderChrome();
    $("foot").classList.add("won");
    $("tag").hidden = true;
    clearTimeout(poseT);
    say(WIN_LINE, "yay");
    hideToast();
    const m = $("mabel");
    m.innerHTML = ART.camel("cheer", { happy: true }); m.classList.add("cheer");
    finaleBuild(finKind);
    const card = () => { showEnd = null; chipOff(); SND.buzz("success"); showCard(t, prev); };   // the very end
    showEnd = () => {
      winTimers.forEach(clearTimeout); winTimers = [];
      cancelAnimationFrame(raf); raf = 0;
      frame(T.end);
      m.classList.remove("cheer"); m.innerHTML = ART.camel("wave"); m.classList.add("waving");
      card();
    };
    showT0 = performance.now(); chipOff();
    skipChip = document.createElement("div"); skipChip.className = "skip-chip"; skipChip.textContent = "Tap to skip";
    skipChip.hidden = true; document.body.appendChild(skipChip);
    later(() => { if (skipChip) skipChip.hidden = false; }, GRACE);
    if (reduced()) {
      frame(T.end, true);
      SND.finale(0.05);
      SND.buzz("heavy", 0.3);
      later(card, 700);
      return;
    }
    const t0 = performance.now();
    const tick = () => { const s = (performance.now() - t0) / 1000; frame(Math.min(s, T.end)); if (s < T.end) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    // the sounds, on the beats
    later(() => SND.sweep(), T.sweep0 * 1000);
    for (let i = 0; i < 4; i++) {
      const at = T.tops0 + i / 4 * (T.tops1 - T.tops0 - .2) + .12;
      later(() => { SND.plop(i); if (i === 0 || i === 3) SND.buzz("light"); }, at * 1000);
    }
    later(() => { SND.rise(); SND.buzz("medium"); }, T.rise0 * 1000);
    later(() => SND.gold(), (T.gold0 + .12) * 1000);
    later(() => { SND.cardIn(); SND.buzz("heavy"); }, (T.card0 + .35) * 1000);
    later(() => SND.finale(0), T.swell0 * 1000);
    later(() => { m.classList.remove("cheer"); m.innerHTML = ART.camel("wave"); m.classList.add("waving"); }, (T.card1 + .3) * 1000);
    later(card, T.end * 1000);
  }
  function showCard(t, prev) {   // prev: this size + difficulty's best (ms) before this win
    // the game's own piece: the finished finale tart, small (friends stay off the win cards: Jaime, 2026-12-27)
    $("win-mabel").innerHTML = `<svg viewBox="0 0 352 356" aria-hidden="true"><image href="${TART.shell(5)}" width="352" height="356"/><image href="${TART.base(finKind)}" width="352" height="356"/>`
      + TART.tops(finKind).map(o => o.svg).join("") + TART.tartCentre(finKind) + `</svg>`;
    $("win-title").textContent = `${TART.NAME[finKind]} tart!`;
    $("win-what").textContent = `${n}×${n} · ${DIFF_NAME[diff]}`;
    $("win-time").textContent = fmt(t);
    HOUSE_CLOCK.bestLine($("win-best"), t / 1000, prev ? prev / 1000 : null);   // the house "New best time!" line, only on a real new best
    $("win").hidden = false;
    placeCard();
    $("next-btn").focus();
  }
  // centre the card on the tart, kept on screen (again after a resize or the phone turning, so its
  // buttons can't be left off the edge)
  function placeCard() {
    const c = $("wincard");
    const r = board.getBoundingClientRect(), cw = c.offsetWidth, ch = c.offsetHeight;
    const x = Math.max(8, Math.min(window.innerWidth - cw - 8, r.left + r.width / 2 - cw / 2));
    const y = Math.max(8, Math.min(window.innerHeight - ch - 8, r.top + r.height / 2 - ch / 2));
    c.style.left = x + "px"; c.style.top = y + "px";
  }
  function admire() {
    $("win").hidden = true;
    $("controls").classList.remove("hide");
    $("foot").classList.remove("won");
    renderChrome();
  }
  $("admire-btn").addEventListener("click", admire);
  $("win").addEventListener("click", e => { if (e.target === $("win")) admire(); });
  $("next-btn").addEventListener("click", () => {
    $("win").hidden = true;
    loadGame(n, diff, "new");
  });

  // ---------- modals ----------
  let lastFocus = null;
  function openModal(m) {
    lastFocus = document.activeElement; m.hidden = false; setRunning(false);
    const sh = m.querySelector(".sheet"); if (sh) sh.scrollTop = 0;
    const b = m.querySelector("[data-close], .btn"); if (b) b.focus({ preventScroll: true });
    if (m.id === "help") demoStart();
  }
  function closeModal(m) {
    m.hidden = true;
    if (m.id === "help") { demoStop(); if (!S.seenHelp) { S.seenHelp = true; save(); } }
    setRunning(true);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll(".modal:not(.win)").forEach(m => {
    // How to play closes on a tap anywhere (the sheet itself too); Settings only from outside it or its button
    m.addEventListener("click", e => { if (m.id === "help" || e.target === m || e.target.closest("[data-close]")) closeModal(m); });
  });

  // ---------- the animated how-to: a little 4x4 tart that plays itself ----------
  // clue: [r, c, n]; solution slices in the same order
  const DEMO = { clues: [[0, 2, 4], [2, 0, 2], [3, 1, 2], [1, 2, 6], [3, 3, 2]], sol: [[0, 0, 1, 4], [1, 0, 2, 1], [3, 0, 1, 2], [1, 1, 2, 3], [3, 2, 1, 2]] };
  const DSTEPS = [
    { cap: "Each square with a <b>number</b> belongs to one slice.", parcels: [], ms: 1500 },
    { cap: "<b>Drag</b> across the tart to cut a slice…", parcels: [], drag: [0, 0, 1, 2], ms: 450 },
    { cap: "<b>Drag</b> across the tart to cut a slice…", parcels: [], drag: [0, 0, 1, 3], ms: 450 },
    { cap: "<b>Drag</b> across the tart to cut a slice…", parcels: [], drag: [0, 0, 1, 4], ok: true, ms: 1000 },
    { cap: "…with <b>one number</b> inside, as big as the <b>number</b>. 1&nbsp;×&nbsp;4&nbsp;=&nbsp;4!", parcels: [0], ms: 1700 },
    { cap: "Two numbers in one slice? <b>No:</b> one number each.", parcels: [0], wrong: [1, 0, 2, 3], ms: 1900 },
    { cap: "<b>Tap</b> a slice to lift it off.", parcels: [0], wrongPlaced: true, tap: [2, 1], ms: 1500 },
    { cap: "Every number gets its own slice.", parcels: [0, 1, 2], ms: 1500 },
    { cap: "Fill <b>every square</b> to finish the tart!", parcels: [0, 1, 2, 3, 4], ms: 2400 },
  ];
  let demoT = 0, demoI = 0;
  function demoDraw() {
    const st = DSTEPS[demoI], N = 4, U = WB / N;
    const ps = st.parcels.map(i => { const [r, c, h, w] = DEMO.sol[i]; return { r, c, h, w, k: [0, 3, 2, 5, 1][i] }; });
    const extra = { clues: DEMO.clues, parcels: ps };
    if (st.wrong || st.wrongPlaced) {
      const [r, c, h, w] = st.wrong || [1, 0, 2, 3];
      ps.push({ r, c, h, w, k: 6 });
      extra.bad = new Set([ps.length - 1]); extra.badStamp = new Set([1, 3]);
    }
    if (st.drag) { const [r, c, h, w] = st.drag; extra.drag = { r, c, h, w, ok: !!st.ok, n: 1 }; }
    const L = sheetSVG(N, extra, { id: "dpl" });
    let svg = L.shell + L.slices + L.top;
    const hand = `<path d="M0,0 L0,24 L6,18 L11,29 L15,27 L10,16 L18,16 Z" fill="#fff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
    if (st.drag) {
      const [r, c, h, w] = st.drag;
      const x = GX + (c + w) * U - U * 0.45, y = GX + (r + h) * U - U * 0.5;
      svg += `<g transform="translate(${x},${y}) scale(1.5)">${hand}</g>`;
      svg += `<g transform="translate(${Math.min(GX + (c + w - 0.5) * U, 352 - 62)},${GX + r * U + 6}) scale(1.5)"><rect x="-38" y="-2" width="76" height="24" rx="12" fill="${st.ok ? "#c9ecd9" : "#fffaf3"}" stroke="${st.ok ? "#3f9e62" : O}" stroke-width="2.2"/><text x="0" y="15" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="14" fill="${st.ok ? "#2f7a4b" : "#5a4636"}">${h} × ${w} = ${h * w}</text></g>`;
    }
    if (st.tap) {
      const [r, c] = st.tap, x = GX + c * U + U * 0.5, y = GX + r * U + U * 0.5;
      svg += `<g transform="translate(${x},${y}) scale(1.5)"><circle r="14" fill="none" stroke="${O}" stroke-width="2" stroke-dasharray="3 4"/>${hand}</g>`;
    }
    const d = $("demo");
    d.setAttribute("viewBox", "0 0 352 356");
    d.innerHTML = svg;
    $("demo-cap").innerHTML = st.cap;
  }
  function demoStep() {
    demoDraw();
    const st = DSTEPS[demoI];
    demoT = setTimeout(() => { demoI = (demoI + 1) % DSTEPS.length; demoStep(); }, reduced() ? st.ms + 1200 : st.ms);
  }
  function demoStart() { demoStop(); demoI = 0; demoStep(); }
  function demoStop() { clearTimeout(demoT); }

  // ---------- settings ----------
  const opt = (id, name, apply) => {
    const el = $(id);
    el.checked = !!S.opts[name];
    el.addEventListener("change", () => { S.opts[name] = el.checked; save(); apply && apply(); });
  };
  opt("opt-mistakes", "mistakes", () => { if (puz) renderAll(); });
  opt("opt-sound", "sound", () => { SND.set(S.opts.sound); renderChrome(); if (S.opts.sound) SND.wrap(true); });
  $("sound-btn").addEventListener("click", () => {
    S.opts.sound = !S.opts.sound; save(); SND.set(S.opts.sound); $("opt-sound").checked = S.opts.sound; renderChrome();
    if (S.opts.sound) SND.wrap(true);
  });

  // ---------- wiring ----------
  $("sizes").addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (b && +b.dataset.n !== n) loadGame(+b.dataset.n, diff); });
  $("diffs").addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (b && b.dataset.d !== diff) loadGame(n, b.dataset.d); });
  $("undo-btn").addEventListener("click", undo);
  $("restart-btn").addEventListener("click", restart);
  // New asks first in the house box, but only when the sheet has parcels of yours on it
  $("new-btn").addEventListener("click", () => {
    if (puz && !done && parcels.length) openModal($("new-ask"));
    else loadGame(n, diff, "new");
  });
  $("ask-yes").addEventListener("click", () => { $("new-ask").hidden = true; loadGame(n, diff, "new"); });
  $("hint-btn").addEventListener("click", giveHint);
  HOUSE_CLOCK.mountSwitch($("settings-done").parentNode, $("settings-done"));   // "Show the clock", one switch for the whole arcade
  $("help-btn").addEventListener("click", () => openModal($("help")));
  $("settings-btn").addEventListener("click", () => openModal($("settings")));

  let rz = 0;
  window.addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(() => { if (!drag && puz) { layout(); renderAll(); } if (!$("win").hidden) placeCard(); }, 120);
  });

  $("mabel").innerHTML = ART.camel("idle");
  const cur = S.cur && SIZES.includes(S.cur.n) && DIFFS.includes(S.cur.diff) ? S.cur : { n: 5, diff: "easy" };
  loadGame(cur.n, cur.diff, "keep").then(() => { if (!S.seenHelp) openModal($("help")); });

  // for testing on a local server only
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) {
    window.__pp = {
      get puz() { return puz; }, get parcels() { return parcels; },
      solveIt(leave = 0) { const before = snap(); parcels = []; puz.sol.slice(0, puz.sol.length - leave).forEach(([r, c, h, w]) => { const p = { r, c, h, w }; p.k = paperFor(p, parcels); parcels.push(p); }); commit(before); },
      put(list) { list.forEach(b => place(Object.assign(boxOf({ r: b[0], c: b[1] }, { r: b[0] + b[2] - 1, c: b[1] + b[3] - 1 })))); },
    };
  }
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());
