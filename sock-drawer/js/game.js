// Sock Drawer: a cozy Norinori. Put 2 socks in every drawer; every sock sits next to exactly one
// partner (a pair); pairs never touch side by side.
(function () {
  const A = ART, N = NORI, AU = SD_AUDIO, { U, S, E } = N;
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => AU.play("tap"));
  const $ = (id) => document.getElementById(id);
  const KEY = "sockdrawer.v1";
  const TIER_NAMES = ["Gentle", "Tricky", "Tough"];

  // ---------- saved data ----------
  let save;
  try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { save = {}; }
  save = Object.assign({ done: {}, best: {}, slots: {}, hl: true, sound: true, seenHow: false, size: 8, tier: 0, daily: {} }, save);
  // a damaged save never stops the game: anything malformed is dropped
  const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o);
  if (!isObj(save)) save = { done: {}, best: {}, slots: {}, hl: true, sound: true, seenHow: false, size: 8, tier: 0, daily: {} };
  for (const k of ["done", "best", "slots", "daily"]) if (!isObj(save[k])) save[k] = {};
  if (save.ends !== undefined && !isObj(save.ends)) delete save.ends;
  if (save.ends) for (const k of Object.keys(save.ends)) { const e = save.ends[k]; if (!Array.isArray(e) || e.length !== 2 || !e.every(Number.isFinite)) delete save.ends[k]; }
  if (![6, 8, 10].includes(save.size)) save.size = 8;
  if (![0, 1, 2].includes(save.tier)) save.tier = 0;
  const okPacked = (p) => isObj(p) && Number.isInteger(p.n) && typeof p.r === "string" && typeof p.s === "string" && p.r.length === p.n * p.n && p.s.length === p.n * p.n;
  for (const k of Object.keys(save.slots)) {
    const sl = save.slots[k];
    if (!isObj(sl) || typeof sl.st !== "string" || (k === "E" && !okPacked(sl.packed))) delete save.slots[k];
  }
  if (save.dailyPuzzle && !(isObj(save.dailyPuzzle) && okPacked(save.dailyPuzzle.p))) delete save.dailyPuzzle;
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };
  AU.setOn(save.sound);

  // ---------- toast ----------
  let toastT;
  function toast(text) {
    const t = $("toast"); t.textContent = text; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }
  AU.setToast(toast);

  const fmt = (ms) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const tumbleSvg = (mood, o) => A.tumble(mood, o);
  const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

  // ---------- puzzles from the worker ----------
  let worker = null, wid = 0; const waiting = new Map();
  try {
    worker = new Worker("js/worker.js?v=20261220");
    worker.onmessage = (e) => { const f = waiting.get(e.data.id); waiting.delete(e.data.id); if (f) f(e.data.puzzle); };
    worker.onerror = () => { worker = null; };
  } catch (e) { worker = null; }
  function makePuzzle(n, tier, seed) {
    return new Promise((res) => {
      if (worker) { const id = ++wid; waiting.set(id, res); worker.postMessage({ id, n, tier, seed }); }
      else setTimeout(() => res(N.pack36(N.generate(n, tier, seed))), 30);
    });
  }
  const ahead = {}; // one puzzle made in advance per size and tier
  function prefetch(n, tier) {
    const k = n + "-" + tier;
    if (!ahead[k]) ahead[k] = makePuzzle(n, tier, (Math.random() * 2 ** 31) | 0);
  }
  function takeAhead(n, tier) {
    const k = n + "-" + tier; prefetch(n, tier);
    const p = ahead[k]; delete ahead[k]; return p;
  }

  // ---------- game state ----------
  let cur = null; // { slot, kind, label, P, G, st, hist, ms, hints, won, focus }
  let tStart = 0, ticker = null;

  function startGame(o) {
    endWinShow(); document.querySelectorAll(".spray").forEach((l) => l.remove()); SD_WASH.stop();
    $("play").classList.remove("won"); $("winOv").hidden = true; $("winOv").classList.remove("admiring");
    // o: { slot, kind, label, packed, idx }
    const P = N.unpack36(o.packed), G = N.prep(P), saved = save.slots[o.slot];
    cur = { ...o, P, G, st: new Int8Array(G.N), hist: [], ms: 0, hints: 0, won: false, focus: null, prev: null, looks: null };
    const resume = saved && saved.r === o.packed.r && !saved.won && saved.st.length === G.N;
    if (resume) {
      cur.st = Int8Array.from([...saved.st].map(Number)); cur.ms = saved.ms || 0; cur.hints = saved.hints || 0;
    }
    cur.colors = colorRegions(G, P.n);
    cur.prev = analyse();
    show("play");
    $("label").textContent = o.label;
    say(resume ? "Welcome back! Your socks are where you left them." : (o.kind === "level" && o.idx < 2 ? "Tip: a pair can stretch across two drawers. Each drawer just needs two socks." : opener()), "idle");
    render(); sizeBoard(); resumeClock();
    persist();
  }
  // drawer colours: neighbouring drawers never share one
  function colorRegions(G, n) {
    const adj = Array.from({ length: G.R }, () => new Set());
    for (let i = 0; i < G.N; i++) for (const j of G.nb[i]) if (G.reg[i] !== G.reg[j]) adj[G.reg[i]].add(G.reg[j]);
    const col = new Array(G.R).fill(-1), order = [...Array(G.R).keys()].sort((a, b) => adj[b].size - adj[a].size);
    order.forEach((r, k) => {
      const used = new Set([...adj[r]].map((x) => col[x]));
      let c = (r * 3) % A.DRAWERS.length; while (used.has(c)) c = (c + 1) % A.DRAWERS.length;
      col[r] = c;
    });
    return col.map((c) => deepen(A.DRAWERS[c]));
  }
  // drawer linings one step stronger than the art's palette, so drawers read by colour too on big boards
  function deepen(hex, t = 0.75) {
    const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), mx = Math.max(...v);
    return "#" + v.map((x) => Math.round(x - (mx - x) * t - 3).toString(16).padStart(2, "0")).join("");
  }
  const opener = () => ["Tap a square for a sock. Tap again for a dot.", "Two socks in every drawer, please!", "Pairs side by side are fine. Pairs touching is a mix-up!", "Tip: a pair can stretch across two drawers. Each drawer just needs two socks."][Math.floor(Math.random() * 3)];
  function persist() {
    if (!cur) return;
    save.slots[cur.slot] = { r: cur.packed.r, st: cur.st.join(""), ms: cur.ms + (tStart ? Date.now() - tStart : 0), hints: cur.hints, won: cur.won, packed: cur.packed, kind: cur.kind, label: cur.label, n: cur.n, tier: cur.tier };
    store();
  }

  // clock: runs only while the puzzle is on screen and unsolved
  function resumeClock() {
    pauseClock();
    if (!cur || cur.won || document.hidden || $("play").hidden) return;
    tStart = Date.now();
    ticker = setInterval(drawClock, 500); drawClock();
  }
  function pauseClock() {
    if (tStart && cur) cur.ms += Date.now() - tStart;
    tStart = 0; clearInterval(ticker); ticker = null;
  }
  const elapsed = () => cur.ms + (tStart ? Date.now() - tStart : 0);
  function drawClock() { if (cur) $("timer").textContent = fmt(elapsed()); }
  document.addEventListener("visibilitychange", () => { if (document.hidden) { pauseClock(); persist(); } else resumeClock(); });

  // ---------- reading the board ----------
  // groups of side-by-side socks: size 2 = a pair, 1 = lone, 3+ = mixed up
  function analyse(st = cur.st) {
    const { G } = cur, comp = new Int16Array(G.N).fill(-1), groups = [];
    for (let i = 0; i < G.N; i++) if (st[i] === S && comp[i] < 0) {
      const g = [i]; comp[i] = groups.length;
      for (let k = 0; k < g.length; k++) for (const j of G.nb[g[k]]) if (st[j] === S && comp[j] < 0) { comp[j] = groups.length; g.push(j); }
      groups.push(g);
    }
    const regCount = new Array(G.R).fill(0);
    for (let i = 0; i < G.N; i++) if (st[i] === S) regCount[G.reg[i]]++;
    const over = new Set(); regCount.forEach((c, r) => { if (c > 2) over.add(r); });
    const pairs = groups.filter((g) => g.length === 2);
    const mixed = groups.filter((g) => g.length > 2);
    const stuck = groups.filter((g) => g.length === 1 && G.nb[g[0]].every((j) => st[j] === E)); // no room for a partner
    const full = new Set(); // drawers with exactly 2 socks, each in a proper pair
    regCount.forEach((c, r) => {
      if (c !== 2) return;
      if (G.cellsOf[r].filter((i) => st[i] === S).every((i) => groups[comp[i]].length === 2)) full.add(r);
    });
    const won = pairs.length * 2 === groups.reduce((a, g) => a + g.length, 0) && regCount.every((c) => c === 2);
    return { comp, groups, pairs, mixed, stuck, over, full, won };
  }

  // Each pair the player makes gets a sock design. While there are no more pairs than designs (8),
  // every pair on the board looks different: a new pair takes its usual design if that one is free,
  // otherwise the next free one. A pair keeps its design for as long as it stays together (the one
  // exception: after more than 8 pairs drop back to 8, a pair sharing a design moves to a free one).
  // (Based on the player's own pairs, never the answer, so a design can't give anything away.)
  const homeLook = (key) => ((key * 7) + Math.floor(key / cur.P.n) * 3) % A.PAIRS.length;
  const pairId = (g) => Math.min(...g) + "-" + Math.max(...g);
  function syncLooks(info) {
    const old = cur.looks || new Map(), next = new Map(), used = new Set();
    const ids = info.pairs.map(pairId);
    // keep each pair's design; but once there are few enough pairs for all to differ, a leftover
    // repeat (from a moment with more than 8 pairs) moves to a free design
    const fits = ids.length <= A.PAIRS.length;
    ids.forEach((id) => { if (old.has(id) && !(fits && used.has(old.get(id)))) { next.set(id, old.get(id)); used.add(old.get(id)); } });
    ids.filter((id) => !next.has(id)).sort((x, y) => parseInt(x) - parseInt(y)).forEach((id) => {
      const home = homeLook(parseInt(id)), L = A.PAIRS.length;
      let pick = home;
      for (let d = 0; d < L; d++) if (!used.has((home + d) % L)) { pick = (home + d) % L; break; }
      next.set(id, pick); used.add(pick);
    });
    cur.looks = next;
  }
  const lookOf = (g) => A.PAIRS[cur.looks && cur.looks.has(pairId(g)) ? cur.looks.get(pairId(g)) : homeLook(Math.min(...g))];
  function cellsFor(info, st = cur.st, allHappy = false) {
    if (st === cur.st) syncLooks(info);
    const { G } = cur, n = cur.P.n, cells = {}, hl = save.hl;
    const k = (i) => Math.floor(i / n) + "," + (i % n);
    for (let i = 0; i < G.N; i++) if (st[i] === E) cells[k(i)] = { t: "dot" };
    info.groups.forEach((g) => {
      if (g.length === 2) {
        const [a, b] = g[0] < g[1] ? g : [g[1], g[0]], pr = lookOf(g);
        if (b === a + 1) { cells[k(a)] = { t: "sock", pair: pr, mood: "happy", peg: "r" }; cells[k(b)] = { t: "sock", pair: pr, mood: "happy", flip: true }; }
        else { cells[k(a)] = { t: "sock", pair: pr, mood: "happy", peg: "d" }; cells[k(b)] = { t: "sock", pair: pr, mood: "happy" }; }
      } else if (g.length === 1) {
        const stuck = G.nb[g[0]].every((j) => st[j] === E);
        cells[k(g[0])] = { t: stuck && hl ? "bad" : "sock", pair: A.LONE, mood: allHappy ? "happy" : stuck ? "worried" : "idle", tilt: -6 };
      } else g.forEach((i) => { cells[k(i)] = { t: hl ? "bad" : "sock", pair: A.LONE, mood: "worried", tilt: (i % 2 ? 6 : -6) }; });
    });
    return cells;
  }

  let lastPainted = null;
  function render() {
    const info = analyse(), cs = 56;
    const cells = cellsFor(info);
    if (lastPainted != null) { const c = cells[Math.floor(lastPainted / cur.P.n) + "," + (lastPainted % cur.P.n)]; if (c && c.t !== "dot") c.cls = "cellpop"; }
    let extra = "";
    if (cur.focus) {
      const n = cur.P.n;
      cur.focus.forEach((i) => { const x = 6 + (i % n) * cs, y = 6 + Math.floor(i / n) * cs; extra += `<rect class="focus" x="${x + 3}" y="${y + 3}" width="${cs - 6}" height="${cs - 6}" rx="8"/>`; });
    }
    if (kbd.on) { const n = cur.P.n, x = 6 + kbd.c * cs, y = 6 + kbd.r * cs; extra += `<rect x="${x + 2}" y="${y + 2}" width="${cs - 4}" height="${cs - 4}" rx="9" fill="none" stroke="#5aa9e6" stroke-width="4"/>`; }
    const b = A.board(regionsGrid(), cells, { cell: cs, badRegions: save.hl ? info.over : null, extra, colorOf: (r) => cur.colors[r] });
    drawLine(info);
    const svg = $("board");
    svg.setAttribute("viewBox", `0 0 ${b.size} ${b.size}`);
    svg.innerHTML = b.svg;
    cur.W = b.size;
    $("pairs").textContent = `${info.pairs.length}/${cur.G.R} pairs`;
    $("undo").disabled = !cur.hist.length || cur.won;
    $("hint").disabled = cur.won;
    lastPainted = null;
    return info;
  }
  // finished pairs hang on the line above the board (the newest few)
  // a clothesline svg as wide as it really is, so the socks never stretch
  function lineW(el) {
    const w = el.clientWidth || 390, h = el.clientHeight || 80;
    const W = Math.max(300, Math.round(w * 80 / h));
    el.setAttribute("viewBox", `0 0 ${W} 80`); el.setAttribute("preserveAspectRatio", "xMidYMin meet");
    return W;
  }
  function drawLine(info) {
    const el = $("playLine"), W = lineW(el), slots = Math.max(4, Math.min(12, Math.floor(W / 66)));
    const list = info.pairs.slice(-slots), socks = [];
    list.forEach((g, k) => { const x = W * (k + 0.5) / slots, pr = lookOf(g); socks.push({ x: x - 15, pair: pr }, { x: x + 15, pair: pr, flip: true }); });
    // the free spots wait with a spare peg each (glow-up 2026-12-25)
    const pegs = []; for (let k = list.length; k < slots; k++) pegs.push(W * (k + 0.5) / slots);
    el.innerHTML = A.clothesline(W, socks, { pegs });
  }
  $("corner").innerHTML = A.corner();
  function regionsGrid() {
    const n = cur.P.n, g = [];
    for (let r = 0; r < n; r++) g.push(cur.P.reg.slice(r * n, r * n + n));
    return g;
  }
  function sizeBoard() {
    if (!cur) return;
    const wrap = $("boardWrap"), svg = $("board"), play = $("play");
    play.classList.remove("snug"); wrap.style.height = "";
    svg.style.width = svg.style.height = "10px";
    const w = wrap.clientWidth, h = wrap.clientHeight;
    const tab = innerWidth >= 700 && innerHeight >= 700;   // iPads: keep the wrap's own padding clear, so the page never scrolls
    const s = Math.max(200, Math.min(w, h > 120 ? h - (tab ? 6 : 0) : w, 760));
    svg.style.width = svg.style.height = s + "px";
    // phone column: Tumble's tip sits right under the board, and the spare height is shared
    // above the board and above the toolbar instead of leaving two big gaps
    if (getComputedStyle(play).display !== "grid" && h - s > 24) { play.classList.add("snug"); wrap.style.height = s + 4 + "px"; }
    // the laundry corner (glow-up 2026-12-25) fills the spare height under Tumble's tip, and stays away when it would be tiny
    const corner = $("corner"), pr = play.getBoundingClientRect(), mb = $("msg").getBoundingClientRect().bottom, tt = play.querySelector(".tools").getBoundingClientRect().top;
    const ch = Math.min(132, tt - mb - 10);
    corner.style.visibility = play.classList.contains("snug") && ch >= 56 ? "" : "hidden";
    corner.style.height = Math.max(0, ch) + "px"; corner.style.top = (tt - pr.top - 4 - Math.max(0, ch)) + "px";
  }
  window.addEventListener("resize", () => { sizeBoard(); if (cur && !$("play").hidden) drawLine(cur.prev || analyse()); });

  // ---------- Tumble's speech ----------
  function say(text, mood = "idle") {
    const b = $("bub"); b.textContent = text;
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    $("msgTumble").innerHTML = tumbleSvg(mood, { basket: true });
  }
  const WHY = {
    "drawer-full": "This drawer already has its 2 socks, so the rest of it stays empty.",
    "drawer-needs": "This drawer only has room for 2 socks here, so both squares get one.",
    "pair-done": "This pair is complete, so nothing else can touch it side by side.",
    "only-partner": "This lone sock has just one place its partner can go.",
    "between": "A sock here would touch two socks at once and mix them up.",
    "no-room": "A sock here would have no room for a partner.",
    "drawer-only-ways": "I counted every way this drawer can hold its 2 socks. These squares come out the same every time.",
    "trial-not-sock": "If this were a sock, things go wrong a few steps later, so it stays empty.",
    "trial-sock": "If this were empty, things go wrong a few steps later, so it must be a sock.",
    "peek": "Here's a little peek at the answer.",
    "wrong-sock": "Oops, this sock doesn't belong here, so I took it out.",
    "wrong-dot": "This square actually needs a sock, so I cleared the dot."
  };

  // ---------- changing the board ----------
  function snapshot() { return cur.st.slice(); }
  // One message per kind of mistake, checked from the most specific: a too-full drawer first
  // (3 socks in a drawer usually also touch), then socks clumped together, then a sock with no room.
  function mistakeLine(info, was) {
    const { G } = cur;
    const newOver = [...info.over].find((r) => !was.over.has(r));
    if (newOver !== undefined) {
      const k = G.cellsOf[newOver].filter((i) => cur.st[i] === S).length;
      return `That drawer has ${k} socks: it only fits 2.`;
    }
    if (info.mixed.length > was.mixed.length) {
      const g = info.mixed.find((m) => m.includes(lastPainted)) || info.mixed[info.mixed.length - 1];
      return g.length === 3 ? "Three socks are touching! A pair is just two, side by side."
        : "Two pairs are touching side by side. The socks get all mixed up!";
    }
    return "That sock has no room left for a partner!";
  }
  function afterChange(quiet) {
    const was = cur.prev, info = analyse();
    cur.prev = info;
    if (info.pairs.length > was.pairs.length) { AU.play("pair"); if (!info.won) AU.buzz("light", 0.09); }   // on the second plink
    // a newly filled drawer only cheers when its two socks are the right ones (Jaime got cheered for a wrong drawer)
    const goodNew = [...info.full].filter((r) => !was.full.has(r) && cur.G.cellsOf[r].every((i) => (cur.st[i] === S) === (cur.P.sol[i] === 1)));
    if (goodNew.length) setTimeout(() => AU.play("drawer"), 120);
    const newMix = info.mixed.length > was.mixed.length || info.over.size > was.over.size || info.stuck.length > was.stuck.length;
    if (quiet) { /* keep Tumble's hint message */ } else if (newMix) {
      if (save.hl) AU.play("oops");
      say(mistakeLine(info, was), "worried");
    } else if (goodNew.length) {
      const cheers = ["That drawer is sorted!", "Neat and tidy!", "Another drawer done!", "Perfect pair!"];
      say(cheers[Math.floor(Math.random() * cheers.length)], "happy");
    }
    render(); persist();
    if (info.won) win();
  }

  // ---------- input: tap to cycle, drag to paint, right-click for a dot ----------
  const svgEl = $("board");
  let stroke = null;
  function hit(e) {
    const r = svgEl.getBoundingClientRect(), sc = cur.W / r.width, cs = 56, n = cur.P.n;
    const x = (e.clientX - r.left) * sc - 6, y = (e.clientY - r.top) * sc - 6;
    const c = Math.floor(x / cs), rr = Math.floor(y / cs);
    if (c < 0 || rr < 0 || c >= n || rr >= n) return -1;
    return rr * n + c;
  }
  const nextVal = (v) => (v === U ? S : v === S ? E : U);
  function paint(i, v, drag) {
    if (cur.st[i] === v) return false;
    cur.st[i] = v; lastPainted = i;
    AU.play(v === S ? "sock" : v === E ? "dot" : "clear", { step: stroke ? stroke.count : 0, drag });
    AU.buzz("select");   // one tick per square changed, also each new square of a drag
    if (stroke) stroke.count++;
    return true;
  }
  svgEl.addEventListener("contextmenu", (e) => e.preventDefault());
  svgEl.addEventListener("pointerdown", (e) => {
    if (!cur || cur.won) return;
    const i = hit(e); if (i < 0) return;
    e.preventDefault();
    try { svgEl.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
    kbd.on = false; cur.focus = null;
    const from = cur.st[i];
    const dotMode = e.button === 2 || e.shiftKey;
    const to = dotMode ? (from === E ? U : E) : nextVal(from);
    stroke = { from, to, before: snapshot(), seen: new Set([i]), count: 0, id: e.pointerId };
    paint(i, to, false); render();
  });
  svgEl.addEventListener("pointermove", (e) => {
    if (!stroke || e.pointerId !== stroke.id) return;
    const i = hit(e); if (i < 0 || stroke.seen.has(i)) return;
    stroke.seen.add(i);
    if (cur.st[i] === stroke.from && paint(i, stroke.to, true)) render();
  });
  const endStroke = (e) => {
    if (!stroke || (e && e.pointerId !== stroke.id)) return;
    const s = stroke; stroke = null;
    if (s.before.some((v, k) => v !== cur.st[k])) { cur.hist.push(s.before); if (cur.hist.length > 300) cur.hist.shift(); afterChange(); }
  };
  svgEl.addEventListener("pointerup", endStroke);
  svgEl.addEventListener("pointercancel", endStroke);

  // keyboard: arrows move, space/enter cycles, x or . places a dot, z / ctrl+z undoes, h hints
  const kbd = { on: false, r: 0, c: 0 };
  document.addEventListener("keydown", (e) => {
    if (!cur || $("play").hidden || !$("howOv").hidden || !$("askOv").hidden || !$("winOv").hidden) return;
    const n = cur.P.n, mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (mv) { e.preventDefault(); kbd.on = true; kbd.r = (kbd.r + mv[0] + n) % n; kbd.c = (kbd.c + mv[1] + n) % n; render(); return; }
    if (e.key === "z" || e.key === "Z" || e.key === "Backspace") { e.preventDefault(); undo(); return; }
    if (e.key === "h" || e.key === "H") { hint(); return; }
    if (cur.won) return;
    if (e.key === " " || e.key === "Enter" || e.key === "x" || e.key === "X" || e.key === ".") {
      if (e.target.closest && e.target.closest("button") && (e.key === " " || e.key === "Enter")) return;
      e.preventDefault(); kbd.on = true; cur.focus = null;
      const i = kbd.r * n + kbd.c, before = snapshot(), from = cur.st[i];
      const to = (e.key === " " || e.key === "Enter") ? nextVal(from) : (from === E ? U : E);
      paint(i, to, false); cur.hist.push(before); afterChange();
    }
  });

  function undo() {
    if (!cur || !cur.hist.length || cur.won) return;
    cur.st = cur.hist.pop(); cur.focus = null; AU.play("undo"); AU.buzz("light");
    cur.prev = analyse(); render(); persist();
  }
  $("undo").onclick = undo;
  $("restart").onclick = () => {
    if (!cur || cur.won) return;
    ask("Start over?", "This clears every sock and dot (the clock keeps going).", "Start over", () => {
      cur.hist.push(snapshot()); cur.st = new Int8Array(cur.G.N); cur.focus = null; cur.prev = analyse(); AU.buzz("light");
      say(opener(), "idle"); render(); persist();
    });
  };
  function hint() {
    if (!cur || cur.won) return;
    const h = N.hint(cur.P, cur.st);
    if (!h) return;
    cur.hist.push(snapshot()); cur.hints++;
    if (h.wrong !== undefined) cur.st[h.wrong] = U;
    else h.sets.forEach(([i, v]) => { cur.st[i] = v; });
    cur.focus = h.wrong !== undefined ? [h.wrong] : h.sets.map(([i]) => i);
    AU.play("hint");
    say(WHY[h.why] || "Here's a nudge.", h.wrong !== undefined ? "worried" : "happy");
    afterChange(true);
  }
  $("hint").onclick = hint;

  // ---------- winning ----------
  // the win card sits in the middle of the board, kept on screen
  function cardOverBoard(card, board) {
    if (!card || !board) return;
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const p = card.offsetParent, o = p ? p.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    if (!b.height || h > innerHeight - 16) return;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 8, b.top + b.height / 2 - h / 2));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  const winOverBoard = () => cardOverBoard($("winOv").querySelector(".ovc"), $("board"));
  addEventListener("resize", winOverBoard);

  function win() {
    cur.won = true; pauseClock();
    const t = cur.ms, bk = cur.slot.startsWith("E") ? "E" + cur.n + "-" + cur.tier : cur.slot;
    const prevBest = save.best[bk];
    if (!prevBest || t < prevBest) save.best[bk] = t;
    if (cur.kind === "level") save.done[cur.idx] = Math.min(save.done[cur.idx] || 1e12, t);
    if (cur.kind === "daily") save.daily[cur.date] = t;
    if (cur.kind === "endless") { save.ends = save.ends || {}; const e = save.ends[bk] || [0, 0]; save.ends[bk] = [e[0] + 1, e[1] + t]; }
    persist(); delete save.slots[cur.slot]; store();
    // every sock smiles
    const info = analyse();
    $("board").innerHTML = A.board(regionsGrid(), cellsFor(info, cur.st, true), { cell: 56, colorOf: (r) => cur.colors[r] }).svg;
    say("All paired up! You're a laundry legend.", "happy");
    AU.play("win");
    // haptics: medium on the solve (40 ms after the last sock's tick) and on the win tune's happy chord
    AU.buzz("medium", 0.035); AU.buzz("medium", 0.4);
    // reduced motion: the card shows at once and every pair is already on the line
    const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    // every pair on the board gives off a spray of stars and sparkles, one pair after another; the
    // card opens once the last spray has peaked (a tap or key skips straight to the card)
    const order = info.pairs.slice().sort((a, b) => Math.min(...a) - Math.min(...b));
    // the sprays always take the same time (as on the busiest 6x6 board), so a bigger board sprays faster
    const gap = order.length > 1 ? 880 / (order.length - 1) : 0, cardAt = 200 + 880 + 750;
    const openCard = () => {
      endWinShow();
      if (!cur || !cur.won) return;
      // How to play opened during the show: the card waits until it is closed
      if (!$("howOv").hidden) { winTimers.push(setTimeout(openCard, 300)); return; }
      $("winTitle").textContent = cur.kind === "daily" ? "Daily sock sorted!" : "All paired up!";
      const bits = [fmt(t)];
      if (prevBest && t >= prevBest) bits.push("best " + fmt(prevBest)); else if (prevBest) bits.push("new best!");
      if (cur.hints) bits.push(cur.hints + (cur.hints === 1 ? " hint" : " hints"));
      $("winText").textContent = bits.join(" · ");
      $("winNext").textContent = cur.kind === "level" ? (cur.idx < LEVELS.length - 1 ? "Next day" : "Endless basket") : cur.kind === "daily" ? "Endless basket" : "Next puzzle";
      $("winTumble").innerHTML = tumbleSvg("happy", { sockHat: true });
      $("winOv").classList.remove("admiring"); $("winOv").hidden = false; $("playLine").style.visibility = "hidden"; $("play").classList.add("won"); winOverBoard();
      // the surprise: a washing machine springs up under the card and bursts open in suds and socks (js/wash.js)
      // haptics follow the wash's sound: a light tap on each hop's thud, heavy as the door bursts open, and
      // success on the "done" ding at the very end (reduced motion: no wash show, success as the card opens)
      SD_WASH.start($("winOv"), $("winOv").querySelector(".ovc"), { calm, sound: () => { AU.play("wash"); [["light", 1.1], ["light", 1.59], ["heavy", 1.8], ["success", 2.5]].forEach(([k, at]) => AU.buzz(k, at)); } });
      if (calm) AU.buzz("success", 0.3);
      // every pair hops up onto the clothesline, one clip at a time. When they don't all fit on one
      // line at full size, the socks shrink a little and wrap onto a second (or third) line.
      const line = $("winLine"), list = info.pairs, n = list.length, w = line.clientWidth || 390, PW = 66, RH = 76;
      // biggest socks whose lines still fit in the gap above the board (about 130 px), 1 to 3 lines
      let rows = 1, best = -1;
      for (let r = 1; r <= 3; r++) { const sr = Math.min(1, w / (Math.ceil(n / r) * PW)); if (r * RH * sr <= 130 && sr > best) { best = sr; rows = r; } }
      const per = Math.ceil(n / rows), sc = Math.min(1, w / (per * PW)), H = Math.ceil(rows * RH * sc) + 4;
      line.style.height = H + "px"; line.setAttribute("viewBox", `0 0 ${w} ${H}`); line.setAttribute("preserveAspectRatio", "xMidYMin meet");
      const rowG = (r) => `transform="translate(0 ${(r * RH * sc).toFixed(1)}) scale(${sc.toFixed(3)})"`;
      line.innerHTML = Array.from({ length: rows }, (_, r) => `<g ${rowG(r)}>${A.clothesline(w / sc, [])}</g>`).join("");
      list.forEach((g, k) => {
        const pr = lookOf(g), r = Math.floor(k / per), inRow = r < rows - 1 ? per : n - per * (rows - 1);
        const x = (w / sc) * ((k - r * per) + 0.5) / inRow;
        const hang = () => {
          const gEl = document.createElementNS("http://www.w3.org/2000/svg", "g");
          if (!calm) gEl.setAttribute("class", "hang");
          gEl.innerHTML = `<g ${rowG(r)}>${A.clothesline(w / sc, [{ x: x - 15, pair: pr }, { x: x + 15, pair: pr, flip: true }]).replace(/^<path[^>]*\/>/, "")}</g>`;
          line.appendChild(gEl);
          if (!calm || k === 0) AU.play("clip", { step: k });
          if (!calm && k === 0) AU.buzz("light");   // the first peg snaps shut (only the first: the rest run into the wash's thuds)
        };
        if (calm) hang(); else setTimeout(hang, 500 + Math.min(k, 12) * 230 + Math.max(0, k - 12) * 90);
      });
    };
    if (calm) { openCard(); return; }
    order.forEach((g, k) => winLater(200 + k * gap, () => spray(g, order.length)));
    winLater(cardAt, openCard);
    winSkip = () => { document.querySelectorAll(".spray").forEach((l) => l.remove()); openCard(); };
    setTimeout(() => { if (winSkip) { addEventListener("pointerdown", skipWin, true); addEventListener("keydown", skipWin, true); } }, 0);
  }

  // the win show's timers and tap-to-skip
  let winTimers = [], winSkip = null;
  const winLater = (ms, f) => winTimers.push(setTimeout(f, ms));
  function skipWin(e) {
    if (!winSkip) return;
    e.preventDefault(); e.stopPropagation();
    const go = winSkip;
    // the click that follows this tap must not land on the card
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
    addEventListener("click", eat, true);
    setTimeout(() => removeEventListener("click", eat, true), 450);
    go();
  }
  function endWinShow() {
    winTimers.forEach(clearTimeout); winTimers = []; winSkip = null;
    removeEventListener("pointerdown", skipWin, true); removeEventListener("keydown", skipWin, true);
  }

  // the star spray (the same stars, sparkles and flight as Patchwork Sums' win burst): each one pops
  // out of the pair, then drifts down and out past the bottom of the screen
  const STAR4 = "M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z";
  const STAR5 = (() => {
    let d = "";
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 4.8 : 11.5, a = -Math.PI / 2 + (k * Math.PI) / 5;
      d += (k ? "L" : "M") + (12 + r * Math.cos(a)).toFixed(2) + " " + (12.5 + r * Math.sin(a)).toFixed(2);
    }
    return d + "Z";
  })();
  const STAR_COLOURS = ["#ffc94d", "#f5b82e", "#ffd97a", "#ff8fb1", "#b89cff", "#6fd3a5", "#7cc0ff", "#ffc94d"];
  const starSvg = (k) => `<svg viewBox="-2 -2 28 28"><path d="${k % 3 ? STAR4 : STAR5}" fill="${STAR_COLOURS[k % STAR_COLOURS.length]}" ` +
    `stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  // one star's flight: a quick pop outwards, then air drag slows it and it drifts down at a gentle
  // falling speed, swaying a little, until it is below the bottom of the screen
  function fly(el, x0, y0, size, delay) {
    const W = innerWidth, H = innerHeight;
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
    const sp = 0.35 + Math.random() * 0.9;
    const vx = Math.cos(ang) * sp * Math.min(W, 900) * 1.3, vy = Math.sin(ang) * sp * H * (Math.sin(ang) < 0 ? 1.1 : 0.4);
    const fall = H * (0.28 + Math.random() * 0.12), tau = 0.42;
    const sway = 6 + Math.random() * 12, ph = Math.random() * 6.3, spin = (Math.random() - 0.5) * 540;
    const frames = [];
    let t = 0;
    for (;;) {
      const e = 1 - Math.exp(-t / tau);
      const x = x0 + vx * tau * e + Math.sin(t * 3 + ph) * sway * Math.min(1, t);
      const y = y0 + fall * t + (vy - fall) * tau * e;
      const sc = Math.min(1, 0.3 + t * 5);
      frames.push({ transform: `translate(${(x - size / 2).toFixed(1)}px,${(y - size / 2).toFixed(1)}px) rotate(${(spin * t).toFixed(0)}deg) scale(${sc.toFixed(2)})`, offset: t });
      if (y > H + size || t > 9) break;
      t += 0.1;
    }
    frames.forEach((f) => (f.offset /= t));
    el.style.width = el.style.height = size + "px";
    el.animate(frames, { duration: t * 1000, delay: delay * 1000, fill: "both", easing: "linear" });
    return t + delay;
  }
  function spray(g, pairs) {
    if (!cur) return;
    const r = $("board").getBoundingClientRect(), k = r.width / cur.W, n = cur.P.n, cell = 56 * k;
    const at = (i) => [r.left + (6 + (i % n + 0.5) * 56) * k, r.top + (6 + (Math.floor(i / n) + 0.5) * 56) * k];
    const [ax, ay] = at(g[0]), [bx, by] = at(g[1]);
    const layer = document.createElement("div");
    layer.className = "spray";
    layer.setAttribute("aria-hidden", "true");
    const count = Math.max(6, Math.min(14, Math.round((innerWidth < 820 ? 84 : 120) / pairs)));
    let end = 0;
    for (let j = 0; j < count; j++) {
      const el = document.createElement("i"), f = Math.random();
      el.innerHTML = starSvg(j + pairs);
      layer.appendChild(el);
      const size = Math.max(16, Math.min(44, cell * (0.32 + Math.random() * 0.3)));
      end = Math.max(end, fly(el, ax + (bx - ax) * f + (Math.random() - 0.5) * cell * 0.4, ay + (by - ay) * f + (Math.random() - 0.5) * cell * 0.4, size, Math.random() * 0.12));
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), end * 1000 + 200);
  }
  $("winMenu").onclick = () => { hideWin(); goMenu(); };
  const hideWin = () => { SD_WASH.stop(); $("winOv").hidden = true; $("winOv").classList.remove("admiring"); $("playLine").style.visibility = ""; $("play").classList.remove("won"); };
  $("winAdmire").onclick = () => { $("winOv").classList.add("admiring"); AU.play("tap"); $("barCard").focus(); };
  $("barCard").onclick = () => { $("winOv").classList.remove("admiring"); AU.play("tap"); $("winAdmire").focus(); };
  $("barMenu").onclick = () => $("winMenu").click();
  $("barNext").onclick = () => $("winNext").click();
  $("winNext").onclick = () => {
    hideWin();
    if (cur.kind === "level" && cur.idx < LEVELS.length - 1) playLevel(cur.idx + 1);
    else if (cur.kind === "endless") playEndless(cur.n, cur.tier, true);
    else { save.mode = "endless"; goMenu(); }
  };

  // ---------- screens ----------
  function show(id) {
    ["menu", "play"].forEach((s) => { $(s).hidden = s !== id; });
    if (id === "menu") pauseClock();
    window.scrollTo(0, 0);
  }
  function goMenu() { endWinShow(); persist(); pauseClock(); cur = null; show("menu"); drawMenu(); }
  $("back").onclick = goMenu;

  function levelLabel(i) { return `Day ${i + 1} · ${LEVELS[i].n}×${LEVELS[i].n}`; }
  function playLevel(i) { startGame({ slot: "L" + i, kind: "level", idx: i, label: levelLabel(i), packed: LEVELS[i], n: LEVELS[i].n, tier: LEVELS[i].t }); }
  async function playEndless(n, tier, fresh) {
    save.size = n; save.tier = tier; store();
    const s = save.slots.E;
    if (!fresh && s && s.n === n && s.tier === tier && !s.won) {
      return startGame({ slot: "E", kind: "endless", label: `${n}×${n} · ${TIER_NAMES[tier]}`, packed: s.packed, n, tier });
    }
    const p = takeAhead(n, tier);
    const wait = setTimeout(() => { $("waitTumble").innerHTML = tumbleSvg("happy", { basket: true }); $("waitOv").hidden = false; }, 120);
    const packed = await p;
    clearTimeout(wait); $("waitOv").hidden = true;
    delete save.slots.E;
    startGame({ slot: "E", kind: "endless", label: `${n}×${n} · ${TIER_NAMES[tier]}`, packed, n, tier });
    prefetch(n, tier);
  }
  async function playDaily() {
    const d = today();
    let packed = save.dailyPuzzle && save.dailyPuzzle.d === d ? save.dailyPuzzle.p : null;
    if (!packed) {
      const wait = setTimeout(() => { $("waitTumble").innerHTML = tumbleSvg("happy", { basket: true }); $("waitOv").hidden = false; }, 120);
      packed = await makePuzzle(8, 1, d);
      clearTimeout(wait); $("waitOv").hidden = true;
      save.dailyPuzzle = { d, p: packed }; store();
    }
    const nice = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" });
    startGame({ slot: "D" + d, kind: "daily", date: d, label: `Daily · ${nice}`, packed, n: 8, tier: 1 });
  }

  function drawMenu() {
    $("heroTumble").innerHTML = tumbleSvg("happy", { basket: true });
    const hl = $("heroLine"), HW = lineW(hl), q = HW / 390;
    hl.innerHTML = A.clothesline(HW, [{ x: 70 * q, pair: A.PAIRS[3] }, { x: 70 * q + 30, pair: A.PAIRS[3], flip: true }, { x: 318 * q - 30, pair: A.PAIRS[5] }, { x: 318 * q, pair: A.PAIRS[5], flip: true }]);
    const firstOpen = LEVELS.findIndex((_, i) => !save.done[i]);
    const reach = firstOpen < 0 ? LEVELS.length : firstOpen + 3;
    $("levels").innerHTML = LEVELS.map((L, i) => {
      const done = save.done[i], open = i < reach;
      return `<button class="lv${done ? " done" : ""}${!open ? " locked" : ""}${i === firstOpen ? " next" : ""}" data-i="${i}" ${open ? "" : "disabled"} aria-label="Day ${i + 1}${done ? ", done" : ""}">${i + 1}<small>${done ? fmt(done) : L.n + "×" + L.n}</small></button>`;
    }).join("");
    $("levels").querySelectorAll(".lv").forEach((b) => { b.onclick = () => playLevel(+b.dataset.i); });
    $("optHl").checked = save.hl;
    drawSnd();
    drawPick();
  }
  function drawSnd() { document.querySelectorAll(".snd").forEach((b) => { b.classList.toggle("muted", !save.sound); b.innerHTML = HOUSE_ICONS.svg(save.sound ? "sound" : "sound-off"); b.setAttribute("aria-label", save.sound ? "Sound on" : "Sound off"); }); }
  document.querySelectorAll(".snd").forEach((b) => b.onclick = () => { save.sound = !save.sound; AU.setOn(save.sound); store(); drawSnd(); if (save.sound) AU.play("tap"); });
  $("optHl").onchange = (e) => { save.hl = e.target.checked; store(); };

  // ---------- mode cards + the picked mode's panel (Jaime's approved picker pattern) ----------
  // Tapping a card only picks the mode; the panel below it has the grid or the Play button.
  function drawPick() {
    const m = save.mode || "levels";
    document.querySelectorAll(".mode").forEach((b) => { const on = b.dataset.m === m; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
    document.querySelectorAll("#panel [data-for]").forEach((el) => { el.hidden = el.dataset.for !== m; });
    $("endlessOpts").hidden = m !== "endless";
    // the cards' own little stats
    const nDone = Object.keys(save.done).length, dd = save.daily[today()];
    const eAll = Object.values(save.ends || {}), eN = eAll.reduce((a, e) => a + e[0], 0);
    const eBestAll = Object.keys(save.best).filter((k) => k[0] === "E").map((k) => save.best[k]);
    $("statLevels").textContent = `${nDone} sorted`;
    $("statDaily").textContent = dd ? `Done today · ${fmt(dd)}` : "Today's is ready";
    $("statEndless").textContent = eN ? `${eN} solved` + (eBestAll.length ? ` · best ${fmt(Math.min(...eBestAll))}` : "") : "Not played yet";
    // the panel
    if (m === "levels") {
      $("panelTitle").innerHTML = HOUSE_ICONS.svg("basket") + " Laundry days";
      $("panelNote").textContent = `${nDone} of ${LEVELS.length} sorted`;
    } else if (m === "endless") {
      const key = "E" + save.size + "-" + save.tier, e = (save.ends || {})[key], bt = save.best[key], s = save.slots.E;
      $("segSize").querySelectorAll("button").forEach((b) => { const on = +b.dataset.v === save.size; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      $("segTier").querySelectorAll("button").forEach((b) => { const on = +b.dataset.v === save.tier; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      $("panelTitle").innerHTML = `${HOUSE_ICONS.svg("endless")} Endless · ${save.size}×${save.size} ${TIER_NAMES[save.tier]}`;
      $("panelNote").textContent = "never runs out";
      $("eSolved").textContent = e ? e[0] : 0;
      $("eBest").textContent = bt ? fmt(bt) : "–";
      $("eAvg").textContent = e && e[0] ? fmt(e[1] / e[0]) : "–";
      const going = s && !s.won;
      $("carryEndless").hidden = !going;
      if (going) $("carryEndless").textContent = s.n === save.size && s.tier === save.tier ? "Carry on with the one you started" : `Carry on with your ${s.n}×${s.n} ${TIER_NAMES[s.tier]}`;
    } else {
      const nice = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
      const times = Object.values(save.daily).filter((t) => t > 0);
      $("panelTitle").innerHTML = HOUSE_ICONS.svg("daily") + " Daily sock";
      $("panelNote").textContent = "8×8 Tricky";
      $("dDate").textContent = nice;
      $("startDaily").textContent = dd ? `Done in ${fmt(dd)} · play again` : save.slots["D" + today()] ? "Carry on with today's puzzle" : "Play today's puzzle";
      $("dBest").textContent = times.length ? fmt(Math.min(...times)) : "–";
    }
    if (m === "endless") prefetch(save.size, save.tier);
  }
  function pickMode(m, focus) { save.mode = m; store(); AU.play("tap"); drawPick(); if (focus) document.querySelector(`.mode[data-m="${m}"]`).focus(); }
  document.querySelectorAll(".mode").forEach((b) => {
    b.onclick = () => pickMode(b.dataset.m);
    b.onkeydown = (e) => { // arrow keys move between the radio cards
      const order = ["levels", "daily", "endless"], k = order.indexOf(b.dataset.m);
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); pickMode(order[(k + 1) % 3], true); }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); pickMode(order[(k + 2) % 3], true); }
    };
  });
  $("segSize").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; save.size = +b.dataset.v; store(); drawPick(); };
  $("segTier").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; save.tier = +b.dataset.v; store(); drawPick(); };
  $("startEndless").onclick = () => playEndless(save.size, save.tier, true);
  $("carryEndless").onclick = () => { const s = save.slots.E; if (s) playEndless(s.n, s.tier, false); };
  $("startDaily").onclick = playDaily;

  // ---------- ask ----------
  let askCb = null;
  function ask(title, text, yes, cb) { $("askTitle").textContent = title; $("askText").textContent = text; $("askYes").textContent = yes; askCb = cb; $("askOv").hidden = false; }
  $("askNo").onclick = () => { $("askOv").hidden = true; };
  $("askYes").onclick = () => { $("askOv").hidden = true; if (askCb) askCb(); };

  // ---------- how to play: three tiny animated boards ----------
  const R4 = [[0, 0, 1, 1], [0, 0, 1, 1], [2, 2, 3, 3], [2, 2, 3, 3]];
  const pk = (o, r, c, d, pi, mood = "happy", t = "sock") => {
    const pr = A.PAIRS[pi];
    if (d === "h") { o[r + "," + c] = { t, pair: pr, mood, peg: "r" }; o[r + "," + (c + 1)] = { t, pair: pr, mood, flip: true }; }
    else { o[r + "," + c] = { t, pair: pr, mood, peg: "d" }; o[(r + 1) + "," + c] = { t, pair: pr, mood }; }
    return o;
  };
  const ghostAt = (r, c) => `<rect x="${6 + c * 44 + 4}" y="${6 + r * 44 + 4}" width="36" height="36" rx="8" fill="none" stroke="#7a4e32" stroke-width="3" stroke-dasharray="6 5"/>`;
  const HOW = [
    { text: "Every drawer gets exactly <b>2 socks</b>.", steps: [
      [{}], [{ "0,0": { t: "sock", pair: A.LONE, mood: "idle", tilt: -6 } }],
      [pk({}, 0, 0, "h", 0)], [Object.assign(pk({}, 0, 0, "h", 0), { "1,0": { t: "dot" }, "1,1": { t: "dot" } })]] },
    { text: "Every sock sits right <b>next to its partner</b>.", steps: [
      [{ "1,2": { t: "sock", pair: A.LONE, mood: "worried", tilt: -8 } }], [{ "1,2": { t: "sock", pair: A.LONE, mood: "worried", tilt: 8 } }, ghostAt(1, 3)],
      [pk({}, 1, 2, "h", 2)], [pk({}, 1, 2, "h", 2)]] },
    { text: "Two pairs can't <b>touch side by side</b>. Corners are fine!", steps: [
      [pk({}, 0, 0, "h", 1)], [pk(pk({}, 0, 0, "h", 1, "worried", "bad"), 0, 2, "h", 4, "worried", "bad")],
      [pk(pk({}, 0, 0, "h", 1, "worried", "bad"), 0, 2, "h", 4, "worried", "bad")], [pk(pk({}, 0, 0, "h", 1), 1, 2, "h", 4)]] },
    { text: "A pair can <b>stretch across two drawers</b>. Each drawer just needs two socks.", steps: [
      [{ "0,1": { t: "sock", pair: A.LONE, mood: "idle", tilt: -6 } }, ghostAt(0, 2)], [pk({}, 0, 1, "h", 3)],
      [pk(pk(pk({}, 0, 1, "h", 3), 1, 0, "v", 0), 1, 3, "v", 2)], [pk(pk(pk(pk({}, 0, 1, "h", 3), 1, 0, "v", 0), 1, 3, "v", 2), 3, 1, "h", 4)]] }
  ];
  let howI = 0, howStep = 0, howTimer = null;
  function howDraw() {
    const f = HOW[howI], [cells, extra] = f.steps[howStep % f.steps.length];
    const b = A.board(R4, cells, { cell: 44, extra: extra || "" });
    $("howFrame").innerHTML = `<svg viewBox="0 0 ${b.size} ${b.size}">${b.svg}</svg>`;
    $("howText").innerHTML = f.text;
    $("howDots").querySelectorAll("i").forEach((d, k) => d.classList.toggle("on", k === howI));
    $("howNext").textContent = howI === HOW.length - 1 ? "Let's sort!" : "Next";
  }
  function openHow() {
    pauseClock();
    howI = 0; howStep = 0; $("howTumble").innerHTML = tumbleSvg("happy", { basket: true });
    clearInterval(howTimer); howTimer = null;
    // reduced motion: each little board shows its finished picture and stays still
    if (calmHow()) howStep = HOW[howI].steps.length - 1;
    $("howOv").hidden = false; $("howOv").scrollTop = 0; howDraw();
    if (!calmHow()) howTimer = setInterval(() => { howStep++; howDraw(); }, 900);
  }
  const calmHow = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function closeHow() {
    if ($("howOv").hidden) return;
    $("howOv").hidden = true; clearInterval(howTimer); save.seenHow = true; store(); resumeClock();
  }
  $("howNext").onclick = (e) => {
    e.stopPropagation();
    if (howI < HOW.length - 1) { howI++; howStep = calmHow() ? HOW[howI].steps.length - 1 : 0; howDraw(); AU.play("tap"); return; }
    closeHow();
  };
  // a tap anywhere closes it, the card included (Next still steps through), and so does Escape
  $("howOv").addEventListener("click", closeHow);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeHow(); });
  $("howBtn").onclick = openHow; $("howBtnM").onclick = openHow;

  // ---------- start ----------
  drawMenu();
  show("menu");
  if (!save.seenHow) openHow();
  // let tests drive the game
  window.SD_DEBUG = { get cur() { return cur; }, change: (list) => { const b = snapshot(); list.forEach(([i, v]) => { cur.st[i] = v; }); cur.hist.push(b); afterChange(); }, playLevel, playEndless, playDaily, analyse: () => analyse(), win: () => win(), save: () => save };
})();
