/* Pocket Parlour: the table's physics. Plain 2D, no spin: balls roll, slow down, click off each other and the cushions,
   and drop into generous pockets. Table units: the playing felt is 1000 x 500, x along the long side (the head, where you
   break from, is at x = 0). Everything the feel depends on is in T. */
window.BL_PHY = (() => {
  "use strict";
  const T = {
    W: 1000, H: 500,
    r: 22,                 // ball radius (chunky: easy to see and to hit on a phone)
    decel: 150,            // rolling: a steady slow-down, units/s^2
    drag: 0.26,            // and a gentle slow-down by speed (per second), so hard shots settle in good time
    stop: 7,               // below this speed a ball stops
    eBall: 0.97,           // ball on ball: how much bounce is kept
    eRail: 0.78,           // ball on cushion
    railFric: 0.06,        // a cushion takes a little of the speed along it too
    corner: { at: 0, cap: 50, mouth: 74 },   // corner pockets: capture radius from the corner; no cushion inside `mouth`
    side: { cap: 44, half: 38 },             // side pockets: capture radius from (500, edge); no cushion within `half` of x = 500
    maxV: 4200,
    sub: 6,                // physics steps per 1/60 s
  };
  const POCKETS = [
    { x: 0, y: 0, k: "c" }, { x: T.W / 2, y: -6, k: "s" }, { x: T.W, y: 0, k: "c" },
    { x: 0, y: T.H, k: "c" }, { x: T.W / 2, y: T.H + 6, k: "s" }, { x: T.W, y: T.H, k: "c" },
  ];

  // a ball: { n (0 = cue), x, y, vx, vy, on: still on the table, sink: 0..1 while dropping, pk: pocket index }
  const ball = (n, x, y) => ({ n, x, y, vx: 0, vy: 0, on: true, sink: 0, pk: -1 });

  function inMouth(b) {
    const r = T.r, cm = T.corner.mouth;
    for (const p of POCKETS) {
      if (p.k === "c") { if (Math.hypot(b.x - p.x, b.y - p.y) < cm) return p; }
      else if (Math.abs(b.x - p.x) < T.side.half && Math.abs(b.y - p.y) < r * 2.2) return p;
    }
    return null;
  }
  function captured(b) {
    for (let i = 0; i < POCKETS.length; i++) {
      const p = POCKETS[i], d = Math.hypot(b.x - p.x, b.y - p.y);
      if (d < (p.k === "c" ? T.corner.cap : T.side.cap)) return i;
    }
    // inside a pocket's mouth and past the felt's edge: it's in (forgiving: the jaws never spit a ball back)
    if (b.x < 0 || b.x > T.W || b.y < 0 || b.y > T.H) {
      let best = 0, bd = 1e9;
      POCKETS.forEach((p, i) => { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    return -1;
  }

  // one step of dt seconds. ev collects what happened: {t:"ball", v, n1, n2} {t:"rail", v, n} {t:"pot", n, pk} {t:"first", n}
  function step(balls, dt, ev, st) {
    const r = T.r, D = 2 * r;
    for (const b of balls) {
      if (!b.on || b.sink) continue;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > 0) {
        const ns = Math.max(0, sp - (T.decel + T.drag * sp) * dt);
        if (ns < T.stop) { b.vx = 0; b.vy = 0; }
        else { b.vx *= ns / sp; b.vy *= ns / sp; }
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
    }
    // ball on ball
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i]; if (!a.on || a.sink) continue;
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j]; if (!b.on || b.sink) continue;
        let dx = b.x - a.x, dy = b.y - a.y; const d2 = dx * dx + dy * dy;
        if (d2 >= D * D || d2 === 0) continue;
        const d = Math.sqrt(d2); dx /= d; dy /= d;
        const over = D - d;   // push apart evenly
        a.x -= dx * over / 2; a.y -= dy * over / 2; b.x += dx * over / 2; b.y += dy * over / 2;
        const rel = (a.vx - b.vx) * dx + (a.vy - b.vy) * dy;
        if (rel <= 0) continue;
        const jx = rel * (1 + T.eBall) / 2;
        a.vx -= jx * dx; a.vy -= jx * dy; b.vx += jx * dx; b.vy += jx * dy;
        ev.push({ t: "ball", v: rel, n1: a.n, n2: b.n });
        if (st && st.first == null && (a.n === 0 || b.n === 0)) st.first = a.n === 0 ? b.n : a.n;
      }
    }
    // cushions and pockets
    for (const b of balls) {
      if (!b.on || b.sink) continue;
      const pk = captured(b);
      if (pk >= 0) { b.pk = pk; b.sink = 0.0001; ev.push({ t: "pot", n: b.n, pk, v: Math.hypot(b.vx, b.vy) }); continue; }
      if (inMouth(b)) {
        // a slow ball resting over a pocket's lip drops in (forgiving: it never sits half off the felt)
        const off = b.x < r || b.x > T.W - r || b.y < r || b.y > T.H - r;
        if (off && Math.hypot(b.vx, b.vy) < 70) {
          let best = 0, bd = 1e9;
          POCKETS.forEach((p, i) => { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < bd) { bd = d; best = i; } });
          b.pk = best; b.sink = 0.0001; ev.push({ t: "pot", n: b.n, pk: best, v: 0 });
        }
        continue;
      }
      let hit = 0;
      if (b.x < r) { b.x = r; if (b.vx < 0) { hit = -b.vx; b.vx = -b.vx * T.eRail; b.vy *= 1 - T.railFric; } }
      else if (b.x > T.W - r) { b.x = T.W - r; if (b.vx > 0) { hit = b.vx; b.vx = -b.vx * T.eRail; b.vy *= 1 - T.railFric; } }
      if (b.y < r) { b.y = r; if (b.vy < 0) { hit = Math.max(hit, -b.vy); b.vy = -b.vy * T.eRail; b.vx *= 1 - T.railFric; } }
      else if (b.y > T.H - r) { b.y = T.H - r; if (b.vy > 0) { hit = Math.max(hit, b.vy); b.vy = -b.vy * T.eRail; b.vx *= 1 - T.railFric; } }
      if (hit > 0) { ev.push({ t: "rail", v: hit, n: b.n }); if (st) st.rails = (st.rails || 0) + (b.n === 0 ? 1 : 0); }
    }
    // dropping balls slide to the pocket's middle and sink
    for (const b of balls) {
      if (!b.on || !b.sink) continue;
      const p = POCKETS[b.pk];
      b.x += (p.x - b.x) * Math.min(1, dt * 14); b.y += (p.y - b.y) * Math.min(1, dt * 14);
      b.vx = 0; b.vy = 0;
      b.sink += dt / 0.22;
      if (b.sink >= 1) { b.on = false; b.sink = 0; }
    }
  }
  const moving = (balls) => balls.some((b) => b.on && (b.sink || b.vx || b.vy));

  // ---- the aiming guide: from the cue ball along (dx, dy), what does it meet first? ----
  // returns { x, y: where the cue ball's centre is at first contact, kind: "ball"|"rail"|"pocket"|"none", hit: ball, nx, ny }
  function cast(balls, cue, dx, dy, maxLen = 2400) {
    const r = T.r, D = 2 * r;
    let best = maxLen, kind = "none", hit = null;
    for (const b of balls) {
      if (b === cue || !b.on || b.sink) continue;
      const ox = b.x - cue.x, oy = b.y - cue.y, t = ox * dx + oy * dy;
      if (t <= 0) continue;
      const perp2 = ox * ox + oy * oy - t * t;
      if (perp2 > D * D) continue;
      const tt = t - Math.sqrt(D * D - perp2);
      if (tt < best) { best = tt; kind = "ball"; hit = b; }
    }
    // cushions (lines at r from the felt edges)
    const walls = [];
    if (dx < 0) walls.push([(r - cue.x) / dx, 1, 0]); if (dx > 0) walls.push([(T.W - r - cue.x) / dx, -1, 0]);
    if (dy < 0) walls.push([(r - cue.y) / dy, 0, 1]); if (dy > 0) walls.push([(T.H - r - cue.y) / dy, 0, -1]);
    let nx = 0, ny = 0;
    for (const [t, wx, wy] of walls) {
      if (t >= 0 && t < best) {
        const px = cue.x + dx * t, py = cue.y + dy * t;
        if (inMouth({ x: px, y: py })) { best = t; kind = "pocket"; hit = null; nx = 0; ny = 0; continue; }
        best = t; kind = "rail"; hit = null; nx = wx; ny = wy;
      }
    }
    return { x: cue.x + dx * best, y: cue.y + dy * best, kind, hit, nx, ny, len: best };
  }

  // a fresh triangle rack: 15 (the classic, 8 in the middle) or 6 (a little one), its point on the foot spot
  function rack(n) {
    const r = T.r, gap = 0.6, out = [];
    const foot = { x: T.W * 0.72, y: T.H / 2 };
    const rows = n === 6 ? 3 : 5;
    let order;
    if (n === 6) order = [1, 2, 3, 4, 5, 6];
    else {
      // 1 at the point, 8 in the middle, a stripe and a solid in the back corners, the rest shuffled
      const rest = [2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15];
      for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
      order = [];
      let k = 0;
      for (let row = 0; row < rows; row++) for (let i = 0; i <= row; i++) {
        const idx = row * (row + 1) / 2 + i;
        if (idx === 0) order.push(1); else if (idx === 4) order.push(8); else order.push(null);
      }
      // the back corners (indexes 10 and 14): one stripe, one solid
      const sol = rest.filter((v) => v < 8), str = rest.filter((v) => v > 8);
      const a = sol.shift(), b = str.shift();
      const mix = sol.concat(str); for (let i = mix.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
      order = order.map((v, i) => v != null ? v : i === 10 ? a : i === 14 ? b : mix[k++]);
    }
    let i = 0;
    const step = (2 * r + gap) * Math.sqrt(3) / 2;
    for (let row = 0; row < rows; row++) for (let c = 0; c <= row; c++) {
      const j = () => (Math.random() - 0.5) * 0.5;   // a hair of wiggle, so no two breaks are the same
      out.push(ball(order[i++], foot.x + row * step + j(), foot.y + (c - row / 2) * (2 * r + gap) + j()));
    }
    return out;
  }
  const HEAD = { x: T.W * 0.25, y: T.H / 2 };
  // a free spot for a ball near (x, y): along the long line first, then anywhere close
  function freeSpot(balls, x, y, skip) {
    const r = T.r, ok = (px, py) => px >= r && px <= T.W - r && py >= r && py <= T.H - r &&
      balls.every((b) => b === skip || !b.on || Math.hypot(b.x - px, b.y - py) >= 2 * r + 1);
    if (ok(x, y)) return { x, y };
    for (let d = 4; d < 600; d += 4) {
      for (let a = 0; a < 24; a++) {
        const ang = a / 24 * Math.PI * 2, px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d;
        if (ok(px, py)) return { x: px, y: py };
      }
    }
    return { x, y };
  }

  return { T, POCKETS, ball, step, moving, cast, rack, HEAD, freeSpot, inMouth };
})();
