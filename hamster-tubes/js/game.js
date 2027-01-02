// Hamster Tubes: a "Net" puzzle. Board, turning and pinning tiles, hints, saving and the win. Endless only (Jaime,
// 2026-12-27): every puzzle is a fresh one at the chosen difficulty, like Little Constellations.
(() => {
  "use strict";
  const TB = window.Tubes, ART = window.ART, HI = window.HOUSE_ICONS;
  const DIFFS = ["easy", "medium", "hard"];
  const SIZE = { easy: 5, medium: 7, hard: 9 };
  // Hard on a phone is 7 wide by 8 tall: a 9x9 was hard to press (Jaime, 2026-12-29). A phone is a screen whose
  // shorter side is under 600 CSS px (every phone, either way up); iPads and computers keep the 9x9. Each phone Hard
  // board is the trickiest of 4 (engine.js generate), so it asks for about as long a chain of thinking as a 9x9.
  const phone = () => Math.min(innerWidth, innerHeight) < 600;
  const shapeFor = d => d === "hard" && phone() ? { w: 7, h: 8 } : { w: SIZE[d], h: SIZE[d] };
  const pickFor = (w, h) => w === 7 && h === 8 ? 4 : 1;
  // a board's own size: older saves have only n (square)
  const dimsOf = p => [p.w || p.n, p.h || p.n];
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const KEY = "hamstertubes:v1";
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = id => document.getElementById(id);
  document.title = `${ART.NAME} · ${ART.TAG}`;
  $("game-name").textContent = ART.NAME;
  $("game-tag").textContent = ART.TAG;
  document.documentElement.style.setProperty("--wallpaper", ART.wallpaper());

  // ---------- saved state ----------
  const blank = () => ({ diff: "easy", games: {}, endless: {}, opts: { sound: true, left: false }, seenHelp: false });
  let S;
  const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
  try { const raw = JSON.parse(localStorage.getItem(KEY)); S = Object.assign(blank(), isObj(raw) ? raw : {}); } catch { S = blank(); }
  if (!DIFFS.includes(S.diff)) S.diff = "easy";
  S.opts = Object.assign({ sound: true, left: false }, isObj(S.opts) ? S.opts : {});
  for (const k of ["games", "endless", "bestTimes"]) if (!isObj(S[k])) S[k] = {};   // a damaged save never stops the game
  // the house clock's bests (consistency pass 2026-12-30): seconds, one per difficulty and board size ("easy-5x5")
  Object.keys(S.bestTimes).forEach(k => { if (!(S.bestTimes[k] > 0)) delete S.bestTimes[k]; });
  // An old save (with Levels and a Daily) lets them go quietly: its endless boards and counts stay, and everything
  // it ever solved is kept as one wins count for the arcade card.
  if (!Number.isFinite(S.wins) || S.wins < 0) {
    let w = 0;
    try {
      if (isObj(S.solved)) Object.values(S.solved).forEach(v => { if (Array.isArray(v)) w += v.length; });
      Object.values(S.endless).forEach(v => { if (Number.isFinite(v) && v > 0) w += v; });
      if (isObj(S.daily)) w += Object.values(S.daily).filter(Boolean).length;
    } catch { /* a damaged old save: start the count afresh */ }
    S.wins = w;
  }
  delete S.mode; delete S.solved; delete S.daily;
  Object.keys(S.games).forEach(k => { if (!k.startsWith("endless-")) delete S.games[k]; });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: play on without saving */ } };
  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  const gk = () => `endless-${diff}`;

  // ---------- making puzzles (in a worker when the browser has one) ----------
  let worker = null, jobId = 0;
  const waiting = {};
  try { worker = new Worker("js/worker.js?v=20261231wk"); worker.onmessage = e => { const f = waiting[e.data.id]; delete waiting[e.data.id]; if (f) f(e.data.puz); }; worker.onerror = () => { worker = null; }; } catch { worker = null; }
  function make(nn, sd, pick) {
    return new Promise(res => {
      const local = () => setTimeout(() => res(TB.generate(nn, sd, pick) || TB.generate(nn, sd + 1)), 30);
      if (!worker) return local();
      const id = ++jobId; waiting[id] = p => res(p || TB.generate(nn, sd + 1));
      worker.postMessage({ id, n: nn, seed: sd, pick });
    });
  }

  // ---------- the current game ----------
  // BW x BH: the board's width and height in tiles; n is the same size the way engine.js takes it (a number when square)
  let diff = "easy", BW = 5, BH = 5, n = 5, idx = 0, seed = 0, puz = null, cur = [], pins = [], hist = [], hints = 0, done = false;
  // loading: a new puzzle is being made; the old board stays on show but takes no moves (its size is already the new one's)
  let loading = false;
  let focusI = -1, celebrating = false, loadTicket = 0, litNow = null, houseNo = {};
  let cells = [], px = 44;
  // the house clock (house-clock.js): TIME and this difficulty + size's BEST; it pauses by itself while the tab is
  // hidden or a sheet is open, and the seconds are kept with the board (games[..].t)
  const bestKey = () => `${diff}-${BW}x${BH}`;
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: s => { if (puz && !done && !loading && s % 5 === 0) persist(); } });

  async function loadGame(dd, fresh) {
    // a board left unfinished for a new one counts as a game (tips: first 3 games only)
    if (fresh && puz && !done && !loading && (cur.some((m, i) => m !== puz.start[i]) || pins.some(Boolean))) firstTips.done(seed);
    diff = dd; S.diff = diff;
    const setDims = (w, h) => { BW = w; BH = h; n = w === h ? w : { w, h }; };
    const ticket = ++loadTicket;
    const saved = S.games[gk()];
    hideRibbon();
    endShow();
    clearRunners();
    clock.reset(0);
    // a board in progress carries on at its own size (a 9x9 Hard saved on a phone before 2026-12-29 still plays);
    // the next new one is the size for this screen. Anything odd in a save just means a fresh board.
    const okDim = v => Number.isInteger(v) && v >= 2 && v <= 12;
    const whole = g => {
      if (!g || !isObj(g.puz) || ![g.cur, g.pins, g.puz.sol, g.puz.start, g.puz.houses].every(Array.isArray)) return false;
      const [w, h] = dimsOf(g.puz), N = w * h;
      return okDim(w) && okDim(h) && [g.cur, g.pins, g.puz.sol, g.puz.start].every(a => a.length === N) && Number.isInteger(g.puz.bowl) && g.puz.bowl >= 0 && g.puz.bowl < N;
    };
    if (!fresh && whole(saved) && !saved.done) {
      setDims(...dimsOf(saved.puz));
      ({ idx, seed, puz } = saved); cur = saved.cur.slice(); pins = saved.pins.slice(); hist = saved.hist || []; hints = saved.hints || 0; done = false;
      clock.reset(Math.max(0, +saved.t || 0));
    } else {
      idx = 0; seed = (Math.random() * 4294967296) >>> 0;
      const sh = shapeFor(diff); setDims(sh.w, sh.h);
      $("board-wrap").classList.add("busy"); loading = true;
      const p = await make(n, seed, pickFor(sh.w, sh.h));
      if (ticket !== loadTicket) return;           // they picked something else meanwhile
      $("board-wrap").classList.remove("busy");
      puz = p; cur = puz.start.slice(); pins = cur.map(() => 0); hist = []; hints = 0; done = false;
    }
    loading = false;
    puz.start[puz.bowl] = puz.sol[puz.bowl]; cur[puz.bowl] = puz.sol[puz.bowl];
    houseNo = {}; puz.houses.forEach((h, k) => { houseNo[h] = k + 1; });
    celebrating = false; litNow = null;
    clock.best = S.bestTimes[bestKey()] || null; clock.start();
    persist();
    buildBoard();
    renderAll(true);
    renderChrome();
    setHint(TIPS[0]);
  }

  function persist() {
    if (!puz) return;
    S.games[gk()] = { idx, seed, puz, cur, pins, hist: hist.slice(-150), hints, done, t: clock.sec };
    save();
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });
  window.addEventListener("pagehide", persist);

  // ---------- board ----------
  function buildBoard() {
    const b = $("board");
    b.className = "board";
    b.style.gridTemplateColumns = `repeat(${BW}, var(--cell))`;
    b.innerHTML = "";
    cells = [];
    for (let i = 0; i < BW * BH; i++) {
      const el = document.createElement("button");
      el.className = "cell" + (i === puz.bowl ? " bowl" : "");
      el.dataset.i = i; el.tabIndex = -1;
      el.setAttribute("role", "gridcell");
      cells[i] = el; b.appendChild(el);
    }
    const r = document.createElement("div"); r.className = "runners"; r.id = "runners"; b.appendChild(r);
    cells[focusI >= 0 && focusI < BW * BH ? focusI : 0].tabIndex = 0;
    fitBoard();
  }

  function fitBoard() {
    if (!cells.length) return;
    const wrap = $("board-wrap"), cs = getComputedStyle($("board"));
    const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--gap")) || 2;
    const frame = 2 * (parseFloat(cs.paddingLeft) + 3);
    const ws = getComputedStyle(wrap), padY = parseFloat(ws.paddingTop) + parseFloat(ws.paddingBottom);   // iPad upright keeps wall over the cage for the shelf
    const w = wrap.clientWidth - 6, h = wrap.clientHeight - padY - 4;
    const fit = Math.min((w - frame - (BW - 1) * gap) / BW, (h - frame - (BH - 1) * gap) / BH);
    const cell = Math.floor(Math.max(20, Math.min(matchMedia("(min-width: 700px) and (min-height: 700px)").matches ? 150 : 80, fit)));   // 20: a 9×9 still fits a small phone without covering the buttons
    document.documentElement.style.setProperty("--cell", cell + "px");
    // turned mid-show: the running paths were drawn for the old size, so seat everyone now
    if (cell !== px) { px = cell; if (puz && !loading) { renderAll(true); if (done && celebrating) settleShow(); else if (done) settleHamsters(); } }
  }
  window.addEventListener("resize", fitBoard);
  window.addEventListener("load", fitBoard);
  if (document.fonts) document.fonts.ready.then(fitBoard);

  function renderAll(quiet) {
    const lit = TB.lit(n, cur, puz.bowl);
    const before = litNow;
    for (let i = 0; i < BW * BH; i++) {
      const c = cells[i], on = !!lit[i];
      const sig = cur[i] + ":" + (on ? 1 : 0) + ":" + px;
      if (c.dataset.sig !== sig) {
        c.innerHTML = ART.tile(cur[i], { lit: on, px, bowl: i === puz.bowl, house: houseNo[i] || 0 });
        c.dataset.sig = sig;
        // a fresh drawing would replay any turn or wake-up animation left on this tile from an
        // earlier tap, making untouched tiles look as if they turned; only the tile just tapped spins
        c.classList.remove("spin", "spin-l", "wake");
      }
      c.classList.toggle("pin", !!pins[i] && !done);
      const r = Math.floor(i / BW) + 1, col = (i % BW) + 1;
      const what = i === puz.bowl ? "the snack bowl" : houseNo[i] ? (on ? "a hamster house, joined" : "a hamster house, not joined yet") : on ? "tube, joined" : "tube";
      c.setAttribute("aria-label", `Row ${r}, column ${col}: ${what}${pins[i] ? ", pinned" : ""}`);
    }
    // little cheers as more of the board joins up
    if (!quiet && before) {
      let newly = 0, woke = 0;
      for (let i = 0; i < BW * BH; i++) if (lit[i] && !before[i]) {
        newly++;
        if (houseNo[i]) { woke++; if (!reduced()) { const c = cells[i]; c.classList.remove("wake"); void c.offsetWidth; c.classList.add("wake"); } }
      }
      const count = lit.reduce((a, v) => a + v, 0);
      if (woke) { SND.squeak(woke); SND.buzz("light", 0.05); }   // a hamster's house joins up
      else if (newly) SND.join(Math.floor(count / (BW * BH) * 7));
    }
    litNow = lit;
    const homes = puz.houses.filter(h => lit[h]).length;
    HOUSE_STATUS.chip($("homes"), [["Homes", `${homes}/${puz.houses.length}`]]);
    $("homes").classList.toggle("all", homes === puz.houses.length);
    $("undo-btn").disabled = !hist.length || done;
    $("hint-btn").disabled = done;
    $("restart-btn").disabled = done || cur.every((m, i) => m === puz.start[i]) && pins.every(p => !p);
  }

  // ---------- moves ----------
  const snap = () => [cur.slice(), pins.slice()];
  function turn(i, back) {
    if (done || celebrating || loading || !puz) return;
    if (pins[i]) { nudge(cells[i]); setHint("That tile is pinned. Press and hold it to unpin it.", true); return; }
    const k = (S.opts.left ? -1 : 1) * (back ? -1 : 1);
    if (TB.rot(cur[i], k) === cur[i]) { nudge(cells[i]); return; }   // nothing to turn (never happens with these tiles)
    hist.push(snap());
    cur[i] = TB.rot(cur[i], k);
    SND.turn(); SND.buzz("select");
    renderAll();
    if (!reduced()) { const c = cells[i]; c.classList.remove("spin", "spin-l"); void c.offsetWidth; c.classList.add(k > 0 ? "spin" : "spin-l"); }
    persist();
    checkWin();
  }
  function pin(i) {
    if (done || celebrating || loading || !puz) return;
    hist.push(snap());
    pins[i] = pins[i] ? 0 : 1;
    SND.pin(); SND.buzz("select");
    renderAll(true); persist();
    if (pins[i]) setHint("Pinned. Press and hold again to unpin it.");
  }
  function undo() {
    if (done || celebrating || loading || !hist.length) return;
    [cur, pins] = hist.pop();
    SND.tick(); SND.buzz("light"); renderAll(); persist();
  }
  function restart() {
    if (done || celebrating || loading) return;
    hist.push(snap());
    cur = puz.start.slice(); pins = cur.map(() => 0);
    SND.tick(); SND.buzz("light"); renderAll(true); persist();
    setHint("All the tubes are back where they started. Take your time.");
  }

  // Hint: first point out a pinned tile that faces the wrong way, otherwise turn one tile for you,
  // choosing one next to the tubes already joined to the bowl when there is one.
  function hint() {
    if (done || celebrating || loading) return;
    const wrongPin = cur.findIndex((m, i) => pins[i] && m !== puz.sol[i]);
    if (wrongPin >= 0) {
      hist.push(snap()); pins[wrongPin] = 0;
      focus(wrongPin); glow(wrongPin); SND.boop(); renderAll(true); persist();
      setHint("This pinned tile isn't facing the right way yet, so I've unpinned it.", true);
      return;
    }
    const lit = TB.lit(n, cur, puz.bowl);
    const wrong = []; for (let i = 0; i < BW * BH; i++) if (cur[i] !== puz.sol[i]) wrong.push(i);
    if (!wrong.length) return;
    const near = wrong.filter(i => [0, 1, 2, 3].some(d => { const j = TB.nb(n, i, d); return j >= 0 && lit[j]; }));
    const pool = near.length ? near : wrong;
    const i = pool[Math.floor(Math.random() * pool.length)];
    hist.push(snap());
    hints++;
    cur[i] = puz.sol[i]; pins[i] = 1;
    focus(i); SND.turn(); SND.buzz("select"); renderAll(); glow(i);
    if (!reduced()) { const c = cells[i]; c.classList.remove("spin"); void c.offsetWidth; c.classList.add("spin"); }
    setHint("There: that tile now faces the right way, and it's pinned so it stays put.", true);
    persist();
    checkWin();
  }
  function glow(i) { const c = cells[i]; c.classList.remove("hinted"); void c.offsetWidth; c.classList.add("hinted"); }
  function focus(i) { focusI = i; cells.forEach((c, j) => { c.tabIndex = j === i ? 0 : -1; }); }
  function nudge(c) { if (reduced() || !c) return; c.classList.remove("nudge"); void c.offsetWidth; c.classList.add("nudge"); }

  // ---------- input: tap to turn, press and hold (or right-click) to pin ----------
  let press = null;
  const board = $("board");
  board.addEventListener("animationend", e => { const c = e.target.closest && e.target.closest(".cell"); if (c) c.classList.remove("spin", "spin-l", "wake"); });
  board.addEventListener("pointerdown", e => {
    const c = e.target.closest(".cell"); if (!c || !puz) return;
    if (e.button === 2) return;
    const i = +c.dataset.i;
    if (i === puz.bowl) { if (loading) return; press = { i, x: e.clientX, y: e.clientY, bowl: true }; return; }   // the bowl pours snacks, even after the win
    if (done || celebrating || loading) return;
    press = { i, x: e.clientX, y: e.clientY, held: false, t: setTimeout(() => { if (press && press.i === i) { press.held = true; pin(i); } }, 450) };
  });
  board.addEventListener("pointermove", e => { if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 14) { clearTimeout(press.t); press = null; } });
  const endPress = (e, cancel) => {
    if (!press) return;
    clearTimeout(press.t);
    const p = press; press = null;
    if (cancel || p.held) { if (p.held) lastHeld = Date.now(); return; }
    const c = e.target.closest && e.target.closest(".cell");
    if (p.bowl) { if (c && +c.dataset.i === p.i) pour(); return; }
    if (c && +c.dataset.i === p.i) { focus(p.i); turn(p.i, e.shiftKey); }
  };
  let lastHeld = 0;
  board.addEventListener("pointerup", e => endPress(e, false));
  board.addEventListener("pointercancel", e => endPress(e, true));
  board.addEventListener("contextmenu", e => {
    e.preventDefault();
    const c = e.target.closest(".cell"); if (!c || +c.dataset.i === (puz && puz.bowl) || Date.now() - lastHeld < 800 || (press && press.held)) return;
    if (press) { clearTimeout(press.t); press = null; }
    focus(+c.dataset.i); pin(+c.dataset.i);
  });
  document.addEventListener("keydown", e => {
    if (e.target.closest && e.target.closest("dialog")) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); undo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || !puz || done) return;
    const k = e.key;
    const arrows = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    const at = focusI < 0 ? 0 : focusI;
    if (arrows[k]) {
      e.preventDefault();
      const r = Math.floor(at / BW), c = at % BW;
      const nr = Math.min(BH - 1, Math.max(0, r + arrows[k][0])), nc = Math.min(BW - 1, Math.max(0, c + arrows[k][1]));
      focus(focusI < 0 ? 0 : nr * BW + nc); cells[focusI].focus({ preventScroll: true });
      return;
    }
    if (!e.target.closest || !e.target.closest(".cell")) return;   // Space on a button keeps pressing that button
    if (at === puz.bowl && (k === " " || k === "Enter")) { e.preventDefault(); pour(); return; }
    if (k === " " || k === "Enter") { e.preventDefault(); turn(at, e.shiftKey); }
    else if (k === "p" || k === "P") { e.preventDefault(); pin(at); }
  });

  // ---------- hint line ----------
  const TIPS = [
    "Tap a tile to turn it. Join every hamster house to the snack bowl.",
    "Tiles on the edge can't point off the board, so that often leaves just one way to turn them.",
    "Two hamster houses can never join each other: that would leave them cut off from the bowl.",
    "A straight tube in a corner? It can't be, so look for corners and dead-ends there.",
    "The snack bowl always sits the right way round. Tap it for a little treat.",
  ];
  let tipTimer = 0, tipN = 0;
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
  })("hamstertubes:tips", "#hint.tipline");
  function setHint(t, kind) {
    const h = $("hint"); h.textContent = t; h.classList.toggle("kind", !!kind);
    // the tip lines are tips (first 3 games only); feedback lines always show
    const tip = TIPS.includes(t), off = tip && !firstTips.on;
    h.classList.toggle("tipline", tip); h.style.visibility = off ? "hidden" : ""; if (!off) h.style.opacity = "";
    clearTimeout(tipTimer);
    if (!done) tipTimer = setTimeout(() => { if (!done) setHint(TIPS[1 + (tipN++ % (TIPS.length - 1))]); }, kind ? 7000 : 20000);
  }

  // ---------- win: every hamster scurries through the tubes to the bowl and has a snack ----------
  // Solved: the answer itself, or any turning where every tile is joined to the bowl and no tube is left open (the
  // puzzle maker makes sure no other way joins all the homes, so this is a safety net). Such a board becomes the
  // answer, so the hamsters run home through the tubes on show. Homes joined with tiles left loose don't count:
  // the rule is every tube used, and the maker rules that state out.
  function closedNetwork() {
    const on = TB.lit(n, cur, puz.bowl);
    for (let i = 0; i < BW * BH; i++) {
      if (!on[i]) return false;
      for (let d = 0; d < 4; d++) if (cur[i] & (1 << d)) { const j = TB.nb(n, i, d); if (j < 0 || !(cur[j] & (1 << TB.OPP[d]))) return false; }
    }
    return true;
  }
  let winBest = null;   // { secs, prev } of the win just made (the card's "New best time!" line)
  function checkWin() {
    if (!cur.every((m, i) => m === puz.sol[i])) {
      if (!closedNetwork()) return;
      puz.sol = cur.slice();
    }
    done = true;
    const secs = clock.stop();
    winBest = { secs, prev: S.bestTimes[bestKey()] || null };   // the best before this win, for the card's line
    if (secs > 0 && !(S.bestTimes[bestKey()] <= secs)) S.bestTimes[bestKey()] = secs;
    clock.best = S.bestTimes[bestKey()] || null;
    S.endless[diff] = (S.endless[diff] || 0) + 1;
    S.wins = (S.wins || 0) + 1;
    firstTips.done(seed);
    focusI = -1;
    persist();
    celebrate();
  }

  function centre(i) { const c = cells[i]; return [c.offsetLeft + c.offsetWidth / 2, c.offsetTop + c.offsetHeight / 2]; }
  // side-on hamsters, a little wider than tall; a bit smaller when a big crowd comes to eat
  const crowd = () => puz.houses.length > 20 ? 0.88 : puz.houses.length > 10 ? 0.94 : 1;
  const runnerSize = () => { const w = Math.round(px * 0.86 * crowd()); return [w, Math.round(w * 46 / 62)]; };
  const at = (x, y) => { const [w, h] = runnerSize(); return `translate(${x - w / 2}px, ${y - h * 0.6}px)`; };
  // Seats round the bowl, each hamster with its own spot: oval rings, spaced along the ring by a
  // hamster's width, the next ring one hamster further out. Inner rings fill first; the last ring
  // spreads its hamsters evenly all the way round.
  function seats(total) {
    const [w, h] = runnerSize(), [bx, by] = centre(puz.bowl), out = [];
    for (let ring = 0; out.length < total; ring++) {
      const a = px * 0.5 + w * (0.55 + ring * 0.98), b = px * 0.42 + h * (0.62 + ring * 1.05);
      const steps = 360, pts = [[bx + a * Math.cos(-Math.PI / 2), by + b * Math.sin(-Math.PI / 2)]], len = [0];
      for (let i = 1; i <= steps; i++) {
        const t = -Math.PI / 2 + (i / steps) * Math.PI * 2, p = [bx + a * Math.cos(t), by + b * Math.sin(t)];
        len.push(len[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])); pts.push(p);
      }
      const room = Math.max(1, Math.floor(len[steps] / (w * 0.96)));
      const here = Math.min(room, total - out.length);
      const shift = ring % 2 ? 0.5 : 0;       // stagger the rings so nobody sits right behind someone
      for (let j = 0; j < here; j++) {
        const want = ((j + shift) / here) * len[steps];
        let i = 0; while (i < steps && len[i] < want) i++;
        out.push(pts[i]);
      }
    }
    return out;
  }
  const munchers = [];                       // hamsters at the bowl, for the flying crumbs
  function seat(el, x, y, bx) {
    placeRunner(el, x, y); const dir = x > bx + 1 ? -1 : 1; face(el, dir);
    el.style.zIndex = 10 + Math.round(y);    // the ones in front overlap the ones behind, never heads on heads
    munchers.push({ x, y, dir });
  }
  function placeRunner(el, x, y) { el.style.transform = at(x, y); }
  // turn to face a way: 1 is right, -1 is left
  function face(el, dir) { el.querySelector(".fl").style.transform = `scaleX(${dir})`; }
  let feastTimer = 0, feastEnd = 0;
  function clearRunners() { const r = $("runners"); if (r) r.innerHTML = ""; munchers.length = 0; clearInterval(feastTimer); feastTimer = 0; }
  // the feast: crunchy munching sounds and crumbs flying from the hamsters' mouths, for a few seconds
  // Tap the bowl: a little burst of seeds and snack bits pops out. After the win the hamsters
  // munch the extras. It never turns a tube.
  const SNACKS = [["#9b7a63", 1.6, 0.9], ["#f3d29a", 1, 1], ["#e9b872", 1, 1], ["#9bd583", 0.9, 0.9], ["#fffdf8", 1.4, 0.8]];
  function pour() {
    if (!puz) return;
    SND.pour(); SND.buzz("select");
    const cell = cells[puz.bowl];
    if (!reduced()) { const bw = cell.querySelector(".bw"); if (bw) bw.animate([{ transform: "translateY(0) scale(1)" }, { transform: "translateY(-6%) scale(1.06, .95)" }, { transform: "translateY(0) scale(1)" }], { duration: 260, easing: "ease-out" }); }
    if (done) {
      feast(1800);
      if (!reduced()) $("runners").querySelectorAll(".runner.eat").forEach((r, j) => {
        const sv = r.querySelector("svg");
        if (sv) setTimeout(() => sv.animate([{ transform: "translateY(0)" }, { transform: "translateY(-14%)" }, { transform: "translateY(0)" }], { duration: 300, easing: "ease-out" }), 120 + (j % 6) * 40);
      });
      setTimeout(() => SND.crunch(1), 260);
    }
    if (reduced()) return;
    const [bx, by] = centre(puz.bowl), layer = $("runners");
    const count = 9 + Math.floor(Math.random() * 4);
    for (let n = 0; n < count; n++) {
      const [col, wf, hf] = SNACKS[n % SNACKS.length], s = Math.max(4, px * 0.11);
      const bit = document.createElement("i"); bit.className = "snack";
      bit.style.width = s * wf + "px"; bit.style.height = s * hf * 0.75 + "px"; bit.style.background = col;
      bit.style.left = bx + "px"; bit.style.top = (by - px * 0.12) + "px"; bit.style.zIndex = 700;
      layer.appendChild(bit);
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, sp = px * (0.7 + Math.random() * 0.8);
      const dx = Math.cos(ang) * sp, up = Math.sin(ang) * sp, land = px * (0.25 + Math.random() * 0.35);
      const spin = (Math.random() - 0.5) * 540;
      const a = bit.animate([
        { transform: "translate(-50%, -50%) rotate(0)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * .55}px), calc(-50% + ${up}px)) rotate(${spin * .5}deg)`, opacity: 1, offset: .4 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${land}px)) rotate(${spin}deg)`, opacity: 1, offset: .8 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${land}px)) rotate(${spin}deg)`, opacity: 0 }],
        { duration: 900 + Math.random() * 300, easing: "cubic-bezier(.2,.7,.4,1)" });
      a.onfinish = () => bit.remove();
    }
  }
  function feast(ms) {
    feastEnd = performance.now() + ms;
    if (feastTimer) return;
    let beat = 0;
    feastTimer = setInterval(() => {
      if (!done || performance.now() > feastEnd || !munchers.length) { clearInterval(feastTimer); feastTimer = 0; return; }
      beat++;
      if (beat % 2 === 0) SND.crunch(Math.min(1, munchers.length / 6));
      if (reduced()) return;
      const [w, h] = runnerSize(), [SW, SH] = spread();
      for (let n = 0; n < 18; n++) {
        const m = munchers[Math.floor(Math.random() * munchers.length)];
        // mostly forward out of the mouth, a few flicked back over the shoulder; up, out and down off the screen
        const back = Math.random() < 0.2 ? -1 : 1;
        crumb(m.x + m.dir * w * 0.44, m.y + h * 0.02, m.dir * back * SW * (0.05 + Math.random() * 0.6),
          SH * (0.05 + Math.random() * 0.3), SH * (0.35 + Math.random() * 0.6), 1000 + Math.random() * 700);
      }
    }, 110);
  }

  // one crumb: flies up out of a hamster's mouth in an arc, tumbles and falls away. Seed, nut and
  // biscuit bits; the bigger ones have the brown outline, the tiny ones none.
  const CRUMBS = ["#d7a96f", "#f3d29a", "#e9b872", "#9b7a63", "#c98f52", "#fffdf8"];
  let airborne = 0;                                  // keep phones smooth: never more than 360 crumbs in the air at once
  function crumb(x0, y0, dx, up, fall, dur) {
    const layer = $("runners"); if (!layer || airborne >= 360) return;
    const c = document.createElement("i"), r = Math.random();
    const s = Math.max(2, Math.round(px * (r < 0.35 ? 0.06 : r < 0.8 ? 0.11 : 0.16)));
    c.className = "crumb" + (r < 0.35 ? " tiny" : r < 0.8 ? "" : " big");
    c.style.left = x0 + "px"; c.style.top = y0 + "px"; c.style.zIndex = 600;
    c.style.width = s + "px"; c.style.height = Math.round(s * (0.7 + Math.random() * 0.3)) + "px";
    c.style.background = CRUMBS[Math.floor(Math.random() * CRUMBS.length)];
    layer.appendChild(c);
    const spin = (Math.random() < 0.5 ? -1 : 1) * (200 + Math.random() * 400);
    const a = c.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 },
      { transform: `translate(${dx * .5}px, ${-up}px) rotate(${spin * .4}deg)`, opacity: 1, offset: .35, easing: "ease-in" },
      { transform: `translate(${dx * .9}px, ${fall * .8}px) rotate(${spin * .85}deg)`, opacity: 1, offset: .85 },
      { transform: `translate(${dx}px, ${fall}px) rotate(${spin}deg)`, opacity: 0 }], { duration: dur, easing: "ease-out" });
    airborne++; a.onfinish = a.oncancel = () => { airborne--; c.remove(); };
  }
  // how far crumbs may fly: the whole phone screen (Jaime: "span the full height and width"), a bit less on a big screen
  const spread = () => [Math.min(innerWidth, 640), Math.min(innerHeight, 900)];
  // a hamster's first bite: a big spray of crumbs bursting out all round, up to the top of the screen, and raining down
  function crumbBurst(m) {
    if (reduced() || !celebrating || !m) return;     // not after a skip: the card is up
    const [w, h] = runnerSize(), [SW, SH] = spread(), count = puz.houses.length > 12 ? 26 : 46;
    for (let n = 0; n < count; n++) {
      const ang = -Math.PI / 2 + m.dir * 0.2 + (Math.random() - 0.5) * 3.1, sp = 0.25 + Math.random() * 0.75;
      crumb(m.x + m.dir * w * 0.44, m.y + h * 0.02, Math.cos(ang) * sp * SW * 0.75, Math.max(SH * 0.04, -Math.sin(ang) * sp * SH * 0.6),
        SH * (0.6 + Math.random() * 0.5), 1500 + Math.random() * 900);
    }
  }

  function newRunner(munch, k) {
    const el = document.createElement("div"); el.className = "runner";
    const [w, h] = runnerSize(); el.style.width = w + "px"; el.style.height = h + "px";
    el.innerHTML = `<div class="fl">${ART.hamster(w, munch, k)}</div>`;
    $("runners").appendChild(el);
    return el;
  }
  // a finished board shown again: the hamsters are already round the bowl
  function settleHamsters() {
    clearRunners();
    puz.houses.forEach(h => cells[h].classList.add("left"));
    const bx = centre(puz.bowl)[0], spots = seats(puz.houses.length);
    puz.houses.forEach((h, k) => { const el = newRunner(true, houseNo[h] - 1); el.classList.add("eat"); seat(el, ...spots[k], bx); });
  }

  function celebrate() {
    celebrating = true;
    const b = $("board");
    b.classList.add("won");
    renderAll(true);
    $("mascot").classList.add("cheer");
    SND.win();
    armSkip();
    if (reduced()) { b.classList.add("munching"); settleHamsters(); feast(2500); celebrating = false; later(150, () => { if (done) showRibbon(); }); return; }   // reduced motion: seated already, the card at once
    const total = puz.houses.length;
    // nearest hamsters set off first, so they arrive in a tidy trickle
    const spots = seats(total);
    const runs = puz.houses.map(h => ({ h, path: TB.routeHome(n, puz.sol, h, puz.bowl) })).sort((a, c) => a.path.length - c.path.length);
    // the run home always takes the same time on every size (as the longest 5x5 run): on a bigger board, with more
    // hamsters and longer tubes, they set off closer together and scurry a little faster
    const natural = Math.max(1, ...runs.map((run, k) => k * 70 + Math.max(1, run.path.length - 1) * 120));
    const f = 1650 / natural, STEP = 120 * f, GAP = 70 * f;
    let arrived = 0, longest = 0, lastTap = 0;
    runs.forEach((run, k) => {
      const delay = 350 + k * GAP;
      const pts = run.path.slice(0, -1).map(centre);
      const end = spots[k];
      pts.push(end);
      const frames = pts.map(([x, y]) => ({ transform: at(x, y) }));
      // which way it faces on each stretch: the way it's heading, keeping its last facing on up and down runs
      let dir = 1; const dirs = [];
      for (let i = 0; i < pts.length; i++) {
        const nx = i < pts.length - 1 ? pts[i + 1][0] - pts[i][0] : 0;
        if (Math.abs(nx) > 1) dir = nx > 0 ? 1 : -1;
        dirs.push(dir);
      }
      const bx = centre(puz.bowl)[0];
      const dur = Math.max(1, pts.length - 1) * STEP;
      longest = Math.max(longest, delay + dur);
      const go = () => {
        if (run.went || !done || !$("runners")) return;
        run.went = true;
        cells[run.h].classList.add("left");
        const who = houseNo[run.h] - 1;
        const el = newRunner(false, who); el.classList.add("go"); el.style.zIndex = 100 - k;
        placeRunner(el, ...pts[0]); face(el, dirs[0]);
        const a = el.animate(frames, { duration: dur, easing: "linear", fill: "forwards" });
        const fl = el.querySelector(".fl");
        const turns = fl.animate(dirs.map(d => ({ transform: `scaleX(${d})`, easing: "steps(1, end)" })), { duration: dur, fill: "forwards" });
        winRuns.push(a);
        a.onfinish = () => {
          a.cancel(); turns.cancel();
          el.innerHTML = `<div class="fl">${ART.hamster(runnerSize()[0], true, who)}</div>`; seat(el, ...end, bx);
          el.classList.remove("go"); el.classList.add("eat");
          // a soft tap as a hamster reaches the bowl and its crumbs burst out: the first one always, then any that
          // lands 280 ms or more after the last tap (a crowd arriving together is one tap, not a rattle)
          const tNow = performance.now();
          if (++arrived === 1) { b.classList.add("munching"); SND.buzz("light"); lastTap = tNow; }
          else if (celebrating && tNow - lastTap >= 280) { SND.buzz("light"); lastTap = tNow; }
          if (arrived % 3 === 1) SND.munch();
          crumbBurst(munchers[munchers.length - 1]);
          feast(3200);
        };
      };
      run.go = go; later(delay, go);
    });
    winRunsLeft = runs;
    // the card waits until everyone has arrived and had a good munch, so the party isn't hidden
    later(longest + 2600, () => { celebrating = false; if (done) showRibbon(); });
  }

  // tap-to-skip: a tap or key during the show seats everyone at the bowl and shows the card at once
  // The house 1.2 s grace first (the tube that finished the puzzle never skips it), then the "Tap to skip" chip.
  const GRACE = 1200;
  let winTimers = [], winRuns = [], winRunsLeft = [], skipArmed = false, skipT0 = 0, skipChip = null;
  const later = (t, f) => winTimers.push(setTimeout(f, t));
  function onSkip(e) {
    if (!done || $("ribbon").classList.contains("show")) { disarmSkip(); return; }
    if (performance.now() - skipT0 < GRACE) return;
    e.preventDefault(); e.stopPropagation();
    winTimers.forEach(clearTimeout); winTimers = [];
    // everyone still on the way gets to the bowl now, to the very spot they were running to
    winRunsLeft.forEach(r => r.go && r.go());
    winRuns.forEach(a => { try { a.finish(); } catch { /* already done */ } });
    disarmSkip();
    celebrating = false;
    showRibbon();
    const swallow = ev => { ev.preventDefault(); ev.stopPropagation(); };
    window.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", swallow, true), 600);
  }
  function armSkip() {
    disarmSkip();
    skipArmed = true; skipT0 = performance.now();
    if (!reduced()) {
      skipChip = document.createElement("div"); skipChip.className = "skip-chip"; skipChip.textContent = "Tap to skip"; skipChip.hidden = true;
      document.body.appendChild(skipChip);
      later(GRACE, () => { if (skipChip) skipChip.hidden = false; });
    }
    window.addEventListener("pointerdown", onSkip, true);
    window.addEventListener("keydown", onSkip, true);
  }
  function disarmSkip() {
    if (skipArmed) { window.removeEventListener("pointerdown", onSkip, true); window.removeEventListener("keydown", onSkip, true); }
    skipArmed = false; winRuns = []; winRunsLeft = [];
    if (skipChip) { skipChip.remove(); skipChip = null; }
  }
  function endShow() { winRuns.forEach(a => { a.onfinish = null; }); disarmSkip(); winTimers.forEach(clearTimeout); winTimers = []; }
  // the board changed size during the show (a phone turned sideways): everyone sits at the bowl, the card comes up
  function settleShow() {
    winRuns.forEach(a => { a.onfinish = null; try { a.cancel(); } catch { /* gone */ } });
    endShow();
    settleHamsters();
    $("board").classList.add("munching");
    celebrating = false;
    showRibbon();
  }

  function showRibbon() {
    disarmSkip();
    SND.buzz("success");   // the very end of the win: the card comes up
    $("r-art").innerHTML = ART.hamster(72, true, ART.HERO, true);
    const H = puz.houses.length;
    const newBest = winBest ? HOUSE_CLOCK.bestHTML(winBest.secs, winBest.prev) : "";   // the house "New best time!" line, or ""
    $("r-sub").innerHTML = `${DIFF_NAME[diff]} ${BW}×${BH} · ${S.endless[diff]} solved<br>All ${H} hamsters made it to the bowl${hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : ""}.` + (newBest ? "<br>" + newBest : "");
    HOUSE_CLOCK.boardButton($("r-sub"));   // the app's Leaderboard button (house/js/leaderboard.js)
    renderChrome();

    $("ribbon").classList.add("show");
    $("back-btn").classList.remove("show");
    setHint("Every hamster is munching happily. Lovely work!");
    setTimeout(() => $("next-btn").focus({ preventScroll: true }), 300);
  }
  function hideRibbon() { $("ribbon").classList.remove("show"); $("back-btn").classList.remove("show"); $("mascot").classList.remove("cheer"); }
  function next() {
    hideRibbon();
    loadGame(diff, true);
  }

  // ---------- chrome ----------
  // the board on show for the chosen difficulty, otherwise the size a new one would be on this screen
  const tabSize = d => { const s = d === diff && puz ? { w: BW, h: BH } : shapeFor(d); return `${s.w}×${s.h}`; };
  function renderChrome() {
    $("diffs").innerHTML = DIFFS.map(d => `<button class="tab ${d === diff ? "active" : ""}" data-d="${d}" aria-pressed="${d === diff}">${DIFF_NAME[d]}<small>${tabSize(d)}</small></button>`).join("");
    HOUSE_STATUS.chip($("num"), [["Puzzle", (S.endless[diff] || 0) + (done ? 0 : 1)]]);
  }

  $("diffs").addEventListener("click", e => { const t = e.target.closest("[data-d]"); if (t && t.dataset.d !== diff) { persist(); loadGame(t.dataset.d); } });

  $("undo-btn").addEventListener("click", undo);
  $("hint-btn").addEventListener("click", hint);
  $("restart-btn").addEventListener("click", restart);
  // New (the left end of the difficulty row): asks first only when the board has moves on it
  $("new-btn").addEventListener("click", () => {
    if (!done && !loading && hist.length) { $("ask").showModal(); $("ask-no").focus(); }
    else { persist(); loadGame(diff, true); }
  });
  $("ask-yes").addEventListener("click", () => { $("ask").close(); persist(); loadGame(diff, true); });
  $("ask-no").addEventListener("click", () => $("ask").close());
  $("ask").addEventListener("click", e => { if (e.target === $("ask")) $("ask").close(); });   // a tap on the dimmed page keeps playing
  $("next-btn").addEventListener("click", next);
  $("back-btn").addEventListener("click", next);
  $("admire-btn").addEventListener("click", () => { $("ribbon").classList.remove("show"); $("back-btn").classList.add("show"); });

  // How to play, with little pictures
  const mini = (mask, o = {}, cls = "") => `<span class="mt ${cls}">${ART.tile(mask, Object.assign({ px: 32 }, o))}</span>`;
  $("rule-1").style.setProperty("--cols", 1);
  $("rule-1").innerHTML = mini(1 | 2, {}, "spin");
  $("rule-2").style.setProperty("--cols", 3);
  $("rule-2").innerHTML = mini(2, { lit: true, house: 1 }) + mini(2 | 8, { lit: true }) + mini(8 | 4, { lit: true, bowl: true });
  $("rule-3").style.setProperty("--cols", 2);
  $("rule-3").innerHTML = mini(2 | 4) + mini(4 | 8) + mini(1 | 2) + mini(1 | 8);
  $("rule-3").insertAdjacentHTML("beforeend", `<span class="no-loop" aria-hidden="true">${HI.svg("no")}</span>`);
  $("help-btn").addEventListener("click", () => { $("help").showModal(); $("help").scrollTop = 0; });
  $("help").addEventListener("click", () => $("help").close());   // How to play closes on a tap anywhere, like every house game
  $("settings-btn").addEventListener("click", () => { $("opt-sound").checked = S.opts.sound; $("opt-left").checked = S.opts.left; $("settings").showModal(); });
  $("opt-sound").addEventListener("change", e => { S.opts.sound = e.target.checked; save(); SND.set(S.opts.sound); if (S.opts.sound) SND.squeak(); });
  HOUSE_CLOCK.mountSwitch($("settings"), $("settings").querySelector("form"));   // "Show the clock", one switch for the whole arcade
  $("opt-left").addEventListener("change", e => { S.opts.left = e.target.checked; save(); });

  // ---------- go ----------
  $("mascot").innerHTML = ART.mascot(56);
  renderChrome();
  // for testing on a local server only
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__tubes = { get puz() { return puz; }, get done() { return done; }, solveIt() { cur = puz.sol.slice(); renderAll(true); checkWin(); } };
  loadGame(S.diff);
  if (!S.seenHelp) { S.seenHelp = true; save(); $("help").showModal(); $("help").scrollTop = 0; }
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tick());
