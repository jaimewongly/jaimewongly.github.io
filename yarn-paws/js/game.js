/* Yarn Paws: the game. */
(() => {
  const $ = (id) => document.getElementById(id);
  const E = YarnEngine;
  const SIZES = [5, 6, 7, 8, 9, 10], DIFFS = ['easy', 'medium', 'hard'];
  const DIFF_NAME = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  const KEY = 'yarn-paws.v1';
  const V = '20261231ng';

  /* ---------- saved data ---------- */
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  const obj = (o) => o && typeof o === 'object' && !Array.isArray(o);   // a damaged save never stops the game
  if (!obj(S)) S = {};
  S.settings = Object.assign({ size: 7, diff: 'easy', marks: true, shapes: false, sound: true, seenHow: false }, obj(S.settings) ? S.settings : {});
  if (!SIZES.includes(S.settings.size)) S.settings.size = 7;
  if (!DIFFS.includes(S.settings.diff)) S.settings.diff = 'easy';
  for (const k of ['best', 'games', 'endless']) if (!obj(S[k])) S[k] = {};
  // endless only now (Jaime, 2026-12-27: no levels or daily in games that make their own puzzles): an old save's
  // level and daily progress is let go quietly; its endless boards, best times and counts stay
  {
    let old = false;
    for (const k of ['mode', 'level']) if (k in S.settings) { delete S.settings[k]; old = true; }
    for (const k of ['levels', 'daily']) if (k in S) { delete S[k]; old = true; }
    for (const o of [S.games, S.best]) for (const k of Object.keys(o)) if (k[0] !== 'E') { delete o[k]; old = true; }
    if (S.owed && !(obj(S.owed) && typeof S.owed.key === 'string' && S.owed.key[0] === 'E')) { S.owed = null; old = true; }
    if (old) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  // the colour-blind marks (the shapes on the yarn balls): one arcade-wide setting, "cozy.colour-marks" = "on", off by
  // default. An old save that had this game's own switch on turns the shared one on, once.
  const CB_KEY = 'cozy.colour-marks';
  const cbGet = () => { try { return localStorage.getItem(CB_KEY); } catch (e) { return null; } };
  const cbSet = (on) => { try { localStorage.setItem(CB_KEY, on ? 'on' : 'off'); } catch (e) { /* private mode */ } };
  if (cbGet() === null && S.settings.shapes === true) cbSet(true);
  S.settings.shapes = cbGet() === 'on';
  SND.set(S.settings.sound);

  /* ---------- a puzzle: its pairs, who's a kitten and who's a ball, and the answer ---------- */
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const TUX = Art.FURS.findIndex((f) => f.tux), TUX_YARN = Art.YARN.findIndex((y) => y[0] === 'Sky');
  function makePuzzle(n, puzzle, solution) {
    const ends = [];
    for (let i = 0; i < n * n; i++) { const c = E.LETTERS.indexOf(puzzle[i]); if (c >= 0) (ends[c] = ends[c] || []).push(i); }
    const h = hashStr(puzzle), NB = E.neighbours(n);
    const ball = [], kit = [], fur = [], sol = [];
    ends.forEach(([a, b], c) => {
      const flip = (h >>> c) & 1;
      ball[c] = flip ? b : a; kit[c] = flip ? a : b;
      // the tuxedo kitten (the last fur) always holds the Sky yarn, which every puzzle has; the rest get the other four
      fur[c] = c === TUX_YARN ? TUX : (c + (h >>> 13)) % TUX;
      // the answer's path for this colour, from the ball to the kitten
      const L = E.LETTERS[c], P = [ball[c]], seen = new Set(P);
      while (P[P.length - 1] !== kit[c]) {
        const nx = NB[P[P.length - 1]].find((y) => solution[y] === L && !seen.has(y));
        if (nx === undefined) break;
        P.push(nx); seen.add(nx);
      }
      sol[c] = P;
    });
    const endAt = new Int8Array(n * n).fill(-1);
    ends.forEach(([a, b], c) => { endAt[a] = c; endAt[b] = c; });
    return { n, puzzle, solution, ends, ball, kit, fur, sol, endAt, K: ends.length };
  }

  /* ---------- current game ---------- */
  let key, game, p, board, undo = [], locked = false, hints = 0;
  // the house clock (house-clock.js): it pauses by itself while the tab is hidden or a box is open, and the arcade's
  // "Show the clock" switch can hide it. Saves keep milliseconds (game.ms, best times), as they always have.
  const clock = HOUSE_CLOCK.make({ el: $('clock') });
  const cv = $('board');
  board = new YarnBoard(cv, { shapes: S.settings.shapes });

  const base = () => S.settings.size + '-' + S.settings.diff;

  /* ---------- fresh puzzles from a Web Worker, one made ahead for each board ---------- */
  const ready = {}, asked = {};
  let worker = null, wid = 0, waiting = null;
  const wanted = {};
  function maker() {
    if (worker === null) {
      try { worker = new Worker('js/worker.js?v=' + V); worker.onmessage = (e) => got(e.data); }
      catch (e) { worker = false; }   // no workers (opened from a file): make puzzles here instead
    }
    return worker;
  }
  // b names the board ("7-easy"); n, diff and seed say what to make
  function ask(b, n, diff, seed) {
    if (ready[b] || asked[b]) return;
    if (n == null) { const [a, d] = b.split('-'); n = +a; diff = d; }
    if (seed == null) seed = (Math.random() * 4294967296) >>> 0;
    const w = maker();
    asked[b] = true;
    if (w) { wanted[++wid] = b; w.postMessage({ id: wid, n, diff, seed }); }
    else setTimeout(() => { let g = null; for (let s = seed; !g; s = (s + 7919) >>> 0) g = E.generate(n, diff, s); got({ b, puzzle: g.puzzle, solution: g.solution }); }, 0);
  }
  function got(d) {
    const b = d.b || wanted[d.id]; delete wanted[d.id]; asked[b] = false;
    ready[b] = { p: d.puzzle, s: d.solution };
    if (waiting === b) { waiting = null; start(true); }
  }
  function take(b) { const q = ready[b]; ready[b] = null; ask(b); return q; }

  function start(fresh) {
    closeWin(); SND.stopWin();
    // each start decides for itself whether it waits for a puzzle: one asked for by an earlier pick (a mode or
    // size left while it was being made) mustn't restart the game when it arrives, or stop it being saved
    waiting = null;
    const b = base(), n = S.settings.size;
    key = 'E' + b;
    let g = S.games[key];
    const okSaved = g && (!g.solved || owedHere()) && typeof g.p === 'string' && g.p.length === n * n;
    if (fresh || !okSaved) {
      const q = ready[b] ? take(b) : null;
      if (!q) { waiting = b; ask(b); loading(true); return; }
      g = S.games[key] = { p: q.p, s: q.s, n, paths: null, ms: 0, solved: false, hints: 0 };
    } else ask(b);   // have the next one ready
    loading(false);
    game = g;
    p = makePuzzle(n, g.p, g.s);
    undo = []; locked = !!g.solved; hints = g.hints || 0;
    clock.reset((g.ms || 0) / 1000); if (!g.solved) clock.start();
    board.setPuzzle(p);
    if (Array.isArray(g.paths) && g.paths.length === p.K) board.paths = g.paths.map((P) => (Array.isArray(P) ? P.slice() : []));
    if (g.solved) { for (let c = 0; c < p.K; c++) board.paths[c] = p.sol[c].slice(); }
    board.cursor = -1; board.held = -1;
    renderPickers();   // first, so the board knows how much room is left under them
    layout();
    drawRoom();
    check(false); refresh(); save();
    // left during the cheer: the card it owed comes now (without the show); moved on elsewhere: it's dropped
    if (g.solved && owedHere()) { const o = S.owed; later(400, () => showWin(o.ms, o.isBest, o.prevBest)); }
    else if (S.owed) { S.owed = null; save(); }
  }
  const owedHere = () => !!(S.owed && S.owed.key === key);

  function loading(on) {
    $('making').hidden = !on;
    $('frame').style.visibility = on ? 'hidden' : '';
    if (on) { locked = true; clock.reset(0); clock.best = null; renderPickers(); $('left').textContent = ''; $('solved').textContent = ''; }
  }

  function persist() {
    if (!game || waiting) return;
    game.paths = board.paths.map((P) => P.slice());
    if (!game.solved) game.ms = clock.sec * 1000;
    game.hints = hints;
    save();
  }

  /* ---------- layout ---------- */
  // wide screens (see the side-panel rule in style.css): the controls sit on the left, the board fills the height
  // (iPad, 2026-12-23: only when held sideways; an iPad held upright gets the tall single column with a big board)
  const wide = () => matchMedia('(min-width: 900px) and (min-height: 560px) and (orientation: landscape)').matches;
  const tablet = () => matchMedia('(min-width: 700px) and (min-height: 700px)').matches;
  function layout() {
    if (wide()) {
      const n = p ? p.n : 7, W = document.documentElement.clientWidth;
      const hf = document.querySelector('.app > .hf'), plate = hf ? Math.ceil(hf.getBoundingClientRect().height) + 14 : 0;   // the title plate sits above the board here
      const cs = getComputedStyle($('app')), padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      // iPads and big screens: bigger squares, up to the full height (padding includes the notch and home bar)
      const bw = Math.floor(Math.max(300, Math.min(window.innerHeight - padY - 28 - plate, W - (tablet() ? 508 : 440) - 16 - padX, n * (tablet() ? 140 : 96), tablet() ? 860 : 760)));
      document.documentElement.style.setProperty('--bw', bw + 'px');
      if (p) board.setPx(bw);
      return;
    }
    const narrow = document.documentElement.clientWidth <= 420;
    const pad = narrow ? 14 : 20;
    const n = p ? p.n : 7;
    const top = $('wrap').getBoundingClientRect().top + window.scrollY;
    if (tablet()) {   // iPad held upright: the board grows to fill the width and the height left under the pickers
      const vw = Math.min(document.documentElement.clientWidth - 64, 860) - pad;
      const room = window.innerHeight - top - 150 - parseFloat(getComputedStyle($('app')).paddingBottom) - pad;   // the bigger buttons and tip below
      const bw = Math.floor(Math.max(300, Math.min(860, n * 130, vw, room)));
      document.documentElement.style.setProperty('--bw', bw + 'px');
      if (p) board.setPx(bw);
      return;
    }
    const vw = Math.min(document.documentElement.clientWidth, 640) - 16 - pad;
    const room = window.innerHeight - top - 104 - pad;   // leave room for the buttons below
    // big enough to drag comfortably, but never giant squares on a small board
    const bw = Math.floor(Math.max(240, Math.min(580, n * 76, vw, Math.max(room, Math.min(vw, 330)))));
    document.documentElement.style.setProperty('--bw', bw + 'px');
    if (p) board.setPx(bw);
  }
  // the knitting nook behind the page (glow-up 5, 2026-12-29; js/art.js room): the wainscot starts under the tip
  // line (room for two lines of it), the floor below that, and never higher than 74px from the bottom of the window;
  // sideways the board stands on the floor. The room is as tall as the page, so a short screen scrolls to its floor.
  function drawRoom() {
    const el = $('room'); if (!el) return;
    const W = document.documentElement.clientWidth, H = window.innerHeight, sy = window.scrollY, holes = [];
    for (const q of ['.app > .hf', '.pickers', '.hs-strip', '#wrap', '.tools', '#tip']) {
      const e = document.querySelector(q); if (!e) continue;
      const r = e.getBoundingClientRect(); if (r.width && r.height) holes.push([r.left, r.top + sy, r.width, r.height]);
    }
    const tools = document.querySelector('.tools').getBoundingClientRect(), wrap = $('wrap').getBoundingClientRect();
    const lh = parseFloat(getComputedStyle($('tip')).lineHeight) || 18;
    let wainTop, floorTop, total = H, o = {};
    if (wide()) {   // the board stands on the floor; the rug, basket and fern sit in the side column under the controls
      floorTop = Math.max(wrap.bottom + sy - 12, H - 74); wainTop = floorTop - Math.min(150, H * 0.24); total = Math.max(H, floorTop + 40);
      const side = Math.max(0, wrap.left - 24);
      o = { side: [0, side], scale: Math.min(1.15, Math.max(0.8, side / 360)) };
    } else {
      const under = Math.max(tools.bottom, $('tip').getBoundingClientRect().bottom) + sy;
      wainTop = Math.max(under, tools.bottom + sy + lh * 2 + 8) + 12;
      if (under + 40 <= H) {   // the page fits: the room never makes it scroll
        floorTop = Math.min(H - 30, Math.max(wainTop + 26, H - 74));
        wainTop = Math.max(under + 8, Math.min(wainTop, floorTop - 26));
        const band = H - under;
        if (band < 70) o = { bare: true };                              // no room for a floor: just the papered wall
        else if (band < 120) { o = { plain: true }; floorTop = H - Math.min(52, band - 18); }   // a floor under the wall, no wainscot
      } else { floorTop = wainTop + 26; total = floorTop + 74; }   // already a scrolling page: the floor comes after it
    }
    el.setAttribute('viewBox', `0 0 ${W} ${Math.round(total)}`);
    el.style.height = Math.round(total) + 'px';
    el.innerHTML = Art.room(W, Math.round(total), { wainTop, floorTop, holes, ...o });
  }
  let rsz;
  window.addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => { layout(); drawRoom(); }, 120); });

  /* ---------- top bar: just the size and the difficulty (endless only, like Little Constellations) ---------- */
  function renderPickers() {
    $('sizes').innerHTML = SIZES.map((s) => `<button data-size="${s}" aria-pressed="${s === S.settings.size}">${s}×${s}</button>`).join('');
    $('diffs').innerHTML = DIFFS.map((d) => `<button data-diff="${d}" aria-pressed="${d === S.settings.diff}">${DIFF_NAME[d]}</button>`).join('');
  }
  $('sizes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; persist(); S.settings.size = +b.dataset.size; start(false); });
  $('diffs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; persist(); S.settings.diff = b.dataset.diff; start(false); });

  const fmt = (ms) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function refresh() {
    if (!p || waiting) return;
    clock.best = S.best[key] ? S.best[key] / 1000 : null;
    HOUSE_STATUS.chip($('solved'), [['Solved', S.endless[base()] || 0]]);
    let happy = 0; for (let c = 0; c < p.K; c++) if (board.connected(c)) happy++;
    const bare = bareSquares().length;
    HOUSE_STATUS.chip($('left'), [['Kittens', happy + '/' + p.K], !game.solved && happy === p.K && bare ? ['Bare', bare] : null]);
    $('left').setAttribute('aria-label', game.solved ? 'Every kitten is happy!' : `${happy} of ${p.K} kittens happy` + (happy === p.K && bare ? `, ${bare} bare` : ''));
    tip(happy, bare);
    $('undoBtn').disabled = locked || !undo.length;
    $('restartBtn').disabled = locked;
    $('hintBtn').disabled = locked;
    soundIcon();
  }
  function soundIcon() {
    const on = S.settings.sound, b = $('soundBtn');
    b.setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>${on
      ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
      : '<path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
  }

  /* ---------- the friendly line under the board: what to do now, or a tip ---------- */
  const TIPS = [
    'Tip: yarns never cross, and every square gets used.',
    'Tip: a kitten by the wall often wants its yarn to hug the wall.',
    'Tip: start with the kittens sitting closest to their yarn balls.',
    'Tip: drag back along a yarn to rewind it a little.',
    'Tip: tap a yarn to roll it all the way up.',
    'Tip: stuck? Hint asks Luigi to lay one yarn for you.',
    'Tip: a long yarn usually goes around the outside.',
    'Tip: you can play with the keyboard too: arrows and Space.',
  ];
  let tipN = 0, tipHappy = -1;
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
        setTimeout(() => { if (el.style.opacity === "0") el.style.visibility = "hidden"; }, 950);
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
  })('yarn-paws.tips', '#tip.first-tip');
  // the controls line and the rotating tips are static: after 3 games the line keeps its place but is hidden
  // while it would hold one of them; the solved, bare-square and boxed-in notes always show
  function tip(happy, bare) {
    let t, still = false;
    const drawn = board.paths.some((P) => P.length > 1);
    if (game.solved) t = 'Lovely! Every kitten is happy. New spins another.';
    else if (!drawn) still = t = 'Drag from a kitten to its yarn ball · drag back to rewind · tap a yarn to roll it up';
    else if (happy === p.K && bare) t = `Every kitten has their yarn! Now reroute one through the ${bare === 1 ? 'bare square' : bare + ' bare squares'}.`;
    else if (board.marks && board.marks.size) t = 'The glowing squares are boxed in: no yarn can reach them that way. Try another route.';
    else {
      if (happy !== tipHappy) { tipHappy = happy; tipN++; }   // a new tip each time a kitten gets (or loses) her yarn
      still = t = TIPS[(tipN + hashStr(key)) % TIPS.length];
    }
    const el = $('tip');
    if (el.textContent !== t) el.textContent = t;
    el.classList.toggle('first-tip', !!still);
    if (!firstTips.on) { el.style.opacity = ''; el.style.visibility = still ? 'hidden' : ''; }
  }

  let toastTimer;
  function toast(html, ms = 2600) {
    const t = $('toast'); t.innerHTML = html;
    // close to the board, just under the tip line, so it never covers the buttons (or the board on wide screens)
    const r = $('tip').getBoundingClientRect();
    t.style.left = (r.left + r.width / 2) + 'px';
    t.style.top = Math.min(r.bottom + 8, window.innerHeight - 76) + 'px';
    t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms);
  }
  // phones won't restart sound from a drag, so if a drag finds the sound asleep, say how to wake it
  let hinted = false;
  function sound(fn) {
    if (!S.settings.sound) return;
    if (SND.asleep()) { if (!hinted) { hinted = true; toast(HOUSE_ICONS.svg('sound') + ' Tap anywhere for sound'); } }
    try { fn(); } catch (e) { /* no sound */ }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) hinted = false; });

  /* ---------- timer ---------- */
  const running = () => !locked && !waiting && game && !game.solved && clock.running;
  setInterval(() => { if (board.p) { board.tickBlinks(performance.now()); } }, 250);
  setInterval(() => { if (running()) persist(); }, 4000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && game) persist(); });

  /* ---------- the board's state ---------- */
  const copyPaths = (paths) => paths.map((P) => P.slice());
  const samePaths = (a, b) => a.every((P, c) => P.length === b[c].length && P.every((x, k) => x === b[c][k]));
  function occupancy() {
    const occ = new Int8Array(p.n * p.n).fill(-1);
    board.paths.forEach((P, c) => { if (P.length > 1) for (const x of P) occ[x] = c; });
    p.ends.forEach(([a, b], c) => { occ[a] = c; occ[b] = c; });
    return occ;
  }
  function bareSquares() { const occ = occupancy(), out = []; for (let i = 0; i < occ.length; i++) if (occ[i] < 0) out.push(i); return out; }
  // empty pockets that no unfinished yarn can still reach (a gentle "this can't work" hint)
  function pockets() {
    const occ = occupancy(), N = p.n * p.n, NB = E.neighbours(p.n), open = new Uint8Array(N);
    for (let c = 0; c < p.K; c++) {
      if (board.connected(c)) continue;
      const P = board.paths[c];
      if (P.length > 1) { open[P[P.length - 1]] = 1; open[P[0] === p.ends[c][0] ? p.ends[c][1] : p.ends[c][0]] = 1; }
      else { open[p.ends[c][0]] = 1; open[p.ends[c][1]] = 1; }
    }
    const seen = new Uint8Array(N), out = [];
    for (let i = 0; i < N; i++) {
      if (occ[i] >= 0 || seen[i]) continue;
      const area = [i]; seen[i] = 1; let reach = false;
      for (let k = 0; k < area.length; k++) for (const y of NB[area[k]]) {
        if (occ[y] < 0) { if (!seen[y]) { seen[y] = 1; area.push(y); } } else if (open[y]) reach = true;
      }
      if (!reach) out.push(...area);
    }
    return out;
  }
  // after each change: highlights, and is it solved?
  let lastGapCount = 0;
  function check(announce = true) {
    let all = true; for (let c = 0; c < p.K; c++) if (!board.connected(c)) { all = false; break; }
    const bare = bareSquares();
    let marks = null;
    if (S.settings.marks && !game.solved) {
      if (all && bare.length) marks = bare;
      else { const pk = pockets(); if (pk.length) marks = pk; }
    }
    board.marks = marks && marks.length ? new Set(marks) : null;
    if (all && !bare.length && !game.solved) { win(); return; }
    if (announce && all && bare.length && bare.length !== lastGapCount) {
      toast(`Every square needs yarn! ${bare.length === 1 ? 'One square is' : bare.length + ' squares are'} still bare.`);
      sound(() => SND.boop());
    }
    lastGapCount = all ? bare.length : 0;
    board.draw(); if (board.marks) board.animate();
  }

  function commit(before) {
    if (samePaths(before, board.paths)) return;
    undo.push(before);
    if (undo.length > 200) undo.shift();
    persist(); check(); refresh();
  }

  /* ---------- drawing yarn ---------- */
  let drag = null;
  const isDone = (P, c) => P.length > 1 && p.endAt[P[P.length - 1]] === c && P[P.length - 1] !== P[0];

  function beginDraw(i) {
    if (locked || i < 0) return false;
    const occ = occupancy();
    const c = p.endAt[i] >= 0 ? p.endAt[i] : occ[i];
    if (c < 0) return false;
    const snap = copyPaths(board.paths);
    let path;
    if (p.endAt[i] === c) path = [i];
    else { const P = snap[c], k = P.indexOf(i); path = P.slice(0, k + 1); }
    drag = { c, snap, path, start: i, moved: false, wasDone: board.connected(c) };
    board.held = c;
    showDrag();
    return true;
  }
  // the dragged yarn, and the others cut back wherever it crosses them (they come back if it backs off)
  function showDrag() {
    const set = new Set(drag.path);
    board.paths = drag.snap.map((P, d) => {
      if (d === drag.c) return drag.path.slice();
      const k = P.findIndex((x) => set.has(x));
      const Q = k < 0 ? P : P.slice(0, k);
      return Q.length > 1 ? Q : [];
    });
    board.draw();
  }
  function stepTo(x) {
    const P = drag.path, c = drag.c;
    if (P.length >= 2 && x === P[P.length - 2]) { P.pop(); drag.moved = true; SND.buzz('select'); sound(() => SND.back(P.length)); return true; }
    const k = P.indexOf(x);
    if (k >= 0) { P.length = k + 1; drag.moved = true; SND.buzz('select'); sound(() => SND.back(P.length)); return true; }
    if (isDone(P, c)) return false;
    const e = p.endAt[x];
    if (e >= 0 && e !== c) return false;     // another kitten or ball is in the way
    P.push(x); drag.moved = true;
    if (e === c) { SND.buzz('light'); sound(() => SND.mew(c)); board.pop(c); board.hearts(p.kit[c], 3); }   // a kitten gets her yarn
    else { SND.buzz('select'); sound(() => SND.step(P.length)); }   // the yarn moves into a new square
    return true;
  }
  function dragToward(t) {
    const n = p.n;
    for (let guard = 0; guard < n * 3; guard++) {
      const h = drag.path[drag.path.length - 1];
      if (h === t) break;
      const hr = (h / n) | 0, hc = h % n, tr = (t / n) | 0, tc = t % n;
      const dr = tr - hr, dc = tc - hc;
      const vert = dr ? h + Math.sign(dr) * n : -1, horiz = dc ? h + Math.sign(dc) : -1;
      // the way the finger is mostly going first; if that's blocked, the other way
      const first = Math.abs(dr) >= Math.abs(dc) ? vert : horiz, second = first === vert ? horiz : vert;
      if (!stepTo(first) && (second < 0 || !stepTo(second))) break;
    }
    showDrag();
  }
  function endDraw(cancel) {
    if (!drag) return;
    const d = drag; drag = null; board.held = -1;
    if (cancel) { board.paths = d.snap; board.draw(); return; }
    if (!d.moved) {
      // a tap: roll that yarn back up, or say hello
      board.paths = copyPaths(d.snap);
      if (d.snap[d.c].length > 1) {
        board.paths[d.c] = [];
        SND.buzz('light'); sound(() => SND.snip());
        commit(d.snap);
      } else if (p.endAt[d.start] === d.c) {
        board.pop(d.c); SND.buzz('select'); sound(() => SND.hello());
        board.draw();
      }
      return;
    }
    commit(d.snap);
    board.draw();
  }

  let pid = null;
  cv.addEventListener('pointerdown', (e) => {
    // a yarn we think a finger is still drawing, but this is the same pointer pressing again or the only finger on
    // the glass: the phone never told us the last finger lifted, so let that yarn go first
    if (drag && pid !== null && (e.pointerId === pid || (e.pointerType !== 'mouse' && e.isPrimary))) dropStale();
    if (e.button !== 0 || !e.isPrimary || drag) return;
    const i = board.cellAt(e.clientX, e.clientY);
    if (!beginDraw(i)) return;
    e.preventDefault();
    pid = e.pointerId;
    try { cv.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
    board.cursor = -1;
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== pid) return;
    e.preventDefault();
    const t = board.cellAt(e.clientX, e.clientY, true);
    if (t !== drag.path[drag.path.length - 1]) dragToward(t);
  });
  cv.addEventListener('pointerup', (e) => { if (e.pointerId === pid) { pid = null; endDraw(false); } });
  cv.addEventListener('pointercancel', (e) => { if (e.pointerId === pid) { pid = null; endDraw(true); } });
  // what was drawn so far stays, as on a normal lift; a press that never moved is just forgotten
  function dropStale() { if (drag && pid !== null) { pid = null; endDraw(!drag.moved); } }
  // safety net: some phones (in the app) now and then never say the finger lifted, and the yarn stayed "held", so the
  // board stopped answering. With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener('touchend', (e) => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener('touchcancel', (e) => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) dropStale(); });
  window.addEventListener('pagehide', () => dropStale());
  window.addEventListener('blur', () => dropStale());
  cv.addEventListener('contextmenu', (e) => e.preventDefault());

  /* ---------- keyboard ---------- */
  // the cursor square only shows for keyboard players, not after a tap or click on the board
  cv.addEventListener('focus', () => { if (board.cursor < 0 && p && cv.matches(':focus-visible')) board.cursor = p.ends[0][0]; board.draw(); });
  cv.addEventListener('blur', () => { if (drag) endDraw(false); board.cursor = -1; board.draw(); });
  cv.addEventListener('keydown', (e) => {
    if (!p) return;
    const n = p.n;
    if (board.cursor < 0) board.cursor = p.ends[0][0];
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (mv) {
      e.preventDefault();
      const r = ((board.cursor / n) | 0) + mv[0], c = (board.cursor % n) + mv[1];
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      const x = r * n + c;
      if (drag) { if (stepTo(x)) { board.cursor = drag.path[drag.path.length - 1]; showDrag(); } }
      else { board.cursor = x; board.draw(); }
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (drag) { drag.moved = true; endDraw(false); }
      else if (beginDraw(board.cursor)) { drag.moved = true; showDrag(); }
      board.draw();
    } else if (e.key === 'Escape' && drag) { endDraw(true); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && !drag && !locked) {
      const c = occupancy()[board.cursor];
      if (c >= 0 && board.paths[c].length > 1) { const before = copyPaths(board.paths); board.paths[c] = []; SND.buzz('light'); sound(() => SND.snip()); commit(before); }
    }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && $('how').hidden) { e.preventDefault(); $('undoBtn').click(); }
    if (e.key === 'Escape') { if (!$('newAsk').hidden) $('newAsk').hidden = true; else if (!$('settings').hidden) closeSettings(); else if (!$('win').hidden) closeWin(); }
  });

  /* ---------- buttons ---------- */
  $('undoBtn').addEventListener('click', () => {
    if (locked || !undo.length || drag) return;
    board.paths = undo.pop();
    SND.buzz('light'); sound(() => SND.back(3));
    persist(); check(false); refresh();
  });
  $('restartBtn').addEventListener('click', () => {
    if (locked || drag) return;
    const before = copyPaths(board.paths);
    if (before.every((P) => P.length < 2)) return;
    board.paths = before.map(() => []);
    SND.buzz('light'); sound(() => SND.snip());
    commit(before);
  });
  // New: straight away on an empty or finished board; with yarn drawn on it, ask first (in the game's own box)
  const hasProgress = () => game && !game.solved && !waiting && board.paths.some((P) => P.length > 1);
  const newPuzzle = () => { persist(); start(true); };
  $('newBtn').addEventListener('click', () => {
    if (!hasProgress()) { newPuzzle(); return; }
    $('newAsk').hidden = false; $('newNo').focus();
  });
  $('newNo').addEventListener('click', () => { $('newAsk').hidden = true; });
  $('newYes').addEventListener('click', () => { $('newAsk').hidden = true; firstTips.done(game); newPuzzle(); });
  $('newAsk').addEventListener('click', (e) => { if (e.target.id === 'newAsk') $('newAsk').hidden = true; });

  // Luigi's hint: one whole yarn put in the right place
  $('hintBtn').addEventListener('click', () => {
    if (locked || drag || !p) return;
    const right = (c) => { const P = board.paths[c], Q = p.sol[c]; return P.length === Q.length && (P.every((x, k) => x === Q[k]) || P.every((x, k) => x === Q[Q.length - 1 - k])); };
    const wrong = [];
    for (let c = 0; c < p.K; c++) if (!right(c)) wrong.push(c);
    if (!wrong.length) return;
    // a yarn that's drawn wrong first, then the shortest one still missing
    wrong.sort((a, b) => (board.paths[b].length > 1) - (board.paths[a].length > 1) || p.sol[a].length - p.sol[b].length);
    const c = wrong[0], Q = p.sol[c], set = new Set(Q);
    const before = copyPaths(board.paths);
    board.paths = board.paths.map((P, d) => {
      if (d === c) return [];
      const k = P.findIndex((x) => set.has(x));
      const R = k < 0 ? P : P.slice(0, k);
      return R.length > 1 ? R : [];
    });
    hints++;
    locked = true;
    sound(() => SND.hint());
    toast(`Luigi found where the <b>${Art.YARN[c][0]}</b> yarn goes.`);
    // the yarn unrolls itself, a square at a time
    let k = 1;
    const grow = () => {
      board.paths[c] = Q.slice(0, ++k);
      board.draw();
      if (k < Q.length) setTimeout(grow, Math.max(28, 260 / Q.length));
      else { locked = false; board.pop(c); board.hearts(p.kit[c], 3, true); SND.buzz('light'); sound(() => SND.mew(c)); undo.push(before); persist(); check(); refresh(); }
    };
    grow();
  });

  /* ---------- the win ---------- */
  let winTimers = [];
  const later = (ms, f) => winTimers.push(setTimeout(f, ms));
  function win() {
    if (game.solved) return;
    locked = true; game.solved = true; firstTips.done(game);
    const ms = Math.max(1, clock.stop()) * 1000, prevBest = S.best[key], isBest = !prevBest || ms < prevBest;
    game.ms = ms; clock.reset(ms / 1000);   // the clock and the win card show the same time
    if (isBest) S.best[key] = ms;
    S.wins = (S.wins || 0) + 1;   // read by the Arcade page
    S.owed = { key, ms, isBest, prevBest };   // the card is owed until it shows (a reload mid-cheer brings it back)
    S.endless[base()] = (S.endless[base()] || 0) + 1;
    board.marks = null;
    persist(); refresh(); renderPickers();
    // every kitten cheers in turn along the board and hearts float up, to the win sound
    const order = [...Array(p.K).keys()].sort((a, b) => p.kit[a] - p.kit[b]);
    const card = () => showWin(ms, isBest, prevBest);
    SND.buzz('medium', 0.04);   // solved! (40 ms after the last square's tick, so it isn't swallowed)
    if (YarnBoard.reduced) { sound(() => SND.win()); later(400, () => { card(); YarnWin.start({ calm: true }); }); return; }
    // the cheer always takes the same time (as the longest 5x5), so on a bigger board the kittens cheer a little quicker
    const step = 780 / Math.max(1, order.length);
    const cardAt = 150 + 780 + 1500, cardDue = performance.now() + cardAt;   // ms from now: after the last kitten's cheer
    board.cheer = { t0: performance.now() + 150, order, step };
    board.animate();
    // the win sound (Unrolling Yarn) starts with the wave: its tumbling run plays as the kittens cheer
    // and with it the surprise: a ball rolls by, Luigi pounces and ends up a purring yarn burrito (js/burrito.js)
    later(150, () => {
      sound(() => SND.win()); YarnWin.start();
      // the win's beats: a yarn-ball bump in the run, the collar bells as Luigi leaps, then the two the eye
      // sees (js/burrito.js keeps the times): he lands on the ball, and the burrito pops out of the whirl.
      // The pop only when the card (and its own buzz) is still a clear quarter of a second away.
      [['light', 0.385], ['light', 1.005], ['medium', YarnWin.T_LAND]].forEach(([k, at]) => SND.buzz(k, at));
      later(YarnWin.T_WRAP * 1000, () => { if ($('win').hidden && cardDue - performance.now() >= 250) SND.buzz('medium'); });
      later((YarnWin.T_WRAP + 0.45) * 1000, () => sound(() => SND.balls()));   // the little balls that bounce out land (0.45 s after the pop) and hop once more
    });
    order.forEach((c, k) => later(150 + k * step, () => board.hearts(p.kit[c], 2)));
    later(cardAt, () => { endSkip(); card(); });
    // the house win skip: taps and keys do nothing for the first 1.2 s, then a "Tap to skip" chip shows and a tap
    // (or Enter, Space, Escape) jumps to the finished picture, Luigi already a yarn burrito, and the card
    const GRACE = 1200, t0 = performance.now();
    const onTap = (e) => {
      if (e.type === 'keydown' && !['Enter', ' ', 'Escape'].includes(e.key)) return;
      if (e.type === 'pointerdown' && e.target.closest && e.target.closest('button')) return;   // New, Settings...: they act at once
      if (performance.now() - t0 < GRACE) return;
      e.preventDefault(); e.stopPropagation();
      if (e.type === 'pointerdown') {   // swallow the click that follows this tap, so it can't land on the card
        const eat = (c) => { c.preventDefault(); c.stopPropagation(); };
        addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 700);
      }
      endSkip(); winTimers.forEach(clearTimeout); winTimers = [];
      SND.stopWin(); if (board) { board.cheer = null; board.draw(); }
      YarnWin.start({ calm: true });   // the burrito, settled
      card();
    };
    later(GRACE, () => { const c = document.createElement('div'); c.className = 'skip-chip'; c.textContent = 'Tap to skip'; c.id = 'skipChip'; document.body.appendChild(c); });
    addEventListener('pointerdown', onTap, true); addEventListener('keydown', onTap, true);
    endSkip = () => { removeEventListener('pointerdown', onTap, true); removeEventListener('keydown', onTap, true); const c = $('skipChip'); if (c) c.remove(); endSkip = () => {}; };
  }
  let endSkip = () => {};
  function showWin(ms, isBest, prevBest) {
    // How to play or Settings opened during the cheer: the card waits for it to close
    if (!$('how').hidden || !$('settings').hidden) { later(300, () => showWin(ms, isBest, prevBest)); return; }
    // the game's own piece, a little pile of yarn balls (friends stay off the win cards: Jaime, 2026-12-27)
    $('winLuigi').innerHTML = '<canvas aria-hidden="true"></canvas>';
    $('win').hidden = false;   // shown first so the slot has its size (the card itself is filled in below, in the same frame)
    const yb = (g, x, y, c, tail) => { g.save(); g.translate(x, y); g.scale(0.6, 0.6); Art.ball(g, Art.YARN[c][1], -1, 1.15, tail); g.restore(); };
    Art.paintCanvas($('winLuigi').firstChild, $('winLuigi').clientWidth || 120, 54, (g) => { yb(g, 15, 7, 4, false); yb(g, 3, 24, 0, false); yb(g, 26, 24, 1, true); });
    $('winInfo').textContent = `${p.n}×${p.n} · ${DIFF_NAME[S.settings.diff]} · Endless ${S.endless[base()]} · ${fmt(ms)}${hints ? ' · ' + hints + (hints === 1 ? ' hint' : ' hints') : ''}`;
    HOUSE_CLOCK.bestLine($('winBest'), ms / 1000, prevBest ? prevBest / 1000 : null);   // the house "New best time!" line, only on a real new best (prevBest: ms, before this win)
    $('win').hidden = false;
    if (S.owed) { S.owed = null; save(); }
    SND.buzz('success');   // the end of the win: the card settles
    $('winNext').focus();
  }
  function closeWin() { endSkip(); winTimers.forEach(clearTimeout); winTimers = []; YarnWin.stop(); $('win').hidden = true; if (board) board.cheer = null; }
  $('winAdmire').addEventListener('click', closeWin);
  $('winNext').addEventListener('click', () => {
    closeWin();
    newPuzzle();
  });
  $('win').addEventListener('click', (e) => { if (e.target.id === 'win') closeWin(); });

  /* ---------- settings, sound, help ---------- */
  function openSettings() { S.settings.shapes = cbGet() === 'on'; board.shapes = S.settings.shapes; $('optMarks').checked = S.settings.marks; $('optShapes').checked = S.settings.shapes; $('optSound').checked = S.settings.sound; $('settings').hidden = false; $('setClose').focus(); }
  function closeSettings() { $('settings').hidden = true; }
  $('setBtn').addEventListener('click', openSettings);
  $('setClose').addEventListener('click', closeSettings);
  $('settings').addEventListener('click', (e) => { if (e.target.id === 'settings') closeSettings(); });
  $('optMarks').addEventListener('change', (e) => { S.settings.marks = e.target.checked; save(); check(false); });
  $('optShapes').addEventListener('change', (e) => { S.settings.shapes = e.target.checked; cbSet(e.target.checked); board.shapes = e.target.checked; save(); board.draw(); });
  $('optSound').addEventListener('change', (e) => setSound(e.target.checked));
  function setSound(on) { S.settings.sound = on; SND.set(on); save(); soundIcon(); if (on) { SND.unlock(); SND.hello(); } }
  $('soundBtn').addEventListener('click', () => setSound(!S.settings.sound));
  const openHow = () => HowTo.open(() => { S.settings.seenHow = true; save(); cv.focus({ preventScroll: true }); });
  HOUSE_CLOCK.mountSwitch($('setClose').parentNode.parentNode, $('setClose').parentNode);   // "Show the clock", one switch for the whole arcade
  $('helpBtn').addEventListener('click', openHow);
  $('setHow').addEventListener('click', () => { closeSettings(); openHow(); });

  Art.paintCanvas($('logo'), 48, 40, (g) => Art.kitten(g, Art.FURS[TUX], Art.YARN[TUX_YARN][1], 'calm'));   // Luigi, the host
  start(false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); drawRoom(); });
  if (!S.settings.seenHow) openHow();
  // for testing on a local server only
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__ypWin = win;
  window.yarnPaws = { get p() { return p; }, get board() { return board; }, get game() { return game; }, start, S, demoWin: () => { if (!p || !game || game.solved) return 0; win(); return 1; } };   // demoWin: the smoke robot's forced win
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());
