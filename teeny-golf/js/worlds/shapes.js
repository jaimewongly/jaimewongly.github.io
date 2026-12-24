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
  return { rect, circle, bowlLane, lane, laneSides };
})();
