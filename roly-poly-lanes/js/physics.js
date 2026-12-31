// Roly Poly Lanes: the lane and the pins. A flat (top-down) world in metres and seconds: x across the lane,
// y down the lane from the foul line. The ball and the pins are discs; a pin that is hit hard enough topples,
// grows a little (a lying pin is longer than a standing one) and slides, knocking its neighbours.
// The same code runs the game, the friend's turn and the tuning runs, in fixed 1/240 s steps.
window.LANE = (() => {
  'use strict';
  // ---- every number that shapes the feel lives here ----
  const HALF = 0.533;          // half the lane's width
  const GUT = 0.235;           // gutter width
  const LEN = 13;              // foul line to the head pin (a real lane is 18.3; a toy lane rolls sooner)
  const SP = 0.3048;           // pin spacing
  const DECK_END = LEN + 1.15; // where the pit starts
  const BALL_R = 0.108, PIN_R = 0.06, MP = 1;
  const K = {
    DOWN_R: 0.18,              // a toppled pin's reach (a lying pin is longer than a standing one)
    MB: 4.2,                   // the ball is about four pins heavy
    E_BALL: 0.7, E_PIN: 0.85,  // bounciness: ball on pin, pin on pin
    TOPPLE: 0.35,              // a pin knocked slower than this (m/s) only wobbles
    HOOK: 0.9,                 // sideways pull of a fully spun ball (m/s2) on the dry back half of the lane
    PIN_DRAG: 1.2, PIN_DAMP: 0.5,
  };
  const START_Y = -0.15, L_HALF = HALF;

  const SPOTS = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) SPOTS.push({ x: (i - r / 2) * SP, y: LEN + r * SP * 0.866 });
  const ALL = 1023;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const count = (mask) => { let n = 0; for (let i = 0; i < 30; i++) n += (mask >> i) & 1; return n; };

  // a rack of pins: mask says which are standing. Each rack sits a few millimetres off true, as real ones do.
  // A trick lane (C, from trick.js) brings its own pin spots; bx, by are where a pin sits before its table moves it.
  function rack(mask, seed, C) {
    const R = rng(seed);
    return ((C && C.pins) || SPOTS).map((s, n) => { const x = s.x + (R() - 0.5) * 0.008, y = s.y + (R() - 0.5) * 0.008;
      return { n, x, y, bx: x, by: y, vx: 0, vy: 0, st: (mask >> n) & 1 ? 0 : 2, tip: 0, dir: 0, rot: 0, spin: 0, wob: 0, lift: 0 }; });
  }
  // shot: { x: where the ball starts, ang: aim (radians, 0 is straight), speed: m/s, spin: -1..1 (hooks toward +x when positive) }
  // C: a trick lane's course (trick.js), or nothing for the plain alley. t0: the lane's own clock when the roll starts
  // (its moving tables carry on from where they were).
  function world(mask, shot, seed, C, t0) {
    const S = { pins: rack(mask, seed, C), R: rng(seed ^ 0x9e3779b9), t: 0, hitT: -1, goneT: -1, gutter: false, ev: [], done: false, C: C || null, t0: t0 || 0,
      ball: shot ? { x: shot.x, y: START_Y, vx: Math.sin(shot.ang) * shot.speed, vy: Math.cos(shot.ang) * shot.speed, spin: shot.spin, st: 0, roll: 0, turn: 0, z: 0, vz: 0 } : null };
    if (C) pose(S);
    return S;
  }

  // ---- trick lanes: the things a course can add (each one is optional) ----
  //   bumpers: true                      rails along both edges: the ball bounces back instead of dropping into a gutter
  //   ramps: [{ x0, x1, y0, y1, lift }]  a wedge rising lift metres: the ball leaves its top edge flying
  //   gaps: [{ x0, x1, y0, y1 }]         holes in the floor: a rolling ball (or a fallen pin) over one drops in
  //   walls: [{ x0, y0, x1, y1, e }]     low walls, ball and fallen pins bounce off (e: bounciness, 0.6 if not given); pegs: [{ x, y, r }] round posts
  //   kicks: [{ side, y, k }]            a pad in the gutter that pops the ball back onto the lane at k m/s sideways
  //   slide: { ids, amp, period, x0, x1, y0, y1 }   a table that glides side to side carrying those pins
  //   turn: { ids, x, y, r, w }                     a turntable carrying those pins round at w radians a second
  const inRect = (r, x, y) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1;
  const slideOff = (C, T) => C.slide ? C.slide.amp * Math.sin(2 * Math.PI * T / C.slide.period) : 0;
  const turnAng = (C, T) => C.turn ? C.turn.w * T : 0;
  // put every standing pin that rides a table where the table has carried it by now
  function pose(S) {
    const C = S.C; if (!C) return;
    const T = S.t0 + S.t;
    if (C.slide) { const o = slideOff(C, T); for (const n of C.slide.ids) { const p = S.pins[n]; if (p && p.st === 0) { p.x = p.bx + o; p.y = p.by; } } }
    if (C.turn) {
      const a = turnAng(C, T), c = Math.cos(a), s = Math.sin(a), tc = C.turn;
      for (const n of tc.ids) { const p = S.pins[n]; if (p && p.st === 0) { const dx = p.bx - tc.x, dy = p.by - tc.y; p.x = tc.x + dx * c - dy * s; p.y = tc.y + dx * s + dy * c; } }
    }
  }
  const overGap = (C, x, y) => !!(C.gaps && C.gaps.some((g) => inRect(g, x, y)));
  // push a disc (o, radius r) out of a wall segment; returns the speed it hit with (0: touching, false: clear)
  function offSeg(o, r, w, e) {
    const ex = w.x1 - w.x0, ey = w.y1 - w.y0, l2 = ex * ex + ey * ey || 1e-9;
    const t = clamp(((o.x - w.x0) * ex + (o.y - w.y0) * ey) / l2, 0, 1), cx = w.x0 + ex * t, cy = w.y0 + ey * t;
    let dx = o.x - cx, dy = o.y - cy; const d = Math.hypot(dx, dy);
    if (d >= r || d === 0) return false;
    dx /= d; dy /= d; o.x = cx + dx * r; o.y = cy + dy * r;
    const vn = o.vx * dx + o.vy * dy; if (vn >= 0) return 0;
    o.vx -= (1 + e) * vn * dx; o.vy -= (1 + e) * vn * dy; return -vn;
  }
  function offPeg(o, r, g, e) { return offSeg(o, r + g.r, { x0: g.x, y0: g.y, x1: g.x, y1: g.y + 1e-6 }, e); }
  const WALL_H = 0.2;
  // the ball's part of a trick lane, each step (after it has moved)
  function trickBall(S, b, dt, y0) {
    const C = S.C;
    if (b.st === 3) {                               // dropping into a hole
      b.vz -= 9.8 * dt; b.z += b.vz * dt; b.vx *= 0.9; b.vy *= 0.9;
      if (b.z < -0.5) { b.st = 2; S.goneT = S.t; }
      return;
    }
    if (b.st === 1) {                               // in the gutter: a kick pad sends it back up onto the lane
      for (const k of C.kicks || []) if (Math.sign(b.x) === k.side && y0 < k.y && b.y >= k.y) {
        b.st = 0; b.x = k.side * (L_HALF - 0.012); b.vx = -k.side * k.k; b.z = 0.001; b.vz = 0.9; S.gutter = false; S.ev.push({ t: 'kick' });
      }
      if (b.st === 1 && overGap(C, b.x, b.y)) { b.st = 3; b.vz = 0; S.ev.push({ t: 'drop' }); }
      return;
    }
    // on the lane, or flying
    if (b.z > 0 || b.vz > 0) {
      if (!b.ramp) { b.vz -= 9.8 * dt; b.z += b.vz * dt; if (b.z <= 0) { if (b.vz < -1.2) S.ev.push({ t: 'land', k: -b.vz / 3 }); b.z = 0; b.vz = 0; } }
    }
    if (b.z <= 0.02) {
      const r = (C.ramps || []).find((q) => inRect(q, b.x, b.y));
      if (r) { b.ramp = r; b.z = r.lift * (b.y - r.y0) / (r.y1 - r.y0); b.vz = 0; }
    }
    if (b.ramp && !inRect(b.ramp, b.x, b.y)) {      // off the top of the ramp: away it flies (off a side, it just rolls down)
      const r = b.ramp; b.ramp = null;
      if (b.y > r.y1) { b.z = r.lift; b.vz = b.vy * r.lift / (r.y1 - r.y0); S.ev.push({ t: 'jump' }); } else b.z = 0;
    } else if (b.ramp) b.z = b.ramp.lift * (b.y - b.ramp.y0) / (b.ramp.y1 - b.ramp.y0);
    if (b.z <= 0 && !b.ramp && overGap(C, b.x, b.y)) { b.st = 3; b.z = 0; b.vz = 0; S.ev.push({ t: 'drop' }); return; }
    if (C.bumpers && Math.abs(b.x) > L_HALF - BALL_R * 0.55 && b.x * b.vx > 0) {
      b.x = Math.sign(b.x) * (L_HALF - BALL_R * 0.55); b.vx *= -0.6; S.ev.push({ t: 'bump', k: Math.abs(b.vx) });
    }
    if (b.z < WALL_H) {
      let touch = false;
      for (const w of C.walls || []) { const k = offSeg(b, BALL_R, w, w.e === undefined ? 0.6 : w.e); if (k !== false) touch = true; if (k > 0.4) S.ev.push({ t: 'bump', k }); }
      for (const g of C.pegs || []) { const k = offPeg(b, BALL_R, g, 0.7); if (k !== false) touch = true; if (k > 0.4) S.ev.push({ t: 'bump', k }); }
      // a ball pressed square against a wall (or balanced on a wedge's point) never sits there: it rolls off to one side
      if (touch && Math.abs(b.vx) < 0.35) b.vx = (b.x > 0.004 ? 1 : b.x < -0.004 ? -1 : S.R() < 0.5 ? -1 : 1) * 0.9;
    }
  }
  // a fallen pin against the course
  function trickPin(S, p) {
    const C = S.C, r = PIN_R + (K.DOWN_R - PIN_R) * p.tip * 0.6;
    for (const w of C.walls || []) offSeg(p, r, w, 0.45);
    for (const g of C.pegs || []) offPeg(p, r, g, 0.45);
    if (overGap(C, p.x, p.y)) { p.st = 2; S.ev.push({ t: 'plop' }); }
  }
  function topple(S, p, sp) {
    p.st = 1; p.dir = Math.atan2(p.vy, p.vx); p.spin = (S.R() - 0.5) * 16;
    S.ev.push({ t: 'pin', k: sp / 4 });
    if (S.hitT < 0) { S.hitT = S.t; S.ev.push({ t: 'first' }); }
  }
  function step(S, dt) {
    S.t += dt;
    const b = S.ball, pins = S.pins, C = S.C, n = pins.length;
    if (C) pose(S);
    if (b && b.st !== 2 && b.st !== 3) {
      const y0 = b.y;
      if (b.st === 0 && b.z > 0) {
        b.vy = Math.max(C ? 2.6 : 1.8, b.vy - 0.22 * dt);   // flying: no hook, no gutter
      } else if (b.st === 0) {
        const ramp = clamp((b.y - 0.2 * LEN) / (0.5 * LEN), 0, 1);
        b.vx += b.spin * K.HOOK * ramp * dt;
        b.vy = Math.max(C ? 2.6 : 1.8, b.vy - 0.22 * dt);   // a trick lane's walls never leave a ball crawling
        if (Math.abs(b.x) > HALF && !(C && C.bumpers)) {
          b.st = 1; b.gx = Math.sign(b.x) * (HALF + GUT / 2);
          if (S.hitT < 0 && b.y < LEN - 0.25) { S.gutter = true; S.ev.push({ t: 'gutter' }); }
        }
      } else {
        b.x += (b.gx - b.x) * Math.min(1, dt * 14); b.vx = 0; b.vy = Math.max(C ? 3 : 2.4, b.vy - 0.8 * dt);
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.roll += Math.hypot(b.vx, b.vy) * dt / BALL_R; b.turn += b.spin * 5 * dt;
      if (C) trickBall(S, b, dt, y0);
      if (b.y > DECK_END + 0.25 && b.st !== 2) { b.st = 2; S.goneT = S.t; }
    } else if (b && b.st === 3) trickBall(S, b, dt, b.y);
    for (const p of pins) {
      if (p.wob > 0) p.wob = Math.max(0, p.wob - dt * 2.2);
      if (p.st !== 1) continue;
      const v = Math.hypot(p.vx, p.vy);
      if (v > 0) { const nv = Math.max(0, v - (K.PIN_DRAG + v * K.PIN_DAMP) * dt); p.vx *= nv / v; p.vy *= nv / v; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.tip = Math.min(1, p.tip + dt / 0.26);
      p.rot += p.spin * dt; p.spin *= Math.exp(-1.6 * dt);
      const wall = HALF + GUT - 0.05;
      if (Math.abs(p.x) > wall) { p.x = Math.sign(p.x) * wall; if (p.x * p.vx > 0) { if (Math.abs(p.vx) > 1) S.ev.push({ t: 'pin', k: Math.abs(p.vx) / 6 }); p.vx *= -0.45; } }
      if (p.y > DECK_END + 0.1) p.st = 2;
      else if (C) trickPin(S, p);
    }
    // the ball against the pins
    if (b && b.st === 0 && b.z < 0.3) {
      for (const p of pins) {
        if (p.st === 2) continue;
        const rp = p.st ? PIN_R + (K.DOWN_R - PIN_R) * p.tip : PIN_R;
        let dx = p.x - b.x, dy = p.y - b.y; const d = Math.hypot(dx, dy), need = BALL_R + rp;
        if (d >= need || d === 0) continue;
        dx /= d; dy /= d;
        const vn = (p.vx - b.vx) * dx + (p.vy - b.vy) * dy;
        if (vn < 0) {
          const j = -(1 + K.E_BALL) * vn / (1 / K.MB + 1 / MP);
          b.vx -= j / K.MB * dx; b.vy -= j / K.MB * dy;
          p.vx += j / MP * dx; p.vy += j / MP * dy;
          const sp = Math.hypot(p.vx, p.vy);
          if (p.st === 0) { if (sp >= K.TOPPLE) topple(S, p, sp); else { p.vx = p.vy = 0; p.wob = 1; } }
        }
        if (p.st === 1) { p.x = b.x + dx * need; p.y = b.y + dy * need; }
      }
    }
    // pins against pins
    for (let i = 0; i < n; i++) {
      const a = pins[i]; if (a.st === 2) continue;
      for (let k = i + 1; k < n; k++) {
        const c = pins[k]; if (c.st === 2 || (a.st === 0 && c.st === 0)) continue;
        const ra = a.st ? PIN_R + (K.DOWN_R - PIN_R) * a.tip : PIN_R, rc = c.st ? PIN_R + (K.DOWN_R - PIN_R) * c.tip : PIN_R;
        let dx = c.x - a.x, dy = c.y - a.y; const d = Math.hypot(dx, dy), need = ra + rc;
        if (d >= need || d === 0) continue;
        dx /= d; dy /= d;
        const vn = (c.vx - a.vx) * dx + (c.vy - a.vy) * dy, over = need - d;
        if (a.st === 1 && c.st === 1) {
          if (vn < 0) { const j = -(1 + K.E_PIN) * vn / 2; a.vx -= j * dx; a.vy -= j * dy; c.vx += j * dx; c.vy += j * dy; if (-vn > 1.2) S.ev.push({ t: 'pin', k: -vn / 6 }); }
          a.x -= dx * over / 2; a.y -= dy * over / 2; c.x += dx * over / 2; c.y += dy * over / 2;
        } else {
          const mover = a.st === 1 ? a : c, still = a.st === 1 ? c : a, s = a.st === 1 ? 1 : -1;   // s: the normal points from the mover to the still pin
          if (vn < 0) {
            if ((1 + K.E_PIN) / 2 * -vn >= K.TOPPLE) {
              const j = -(1 + K.E_PIN) * vn / 2; a.vx -= j * dx; a.vy -= j * dy; c.vx += j * dx; c.vy += j * dy;
              topple(S, still, Math.hypot(still.vx, still.vy));
            } else {
              const along = (mover.vx * dx + mover.vy * dy) * s;
              mover.vx -= 1.4 * along * dx * s; mover.vy -= 1.4 * along * dy * s; still.wob = 1;
            }
          }
          if (still.st === 0) { mover.x -= dx * over * s; mover.y -= dy * over * s; }
        }
      }
    }
    // has everything come to rest?
    if (!S.done) {
      const ballOut = !b || b.st === 2;
      let moving = false;
      for (const p of pins) if (p.st === 1 && (p.tip < 1 || Math.hypot(p.vx, p.vy) > 0.07)) moving = true;
      if ((ballOut && !moving && (S.hitT < 0 || S.t - S.goneT > 0.5)) || (S.hitT >= 0 && S.t - S.hitT > 5) || S.t > 14) S.done = true;
    }
  }
  const standing = (S) => S.pins.reduce((m, p) => m | (p.st === 0 ? 1 << p.n : 0), 0);
  // run a whole roll at once (the tuning runs use this)
  function simulate(mask, shot, seed, C, t0) {
    const S = world(mask, shot, seed, C, t0);
    while (!S.done) step(S, 1 / 240);
    return { mask: standing(S), gutter: S.gutter, t: S.t };
  }
  return { K, HALF, GUT, LEN, SP, DECK_END, BALL_R, PIN_R, START_Y, SPOTS, ALL, count, rng, rack, world, step, standing, simulate, clamp, pose, slideOff, turnAng, WALL_H };
})();
