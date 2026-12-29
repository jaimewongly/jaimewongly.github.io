// Shape helpers for building holes (course units: every hole fits a 360 x 600 box).
window.TG_SHAPES = (() => {
  'use strict';
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  // a round or oval outline
  function circle(cx, cy, r, n = 40, ry = r) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * ry]); }
    return out;
  }
  // a round bowl with a lane running down from it, as one outline
  function bowlLane(cx, cy, r, x0, x1, bottom, n = 44) {
    const yL = cy + Math.sqrt(r * r - (x0 - cx) ** 2), yR = cy + Math.sqrt(r * r - (x1 - cx) ** 2);
    const a0 = Math.atan2(yL - cy, x0 - cx), a1 = Math.atan2(yR - cy, x1 - cx) + Math.PI * 2;
    const pts = [[x0, bottom], [x0, yL]];
    for (let k = 1; k < n; k++) { const a = a0 + ((a1 - a0) * k) / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    pts.push([x1, yR], [x1, bottom]);
    return pts;
  }
  // a lane of width w following a path of points (square-ish joins), as one outline
  function lane(path, w) {
    const h = w / 2, L = [], R = [];
    for (let i = 0; i < path.length; i++) {
      const p = path[i], a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      let k = 1;
      if (i > 0 && i < path.length - 1) {   // keep the lane width through a bend
        const ax = p[0] - a[0], ay = p[1] - a[1], bx = b[0] - p[0], by = b[1] - p[1];
        const c = (ax * bx + ay * by) / ((Math.hypot(ax, ay) * Math.hypot(bx, by)) || 1);
        k = 1 / Math.max(0.5, Math.sqrt((1 + c) / 2));
      }
      L.push([p[0] - dy * h * k, p[1] + dx * h * k]); R.push([p[0] + dy * h * k, p[1] - dx * h * k]);
    }
    return L.concat(R.reverse());
  }
  // indices of the outline's edges that are open (no rail): for a lane(), every long side, not the two ends
  function laneSides(path) {
    const n = path.length, out = [];
    for (let i = 0; i < n - 1; i++) out.push(i);                // left side
    for (let i = n; i < 2 * n - 1; i++) out.push(i);            // right side
    return out;
  }
  // a bounce pad: roll onto it and it springs the ball along its arrow (ang), adding v of speed, once per visit
  const pad = (cx, cy, ang, v = 230, o = {}) => ({ x: cx - (o.s || 34) / 2, y: cy - (o.s || 34) / 2, w: o.s || 34, h: o.s || 34, ang, v, ...o });
  // a jump ramp: roll up it fast enough (along ang) and the ball hops into the air, over gaps, water and soft patches.
  // The hop is longer the faster it goes (about speed squared / 900 course units, at most 0.6 s in the air).
  const ramp = (cx, cy, ang, o = {}) => {
    const along = Math.abs(Math.cos(ang)) > 0.7, L = o.len || 40, W = o.w || 36;
    return { x: cx - (along ? L : W) / 2, y: cy - (along ? W : L) / 2, w: along ? L : W, h: along ? W : L, ang, ...o };
  };
  // a turn pad: a round pad whose arrow sends the ball off its way, keeping the ball's speed (plus a little kick, v)
  const turn = (cx, cy, ang, v = 30, o = {}) => ({ x: cx - (o.s || 28) / 2, y: cy - (o.s || 28) / 2, w: o.s || 28, h: o.s || 28, ang, v, turn: true, ...o });
  // a curved band (a stretch of round fence) from angle a0 to a1 round (cx, cy), between radii r0 and r1, as one outline
  function arc(cx, cy, r0, r1, a0, a1, n = 18) {
    const out = [], P = (r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    for (let i = 0; i <= n; i++) out.push(P(r1, a0 + ((a1 - a0) * i) / n));
    for (let i = n; i >= 0; i--) out.push(P(r0, a0 + ((a1 - a0) * i) / n));
    return out;
  }
  return { rect, circle, bowlLane, lane, laneSides, pad, ramp, turn, arc };
})();
