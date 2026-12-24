// Little Pinball physics: fixed small steps, no drawing. Table units: the table is 360 wide and 644 tall,
// laid out to match the painted playfield. All the feel numbers live in PH so they are easy to tune.
window.PB_PHYS = (() => {
  'use strict';
  const PH = {
    R: 8,                     // ball radius
    G: 760,                   // the table's tilt: how hard the ball is pulled down the board
    DRAG: 0.1, MAXV: 1350,
    DT: 1 / 600,              // small steps, so a fast flipper never passes through the ball
    WALL_E: 0.42, WALL_T: 0.99, REST_V: 34,   // rails: a soft bounce; slow touches don't bounce, and a rolling ball loses nothing
    BUMP_KICK: 430, BUMP_E: 0.6,              // pop bumpers always send the ball off at a lively speed
    SLING_KICK: 330, SLING_MIN: 70,           // the kickers above the flippers
    TARGET_E: 0.5,
    FLIP_LEN: 49.5, FLIP_R: 6,                // hinge to tip; with the hinges 124 apart this leaves the gap the game is tuned for
    FLIP_REST: 0.42, FLIP_UP: -0.52,          // radians from flat (down is +); mirrored for the right flipper
    FLIP_UP_SPEED: 24, FLIP_DOWN_SPEED: 14,   // rad/s: a quick snap up, a softer fall back
    FLIP_E: 0.25,
    LAUNCH_MIN: 1010, LAUNCH_MAX: 1300,       // plunger: a light pull just crests the arch, a full pull loops right round
    DISH_R: 14, DISH_V: 1100,                 // the dish catches a ball that rolls over it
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

  // ---- the classic table ---------------------------------------------------------------------
  function makeTable() {
    const segs = [];
    const add = (pts, o = {}) => { for (let i = 0; i < pts.length - 1; i++) segs.push({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], kind: 'wall', r: 0, ...o }); };
    const L = 25, Rr = 335, WX = 314.6, WR = 3.4, IN = WX - WR;      // inside of the cabinet rail; the launch lane's wall
    // the outside: left wall, the arch over the top, right wall (the inside edge of the grey cabinet rail)
    add([[L, 660], [L, 116], ...arc(116, 116, 91, Math.PI, Math.PI * 1.5, 16), ...arc(244, 116, 91, Math.PI * 1.5, Math.PI * 2, 16), [Rr, 660]]);
    add([[WX, 187.4], [WX, 660]], { r: WR });                        // the launch lane's wall
    add([[WX + WR, 592], [Rr, 592]], { kind: 'plunger' });           // the plunger's top
    // the lane's little one-way gate: lets the ball out, never back in
    const gate = { x1: 316, y1: 186, x2: 337, y2: 163, kind: 'gate', r: 1.5 };
    // Guides that roll the ball onto each flipper. Each one ends level with the TOP of its flipper (the flipper is
    // FLIP_R thick), so there is no step at the hinge for a slow ball to sit against.
    const px = [104, 228], py = 556;
    const nx = Math.sin(PH.FLIP_REST) * PH.FLIP_R, ny = Math.cos(PH.FLIP_REST) * PH.FLIP_R;
    add([[L, 511], [px[0] + nx, py - ny]]); add([[IN, 511], [px[1] - nx, py - ny]]);
    add([[px[0], py + 4], [px[0], 660]]); add([[px[1], py + 4], [px[1], 660]]);   // the aprons' inner sides
    // the two slingshots: the long sloped face kicks
    const tri = [[[48, 420], [48, 488], [90, 512]], [[284, 420], [284, 488], [242, 512]]];
    tri.forEach((t, id) => { add(t, { r: 3 }); add([t[2], t[0]], { kind: 'sling', id, r: 3 }); });
    // a short rail on the inside of each side lane
    const rails = [[68, 250], [268, 264]];                            // top of each rail (it is 52 long)
    rails.forEach(([x, y]) => add([[x, y + 4], [x, y + 48]], { r: 4 }));
    // the top lanes: four short guides
    const guides = [112, 148, 184, 220].map((x) => [x, 72]);
    guides.forEach(([x, y]) => add([[x, y + 4], [x, y + 38]], { r: 4 }));
    // three stand-up targets beside the right lane
    const targets = [[254, 204], [257.2, 226], [260, 248]].map(([x, y], id) => ({ x, y, h: 9, id, lit: false }));
    targets.forEach((t) => add([[t.x, t.y - t.h], [t.x, t.y + t.h]], { kind: 'target', id: t.id, r: 4.5 }));
    return {
      W: 360, H: 644, segs, gate, targets, tri, rails, guides, wallX: WX,
      bumpers: [{ x: 124, y: 216, r: 20, id: 0 }, { x: 208, y: 216, r: 20, id: 1 }, { x: 166, y: 292, r: 20, id: 2 }],
      lanes: [{ x: 130, y: 94, r: 12, id: 0, lit: false }, { x: 166, y: 94, r: 12, id: 1, lit: false }, { x: 202, y: 94, r: 12, id: 2, lit: false }],
      stars: [{ x: 98, y: 392, r: 14, id: 0, lit: false }, { x: 234, y: 392, r: 14, id: 1, lit: false }],
      // side-lane sensors: the ball crossing `y` on its way up counts as a trip
      orbits: [{ x0: L, x1: 68, y: 264, id: 0, x: 45 }, { x0: 268, x1: IN, y: 264, id: 1, x: 289 }],
      arrowY: [388, 352, 316, 280],
      bigArrows: [[166, 408], [166, 372]],
      spinner: { x0: L, x1: 68, x: 45, y: 236, a: 0, w: 0 },
      dish: { x: 289, y: 228 },
      flippers: [
        { side: -1, px: px[0], py, a: PH.FLIP_REST, w: 0, held: false },
        { side: 1, px: px[1], py, a: PH.FLIP_REST, w: 0, held: false },
      ],
      start: { x: (WX + WR + Rr) / 2, y: 592 - PH.R },
    };
  }
  // where a flipper's tip is (the right one is the left one mirrored)
  function flipTip(f) { return [f.px - f.side * Math.cos(f.a) * PH.FLIP_LEN, f.py + Math.sin(f.a) * PH.FLIP_LEN]; }
  const newBall = (T) => ({ x: T.start.x, y: T.start.y, vx: 0, vy: 0, inLane: true, spin: 0, py: T.start.y, cool: 0, held: false });

  function hitSeg(b, s, ev) {
    const [qx, qy] = segClosest(b.x, b.y, s.x1, s.y1, s.x2, s.y2);
    const dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy), m = PH.R + s.r;
    if (!(d < m && d > 1e-6)) return;
    const nx = dx / d, ny = dy / d;
    b.x = qx + nx * m; b.y = qy + ny * m;
    const vn = b.vx * nx + b.vy * ny;
    if (vn >= 0) return;
    const tx = b.vx - vn * nx, ty = b.vy - vn * ny, imp = -vn, rest = imp < PH.REST_V;
    const e = rest ? 0 : s.kind === 'target' ? PH.TARGET_E : PH.WALL_E, tk = rest ? 1 : PH.WALL_T;   // a rolling ball loses nothing, so it never stalls on a slope
    b.vx = tx * tk + imp * e * nx; b.vy = ty * tk + imp * e * ny;
    if (s.kind === 'sling' && imp > PH.SLING_MIN) {
      b.vx += nx * PH.SLING_KICK; b.vy += ny * PH.SLING_KICK - 60;
      ev.push(['sling', imp, s.id]);
    } else if (s.kind === 'target' && imp > 60) ev.push(['target', imp, s.id]);
    else if (imp > 90) ev.push(['wall', imp]);
  }
  function hitBumper(b, c, ev) {
    const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy), m = PH.R + c.r;
    if (!(d < m && d > 1e-6)) return;
    const nx = dx / d, ny = dy / d;
    b.x = c.x + nx * m; b.y = c.y + ny * m;
    const vn = b.vx * nx + b.vy * ny;
    if (vn >= 0) return;
    b.vx -= (1 + PH.BUMP_E) * vn * nx; b.vy -= (1 + PH.BUMP_E) * vn * ny;
    const out = b.vx * nx + b.vy * ny;
    if (out < PH.BUMP_KICK) { b.vx += (PH.BUMP_KICK - out) * nx; b.vy += (PH.BUMP_KICK - out) * ny; }
    ev.push(['bumper', -vn, c.id]);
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
  // A ball with b.held set is sitting in the dish: the flippers still move, the ball does not.
  // With ballOnly set, the flippers and spinner are left alone (for extra balls in the same step).
  function step(T, b, dt, ev, ballOnly) {
    for (const f of ballOnly ? [] : T.flippers) {
      const target = f.held ? PH.FLIP_UP : PH.FLIP_REST, sp = f.held ? PH.FLIP_UP_SPEED : PH.FLIP_DOWN_SPEED;
      const next = f.held ? Math.max(target, f.a - sp * dt) : Math.min(target, f.a + sp * dt);
      f.w = (next - f.a) / dt; f.a = next;
    }
    const sn = T.spinner;                         // the spinner winds down by itself
    if (sn.w && !ballOnly) { sn.a += sn.w * dt; sn.w *= Math.exp(-1.5 * dt); if (Math.abs(sn.w) < 1.5) sn.w = 0; }
    if (!b || b.held) return null;
    b.py = b.y;
    b.vy += PH.G * dt;
    const k = Math.exp(-PH.DRAG * dt); b.vx *= k; b.vy *= k;
    const sp = Math.hypot(b.vx, b.vy);
    if (sp > PH.MAXV) { b.vx *= PH.MAXV / sp; b.vy *= PH.MAXV / sp; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    b.spin += (b.vx * dt) / PH.R;
    if (b.cool > 0) b.cool -= dt;

    for (const s of T.segs) hitSeg(b, s, ev);
    if (b.inLane) { if (b.x < T.wallX - 12) { b.inLane = false; ev.push(['out', 0]); } }
    else hitSeg(b, T.gate, ev);
    for (const c of T.bumpers) hitBumper(b, c, ev);
    for (const f of T.flippers) hitFlipper(b, f, ev);
    // roll-over lights: top lanes and the two star buttons
    for (const s of T.lanes) { const on = Math.hypot(b.x - s.x, b.y - s.y) < s.r; if (on && !s.on) ev.push(['lane', 0, s.id]); s.on = on; }
    for (const s of T.stars) { const on = Math.hypot(b.x - s.x, b.y - s.y) < s.r; if (on && !s.on) ev.push(['star', 0, s.id]); s.on = on; }
    // a trip up a side lane
    for (const o of T.orbits) if (b.x > o.x0 && b.x < o.x1 && b.py > o.y && b.y <= o.y) ev.push(['orbit', -b.vy, o.id]);
    // the spinner turns as the ball passes under it, either way
    if (b.x > sn.x0 && b.x < sn.x1 && b.py !== b.y && (b.py - sn.y) * (b.y - sn.y) <= 0) { sn.w = clamp(b.vy * 0.06, -60, 60); ev.push(['spin', Math.abs(b.vy)]); }
    // the dish
    if (b.cool <= 0 && Math.hypot(b.x - T.dish.x, b.y - T.dish.y) < PH.DISH_R && Math.hypot(b.vx, b.vy) < PH.DISH_V) ev.push(['dish', 0]);
    if (b.y > T.H + PH.R * 3) return 'drain';
    return null;
  }

  const launchSpeed = (pull) => PH.LAUNCH_MIN + (PH.LAUNCH_MAX - PH.LAUNCH_MIN) * clamp(pull, 0, 1);
  const atRest = (T, b) => b.inLane && b.y > T.start.y - 3 && Math.hypot(b.vx, b.vy) < 40;

  return { PH, makeTable, newBall, step, flipTip, launchSpeed, atRest, clamp };
})();
