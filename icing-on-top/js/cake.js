/* Pudding & Co.: the cakes, the stencils, the puzzle maker and the solver (no drawing to the page here).
 *
 * Every stencil is a smooth flat shape in "cake units" (the cake fits in -100..100). Each one is also drawn to a
 * hidden 120 x 120 pixel mask (its sugar plus its outline). Dusting = painting the masks in order onto the cake.
 * A puzzle is kept only when exactly one press list makes the order card's cake (same-colour stencils that can
 * trade places without changing the cake count as the same answer). Small differences that are only a sliver
 * (an outline's width) don't count as "visible", so every rule the answer needs shows plainly on the cake. */
window.ICING = (function () {
  "use strict";
  const NAME = "Pudding & Co.";               // the game's name, in ONE place ("Sugar Lace" is the other choice)
  const TAG = "a sugar stencil puzzle";
  const OUT = 4.6;                           // the brown outline round every layer, in cake units
  const G = 120, SC = G / 200;               // the hidden mask grid
  const f2 = (n) => Math.round(n * 100) / 100;
  const PI = Math.PI, TAU = PI * 2, RAD = PI / 180;

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const jit = (r, v, k = 0.06) => v * (1 - k + r() * 2 * k);

  /* ---------- the sugars and the cakes ---------- */
  // the flavours come from js/theme.js (the swappable look): each cake is one flavour family, and its sugars
  // (the puzzle's colours) all come from that family. The logic only needs their order and words.
  const TH = window.ICING_THEME;
  const FLAVOURS = {}; TH.FLAVOURS.forEach((F) => { FLAVOURS[F.id] = F; });
  const FLAVOUR_IDS = TH.FLAVOURS.map((F) => F.id);
  const flavourOf = (p) => FLAVOURS[p.fl] || TH.FLAVOURS[0];
  const sugarOf = (p, s) => flavourOf(p).sugars[s.c];
  // each cake shape: its sugar surface radius (stencils are sized to it)
  const CAKES = {
    round: { word: "Cake", Rc: 100 },
    heart: { word: "Heart", Rc: 88 },
    tart: { word: "Tart", Rc: 84 },
    square: { word: "Entremet", Rc: 88 },
  };
  const CAKE_KINDS = Object.keys(CAKES);
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const dist = (a, b) => { const x = hex(a), y = hex(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };

  /* ---------- path helpers (absolute coordinates, so the same path draws in SVG and on a canvas) ---------- */
  function tf(x0, y0, rot) {
    const a = (rot || 0) * RAD, co = Math.cos(a), si = Math.sin(a);
    const p = (x, y) => [x0 + x * co - y * si, y0 + x * si + y * co];
    return { p, s: (x, y) => { const q = p(x, y); return f2(q[0]) + " " + f2(q[1]); }, rot: rot || 0 };
  }
  const ID = tf(0, 0, 0);
  const rot2 = (x, y, deg) => { const a = deg * RAD; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
  function circ(T, x, y, r) { const [X, Y] = T.p(x, y); return `M${f2(X - r)} ${f2(Y)}a${f2(r)} ${f2(r)} 0 1 0 ${f2(2 * r)} 0a${f2(r)} ${f2(r)} 0 1 0 ${f2(-2 * r)} 0Z`; }
  // a scalloped circle: n round bumps outward
  function scal(T, r, n, phase = 0, x = 0, y = 0) {
    const b = r * Math.sin(PI / n) * 1.02; let d = "";
    for (let i = 0; i <= n; i++) { const a = phase + (i / n) * TAU; d += (i ? `A${f2(b)} ${f2(b)} 0 0 1 ` : "M") + T.s(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    return d + "Z";
  }
  function petal(T, r0, r1, w, ang, x = 0, y = 0) {
    const L = r1 - r0, R = (u, v) => { const q = rot2(u, v, ang); return T.s(x + q[0], y + q[1]); };
    return `M${R(r0, 0)}C${R(r0 + L * 0.25, w * 0.9)} ${R(r0 + L * 0.75, w * 0.75)} ${R(r1, 0)}C${R(r0 + L * 0.75, -w * 0.75)} ${R(r0 + L * 0.25, -w * 0.9)} ${R(r0, 0)}Z`;
  }
  function leaf(T, x, y, len, w, ang) {
    const R = (u, v) => { const q = rot2(u, v, ang); return T.s(x + q[0], y + q[1]); };
    return `M${R(0, 0)}C${R(len * 0.3, w)} ${R(len * 0.75, w * 0.8)} ${R(len, 0)}C${R(len * 0.75, -w * 0.8)} ${R(len * 0.3, -w)} ${R(0, 0)}Z`;
  }
  // a smooth heart, 2 wide and about 1.9 tall, point down
  const HEART = [[0, -0.55], [0.25, -1.05], [1.0, -0.95], [1.0, -0.35], [1.0, 0.15], [0.45, 0.55], [0, 0.95], [-0.45, 0.55], [-1.0, 0.15], [-1.0, -0.35], [-1.0, -0.95], [-0.25, -1.05], [0, -0.55]];
  function heart(T, x, y, s, ang = 0) {
    const R = (i) => { const q = rot2(HEART[i][0] * s, HEART[i][1] * s, ang); return T.s(x + q[0], y + q[1]); };
    let d = `M${R(0)}`; for (let i = 1; i < 13; i += 3) d += `C${R(i)} ${R(i + 1)} ${R(i + 2)}`;
    return d + "Z";
  }
  // n points evenly round the heart's edge (arc length), for piping and pearl rings
  function heartPts(s, n, x = 0, y = 0) {
    const raw = [];
    for (let k = 0; k < 4; k++) {
      const P = HEART.slice(k * 3, k * 3 + 4);
      for (let i = 0; i < 100; i++) { const t = i / 100, u = 1 - t; raw.push([u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0], u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]]); }
    }
    raw.push(raw[0]);
    const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    const L = cum[cum.length - 1], out = []; let j = 0;
    for (let k = 0; k < n; k++) { const want = (k / n) * L; while (cum[j + 1] < want) j++; const f = (want - cum[j]) / (cum[j + 1] - cum[j] || 1); out.push([x + (raw[j][0] + (raw[j + 1][0] - raw[j][0]) * f) * s, y + (raw[j][1] + (raw[j + 1][1] - raw[j][1]) * f) * s]); }
    return out;
  }
  function crescent(T, r1, r2, d) {
    const x = (r1 * r1 - r2 * r2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, r1 * r1 - x * x));
    return `M${T.s(x, -y)}A${f2(r1)} ${f2(r1)} 0 ${x > 0 ? 1 : 0} 0 ${T.s(x, y)}A${f2(r2)} ${f2(r2)} 0 ${x > d ? 1 : 0} 1 ${T.s(x, -y)}Z`;
  }
  // a shallow scalloped edge (bumps outward by about `depth`), as on a piped ring or a sugar disc
  function scalQ(T, r, n, depth, x = 0, y = 0, phase = 0) {
    let d = "";
    for (let i = 0; i < n; i++) {
      const a0 = phase + (i / n) * TAU, a1 = phase + ((i + 1) / n) * TAU, am = (a0 + a1) / 2;
      if (!i) d += "M" + T.s(x + Math.cos(a0) * r, y + Math.sin(a0) * r);
      d += "Q" + T.s(x + Math.cos(am) * (r + depth * 2), y + Math.sin(am) * (r + depth * 2)) + " " + T.s(x + Math.cos(a1) * r, y + Math.sin(a1) * r);
    }
    return d + "Z";
  }
  // a closed, rounded polygon through the midpoints of its sides (a nut piece, a shard)
  function roundPoly(T, pts) {
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
    let d = "M" + T.s(...m(pts[n - 1], pts[0]));
    for (let i = 0; i < n; i++) d += "Q" + T.s(...pts[i]) + " " + T.s(...m(pts[i], pts[(i + 1) % n]));
    return d + "Z";
  }
  const polyPath = (pts) => "M" + pts.map(([x, y]) => f2(x) + " " + f2(y)).join("L") + "Z";
  // the tart's fluted pastry edge and the square entremet, as dense outlines (the same points draw the 3/4 side)
  const fluteR = (a) => 92 + 6 * Math.sqrt(Math.abs(Math.cos(14 * a)));
  function squarePts(h, cr, n) {
    // a rounded square, n points evenly round its edge
    const st = h - cr, L = 8 * st + TAU * cr, out = [];
    for (let k = 0; k < n; k++) {
      let u = ((k / n) * L + st) % L, x, y;   // start at the middle of the top side's right half
      const seg = [st * 2, (PI / 2) * cr];
      let side = 0;
      while (u > seg[0] + seg[1]) { u -= seg[0] + seg[1]; side++; }
      const rotq = (px, py) => { for (let q = 0; q < side; q++) [px, py] = [-py, px]; return [px, py]; };
      if (u <= seg[0]) { x = -st + u; y = -h; } else { const a = -PI / 2 + (u - seg[0]) / cr; x = st + Math.cos(a) * cr; y = -st + Math.sin(a) * cr; }
      out.push(rotq(x, y));
    }
    return out;
  }
  function shapePts(kind, n) {
    if (kind === "heart") return heartPts(HS, n);
    if (kind === "square") return squarePts(SQH, SQC, n);
    if (kind === "tart") return Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return [Math.cos(a) * fluteR(a), Math.sin(a) * fluteR(a)]; });
    return Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return [Math.cos(a) * 100, Math.sin(a) * 100]; });
  }

  /* ---------- the cakes' own shapes ---------- */
  const HS = 96, SQH = 92, SQC = 24;   // the heart cake's size; the square entremet's half-width and corner
  const geoCache = {};
  function cakeGeom(kind) {
    if (geoCache[kind]) return geoCache[kind];
    let g;
    if (kind === "heart") g = { surface: heart(ID, 0, 0, HS), outer: heart(ID, 0, 0, HS), rim: (n) => heartPts(HS, n) };
    else if (kind === "tart") g = { surface: circ(ID, 0, 0, 84), outer: polyPath(shapePts("tart", 336)), rim: (n) => ring(86, n) };
    else if (kind === "square") { const sq = polyPath(squarePts(SQH, SQC, 160)); g = { surface: sq, outer: sq, rim: (n) => squarePts(SQH, SQC, n) }; }
    else g = { surface: circ(ID, 0, 0, 100), outer: circ(ID, 0, 0, 100), rim: (n) => ring(100, n) };
    g.pts = (n) => shapePts(kind, n);
    return (geoCache[kind] = g);
  }
  const ring = (r, n, ph = -PI / 2) => Array.from({ length: n }, (_, i) => [Math.cos(ph + (i / n) * TAU) * r, Math.sin(ph + (i / n) * TAU) * r]);

  /* ---------- the stencils ----------
   * geom(spec) -> { fills: [{ d, rule }], lines: [{ d, w }], sil (outer outline, for shapes with holes), holes } */
  const MOTIF = { lace: "Lace", rosette: "Rosette", medal: "Medallion", pearls: "Pearl", wreath: "Garland", flower: "Blossom", crescent: "Moon", heart: "Sweetheart", bow: "Ribbon", vine: "Vine", border: "Scallop", heartband: "Lace", heartpearls: "Pearl", leaf: "Leaf",
    dots: "Dot", ruffles: "Ruffle", curls: "Curl", skyline: "Skyline", disc: "Disc", nuts: "Nut", petalring: "Petal", scring: "Scallop" };
  function geom(s) {
    const T = tf(s.x || 0, s.y || 0, s.rot || 0), r = s.r;
    switch (s.k) {
      case "lace": {   // a doily ring: scalloped edge, a round middle cut out, and a ring of little holes
        let d = scal(T, r, s.n) + circ(T, 0, 0, r * 0.62);
        if (s.holes) for (let i = 0; i < s.n; i++) { const a = ((i + 0.5) / s.n) * TAU; d += circ(T, Math.cos(a) * r * 0.81, Math.sin(a) * r * 0.81, r * 0.065); }
        return { fills: [{ d, rule: "evenodd" }], lines: [], sil: scal(T, r, s.n), holes: true };
      }
      case "rosette": {   // a petal rosette
        const w = r * (s.n <= 6 ? 0.36 : 0.28); let d = "";
        for (let i = 0; i < s.n; i++) d += petal(T, r * 0.1, r, w, (i / s.n) * 360);
        return { fills: [{ d, rule: "nonzero" }], lines: [] };
      }
      case "medal": {   // a scalloped medallion with a heart or a ring of holes cut out
        let d = scal(T, r * 0.88, s.n);
        if (s.cut === "heart") d += heart(T, 0, r * 0.04, r * 0.4);
        else { d += circ(T, 0, 0, r * 0.18); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU - PI / 2; d += circ(T, Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.13); } }
        return { fills: [{ d, rule: "evenodd" }], lines: [], sil: scal(T, r * 0.88, s.n), holes: true };
      }
      case "pearls": {   // a ring of round pearls
        let d = ""; for (let i = 0; i < s.n; i++) { const a = (i / s.n) * TAU - PI / 2; d += circ(T, Math.cos(a) * r, Math.sin(a) * r, s.dr); }
        return { fills: [{ d, rule: "nonzero" }], lines: [] };
      }
      case "heartpearls": {   // pearls round the edge of the heart cake
        let d = ""; heartPts(r, s.n).forEach(([x, y]) => { d += circ(T, x, y, s.dr); });
        return { fills: [{ d, rule: "nonzero" }], lines: [] };
      }
      case "wreath": {   // a garland: a thin ring with leaves along it
        const len = (TAU * r / s.n) * 0.92, w = len * 0.3; let d = "";
        for (let i = 0; i < s.n; i++) { const a = (i / s.n) * TAU, o = i % 2 ? w * 0.45 : -w * 0.45; d += leaf(T, Math.cos(a) * (r + o), Math.sin(a) * (r + o), len, w, a / RAD + 90 + (i % 2 ? -14 : 14)); }
        return { fills: [{ d, rule: "nonzero" }], lines: [{ d: circ(T, 0, 0, r), w: 3.2 }] };
      }
      case "flower": {   // a big open blossom: broad petals round an open middle
        let d = ""; for (let i = 0; i < s.n; i++) d += petal(T, r * 0.2, r, r * 0.66, (i / s.n) * 360 - 90);
        return { fills: [{ d, rule: "nonzero" }], lines: [] };
      }
      case "crescent": return { fills: [{ d: crescent(T, r, r * 0.8, r * 0.44), rule: "nonzero" }], lines: [] };
      case "heart": return { fills: [{ d: heart(T, 0, 0, r), rule: "nonzero" }], lines: [] };
      case "leaf": return { fills: [{ d: leaf(T, -r, 0, r * 2, r * 0.62, 0), rule: "nonzero" }], lines: [{ d: `M${T.s(-r * 1.25, 0)}L${T.s(r * 0.75, 0)}`, w: 2.6 }] };
      case "bow": {   // a ribbon bow: two loops with their middles open, a knot and two tails
        const loops = petal(T, r * 0.08, r, r * 0.58, 200) + petal(T, r * 0.36, r * 0.82, r * 0.22, 200) + petal(T, r * 0.08, r, r * 0.58, -20) + petal(T, r * 0.36, r * 0.82, r * 0.22, -20);
        const tails = `M${T.s(-r * 0.08, r * 0.1)}C${T.s(-r * 0.25, r * 0.5)} ${T.s(-r * 0.5, r * 0.62)} ${T.s(-r * 0.62, r * 0.95)}M${T.s(r * 0.08, r * 0.1)}C${T.s(r * 0.25, r * 0.5)} ${T.s(r * 0.5, r * 0.62)} ${T.s(r * 0.62, r * 0.95)}`;
        return { fills: [{ d: loops, rule: "evenodd" }, { d: circ(T, 0, 0, r * 0.17), rule: "nonzero" }], lines: [{ d: tails, w: r * 0.15 }], sil: petal(T, r * 0.08, r, r * 0.58, 200) + petal(T, r * 0.08, r, r * 0.58, -20), holes: true };
      }
      case "vine": {   // a curving vine along an arc, leaves to either side
        const a0 = s.a0 * RAD, a1 = s.a1 * RAD, big = Math.abs(a1 - a0) > PI ? 1 : 0;
        const stem = `M${T.s(Math.cos(a0) * r, Math.sin(a0) * r)}A${f2(r)} ${f2(r)} 0 ${big} 1 ${T.s(Math.cos(a1) * r, Math.sin(a1) * r)}`;
        let d = ""; const n = s.n;
        for (let i = 0; i < n; i++) {
          const a = a0 + ((i + 0.5) / n) * (a1 - a0), out = i % 2 ? 1 : -1, x = Math.cos(a) * r, y = Math.sin(a) * r;
          d += leaf(T, x, y, r * 0.3, r * 0.1, a / RAD + 90 + out * 55);
        }
        d += circ(T, Math.cos(a1) * r, Math.sin(a1) * r, r * 0.07);
        return { fills: [{ d, rule: "nonzero" }], lines: [{ d: stem, w: 4.2 }] };
      }
      case "border": {   // a band round the cake's edge, its inner edge scalloped
        return { fills: [{ d: circ(T, 0, 0, 140) + scal(T, r, s.n), rule: "evenodd" }], lines: [] };
      }
      case "heartband": {   // the same for the heart cake: a band round the heart's edge
        return { fills: [{ d: heart(T, 0, 0, HS * 1.4) + heart(T, 0, 2, HS * 0.8), rule: "evenodd" }], lines: [] };
      }
      /* ---- round 2: stencils from real patisserie ---- */
      case "dots": {   // glaze dots scattered over a round field (sunflower spacing), a few sizes
        let d = "";
        for (let i = 1; i <= s.n; i++) { const a = i * 2.39996, rr = r * Math.sqrt((i - 0.4) / s.n), pr = s.d0 + (s.d1 - s.d0) * ((i * 7) % 5) / 4; d += circ(T, Math.cos(a) * rr, Math.sin(a) * rr, pr); }
        return { fills: [{ d, rule: "nonzero" }], lines: [] };
      }
      case "ruffles": {   // ruffled sugar flowers: a frilled edge, an open middle and fine pleats
        let d = ""; const rr = s.rr, n = s.n || 1;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * TAU - PI / 2, x = n > 1 ? Math.cos(a) * r : 0, y = n > 1 ? Math.sin(a) * r : 0;
          d += scalQ(T, rr, 11, rr * 0.12, x, y, k) + circ(T, x, y, rr * 0.28);
          for (let i = 0; i < 11; i++) { const b = k + ((i + 0.5) / 11) * TAU, c = Math.cos(b), q = Math.sin(b), w = rr * 0.075;
            d += `M${T.s(x + c * rr * 0.44, y + q * rr * 0.44)}L${T.s(x + c * rr * 0.86 - q * w, y + q * rr * 0.86 + c * w)}L${T.s(x + c * rr * 0.86 + q * w, y + q * rr * 0.86 - c * w)}Z`; }
        }
        return { fills: [{ d, rule: "evenodd" }], lines: [] };
      }
      case "curls": {   // coconut or chocolate curls: little crescents, tumbling
        let d = "";
        for (let i = 0; i < s.n; i++) {
          const a = (i / s.n) * TAU + 0.3, k = i % 2 ? 0.6 : 1, x = Math.cos(a) * r * k, y = Math.sin(a) * r * k, ro = a + i * 1.3, sz = s.s * (i % 3 ? 1 : 0.82);
          const c = Math.cos(ro), q = Math.sin(ro), P2 = (u, v) => T.s(x + u * c - v * q, y + u * q + v * c);
          d += `M${P2(-sz, 0)}A${f2(sz)} ${f2(sz)} 0 0 1 ${P2(sz, 0)}A${f2(sz * 0.78)} ${f2(sz * 0.6)} 0 0 0 ${P2(-sz, 0)}Z`;
        }
        return { fills: [{ d, rule: "nonzero" }], lines: [] };
      }
      case "skyline": {   // a white-chocolate mountain skyline across the middle
        const k = r / 82, y0 = s.yo || 0;
        const pk = [[-82, 18], [-62, -4], [-50, 6], [-30, -30], [-16, -12], [-4, -22], [14, 4], [32, -38], [50, -14], [62, -20], [82, 18]];
        const base = [[60, 26], [40, 24], [20, 30], [0, 25], [-24, 31], [-44, 24], [-64, 28], [-82, 18]];
        let d = "M" + pk.map(([x, y]) => T.s(x * k, y0 + y * k)).join("L");
        for (let i = 0; i < base.length; i += 2) d += "Q" + T.s(base[i][0] * k, y0 + base[i][1] * k) + " " + T.s(base[i + 1][0] * k, y0 + base[i + 1][1] * k);
        d += "Z";
        return { fills: [{ d, rule: "nonzero" }], lines: [] };
      }
      case "disc": return { fills: [{ d: scalQ(T, r, s.n, r * 0.055), rule: "nonzero" }], lines: [] };   // a scalloped cream disc
      case "nuts": {   // roasted nut pieces round the rim
        let d = "";
        for (let i = 0; i < s.n; i++) {
          const a = (i / s.n) * TAU, k = s.s * (0.82 + ((i * 3) % 4) * 0.12), ro = i * 0.9, c = Math.cos(ro), q = Math.sin(ro), x = Math.cos(a) * r, y = Math.sin(a) * r;
          const pts = [[-k, -k * 0.6], [k * 0.2, -k], [k, -k * 0.2], [k * 0.7, k * 0.8], [-k * 0.5, k]].map(([u, v]) => [x + u * c - v * q, y + u * q + v * c]);
          d += roundPoly(T, pts);
        }
        return { fills: [{ d, rule: "nonzero" }], lines: [] };
      }
      case "petalring": {   // a ring of petals, like fanned fruit slices
        let d = ""; for (let i = 0; i < s.n; i++) d += petal(T, s.r0, r, s.w, (i / s.n) * 360);
        return { fills: [{ d, rule: "nonzero" }], lines: [] };
      }
      case "scring": return { fills: [{ d: scalQ(T, r, s.n, s.w * 0.32) + circ(T, 0, 0, r - s.w), rule: "evenodd" }], lines: [] };   // a thin scalloped ring
    }
    return { fills: [], lines: [] };
  }

  /* ---------- the hidden masks ---------- */
  let cv = null, cx = null;
  function canvas() {
    if (!cv) { cv = document.createElement("canvas"); cv.width = cv.height = G; cx = cv.getContext("2d", { willReadFrequently: true }); }
    return cx;
  }
  function paint(g, outline) {
    const c = canvas();
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, G, G);
    c.setTransform(SC, 0, 0, SC, G / 2, G / 2);
    c.fillStyle = "#000"; c.strokeStyle = "#000"; c.lineJoin = "round"; c.lineCap = "round";
    g.fills.forEach((f) => { const p = new Path2D(f.d); c.fill(p, f.rule || "nonzero"); if (outline) { c.lineWidth = OUT; c.stroke(p); } });
    (g.lines || []).forEach((l) => { c.lineWidth = l.w + (outline ? OUT : 0); c.stroke(new Path2D(l.d)); });
    const px = c.getImageData(0, 0, G, G).data, m = new Uint8Array(G * G);
    for (let i = 0; i < m.length; i++) m[i] = px[i * 4 + 3] > 110 ? 1 : 0;
    return m;
  }
  // masks for a puzzle: each stencil's footprint (inside the cake), its pixel list, and its holes
  function masks(p) {
    const cg = cakeGeom(p.cake), cake = paint({ fills: [{ d: cg.surface }], lines: [] }, false);
    const st = p.st.map((s) => {
      const g = geom(s), f = paint(g, true), pix = [], hole = [];
      let x0 = G, y0 = G, x1 = -1, y1 = -1;
      for (let i = 0; i < f.length; i++) if (f[i] && cake[i]) { pix.push(i); const x = i % G, y = (i / G) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (g.sil) { const sm = paint({ fills: [{ d: g.sil }], lines: [] }, false); for (let i = 0; i < f.length; i++) if (sm[i] && !f[i] && cake[i]) hole.push(i); }
      const u = (v) => v / SC - 100;
      return { k: s.k, pix: Int32Array.from(pix), hole, col: s.c + 1, box: pix.length ? [u(x0), u(y0), u(x1 + 1), u(y1 + 1)] : [-10, -10, 10, 10] };
    });
    return { cake, st };
  }
  function compose(M, list) { const img = new Int8Array(G * G); list.forEach((s) => { const m = M.st[s]; for (let k = 0; k < m.pix.length; k++) img[m.pix[k]] = m.col; }); return img; }
  function topIndex(M, list) { const top = new Int8Array(G * G).fill(-1); list.forEach((s, j) => { const m = M.st[s]; for (let k = 0; k < m.pix.length; k++) top[m.pix[k]] = j; }); return top; }
  // pixels that differ AND whose four neighbours differ too: a sliver an outline wide doesn't count as visible
  function solidDiff(a, b) {
    const d = new Uint8Array(G * G); for (let i = 0; i < d.length; i++) d[i] = a[i] !== b[i] ? 1 : 0;
    let n = 0;
    for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) { const i = y * G + x; if (d[i] && d[i - 1] && d[i + 1] && d[i - G] && d[i + G]) n++; }
    return n;
  }
  const keyOf = (M, list) => list.slice().sort((a, b) => a - b).join(",") + "|" + list.map((s) => M.st[s].col).join(",");

  // every press list whose cake is close to the order (found from the top layer down, so wrong guesses stop early)
  function candidates(M, target, budget = 420, cap = 40) {
    const n = M.st.length, fixed = new Uint8Array(G * G), stack = [], found = [];
    let totalNon = 0, nonFixed = 0, nodes = 0;
    for (let i = 0; i < target.length; i++) if (target[i]) totalNon++;
    const list = [];
    function rec(used, cost) {
      if (++nodes > 6000 || found.length > cap) throw new Error("too many");
      if (list.length && cost + (totalNon - nonFixed) <= budget) found.push(list.slice().reverse());
      for (let s = 0; s < n; s++) {
        if (used & (1 << s)) continue;
        const m = M.st[s], px = m.pix, c = m.col; let mis = 0;
        for (let k = 0; k < px.length; k++) { const p = px[k]; if (!fixed[p] && target[p] !== c) mis++; }
        if (cost + mis > budget) continue;
        const mark = stack.length;
        for (let k = 0; k < px.length; k++) { const p = px[k]; if (!fixed[p]) { fixed[p] = 1; stack.push(p); if (target[p]) nonFixed++; } }
        list.push(s); rec(used | (1 << s), cost + mis); list.pop();
        while (stack.length > mark) { const p = stack.pop(); fixed[p] = 0; if (target[p]) nonFixed--; }
      }
    }
    rec(0, 0);
    return found;
  }
  // the threshold for "visibly different": about 4% of the smallest stencil in the answer
  const threshold = (M, ans) => Math.max(12, Math.round(0.04 * Math.min(...ans.map((s) => M.st[s].pix.length))));
  // all the press lists that make the order's cake (null when another, different answer also does)
  function solutions(M, ans, T) {
    const target = compose(M, ans), key = keyOf(M, ans), sols = [];
    let cands;
    try { cands = candidates(M, target); } catch (e) { return null; }
    for (const c of cands) {
      if (solidDiff(compose(M, c), target) >= T) continue;
      if (keyOf(M, c) !== key) return null;
      sols.push(c);
    }
    return sols.length ? sols : null;
  }

  /* ---------- the puzzle maker ---------- */
  const DIFFS = ["easy", "medium", "hard"], SIZES = ["petite", "grand"];
  const COUNT = { easy: { petite: 3, grand: 3 }, medium: { petite: 4, grand: 4 }, hard: { petite: 5, grand: 6 } };
  const SPARES = { easy: 0, medium: 1, hard: 1 };
  // stencil choices by where they sit; R = the cake's own radius (Rc), fine = Grand's finer counts
  function choices(cake, R, fine, r, likes) {
    const round = cake !== "heart";
    // each choice is [kind, maker]; the kinds the flavour likes come up three times as often
    const outer = round ? [
      ["border", () => ({ k: "border", r: jit(r, R * 0.8, 0.04), n: fine ? 22 : 18 })],
      ["lace", () => ({ k: "lace", r: jit(r, R * 0.96, 0.03), n: fine ? 20 : 16, holes: true, rot: r() * 30 })],
      ["wreath", () => ({ k: "wreath", r: jit(r, R * 0.78, 0.04), n: fine ? 14 : 12, rot: r() * 30 })],
      ["pearls", () => ({ k: "pearls", r: jit(r, R * 0.84, 0.03), n: fine ? 16 : 13, dr: R * 0.085, rot: r() * 20 })],
      ["scring", () => ({ k: "scring", r: jit(r, R * 0.9, 0.02), n: fine ? 30 : 24, w: R * 0.11 })],
      ["nuts", () => ({ k: "nuts", r: jit(r, R * 0.84, 0.02), n: fine ? 18 : 14, s: R * 0.08 })],
      ["petalring", () => ({ k: "petalring", r: jit(r, R * 0.92, 0.03), r0: R * 0.5, n: fine ? 14 : 11, w: R * 0.13, rot: 0 })],
    ] : [
      ["heartband", () => ({ k: "heartband" })],
      ["pearls", () => ({ k: "heartpearls", r: HS * 0.8, n: fine ? 20 : 16, dr: 8 })],
      ["wreath", () => ({ k: "wreath", r: jit(r, R * 0.66, 0.04), n: fine ? 12 : 10, rot: r() * 30 })],
    ];
    const middle = [
      ["rosette", () => ({ k: "rosette", r: jit(r, R * 0.74), n: fine ? 8 : 6, rot: r() * 60 })],
      ["lace", () => ({ k: "lace", r: jit(r, R * 0.62, 0.04), n: fine ? 14 : 12, holes: true, rot: r() * 30 })],
      ["medal", () => ({ k: "medal", r: jit(r, R * 0.56, 0.04), n: 12, cut: pick(r, ["heart", "dots"]), rot: 0 })],
      ["flower", () => ({ k: "flower", r: jit(r, R * 0.62, 0.04), n: 5, rot: pick(r, [0, 36]) })],
      ["disc", () => ({ k: "disc", r: jit(r, R * 0.62, 0.04), n: fine ? 16 : 13 })],
      ["dots", () => ({ k: "dots", r: jit(r, R * 0.66, 0.04), n: fine ? 22 : 16, d0: R * 0.05, d1: R * 0.085, rot: r() * 360 })],
      ["skyline", () => ({ k: "skyline", r: jit(r, R * 0.86, 0.03), yo: R * pick(r, [-0.08, 0.04]) })],
      ["curls", () => ({ k: "curls", r: jit(r, R * 0.58, 0.04), n: fine ? 10 : 8, s: R * 0.14, rot: r() * 60 })],
    ];
    const centre = [
      ["flower", () => ({ k: "flower", r: jit(r, R * 0.3), n: 5, rot: pick(r, [0, 36]) })],
      ["medal", () => ({ k: "medal", r: jit(r, R * 0.32, 0.04), n: 10, cut: "heart", rot: 0 })],
      ["pearls", () => ({ k: "pearls", r: jit(r, R * 0.22, 0.04), n: 6, dr: R * 0.08, rot: r() * 60 })],
      ["rosette", () => ({ k: "rosette", r: jit(r, R * 0.34), n: 6, rot: r() * 60 })],
      ["ruffles", () => ({ k: "ruffles", r: 0, n: 1, rr: jit(r, R * 0.24, 0.04), rot: r() * 30 })],
      ["disc", () => ({ k: "disc", r: jit(r, R * 0.26, 0.04), n: 10 })],
    ];
    const accent = [
      ["crescent", () => { const a = pick(r, [-130, -50, 140, 40]); return { k: "crescent", x: Math.cos(a * RAD) * R * 0.42, y: Math.sin(a * RAD) * R * 0.42, r: jit(r, R * 0.34), rot: a + 180 }; }],
      ["bow", () => ({ k: "bow", x: 0, y: -R * (cake === "heart" ? 0.42 : 0.56), r: jit(r, R * 0.34), rot: 0 })],
      ["vine", () => { const a0 = pick(r, [200, 20, 110]); return { k: "vine", r: jit(r, R * 0.6, 0.04), a0, a1: a0 + 140, n: 6 }; }],
      ["ruffles", () => ({ k: "ruffles", r: jit(r, R * 0.42, 0.04), n: 3, rr: R * 0.19, rot: r() * 40 })],
      ["curls", () => ({ k: "curls", r: jit(r, R * 0.5, 0.04), n: 7, s: R * 0.13, rot: r() * 60 })],
    ];
    // a mirrored pair that shares one colour (Hard): left and right, never touching each other
    const pair = [
      ["heart", () => { const x = R * 0.54, y = R * (cake === "heart" ? -0.22 : 0.08), s = jit(r, R * 0.25); return [{ k: "heart", x: -x, y, r: s, rot: -16 }, { k: "heart", x, y, r: s, rot: 16 }]; }],
      ["flower", () => { const x = R * 0.5, y = -R * 0.38, s = jit(r, R * 0.29); return [{ k: "flower", x: -x, y, r: s, n: 5, rot: 0 }, { k: "flower", x, y, r: s, n: 5, rot: 0 }]; }],
      ["crescent", () => { const x = R * 0.56, y = R * 0.12, s = jit(r, R * 0.3); return [{ k: "crescent", x: -x, y, r: s, rot: 0 }, { k: "crescent", x, y, r: s, rot: 180 }]; }],
      ["leaf", () => { const x = R * 0.5, y = R * 0.44, s = jit(r, R * 0.24); return [{ k: "leaf", x: -x, y, r: s, rot: 205 }, { k: "leaf", x, y, r: s, rot: -25 }]; }],
      ["ruffles", () => { const x = R * 0.52, y = -R * 0.3, s = jit(r, R * 0.22); return [{ k: "ruffles", x: -x, y, r: 0, n: 1, rr: s, rot: 0 }, { k: "ruffles", x, y, r: 0, n: 1, rr: s, rot: 0.5 }]; }],
    ];
    // heart cakes keep their sweetheart stencils; on the others hearts and bows stay rare
    const w = (list) => { const out = []; list.forEach(([kind, fn]) => { const n = likes.includes(kind) ? 3 : (kind === "heart" || kind === "bow") && cake !== "heart" ? 0 : 1; for (let i = 0; i < n; i++) out.push(fn); }); return out; };
    return { outer: w(outer), middle: w(middle), centre: w(centre), accent: w(accent), pair: w(pair) };
  }

  // every layer shows plainly (a third of it on top somewhere), and holes are only used when something shows through
  const REJ = {};
  const VIS = 0.28;
  function clean(M, ans) {
    const top = topIndex(M, ans), vis = new Int32Array(ans.length);
    for (let i = 0; i < top.length; i++) if (top[i] >= 0) vis[top[i]]++;
    for (let j = 0; j < ans.length; j++) if (vis[j] < Math.max(90, VIS * M.st[ans[j]].pix.length)) { REJ['v' + M.st[ans[j]].k] = (REJ['v' + M.st[ans[j]].k] || 0) + 1; return false; }
    for (let j = 0; j < ans.length; j++) {
      const m = M.st[ans[j]]; if (!m.hole.length) continue;
      let v = 0; for (const q of m.hole) if (top[q] >= 0 && top[q] < j) v++;
      if (v < 20) { REJ['h' + m.k] = (REJ['h' + m.k] || 0) + 1; return false; }
    }
    return true;
  }
  function perms(n) { const out = []; const rec = (a, rest) => { if (!rest.length) { out.push(a); return; } rest.forEach((x, i) => rec(a.concat(x), rest.filter((_, j) => j !== i))); }; rec([], [...Array(n).keys()]); return out; }
  const rej = (k) => { REJ[k] = (REJ[k] || 0) + 1; return null; };
  function attempt(size, diff, r, want) {
    const F = FLAVOURS[want] || pick(r, TH.FLAVOURS), cake = pick(r, F.shapes), C = CAKES[cake], baseC = F.P.top;
    const fine = size === "grand", R = C.Rc, ch = choices(cake, R, fine, r, F.likes || []), N = COUNT[diff][size];
    const sugar = shuffle(r, F.sugars.map((c, i) => i).filter((i) => dist(F.sugars[i].c, baseC) > 48));
    // which stencils: by place, so every cake is a clean composition rather than a pile
    let parts = [];
    const one = (list) => pick(r, list)();
    if (diff === "easy") {
      parts = [one(ch.outer), one(ch.middle), r() < 0.35 ? one(ch.accent) : one(ch.centre)];
    } else if (diff === "medium") {
      parts = [one(ch.outer), one(ch.middle), one(ch.centre), one(ch.accent)];
    } else {
      // a lace ring or a medallion with holes, a big underlay for the holes to show, and a mirrored pair
      const holed = ch.middle.filter((f) => { const s = f(); return s.k === "lace" || s.k === "medal"; });
      const under = ch.middle.filter((f) => { const s = f(); return s.k === "rosette" || s.k === "flower"; });
      parts = [one(ch.outer), one(holed)];
      parts.push(...pick(r, ch.pair)());
      parts.push(one(under));
      if (N === 6) parts.push(r() < 0.5 ? one(ch.centre) : one(ch.accent));
    }
    if (parts.length !== N) return rej(1);
    // no two stencils of the same kind in one answer, except the mirrored pair
    const kinds = parts.map((s) => s.k), pairAt = diff === "hard" ? [2, 3] : [];
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (kinds[i] === kinds[j] && !(i === pairAt[0] && j === pairAt[1])) return rej(2);
    // colours: all different, except the pair, which shares one
    const need = diff === "hard" ? N - 1 : N;
    if (sugar.length < need) return rej(3);
    let ci = 0;
    parts.forEach((s, i) => { s.c = (i === pairAt[1]) ? parts[pairAt[0]].c : sugar[ci++]; });
    // a fine sugar (seeds, vanilla bean) never covers a big stencil
    const BIG = ["border", "lace", "disc", "heartband", "rosette", "flower", "skyline", "scring", "medal"];
    if (parts.some((s) => F.sugars[s.c].fine && BIG.includes(s.k) && (s.r || 100) > R * 0.4)) return rej(11);
    // the spare: another kind, in any colour
    const st = parts.slice();
    for (let k = 0; k < SPARES[diff]; k++) {
      let sp = null;
      for (let t = 0; t < 20 && !sp; t++) { const s = one(pick(r, [ch.outer, ch.middle, ch.centre, ch.accent])); if (!kinds.includes(s.k)) sp = s; }
      if (!sp) return rej(4);
      sp.c = pick(r, sugar); st.push(sp);
    }
    st.forEach((s) => { ["x", "y", "r", "rot", "dr"].forEach((k) => { if (s[k] != null) s[k] = f2(s[k]); }); });
    const p = { v: 2, size, diff, fl: F.id, cake, base: 0, st, ans: null, tray: shuffle(r, st.map((_, i) => i)) };
    // checks on the hidden masks
    const M = masks(p);
    if (M.st.some((m) => m.pix.length < 160)) return rej(5);
    // two of one colour never touch, so either order looks the same
    if (diff === "hard") { const a = new Set(M.st[pairAt[0]].pix); let o = 0; for (const q of M.st[pairAt[1]].pix) if (a.has(q)) o++; if (o > 3) return rej(6); }
    // try the press orders (in a random order) until one is clean and has exactly one answer
    let tried = 0;
    for (const ans of shuffle(r, perms(N))) {
      if (!clean(M, ans)) continue;
      if (++tried > 10) break;
      const T = threshold(M, ans), sols = solutions(M, ans, T);
      if (!sols) continue;
      p.ans = ans; p.T = T; p.sols = sols;
      break;
    }
    if (!p.ans) return rej(tried ? 9 : 10);
    p.name = cakeName(p);
    return p;
  }
  // the cake is named for its flavour (the order card and the win card say it)
  function cakeName(p) { return flavourOf(p).name; }
  // each seed picks its flavour first, so every flavour comes up equally often
  const cakeFor = (seed) => FLAVOUR_IDS[Math.floor(rng((seed ^ 0x9e3779b9) >>> 0)() * FLAVOUR_IDS.length)];
  function make(size, diff, seed, fl) {
    if (!SIZES.includes(size)) size = "petite";
    if (!DIFFS.includes(diff)) diff = "easy";
    for (let t = 0; t < 900; t++) {
      const p = attempt(size, diff, rng((seed + t * 7919) >>> 0), t < 600 ? (FLAVOURS[fl] ? fl : cakeFor(seed)) : null);
      if (p) { p.seed = seed; p.tries = t; return p; }
    }
    throw new Error("no cake");
  }
  // the same, a slice at a time, so the page never stalls on a big Hard cake
  function makeAsync(size, diff, seed, fl) {
    if (!SIZES.includes(size)) size = "petite";
    if (!DIFFS.includes(diff)) diff = "easy";
    return new Promise((res, rej) => {
      let t = 0;
      const step = () => {
        const end = performance.now() + 22;
        while (performance.now() < end && t < 900) {
          const p = attempt(size, diff, rng((seed + t * 7919) >>> 0), t < 600 ? (FLAVOURS[fl] ? fl : cakeFor(seed)) : null); t++;
          if (p) { p.seed = seed; p.tries = t - 1; res(p); return; }
        }
        if (t >= 900) rej(new Error("no cake")); else setTimeout(step, 0);
      };
      step();
    });
  }
  // a saved puzzle is safe to use
  function valid(p) {
    try {
      if (!p || p.v !== 2 || !CAKES[p.cake] || !FLAVOURS[p.fl] || !DIFFS.includes(p.diff) || !SIZES.includes(p.size)) return false;
      if (!Array.isArray(p.st) || !p.st.length || p.st.length > 8) return false;
      const nS = FLAVOURS[p.fl].sugars.length;
      if (!p.st.every((s) => s && typeof s.k === "string" && Number.isInteger(s.c) && s.c >= 0 && s.c < nS)) return false;
      const n = p.st.length, ok = (a) => Array.isArray(a) && a.every((i) => Number.isInteger(i) && i >= 0 && i < n) && new Set(a).size === a.length;
      if (!ok(p.ans) || !ok(p.tray) || p.tray.length !== n || !Array.isArray(p.sols) || !p.sols.length || !p.sols.every(ok)) return false;
      return p.T > 0 && typeof p.name === "string";
    } catch (e) { return false; }
  }

  return { REJ, NAME, TAG, OUT, G, FLAVOURS, FLAVOUR_IDS, flavourOf, sugarOf, CAKES, CAKE_KINDS, DIFFS, SIZES, COUNT, SPARES, MOTIF, rng, geom, cakeGeom, shapePts, heartPts, ring, masks, compose, solidDiff, keyOf, candidates, solutions, make, makeAsync, valid, f2 };
})();
