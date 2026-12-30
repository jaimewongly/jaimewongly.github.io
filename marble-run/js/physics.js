/* Marble Run: the marble physics. One small hand-written engine (like Teeny Golf's), no Matter.js.
 *
 * Every run is fully repeatable: a fixed time step (1/240 s), no randomness, and only + - * / and sqrt (no sin or
 * cos: the eight 45-degree turns use exact constants), so the same build gives the same run on every device, and
 * tools/check.js (Node) replays the very same runs the game plays.
 *
 * The board is 320 x 440 units; the workbench top is at y = 420. Pieces go anywhere on it (no grid): a piece is
 * { k, x, y, rot } with (x, y) its centre in board units (whole numbers) and rot its turn in 45-degree steps (rot
 * 0..7, clockwise, rot 0 = as drawn). Each piece has a footprint (a few round-ended bars, footprint() below) that may
 * not overlap another piece, a fixed part, a bell or the dispenser, or poke out of the board; place() finds the
 * nearest free spot to where a piece is dropped. (Old builds were [kind, col, row, rot] on an 8 x 10 grid of 40-unit
 * cells: col, row is the point (20 + 40 col, 20 + 40 row); fromCell() converts.)
 *
 * Pieces (rot 0):
 *   ramp    a plank 80 long, level; turns to 45 / 90 / 135 degrees
 *   chute   a quarter-pipe: catches a fall on its left and sends it out to the right along the bottom
 *   spring  a pad facing up; touching its face launches the marble straight out along the pad's facing, always at the
 *           same speed and from the pad's centre line, so a spring always throws the same arc
 *   funnel  a wide mouth that catches anything falling in, spins it round and drops it from the spout (never turns)
 *   fan     blows a steady breeze to the right (turns to any of the 8 ways). The breeze is a plain rectangle in front
 *           of the fan (FAN below, drawn exactly by art.js): any marble touching it is pushed the way the fan faces,
 *           with the same strength all across it, until it moves with the breeze's own speed. No sweet spot.
 *   seesaw  a plank on a pivot with a green marble on its low end; the marble landing on the high end slams it over
 *           and flings the green marble up (rot 0 = left end low, 1 = right end low)
 *   lift    a boot / bucket: a marble landing in it rides up 120 units and is tipped out (rot 0 = to the right, 1 = left)
 *
 * Fixed parts (level data, not in the tray): pegs, shelves, posts and slopes (any angle), bells (rung by passing
 * through a generous ring zone, they don't block), lanterns (light up as a marble passes) and the dispenser.
 */
