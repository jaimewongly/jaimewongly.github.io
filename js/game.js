/* Snowfall Stars: the game. */
(() => {
  const $ = (id) => document.getElementById(id);
  const SIZES = [5, 6, 8, 10], DIFFS = ['easy', 'medium', 'hard'];
  const DIFF_NAME = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  const KEY = 'snowfall-stars.v1';
  const LONG_MS = 420;
  const reduced = StarBoard.reduced;
  const DAILY = { n: 8, diff: 'medium' };          // today's window: one new 8×8 Medium for everyone each day

  /* ---------- saved data ----------
     settings: size, diff, mode ('windows' | 'endless' | 'daily'), marks, sound, seenHow
     games:  'size-diff#idx' (a window) or 'daily#YYYY-MM-DD' -> { m: marks string, ms, solved }   (the Arcade reads these)
     cur:    'size-diff' -> the window you're on     solved: 'size-diff' -> [idx, ...]
     best:   'size-diff', 'endless-size-diff' or 'daily' -> fastest ms   dailyDone: date -> ms   daily: { date, str } (today's puzzle)  wins
     endless: 'size-diff' -> the Endless window you're on (puzzle string)   endlessNext: 'size-diff' -> one made ahead
     endlessDone: 'size-diff' -> how many Endless windows solved; its marks are in games['endless#size-diff'] */
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.settings = Object.assign({ size: 5, diff: 'easy', mode: 'windows', marks: true, sound: true, seenHow: false }, S.settings);
  if (!['windows', 'endless', 'daily'].includes(S.settings.mode)) S.settings.mode = 'windows';
  for (const k of ['best', 'games', 'cur', 'solved', 'dailyDone', 'endless', 'endlessNext', 'endlessDone']) if (!S[k] || typeof S[k] !== 'object') S[k] = {};
  S.wins = S.wins || 0;
  // from the first version: one random board per size, kept as { idx, m, ms, solved } under 'size-diff'
  for (const k of Object.keys(S.games)) {
    const g = S.games[k];
    if (k.includes('#') || !g || g.idx == null) continue;
    S.games[k + '#' + g.idx] = { m: g.m || '', ms: g.ms || 0, solved: !!g.solved };
    if (g.solved) (S.solved[k] = S.solved[k] || []).push(g.idx); else S.cur[k] = g.idx;
    delete S.games[k];
  }
  delete S.played;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  SND.set(S.settings.sound);

  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dayNum = (ds) => { const [y, m, d] = ds.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const isDaily = () => S.settings.mode === 'daily';
  const isEndless = () => S.settings.mode === 'endless';
  const sizeDiff = () => S.settings.size + '-' + S.settings.diff;
  const COUNT = (k) => PUZZLES[k].length;
  const solvedList = (k) => (S.solved[k] = S.solved[k] || []);
  function streak() {
    let d = dayNum(today()), n = 0;
    const has = (x) => Object.keys(S.dailyDone).some((ds) => dayNum(ds) === x);
    if (!has(d)) d--;
    while (has(d)) { n++; d--; }
    return n;
  }

  /* ---------- current game ---------- */
  let key, gkey, idx, game, p, sol, board, undo = [], locked = false;
  let elapsed = 0, lastTick = 0;

  function firstUnsolved(k, after = -1) {
    const done = solvedList(k), N = COUNT(k);
    for (let j = 1; j <= N; j++) { const i = (after + j) % N; if (!done.includes(i)) return i; }
    return (after + 1) % N;
  }

  // today's puzzle is made on this device from the date, so everyone gets the same one; it's kept for the day
  function dailyStr() {
    const d = today();
    if (S.daily && S.daily.date === d) return S.daily.str;
    let seed = 700000 + dayNum(d) * 13, g = null;
    while (!g) g = StarEngine.generate(DAILY.n, DAILY.diff, seed++);
    S.daily = { date: d, str: g.str };
    save();
    return g.str;
  }

  /* ---------- Endless: fresh windows from a Web Worker (big boards can take a few seconds),
     always one made ahead for each size and difficulty, kept so it's ready next visit too ---------- */
  let worker = null, wid = 0, making = null;
  const wanted = {}, asked = {};
  function maker() {
    if (worker === null) {
      try { worker = new Worker('js/worker.js?v=1'); worker.onmessage = (e) => made(wanted[e.data.id], e.data.str); }
      catch (e) { worker = false; }   // no workers (opened from a file): make them here instead
    }
    return worker;
  }
  function ask(sd) {
    if (S.endlessNext[sd] || asked[sd]) return;
    asked[sd] = true;
    const [n, diff] = sd.split('-'), seed = (Math.random() * 4294967296) >>> 0, w = maker();
    if (w) { wanted[++wid] = sd; w.postMessage({ id: wid, n: +n, diff, seed }); }
    else setTimeout(() => {
      for (let s = seed; ; s = (s + 7919) >>> 0) { const g = StarEngine.generate(+n, diff, s); if (g && StarEngine.countSolutions(StarEngine.parse(g.str), 2) === 1) { made(sd, g.str); return; } }
    }, 30);
  }
  function made(sd, str) {
    asked[sd] = false; S.endlessNext[sd] = str; save();
    if (making === sd) { making = null; if (isEndless() && sizeDiff() === sd) start({ newPuzzle: true }); }
  }

  function start(opt = {}) {
    closeWin(true);
    if (isEndless()) {
      const sd = sizeDiff();
      if (opt.newPuzzle || !S.endless[sd]) {
        if (!S.endlessNext[sd]) {
          // making one takes a moment: hide the old board (so it can't be played by mistake) and say so
          making = sd; ask(sd); locked = true;
          renderPickers();
          $('levelbar').innerHTML = '<span class="solved">Making a new window…</span>';
          $('newBtn').disabled = true; $('wrap').style.visibility = 'hidden';
          return;
        }
        S.endless[sd] = S.endlessNext[sd]; delete S.endlessNext[sd];
        S.games['endless#' + sd] = { m: '', ms: 0, solved: false };
      }
      making = null; $('newBtn').disabled = false; $('wrap').style.visibility = '';
      key = 'endless-' + sd; idx = 0; gkey = 'endless#' + sd;
      p = StarEngine.parse(S.endless[sd]);
      ask(sd);   // have the next one ready
    } else if (isDaily()) {
      if (!(S.daily && S.daily.date === today())) {
        // making a window takes a moment: say so, then build it after this paint
        $('levelbar').innerHTML = '<span class="solved">Making today’s window…</span>';
        setTimeout(() => { dailyStr(); start(opt); }, 30);
        return;
      }
      key = 'daily'; idx = 0; gkey = 'daily#' + today();
      p = StarEngine.parse(dailyStr());
    } else {
      making = null; $('newBtn').disabled = false; $('wrap').style.visibility = '';
      key = S.settings.size + '-' + S.settings.diff;
      idx = opt.idx != null ? opt.idx : S.cur[key] != null && PUZZLES[key][S.cur[key]] ? S.cur[key] : firstUnsolved(key);
      S.cur[key] = idx; gkey = key + '#' + idx;
      p = StarEngine.parse(PUZZLES[key][idx]);
    }
    if (opt.fresh || !S.games[gkey]) S.games[gkey] = { m: '', ms: 0, solved: false };
    game = S.games[gkey];
    sol = null;
    undo = []; locked = !!game.solved; tipMsg = null;
    elapsed = game.ms || 0;
    const px = layout();
    board = new StarBoard($('board'), p, { marks: S.settings.marks, px });
    if (game.m && game.m.length === p.N) for (let i = 0; i < p.N; i++) { board.stars[i] = game.m[i] === '1' ? 1 : 0; board.dots[i] = game.m[i] === '2' ? 1 : 0; }
    if (game.solved) { board.joy = true; board.update({ instant: true }); board.setGlow(true, { instant: true }); }
    else board.update({ instant: true });
    $('fx').innerHTML = ''; $('snow').innerHTML = ''; $('bursts').innerHTML = ''; hideToast();
    $('logo').innerHTML = Art.pom('idle');
    cursor = null; board.setCursor(null);
    $('rule').innerHTML = (p.k === 2 ? '<b>Two</b> stars' : '<b>One</b> star') + ' in every row, column and patch. Stars never touch.';
    renderPickers(); refresh(); save();
  }

  function persist() {
    if (!game) return;
    let m = '';
    for (let i = 0; i < p.N; i++) m += board.stars[i] ? '1' : board.dots[i] ? '2' : '0';
    game.m = m; game.ms = Math.round(elapsed);
    save();
  }

  /* ---------- layout ---------- */
  function layout() {
    const vw = Math.min(document.documentElement.clientWidth, 640) - 16;
    const top = $('wrap').getBoundingClientRect().top + window.scrollY;
    const room = window.innerHeight - top - 118;   // leave room for the buttons below
    const bw = Math.max(260, Math.min(600, vw, Math.max(room, Math.min(vw, 340))));
    document.documentElement.style.setProperty('--bw', Math.floor(bw) + 'px');
    return bw / (p.n + StarBoard.PADL + StarBoard.PADR);
  }
  let rsz;
  window.addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => { if (board) board.setPx(layout()); }, 120); });

  /* ---------- picker: mode cards, labelled size and difficulty, which window ---------- */
  function renderPickers() {
    const m = S.settings.mode, doneToday = !!S.dailyDone[today()];
    $('modes').innerHTML = [['windows', HOUSE_ICONS.svg('snowflake') + ' Windows', '30 per size, in order'], ['endless', HOUSE_ICONS.svg('endless') + ' Endless', 'New every time'], ['daily', HOUSE_ICONS.svg('daily') + ' Daily', doneToday ? 'Done today ' + HOUSE_ICONS.svg('check') : 'A new one each day']]
      .map(([v, nm, ds]) => `<button class="pm-card${m === v ? ' on' : ''}" role="radio" aria-checked="${m === v}" data-mode="${v}"><span class="nm">${nm}</span><span class="ds">${ds}</span></button>`).join('');
    $('sizeRow').hidden = $('diffRow').hidden = isDaily();
    $('sizes').innerHTML = SIZES.map((s) => `<button data-size="${s}" aria-pressed="${s === S.settings.size}">${s}×${s}</button>`).join('');
    $('diffs').innerHTML = DIFFS.map((d) => `<button data-diff="${d}" aria-pressed="${d === S.settings.diff}">${DIFF_NAME[d]}</button>`).join('');
    if (isDaily()) {
      const st = streak();
      $('levelbar').innerHTML = `<span>Today’s window · ${DAILY.n}×${DAILY.n} ${DIFF_NAME[DAILY.diff]}</span>` + (st ? `<span class="solved">· ${st}-day streak</span>` : '');
    } else if (isEndless()) {
      const done = S.endlessDone[sizeDiff()] || 0;
      $('levelbar').innerHTML = `<span>Endless · ${S.settings.size}×${S.settings.size} ${DIFF_NAME[S.settings.diff]}</span>` + (done ? `<span class="solved">· ${done} solved</span>` : '');
    } else {
      const nDone = solvedList(key).length, won = solvedList(key).includes(idx);
      $('levelbar').innerHTML = `<button id="prevWin" aria-label="Previous window">‹</button><span>Window ${idx + 1} of ${COUNT(key)}${won ? ' <span class="won">' + HOUSE_ICONS.svg('check') + '</span>' : ''}</span>` +
        `<button id="nextWin" aria-label="Next window number">›</button><span class="solved">${nDone} solved</span>`;
    }
    $('newBtn').textContent = isDaily() ? 'Play windows' : isEndless() ? 'New window' : 'Next window';
    $('winNext').textContent = isDaily() ? 'Play windows' : isEndless() ? 'New window' : 'Next window';
  }
  const switchTo = (f) => { persist(); f(); start(); };
  $('modes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.dataset.mode === S.settings.mode) return; switchTo(() => (S.settings.mode = b.dataset.mode)); });
  $('sizes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; switchTo(() => (S.settings.size = +b.dataset.size)); });
  $('diffs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; switchTo(() => (S.settings.diff = b.dataset.diff)); });
  $('levelbar').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || isDaily() || isEndless()) return;
    const N = COUNT(key), to = (idx + (b.id === 'prevWin' ? N - 1 : 1)) % N;
    persist(); start({ idx: to });
  });
  function nextWindow() {
    persist();
    if (isDaily()) { S.settings.mode = 'windows'; start(); return; }
    if (isEndless()) { if (!making) start({ newPuzzle: true }); return; }
    start({ idx: firstUnsolved(key, idx) });
  }

  const fmt = (ms) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function refresh() {
    const r = board.res, togo = p.n * p.k - r.placed;
    $('timer').textContent = fmt(elapsed);
    $('best').textContent = S.best[key] ? 'Best ' + fmt(S.best[key]) : '';
    $('left').textContent = game.solved ? 'Window aglow!' : togo > 0 ? `${togo} star${togo === 1 ? '' : 's'} to go` : togo === 0 ? 'Not quite right yet' : `${-togo} too many`;
    $('undoBtn').disabled = locked || !undo.length;
    $('restartBtn').textContent = game.solved ? 'Play again' : 'Restart';
    $('restartBtn').disabled = winRunning;
    $('hintBtn').disabled = locked;
    soundIcon();
    tipLine();
  }
  function soundIcon() {
    const on = S.settings.sound, b = $('soundBtn');
    b.setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>${on
      ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
      : '<path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
  }

  /* ---------- the hint line under the board ----------
     It explains a clash as soon as one shows (when "Show mistakes" is on), shows what the Hint button found,
     and otherwise gives the controls; after your first win it turns into little rotating tips. */
  const TIPS = [
    'Tip: tiny patches are the best place to start.',
    'Tip: the 8 squares around a star can never hold another star, so dot them.',
    'Tip: if a patch fits inside one row, that row’s star has to be in that patch.',
    'Tip: two patches squeezed into the same two rows use up both of those rows.',
    'Tip: stuck? Tap Hint and Snowball will point the way.',
    'Tip: Undo (or Ctrl+Z) takes back any move, even a whole dotted drag.',
  ];
  const CONTROLS = 'Tap for a star · long-press or right-click for a “no star” dot';
  let tipMsg = null, tipMsgT = null, tipK = 0;
  const unitName = (u) => (u < p.n ? 'row' : u < 2 * p.n ? 'column' : 'patch');
  const each = p => (p.k === 2 ? 'two' : 'one');
  function clash(r) {
    if (r.touch.some(Boolean)) return 'Two stars are touching. Stars can’t touch, not even at the corners.';
    const u = r.overU.findIndex(Boolean);
    if (u >= 0) return `A ${unitName(u)} has too many stars: it only takes ${each(p)}.`;
    if (r.noRoom.length) return `The patch with the ? has no room left for its star${p.k === 2 ? 's' : ''}. Try moving a nearby star or dot.`;
    return null;
  }
  function tipLine() {
    const t = $('tip'), r = board.res;
    let text, cls = '';
    if (tipMsg) { text = tipMsg; cls = 'help'; }
    else if (S.settings.marks && !game.solved && clash(r)) { text = clash(r); cls = 'warn'; }
    else text = S.wins > 0 ? TIPS[tipK % TIPS.length] : CONTROLS;
    if (t.dataset.t !== text) { t.dataset.t = text; t.textContent = text; if (cls === 'help') t.insertAdjacentHTML('afterbegin', HOUSE_ICONS.svg('hint') + ' '); }
    t.className = 'hint tip' + (cls ? ' ' + cls : '');
  }
  setInterval(() => { if (S.wins > 0 && !tipMsg && document.visibilityState === 'visible') { tipK++; if (board) tipLine(); } }, 9000);
  function say(msg) {
    tipMsg = msg; clearTimeout(tipMsgT);
    tipMsgT = setTimeout(() => { tipMsg = null; tipLine(); }, 6500);
    tipLine();
  }

  let toastT = null;
  function toast(html) {
    const t = $('toast'); t.innerHTML = html; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(hideToast, 7000);
  }
  function hideToast() { clearTimeout(toastT); $('toast').hidden = true; }
  /* Double Bubble's hintTap: once per visit to the page, if sound is asleep and this wasn't a tap */
  let hinted = false;
  function soundHint() {
    if (hinted || !S.settings.sound) return;
    hinted = true;
    toast(HOUSE_ICONS.svg('sound') + ' Tap anywhere to bring the sound back');
    clearTimeout(toastT); toastT = setTimeout(hideToast, 2600);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) hinted = false; });
  $('toast').addEventListener('click', hideToast);

  /* ---------- the Hint button ----------
     First it points at anything that can't be right (a clash, then a star or dot that doesn't fit the answer),
     and only when the board is all good does Snowball place one star: the one in the tightest row, column or patch. */
  function solution() {
    if (!sol) { const st = StarEngine.solve(p).st; sol = Array.from(st, (v) => v === StarEngine.STAR); }
    return sol;
  }
  function hint() {
    if (locked) return;
    SND.unlock();
    const r = board.res, n = p.n, s = board.stars;
    for (let i = 0; i < p.N; i++) if (s[i] && r.touch[i]) {
      const j = p.nb[i].find((x) => s[x]);
      board.flash([i, j]); say('These two stars are touching. Stars can’t touch, not even at the corners.'); return;
    }
    const u = r.overU.findIndex(Boolean);
    if (u >= 0) {
      board.flash(p.units[u].filter((i) => s[i])); say(`This ${unitName(u)} has too many stars. It only takes ${each(p)}.`); return;
    }
    if (r.noRoom.length) {
      const g = r.noRoom[0];
      board.flash(p.units[2 * n + g]); say(`This patch has no room left for its star${p.k === 2 ? 's' : ''}. Move a star or dot next to it.`); return;
    }
    const want = solution();
    const wrongStar = [...Array(p.N).keys()].find((i) => s[i] && !want[i]);
    if (wrongStar != null) { board.flash([wrongStar]); say('This star doesn’t fit the answer. Try moving it.'); return; }
    const wrongDot = [...Array(p.N).keys()].find((i) => board.dots[i] && want[i]);
    if (wrongDot != null) { board.flash([wrongDot]); say('This dot is covering a spot that needs a star.'); return; }
    // place one: the missing star whose row, column or patch has the fewest open squares left
    const open = (i) => !s[i] && !board.dots[i] && !p.nb[i].some((x) => s[x]);
    let pick = -1, bestN = 1e9, bestU = 0;
    for (let i = 0; i < p.N; i++) {
      if (!want[i] || s[i]) continue;
      for (const uu of p.cu[i]) {
        const left = p.units[uu].filter(open).length;
        if (left < bestN) { bestN = left; pick = i; bestU = uu; }
      }
    }
    if (pick < 0) return;
    commit([[pick, stateOf(pick), 1]], { sound: () => SND.press() });
    if (!game.solved) { board.flash([pick]); say(`Snowball placed a star: its ${unitName(bestU)} had the fewest open squares left.`); }
  }
  $('hintBtn').addEventListener('click', hint);

  /* ---------- timer ---------- */
  const running = () => !locked && !game.solved && !document.hidden && $('how').hidden && $('settings').hidden;
  setInterval(() => {
    const now = performance.now();
    if (game && running() && lastTick) elapsed += now - lastTick;
    lastTick = now;
    if (game) $('timer').textContent = fmt(elapsed);
  }, 250);
  setInterval(() => { if (game && running()) persist(); }, 4000);
  document.addEventListener('visibilitychange', () => { lastTick = performance.now(); if (document.hidden && game) persist(); });

  /* ---------- moves ---------- */
  const stateOf = (i) => (board.stars[i] ? 1 : board.dots[i] ? 2 : 0);
  function setState(i, v) { board.stars[i] = v === 1 ? 1 : 0; board.dots[i] = v === 2 ? 1 : 0; }
  const score = (r) => ({ bad: r.nBad + r.overU.filter(Boolean).length, full: r.full.filter(Boolean).length });

  /* apply a list of [i, before, after]; feedback sounds; win check */
  function commit(changes, opt = {}) {
    if (!changes.length) return;
    const before = score(board.res);
    for (const [i, , a] of changes) setState(i, a);
    const r = board.update();
    if (!opt.undoing) undo.push(changes);
    const after = score(r);
    if (opt.sound) opt.sound();
    if (S.settings.marks && !opt.undoing) {
      if (after.bad > before.bad) setTimeout(() => SND.boop(), 90);
      else if (after.full > before.full) setTimeout(() => SND.chime(), 70);
    }
    persist(); refresh();
    if (r.done) win();
  }

  function toggleStar(i) {
    if (locked) return;
    const b = stateOf(i), a = b === 1 ? 0 : 1;
    commit([[i, b, a]], { sound: () => (a === 1 ? SND.press() : SND.peel()) });
  }
  function toggleDot(i) {
    if (locked) return;
    const b = stateOf(i), a = b === 2 ? 0 : 2;
    commit([[i, b, a]], { sound: () => SND.tick() });
  }

  $('undoBtn').addEventListener('click', () => {
    if (locked || !undo.length) return;
    const ch = undo.pop();
    commit(ch.map(([i, b, a]) => [i, a, b]).reverse(), { undoing: true, sound: () => SND.tick() });
  });
  $('restartBtn').addEventListener('click', () => {
    if (winRunning) return;
    if (game.solved) { start({ idx, fresh: true }); return; }   // "Play again" on a finished window (in Endless, the same one again)
    const ch = [];
    for (let i = 0; i < p.N; i++) if (stateOf(i)) ch.push([i, stateOf(i), 0]);
    if (ch.length) commit(ch, { sound: () => SND.peel() });
    hideToast();
  });
  $('newBtn').addEventListener('click', nextWindow);

  /* ---------- pointer input ----------
     Tap: star. Long-press (touch or mouse): dot, then drag to dot more squares.
     Right-click: handled only by "contextmenu", so it toggles exactly once. */
  let press = null, lastPointer = 'mouse';
  const svg = $('board');
  svg.addEventListener('pointerdown', (e) => {
    lastPointer = e.pointerType;
    if (e.button !== 0 || !e.isPrimary || locked) return;
    const i = board.cellAt(e.clientX, e.clientY);
    if (i < 0) return;
    e.preventDefault();
    try { svg.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
    press = { i, id: e.pointerId, x: e.clientX, y: e.clientY, long: false, cancelled: false, mode: 0, batch: [], seen: new Set([i]) };
    press.timer = setTimeout(() => {
      if (!press || press.cancelled) return;
      press.long = true;
      if (board.stars[press.i]) { press.cancelled = true; return; }   // long-press on a star does nothing
      press.mode = board.dots[press.i] ? 0 : 2;
      dotPaint(press.i);
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) { /* fine */ }
    }, LONG_MS);
  });
  function dotPaint(i) {
    const b = stateOf(i);
    if (b === 1 || b === press.mode) return;
    setState(i, press.mode); press.batch.push([i, b, press.mode]);
    board.update();
    // a long-press isn't a "tap" to the browser, so it can't wake sleeping sound: say how
    if (SND.asleep()) soundHint(); else SND.tick();
  }
  svg.addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.id) return;
    const i = board.cellAt(e.clientX, e.clientY);
    if (press.long) {
      if (i >= 0 && !press.seen.has(i)) { press.seen.add(i); dotPaint(i); }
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
    if (!cancel && !pr.cancelled) toggleStar(pr.i);
  }
  svg.addEventListener('pointerup', (e) => endPress(e, false));
  svg.addEventListener('pointercancel', (e) => endPress(e, true));
  svg.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    // a touch long-press also fires contextmenu on some phones: the long-press already made the dot
    if (lastPointer === 'touch' || lastPointer === 'pen' || press) return;
    const i = board.cellAt(e.clientX, e.clientY);
    if (i >= 0) { SND.unlock(); toggleDot(i); }
  });

  /* ---------- keyboard ---------- */
  let cursor = null;
  svg.addEventListener('focus', () => { if (cursor == null) cursor = 0; board.setCursor(cursor); });
  svg.addEventListener('blur', () => board.setCursor(null));
  svg.addEventListener('pointerdown', () => { cursor = null; setTimeout(() => board.setCursor(null)); });
  svg.addEventListener('keydown', (e) => {
    const n = p.n;
    if (cursor == null) cursor = 0;
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (mv) {
      e.preventDefault();
      const r = Math.min(n - 1, Math.max(0, ((cursor / n) | 0) + mv[0])), c = Math.min(n - 1, Math.max(0, (cursor % n) + mv[1]));
      cursor = r * n + c; board.setCursor(cursor); return;
    }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); SND.unlock(); toggleStar(cursor); }
    else if (e.key === 'd' || e.key === 'D' || e.key === '.' || e.key === 'x') { e.preventDefault(); SND.unlock(); toggleDot(cursor); }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && $('how').hidden) { e.preventDefault(); $('undoBtn').click(); }
    if (e.key === 'Escape') { if (!$('settings').hidden) closeSettings(); else if (!$('win').hidden) closeWin(); }
  });

  /* ---------- the win ----------
     The stars hop, the window glows patch by patch, snow falls and Snowball pops up: about 2 seconds in all,
     then the card. A tap (or key) anywhere skips straight to the end. */
  let winTimers = [], winRunning = false, winSkip = null;
  const later = (ms, f) => winTimers.push(setTimeout(f, ms));
  function win() {
    if (game.solved) return;
    locked = true; game.solved = true; hideToast(); tipMsg = null;
    const ms = Math.round(elapsed), prevBest = S.best[key], isBest = !prevBest || ms < prevBest;
    if (isBest) S.best[key] = ms;
    S.wins = (S.wins || 0) + 1;   // read by the Arcade page
    if (isDaily()) S.dailyDone[today()] = Math.min(ms, S.dailyDone[today()] || Infinity);
    else if (isEndless()) S.endlessDone[sizeDiff()] = (S.endlessDone[sizeDiff()] || 0) + 1;
    else if (!solvedList(key).includes(idx)) solvedList(key).push(idx);
    persist(); renderPickers(); refresh();
    const card = () => { winRunning = false; winSkip = null; refresh(); showWin(ms, isBest, prevBest); };
    board.joy = true;
    let glowOn = false, pomOn = false;
    const glow = (instant) => { if (glowOn) return; glowOn = true; board.setGlow(true, instant ? { instant: true } : { step: GSTEP }); if (!instant) SND.glow(); if (!reduced) snowfall(); };
    const pom = () => { if (pomOn) return; pomOn = true; showPom(); SND.cheer(); };
    if (reduced) { board.update({ instant: true }); glow(true); later(400, card); return; }
    winRunning = true; refresh();
    // each star smiles and hops, one after another, in reading order
    const stars = []; for (let i = 0; i < p.N; i++) if (board.stars[i]) stars.push(i);
    const STEP = Math.min(90, 600 / stars.length);
    const joyStar = (i) => { const g = board.cellEl[i]; g._st = 'joy'; g.classList.remove('oops'); g.innerHTML = `<g class="inner">${Art.star('joy', { sw: board.sw })}</g>`; return g; };
    stars.forEach((i, k) => later(80 + k * STEP, () => {
      const g = joyStar(i);
      g.classList.remove('hop'); g.getBoundingClientRect(); g.classList.add('hop');
      SND.hop(k);
    }));
    // then the window lights up warm, patch by patch, snow starts to fall and Snowball pops up to cheer
    const t1 = 80 + stars.length * STEP + 150, GSTEP = Math.min(70, 600 / p.n);
    later(t1, () => glow(false));
    later(t1 + p.n * GSTEP + 50, pom);
    // then the stars shoot up off the window one after another and burst into snowflakes and little stars;
    // the card waits for the last burst
    const flyers = stars.length <= 8 ? stars : Array.from({ length: 8 }, (_, k) => stars[Math.round(k * (stars.length - 1) / 7)]);
    const t2 = t1 + p.n * GSTEP + 150, LSTEP = Math.min(170, 1000 / flyers.length);
    flyers.forEach((i, k) => later(t2 + k * LSTEP, () => launch(i, k)));
    later(t2 + (flyers.length - 1) * LSTEP + RISE + 420, card);
    winSkip = () => {
      winTimers.forEach(clearTimeout); winTimers = [];
      endBursts();
      stars.forEach(joyStar);
      if (glowOn) board.setGlow(true, { instant: true, force: true }); else glow(true);
      if (!pomOn) { pomOn = true; showPom(); }
      card();
    };
  }
  // tap or press anywhere during the celebration to skip ahead to the card
  const skip = (e) => { if (winSkip && $('win').hidden) { e.preventDefault(); e.stopPropagation(); winSkip(); } };
  document.addEventListener('pointerdown', skip, true);
  document.addEventListener('keydown', skip, true);

  /* a star rockets up off the board (its square stays empty while it flies), bursts into snowflakes and
     little stars, then pops back into its square */
  const RISE = 620;
  function launch(i, k) {
    const g = board.cellEl[i], c = board.centre(i), b = $('board').getBoundingClientRect(), box = $('bursts');
    const W = window.innerWidth, cell = c.cell, sx = b.left + c.x, sy = b.top + c.y;
    // burst points spread across the top of the window and the sky above it, alternating sides
    const side = k % 2 ? 1 : -1, ax = Math.max(b.left + b.width * 0.14, Math.min(b.right - b.width * 0.14, sx + side * b.width * (0.08 + Math.random() * 0.22)));
    const ay = Math.max(46, b.top - b.height * (0.05 + Math.random() * 0.28)) + (k % 3) * b.height * 0.04;
    const rocket = document.createElement('i'), size = cell * 1.05;
    Object.assign(rocket.style, { left: sx - size / 2 + 'px', top: sy - size / 2 + 'px', width: size + 'px', height: size + 'px' });
    rocket.innerHTML = `<svg viewBox="-0.5 -0.5 1 1">${Art.star('joy', { sw: Math.max(0.045, 1.7 / size) })}</svg>`;
    box.appendChild(rocket);
    g.style.opacity = 0;
    const dx = ax - sx, dy = ay - sy, spin = side * (200 + Math.random() * 160);
    rocket.animate([
      { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
      { transform: `translate(${(dx * 0.1).toFixed(1)}px, ${(cell * 0.25).toFixed(1)}px) scale(.88, 1.1) rotate(0deg)`, offset: 0.12 },
      { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.6) rotate(${spin.toFixed(0)}deg)`, offset: 0.92 },
      { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(0) rotate(${(spin + 40).toFixed(0)}deg)` },
    ], { duration: RISE + 60, easing: 'cubic-bezier(.3, .1, .35, 1)', fill: 'forwards' }).onfinish = () => rocket.remove();
    // a little trail of sparkles behind it
    for (let j = 0; j < 5; j++) {
      const t = document.createElement('i'), ts = cell * (0.42 - j * 0.05);
      Object.assign(t.style, { left: sx - ts / 2 + 'px', top: sy - ts / 2 + 'px', width: ts + 'px', height: ts + 'px' });
      t.innerHTML = `<svg viewBox="-0.5 -0.5 1 1">${Art.sparkle(0, 0, 0.45, j % 2 ? '#fff' : '#ffe49a')}</svg>`;
      box.appendChild(t);
      t.animate([{ transform: 'translate(0, 0)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(${(dx * 0.85).toFixed(1)}px, ${(dy * 0.85).toFixed(1)}px)`, opacity: 0 }],
        { duration: RISE, delay: 50 + j * 45, easing: 'cubic-bezier(.3, .1, .35, 1)', fill: 'both' }).onfinish = () => t.remove();
    }
    later(RISE - 40, () => { burst(ax, ay, b.width, k); SND.hop(k + 3); });
    // the star drops back into its square once its burst has opened
    later(RISE + 380, () => { g.style.opacity = ''; joyStarBack(g); });
  }
  function joyStarBack(g) { g.classList.remove('pop'); g.getBoundingClientRect(); g.classList.add('pop'); }
  const BURST_COLS = ['#ffe49a', '#a6d4f4', '#ff9fb4', '#fff6d6', '#cbeee0', '#e4d8f6'];
  function burst(x, y, bw, k) {
    const box = $('bursts'), N = window.innerWidth < 500 ? 22 : 28, R = Math.max(110, Math.min(200, bw * 0.4));
    const flash = document.createElement('i'), fs = R * 0.7;
    Object.assign(flash.style, { left: x - fs / 2 + 'px', top: y - fs / 2 + 'px', width: fs + 'px', height: fs + 'px' });
    flash.innerHTML = `<svg viewBox="-0.5 -0.5 1 1">${Art.sparkle(0, 0, 0.5, '#fff')}${Art.sparkle(0, 0, 0.3, '#ffe49a')}</svg>`;
    box.appendChild(flash);
    flash.animate([{ transform: 'scale(.2) rotate(0deg)', opacity: 1 }, { transform: 'scale(1.1) rotate(45deg)', opacity: 1, offset: 0.35 }, { transform: 'scale(.4) rotate(90deg)', opacity: 0 }],
      { duration: 520, easing: 'ease-out', fill: 'forwards' }).onfinish = () => flash.remove();
    for (let j = 0; j < N; j++) {
      const d = document.createElement('i'), flake = j % 2 === 0, s = (flake ? 20 : 18) + Math.random() * 10;
      Object.assign(d.style, { left: x - s / 2 + 'px', top: y - s / 2 + 'px', width: s + 'px', height: s + 'px' });
      const col = BURST_COLS[(j + k) % BURST_COLS.length];
      d.innerHTML = `<svg viewBox="-0.5 -0.5 1 1">${flake ? Art.snowflake(0.42, '#fff', 0.15, '#7a4e32')
        : `<path d="${Art.puffyPath(0.42)}" fill="${col}" stroke="#7a4e32" stroke-width="${(2 / s).toFixed(3)}" stroke-linejoin="round"/>`}</svg>`;
      box.appendChild(d);
      const a = (j / N) * Math.PI * 2 + Math.random() * 0.3, r = R * (0.7 + Math.random() * 0.45), ex = Math.cos(a) * r, ey = Math.sin(a) * r;
      const fall = 40 + Math.random() * 50, spin = (Math.random() * 2 - 1) * 300;
      d.animate([
        { transform: 'translate(0, 0) scale(.3) rotate(0deg)', opacity: 1 },
        { transform: `translate(${(ex * 0.8).toFixed(1)}px, ${(ey * 0.8).toFixed(1)}px) scale(1.15) rotate(${(spin * 0.4).toFixed(0)}deg)`, opacity: 1, offset: 0.28 },
        { transform: `translate(${ex.toFixed(1)}px, ${(ey + fall * 0.4).toFixed(1)}px) scale(1) rotate(${(spin * 0.7).toFixed(0)}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${(ex * 1.05).toFixed(1)}px, ${(ey + fall).toFixed(1)}px) scale(.6) rotate(${spin.toFixed(0)}deg)`, opacity: 0 },
      ], { duration: 1200 + Math.random() * 400, easing: 'cubic-bezier(.2, .7, .4, 1)', fill: 'forwards' }).onfinish = () => d.remove();
    }
  }
  // a skip (or a new window) clears the sky at once and puts every star back in its square
  function endBursts() {
    $('bursts').innerHTML = '';
    if (board) board.cellEl.forEach((g) => { g.style.opacity = ''; });
  }

  /* Snowball stands on the window sill: outside the window, to its right, when there's room (desktop),
     otherwise at the bottom corner; after "Admire it" he hops off a small screen into the header. */
  function showPom() {
    const d = document.createElement('div'), wrap = $('wrap').getBoundingClientRect();
    const room = document.documentElement.clientWidth - wrap.right;
    d.className = 'pom';
    if (room >= 84) { d.classList.add('out'); d.style.width = Math.min(130, room - 10, wrap.width * 0.24) + 'px'; }
    d.innerHTML = Art.pom('tada');
    $('fx').appendChild(d);
  }

  /* snowflakes drift slowly down the whole screen, swaying as they go */
  function snowfall() {
    const box = $('snow'), W = window.innerWidth, H = window.innerHeight, N = W < 500 ? 30 : 44;
    for (let k = 0; k < N; k++) {
      const d = document.createElement('i'), s = 10 + Math.random() * 16;
      d.style.width = d.style.height = s + 'px';
      d.style.left = (Math.random() * W) + 'px';
      d.innerHTML = `<svg viewBox="-0.5 -0.5 1 1">${k % 4 ? Art.snowflake(0.42, '#fff', 0.15, '#8ea6c8') : Art.sparkle(0, 0, 0.42, '#ffe9a6')}</svg>`;
      box.appendChild(d);
      const sway = 18 + Math.random() * 30, drift = (Math.random() * 2 - 1) * 50, spin = (Math.random() * 2 - 1) * 200, kf = [];
      for (let j = 0; j <= 8; j++) {
        const t = j / 8;
        kf.push({ transform: `translate(${(drift * t + Math.sin(t * Math.PI * 3 + k) * sway).toFixed(1)}px, ${((H + 70) * t).toFixed(1)}px) rotate(${(spin * t).toFixed(1)}deg)`, opacity: t > 0.85 ? 0.3 : 1 });
      }
      const an = d.animate(kf, { duration: 4200 + Math.random() * 2800, delay: Math.random() * 1600, easing: 'linear', fill: 'both' });
      an.onfinish = () => d.remove();
    }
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
    $('winArt').innerHTML = Art.pom('tada');
    $('winTitle').textContent = isDaily() ? 'Today’s window glows!' : 'All aglow!';
    $('winInfo').textContent = isDaily()
      ? `Daily · ${fmt(ms)}` + (streak() > 1 ? ` · ${streak()}-day streak` : '')
      : isEndless() ? `Endless · ${p.n}×${p.n} ${DIFF_NAME[S.settings.diff]} · ${fmt(ms)}`
      : `Window ${idx + 1} · ${p.n}×${p.n} ${DIFF_NAME[S.settings.diff]} · ${fmt(ms)}`;
    $('winBest').innerHTML = isBest ? HOUSE_ICONS.svg('star') + (prevBest ? ' New best time!' : isDaily() ? ' Your first daily window!' : ' Your first time at this size!') : 'Best ' + fmt(prevBest);
    $('win').hidden = false; winOverBoard();
    $('winNext').focus();
  }
  function closeWin(quiet) {
    winTimers.forEach(clearTimeout); winTimers = []; winSkip = null; winRunning = false;
    if (board) board.cellEl.forEach((g) => { g.style.opacity = ''; });   // no star left up in the sky
    const wasOpen = !$('win').hidden;
    $('win').hidden = true;
    // on a small screen Snowball stands over the corner of the window: he hops up into the header instead
    const pom = $('fx').querySelector('.pom:not(.out)');
    if (pom && wasOpen && !quiet) { pom.remove(); $('logo').innerHTML = Art.pom('tada'); }
    if (board && game) refresh();
  }
  $('winAdmire').addEventListener('click', () => closeWin());
  $('winNext').addEventListener('click', () => { closeWin(true); nextWindow(); });
  $('win').addEventListener('click', (e) => { if (e.target.id === 'win') closeWin(); });

  /* ---------- settings, sound, help ---------- */
  function openSettings() { $('optMarks').checked = S.settings.marks; $('optSound').checked = S.settings.sound; $('settings').hidden = false; $('setClose').focus(); }
  function closeSettings() { $('settings').hidden = true; lastTick = performance.now(); }
  $('setBtn').addEventListener('click', openSettings);
  $('setClose').addEventListener('click', closeSettings);
  $('settings').addEventListener('click', (e) => { if (e.target.id === 'settings') closeSettings(); });
  $('optMarks').addEventListener('change', (e) => {
    S.settings.marks = e.target.checked; save();
    board.marks = S.settings.marks; board.cellEl.forEach((g) => (g._st = null)); board.update({ instant: true });
    tipLine();
  });
  $('optSound').addEventListener('change', (e) => setSound(e.target.checked));
  function setSound(on) { S.settings.sound = on; SND.set(on); save(); soundIcon(); if (on) { SND.unlock(); SND.tick(); } }
  $('soundBtn').addEventListener('click', () => setSound(!S.settings.sound));
  const openHow = () => HowTo.open(() => { S.settings.seenHow = true; save(); lastTick = performance.now(); svg.focus({ preventScroll: true }); });
  $('helpBtn').addEventListener('click', openHow);
  $('setHow').addEventListener('click', () => { closeSettings(); openHow(); });

  /* ---------- go ---------- */
  start();
  if (!S.settings.seenHow) openHow();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (board) board.setPx(layout()); });
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tick());
