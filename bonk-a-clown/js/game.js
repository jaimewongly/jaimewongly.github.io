/* Bonk-a-Clown: the game. A booth of clowns on three sliding shelves, a tray of balls and a clock.
   The rules are in booth.js, the drawing in draw.js, sounds in sound.js, friends from the Dress-Up Closet
   (../dress-up/js/visit.js; friends.js stands in when it is not there). */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const B = window.BOOTH, K = B.K, D = window.BOOTH_DRAW, SND = window.SND;
  const clamp = B.clamp, pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const TITLE = 'BONK-A-CLOWN';

  // ---------------- feel: every number for the swing lives here ----------------
  // The same swing as Roly Poly Lanes, in one touch: draw the ball back, then swing forward through it and let go.
  // The swing's direction aims; its length (and a little of its speed) picks the height: more power, higher shelf.
  const SWING = {
    dead: 14,          // px: a backswing shorter than this was only a tap
    backPx: 110,       // a backswing this long draws the ball all the way back (it is only for show)
    commit: 22,        // px the finger must come forward from its lowest point before it counts as the forward swing
    fullFrac: 0.30, fullMin: 150, fullMax: 230,   // px of forward swing for full power: this much of the booth's height on screen
    speedFrom: 700, speedTo: 2600, speedAdd: 0.10, // a fast swing (px/s) adds up to this much power
    step: 12,          // booth units an arrow key slides the ball
  };
  const GRACE = 1.2;   // seconds before a tap may skip a show
  const HURRY = 2.6;   // a tap hurries the friend's turn along

  // ---------------- saves ----------------
  const KEY = 'bonk-a-clown.v1', OLD_KEY = 'tip-top-clowns.v1';   // the game's working title: a save made under it moves over once
  try { const o = localStorage.getItem(OLD_KEY); if (o) { if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, o); localStorage.removeItem(OLD_KEY); } } catch (e) { /* private mode */ }
  let SAVE = {};
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s && typeof s === 'object' && !Array.isArray(s)) SAVE = s; } catch (e) { SAVE = {}; }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { /* private mode: play on */ } };
  if (typeof SAVE.sound !== 'boolean') SAVE.sound = true;
  if (typeof SAVE.music !== 'boolean') SAVE.music = true;
  if (!(Number.isFinite(SAVE.best) && SAVE.best > 0)) delete SAVE.best;
  SND.set(SAVE.sound); SND.music.set(SAVE.music);
  window.HOUSE_KIT && HOUSE_KIT.tapSound(() => SND.tap());

  // ---------------- friends ----------------
  const ID = /^[a-z0-9-]{1,24}$/;
  const BAKED = [{ id: 'capy', name: 'Capy' }, { id: 'pip', name: 'Pip' }, { id: 'gator', name: 'Pickle' }];
  let CAST = BAKED.slice();
  const art = {};
  const nameOf = (id) => (CAST.find((f) => f.id === id) || BAKED.find((f) => f.id === id) || { name: 'Your friend' }).name;
  const friendSvg = (id) => art[id] || (window.FRIEND_ART || {})[id] || '';
  const faceSvg = (id) => friendSvg(id).replace(/viewBox="[^"]*"/, 'viewBox="12 22 176 176"');
  if (!ID.test(SAVE.friend || '') || !friendSvg(SAVE.friend)) SAVE.friend = 'capy';
  (function closet() {
    const s = document.createElement('script'); s.async = true; s.src = '../dress-up/js/visit.js';
    s.onload = () => {
      const V = window.COZY_VISIT; if (!V || !V.ready) return;
      V.ready.then(() => {
        const list = (V.friends() || []).filter((f) => f && ID.test(f.id) && f.name);
        for (const f of list) { try { const svg = V.drawFriend(f.id); if (svg) art[f.id] = svg; } catch (e) { /* keep the stand-in */ } }
        const got = list.filter((f) => art[f.id]).map((f) => ({ id: f.id, name: f.name }));
        if (got.length) { CAST = got; drawFriend(); }
      }).catch(() => {});
    };
    s.onerror = () => {};
    document.head.appendChild(s);
  })();
  // the friend's ways of throwing. Never named in the game; a new one each game.
  const STYLES = {
    steady: { every: 1.15, sx: 10, sy: 11, lead: 0.8, pickLit: 0.7, far: 0.2 },
    breezy: { every: 1.3, sx: 14, sy: 15, lead: 0.5, pickLit: 0.5, far: 0.15 },
    dreamy: { every: 1.5, sx: 19, sy: 19, lead: 0.2, pickLit: 0.3, far: 0.1 },
  };

  // ---------------- the game ----------------
  // G: { duo, friend, style, turn (0 you, 1 friend), scores: [yours, theirs], left, score, tray, seed }
  let G = null, S = B.world({ seed: 7 }), phase = 'menu';
  let clock = 0, timers = [], hurry = false, show = null, pops = [], ballK = 0, palWait = 0, lastSay = -9;
  const hand = { x: 180, tx: 180, back: 0, spin: 0 };
  const after = (sec, fn) => timers.push({ t: clock + sec, fn });
  const durOf = (g) => (g.duo ? K.duo : K.solo);
  const validGame = (g) => g && typeof g === 'object' && typeof g.duo === 'boolean' && (g.turn === 0 || (g.turn === 1 && g.duo)) && typeof g.friend === 'string' && ID.test(g.friend) && !!STYLES[g.style]
    && Array.isArray(g.scores) && g.scores.length === 2 && g.scores.every((n) => n === null || (Number.isInteger(n) && n >= 0 && n < 1e6))
    && Number.isFinite(g.left) && g.left >= 0 && g.left <= durOf(g) && Number.isInteger(g.score) && g.score >= 0 && g.score < 1e6 && Number.isInteger(g.tray) && g.tray >= 0 && g.tray <= K.trayMax
    && !(g.left <= 0 && g.tray <= 0);
  if (!validGame(SAVE.game)) SAVE.game = null;

  function say(text, force) { if (!force && clock - lastSay < 2.2) return; lastSay = clock; $('say').textContent = text; }
  function drawFriend() {
    const id = G ? G.friend : SAVE.friend;
    $('friendFace').innerHTML = faceSvg(id); $('friendFace').style.display = G && !G.duo ? 'none' : ''; $('palFace').innerHTML = faceSvg(SAVE.friend);
    $('palLine').textContent = `${nameOf(SAVE.friend)} is here today.`;
    if ($('pals').open) drawPals();
  }
  function drawPals() {
    $('palList').innerHTML = CAST.map((f) => `<button class="pal-card" role="radio" data-k="${f.id}" aria-checked="${f.id === SAVE.friend}"><span class="head">${faceSvg(f.id)}</span><span class="nm">${esc(f.name)}</span></button>`).join('');
  }
  // friends don't watch and cheer any more (Jaime, 2026-12-28: grown-up, not kiddish): on your own the bubble is the
  // booth's plain voice; with a friend, they speak for themselves on their own turn
  const menuLine = () => `${nameOf(SAVE.friend)}: "Fancy a go at the clown booth? Take turns with me, or throw on your own."`;
  $('palList').addEventListener('click', (e) => {
    const b = e.target.closest('.pal-card'); if (!b) return;
    SAVE.friend = b.dataset.k; persist(); $('pals').close(); drawFriend();
    if (phase === 'menu') say(menuLine(), true);
  });
  const openPals = () => { drawPals(); $('pals').showModal(); };
  $('palBtn').addEventListener('click', openPals); $('palFace').addEventListener('click', openPals);

  function menu() {
    phase = 'menu'; G = null; S = B.world({ seed: 7 }); show = null; timers = []; hurry = false; pops = []; dropPull();
    $('endCard').hidden = true; $('startCard').hidden = false; $('skip').classList.remove('on'); SND.music.rest(false);
    $('contBtn').hidden = !SAVE.game;
    if (SAVE.game) $('contBtn').textContent = SAVE.game.duo ? `Carry on with ${nameOf(SAVE.game.friend)}` : 'Carry on';
    $('bestLine').hidden = !SAVE.best; $('bestLine').textContent = SAVE.best ? `Your best: ${SAVE.best}` : '';
    drawFriend(); say(menuLine(), true);
  }
  function newGame(duo) {
    G = { duo, friend: SAVE.friend, style: pick(Object.keys(STYLES)), turn: 0, scores: [null, null], left: duo ? K.duo : K.solo, score: 0, tray: K.trayMax, seed: (Math.random() * 1e9) | 0 };
    begin(true);
  }
  function begin(fresh) {
    $('startCard').hidden = true; $('endCard').hidden = true; show = null; timers = []; hurry = false; pops = []; SND.music.rest(false);
    SAVE.game = G; persist(); drawFriend();
    const n = nameOf(G.friend);
    if (fresh) say(G.duo ? `${n}: "You go first! Pull back, then swing forward to throw."` : 'Pull back, then swing forward to throw.', true);
    else say(G.duo ? `${n}: "Back to our game! ${G.turn === 0 ? 'Your throw.' : 'My go, I think.'}"` : 'Back to your game. Your throw.', true);
    round();
  }
  // one go at the booth, yours or the friend's
  function round() {
    S = B.world({ dur: durOf(G), left: G.left, score: G.score, tray: G.tray, seed: G.seed + G.turn * 101 });
    hurry = false; pops = []; hand.tx = 180; hand.x = 180; hand.back = 0; dropPull();
    if (G.turn === 0) phase = 'play';
    else {
      phase = 'pal'; palWait = 1.1; SND.friend();
      say(`${nameOf(G.friend)}: "${pick(['My turn! Here goes...', 'Ooh, my go!', 'Watch this!', 'Let me line one up...'])}"`, true);
    }
  }
  function keep() { if (!G || phase === 'show' || phase === 'end') return; G.left = Math.max(0, Math.round(S.left * 10) / 10); G.score = S.score; G.tray = S.tray; SAVE.game = (G.left <= 0 && G.tray <= 0) ? null : G; persist(); }
  function roundDone() {
    G.scores[G.turn] = S.score;
    if (G.duo && G.turn === 0) {
      G.turn = 1; G.left = K.duo; G.score = 0; G.tray = K.trayMax; SAVE.game = G; persist();
      phase = 'swap';
      say(`${nameOf(G.friend)}: "${S.score} for you. My turn!"`, true);
      after(1.5, round);
    } else endGame();
  }

  // ---------------- shows ----------------
  const SHOWS = {
    best: { word: 'NEW HIGH SCORE!', dur: 4.8, bursts: [0.3, 1.2, 2.1, 3.0, 3.9], beats: 10, cheer: true },   // a third shorter (Jaime): it ends right after the last beat
    close: { word: 'NICE WORK!', dur: 2.8, bursts: [], beats: 0, cheer: false },
    duo: { word: 'WHAT A GAME!', dur: 4.8, bursts: [0.3, 1.6, 2.9], beats: 0, cheer: true },
  };
  function endGame() {
    phase = 'show'; SAVE.game = null;
    const mine = G.scores[0] | 0;
    G.oldBest = SAVE.best; G.newBest = !G.duo && mine > 0 && (!SAVE.best || mine > SAVE.best);
    if (G.newBest) { SAVE.best = mine; if (window.HOUSE_BESTS) HOUSE_BESTS.record('bonk-a-clown', 'best', 'score', mine); }
    G.stats = { hits: S.hits, throws: S.throws };
    SAVE.games = (SAVE.games | 0) + 1; persist();
    const kind = G.duo ? 'duo' : G.newBest ? 'best' : 'close', d = SHOWS[kind];
    for (const c of S.clowns) { c.st = 0; c.a = 0; c.lit = 0; c.wob = 0; }
    show = { kind, d, t: 0, at: performance.now(), bits: [], fired: 0, beat: 0, lastCount: -1, still: reduced(), loons: [] };
    if (kind === 'best' && !show.still) for (let i = 0; i < 7; i++) show.loons.push({ x: 0.08 + 0.84 * ((i * 0.37 + Math.random() * 0.1) % 1), at: 0.4 + i * 0.5 + Math.random() * 0.25, v: 0.3 + Math.random() * 0.1, ink: ['coral', 'butter', 'teal'][i % 3], sway: Math.random() * 6 });
    if (show.still) show.d = Object.assign({}, d, { dur: Math.min(d.dur, 2.4), bursts: [], beats: Math.min(d.beats, 4) });
    SND.music.rest(true);
    if (kind === 'best') SND.show(); else if (kind === 'duo') SND.fanfare(0.1); else SND.close(0.1);
    const nm = nameOf(G.friend);
    say(kind === 'duo' ? `${nm}: "Good game! That was fun."` : kind === 'best' ? 'A new high score!' : 'All done. Nice work!', true);
  }
  function burst(W, H) {
    const inks = ['coral', 'butter', 'sky', 'teal'], cols = ['#f4705a', '#ffd166', '#5cb9ea', '#4ecdc4'];
    for (const side of [-1, 1]) for (let i = 0; i < 20; i++) {
      const a = (-Math.PI / 2) + side * (0.25 + Math.random() * 0.6), v = H * (0.75 + Math.random() * 0.65), n = Math.floor(Math.random() * 4);
      show.bits.push({ x: W / 2 - side * W * 0.46, y: H * 0.98, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 9, c: cols[n], ink: inks[n], k: i % 4, s: 5 + Math.random() * 5 });
    }
  }
  function endShow() {
    if (!show) return;
    show = null; $('skip').classList.remove('on'); endCard();
  }
  function endCard() {
    phase = 'end';
    const mine = G.scores[0] | 0, theirs = G.scores[1] | 0, nm = nameOf(G.friend), hits = G.stats.hits;
    $('endTitle').textContent = G.duo ? 'What a game!' : G.newBest ? 'New high score!' : 'Nice work!';   // a friendly ending, no "So close!" (Jaime, 2026-12-30)
    if (window.HOUSE_BOARD) G.duo ? HOUSE_BOARD.clear($('endSub')) : HOUSE_BOARD.button($('endSub'), 'best');   // the app's Leaderboard button (house/js/leaderboard.js)
    $('endPills').innerHTML = G.duo ? `<span class="pill">You ${mine}</span><span class="pill">${esc(nm)} ${theirs}</span>` : `<span class="pill">You scored ${mine}</span>`;
    $('endSub').textContent = G.duo ? `${mine + theirs} points between you. ${mine === theirs ? 'A perfect tie!' : 'What a team!'}`
      : G.newBest ? (G.oldBest ? `You beat your old best of ${G.oldBest}. Hooray!` : 'Your very first best. Hooray!')
        : 'Every clown is back on its feet. Another go?';
    const c = $('endCard'); c.hidden = false; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    $('endBand').src = `img/show/end-card-${G.newBest || G.duo ? 'high' : 'close'}.svg?v=${window.BAC_VER || ''}`;
    SND.card();
  }
  $('againBtn').addEventListener('click', () => { const duo = G ? G.duo : false; newGame(duo); });
  $('homeBtn').addEventListener('click', menu);
  $('soloBtn').addEventListener('click', () => newGame(false));
  $('duoBtn').addEventListener('click', () => newGame(true));
  $('contBtn').addEventListener('click', () => { if (!SAVE.game) return; G = SAVE.game; begin(false); });

  // ---------------- the swing ----------------
  const cv = $('cv'), ctx = cv.getContext('2d');
  let W = 300, H = 500, DPR = 1, drag = null;
  function size() {
    const r = $('stage').getBoundingClientRect();
    W = Math.max(120, Math.round(r.width)); H = Math.max(160, Math.round(r.height)); DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); D.frame(W, H);
  }
  new ResizeObserver(size).observe($('stage')); size();
  const paused = () => document.hidden || !!document.querySelector('dialog[open]');
  const canThrow = () => phase === 'play' && !S.over && S.tray > 0 && !paused();
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
  const handAt = (px) => clamp(D.toBooth(px, 0).x, K.handMin, K.handMax);
  // what letting go now would do: null until the finger is swinging forward
  function shotFrom(d) {
    if (!d || !d.go) return null;
    const a = d.low, b = d.p, dx = b.x - a.x, up = a.y - b.y; if (up < SWING.commit) return null;
    let k = d.pts.length - 1; while (k > d.lowI && b.t - d.pts[k].t < 90) k--;
    const q = d.pts[Math.max(k, d.lowI)], dt = Math.max(16, b.t - q.t), ups = Math.max(0, (q.y - b.y) / dt * 1000);
    const full = clamp(D.V.u * K.H * SWING.fullFrac, SWING.fullMin, SWING.fullMax);
    const p = clamp((up - SWING.commit) / full + SWING.speedAdd * clamp((ups - SWING.speedFrom) / (SWING.speedTo - SWING.speedFrom), 0, 1), 0, 1);
    const ty = B.tyOf(p), hx = handAt(a.x), tx = clamp(hx + (dx / up) * (K.handY - ty), K.aimMin, K.aimMax);
    return { hx, tx, ty, p };
  }
  function throwBall(shot) {
    const b = B.toss(S, shot.hx, shot.tx, shot.ty); if (!b) return false;
    b.k = ballK++; hand.tx = shot.hx; hand.x = S.tray > 0 ? 284 : shot.hx; hand.back = 0;
    if (G && G.turn === 0 && !SAVE.thrown) { SAVE.thrown = true; persist(); }
    return true;
  }
  const mark = (d, p) => { d.low = p; d.lowI = d.pts.length - 1; };
  cv.addEventListener('pointerdown', (e) => {
    if (!canThrow() || drag) return;
    const p = pos(e); drag = { id: e.pointerId, touch: e.pointerType === 'touch', s: p, p, pts: [p], low: p, lowI: 0, go: false, back: 0, t: e.timeStamp };
    hand.tx = handAt(p.x);
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
  });
  cv.addEventListener('pointermove', (e) => {
    const d = drag; if (!d || e.pointerId !== d.id) return;
    if (!canThrow()) return;
    const p = pos(e); d.p = p; d.pts.push(p); if (d.pts.length > 240) { d.pts.shift(); d.lowI = Math.max(0, d.lowI - 1); }
    if (!d.go) {
      if (p.y >= d.low.y) mark(d, p);                                             // still drawing back
      else if (d.low.y - p.y > SWING.commit) { d.go = true; SND.buzz('select'); SND.tap(); }   // the forward swing begins
    } else if (p.y > d.low.y - 6) { d.go = false; mark(d, p); }                   // came all the way back: a new backswing
    d.back = Math.max(d.back, d.low.y - d.s.y);
    if (!d.go) hand.tx = handAt(d.low.x);                                         // the ball slides along the tray under the finger
    hand.back = clamp((p.y - d.s.y) / SWING.backPx, 0, 1) * 12;
  });
  function letGo(d, cancelled) {
    hand.back = 0;
    if (cancelled || !canThrow()) return;
    const shot = shotFrom(d);
    if (shot) throwBall(shot);
    else if (d.back > SWING.dead) say('Now swing forward!', true);
  }
  const lift = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    letGo(d, e.type === 'pointercancel');
  };
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
  // safety net (as in Roly Poly Lanes, Teeny Golf and Snug Lunch): with no finger on the glass nothing can be held. If the
  // lift never arrived, finish the swing as it was (or drop it), and never keep a swing while the app is in the background.
  document.addEventListener('touchend', (e) => {
    if (drag && drag.touch && e.touches.length === 0) setTimeout(() => { const d = drag; if (d && d.touch) { drag = null; letGo(d, false); } }, 0);
  });
  function dropPull() { drag = null; hand.back = 0; }
  document.addEventListener('touchcancel', (e) => { if (drag && drag.touch && e.touches.length === 0) dropPull(); });
  document.addEventListener('touchstart', (e) => {   // a fresh first finger while we think one is already down: the old swing is stale
    if (drag && drag.touch && e.touches.length === 1 && e.changedTouches.length === 1 && e.timeStamp - drag.t > 250) dropPull();   // (the touches' own times, so a busy phone can't make a fresh swing look stale)
  }, { capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { dropPull(); keep(); } });
  window.addEventListener('pagehide', () => { dropPull(); keep(); }); window.addEventListener('blur', dropPull);
  // a tap skips a show (after its grace), or hurries the friend along
  function tapAnywhere(e) {
    SND.music.start();
    if (e.target.closest && e.target.closest('button, a, dialog, .card')) return;
    if (show) { if (performance.now() - show.at >= GRACE * 1000) endShow(); return; }
    if (phase === 'pal' || phase === 'swap') hurry = true;
  }
  document.addEventListener('pointerdown', tapAnywhere);
  document.addEventListener('keydown', (e) => {
    SND.music.start();
    if (show && ['Enter', ' ', 'Escape'].includes(e.key)) { if (performance.now() - show.at >= GRACE * 1000) { e.preventDefault(); endShow(); } return; }
    // keyboard throwing: arrows slide the ball along the tray; 1, 2, 3 throw at the near, middle and far shelf
    if (!canThrow() || drag || (e.target.closest && e.target.closest('button, a, input'))) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); hand.tx = clamp(hand.tx + (e.key === 'ArrowLeft' ? -SWING.step : SWING.step), K.handMin, K.handMax); }
    else if (['1', '2', '3', ' ', 'ArrowUp'].includes(e.key)) {
      e.preventDefault(); if (e.repeat) return;
      const r = e.key === '1' ? 0 : e.key === '3' ? 2 : 1, R = K.rows[r];
      throwBall({ hx: hand.tx, tx: hand.tx, ty: R.y - K.hitCy * R.s });
    }
  });

  // ---------------- the loop ----------------
  const POP = { life: 0.95 };
  function events() {
    const you = G && G.turn === 0, nm = G ? nameOf(G.friend) : '';
    for (const ev of S.ev) {
      if (ev.t === 'toss') SND.toss(ev.p);
      else if (ev.t === 'hit') {
        SND.squeak(ev.id, ev.lit);
        pops.push({ x: ev.x, y: ev.y, text: '+' + ev.pts, t: 0, life: POP.life, big: ev.lit, ink: ev.lit ? 'butter' : 'coral' });
        pops.push({ star: true, row: ev.row, x: ev.bx, y: ev.by, t: 0, life: 0.26 });
        if (ev.lit) say(you ? 'A lit-up clown: triple points.' : `${nm}: "A lit-up one! Lucky me!"`);
      } else if (ev.t === 'clear') {
        SND.clear(); pops.push({ x: ev.x, y: ev.y, text: 'Whole shelf! +' + ev.pts, t: 0, life: 1.5, big: true, ink: 'teal' });
        if (!you) say(`${nm}: "The whole shelf! Did you see?"`, true);
      } else if (ev.t === 'miss') SND.bonk(ev.kind);
      else if (ev.t === 'serve') { SND.serve(); if (S.tray === 1) hand.x = 284; }
      else if (ev.t === 'pop') SND.pop(ev.id);
      else if (ev.t === 'lit') { SND.lit(); if (you && !SAVE.sawLit) { SAVE.sawLit = true; say('See the lights? That clown is worth triple for a moment.', true); } }
      else if (ev.t === 'sec') { if (ev.left <= 5) SND.tick(); keep(); }
      else if (ev.t === 'time') { SND.bell(); keep(); say(you ? (ev.tray > 0 ? 'Time! Throw your last balls.' : 'Time!') : `${nm}: "${ev.tray > 0 ? 'Time! Just my last ones.' : 'Time!'}"`, true); }
      else if (ev.t === 'over') roundDone();
    }
    S.ev.length = 0;
  }
  function update(dt) {
    if (paused()) return;
    clock += dt;
    const due = timers.filter((t) => t.t <= clock); timers = timers.filter((t) => t.t > clock); due.forEach((t) => t.fn());
    hand.x += (hand.tx - hand.x) * Math.min(1, dt * 16); hand.spin += (hand.tx - hand.x) * dt * 0.9;
    for (const p of pops) p.t += dt; pops = pops.filter((p) => p.t < p.life);
    if (phase === 'play' || phase === 'pal') {
      const sp = phase === 'pal' && hurry ? HURRY : 1; let left = dt * sp;
      while (left > 1e-6 && (phase === 'play' || phase === 'pal')) {
        const h = Math.min(left, 1 / 60); left -= h;
        if (phase === 'pal') {
          palWait -= h;
          if (palWait <= 0 && S.tray > 0 && !S.over) { const sh = B.botShot(S, STYLES[G.style]); if (sh) throwBall(sh); palWait = STYLES[G.style].every * (0.8 + 0.4 * Math.random()); }
        }
        B.step(S, h); events();
      }
    } else { S.t += dt; for (const c of S.clowns) if (c.wob > 0) c.wob = Math.max(0, c.wob - dt * 1.8); }   // the shelves keep sliding on the menu and after a game
    if (show) {
      const d = show.d; show.t += dt;
      while (show.fired < d.bursts.length && show.t >= d.bursts[show.fired]) { show.fired++; burst(W, H); SND.cannon(); }   // each confetti cannon gets a soft pfup
      // buzzes on the beat, sent here so a skipped show stops buzzing at once
      while (show.beat < d.beats && show.t >= 0.02 + show.beat * 0.5) { SND.buzz(show.beat % 4 === 0 ? 'medium' : 'light'); show.beat++; }
      for (const b of show.bits) { b.vy += H * 1.5 * dt; b.vx *= 1 - 0.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; }
      show.bits = show.bits.filter((b) => b.y < H + 30);
      if (show.t > GRACE) $('skip').classList.add('on');
      if (show.t >= d.dur) endShow();
    }
  }

  const text = (str, x, y, px, fill, align) => D.text(ctx, str, x, y, px, fill, align);
  function drawShow() {
    const d = show.d, t = show.t, out = clamp((d.dur - t) / 0.35, 0, 1), INK = D.INK;
    ctx.fillStyle = `rgba(60,40,30,${0.22 * Math.min(1, t / 0.25) * out})`; ctx.fillRect(0, 0, W, H);
    // the sign drops in on two cords, with a row of bulbs that swap slowly (no flashing)
    const bw = Math.min(W * 0.88, 380), drop = show.still ? 1 : clamp(t / 0.55, 0, 1), back = 1 + 2.2 * Math.pow(drop - 1, 3) + 1.2 * Math.pow(drop - 1, 2);
    const swap = show.still ? 0 : Math.floor(t / 0.5) % 2, pic = (show.kind === 'close' ? 'win-sign-teal-' : 'win-sign-coral-') + (swap ? 'b' : 'a'), P = D.ART[pic];
    const bh = P ? bw * P.h / P.w : bw * 0.3, cy = -bh + (H * 0.3 + bh) * back - (1 - out) * (H * 0.6), x0 = W / 2 - bw / 2, y0 = cy - bh / 2;
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    for (const sx of [-0.32, 0.32]) { ctx.beginPath(); ctx.moveTo(W / 2 + sx * bw, 0); ctx.lineTo(W / 2 + sx * bw, y0 + 4); ctx.stroke(); }
    if (P) D.art(ctx, pic, x0 + P.ax * bw / P.w, y0 + P.ay * bw / P.w, bw / P.w);
    else {
      D.box(ctx, x0, y0, bw, bh, 18, show.kind === 'close' ? '#ffc94a' : '#e8573d', 3);
      D.box(ctx, x0 + 10, y0 + 10, bw - 20, bh - 20, 11, '#fff4dc', 2.2);
      for (let i = 0; i < 9; i++) for (const yy of [y0 + 5, y0 + bh - 5]) D.dot(ctx, x0 + 22 + (bw - 44) * i / 8, yy, 3.6, (i + swap) % 2 ? '#ffd166' : '#fffaf3', 1.4);
    }
    const word = d.word; let px = bh * 0.36;
    ctx.font = `600 ${px}px ${D.FONT}`; px *= Math.min(1, bw * 0.74 / (ctx.measureText(word).width * 1.06));
    ctx.font = `600 ${px}px ${D.FONT}`;
    const widths = [...word].map((ch) => ctx.measureText(ch).width + px * 0.03), total = widths.reduce((s, w) => s + w, 0);
    let x = W / 2 - total / 2;
    [...word].forEach((ch, i) => {
      const hop = show.still || show.kind === 'close' ? 0 : Math.max(0, Math.sin(t * 5.2 - i * 0.55)) * px * 0.14;
      text(ch, x + widths[i] / 2, cy + px * 0.04 - hop, px, i % 2 ? '#e0574b' : '#f0745c'); x += widths[i];
    });
    // the scores count up
    const k = show.still ? 1 : clamp((t - (show.kind === 'close' ? 0.5 : 1.2)) / (show.kind === 'best' ? 2.0 : show.kind === 'duo' ? 1.8 : 1.0), 0, 1), e = 1 - Math.pow(1 - k, 2), y = cy + bh / 2 + 62 + (1 - out) * H * 0.7;
    const cols = G.duo ? [['You', G.scores[0] | 0], [nameOf(G.friend), G.scores[1] | 0]] : [['You scored', G.scores[0] | 0]];
    cols.forEach(([label, val], i) => {
      const cx = W / 2 + (cols.length === 1 ? 0 : (i ? 1 : -1) * Math.min(W * 0.23, 90)), w = Math.min(150, W * 0.42);
      D.box(ctx, cx - w / 2, y - 40, w, 80, 16, '#fffaf3', 2.5);
      text(label, cx, y - 21, D.fit(ctx, label, w - 16, 15), '#8a6a55'); text(String(Math.round(val * e)), cx, y + 11, 34, '#e0574b');
    });
    const step = Math.floor(e * 14);
    if (k > 0 && k < 1 && step !== show.lastCount) { show.lastCount = step; SND.count(step % 8); }
    // balloons drift up past the booth in the big show
    for (const l of show.loons) {
      const k = t - l.at; if (k < 0) continue;
      const u = D.V.u * 1.25, y = H + 30 * u - k * l.v * H; if (y < -80 * u) continue;
      ctx.globalAlpha = out; D.art(ctx, 'balloon-' + l.ink, l.x * W + Math.sin(k * 1.6 + l.sway) * 7 * u, y, u, Math.sin(k * 1.6 + l.sway) * 0.07); ctx.globalAlpha = 1;
    }
    for (const b of show.bits) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c;
      if (D.has('confetti-star-' + b.ink)) D.art(ctx, `confetti-${['star', 'dot', 'strip', 'triangle'][b.k]}-${b.ink}`, 0, 0, b.s / 5);
      else if (b.k === 0) { D.star(ctx, b.s); ctx.fill(); } else if (b.k === 1) { ctx.beginPath(); ctx.arc(0, 0, b.s * 0.6, 0, 7); ctx.fill(); }
      else if (b.k === 2) ctx.fillRect(-b.s, -b.s * 0.35, b.s * 2, b.s * 0.7);
      else { ctx.beginPath(); ctx.moveTo(0, -b.s); ctx.lineTo(b.s * 0.9, b.s * 0.7); ctx.lineTo(-b.s * 0.9, b.s * 0.7); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
  }
  function drawGuide() {
    const INK = D.INK, V = D.V;
    const ring = (x, y, a = 1) => { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = '#fffaf3'; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = INK; ctx.stroke(); ctx.globalAlpha = 1; };
    const cord = (x0, y0, x1, y1, a) => { const px = x1 - x0, py = y1 - y0, len = Math.hypot(px, py); ctx.fillStyle = '#fffaf3'; ctx.globalAlpha = a; for (let d = 12; d < len - 14; d += 11) { ctx.beginPath(); ctx.arc(x0 + px * d / len, y0 + py * d / len, 2.8, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; };
    const shot = shotFrom(drag);
    if (drag) {
      if (drag.low.y - drag.s.y > 6) cord(drag.s.x, drag.s.y, drag.low.x, drag.low.y, drag.go ? 0.45 : 0.95);
      ring(drag.p.x, drag.p.y, 0.9);
    }
    if (shot) D.guide(ctx, shot);
    else if (!SAVE.thrown && !drag && S.tray > 0 && !S.started) {
      // first time: a finger mark draws back from the ball, then swings forward past it, and the arc shows where it would land
      const q = D.toScreen(hand.x, K.handY), far = Math.min(54 * V.u, H - q.y - 22), ph = reduced() ? 0.72 : (clock * 0.42) % 1, sm = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
      const fade = ph < 0.08 ? ph / 0.08 : ph > 0.88 ? Math.max(0, (1 - ph) / 0.12) : 1;
      const backK = sm(ph / 0.38), fwd = sm((ph - 0.46) / 0.26), y = q.y + far * backK - (far + 96 * V.u) * fwd;
      cord(q.x, q.y, q.x, q.y + far * backK, 0.9 * fade * (1 - fwd * 0.6));
      ring(q.x, y, fade);
      if (ph > 0.5) D.guide(ctx, { hx: hand.x, tx: hand.x, ty: B.tyOf(0.1 + 0.48 * fwd) }, fade);
    }
    return shot;
  }
  const clockText = (s) => { const n = Math.ceil(s - 1e-6); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); };
  function marquee() {
    if (phase === 'menu') return { big: TITLE };
    if (!G) return { big: TITLE };
    const pal = G.turn === 1, who = pal ? nameOf(G.friend).toUpperCase() : 'YOU';
    if (phase === 'show' || phase === 'end') return { big: TITLE };
    if (phase === 'swap') return { big: nameOf(G.friend).toUpperCase() + "'S TURN" };
    if (S.timeUp) return S.tray > 0 ? { big: 'LAST BALLS!' } : { big: "TIME'S UP!" };
    if (!S.started) return pal ? { big: who + "'S TURN" } : { big: 'Step right up!', small: 'The clock starts with your first throw', stars: true };
    if (G.duo) return { big: pal ? who + "'S TURN" : 'YOUR TURN' };
    return { big: TITLE };
  }
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    const still = reduced(), playing = phase === 'play' || phase === 'pal';
    const shot = phase === 'play' ? shotFrom(drag) : null, band = shot ? B.bandOf(shot.ty) : -1;
    D.scene(ctx, W, H, {
      S, t: clock, still, ballK, pops, marquee: marquee(), cheer: !!(show && show.d.cheer), party: show && show.kind === 'best' ? clamp(show.t / 0.7, 0, 1) * clamp((show.d.dur - show.t) / 0.4, 0, 1) : 0,
      hand: { x: hand.x, back: hand.back, spin: hand.spin, show: playing || phase === 'menu' },
      timer: clockText(G && phase !== 'menu' ? S.left : K.solo), score: String(S.score), mark: band >= 0 ? band : undefined,
    });
    if (phase === 'play') drawGuide();
    if (show) drawShow();
  }
  let last = 0, manual = false;
  function loop(ts) {
    requestAnimationFrame(loop);
    if (manual) return;
    const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    update(dt); render();
  }

  // ---------------- sheets ----------------
  // How to play: opens at the top, and a tap anywhere on it (or around it) closes it, like every house game
  const openHelp = () => { $('help').showModal(); $('help').scrollTop = 0; };
  $('helpBtn').addEventListener('click', openHelp);
  $('help').addEventListener('click', () => $('help').close());
  $('setBtn').addEventListener('click', () => {
    $('optSound').checked = SND.on; $('optMusic').checked = SND.music.on;
    $('menuBtn').hidden = !G || phase === 'menu';
    $('settings').showModal();
  });
  $('optSound').addEventListener('change', (e) => { SND.set(e.target.checked); SAVE.sound = e.target.checked; persist(); if (e.target.checked) SND.tap(); });
  $('optMusic').addEventListener('change', (e) => { SAVE.music = e.target.checked; SND.music.set(SAVE.music); persist(); });
  // back to the start card: a game in play is kept for Carry on
  $('menuBtn').addEventListener('click', () => { $('settings').close(); keep(); menu(); });
  // the other sheets close on a tap outside them
  document.querySelectorAll('dialog.sheet:not(#help)').forEach((dlg) => dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }));

  // for the tuning runs and the capture script
  window.__clown = {
    get G() { return G; }, get phase() { return phase; }, get S() { return S; }, get show() { return show; }, get save() { return SAVE; }, get hand() { return hand; }, get drag() { return drag; },
    SWING, STYLES, shotFrom: () => shotFrom(drag),
    toss(tx, ty, hx) { return canThrow() && throwBall({ hx: hx == null ? tx : hx, tx, ty }); },
    manual(on) { manual = on; }, tick(dt) { update(dt); render(); }, freeze(on) { S.frozen = !!on; },
  };
  // for the test robot, on this computer only: end the round now with a score, so the end show plays
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__clown.finish = (score = 500) => { if (phase !== 'play' || !G) return false; G.scores[0] = score; endGame(); return true; };

  menu();
  D.load(window.BAC_VER).then(() => { /* the artist's pictures take over from the stand-ins as soon as they are in */ });
  if (!SAVE.seenHelp) { SAVE.seenHelp = true; persist(); openHelp(); }
  requestAnimationFrame(loop);
})();
