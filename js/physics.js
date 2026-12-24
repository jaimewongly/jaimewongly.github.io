// Pinball prototype physics: fixed small steps, no drawing. Table units: everything fits a 360 x 640 box.
// All the feel numbers live in PH so they are easy to tune.
window.PB_PHYS = (() => {
  'use strict';
  const PH = {
    R: 8,                     // ball radius
    G: 760,                   // the table's tilt: how hard the ball is pulled down the board
    DRAG: 0.1, MAXV: 1350,
    DT: 1 / 600,              // small steps, so a fast flipper never passes through the ball
    WALL_E: 0.42, WALL_T: 0.99, REST_V: 34,   // rails: a soft bounce; slow touches don't bounce at all
    BUMP_KICK: 430, BUMP_E: 0.6,              // pop bumpers always send the ball off at a lively speed
    SLING_KICK: 330, SLING_MIN: 70,           // the kickers above the flippers
    PEG_E: 0.55,
    FLIP_LEN: 51, FLIP_R: 6,
    FLIP_REST: 0.47, FLIP_UP: -0.52,          // radians from flat (down is +); mirrored for the right flipper
    FLIP_UP_SPEED: 24, FLIP_DOWN_SPEED: 14,   // rad/s: a quick snap up, a softer fall back
    FLIP_E: 0.25,
    LAUNCH_MIN: 860, LAUNCH_MAX: 1290,        // plunger: a light pull just clears the lane, a full pull sails over the top
    LANE_X: 326,
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function segClosest(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const t = L ? clamp(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0;
    return [ax + dx * t, ay + dy * t];
  }
  function arc(cx, cy, r, a0, a1, n) {
    const pts = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return pts;
  }

  // ---- the practice table -------------------------------------------------------------------
  function makeTable() {
    const segs = [];
    const add = (pts, o = {}) => { for (let i = 0; i < pts.length - 1; i++) segs.push({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], kind: 'wall', ...o }); };
    // the outside: left wall, the arch over the top, right wall
    const outer = [[10, 640], [10, 110], ...arc(110, 110, 100, Math.PI, Math.PI * 1.5, 14), ...arc(252, 110, 100, Math.PI * 1.5, Math.PI * 2, 14), [352, 640]];
    add(outer);
    add([[PH.LANE_X, 640], [PH.LANE_X, 170]]);                       // the launch lane's inner wall
    add([[339 - 13, 600], [339 + 13, 600]], { kind: 'plunger' });    // the plunger's top
    // the lane's little one-way gate: lets the ball out, never back in
    const gate = { x1: PH.LANE_X, y1: 170, x2: PH.LANE_X, y2: 40, kind: 'gate' };
    // guides that roll the ball onto each flipper, and the aprons under them
    // Each guide ends level with the TOP of its flipper (the flipper is FLIP_R thick), so there is no step at the
    // hinge for a slow ball to sit against.
    const gx = Math.sin(PH.FLIP_REST) * PH.FLIP_R, gy = Math.cos(PH.FLIP_REST) * PH.FLIP_R;
    add([[10, 505], [104 + gx, 556 - gy]]); add([[104, 560], [104, 640]]);
    add([[PH.LANE_X, 505], [232 - gx, 556 - gy]]); add([[232, 560], [232, 640]]);
    // the two kickers ("slingshots"): the long sloped face kicks
    add([[44, 424], [44, 492], [84, 514]]);
    add([[84, 514], [44, 424]], { kind: 'sling', id: 0 });
    add([[292, 424], [292, 492], [252, 514]]);
    add([[252, 514], [292, 424]], { kind: 'sling', id: 1 });
    return {
      W: 360, H: 640, segs, gate, outer,
      bumpers: [{ x: 112, y: 200, r: 20, id: 0 }, { x: 224, y: 200, r: 20, id: 1 }, { x: 168, y: 278, r: 20, id: 2 }],
      pegs: [{ x: 168, y: 25, r: 8 }],                                // sends a launched ball down into the bumpers
      stars: [{ x: 66, y: 345, r: 15, id: 0, lit: false }, { x: 168, y: 380, r: 15, id: 1, lit: false }, { x: 270, y: 345, r: 15, id: 2, lit: false }],
      flippers: [
        { side: -1, px: 104, py: 556, a: PH.FLIP_REST, w: 0, held: false },
        { side: 1, px: 232, py: 556, a: PH.FLIP_REST, w: 0, held: false },
      ],
      tri: [[[44, 424], [44, 492], [84, 514]], [[292, 424], [292, 492], [252, 514]]],
      start: { x: 339, y: 600 - PH.R },
    };
  }
  // where a flipper's tip is (the right one is the left one mirrored)
  function flipTip(f) { return [f.px - f.side * Math.cos(f.a) * PH.FLIP_LEN, f.py + Math.sin(f.a) * PH.FLIP_LEN]; }
  const newBall = (T) => ({ x: T.start.x, y: T.start.y, vx: 0, vy: 0, inLane: true, spin: 0 });

  function hitSeg(b, s, ev) {
    const [qx, qy] = segClosest(b.x, b.y, s.x1, s.y1, s.x2, s.y2);
    const dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy);
    if (!(d < PH.R && d > 1e-6)) return;
    const nx = dx / d, ny = dy / d;
    b.x = qx + nx * PH.R; b.y = qy + ny * PH.R;
    const vn = b.vx * nx + b.vy * ny;
    if (vn >= 0) return;
    const tx = b.vx - vn * nx, ty = b.vy - vn * ny, imp = -vn, rest = imp < PH.REST_V;
    const e = rest ? 0 : PH.WALL_E, tk = rest ? 1 : PH.WALL_T;   // a rolling ball loses nothing, so it never stalls on a slope
    b.vx = tx * tk + imp * e * nx; b.vy = ty * tk + imp * e * ny;
    if (s.kind === 'sling' && imp > PH.SLING_MIN) {
      b.vx += nx * PH.SLING_KICK; b.vy += ny * PH.SLING_KICK - 60;
      ev.push(['sling', imp, s.id]);
    } else if (imp > 90) ev.push(['wall', imp]);
  }
  function hitCircle(b, c, ev, kind) {
    const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy), m = PH.R + c.r;
    if (!(d < m && d > 1e-6)) return;
    const nx = dx / d, ny = dy / d;
    b.x = c.x + nx * m; b.y = c.y + ny * m;
    const vn = b.vx * nx + b.vy * ny;
    if (vn >= 0) return;
    if (kind === 'bumper') {
      b.vx -= (1 + PH.BUMP_E) * vn * nx; b.vy -= (1 + PH.BUMP_E) * vn * ny;
      const out = b.vx * nx + b.vy * ny;
      if (out < PH.BUMP_KICK) { b.vx += (PH.BUMP_KICK - out) * nx; b.vy += (PH.BUMP_KICK - out) * ny; }
      ev.push(['bumper', -vn, c.id]);
    } else {
      b.vx -= (1 + PH.PEG_E) * vn * nx; b.vy -= (1 + PH.PEG_E) * vn * ny;
      if (-vn > 90) ev.push(['wall', -vn]);
    }
  }
  function hitFlipper(b, f, ev) {
    const [tx, ty] = flipTip(f);
    const [qx, qy] = segClosest(b.x, b.y, f.px, f.py, tx, ty);
    const dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy), m = PH.R + PH.FLIP_R;
    if (!(d < m && d > 1e-6)) return;
    const nx = dx / d, ny = dy / d;
    b.x = qx + nx * m; b.y = qy + ny * m;
    // how fast this spot on the flipper is moving (it turns about its pivot)
    const wz = -f.side * f.w, ux = -wz * (qy - f.py), uy = wz * (qx - f.px);
    let rx = b.vx - ux, ry = b.vy - uy;
    const vn = rx * nx + ry * ny;
    if (vn >= 0) return;
    const e = -vn < PH.REST_V ? 0 : PH.FLIP_E;
    rx -= (1 + e) * vn * nx; ry -= (1 + e) * vn * ny;
    b.vx = rx + ux; b.vy = ry + uy;
    if (-vn > 120) ev.push(['flipper', -vn, f.side, Math.abs(f.w) > 1]);
  }

  // One step. Pushes [kind, impact, ...] events into ev. Returns 'drain' when the ball leaves the bottom.
  function step(T, b, dt, ev) {
    for (const f of T.flippers) {
      const target = f.held ? PH.FLIP_UP : PH.FLIP_REST, sp = f.held ? PH.FLIP_UP_SPEED : PH.FLIP_DOWN_SPEED;
      const next = f.held ? Math.max(target, f.a - sp * dt) : Math.min(target, f.a + sp * dt);
      f.w = (next - f.a) / dt; f.a = next;
    }
    if (!b) return null;
    b.vy += PH.G * dt;
    const k = Math.exp(-PH.DRAG * dt); b.vx *= k; b.vy *= k;
    const sp = Math.hypot(b.vx, b.vy);
    if (sp > PH.MAXV) { b.vx *= PH.MAXV / sp; b.vy *= PH.MAXV / sp; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    b.spin += (b.vx * dt) / PH.R;

    for (const s of T.segs) hitSeg(b, s, ev);
    if (b.inLane) { if (b.x < PH.LANE_X - PH.R - 1) { b.inLane = false; ev.push(['out', 0]); } }
    else hitSeg(b, T.gate, ev);
    for (const c of T.bumpers) hitCircle(b, c, ev, 'bumper');
    for (const c of T.pegs) hitCircle(b, c, ev, 'peg');
    for (const f of T.flippers) hitFlipper(b, f, ev);
    for (const s of T.stars) {
      const on = Math.hypot(b.x - s.x, b.y - s.y) < s.r + 2;
      if (on && !s.on) ev.push(['star', 0, s.id]);
      s.on = on;
    }
    if (b.y > T.H + PH.R * 2) return 'drain';
    return null;
  }

  const launchSpeed = (pull) => PH.LAUNCH_MIN + (PH.LAUNCH_MAX - PH.LAUNCH_MIN) * clamp(pull, 0, 1);
  const atRest = (T, b) => b.inLane && b.y > T.start.y - 3 && Math.hypot(b.vx, b.vy) < 40;

  return { PH, makeTable, newBall, step, flipTip, launchSpeed, atRest, clamp };
})();
