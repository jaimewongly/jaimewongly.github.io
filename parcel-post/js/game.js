// Parcel Post: a Shikaku logic puzzle. Drawing parcels, saving, hints, the how-to and the win.
(() => {
  "use strict";
  const SIZES = [5, 7, 9, 12], DIFFS = ["easy", "medium", "hard"];
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const SHEETS = 50; // numbered sheets per size and difficulty
  const KEY = "parcel-post.v1";
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = id => document.getElementById(id);
  const O = ART.O;

  // ---------- saved state ----------
  const blank = () => ({ cur: { n: 5, diff: "easy" }, mode: "sheets", games: {}, best: {}, solved: {}, daily: {}, opts: { mistakes: true, sound: true }, seenHelp: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = blank(); }
  S.opts = Object.assign(blank().opts, S.opts || {});
  if (!["sheets", "endless", "daily"].includes(S.mode)) S.mode = "sheets";
  ["games", "best", "solved", "daily"].forEach(k => { if (!S[k] || typeof S[k] !== "object") S[k] = {}; });
  if (!S.cur || !SIZES.includes(S.cur.n) || !DIFFS.includes(S.cur.diff)) S.cur = blank().cur;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: play on without saving */ } };
  SND.set(S.opts.sound);

  // ---------- making puzzles (in a Web Worker when we can) ----------
  const hash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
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
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  // the daily sheet: 9x9, Medium on weekdays and Hard at the weekend
  const dailySpec = () => { const wd = new Date().getDay(); return { n: 9, diff: wd === 0 || wd === 6 ? "hard" : "medium" }; };

  // ---------- current game ----------
  let n, diff, idx, puz, parcels, hist, elapsed, done, gameKey, loadToken = 0;
  // the day the Daily on screen belongs to: fixed when the sheet is loaded, so a sheet started before
  // midnight and finished after it is still filed under the day it was dealt for
  let dailyKey = null;
  let clueAt = []; // cell -> clue index, or -1
  let cs = 48, pad = 8;
  const mode = () => S.mode;
  const comboKey = () => n + "-" + diff;
  function keyFor() {
    if (mode() === "daily") return "daily-" + dailyKey;
    return (mode() === "endless" ? "endless-" : "sheet-") + comboKey();
  }

  async function loadGame(nn, dd, force) {
    dailyKey = mode() === "daily" ? today() : null;
    if (dailyKey) { const d = dailySpec(); nn = d.n; dd = d.diff; }
    n = nn; diff = dd;
    if (mode() !== "daily") S.cur = { n, diff };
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
      idx = Number.isInteger(saved.idx) ? saved.idx : 0; puz = saved.p; parcels = saved.parcels; hist = Array.isArray(saved.hist) ? saved.hist : []; elapsed = saved.time || 0; done = !!saved.done;
    } else {
      let seed;
      if (dailyKey) { idx = 0; seed = hash("daily-" + dailyKey); }
      else if (mode() === "endless") { idx = -1; seed = force === "same" && puz ? puz.seed : (Math.random() * 4294967296) >>> 0; }
      else { idx = typeof force === "number" ? force : nextUnsolved(saved && Number.isInteger(saved.idx) ? saved.idx : -1); seed = hash("sheet-" + n + "-" + diff + "-" + idx); }
      const day = dailyKey;
      $("loading").hidden = false;
      const p = await makePuzzle(n, diff, seed);
      if (token !== loadToken) return;
      $("loading").hidden = true;
      puz = p; parcels = []; hist = []; elapsed = 0; done = false;
      const daily = day && S.daily[day];
      if (whole(daily) && wraps(p, daily.parcels)) { parcels = daily.parcels; done = true; elapsed = daily.time || 0; }
      else if (daily) {
        // a result that doesn't fit today's sheet was filed under the wrong day (a Daily started before
        // midnight and finished after). Hand it back to the day it was played for, and let today be played.
        const same = JSON.stringify(daily.parcels);
        const home = Object.keys(S.games).find(k => k.startsWith("daily-") && k !== "daily-" + day && S.games[k] && S.games[k].done && JSON.stringify(S.games[k].parcels) === same);
        if (home && !S.daily[home.slice(6)]) S.daily[home.slice(6)] = daily;
        delete S.daily[day];
      }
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
    if (done) { $("board").classList.add("won"); bowsAll(); }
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

  function nextUnsolved(after) {
    const solved = new Set(S.solved[comboKey()] || []);
    for (let s = 1; s <= SHEETS; s++) { const i = (after + s + SHEETS) % SHEETS; if (!solved.has(i)) return i; }
    return (after + 1 + SHEETS) % SHEETS;
  }

  function persist() {
    if (!puz) return;
    S.games[gameKey] = { idx, p: puz, parcels, hist: hist.slice(-200), time: Math.round(elapsed), done };
    save();
  }

  // ---------- timer ----------
  let running = false, tickStart = 0, tickId = 0;
  const fmt = ms => { const s = Math.floor(ms / 1000), m = Math.floor(s / 60); return m + ":" + String(s % 60).padStart(2, "0"); };
  const modalOpen = () => !$("help").hidden || !$("settings").hidden;
  function setRunning(want) {
    const go = want && !done && !!puz && !modalOpen() && !document.hidden && $("loading").hidden;
    if (go === running) { showTime(); return; }
    if (running) elapsed += performance.now() - tickStart;
    running = go;
    if (running) tickStart = performance.now();
    clearInterval(tickId);
    if (running) tickId = setInterval(showTime, 500);
    showTime();
    if (!running && puz) persist();
  }
  const now = () => elapsed + (running ? performance.now() - tickStart : 0);
  function showTime() {
    const t = $("timer");
    t.innerHTML = HOUSE_ICONS.svg("timer") + " " + fmt(now());
    t.classList.toggle("done", !!done);
  }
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
    const H = wide ? window.innerHeight - 200 : tall ? window.innerHeight - 500 : window.innerHeight - 310; // room for the title, buttons (and on phones, the tabs and Camel)
    const fit = Math.floor((Math.min(W, Math.max(H, 280)) - 2 * 8) / n);
    cs = Math.max(24, Math.min(wide || tall ? 150 : cw >= 600 ? 96 : 64, fit));
    pad = cs < 34 ? 6 : 8;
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

  // ---------- drawing the sheet ----------
  // one SVG: the kraft sheet, the squares, the parcels, the stamps, then the drag box on top
  function sheetSVG(N, C, P, st, opt = {}) {
    const W = N * C + P * 2;
    // glow-up (2026-12-25): the sheet lies on the post office's wooden wrapping table, brown kraft paper with its
    // squares marked, and the table's brass corner caps; the parcels wear printed wrapping paper (ART.paperDefs)
    const pat = (opt.id || "pl") + "pp";
    let s = ART.paperDefs(pat, C);
    s += `<rect x="1.5" y="5" width="${W - 3}" height="${W - 3}" rx="${C * 0.3}" fill="#b98250"/>`;
    s += `<rect class="sheet-edge" x="1.5" y="1.5" width="${W - 3}" height="${W - 3}" rx="${C * 0.3}" fill="#dfa86d" stroke="${O}" stroke-width="3"/>`;
    // a little wood grain round the table's rim
    const gr = [0.16, 0.5].map(f => `<path d="M${W * f},${P * 0.35} q${C * 0.6},${-P * 0.12} ${C * 1.2},0" stroke="#c98d52" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M${W * (f + 0.12)},${W - P * 0.4} q${C * 0.6},${P * 0.12} ${C * 1.2},0" stroke="#c98d52" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join("");
    s += gr;
    const ins = P * 0.42;
    s += `<rect x="${ins}" y="${ins}" width="${W - 2 * ins}" height="${W - 2 * ins}" rx="${C * 0.16}" fill="#e9c999" stroke="#a8703f" stroke-width="1.6"/>`;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      s += `<rect x="${P + c * C + 1.5}" y="${P + r * C + 1.5}" width="${C - 3}" height="${C - 3}" rx="${C * 0.11}" fill="${(r * 7 + c * 3) % 5 ? "#f6e3c2" : "#f3debb"}"/>`;
      if ((r * 5 + c * 3) % 4 === 0 && C >= 26) { const fx = P + c * C + C * (0.25 + ((r + c) % 3) * 0.17), fy = P + r * C + C * (0.3 + ((r * c) % 3) * 0.16);   // kraft fibres
        s += `<path d="M${fx},${fy} l${C * 0.16},${C * 0.04}" stroke="#e5c89b" stroke-width="1.2" stroke-linecap="round"/>`; }
    }
    const cap = Math.max(10, C * 0.42);
    [[0, 0, 0], [W, 0, 90], [W, W, 180], [0, W, 270]].forEach(([cx, cy, rot]) => {
      s += `<g transform="translate(${cx},${cy}) rotate(${rot})"><path d="M3,${cap} V${C * 0.3 > 3 ? 3 + C * 0.12 : 3} Q3,3 ${3 + C * 0.12},3 H${cap} L${cap * 0.55},${cap * 0.55} Z" fill="#f3c85a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><circle cx="${cap * 0.36}" cy="${cap * 0.36}" r="${Math.max(1.4, cap * 0.08)}" fill="#b98a2e"/></g>`;
    });
    s += `<g id="${opt.id || "pl"}">`;
    st.parcels.forEach((p, i) => {
      const inside = st.clues.findIndex(([r, c]) => r >= p.r && r < p.r + p.h && c >= p.c && c < p.c + p.w);
      const stamp = inside >= 0 ? [st.clues[inside][0] - p.r, st.clues[inside][1] - p.c] : null;
      s += `<g class="parcel${opt.fresh === i ? " wrap-in" : ""}" data-i="${i}">${ART.parcel(P + p.c * C, P + p.r * C, p.w, p.h, C, p.k, { stamp, bad: st.bad && st.bad.has(i), bow: st.bows && st.bows.has(i), pat })}</g>`;
    });
    s += `</g>`;
    st.clues.forEach(([r, c, k], i) => {
      const state = st.badStamp && st.badStamp.has(i) ? "bad" : st.stuck && st.stuck.has(i) ? "stuck" : "";
      s += ART.stamp(P + c * C + C / 2, P + r * C + C / 2, C * 0.64, k, i, state);
    });
    if (opt.hint != null) {
      const [r, c] = st.clues[opt.hint];
      s += `<circle class="stamp-hint" cx="${P + c * C + C / 2}" cy="${P + r * C + C / 2}" r="${C * 0.47}" fill="none" stroke="#f7b733" stroke-width="${Math.max(3, C * 0.08)}"/>`;
    }
    if (opt.hintParcel != null) {
      const p = st.parcels[opt.hintParcel];
      s += `<rect class="stamp-hint" x="${P + p.c * C + 1}" y="${P + p.r * C + 1}" width="${p.w * C - 2}" height="${p.h * C - 2}" rx="${C * 0.16}" fill="none" stroke="#f7b733" stroke-width="${Math.max(3, C * 0.08)}"/>`;
    }
    if (st.drag) {
      const d = st.drag;
      s += `<rect class="drag-box" x="${P + d.c * C + 2}" y="${P + d.r * C + 2}" width="${d.w * C - 4}" height="${d.h * C - 4}" rx="${C * 0.14}" fill="rgba(255,255,255,.38)" stroke="${d.ok ? "#3f9e62" : d.n >= 2 ? "#e05a6c" : O}" stroke-width="3" stroke-dasharray="8 6"/>`;
    }
    if (st.focus != null) {
      const r = Math.floor(st.focus / N), c = st.focus % N;
      s += `<rect class="focus-ring" x="${P + c * C + 1}" y="${P + r * C + 1}" width="${C - 2}" height="${C - 2}" rx="${C * 0.14}" fill="none" stroke="#5ccbc0" stroke-width="3"/>`;
    }
    return { svg: s, W };
  }

  let A = null, drag = null, fresh = -1, hintShow = null, keyFocus = false, focus = 0;
  const hints = () => S.opts.mistakes;
  function renderAll() {
    A = analyze();
    const st = {
      clues: puz.clues, parcels,
      bad: hints() ? A.bad : null, badStamp: hints() ? A.badStamp : null, stuck: hints() ? A.stuck : null,
      bows: done ? bowSet : null, drag: drag && drag.box, focus: keyFocus && !done ? focus : null,
    };
    const { svg, W } = sheetSVG(n, cs, pad, st, { fresh, hint: hintShow && hintShow.clue, hintParcel: hintShow && hintShow.parcel });
    fresh = -1;
    const b = $("board");
    b.setAttribute("viewBox", `0 0 ${W} ${W + 4}`);
    b.setAttribute("width", W); b.setAttribute("height", W + 4);
    b.innerHTML = svg;
    b.classList.toggle("won", !!done);
    b.setAttribute("aria-label", `Puzzle sheet, ${n} by ${n}, ${parcels.length} parcels wrapped`);
  }

  function renderChrome() {
    const daily = mode() === "daily";
    $("modes").innerHTML = [["sheets", HOUSE_ICONS.svg("envelope") + " Sheets", "Ready-made"], ["endless", HOUSE_ICONS.svg("endless") + " Endless", "New every time"], ["daily", HOUSE_ICONS.svg("daily") + " Daily", S.daily[today()] ? "Done today " + HOUSE_ICONS.svg("check") : "One a day"]]
      .map(([m, l, ds]) => `<button class="pm-card${mode() === m ? " on" : ""}" role="radio" data-m="${m}" aria-checked="${mode() === m}"><span class="nm">${l}</span><span class="ds">${ds}</span></button>`).join("");
    $("size-row").hidden = $("diff-row").hidden = daily;
    $("sizes").innerHTML = SIZES.map(s => `<button class="tab" data-n="${s}" aria-pressed="${s === n}">${s}×${s}</button>`).join("");
    $("diffs").innerHTML = DIFFS.map(d => {
      const all = (S.solved[n + "-" + d] || []).length >= SHEETS;
      return `<button class="tab" data-d="${d}" aria-pressed="${d === diff}">${DIFF_NAME[d]}${all && mode() === "sheets" ? '<span class="done"></span>' : ""}</button>`;
    }).join("");
    const bk = bestKey();
    $("best").textContent = S.best[bk] ? fmt(S.best[bk]) : "–";
    if (daily) { $("num-lbl").textContent = "today"; $("num").textContent = `${n}×${n} ${DIFF_NAME[diff]}`; }
    else if (mode() === "endless") { $("num-lbl").textContent = "wrapped"; $("num").textContent = String((S.solved["endless-" + comboKey()] || 0)); }
    else { $("num-lbl").textContent = "sheet"; $("num").textContent = `${idx + 1} of ${SHEETS}`; }
    $("new-btn").textContent = daily ? "Practice sheet" : "New sheet";
    $("undo-btn").disabled = !hist.length || done;
    $("restart-btn").disabled = (!parcels.length && !hist.length) || done;
    const sb = $("sound-btn");
    sb.innerHTML = HOUSE_ICONS.svg(S.opts.sound ? "sound" : "sound-off");
    sb.setAttribute("aria-pressed", String(!!S.opts.sound));
    sb.setAttribute("aria-label", S.opts.sound ? "Sound on" : "Sound off");
    sb.classList.toggle("muted", !S.opts.sound);
  }
  const bestKey = () => mode() === "daily" ? "daily" : (mode() === "endless" ? "endless-" : "") + comboKey();

  // ---------- changing parcels ----------
  // pick a paper colour no neighbouring parcel uses
  function paperFor(p, list) {
    const used = new Set();
    list.forEach(q => {
      const touch = q.r <= p.r + p.h && q.r + q.h >= p.r && q.c <= p.c + p.w && q.c + q.w >= p.c;
      if (touch) used.add(q.k);
    });
    const st = cellsOf(p).map(x => clueAt[x]).find(i => i >= 0);
    const pref = st != null && st >= 0 ? st % ART.PAPERS.length : 0;
    for (let t = 0; t < ART.PAPERS.length; t++) { const k = (pref + t) % ART.PAPERS.length; if (!used.has(k)) return k; }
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
    if (A.full) { say(hints() ? "Every square is wrapped, but a <b>pink</b> parcel isn't right yet. Tap me for a clue!" : "Every square is wrapped, but a parcel isn't right yet. Each needs one stamp, matching its size.", "oops"); pose("think", 1800); }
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
  const HINT0 = "<b>Drag</b> to wrap a parcel. <b>Tap</b> one to unwrap it. Stuck? Tap Camel.";
  const WIN_LINE = "<b>All delivered!</b> Every parcel has its bow.";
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
    if (!st.length) return "That parcel has <b>no stamp</b>. Every parcel needs exactly one.";
    if (st.length > 1) return `That parcel has <b>${num(st.length)} stamps</b>. Each one gets its own box!`;
    const k = puz.clues[st[0]][2];
    return `That's <b>${a} square${a === 1 ? "" : "s"}</b>, but its stamp says <b>${k}</b>. ${a < k ? "Make it bigger!" : "Make it smaller!"}`;
  }
  const CHEERS = ["Neatly wrapped!", "Perfect fit!", "Snug as a parcel!", "Ready to post!", "Lovely!"];
  let cheerI = 0;
  function progressLine() {
    const right = parcels.filter(p => check(p).ok).length, total = puz.clues.length;
    if (right * 2 === total || (right * 2 === total + 1 && total % 2)) return `Halfway there! <b>${right}</b> of ${total} parcels wrapped.`;
    if (right === total - 1) return `Just <b>one</b> parcel to go!`;
    return `${CHEERS[cheerI++ % CHEERS.length]} <b>${right}</b> of ${total} parcels wrapped.`;
  }
  // say something about the parcel just placed (p), or about the last action
  function react(what, p) {
    if (done) return;
    if (what === "place") {
      if (hints() && !check(p).ok) { say(why(p), "oops"); pose("think", 1800); return; }
      if (hints() && A.stuck.size) {
        const i = [...A.stuck][0];
        say(`Hmm, that <b>${puz.clues[i][2]}</b> has no room left. Unwrap a neighbour to make space.`, "oops"); pose("think", 1800); return;
      }
      if (A.full) return; // afterChange says the full-sheet line
      say(hints() ? progressLine() : `Wrapped! <b>${parcels.length}</b> parcel${parcels.length === 1 ? "" : "s"} so far.`);
    } else if (what === "unwrap") say("Unwrapped. Try another shape for it.");
    else if (what === "undo") say(parcels.length ? "Undone. Back one step." : HINT0);
    else if (what === "restart") say("A fresh start. Wrap anywhere you like!");
  }
  let soundHinted = false;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) soundHinted = false; });

  // ---------- pointer: drag to draw, tap to unwrap ----------
  const board = $("board");
  function cellAt(e, lift) {
    const rect = board.getBoundingClientRect();
    const scale = rect.width / (n * cs + pad * 2);
    const x = (e.clientX - rect.left) / scale - pad;
    const y = (e.clientY - rect.top) / scale - pad - (lift ? cs * 0.28 : 0);
    const c = Math.max(0, Math.min(n - 1, Math.floor(x / cs))), r = Math.max(0, Math.min(n - 1, Math.floor(y / cs)));
    return { r, c, inside: x >= -cs * 0.4 && y >= -cs * 0.6 && x < n * cs + cs * 0.4 && y < n * cs + cs * 0.4 };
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
    const scale = rect.width / (n * cs + pad * 2);
    let x = rect.left - wrap.left + (pad + (at.c + 0.5) * cs) * scale;
    let y = rect.top - wrap.top + (pad + at.r * cs) * scale - (drag && drag.touch ? cs * 0.55 * scale + 18 : 8);
    if (y < -26) y = rect.top - wrap.top + (pad + (at.r + 1) * cs) * scale + 40;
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
    if (e.key === "Escape") { ["help", "settings"].forEach(id => { if (!$(id).hidden) closeModal($(id)); }); if (!$("win").hidden) admire(); }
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
      tip(st.length === 0 ? "This parcel has no stamp. Every parcel needs exactly one." : st.length > 1 ? "This parcel has more than one stamp. Each parcel holds just one." : `This parcel is ${parcels[bad].h * parcels[bad].w} squares, but its stamp says ${puz.clues[st[0]][2]}.`);
      return;
    }
    // 2: a right-sized parcel in the wrong spot
    const wrong = parcels.findIndex(p => { const { st } = check(p); return !same(p, solOf(st[0])); });
    if (wrong >= 0) {
      hintShow = { parcel: wrong }; renderAll();
      tip("This parcel fits its stamp, but it won't work out here. Try another shape for it.");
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
    tip(k === 1 ? "A 1 is a parcel all by itself. Tap it to wrap it." : bestWays === 1 ? `This ${k} has only one way to fit. Can you find it?` : `Try this ${k} next. It only has ${bestWays} ways to fit.`);
  }
  const tip = msg => say(msg, "tip");
  $("mabel").addEventListener("click", giveHint);

  // ---------- the win ----------
  let winTimers = [], bowSet = new Set();
  const later = (fn, ms) => winTimers.push(setTimeout(fn, ms));
  // While the win plays, a tap or key anywhere (tabs and pickers too) finishes it and shows the card,
  // so a stray tap can't switch the game away. The click that follows that tap is eaten too.
  let showEnd = null, ateTap = false;
  function guardShow(e) {
    if (e.type === "click") { if (showEnd || ateTap) { e.preventDefault(); e.stopPropagation(); } ateTap = false; return; }
    if (e.type === "pointerdown") ateTap = false;
    if (!showEnd) return;
    e.preventDefault(); e.stopPropagation();
    if (e.type === "pointerdown") ateTap = true;
    showEnd();
  }
  ["pointerdown", "click", "keydown"].forEach(t => document.addEventListener(t, guardShow, true));
  function clearFx() {
    showEnd = null;
    winTimers.forEach(clearTimeout); winTimers = [];
    bowSet = new Set();
    $("sky").innerHTML = "";
    $("postmark").classList.remove("on", "lift");
    $("postmark").innerHTML = "";
    $("controls").classList.remove("hide");
    $("foot").classList.remove("won");
    const m = $("mabel"); m.classList.remove("cheer", "waving"); m.innerHTML = ART.camel("idle");
  }
  function bowsAll() { bowSet = new Set(parcels.map((_, i) => i)); renderAll(); }
  function win() {
    SND.buzz("medium", 0.1);   // the solve (after the last parcel's ding, past the 40 ms throttle)
    done = true;
    const t = Math.round(now());
    setRunning(false);
    elapsed = t;
    const bk = bestKey(), prev = S.best[bk];
    const isBest = !prev || t < prev;
    if (isBest) S.best[bk] = t;
    if (mode() === "sheets") { const L = S.solved[comboKey()] || (S.solved[comboKey()] = []); if (!L.includes(idx)) L.push(idx); }
    else if (mode() === "endless") S.solved["endless-" + comboKey()] = (S.solved["endless-" + comboKey()] || 0) + 1;
    else S.daily[dailyKey || today()] = { time: t, parcels };
    persist();
    renderChrome();
    showTime();
    $("foot").classList.add("won");
    $("tag").hidden = true;
    clearTimeout(poseT);
    say(WIN_LINE, "yay");
    hideToast();
    const m = $("mabel");
    m.innerHTML = ART.camel("cheer", { happy: true }); m.classList.add("cheer");
    // bows pop on in a ripple from the top-left corner
    const order = parcels.map((p, i) => [p.r + p.h / 2 + p.c + p.w / 2, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const card = () => { showEnd = null; SND.buzz("success"); showCard(t, isBest && !!prev, !prev); };   // the very end
    showEnd = () => {
      winTimers.forEach(clearTimeout); winTimers = [];
      $("sky").innerHTML = "";
      bowsAll();
      $("postmark").innerHTML = ART.postmark(); $("postmark").classList.add("on");
      m.classList.remove("cheer"); m.innerHTML = ART.camel("wave"); m.classList.add("waving");
      card();
    };
    if (reduced()) {
      bowsAll();
      $("postmark").innerHTML = ART.postmark(); $("postmark").classList.add("on");
      SND.twinkle(0.05);
      SND.buzz("heavy", 0.3);   // the postmark
      later(card, 700);
      return;
    }
    // the ripple: a wave rolls across the sheet from the top-left corner; each parcel hops as it
    // reaches it and its bow spins down onto the knot. Timing follows distance, so the wave reads clearly.
    const dist = parcels.map(p => p.r + p.h / 2 + p.c + p.w / 2), dMin = Math.min(...dist), dMax = Math.max(...dist);
    const SPAN = 950;   // the same on every sheet size (as on 5x5): the wave rolls a little quicker on bigger sheets
    const at = i => 250 + (dMax > dMin ? (dist[i] - dMin) / (dMax - dMin) : 0) * SPAN;
    order.forEach((i, k) => later(() => {
      bowSet.add(i);
      const g = board.querySelector(`.parcel[data-i="${i}"]`);
      if (g) {
        const p = parcels[i];
        const inside = puz.clues.findIndex(([r, c]) => r >= p.r && r < p.r + p.h && c >= p.c && c < p.c + p.w);
        const stamp = inside >= 0 ? [puz.clues[inside][0] - p.r, puz.clues[inside][1] - p.c] : null;
        g.innerHTML = ART.parcel(pad + p.c * cs, pad + p.r * cs, p.w, p.h, cs, p.k, { stamp, bow: true });
        const b = g.querySelector(".bowpop"); if (b) b.classList.add("spin");
        g.classList.remove("hop", "wave"); void g.getBBox; g.classList.add("wave");
      }
      SND.bow(0, k);
      if (k === 0 || k === order.length - 1) SND.buzz("light");   // the first and the last bow, not every one
    }, at(i)));
    const tPost = 250 + SPAN + 450;
    later(() => {
      $("postmark").innerHTML = ART.postmark(); $("postmark").classList.add("on");
      const w = $("board-wrap"); w.classList.remove("thud"); void w.offsetWidth; w.classList.add("thud");
      SND.thump(); SND.buzz("heavy");   // the postmark lands
      burst();
      SND.twinkle(0.25);
    }, tPost);
    later(() => { m.classList.remove("cheer"); m.innerHTML = ART.camel("wave"); m.classList.add("waving"); }, tPost + 900);
    later(card, tPost + 1700);   // after the burst has peaked and begun to drift down
  }
  // The postmark's burst: the game's own envelopes, stamps and bows fly out from the postmark,
  // spinning, then tumble down past the sheet.
  function burst() {
    const sky = $("sky"), pm = $("postmark").getBoundingClientRect(), r = board.getBoundingClientRect();
    const fills = ["#fffdf7", "#ffd3dc", "#cfe3fb", "#fff0a8", "#c9ecd9", "#e8d8f6"];
    const count = window.innerWidth < 600 ? 51 : 60, reach = Math.max(r.width, 300) * 0.85;   // 1.5x (Jaime)
    const ox = pm.left + pm.width * 0.27, oy = pm.top + pm.height / 2;   // the round date-stamp
    let h = "";
    for (let i = 0; i < count; i++) {
      const kind = i % 3, a = (i / count) * Math.PI * 2 + Math.random() * 0.3, d = reach * (0.3 + ((i * 0.618) % 1) * 0.7 + Math.random() * 0.15);   // near and far rings, so the burst fills out evenly
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d * 0.85 - 60, fall = 160 + Math.random() * 220;
      const s = kind === 0 ? 30 + Math.random() * 16 : kind === 1 ? 24 + Math.random() * 12 : 32 + Math.random() * 14;
      const art = kind === 0 ? ART.envelope(fills[i % fills.length]) : kind === 1 ? stampPiece(i) : bowPiece();
      h += `<div class="pop" style="left:${ox}px;top:${oy}px;--s:${s}px;--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;--fx:${(dx * 1.25).toFixed(0)}px;--fy:${(dy + fall).toFixed(0)}px;--r:${((Math.random() - 0.5) * 720).toFixed(0)}deg;--dur:${(2.3 + Math.random() * 0.9).toFixed(2)}s;animation-delay:${(Math.random() * 0.12).toFixed(2)}s">${art}</div>`;
    }
    sky.innerHTML = h;
    later(() => { sky.innerHTML = ""; }, 3800);
  }
  const stampPiece = i => {
    const face = ART.STAMPS[i % ART.STAMPS.length];
    return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><path d="${ART.stampPath(3, 3, 34, 34, 2.2)}" fill="#fffdf7" stroke="${ART.O}" stroke-width="2"/><rect x="9" y="9" width="22" height="22" rx="2" fill="${face}"/><path d="M17,19 c-3,-4 3,-6 3,-2 c0,-4 6,-2 3,2 l-3,3 z" fill="#fffdf7"/></svg>`;
  };
  const bowPiece = () => `<svg viewBox="-28 -21 56 44" xmlns="http://www.w3.org/2000/svg">${ART.bow(0, 0, 1)}</svg>`;
  function showCard(t, beat, first) {
    $("win-mabel").innerHTML = ART.camel("cheer", { happy: true });
    $("win-title").textContent = mode() === "daily" ? "Today's sheet is wrapped!" : "All wrapped up!";
    $("win-what").textContent = `${n}×${n} · ${DIFF_NAME[diff]}${mode() === "endless" ? " · Endless" : mode() === "daily" ? " · Daily" : ""}`;
    $("win-time").textContent = fmt(t);
    $("win-best").innerHTML = beat ? HOUSE_ICONS.svg("star") + " New best time!" : first ? HOUSE_ICONS.svg("star") + " Your first one!" : "best " + fmt(S.best[bestKey()]);
    $("next-btn").textContent = mode() === "daily" ? "Practice sheet →" : "Next sheet →";
    $("win").hidden = false;
    placeCard();
    $("next-btn").focus();
  }
  // centre the card on the sheet, kept on screen (again after a resize or the phone turning, so its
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
    $("postmark").classList.add("lift");
    $("controls").classList.remove("hide");
    $("foot").classList.remove("won");
    renderChrome();
  }
  $("admire-btn").addEventListener("click", admire);
  $("win").addEventListener("click", e => { if (e.target === $("win")) admire(); });
  $("next-btn").addEventListener("click", () => {
    $("win").hidden = true;
    if (mode() === "daily") { S.mode = "endless"; save(); loadGame(S.cur.n, S.cur.diff, "new"); return; }
    loadGame(n, diff, mode() === "endless" ? "new" : nextUnsolved(idx));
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

  // ---------- the animated how-to: a little 4x4 sheet that plays itself ----------
  // clue: [r, c, n]; solution parcels in the same order
  const DEMO = { clues: [[0, 2, 4], [2, 0, 2], [3, 1, 2], [1, 2, 6], [3, 3, 2]], sol: [[0, 0, 1, 4], [1, 0, 2, 1], [3, 0, 1, 2], [1, 1, 2, 3], [3, 2, 1, 2]] };
  const DSTEPS = [
    { cap: "Each <b>stamp</b> has a number.", parcels: [], ms: 1500 },
    { cap: "<b>Drag</b> across the sheet to draw a box…", parcels: [], drag: [0, 0, 1, 2], ms: 450 },
    { cap: "<b>Drag</b> across the sheet to draw a box…", parcels: [], drag: [0, 0, 1, 3], ms: 450 },
    { cap: "<b>Drag</b> across the sheet to draw a box…", parcels: [], drag: [0, 0, 1, 4], ok: true, ms: 1000 },
    { cap: "…with <b>one stamp</b> inside, as big as its <b>number</b>. 1&nbsp;×&nbsp;4&nbsp;=&nbsp;4!", parcels: [0], ms: 1700 },
    { cap: "Two stamps in one parcel? <b>No:</b> one stamp each.", parcels: [0], wrong: [1, 0, 2, 3], ms: 1900 },
    { cap: "<b>Tap</b> a parcel to unwrap it.", parcels: [0], wrongPlaced: true, tap: [2, 1], ms: 1500 },
    { cap: "Every stamp gets its own parcel.", parcels: [0, 1, 2], ms: 1500 },
    { cap: "Wrap <b>every square</b> to finish!", parcels: [0, 1, 2, 3, 4], bows: true, ms: 2400 },
  ];
  let demoT = 0, demoI = 0;
  function demoDraw() {
    const st = DSTEPS[demoI], C = 50, P = 8, N = 4;
    const ps = st.parcels.map(i => { const [r, c, h, w] = DEMO.sol[i]; return { r, c, h, w, k: [1, 0, 2, 3, 5][i] }; });
    const extra = { clues: DEMO.clues, parcels: ps, bows: st.bows ? new Set(ps.map((_, i) => i)) : null };
    if (st.wrong || st.wrongPlaced) {
      const [r, c, h, w] = st.wrong || [1, 0, 2, 3];
      ps.push({ r, c, h, w, k: 0 });
      extra.bad = new Set([ps.length - 1]); extra.badStamp = new Set([1, 3]);
    }
    if (st.drag) { const [r, c, h, w] = st.drag; extra.drag = { r, c, h, w, ok: !!st.ok, n: 1 }; }
    let { svg, W } = sheetSVG(N, C, P, extra, { id: "dpl" });
    if (st.drag) {
      const [r, c, h, w] = st.drag;
      const x = P + (c + w) * C - C * 0.45, y = P + (r + h) * C - C * 0.5;
      svg += `<g transform="translate(${x},${y})"><path d="M0,0 L0,24 L6,18 L11,29 L15,27 L10,16 L18,16 Z" fill="#fff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
      svg += `<g transform="translate(${Math.min(P + (c + w - 0.5) * C, W - 42)},${P + r * C + 4})"><rect x="-38" y="-2" width="76" height="24" rx="12" fill="${st.ok ? "#c9ecd9" : "#fffaf3"}" stroke="${st.ok ? "#3f9e62" : O}" stroke-width="2.2"/><text x="0" y="15" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="14" fill="${st.ok ? "#2f7a4b" : "#5a4636"}">${h} × ${w} = ${h * w}</text></g>`;
    }
    if (st.tap) {
      const [r, c] = st.tap, x = P + c * C + C * 0.5, y = P + r * C + C * 0.5;
      svg += `<g transform="translate(${x},${y})"><circle r="14" fill="none" stroke="${O}" stroke-width="2" stroke-dasharray="3 4"/><path d="M0,0 L0,24 L6,18 L11,29 L15,27 L10,16 L18,16 Z" fill="#fff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
    }
    const d = $("demo");
    d.setAttribute("viewBox", `0 0 ${W} ${W + 4}`);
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
  $("modes").addEventListener("click", e => {
    const b = e.target.closest("[data-m]");
    if (!b || b.dataset.m === S.mode) return;
    S.mode = b.dataset.m; save();
    const c = S.cur && SIZES.includes(S.cur.n) && DIFFS.includes(S.cur.diff) ? S.cur : { n: 5, diff: "easy" };
    loadGame(c.n, c.diff);
  });
  $("undo-btn").addEventListener("click", undo);
  $("restart-btn").addEventListener("click", restart);
  $("new-btn").addEventListener("click", () => {
    if (mode() === "daily") { S.mode = "endless"; save(); loadGame(S.cur.n, S.cur.diff, "new"); return; }
    loadGame(n, diff, mode() === "endless" ? "new" : nextUnsolved(idx));
  });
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
