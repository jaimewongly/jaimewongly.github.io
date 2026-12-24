// Pinball prototype: the game loop, touch controls, the gentle three-ball game and placeholder drawing.
(() => {
  'use strict';
  const P = window.PB_PHYS, PH = P.PH, SND = window.SND;
  const $ = (id) => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d'), stage = $('stage');
  const INK = '#7a4e32';
  const COL = { rail: '#c08a5c', field: '#fff6e4', lane: '#f6e6c8', apron: '#d9a877', bumper: '#9fd9c0', bumperHit: '#c7ecdc', cap: '#fffaf3',
    sling: '#f08a72', slingHit: '#f7b3a2', flip: '#f7cf6b', star: '#f7cf6b', starOff: '#efe2c8', ball: '#8ecbe6', ballShade: '#eaf6fb',
    plunger: '#f08a72', net: '#9fd9c0', sky: '#a9d3ea' };

  // ---- rules (all in one place) ----
  const RULES = {
    BALLS: 3,              // balls per game
    SAVER: 10,             // seconds after a ball leaves the lane when a drain is free
    BUMPER: 100, SLING: 50, STAR: 250, ALL_STARS: 1000,
    NEXT_BALL: 1.0,        // seconds between a drain and the next ball
    END_BEAT: 1.1,         // seconds between the last drain and the end card
    PULL_PX: 90,           // drag length for a full plunger pull (grows a little on iPad)
  };
  const BEST_KEY = 'pinball-proto.best';
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const T = P.makeTable();
  let ball = null, score = 0, shown = 0, ballsLeft = RULES.BALLS, best = 0;
  let phase = 'ready';              // ready (ball on the plunger) | play | wait (between balls) | over
  let tNow = 0, saverUntil = 0, wait = 0, stillT = 0, pull = 0, pullTick = 0, plungerPtr = null, keyPull = false;
  let popups = [], confetti = [], party = 0, starsReset = 0;
  const lastSnd = {};
  try { best = +localStorage.getItem(BEST_KEY) || 0; } catch (e) { /* private mode */ }

  // ---- layout: the table fills the stage, drawn at the device's pixel ratio ----
  let scale = 1, dpr = 1;
  function fit() {
    const r = stage.getBoundingClientRect();
    scale = Math.max(0.3, Math.min(r.width / T.W, r.height / T.H));
    dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.style.width = Math.round(T.W * scale) + 'px'; cv.style.height = Math.round(T.H * scale) + 'px';
    cv.width = Math.round(T.W * scale * dpr); cv.height = Math.round(T.H * scale * dpr);
  }
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', fit);

  // ---- little helpers ----
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  function say(t) { $('say').textContent = t; }
  function sound(name, gap, ...a) {   // never the same sound twice inside `gap` seconds (a ball can rattle)
    if (tNow - (lastSnd[name] || -9) < gap) return;
    lastSnd[name] = tNow; SND[name](...a);
  }
  function chips() {
    $('scoreChip').textContent = 'Score ' + fmt(shown);
    $('bestChip').textContent = 'Best ' + fmt(Math.max(best, 0));
    const dots = $('ballChip').querySelectorAll('.dot');
    dots.forEach((d, i) => d.classList.toggle('on', i < ballsLeft));
    $('ballChip').setAttribute('aria-label', 'Balls left: ' + ballsLeft);
  }
  function add(points, x, y) {
    score += points;
    popups.push({ x, y, t: 0, text: '+' + points });
    if (popups.length > 8) popups.shift();
  }

  // ---- the game ----
  function newGame() {
    score = 0; shown = 0; ballsLeft = RULES.BALLS; party = 0; confetti = []; popups = [];
    T.stars.forEach((s) => { s.lit = false; });
    $('endCard').hidden = true;
    serve('Pull down and let go to launch');
  }
  function serve(text) {
    ball = P.newBall(T); ball.y -= 46;          // it drops onto the plunger
    phase = 'ready'; saverUntil = 0; stillT = 0; pull = 0; plungerPtr = null;
    say(text); chips();
    if (SND.ctx) SND.ready();   // not before the first touch: sound may only start from a tap
  }
  function launch() {
    if (!ball || !P.atRest(T, ball)) return;
    ball.vy = -P.launchSpeed(pull);
    SND.launch(pull);
    say('');
  }
  function onDrain() {
    const saved = tNow < saverUntil;
    ball = null; phase = 'wait';
    if (saved) {                                  // an early slip is free: the ball comes straight back
      SND.saved(); wait = 0.7; say('Whoops! That one is free. Here it comes again.');
      return;
    }
    SND.drain();
    ballsLeft = Math.max(0, ballsLeft - 1); chips();
    if (ballsLeft > 0) { wait = RULES.NEXT_BALL; say(ballsLeft === 1 ? 'Last ball! You can do it.' : 'Next ball coming up.'); }
    else { wait = RULES.END_BEAT; say('Oh no! That was the last ball.'); }
  }
  function afterWait() {
    if (ballsLeft > 0) { serve(ballsLeft === 1 && tNow >= saverUntil ? 'Last ball! Pull down and let go.' : 'Pull down and let go to launch'); return; }
    endGame();
  }
  function endGame() {
    phase = 'over'; shown = score;
    T.flippers.forEach((f) => { f.held = false; }); ptrs.clear();
    const isBest = score > best, old = best;
    if (isBest) { best = score; try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) { /* fine */ } }
    chips();
    $('endTitle').textContent = isBest ? 'New high score!' : 'So close!';
    $('endScore').textContent = 'Score ' + fmt(score);
    $('endBest').textContent = 'Best ' + fmt(best);
    $('endSub').textContent = isBest ? (old > 0 ? 'You beat your old best of ' + fmt(old) + '. Hooray!' : 'Your very first best. Hooray!')
      : 'Just ' + fmt(best - score + 1) + ' more for a new best. Nice playing!';
    $('endCard').hidden = false;
    say('');
    if (isBest) { SND.fanfare(); SND.card(2.1); startParty(); } else { SND.close(); }
  }
  // the high-score party: flat stars and dots drifting down for a good long while (no flashing, no glow)
  function startParty() {
    party = 8;
    if (reduced) return;
    const cols = ['#f7cf6b', '#9fd9c0', '#f08a72', '#a9d3ea', '#fffaf3'];
    for (let i = 0; i < 70; i++) confetti.push({ x: Math.random() * T.W, y: -20 - Math.random() * 520, vy: 70 + Math.random() * 70, sway: Math.random() * 6.28,
      r: 4 + Math.random() * 4, c: cols[i % cols.length], star: i % 3 === 0, rot: Math.random() * 6.28 });
  }

  const ev = [];
  function tick(dt) {
    tNow += dt;
    ev.length = 0;
    const res = P.step(T, phase === 'over' ? null : ball, dt, ev);
    for (const e of ev) {
      const k = e[0];
      if (k === 'bumper') { const b = T.bumpers[e[2]]; b.hitT = tNow; add(RULES.BUMPER, b.x, b.y - 26); sound('bumper', 0.06, e[2]); }
      else if (k === 'sling') { T.tri[e[2]].hitT = tNow; add(RULES.SLING, e[2] ? 262 : 74, 450); sound('sling', 0.09); }
      else if (k === 'wall') { if (e[1] > 150) sound('wall', 0.07, e[1]); if (e[1] > 520 && tNow - (lastSnd.wallBuzz || -9) > 0.12) { lastSnd.wallBuzz = tNow; SND.buzz('light'); } }
      else if (k === 'star') {
        const s = T.stars[e[2]];
        if (!s.lit && !starsReset) {
          s.lit = true; add(RULES.STAR, s.x, s.y - 22);
          if (T.stars.every((q) => q.lit)) { add(RULES.ALL_STARS, 168, 330); SND.stars(); starsReset = tNow + 1.4; say('All three stars! Lovely.'); }
          else SND.star(e[2]);
        }
      } else if (k === 'out') { phase = 'play'; saverUntil = tNow + RULES.SAVER; }
    }
    if (starsReset && tNow > starsReset) { starsReset = 0; T.stars.forEach((s) => { s.lit = false; }); }
    if (res === 'drain') onDrain();
    if (phase === 'wait') { wait -= dt; if (wait <= 0) afterWait(); }
    // the keyboard plunger fills while the key is held
    if (keyPull && ball && P.atRest(T, ball)) setPull(Math.min(1, pull + dt / 0.9));
    // a ball that somehow comes to rest out on the table gets a tiny nudge (a held flipper may cradle it)
    if (ball && !ball.inLane && Math.hypot(ball.vx, ball.vy) < 14 && !T.flippers.some((f) => f.held)) {
      stillT += dt;
      if (stillT > 1.6) { ball.vx += (ball.x < 168 ? 1 : -1) * 90; ball.vy -= 160; stillT = 0; }
    } else stillT = 0;
    for (const p of popups) p.t += dt;
    if (popups.length && popups[0].t > 0.9) popups.shift();
    if (party > 0) {
      party -= dt;
      for (const c of confetti) { c.y += c.vy * dt; c.sway += dt * 2; c.rot += dt * 1.2; if (c.y > T.H + 20 && party > 2) c.y = -20; }
    }
    if (shown < score) shown = Math.min(score, shown + Math.max(10, (score - shown) * 6) * dt);
  }

  // ---- controls: tap the left or right half for a flipper; drag down to pull the plunger ----
  const ptrs = new Map();
  function setFlippers(fromKeys) {
    T.flippers.forEach((f, i) => {
      let held = !!keys[i];
      for (const p of ptrs.values()) if (p.side === i) held = true;
      if (held && !f.held) { SND.flip(f.side); SND.buzz('select'); }
      f.held = held;
    });
  }
  function setPull(v) {
    const q = Math.floor(v * 4);
    if (q > pullTick && v > pull) SND.tick(q);
    pullTick = q; pull = v;
  }
  const blocked = (e) => phase === 'over' || (e.target.closest && e.target.closest('button, a, dialog, .card, header'));
  window.addEventListener('pointerdown', (e) => {
    if (blocked(e) || $('help').open) return;
    SND.unlock();
    ptrs.set(e.pointerId, { side: e.clientX < window.innerWidth / 2 ? 0 : 1, y0: e.clientY });
    setFlippers();
    if (plungerPtr === null && ball && P.atRest(T, ball)) { plungerPtr = e.pointerId; pull = 0; pullTick = 0; }
  });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== plungerPtr) return;
    const p = ptrs.get(e.pointerId); if (!p) return;
    setPull(P.clamp((e.clientY - p.y0) / (RULES.PULL_PX * Math.min(1.5, Math.max(1, scale))), 0, 1));
  });
  function up(e) {
    if (e.pointerId === plungerPtr) {
      if (pull > 0.06 && e.type !== 'pointercancel') launch();
      pull = 0; pullTick = 0; plungerPtr = null;
    }
    ptrs.delete(e.pointerId); setFlippers();
  }
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  window.addEventListener('blur', () => { ptrs.clear(); keys[0] = keys[1] = false; keyPull = false; setFlippers(); });
  // iPhone: stop the long-press menu, text selection and double-tap zoom on the table
  stage.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  const keys = [false, false];
  const keySide = (e) => (e.code === 'ArrowLeft' || e.code === 'KeyZ' ? 0 : e.code === 'ArrowRight' || e.code === 'KeyM' || e.code === 'Slash' ? 1 : -1);
  const isPullKey = (e) => e.code === 'Space' || e.code === 'ArrowDown';
  window.addEventListener('keydown', (e) => {
    if (phase === 'over' || $('help').open || e.repeat) return;
    const s = keySide(e);
    if (s >= 0) { keys[s] = true; setFlippers(); e.preventDefault(); }
    else if (isPullKey(e)) { if (!keyPull) { keyPull = true; pull = 0; pullTick = 0; } e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    const s = keySide(e);
    if (s >= 0) { keys[s] = false; setFlippers(); }
    else if (isPullKey(e) && keyPull) { keyPull = false; if (pull > 0.06) launch(); pull = 0; pullTick = 0; }
  });

  $('againBtn').addEventListener('click', () => { SND.tap(); newGame(); });
  $('helpBtn').addEventListener('click', () => $('help').showModal());
  $('soundBtn').addEventListener('click', () => { SND.set(!SND.on); $('soundBtn').setAttribute('aria-pressed', String(SND.on)); if (SND.on) SND.tap(); });
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());

  // ---- drawing (placeholders in the house style: flat fills, one brown outline, no glows) ----
  function path(pts, close) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (close) ctx.closePath(); }
  function blob(x, y, r, fill, lw = 2) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fillStyle = fill; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); } }
  function starPath(x, y, r, rot = -Math.PI / 2) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = rot + (i * Math.PI) / 5, q = i % 2 ? r * 0.5 : r; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
    ctx.closePath();
  }
  function draw() {
    const k = scale * dpr;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, T.W, T.H);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // the cabinet: rail, then the playfield
    path(T.outer, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.stroke();
    ctx.strokeStyle = COL.rail; ctx.lineWidth = 12; ctx.stroke();
    ctx.fillStyle = COL.field; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    // the launch lane
    ctx.fillStyle = COL.lane; ctx.fillRect(PH.LANE_X, 170, 352 - PH.LANE_X - 1, 470);
    // the drain: a soft dark gap between the aprons
    ctx.fillStyle = '#e9d6b6'; ctx.fillRect(104, 600, 128, 40);
    // aprons under the guides
    for (const pts of [[[11, 505], [104, 556], [104, 640], [11, 640]], [[PH.LANE_X, 505], [232, 556], [232, 640], [PH.LANE_X, 640]]]) {
      path(pts, true); ctx.fillStyle = COL.apron; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
    // lane wall
    ctx.beginPath(); ctx.moveTo(PH.LANE_X, 640); ctx.lineTo(PH.LANE_X, 170);
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = COL.rail; ctx.lineWidth = 3.4; ctx.stroke();
    // the little gate at the top of the lane
    ctx.beginPath(); ctx.moveTo(PH.LANE_X, 168); ctx.lineTo(PH.LANE_X - 5, 150); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();

    // the safety net: a flat mint cushion across the drain while an early slip is still free
    if (phase === 'play' && tNow < saverUntil) {
      const left = saverUntil - tNow;
      ctx.beginPath(); ctx.moveTo(112, 626); ctx.lineTo(224, 626);
      ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke();
      ctx.strokeStyle = COL.net; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = COL.field; ctx.lineWidth = 6;      // it shortens as its time runs out
      const w = 112 * (1 - Math.min(1, left / RULES.SAVER));
      if (w > 1) { ctx.beginPath(); ctx.moveTo(224 - w, 626); ctx.lineTo(224, 626); ctx.stroke(); }
    }

    // stars to roll over
    for (const s of T.stars) {
      blob(s.x, s.y, s.r, COL.field, 0);
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.2832); ctx.setLineDash([3, 5]); ctx.strokeStyle = '#d8bf97'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
      starPath(s.x, s.y, 10); ctx.fillStyle = s.lit ? COL.star : COL.starOff; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    }
    // kickers
    T.tri.forEach((pts) => {
      const hit = pts.hitT != null && tNow - pts.hitT < 0.12;
      path(pts, true); ctx.fillStyle = hit ? COL.slingHit : COL.sling; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    });
    // the peg under the arch
    for (const c of T.pegs) blob(c.x, c.y, c.r, COL.star);
    // pop bumpers (a small squash when hit: a flat colour swap and a slightly bigger ring)
    for (const b of T.bumpers) {
      const hit = b.hitT != null && tNow - b.hitT < 0.12, g = hit && !reduced ? 2.5 : 0;
      blob(b.x, b.y, b.r + g, hit ? COL.bumperHit : COL.bumper);
      blob(b.x, b.y, b.r * 0.55, COL.cap, 1.8);
      starPath(b.x, b.y, 5.5); ctx.fillStyle = COL.star; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
    }
    // the plunger: a knob on a spring that squashes as you pull
    const py = 600 + pull * 18;
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); for (let i = 0; i <= 6; i++) { const y = py + 8 + ((640 - py - 8) * i) / 6; ctx[i ? 'lineTo' : 'moveTo'](339 + (i % 2 ? 6 : -6), y); } ctx.stroke();
    ctx.beginPath(); ctx.roundRect(339 - 10, py, 20, 9, 3); ctx.fillStyle = COL.plunger; ctx.fill(); ctx.stroke();
    // a flat pull meter beside the lane while you pull
    if (pull > 0.02) {
      ctx.fillStyle = COL.field; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(300, 520, 14, 84, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = pull > 0.75 ? '#f08a72' : pull > 0.4 ? '#f7cf6b' : '#9fd9c0';
      const h = 78 * pull; ctx.beginPath(); ctx.roundRect(303, 601 - h, 8, h, 4); ctx.fill();
    }
    // flippers
    for (const f of T.flippers) {
      const [tx, ty] = P.flipTip(f), a = Math.atan2(ty - f.py, tx - f.px), nx = -Math.sin(a), ny = Math.cos(a), r0 = 9, r1 = 5.5;
      ctx.beginPath();
      ctx.arc(f.px, f.py, r0, a + Math.PI / 2, a - Math.PI / 2);
      ctx.lineTo(tx - nx * r1, ty - ny * r1);
      ctx.arc(tx, ty, r1, a - Math.PI / 2, a + Math.PI / 2);
      ctx.closePath();
      ctx.fillStyle = COL.flip; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      blob(f.px, f.py, 3, COL.cap, 1.5);
    }
    // the ball (it squashes a touch onto the plunger as you pull)
    if (ball) {
      const by = P.atRest(T, ball) ? ball.y + pull * 18 : ball.y;
      blob(ball.x, by, PH.R, COL.ball);
      ctx.beginPath(); ctx.arc(ball.x + Math.cos(ball.spin) * 3, by + Math.sin(ball.spin) * 3, 2.2, 0, 6.2832); ctx.fillStyle = COL.ballShade; ctx.fill();
    }
    // score pops
    ctx.textAlign = 'center'; ctx.font = '600 13px Fredoka, system-ui, sans-serif';
    for (const p of popups) {
      const y = p.y - (reduced ? 0 : p.t * 26);
      ctx.lineWidth = 3.5; ctx.strokeStyle = COL.cap; ctx.strokeText(p.text, p.x, y);
      ctx.fillStyle = INK; ctx.fillText(p.text, p.x, y);
    }
    // the party
    for (const c of confetti) {
      const x = c.x + Math.sin(c.sway) * 12;
      if (c.star) { starPath(x, c.y, c.r + 2, c.rot); ctx.fillStyle = c.c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke(); }
      else blob(x, c.y, c.r * 0.7, c.c, 1.4);
    }
  }

  // ---- the loop: real time, in small fixed steps ----
  let last = 0, acc = 0, manual = false, lastChip = -1;
  function advance(dt) {
    acc += dt;
    let n = 0;
    while (acc >= PH.DT && n++ < 240) { acc -= PH.DT; tick(PH.DT); }
    if (n >= 240) acc = 0;
    if (Math.round(shown) !== lastChip) { lastChip = Math.round(shown); chips(); }
  }
  function frame(ts) {
    if (!manual) { const dt = Math.min(0.05, (ts - last) / 1000 || 0); advance(dt); }
    last = ts;
    draw();
    requestAnimationFrame(frame);
  }

  fit(); chips(); newGame();
  requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  // test hooks (used by the headless checks and the GIF capture)
  window.__pb = {
    T, PH, RULES,
    get state() { return { phase, score, ballsLeft, best, pull, saver: Math.max(0, saverUntil - tNow), t: tNow, ball: ball && { x: ball.x, y: ball.y, vx: ball.vx, vy: ball.vy, inLane: ball.inLane }, flips: T.flippers.map((f) => f.a) }; },
    set manual(v) { manual = !!v; }, advance, draw, fit,
    place(x, y, vx = 0, vy = 0) { if (!ball) ball = P.newBall(T); Object.assign(ball, { x, y, vx, vy, inLane: false }); phase = 'play'; },
    endSaver() { saverUntil = 0; }, launch(v) { pull = v; launch(); pull = 0; }, setScore(n) { score = n; },
  };
})();