(function (root) {
  "use strict";
  const W = 320, H = 440, CELL = 40, COLS = 8, ROWS = 10, FLOOR = 420;
  const R = 9, G = 900, DT = 1 / 240, VMAX = 760, SPRING = 520;
  const h = Math.SQRT1_2;
  const DIR = [[1, 0], [h, h], [0, 1], [-h, h], [-1, 0], [-h, -h], [0, -1], [h, -h]];
  const TURNS = { ramp: 4, chute: 8, spring: 8, funnel: 1, fan: 8, seesaw: 2, lift: 2 };
  const cx = (c) => 20 + c * CELL, cy = (r) => 20 + r * CELL;
  // the fan's breeze, in the fan's own frame (it blows along +x): a rectangle from S0 to S0 + LEN out, HW either side
  // of its centre line. A marble touching it gets A of push along the breeze until it moves at V along it.
  const FAN = { S0: 16, LEN: 112, HW: 26, A: 2600, V: 420 };
  const rot = (k, x, y) => { const [c, s] = DIR[k & 7]; return [x * c - y * s, x * s + y * c]; };

  // the chute's quarter-pipe, as a polyline (radius 56 around (28,-28), from its left top down round to its right bottom)
  const CHUTE = (() => {
    // exact-enough points, written out so no trig is needed at run time
    const pts = [], c = [28, -28], rr = 56;
    const cs = [[-1, 0], [-0.9659258, 0.2588190], [-0.8660254, 0.5], [-0.7071068, 0.7071068], [-0.5, 0.8660254], [-0.2588190, 0.9659258], [0, 1]];
    cs.forEach(([a, b]) => pts.push([c[0] + a * rr, c[1] + b * rr]));
    return pts;
  })();

  // ---------------------------------------------------------------- building a board
  function seg(ax, ay, bx, by, half, e, mu, owner) { return { ax, ay, bx, by, half, e, mu, owner }; }
  function makePiece(p, i) {
    const k = p.rot | 0, x = p.x !== undefined ? p.x : cx(p.c), y = p.y !== undefined ? p.y : cy(p.r);
    const out = { i, k: p.k, rot: k, x, y, segs: [], anim: 0 };
    const S = (ax, ay, bx, by, half = 3, e = 0.3, mu = 0.0006) => {
      const a = rot(k, ax, ay), b = rot(k, bx, by);
      out.segs.push(seg(x + a[0], y + a[1], x + b[0], y + b[1], half, e, mu, out));
    };
    switch (p.k) {
      case "ramp": S(-40, 0, 40, 0, 3, 0.25); break;
      case "chute": for (let j = 0; j < CHUTE.length - 1; j++) S(CHUTE[j][0], CHUTE[j][1], CHUTE[j + 1][0], CHUTE[j + 1][1], 3, 0.05, 0.0002); break;
      case "spring": {
        S(-12, -6, -12, 16, 3, 0.3); S(12, -6, 12, 16, 3, 0.3); S(-12, 16, 12, 16, 3, 0.3);
        const n = rot(k, 0, -1), c0 = rot(k, 0, -8);
        out.n = n; out.pad = [x + c0[0], y + c0[1]];
        const a = rot(k, -14, -8), b = rot(k, 14, -8);
        out.padSeg = [x + a[0], y + a[1], x + b[0], y + b[1]];
        break;
      }
      case "funnel":
        out.rot = 0;
        S(-36, -26, -7, 12, 3, 0.2); S(36, -26, 7, 12, 3, 0.2); S(-7, 12, -7, 24, 3, 0.2); S(7, 12, 7, 24, 3, 0.2);
        break;
      case "fan": {
        S(-12, -14, 12, -14, 3, 0.3); S(12, -14, 12, 14, 3, 0.3); S(12, 14, -12, 14, 3, 0.3); S(-12, 14, -12, -14, 3, 0.3);
        out.d = DIR[k & 7];
        break;
      }
      case "seesaw": {
        out.rot = k & 1;
        out.tilt = out.rot ? 1 : -1;   // -1: left end low
        out.held = true;
        out.plank = seg(0, 0, 0, 0, 3, 0.15, 0.0006, out);
        out.segs.push(out.plank);
        setSeesaw(out);
        break;
      }
      case "lift": {
        out.rot = k & 1; out.side = out.rot ? -1 : 1;
        S(-18, 14, 18, 14, 3, 0.15); S(-20, -12, -18, 14, 3, 0.15); S(20, -12, 18, 14, 3, 0.15);
        out.ride = 0;
        break;
      }
    }
    return out;
  }
  // the seesaw's plank for its current tilt: ends 38 out from the pivot, 13 up or down
  function setSeesaw(p) {
    const t = p.tilt, pl = p.plank, px = p.x, py = p.y + 4;
    pl.ax = px - 38; pl.ay = py + (t < 0 ? 13 : -13);
    pl.bx = px + 38; pl.by = py + (t < 0 ? -13 : 13);
  }
  // where a seesaw's green marble sits: on the low end
  function seesawBall(p) {
    const low = p.tilt < 0 ? [p.plank.ax, p.plank.ay] : [p.plank.bx, p.plank.by];
    return [low[0] + (p.tilt < 0 ? 6 : -6), low[1] - R - 3];
  }

  function fixedSolids(lv) {
    const segs = [], circles = [];
    (lv.fixed || []).forEach((f) => {
      if (f.k === "peg") circles.push({ x: f.x, y: f.y, rad: 7, e: 0.45 });
      else if (f.k === "shelf" || f.k === "post" || f.k === "slope") segs.push(seg(f.x1, f.y1, f.x2, f.y2, 4, f.k === "post" ? 0.35 : 0.2, 0.0006, null));
    });
    // the board's own sides and top; the bench along the bottom
    segs.push(seg(-4, -40, -4, H, 4, 0.3, 0.0006, null), seg(W + 4, -40, W + 4, H, 4, 0.3, 0.0006, null), seg(-10, -4, W + 10, -4, 4, 0.3, 0.0006, null));
    segs.push(seg(-10, FLOOR + 4, W + 10, FLOOR + 4, 4, 0.25, 0.004, "bench"));
    return { segs, circles };
  }

  // ---------------------------------------------------------------- where pieces may go
  // a piece's footprint: round-ended bars [ax, ay, bx, by, radius] in board units, hugging what is drawn
  const FOOT = {
    ramp: [[-38, 2, 38, 2, 7]],
    chute: (() => { const c = [28, -28], o = [], cs = [[-1, 0], [-0.866, 0.5], [-0.5, 0.866], [0, 1]];
      for (let j = 0; j < cs.length - 1; j++) o.push([c[0] + cs[j][0] * 62, c[1] + cs[j][1] * 62, c[0] + cs[j + 1][0] * 62, c[1] + cs[j + 1][1] * 62, 7]);
      return o; })(),
    spring: [[-8, 13, 8, 13, 7], [-6, -9, 6, -9, 6], [0, -6, 0, 8, 9]],
    funnel: [[-35, -26, -8, 10, 3], [35, -26, 8, 10, 3], [-16, -14, 16, -14, 9], [0, 10, 0, 21, 9]],
    fan: [[-6, 0, 6, 0, 16]],
    seesaw: [[-38, 4, 38, 4, 13], [0, 8, 0, 18, 10]],
    lift: [[-23, 18, -23, -132, 4], [23, 18, 23, -132, 4], [-25, 21, 25, 21, 5], [0, -8, 0, 8, 17], [0, -136, 0, -136, 7]],
  };
  function footprint(k, x, y, r) {
    const t = TURNS[k] === 8 || TURNS[k] === 4 ? (r | 0) & 7 : 0;
    return FOOT[k].map(([ax, ay, bx, by, rad]) => { const a = rot(t, ax, ay), b = rot(t, bx, by); return [x + a[0], y + a[1], x + b[0], y + b[1], rad]; });
  }
  // what pieces must keep clear of: the fixed parts, the bells, the dispenser and its waiting marble (cached on the level)
  function fixedFoot(lv) {
    if (lv._foot) return lv._foot;
    const o = [];
    (lv.fixed || []).forEach((f) => {
      if (f.k === "peg") o.push([f.x, f.y, f.x, f.y, 7]);
      else o.push([f.x1, f.y1, f.x2, f.y2, 3]);
    });
    (lv.bells || []).forEach((b) => o.push([b.x, b.y - 6, b.x, b.y + 15, 12]));
    const d = lv.disp;
    if (d) o.push(d.dir === 0 ? [d.x - 12, d.y - 14, d.x + 12, d.y - 14, 13] : [d.x - 6, d.y - 2, d.x - 2, d.y - 2, 21]);
    if (lv.start) o.push([lv.start.x, lv.start.y, lv.start.x, lv.start.y, R + 2]);   // the marble waiting to roll
    Object.defineProperty(lv, "_foot", { value: o, enumerable: false, configurable: true });
    return o;
  }
  // the gap between two bars (negative: they overlap)
  function segDist2(a, b) {
    // closest distance between segments a (ax..bx) and b, squared
    const d1x = a[2] - a[0], d1y = a[3] - a[1], d2x = b[2] - b[0], d2y = b[3] - b[1], rx = a[0] - b[0], ry = a[1] - b[1];
    const A = d1x * d1x + d1y * d1y, E = d2x * d2x + d2y * d2y, F = d2x * rx + d2y * ry;
    let s = 0, t = 0;
    if (A < 1e-9 && E < 1e-9) { s = 0; t = 0; }
    else if (A < 1e-9) { t = clamp(F / E, 0, 1); }
    else {
      const C = d1x * rx + d1y * ry;
      if (E < 1e-9) { s = clamp(-C / A, 0, 1); }
      else {
        const B = d1x * d2x + d1y * d2y, den = A * E - B * B;
        s = den > 1e-9 ? clamp((B * F - C * E) / den, 0, 1) : 0;
        t = (B * s + F) / E;
        if (t < 0) { t = 0; s = clamp(-C / A, 0, 1); } else if (t > 1) { t = 1; s = clamp((B - C) / A, 0, 1); }
      }
    }
    const px = a[0] + d1x * s - (b[0] + d2x * t), py = a[1] + d1y * s - (b[1] + d2y * t);
    return px * px + py * py;
  }
  const touch = (a, b) => { const rr = a[4] + b[4], d2 = segDist2(a, b); return d2 < rr * rr; };
  // can this piece { k, x, y, rot } go there, with these other pieces on the board?
  // (noBounds: ignore the board's edges, to tell "something is in the way" from "it pokes off the board")
  function fits(lv, p, others, noBounds) {
    const f = footprint(p.k, p.x, p.y, p.rot);
    if (!noBounds) for (const s of f) {
      const r = s[4] - 2;   // a hair of the footprint may touch the board's walls
      if (Math.min(s[0], s[2]) - r < 0 || Math.max(s[0], s[2]) + r > W || Math.min(s[1], s[3]) - r < 0 || Math.max(s[1], s[3]) + r > FLOOR) return false;
    }
    for (const q of fixedFoot(lv)) for (const s of f) if (touch(s, q)) return false;
    for (const o of others || []) {
      if (Math.abs(o.x - p.x) > 220 || Math.abs(o.y - p.y) > 220) continue;
      const g = footprint(o.k, o.x, o.y, o.rot);
      for (const a of g) for (const s of f) if (touch(s, a)) return false;
    }
    return true;
  }
  // the free spot nearest (x, y) for this piece (whole numbers, searched outward on a 3-unit grid), or null
  const RING = (() => { const o = []; for (let i = -70; i <= 70; i++) for (let j = -70; j <= 70; j++) if (i * i + j * j <= 4900) o.push([i * 3, j * 3, i * i + j * j]); o.sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[0] - b[0]); return o; })();
  function place(lv, p, others, far) {
    const x0 = Math.round(clamp(p.x, 0, W)), y0 = Math.round(clamp(p.y, 0, FLOOR)), q = { k: p.k, x: x0, y: y0, rot: p.rot | 0 };
    const lim = far ? RING.length : RING.length >> 1;
    for (let n = 0; n < lim; n++) {
      q.x = x0 + RING[n][0]; q.y = y0 + RING[n][1];
      if (fits(lv, q, others)) return { x: q.x, y: q.y, moved: n > 0 };
    }
    return null;
  }
  const fromCell = ([k, c, r, t]) => ({ k, x: cx(c), y: cy(r), rot: t | 0 });

  // ---------------------------------------------------------------- the world
  function build(lv, placed) {
    const fx = fixedSolids(lv);
    const pieces = (placed || []).map(makePiece);
    const segs = fx.segs.slice(), circles = fx.circles;
    pieces.forEach((p) => p.segs.forEach((s) => segs.push(s)));
    const s0 = lv.start;
    const balls = [{ id: 0, x: s0.x, y: s0.y, vx: s0.vx, vy: s0.vy, state: "roll", rest: 0, bench: 0, held: null, trail: [[s0.x, s0.y]], tick: 0 }];
    const W0 = {
      lv, pieces, segs, circles, balls, t: 0, n: 0, events: [], done: false, won: false, wonAt: -1, reason: "",
      rung: (lv.bells || []).map(() => false), order: [], lit: (lv.lanterns || []).map(() => false),
      step() { stepWorld(W0); },
    };
    return W0;
  }

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function closest(s, px, py) {
    const dx = s.bx - s.ax, dy = s.by - s.ay, L2 = dx * dx + dy * dy;
    let u = L2 > 0 ? ((px - s.ax) * dx + (py - s.ay) * dy) / L2 : 0;
    u = clamp(u, 0, 1);
    return [s.ax + dx * u, s.ay + dy * u];
  }
  function ev(Wd, k, o) { const e = Object.assign({ t: Wd.t, k }, o); Wd.events.push(e); return e; }

  function collide(Wd, b) {
    let touched = false;
    for (let pass = 0; pass < 2; pass++) {
      for (const s of Wd.segs) {
        const q = closest(s, b.x, b.y), dx = b.x - q[0], dy = b.y - q[1], Rr = R + s.half, d2 = dx * dx + dy * dy;
        if (d2 >= Rr * Rr) continue;
        let d = Math.sqrt(d2), nx, ny;
        if (d > 1e-6) { nx = dx / d; ny = dy / d; } else {
          const sx = s.bx - s.ax, sy = s.by - s.ay, L = Math.sqrt(sx * sx + sy * sy) || 1;
          nx = -sy / L; ny = sx / L; if (ny > 0) { nx = -nx; ny = -ny; } d = 0;
        }
        b.x += nx * (Rr - d); b.y += ny * (Rr - d);
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          if (pass === 0 && -vn > 90 && (!b.lastHit || Wd.t - b.lastHit > 0.08)) { b.lastHit = Wd.t; ev(Wd, "hit", { v: -vn, owner: s.owner ? (s.owner === "bench" ? -2 : s.owner.i) : -1, ball: b.id }); }
          b.vx -= (1 + s.e) * vn * nx; b.vy -= (1 + s.e) * vn * ny;
        }
        const vn2 = b.vx * nx + b.vy * ny, tx = b.vx - vn2 * nx, ty = b.vy - vn2 * ny;
        b.vx = vn2 * nx + tx * (1 - s.mu); b.vy = vn2 * ny + ty * (1 - s.mu);
        touched = true;
        if (s.owner && s.owner !== "bench") s.owner.touched = true;
        if (s.owner === "bench") { if (!b.bench) { b.bench = Wd.t || 1e-9; ev(Wd, "bench", { ball: b.id }); } }
        else if (s.owner && s.owner.k === "seesaw" && pass === 0) seesawHit(Wd, s.owner, b);
      }
      for (const c of Wd.circles) {
        const dx = b.x - c.x, dy = b.y - c.y, Rr = R + c.rad, d2 = dx * dx + dy * dy;
        if (d2 >= Rr * Rr) continue;
        const d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d;
        b.x += nx * (Rr - d); b.y += ny * (Rr - d);
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          if (pass === 0 && -vn > 90 && (!b.lastHit || Wd.t - b.lastHit > 0.08)) { b.lastHit = Wd.t; ev(Wd, "hit", { v: -vn, owner: -1, peg: true, ball: b.id }); }
          b.vx -= (1 + c.e) * vn * nx; b.vy -= (1 + c.e) * vn * ny;
        }
        touched = true;
      }
    }
    return touched;
  }

  function seesawHit(Wd, p, b) {
    // only the high end's half tips it
    const highRight = p.tilt < 0;
    if (highRight ? b.x <= p.x + 4 : b.x >= p.x - 4) return;
    if (p.cool && Wd.t - p.cool < 0.35) return;
    p.cool = Wd.t; p.anim = Wd.t;
    const had = p.held;
    p.tilt = -p.tilt; setSeesaw(p);
    // the green marble rides the old low end up: it leaves from just above that end, now high
    const end = highRight ? [p.plank.ax + 6, p.plank.ay] : [p.plank.bx - 6, p.plank.by];
    const was = had ? [end[0], end[1] - R - 4] : null;
    ev(Wd, "seesaw", { p: p.i, ball: b.id });
    if (was) {
      p.held = false;
      const side = highRight ? -1 : 1;   // the old low end's side
      const g = { id: Wd.balls.length, green: true, x: was[0], y: was[1], vx: side * 50, vy: -500, state: "roll", rest: 0, bench: 0, held: null, trail: [[was[0], was[1]]], tick: 0 };
      Wd.balls.push(g);
      ev(Wd, "fling", { p: p.i, ball: g.id });
    }
  }

  function zones(Wd, b) {
    // bells: a generous ring zone; they never block the marble
    (Wd.lv.bells || []).forEach((bl, i) => {
      const dx = b.x - bl.x, dy = b.y - (bl.y + 4);
      if (dx * dx + dy * dy < 27 * 27) {
        if (!b.inBell) b.inBell = {};
        if (!b.inBell[i]) {
          b.inBell[i] = true;
          const first = !Wd.rung[i];
          Wd.rung[i] = true; if (first) Wd.order.push(i);
          ev(Wd, "bell", { i, first, ball: b.id, n: Wd.order.length });
          if (!Wd.won && Wd.rung.every(Boolean)) { Wd.won = true; Wd.wonAt = Wd.t; ev(Wd, "win", {}); }
        }
      } else if (b.inBell && b.inBell[i] && dx * dx + dy * dy > 34 * 34) b.inBell[i] = false;
    });
    (Wd.lv.lanterns || []).forEach((ln, i) => {
      if (Wd.lit[i]) return;
      const dx = b.x - ln.x, dy = b.y - ln.y;
      if (dx * dx + dy * dy < 46 * 46) { Wd.lit[i] = true; ev(Wd, "lantern", { i }); }
    });
    for (const p of Wd.pieces) {
      if (p.k === "spring") {
        const q = closest({ ax: p.padSeg[0], ay: p.padSeg[1], bx: p.padSeg[2], by: p.padSeg[3] }, b.x, b.y);
        const dx = b.x - q[0], dy = b.y - q[1], front = dx * p.n[0] + dy * p.n[1];
        // a spring fires at most 3 times a run (a marble dropped straight back on it would boing for ever)
        if ((p.fired | 0) < 3 && dx * dx + dy * dy < (R + 5) * (R + 5) && front > -3 && (b.vx * p.n[0] + b.vy * p.n[1]) < 40) {
          p.fired = (p.fired | 0) + 1;
          b.x = p.pad[0] + p.n[0] * (R + 5); b.y = p.pad[1] + p.n[1] * (R + 5);
          b.vx = p.n[0] * SPRING; b.vy = p.n[1] * SPRING;
          p.anim = Wd.t; p.touched = true; ev(Wd, "spring", { p: p.i, ball: b.id });
          return;
        }
      } else if (p.k === "funnel") {
        const ly = b.y - p.y, lx = b.x - p.x;
        if (ly > -34 && ly < 8) {
          const half = 36 + (ly + 26) * (7 - 36) / 38 + 6;
          if (lx > -half && lx < half && b.vy > -60) {
            b.state = "held"; b.held = { p, t0: Wd.t, x0: lx, y0: ly };
            p.anim = Wd.t; p.touched = true; ev(Wd, "funnel", { p: p.i, ball: b.id });
            return;
          }
        }
      } else if (p.k === "lift") {
        const ly = b.y - p.y, lx = b.x - p.x;
        if (!p.busy && ly > -24 && ly < 8 && lx > -21 && lx < 21) {
          b.state = "held"; b.held = { p, t0: Wd.t, x0: lx, y0: ly }; p.busy = true;
          p.anim = Wd.t; p.touched = true; ev(Wd, "lift", { p: p.i, ball: b.id });
          return;
        }
      } else if (p.k === "fan") {
        // touching the drawn breeze at all (its rectangle grown by the marble's radius) = a full, even push
        const dx = b.x - p.x, dy = b.y - p.y, s = dx * p.d[0] + dy * p.d[1], lat = -dx * p.d[1] + dy * p.d[0];
        if (s > FAN.S0 - R && s < FAN.S0 + FAN.LEN + R && lat > -FAN.HW - R && lat < FAN.HW + R) {
          const along = b.vx * p.d[0] + b.vy * p.d[1], a = Math.min(FAN.A * DT, FAN.V - along);
          if (a > 0) { b.vx += p.d[0] * a; b.vy += p.d[1] * a; }
          p.touched = true;
          if (!b.fanned || b.fanned !== p.i + 1) { b.fanned = p.i + 1; ev(Wd, "fan", { p: p.i, ball: b.id }); }
        } else if (b.fanned === p.i + 1) b.fanned = 0;
      }
    }
  }

  const FUNNEL_T = 0.9, LIFT_T = 1.15;
  function heldStep(Wd, b) {
    const H0 = b.held, p = H0.p, f = (Wd.t - H0.t0);
    if (p.k === "funnel") {
      const u = Math.min(1, f / FUNNEL_T);
      // round and round, smaller each time, sinking to the spout (a fixed recipe: no trig at run time, so a
      // precomputed circle of 24 points is walked)
      const ang = u * 2.25 * 24, j = Math.floor(ang), fr = ang - j, a = CIRC[j % 24], c = CIRC[(j + 1) % 24];
      const ux = a[0] + (c[0] - a[0]) * fr, uy = a[1] + (c[1] - a[1]) * fr;
      const rad = 22 * (1 - u) + 2, sink = -16 + u * 30;
      b.x = p.x + ux * rad * (H0.x0 >= 0 ? 1 : -1); b.y = p.y + sink + uy * rad * 0.3;
      if (u >= 1) { b.state = "roll"; b.held = null; b.x = p.x; b.y = p.y + 32; b.vx = 0; b.vy = 90; ev(Wd, "drop", { p: p.i, ball: b.id }); }
    } else if (p.k === "lift") {
      const u = Math.min(1, f / LIFT_T), e = u * u * (3 - 2 * u);
      p.ride = e;
      b.x = p.x; b.y = p.y - 4 - e * 120;
      if (u >= 1) {
        b.state = "roll"; b.held = null; b.x = p.x + p.side * 22; b.y = p.y - 132; b.vx = p.side * 140; b.vy = -70;
        p.busy = false; p.back = Wd.t; ev(Wd, "tip", { p: p.i, ball: b.id });
      }
    }
  }
  const CIRC = (() => { const o = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI; o.push([+Math.cos(a).toFixed(6), +Math.sin(a).toFixed(6)]); } return o; })();

  function stepWorld(Wd) {
    if (Wd.done) return;
    Wd.t = ++Wd.n * DT;
    for (const p of Wd.pieces) if (p.k === "lift" && !p.busy && p.ride > 0) p.ride = Math.max(0, p.ride - DT / 0.8);
    let live = 0;
    for (const b of Wd.balls) {
      if (b.state === "off" || b.state === "rest") continue;
      live++;
      if (b.state === "held") { heldStep(Wd, b); b.tick++; if (b.tick % 4 === 0) b.trail.push([b.x, b.y]); continue; }
      b.vy += G * DT;
      const sp2 = b.vx * b.vx + b.vy * b.vy;
      if (sp2 > VMAX * VMAX) { const k = VMAX / Math.sqrt(sp2); b.vx *= k; b.vy *= k; }
      b.x += b.vx * DT; b.y += b.vy * DT;
      const touched = collide(Wd, b);
      zones(Wd, b);
      b.tick++;
      if (b.tick % 4 === 0) b.trail.push([b.x, b.y]);
      // resting: slow and touching something for half a second; on the bench: done a moment after landing
      const sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
      if (touched && sp < 7) b.rest += DT; else b.rest = 0;
      // stuck: hardly moved in 1.5 s (say, a breeze pinning it against a wall) counts as resting too
      if (b.tick % 360 === 0) { if (b.pin && Math.abs(b.x - b.pin[0]) + Math.abs(b.y - b.pin[1]) < 6) b.rest = 1; b.pin = [b.x, b.y]; }
      if (b.rest > 0.5 || (b.bench && Wd.t - b.bench > 1.4) || b.y > H + 30) { b.state = "rest"; ev(Wd, "stop", { ball: b.id, bench: !!b.bench }); }
    }
    const maxT = Wd.won ? Wd.wonAt + 3 : 40;
    if (!live || Wd.t > maxT) {
      Wd.done = true;
      Wd.reason = Wd.won ? "won" : Wd.t > maxT ? "time" : Wd.balls[0].bench ? "bench" : "rest";
      ev(Wd, "end", { reason: Wd.reason });
    }
  }

  // run a whole build to its end (for the checks and the solver)
  function run(lv, placed, maxSteps = 240 * 45) {
    const Wd = build(lv, placed);
    while (!Wd.done && Wd.n < maxSteps) stepWorld(Wd);
    return Wd;
  }

  const API = { W, H, CELL, COLS, ROWS, FLOOR, R, DT, DIR, TURNS, CHUTE, FAN, FUNNEL_T, LIFT_T, cx, cy, rot, build, run, footprint, fixedFoot, fits, place, fromCell, makePiece, seesawBall, setSeesaw };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.MR_PHYS = API;
})(typeof window !== "undefined" ? window : globalThis);
