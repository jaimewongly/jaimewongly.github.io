// Bowling prototype: the lane and the pins. A flat (top-down) world in metres and seconds: x across the lane,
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
  const START_Y = -0.15;

  const SPOTS = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) SPOTS.push({ x: (i - r / 2) * SP, y: LEN + r * SP * 0.866 });
  const ALL = 1023;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const count = (mask) => { let n = 0; for (let i = 0; i < 10; i++) n += (mask >> i) & 1; return n; };

  // a rack of pins: mask says which are standing. Each rack sits a few millimetres off true, as real ones do.
  function rack(mask, seed) {
    const R = rng(seed);
    return SPOTS.map((s, n) => ({ n, x: s.x + (R() - 0.5) * 0.008, y: s.y + (R() - 0.5) * 0.008, vx: 0, vy: 0,
      st: (mask >> n) & 1 ? 0 : 2, tip: 0, dir: 0, rot: 0, spin: 0, wob: 0, lift: 0 }));
  }
  // shot: { x: where the ball starts, ang: aim (radians, 0 is straight), speed: m/s, spin: -1..1 (hooks toward +x when positive) }
  function world(mask, shot, seed) {
    return { pins: rack(mask, seed), R: rng(seed ^ 0x9e3779b9), t: 0, hitT: -1, goneT: -1, gutter: false, ev: [], done: false,
      ball: shot ? { x: shot.x, y: START_Y, vx: Math.sin(shot.ang) * shot.speed, vy: Math.cos(shot.ang) * shot.speed, spin: shot.spin, st: 0, roll: 0, turn: 0 } : null };
  }
  function topple(S, p, sp) {
    p.st = 1; p.dir = Math.atan2(p.vy, p.vx); p.spin = (S.R() - 0.5) * 16;
    S.ev.push({ t: 'pin', k: sp / 4 });
    if (S.hitT < 0) { S.hitT = S.t; S.ev.push({ t: 'first' }); }
  }
  function step(S, dt) {
    S.t += dt;
    const b = S.ball, pins = S.pins;
    if (b && b.st !== 2) {
      if (b.st === 0) {
        const ramp = clamp((b.y - 0.2 * LEN) / (0.5 * LEN), 0, 1);
        b.vx += b.spin * K.HOOK * ramp * dt;
        b.vy = Math.max(1.8, b.vy - 0.22 * dt);
        if (Math.abs(b.x) > HALF) {
          b.st = 1; b.gx = Math.sign(b.x) * (HALF + GUT / 2);
          if (S.hitT < 0 && b.y < LEN - 0.25) { S.gutter = true; S.ev.push({ t: 'gutter' }); }
        }
      } else {
        b.x += (b.gx - b.x) * Math.min(1, dt * 14); b.vx = 0; b.vy = Math.max(2.4, b.vy - 0.8 * dt);
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.roll += Math.hypot(b.vx, b.vy) * dt / BALL_R; b.turn += b.spin * 5 * dt;
      if (b.y > DECK_END + 0.25) { b.st = 2; S.goneT = S.t; }
    }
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
    }
    // the ball against the pins
    if (b && b.st === 0) {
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
    for (let i = 0; i < 10; i++) {
      const a = pins[i]; if (a.st === 2) continue;
      for (let k = i + 1; k < 10; k++) {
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
  function simulate(mask, shot, seed) {
    const S = world(mask, shot, seed);
    while (!S.done) step(S, 1 / 240);
    return { mask: standing(S), gutter: S.gutter };
  }
  return { K, HALF, GUT, LEN, SP, DECK_END, BALL_R, PIN_R, START_Y, SPOTS, ALL, count, rng, rack, world, step, standing, simulate, clamp };
})();
