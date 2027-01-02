// Cake Stacks: a Skyscrapers logic puzzle. Board, number pad, notes, hints, saving and the win.
// Endless only, like Little Constellations: pick a size and a difficulty and a fresh puzzle is baked every time.
(() => {
  "use strict";
  const ST = window.Stacks, ART = window.ART, HI = window.HOUSE_ICONS;
  const SIZES = [4, 5, 6], DIFFS = ["easy", "medium", "hard"];
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const KEY = "cakestacks:v1";
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = id => document.getElementById(id);
  document.title = `${ART.NAME} · ${ART.TAG}`;
  $("game-name").textContent = ART.NAME;
  $("game-tag").textContent = ART.TAG;

  // ---------- saved state ----------
  const blank = () => ({ cur: { n: 4, diff: "easy" }, games: {}, best: {}, endless: {}, opts: { mistakes: true, sound: true }, seenHelp: false });
  let S;
  const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
  try { const raw = JSON.parse(localStorage.getItem(KEY)); S = Object.assign(blank(), isObj(raw) ? raw : {}); } catch { S = blank(); }
  for (const k of ["games", "best", "endless"]) if (!isObj(S[k])) S[k] = {};   // a damaged save can't stop the game
  S.opts = Object.assign({ mistakes: true, sound: true }, isObj(S.opts) ? S.opts : {});
  // endless only now (Jaime, 2026-12-27: no levels or daily in games that make their own puzzles): an old save's
  // orders and daily progress is let go quietly; its endless puzzles and counts stay, every puzzle it served is kept
  // in the wins count (read by the Arcade), and an order best time carries over as the best for that size and difficulty
  {
    let old = false;
    const vals = o => (isObj(o) ? Object.values(o) : []);
    if (!Number.isFinite(S.wins) || S.wins < 0) {
      S.wins = vals(S.solved).reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0) + vals(S.daily).filter(v => v === true).length +
        vals(S.endless).reduce((a, v) => a + (Number.isFinite(v) && v > 0 ? v : 0), 0);
      old = true;
    }
    for (const k of Object.keys(S.best)) {
      if (k.startsWith("endless-")) continue;
      const t = S.best[k], e = "endless-" + k;
      if (/^\d+-(easy|medium|hard)$/.test(k) && t > 0 && !(S.best[e] > 0 && S.best[e] <= t)) S.best[e] = t;
      delete S.best[k]; old = true;
    }
    for (const k of Object.keys(S.games)) if (!k.startsWith("endless-")) { delete S.games[k]; old = true; }
    for (const k of ["mode", "solved", "daily"]) if (k in S) { delete S[k]; old = true; }
    if (old) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode */ } }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: play on without saving */ } };
  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  const key = (n, d) => n + "-" + d;
  const gk = () => `endless-${key(n, diff)}`;
  const bestKey = gk;

  // ---------- making puzzles (in a worker when the browser has one) ----------
  let worker = null, jobId = 0;
  const waiting = {};
  try { worker = new Worker("js/worker.js?v=20261231wk"); worker.onmessage = e => { const f = waiting[e.data.id]; delete waiting[e.data.id]; if (f) f(e.data.puz); }; worker.onerror = () => { worker = null; }; } catch { worker = null; }
  function make(nn, dd, seed) {
    return new Promise(res => {
      if (worker) { const id = ++jobId; waiting[id] = res; worker.postMessage({ id, n: nn, diff: dd, seed }); }
      else setTimeout(() => res(ST.generate(nn, dd, seed)), 30);
    });
  }

  // ---------- the current game ----------
  let n = 4, diff = "easy", seed = 0, puz = null, grid = [], notes = [], hist = [], elapsed = 0, done = false, hints = 0;
  let pick = -1, notesMode = false, celebrating = false, loadTicket = 0;
  let cells = [], clueEls = [];

  async function loadGame(nn, dd, fresh) {
    if (fresh && progress()) firstTips.done(seed);   // a counter left unfinished for a new one
    n = nn; diff = dd; S.cur = { n, diff };
    const ticket = ++loadTicket;
    // a saved game is only used when it's whole (a damaged one is set aside and a fresh counter made)
    const N = nn * nn, arr = (v, len) => Array.isArray(v) && v.length === len;
    const whole = g => isObj(g) && isObj(g.puz) && g.puz.n === nn && arr(g.puz.givens, N) && arr(g.puz.sol, N) &&
      arr(g.puz.clues, 4 * nn) && arr(g.grid, N) && (g.done || arr(g.notes, N));
    const saved = whole(S.games[gk()]) ? S.games[gk()] : null;
    hideRibbon(); SND.hush();
    if (!fresh && saved && !saved.done && saved.puz && saved.puz.n === n) {
      ({ seed, puz } = saved); grid = saved.grid.slice(); notes = saved.notes.slice(); hist = Array.isArray(saved.hist) ? saved.hist : []; elapsed = saved.time || 0; hints = saved.hints || 0; done = false;
    } else {
      seed = (Math.random() * 4294967296) >>> 0;
      $("board-wrap").classList.add("busy");
      const p = await make(n, diff, seed);
      if (ticket !== loadTicket) return;           // they picked something else while it baked
      $("board-wrap").classList.remove("busy");
      puz = p; grid = puz.givens.slice(); notes = grid.map(() => 0); hist = []; elapsed = 0; hints = 0; done = false;
    }
    pick = -1; celebrating = false;
    clock.reset(elapsed / 1000);
    persist();
    buildBoard();
    renderAll();
    renderChrome();
    startTimer();
    setHint(TIPS[0]);
  }

  function persist() {
    if (!puz) return;
    if (clock.running && !done) elapsed = Math.max(elapsed, clock.sec * 1000);
    S.games[gk()] = { seed, puz, grid, notes, hist: hist.slice(-200), time: Math.round(elapsed), hints, done };
    save();
  }

  // ---------- timer ----------
  // the house clock (house-clock.js, consistency pass 2026-12-30): it pauses by itself while the tab is hidden or a
  // sheet is open; the "Show the clock" switch can hide it (the best still counts). elapsed stays in ms, as saved.
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: s => { if (!done && puz) elapsed = Math.max(elapsed, s * 1000); } });
  function startTimer() { if (!done) clock.start(elapsed / 1000); }
  const fmt = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(ss).padStart(2, "0"); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });
  window.addEventListener("pagehide", persist);
  setInterval(() => { if (!done && puz) persist(); }, 5000);

  // ---------- board ----------
  // The board is an (n+2) x (n+2) grid: customers in the outer ring, cakes inside.
  function buildBoard() {
    const b = $("board");
    b.className = "board";
    b.style.gridTemplateColumns = `var(--clue) repeat(${n}, var(--cell)) var(--clue)`;
    b.style.gridTemplateRows = `var(--clue) repeat(${n}, var(--cell)) var(--clue)`;
    b.innerHTML = `<div class="counter" aria-hidden="true"></div><div class="cloth" aria-hidden="true"></div>`;
    cells = []; clueEls = new Array(4 * n); clueCache.length = 0;
    const SIDES = ["top", "right", "bottom", "left"];
    for (let R = 0; R < n + 2; R++) for (let C = 0; C < n + 2; C++) {
      const inner = R > 0 && R <= n && C > 0 && C <= n;
      let el;
      if (inner) {
        const i = (R - 1) * n + (C - 1);
        el = document.createElement("button");
        el.className = "cell"; el.dataset.i = i; el.tabIndex = -1;
        el.setAttribute("role", "gridcell");
        cells[i] = el;
      } else {
        el = document.createElement("div");
        let k = -1;
        if (R === 0 && C > 0 && C <= n) k = C - 1;
        else if (C === n + 1 && R > 0 && R <= n) k = n + R - 1;
        else if (R === n + 1 && C > 0 && C <= n) k = 2 * n + C - 1;
        else if (C === 0 && R > 0 && R <= n) k = 3 * n + R - 1;
        const corner = k < 0 ? (R === 0 ? (C === 0 ? 0 : 1) : (C === 0 ? 2 : 3)) : -1;   // the counter's corners hold little props
        el.className = "clue" + (k >= 0 ? " " + SIDES[Math.floor(k / n)] : " corner c" + corner);
        if (k >= 0) { clueEls[k] = el; el.dataset.k = k; }
        else if (ART.corner) { const pic = ART.corner(corner); if (pic) { el.innerHTML = pic; el.classList.add("prop"); } }   // glow-up 6: house props
      }
      el.style.gridArea = `${R + 1} / ${C + 1}`;
      b.appendChild(el);
    }
    cells[0].tabIndex = 0;
    buildPad();
    fitBoard();
  }

  const TABLET = matchMedia("(min-width: 700px) and (min-height: 700px)");
  function fitBoard() {
    if (!cells.length) return;
    const wrap = $("board-wrap");
    const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--gap")) || 3;
    const w = wrap.clientWidth - 8, h = wrap.clientHeight - 10;
    const CL = 0.74;                                   // a customer's bubble is 3/4 of a square
    const chrome = (n + 1) * gap + 8;
    const cap = TABLET.matches ? 132 : 76;             // iPad: the counter grows to fill the screen
    const cell = Math.floor(Math.max(20, Math.min(cap, (Math.min(w, 820, h) - chrome) / (n + 2 * CL))));
    document.documentElement.style.setProperty("--cell", cell + "px");
    document.documentElement.style.setProperty("--clue", Math.round(cell * CL) + "px");
    drawRoom();
  }
  // the bakery behind the page (glow-up 6, 2026-12-29; js/art.js room): on phones the wainscot starts in the gap under
  // the counter and the floor only comes when there's room under the buttons; on a sideways iPad the counter stands on
  // the floor. Shelves go only in open wall, clear of every control. It never makes the page longer.
  const SIDEWAYS = matchMedia("(min-width: 700px) and (min-height: 700px) and (orientation: landscape)");
  let roomT = 0;
  function drawRoom() { cancelAnimationFrame(roomT); roomT = requestAnimationFrame(paintRoom); }
  function paintRoom() {
    const el = $("room"); if (!el || !ART.room) return;
    const W = document.documentElement.clientWidth, H = innerHeight, sy = scrollY, holes = [];
    const box = (q) => { const r = document.querySelector(q); return r && r.getBoundingClientRect(); };
    document.querySelectorAll(".hf-plate, .hf-btn, .tab, .hs-chip, #board, .key, .controls .btn, #hint").forEach(e => {
      const r = e.getBoundingClientRect(); if (r.width && r.height) holes.push([r.left, r.top + sy, r.width, r.height]); });
    const hint = box("#hint"), last = Math.max(box(".controls").bottom, hint && hint.height ? hint.bottom : 0) + sy;
    const total = Math.max(H, document.documentElement.scrollHeight), b = box("#board"), top = box(".awning").bottom + sy + 4;
    let o;
    if (SIDEWAYS.matches) {   // the counter stands on the floor; the plants stand in the side columns
      const floorTop = Math.max(b.bottom + sy - 14, total - 74);
      // the chair rail stays under everything in the side columns (never through a line of the tip)
      const sides = holes.filter(([x, , w2]) => x + w2 < b.left || x > b.right).map(([, y, , h2]) => y + h2);
      o = { floorTop, wainTop: Math.max(floorTop - Math.min(150, H * 0.22), Math.max(0, ...sides) + 14) };
    } else {
      const padTop = box(".pad").top + sy, under = b.bottom + sy;
      const wainTop = Math.round(Math.min(padTop - 8, under + Math.max(10, (padTop - under) / 2)));
      o = { wainTop, floorTop: total - last >= 70 ? Math.max(wainTop + 60, total - 70) : total + 20 };
    }
    // glow-up A: the tiles start under the pickers (the lowest tab above the board), or under the awning
    const tabs = [...document.querySelectorAll(".tab")].map(e => e.getBoundingClientRect()).filter(r => r.height && r.bottom <= b.top);
    o.tileTop = tabs.length ? Math.max(...tabs.map(r => r.bottom)) + sy + 8 : top;
    el.setAttribute("viewBox", `0 0 ${W} ${Math.round(total)}`);
    el.style.width = W + "px"; el.style.height = Math.round(total) + "px";
    el.innerHTML = ART.room(W, Math.round(total), Object.assign(o, { holes, top }));
    paintTable(SIDEWAYS.matches ? o.floorTop : box(".pad").top + sy);
  }
  // glow-up A (2026-12-31): the counter is an oak display table (js/art.js table), drawn to measure under the cells,
  // its legs reaching down to legB (page y): the number pad on phones, the floor on a sideways iPad
  function paintTable(legB) {
    const b = $("board"), ctr = b.querySelector(".counter"), cl = b.querySelector(".cloth");
    if (!ctr || !cl || !ART.table) return;
    const br = b.getBoundingClientRect(), c = ctr.getBoundingClientRect(), t = cl.getBoundingClientRect();
    let lay = b.querySelector(".table");
    if (!lay) { lay = document.createElement("div"); lay.className = "table"; lay.setAttribute("aria-hidden", "true"); b.insertBefore(lay, b.firstChild); }
    lay.innerHTML = ART.table(br.width, br.height, c.left - br.left, c.top - br.top, c.width, c.height, t.left - br.left, t.top - br.top, t.width, t.height, legB - scrollY - br.top);
  }
  window.addEventListener("resize", fitBoard);
  window.addEventListener("load", fitBoard);
  if (document.fonts) document.fonts.ready.then(fitBoard);

  // which cakes clash: the same height twice in a row or column
  function clashes() {
    const bad = new Set();
    for (let a = 0; a < n; a++) for (let b1 = 0; b1 < n; b1++) for (let b2 = b1 + 1; b2 < n; b2++) {
      const r1 = a * n + b1, r2 = a * n + b2, c1 = b1 * n + a, c2 = b2 * n + a;
      if (grid[r1] && grid[r1] === grid[r2]) { bad.add(r1); bad.add(r2); }
      if (grid[c1] && grid[c1] === grid[c2]) { bad.add(c1); bad.add(c2); }
    }
    return bad;
  }
  // a customer's mood: "happy" when their full line shows the right number, "worried" when it can't
  function mood(k) {
    const want = puz.clues[k];
    if (!want) return "";
    const line = ST.clueLine(n, k).map(i => grid[i]);
    if (line.every(v => v)) return ST.seen(line) === want ? "happy" : (S.opts.mistakes ? "worried" : "");
    if (!S.opts.mistakes) return "";
    // counting the cakes from the front up to the first gap: already too many, or the tallest
    // cake is in place and hides the rest, so the count can't change any more
    let m = 0, s = 0;
    for (const v of line) { if (!v) break; if (v > m) { m = v; s++; } }
    // a customer who sees just 1 must be looking straight at the tallest cake
    return s > want || (m === n && s !== want) || (want === 1 && line[0] && line[0] !== n) ? "worried" : "";
  }

  const clueCache = [];
  function renderAll() {
    const bad = S.opts.mistakes ? clashes() : new Set();
    const pr = pick >= 0 ? Math.floor(pick / n) : -1, pc = pick >= 0 ? pick % n : -1, pv = pick >= 0 ? grid[pick] : 0;
    for (let i = 0; i < n * n; i++) {
      const c = cells[i], v = grid[i], given = !!puz.givens[i];
      const sig = v + ":" + notes[i] + ":" + n;
      if (c.dataset.sig !== sig) {
        if (v) c.innerHTML = ART.cake(v, n) + `<span class="num">${v}</span>`;
        else if (notes[i]) {
          let h = `<span class="notes${n === 4 ? " n4" : ""}">`;
          for (let d = 1; d <= n; d++) h += `<span>${notes[i] & (1 << d) ? d : ""}</span>`;
          c.innerHTML = h + "</span>";
        } else c.innerHTML = "";
        c.dataset.sig = sig;
      }
      const r = Math.floor(i / n), col = i % n;
      c.classList.toggle("given", given);
      c.classList.toggle("mine", !!v && !given);                 // a cake the player put down: tap or drag it
      c.classList.toggle("pick", i === pick);
      c.classList.toggle("line", i !== pick && (r === pr || col === pc));
      c.classList.toggle("same", i !== pick && !!pv && v === pv);
      c.classList.toggle("err", bad.has(i));
      c.setAttribute("aria-label", `Row ${r + 1}, column ${col + 1}: ${v ? `cake ${v} tall` : "empty"}${given ? ", already on the counter" : ""}${bad.has(i) ? ", same size as another in its line" : ""}`);
    }
    for (let k = 0; k < 4 * n; k++) {
      const el = clueEls[k], want = puz.clues[k];
      const m = done ? (want ? "happy" : "") : mood(k);
      const sig = want + m;
      if (clueCache[k] !== sig) {
        if (want && clueCache[k] !== undefined && m === "happy" && !celebrating && !reduced()) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
        el.innerHTML = want ? ART.clue(want, Math.floor(k / n), m) : "";
        el.setAttribute("aria-label", want ? `Customer sees ${want}${m === "happy" ? ", happy" : m === "worried" ? ", their line is not right" : ""}` : "");
        clueCache[k] = sig;
      }
    }
    renderPad();
    $("undo-btn").disabled = !hist.length || done;
    $("hint-btn").disabled = done;
    $("restart-btn").disabled = done || grid.every((v, i) => v === puz.givens[i]) && notes.every(x => !x);
  }

  // ---------- number pad ----------
  function buildPad() {
    let h = "";
    for (let d = 1; d <= n; d++) h += `<button class="key" data-d="${d}" aria-label="Cake ${d} tall">${ART.cake(d, n)}<span class="k">${d}</span></button>`;
    h += `<button class="key tool" id="notes-key" aria-pressed="false" aria-label="Notes">${HI.svg("pencil")}<span class="k">Notes</span></button>`;
    h += `<button class="key tool" data-d="0" aria-label="Clear the square">${HI.svg("close")}<span class="k">Clear</span></button>`;
    $("pad").innerHTML = h;
  }
  function renderPad() {
    const count = new Array(n + 1).fill(0);
    grid.forEach(v => { if (v) count[v]++; });
    $("pad").querySelectorAll(".key[data-d]").forEach(k => {
      const d = +k.dataset.d;
      if (!d) return;
      k.classList.toggle("done", count[d] === n && !clashes().size);
      k.classList.toggle("cur", pick >= 0 && grid[pick] === d);
    });
    const nk = $("notes-key");
    nk.classList.toggle("on", notesMode); nk.setAttribute("aria-pressed", notesMode);
    $("pad").classList.toggle("notes-on", notesMode);
  }

  // ---------- moves ----------
  const snap = () => [grid.slice(), notes.slice()];
  function enter(d) {
    if (done || celebrating || !puz) return;
    if (pick < 0) { setHint("Tap a square on the counter first, then pick a cake.", true); return; }
    if (puz.givens[pick]) { nudge(cells[pick]); setHint("That cake was already on the counter, so it stays.", true); return; }
    const i = pick;
    if (notesMode && d) {
      if (grid[i]) { nudge(cells[i]); return; }
      hist.push(snap());
      notes[i] ^= 1 << d;
      SND.pencil(); SND.buzz("select");
    } else {
      const v = d && grid[i] === d ? 0 : d;          // the same size again takes it off
      if (v === grid[i] && !notes[i]) return;
      hist.push(snap());
      const before = clashes().size, happyBefore = happyCount();
      grid[i] = v; if (v) notes[i] = 0; else if (!d) notes[i] = 0;
      if (v) {
        // tidy notes: that size can't go anywhere else in this row or column
        const r = Math.floor(i / n), c = i % n;
        for (let t = 0; t < n; t++) { notes[r * n + t] &= ~(1 << v); notes[t * n + c] &= ~(1 << v); }
        SND.place(v);
        if (!reduced()) { const el = cells[i]; el.classList.remove("placed"); void el.offsetWidth; el.classList.add("placed"); }
      } else { SND.erase(); SND.buzz("select"); }
      renderAll();
      if (S.opts.mistakes && clashes().size > before) { SND.boop(); setHint("Two cakes the same size in one line. Each row and column needs one of each.", true); }
      else if (happyCount() > happyBefore && !full()) SND.happy();
      persist();
      checkWin();
      return;
    }
    renderAll(); persist();
  }
  const full = () => grid.every(v => v);
  const happyCount = () => { let h = 0; for (let k = 0; k < 4 * n; k++) if (puz.clues[k] && mood(k) === "happy") h++; return h; };

  function undo() {
    if (done || celebrating || !hist.length) return;
    [grid, notes] = hist.pop();
    SND.tick(); SND.buzz("light"); renderAll(); persist();
  }
  function restart() {
    if (done || celebrating) return;
    hist.push(snap());
    grid = puz.givens.slice(); notes = grid.map(() => 0);
    SND.erase(); SND.buzz("light"); renderAll(); persist();
    setHint("Fresh counter. Take your time.");
  }

  // Hint: first point out a cake in the wrong place, otherwise set out one cake that is easy to explain.
  function hint() {
    if (done || celebrating) return;
    const wrong = grid.findIndex((v, i) => v && v !== puz.sol[i]);
    if (wrong >= 0) {
      select(wrong);
      setHint("This cake doesn't fit here in the finished counter. Try clearing it and looking at its customers again.", true);
      SND.boop();
      return;
    }
    // the empty square with the fewest sizes left for it by its row and column
    let bestI = -1, bestC = 99;
    for (let i = 0; i < n * n; i++) {
      if (grid[i]) continue;
      const r = Math.floor(i / n), c = i % n, used = new Set();
      for (let t = 0; t < n; t++) { used.add(grid[r * n + t]); used.add(grid[t * n + c]); }
      const left = n - [...used].filter(Boolean).length;
      if (left < bestC) { bestC = left; bestI = i; }
    }
    // no square with one size left: a square the customers settle for sure, in the fewest rounds of line logic
    let sure = false;
    if (bestC > 1 && ST.logic) for (let k = 1; k <= 4 * n && !sure; k++) {
      const { cand } = ST.logic(n, puz.clues, grid, k);
      for (let i = 0; i < n * n; i++) if (!grid[i] && !(cand[i] & (cand[i] - 1))) { bestI = i; sure = true; break; }
    }
    if (bestI < 0) return;
    hist.push(snap());
    hints++;
    select(bestI);
    grid[bestI] = puz.sol[bestI]; notes[bestI] = 0;
    SND.place(grid[bestI]);
    renderAll();
    setHint(bestC === 1 ? `Only a cake ${grid[bestI]} tall is left for this square's row and column.` : sure ? `The customers along this square's row and column only leave room for a cake ${grid[bestI]} tall here.` : `Here's one to get you going: a cake ${grid[bestI]} tall goes here.`, true);
    persist();
    checkWin();
  }

  function select(i) {
    pick = i;
    cells.forEach((c, j) => { c.tabIndex = j === i ? 0 : -1; });
    renderAll();
  }
  function nudge(c) { if (reduced() || !c) return; c.classList.remove("nudge"); void c.offsetWidth; c.classList.add("nudge"); }

  // ---------- input ----------
  $("board").addEventListener("click", e => {
    const c = e.target.closest(".cell");
    if (!c || done || celebrating) return;
    if (boardDropped) { boardDropped = false; return; }        // that press was a drag on the board, already handled
    const i = +c.dataset.i;
    select(i);
    // Tapping a cake you put down takes it off (Undo brings it back); the square stays picked for a new size.
    // Only for a real tap or click: Enter or Space on a focused square still just picks it.
    if (e.detail > 0 && grid[i] && !puz.givens[i]) { enter(0); return; }
    SND.tick(); SND.buzz("select");
  });

  // Drag a cake you put down to another square: onto an empty square it moves there, onto another of your
  // cakes the two swap. Cakes that were on the counter from the start stay put. A tap (moving less than 8px)
  // is never a drag: it takes the cake off instead (see the click handler above). Same as Lofty.
  let bdrag = null, boardDropped = false;
  function cellAt(x, y) {
    const el = document.elementFromPoint(x, y), c = el && el.closest && el.closest(".cell");
    return c && !puz.givens[+c.dataset.i] ? c : null;
  }
  function endBoardDrag() {
    if (!bdrag) return;
    if (bdrag.ghost) bdrag.ghost.remove();
    if (bdrag.over) land(bdrag.over, 0);
    bdrag.from.classList.remove("lifting");
    bdrag = null;
  }
  // the square a dragged cake would land on: ringed, with a faint cake standing in it
  function land(c, v) {
    c.classList.toggle("drop", !!v);
    const old = c.querySelector(".land"); if (old) old.remove();
    if (v) { const d = document.createElement("div"); d.className = "land"; d.innerHTML = ART.cake(v, n); c.appendChild(d); }
  }
  // a cake dragged from the tray onto square i (whatever the Notes key says, a dragged cake is a cake)
  function dropFromTray(i, v) {
    select(i);
    if (grid[i] === v) { SND.tick(); return; }       // the same size is already there
    const nm = notesMode; notesMode = false;
    enter(v);
    notesMode = nm; renderPad();
  }
  // let go somewhere it can't go: the cake slides back to its place in the tray
  function flyHome(ghost, key) {
    const r = key.getBoundingClientRect();
    if (reduced()) { ghost.remove(); return; }
    ghost.style.transition = "left .2s ease-in, top .2s ease-in, opacity .2s ease-in";
    void ghost.offsetWidth;
    ghost.style.left = r.left + r.width / 2 + "px"; ghost.style.top = r.top + r.height / 2 + 36 + "px"; ghost.style.opacity = ".3";
    setTimeout(() => ghost.remove(), 220);
  }
  function moveCake(a, b) {
    hist.push(snap());
    const before = clashes().size, happyBefore = happyCount();
    const va = grid[a], vb = grid[b];
    grid[b] = va; grid[a] = vb; notes[a] = 0; notes[b] = 0;
    const tidy = (i, v) => { const r = Math.floor(i / n), c = i % n; for (let t = 0; t < n; t++) { notes[r * n + t] &= ~(1 << v); notes[t * n + c] &= ~(1 << v); } };
    tidy(b, va); if (vb) tidy(a, vb);
    select(b);
    SND.place(va);
    if (!reduced()) for (const i of vb ? [a, b] : [b]) { const el = cells[i]; el.classList.remove("placed"); void el.offsetWidth; el.classList.add("placed"); }
    if (S.opts.mistakes && clashes().size > before) { SND.boop(); setHint("Two cakes the same size in one line. Each row and column needs one of each.", true); }
    else if (happyCount() > happyBefore && !full()) SND.happy();
    persist();
    checkWin();
  }
  $("board").addEventListener("pointerdown", e => {
    // something we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if (bdrag && (e.pointerId === bdrag.id || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
    const c = e.target.closest(".cell");
    if (!c || done || celebrating || !puz || e.button > 0) return;
    const i = +c.dataset.i;
    if (!grid[i] || puz.givens[i]) return;
    bdrag = { i, v: grid[i], from: c, x: e.clientX, y: e.clientY, ghost: null, over: null, id: e.pointerId };
  });
  // Drag a cake from the tray straight onto a square (tapping a square, then a size, works as before).
  let padDropped = false;
  $("pad").addEventListener("pointerdown", e => {
    // something we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if (bdrag && (e.pointerId === bdrag.id || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
    const k = e.target.closest(".key[data-d]");
    if (!k || !+k.dataset.d || done || celebrating || !puz || e.button > 0) return;
    bdrag = { i: -1, v: +k.dataset.d, from: k, x: e.clientX, y: e.clientY, ghost: null, over: null, id: e.pointerId };
  });
  window.addEventListener("pointermove", e => {
    if (!bdrag || e.pointerId !== bdrag.id) return;
    if (!bdrag.ghost) {
      if (Math.hypot(e.clientX - bdrag.x, e.clientY - bdrag.y) < 8) return;
      bdrag.ghost = document.createElement("div");
      bdrag.ghost.className = "drag-ghost";
      bdrag.ghost.innerHTML = ART.cake(bdrag.v, n);
      document.body.appendChild(bdrag.ghost);
      bdrag.from.classList.add("lifting");
      SND.tick(); SND.buzz("select");
    }
    bdrag.ghost.style.left = e.clientX + "px"; bdrag.ghost.style.top = e.clientY + "px";
    let c = cellAt(e.clientX, e.clientY);
    if (c === bdrag.from) c = null;
    if (c !== bdrag.over) { if (bdrag.over) land(bdrag.over, 0); if (c) land(c, bdrag.v); bdrag.over = c; }
  });
  window.addEventListener("pointerup", e => {
    if (!bdrag || e.pointerId !== bdrag.id) return;
    const { ghost, over, i, v, from } = bdrag;
    if (i < 0 && ghost && !over) { bdrag.ghost = null; flyHome(ghost, from); }   // from the tray, let go off the counter
    endBoardDrag();
    if (!ghost) return;                              // just a tap: the click handler takes it off
    if (i < 0) {
      padDropped = true; setTimeout(() => { padDropped = false; }, 400);
      if (!over) { SND.tick(); setHint("Drop a cake on an empty square of the counter. Cakes that started there stay put.", true); return; }
      dropFromTray(+over.dataset.i, v);
      return;
    }
    boardDropped = true; setTimeout(() => { boardDropped = false; }, 400);
    if (!over) { SND.tick(); return; }               // let go off the counter or back home: it stays where it was
    moveCake(i, +over.dataset.i);
  });
  window.addEventListener("pointercancel", endBoardDrag);
  function dropStale() { endBoardDrag(); }   // the cake goes back where it came from
  // safety net: some phones (in the app) now and then never say the finger lifted, and the cake stayed floating in the air.
  // With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener("touchend", e => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", e => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());
  $("pad").addEventListener("click", e => {
    const k = e.target.closest(".key");
    if (!k) return;
    if (padDropped) { padDropped = false; return; }            // that press was a drag from the tray, already handled
    if (k.id === "notes-key") { notesMode = !notesMode; SND.pencil(); renderPad(); setHint(notesMode ? "Notes on: tap sizes to jot them in the square. Tap Notes again to place cakes." : "Notes off: sizes place cakes again."); return; }
    enter(+k.dataset.d);
  });
  document.addEventListener("keydown", e => {
    if (e.target.closest && e.target.closest("dialog")) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); undo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || !puz || done) return;
    const k = e.key;
    const arrows = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    if (arrows[k]) {
      e.preventDefault();
      const cur = pick < 0 ? 0 : pick, r = Math.floor(cur / n), c = cur % n;
      const nr = Math.min(n - 1, Math.max(0, r + arrows[k][0])), nc = Math.min(n - 1, Math.max(0, c + arrows[k][1]));
      select(pick < 0 ? 0 : nr * n + nc); cells[pick].focus({ preventScroll: true });
      return;
    }
    if (/^[1-9]$/.test(k) && +k <= n) { e.preventDefault(); if (pick < 0) select(0); enter(+k); }
    else if (k === "Backspace" || k === "Delete" || k === "0") { e.preventDefault(); enter(0); }
    else if (k === "n" || k === "N") { notesMode = !notesMode; renderPad(); }
  });

  // ---------- hint line ----------
  const TIPS = [
    "Tap a square, then a cake, or drag a cake onto a square. Taller cakes hide the shorter ones behind them.",
    "A customer who sees 1 is looking straight at the tallest cake.",
    "A customer who sees every cake has them lined up from shortest to tallest.",
  ];
  let tipTimer = 0;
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
        setTimeout(() => { if (el.matches(SEL)) el.style.visibility = "hidden"; else el.style.opacity = ""; }, 950);   // a feedback line came in meanwhile: keep it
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
  })("cakestacks:tips", "#hint.tipline");
  function setHint(t, kind) {
    const h = $("hint"); h.textContent = t; h.classList.toggle("kind", !!kind);
    // the tip lines are tips (first 3 games only); feedback lines always show
    const tip = TIPS.includes(t) || t === tipFor(), off = tip && !firstTips.on;
    h.classList.toggle("tipline", tip); h.style.visibility = off ? "hidden" : ""; if (!off) h.style.opacity = "";
    clearTimeout(tipTimer);
    if (kind) tipTimer = setTimeout(() => { if (!done) setHint(tipFor()); }, 6000);
  }
  const tipFor = () => n === 4 ? TIPS[1] : n === 5 ? TIPS[2] : `A customer who sees ${n} has the cakes lined up from 1 to ${n}.`;

  // ---------- win ----------
  function checkWin() {
    if (!full() || clashes().size) return;
    for (let k = 0; k < 4 * n; k++) if (puz.clues[k] && ST.seen(ST.clueLine(n, k).map(i => grid[i])) !== puz.clues[k]) return;
    for (let i = 0; i < n * n; i++) if (puz.givens[i] && grid[i] !== puz.givens[i]) return;
    done = true;
    elapsed = Math.max(elapsed, clock.stop() * 1000); clock.reset(elapsed / 1000);   // the clock and the card show the same time
    const bk = bestKey(), prev = S.best[bk], t = Math.round(elapsed), isBest = !prev || t < prev;
    if (isBest) S.best[bk] = t;
    S.endless[key(n, diff)] = (S.endless[key(n, diff)] || 0) + 1;
    S.wins = (S.wins || 0) + 1;   // read by the Arcade page
    firstTips.done(seed);
    pick = -1;
    persist();
    celebrate(() => showRibbon(t, prev));
  }

  function celebrate(then) {
    celebrating = true;
    $("board").classList.add("won");
    renderAll();
    $("mascot").classList.add("cheer");
    SND.win();
    // if another puzzle is opened before the pop-up is due, it must not show up over the new puzzle
    const ticket = loadTicket, thenHere = () => { if (ticket === loadTicket) then(); };
    if (reduced()) { celebrating = false; setTimeout(thenHere, 200); return; }
    // the customers cheer round the edge, then the cakes hop in a wave, with a shower of sprinkles
    const order = [];
    for (let k = 0; k < 4 * n; k++) if (puz.clues[k]) order.push(k);
    order.forEach((k, j) => setTimeout(() => { const el = clueEls[k]; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }, j * 40));
    cells.forEach((c, i) => {
      const r = Math.floor(i / n), col = i % n;
      setTimeout(() => { c.classList.remove("hop"); void c.offsetWidth; c.classList.add("hop"); }, 250 + (r + col) * 70);
    });
    // then the big cake and its candle (js/candle.js); the win card waits for the candle to be blown out
    const SHOW = window.CAKE_WIN;
    if (SHOW) SHOW.show(n); else sprinkles();
    const finish = () => { endSkip(); if (ticket === loadTicket) celebrating = false; thenHere(); };
    const cardT = setTimeout(finish, Math.max(250 + (2 * n) * 70 + 500, SHOW ? SHOW.CARD_AT : 0));
    armSkip(() => { clearTimeout(cardT); if (SHOW) SHOW.stop(); if (SND.hush) SND.hush(); finish(); }, () => ticket === loadTicket && celebrating, ".hf, dialog, #sizes, #diffs, #restart-btn, #new-btn");
  }
  // Tap to skip (wins.md): taps and keys do nothing for the first 1.2 s, then a "Tap to skip" chip shows and a tap,
  // Enter, Space or Escape jumps to the card. A tap on `pass` (the header, New, Restart) still does its own job
  // instead; the tap that skips never also presses a card button.
  let endSkip = () => {};
  function armSkip(skip, still, pass, where) {
    endSkip();
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; (where || document.body).appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const onTap = (e) => {
      if (!still()) { endSkip(); return; }
      if (e.type === "keydown" ? !["Enter", " ", "Escape"].includes(e.key) : (pass && e.target.closest(pass))) return;
      if (performance.now() - t0 < GRACE) return;
      e.preventDefault(); e.stopPropagation();
      if (e.type === "pointerdown") swallowClick();
      skip();
    };
    document.addEventListener("pointerdown", onTap, true); document.addEventListener("keydown", onTap, true);
    endSkip = () => { clearTimeout(chipT); chip.remove(); document.removeEventListener("pointerdown", onTap, true); document.removeEventListener("keydown", onTap, true); endSkip = () => {}; };
  }
  function swallowClick() {   // the lift after a skip tap must not land on the card's buttons
    const eat = (e) => { e.preventDefault(); e.stopPropagation(); };
    document.addEventListener("click", eat, true); setTimeout(() => document.removeEventListener("click", eat, true), 500);
  }
  function sprinkles() {
    const box = document.createElement("div"); box.className = "sprinkles";
    const cols = ["#ffb0c0", "#ffe08a", "#a8dcb8", "#b6cdfa", "#d6c2fb", "#ffc49a"];
    for (let s = 0; s < 46; s++) {
      const i = document.createElement("i");
      i.style.left = Math.random() * 100 + "%";
      i.style.background = cols[s % cols.length];
      i.style.animationDuration = 1.6 + Math.random() * 1.4 + "s";
      i.style.animationDelay = Math.random() * .6 + "s";
      i.style.setProperty("--spin", (Math.random() * 720 - 360) + "deg");
      box.appendChild(i);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3800);
  }

  function showRibbon(t, prev) {   // prev: this board's best before the win (ms)
    const bl = HOUSE_CLOCK.bestHTML(t / 1000, prev ? prev / 1000 : null);   // the house "New best time!" line
    $("r-art").innerHTML = ART.mascot();
    $("r-sub").innerHTML = `${n}×${n} ${DIFF_NAME[diff]} · Endless ${S.endless[key(n, diff)]} · ${fmt(t)}${hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : ""}` +
      (bl ? "<br>" + bl : "");
    HOUSE_CLOCK.boardButton($("r-sub"));   // the app's Leaderboard button (house/js/leaderboard.js)
    renderChrome();
    $("ribbon").classList.add("show"); cardAt = performance.now();
    SND.buzz("success");   // the very end of the win show
    $("back-btn").classList.remove("show");
    setHint("Every customer is happy. Lovely baking!");
    setTimeout(() => $("next-btn").focus({ preventScroll: true }), 300);
  }
  // the win pop-up sits centred over the board, wherever the board is on this screen
  // (kept inside the screen, so on a short landscape phone its buttons can't end up below the edge)
  function centreRibbon() {
    const r = $("board-wrap").getBoundingClientRect(), el = $("ribbon"), rb = el.style;
    const fit = (v, half, max) => Math.max(half + 8, Math.min(max - half - 8, v));
    rb.setProperty("--rx", fit(r.left + r.width / 2, el.offsetWidth / 2, innerWidth) + "px");
    rb.setProperty("--ry", fit(r.top + r.height / 2, el.offsetHeight / 2, innerHeight) + "px");
  }
  window.addEventListener("resize", centreRibbon);
  window.addEventListener("scroll", () => { if ($("ribbon").classList.contains("show")) centreRibbon(); }, { passive: true });
  new MutationObserver(centreRibbon).observe($("ribbon"), { attributes: true, attributeFilter: ["class"] });
  function hideRibbon() { if (window.CAKE_WIN) window.CAKE_WIN.stop(); $("ribbon").classList.remove("show"); $("back-btn").classList.remove("show"); $("mascot").classList.remove("cheer"); }
  function next() {
    hideRibbon();
    loadGame(n, diff, true);
  }

  // ---------- chrome: the top holds just the size and the difficulty (endless only, like Little Constellations) ----------
  function renderChrome() {
    $("sizes").innerHTML = SIZES.map(s => `<button class="tab ${s === n ? "active" : ""}" data-n="${s}" aria-pressed="${s === n}">${s}×${s}</button>`).join("");
    $("diffs").innerHTML = DIFFS.map(d => `<button class="tab ${d === diff ? "active" : ""}" data-d="${d}" aria-pressed="${d === diff}">${DIFF_NAME[d]}</button>`).join("");
    const best = S.best[bestKey()];
    clock.best = best ? best / 1000 : null;
    HOUSE_STATUS.chip($("num"), [["Solved", S.endless[key(n, diff)] || 0]]);
  }

  $("sizes").addEventListener("click", e => { const t = e.target.closest("[data-n]"); if (t && +t.dataset.n !== n) { persist(); loadGame(+t.dataset.n, diff); } });
  $("diffs").addEventListener("click", e => { const t = e.target.closest("[data-d]"); if (t && t.dataset.d !== diff) { persist(); loadGame(n, t.dataset.d); } });
  $("undo-btn").addEventListener("click", undo);
  $("hint-btn").addEventListener("click", hint);
  $("restart-btn").addEventListener("click", restart);
  // New asks first in the house sheet, but only when this counter has cakes or notes of yours on it
  const progress = () => puz && !done && !(grid.every((v, i) => v === puz.givens[i]) && notes.every(x => !x));
  $("new-btn").addEventListener("click", () => {
    if (progress()) { $("new-ask").returnValue = ""; $("new-ask").showModal(); }
    else { persist(); loadGame(n, diff, true); }
  });
  $("new-ask").addEventListener("close", () => { if ($("new-ask").returnValue === "yes") { persist(); loadGame(n, diff, true); } });
  $("next-btn").addEventListener("click", next);
  $("back-btn").addEventListener("click", next);
  $("admire-btn").addEventListener("click", () => { $("ribbon").classList.remove("show"); $("back-btn").classList.add("show"); });
  // a tap around the win card closes it, the same as Admire it (wins.md); a tap on the card or a button does what it did.
  // A tap in the card's first moment is ignored, so the tap that skipped the show never closes the card it brought.
  let cardAt = 0;
  document.addEventListener("click", (e) => {
    if (!$("ribbon").classList.contains("show") || performance.now() - cardAt < 400) return;
    if (e.target.closest("#ribbon, button, a, input, select, label, dialog")) return;
    $("admire-btn").click();
  });

  // How to play, with little pictures: a row of cakes seen from the left
  $("rule-1").innerHTML = ART.ruleRow([2, 4, 1, 3], 4);
  $("rule-2").innerHTML = `<span class="bub">${ART.clue(2, 3, "happy")}</span>` +
    [2, 4, 1, 3].map((h, j) => `<span class="mini${j >= 2 ? " hid" : ""}">${ART.cake(h, 4)}</span>`).join("");
  $("help-btn").addEventListener("click", () => { $("help").showModal(); $("help").scrollTop = 0; });
  // How to play closes on a tap anywhere: on the card or around it (house rule, 2026-12-23)
  $("help").addEventListener("click", () => $("help").close());
  $("settings-btn").addEventListener("click", () => { $("opt-mistakes").checked = S.opts.mistakes; $("opt-sound").checked = S.opts.sound; $("settings").showModal(); });
  HOUSE_CLOCK.mountSwitch($("settings"), $("settings-done"));   // "Show the clock", one switch for the whole arcade
  $("opt-sound").addEventListener("change", e => { S.opts.sound = e.target.checked; save(); SND.set(S.opts.sound); if (S.opts.sound) SND.happy(); });
  $("opt-mistakes").addEventListener("change", e => { S.opts.mistakes = e.target.checked; save(); clueCache.length = 0; if (puz) renderAll(); });

  // ---------- go ----------
  $("mascot").innerHTML = ART.mascot();
  const cur = S.cur && SIZES.includes(S.cur.n) && DIFFS.includes(S.cur.diff) ? S.cur : { n: 4, diff: "easy" };
  renderChrome();
  // for testing on a local server only
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__cake = { get puz() { return puz; }, get done() { return done; }, solveIt() { grid = puz.sol.slice(); renderAll(); checkWin(); } };
  loadGame(cur.n, cur.diff);
  if (!S.seenHelp) { S.seenHelp = true; save(); $("help").showModal(); $("help").scrollTop = 0; }
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tick());
