// Wobble Rock art: every picture is drawn here (canvas for the scene, SVG for the tray), so a new theme
// drops in by replacing this one file. The island look: tall, slim stone heads standing in the sea hold up
// the tower; the pieces are plain stones, and whole coconuts are the one special piece.
window.ART = (() => {
  "use strict";
  const NAME = "Wobble Rock";                       // the game's display name, used everywhere
  const TAG = "a block balancing game";
  const O = "#7a4e32";
  const STONE = ["#d8d2ca", "#cec7be", "#e0dbd3", "#d3cbc0"];          // a few close greys, so neighbours read apart
  const FLECK = "#bcb3a8", SHINE = "#ece8e2";
  const COCO = { shell: "#9b6a45", lite: "#b78457", fibre: "#7d5234" };
  const ICE = "#d4f0fb", ICE_LINE = "#a9d9ec";
  const C = {
    // an island sea: pale sky, a soft sun, far green islands, teal water
    sky: "#e1f1f6", cloud: "#ffffff", sun: "#ffe7a8", isle: "#b9d9a6", isle2: "#cde6bd",
    water: "#8fd3d0", water2: "#a9dfdc", foam: "#e9f7f5",
    stone: "#d9d0c6", stoneDark: "#c6bbae", danger: "#f08a96",
    // the stone heads
    face: "#bcae9f", side: "#a69686", hollow: "#6f6258", lite: "#cec2b5", seam: "#8d7d6e", moss: "#9fcf7c", mossLite: "#c4e5a7",
  };

  // Every block kind as a polygon (or a circle). outline() moves it so (0, 0) is the centre of mass, which is
  // where Matter.js keeps a body's position. Shapes with a dent (plus, L, T) also list convex `parts`.
  const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const SHAPES = {
    rect: { pts: box(0, 0, 130, 50) }, square: { pts: box(0, 0, 62, 62) }, small: { pts: box(0, 0, 44, 44) },
    plank: { pts: box(0, 0, 240, 26) }, long: { pts: box(0, 0, 320, 26) }, tall: { pts: box(0, 0, 40, 120) },
    circle: { r: 32 }, big: { r: 46 },
    half: { half: 62 }, bighalf: { half: 86 },          // half circles: flat side and round side; on the round side they rock
    plus: { pts: [[42, 0], [78, 0], [78, 42], [120, 42], [120, 78], [78, 78], [78, 120], [42, 120], [42, 78], [0, 78], [0, 42], [42, 42]],
      parts: [box(42, 0, 78, 120), box(0, 42, 42, 78), box(78, 42, 120, 78)] },
    ell: { pts: [[0, 0], [36, 0], [36, 74], [96, 74], [96, 110], [0, 110]], parts: [box(0, 0, 36, 110), box(36, 74, 96, 110)] },
    tee: { pts: [[0, 0], [130, 0], [130, 34], [83, 34], [83, 100], [47, 100], [47, 34], [0, 34]], parts: [box(0, 0, 130, 34), box(47, 34, 83, 100)] },
    tri: { pts: [[0, 86], [100, 86], [50, 0]] },                         // point up
    wedge: { pts: [[0, 0], [0, 70], [116, 70]] },                         // a ramp: tall at the left
    trap: { pts: [[0, 0], [140, 0], [105, 52], [35, 52]] },               // wide at the top: top-heavy
    lop: { pts: [[0, 52], [130, 52], [130, 30], [70, 0], [0, 0]] },       // lopsided: one end sloped off
    grav: { pts: box(0, 0, 62, 62), grav: true },                          // flips gravity when placed
    // pieces that only work one way round
    saddle: { pts: [[0, 0], [30, 0], [60, 30], [90, 0], [120, 0], [120, 60], [0, 60]],          // a V notch on top: holds a ball, or a point
      parts: [[[0, 0], [30, 0], [60, 30], [60, 60], [0, 60]], [[60, 30], [90, 0], [120, 0], [120, 60], [60, 60]]] },
    cup: { pts: [[0, 0], [14, 0], [14, 36], [96, 36], [96, 0], [110, 0], [110, 50], [0, 50]],   // holds a ball; upside down it caps a block
      parts: [box(0, 36, 110, 50), box(0, 0, 14, 36), box(96, 0, 110, 36)] },
    slot: { pts: [[0, 0], [29, 0], [41, 12], [41, 70], [79, 70], [79, 12], [91, 0], [120, 0], [120, 84], [0, 84]],  // the T's stem drops in
      parts: [[[0, 0], [29, 0], [41, 12], [41, 84], [0, 84]], [[91, 0], [120, 0], [120, 84], [79, 84], [79, 12]], box(41, 70, 79, 84)] },   // (bevelled to guide it; the cap rests on top)
    // awkward pieces (Jaime's third playtest): they don't sit flat everywhere, so towers need thought
    zee: { pts: [[0, 0], [80, 0], [80, 40], [120, 40], [120, 80], [40, 80], [40, 40], [0, 40]], parts: [box(0, 0, 80, 40), box(40, 40, 120, 80)] },
    totem: { pts: [[0, 0], [70, 0], [70, 40], [60, 40], [60, 54], [66, 54], [66, 96], [76, 96], [76, 116], [-6, 116], [-6, 96], [4, 96], [4, 54], [10, 54], [10, 40], [0, 40]],
      parts: [box(0, 0, 70, 40), box(10, 40, 60, 54), box(4, 54, 66, 96), box(-6, 96, 76, 116)], carved: true },   // a little carved stone totem on a wide foot
    cluster: { balls: [[-25, 12, 22], [25, 12, 22], [0, -24, 22]] },     // three coconuts grown together: lumpy, it won't sit just anywhere
    // tricky stones (chapter three, after Baba found the rest too easy): every one is heavier on one side, slanted,
    // or only sits one way round
    boulder: { pts: [[20, 70], [3, 53], [0, 31], [11, 11], [30, 0], [72, 0], [96, 9], [113, 27], [120, 50], [106, 70]] },   // a lumpy boulder: flat underneath, a small flat top off to one side
    pebble: { pts: [[8, 6], [64, 0], [84, 10], [90, 30], [76, 44], [16, 44], [0, 30]] },                  // a pebble with flat faces, its top a little aslant
    crook: { pts: [[0, 0], [34, 0], [34, 50], [150, 50], [150, 82], [0, 82]], parts: [box(0, 0, 34, 82), box(34, 50, 150, 82)] },   // a long, low L
    tbar: { pts: [[0, 0], [180, 0], [180, 28], [76, 28], [76, 98], [40, 98], [40, 28], [0, 28]], parts: [box(0, 0, 180, 28), box(40, 28, 76, 98)] },   // a T with its stem off to one side: alone, it tips over
    beam: { pts: box(0, 0, 380, 24) },                                    // the longest stone slab
    taper: { pts: [[0, 0], [320, 12], [320, 26], [0, 40]] },              // a long slab, thick at one end: its middle is not its balance point
    chock: { pts: [[0, 52], [86, 0], [96, 0], [96, 52]] },                // a wedge: one straight side, one sloped; two of them can cradle a coconut
  };
  // the shapes worked out from curves
  (() => {
    // an arch: a flat-topped bridge with a round hole underneath; it stands on its two feet
    const arc = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; arc.push([75 + 43 * Math.cos(a), 80 - 43 * Math.sin(a)]); }   // right to left
    const slices = []; for (let i = 0; i < 8; i++) slices.push([[arc[i + 1][0], 0], [arc[i][0], 0], arc[i], arc[i + 1]]);
    SHAPES.arch = { pts: [[0, 0], [150, 0], [150, 80], ...arc, [0, 80]], parts: [box(0, 0, 32, 80), box(118, 0, 150, 80), ...slices] };
    // a crescent, cupped upwards: thick in the middle, thin at the tips; a coconut fits in the cup
    const outer = [], inner = [], n = 5;   // an odd count leaves a flat facet at the bottom, so it sits until pushed off-centre
    for (let i = 0; i <= n; i++) { const t = (10 + 160 * i / n) * Math.PI / 180, th = 6 + 24 * Math.sin(t); outer.push([70 * Math.cos(t), 70 * Math.sin(t)]); inner.push([(70 - th) * Math.cos(t), (70 - th) * Math.sin(t)]); }
    SHAPES.moon = { pts: [...outer, ...inner.slice().reverse()], parts: outer.slice(0, n).map((o, i) => [o, outer[i + 1], inner[i + 1], inner[i]]) };
    // a round hub with four stubby arms
    const R = 30, hw = 12, R2 = 50, f = Math.asin(hw / R), d = Math.sqrt(R * R - hw * hw), hub = [], ring = [];
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2, u = [Math.cos(a), Math.sin(a)], v = [-Math.sin(a), Math.cos(a)];
      for (const [m, w] of [[d, -hw], [R2 - 9, -hw], [R2, 0], [R2 - 9, hw], [d, hw]]) hub.push([u[0] * m + v[0] * w, u[1] * m + v[1] * w]);   // pointed tips: it can't stand on one arm
      for (let j = 1; j < 4; j++) { const b = a + f + (Math.PI / 2 - 2 * f) * j / 4; hub.push([R * Math.cos(b), R * Math.sin(b)]); }
    }
    for (let i = 0; i < 16; i++) ring.push([R * Math.cos(i * Math.PI / 8), R * Math.sin(i * Math.PI / 8)]);
    const arm = k => { const a = k * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a); return [[0, -hw], [R2 - 9, -hw], [R2, 0], [R2 - 9, hw], [0, hw]].map(([m, w]) => [c * m - sn * w, sn * m + c * w]); };
    SHAPES.hub = { pts: hub, parts: [ring, arm(0), arm(1), arm(2), arm(3)] };
    // a lopsided crescent, horns up: one horn thick and heavy, the other thin, so it rests tipped to one side
    const so = [], si = [], m = 8;   // an even count: a corner at the bottom, so it rocks
    for (let i = 0; i <= m; i++) {
      const u = i / m, t = (16 + 148 * u) * Math.PI / 180, th = 6 + 8 * u + 32 * Math.sin(Math.PI * Math.pow(u, 0.55));   // thick towards one horn, the tips uneven too
      so.push([82 * Math.cos(t), 82 * Math.sin(t)]); si.push([(82 - th) * Math.cos(t), (82 - th) * Math.sin(t)]);
    }
    SHAPES.sickle = { pts: [...so, ...si.slice().reverse()], parts: so.slice(0, m).map((o, i) => [o, so[i + 1], si[i + 1], si[i]]) };
    // a kidney-bean pebble: two lobes, one bigger, with a dip between them on top
    const lobeL = [[10, 8], [26, 0], [36, 2], [52, 22], [52, 52], [20, 52], [4, 42], [0, 24]];
    const lobeR = [[52, 22], [68, 2], [80, 0], [98, 10], [106, 28], [100, 46], [84, 52], [52, 52]];
    SHAPES.bean = { pts: [[10, 8], [26, 0], [36, 2], [52, 22], [68, 2], [80, 0], [98, 10], [106, 28], [100, 46], [84, 52], [20, 52], [4, 42], [0, 24]], parts: [lobeL, lobeR] };   // the dip is wide enough to cradle a coconut
  })();
  function centroid(pts) {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], f = x0 * y1 - x1 * y0;
      a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f;
    }
    return [cx / (3 * a), cy / (3 * a)];
  }
  const cache = {};
  function geom(k) {
    if (cache[k]) return cache[k];
    const s = SHAPES[k];
    let pts = s.pts;
    if (s.half) { pts = []; for (let i = 0; i <= 61; i++) { const t = Math.PI * i / 61; pts.push([s.half * Math.cos(t), -s.half * Math.sin(t)]); } }
    if (s.balls) {   // a cluster of balls: centred on their middle (all the same size, so the plain average)
      const cx = s.balls.reduce((a, b) => a + b[0], 0) / s.balls.length, cy = s.balls.reduce((a, b) => a + b[1], 0) / s.balls.length;
      return (cache[k] = { pts: null, parts: null, balls: s.balls.map(([x, y, r]) => [x - cx, y - cy, r]) });
    }
    if (!pts) return (cache[k] = { pts: null, parts: null });
    const [cx, cy] = centroid(pts), mv = p => p.map(([x, y]) => [x - cx, y - cy]);
    return (cache[k] = { pts: mv(pts), parts: s.parts ? s.parts.map(mv) : null });
  }
  const outline = k => geom(k).pts;
  const partsOf = k => geom(k).parts;
  const ballsOf = k => geom(k).balls || null;
  // the shape's box after turning it by `ang`, around its centre of mass
  function extent(k, ang) {
    const pts = outline(k);
    if (ballsOf(k)) {
      const c = Math.cos(ang), s = Math.sin(ang); let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (const [x, y, r] of ballsOf(k)) { const X = x * c - y * s, Y = x * s + y * c; minX = Math.min(minX, X - r); maxX = Math.max(maxX, X + r); minY = Math.min(minY, Y - r); maxY = Math.max(maxY, Y + r); }
      return { minX, maxX, minY, maxY };
    }
    if (!pts) { const r = SHAPES[k].r; return { minX: -r, maxX: r, minY: -r, maxY: r }; }
    const c = Math.cos(ang), s = Math.sin(ang);
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const [x, y] of pts) { const X = x * c - y * s, Y = x * s + y * c; minX = Math.min(minX, X); maxX = Math.max(maxX, X); minY = Math.min(minY, Y); maxY = Math.max(maxY, Y); }
    return { minX, maxX, minY, maxY };
  }

  // a block's look: stone (one of a few close greys), smooth river stones (the half circles), driftwood planks,
  // a palm-trunk post (the tall piece), a whole coconut (the round pieces), dark basalt, ice, vanishing (dotted
  // edge) or the gravity block (lilac, arrows). `seed` keeps each block's own chips, moss and grain.
  const GRAV = "#d9cdf7", GRAV_LINE = "#b6a5e6";
  const BASALT = "#8d8580", BASALT_LINE = "#a39b95";
  const DRIFT = ["#dcc9aa", "#d4c09f"], PALM = "#d3ab80", RIVER = ["#d3d6d0", "#cacec7"];
  function blockLook(b, i = 0) {
    const seed = i + 1;
    if (b.k === "grav") return { fill: GRAV, line: GRAV_LINE, dashed: false, grav: true, seed };
    if ((SHAPES[b.k].r || SHAPES[b.k].balls) && !b.ice) return { fill: COCO.shell, line: COCO.fibre, dashed: !!b.vanish, coco: true, seed };
    if (b.heavy) return { fill: BASALT, line: BASALT_LINE, dashed: !!b.vanish, heavy: true, seed };   // dark basalt: three times as heavy
    if (b.ice) return { fill: ICE, line: ICE_LINE, dashed: !!b.vanish, ice: true, seed };
    if (b.k === "plank" || b.k === "long") return { fill: DRIFT[i % 2], line: "#b39878", dashed: !!b.vanish, wood: "drift", seed };
    if (b.k === "tall") return { fill: PALM, line: "#a67f58", dashed: !!b.vanish, wood: "palm", seed };
    if (SHAPES[b.k].half) return { fill: RIVER[i % 2], line: FLECK, dashed: !!b.vanish, river: true, seed };
    return { fill: STONE[i % STONE.length], line: FLECK, dashed: !!b.vanish, seed };
  }

  // ---------- textures (Mr. Picky's glow-up): every mark is drawn inside the block's exact outline ----------
  const rnd = s => { s = (Math.abs(Math.round(s)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const SHADES = new Map();
  function shade(hex, f) {   // lighter (f > 0) or darker (f < 0), remembered
    const key = hex + f; let v = SHADES.get(key);
    if (!v) {
      const n = parseInt(hex.slice(1), 16), m = c => Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f);
      v = "#" + [n >> 16, (n >> 8) & 255, n & 255].map(c => m(c).toString(16).padStart(2, "0")).join(""); SHADES.set(key, v);
    }
    return v;
  }
  function inPoly(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // where a block's marks go, worked out once per kind and seed (in the block's own unturned frame)
  const MK = {};
  function marks(k, seed) {
    const key = k + "|" + seed; if (MK[key]) return MK[key];
    const pts = outline(k), e = extent(k, 0), Wd = e.maxX - e.minX, Hd = e.maxY - e.minY;
    const R = rnd(seed * 7919 + k.charCodeAt(0) * 131 + k.length * 17);
    const inP = (x, y) => pts ? inPoly(pts, x, y) : Math.hypot(x, y) < (SHAPES[k].r || 0);
    const ok = (x, y, m) => inP(x, y) && inP(x + m, y) && inP(x - m, y) && inP(x, y + m) && inP(x, y - m);
    const pick = m => { for (let i = 0; i < 40; i++) { const x = e.minX + R() * Wd, y = e.minY + R() * Hd; if (ok(x, y, m)) return [x, y]; } return null; };
    const strata = [];
    const nS = Hd > 80 ? 2 : Hd > 34 || (Wd > 90 && Hd > 22) ? 1 : 0;
    for (let i = 0; i < nS; i++) {
      const yy = e.minY + Hd * (nS === 1 ? 0.48 + R() * 0.12 : 0.3 + 0.36 * i + R() * 0.08), line = [];
      for (let x = e.minX - 6; x <= e.maxX + 14; x += 13) line.push([x, yy + (R() - 0.5) * 4]);
      strata.push(line);
    }
    const chips = [], cracks = [];
    if (pts) pts.forEach((p, i) => {
      const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      if (la < 14 || lb < 14) return;
      const ua = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], ub = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
      if (!inP(p[0] + (ua[0] + ub[0]) * 3, p[1] + (ua[1] + ub[1]) * 3)) return;   // a dent, not a corner
      const r = R();
      if (r < 0.32) chips.push([p, ua, ub, 5 + R() * 4]);
      else if (r < 0.44 && !cracks.length) {
        const d = [ua[0] + ub[0], ua[1] + ub[1]], dl = Math.hypot(...d) || 1, u = [d[0] / dl, d[1] / dl], n = [-u[1], u[0]], L = 12 + R() * 8;
        cracks.push([[p[0] + u[0] * 2, p[1] + u[1] * 2], [p[0] + u[0] * L * 0.4 + n[0] * 3, p[1] + u[1] * L * 0.4 + n[1] * 3],
          [p[0] + u[0] * L * 0.7 - n[0] * 1.5, p[1] + u[1] * L * 0.7 - n[1] * 1.5], [p[0] + u[0] * L, p[1] + u[1] * L]]);
      }
    });
    const lichen = [], flecks = [];
    for (let i = 0, n = Wd * Hd > 5000 ? 3 : 2; i < n; i++) { const q = pick(7); if (q) lichen.push([q[0], q[1], 2.6 + R() * 2.4, R() * 6]); }
    for (let i = 0; i < 5; i++) { const q = pick(3); if (q) flecks.push([q[0], q[1], 1.3 + R() * 1.3]); }
    const moss = [];
    if (pts) pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length];
      if (Math.abs(a[1] - b[1]) > 0.5 || Math.abs(a[0] - b[0]) < 28) return;
      const mx = (a[0] + b[0]) / 2, y = a[1];
      if (!inP(mx, y + 4) || inP(mx, y - 4) || R() > 0.62) return;
      const lo = Math.min(a[0], b[0]), len = Math.abs(a[0] - b[0]), t0 = R() * 0.4, t1 = Math.min(1, t0 + 0.3 + R() * 0.3);
      const x0 = lo + len * t0, x1 = lo + len * t1, bumps = [];
      for (let x = x1; x > x0; x -= 7) bumps.push([x, 3 + R() * 4.5]);
      moss.push({ y, x0, x1, bumps, dots: [0, 1, 2].map(() => [x0 + R() * (x1 - x0), y + 1.5 + R() * 2]) });
    });
    const knots = [R(), R()], facet = [];
    const c = [e.minX + Wd * (0.36 + R() * 0.2), e.minY + Hd * (0.34 + R() * 0.2)];
    const ring = [[e.minX, e.minY], [e.minX + Wd * (0.4 + R() * 0.2), e.minY], [e.maxX, e.minY], [e.maxX, e.minY + Hd * (0.4 + R() * 0.2)],
      [e.maxX, e.maxY], [e.minX + Wd * (0.4 + R() * 0.2), e.maxY], [e.minX, e.maxY], [e.minX, e.minY + Hd * (0.4 + R() * 0.2)]];
    ring.forEach((p, i) => facet.push([p, ring[(i + 1) % ring.length], (R() - 0.5) * 0.2]));
    return (MK[key] = { e, Wd, Hd, strata, chips, cracks, lichen, flecks, moss, knots, facet, c });
  }
  const line = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); };
  function lichenSpot(ctx, x, y, r, a) {   // a crusty patch of pale lichen: uneven lobes, a couple of darker specks
    ctx.fillStyle = "#dfe0b8"; ctx.beginPath();
    for (let j = 0; j < 7; j++) {
      const b = a + j * 0.9, q = r * (0.42 + ((j * 37 + Math.round(a * 10)) % 5) * 0.1), px = x + Math.cos(b) * r * 0.55, py = y + Math.sin(b) * r * 0.4;
      ctx.moveTo(px + q, py); ctx.ellipse(px, py, q, q * 0.8, 0, 0, Math.PI * 2);
    }
    ctx.fill(); ctx.fillStyle = "#c2c58e";
    for (const [dx, dy] of [[-0.3, -0.1], [0.35, 0.15]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, r * 0.2, 0, Math.PI * 2); ctx.fill(); }
  }
  function mossTop(ctx, m) {   // a cushion of moss along a top edge
    ctx.fillStyle = C.moss; ctx.beginPath(); ctx.moveTo(m.x0, m.y - 3); ctx.lineTo(m.x1, m.y - 3);
    let px = m.x1;
    for (const [x, h] of m.bumps) { const nx = Math.max(m.x0, x - 7); ctx.quadraticCurveTo((px + nx) / 2, m.y + h + 2, nx, m.y + 1.5); px = nx; }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.mossLite; for (const [x, y] of m.dots) { ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill(); }
  }
  // layered stone: a shaded underside, strata ledges, chipped corners, a hairline crack, flecks, lichen and moss
  function stoneTex(ctx, k, look, lw) {
    const s = SHAPES[k], m = marks(k, look.seed || 0), e = m.e, f = look.fill, dk = shade(f, -0.09), dk2 = shade(f, -0.24), lt = shade(f, 0.45);
    ctx.fillStyle = dk; ctx.fillRect(e.minX - 2, e.maxY - Math.max(6, m.Hd * 0.2), m.Wd + 4, 40);
    if (!s.carved) for (const L of m.strata) {
      ctx.fillStyle = dk; ctx.beginPath(); L.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      for (let j = L.length - 1; j >= 0; j--) ctx.lineTo(L[j][0], L[j][1] + 5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = lt; ctx.lineWidth = lw * 0.6; line(ctx, L.map(([x, y]) => [x, y - 1.6])); ctx.stroke();
      ctx.strokeStyle = dk2; ctx.lineWidth = lw * 0.5; line(ctx, L); ctx.stroke();
    }
    // one soft shine near the top edge
    ctx.strokeStyle = SHINE; ctx.lineWidth = lw * 1.5; ctx.beginPath();
    if (m.Wd >= m.Hd) { const yy = e.minY + Math.min(9, m.Hd * 0.25); ctx.moveTo(e.minX + m.Wd * 0.1, yy); ctx.lineTo(e.minX + m.Wd * 0.42, yy); }
    else { const xx = e.minX + Math.min(9, m.Wd * 0.25); ctx.moveTo(xx, e.minY + m.Hd * 0.12); ctx.lineTo(xx, e.minY + m.Hd * 0.4); }
    ctx.stroke();
    for (const [p, ua, ub, z] of m.chips) {
      ctx.fillStyle = dk2; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + ua[0] * z, p[1] + ua[1] * z); ctx.lineTo(p[0] + ub[0] * z, p[1] + ub[1] * z); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = lt; ctx.lineWidth = lw * 0.45; ctx.beginPath(); ctx.moveTo(p[0] + ua[0] * z, p[1] + ua[1] * z); ctx.lineTo(p[0] + ub[0] * z, p[1] + ub[1] * z); ctx.stroke();
    }
    ctx.strokeStyle = dk2; ctx.lineWidth = lw * 0.45; for (const c of m.cracks) { line(ctx, c); ctx.stroke(); }
    ctx.fillStyle = dk2; for (const [x, y, r] of m.flecks) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    m.lichen.slice(0, s.carved ? 1 : 3).forEach(([x, y, r, a]) => lichenSpot(ctx, x, y, r, a));
    if (!s.carved) m.moss.forEach(q => mossTop(ctx, q));
    if (s.carved) totemFace(ctx, e.minX + 6, e.minY, lw / 2.4);
  }
  // a smooth river stone (the half circles): a rim shade, ring marks and one white quartz band
  function riverStone(ctx, k, look, lw) {
    const s = SHAPES[k], pts = outline(k), yb = Math.max(...pts.map(p => p[1])), r = s.half, f = look.fill, m = marks(k, look.seed || 0);
    ctx.strokeStyle = shade(f, -0.1); ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.arc(0, yb, r, Math.PI * 1.5, Math.PI * 2.05); ctx.stroke();
    ctx.fillStyle = shade(f, -0.1); ctx.fillRect(-r - 2, yb - 5, 2 * r + 4, 6);
    ctx.strokeStyle = shade(f, -0.17); ctx.lineWidth = lw * 0.45;
    for (const q of [0.36, 0.84]) { ctx.beginPath(); ctx.arc(0, yb, r * q, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke(); }
    ctx.strokeStyle = "#f4f1ea"; ctx.lineWidth = Math.max(lw * 1.2, r * 0.07); ctx.beginPath(); ctx.arc(0, yb, r * 0.6, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
    ctx.strokeStyle = shade(f, -0.2); ctx.lineWidth = lw * 0.35; ctx.beginPath(); ctx.arc(0, yb, r * 0.6 + r * 0.045, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
    ctx.strokeStyle = SHINE; ctx.lineWidth = lw * 1.5; ctx.beginPath(); ctx.arc(0, yb, r * 0.76, Math.PI * 1.16, Math.PI * 1.4); ctx.stroke();
    ctx.fillStyle = shade(f, -0.2); for (const [x, y, q] of m.flecks.slice(0, 3)) { ctx.beginPath(); ctx.arc(x, y, q * 0.8, 0, Math.PI * 2); ctx.fill(); }
  }
  // a driftwood plank: silvery grain that bends round a knot, cut ends and nail holes
  function driftwood(ctx, k, look, lw) {
    const m = marks(k, look.seed || 0), e = m.e, f = look.fill, dk = shade(f, -0.16), dk2 = shade(f, -0.34), lt = shade(f, 0.5);
    ctx.fillStyle = shade(f, -0.08); ctx.fillRect(e.minX - 2, e.maxY - 6, m.Wd + 4, 8);
    const knots = m.knots.slice(0, m.Wd > 280 ? 2 : 1).map((q, i) => [e.minX + m.Wd * (m.Wd > 280 ? 0.18 + 0.42 * i + q * 0.22 : 0.3 + q * 0.4), e.minY + m.Hd * (0.42 + q * 0.16)]);
    ctx.strokeStyle = dk; ctx.lineWidth = lw * 0.45;
    [0.24, 0.5, 0.76].forEach((fy, n) => {
      const y0 = e.minY + m.Hd * fy; ctx.beginPath();
      for (let x = e.minX + 3; x <= e.maxX - 3; x += 6) {
        let y = y0 + Math.sin(x * 0.045 + n * 2 + (look.seed || 0)) * 0.9;
        for (const [kx, ky] of knots) y += 4.2 * Math.exp(-(((x - kx) / 13) ** 2)) * Math.sign(y0 - ky || 1);
        x === e.minX + 3 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    for (const [kx, ky] of knots) {
      ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(kx, ky, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dk2; ctx.beginPath(); ctx.ellipse(kx + 0.5, ky, 2.4, 1.4, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = lt; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.moveTo(e.minX + 8, e.minY + 2.6); ctx.lineTo(e.minX + m.Wd * 0.45, e.minY + 2.6); ctx.stroke();
    ctx.strokeStyle = dk; ctx.lineWidth = lw * 0.45; ctx.beginPath();
    for (const x of [e.minX + 6, e.maxX - 6]) { ctx.moveTo(x, e.minY + 3); ctx.lineTo(x, e.maxY - 3); }
    ctx.stroke();
    for (const x of [e.minX + 14, e.maxX - 14]) for (const y of [e.minY + m.Hd * 0.3, e.minY + m.Hd * 0.7]) {
      ctx.fillStyle = dk2; ctx.beginPath(); ctx.arc(x, y, 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = lt; ctx.beginPath(); ctx.arc(x - 0.6, y - 0.7, 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // the tall piece as a cut palm trunk: ring ridges, fibre ticks and a shaded side
  function palmLog(ctx, k, look, lw) {
    const m = marks(k, look.seed || 0), e = m.e, f = look.fill, dk = shade(f, -0.16), dk2 = shade(f, -0.3), lt = shade(f, 0.4);
    ctx.fillStyle = shade(f, -0.1); ctx.fillRect(e.maxX - m.Wd * 0.26, e.minY - 2, m.Wd * 0.3, m.Hd + 4);
    for (let y = e.minY + 9; y < e.maxY - 3; y += 13) {
      ctx.strokeStyle = lt; ctx.lineWidth = lw * 0.5; ctx.beginPath(); ctx.moveTo(e.minX + 4, y - 2.6); ctx.quadraticCurveTo(e.minX + m.Wd * 0.45, y + 1.4, e.maxX - 8, y - 2.6); ctx.stroke();
      ctx.strokeStyle = dk; ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.moveTo(e.minX - 1, y); ctx.quadraticCurveTo(0, y + 4.5, e.maxX + 1, y); ctx.stroke();
      ctx.strokeStyle = dk2; ctx.lineWidth = lw * 0.35; ctx.beginPath();
      for (const x of [e.minX + 3, e.maxX - 4]) { ctx.moveTo(x, y + 3); ctx.lineTo(x + (x < 0 ? 2.5 : -2.5), y + 8); }
      ctx.stroke();
    }
  }
  // dark basalt: cut into facets of slightly different darks, with a few lit edges
  function basalt(ctx, k, look, lw) {
    const m = marks(k, look.seed || 0), f = look.fill, c = m.c;
    for (const [a, b, d] of m.facet) {
      ctx.fillStyle = shade(f, d); ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = shade(f, -0.28); ctx.lineWidth = lw * 0.4; ctx.beginPath();
    for (const [a] of m.facet) { ctx.moveTo(c[0], c[1]); ctx.lineTo(a[0], a[1]); }
    ctx.stroke();
    ctx.strokeStyle = BASALT_LINE; ctx.lineWidth = lw * 0.6; ctx.beginPath();
    ctx.moveTo(c[0], c[1]); ctx.lineTo(m.facet[0][0][0], m.facet[0][0][1]); ctx.moveTo(c[0], c[1]); ctx.lineTo(m.facet[1][0][0], m.facet[1][0][1]); ctx.stroke();
    ctx.fillStyle = shade(f, 0.25); for (const [x, y, r] of m.flecks.slice(0, 3)) { ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, Math.PI * 2); ctx.fill(); }
  }
  function iceMarks(ctx, k, look, lw) {
    const s = SHAPES[k], pts = outline(k);
    ctx.strokeStyle = look.line; ctx.lineWidth = lw * 0.7;
    if (!pts) { ctx.beginPath(); ctx.arc(0, 0, s.r * 0.55, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, s.r * 0.2, 0, Math.PI * 2); ctx.stroke(); }
    else if (s.half) { const yb = Math.max(...pts.map(p => p[1])); ctx.beginPath(); ctx.arc(0, yb, s.half * 0.55, Math.PI, 0); ctx.stroke(); }
    else {
      const e = extent(k, 0), Wd = e.maxX - e.minX, Hd = e.maxY - e.minY, long = Wd >= Hd;
      ctx.beginPath();
      for (const [a, b, off] of [[0.12, 0.42, 0.3], [0.5, 0.86, 0.68]]) {
        if (long) { const yy = e.minY + Hd * off; ctx.moveTo(e.minX + Wd * a, yy); ctx.lineTo(e.minX + Wd * b, yy); }
        else { const xx = e.minX + Wd * off; ctx.moveTo(xx, e.minY + Hd * a); ctx.lineTo(xx, e.minY + Hd * b); }
      }
      ctx.stroke();
    }
  }

  // ---------- canvas drawing (world units; the caller scales) ----------
  function pathPoly(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
  function arrows(ctx, lw) {   // the gravity block's mark: one arrow up, one arrow down
    ctx.strokeStyle = O; ctx.lineWidth = lw * 0.9; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-10, 18); ctx.lineTo(-10, -16); ctx.moveTo(-17, -9); ctx.lineTo(-10, -16); ctx.lineTo(-3, -9);
    ctx.moveTo(10, -18); ctx.lineTo(10, 16); ctx.moveTo(3, 9); ctx.lineTo(10, 16); ctx.lineTo(17, 9);
    ctx.stroke();
  }
  function cocoMarks(ctx, r, lw, seed = 1) {   // a whole coconut: a shaded underside, husk fibres, a shine and three eyes
    const R = rnd(seed * 31 + 7);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = shade(COCO.shell, -0.17); ctx.beginPath(); ctx.arc(0, 0, r + 2, 0, Math.PI * 2); ctx.arc(-r * 0.16, -r * 0.2, r * 0.92, 0, Math.PI * 2, true); ctx.fill();
    ctx.lineWidth = lw * 0.42;
    for (let i = 0; i < 20; i++) {
      const a = R() * Math.PI * 2, d = r * (0.25 + R() * 0.68), x = Math.cos(a) * d, y = Math.sin(a) * d, ta = a + Math.PI / 2 + (R() - 0.5) * 0.9, L = r * (0.14 + R() * 0.12);
      ctx.strokeStyle = i % 3 ? COCO.fibre : "#c4936a"; ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(ta) * L * 0.5 + Math.cos(a) * 1.5, y + Math.sin(ta) * L * 0.5 + Math.sin(a) * 1.5, x + Math.cos(ta) * L, y + Math.sin(ta) * L); ctx.stroke();
    }
    ctx.strokeStyle = COCO.lite; ctx.lineWidth = lw * 1.4;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.68, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
    for (const [dx, dy] of [[-.22, -.05], [.22, -.05], [0, .28]]) {
      ctx.fillStyle = "#6e4527"; ctx.beginPath(); ctx.ellipse(dx * r, dy * r, r * .13, r * .115, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4f2f1b"; ctx.beginPath(); ctx.arc(dx * r + r * .01, dy * r + r * .015, r * .07, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // the totem's carving (Jaime's pick, "Elder and little one"): a stern elder with a carved beard on top, and a
  // little face below that says "oh!". Drawn in the totem's own units, (0, 0) at the top left of its top block.
  const TOTEM_FACE = [
    ["s", "#ece8e2", 3, "M4 6H66"],
    ["f", "#6f6258", 0, "M10 14l15 -3v8q-8 4-15 0zM60 14l-15 -3v8q8 4 15 0z"],
    ["s", O, 2.2, "M8 11l17 -4M62 11l-17 -4"],
    ["f", "#ece8e2", 1.5, "M32 12h6l2 14h-10z"],
    ["s", O, 1.8, "M24 31q11 3 22 0"],
    ["f", "#b3a99c", 0, "M14 38h42l-4 10H18z"],
    ["s", O, 1.2, "M22 39v8M29 39v9M36 39v9M43 39v9M50 39v8"],
    ["s", O, 1.8, "M16 60q5 -4 10 0M44 60q5 -4 10 0"],
    ["f", "#6f6258", 0, "M17 67a4 4 0 1 0 8 0a4 4 0 1 0 -8 0zM45 67a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z"],
    ["f", "#ece8e2", 1.3, "M33 70h4l2 8h-8z"],
    ["f", "#6f6258", 1.4, "M30 86a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z"],
    ["s", "#b3a99c", 2.4, "M-4 106H74"],
  ].map(([kind, col, w, d]) => ({ kind, col, w, path: typeof Path2D === "function" ? new Path2D(d) : null }));
  function totemFace(ctx, x0, y0, k) {
    ctx.save(); ctx.translate(x0, y0); ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const { kind, col, w, path } of TOTEM_FACE) {
      if (!path) continue;
      if (kind === "f") { ctx.fillStyle = col; ctx.fill(path); if (w) { ctx.strokeStyle = O; ctx.lineWidth = w * k; ctx.stroke(path); } }
      else { ctx.strokeStyle = col; ctx.lineWidth = w * k; ctx.stroke(path); }
    }
    ctx.restore();
  }
  function drawBlock(ctx, k, x, y, ang, look, alpha = 1, lw = 3) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = alpha;
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (ballsOf(k)) {   // a coconut cluster: each nut drawn whole, back to front
      ballsOf(k).forEach(([bx, by, r], n) => {
        ctx.save(); ctx.translate(bx, by);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = look.fill; ctx.fill();
        if (look.coco) cocoMarks(ctx, r, lw, (look.seed || 1) * 3 + n);
        ctx.strokeStyle = O; ctx.lineWidth = lw; if (look.dashed) ctx.setLineDash([lw * 2.2, lw * 1.6]);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      });
      ctx.restore(); return;
    }
    const s = SHAPES[k], pts = outline(k);
    const body = () => { if (pts) pathPoly(ctx, pts); else { ctx.beginPath(); ctx.arc(0, 0, s.r, 0, Math.PI * 2); } };
    body(); ctx.fillStyle = look.fill; ctx.fill();
    // the texture, kept inside the shape
    ctx.save(); body(); ctx.clip();
    if (look.grav) { ctx.restore(); arrows(ctx, lw); ctx.save(); }
    else if (look.coco) cocoMarks(ctx, s.r, lw, look.seed || 1);   // a whole coconut; it turns as it rolls
    else if (look.ice) iceMarks(ctx, k, look, lw);
    else if (look.wood === "drift") driftwood(ctx, k, look, lw);
    else if (look.wood === "palm") palmLog(ctx, k, look, lw);
    else if (look.heavy) basalt(ctx, k, look, lw);
    else if (s.half) riverStone(ctx, k, look, lw);
    else if (pts) stoneTex(ctx, k, look, lw);
    ctx.restore();
    ctx.strokeStyle = O; ctx.lineWidth = lw;
    if (look.dashed) ctx.setLineDash([lw * 2.2, lw * 1.6]);
    body();
    ctx.stroke();
    ctx.restore();
  }

  // A stone that stands in the sea is drawn as tall, slim stone heads side by side (one for a narrow pillar,
  // two or three for a wide base); its top is still the stone's flat top. Other stones (a rock overhead) stay rock.
  const standing = (p, water) => !p.pts && p.y + p.h / 2 >= water;
  const headsOf = p => { const n = Math.max(1, Math.round(p.w / 85)), S = p.w / n; return Array.from({ length: n }, (_, i) => ({ cx: p.x - p.w / 2 + S * (i + 0.5), S })); };
  // hop(cx): optional, for the win: { dy, sx, sy } for the head at cx (a hop, squashed and stretched about
  // the waterline)
  function drawStone(ctx, piece, lw = 3, mood = "calm", water = 660, jolt = 0, hop = null) {
    if (standing(piece, water)) {
      const top = piece.y - piece.h / 2, bot = piece.y + piece.h / 2;
      headsOf(piece).forEach(h => {
        const m = hop && hop(h.cx);
        if (m) { ctx.save(); ctx.translate(h.cx, water + m.dy); ctx.scale(m.sx, m.sy); ctx.translate(-h.cx, -water); }
        if (m && m.feet) feet(ctx, h.cx, bot, h.S, m.kick || 0);
        head(ctx, h.cx + jolt, top, h.S, bot, mood, false, top, [6, 6, 0, 0], Math.round(h.cx));   // (the moss cap is kept but off: under the pieces it read as a smudge)
        if (m) ctx.restore();
      });
      return;
    }
    if (!piece.pts) { giantHead(ctx, piece, mood, jolt); return; }
    ctx.save(); ctx.lineJoin = "round";
    const pts = piece.pts || [[piece.x - piece.w / 2, piece.y - piece.h / 2], [piece.x + piece.w / 2, piece.y - piece.h / 2], [piece.x + piece.w / 2, piece.y + piece.h / 2], [piece.x - piece.w / 2, piece.y + piece.h / 2]];
    pathPoly(ctx, pts); ctx.fillStyle = C.stone; ctx.fill();
    ctx.save(); ctx.clip();
    // flat speckles and one soft band, so it reads as stone
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    pts.forEach(([x, y]) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
    ctx.fillStyle = C.stoneDark;
    for (let i = 0; i < 14; i++) {
      const fx = ((i * 37) % 100) / 100, fy = ((i * 61) % 100) / 100;
      ctx.beginPath(); ctx.ellipse(minX + 8 + fx * (maxX - minX - 16), minY + 10 + fy * (maxY - minY - 20), 4 + (i % 3) * 2, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    pathPoly(ctx, pts); ctx.strokeStyle = O; ctx.lineWidth = lw; ctx.stroke();
    ctx.restore();
  }

  // One stone head: a long face with a single brow line over deep shadowed sockets, a long straight nose,
  // a thin pressed mouth and long ears. Our own drawing.
  // mood: "calm"; "worried" (the brow lifts a little in the middle); "happy" (shallower, softer sockets);
  // "oops" after a splash (the brow jumps up high and arches, the sockets go round, the mouth a small "o").
  // ft: where the face's features start (the giant head puts them near its chin); radii: the face's corners
  function head(ctx, cx, top, S, bot, mood, moss, ft = top, radii = [6, 6, 0, 0], seed = 1) {
    const e = Math.round(S * 0.11), w = S / 2 - e, B = ft + 20, oops = mood === "oops", t = mood === "worried" ? 3 : 0, sh = mood === "happy" ? 7 : oops ? 13 : 10;
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    for (const d of [-1, 1]) {   // long ears
      ctx.beginPath(); ctx.roundRect(d < 0 ? cx - w - e : cx + w, ft + 24, e, 44, d < 0 ? [3, 0, 0, 6] : [0, 3, 6, 0]);
      ctx.fillStyle = C.side; ctx.fill(); ctx.strokeStyle = O; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.strokeStyle = C.seam; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(cx + d * (w + e / 2), ft + 32); ctx.lineTo(cx + d * (w + e / 2), ft + 58); ctx.stroke();
      const ex = d < 0 ? cx - w - e : cx + w;   // a tuft of moss on each ear
      ctx.fillStyle = C.moss; ctx.beginPath(); ctx.moveTo(ex - 1, ft + 28); ctx.quadraticCurveTo(ex + e / 2, ft + 19, ex + e + 1, ft + 28);
      ctx.quadraticCurveTo(ex + e * 0.72, ft + 32, ex + e / 2, ft + 29.5); ctx.quadraticCurveTo(ex + e * 0.28, ft + 33, ex - 1, ft + 28); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = O; ctx.lineWidth = 1.6; ctx.stroke();
    }
    const face = () => { ctx.beginPath(); ctx.roundRect(cx - w, top, 2 * w, bot - top, radii); };
    face(); ctx.fillStyle = C.face; ctx.fill();
    ctx.save(); face(); ctx.clip();
    ctx.fillStyle = C.side; ctx.fillRect(cx + w * 0.7, top, w * 0.3 + 1, bot - top);        // the shadowed side
    ctx.fillStyle = C.lite; ctx.fillRect(cx - w, top, 2 * w, 5);
    ctx.fillStyle = C.hollow;                                                                 // deep eye sockets
    for (const d of [-1, 1]) {
      const a = cx + d * w * 0.14, b = cx + d * w * 0.8;
      ctx.beginPath(); ctx.moveTo(a, B - t * 0.86); ctx.lineTo(b, B); ctx.bezierCurveTo(b, B + sh * 1.3, a, B + sh * 1.3, a, B - t * 0.86); ctx.fill();
    }
    // weathered, carved stone (Mr. Picky): chisel pits, a hairline crack, lichen on the brow, moss low on the cheeks
    const Rh = rnd(seed * 97 + 11);
    ctx.fillStyle = C.seam;
    for (let i = 0; i < 7; i++) { const px = cx - w * 0.9 + Rh() * w * 1.6, py = ft + 4 + Rh() * 92; if (Math.abs(px - cx) > 10 || py < B - 2) { ctx.beginPath(); ctx.arc(px, py, 0.9 + Rh() * 0.9, 0, Math.PI * 2); ctx.fill(); } }
    const kx = cx + w * (Rh() * 0.9 - 0.7);
    ctx.strokeStyle = C.seam; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(kx, top); ctx.lineTo(kx + 3, top + 6); ctx.lineTo(kx + 1, top + 11); ctx.lineTo(kx + 4, top + 16); ctx.stroke();
    for (let i = 0; i < 2; i++) lichenSpot(ctx, cx + (i ? 1 : -1) * w * (0.3 + Rh() * 0.35), ft + 8 + Rh() * 4, 1.8 + Rh() * 1.2, Rh() * 6);
    if (seed !== 3) for (const d of [-1, 1]) {   // (not on the giant overhead rock: scaled up, the clumps read as paint)
      const x0 = d < 0 ? cx - w - 2 : cx + w + 2, y0 = ft + 70 + Rh() * 6, wd = (d < 0 ? 13 : 9) + Rh() * 4;
      const yb = Math.min(bot, y0 + 30);   // a lumpy clump down by the waterline
      ctx.fillStyle = d < 0 ? C.moss : "#8dbd6b"; ctx.beginPath(); ctx.moveTo(x0, y0 - 4);
      ctx.quadraticCurveTo(x0 - d * wd * 0.9, y0 - 4, x0 - d * wd * 0.75, y0 + 5); ctx.quadraticCurveTo(x0 - d * wd * 1.15, y0 + 9, x0 - d * wd * 0.95, y0 + 16);
      ctx.quadraticCurveTo(x0 - d * wd * 1.3, y0 + 22, x0 - d * wd * 1.1, yb); ctx.lineTo(x0, yb); ctx.closePath(); ctx.fill();
      ctx.fillStyle = C.mossLite;
      for (const [fx, fy, fr] of [[0.4, 5, 1.6], [0.55, 13, 1.3]]) { ctx.beginPath(); ctx.arc(x0 - d * wd * fx, y0 + fy, fr, 0, Math.PI * 2); ctx.fill(); }
    }
    const nl = 36, tw = Math.max(3, w * 0.1), bw = Math.max(8, w * 0.27), M = B + nl + 14, mw = w * 0.42;
    ctx.restore();
    ctx.strokeStyle = O; ctx.lineWidth = 3.4;                                                 // one brow line
    if (oops) { ctx.beginPath(); ctx.moveTo(cx - w - 1, B - 3); ctx.quadraticCurveTo(cx, B - 13, cx + w + 1, B - 3); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(cx - w - 1, B); ctx.lineTo(cx, B - t); ctx.lineTo(cx + w + 1, B); ctx.stroke(); }
    ctx.strokeStyle = C.seam; ctx.lineWidth = 1.6; ctx.beginPath();   // a carved groove above the brow
    if (oops) { ctx.moveTo(cx - w + 3, B - 9); ctx.quadraticCurveTo(cx, B - 19, cx + w - 3, B - 9); }
    else { ctx.moveTo(cx - w + 3, B - 6); ctx.lineTo(cx, B - 6 - t); ctx.lineTo(cx + w - 3, B - 6); }
    ctx.stroke();
    ctx.beginPath();                                                                          // a long straight nose
    ctx.moveTo(cx - tw, B + 1); ctx.lineTo(cx + tw, B + 1); ctx.lineTo(cx + bw - 3, B + nl - 4);
    ctx.quadraticCurveTo(cx + bw + 3, B + nl, cx + bw - 2, B + nl + 4); ctx.lineTo(cx - bw + 2, B + nl + 4);
    ctx.quadraticCurveTo(cx - bw - 3, B + nl, cx - bw + 3, B + nl - 4); ctx.closePath();
    ctx.fillStyle = C.lite; ctx.fill(); ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = C.seam; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(cx - bw + 3, B + nl + 2); ctx.quadraticCurveTo(cx - bw + 6, B + nl - 1, cx - bw + 9, B + nl + 2);
    ctx.moveTo(cx + bw - 9, B + nl + 2); ctx.quadraticCurveTo(cx + bw - 6, B + nl - 1, cx + bw - 3, B + nl + 2); ctx.stroke();
    ctx.strokeStyle = C.seam; ctx.lineWidth = 1.6; ctx.beginPath();   // carved cheek lines and a chin groove
    for (const d of [-1, 1]) { ctx.moveTo(cx + d * w * 0.6, B + sh + 6); ctx.quadraticCurveTo(cx + d * w * 0.74, B + nl, cx + d * w * 0.5, M - 3); }
    ctx.moveTo(cx - mw * 0.6, M + 9); ctx.quadraticCurveTo(cx, M + 12.5, cx + mw * 0.6, M + 9); ctx.stroke();
    ctx.strokeStyle = O; ctx.lineWidth = 2.6; ctx.beginPath();                                // a thin pressed mouth
    if (oops) { ctx.ellipse(cx, M + 1, 3.6, 4.6, 0, 0, Math.PI * 2); ctx.fillStyle = C.hollow; ctx.fill(); }
    else if (mood === "happy") { ctx.moveTo(cx - mw, M - 1); ctx.quadraticCurveTo(cx, M + 4, cx + mw, M - 1); }
    else if (mood === "worried") { ctx.moveTo(cx - mw, M + 1); ctx.quadraticCurveTo(cx - mw / 2, M - 3, cx, M + 1); ctx.quadraticCurveTo(cx + mw / 2, M + 4, cx + mw, M + 1); }
    else { ctx.moveTo(cx - mw, M); ctx.lineTo(cx + mw, M); }
    ctx.stroke();
    if (moss) {   // a simple moss cap draped over the crown, below the flat top the pieces sit on
      const mx0 = cx - w, mx1 = cx + w * 0.35;
      ctx.beginPath(); ctx.moveTo(mx0, top + 3); ctx.quadraticCurveTo(mx0, top, mx0 + 4, top); ctx.lineTo(mx1, top);
      ctx.quadraticCurveTo(mx1 + 4, top + 5, mx1 - 2, top + 8);
      const n = 4, step = (mx1 - 2 - mx0) / n;
      for (let i = 0; i < n; i++) { const x = mx1 - 2 - step * (i + 0.5); ctx.quadraticCurveTo(x + step * 0.3, top + (i % 2 ? 9 : 14), x, top + (i % 2 ? 8 : 13)); ctx.quadraticCurveTo(x - step * 0.3, top + 8, x - step * 0.5, top + 7); }
      ctx.lineTo(mx0, top + 9); ctx.closePath();
      ctx.fillStyle = C.moss; ctx.fill(); ctx.strokeStyle = O; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.strokeStyle = C.mossLite; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(mx0 + 5, top + 3.5); ctx.lineTo(mx1 - 8, top + 3.5); ctx.stroke();
    }
    face(); ctx.strokeStyle = O; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  // foam where each head meets the sea (drawn after the water)
  function drawFoam(ctx, piece, water, t) {
    if (!standing(piece, water)) return;
    ctx.save(); ctx.fillStyle = C.foam;
    for (const h of headsOf(piece)) {
      const hw = h.S / 2 + 6, bob = Math.sin(t * 0.002 + h.cx * 0.05) * 1.5;
      ctx.beginPath(); ctx.ellipse(h.cx, water + 3 + bob, hw, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function sunSVG() {   // the house sun (Noon & Moon's shape and face); the rays turn very slowly
    return `<g class="rays"><path d="M-10.21 -28.86L-3.73 -53.13Q0 -60 3.73 -53.13L10.21 -28.86ZM13.19 -27.63L34.94 -40.21Q42.43 -42.43 40.21 -34.94L27.63 -13.19ZM28.86 -10.21L53.13 -3.73Q60 0 53.13 3.73L28.86 10.21ZM27.63 13.19L40.21 34.94Q42.43 42.43 34.94 40.21L13.19 27.63ZM10.21 28.86L3.73 53.13Q0 60 -3.73 53.13L-10.21 28.86ZM-13.19 27.63L-34.94 40.21Q-42.43 42.43 -40.21 34.94L-27.63 13.19ZM-28.86 10.21L-53.13 3.73Q-60 0 -53.13 -3.73L-28.86 -10.21ZM-27.63 -13.19L-40.21 -34.94Q-42.43 -42.43 -34.94 -40.21L-13.19 -27.63Z" fill="#ffa94d" stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></g><circle cx="0" cy="0" r="36.73" fill="#ffd45e" stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><g transform="translate(-61.22 -61.22) scale(3.06)"><ellipse cx="13.4" cy="23" rx="2.3" ry="1.5" fill="#ffb0c0"/><ellipse cx="26.6" cy="23" rx="2.3" ry="1.5" fill="#ffb0c0"/><ellipse cx="16.3" cy="19.34" rx="1.38" ry="2.68" fill="${O}"/><ellipse cx="23.7" cy="19.34" rx="1.38" ry="2.68" fill="${O}"/><path d="M18 22.8Q20 25 22 22.8" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  // The sky behind the canvas: the sun, two layers of drifting clouds, gliding birds and far bird specks, as plain
  // SVG moved only by CSS transforms, so the browser animates them smoothly on its own (no stepping when the game is busy).
  // The game sets --s (pixels per world unit), --oy (where world y = 0 is, in px) and --w (the stage width).
  // A soft sky that deepens upwards and warms toward the horizon. Each chapter has its own (setChapter): a fresh
  // blue morning for the first, a golden afternoon for the tall towers.
  const SKIES = {
    1: ["#a8d4e8", "#a8d4e8 0%, #bfe1ef 30%, #d6edf3 55%, #e6f4ee 74%, #f5f0d8 90%, #fde4c1 100%"],
    2: ["#efc893", "#efc893 0%, #f4d6a6 30%, #f8e1ba 55%, #fbe2b8 74%, #fbd5a2 90%, #f9c78e 100%"],
  };
  let CH = 1;
  function setChapter(n, skyEl) { CH = SKIES[n] ? n : 1; if (skyEl) skyEl.dataset.ch = CH; }
  function skyLayer() {
    const cloudSVG = `<svg viewBox="-33 -30 66 32"><path d="M-30 0Q-30 -14 -14 -13Q-6 -28 10 -20Q30 -20 30 0Z" fill="var(--cn)" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-22 -4H18" stroke="var(--cu)" stroke-width="3" stroke-linecap="round"/></svg>`;
    const bankSVG = `<svg viewBox="-62 -20 124 22"><path d="M-60 0Q-58 -9 -44 -8Q-38 -17 -23 -13Q-13 -21 0 -15Q12 -21 23 -12Q40 -15 46 -6Q60 -7 60 0Z" fill="var(--cf)" stroke="var(--cs)" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
    const birdSVG = `<svg viewBox="-11 -7 22 9"><g class="wing"><path d="M-10 -2.6Q-5.4 -6.4 -1.2 -1.2Q0 0.4 1.2 -1.2Q5.4 -6.4 10 -2.6" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-0.4" r="1.7" fill="${O}"/></g></svg>`;
    const speckSVG = `<svg viewBox="-11 -7 22 9"><path d="M-10 -2.6Q-5.4 -6.4 -1.2 -1.2Q0 0.4 1.2 -1.2Q5.4 -6.4 10 -2.6" fill="none" stroke="var(--sp)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const cloud = (y, k, dur, delay, p) => `<div class="it drift" style="--y:${y - 30 * k};--k:${k};--p:${p};animation-duration:${dur}s;animation-delay:${delay}s"><div class="cloud">${cloudSVG}</div></div>`;
    const bank = (y, k, dur, delay, p) => `<div class="it drift" style="--y:${y - 20 * k};--k:${k};--p:${p};animation-duration:${dur}s;animation-delay:${delay}s"><div class="bank">${bankSVG}</div></div>`;
    const bird = (y, k, dur, delay, flap, p) => `<div class="it drift" style="--y:${y - 6 * k};--k:${k};--p:${p};animation-duration:${dur}s;animation-delay:${delay}s"><div class="bob" style="animation-delay:${delay / 7}s"><div class="bird" style="animation-duration:${flap}s;animation-delay:${delay / 3}s">${birdSVG}</div></div></div>`;
    const speck = (y, k, dur, delay, p) => `<div class="it drift" style="--y:${y - 6 * k};--k:${k};--p:${p};animation-duration:${dur}s;animation-delay:${delay}s"><div class="bob" style="animation-delay:${delay / 5}s"><div class="speck">${speckSVG}</div></div></div>`;
    const bands = n => `<div class="band c${n}" style="--y:-2600;--bh:1900;background:${SKIES[n][0]}"></div><div class="band c${n}" style="--y:-700;--bh:1320;background:linear-gradient(${SKIES[n][1]})"></div>`;
    // big soft high clouds: a shaded back lobe, the cloud, and lit tops; a softer outline so they sit far back
    const bigSVG = `<svg viewBox="-82 -52 164 56"><path d="M-62 0Q-70 -16 -50 -20Q-46 -38 -24 -34Q-14 -50 8 -42Q24 -52 40 -36Q62 -38 62 -18Q78 -12 70 0Z" fill="var(--cb)"/><path d="M-74 0Q-78 -14 -60 -15Q-58 -32 -36 -28Q-26 -46 -4 -38Q12 -48 28 -32Q50 -34 50 -14Q66 -12 64 0Z" fill="var(--cn)" stroke="var(--cs)" stroke-width="2" stroke-linejoin="round"/><path d="M-56 -18Q-50 -27 -38 -25M-24 -33Q-12 -43 2 -36M18 -35Q32 -38 40 -30" fill="none" stroke="var(--cl)" stroke-width="3.2" stroke-linecap="round"/><path d="M-66 -3H56" stroke="var(--cu)" stroke-width="4" stroke-linecap="round"/></svg>`;
    const big = (y, k, dur, delay, p) => `<div class="it drift" style="--y:${y - 52 * k};--k:${k};--p:${p};animation-duration:${dur}s;animation-delay:${delay}s"><div class="big">${bigSVG}</div></div>`;
    // a hot-air balloon from the town, drifting far off
    const balloonSVG = `<svg viewBox="-22 -30 44 64"><path d="M-6 17L-4.5 24M6 17L4.5 24" stroke="#b48a74" stroke-width="1.2"/><rect x="-5" y="23" width="10" height="7" rx="1.5" fill="#d2a477" stroke="#b48a74" stroke-width="1.4"/><path d="M0 -28C-24 -28 -24 2 -7 16H7C24 2 24 -28 0 -28Z" fill="#f3b8a2" stroke="#b48a74" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -28C-9 -22 -9 4 -3.5 16H3.5C9 4 9 -22 0 -28Z" fill="#f8dcae"/><path d="M-12 -21Q-16 -10 -10 -1" fill="none" stroke="#fbe2d6" stroke-width="2.4" stroke-linecap="round"/><path d="M-7 16H7" stroke="#b48a74" stroke-width="1.6" stroke-linecap="round"/></svg>`;
    const balloon = (y, k, dur, delay, p) => `<div class="it drift" style="--y:${y - 30 * k};--k:${k};--p:${p};animation-duration:${dur}s;animation-delay:${delay}s"><div class="bob slow"><div class="balloon">${balloonSVG}</div></div></div>`;
    const moonSVG = `<svg viewBox="-20 -20 40 40"><circle r="17" fill="#f3f7f7" stroke="var(--cs)" stroke-width="1.6"/><path d="M4 -16.5A17 17 0 0 1 4 16.5A13 17 0 0 0 4 -16.5Z" fill="#e2ecee"/><circle cx="-6" cy="-4" r="3" fill="#e4edef"/><circle cx="-2" cy="7" r="2" fill="#e4edef"/><circle cx="-9" cy="6" r="1.4" fill="#e4edef"/></svg>`;
    return `<style>
#sky { position: absolute; inset: 0; overflow: hidden; pointer-events: none; --cn: #ffffff; --cu: #e6f2f4; --cf: #f7fbfb; --cs: #b9d3d6; --sp: #8fa7ad; --cb: #dcecf2; --cl: #ffffff; background: #a8d4e8; }
#sky[data-ch="2"] { --cn: #fffaf0; --cu: #fbe9cf; --cf: #fff5e4; --cs: #e3bf98; --sp: #b08b70; --cb: #f6dcb8; --cl: #fffdf6; background: #efc893; }
#sky .big svg { display: block; width: calc(164px * var(--s, 1) * var(--k)); overflow: visible; }
#sky .big { opacity: 0.92; }
#sky .balloon svg { display: block; width: calc(44px * var(--s, 1) * var(--k)); overflow: visible; }
#sky .balloon { opacity: 0.88; }
#sky .bob.slow { animation-duration: 11s; }
#sky .moon { width: calc(40px * var(--s, 1)); opacity: 0.75; }
#sky .moon svg { display: block; width: 100%; }
#sky .it { position: absolute; left: 0; top: calc(var(--oy, 0px) + var(--y) * var(--s, 1) * 1px); will-change: transform; }
#sky .band { position: absolute; left: 0; right: 0; height: calc(var(--bh) * 1px * var(--s, 1) + 1px); top: calc(var(--oy, 0px) + var(--y) * var(--s, 1) * 1px); }
#sky .c2, #sky[data-ch="2"] .c1 { display: none; }
#sky[data-ch="2"] .c2 { display: block; }
#sky .sun { --y: 150; left: auto; right: calc(18px * var(--s, 1)); width: calc(130px * var(--s, 1)); }
#sky[data-ch="2"] .sun { --y: 236; right: calc(60px * var(--s, 1)); }
#sky .sun svg { display: block; width: 100%; overflow: visible; }
#sky .rays { transform-box: view-box; transform-origin: 0 0; animation: sky-spin 60s linear infinite; }
#sky .cloud svg { display: block; width: calc(66px * var(--s, 1) * var(--k)); overflow: visible; }
#sky .bank svg { display: block; width: calc(124px * var(--s, 1) * var(--k)); overflow: visible; }
#sky .bird svg { display: block; width: calc(22px * var(--s, 1) * var(--k)); overflow: visible; }
#sky .speck svg { display: block; width: calc(22px * var(--s, 1) * var(--k)); overflow: visible; }
#sky .drift { animation: sky-drift linear infinite; }
#sky .bob { animation: sky-bob 6.5s ease-in-out infinite alternate; }
#sky .bird { transform-origin: 50% 90%; animation: sky-flap ease-in-out infinite; }
@keyframes sky-spin { to { transform: rotate(36deg); } }
@keyframes sky-drift { from { transform: translateX(calc(-150px * var(--s, 1))); } to { transform: translateX(calc(var(--w, 1000px) + 10px)); } }
@keyframes sky-bob { from { transform: translateY(calc(-7px * var(--s, 1))); } to { transform: translateY(calc(7px * var(--s, 1))); } }
@keyframes sky-flap { 0%, 58% { transform: scaleY(1); } 63% { transform: scaleY(1.7); } 68% { transform: scaleY(0.5); } 73% { transform: scaleY(1.7); } 78% { transform: scaleY(0.5); } 83% { transform: scaleY(1.5); } 89%, 100% { transform: scaleY(1); } }
@media (prefers-reduced-motion: reduce) { #sky * { animation: none !important; } #sky .drift { left: var(--p); } }
</style>
${bands(1)}${bands(2)}
<div class="it sun"><svg viewBox="-65 -65 130 130">${sunSVG()}</svg></div>
${bank(512, 1.1, 900, -300, "4%")}${bank(498, 0.8, 1100, -760, "40%")}${bank(526, 1.3, 800, -520, "66%")}${bank(470, 0.7, 1300, -100, "82%")}
${speck(452, 0.42, 150, -40, "60%")}${speck(440, 0.36, 170, -46, "64%")}${speck(470, 0.4, 160, -110, "30%")}
<div class="it moon c1" style="--y:22;left:40%">${moonSVG}</div>
${big(-40, 1.4, 760, -500, "48%")}${big(78, 1.25, 640, -120, "-6%")}${big(170, 1.0, 560, -380, "62%")}
${balloon(80, 1.15, 900, -560, "70%")}
${cloud(300, 1.1, 240, -70, "8%")}${cloud(236, 0.9, 320, -230, "52%")}
${bird(214, 1.25, 110, -60, 10, "30%")}${bird(226, 1.1, 110, -58.6, 11, "36%")}
${bird(360, 1, 62, -12, 7.5, "22%")}${bird(392, 1, 78, -50, 9, "70%")}${bird(340, 0.8, 70, -31, 8.2, "45%")}`;
  }
  // two stubby stone feet under a head (only seen when a head leaps out of the water to celebrate)
  function feet(ctx, cx, bot, S, kick) {
    const w = S / 2 - Math.round(S * 0.11);
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    for (const d of [-1, 1]) {
      const fx = cx + d * w * 0.5, k = d * kick;
      ctx.save(); ctx.translate(fx, bot - 4); ctx.rotate(k);
      ctx.fillStyle = C.side; ctx.strokeStyle = O; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-7, -4, 14, 12, 3); ctx.fill(); ctx.stroke();                 // a short leg
      ctx.beginPath(); ctx.ellipse(d * 5, 11, 13, 7, 0, 0, Math.PI * 2); ctx.fillStyle = C.face; ctx.fill(); ctx.stroke();   // a round foot, toes out
      ctx.strokeStyle = C.seam; ctx.lineWidth = 1.6; ctx.beginPath();
      for (const t of [0, 5, 10]) { const x = d * (8 + t * 0.4); ctx.moveTo(x, 6 + t * 0.2); ctx.lineTo(x + d * 2, 9 + t * 0.2); }
      ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  // The great rock that hangs over some levels is a giant stone head peering down, its chin the rock's
  // underside (same footprint and physics). Drawn as a normal head scaled up, with its outlines kept a
  // little bolder than the small heads' rather than scaled up with it.
  function giantHead(ctx, piece, mood, jolt) {
    const top = piece.y - piece.h / 2, bot = piece.y + piece.h / 2, k = piece.w / 80;
    const thick = 1.5 / k, g = new Proxy(ctx, {
      get: (t, n) => { const v = t[n]; return typeof v === "function" ? v.bind(t) : v; },
      set: (t, n, v) => { t[n] = n === "lineWidth" ? v * thick : v; return true; }
    });
    // upside down (Jaime): crown towards the tower, chin up out of sight; mirrored so the shade stays on the right
    ctx.save(); ctx.translate(piece.x + jolt, bot); ctx.rotate(Math.PI); ctx.scale(-k, k);   // mirrored so the shade stays on the right, like the small heads
    head(g, 0, 0, 80, (bot - top) / k, mood, false, 0, [10, 10, 0, 0], 3);
    ctx.restore();
  }
  // a little palm on the far island
  function palm(ctx, x, by, h, lean) {
    const tx = x + lean * h * 0.25, ty = by - h;
    ctx.fillStyle = "#c9a274"; ctx.strokeStyle = O; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x - 4, by); ctx.quadraticCurveTo(x + lean * h * 0.1, by - h * 0.5, tx - 3, ty); ctx.lineTo(tx + 3, ty);
    ctx.quadraticCurveTo(x + lean * h * 0.15 + 6, by - h * 0.5, x + 4, by); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#8fc178"; ctx.lineWidth = 2;
    for (const [d, l] of [[-150, 1], [-110, .8], [-60, .85], [-20, 1], [20, .7]]) {
      const r = d * Math.PI / 180, ex = tx + Math.cos(r) * 30 * l, ey = ty + Math.sin(r) * 18 * l + 10 * l;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo((tx + ex) / 2 + Math.sin(r) * 6, (ty + ey) / 2 - 10, ex, ey);
      ctx.quadraticCurveTo((tx + ex) / 2, (ty + ey) / 2, tx, ty + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = COCO.shell; ctx.lineWidth = 1.6;
    for (const dx of [-3, 4]) { ctx.beginPath(); ctx.arc(tx + dx, ty + 5.5, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  }
  function sparkle(ctx, x, y, r) {   // a four-pointed glint
    ctx.beginPath(); ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * .2, y - r * .2, x + r, y); ctx.quadraticCurveTo(x + r * .2, y + r * .2, x, y + r);
    ctx.quadraticCurveTo(x - r * .2, y + r * .2, x - r, y); ctx.quadraticCurveTo(x - r * .2, y - r * .2, x, y - r); ctx.fill();
  }
  const HORIZON = 600;
  // the far scene on the horizon (Mr. Picky): a hazy volcano island with a lazy smoke puff, a lighthouse on its
  // headland with a turning beam, and a sailboat drifting along. Far things get a softer outline, so they sit back.
  const FAR = {
    1: { sea: "#a9dfdc", isle: "#bfd8c5", isle2: "#a9cbb3", rock: "#cbc5bd", line: "#94806f" },
    2: { sea: "#a8d9cd", isle: "#d3cfa9", isle2: "#bcc293", rock: "#d7c6b0", line: "#9c7c62" },
  };
  function volcano(ctx, F, vx, hz, t) {
    const shape = () => {
      ctx.beginPath(); ctx.moveTo(vx - 132, hz + 1);
      ctx.quadraticCurveTo(vx - 96, hz - 15, vx - 62, hz - 22);
      ctx.quadraticCurveTo(vx - 30, hz - 46, vx - 14, hz - 90);
      ctx.quadraticCurveTo(vx - 10, hz - 96, vx - 3, hz - 95); ctx.quadraticCurveTo(vx + 4, hz - 91, vx + 11, hz - 96);
      ctx.quadraticCurveTo(vx + 17, hz - 96, vx + 19, hz - 90);
      ctx.quadraticCurveTo(vx + 40, hz - 46, vx + 80, hz - 24); ctx.quadraticCurveTo(vx + 112, hz - 12, vx + 142, hz + 1); ctx.closePath();
    };
    ctx.fillStyle = F.isle; shape(); ctx.fill();
    ctx.save(); shape(); ctx.clip();
    ctx.fillStyle = F.isle2; ctx.beginPath(); ctx.moveTo(vx - 150, hz + 4);
    for (let x = vx - 150; x <= vx + 160; x += 10) ctx.lineTo(x, hz - 24 + Math.sin(x * 0.09) * 4 - Math.max(0, 40 - Math.abs(x - vx)) * 0.12);
    ctx.lineTo(vx + 160, hz + 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(F.isle, -0.12); ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(vx - 6, hz - 90); ctx.quadraticCurveTo(vx - 14, hz - 62, vx - 26, hz - 38);
    ctx.moveTo(vx + 9, hz - 90); ctx.quadraticCurveTo(vx + 16, hz - 64, vx + 32, hz - 40);
    ctx.moveTo(vx + 2, hz - 88); ctx.lineTo(vx + 2, hz - 70); ctx.stroke();
    ctx.fillStyle = shade(F.isle2, -0.1);   // little far trees along the shore
    for (const [x, r] of [[-104, 5], [-92, 6], [-80, 4.5], [84, 5], [96, 6.5], [110, 5]]) { ctx.beginPath(); ctx.arc(vx + x, hz - 13 - (x > 0 ? (110 - x) * 0.12 : (x + 132) * 0.1), r, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = F.line; ctx.lineWidth = 2; shape(); ctx.stroke();
    ctx.lineWidth = 1.4;   // a lazy smoke puff
    for (let i = 0; i < 3; i++) {
      const ph = t ? (t / 9000 + i / 3) % 1 : 0.15 + i * 0.3, r = 4.5 + ph * 7;
      ctx.globalAlpha = Math.min(1, (1 - ph) * 1.6) * 0.9;
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(vx + 4 + ph * 18 + Math.sin(ph * 6) * 2, hz - 100 - ph * 40, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // far things drawn scaled up keep thin, hazy outlines: lineWidth is scaled back down on the way in
  const thin = (ctx, f) => new Proxy(ctx, {
    get: (o, n) => { const v = o[n]; return typeof v === "function" ? v.bind(o) : v; },
    set: (o, n, v) => { o[n] = n === "lineWidth" ? v * f : v; return true; } });
  // a second, more distant island on the left with a sea stack, behind the palm island
  function farIsle(ctx, F, x0) {
    const hz = HORIZON, a = x0 - 30, fill = shade(F.isle, 0.25);
    ctx.fillStyle = fill; ctx.strokeStyle = F.line; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(a, hz + 1); ctx.quadraticCurveTo(a + 30, hz - 50, a + 75, hz - 58); ctx.quadraticCurveTo(a + 105, hz - 60, a + 125, hz - 40);
    ctx.quadraticCurveTo(a + 150, hz - 52, a + 180, hz - 44); ctx.quadraticCurveTo(a + 215, hz - 30, a + 250, hz + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = shade(fill, -0.1); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(a + 70, hz - 54); ctx.quadraticCurveTo(a + 62, hz - 34, a + 48, hz - 18); ctx.moveTo(a + 165, hz - 44); ctx.quadraticCurveTo(a + 160, hz - 28, a + 150, hz - 14); ctx.stroke();
    const sx = a + 268;   // the sea stack
    ctx.fillStyle = shade(F.rock, 0.12); ctx.strokeStyle = F.line; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(sx - 12, hz + 1); ctx.lineTo(sx - 9, hz - 30); ctx.quadraticCurveTo(sx - 6, hz - 40, sx + 2, hz - 41); ctx.quadraticCurveTo(sx + 9, hz - 40, sx + 9, hz - 28); ctx.lineTo(sx + 13, hz + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shade(F.isle2, 0.1); ctx.beginPath(); ctx.ellipse(sx, hz - 40, 8, 3, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = shade(F.rock, -0.08); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(sx - 4, hz - 32); ctx.lineTo(sx - 6, hz - 14); ctx.moveTo(sx + 4, hz - 22); ctx.lineTo(sx + 6, hz - 6); ctx.stroke();
  }
  function lighthouse(ctx, F, lx, hz, t) {
    ctx.fillStyle = F.rock; ctx.strokeStyle = F.line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx - 28, hz + 1); ctx.quadraticCurveTo(lx - 24, hz - 11, lx - 12, hz - 14); ctx.lineTo(lx + 10, hz - 16);
    ctx.quadraticCurveTo(lx + 25, hz - 11, lx + 30, hz + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = shade(F.rock, -0.15); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(lx - 14, hz - 6); ctx.lineTo(lx - 6, hz - 9); ctx.moveTo(lx + 14, hz - 4); ctx.lineTo(lx + 20, hz - 8); ctx.stroke();
    const by = hz - 13, a = t ? t * 0.0011 : 0.7, c = Math.cos(a), front = Math.sin(a) >= 0, ly = by - 51;
    const beam = () => {
      const len = 100 * Math.abs(c), d = c < 0 ? -1 : 1;
      ctx.fillStyle = CH === 2 ? "rgba(255, 238, 190, 0.55)" : "rgba(255, 246, 196, 0.6)";
      ctx.beginPath(); ctx.moveTo(lx, ly - 2); ctx.lineTo(lx + d * len, ly - 9 - 4 * Math.abs(c)); ctx.lineTo(lx + d * len, ly + 7 + 4 * Math.abs(c)); ctx.lineTo(lx, ly + 2); ctx.closePath(); ctx.fill();
    };
    if (!front) beam();
    ctx.strokeStyle = F.line; ctx.lineWidth = 2;
    const tower = () => { ctx.beginPath(); ctx.moveTo(lx - 8, by); ctx.lineTo(lx - 5.5, by - 44); ctx.lineTo(lx + 5.5, by - 44); ctx.lineTo(lx + 8, by); ctx.closePath(); };
    ctx.fillStyle = "#fbf6ec"; tower(); ctx.fill();
    ctx.save(); tower(); ctx.clip(); ctx.fillStyle = "#e9e0d2"; ctx.fillRect(lx + 2.5, by - 46, 8, 48); ctx.restore();
    tower(); ctx.stroke();
    ctx.fillStyle = "#c98a6a"; ctx.beginPath(); ctx.moveTo(lx - 2.5, by); ctx.lineTo(lx - 2.5, by - 6); ctx.quadraticCurveTo(lx, by - 9, lx + 2.5, by - 6); ctx.lineTo(lx + 2.5, by); ctx.closePath(); ctx.fill();
    ctx.fillStyle = F.line; ctx.beginPath(); ctx.arc(lx, by - 27, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e57c62"; ctx.beginPath(); ctx.rect(lx - 8.5, by - 47.5, 17, 4); ctx.fill(); ctx.stroke();
    const glow = Math.max(0, Math.sin(a));
    ctx.fillStyle = `rgba(255, 238, 170, ${(0.25 + 0.5 * glow).toFixed(2)})`; ctx.beginPath(); ctx.arc(lx, ly, 6 + 5 * glow, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff0a8"; ctx.beginPath(); ctx.rect(lx - 4.5, by - 55.5, 9, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e57c62"; ctx.beginPath(); ctx.moveTo(lx - 7, by - 55.5); ctx.quadraticCurveTo(lx, by - 66, lx + 7, by - 55.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = F.line; ctx.beginPath(); ctx.arc(lx, by - 63, 1.4, 0, Math.PI * 2); ctx.fill();
    if (front) beam();
  }
  function sailboat(ctx, x0, x1, t) {
    const span = x1 - x0 + 220, x = t ? x1 + 110 - ((t * 0.01) % span) : x0 + (x1 - x0) * 0.7, y = HORIZON + 11 + (t ? Math.sin(t * 0.0016) * 1.1 : 0);
    ctx.save(); ctx.translate(x, y); ctx.rotate(t ? Math.sin(t * 0.0012) * 0.035 : 0);
    ctx.strokeStyle = O; ctx.lineWidth = 2;
    ctx.fillStyle = "#fffaf0"; ctx.beginPath(); ctx.moveTo(3, -42); ctx.lineTo(3, -9); ctx.lineTo(18, -9); ctx.quadraticCurveTo(15, -27, 3, -42); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f6e1c0"; ctx.beginPath(); ctx.moveTo(0, -37); ctx.lineTo(0, -9); ctx.lineTo(-15, -9); ctx.quadraticCurveTo(-9, -22, 0, -37); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1.5, -6); ctx.lineTo(1.5, -45); ctx.stroke();
    ctx.fillStyle = "#e57c62"; ctx.beginPath(); ctx.moveTo(1.5, -45); ctx.lineTo(9, -42.5); ctx.lineTo(1.5, -40); ctx.closePath(); ctx.fill(); ctx.lineWidth = 1.4; ctx.stroke();
    ctx.lineWidth = 2; ctx.fillStyle = "#c98d5e";
    ctx.beginPath(); ctx.moveTo(-21, -7); ctx.lineTo(20, -7); ctx.quadraticCurveTo(17, 3, 9, 4); ctx.lineTo(-12, 4); ctx.quadraticCurveTo(-18, 1, -21, -7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#f3e2bd"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-16, -3); ctx.lineTo(15, -3); ctx.stroke();
    ctx.restore();
  }
  // the palm island's extras: little shells on the sand and a beetle climbing the right-hand palm
  function shell(ctx, x, y, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = "#f7c9bd"; ctx.strokeStyle = O; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-4.5, 1.5); ctx.quadraticCurveTo(-5.5, -4, 0, -5.5); ctx.quadraticCurveTo(5.5, -4, 4.5, 1.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-1.6, 1.2); ctx.lineTo(-2, -3.5); ctx.moveTo(1.6, 1.2); ctx.lineTo(2, -3.5); ctx.stroke();
    ctx.restore();
  }
  function beetle(ctx, x, y, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = O; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-1.5, -7); ctx.quadraticCurveTo(-3, -10, -4.5, -10.5); ctx.moveTo(1.5, -7); ctx.quadraticCurveTo(3, -10, 4.5, -10.5); ctx.stroke();
    ctx.fillStyle = "#4a3a33"; ctx.beginPath(); ctx.arc(0, -5.5, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#4c9c8c"; ctx.beginPath(); ctx.ellipse(0, 0.5, 4.6, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 6.4); ctx.stroke();
    ctx.fillStyle = "#bfeee0"; ctx.beginPath(); ctx.ellipse(-2, -1.6, 1, 1.7, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Sunny lagoon: (behind the canvas) banded sky, smiling sun, clouds and gulls; here, a far sea with a horizon,
  // a palm island and twinkling glints; in front, teal water with drifting rows of crests and a turtle that
  // pops up now and then, well to the side of the play area
  function drawScene(ctx, x0, x1, H, water, t, front) {
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (!front) {
      const F = FAR[CH];
      ctx.fillStyle = F.sea; ctx.fillRect(x0 - 10, HORIZON, x1 - x0 + 20, water - HORIZON + 20);
      farIsle(ctx, F, x0);
      const big = (fn, x, k) => { ctx.save(); ctx.translate(x, HORIZON); ctx.scale(k, k); fn(thin(ctx, 1.2 / k), F, 0, 0, t); ctx.restore(); };
      big(volcano, 532, 1.6); big(lighthouse, 456, 1.6);
      const ix = x0 + 85;   // the island, at the left edge
      ctx.fillStyle = C.isle; ctx.strokeStyle = O; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(ix - 75, HORIZON + 1); ctx.quadraticCurveTo(ix - 45, HORIZON - 26, ix, HORIZON - 26); ctx.quadraticCurveTo(ix + 45, HORIZON - 26, ix + 75, HORIZON + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      palm(ctx, ix - 22, HORIZON - 16, 62, -1); palm(ctx, ix + 16, HORIZON - 14, 76, 1);
      ctx.fillStyle = "#f3e2bd"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(ix - 83, HORIZON + 1); ctx.quadraticCurveTo(ix, HORIZON - 9, ix + 83, HORIZON + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      shell(ctx, ix - 50, HORIZON - 2.5, -0.3); shell(ctx, ix + 34, HORIZON - 3, 0.25); shell(ctx, ix + 62, HORIZON - 0.5, 0.5);
      beetle(ctx, ix + 24.5, HORIZON - 52, 0.24);
      ctx.strokeStyle = O; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x0 - 10, HORIZON); ctx.lineTo(x1 + 10, HORIZON); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      [[170, 622, 7, 0], [430, 628, 6, 1.7], [560, 642, 5, 3.1], [40, 640, 5, 4.4]].forEach(([x, y, r, ph]) => {
        const k = t ? 0.55 + 0.45 * Math.sin(t * 0.0021 + ph) : 1;
        if (x > x0 && x < x1) sparkle(ctx, x, y, r * k);
      });
      sailboat(ctx, x0, x1, t);
      ctx.restore(); return;
    }
    const wave = x => water + Math.sin(x * 0.03 + t * 0.002) * 3;
    ctx.fillStyle = C.water;
    ctx.beginPath(); ctx.moveTo(x0, H + 400);
    for (let x = x0; x <= x1 + 20; x += 20) ctx.lineTo(x, wave(x));
    ctx.lineTo(x1 + 20, H + 400); ctx.closePath(); ctx.fill();
    // rows of little crests, each row drifting its own way
    ctx.strokeStyle = C.foam; ctx.lineWidth = 3;
    [[water + 26, 150, 0.006, 0], [water + 50, 120, -0.004, 40], [water + 74, 170, 0.003, 90]].forEach(([y, gap, v, off]) => {
      const sh = ((t * v + off) % gap + gap) % gap;
      for (let x = x0 - gap + sh; x < x1 + gap; x += gap) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 9, y - 7, x + 18, y); ctx.quadraticCurveTo(x + 23, y - 4, x + 28, y - 1); ctx.stroke();
      }
    });
    // the turtle: rises, looks about, sinks again, every 16 seconds (stays up with reduced motion)
    const tx = Math.min(x1 - 70, 560), ty = water + 44, ph = t ? (t % 16000) / 16000 : 0.4;
    const pop = ph < 0.25 ? 0 : ph < 0.3 ? (ph - 0.25) / 0.05 : ph < 0.6 ? 1 : ph < 0.65 ? 1 - (ph - 0.6) / 0.05 : 0;
    if (pop > 0 && tx - 40 > x0) {
      ctx.save(); ctx.beginPath(); ctx.rect(tx - 50, ty - 40, 100, 41); ctx.clip();
      ctx.translate(0, (1 - pop) * 28);
      popTurtle(ctx, tx, ty);
      ctx.restore();
      ctx.strokeStyle = C.foam; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx - 34, ty + 1); ctx.lineTo(tx + 50, ty + 1); ctx.stroke();
    }
    // a couple of glints on the near water
    ctx.fillStyle = "#ffffff";
    [[90, water + 60, 5, 0.8], [470, water + 30, 5, 2.6]].forEach(([x, y, r, p2]) => { if (x > x0 && x < x1) sparkle(ctx, x, y, r * (t ? 0.55 + 0.45 * Math.sin(t * 0.0018 + p2) : 1)); });
    ctx.strokeStyle = O; ctx.lineWidth = 3;
    ctx.beginPath(); for (let x = x0; x <= x1 + 20; x += 20) { x === x0 ? ctx.moveTo(x, wave(x)) : ctx.lineTo(x, wave(x)); } ctx.stroke();
    ctx.restore();
  }
  // the pop-up turtle (Mr. Picky, 2026-12-23): same place, size and greens as before; the shell plates are now in the outline
  // colour, and he has a rounder head with an eye glint, a cheek and a smile
  function popTurtle(ctx, tx, ty) {
    ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = O; ctx.lineWidth = 2.4;
    // neck and head, behind the shell
    ctx.fillStyle = "#b8dc95";
    ctx.beginPath(); ctx.moveTo(tx + 16, ty); ctx.quadraticCurveTo(tx + 22, ty - 10, tx + 27, ty - 12);
    ctx.bezierCurveTo(tx + 29, ty - 22, tx + 46, ty - 22, tx + 47, ty - 11); ctx.bezierCurveTo(tx + 47.6, ty - 3, tx + 38, ty + 1, tx + 30, ty); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = O; ctx.beginPath(); ctx.ellipse(tx + 39.4, ty - 13, 1.9, 2.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(tx + 40.1, ty - 14.2, 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffb0c0"; ctx.beginPath(); ctx.ellipse(tx + 36, ty - 7.4, 3, 1.9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(tx + 41, ty - 6.6); ctx.quadraticCurveTo(tx + 43.4, ty - 4.6, tx + 45.6, ty - 7); ctx.stroke();
    // the shell: one dome, a centre plate and plate lines in the outline colour
    const dome = () => { ctx.beginPath(); ctx.moveTo(tx - 28, ty); ctx.bezierCurveTo(tx - 28, ty - 30, tx + 26, ty - 30, tx + 26, ty); ctx.closePath(); };
    ctx.lineWidth = 2.4; ctx.fillStyle = "#9fcf7c"; dome(); ctx.fill();
    ctx.save(); dome(); ctx.clip();
    ctx.fillStyle = "#c2e3a2"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(tx - 9, ty + 2); ctx.lineTo(tx - 7, ty - 13); ctx.lineTo(tx + 5, ty - 13); ctx.lineTo(tx + 7, ty + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx - 7, ty - 13); ctx.lineTo(tx - 11, ty - 24); ctx.moveTo(tx + 5, ty - 13); ctx.lineTo(tx + 9, ty - 24);
    ctx.moveTo(tx - 8, ty - 6); ctx.lineTo(tx - 28, ty - 8); ctx.moveTo(tx + 6, ty - 6); ctx.lineTo(tx + 26, ty - 8); ctx.stroke();
    ctx.restore();
    ctx.lineWidth = 2.4; dome(); ctx.stroke();
  }
  // ---------- SVG for the tray ----------
  // px: pixels per world unit. The tray passes one shared value for every piece in a level, so the
  // thumbnails keep their true sizes against each other; the svg is then exactly that size.
  // px: pixels per world unit. The tray passes one shared value for every piece in a level, so the
  // thumbnails keep their true sizes against each other; the svg is then exactly that size. The picture
  // inside is the very same textured block the scene draws, painted once on a small canvas and kept.
  const THUMBS = new Map();
  function blockSVG(k, ang, look, size = 56, px = 0) {
    const s = SHAPES[k], pts = outline(k);
    const ext = pts ? Math.max(...pts.map(([x, y]) => Math.hypot(x, y))) : ballsOf(k) ? Math.max(...ballsOf(k).map(([x, y, r]) => Math.hypot(x, y) + r)) : s.r;
    const vb = ext * 2 + 10, sw = px ? 2.2 / px : Math.max(2.4, vb / size * 2.2);
    const e = extent(k, ang), p = sw;
    let bx, by, bw, bh, box;
    if (px) {
      bx = e.minX - p; by = e.minY - p; bw = e.maxX - e.minX + 2 * p; bh = e.maxY - e.minY + 2 * p;
      box = `viewBox="${bx.toFixed(1)} ${by.toFixed(1)} ${bw.toFixed(1)} ${bh.toFixed(1)}" width="${(bw * px).toFixed(1)}" height="${(bh * px).toFixed(1)}"`;
    } else { bx = by = -vb / 2; bw = bh = vb; box = `viewBox="${-vb / 2} ${-vb / 2} ${vb} ${vb}"`; }
    const ppu = (px || size / vb) * 3;   // three canvas pixels per screen pixel: sharp on every phone
    const key = [k, ang.toFixed(3), look.fill, look.dashed ? 1 : 0, look.seed || 0, ppu.toFixed(4), sw.toFixed(3)].join("|");
    let url = THUMBS.get(key);
    if (!url) {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.ceil(bw * ppu)); c.height = Math.max(1, Math.ceil(bh * ppu));
      const g = c.getContext("2d"); g.scale(ppu, ppu); g.translate(-bx, -by);
      drawBlock(g, k, 0, 0, ang, look, 1, sw);
      url = c.toDataURL("image/png"); THUMBS.set(key, url);
      if (THUMBS.size > 240) THUMBS.delete(THUMBS.keys().next().value);
    }
    return `<svg ${box} aria-hidden="true"><image href="${url}" x="${bx.toFixed(2)}" y="${by.toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" preserveAspectRatio="none"/></svg>`;
  }

  // the little ornament on the title plate: two blocks balanced on a pebble
  function mascot() {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><g class="m-bal">
      <ellipse cx="20" cy="34" rx="9" ry="4.4" fill="${C.stone}" stroke="${O}" stroke-width="2"/>
      <g class="m-top"><rect x="5" y="24" width="30" height="6" rx="1.6" fill="${STONE[0]}" stroke="${O}" stroke-width="2"/>
      <rect x="14" y="13" width="12" height="11" rx="1.6" fill="${STONE[2]}" stroke="${O}" stroke-width="2"/>
      <circle cx="17.6" cy="18" r="1.1" fill="${O}"/><circle cx="22.4" cy="18" r="1.1" fill="${O}"/>
      <path d="M18.8 20.2q1.2 1 2.4 0" fill="none" stroke="${O}" stroke-width="1.1" stroke-linecap="round"/></g>
    </g></svg>`;
  }

  return { NAME, TAG, O, C, SHAPES, headsOf, outline, partsOf, ballsOf, extent, blockLook, drawBlock, drawStone, drawFoam, drawScene, skyLayer, setChapter, blockSVG, mascot };
})();
