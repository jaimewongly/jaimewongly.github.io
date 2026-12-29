// Teeny Golf physics: fixed-step, pure functions shared by the game, the shot finder and the par bot.
// Course units: every hole fits a 360 x 600 box. Tuning lives in PH (felt-tested in the prototype).
window.TG_PHYS = (() => {
  'use strict';
  const PH = {
    R: 7, CUP: 13,
    FRIC: 95, DRAG: 0.55, MAXV: 820, CURVE: 1.25, STOP: 5,
    WALL_E: 0.72, WALL_T: 0.96,
    BUMP_E: 0.95, BUMP_KICK: 70, CONE_E: 0.8,
    MOVER_E: 0.6, HAND_FLICK: 90,
    NUDGE_V: 120, NUDGE_MAX: 2,   // a resting ball a moving part sweeps into gets a gentle push, at most twice a turn
    SINK_V: 330, LIP_PULL: 1400, MAGNET_V: 120, MAGNET: 520,
    SLOW_FRIC: 520, SLOW_DRAG: 2.4,
    DT: 1 / 240, MAX_ROLL: 12,
    // the extra-hard putt (Jaime, 2026-12-28): pulling back past the full ring keeps adding power up to PMAX, on the same
    // curve, so a bank shot keeps its speed to the cup. A fast ball moves in sub-steps of at most SUB units, so it can
    // never slip through a rail (R is 7).
    PMAX: 1.3, SUB: 3.5,
  };
  // how each bumper feels: bouncy (kicks you off), soft (a gentle thup), firm (like a rail)
  const FEEL = { cog: 'bouncy', cone: 'soft', cap: 'firm' };
  const feelOf = (c) => c.feel || FEEL[c.kind] || 'soft';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TAU = Math.PI * 2;

  function segClosest(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const t = L ? clamp(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0;
    return [ax + dx * t, ay + dy * t];
  }
  const edgesOf = (poly) => poly.map((a, i) => { const b = poly[(i + 1) % poly.length]; return [a[0], a[1], b[0], b[1]]; });
  const inRect = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  function inPoly(poly, x, y) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // ---- moving parts: where they are at time t, and how fast a point on them moves --------------
  // hand:     { type:'hand', x, y, len, w, speed (rad/s), a0 }
  // pendulum: { type:'pendulum', x, y, len, rod, bob, amp (rad), base (rad), period (s), phase }
  // door:     { type:'door', ax, ay, bx, by, w, period, open (0..1 share of the period it stays open), phase }
  function handAt(m, t) { const a = m.a0 + m.speed * t; return { a, ex: m.x + Math.cos(a) * m.len, ey: m.y + Math.sin(a) * m.len, w: m.speed }; }
  function pendAt(m, t) {
    const k = (TAU * t) / m.period + (m.phase || 0);
    const a = m.base + m.amp * Math.sin(k), w = ((m.amp * TAU) / m.period) * Math.cos(k);
    return { a, w, bx: m.x + Math.cos(a) * m.len, by: m.y + Math.sin(a) * m.len };
  }
  // a door slides into its hinge end: shut for most of the cycle, open for `open` of it, with short slides between
  function doorShut(m, t) {
    const p = (((t / m.period + (m.phase || 0)) % 1) + 1) % 1, s = 0.08, o = m.open;
    if (p < s) return 1 - p / s;                  // sliding open
    if (p < s + o) return 0;                       // open
    if (p < 2 * s + o) return (p - s - o) / s;     // sliding shut
    return 1;
  }
  function doorAt(m, t) {
    const k = doorShut(m, t), dk = (doorShut(m, t + 0.01) - k) / 0.01;
    const dx = m.bx - m.ax, dy = m.by - m.ay;
    return { k, ex: m.ax + dx * k, ey: m.ay + dy * k, vx: dx * dk, vy: dy * dk };
  }

  // ---- the moving-part kit (all worlds) ----
  // shuttle:  { type:'shuttle', ax, ay, bx, by, r, len, ang, period, hold, phase }  a capsule gliding A to B and back
  //           (len along ang; hold = share of the period it waits at each end). Trains, caterpillars, banners.
  // orbit:    { type:'orbit', x, y, R, r, n, speed, a0 }  n round bumpers riding a ring. Moonlets, carousel horses.
  // platform: { type:'platform', x, y, r, spin }  a turning disc that carries the ball, resting or not
  //           { type:'platform', w, h, ax, ay, bx, by, period, hold, phase }  a raft that glides and carries (boats)
  // hand with back: a two-sided bar turning about its middle (turnstiles)
  // a drawbridge is down (and passable) for the first `down` share of its period
  // a puff blows for the first `on` share of its period; a sprinkler's spray turns with it
  const puffOn = (f, t) => !f.period || ((((t / f.period + (f.phase || 0)) % 1) + 1) % 1) < (f.on || 0.4);
  const puffAng = (f, t) => (f.ang || 0) + (f.spin || 0) * t;
  // a timed bumper is up for the first `up` share of its period
  const bumperUp = (c, t) => ((((t / c.period + (c.phase || 0)) % 1) + 1) % 1) < (c.up || 0.5);
  // a plank bridge (the attic): it lies across its gap once the run of blocks it waits for (run) has all fallen and
  // knocked it down (fall: how long the plank takes to go over)
  const plankDown = (h, s, t) => { const r = h.topples && h.topples[s.run]; return !!(r && r.done && t >= r.t0 + (r.L - r.blk) / r.v + (s.fall || 0.3)); };
  const bridgeDown = (s, t) => ((((t / s.period + (s.phase || 0)) % 1) + 1) % 1) < (s.down || 0.5);
  function glide(m, t) {   // 0..1 along A to B with eased travel and a wait at each end
    const p = (((t / m.period + (m.phase || 0)) % 1) + 1) % 1, hold = m.hold || 0, run = 0.5 - hold;
    let k, dk = 0;
    if (p < hold) k = 0;
    else if (p < 0.5) { const q = (p - hold) / run; k = 0.5 - 0.5 * Math.cos(Math.PI * q); dk = (0.5 * Math.PI * Math.sin(Math.PI * q)) / (run * m.period); }
    else if (p < 0.5 + hold) k = 1;
    else { const q = (p - 0.5 - hold) / run; k = 0.5 + 0.5 * Math.cos(Math.PI * q); dk = -(0.5 * Math.PI * Math.sin(Math.PI * q)) / (run * m.period); }
    return { k, x: m.ax + (m.bx - m.ax) * k, y: m.ay + (m.by - m.ay) * k, vx: (m.bx - m.ax) * dk, vy: (m.by - m.ay) * dk };
  }
  function shuttleAt(m, t) {
    const g = glide(m, t), a = m.ang != null ? m.ang : Math.atan2(m.by - m.ay, m.bx - m.ax), h = (m.len || 0) / 2;
    return { ...g, a, x0: g.x - Math.cos(a) * h, y0: g.y - Math.sin(a) * h, x1: g.x + Math.cos(a) * h, y1: g.y + Math.sin(a) * h };
  }
  function orbitAt(m, t) {
    const out = [];
    for (let i = 0; i < (m.n || 1); i++) {
      const a = (m.a0 || 0) + m.speed * t + (i * TAU) / (m.n || 1);
      out.push({ a, x: m.x + Math.cos(a) * m.R, y: m.y + Math.sin(a) * m.R, vx: -Math.sin(a) * m.R * m.speed, vy: Math.cos(a) * m.R * m.speed });
    }
    return out;
  }
  function platAt(m, t) {
    if (m.r) return { x: m.x, y: m.y, a: (m.a0 || 0) + m.spin * t };
    const g = glide(m, t); return { ...g, a: 0 };
  }
  function onPlat(m, p, x, y) {
    if (m.r) return Math.hypot(x - p.x, y - p.y) < m.r - 2;
    return Math.abs(x - p.x) < m.w / 2 && Math.abs(y - p.y) < m.h / 2;
  }

  // push the ball off a moving segment or circle, bouncing it relative to the part's own motion
  function hitMoving(b, qx, qy, m, ux, uy, e, ev, kind, flick) {
    const dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy);
    if (!(d < m && d > 1e-6)) return;
    const nx = dx / d, ny = dy / d;
    if (b.vx === 0 && b.vy === 0) {   // resting: only a part moving into the ball nudges it, softly
      const push = -(ux * nx + uy * ny);
      if (push >= -4) {
        const v = clamp(Math.abs(push) + 20, 30, PH.NUDGE_V), ax = push > 4 ? nx : ux || nx, ay = push > 4 ? ny : uy || ny, L = Math.hypot(ax, ay) || 1;
        b.x = qx + nx * m; b.y = qy + ny * m; b.vx = (ax / L) * v; b.vy = (ay / L) * v; b.nudges = (b.nudges || 0) + 1;
        ev.push([kind, 45, null, 'nudge']);
      }
      return;
    }
    b.x = qx + nx * m; b.y = qy + ny * m;
    let rx = b.vx - ux, ry = b.vy - uy;
    const vn = rx * nx + ry * ny;
    if (vn < 0) {
      rx -= (1 + e) * vn * nx; ry -= (1 + e) * vn * ny;
      b.vx = rx + ux; b.vy = ry + uy;
      if (flick) { b.vx += flick[0]; b.vy += flick[1]; }
      if (-vn > 40) ev.push([kind, -vn]);
    }
  }

  // rails, blocks and bumpers
  function collide(b, h, t, ev) {
    for (const e of h.edges) {
      if (e.open) continue;
      const [qx, qy] = segClosest(b.x, b.y, e[0], e[1], e[2], e[3]);
      const dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy);
      if (d < PH.R && d > 1e-6) {
        const nx = dx / d, ny = dy / d;
        b.x = qx + nx * PH.R; b.y = qy + ny * PH.R;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          const tx = b.vx - vn * nx, ty = b.vy - vn * ny;
          b.vx = tx * PH.WALL_T - vn * PH.WALL_E * nx; b.vy = ty * PH.WALL_T - vn * PH.WALL_E * ny;
          if (-vn > 40) ev.push(['wall', -vn]);
        }
      }
    }

    // swing doors (saloon doors): the ball pushes through one way (along n), and bounces off them coming back
    for (const dr of h.doors) {
      const [qx, qy] = segClosest(b.x, b.y, dr.ax, dr.ay, dr.bx, dr.by), dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy);
      if (!(d < PH.R)) continue;
      const vdn = b.vx * dr.nx + b.vy * dr.ny, side = (b.x - dr.ax) * dr.nx + (b.y - dr.ay) * dr.ny;
      if (vdn > 0) { if (side < 0 && t - (dr.hitT == null ? -9 : dr.hitT) > 0.25) ev.push(['swing', vdn, dr]); dr.hitT = t; dr.back = false; continue; }
      if (side <= 0) continue;   // moving away from the doors on the near side
      let nx = dr.nx, ny = dr.ny; if (d > 1e-6) { nx = dx / d; ny = dy / d; }
      b.x = qx + nx * PH.R; b.y = qy + ny * PH.R;
      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) { const e = dr.e != null ? dr.e : 0.5; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; if (-vn > 40) ev.push(['door', -vn, dr]); dr.hitT = t; dr.back = true; }
    }
    // gates (a velvet rope, a ranch gate): solid until a floor button opens them, then open for the rest of the hole
    for (const g of h.gates) {
      if (g.open) continue;
      const [qx, qy] = segClosest(b.x, b.y, g.ax, g.ay, g.bx, g.by), dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy), m = PH.R + (g.w || 3);
      if (d < m && d > 1e-6) {
        const nx = dx / d, ny = dy / d; b.x = qx + nx * m; b.y = qy + ny * m;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) { const e = g.e != null ? g.e : 0.55; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; if (-vn > 40) ev.push([g.kind || 'gate', -vn, g]); g.hitT = t; }
      }
    }

    // toppling blocks (Rainy Day Attic, world 22, and only holes that list topples): a run of toy blocks stood on end
    // along a path (pts). Standing, they are a wall. Touch the first block and it falls away (the ball rolls on, a
    // little slower); the rest topple after it, one by one, at v units a second, and the fallen part lies flat to roll
    // over. A run started by another (trig: false) can't be knocked by the ball.
    for (const r of h.topples) {
      const s0 = r.t0 == null ? 0 : r.blk + (t - r.t0) * r.v;
      if (s0 >= r.L) continue;
      const m = PH.R + r.w;
      for (let i = 0; i < r.pts.length - 1; i++) {
        if (r.cum[i + 1] <= s0) continue;
        const [ax, ay] = r.pts[i], [bx, by] = r.pts[i + 1], L0 = r.cum[i + 1] - r.cum[i], f = Math.max(0, (s0 - r.cum[i]) / L0);
        const sx = ax + (bx - ax) * f, sy = ay + (by - ay) * f, [qx, qy] = segClosest(b.x, b.y, sx, sy, bx, by), dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy);
        if (!(d < m && d > 1e-6)) continue;
        const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny;
        if (r.t0 == null && r.trig !== false && r.cum[i] + Math.hypot(qx - ax, qy - ay) < r.blk) {   // the first block: knocked over
          r.t0 = t - m / r.v; r.hitT = t; r.n = 1; const k = r.keep != null ? r.keep : 0.85; b.vx *= k; b.vy *= k;   // (it falls into the next, so the ball has room to roll on)
          ev.push(['topple', Math.max(60, -vn), r]);
          break;
        }
        b.x = qx + nx * m; b.y = qy + ny * m;
        if (vn < 0) { const e = r.e != null ? r.e : 0.45; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; if (-vn > 40) ev.push([r.kind || 'blocks', -vn, r]); r.bumpT = t; }
      }
    }

    for (const c of h.bumpers) if (c.pulse) c.r = c.r0 * (0.95 + 0.2 * Math.sin((t / c.pulse + (c.phase || 0)) * TAU));   // rising dough
    for (const c of h.bumpers) {
      if (c.period && !bumperUp(c, t)) continue;   // a jack-in-the-box that's down, a lantern... rolls over
      if (c.gone) continue;                        // a hay bale knocked out of the way
      const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy), m = PH.R + c.r;
      if (d < m && d > 1e-6) {
        // squeeze 'x' or 'y' (opt-in, the sea's clams): a timed bumper sitting in a gap between two walls that pops up on
        // the ball squirts it out along the gap (to the side it's on), never sideways into a wall beside the gap
        if (c.squeeze && c.period && !bumperUp(c, t - PH.DT)) {
          const ax = c.squeeze === 'x', off = ax ? dx : dy, v = ax ? b.vx : b.vy, sg = off > 0.5 ? 1 : off < -0.5 ? -1 : v > 0 ? -1 : 1;
          if (ax) b.x = c.x + sg * m; else b.y = c.y + sg * m;
          const vn = sg * v;
          if (vn < 0) { if (ax) b.vx -= (1 + PH.WALL_E) * vn * sg; else b.vy -= (1 + PH.WALL_E) * vn * sg; }
          ev.push([c.kind, Math.max(45, -vn), c]); c.hitT = t;
          continue;
        }
        const nx = dx / d, ny = dy / d;
        // a breakable bumper (brk: the knock it takes): a hard enough hit knocks it away, and the ball rolls on, slower
        const vin = -(b.vx * nx + b.vy * ny);
        if (c.brk && vin >= c.brk) {
          c.gone = true; c.goneT = t; c.goneA = Math.atan2(-ny, -nx);
          const k = c.keep != null ? c.keep : 0.62; b.vx *= k; b.vy *= k;
          ev.push(['break', vin, c]);
          for (const j of c.knocks || []) { const r = h.topples[j]; if (r && r.t0 == null) { r.t0 = t; r.n = 1; } }   // (a tower of toy blocks falls onto a run's first block)
          continue;
        }
        b.x = c.x + nx * m; b.y = c.y + ny * m;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          const fl = feelOf(c), e = c.e != null ? c.e : fl === 'firm' ? PH.WALL_E : fl === 'soft' ? PH.CONE_E : PH.BUMP_E;   // (c.e: a bumper's own bounce, e.g. the attic's spinning tops)
          b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny;
          if (fl === 'bouncy' && vn < -20) { b.vx += nx * PH.BUMP_KICK; b.vy += ny * PH.BUMP_KICK; }
          if (c.spin) { const s = c.spin * c.r * 0.55; b.vx += -ny * s; b.vy += nx * s; }   // a turning cog flings you along
          ev.push([c.kind === 'cap' ? 'wall' : c.kind, -vn, c]);
          c.hitT = t;
        }
      }
    }

  }

  // after a moving part has shoved the ball: if it was shoved into a rail or a wall, put it back on the right side
  // (a windmill blade can pin a fast ball in a corner). Does nothing unless the ball overlaps a wall.
  function unpin(b, h) {
    for (const e of h.edges) {
      if (e.open) continue;
      const [qx, qy] = segClosest(b.x, b.y, e[0], e[1], e[2], e[3]), dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy);
      if (d < PH.R - 0.5 && d > 1e-6) {
        const nx = dx / d, ny = dy / d; b.x = qx + nx * PH.R; b.y = qy + ny * PH.R;
        const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= vn * nx; b.vy -= vn * ny; }
      }
    }
  }
  // move the ball one step and keep it off the rails; a fast ball goes in sub-steps (same path, no tunnelling)
  function move(b, h, t, dt, ev) {
    const n = Math.ceil((Math.hypot(b.vx, b.vy) * dt) / PH.SUB) || 1;
    if (n === 1) { b.x += b.vx * dt; b.y += b.vy * dt; collide(b, h, t, ev); return; }
    const d = dt / n;
    for (let i = 0; i < n; i++) { b.x += b.vx * d; b.y += b.vy * d; collide(b, h, t, ev); }
  }

  // One step. Returns 'sink' when the ball drops; pushes [kind, impact, obj] events into ev.
  function step(b, h, t, dt, ev) {
    let fric = PH.FRIC, drag = PH.DRAG;
    // a hop off a jump ramp: up in the air for a moment, over water, gaps, soft patches and moving parts. Walls and
    // bumpers still stop it. It lands where it lands and rolls on (the landing is part of your shot).
    if (b.air > 0) {
      b.air -= dt;
      const sp0 = Math.hypot(b.vx, b.vy);
      if (sp0 > 0) { const ns = sp0 * Math.exp(-0.25 * dt); b.vx *= ns / sp0; b.vy *= ns / sp0; }
      move(b, h, t, dt, ev);
      if (b.air <= 0) { b.air = 0; ev.push(['land', sp0]); }
      if (h.course && !inPoly(h.course, b.x, b.y)) return 'out';
      return null;
    }
    for (const r of h.ramps) {
      const on = inRect(r, b.x, b.y), sp0 = Math.hypot(b.vx, b.vy);
      if (on && !r.on && sp0 > 0) {
        const along = b.vx * Math.cos(r.ang) + b.vy * Math.sin(r.ang);
        if (along > (r.minV || 150)) { b.air = b.airT = clamp(along / (r.lift || 900), 0.2, 0.6); r.hitT = t; ev.push(['hop', along, r]); r.on = on; return null; }
      }
      r.on = on;
    }
    for (const s of h.slopes) {
      const on = inRect(s, b.x, b.y);
      if (on) { b.vx += s.ax * dt; b.vy += s.ay * dt; }
      if (s.swish && on && !s.on && (b.vx || b.vy)) { ev.push(['swish', Math.hypot(b.vx, b.vy), s]); s.hitT = t; }   // a ribbon catches the ball
      if (s.swish) s.on = on;
    }
    for (const s of h.slow) if (s.r ? Math.hypot(b.x - s.x, b.y - s.y) < s.r : inRect(s, b.x, b.y)) { fric = s.fric || PH.SLOW_FRIC; drag = s.drag || PH.SLOW_DRAG; }
    // bridges (a leaf over a gap): safe to cross, and a little slow
    let bridged = false;
    for (const s of h.bridges) if (inRect(s, b.x, b.y) && (!s.period || bridgeDown(s, t)) && (s.run == null || plankDown(h, s, t))) { bridged = true; if (!s.period) fric = Math.max(fric, PH.FRIC * 1.6); }
    // wells pull toward their middle (planets, saucers, craters); a negative pull is a little hill
    for (const w of h.wells) {
      const dx = w.x - b.x, dy = w.y - b.y, d = Math.hypot(dx, dy);
      if (d < w.r && d > 0.5) { const f = (w.g * (1 - d / w.r) + (w.g0 || 0)) * dt / d; b.vx += dx * f; b.vy += dy * f; }
    }
    // toppling blocks: each one that falls clacks; a run that has all fallen starts the runs it leads into (then) and
    // opens the gates it knocks (opens), at the moment its last block lands
    for (const r of h.topples) {
      if (r.t0 == null || r.done) continue;
      const s = r.blk + (t - r.t0) * r.v, n = Math.min(r.nb, Math.floor(s / r.blk));
      if (n > r.n) { r.n = n; ev.push(['clack', 90, r]); }
      if (s >= r.L) {
        r.done = true; const T = r.t0 + (r.L - r.blk) / r.v;
        for (const j of r.then || []) { const q = h.topples[j]; if (q && q.t0 == null) { q.t0 = T; q.n = 1; } }
        for (const j of r.opens || []) if (h.gates[j] && !h.gates[j].open) { h.gates[j].open = true; h.gates[j].openT = T; }
      }
    }
    // floor buttons: roll over one and the gates it names open (and stay open for the hole)
    for (const q of h.buttons) {
      const on = inRect(q, b.x, b.y);
      if (on && !q.down && (b.vx || b.vy)) { q.down = true; q.hitT = t; for (const i of q.opens || []) if (h.gates[i] && !h.gates[i].open) { h.gates[i].open = true; h.gates[i].openT = t; } ev.push(['button', Math.hypot(b.vx, b.vy), q]); }
    }
    // dust devils: a little whirl that drifts to and fro (glide A to B), turning a rolling ball round as it passes
    if (b.vx || b.vy) for (const w of h.devils) {
      const g = glide(w, t), dx = b.x - g.x, dy = b.y - g.y, d = Math.hypot(dx, dy);
      if (d < w.r && d > 0.5) { const k = (w.k || 300) * (1 - d / w.r) * dt / d; b.vx += -dy * k * (w.dir || 1); b.vy += dx * k * (w.dir || 1); if (!w.on) { ev.push(['whirl', Math.hypot(b.vx, b.vy), w]); w.hitT = t; } w.on = true; }
      else w.on = false;
    }
    // a helter-skelter: the slide winds out from the middle, pushing the ball round and outward
    for (const w of h.swirls) {
      const dx = b.x - w.x, dy = b.y - w.y, d = Math.hypot(dx, dy);
      if (d < w.r && d > 0.5 && (b.vx || b.vy)) { const k = (w.k || 260) * dt / d, o = (w.out || 90) * dt / d; b.vx += -dy * k * (w.dir || 1) + dx * o; b.vy += dx * k * (w.dir || 1) + dy * o; }
    }
    // puffs: a timed push over a strip (steam vents, wind fans, sprinklers, bubbles). Only a rolling ball feels it.
    if (b.vx || b.vy) for (const f of h.puffs) {
      if (!puffOn(f, t)) continue;
      if (f.radial) { const dx = b.x - f.x, dy = b.y - f.y, d = Math.hypot(dx, dy); if (d < f.r && d > 0.5) { const k = f.f * (1 - d / f.r * 0.5) * dt / d; b.vx += dx * k; b.vy += dy * k; } continue; }
      const a = puffAng(f, t), ux = Math.cos(a), uy = Math.sin(a), dx = b.x - f.x, dy = b.y - f.y, al = dx * ux + dy * uy, ac = -dx * uy + dy * ux;
      if (al > 0 && al < f.len && Math.abs(ac) < f.w) { const k = f.f * (1 - (al / f.len) * 0.6) * dt; b.vx += ux * k; b.vy += uy * k; }
    }
    // boost pads (xylophone bars, bounce pads): roll on and get a push along the arrow, once per visit.
    // A turn pad (turn: true) sends the ball off the way its arrow points, keeping its speed (plus v).
    for (const q of h.boosts) {
      const on = inRect(q, b.x, b.y);
      if (on && !q.on && (b.vx || b.vy)) {
        if (q.turn) {   // a turn wheel: off the way its arrow points, but an off-line arrival stays a little off-line (mix)
          const sp1 = Math.hypot(b.vx, b.vy) + q.v;
          let dv = Math.atan2(b.vy, b.vx) - (q.from != null ? q.from : q.ang); dv = Math.atan2(Math.sin(dv), Math.cos(dv));
          const out = q.ang + (q.mix != null ? q.mix : 0.6) * Math.max(-0.7, Math.min(0.7, dv));
          const cx = q.x + q.w / 2, cy = q.y + q.h / 2, kp = q.keep != null ? q.keep : 0.45; b.x = cx + (b.x - cx) * kp; b.y = cy + (b.y - cy) * kp;
          b.vx = Math.cos(out) * sp1; b.vy = Math.sin(out) * sp1;
        }
        else { b.vx += Math.cos(q.ang) * q.v; b.vy += Math.sin(q.ang) * q.v; }
        ev.push(['boost', q.v, q]); q.hitT = t;
      }
      q.on = on;
    }
    // platforms carry the ball, rolling or resting (turning discs, boats)
    b.ride = null;
    for (const m of h.movers) {
      if (m.type !== 'platform') continue;
      const p = platAt(m, t);
      if (!onPlat(m, p, b.x, b.y)) continue;
      b.ride = m;
      // a boat's soft middle stops a ball that rolls aboard, so it can ride; a putt from on board rolls off freely
      if (b.board !== m) { b.caught = b.board === undefined; b.board = m; }
      if (m.catch && !b.caught) { fric = Math.max(fric, PH.FRIC * 6); drag = Math.max(drag, 9); }
      if (m.r) { const da = m.spin * dt, c = Math.cos(da), sn = Math.sin(da), rx = b.x - p.x, ry = b.y - p.y; b.x = p.x + rx * c - ry * sn; b.y = p.y + rx * sn + ry * c; }
      else { b.x += p.vx * dt; b.y += p.vy * dt; }
      break;
    }

    if (!b.ride) b.board = null;
    let sp = Math.hypot(b.vx, b.vy);
    if (sp > 0) { const ns = Math.max(0, sp * Math.exp(-drag * dt) - fric * dt); b.vx *= ns / sp; b.vy *= ns / sp; }
    move(b, h, t, dt, ev);

    // Moving parts bounce a rolling ball. A resting ball they sweep into gets a gentle nudge along (the music room's
    // record rule: the world may keep moving your ball after your shot), at most NUDGE_MAX times a turn, so it
    // always comes to rest and you can always take your turn. Once the nudges are used, the part glides over it.
    const resting = b.vx === 0 && b.vy === 0;
    if (!resting || (b.nudges || 0) < PH.NUDGE_MAX) {
      for (const m of h.movers) {
        if (m.type === 'hand') {
          const p = handAt(m, t), sx = m.back ? m.x - Math.cos(p.a) * m.back : m.x, sy = m.back ? m.y - Math.sin(p.a) * m.back : m.y;
          const [qx, qy] = segClosest(b.x, b.y, sx, sy, p.ex, p.ey);
          hitMoving(b, qx, qy, PH.R + m.w, -p.w * (qy - m.y), p.w * (qx - m.x), PH.MOVER_E, ev, 'hand',
            [Math.cos(p.a) * PH.HAND_FLICK, Math.sin(p.a) * PH.HAND_FLICK]);
        } else if (m.type === 'pendulum') {
          const p = pendAt(m, t);
          const [qx, qy] = segClosest(b.x, b.y, m.x, m.y, p.bx, p.by);
          // a pendulum may be gentler than the default (e: the arm's bounce, bobE: the weight's), e.g. the music room's metronome
          hitMoving(b, qx, qy, PH.R + m.rod, -p.w * (qy - m.y), p.w * (qx - m.x), m.e != null ? m.e : PH.MOVER_E, ev, 'hand');
          hitMoving(b, p.bx, p.by, PH.R + m.bob, -p.w * (p.by - m.y), p.w * (p.bx - m.x), m.bobE != null ? m.bobE : PH.BUMP_E, ev, 'bob');
        } else if (m.type === 'shuttle') {
          const p = shuttleAt(m, t), [qx, qy] = segClosest(b.x, b.y, p.x0, p.y0, p.x1, p.y1);
          hitMoving(b, qx, qy, PH.R + m.r, p.vx, p.vy, m.e != null ? m.e : PH.MOVER_E, ev, m.kind || 'shuttle');
        } else if (m.type === 'orbit') {
          for (const o of orbitAt(m, t)) hitMoving(b, o.x, o.y, PH.R + m.r, o.vx, o.vy, m.e != null ? m.e : PH.CONE_E, ev, m.kind || 'orbit');
        } else if (m.type === 'door') {
          const p = doorAt(m, t);
          if (p.k > 0.02) {
            const [qx, qy] = segClosest(b.x, b.y, m.ax, m.ay, p.ex, p.ey);
            // squeeze (opt-in, the clock's cuckoo door): when the closing door's tip would shove the ball along into the
            // wall it shuts against, the ball squirts out of the doorway sideways instead (to the side it's on)
            const L = Math.hypot(m.bx - m.ax, m.by - m.ay), ux = (m.bx - m.ax) / L, uy = (m.by - m.ay) / L, M = PH.R + m.w;
            const al = (b.x - m.ax) * ux + (b.y - m.ay) * uy, pp = (b.x - m.ax) * -uy + (b.y - m.ay) * ux;
            if (m.squeeze && al > p.k * L && (al - p.k * L) ** 2 + pp * pp < M * M && p.k * L + Math.sqrt(M * M - pp * pp) > L - PH.R) {
              const vp = b.vx * -uy + b.vy * ux, sg = pp > 0.5 ? 1 : pp < -0.5 ? -1 : vp > 0 ? -1 : 1;
              b.x = m.ax + ux * al - uy * sg * M; b.y = m.ay + uy * al + ux * sg * M;
              const vn = sg * vp;
              if (vn < 0) { b.vx -= (1 + PH.WALL_E) * vn * sg * -uy; b.vy -= (1 + PH.WALL_E) * vn * sg * ux; }
              else if (b.vx === 0 && b.vy === 0) { b.vx = -uy * sg * 30; b.vy = ux * sg * 30; b.nudges = (b.nudges || 0) + 1; }
              ev.push(['door', 45, null, 'nudge']);
            } else hitMoving(b, qx, qy, M, p.vx * 0.3, p.vy * 0.3, PH.WALL_E, ev, 'door');
          }
        }
      }
    }

    if (h.movers.length) unpin(b, h);

    // tunnels: in at A, out at B, same speed (one way)
    if (b.vx !== 0 || b.vy !== 0) for (const tn of h.tunnels) {
      if (Math.hypot(b.x - tn.ax, b.y - tn.ay) < tn.r) {
        const s2 = Math.hypot(b.vx, b.vy), a = tn.out != null ? tn.out : Math.atan2(b.vy, b.vx);
        b.x = tn.bx + Math.cos(a) * (tn.r + 2); b.y = tn.by + Math.sin(a) * (tn.r + 2); b.vx = Math.cos(a) * s2; b.vy = Math.sin(a) * s2;
        ev.push(['tunnel', s2, tn]); tn.hitT = t;
        break;
      }
    }
    // chime tiles ring once as the ball rolls on
    for (const tl of h.tiles) {
      const on = inRect(tl, b.x, b.y);
      if (on && !tl.on && (b.vx || b.vy)) ev.push(['tile', Math.hypot(b.vx, b.vy), tl]);
      tl.on = on;
    }
    // gaps and water: off the edge, back to where you putted from (the putt still counts as one)
    if (!b.ride && !bridged) for (const d of h.drops) if (inPoly(d, b.x, b.y)) return 'out';

    const cdx = h.cup[0] - b.x, cdy = h.cup[1] - b.y, cd = Math.hypot(cdx, cdy);
    sp = Math.hypot(b.vx, b.vy);
    let nudged = false;
    if (cd < PH.CUP - 1.5) {
      if (sp < PH.SINK_V) return 'sink';
      b.vx += (cdx / cd) * PH.LIP_PULL * dt; b.vy += (cdy / cd) * PH.LIP_PULL * dt;
      b.vx *= 0.996; b.vy *= 0.996;
    } else if (cd < PH.CUP + 10 && sp < PH.MAGNET_V && cd > 0) {
      b.vx += (cdx / cd) * PH.MAGNET * dt; b.vy += (cdy / cd) * PH.MAGNET * dt;
      nudged = true;
    }
    if (!nudged && Math.hypot(b.vx, b.vy) < PH.STOP) { b.vx = 0; b.vy = 0; }
    if (b.ride && b.vx === 0 && b.vy === 0) b.caught = true;
    // a ball resting in a well's middle would never stop wobbling: settle it
    if (sp < 12 && h.wells.length && !nudged) { b.vx = 0; b.vy = 0; }
    // safety: a ball that somehow got outside the course goes back to where it was putted from
    if (h.course && !inPoly(h.course, b.x, b.y)) return 'out';
    return null;
  }

  // prepare a hole's derived data once
  function prep(h) {
    h.blocks = h.blocks || []; h.bumpers = h.bumpers || []; h.bumpers.forEach((c) => { if (c.pulse) c.r0 = c.r; }); h.slopes = h.slopes || []; h.slow = h.slow || []; h.movers = h.movers || [];
    h.swirls = h.swirls || []; h.wells = h.wells || []; h.tunnels = h.tunnels || []; h.tiles = h.tiles || []; h.drops = h.drops || []; h.bridges = h.bridges || []; h.puffs = h.puffs || []; h.boosts = h.boosts || []; h.ramps = h.ramps || [];
    h.doors = h.doors || []; h.gates = h.gates || []; h.buttons = h.buttons || []; h.devils = h.devils || [];
    // toppling blocks: the length of the run along its path (cum), its block size (blk) and count (nb)
    h.topples = h.topples || [];
    for (const r of h.topples) {
      r.cum = [0]; for (let i = 1; i < r.pts.length; i++) r.cum.push(r.cum[i - 1] + Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]));
      r.L = r.cum[r.cum.length - 1]; r.blk = r.blk || 12; r.v = r.v || 200; r.w = r.w != null ? r.w : 4; r.nb = Math.max(1, Math.round(r.L / r.blk));
    }
    // swing doors: n is the way through (a unit vector; given as ang in the world file)
    for (const dr of h.doors) if (dr.nx == null) { const a = dr.ang || 0; dr.nx = Math.cos(a); dr.ny = Math.sin(a); }
    // turn wheels expect the ball from the previous wheel (or the tee); arriving off that line bends the way out a little
    let prev = h.tee;
    for (const q of h.boosts) if (q.turn) { const cx = q.x + q.w / 2, cy = q.y + q.h / 2; if (q.from == null) q.from = Math.atan2(cy - prev[1], cx - prev[0]); prev = [cx, cy]; }
    h.edges = edgesOf(h.course);
    (h.open || []).forEach((i) => { if (h.edges[i]) h.edges[i].open = true; });   // course sides with no rail (branches, docks)
    (h.sugar || []).forEach((q) => h.blocks.push([[q.x - q.w / 2, q.y - q.h / 2], [q.x + q.w / 2, q.y - q.h / 2], [q.x + q.w / 2, q.y + q.h / 2], [q.x - q.w / 2, q.y + q.h / 2]]));   // sugar cubes are solid
    h.blocks.forEach((b) => h.edges.push(...edgesOf(b)));
    return h;
  }

  // the parts of a hole that change as you play it (knocked bales, opened gates, pressed buttons): back to the start
  function reset(h) {
    for (const c of h.bumpers) if (c.brk) c.gone = false;
    for (const g of h.gates || []) g.open = false;
    for (const q of h.buttons || []) q.down = false;
    for (const w of h.devils || []) w.on = false;
    for (const r of h.topples || []) { r.t0 = null; r.done = false; r.n = 0; }
  }
  // what reset() puts back, kept, so a test putt (the shot finder) leaves the hole as it was
  const keep = (h) => [h.bumpers.map((c) => c.gone), (h.gates || []).map((g) => g.open), (h.buttons || []).map((q) => q.down), (h.topples || []).map((r) => [r.t0, r.done, r.n])];
  function restore(h, k) { h.bumpers.forEach((c, i) => { c.gone = k[0][i]; }); (h.gates || []).forEach((g, i) => { g.open = k[1][i]; }); (h.buttons || []).forEach((q, i) => { q.down = k[2][i]; }); (h.topples || []).forEach((r, i) => { [r.t0, r.done, r.n] = k[3][i]; }); }

  const launch = (power) => PH.MAXV * clamp(power, 0.03, PH.PMAX) ** PH.CURVE;

  // simulate one whole putt (no drawing): for the shot finder and the par bot
  function simulate(h, x, y, vx, vy, t0, maxT = PH.MAX_ROLL) {
    const b = { x, y, vx, vy }, ev = [], kept = keep(h);
    h.ramps.forEach((r) => (r.on = false));
    const done = (r) => { restore(h, kept); return r; };
    let t = t0, walls = 0, bumps = 0, moved = false;
    for (let i = 0, n = maxT / PH.DT; i < n; i++) {
      ev.length = 0;
      const r = step(b, h, t, PH.DT, ev);
      for (const e of ev) { if (e[0] === 'wall') walls++; else bumps++; }
      t += PH.DT;
      if (r === 'sink') return done({ sink: true, t: t - t0, walls, bumps, b });
      if (r === 'out') return done({ sink: false, out: true, t: t - t0, walls, bumps, b: { x, y } });
      // a ball resting on a raft (a train, a boat) rides it to the far end of its trip before you putt again
      if (b.vx === 0 && b.vy === 0 && !b.air) {
        const rm = b.ride && !b.ride.r ? Math.abs(glide(b.ride, t).vx) + Math.abs(glide(b.ride, t).vy) > 0.5 : false;
        if (rm) moved = true;
        if (!(b.ride && !b.ride.r && (rm || !moved))) return done({ sink: false, t: t - t0, walls, bumps, b });
      }
    }
    return done({ sink: false, t: maxT, walls, bumps, b });
  }

  return { PH, reset, keep, restore, plankDown, puffOn, puffAng, bumperUp, bridgeDown, step, prep, simulate, launch, handAt, pendAt, doorAt, doorShut, shuttleAt, orbitAt, platAt, glide, feelOf, inPoly, segClosest, clamp };
})();
