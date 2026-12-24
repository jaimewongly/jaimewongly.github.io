// Minigolf physics prototype. Plain JS, one canvas, fixed-step physics.
// Course units: 360 x 600. All tuning numbers live in PH and the AIM block below.
(() => {
  'use strict';

  const OUT = '#7a4e32';
  const CW = 360, CH = 600;

  // ---- Feel tuning --------------------------------------------------------
  const PH = {
    R: 7,              // ball radius
    CUP: 13,           // cup radius (generous: about 1.9x the ball)
    FRIC: 95,          // rolling friction, units/s^2 (a slope weaker than this never starts a resting ball)
    DRAG: 0.55,        // speed-proportional drag, 1/s (makes long putts ease out softly)
    MAXV: 820,         // full-power launch speed, units/s (about 1.6 course lengths of roll)
    CURVE: 1.25,       // power curve: finer control on short putts
    STOP: 5,           // below this speed the ball settles
    WALL_E: 0.72,      // wall bounciness (normal)
    WALL_T: 0.96,      // wall scrub (tangential)
    BUMP_E: 0.95,      // cog bounciness
    BUMP_KICK: 70,     // extra push from a cog, units/s
    HAND_E: 0.6,       // clock-hand bounciness
    HAND_FLICK: 90,    // outward push from a sweeping hand
    SINK_V: 330,       // slower than this over the cup = it drops
    LIP_PULL: 1400,    // too fast: the lip bends the ball toward the centre
    MAGNET_V: 120,     // a slow ball near the rim gets a kind nudge in
    MAGNET: 520,
    SLOW_FRIC: 520,    // sand / caramel
    SLOW_DRAG: 2.4,
    DT: 1 / 240,       // physics substep
  };
  const AIM = { MAX_PX: 150, DEAD_PX: 14 };     // drag length for full power; tap zone that cancels
  const SKIP_AFTER = 3;                          // an optional Skip hole shows from par + 3 (never forced)

  // ---- Helpers ------------------------------------------------------------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function segClosest(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const t = L ? clamp(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0;
    return [ax + dx * t, ay + dy * t];
  }
  const edgesOf = (poly) => poly.map((a, i) => { const b = poly[(i + 1) % poly.length]; return [a[0], a[1], b[0], b[1]]; });
  const inRect = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const handAngle = (hd, t) => hd.a0 + hd.speed * t;

  const HOLES = window.HOLES.map((h) => {
    h.edges = edgesOf(h.course);
    h.blocks.forEach((b) => h.edges.push(...edgesOf(b)));
    return h;
  });

  // ---- Physics (pure: used by the game and by the shot finder) -------------
  // Returns 'sink' when the ball drops. Pushes [kind, impact, obj] into ev.
  function step(b, h, t, dt, ev) {
    let fric = PH.FRIC, drag = PH.DRAG;
    for (const s of h.slopes) if (inRect(s, b.x, b.y)) { b.vx += s.ax * dt; b.vy += s.ay * dt; }
    for (const s of h.slow) if (inRect(s, b.x, b.y)) { fric = PH.SLOW_FRIC; drag = PH.SLOW_DRAG; }

    let sp = Math.hypot(b.vx, b.vy);
    if (sp > 0) {
      const ns = Math.max(0, sp * Math.exp(-drag * dt) - fric * dt);
      b.vx *= ns / sp; b.vy *= ns / sp;
    }
    b.x += b.vx * dt; b.y += b.vy * dt;

    for (const e of h.edges) {
      const [qx, qy] = segClosest(b.x, b.y, e[0], e[1], e[2], e[3]);
      const dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy);
      if (d < PH.R && d > 1e-6) {
        const nx = dx / d, ny = dy / d;
        b.x = qx + nx * PH.R; b.y = qy + ny * PH.R;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          const tx = b.vx - vn * nx, ty = b.vy - vn * ny;
          b.vx = tx * PH.WALL_T - vn * PH.WALL_E * nx;
          b.vy = ty * PH.WALL_T - vn * PH.WALL_E * ny;
          if (-vn > 40) ev.push(['wall', -vn]);
        }
      }
    }

    for (const c of h.bumpers) {
      const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy), m = PH.R + c.r;
      if (d < m && d > 1e-6) {
        const nx = dx / d, ny = dy / d;
        b.x = c.x + nx * m; b.y = c.y + ny * m;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          const e = c.pivot ? PH.WALL_E : PH.BUMP_E;
          b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny;
          if (!c.pivot && vn < -20) { b.vx += nx * PH.BUMP_KICK; b.vy += ny * PH.BUMP_KICK; }
          ev.push([c.pivot ? 'wall' : 'bump', -vn, c]);
        }
      }
    }

    // A resting ball is safe: the hand glides just above it. A rolling ball gets swept and
    // flicked outward so it never rides round the face.
    const rolling = b.vx !== 0 || b.vy !== 0;
    for (const hd of (rolling ? h.hands : [])) {
      const a = handAngle(hd, t), ex = hd.x + Math.cos(a) * hd.len, ey = hd.y + Math.sin(a) * hd.len;
      const [qx, qy] = segClosest(b.x, b.y, hd.x, hd.y, ex, ey);
      const dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy), m = PH.R + hd.w;
      if (d < m && d > 1e-6) {
        const nx = dx / d, ny = dy / d;
        b.x = qx + nx * m; b.y = qy + ny * m;
        const ux = -hd.speed * (qy - hd.y), uy = hd.speed * (qx - hd.x);   // speed of the hand at the contact
        let rx = b.vx - ux, ry = b.vy - uy;
        const vn = rx * nx + ry * ny;
        if (vn < 0) {
          rx -= (1 + PH.HAND_E) * vn * nx; ry -= (1 + PH.HAND_E) * vn * ny;
          b.vx = rx + ux + Math.cos(a) * PH.HAND_FLICK; b.vy = ry + uy + Math.sin(a) * PH.HAND_FLICK;
          if (-vn > 40) ev.push(['hand', -vn]);
        }
      }
    }

    const cdx = h.cup[0] - b.x, cdy = h.cup[1] - b.y, cd = Math.hypot(cdx, cdy);
    sp = Math.hypot(b.vx, b.vy);
    let nudged = false;
    if (cd < PH.CUP - 1.5) {
      if (sp < PH.SINK_V) return 'sink';
      b.vx += (cdx / cd) * PH.LIP_PULL * dt; b.vy += (cdy / cd) * PH.LIP_PULL * dt;   // lip-out bend
      b.vx *= 0.996; b.vy *= 0.996;
    } else if (cd < PH.CUP + 10 && sp < PH.MAGNET_V) {
      b.vx += (cdx / cd) * PH.MAGNET * dt; b.vy += (cdy / cd) * PH.MAGNET * dt;
      nudged = true;
    }
    if (!nudged && Math.hypot(b.vx, b.vy) < PH.STOP) { b.vx = 0; b.vy = 0; }
    return null;
  }

  // Simulate a whole putt without drawing (shot finder, tests).
  function simulate(h, x, y, vx, vy, t0, maxT = 10) {
    const b = { x, y, vx, vy }, ev = [];
    let t = t0, walls = 0, bumps = 0;
    for (let i = 0; i < maxT / PH.DT; i++) {
      ev.length = 0;
      const r = step(b, h, t, PH.DT, ev);
      for (const e of ev) { if (e[0] === 'bump') bumps++; else walls++; }
      t += PH.DT;
      if (r === 'sink') return { sink: true, t: t - t0, walls, bumps, b };
      if (b.vx === 0 && b.vy === 0) return { sink: false, t: t - t0, walls, bumps, b };
    }
    return { sink: false, t: maxT, walls, bumps, b };
  }

  // ---- Haptics (app only: window.cozyHaptic exists in the iPhone app) ------
  const hapt = (window.__hapt = []);
  let lastBuzz = 0;
  function buzz(kind, gapMs = 0) {
    const now = performance.now();
    if (gapMs && now - lastBuzz < gapMs) return;
    lastBuzz = now;
    hapt.push([Math.round(now), kind]);
    if (window.cozyHaptic) window.cozyHaptic(kind);
  }

  // ---- Sound (tiny placeholder set through the house output chain) ---------
  let AC = null, MASTER = null, soundOn = true, lastWallSnd = 0;
  function audio() {
    if (!soundOn) return null;
    if (!AC) {
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        MASTER = AC.createGain(); MASTER.gain.value = 0.4;
        const comp = AC.createDynamicsCompressor();
        comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
        const lim = AC.createDynamicsCompressor();
        lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
        MASTER.connect(comp).connect(lim).connect(AC.destination);
      } catch (e) { AC = null; return null; }
    }
    if (AC.state === 'suspended') AC.resume().catch(() => {});
    return AC;
  }
  function tone(f0, f1, dur, vol, type = 'sine', at = 0) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + 0.01 + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(MASTER); o.start(t); o.stop(t + dur + 0.02);
  }
  const SND = {
    putt(p) { tone(900 + 500 * p, 380, 0.07, 0.25 + 0.2 * p, 'triangle'); },
    wall(i) { const n = performance.now(); if (n - lastWallSnd < 60) return; lastWallSnd = n; tone(320, 180, 0.06, clamp(i / 900, 0.05, 0.25), 'triangle'); },
    bump() { tone(520, 880, 0.12, 0.22, 'sine'); },
    sink() { tone(700, 220, 0.16, 0.3, 'sine'); [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.18, 0.16, 'triangle', 0.22 + i * 0.11)); },
  };

  // ---- State --------------------------------------------------------------
  const params = new URLSearchParams(location.search);
  const REC = params.has('rec');
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = {
    hi: clamp(parseInt(params.get('hole') || '1', 10) - 1, 0, HOLES.length - 1),
    h: null, ball: null, t: 0, strokes: 0,
    phase: 'ready',            // ready | roll | sinking | card
    aim: null,                 // { id, sx, sy, cx, cy, power, dirx, diry, tick }
    trail: [], fx: [], sinkT: 0, cardAt: 0, msg: '', msgT: 0, flagHop: 0,
  };
  window.__mg = { S, PH, AIM, HOLES, simulate, hapt };

  const $ = (id) => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');
  let scale = 1, dpr = 1;

  function loadHole(i) {
    S.hi = (i + HOLES.length) % HOLES.length;
    S.h = HOLES[S.hi];
    S.ball = { x: S.h.tee[0], y: S.h.tee[1], vx: 0, vy: 0, s: 1 };
    S.strokes = 0; S.phase = 'ready'; S.aim = null; S.trail = []; S.fx = []; S.flagHop = 0;
    $('holeName').textContent = S.h.name;
    $('holeTag').textContent = S.h.tag;
    $('card').hidden = true;
    updateChips();
  }
  function updateChips() {
    $('parChip').textContent = 'Par ' + S.h.par;
    $('strokeChip').textContent = 'Strokes ' + S.strokes;
    $('btnSkip').hidden = !(S.phase === 'ready' && S.strokes >= S.h.par + SKIP_AFTER);
  }

  function resize() {
    const st = $('stage'), w = st.clientWidth, hgt = st.clientHeight;
    scale = Math.min(w / CW, hgt / CH);
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.style.width = CW * scale + 'px'; cv.style.height = CH * scale + 'px';
    cv.width = Math.round(CW * scale * dpr); cv.height = Math.round(CH * scale * dpr);
    if (REC) draw();
  }
  window.addEventListener('resize', resize);

  // ---- Input: drag back from anywhere, release to putt, tap to cancel ------
  const maxPx = () => AIM.MAX_PX * clamp(scale, 1, 1.4);   // a bit more room on iPad
  function onDown(e) {
    if (e.target.closest('button, #card')) return;
    if (S.aim) { S.aim = null; say('Putt cancelled'); return; }   // a second finger cancels
    if (S.phase !== 'ready') return;
    audio();
    S.aim = { id: e.pointerId, sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY, power: 0, dirx: 0, diry: 0, tick: 0 };
    e.preventDefault();
  }
  function onMove(e) {
    const a = S.aim; if (!a || e.pointerId !== a.id) return;
    a.cx = e.clientX; a.cy = e.clientY;
    const dx = a.sx - a.cx, dy = a.sy - a.cy, d = Math.hypot(dx, dy);
    if (d < AIM.DEAD_PX) { a.power = 0; a.tick = 0; return; }
    a.dirx = dx / d; a.diry = dy / d;
    a.power = clamp((d - AIM.DEAD_PX) / (maxPx() - AIM.DEAD_PX), 0, 1);
    const tick = Math.min(4, Math.floor(a.power * 4 + 0.001));   // a soft tick at each quarter of power
    if (tick > a.tick) buzz('select');
    a.tick = tick;
    if (REC) draw();
  }
  function onUp(e) {
    const a = S.aim; if (!a || e.pointerId !== a.id) return;
    S.aim = null;
    if (a.power <= 0) { say('Putt cancelled'); return; }
    putt(a.dirx, a.diry, a.power);
  }
  function putt(dx, dy, power) {
    const v = PH.MAXV * Math.max(0.03, power) ** PH.CURVE;
    S.ball.vx = dx * v; S.ball.vy = dy * v;
    S.strokes++; S.phase = 'roll'; S.rollT = 0; updateChips();
    buzz(power > 0.7 ? 'medium' : 'light');
    SND.putt(power);
  }
  window.addEventListener('pointerdown', onDown, { passive: false });
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', (e) => { if (S.aim && e.pointerId === S.aim.id) S.aim = null; });
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  function say(m) { S.msg = m; S.msgT = 1.4; }

  // ---- Sink, win card, pick-up ---------------------------------------------
  const COLORS = ['#ff9a4d', '#f3c75e', '#9bd583', '#8fc8ee', '#ffb0c0', '#fffaf3'];
  function sink() {
    S.phase = 'sinking'; S.sinkT = 0;
    buzz('medium'); SND.sink();
    [['light', 330], ['light', 550], ['medium', 770]].forEach(([k, ms]) => setTimeout(() => buzz(k), ms));
  }
  function burst() {
    const [cx, cy] = S.h.cup, n = REDUCED ? 0 : 26;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.2, sp = 120 + Math.random() * 160;
      S.fx.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, r: 3 + Math.random() * 3,
        c: COLORS[i % COLORS.length], life: 2.4 + Math.random() * 0.8, star: i % 3 === 0, rot: Math.random() * 6 });
    }
    S.flagHop = 1;
  }
  function verdict(strokes, par) {
    if (strokes === 1) return 'Hole in one!';
    if (strokes <= par - 1) return 'Under par!';
    if (strokes === par) return 'Right on par';
    return 'In it goes!';
  }
  function showCard(title, line) {
    S.phase = 'card'; S.cardAt = performance.now();
    $('cardTitle').textContent = title; $('cardLine').textContent = line;
    $('skip').style.visibility = 'hidden';
    $('card').hidden = false;
    setTimeout(() => { if (S.phase === 'card' && S.fx.length) $('skip').style.visibility = 'visible'; }, 1200);
    setTimeout(() => buzz('success'), 1000);
  }
  function skipHole() {   // optional and never forced: take as many putts as you like
    showCard('On to the next!', `We'll count it as ${S.strokes + 1}. This one was tricky.`);
  }
  $('card').addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    if (performance.now() - S.cardAt < 1200) return;          // grace: the finishing taps never skip the show
    S.fx = []; S.flagHop = 0; $('skip').style.visibility = 'hidden';
  });
  $('btnCardNext').onclick = () => loadHole(S.hi + 1);
  $('btnRestart').onclick = () => loadHole(S.hi);
  $('btnNext').onclick = () => loadHole(S.hi + 1);
  $('btnSkip').onclick = () => skipHole();
  $('btnSound').onclick = () => { soundOn = !soundOn; $('btnSound').textContent = soundOn ? 'Sound on' : 'Sound off'; };

  // ---- Update ----------------------------------------------------------------
  let acc = 0;
  function update(dt) {
    acc += dt;
    const ev = [];
    while (acc >= PH.DT) {
      acc -= PH.DT;
      S.t += PH.DT;   // clock hands are gameplay, so they keep turning even with reduced motion
      if (S.phase === 'ready' || S.phase === 'roll') {
        ev.length = 0;
        const r = step(S.ball, S.h, S.t, PH.DT, ev);
        for (const [k, imp, obj] of ev) {
          if (k === 'bump') { buzz('medium', 90); SND.bump(); if (obj) obj.hit = 1; }
          else if (imp > 140) { buzz('light', 90); SND.wall(imp); }
          else SND.wall(imp);
        }
        if (S.phase === 'roll' && (S.rollT += PH.DT) > 12) { S.ball.vx = 0; S.ball.vy = 0; }   // never roll forever
        const moving = S.ball.vx !== 0 || S.ball.vy !== 0;
        if (r === 'sink') { sink(); acc = 0; break; }
        if (!moving && S.phase === 'roll') {
          S.phase = 'ready'; updateChips();
        }
      }
    }
    if (S.phase === 'roll') { S.trail.push([S.ball.x, S.ball.y]); if (S.trail.length > 9) S.trail.shift(); }
    else if (S.trail.length) S.trail.shift();
    if (S.phase === 'sinking') {
      S.sinkT += dt;
      const k = clamp(S.sinkT / 0.28, 0, 1);
      S.ball.x += (S.h.cup[0] - S.ball.x) * 0.35; S.ball.y += (S.h.cup[1] - S.ball.y) * 0.35;
      if (S.ball.s > 0) S.ball.s = 1 - 0.55 * k;
      if (S.sinkT >= 0.28 && S.ball.s > 0) { S.ball.s = 0; burst(); }
      if (S.sinkT >= 0.9) showCard(verdict(S.strokes, S.h.par), `${S.strokes} stroke${S.strokes > 1 ? 's' : ''}, par ${S.h.par}`);
    }
    for (const f of S.fx) { f.vy += 140 * dt; f.vx *= 0.985; f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt; f.rot += dt * 3; }
    S.fx = S.fx.filter((f) => f.life > 0);
    if (S.phase === 'card' && !S.fx.length && !S.flagHop) $('skip').style.visibility = 'hidden';
    for (const c of S.h.bumpers) if (c.hit) c.hit = Math.max(0, c.hit - dt * 5);
    if (S.flagHop) S.flagHop = Math.max(0, S.flagHop - dt * 0.6);
    if (S.msgT > 0) S.msgT -= dt;
  }

  // ---- Draw ------------------------------------------------------------------
  const px = (n) => n / scale;                     // n screen pixels in course units
  function poly(p) { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }
  function cog(c) {
    const s = 1 + 0.12 * (c.hit || 0);
    ctx.save(); ctx.translate(c.x, c.y); ctx.scale(s, s); if (!REDUCED) ctx.rotate(S.t * 0.6);
    ctx.beginPath();
    if (c.teeth) {
      const n = c.teeth * 4;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, r = (Math.floor(i / 2) % 2) ? c.r * 0.8 : c.r;
        const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
    } else ctx.arc(0, 0, c.r, 0, Math.PI * 2);
    ctx.closePath(); ctx.fillStyle = '#f3c75e'; ctx.fill();
    ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, c.r * 0.32, 0, Math.PI * 2); ctx.fillStyle = '#fff4dc'; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function star(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.48 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function lerpColor(a, b, k) {
    const pa = a.match(/\w\w/g).map((h) => parseInt(h, 16)), pb = b.match(/\w\w/g).map((h) => parseInt(h, 16));
    return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',') + ')';
  }

  function draw() {
    const h = S.h;
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    ctx.clearRect(0, 0, CW, CH);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // rails + green
    poly(h.course); ctx.strokeStyle = OUT; ctx.lineWidth = 26 + px(4); ctx.stroke();
    poly(h.course); ctx.strokeStyle = '#f9dfb0'; ctx.lineWidth = 26; ctx.stroke();
    poly(h.course); ctx.fillStyle = '#a8dc8e'; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = px(2); ctx.stroke();

    if (h.face) {   // clock face decor (the ball rolls over it)
      ctx.beginPath(); ctx.arc(h.face.x, h.face.y, h.face.r, 0, Math.PI * 2); ctx.fillStyle = '#c3e8ac'; ctx.fill();
      ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, r1 = h.face.r - (i % 3 ? 8 : 14), r2 = h.face.r - 3;
        ctx.beginPath(); ctx.moveTo(h.face.x + Math.cos(a) * r1, h.face.y + Math.sin(a) * r1);
        ctx.lineTo(h.face.x + Math.cos(a) * r2, h.face.y + Math.sin(a) * r2); ctx.lineWidth = px(i % 3 ? 2 : 3.5); ctx.stroke();
      }
    }
    for (const s of h.slopes) {
      ctx.fillStyle = '#93d07a'; ctx.fillRect(s.x, s.y, s.w, s.h);
      const ang = Math.atan2(s.ay, s.ax);
      ctx.strokeStyle = '#6fb65c'; ctx.lineWidth = px(3);
      const o = REDUCED ? 0 : ((S.t * 14) % 10) - 5;
      for (let gx = s.x + 22; gx < s.x + s.w; gx += 38) for (let gy = s.y + 24; gy < s.y + s.h; gy += 32) {
        ctx.save(); ctx.translate(gx + Math.cos(ang) * o, gy + Math.sin(ang) * o); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(-5, -7); ctx.lineTo(3, 0); ctx.lineTo(-5, 7); ctx.stroke(); ctx.restore();
      }
    }
    for (const s of h.slow) {
      ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 16); ctx.fillStyle = '#efc58e'; ctx.fill();
      ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      ctx.fillStyle = '#d9a466';
      for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(s.x + 14 + ((i * 29) % (s.w - 24)), s.y + 14 + ((i * 17) % (s.h - 24)), 2.2, 0, Math.PI * 2); ctx.fill(); }
    }
    for (const b of h.blocks) { poly(b); ctx.fillStyle = '#f9dfb0'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); }

    // tee mat
    ctx.beginPath(); ctx.roundRect(h.tee[0] - 16, h.tee[1] - 10, 32, 20, 6); ctx.fillStyle = '#93d07a'; ctx.fill();

    // cup + flag
    ctx.beginPath(); ctx.arc(h.cup[0], h.cup[1], PH.CUP, 0, Math.PI * 2); ctx.fillStyle = '#5a4636'; ctx.fill();
    ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    const hop = Math.sin((1 - S.flagHop) * Math.PI * 6) * 6 * S.flagHop;
    const fx0 = h.cup[0] + 2, fy0 = h.cup[1] - 2 - Math.abs(hop);
    ctx.beginPath(); ctx.moveTo(fx0, fy0); ctx.lineTo(fx0, fy0 - 36); ctx.lineWidth = px(3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx0, fy0 - 36); ctx.lineTo(fx0 + 20, fy0 - 29); ctx.lineTo(fx0, fy0 - 22); ctx.closePath();
    ctx.fillStyle = '#ff9a4d'; ctx.fill(); ctx.lineWidth = px(2); ctx.stroke();

    h.bumpers.filter((c) => !c.pivot).forEach(cog);
    for (const hd of h.hands) {
      const a = handAngle(hd, S.t), ex = hd.x + Math.cos(a) * hd.len, ey = hd.y + Math.sin(a) * hd.len;
      ctx.beginPath(); ctx.moveTo(hd.x, hd.y); ctx.lineTo(ex, ey);
      ctx.strokeStyle = OUT; ctx.lineWidth = hd.w * 2 + px(4); ctx.stroke();
      ctx.strokeStyle = '#f3c75e'; ctx.lineWidth = hd.w * 2; ctx.stroke();
    }
    h.bumpers.filter((c) => c.pivot).forEach(cog);

    // aim guide
    const b = S.ball, a = S.aim;
    if (a && a.power > 0) {
      const col = a.power < 0.5 ? lerpColor('9bd583', 'f3c75e', a.power * 2) : lerpColor('f3c75e', 'ff9a4d', a.power * 2 - 1), n = 3 + Math.round(a.power * 9);
      ctx.fillStyle = col; ctx.strokeStyle = OUT; ctx.lineWidth = px(1.5);
      for (let i = 1; i <= n; i++) {
        const d = PH.R + 6 + i * 13, r = 3.6 - (i / n) * 1.4;
        ctx.beginPath(); ctx.arc(b.x + a.dirx * d, b.y + a.diry * d, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(b.x, b.y, PH.R + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * a.power);
      ctx.strokeStyle = OUT; ctx.lineWidth = 5 + px(3); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke();
    }
    // trail, shadow, ball
    S.trail.forEach(([x, y], i) => { ctx.globalAlpha = 0.07 + i * 0.03; ctx.fillStyle = '#fffaf3'; ctx.beginPath(); ctx.arc(x, y, PH.R * (0.4 + i * 0.05), 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
    if (b.s > 0) {
      ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.beginPath(); ctx.ellipse(b.x + 2, b.y + 3, PH.R * b.s, PH.R * 0.8 * b.s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(b.x, b.y, PH.R * b.s, 0, Math.PI * 2); ctx.fillStyle = '#fffaf3'; ctx.fill();
      ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    }
    // confetti stars and dots
    ctx.lineWidth = px(1.5); ctx.strokeStyle = OUT;
    for (const f of S.fx) {
      ctx.globalAlpha = clamp(f.life / 0.6, 0, 1); ctx.fillStyle = f.c;
      if (f.star) star(f.x, f.y, f.r * 1.6, f.rot); else { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
    if (S.msgT > 0) {
      ctx.font = '500 16px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = OUT;
      ctx.globalAlpha = clamp(S.msgT, 0, 1); ctx.fillText(S.msg, CW / 2, CH - 8); ctx.globalAlpha = 1;
    }
  }

  // ---- Loop ------------------------------------------------------------------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt); draw();
    requestAnimationFrame(frame);
  }

  // Test hooks: step frames by hand (?rec), find a shot that drops.
  window.__mg.frames = (n = 1) => { for (let i = 0; i < n; i++) update(1 / 60); draw(); return S.phase; };
  window.__mg.findShot = (opts = {}) => {
    const h = S.h, out = [];
    for (let deg = 0; deg < 360; deg += opts.da || 1) for (let p = 0.12; p <= 1.001; p += opts.dp || 0.03) {
      const a = (deg * Math.PI) / 180, v = PH.MAXV * p ** PH.CURVE;
      const r = simulate(h, S.ball.x, S.ball.y, Math.cos(a) * v, Math.sin(a) * v, S.t);
      if (r.sink) out.push({ deg, power: +p.toFixed(3), walls: r.walls, bumps: r.bumps, t: +r.t.toFixed(2) });
    }
    return out;
  };
  window.__mg.load = loadHole;
  window.__mg.putt = putt;
  window.__mg.maxPx = maxPx;
  window.__mg.scale = () => scale;

  loadHole(S.hi);
  resize();
  if (REC) draw(); else requestAnimationFrame(frame);
})();
