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
    SINK_V: 330, LIP_PULL: 1400, MAGNET_V: 120, MAGNET: 520,
    SLOW_FRIC: 520, SLOW_DRAG: 2.4,
    DT: 1 / 240, MAX_ROLL: 12,
  };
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

  // push the ball off a moving segment or circle, bouncing it relative to the part's own motion
  function hitMoving(b, qx, qy, m, ux, uy, e, ev, kind, flick) {
    const dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy);
    if (!(d < m && d > 1e-6)) return;
    const nx = dx / d, ny = dy / d;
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

  // One step. Returns 'sink' when the ball drops; pushes [kind, impact, obj] events into ev.
  function step(b, h, t, dt, ev) {
    let fric = PH.FRIC, drag = PH.DRAG;
    for (const s of h.slopes) if (inRect(s, b.x, b.y)) { b.vx += s.ax * dt; b.vy += s.ay * dt; }
    for (const s of h.slow) if (inRect(s, b.x, b.y)) { fric = PH.SLOW_FRIC; drag = PH.SLOW_DRAG; }

    let sp = Math.hypot(b.vx, b.vy);
    if (sp > 0) { const ns = Math.max(0, sp * Math.exp(-drag * dt) - fric * dt); b.vx *= ns / sp; b.vy *= ns / sp; }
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
          b.vx = tx * PH.WALL_T - vn * PH.WALL_E * nx; b.vy = ty * PH.WALL_T - vn * PH.WALL_E * ny;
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
          const e = c.kind === 'cap' ? PH.WALL_E : c.kind === 'cone' ? PH.CONE_E : PH.BUMP_E;
          b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny;
          if (c.kind === 'cog' && vn < -20) { b.vx += nx * PH.BUMP_KICK; b.vy += ny * PH.BUMP_KICK; }
          if (c.spin) { const s = c.spin * c.r * 0.55; b.vx += -ny * s; b.vy += nx * s; }   // a turning cog flings you along
          ev.push([c.kind === 'cap' ? 'wall' : c.kind, -vn, c]);
        }
      }
    }

    // Moving parts only meet a rolling ball. A resting ball is safe: the part glides over it, so you can
    // always take your turn.
    if (b.vx !== 0 || b.vy !== 0) {
      for (const m of h.movers) {
        if (m.type === 'hand') {
          const p = handAt(m, t), [qx, qy] = segClosest(b.x, b.y, m.x, m.y, p.ex, p.ey);
          hitMoving(b, qx, qy, PH.R + m.w, -p.w * (qy - m.y), p.w * (qx - m.x), PH.MOVER_E, ev, 'hand',
            [Math.cos(p.a) * PH.HAND_FLICK, Math.sin(p.a) * PH.HAND_FLICK]);
        } else if (m.type === 'pendulum') {
          const p = pendAt(m, t);
          const [qx, qy] = segClosest(b.x, b.y, m.x, m.y, p.bx, p.by);
          hitMoving(b, qx, qy, PH.R + m.rod, -p.w * (qy - m.y), p.w * (qx - m.x), PH.MOVER_E, ev, 'hand');
          hitMoving(b, p.bx, p.by, PH.R + m.bob, -p.w * (p.by - m.y), p.w * (p.bx - m.x), PH.BUMP_E, ev, 'bob');
        } else if (m.type === 'door') {
          const p = doorAt(m, t);
          if (p.k > 0.02) { const [qx, qy] = segClosest(b.x, b.y, m.ax, m.ay, p.ex, p.ey); hitMoving(b, qx, qy, PH.R + m.w, p.vx * 0.3, p.vy * 0.3, PH.WALL_E, ev, 'door'); }
        }
      }
    }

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
    // safety: a ball that somehow got outside the course goes back to where it was putted from
    if (h.course && !inPoly(h.course, b.x, b.y)) return 'out';
    return null;
  }

  // prepare a hole's derived data once
  function prep(h) {
    h.blocks = h.blocks || []; h.bumpers = h.bumpers || []; h.slopes = h.slopes || []; h.slow = h.slow || []; h.movers = h.movers || [];
    h.edges = edgesOf(h.course);
    h.blocks.forEach((b) => h.edges.push(...edgesOf(b)));
    return h;
  }

  const launch = (power) => PH.MAXV * Math.max(0.03, power) ** PH.CURVE;

  // simulate one whole putt (no drawing): for the shot finder and the par bot
  function simulate(h, x, y, vx, vy, t0, maxT = PH.MAX_ROLL) {
    const b = { x, y, vx, vy }, ev = [];
    let t = t0, walls = 0, bumps = 0;
    for (let i = 0, n = maxT / PH.DT; i < n; i++) {
      ev.length = 0;
      const r = step(b, h, t, PH.DT, ev);
      for (const e of ev) { if (e[0] === 'wall') walls++; else bumps++; }
      t += PH.DT;
      if (r === 'sink') return { sink: true, t: t - t0, walls, bumps, b };
      if (r === 'out') return { sink: false, out: true, t: t - t0, walls, bumps, b: { x, y } };
      if (b.vx === 0 && b.vy === 0) return { sink: false, t: t - t0, walls, bumps, b };
    }
    return { sink: false, t: maxT, walls, bumps, b };
  }

  return { PH, step, prep, simulate, launch, handAt, pendAt, doorAt, doorShut, inPoly, segClosest, clamp };
})();
