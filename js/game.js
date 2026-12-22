/* Circuit Trace: the game (built on Yarn Paws' engine, input and modes). */
(() => {
  const $ = (id) => document.getElementById(id);
  const E = YarnEngine;
  const SIZES = [5, 6, 7, 8, 9, 10], DIFFS = ['easy', 'medium', 'hard'];
  const DIFF_NAME = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  const DAILY = { n: 8, diff: 'medium' };
  const KEY = 'circuit-trace.v1';
  const NAME = 'Circuit Trace';   // the display name, in one place
  const V = '20261220';

  /* ---------- saved data ---------- */
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.settings = Object.assign({ mode: 'levels', size: 7, diff: 'easy', level: 0, marks: true, sound: true, seenHow: false }, S.settings);
  if (!['levels', 'endless', 'daily'].includes(S.settings.mode)) S.settings.mode = 'levels';
  S.best = S.best || {}; S.games = S.games || {}; S.levels = S.levels || {}; S.endless = S.endless || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  SND.set(S.settings.sound);

  /* ---------- a puzzle: its pairs of pads, where each trace starts, and the answer ---------- */
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function makePuzzle(n, puzzle, solution) {
    const ends = [];
    for (let i = 0; i < n * n; i++) { const c = E.LETTERS.indexOf(puzzle[i]); if (c >= 0) (ends[c] = ends[c] || []).push(i); }
    const h = hashStr(puzzle), NB = E.neighbours(n);
    const ball = [], kit = [], sol = [];
    ends.forEach(([a, b], c) => {
      const flip = (h >>> c) & 1;
      ball[c] = flip ? b : a; kit[c] = flip ? a : b;
      // the answer's path for this pair, from one pad to the other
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
    return { n, puzzle, solution, ends, ball, kit, sol, endAt, K: ends.length };
  }

  /* ---------- current game ---------- */
  let key, game, p, board, undo = [], locked = false, hints = 0;
  let elapsed = 0, lastTick = 0;
  const cv = $('board');
  board = new TraceBoard(cv);

  const mode = () => S.settings.mode;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const base = () => S.settings.size + '-' + S.settings.diff;

  /* ---------- Endless and Daily: fresh puzzles from a Web Worker, one made ahead for each board ---------- */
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
  // b names the board ("7-easy", or "daily-2026-12-20"); n, diff and seed say what to make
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
  function take(b) { const q = ready[b]; ready[b] = null; if (!b.startsWith('daily')) ask(b); return q; }

  function start(fresh) {
    closeWin(); SND.hush();
    let g, n;
    if (mode() === 'levels') {
      waiting = null; loading(false);
      const idx = Math.max(0, Math.min(LEVELS.length - 1, S.settings.level | 0));
      S.settings.level = idx;
      const L = LEVELS[idx];
      key = 'L' + idx; n = L.n;
      g = S.games[key];
      if (fresh || !g || g.solved || g.p !== L.p) g = S.games[key] = { p: L.p, s: L.s, n, paths: null, ms: 0, solved: false, hints: 0 };
    } else if (mode() === 'daily') {
      const day = today();
      key = 'D' + day; n = DAILY.n;
      g = S.games[key];
      if (!g) {
        const b = 'daily-' + day;
        const q = ready[b];
        // the same seed for everyone on the same day, so it's the same puzzle
        if (!q) { waiting = b; ask(b, DAILY.n, DAILY.diff, hashStr('circuit-trace ' + day)); loading(true); return; }
        ready[b] = null;
        g = S.games[key] = { p: q.p, s: q.s, n, paths: null, ms: 0, solved: false, hints: 0 };
      }
      // tidy away older days
      for (const k of Object.keys(S.games)) if (k[0] === 'D' && k !== key) delete S.games[k];
    } else {
      const b = base();
      key = 'E' + b; n = S.settings.size;
      g = S.games[key];
      const okSaved = g && !g.solved && typeof g.p === 'string' && g.p.length === n * n;
      if (fresh || !okSaved) {
        const q = ready[b] ? take(b) : null;
        if (!q) { waiting = b; ask(b); loading(true); return; }
        g = S.games[key] = { p: q.p, s: q.s, n, paths: null, ms: 0, solved: false, hints: 0 };
      } else ask(b);   // have the next one ready
    }
    loading(false);
    game = g;
    p = makePuzzle(n, g.p, g.s);
    undo = []; locked = !!g.solved; hints = g.hints || 0;
    elapsed = g.ms || 0;
    board.setPuzzle(p);
    if (Array.isArray(g.paths) && g.paths.length === p.K) board.paths = g.paths.map((P) => (Array.isArray(P) ? P.slice() : []));
    if (g.solved) { for (let c = 0; c < p.K; c++) board.paths[c] = p.sol[c].slice(); }
    board.cursor = -1; board.held = -1; board.powered = !!g.solved;
    crew(!!g.solved);
    renderPickers();   // first, so the board knows how much room is left under them
    layout();
    check(false); refresh(); save();
  }

  function loading(on) {
    $('making').hidden = !on;
    $('frame').style.visibility = on ? 'hidden' : '';
    if (on) { locked = true; elapsed = 0; renderPickers(); $('timer').textContent = '0:00'; $('best').textContent = ''; $('left').textContent = ''; }
  }

  function persist() {
    if (!game || waiting) return;
    game.paths = board.paths.map((P) => P.slice());
    game.ms = Math.round(elapsed); game.hints = hints;
    save();
  }

  /* ---------- layout ---------- */
  // wide screens (see the side-panel rule in style.css): the controls sit on the left, the board fills the height
  const wide = () => matchMedia('(min-width: 900px) and (min-height: 560px)').matches;
  function layout() {
    if (wide()) {
      const n = p ? p.n : 7, W = document.documentElement.clientWidth;
      const hf = document.querySelector('.app > .hf'), plate = hf ? Math.ceil(hf.getBoundingClientRect().height) + 14 : 0;   // the title plate sits above the board here
      const bw = Math.floor(Math.max(300, Math.min(window.innerHeight - 76 - plate - EXTRA(), W - 400 - 40 - 64, n * 96, 760)));
      document.documentElement.style.setProperty('--bw', bw + 'px');
      if (p) { board.setPx(bw); drawCrew(); }
      return;
    }
    const narrow = document.documentElement.clientWidth <= 420;
    const pad = narrow ? 14 : 20;
    const vw = Math.min(document.documentElement.clientWidth, 640) - 16 - pad;
    const top = $('wrap').getBoundingClientRect().top + window.scrollY;
    const room = window.innerHeight - top - 104 - pad - EXTRA();   // leave room for the buttons below, and the friends above the squares
    const n = p ? p.n : 7;
    // big enough to drag comfortably, but never giant squares on a small board
    const bw = Math.floor(Math.max(240, Math.min(580, n * 76, vw, Math.max(room, Math.min(vw, 330)))));
    document.documentElement.style.setProperty('--bw', bw + 'px');
    if (p) { board.setPx(bw); drawCrew(); }
  }
  // the frame's extra height: the row of friends above the squares and the silkscreen line below
  function EXTRA() { const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--crew')) || 84; return v + 18; }
  let rsz;
  window.addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(layout, 120); });

  /* ---------- top bar ---------- */
  const MODES = [
    ['levels', HOUSE_ICONS.svg('levels'), 'Levels', LEVELS.length + ' puzzles'],
    ['endless', HOUSE_ICONS.svg('endless'), 'Endless', 'New every time'],
    ['daily', HOUSE_ICONS.svg('daily'), 'Daily', "Today's puzzle"],
  ];
  function renderPickers() {
    const m = mode();
    // mode cards: three equal choices; the board below switches to that mode's puzzle
    $('modes').innerHTML = MODES.map(([k, icon, t, d]) => `<button class="modecard" role="radio" data-mode="${k}" aria-checked="${k === m}" tabindex="${k === m ? 0 : -1}"><span class="mc-name"><span class="mc-icon" aria-hidden="true">${icon}</span>${t}</span><span class="mc-desc">${d}</span></button>`).join('');
    $('sizeRow').hidden = $('diffRow').hidden = m !== 'endless';
    $('levelbar').hidden = m !== 'levels';
    $('sizes').innerHTML = SIZES.map((s) => `<button data-size="${s}" aria-pressed="${s === S.settings.size}">${s}×${s}</button>`).join('');
    $('diffs').innerHTML = DIFFS.map((d) => `<button data-diff="${d}" aria-pressed="${d === S.settings.diff}">${DIFF_NAME[d]}</button>`).join('');
    if (m === 'levels') {
      const i = S.settings.level, L = LEVELS[i];
      $('levelName').innerHTML = `Level ${i + 1} · ${L.n}×${L.n} ${DIFF_NAME[L.d]}${S.levels[i] ? ' ' + HOUSE_ICONS.svg('check') : ''}`;
      $('prevLevel').disabled = i === 0; $('nextLevel').disabled = i === LEVELS.length - 1;
    }
    // before a level is solved, the button only skips it, so say so
    $('newBtn').textContent = m === 'levels' ? (S.levels[S.settings.level] || (game && game.solved) ? 'Next level' : 'Skip ›') : 'New puzzle';
    $('newBtn').hidden = m === 'daily';
  }
  function pickMode(k) { if (k === mode()) return; persist(); S.settings.mode = k; start(false); }
  $('modes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pickMode(b.dataset.mode); });
  // arrow keys move between the cards, like any radio group
  $('modes').addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
    e.preventDefault();
    const i = MODES.findIndex(([k]) => k === mode()), k = MODES[(i + d + MODES.length) % MODES.length][0];
    pickMode(k); const b = $('modes').querySelector(`[data-mode="${k}"]`); if (b) b.focus();
  });
  $('sizes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; persist(); S.settings.size = +b.dataset.size; start(false); });
  $('diffs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; persist(); S.settings.diff = b.dataset.diff; start(false); });
  $('prevLevel').addEventListener('click', () => goLevel(S.settings.level - 1));
  $('nextLevel').addEventListener('click', () => goLevel(S.settings.level + 1));
  function goLevel(i) { if (i < 0 || i >= LEVELS.length) return; persist(); S.settings.level = i; start(false); }

  // the levels list
  $('levelName').addEventListener('click', openLevels);
  function openLevels() {
    let html = '', last = '';
    LEVELS.forEach((L, i) => {
      const grp = L.n + '×' + L.n;
      if (grp !== last) { html += `<div class="levgroup">${grp}</div>`; last = grp; }
      const done = S.levels[i];
      html += `<button data-l="${i}" class="${done ? 'done' : ''}${i === S.settings.level ? ' here' : ''}">${done ? HOUSE_ICONS.svg('check') + ' ' : ''}${i + 1}<small>${DIFF_NAME[L.d]}</small></button>`;
    });
    $('levGrid').innerHTML = html;
    $('levels').hidden = false;
    const here = $('levGrid').querySelector('.here'); if (here) here.focus();
  }
  $('levGrid').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('levels').hidden = true; goLevel(+b.dataset.l); });
  $('levClose').addEventListener('click', () => { $('levels').hidden = true; });
  $('levels').addEventListener('click', (e) => { if (e.target.id === 'levels') $('levels').hidden = true; });

  const fmt = (ms) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function refresh() {
    if (!p || waiting) return;
    $('timer').textContent = fmt(elapsed);
    if (mode() === 'daily') {
      // "Daily 20 Dec · 4-day streak · best 1:12"
      const d = S.daily || {}, [y, mo, da] = today().split('-').map(Number);
      const date = da + ' ' + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[mo - 1];
      const streak = dailyStreak();
      $('best').textContent = 'Daily ' + date + (streak ? ` · ${streak}-day streak` : '') + (d.best ? ' · best ' + fmt(d.best) : '');
    } else {
      const extra = mode() === 'endless' ? (S.best[key] ? ' · ' : '') + HOUSE_ICONS.svg('endless') + ' ' + ((S.endless[base()] || 0) + (game.solved ? 0 : 1)) : '';
      $('best').innerHTML = (S.best[key] ? 'Best ' + fmt(S.best[key]) : '') + extra;
    }
    let happy = 0; for (let c = 0; c < p.K; c++) if (board.connected(c)) happy++;
    const bare = bareSquares().length;
    $('left').textContent = game.solved ? 'Power on!' : `${happy} of ${p.K} pairs joined` + (happy === p.K && bare ? ` · ${bare} bare` : '');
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

  /* ---------- Daily streak ---------- */
  function dayBefore(t) { const d = new Date(t + 'T12:00:00'); d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  // still counts today if yesterday was solved and today isn't done yet
  function dailyStreak() { const d = S.daily; if (!d || !d.last) return 0; const t = today(); return d.last === t || d.last === dayBefore(t) ? d.streak || 0 : 0; }

  /* ---------- the friendly line under the board: what to do now, or a tip ---------- */
  const TIPS = [
    'Tip: traces never cross, and every square gets used.',
    'Tip: a pad by the edge often wants its trace to hug the edge.',
    'Tip: start with the pads sitting closest to their partner.',
    'Tip: drag back along a trace to rewind it a little.',
    'Tip: tap a trace to clear it.',
    'Tip: stuck? Hint asks Chip to lay one trace for you.',
    'Tip: a long trace usually goes around the outside.',
    'Tip: the little printed letter beside a pad tells you its partner.',
    'Tip: you can play with the keyboard too: arrows and Space.',
  ];
  let tipN = 0, tipHappy = -1;
  function tip(happy, bare) {
    let t;
    const drawn = board.paths.some((P) => P.length > 1);
    if (game.solved) t = mode() === 'levels' ? (S.settings.level < LEVELS.length - 1 ? 'Lovely! The whole board lights up. Next level is ready when you are.' : 'Lovely! You finished every level. Endless never runs out.') : mode() === 'daily' ? 'Lovely! Come back tomorrow for a new Daily board.' : 'Lovely! The whole board lights up. New puzzle etches another.';
    else if (!drawn) t = 'Drag from a pad to its matching pad · drag back to rewind · tap a trace to clear it';
    else if (happy === p.K && bare) t = `Every pair is joined! Now reroute a trace through the ${bare === 1 ? 'bare square' : bare + ' bare squares'}.`;
    else if (board.marks && board.marks.size) t = 'The glowing squares are boxed in: no trace can reach them that way. Try another route.';
    else {
      if (happy !== tipHappy) { tipHappy = happy; tipN++; }   // a new tip each time a pair gets (or loses) its trace
      t = TIPS[(tipN + hashStr(key)) % TIPS.length];
    }
    if ($('tip').textContent !== t) $('tip').textContent = t;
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
  const running = () => !locked && !waiting && game && !game.solved && !document.hidden && $('how').hidden && $('settings').hidden && $('levels').hidden;
  setInterval(() => {
    const now = performance.now();
    if (running() && lastTick) elapsed += now - lastTick;
    lastTick = now;
    if (p && !waiting) $('timer').textContent = fmt(elapsed);
    if (board.p) { board.tickBlinks(now); }
  }, 250);
  setInterval(() => { if (running()) persist(); }, 4000);
  document.addEventListener('visibilitychange', () => { lastTick = performance.now(); if (document.hidden && game) persist(); });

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
  // empty pockets that no unfinished trace can still reach (a gentle "this can't work" hint)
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
      toast(`Every square needs a trace! ${bare.length === 1 ? 'One square is' : bare.length + ' squares are'} still bare.`);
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

  /* ---------- drawing traces ---------- */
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
  // the dragged trace, and the others cut back wherever it crosses them (they come back if it backs off)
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
    if (P.length >= 2 && x === P[P.length - 2]) { P.pop(); drag.moved = true; sound(() => SND.back(P.length)); return true; }
    const k = P.indexOf(x);
    if (k >= 0) { P.length = k + 1; drag.moved = true; sound(() => SND.back(P.length)); return true; }
    if (isDone(P, c)) return false;
    const e = p.endAt[x];
    if (e >= 0 && e !== c) return false;     // another pad is in the way
    P.push(x); drag.moved = true;
    if (e === c) { sound(() => SND.mew(c)); board.pop(c); board.sparks(p.kit[c], 3); }
    else sound(() => SND.step(P.length));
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
      // a tap: clear that trace, or say hello
      board.paths = copyPaths(d.snap);
      if (d.snap[d.c].length > 1) {
        board.paths[d.c] = [];
        sound(() => SND.snip());
        commit(d.snap);
      } else if (p.endAt[d.start] === d.c) {
        board.pop(d.c); sound(() => SND.hello());
        board.draw();
      }
      return;
    }
    commit(d.snap);
    board.draw();
  }

  let pid = null;
  cv.addEventListener('pointerdown', (e) => {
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
      if (c >= 0 && board.paths[c].length > 1) { const before = copyPaths(board.paths); board.paths[c] = []; sound(() => SND.snip()); commit(before); }
    }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && $('how').hidden) { e.preventDefault(); $('undoBtn').click(); }
    if (e.key === 'Escape') { if (!$('settings').hidden) closeSettings(); else if (!$('levels').hidden) $('levels').hidden = true; else if (!$('win').hidden) closeWin(); }
  });

  /* ---------- buttons ---------- */
  $('undoBtn').addEventListener('click', () => {
    if (locked || !undo.length || drag) return;
    board.paths = undo.pop();
    sound(() => SND.back(3));
    persist(); check(false); refresh();
  });
  $('restartBtn').addEventListener('click', () => {
    if (locked || drag) return;
    const before = copyPaths(board.paths);
    if (before.every((P) => P.length < 2)) return;
    board.paths = before.map(() => []);
    sound(() => SND.snip());
    commit(before);
  });
  $('newBtn').addEventListener('click', () => {
    persist();
    if (mode() === 'levels') { if (S.settings.level < LEVELS.length - 1) goLevel(S.settings.level + 1); else start(true); }
    else start(true);
  });

  // Chip's hint: one whole trace put in the right place
  $('hintBtn').addEventListener('click', () => {
    if (locked || drag || !p) return;
    const right = (c) => { const P = board.paths[c], Q = p.sol[c]; return P.length === Q.length && (P.every((x, k) => x === Q[k]) || P.every((x, k) => x === Q[Q.length - 1 - k])); };
    const wrong = [];
    for (let c = 0; c < p.K; c++) if (!right(c)) wrong.push(c);
    if (!wrong.length) return;
    // a trace that's drawn wrong first, then the shortest one still missing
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
    toast(`Chip found where trace <b>${Art.NETS[c]}</b> goes.`);
    // the trace lays itself down, a square at a time
    let k = 1;
    const grow = () => {
      board.paths[c] = Q.slice(0, ++k);
      board.draw();
      if (k < Q.length) setTimeout(grow, Math.max(28, 260 / Q.length));
      else { locked = false; board.pop(c); board.sparks(p.kit[c], 3, true); sound(() => SND.mew(c)); undo.push(before); persist(); check(); refresh(); }
    };
    grow();
  });

  /* ---------- the win ---------- */
  let winTimers = [], skipWin = null;
  function noSkip() { if (!skipWin) return; window.removeEventListener('pointerdown', skipWin, true); window.removeEventListener('keydown', skipWin, true); skipWin = null; }
  const later = (ms, f) => winTimers.push(setTimeout(f, ms));
  function win() {
    if (game.solved) return;
    locked = true; game.solved = true;
    const ms = Math.round(elapsed), prevBest = S.best[key], isBest = !prevBest || ms < prevBest;
    if (isBest) S.best[key] = ms;
    S.wins = (S.wins || 0) + 1;   // read by the Arcade page
    if (mode() === 'endless') S.endless[base()] = (S.endless[base()] || 0) + 1;
    if (mode() === 'levels') S.levels[S.settings.level] = Math.min(S.levels[S.settings.level] || 1e12, ms);
    if (mode() === 'daily') {
      const d = S.daily = S.daily || {}, t = today();
      if (d.last !== t) { d.streak = d.last === dayBefore(t) ? (d.streak || 0) + 1 : 1; d.last = t; }
      d.best = Math.min(d.best || 1e12, ms);
    }
    board.marks = null;
    persist(); refresh(); renderPickers();
    // the power switch flips on and the little power-on tune starts (sound.js, one eighth note = SND.BEAT s).
    // The glow runs along every trace in turn during the first two bars, the LEDs pop on with the third
    // bar (D1 on its downbeat, D2 two notes later), and the board flashes on the final chord.
    const order = [...Array(p.K).keys()].sort((a, b) => p.ball[a] - p.ball[b]);
    const card = () => showWin(ms, isBest, prevBest);
    const B = SND.BEAT * 1000, LEDS = 16 * B, CHORD = 20 * B;
    crew(false, true);
    sound(() => SND.win());
    if (TraceBoard.reduced) { board.powered = true; board.draw(); crew(true); later(300, card); return; }
    // a tap or key press anywhere skips the show: the board jumps to its powered state and the card shows
    skipWin = (e) => {
      e.stopPropagation();
      winTimers.forEach(clearTimeout); winTimers = []; noSkip();
      const box = $('frame').querySelector('.fizzbox'); if (box) box.textContent = '';
      board.power = null; board.fx = []; board.flashT = 0; board.powered = true; board.draw(); crew(true);
      // the click that follows the skip tap mustn't land on the card or its backdrop
      const eat = (c) => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener('click', eat, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', eat, true), 500);
      card();
    };
    window.addEventListener('pointerdown', skipWin, true);
    window.addEventListener('keydown', skipWin, true);
    const step = Math.min(200, (LEDS - 250 - 650) / Math.max(1, order.length - 1));
    later(250, () => {
      board.power = { t0: performance.now(), order, step };
      board.animate();
      order.forEach((c, k) => later(k * step + 650, () => board.sparks(p.kit[c], 2, true)));
    });
    [[300, 0.28, 30], [1200, 0.72, 34], [2100, 0.5, 40]].forEach(([t, at, n], k) => later(t, () => fizz(at, n, k === 2)));   // spark fireworks out of the battery
    later(LEDS, () => { board.power = null; board.powered = true; board.draw(); crew(true); });
    later(CHORD, () => { board.flashT = performance.now(); board.animate(); });
    later(CHORD + 1400, card);
  }
  // the parts along the top of the board: unlit until the power comes on (switchOnly: just the switch flips first)
  let crewOn = false, crewSw = false;
  function crew(on, switchOnly) {
    if (switchOnly) crewSw = true; else { crewOn = !!on; crewSw = !!on; }
    drawCrew();
  }
  function drawCrew() {
    const el = $('crew'), W = Math.round(el.clientWidth) || 300;
    el.innerHTML = Art.crewSVG(W, Math.round(el.clientHeight) || 84, crewOn, crewSw);
    el.classList.toggle('on', crewOn && !TraceBoard.reduced);
  }
  // fireworks: a spark shoots up out of B1 (the battery), arcs over the board and bursts there in a ring of
  // little flat sparks that fall away; everything stays inside the board frame (the .fizzbox clips it)
  const FIZZ = [Art.GOLD, Art.COPPER, Art.LIT, '#ff7f95', '#ffd24d', Art.CREAM];
  const STAR = 'M10 2Q11.4 8.6 18 10Q11.4 11.4 10 18Q8.6 11.4 2 10Q8.6 8.6 10 2Z';
  function fizzPiece(box, x, y, star, sz, fill) {
    const el = document.createElement('span');
    el.className = 'fizz';
    el.style.cssText = `left:${(x - sz / 2).toFixed(1)}px;top:${(y - sz / 2).toFixed(1)}px;width:${sz}px;height:${sz}px`;
    el.innerHTML = star ? `<svg viewBox="0 0 20 20" width="${sz}" height="${sz}" overflow="visible"><path d="${STAR}" fill="${fill}" stroke="${Art.OUT}" stroke-width="4" stroke-linejoin="round" paint-order="stroke" vector-effect="non-scaling-stroke"/></svg>`
      : `<svg viewBox="0 0 10 10" width="${sz}" height="${sz}"><circle cx="5" cy="5" r="5" fill="${fill}"/></svg>`;
    box.appendChild(el);
    return el;
  }
  // at: where across the board it bursts (0..1); n: how many pieces; big: the last, biggest volley
  function fizz(at, n, big) {
    const b = document.querySelector('#crew .part-battery'), fr = $('frame');
    if (!b) return;
    let box = fr.querySelector('.fizzbox');
    if (!box) { box = document.createElement('div'); box.className = 'fizzbox'; fr.appendChild(box); }
    const f = box.getBoundingClientRect(), r = b.getBoundingClientRect(), c = $('board').getBoundingClientRect();
    const x0 = r.left + r.width / 2 - f.left, y0 = r.top + r.height * 0.1 - f.top;
    const x1 = c.left - f.left + c.width * at, y1 = c.top - f.top + c.height * (big ? 0.4 : 0.32), U = c.width / 340;
    // the rocket: up out of the battery first, then over and down to the burst point
    const rk = fizzPiece(box, x0, y0, true, 16, Art.LIT), path = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10, cx = x0, cy = Math.max(8, y0 - 50);
      const px = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * cx + t * t * x1, py = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1;
      path.push({ transform: `translate(${(px - x0).toFixed(1)}px, ${(py - y0).toFixed(1)}px) rotate(${i * 36}deg)` });
    }
    rk.animate(path, { duration: 450, easing: 'ease-in' }).onfinish = () => rk.remove();
    later(450, () => {
      for (let k = 0; k < n; k++) {
        const star = k % 3 < 2, sz = star ? 14 + Math.random() * 8 : 10 + Math.random() * 3, fill = FIZZ[(Math.random() * FIZZ.length) | 0];
        const el = fizzPiece(box, x1, y1, star, sz, fill);
        // out in a ring, then gravity pulls the pieces down over the board
        const a = (k / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.25, R = (big ? 125 : 100) * U * (0.75 + Math.random() * 0.4), G = 160 * U, T = 1.1 + Math.random() * 0.3;
        const spin = (Math.random() - 0.5) * 540, frames = [];
        for (let i = 0; i <= 12; i++) {
          const t = (i / 12) * T, e = (1 - Math.exp(-4 * t)) / (1 - Math.exp(-4 * T));   // fast out, then slowing as it drifts
          frames.push({ transform: `translate(${(Math.cos(a) * R * e).toFixed(1)}px, ${(Math.sin(a) * R * e + G * t * t / 2).toFixed(1)}px) rotate(${(spin * t).toFixed(0)}deg) scale(${i ? 1 : 0.3})`, opacity: i < 8 ? 1 : (12 - i) / 4 });
        }
        el.animate(frames, { duration: T * 1000, easing: 'linear' }).onfinish = () => el.remove();
      }
    });
  }
  function showWin(ms, isBest, prevBest) {
    $('winArt').innerHTML = ['led', 'battery', 'chip', 'resistor', 'led'].map((k, i) => Art.FRIENDS[k]({ on: true, color: i ? '#ffd24d' : '#ff7f95' })).join('');
    const where = mode() === 'levels' ? `Level ${S.settings.level + 1} · ` : mode() === 'daily' ? 'Daily puzzle · ' : '';
    $('winInfo').textContent = `${where}${p.n}×${p.n}${mode() === 'endless' ? ' · ' + DIFF_NAME[S.settings.diff] + ' · Endless ' + S.endless[base()] : ''} · ${fmt(ms)}${hints ? ' · ' + hints + (hints === 1 ? ' hint' : ' hints') : ''}`;
    $('winBest').innerHTML = isBest ? HOUSE_ICONS.svg('star') + (prevBest ? ' New best time!' : ' Your first time on this one!') : 'Best ' + fmt(prevBest);
    $('winNext').textContent = mode() === 'levels' ? (S.settings.level < LEVELS.length - 1 ? 'Next level' : 'Play again') : mode() === 'daily' ? 'Try Endless' : 'Next puzzle';
    noSkip();
    $('win').hidden = false;
    $('winNext').focus();
  }
  function closeWin() { winTimers.forEach(clearTimeout); winTimers = []; noSkip(); $('win').hidden = true; if (board && board.power) { board.power = null; board.powered = !!(game && game.solved); board.draw(); if (game && game.solved) crew(true); } }
  $('winAdmire').addEventListener('click', closeWin);
  $('winNext').addEventListener('click', () => {
    closeWin();
    if (mode() === 'daily') { S.settings.mode = 'endless'; start(false); }
    else $('newBtn').click();
  });
  $('win').addEventListener('click', (e) => { if (e.target.id === 'win') closeWin(); });

  /* ---------- settings, sound, help ---------- */
  function openSettings() { $('optMarks').checked = S.settings.marks; $('optSound').checked = S.settings.sound; $('settings').hidden = false; $('setClose').focus(); }
  function closeSettings() { $('settings').hidden = true; lastTick = performance.now(); }
  $('setBtn').addEventListener('click', openSettings);
  $('setClose').addEventListener('click', closeSettings);
  $('settings').addEventListener('click', (e) => { if (e.target.id === 'settings') closeSettings(); });
  $('optMarks').addEventListener('change', (e) => { S.settings.marks = e.target.checked; save(); check(false); });
  $('optSound').addEventListener('change', (e) => setSound(e.target.checked));
  function setSound(on) { S.settings.sound = on; SND.set(on); save(); soundIcon(); if (on) { SND.unlock(); SND.hello(); } }
  $('soundBtn').addEventListener('click', () => setSound(!S.settings.sound));
  const openHow = () => HowTo.open(() => { S.settings.seenHow = true; save(); lastTick = performance.now(); cv.focus({ preventScroll: true }); });
  $('helpBtn').addEventListener('click', openHow);
  $('setHow').addEventListener('click', () => { closeSettings(); openHow(); });

  $('gameName').textContent = NAME;
  $('orn').innerHTML = Art.FRIENDS.led({ on: true, color: '#ff7f95' });
  start(false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  if (!S.settings.seenHow) openHow();
  window.circuitTrace = { get p() { return p; }, get board() { return board; }, get game() { return game; }, start, S };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());
