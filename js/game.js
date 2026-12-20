/* Snowfall Stars: the game. */
(() => {
  const $ = (id) => document.getElementById(id);
  const SIZES = [5, 6, 8, 10], DIFFS = ['easy', 'medium', 'hard'];
  const DIFF_NAME = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  const KEY = 'snowfall-stars.v1';
  const LONG_MS = 420;
  const reduced = StarBoard.reduced;

  /* ---------- saved data ---------- */
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.settings = Object.assign({ size: 5, diff: 'easy', marks: true, sound: true, seenHow: false }, S.settings);
  S.best = S.best || {}; S.games = S.games || {}; S.played = S.played || {}; S.wins = S.wins || 0;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  SND.set(S.settings.sound);

  /* ---------- current game ---------- */
  let key, game, p, board, undo = [], locked = false, toldNoRoom = false, toldFull = false;
  let elapsed = 0, lastTick = 0;

  function pickIdx(k) {
    const list = PUZZLES[k], played = (S.played[k] = S.played[k] || []);
    let avail = list.map((_, i) => i).filter((i) => !played.includes(i));
    if (!avail.length) { played.length = 0; avail = list.map((_, i) => i); }
    const idx = avail[Math.floor(Math.random() * avail.length)];
    played.push(idx);
    return idx;
  }

  function start(fresh) {
    key = S.settings.size + '-' + S.settings.diff;
    let g = S.games[key];
    if (fresh || !g || g.solved || !PUZZLES[key][g.idx]) g = S.games[key] = { idx: pickIdx(key), m: '', ms: 0, solved: false };
    game = g;
    p = StarEngine.parse(PUZZLES[key][g.idx]);
    undo = []; locked = false; toldNoRoom = false; toldFull = false;
    elapsed = g.ms || 0;
    const px = layout();
    board = new StarBoard($('board'), p, { marks: S.settings.marks, px, tk: g.idx });
    if (g.m && g.m.length === p.N) for (let i = 0; i < p.N; i++) { board.stars[i] = g.m[i] === '1' ? 1 : 0; board.dots[i] = g.m[i] === '2' ? 1 : 0; }
    board.update({ instant: true });
    $('fx').innerHTML = ''; $('snow').innerHTML = ''; hideToast();
    cursor = null; board.setCursor(null);
    $('rule').innerHTML = p.k === 2 ? '<b>Two</b> stars in every row, column and patch. Stars never touch.' : '<b>One</b> star in every row, column and patch. Stars never touch.';
    renderPickers(); refresh(); save();
  }

  function persist() {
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
    return bw / (S.settings.size + StarBoard.PADL + StarBoard.PADR);
  }
  let rsz;
  window.addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => { const px = layout(); if (board) board.setPx(px); }, 120); });

  /* ---------- top bar ---------- */
  function renderPickers() {
    $('sizes').innerHTML = SIZES.map((s) => `<button data-size="${s}" aria-pressed="${s === S.settings.size}">${s}×${s}</button>`).join('');
    $('diffs').innerHTML = DIFFS.map((d) => `<button data-diff="${d}" aria-pressed="${d === S.settings.diff}">${DIFF_NAME[d]}</button>`).join('');
  }
  $('sizes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; persist(); S.settings.size = +b.dataset.size; start(false); });
  $('diffs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; persist(); S.settings.diff = b.dataset.diff; start(false); });

  const fmt = (ms) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function refresh() {
    const r = board.res, togo = p.n * p.k - r.placed;
    $('timer').textContent = fmt(elapsed);
    $('best').textContent = S.best[key] ? 'Best ' + fmt(S.best[key]) : '';
    $('left').textContent = game.solved ? 'Window aglow!' : togo > 0 ? `${togo} star${togo === 1 ? '' : 's'} to go` : togo === 0 ? 'Not quite right yet' : `${-togo} too many`;
    $('undoBtn').disabled = locked || !undo.length;
    $('restartBtn').disabled = locked;
    soundIcon();
  }
  function soundIcon() {
    const on = S.settings.sound, b = $('soundBtn');
    b.setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>${on
      ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
      : '<path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
  }

  /* ---------- the friendly hint ---------- */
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
    toast('🔊 Tap anywhere to bring the sound back');
    clearTimeout(toastT); toastT = setTimeout(hideToast, 2600);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) hinted = false; });
  $('toast').addEventListener('click', hideToast);
  function maybeHint(r) {
    if (!S.settings.marks || game.solved) return;
    if (r.noRoom.length && !toldNoRoom) {
      toldNoRoom = true;
      toast('💡 Every colour patch needs its star' + (p.k === 2 ? 's' : '') + '. The patch with the <b>?</b> has no room left. Try peeling off a nearby star or a dot.');
    } else if (r.placed === p.n * p.k && !r.done && !toldFull) {
      toldFull = true;
      toast(r.nBad ? '💡 Almost! Look for the <b>pink, tilted stars</b>: they touch another star or share a line.' : '💡 Almost! Check that every patch has its star' + (p.k === 2 ? 's' : '') + '.');
    }
  }

  /* ---------- timer ---------- */
  const running = () => !locked && !game.solved && !document.hidden && $('how').hidden && $('settings').hidden;
  setInterval(() => {
    const now = performance.now();
    if (running() && lastTick) elapsed += now - lastTick;
    lastTick = now;
    $('timer').textContent = fmt(elapsed);
  }, 250);
  setInterval(() => { if (running()) persist(); }, 4000);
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
    persist(); refresh(); maybeHint(r);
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
    if (locked) return;
    const ch = [];
    for (let i = 0; i < p.N; i++) if (stateOf(i)) ch.push([i, stateOf(i), 0]);
    if (ch.length) commit(ch, { sound: () => SND.peel() });
    hideToast(); toldNoRoom = false; toldFull = false;
  });
  $('newBtn').addEventListener('click', () => { closeWin(); start(true); });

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
      if (pr.batch.length) { undo.push(pr.batch); const r = board.res; persist(); refresh(); maybeHint(r); if (r.done) win(); }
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

  /* ---------- the win ---------- */
  let winTimers = [];
  const later = (ms, f) => winTimers.push(setTimeout(f, ms));
  function win() {
    if (locked || game.solved) return;
    locked = true; game.solved = true; hideToast();
    const ms = Math.round(elapsed), prevBest = S.best[key], isBest = !prevBest || ms < prevBest;
    if (isBest) S.best[key] = ms;
    S.wins = (S.wins || 0) + 1;   // read by the Arcade page
    persist(); refresh();
    const card = () => showWin(ms, isBest, prevBest);
    board.joy = true;
    if (reduced) { board.update({ instant: true }); board.setGlow(true, { instant: true }); later(400, card); return; }
    // each star smiles and hops, one after another, in reading order
    const stars = []; for (let i = 0; i < p.N; i++) if (board.stars[i]) stars.push(i);
    const STEP = Math.min(160, 1500 / stars.length);
    stars.forEach((i, k) => later(120 + k * STEP, () => {
      const g = board.cellEl[i];
      g._st = 'joy'; g.classList.remove('oops');
      g.innerHTML = `<g class="inner">${Art.star('joy', { sw: board.sw })}</g>`;
      g.classList.remove('hop'); g.getBoundingClientRect(); g.classList.add('hop');
      SND.hop(k);
    }));
    // then the window lights up warm, patch by patch, snow starts to fall and Pom pops up to cheer
    const t1 = 120 + stars.length * STEP + 250, GSTEP = Math.min(130, 1100 / p.n);
    later(t1, () => { board.setGlow(true, { step: GSTEP }); SND.glow(); snowfall(); });
    later(t1 + p.n * GSTEP + 300, () => {
      const d = document.createElement('div');
      d.className = 'pom';
      d.innerHTML = `<svg viewBox="-0.66 -0.7 1.32 1.32">${Art.penguin('cheer')}</svg>`;
      $('fx').appendChild(d);
      SND.cheer();
    });
    later(t1 + p.n * GSTEP + 1900, card);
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

  function showWin(ms, isBest, prevBest) {
    $('winArt').innerHTML = Art.penguin('cheer');
    $('winInfo').textContent = `${p.n}×${p.n} · ${DIFF_NAME[S.settings.diff]} · ${fmt(ms)}`;
    $('winBest').textContent = isBest ? (prevBest ? '★ New best time!' : '★ Your first time on this window!') : 'Best ' + fmt(prevBest);
    $('win').hidden = false;
    $('winNext').focus();
  }
  function closeWin() {
    winTimers.forEach(clearTimeout); winTimers = [];
    $('win').hidden = true;
  }
  $('winAdmire').addEventListener('click', closeWin);
  $('winNext').addEventListener('click', () => { closeWin(); start(true); });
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
    if (!board.marks) hideToast();
  });
  $('optSound').addEventListener('change', (e) => setSound(e.target.checked));
  function setSound(on) { S.settings.sound = on; SND.set(on); save(); soundIcon(); if (on) { SND.unlock(); SND.tick(); } }
  $('soundBtn').addEventListener('click', () => setSound(!S.settings.sound));
  const openHow = () => HowTo.open(() => { S.settings.seenHow = true; save(); lastTick = performance.now(); svg.focus({ preventScroll: true }); });
  $('helpBtn').addEventListener('click', openHow);
  $('setHow').addEventListener('click', () => { closeSettings(); openHow(); });

  /* ---------- go ---------- */
  $('logo').innerHTML = Art.penguin('calm');
  start(false);
  if (!S.settings.seenHow) openHow();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => board.setPx(layout()));
})();
