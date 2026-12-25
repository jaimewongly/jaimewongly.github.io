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
  // a damaged save never stops the game: anything malformed is dropped
  const obj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  if (!obj(S)) S = {};
  S.settings = Object.assign({ size: 5, diff: 'easy', mode: 'windows', marks: true, sound: true, seenHow: false }, obj(S.settings) ? S.settings : {});
  if (!['windows', 'endless', 'daily'].includes(S.settings.mode)) S.settings.mode = 'windows';
  if (!SIZES.includes(S.settings.size)) S.settings.size = 5;
  if (!DIFFS.includes(S.settings.diff)) S.settings.diff = 'easy';
  for (const k of ['best', 'games', 'cur', 'solved', 'dailyDone', 'endless', 'endlessNext', 'endlessDone']) if (!obj(S[k])) S[k] = {};
  // a puzzle string: n*n patch letters, a.. (one patch per row)
  const okStr = (str, n) => typeof str === 'string' && str.length === n * n && [...str].every((ch) => ch >= 'a' && ch.charCodeAt(0) - 97 < n);
  for (const k of ['endless', 'endlessNext']) for (const sd of Object.keys(S[k])) if (!okStr(S[k][sd], +sd.split('-')[0])) delete S[k][sd];
  for (const k of Object.keys(S.solved)) if (!Array.isArray(S.solved[k])) delete S.solved[k];
  for (const k of Object.keys(S.games)) if (!obj(S.games[k])) delete S.games[k];
  if (S.daily && !(obj(S.daily) && okStr(S.daily.str, DAILY.n))) delete S.daily;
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

  /* ---------- current game ---------- */
  let key, gkey, idx, game, p, sol, board, undo = [], locked = false;
  let elapsed = 0, lastTick = 0;

  function firstUnsolved(k, after = -1) {
    const done = solvedList(k), N = COUNT(k);
    for (let j = 1; j <= N; j++) { const i = (after + j) % N; if (!done.includes(i)) return i; }
    return (after + 1) % N;
  }

  // A Daily finished after midnight used to be filed under the new day, marking that day's window done
  // before it was played. If an earlier day's window is solved but has no result, today's result is really its.
  {
    const t = today(), mine = S.games['daily#' + t];
    if (S.dailyDone[t] && !(mine && mine.solved)) {
      const d = Object.keys(S.games).filter((k) => k.startsWith('daily#') && k.slice(6) < t && !S.dailyDone[k.slice(6)] && S.games[k] && S.games[k].solved).sort().pop();
      if (d) { S.dailyDone[d.slice(6)] = S.dailyDone[t]; delete S.dailyDone[t]; save(); }
    }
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
    closeWin(true); SND.hush();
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
    $('fx').innerHTML = ''; $('snow').innerHTML = ''; hideToast();
    clearInterval(snowing); snowing = 0; if (window.Snowman) Snowman.stop();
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
  const sideways = matchMedia('(min-width: 900px) and (min-height: 700px) and (orientation: landscape) and (pointer: coarse)');
  function layout() {
    const cw = document.documentElement.clientWidth, tab = cw >= 700 && window.innerHeight >= 700;   // iPads: a bigger window
    let bw;
    if (sideways.matches) {
      // an iPad held sideways: the pickers and buttons sit in a column on the left (css), the window fills the right
      bw = Math.max(260, Math.min(820, window.innerHeight - 70, cw - 460 - 40 - 24 - 50));
    } else {
      const vw = Math.min(cw, tab ? 860 : 640) - 16;
      const top = $('wrap').getBoundingClientRect().top + window.scrollY;
      // leave room for what sits below the window: the buttons, the tips and the home-bar padding, as they measure now
      const below = Math.ceil($('wrap').parentElement.getBoundingClientRect().bottom - $('wrap').getBoundingClientRect().bottom) + 2;
      const room = window.innerHeight - top - Math.max(tab ? 185 : 118, below);
      // the small windows (5x5, and 6x6 a little) may shrink more so the first screen fits a phone without scrolling,
      // with squares still about 40px; the big ones keep their size, and the page scrolls a touch on short phones instead
      const least = p.n <= 5 ? 240 : p.n === 6 ? 300 : 340;
      bw = Math.max(Math.min(260, least), Math.min(tab ? 820 : 600, vw, Math.max(room, Math.min(vw, least))));
    }
    document.documentElement.style.setProperty('--bw', Math.floor(bw) + 'px');
    return bw / (p.n + StarBoard.PADL + StarBoard.PADR);
  }
  let rsz;
  window.addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => { if (board) board.setPx(layout()); }, 120); });
  // iPads: when the title and pickers above the window settle (the font arrives, a picker row changes), size it
  // again so it uses all the room
  if (window.ResizeObserver && window.innerWidth >= 700 && window.innerHeight >= 700) {
    let last = 0;
    new ResizeObserver(() => {
      const t = Math.round($('wrap').getBoundingClientRect().top + window.scrollY);
      if (board && t !== last) { last = t; board.setPx(layout()); }
    }).observe(document.querySelector('.app'));
  }

  // In the iOS app the notch and home-bar insets arrive a moment after the page loads, with no resize event: the
  // window was sized for a bare screen and the page then scrolled. Watch the insets and size it again when they change.
  if (window.ResizeObserver) {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:1px;visibility:hidden;pointer-events:none;height:calc(env(safe-area-inset-top) + env(safe-area-inset-bottom))';
    document.body.appendChild(probe);
    new ResizeObserver(() => { if (board) board.setPx(layout()); }).observe(probe);
  }

  /* ---------- picker: mode cards, labelled size and difficulty, which window ---------- */
  function renderPickers() {
    const m = S.settings.mode, doneToday = !!S.dailyDone[today()];
    $('modes').innerHTML = [['windows', HOUSE_ICONS.svg('snowflake') + ' Windows', '30 per size, in order'], ['endless', HOUSE_ICONS.svg('endless') + ' Endless', 'New every time'], ['daily', HOUSE_ICONS.svg('daily') + ' Daily', doneToday ? 'Done today ' + HOUSE_ICONS.svg('check') : 'A new one each day']]
      .map(([v, nm, ds]) => `<button class="pm-card${m === v ? ' on' : ''}" role="radio" aria-checked="${m === v}" data-mode="${v}"><span class="nm">${nm}</span><span class="ds">${ds}</span></button>`).join('');
    $('sizeRow').hidden = $('diffRow').hidden = isDaily();
    $('sizes').innerHTML = SIZES.map((s) => `<button data-size="${s}" aria-pressed="${s === S.settings.size}">${s}×${s}</button>`).join('');
    $('diffs').innerHTML = DIFFS.map((d) => `<button data-diff="${d}" aria-pressed="${d === S.settings.diff}">${DIFF_NAME[d]}</button>`).join('');
    if (isDaily()) {
      $('levelbar').innerHTML = `<span>Today’s window · ${DAILY.n}×${DAILY.n} ${DIFF_NAME[DAILY.diff]}</span>`;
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
    'Tip: stuck? Tap Hint and Pudding will point the way.',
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
     and only when the board is all good does Pudding place one star: the one in the tightest row, column or patch. */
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
    commit([[pick, stateOf(pick), 1]], { sound: () => { SND.press(); SND.buzz('select'); } });
    if (!game.solved) { board.flash([pick]); say(`Pudding placed a star: its ${unitName(bestU)} had the fewest open squares left.`); }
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
      else if (after.full > before.full) { setTimeout(() => SND.chime(), 70); if (!r.done) SND.buzz('light', 0.075); }
    }
    persist(); refresh();
    if (r.done) win();
  }

  function toggleStar(i) {
    if (locked) return;
    const b = stateOf(i), a = b === 1 ? 0 : 1;
    commit([[i, b, a]], { sound: () => { if (a === 1) SND.press(); else SND.peel(); SND.buzz('select'); } });
  }
  function toggleDot(i) {
    if (locked) return;
    const b = stateOf(i), a = b === 2 ? 0 : 2;
    commit([[i, b, a]], { sound: () => { SND.tick(); SND.buzz('select'); } });
  }

  $('undoBtn').addEventListener('click', () => {
    if (locked || !undo.length) return;
    const ch = undo.pop();
    commit(ch.map(([i, b, a]) => [i, a, b]).reverse(), { undoing: true, sound: () => { SND.tick(); SND.buzz('light'); } });
  });
  $('restartBtn').addEventListener('click', () => {
    if (winRunning) return;
    if (game.solved) { start({ idx, fresh: true }); return; }   // "Play again" on a finished window (in Endless, the same one again)
    const ch = [];
    for (let i = 0; i < p.N; i++) if (stateOf(i)) ch.push([i, stateOf(i), 0]);
    if (ch.length) commit(ch, { sound: () => { SND.peel(); SND.buzz('light'); } });
    hideToast();
  });
  $('newBtn').addEventListener('click', nextWindow);

  /* ---------- pointer input ----------
     Tap: star. Long-press (touch or mouse): dot, then drag to dot more squares, straight along one row or column.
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
        if (!press.seen.has(k)) { press.seen.add(k); dotPaint(k); }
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
     The stars hop while the first snowball rolls in; on the waltz's three beats the snowballs stack into a snowman
     (js/snowman.js: Jaime's pick, 2026-12-23) as the window warms patch by patch with a few gentle sparkles and
     Pudding pops up. A scarf, a carrot nose, and one of the window's stars as his hat; then the snow starts to
     fall and the card comes, about 3.4 seconds in all. The snow keeps falling, over the card too.
     A tap (or key) anywhere skips straight to the end. */
  let winTimers = [], winRunning = false, winSkip = null, snowing = 0;
  const later = (ms, f) => winTimers.push(setTimeout(f, ms));
  function win() {
    if (game.solved) return;
    locked = true; game.solved = true; hideToast(); tipMsg = null;
    const ms = Math.round(elapsed), prevBest = S.best[key], isBest = !prevBest || ms < prevBest;
    if (isBest) S.best[key] = ms;
    S.wins = (S.wins || 0) + 1;   // read by the Arcade page
    // a Daily is filed under the day it was dealt for (gkey), even when it's finished after midnight
    if (isDaily()) { const dk = gkey.startsWith('daily#') ? gkey.slice(6) : today(); S.dailyDone[dk] = Math.min(ms, S.dailyDone[dk] || Infinity); }
    else if (isEndless()) S.endlessDone[sizeDiff()] = (S.endlessDone[sizeDiff()] || 0) + 1;
    else if (!solvedList(key).includes(idx)) solvedList(key).push(idx);
    persist(); renderPickers(); refresh();
    // haptics: medium on the solve (40 ms after the last move's tick), then the waltz's three downbeats as the
    // snowballs land, a light tap as the hat lands, and success once the card is up
    SND.buzz('medium', 0.04);
    let settled = false;
    const card = () => { winRunning = false; winSkip = null; refresh(); showWin(ms, isBest, prevBest); if (!settled) { settled = true; SND.buzz('success', 0.3); } };
    board.joy = true;
    let glowOn = false, pomOn = false;
    const glow = (instant) => {
      if (glowOn) return; glowOn = true; board.setGlow(true, instant ? { instant: true } : { step: GSTEP, dur: GDUR });
      if (!reduced) twinkles();
    };
    // the snow: it starts once the snowman is finished and keeps coming down, lightly, until the next window
    let snowOn = false;
    const snow = (waves) => {
      if (snowOn) return; snowOn = true;
      snowfall();
      // two waves of the bigger outlined snowflakes, the second right behind the first (not after a skip)
      if (waves) { bigFlakes(0); later(600, () => bigFlakes(1)); }
      clearInterval(snowing);
      snowing = setInterval(() => { if (document.visibilityState === 'visible') snowfall(10); }, 1700);
    };
    const pom = () => { if (pomOn) return; pomOn = true; showPom(); SND.cheer(); };
    // the waltz starts as the first snowball lands, so the three snowballs land on its three beats
    let sung = false;
    const here = game, sing = () => { if (!sung && game === here) { sung = true; [['medium', 0.01], ['light', 0.61], ['medium', 1.21]].forEach(([k, at]) => SND.buzz(k, at)); SND.win(); } };
    // no snowman (snowman.js didn't load): the calm ending, so the card still comes
    if (reduced || !window.Snowman) { sing(); board.update({ instant: true }); glow(true); later(400, card); return; }
    const B0 = Snowman.BEAT[0] * 1000;
    setTimeout(sing, B0);
    winRunning = true; refresh();
    // each star smiles and hops, one after another, in reading order
    const stars = []; for (let i = 0; i < p.N; i++) if (board.stars[i]) stars.push(i);
    const STEP = Math.min(90, 600 / stars.length);
    const joyStar = (i) => { const g = board.cellEl[i]; g._st = 'joy'; g.classList.remove('oops'); g.innerHTML = `<g class="inner">${Art.star('joy', { sw: board.sw })}</g>`; return g; };
    stars.forEach((i, k) => later(80 + k * STEP, () => {
      const g = joyStar(i);
      g.classList.remove('hop'); g.getBoundingClientRect(); g.classList.add('hop');
    }));
    // then the window lights up warm, patch by patch, snow starts to fall and Pudding pops up to cheer
    // (Jaime, 2026-12-23: slower and stretched) the warm light travels calmly from patch to patch for as long as the
    // snowman is being built: each patch takes over a second to warm, and the last one is lit as his hat lands
    const t1 = Math.max(80 + stars.length * STEP + 150, B0), GDUR = 1100;
    const GSTEP = Math.max(60, (Snowman.T_HATTED * 1000 + 150 - t1 - GDUR) / Math.max(1, p.n - 1));
    later(t1, () => glow(false));
    later(t1 + 700, pom);
    // the snowman: his hat is the window's star nearest his corner (it gives a hop as its twin leaps over)
    let hatFrom = null;
    Snowman.start({
      left: $('app').getBoundingClientRect().left,
      star: () => {
        const b = $('board').getBoundingClientRect(), vb = $('board').viewBox.baseVal, u = b.width / vb.width;
        let best = null;
        for (const i of stars) {
          const x = b.left + ((i % p.n) + 0.5 - vb.x) * u, y = b.top + (((i / p.n) | 0) + 0.5 - vb.y) * u, d = Math.hypot(x - b.left, y - b.bottom);
          if (!best || d < best.d) best = { x, y, d, i, size: u * 0.92 };
        }
        hatFrom = best ? best.i : null;
        return best;
      },
      onHat: () => {
        const g = game === here && hatFrom != null && board.cellEl[hatFrom];
        if (g) { g.classList.remove('hop'); g.getBoundingClientRect(); g.classList.add('hop'); }
      },
    });
    later(Snowman.T_HATTED * 1000, () => { snow(true); SND.buzz('light'); SND.plop(); });   // the hat lands
    later(Snowman.T_CARD * 1000, card);
    winSkip = () => {
      winTimers.forEach(clearTimeout); winTimers = [];
      $('snow').querySelectorAll('.big').forEach((d) => d.remove());
      stars.forEach(joyStar);
      if (glowOn) board.setGlow(true, { instant: true, force: true }); else glow(true);
      if (!pomOn) { pomOn = true; showPom(); }
      sing(); Snowman.finish(); snow(false);
      card();
    };
  }
  // tap or press anywhere during the celebration to skip ahead to the card
  const skip = (e) => { if (winSkip && $('win').hidden) { e.preventDefault(); e.stopPropagation(); winSkip(); } };
  document.addEventListener('pointerdown', skip, true);
  document.addEventListener('keydown', skip, true);

  /* Pudding stands on the window sill: outside the window, to its right, when there's room (desktop),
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
  function snowfall(few) {
    const box = $('snow'), W = window.innerWidth, H = window.innerHeight, N = few || (W < 500 ? 30 : 44);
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
  /* a gentle sparkle in the lit window (kept from the old win, softly): a few small white twinkles on the panes,
     each one opening and closing now and then. Flat shapes, no glow; they go with the next window. */
  function twinkles() {
    const fx = $('fx');
    if (fx.querySelector('.twk')) return;
    const b = $('board').getBoundingClientRect(), w = $('wrap').getBoundingClientRect(), vb = $('board').viewBox.baseVal, u = b.width / vb.width;
    const free = []; for (let i = 0; i < p.N; i++) if (!board.stars[i]) free.push(i);
    for (let k = 0, n = Math.min(free.length, p.n + 2); k < n; k++) {
      const i = free.splice(Math.floor(Math.random() * free.length), 1)[0], d = document.createElement('i'), s = Math.max(11, Math.min(18, u * 0.32)) * (0.8 + Math.random() * 0.45);
      const x = b.left - w.left + ((i % p.n) + 0.25 + Math.random() * 0.5 - vb.x) * u, y = b.top - w.top + (((i / p.n) | 0) + 0.25 + Math.random() * 0.5 - vb.y) * u;
      d.className = 'twk';
      d.style.cssText = `left:${(x / w.width * 100).toFixed(2)}%;top:${(y / w.height * 100).toFixed(2)}%;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;animation-delay:${(k * 0.37 + Math.random() * 0.5).toFixed(2)}s;animation-duration:${(3.4 + Math.random() * 1.6).toFixed(2)}s`;
      d.innerHTML = `<svg viewBox="-0.5 -0.5 1 1">${Art.sparkle(0, 0, 0.44, '#ffffff').replace('/>', ' stroke="#eaa63f" stroke-width="0.07" stroke-linejoin="round"/>')}</svg>`;
      fx.appendChild(d);
    }
  }
  // bigger flat snowflakes with the house brown outline drift down the whole window in two waves (Jaime liked these);
  // they start spread over the sky above the window so each wave comes down as a thick band
  function bigFlakes(wave) {
    const box = $('snow'), W = window.innerWidth, H = window.innerHeight, M = W < 500 ? 24 : 36;
    for (let k = 0; k < M; k++) {
      const d = document.createElement('i'), s = 20 + Math.random() * 10;
      d.className = 'big';
      d.style.width = d.style.height = s + 'px';
      d.style.left = ((k + Math.random()) / M * W - s / 2) + 'px';
      d.innerHTML = `<svg viewBox="-0.5 -0.5 1 1">${Art.snowflake(0.42, '#fff', 0.15, '#7a4e32')}</svg>`;
      box.appendChild(d);
      const sway = 14 + Math.random() * 22, drift = (Math.random() * 2 - 1) * 40, spin = (Math.random() * 2 - 1) * 140, kf = [];
      const y0 = -Math.random() * H * 0.25, ph = k + wave * 1.7;
      for (let j = 0; j <= 8; j++) {
        const t = j / 8;
        kf.push({ transform: `translate(${(drift * t + Math.sin(t * Math.PI * 2.5 + ph) * sway).toFixed(1)}px, ${(y0 + (H + 70 - y0) * t).toFixed(1)}px) rotate(${(spin * t).toFixed(1)}deg)` });
      }
      const an = d.animate(kf, { duration: 2600 + Math.random() * 900, delay: Math.random() * 450, easing: 'linear', fill: 'both' });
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
      ? `Daily · ${fmt(ms)}`
      : isEndless() ? `Endless · ${p.n}×${p.n} ${DIFF_NAME[S.settings.diff]} · ${fmt(ms)}`
      : `Window ${idx + 1} · ${p.n}×${p.n} ${DIFF_NAME[S.settings.diff]} · ${fmt(ms)}`;
    $('winBest').innerHTML = isBest ? HOUSE_ICONS.svg('star') + (prevBest ? ' New best time!' : isDaily() ? ' Your first daily window!' : ' Your first time at this size!') : 'Best ' + fmt(prevBest);
    $('win').hidden = false; winOverBoard();
    // the card's buttons stay clear: where the snowman's head would be over them (short screens), he peeks up from
    // lower down. Measured once the card has finished sliding in.
    later(420, () => {
      const sm = window.Snowman && Snowman.reach(), row = $('win').querySelector('.row').getBoundingClientRect();
      if (sm && !$('win').hidden && row.left < sm.right && row.bottom + 4 > sm.top) Snowman.lower(row.bottom + 4 - sm.top);
    });
    $('winNext').focus();
  }
  function closeWin(quiet) {
    winTimers.forEach(clearTimeout); winTimers = []; winSkip = null; winRunning = false;
    const wasOpen = !$('win').hidden;
    $('win').hidden = true;
    // on a small screen Pudding stands over the corner of the window: he hops up into the header instead
    const pom = $('fx').querySelector('.pom:not(.out)');
    if (pom && wasOpen && !quiet) { pom.remove(); $('logo').innerHTML = Art.pom('tada'); }
    // "Admire it": the snowman slides away too, so the buttons under the window are clear
    if (wasOpen && !quiet && window.Snowman) Snowman.sink();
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
  // for testing on a local server only
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__stars = { win, get game() { return game; }, get p() { return p; } };
  start();
  if (!S.settings.seenHow) openHow();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (board) board.setPx(layout()); });
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tick());
