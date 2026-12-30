// Paper Plane Post: the flight model. Fixed steps, pure functions, shared by the game and the bench (tools/bench.js).
// World units, y UP, the ground at y = 0. A paper plane is a glider: lift grows with speed, so a hard throw climbs
// (and, past a point, loops), a soft one stalls, drops its nose and dives. Each plane style only changes the numbers.
(function (root) {
  "use strict";
  const G = 520;            // gravity, units/s^2
  const DT = 1 / 240;       // one physics step
  const MAX_T = 24;         // a flight never lasts longer than this (riding an updraft forever): then it flutters down
  const TAU = Math.PI * 2;

  // the plane styles. v0: the speed it glides at; glide: how far it goes for each unit it sinks; lp: how strongly lift
  // follows speed (2 = a real paper plane, 1 = the dart's stiff, flat flight); damp: how much it resists pitching (a
  // straight flier); wind / ride: how hard a wind ribbon pushes it along and turns it to follow; min/max: throw speeds.
  const PLANES = {
    dart:   { v0: 330, glide: 5.2, lp: 1.2, damp: 1.5, wind: 0.12, ride: 0.06, min: 170, max: 760, loop: false },
    glider: { v0: 200, glide: 11,  lp: 2,   damp: 0.3, wind: 1,   ride: 0.8,    min: 100, max: 370, loop: false },
    looper: { v0: 235, glide: 7.5, lp: 2,   damp: 0.35, wind: 0.45, ride: 0.2,  min: 110, max: 540, loop: true },
  };
  const LOOP = { T: 0.95, CLIMB: 80 };   // the Looper's trick: one full loop in T seconds that also climbs CLIMB units

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };

  // ---------- the level: solids as convex polygons (counter-clockwise), water, the window ----------
  function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function ccw(p) {
    let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; }
    return a < 0 ? p.slice().reverse() : p;
  }
  // every solid kind's collision shape (art.js draws the same kinds)
  function shapesOf(s) {
    switch (s.k) {
      case "post":
      case "house": {
        const out = [rect(s.x, s.y || 0, s.w, s.h)], top = (s.y || 0) + s.h, o = s.eave == null ? 10 : s.eave;
        if (s.roof === "gable") out.push([[s.x - o, top], [s.x + s.w + o, top], [s.x + s.w / 2, top + s.rh]]);
        if (s.roof === "hip") out.push([[s.x - o, top], [s.x + s.w + o, top], [s.x + s.w - s.rh * 0.8, top + s.rh], [s.x + s.rh * 0.8, top + s.rh]]);
        if (s.roof === "flat" || s.k === "post") out.push(rect(s.x - 5, top, s.w + 10, 9));
        if (s.roof === "dome") { const n = 8, cx = s.x + s.w / 2, r = s.w / 2 + o; const p = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; p.push([cx + Math.cos(a) * r, top + Math.sin(a) * s.rh]); } out.push(p); }
        if (s.roof === "point") out.push([[s.x - o, top], [s.x + s.w + o, top], [s.x + s.w / 2, top + s.rh]]);
        return out;
      }
      case "box": return [rect(s.x, s.y || 0, s.w, s.h)];
      case "poly": return [s.pts];
      case "tower": { const y = s.y || 0, t = s.top || s.w * 0.7; return [[[s.x, y], [s.x + s.w, y], [s.x + s.w / 2 + t / 2, y + s.h], [s.x + s.w / 2 - t / 2, y + s.h]]]; }
      case "tree": { const n = 10, r = 15 * s.s, cx = s.x, cy = 29 * s.s + (s.y || 0); const p = []; for (let i = 0; i < n; i++) { const a = TAU * i / n; p.push([cx + Math.cos(a) * r * 1.08, cy + Math.sin(a) * r]); } return [p]; }
      case "boat": {   // a hull with a cabin on it
        const y = s.y || 0, h = s.h || 26;
        return [[[s.x, y + h], [s.x + 14, y - 4], [s.x + s.w - 10, y - 4], [s.x + s.w + 8, y + h]], rect(s.x + s.cx, y + h, s.cw, s.ch)];
      }
      default: return [];
    }
  }
  function build(d) {
    const polys = [];
    (d.solids || []).forEach((s, i) => { if (s.ghost) return; shapesOf(s).forEach((p) => polys.push({ p: ccw(p), i })); });
    polys.forEach((q) => { const p = q.p; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; p.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); q.bb = [x0, y0, x1, y1]; });
    const w = d.win, m = 7;
    return { d, polys, W: d.w, water: d.water || [], ribbons: (d.ribbons || []).map(ribbon), hoops: d.hoops || [],
      win: { x0: w.x - m, y0: w.y - m, x1: w.x + w.w + m, y1: w.y + w.h + m } };
  }
  function ribbon(r) {
    const segs = [];
    for (let i = 0; i < r.pts.length - 1; i++) {
      const [ax, ay] = r.pts[i], [bx, by] = r.pts[i + 1], L = Math.hypot(bx - ax, by - ay);
      segs.push({ ax, ay, bx, by, L, tx: (bx - ax) / L, ty: (by - ay) / L });
    }
    return { r, segs, hw: r.w / 2, s: r.s == null ? 260 : r.s };   // s: the wind's speed along the ribbon
  }
  const inWater = (L, x) => L.water.some(([a, b]) => x >= a && x <= b);

  // ---------- a throw ----------
  function throwPlane(kind, x, y, ang, power) {
    const P = PLANES[kind], sp = P.min + (P.max - P.min) * clamp(power, 0, 1);
    const vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp;
    return { kind, x, y, vx, vy, face: vx < -1 ? -1 : 1, mode: "fly", t: 0, om: 0, loops: P.loop ? 1 : 0, lt: 0, hoops: [],
      ribbon: -1, surf: null, from: [x, y], rest: null, end: null, path: [[x, y]] };
  }
  function startLoop(S) {
    if (S.mode !== "fly" || S.loops <= 0) return false;
    const P = PLANES[S.kind], s = Math.hypot(S.vx, S.vy);
    S.loops--; S.mode = "loop"; S.lt = 0; S.ls = Math.max(s, P.v0 * 1.3); S.lg = Math.atan2(S.vy, S.vx);
    return true;
  }

  // the first edge the segment a->b crosses into the polygon (t along the segment, the edge's outward normal)
  function enter(poly, ax, ay, bx, by) {
    let best = null;
    const dx = bx - ax, dy = by - ay;
    for (let i = 0; i < poly.length; i++) {
      const [px, py] = poly[i], [qx, qy] = poly[(i + 1) % poly.length];
      const ex = qx - px, ey = qy - py, el = Math.hypot(ex, ey);
      const nx = ey / el, ny = -ex / el;                  // outward for a counter-clockwise polygon
      const da = (ax - px) * nx + (ay - py) * ny, db = (bx - px) * nx + (by - py) * ny;
      if (da < -0.01 || db >= 0) continue;                 // must go from outside (or on) to inside this edge
      const t = da / (da - db), cx = ax + dx * t, cy = ay + dy * t;
      const u = ((cx - px) * ex + (cy - py) * ey) / (el * el);
      if (u < -0.001 || u > 1.001) continue;
      if (!best || t < best.t) best = { t, x: cx, y: cy, nx, ny, e: [px, py, qx, qy] };
    }
    return best;
  }
  function inside(poly, x, y) {
    for (let i = 0; i < poly.length; i++) {
      const [px, py] = poly[i], [qx, qy] = poly[(i + 1) % poly.length];
      if ((qx - px) * (y - py) - (qy - py) * (x - px) < 0) return false;
    }
    return true;
  }
  function hit(L, ax, ay, bx, by) {
    let best = null;
    const x0 = Math.min(ax, bx) - 1, x1 = Math.max(ax, bx) + 1, y0 = Math.min(ay, by) - 1, y1 = Math.max(ay, by) + 1;
    for (const q of L.polys) {
      if (q.bb[0] > x1 || q.bb[2] < x0 || q.bb[1] > y1 || q.bb[3] < y0) continue;
      const h = enter(q.p, ax, ay, bx, by);
      if (h && (!best || h.t < best.t)) { best = h; best.poly = q; }
    }
    if (by < 0 && ay >= 0) {   // the ground (or the pond)
      const t = ay / (ay - by), x = ax + (bx - ax) * t;
      if (!best || t < best.t) best = { t, x, y: 0, nx: 0, ny: 1, ground: true, water: inWater(L, x), e: [-1e5, 0, 1e5, 0] };
    }
    return best;
  }
  const inWin = (L, x, y) => x >= L.win.x0 && x <= L.win.x1 && y >= L.win.y0 && y <= L.win.y1;

  // a contact: land and slide on a flat top, slip down a roof to its gutter, or bonk off a wall and flutter down
  function contact(S, h, ev) {
    S.x = h.x + h.nx * 0.5; S.y = h.y + h.ny * 0.5;
    if (h.water) { S.mode = "splash"; S.t2 = 0; S.vx = S.vy = 0; ev.push("splash"); return; }
    const [px, py, qx, qy] = h.e, el = Math.hypot(qx - px, qy - py);
    let tx = (qx - px) / el, ty = (qy - py) / el;
    if (h.ny > 0.7) {
      const vt = S.vx * tx + S.vy * ty;
      S.mode = "slide"; S.surf = { px, py, qx, qy, tx, ty, nx: h.nx, ny: h.ny, ground: !!h.ground }; S.vt = vt * 0.55;
      ev.push(h.ground ? "land" : "roof");
    } else if (h.ny > 0.2) {
      if (ty > 0) { tx = -tx; ty = -ty; }                  // downhill
      S.mode = "slide"; S.surf = { px, py, qx, qy, tx, ty, nx: h.nx, ny: h.ny, slope: true }; S.vt = Math.max(60, (S.vx * tx + S.vy * ty) * 0.4);
      ev.push("roof");
    } else {
      const s = Math.hypot(S.vx, S.vy);
      S.vx = h.nx * Math.min(90, 20 + s * 0.15); S.vy = Math.max(-40, h.ny * 40);
      S.mode = "flutter"; S.t2 = 0; ev.push("bonk");
    }
  }

  function windAt(L, x, y) {
    let best = null;
    L.ribbons.forEach((R, ri) => {
      for (const g of R.segs) {
        const t = clamp(((x - g.ax) * g.tx + (y - g.ay) * g.ty) / g.L, 0, 1);
        const cx = g.ax + (g.bx - g.ax) * t, cy = g.ay + (g.by - g.ay) * t, d = Math.hypot(x - cx, y - cy);
        if (d < R.hw && (!best || d < best.d)) best = { d, k: 1 - (d / R.hw) * (d / R.hw), tx: g.tx, ty: g.ty, s: R.s, ri };
      }
    });
    return best;
  }

  // one physics step. ev collects what happened (sounds, sparkles): "hoop", "loop-end", "bonk", "land", "roof",
  // "splash", "in" (delivered), "rest", "out"
  function step(S, L, ev) {
    const P = PLANES[S.kind], dt = DT;
    S.t += dt;
    const ox = S.x, oy = S.y;
    if (S.mode === "fly" || S.mode === "loop") {
      if (S.mode === "fly") {
        const s = Math.max(1, Math.hypot(S.vx, S.vy)), ux = S.vx / s, uy = S.vy / s;
        const nx = -uy * S.face, ny = ux * S.face;
        const q = s / P.v0;
        let lift = G * Math.pow(q, P.lp);
        if (s < 40) lift *= s / 40;
        const drag = (G / P.glide) * q * q;
        // the turning part (lift plus gravity across the path) is softened by damp: a stiff plane flies straighter
        const w = windAt(L, S.x, S.y);
        S.ribbon = w ? w.ri : -1;
        // in a wind ribbon the wind takes over from the plane's own lift (the more it rides, the more it just follows)
        const hand = w ? 1 - w.k * P.ride : 1;
        const an = (lift - G * ny) / (1 + P.damp) * hand, at = (-drag - G * uy) * hand;
        let ax = at * ux + an * nx, ay = at * uy + an * ny;
        const g0 = Math.atan2(S.vy, S.vx);
        S.vx += ax * dt; S.vy += ay * dt;
        if (w) {   // ride the ribbon: the wind holds the plane up and carries it at its own speed and heading (the glider all the way)
          const z = Math.min(1, P.ride * 7 * w.k * dt);
          S.vx += (w.tx * w.s - S.vx) * z; S.vy += (w.ty * w.s - S.vy) * z;
        }
        S.om = wrap(Math.atan2(S.vy, S.vx) - g0) / dt * S.face;
        if (S.t > MAX_T || Math.hypot(S.vx, S.vy) < 12) { S.mode = "flutter"; S.t2 = 0; }
      } else {
        S.lt += dt;
        const k = Math.min(1, S.lt / LOOP.T), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
        const a = S.lg + TAU * e * S.face;
        S.vx = Math.cos(a) * S.ls; S.vy = Math.sin(a) * S.ls + LOOP.CLIMB / LOOP.T * 1.0;
        if (k >= 1) {
          // it comes out of the loop on its old heading, never steeper than a gentle climb or dive
          const el = S.face > 0 ? wrap(S.lg) : wrap(Math.PI - S.lg), ga = S.face > 0 ? clamp(el, -0.25, 0.45) : Math.PI - clamp(el, -0.25, 0.45);
          S.vx = Math.cos(ga) * S.ls; S.vy = Math.sin(ga) * S.ls; S.mode = "fly"; S.om = 0;
          ev.push("loop-end");
        }
      }
    } else if (S.mode === "flutter") {
      S.t2 += dt;
      S.vx *= Math.exp(-1.6 * dt);
      S.vy = Math.max(-150, S.vy - G * 0.6 * dt);
      const w = windAt(L, S.x, S.y);
      if (w) { S.vx += P.wind * w.s * 0.25 * w.k * w.tx * dt; S.vy += P.wind * w.s * 0.25 * w.k * w.ty * dt; }
    } else if (S.mode === "slide") {
      const f = S.surf;
      if (f.slope) S.vt = Math.min(S.vt + G * 0.5 * dt, 240);
      else { const dec = 900 * dt; S.vt = Math.abs(S.vt) <= dec ? 0 : S.vt - Math.sign(S.vt) * dec; }
      S.x += f.tx * S.vt * dt; S.y += f.ty * S.vt * dt;
      // past an end of its surface
      const u = ((S.x - f.px) * (f.qx - f.px) + (S.y - f.py) * (f.qy - f.py)) / ((f.qx - f.px) ** 2 + (f.qy - f.py) ** 2);
      if (f.slope && (u <= 0 || u >= 1)) {   // the gutter catches it at the eave
        const ex = u <= 0 ? f.px : f.qx, ey = u <= 0 ? f.py : f.qy;
        S.x = ex - f.tx * 3; S.y = ey + 2; return rest(S, ev);
      }
      if (!f.slope && (u < 0 || u > 1) && !f.ground) { S.mode = "flutter"; S.t2 = 0; S.vx = f.tx * S.vt * 0.6; S.vy = 0; return; }
      if (f.ground && inWater(L, S.x)) { S.mode = "splash"; S.t2 = 0; ev.push("splash"); return; }
      if (f.ground && (S.x < -40 || S.x > L.W + 40)) { S.mode = "out"; ev.push("out"); return; }
      if (S.vt === 0) return rest(S, ev);
      // sliding into a wall stops it
      const h = hit(L, ox, oy + 1, S.x, S.y + 1);
      if (h && !h.ground && h.ny < 0.7) { S.x = ox; S.y = oy; return rest(S, ev); }
      return;
    } else if (S.mode === "splash") {
      S.t2 += dt; return;
    } else return;

    // move, in sub-steps short enough never to slip through a thin roof
    const mx = S.vx * dt, my = S.vy * dt, n = Math.max(1, Math.ceil(Math.hypot(mx, my) / 3));
    for (let i = 0; i < n; i++) {
      const ax = S.x, ay = S.y, bx = ax + mx / n, by = ay + my / n;
      if (inWin(L, bx, by)) { S.x = bx; S.y = by; S.mode = "in"; ev.push("in"); return; }
      const h = hit(L, ax, ay, bx, by);
      if (h) { contact(S, h, ev); return; }
      S.x = bx; S.y = by;
      for (let k = 0; k < L.hoops.length; k++) {
        if (S.hoops.includes(k)) continue;
        const o = L.hoops[k], a = o.a * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a);
        const da = (ax - o.x) * dx + (ay - o.y) * dy, db = (bx - o.x) * dx + (by - o.y) * dy;
        const lat = Math.abs(-(bx - o.x) * dy + (by - o.y) * dx);
        if (da < 0 && db >= 0 && lat < (o.r || 30)) {
          S.hoops.push(k);
          const s = Math.hypot(S.vx, S.vy), want = Math.max(s, P.v0 * 1.45 + 110);
          let ux = S.vx / s + dx, uy = S.vy / s + dy; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
          S.vx = ux * want; S.vy = uy * want; if (S.mode === "loop") { S.ls = want; } S.om = 0;
          ev.push("hoop");
        }
      }
    }
    if (S.x < -120 || S.x > L.W + 120) { S.mode = "out"; ev.push("out"); }
  }
  function rest(S, ev) { S.mode = "rest"; S.vx = S.vy = 0; S.rest = [S.x, S.y + 4]; ev.push("rest"); }

  // a whole flight, fast (the bench, the demo and the cover): returns { end, x, y, path? }
  function simulate(L, kind, x, y, ang, power, opt = {}) {
    const S = throwPlane(kind, x, y, ang, power), ev = [];
    const loopAt = opt.loopAt;
    for (let i = 0; i < 40 * 240; i++) {
      if (loopAt != null && S.mode === "fly" && S.t >= loopAt && S.loops > 0) startLoop(S);
      step(S, L, ev);
      if (opt.path && i % 6 === 0) S.path.push([S.x, S.y]);
      if (S.mode === "in" || S.mode === "rest" || S.mode === "out" || (S.mode === "splash")) break;
    }
    return { end: S.mode, x: S.x, y: S.y, rest: S.rest, path: S.path, hoops: S.hoops.length };
  }

  const API = { G, DT, MAX_T, PLANES, LOOP, build, throwPlane, startLoop, step, simulate, windAt, shapesOf, clamp, wrap };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.PPP_PHYS = API;
})(typeof window !== "undefined" ? window : this);
