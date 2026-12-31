// Sock Drawer: a cozy Norinori. Put 2 socks in every drawer; every sock sits next to exactly one
// partner (a pair) in its own drawer; pairs never touch side by side.
(function () {
  const A = ART, N = NORI, AU = SD_AUDIO, { U, S, E } = N;
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => AU.play("tap"));
  const $ = (id) => document.getElementById(id);
  const KEY = "sockdrawer.v1";
  const TIER_NAMES = ["Gentle", "Tricky", "Tough"];

  // ---------- saved data ----------
  let save;
  try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { save = {}; }
  const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o);
  const fresh = () => ({ best: {}, slots: {}, hl: true, sound: true, seenHow: false, size: 8, tier: 0 });
  save = isObj(save) ? Object.assign(fresh(), save) : fresh();
  // a damaged save never stops the game: anything malformed is dropped
  for (const k of ["best", "slots"]) if (!isObj(save[k])) save[k] = {};
  if (save.ends !== undefined && !isObj(save.ends)) delete save.ends;
  if (save.ends) for (const k of Object.keys(save.ends)) { const e = save.ends[k]; if (!Array.isArray(e) || e.length !== 2 || !e.every(Number.isFinite)) delete save.ends[k]; }
  if (![6, 8, 10].includes(save.size)) save.size = 8;
  if (![0, 1, 2].includes(save.tier)) save.tier = 0;
  const okPacked = (p) => isObj(p) && Number.isInteger(p.n) && typeof p.r === "string" && typeof p.s === "string" && p.r.length === p.n * p.n && p.s.length === p.n * p.n;
  for (const k of Object.keys(save.slots)) {
    const sl = save.slots[k];
    if (!isObj(sl) || typeof sl.st !== "string" || !okPacked(sl.packed)) delete save.slots[k];
  }
  const slotOf = (n, tier) => "E" + n + "-" + tier;   // one saved puzzle per size and difficulty (like the best keys)
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };
  // pairs always share a drawer now (Jaime, 2026-12-27). A puzzle saved half-sorted from before, whose answer has a
  // pair across two drawers, can't be finished under the new rule, so it is let go and a fresh one is made. Counts,
  // best times and every drawer ever sorted stay.
  for (const k of Object.keys(save.slots)) {
    const sl = save.slots[k];
    const P = N.unpack36(sl.packed), n = P.n;
    const split = P.sol.some((v, i) => v && [i + 1, i + n].some((j) => j < n * n && (j !== i + 1 || i % n < n - 1) && P.sol[j] && P.reg[j] !== P.reg[i]));
    if (split) { delete save.slots[k]; store(); }
  }
  // endless only now (Jaime, 2026-12-27: no Laundry days or Daily sock in games that make their own puzzles): an
  // old save's level and daily progress and its mode are let go quietly. The endless basket, its counts and best
  // times stay, and "wins" keeps every drawer ever sorted (Laundry days, Daily and Endless) for the arcade card.
  {
    let old = false;
    if (typeof save.wins !== "number" || !(save.wins >= 0)) {
      save.wins = (isObj(save.done) ? Object.keys(save.done).length : 0) + (isObj(save.daily) ? Object.keys(save.daily).length : 0)
        + Object.values(save.ends || {}).reduce((t, e) => t + e[0], 0);
      old = true;
    }
    for (const k of ["done", "daily", "dailyPuzzle", "mode"]) if (k in save) { delete save[k]; old = true; }
    // one saved puzzle per size and difficulty since 2026-12-30 (the pills stay at the top while she plays): the old
    // single "E" slot moves to its own kind's place, so the puzzle she had going opens just as she left it
    for (const k of Object.keys(save.slots)) {
      if (k === "E") {
        const sl = save.slots.E, to = slotOf(sl.n, sl.tier);
        delete save.slots.E; old = true;
        if ([6, 8, 10].includes(sl.n) && [0, 1, 2].includes(sl.tier) && !save.slots[to]) save.slots[to] = sl;
      } else if (!/^E(6|8|10)-[012]$/.test(k)) { delete save.slots[k]; old = true; }
    }
    for (const k of Object.keys(save.best)) if (k[0] !== "E") { delete save.best[k]; old = true; }
    if (old) store();
  }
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

  // ---------- puzzles from the worker ----------
  let worker = null, wid = 0; const waiting = new Map();
  try {
    worker = new Worker("js/worker.js?v=20261227qol");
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
  // the house clock (house-clock.js): it pauses by itself while the tab is hidden or a sheet is open (the game's
  // sheets are plain overlays, so they are named here), and the arcade's "Show the clock" switch can hide it.
  // cur.ms and the best times stay in milliseconds, as they always were.
  const clock = HOUSE_CLOCK.make({ el: $("clock"), pauseSel: "#howOv, #setOv, #askOv" });
  const msNow = () => (clock.running ? clock.sec * 1000 : cur.ms);

  function startGame(o) {
    endWinShow(); document.querySelectorAll(".spray").forEach((l) => l.remove()); SD_WASH.stop();
    $("play").classList.remove("won"); $("winOv").hidden = true; $("winOv").classList.remove("admiring");
    // o: { slot, kind, label, packed, n, tier }
    const P = N.unpack36(o.packed), G = N.prep(P), saved = save.slots[o.slot];
    cur = { ...o, P, G, st: new Int8Array(G.N), hist: [], ms: 0, hints: 0, won: false, focus: null, prev: null, looks: null };
    const resume = saved && saved.r === o.packed.r && !saved.won && saved.st.length === G.N;
    if (resume) {
      cur.st = Int8Array.from([...saved.st].map(Number)); cur.ms = saved.ms || 0; cur.hints = saved.hints || 0;
    }
    cur.colors = colorRegions(G, P.n);
    cur.prev = analyse();
    $("board").style.visibility = ""; $("loading").hidden = true;
    save.size = o.n; save.tier = o.tier; store(); syncPills();
    say(resume ? "Welcome back! Your socks are where you left them." : (save.wins < 2 ? "Tip: both socks of a pair go in the same drawer." : opener()), "idle");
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
  function deepen(hex, t = 1.8) {   // glow-up 4: two more steps (was 0.75), so the board no longer looks washed out
    const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), mx = Math.max(...v);
    return "#" + v.map((x) => Math.round(x - (mx - x) * t - 3).toString(16).padStart(2, "0")).join("");
  }
  const OPENERS = ["Tap a square for a sock. Tap again for a dot.", "Two socks in every drawer, please!", "Pairs side by side are fine. Pairs touching is a mix-up!", "Tip: both socks of a pair go in the same drawer."];
  const opener = () => OPENERS[Math.floor(Math.random() * OPENERS.length)];
  function persist() {
    if (!cur) return;
    save.slots[cur.slot] = { r: cur.packed.r, st: cur.st.join(""), ms: msNow(), hints: cur.hints, won: cur.won, packed: cur.packed, kind: cur.kind, label: `${cur.n}×${cur.n} · ${TIER_NAMES[cur.tier]}`, n: cur.n, tier: cur.tier };
    store();
  }

  // clock: runs only while the puzzle is on screen and unsolved
  function resumeClock() {
    pauseClock();
    if (!cur) return;
    clock.reset(cur.ms / 1000);
    if (cur.won || document.hidden || $("play").hidden) return;
    clock.start();
  }
  function pauseClock() {
    if (clock.running && cur) cur.ms = clock.sec * 1000;
    clock.stop();
  }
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
    const pairs = groups.filter((g) => g.length === 2 && G.reg[g[0]] === G.reg[g[1]]);
    const split = groups.filter((g) => g.length === 2 && G.reg[g[0]] !== G.reg[g[1]]);   // a pair across two drawers
    const mixed = groups.filter((g) => g.length > 2);
    const stuck = groups.filter((g) => g.length === 1 && G.snb[g[0]].every((j) => st[j] === E)); // no room for a partner in its drawer
    const full = new Set(); // drawers with exactly 2 socks, each in a proper pair
    regCount.forEach((c, r) => {
      if (c !== 2) return;
      if (G.cellsOf[r].filter((i) => st[i] === S).every((i) => groups[comp[i]].length === 2)) full.add(r);
    });
    const won = pairs.length * 2 === groups.reduce((a, g) => a + g.length, 0) && regCount.every((c) => c === 2);
    return { comp, groups, pairs, split, mixed, stuck, over, full, won };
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
      if (g.length === 2 && G.reg[g[0]] !== G.reg[g[1]]) g.forEach((i) => { cells[k(i)] = { t: hl ? "bad" : "sock", pair: A.LONE, mood: "worried", tilt: (i % 2 ? 6 : -6) }; });
      else if (g.length === 2) {
        const [a, b] = g[0] < g[1] ? g : [g[1], g[0]], pr = lookOf(g);
        if (b === a + 1) { cells[k(a)] = { t: "sock", pair: pr, mood: "happy", peg: "r" }; cells[k(b)] = { t: "sock", pair: pr, mood: "happy", flip: true }; }
        else { cells[k(a)] = { t: "sock", pair: pr, mood: "happy", peg: "d" }; cells[k(b)] = { t: "sock", pair: pr, mood: "happy" }; }
      } else if (g.length === 1) {
        const stuck = G.snb[g[0]].every((j) => st[j] === E);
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
    HOUSE_STATUS.chip($("pairs"), [["Pairs", info.pairs.length + "/" + cur.G.R]]);
    const best = save.best["E" + cur.n + "-" + cur.tier];
    clock.best = best ? best / 1000 : null;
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
    drawRoom();
  }
  // the laundry room behind the screen (glow-up 4, 2026-12-29): the floor meets the bottom of the laundry corner on
  // an upright phone, runs along the bottom elsewhere, and the soap bubbles keep clear of everything you can see
  function drawRoom() {
    const el = $("room"); if (!el) return;
    const W = innerWidth, H = innerHeight, holes = [];
    const add = (q) => document.querySelectorAll(q).forEach((e) => { if (e.closest("[hidden]") || getComputedStyle(e).visibility === "hidden") return; const r = e.getBoundingClientRect(); if (r.width && r.height) holes.push([r.left, r.top, r.width, r.height]); });
    let ft, o = {};
    {
      add("#play .hf, #play .opts > *, #playLine, #board, #loading, #msg > *, #play .tools > *, #corner");
      const grid = getComputedStyle($("play")).display === "grid", tools = $("play").querySelector(".tools").getBoundingClientRect();
      if (grid) {
        // sideways: the chest of drawers stands on the floor, and the laundry corner gets the free floor of the side column
        const br = $("board").getBoundingClientRect();
        ft = Math.min(H - 30, br.bottom - 8); o.wain = 54; o.bubbles = 2;
        const col = $("msg").getBoundingClientRect(), ch = Math.min(150, ft + 26 - tools.bottom - 16), cw = Math.min(W - col.left + 16, 470);
        if (ch >= 72) o.corner = [col.left - 16, ft + 26 - ch, cw, ch];
      } else {
        // upright: the laundry corner's feet sit well into the planks, the wainscot starts under Tumble's tip
        ft = Math.min(H - 40, tools.top - 34);
        o.wainTop = $("msg").getBoundingClientRect().bottom + 6;
      }
    }
    el.setAttribute("viewBox", `0 0 ${W} ${H}`);
    el.innerHTML = A.room(W, H, ft, holes, o);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => sizeBoard());
  window.addEventListener("resize", () => { sizeBoard(); if (cur) drawLine(cur.prev || analyse()); });

  // ---------- Tumble's speech ----------
  /* Tips: first 3 games only (house rule, handbook style-guide.md "Tips: first 3 games only").
     Copied, not shared. KEY must start with one of this game's saves: prefixes in arcade/js/games.js so
     Move my progress carries it. SEL picks the static tip element(s). Call firstTips.done(id) once per game
     that ends: won, or left unfinished for a new one (the id stops one game counting twice).
     After the 3rd, the tip fades out once; on later loads it's hidden from the start. visibility, not
     display, so nothing around it moves. */
  const firstTips = (function (KEY, SEL) {
    const LIMIT = 3;
    let last = null;
    const count = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
    function hide(fade) {
      document.querySelectorAll(SEL).forEach((el) => {
        if (!fade) { el.style.visibility = "hidden"; return; }
        el.style.transition = "opacity .9s ease";
        el.style.opacity = "0";
        setTimeout(() => { if (el.matches(SEL)) el.style.visibility = "hidden"; else el.style.opacity = ""; }, 950);   // unless a line that isn't a tip came in meanwhile
      });
    }
    if (count() >= LIMIT) hide(false);
    return {
      get on() { return count() < LIMIT; },
      done(id) {
        if (id !== undefined && id === last) return;
        last = id;
        const n = count();
        if (n >= LIMIT) return;
        try { localStorage.setItem(KEY, String(n + 1)); } catch (e) {}
        if (n + 1 >= LIMIT) hide(true);
      },
    };
  })("sockdrawer.tips", "#bub.tipline");
  function say(text, mood = "idle") {
    const b = $("bub"); b.textContent = text;
    // the opening lines are tips (first 3 games only); Tumble's other lines always show
    const tip = OPENERS.includes(text), off = tip && !firstTips.on;
    b.classList.toggle("tipline", tip); b.style.visibility = off ? "hidden" : ""; if (!off) b.style.opacity = "";
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    $("msgTumble").innerHTML = tumbleSvg(mood, { basket: true });
  }
  const WHY = {
    "drawer-full": "This drawer already has its 2 socks, so the rest of it stays empty.",
    "drawer-needs": "This drawer only has room for 2 socks here, so both squares get one.",
    "pair-done": "This pair is complete, so nothing else can touch it side by side.",
    "only-partner": "This lone sock has just one place its partner can go.",
    "between": "A sock here would touch two socks at once and mix them up.",
    "no-room": "A sock here would have no room for a partner in its drawer.",
    "other-drawer": "A pair stays in one drawer, so this sock's partner can't be across the drawer's edge.",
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
    if (info.split.length > was.split.length) return "A pair stays together in one drawer. These two are in different drawers!";
    return "That sock has no room left for a partner in its drawer!";
  }
  function afterChange(quiet) {
    const was = cur.prev, info = analyse();
    cur.prev = info;
    if (info.pairs.length > was.pairs.length) { AU.play("pair"); if (!info.won) AU.buzz("light", 0.09); }   // on the second plink
    // a newly filled drawer only cheers when its two socks are the right ones (Jaime got cheered for a wrong drawer)
    const goodNew = [...info.full].filter((r) => !was.full.has(r) && cur.G.cellsOf[r].every((i) => (cur.st[i] === S) === (cur.P.sol[i] === 1)));
    if (goodNew.length) setTimeout(() => AU.play("drawer"), 120);
    const newMix = info.mixed.length > was.mixed.length || info.split.length > was.split.length || info.over.size > was.over.size || info.stuck.length > was.stuck.length;
    if (quiet) { /* keep Tumble's hint message */ } else if (newMix) {
      if (save.hl) AU.play("oops");
      say(mistakeLine(info, was), "worried");
    }   // a sorted drawer gets its happy sound, not a cheer from Tumble (Jaime, 2026-12-28: grown-up, not kiddish)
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
    if (!cur || !$("howOv").hidden || !$("askOv").hidden || !$("setOv").hidden || !$("winOv").hidden) return;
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
  // Start over acts straight away (house rule 2026-12-30); Undo brings the board back
  $("restart").onclick = () => {
    if (!cur || cur.won) return;
    cur.hist.push(snapshot()); cur.st = new Int8Array(cur.G.N); cur.focus = null; cur.prev = analyse(); AU.buzz("light");
    say(opener(), "idle"); render(); persist();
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
    cur.ms = Math.max(1000, cur.ms); clock.reset(cur.ms / 1000);   // whole seconds: the clock and the card agree
    const t = cur.ms, bk = "E" + cur.n + "-" + cur.tier;
    const prevBest = save.best[bk];
    if (!prevBest || t < prevBest) save.best[bk] = t;
    if (!prevBest || t < prevBest) clock.won(t / 1000); clock.best = save.best[bk] / 1000;   // the chip's BEST after a win (a new one also goes to the friends' letters)
    save.ends = save.ends || {}; const e = save.ends[bk] || [0, 0]; save.ends[bk] = [e[0] + 1, e[1] + t];
    save.wins = (save.wins || 0) + 1;   // every drawer ever sorted (read by the Arcade page)
    firstTips.done(cur.packed.r);
    persist(); delete save.slots[cur.slot]; store();
    // every sock smiles
    const info = analyse();
    $("board").innerHTML = A.board(regionsGrid(), cellsFor(info, cur.st, true), { cell: 56, colorOf: (r) => cur.colors[r] }).svg;
    say("All paired up.", "happy");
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
      const bits = [fmt(t)];
      if (cur.hints) bits.push(cur.hints + (cur.hints === 1 ? " hint" : " hints"));
      $("winText").textContent = bits.join(" · ");
      HOUSE_CLOCK.bestLine($("winBestT"), t / 1000, prevBest ? prevBest / 1000 : null);   // the house "New best time!" line, only on a real new best
      // the game's own piece, a happy matched pair (friends stay off the win cards: Jaime, 2026-12-27)
      $("winTumble").innerHTML = `<svg viewBox="0 0 92 50" aria-hidden="true">${ART.sock(24, 25, 46, { pair: ART.PAIRS[1], mood: "happy", tilt: -8 })}${ART.sock(66, 25, 46, { pair: ART.PAIRS[1], mood: "happy", flip: true, tilt: 8 })}</svg>`;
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
    // the 1.2 s grace: the sock that finished the drawer never skips the show; then the "Tap to skip" chip
    winT0 = performance.now();
    if (!chip) { chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; document.body.appendChild(chip); }
    chip.hidden = true; winLater(GRACE, () => { chip.hidden = false; });
  }

  // the win show's timers and tap-to-skip
  const GRACE = 1200;
  let winTimers = [], winSkip = null, winT0 = 0, chip = null;
  const winLater = (ms, f) => winTimers.push(setTimeout(f, ms));
  function skipWin(e) {
    if (!winSkip) return;
    if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
    if (e.type === "keydown") e.preventDefault();
    if (performance.now() - winT0 < GRACE) return;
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
    if (chip) chip.hidden = true;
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
  const hideWin = () => { SD_WASH.stop(); $("winOv").hidden = true; $("winOv").classList.remove("admiring"); $("playLine").style.visibility = ""; $("play").classList.remove("won"); };
  $("winAdmire").onclick = () => { $("winOv").classList.add("admiring"); AU.play("tap"); $("barCard").focus(); };
  $("barCard").onclick = () => { $("winOv").classList.remove("admiring"); AU.play("tap"); $("winAdmire").focus(); };
  $("barNext").onclick = () => $("winNext").click();
  $("winNext").onclick = () => {
    hideWin();
    playEndless(cur.n, cur.tier, true);
  };

  // ---------- the top: the size and difficulty pills, always there while she plays (2026-12-30, no menu screen) ----------
  // Like Little Constellations: a tap keeps the puzzle she is on just as it is, and opens the other kind's own puzzle
  // where she left it, or a fresh one. Nothing is lost, so nothing needs asking. New makes a fresh one of this kind.
  let req = 0;   // the latest puzzle asked for; a fresh puzzle that arrives after she has moved on waits for next time
  async function playEndless(n, tier, fresh) {
    const my = ++req, k = slotOf(n, tier), s = save.slots[k];
    if (cur && !cur.won && cur.st.some(Boolean) && (fresh || k !== cur.slot)) firstTips.done(cur.packed.r);   // a puzzle left unfinished for another
    save.size = n; save.tier = tier; store(); syncPills();
    if (!fresh && s && !s.won) return startGame({ slot: k, kind: "endless", packed: s.packed, n, tier });
    const p = takeAhead(n, tier);
    const wait = setTimeout(() => { if (my === req) showWaiting(); }, 120);
    const packed = await p;
    clearTimeout(wait);
    if (my !== req) { const ak = n + "-" + tier; if (!ahead[ak]) ahead[ak] = Promise.resolve(packed); return; }
    delete save.slots[k];
    startGame({ slot: k, kind: "endless", packed, n, tier });
    prefetch(n, tier);
  }
  // while a fresh puzzle is being made: a little line where the board goes (the top stays, so she can switch)
  function showWaiting() {
    endWinShow(); hideWin(); pauseClock(); persist(); cur = null;
    $("board").style.visibility = "hidden"; $("board").innerHTML = ""; $("loading").hidden = false;
    clock.reset(0); clock.best = null; $("pairs").textContent = "";
    $("undo").disabled = $("hint").disabled = true;
    drawLine({ pairs: [] }); drawRoom();
  }
  function switchTo(n, tier) {
    if (n === save.size && tier === save.tier) return;
    if (cur && !cur.won) { pauseClock(); persist(); }
    playEndless(n, tier, false);
  }
  function syncPills() {
    $("segSize").querySelectorAll("button").forEach((b) => { const on = +b.dataset.v === save.size; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    $("segTier").querySelectorAll("button").forEach((b) => { const on = +b.dataset.v === save.tier; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
  }
  $("segSize").onclick = (e) => { const b = e.target.closest("button"); if (b) switchTo(+b.dataset.v, save.tier); };
  $("segTier").onclick = (e) => { const b = e.target.closest("button"); if (b) switchTo(save.size, +b.dataset.v); };
  // New: a fresh puzzle of this kind, straight away (house rule 2026-12-30: no "are you sure?")
  $("newBtn").onclick = () => {
    if (!cur) return;   // one is already being made
    playEndless(save.size, save.tier, true);
  };

  function drawSnd() {
    document.querySelectorAll(".snd").forEach((b) => { b.classList.toggle("muted", !save.sound); b.innerHTML = HOUSE_ICONS.svg(save.sound ? "sound" : "sound-off"); b.setAttribute("aria-label", save.sound ? "Sound on" : "Sound off"); });
    $("optSnd").checked = save.sound;
  }
  const setSound = (on) => { save.sound = on; AU.setOn(save.sound); store(); drawSnd(); if (save.sound) AU.play("tap"); };
  document.querySelectorAll(".snd").forEach((b) => b.onclick = () => setSound(!save.sound));
  $("optSnd").onchange = (e) => setSound(e.target.checked);
  // Settings: the sound and the red mix-ups (which used to sit under the menu)
  $("optHl").onchange = (e) => { save.hl = e.target.checked; store(); if (cur) render(); };
  $("setBtn").onclick = () => { $("optHl").checked = save.hl; drawSnd(); $("setOv").hidden = false; $("setDone").focus(); };
  $("setDone").onclick = () => { $("setOv").hidden = true; };
  HOUSE_CLOCK.mountSwitch(document.querySelector("#setOv .setlist"));   // "Show the clock", one switch for the whole arcade
  $("setOv").addEventListener("click", (e) => { if (e.target.id === "setOv") $("setOv").hidden = true; });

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
    { text: "Every drawer gets exactly <b>2 socks</b>. Tap a square for a sock, tap again for a <b>dot</b> (no sock here).", steps: [
      [{}], [{ "0,0": { t: "sock", pair: A.LONE, mood: "idle", tilt: -6 } }],
      [pk({}, 0, 0, "h", 0)], [Object.assign(pk({}, 0, 0, "h", 0), { "1,0": { t: "dot" }, "1,1": { t: "dot" } })]] },
    { text: "Every sock sits right <b>next to its partner</b>.", steps: [
      [{ "1,2": { t: "sock", pair: A.LONE, mood: "worried", tilt: -8 } }], [{ "1,2": { t: "sock", pair: A.LONE, mood: "worried", tilt: 8 } }, ghostAt(1, 3)],
      [pk({}, 1, 2, "h", 2)], [pk({}, 1, 2, "h", 2)]] },
    { text: "Two pairs can't <b>touch side by side</b>. Corners are fine!", steps: [
      [pk({}, 0, 0, "h", 1)], [pk(pk({}, 0, 0, "h", 1, "worried", "bad"), 0, 2, "h", 4, "worried", "bad")],
      [pk(pk({}, 0, 0, "h", 1, "worried", "bad"), 0, 2, "h", 4, "worried", "bad")], [pk(pk({}, 0, 0, "h", 1), 1, 2, "h", 4)]] },
    { text: "Both socks of a pair stay in the <b>same drawer</b>.", steps: [
      [{ "0,1": { t: "sock", pair: A.LONE, mood: "idle", tilt: -6 } }], [pk({}, 0, 1, "h", 3, "worried", "bad")], [pk({}, 0, 0, "h", 3)],
      [pk(pk(pk(pk({}, 0, 0, "h", 3), 0, 3, "v", 0), 2, 0, "v", 2), 3, 2, "h", 4)]] }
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
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeHow(); $("setOv").hidden = true; $("askOv").hidden = true; } });
  $("howBtnTop").onclick = openHow;

  // the smoke robot's win hook (tools/smoke/hooks.json): puts the open drawer's answer on the board, which wins it
  window.__socks = {
    solveIt() {
      if (!cur || cur.won) return 0;
      cur.P.sol.forEach((v, i) => { cur.st[i] = v ? S : E; });
      afterChange(true);
      return 1;
    },
  };

  // ---------- start ----------
  drawSnd(); syncPills();
  playEndless(save.size, save.tier, false);   // straight into her last kind of puzzle, just as she left it
  if (!save.seenHow) openHow();
  // let tests drive the game
  // playSeed(n, tier, seed): the same puzzle every time, made here at once (for the tools/ pages)
  const playSeed = (n, tier, seed) => { ++req; startGame({ slot: slotOf(n, tier), kind: "endless", packed: N.pack36(N.generate(n, tier, seed)), n, tier }); };
  window.SD_DEBUG = { get cur() { return cur; }, change: (list) => { const b = snapshot(); list.forEach(([i, v]) => { cur.st[i] = v; }); cur.hist.push(b); afterChange(); }, playEndless, playSeed, analyse: () => analyse(), win: () => win(), save: () => save };
})();
