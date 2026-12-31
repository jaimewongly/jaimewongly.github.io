/* Lantern Festival: the game. */
(() => {
  const $ = (id) => document.getElementById(id);
  const SIZES = [7, 10, 12, 14], DIFFS = ['easy', 'medium', 'hard'];
  const DIFF_NAME = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  const KEY = 'lantern-festival.v1';
  const LONG_MS = 420;
  const reduced = LanternBoard.reduced;

  /* ---------- saved data ---------- */
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  // a damaged save never stops the game: anything malformed is dropped
  const obj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  if (!obj(S)) S = {};
  S.settings = Object.assign({ size: 7, diff: 'easy', marks: true, sound: true, seenHow: false }, obj(S.settings) ? S.settings : {});
  // the look (house rule "Theme toggles"): the festival on a first visit, then whichever was picked last
  if (S.settings.theme !== 'manor') S.settings.theme = 'festival';
  if (!SIZES.includes(S.settings.size)) S.settings.size = 7;
  if (!DIFFS.includes(S.settings.diff)) S.settings.diff = 'easy';
  for (const k of ['best', 'games', 'endless']) if (!obj(S[k])) S[k] = {};   // endless: puzzles solved, per board
  for (const k of Object.keys(S.games)) {
    const g = S.games[k];
    if (!obj(g) || (g.p !== undefined && !(typeof g.p === 'string' && /^[.#0-4]+$/.test(g.p)))) delete S.games[k];
  }
  // endless only now (Jaime, 2026-12-27: no ready-made sets in games that make their own puzzles): an old save's
  // Festival progress is let go quietly; its endless boards, best times and counts stay
  {
    let old = false;
    if ('mode' in S.settings) { delete S.settings.mode; old = true; }
    if ('played' in S) { delete S.played; old = true; }
    for (const o of [S.games, S.best]) for (const k of Object.keys(o)) if (!k.startsWith('endless-')) { delete o[k]; old = true; }
    if (old) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  SND.set(S.settings.sound);

  /* ---------- current game ---------- */
  let key, game, p, board, undo = [], locked = false, lastPlaced = null;
  // the house clock (house-clock.js): it pauses by itself while the tab is hidden or a box is open, and the arcade's
  // "Show the clock" switch can hide it. Saves keep milliseconds (game.ms, best times), as they always have.
  const clock = HOUSE_CLOCK.make({ el: $('clock') });
  const elapsedMs = () => clock.sec * 1000;
  const N = () => p.n * p.n;

  /* ---------- fresh puzzles from a Web Worker, one made ahead for each board ---------- */
  const base = () => S.settings.size + '-' + S.settings.diff;
  const ready = {}, asked = {};
  let worker = null, wid = 0, waiting = null;
  const wanted = {};
  function maker() {
    if (worker === null) {
      try { worker = new Worker('js/worker.js?v=20261223hint'); worker.onmessage = (e) => got(e.data); }
      catch (e) { worker = false; }   // no workers (opened from a file): make puzzles here instead
    }
    return worker;
  }
  function ask(b) {
    if (ready[b] || asked[b]) return;
    const [n, diff] = b.split('-'), seed = (Math.random() * 4294967296) >>> 0, w = maker();
    asked[b] = true;
    if (w) { wanted[++wid] = b; w.postMessage({ id: wid, n: +n, diff, seed }); }
    else setTimeout(() => got({ b, puzzle: makeHere(+n, diff, seed) }), 0);
  }
  function makeHere(n, diff, seed) {
    const A = Akari, L = A.LEVELS[diff];
    for (let s = seed; ; s = (s + 1) >>> 0) {
      const g = A.generate(n, diff, s); if (!g) continue;
      const q = A.parse(g.puzzle);
      if (A.solve(q, L).solved && !(L > 1 && A.solve(q, L - 1).solved) && A.countSolutions(q, 2) === 1) return g.puzzle;
    }
  }
  function got(d) {
    const b = d.b || wanted[d.id]; delete wanted[d.id]; asked[b] = false;
    ready[b] = d.puzzle;
    if (waiting === b && base() === b) { waiting = null; start(true); }
  }
  function take(b) { const q = ready[b]; ready[b] = null; ask(b); return q; }

  function start(fresh) {
    // any win still playing out (timers, card, rising sky lanterns, fireworks) stops with the old board
    closeWin(); SND.stopWin();
    $('sky').innerHTML = ''; $('fx').innerHTML = ''; $('room').classList.remove('glow');
    const b = base();
    key = 'endless-' + b;
    let g = S.games[key];
    const okSaved = g && !g.solved && typeof g.p === 'string' && g.p.length === S.settings.size ** 2;
    if (fresh || !okSaved) {
      const q = ready[b] ? take(b) : null;
      if (!q) { waiting = b; ask(b); loading(true); return; }
      g = S.games[key] = { p: q, m: '', ms: 0, solved: false };
    } else ask(b);   // have the next one ready
    loading(false);
    game = g;
    p = Akari.parse(g.p);
    undo = []; locked = false; lastPlaced = null;
    clock.reset(0); clock.start((g.ms || 0) / 1000);
    const px = layout();
    board = new LanternBoard($('board'), p, { marks: S.settings.marks, px });
    if (g.m && g.m.length === N()) for (let i = 0; i < N(); i++) { board.lamps[i] = g.m[i] === '1' ? 1 : 0; board.dots[i] = g.m[i] === '2' ? 1 : 0; }
    board.update(null, { instant: true });
    $('fx').innerHTML = '';
    cursor = null; board.setCursor(null);
    renderPickers(); refresh(); save();
    // the pickers above the board are only drawn now, so measure again: on the first visit the board
    // was sized as if they weren't there and pushed the buttons below the fold on laptops
    const px2 = layout(); if (px2 !== px) board.setPx(px2);
    if (S.settings.seenHow) firstTip();   // a first visit shows it once How to play closes
  }

  // while the first puzzle for a board is being made
  function loading(on) {
    $('making').hidden = !on;
    if (on) { locked = true; clock.reset(0); clock.best = null; layout(); $('hintBtn').disabled = true; }
    $('board').style.visibility = on ? 'hidden' : '';
    if (on) { renderPickers(); $('left').textContent = ''; $('solved').textContent = ''; }
  }

  function persist() {
    if (!game || waiting) return;
    let m = '';
    for (let i = 0; i < N(); i++) m += board.lamps[i] ? '1' : board.dots[i] ? '2' : '0';
    if (!game.solved) game.ms = elapsedMs();
    game.m = m;
    save();
  }

  /* ---------- layout ---------- */
  const TABLET = matchMedia('(min-width: 700px) and (min-height: 700px)');   // iPad: the board grows to fill the screen
  const SIDEWAYS = matchMedia('(min-width: 700px) and (min-height: 700px) and (orientation: landscape)');
  function layout() {
    const big = TABLET.matches, W = document.documentElement.clientWidth;
    document.documentElement.classList.toggle('lf-phone', !big);
    if (!big) return phoneLayout(W);
    phoneRoom = null; $('wrap').style.marginTop = '';
    if (SIDEWAYS.matches) {   // on its side: the board sits between the two side groups and takes the height
      const hf = document.querySelector('.app > .hf'), below = hf ? hf.getBoundingClientRect().bottom + window.scrollY : 120;
      const bw = Math.max(260, Math.min(820, W * 0.52, window.innerHeight - below - 30));
      document.documentElement.style.setProperty('--bw', Math.floor(bw) + 'px');
      return bw / (S.settings.size + 2 * LanternBoard.PAD);
    }
    const vw = Math.min(W, big ? 880 : 640) - 16;
    const top = $('wrap').getBoundingClientRect().top + window.scrollY;
    // (the manor's room under the board gets a strip of its own on an iPad; on phones it takes what is left)
    const room = window.innerHeight - top - (big ? 120 : 92) - (big && Art.theme === 'manor' ? 150 : 0);   // leave room for the buttons below
    const bw = Math.max(260, Math.min(big ? 820 : 600, vw, Math.max(room, Math.min(vw, 340))));
    document.documentElement.style.setProperty('--bw', Math.floor(bw) + 'px');
    drawRoom();
    return bw / (S.settings.size + 2 * LanternBoard.PAD);
  }
  /* Phones, both looks (Jaime 2026-12-31, Lantern Manor option A): the board, then Undo / Hint / Restart at the bottom
     as in every game, all on one screen with no scrolling. The tip line is a little popup standing on the status strip that only
     shows while a hint explains itself. In the manor the board stands on the parlour floor in front of the hearth: the
     room (window, ghost portrait, clock, bookcase) fills the space between the status strip and the board, and its floor
     runs on down under the board and the buttons. When space is short the room shrinks before the board does; the board
     keeps 7x7 squares of at least 42px, and only below that does the room give way to the plain wall.
     The day look (Jaime's option A "festival street", 2026-12-31, js/festscene.js) works the same way, but its board never
     shrinks for the scene: the festival street takes only what the board leaves, down to a lantern garland on small phones. */
  let phoneRoom = null;
  const ROOM_TALL = 160, ROOM_MIN = 64, ROOM_LEAST = 48, ROOM_OVER = 8, ROOM_GAP = 4, MIN_CELL = 42, FEST_LEAST = 24;
  function phoneLayout(W) {
    const vh = window.innerHeight, wrap = $('wrap'), app = $('app');
    wrap.style.marginTop = '';
    const strip = document.querySelector('.hs-strip').getBoundingClientRect(), sy = window.scrollY;
    const cs = getComputedStyle(app), gap = parseFloat(cs.rowGap) || 8, padB = parseFloat(cs.paddingBottom) || 0;
    const below = gap + document.querySelector('.tools').offsetHeight + padB;   // the buttons and the floor under them
    const bwMax = Math.min(W - 16, 600), bwMin = Math.min(bwMax, Math.ceil(MIN_CELL * (7 + 2 * LanternBoard.PAD)));
    let bw = Math.max(bwMin, Math.min(bwMax, vh - (strip.bottom + sy) - gap - below)), Hv = 0;
    const both = vh - (strip.bottom + sy) - ROOM_GAP + ROOM_OVER - below;   // the room (or the street) and the board share this
    if (Art.theme === 'manor') {
      if (both - bwMax >= ROOM_MIN) { bw = bwMax; Hv = Math.min(ROOM_TALL, both - bwMax); }
      else if (both - bwMin >= ROOM_LEAST) { bw = Math.max(bwMin, Math.min(bwMax, both - ROOM_MIN)); Hv = both - bw; }
    } else if (window.FESTSCENE && both - Math.floor(bw) >= FEST_LEAST) Hv = Math.min(ROOM_TALL, both - Math.floor(bw));
    bw = Math.floor(bw); Hv = Math.floor(Hv);
    document.documentElement.style.setProperty('--bw', bw + 'px');
    document.documentElement.style.setProperty('--tip-y', Math.round(strip.bottom - app.getBoundingClientRect().top + 2) + 'px');
    if (Hv) {
      const top = strip.bottom + sy + ROOM_GAP, natural = wrap.getBoundingClientRect().top + sy;
      wrap.style.marginTop = Math.round(top + Hv - ROOM_OVER - natural) + 'px';
      phoneRoom = { top: Math.round(top), Hv };
    } else phoneRoom = null;
    drawRoom();
    return bw / (S.settings.size + 2 * LanternBoard.PAD);
  }
  /* Lantern Manor's room (js/manor.js): on an iPad, fixed to the bottom of the screen in the space left under the game.
     On phones, both looks: the manor's parlour or the festival street (js/festscene.js) behind the board. */
  let roomKey = '';
  function drawRoom() {
    const el = $('room');
    const W = document.documentElement.clientWidth, H = window.innerHeight;
    if (!TABLET.matches) {
      if (!phoneRoom) { el.classList.remove('fits'); roomKey = ''; return; }
      const top = phoneRoom.top - window.scrollY, h = Math.max(H, document.documentElement.scrollHeight) - phoneRoom.top;
      el.classList.add('fits');
      el.style.top = top + 'px'; el.style.height = h + 'px';
      const t = document.querySelector('.tools').getBoundingClientRect(), tools = { left: Math.round(t.left), right: Math.round(t.right), bottom: Math.round(t.bottom - top) };
      const k = Art.theme + W + 'x' + h + 'x' + phoneRoom.Hv + (Art.theme === 'manor' ? '' : 'x' + tools.left + 'x' + tools.bottom);
      if (k === roomKey) return;
      roomKey = k;
      el.setAttribute('viewBox', `0 0 ${W} ${h}`);
      el.innerHTML = Art.theme === 'manor' ? MANOR.phoneRoom(W, h, phoneRoom.Hv) : FESTSCENE.phoneScene(W, h, phoneRoom.Hv, tools);
      return;
    }
    if (Art.theme !== 'manor') { el.classList.remove('fits'); roomKey = ''; return; }
    el.style.top = '';
    const free = H - $('app').getBoundingClientRect().bottom + 14;
    const h = Math.round(Math.min(TABLET.matches ? 210 : 170, free));
    if (h < 100 || SIDEWAYS.matches) { el.classList.remove('fits'); roomKey = ''; return; }   // too little room for it: the plain wall
    el.classList.add('fits');
    const k = W + 'x' + h;
    if (k === roomKey) return;
    roomKey = k;
    el.style.height = h + 'px';
    el.setAttribute('viewBox', `0 0 ${W} ${h}`);
    el.innerHTML = MANOR.room(W, h);
  }
  let rsz;
  window.addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => { const px = layout(); if (board) board.setPx(px); }, 120); });
  // the header's web font can arrive after the first layout and change its height: measure once more then
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { const px = layout(); if (board) board.setPx(px); });

  /* ---------- top bar: just the size and the difficulty (endless only, like Little Constellations) ---------- */
  function renderPickers() {
    $('sizes').innerHTML = SIZES.map((s) => `<button data-size="${s}" aria-pressed="${s === S.settings.size}">${s}×${s}</button>`).join('');
    $('diffs').innerHTML = DIFFS.map((d) => `<button data-diff="${d}" aria-pressed="${d === S.settings.diff}">${DIFF_NAME[d]}</button>`).join('');
  }
  $('sizes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; persist(); S.settings.size = +b.dataset.size; start(false); });
  $('diffs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; persist(); S.settings.diff = b.dataset.diff; start(false); });

  const fmt = (ms) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function refresh() {
    const r = board.res;
    clock.best = S.best[key] ? S.best[key] / 1000 : null;
    const W = p.whites.length;
    HOUSE_STATUS.chip($('left'), [['Lit', (W - r.dark) + '/' + W]]);
    $('left').setAttribute('aria-label', game.solved ? 'Festival lit!' : r.dark === 0 ? 'Every square lit' : r.dark + (r.dark === 1 ? ' dark square' : ' dark squares'));
    HOUSE_STATUS.chip($('solved'), [['Solved', S.endless[base()] || 0]]);
    $('undoBtn').disabled = locked || !undo.length;
    $('restartBtn').disabled = locked;
    $('hintBtn').disabled = locked || game.solved;
    soundIcon();
  }
  function soundIcon() {
    const on = S.settings.sound, b = $('soundBtn');
    b.setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>${on
      ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
      : '<path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
  }

  /* ---------- timer ---------- */
  const running = () => !locked && !waiting && game && !game.solved && clock.running;
  setInterval(() => { if (running()) persist(); }, 4000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && game) persist(); });

  /* ---------- moves ---------- */
  const stateOf = (i) => (board.lamps[i] ? 1 : board.dots[i] ? 2 : 0);
  function setState(i, v) { board.lamps[i] = v === 1 ? 1 : 0; board.dots[i] = v === 2 ? 1 : 0; }
  const score = (r) => ({ conf: r.nConf, over: r.over, ok: Object.values(r.wall).filter((s) => s === 'ok').length });

  /* apply a list of [i, before, after]; feedback sounds; win check */
  function commit(changes, opt = {}) {
    if (!changes.length) return;
    const before = score(board.res);
    for (const [i, , a] of changes) setState(i, a);
    const origin = opt.origin ?? changes[changes.length - 1][0];
    const r = board.update(origin);
    if (!opt.undoing) undo.push(changes);
    const after = score(r);
    if (opt.sound) opt.sound();
    if (S.settings.marks && !opt.undoing) {
      if (after.conf > before.conf || after.over > before.over) setTimeout(() => SND.boop(), 90);
      else if (after.ok > before.ok) { SND.chime(0.12); SND.buzz('light', 0.13); }   // a number has just enough lanterns
    }
    persist(); refresh();
    if (r.done) win();
  }

  function toggleLamp(i) {
    if (locked || p.cells[i] !== Akari.WHITE) return;
    const b = stateOf(i), a = b === 1 ? 0 : 1;
    if (a === 1) lastPlaced = i;
    SND.buzz('select');
    commit([[i, b, a]], { sound: () => (a === 1 ? SND.pomf() : SND.unpomf()) });
  }
  function toggleDot(i) {
    if (locked || p.cells[i] !== Akari.WHITE) return;
    const b = stateOf(i), a = b === 2 ? 0 : 2;
    SND.buzz('select');
    commit([[i, b, a]], { sound: () => SND.tick() });
  }

  $('undoBtn').addEventListener('click', () => {
    if (locked || !undo.length) return;
    const ch = undo.pop();
    SND.buzz('light');
    commit(ch.map(([i, b, a]) => [i, a, b]).reverse(), { undoing: true, sound: () => SND.tick() });
  });
  $('restartBtn').addEventListener('click', () => {
    if (locked) return;
    const ch = [];
    for (let i = 0; i < N(); i++) if (stateOf(i)) ch.push([i, stateOf(i), 0]);
    if (ch.length) { SND.buzz('light'); commit(ch, { origin: null, sound: () => SND.unpomf() }); }
  });
  // New: straight away on an empty or finished board; with lanterns or dots on it, ask first (in the game's own box)
  const hasProgress = () => game && !game.solved && !waiting && p.whites.some((i) => stateOf(i));
  $('newBtn').addEventListener('click', () => {
    if (!hasProgress()) { closeWin(); start(true); return; }
    $('newAsk').hidden = false; $('newNo').focus();
  });
  $('newNo').addEventListener('click', () => { $('newAsk').hidden = true; });
  $('newYes').addEventListener('click', () => { $('newAsk').hidden = true; if (hasProgress()) firstTips.done(game.p); closeWin(); start(true); });
  $('newAsk').addEventListener('click', (e) => { if (e.target.id === 'newAsk') $('newAsk').hidden = true; });

  /* ---------- hint: one gentle next step, no penalty ----------
     A wrong mark comes first: a lantern that isn't in the answer comes down, or a dot on a square
     that needs a lantern is cleared. Otherwise the logic solver (engine.js) starts from the player's
     marks and the hint hangs one lantern it is forced to place, the one nearest the player's lanterns.
     If the solver can't force one, a lantern from the answer is used instead. */
  let solFor = null, sol = null;
  function answer() {
    if (solFor !== p) { solFor = p; const r = Akari.solve(p, 3); sol = r.solved ? r.st : null; }
    return sol;
  }
  // the hint's words: lanterns at the festival, candles in the manor
  const LW = () => (Art.theme === 'manor' ? 'candle' : 'lantern');
  const HINT_WHY = {
    'number needs all': () => `That number needs a ${LW()} here.`,
    'only light': () => `Only a ${LW()} here can light that square.`,
    'shared neighbours': () => `Those two numbers share a ${LW()} here.`,
  };
  let tipT = 0;
  function tip(msg, ms = 3200) {
    const t = $('tip');
    if (t.dataset.base == null) t.dataset.base = t.textContent;
    t.style.transition = ''; t.style.opacity = '';   // a hint during the tip's last fade still shows
    t.textContent = msg; t.classList.add('on');
    clearTimeout(tipT);
    tipT = setTimeout(() => { t.textContent = t.dataset.base; t.classList.remove('on'); }, ms);
  }
  /* Tips: first 3 games only (house rule, handbook style-guide.md "Tips: first 3 games only"), adapted: #tip also
     carries the hint's explanations, so after the 3rd game only its STATIC text goes (a blank line keeps its place
     on an iPad) and hints still show. On phones the static tip shows as the status-strip popup when a game starts,
     for the first 3 games only. Counted per game won, or left for a New one with lanterns on it. */
  const NO_TIP = '\u00a0';
  const firstTips = (function (KEY) {
    const LIMIT = 3;
    let last = null;
    const count = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
    function hide(fade) {
      const t = $('tip');
      const blank = () => { t.dataset.base = NO_TIP; if (!t.classList.contains('on')) t.textContent = NO_TIP; t.style.transition = ''; t.style.opacity = ''; };
      if (!fade || t.classList.contains('on') || document.documentElement.classList.contains('lf-phone')) { blank(); return; }
      t.style.transition = 'opacity .9s ease'; t.style.opacity = '0';
      setTimeout(() => { if (!t.classList.contains('on')) blank(); else { t.dataset.base = NO_TIP; t.style.transition = ''; t.style.opacity = ''; } }, 950);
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
  })('lantern-festival.tips');
  // phones: the static tip pops up on the status strip as a game starts (the hint's own popup), first 3 games only
  function firstTip() {
    if (!firstTips.on || !document.documentElement.classList.contains('lf-phone') || HowTo.isOpen || !game || waiting || game.solved) return;
    const t = $('tip'); if (t.classList.contains('on')) return;
    tip(LOOK[S.settings.theme].tip, 5200);
  }
  function pulse(i) {
    const n = p.n, r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('class', 'hintpulse');
    r.setAttribute('x', (i % n) + 0.06); r.setAttribute('y', ((i / n) | 0) + 0.06);
    r.setAttribute('width', 0.88); r.setAttribute('height', 0.88); r.setAttribute('rx', 0.22);
    board.svg.appendChild(r);
    setTimeout(() => r.remove(), 2000);
  }
  function hint() {
    if (locked || waiting || press || !game || game.solved) return;
    const A = answer(); if (!A) return;
    SND.unlock();
    const n = p.n, mine = p.whites.filter((j) => board.lamps[j]);
    const anchors = lastPlaced != null && board.lamps[lastPlaced] ? [lastPlaced, ...mine] : mine;
    const far = (i) => anchors.length ? Math.min(...anchors.map((j) => Math.abs(((i / n) | 0) - ((j / n) | 0)) + Math.abs((i % n) - (j % n)))) : 0;
    const nearest = (list) => list.map((i, k) => [far(i), k, i]).sort((x, y) => x[0] - y[0] || x[1] - y[1])[0][2];
    let i, a, msg;
    const wrongLamps = mine.filter((j) => A[j] !== 1);
    const wrongDots = p.whites.filter((j) => board.dots[j] && !board.lamps[j] && A[j] === 1);
    if (wrongLamps.length) { i = nearest(wrongLamps); a = 0; msg = Art.theme === 'manor' ? 'That candle doesn’t belong there, so it went out.' : 'That lantern doesn’t belong there, so it came down.'; }
    else if (wrongDots.length) { i = nearest(wrongDots); a = 0; msg = `That square needs a ${LW()} after all, so the dot is gone.`; }
    else {
      const given = [];
      for (const j of p.whites) if (board.lamps[j]) given.push([j, 1]); else if (board.dots[j]) given.push([j, 2]);
      const r = Akari.solve(p, 3, { given, trace: true }), why = {};
      const forced = [];
      if (!r.bad) for (const t of r.trace) if (t.lv > 0 && t.v === 1 && !board.lamps[t.cell] && !(t.cell in why)) { why[t.cell] = t.why; forced.push(t.cell); }
      if (forced.length) { i = nearest(forced); msg = HINT_WHY[why[i]] ? HINT_WHY[why[i]]() : `A ${LW()} has to go here.`; }
      else {
        const left = p.whites.filter((j) => A[j] === 1 && !board.lamps[j]);
        if (!left.length) return;
        i = nearest(left); msg = `A ${LW()} goes here.`;
      }
      a = 1;
    }
    game.hints = (game.hints || 0) + 1;
    if (a === 1) lastPlaced = i;
    pulse(i);
    tip(msg);
    SND.buzz('select');
    commit([[i, stateOf(i), a]], { sound: () => SND.hint() });
  }
  $('hintBtn').addEventListener('click', hint);

  /* ---------- pointer input ----------
     Tap: lantern. Long-press (touch or mouse): dot, then drag to dot more squares, straight along one row or column.
     Right-click: handled only by "contextmenu", so it toggles exactly once. */
  let press = null, lastPointer = 'mouse';
  const svg = $('board');
  svg.addEventListener('pointerdown', (e) => {
    lastPointer = e.pointerType;
    if (e.button !== 0 || !e.isPrimary || locked) return;
    if (press) endPress(null, true);   // a finger lift the phone never reported: close that press first
    const i = board.cellAt(e.clientX, e.clientY);
    if (i < 0 || p.cells[i] !== Akari.WHITE) return;
    SND.unlock();
    e.preventDefault();
    try { svg.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
    press = { i, id: e.pointerId, x: e.clientX, y: e.clientY, long: false, cancelled: false, mode: 0, batch: [], seen: new Set([i]) };
    press.timer = setTimeout(() => {
      if (!press || press.cancelled) return;
      press.long = true;
      if (board.lamps[press.i]) { press.cancelled = true; return; }   // long-press on a lantern does nothing
      press.mode = board.dots[press.i] ? 0 : 2;
      dotPaint(press.i);   // (its tick carries the select buzz: the website itself never buzzes)
    }, LONG_MS);
  });
  function dotPaint(i) {
    const b = stateOf(i);
    if (b === 1 || b === press.mode) return;
    setState(i, press.mode); press.batch.push([i, b, press.mode]);
    board.update(i); SND.tick(); SND.buzz('select');
  }
  svg.addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.id) return;
    if (press.long) {
      // A dotting drag stays in one straight line, like a ruler: along the row or the column it first heads down.
      const n = p.n, c0 = board.centre(0), b = svg.getBoundingClientRect();
      if (!press.axis) {
        const dx = e.clientX - press.x, dy = e.clientY - press.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < c0.cell / 2) return;   // not really moving yet
        press.axis = Math.abs(dx) >= Math.abs(dy) ? 'row' : 'col';
        press.last = press.i;
      }
      // the row and column under the finger, held to the board's edge: a drag that slips off the side keeps going
      const at = (v) => Math.min(n - 1, Math.max(0, Math.floor(v / c0.cell)));
      const r = at(e.clientY - b.top - c0.y + c0.cell / 2), c = at(e.clientX - b.left - c0.x + c0.cell / 2);
      const i = press.axis === 'row' ? ((press.i / n) | 0) * n + c : r * n + (press.i % n);
      if (i === press.last) return;
      // walk the line square by square, so a fast drag skips none
      const step = (press.axis === 'row' ? 1 : n) * Math.sign(i - press.last);
      for (let k = press.last + step; k !== i + step; k += step) {
        if (!press.seen.has(k) && p.cells[k] === Akari.WHITE) { press.seen.add(k); dotPaint(k); }
      }
      press.last = i;
    } else if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > board.centre(0).cell * 0.55) {
      press.cancelled = true; clearTimeout(press.timer);
    }
  });
  function endPress(e, cancel) {
    if (!press || (e && e.pointerId !== press.id)) return;
    clearTimeout(press.timer);
    const pr = press; press = null;
    if (pr.long) {
      if (pr.batch.length) { undo.push(pr.batch); const r = board.res; persist(); refresh(); if (r.done) win(); }
      return;
    }
    if (!cancel && !pr.cancelled) toggleLamp(pr.i);
  }
  svg.addEventListener('pointerup', (e) => endPress(e, false));
  svg.addEventListener('pointercancel', (e) => endPress(e, true));
  // nothing stays pressed in the background (a press left open kept Hint from answering)
  addEventListener('blur', () => endPress(null, true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) endPress(null, true); });
  svg.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    // a touch long-press also fires contextmenu on some phones: the long-press already made the dot
    if (lastPointer === 'touch' || lastPointer === 'pen' || press) return;
    const i = board.cellAt(e.clientX, e.clientY);
    if (i >= 0) { SND.unlock(); toggleDot(i); }
  });

  /* ---------- keyboard ---------- */
  let cursor = null;
  svg.addEventListener('focus', () => { if (cursor == null) { cursor = p.whites[0]; } board.setCursor(cursor); });
  svg.addEventListener('blur', () => board.setCursor(null));
  svg.addEventListener('pointerdown', () => { cursor = null; setTimeout(() => board.setCursor(null)); });
  svg.addEventListener('keydown', (e) => {
    const n = p.n;
    if (cursor == null) cursor = p.whites[0];
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (mv) {
      e.preventDefault();
      const r = Math.min(n - 1, Math.max(0, ((cursor / n) | 0) + mv[0])), c = Math.min(n - 1, Math.max(0, (cursor % n) + mv[1]));
      cursor = r * n + c; board.setCursor(cursor); return;
    }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); SND.unlock(); toggleLamp(cursor); }
    else if (e.key === 'd' || e.key === 'D' || e.key === '.' || e.key === 'x') { e.preventDefault(); SND.unlock(); toggleDot(cursor); }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && $('how').hidden) { e.preventDefault(); $('undoBtn').click(); }
    if (e.key === 'Escape') { if (!$('newAsk').hidden) $('newAsk').hidden = true; else if (!$('settings').hidden) closeSettings(); else if (!$('win').hidden) closeWin(); }
  });

  /* ---------- the win ---------- */
  let winTimers = [];
  const later = (ms, f) => winTimers.push(setTimeout(f, ms));
  function win() {
    if (locked || game.solved) return;
    locked = true; game.solved = true;
    const ms = Math.max(1, clock.stop()) * 1000, prevBest = S.best[key], isBest = !prevBest || ms < prevBest;
    game.ms = ms; clock.reset(ms / 1000);   // the clock and the win card show the same time
    if (isBest) S.best[key] = ms;
    S.wins = (S.wins || 0) + 1;   // read by the Arcade page
    firstTips.done(game.p);
    S.endless[base()] = (S.endless[base()] || 0) + 1;
    persist(); refresh();
    const n = p.n, last = lastPlaced ?? p.whites.find((i) => board.lamps[i]);
    const lr = (last / n) | 0, lc = last % n;
    const dist = (i) => Math.hypot(((i / n) | 0) - lr, (i % n) - lc);
    const card = () => { showWin(ms, isBest, prevBest); SND.buzz('success'); };   // the very end of the win show
    SND.buzz('medium', 0.05);   // solved (just after the last lantern's tick)
    board.marks = true;
    const lampSq = p.whites.filter((i) => board.lamps[i]);
    if (Art.theme === 'manor') return manorWin(last, lampSq, dist, card);   // the spooky look has its own show (same tap-to-skip)
    lampSq.forEach((i) => board.sq[i].classList.add('ember'));
    // the board goes back to dusk so the lanterns glow; lanterns beam
    const toDusk = () => { board.joy = true; board.dusk = true; board.lampState = []; board.update(null, { instant: true }); };
    if (reduced) { board.svg.classList.add('dusk'); toDusk(); later(500, card); return; }
    // Sky Full of Fireworks, Jaime's Sound Lab pick, starts with the finale (below) so its booms land
    // with the bursts; started once (a skip before then starts it with the card)
    let sounded = false;
    // the finale's first beat (every lantern flares at once, on the first mortar thump), then the fireworks'
    // booms (Sky Full of Fireworks starts 10 ms in), the last and biggest one heavy
    const fireSound = () => { if (!sounded) { sounded = true;
      [['medium', 0.01], ['light', 0.49], ['light', 0.89], ['light', 1.16], ['medium', 1.54], ['heavy', 2.04]].forEach(([k, at]) => SND.buzz(k, at));
      SND.win(); } };
    // tap or key during the show: straight to the lit board and the card
    armSkip(() => {
      winTimers.forEach(clearTimeout); winTimers = [];
      $('sky').innerHTML = ''; $('fx').innerHTML = '';
      board.svg.querySelectorAll('.twinkles, .flares').forEach((g) => g.remove());
      board.svg.classList.add('dusk'); toDusk(); fireSound(); card();
    });
    const STEP = 70, svgEl = (t, c) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); if (c) e.setAttribute('class', c); return e; };
    const tw = svgEl('g', 'twinkles'), fl = svgEl('g', 'flares');
    board.svg.insertBefore(tw, board.svg.querySelector('.lamps'));
    board.svg.insertBefore(fl, board.svg.querySelector('.lamps'));
    let maxD = 0;
    for (const i of p.whites) {
      const d = dist(i), r = (i / n) | 0, c = i % n;
      maxD = Math.max(maxD, d);
      board.sq[i].style.setProperty('--wd', d.toFixed(2));
      if (board.lamps[i]) continue;
      // the lit square dissolves into tiny twinkles
      for (let k = 0; k < 3; k++) {
        const x = c + 0.2 + Math.random() * 0.6, y = r + 0.2 + Math.random() * 0.6, z = 0.08 + Math.random() * 0.07;
        const sp = svgEl('path', 'twk' + (k === 1 ? ' gold' : ''));
        sp.setAttribute('d', Art.sparkle(x, y, z).match(/d="([^"]+)"/)[1]);
        sp.style.animationDelay = (d * STEP + 120 + Math.random() * 260).toFixed(0) + 'ms';
        tw.appendChild(sp);
      }
    }
    board.svg.classList.add('dusk');
    // the flare chase: a bright pulse hops lantern to lantern, from the last one hung, each flaring as it lands
    const order = [last], left = lampSq.filter((i) => i !== last);
    const at = (i) => [i % n + 0.5, ((i / n) | 0) + 0.5];
    while (left.length) {
      const [x0, y0] = at(order[order.length - 1]);
      let bi = 0, bd = Infinity;
      left.forEach((j, k) => { const [x, y] = at(j), dd = (x - x0) ** 2 + (y - y0) ** 2; if (dd < bd) { bd = dd; bi = k; } });
      order.push(left.splice(bi, 1)[0]);
    }
    const HOP = Math.max(45, Math.min(100, 1200 / order.length)), c0 = 300;   // a quick chase, so the fireworks come sooner (Jaime)
    const flare = (i, big) => {
      const [x, y] = at(i), ring = svgEl('circle', 'flarering' + (big ? ' big' : ''));
      ring.setAttribute('cx', x); ring.setAttribute('cy', y); ring.setAttribute('r', 0.62);
      fl.appendChild(ring); setTimeout(() => ring.remove(), 800);
      board.lampEl[i].innerHTML = `<g class="inner">${Art.lanternGlow() + Art.lantern('joy', { sw: board.sw, glow: false })}</g>`;
      board.lampState[i] = 'joy';
      const lg = board.lampEl[i]; lg.classList.remove('pop', 'cheer', 'flare'); lg.getBoundingClientRect(); lg.classList.add('flare');
    };
    const spark = svgEl('g', 'chasespark');
    spark.innerHTML = '<circle r="0.2" fill="#fff6d8"/>' + Art.sparkle(0, 0, 0.3, '#ffe08a');
    order.forEach((i, k) => later(c0 + k * HOP, () => {
      flare(i, false);
      SND.spark(Math.floor(k * 10 / order.length));   // a tiny plink as the spark lands, climbing as the chase goes
      const nx = order[k + 1];
      if (nx == null) { spark.remove(); return; }
      if (!spark.parentNode) fl.appendChild(spark);
      const [x0, y0] = at(i), [x1, y1] = at(nx);
      spark.animate([{ transform: `translate(${x0}px, ${y0}px) scale(.7)` }, { transform: `translate(${(x0 + x1) / 2}px, ${(y0 + y1) / 2 - 0.35}px) scale(1.15)` }, { transform: `translate(${x1}px, ${y1}px) scale(.7)` }],
        { duration: HOP, easing: 'ease-in-out', fill: 'forwards' });
    }));
    const chaseEnd = c0 + order.length * HOP;
    // the finale: every lantern flares at once, the sky fills and the fireworks sound starts (its first
    // mortar thump); the bursts go off on its booms. js/winsound.js fires rockets at 0, 0.35, 0.7, 1.0
    // and 1.4 s that burst at + 0.03 + rise: 0.48, 0.88, 1.15, 1.53 and 2.03 s (the last one the big one).
    const t1 = Math.max(maxD * STEP + 450, chaseEnd + 40);
    // (the sound and its buzzes start first: the bursts below are timed from now, not from after the drawing)
    later(t1, () => { fireSound(); toDusk(); lampSq.forEach((i) => flare(i, true)); skyFlight(); });
    const BOOMS = [[480, 2], [880, 3], [1150, 2], [1530, 3], [2030, 4]];   // [ms after the sound starts, bursts]
    let k = 0, lastBurst = 0;
    for (const [b, count] of BOOMS) for (let j = 0; j < count; j++, k++) {
      const kk = k; lastBurst = t1 + b + j * 80;   // a volley: the first on the boom, the rest just after
      later(lastBurst, () => firework(kk));
    }
    // and smaller ones in between and around the booms (Jaime: "a few more fireworks... a little faster"),
    // starting with the sound's first rocket, so the sky is never empty for long
    [150, 300, 620, 760, 1010, 1300, 1400, 1700, 1820, 1950, 2230, 2380, 2520].forEach((b, j) => later(t1 + b, () => firework(j, true)));
    later(lastBurst + 1050, card);
  }

  /* Lantern Manor's win, one continuous build: the last candle catches, light rolls room by room across the board
     in one wave (every candle flaring as it passes, each ghost drifting up off its square), the room's windows glow
     gold and the mantel candles light, then a few ghosts float out through the moon window one by one, the last
     one waving from the sill before it slips out; then the card. Tap to skip, like the festival's. */
  function manorWin(last, lampSq, dist, card) {
    const n = p.n, roomEl = $('room');
    const allLit = () => { board.svg.classList.remove('mwin'); board.joy = true; board.lampState = []; board.update(null, { instant: true }); roomEl.classList.add('glow'); };
    if (reduced) { allLit(); later(500, card); return; }
    armSkip(() => {
      winTimers.forEach(clearTimeout); winTimers = [];
      $('sky').innerHTML = ''; $('fx').innerHTML = '';
      board.svg.querySelectorAll('.flares').forEach((g) => g.remove());
      allLit(); SND.chime(0); card();
    });
    const STEP = 60, svgEl = (t, c) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); if (c) e.setAttribute('class', c); return e; };
    const fl = svgEl('g', 'flares'); board.svg.insertBefore(fl, board.svg.querySelector('.lamps'));
    const at = (i) => [i % n + 0.5, ((i / n) | 0) + 0.5];
    const flare = (i, big) => {
      const [x, y] = at(i), ring = svgEl('circle', 'flarering' + (big ? ' big' : ''));
      ring.setAttribute('cx', x); ring.setAttribute('cy', y); ring.setAttribute('r', 0.62);
      fl.appendChild(ring); setTimeout(() => ring.remove(), 900);
      board.lampEl[i].innerHTML = `<g class="inner">${Art.lantern('joy', { sw: board.sw })}</g>`;
      board.lampState[i] = 'joy';
      const lg = board.lampEl[i]; lg.classList.remove('pop', 'catch'); lg.getBoundingClientRect(); lg.classList.add('catch');
    };
    // 1. the last candle catches
    flare(last, true); SND.chime(0.02);
    // 2. the wave: every square brightens as it passes (CSS, timed by --wd), candles flare, ghosts drift up
    let maxD = 0;
    for (const i of p.whites) { const d = dist(i); maxD = Math.max(maxD, d); board.sq[i].style.setProperty('--wd', d.toFixed(2)); }
    const W0 = 260;
    later(W0, () => board.svg.classList.add('mwin'));
    lampSq.forEach((i) => { if (i !== last) later(W0 + dist(i) * STEP + 80, () => flare(i, false)); });
    for (let k = 0; k < 8; k++) later(W0 + (k / 8) * maxD * STEP, () => SND.spark(k + 1));
    // the ghosts that will leave by the window: up to six, spread across the board, floating up as the light reaches them
    const haunt = p.whites.filter((i) => !board.lamps[i] && board.sq[i].classList.contains('haunt'));
    const want = Math.min(6, haunt.length), pick = [];
    const byD = haunt.slice().sort((a, b) => dist(a) - dist(b));
    for (let k = 0; k < want; k++) pick.push(byD[Math.round((k + 0.5) * byD.length / want - 0.5)]);
    const cell = board.centre(0).cell, gs = Math.max(30, Math.min(58, cell * 0.95));
    const sb = board.svg.getBoundingClientRect();
    const ghosts = pick.map((i) => {
      board.sq[i].classList.add('fsrc');
      const c = board.centre(i), d = document.createElement('div');
      d.className = 'mghost'; d.style.width = gs + 'px'; d.style.height = gs * 1.1 + 'px'; d.style.opacity = '0';
      d.innerHTML = `<svg viewBox="-16 -24 32 34"><g class="bob">${MANOR.paleGhost()}</g></svg>`;
      return { i, d, x: sb.left + c.x - gs / 2, y: sb.top + c.y - gs * 0.62 };
    });
    ghosts.forEach((g) => later(W0 + dist(g.i) * STEP + 140, () => {
      $('sky').appendChild(g.d);
      g.hx = g.x + (Math.random() * 2 - 1) * cell * 0.2; g.hy = g.y - cell * 0.45;
      g.d.animate([{ transform: `translate(${g.x}px, ${g.y}px) scale(.6)`, opacity: 0 }, { transform: `translate(${g.hx}px, ${g.hy}px) scale(1)`, opacity: 1 }],
        { duration: 700, easing: 'ease-out', fill: 'forwards' });
    }));
    // 3. the windows glow gold, the mantel candles light
    const waveEnd = W0 + maxD * STEP + 820;
    later(waveEnd, () => { roomEl.classList.add('glow'); SND.chime(0); SND.buzz('medium'); });
    // 4. out through the moon window, one by one; the last one waves from the sill
    const GAP = 430, FLY = 1350, WAVE = 1500, OUT = 650;
    const target = () => {
      const w = roomEl.classList.contains('fits') && roomEl.querySelector('#mwin'), sill = w && roomEl.querySelector('#msill');
      if (w) { const a = w.getBoundingClientRect(), b = sill.getBoundingClientRect(); return { x: a.left + a.width / 2, y: a.top + a.height * 0.55, sx: a.left + a.width / 2, sy: b.top, k: Math.max(0.42, Math.min(0.85, a.height * 0.5 / (gs * 1.1))) }; }
      return { x: window.innerWidth / 2, y: -gs * 1.5, sx: window.innerWidth / 2, sy: gs * 1.6, k: 0.8 };   // no room on screen: up and away
    };
    const t0 = waveEnd + 450;
    // nearest the window go first, so they don't cross each other
    ghosts.sort((a, b) => b.y - a.y);
    ghosts.forEach((g, k) => later(t0 + k * GAP, () => {
      const T = target(), lastOne = k === ghosts.length - 1, gw = gs, gh = gs * 1.1;
      g.d.style.opacity = '1'; g.d.getAnimations().forEach((a) => a.cancel());
      const x0 = g.hx, y0 = g.hy, mx = (x0 + T.x) / 2 + (x0 < T.x ? -30 : 30), my = Math.min(y0, T.y) - 40;
      SND.spark(4 + (k % 5));
      if (!lastOne) {
        g.d.animate([
          { transform: `translate(${x0}px, ${y0}px) scale(1)`, opacity: 1 },
          { transform: `translate(${mx - gw / 2 + gw / 2}px, ${my}px) scale(.9)`, opacity: 1, offset: 0.45 },
          { transform: `translate(${T.x - gw / 2}px, ${T.y - gh / 2}px) scale(${T.k})`, opacity: 1, offset: 0.85 },
          { transform: `translate(${T.x - gw / 2}px, ${T.y - gh / 2 - 6}px) scale(${T.k * 0.5})`, opacity: 0 },
        ], { duration: FLY, easing: 'ease-in-out', fill: 'forwards' });
        later(FLY + 60, () => g.d.remove());
        return;
      }
      // the last one lands on the sill, waves, then slips out after the others
      const sx = T.sx - gw / 2, sy = T.sy - gh * (0.5 + T.k * 0.5) + gh * (1 - T.k) * 0;
      const land = g.d.animate([
        { transform: `translate(${x0}px, ${y0}px) scale(1)` },
        { transform: `translate(${mx}px, ${my}px) scale(.9)`, offset: 0.45 },
        { transform: `translate(${sx}px, ${sy}px) scale(${T.k})` },
      ], { duration: FLY, easing: 'ease-in-out', fill: 'forwards' });
      land.onfinish = () => { g.d.classList.add('waving'); };
      later(FLY + WAVE, () => {
        g.d.classList.remove('waving');
        g.d.animate([
          { transform: `translate(${sx}px, ${sy}px) scale(${T.k})`, opacity: 1 },
          { transform: `translate(${T.x - gw / 2}px, ${T.y - gh / 2 - 10}px) scale(${T.k * 0.5})`, opacity: 0 },
        ], { duration: OUT, easing: 'ease-in', fill: 'forwards' });
      });
      later(FLY + WAVE + OUT + 250, () => { g.d.remove(); SND.chime(0); card(); });
    }));
    if (!ghosts.length) later(waveEnd + 1400, card);
  }

  /* tap-to-skip: the first pointerdown or key during the show finishes it; the click that follows is swallowed */
  // The house 1.2 s grace first (the lantern that finished it never skips the show), then the "Tap to skip" chip.
  let skipOff = null;
  function armSkip(finish) {
    disarmSkip();
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement('div'); chip.className = 'skip-chip'; chip.textContent = 'Tap to skip'; chip.hidden = true;
    document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const onSkip = (e) => {
      if (e.type === 'keydown' && !['Enter', ' ', 'Escape'].includes(e.key)) return;
      if (performance.now() - t0 < GRACE) return;
      disarmSkip();
      if (e.type === 'keydown') e.preventDefault();
      const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      addEventListener('click', eat, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', eat, { capture: true }), 600);
      finish();
    };
    addEventListener('pointerdown', onSkip, true); addEventListener('keydown', onSkip, true);
    skipOff = () => { removeEventListener('pointerdown', onSkip, true); removeEventListener('keydown', onSkip, true); clearTimeout(chipT); chip.remove(); };
  }
  function disarmSkip() { if (skipOff) { skipOff(); skipOff = null; } }

  /* a sky of coral sky lanterns rises from the bottom of the screen right up past the top */
  function skyFlight() {
    const sky = $('sky'), W = window.innerWidth, H = window.innerHeight;
    const N = Math.round(Math.max(18, Math.min(26, W * H / 13000)));   // about 40% of the old 44-60 (Jaime: too many)
    // a lantern's paper body is about half its box: body ~40-70 px on a phone, a little more on a big screen
    const body = Math.max(48, Math.min(76, Math.min(W, H) * 0.145));
    const cols = [...Array(N).keys()];
    for (let i = N - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [cols[i], cols[j]] = [cols[j], cols[i]]; }
    cols.forEach((col, k) => {
      const d = document.createElement('div'), sc = 0.8 + Math.random() * 0.65, size = body * sc * 1.8;
      d.className = 'flyer';
      d.style.width = d.style.height = size + 'px';
      d.innerHTML = `<svg viewBox="-0.9 -0.9 1.8 1.8">${Art.flyingLantern(Math.max(0.03, 3.6 / size))}</svg>`;
      d.firstChild.style.animationDelay = (-Math.random() * 1.6).toFixed(2) + 's';
      sky.appendChild(d);
      const x = W * (-0.02 + 1.04 * (col + Math.random()) / N) - size / 2;
      // some start low, some already part-way up, so the whole screen fills at once
      const y0 = H + size * 0.1 - (k % 3 === 0 ? Math.random() * H * 0.45 : 0);
      const drift = (Math.random() * 2 - 1) * 30, frames = [];
      for (let j = 0; j <= 10; j++) {
        const t = j / 10, y = y0 + (-size * 1.1 - y0) * t;
        const dx = drift * t + Math.sin(t * Math.PI * 2 + col) * 12;   // a gentle wander as it rises
        frames.push({ transform: `translate(${(x + dx).toFixed(1)}px, ${(y - size / 2).toFixed(1)}px) scale(${(1 - t * 0.3).toFixed(2)})`, opacity: j === 0 ? 0 : j === 10 ? 0 : 1 });
      }
      const an = d.animate(frames, { duration: (2700 + Math.random() * 900) * (y0 / (H + size)), delay: (k / N) * 1600 + Math.random() * 150, easing: 'cubic-bezier(.3,.05,.6,1)', fill: 'both' });
      an.onfinish = () => d.remove();
    });
  }
  const FW = ['#ffe08a', '#ff9a7a', '#ffd36e', '#fff6d8', '#ffb38a'];
  /* a big two-ring firework high over the board; they spread across the whole top of the screen */
  function firework(k = 0, small = false) {
    const sky = $('sky'), W = window.innerWidth, H = window.innerHeight;
    const d = document.createElement('div'), size = Math.max(190, Math.min(320, Math.min(W, H) * 0.6)) * (small ? 0.42 + Math.random() * 0.2 : 0.8 + Math.random() * 0.35);
    d.className = 'firework' + (small ? ' small' : '');
    d.style.width = d.style.height = size + 'px'; d.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`;
    const lane = (k * 0.37 + (small ? 0.19 : 0)) % 1;   // walk the bursts left/right across the screen (the small ones in the gaps)
    d.style.left = (W * (0.1 + 0.8 * lane)) + 'px';
    d.style.top = (H * (small ? 0.08 + Math.random() * 0.6 : 0.12 + Math.random() * 0.48)) + 'px';
    const c1 = FW[(Math.random() * FW.length) | 0], c2 = FW[(FW.indexOf(c1) + 2) % FW.length];
    d.innerHTML = `<svg viewBox="-50 -50 100 100">${Art.firework(0, 0, 46, c1, 14 + ((Math.random() * 4) | 0))}<g transform="rotate(${(Math.random() * 30) | 0})">${Art.firework(0, 0, 27, c2, 9)}</g></svg>`;
    sky.appendChild(d);
    setTimeout(() => d.remove(), 1400);
  }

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
  const winOverBoard = () => cardOverBoard($('win').querySelector('.wincard'), $('board'));
  addEventListener("resize", winOverBoard);

  function showWin(ms, isBest, prevBest) {
    $('winLantern').innerHTML = Art.lantern('joy', { sw: 0.05 });
    $('winTitle').textContent = Art.theme === 'manor' ? 'The manor is lit!' : 'The festival is lit!';
    $('winInfo').textContent = `${p.n}×${p.n} · ${DIFF_NAME[S.settings.diff]} · Endless ${S.endless[base()]} · ${fmt(ms)}${game.hints ? ' · ' + game.hints + (game.hints === 1 ? ' hint' : ' hints') : ''}`;
    HOUSE_CLOCK.bestLine($('winBest'), ms / 1000, prevBest ? prevBest / 1000 : null);   // the house "New best time!" line, only on a real new best (prevBest: ms, before this win)
    disarmSkip();
    $('win').hidden = false; winOverBoard();
    $('winNext').focus();
  }
  function closeWin() {
    disarmSkip();
    winTimers.forEach(clearTimeout); winTimers = [];
    $('win').hidden = true;
  }
  $('winAdmire').addEventListener('click', closeWin);
  $('winNext').addEventListener('click', () => { closeWin(); start(true); });
  $('win').addEventListener('click', (e) => { if (e.target.id === 'win') closeWin(); });

  /* ---------- settings, sound, help ---------- */
  function openSettings() { $('optMarks').checked = S.settings.marks; $('optSound').checked = S.settings.sound; $('settings').hidden = false; $('setClose').focus(); }
  function closeSettings() { $('settings').hidden = true; }
  $('setBtn').addEventListener('click', openSettings);
  $('setClose').addEventListener('click', closeSettings);
  $('settings').addEventListener('click', (e) => { if (e.target.id === 'settings') closeSettings(); });
  $('optMarks').addEventListener('change', (e) => {
    S.settings.marks = e.target.checked; save();
    board.marks = S.settings.marks || game.solved; board.lampState = []; board.update(null, { instant: true });
  });
  $('optSound').addEventListener('change', (e) => { setSound(e.target.checked); });
  function setSound(on) { S.settings.sound = on; SND.set(on); save(); soundIcon(); if (on) { SND.unlock(); SND.tick(); } }
  $('soundBtn').addEventListener('click', () => setSound(!S.settings.sound));
  const openHow = () => HowTo.open(() => { S.settings.seenHow = true; save(); svg.focus({ preventScroll: true }); firstTip(); });
  HOUSE_CLOCK.mountSwitch($('setClose').parentNode.parentNode, $('setClose').parentNode);   // "Show the clock", one switch for the whole arcade
  $('helpBtn').addEventListener('click', openHow);
  $('setHow').addEventListener('click', () => { closeSettings(); openHow(); });

  /* ---------- the look: Lantern Festival (default) or Lantern Manor (house rule "Theme toggles") ---------- */
  const LOOK = {
    festival: { name: 'Lantern Festival', tag: 'a Light Up logic puzzle', tip: 'Tap to hang a lantern · long-press or right-click for a “no lantern” dot', bar: '#37345e' },
    manor: { name: 'Lantern Manor', tag: 'a haunted Light Up puzzle', tip: 'Tap to light a candle · long-press or right-click for a “no candle” dot', bar: '#1a2e36' },
  };
  function applyTheme(t) {
    const L = LOOK[t];
    Art.theme = t;
    document.body.dataset.theme = t;
    document.querySelector('.hf-name').textContent = L.name;
    document.querySelector('.hf-tag').textContent = L.tag;
    document.title = L.name;
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', L.bar);
    const tipEl = $('tip'), base = firstTips.on ? L.tip : NO_TIP;
    tipEl.dataset.base = base; if (!tipEl.classList.contains('on')) tipEl.textContent = base;
    const ws = t === 'manor' ? 'candles' : 'lanterns';
    document.querySelector('#newAsk .asktext').textContent = t === 'manor' ? "This board's candles will be put out." : "This board's lanterns will be taken down.";
    $('making').textContent = t === 'manor' ? 'Setting out new candles…' : 'Folding new lanterns…';
    document.querySelector('#optMarks + span small').textContent = `Pink ${ws} when two see each other; green or red numbers`;
    $('board').setAttribute('aria-label', t === 'manor' ? 'Puzzle board. Arrow keys move, Space lights a candle, D puts a dot.' : 'Puzzle board. Arrow keys move, Space hangs a lantern, D puts a dot.');
    $('themes').querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.theme === t)));
    decorate();
  }
  $('themes').querySelector('[data-theme="festival"]').innerHTML = MANOR.iconFestival();
  $('themes').querySelector('[data-theme="manor"]').innerHTML = MANOR.iconManor();
  $('themes').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.dataset.theme === S.settings.theme) return;
    // switching keeps the puzzle: only the art changes (a win still playing jumps to its end first)
    if (skipOff) { winTimers.forEach(clearTimeout); winTimers = []; disarmSkip(); $('sky').innerHTML = ''; $('fx').innerHTML = ''; if (game && game.solved) showWin(game.ms, false, S.best[key]); }
    S.settings.theme = b.dataset.theme; save();
    applyTheme(S.settings.theme);
    if (board) {
      board.build();
      if (game && game.solved) { board.joy = true; board.marks = true; board.lampState = []; board.update(null, { instant: true }); if (Art.theme === 'manor') $('room').classList.add('glow'); }
    }
    const px = layout(); if (board) board.setPx(px);
  });

  /* ---------- decorations ---------- */
  function decorate() {
    $('logo').innerHTML = Art.lantern('lit', { sw: 0.055, glow: false });
    const w = Math.max(document.documentElement.clientWidth, 320), L = $('lights');
    if (Art.theme === 'manor') { L.setAttribute('viewBox', `0 0 ${w} 44`); L.innerHTML = MANOR.cornice(w); drawRoom(); return; }
    L.setAttribute('viewBox', `0 0 ${w} 44`);
    L.innerHTML = Art.lightString(-10, 2, w + 10, 2, { sag: 6, gap: 26, r: 3.2, lanterns: 4 });
    L.querySelectorAll('.bk').forEach((c, k) => { c.classList.add('bulb'); c.style.animationDelay = (k * 0.74 % 2.8).toFixed(2) + 's'; });
    drawRoom();
  }
  window.addEventListener('resize', decorate);

  applyTheme(S.settings.theme);
  // for the test robot, on this computer only: hang every lantern in its place so the win show plays
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__lanterns = { solveIt() { const A = answer(); if (!A || !game || game.solved) return false; p.whites.forEach((j) => setState(j, A[j] === 1 ? 1 : 0)); lastPlaced = p.whites.find((j) => A[j] === 1 && j >= (p.n * p.n) / 2) ?? lastPlaced; board.update(lastPlaced); refresh(); win(); return true; } };

  start(false);
  if (!S.settings.seenHow) openHow();
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tick());
