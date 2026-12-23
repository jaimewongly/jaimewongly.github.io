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

  // a block's look: stone (one of a few close greys), a whole coconut (the round pieces), ice, vanishing
  // (dotted edge) or the gravity block (lilac, arrows)
  const GRAV = "#d9cdf7", GRAV_LINE = "#b6a5e6";
  const BASALT = "#8d8580", BASALT_LINE = "#a39b95";
  function blockLook(b, i) {
    if (b.k === "grav") return { fill: GRAV, line: GRAV_LINE, dashed: false, grav: true };
    if ((SHAPES[b.k].r || SHAPES[b.k].balls) && !b.ice) return { fill: COCO.shell, line: COCO.fibre, dashed: !!b.vanish, coco: true };
    if (b.heavy) return { fill: BASALT, line: BASALT_LINE, dashed: !!b.vanish, heavy: true };   // dark basalt: three times as heavy
    return { fill: b.ice ? ICE : STONE[i % STONE.length], line: b.ice ? ICE_LINE : FLECK, dashed: !!b.vanish, ice: !!b.ice };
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
  function cocoMarks(ctx, r, lw) {   // a coconut's shine, fibre ticks and three little pores, around (0, 0)
    ctx.strokeStyle = COCO.lite; ctx.lineWidth = lw * 1.4;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.68, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
    ctx.strokeStyle = COCO.fibre; ctx.lineWidth = lw * 0.55; ctx.beginPath();
    for (const [dx, dy] of [[-.5, .2], [.45, .35], [.1, .62], [-.2, -.6], [.6, -.3]]) { ctx.moveTo(dx * r, dy * r); ctx.lineTo(dx * r + r * .15, dy * r + r * .09); }
    ctx.stroke(); ctx.fillStyle = COCO.fibre;
    for (const [dx, dy] of [[-.22, -.05], [.22, -.05], [0, .28]]) { ctx.beginPath(); ctx.arc(dx * r, dy * r, r * .1, 0, Math.PI * 2); ctx.fill(); }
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
      for (const [bx, by, r] of ballsOf(k)) {
        ctx.save(); ctx.translate(bx, by);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = look.fill; ctx.fill();
        if (look.coco) cocoMarks(ctx, r, lw);
        ctx.strokeStyle = O; ctx.lineWidth = lw; if (look.dashed) ctx.setLineDash([lw * 2.2, lw * 1.6]);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      ctx.restore(); return;
    }
    const s = SHAPES[k], pts = outline(k);
    if (pts) pathPoly(ctx, pts); else { ctx.beginPath(); ctx.arc(0, 0, s.r, 0, Math.PI * 2); }
    ctx.fillStyle = look.fill; ctx.fill();
    // a few drawn grain lines, kept inside the shape
    ctx.save(); ctx.clip();
    ctx.strokeStyle = look.line; ctx.lineWidth = lw * 0.7;
    if (look.grav) { ctx.restore(); arrows(ctx, lw); ctx.save(); }
    else if (look.coco) cocoMarks(ctx, s.r, lw);   // a whole coconut; it turns as it rolls
    else if (!look.ice) {   // stone: one soft shine near the top edge and a few flecks
      const e = extent(k, 0), Wd = e.maxX - e.minX, Hd = e.maxY - e.minY;
      ctx.strokeStyle = SHINE; ctx.lineWidth = lw * 1.5; ctx.beginPath();
      if (s.half) { const yb = Math.max(...pts.map(p => p[1])); ctx.arc(0, yb, s.half * 0.74, Math.PI * 1.18, Math.PI * 1.45); }
      else if (Wd >= Hd) { const yy = e.minY + Math.min(9, Hd * 0.25); ctx.moveTo(e.minX + Wd * 0.1, yy); ctx.lineTo(e.minX + Wd * 0.42, yy); }
      else { const xx = e.minX + Math.min(9, Wd * 0.25); ctx.moveTo(xx, e.minY + Hd * 0.12); ctx.lineTo(xx, e.minY + Hd * 0.4); }
      ctx.stroke(); ctx.fillStyle = FLECK;
      for (const [fx, fy, fr] of [[0.68, 0.62, 2.6], [0.3, 0.72, 2], [0.82, 0.35, 1.8]]) { ctx.beginPath(); ctx.arc(e.minX + Wd * fx, e.minY + Hd * fy, fr, 0, Math.PI * 2); ctx.fill(); }
      if (s.carved) totemFace(ctx, e.minX + 6, e.minY, lw / 2.4);
    }
    else if (!pts) { ctx.beginPath(); ctx.arc(0, 0, s.r * 0.55, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, s.r * 0.2, 0, Math.PI * 2); ctx.stroke(); }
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
    ctx.restore();
    ctx.strokeStyle = O; ctx.lineWidth = lw;
    if (look.dashed) ctx.setLineDash([lw * 2.2, lw * 1.6]);
    if (pts) pathPoly(ctx, pts); else { ctx.beginPath(); ctx.arc(0, 0, s.r, 0, Math.PI * 2); }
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
        head(ctx, h.cx + jolt, top, h.S, bot, mood, false);   // (the moss cap is kept but off: under the pieces it read as a smudge)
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
  function head(ctx, cx, top, S, bot, mood, moss, ft = top, radii = [6, 6, 0, 0]) {
    const e = Math.round(S * 0.11), w = S / 2 - e, B = ft + 20, oops = mood === "oops", t = mood === "worried" ? 3 : 0, sh = mood === "happy" ? 7 : oops ? 13 : 10;
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    for (const d of [-1, 1]) {   // long ears
      ctx.beginPath(); ctx.roundRect(d < 0 ? cx - w - e : cx + w, ft + 24, e, 44, d < 0 ? [3, 0, 0, 6] : [0, 3, 6, 0]);
      ctx.fillStyle = C.side; ctx.fill(); ctx.strokeStyle = O; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.strokeStyle = C.seam; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(cx + d * (w + e / 2), ft + 32); ctx.lineTo(cx + d * (w + e / 2), ft + 58); ctx.stroke();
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
    const nl = 36, tw = Math.max(3, w * 0.1), bw = Math.max(8, w * 0.27), M = B + nl + 14, mw = w * 0.42;
    ctx.restore();
    ctx.strokeStyle = O; ctx.lineWidth = 3.4;                                                 // one brow line
    if (oops) { ctx.beginPath(); ctx.moveTo(cx - w - 1, B - 3); ctx.quadraticCurveTo(cx, B - 13, cx + w + 1, B - 3); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(cx - w - 1, B); ctx.lineTo(cx, B - t); ctx.lineTo(cx + w + 1, B); ctx.stroke(); }
    ctx.beginPath();                                                                          // a long straight nose
    ctx.moveTo(cx - tw, B + 1); ctx.lineTo(cx + tw, B + 1); ctx.lineTo(cx + bw - 3, B + nl - 4);
    ctx.quadraticCurveTo(cx + bw + 3, B + nl, cx + bw - 2, B + nl + 4); ctx.lineTo(cx - bw + 2, B + nl + 4);
    ctx.quadraticCurveTo(cx - bw - 3, B + nl, cx - bw + 3, B + nl - 4); ctx.closePath();
    ctx.fillStyle = C.lite; ctx.fill(); ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = C.seam; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(cx - bw + 3, B + nl + 2); ctx.quadraticCurveTo(cx - bw + 6, B + nl - 1, cx - bw + 9, B + nl + 2);
    ctx.moveTo(cx + bw - 9, B + nl + 2); ctx.quadraticCurveTo(cx + bw - 6, B + nl - 1, cx + bw - 3, B + nl + 2); ctx.stroke();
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
  // The sky behind the canvas: the sun, drifting clouds and gliding birds, as plain SVG moved only by CSS
  // transforms, so the browser animates them smoothly on its own (no stepping when the game is busy).
  // The game sets --s (pixels per world unit), --oy (where world y = 0 is, in px) and --w (the stage width).
  // flat colour bands that warm toward the horizon (a sunny afternoon), one step at a time: no gradients
  const SKY_BANDS = [[330, "#e3f3f1"], [400, "#ebf4e6"], [455, "#f4f1db"], [505, "#faebcf"], [550, "#fde4c1"]];
  function sunSVG() {   // the house sun (Noon & Moon's shape and face); the rays turn very slowly
    return `<g class="rays"><path d="M-10.21 -28.86L-3.73 -53.13Q0 -60 3.73 -53.13L10.21 -28.86ZM13.19 -27.63L34.94 -40.21Q42.43 -42.43 40.21 -34.94L27.63 -13.19ZM28.86 -10.21L53.13 -3.73Q60 0 53.13 3.73L28.86 10.21ZM27.63 13.19L40.21 34.94Q42.43 42.43 34.94 40.21L13.19 27.63ZM10.21 28.86L3.73 53.13Q0 60 -3.73 53.13L-10.21 28.86ZM-13.19 27.63L-34.94 40.21Q-42.43 42.43 -40.21 34.94L-27.63 13.19ZM-28.86 10.21L-53.13 3.73Q-60 0 -53.13 -3.73L-28.86 -10.21ZM-27.63 -13.19L-40.21 -34.94Q-42.43 -42.43 -34.94 -40.21L-13.19 -27.63Z" fill="#ffa94d" stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></g><circle cx="0" cy="0" r="36.73" fill="#ffd45e" stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><g transform="translate(-61.22 -61.22) scale(3.06)"><ellipse cx="13.4" cy="23" rx="2.3" ry="1.5" fill="#ffb0c0"/><ellipse cx="26.6" cy="23" rx="2.3" ry="1.5" fill="#ffb0c0"/><ellipse cx="16.3" cy="19.34" rx="1.38" ry="2.68" fill="${O}"/><ellipse cx="23.7" cy="19.34" rx="1.38" ry="2.68" fill="${O}"/><path d="M18 22.8Q20 25 22 22.8" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  function skyLayer() {
    const cloudSVG = `<svg viewBox="-33 -30 66 32"><path d="M-30 0Q-30 -14 -14 -13Q-6 -28 10 -20Q30 -20 30 0Z" fill="${C.cloud}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
    const birdSVG = `<svg viewBox="-11 -7 22 9"><g class="wing"><path d="M-10 -2.6Q-5.4 -6.4 -1.2 -1.2Q0 0.4 1.2 -1.2Q5.4 -6.4 10 -2.6" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-0.4" r="1.7" fill="${O}"/></g></svg>`;
    const cloud = (y, k, dur, delay, p) => `<div class="it drift" style="--y:${y - 30 * k};--k:${k};--p:${p};animation-duration:${dur}s;animation-delay:${delay}s"><div class="cloud">${cloudSVG}</div></div>`;
    const bird = (y, k, dur, delay, flap, p) => `<div class="it drift" style="--y:${y - 6 * k};--k:${k};--p:${p};animation-duration:${dur}s;animation-delay:${delay}s"><div class="bob" style="animation-delay:${delay / 7}s"><div class="bird" style="animation-duration:${flap}s;animation-delay:${delay / 3}s">${birdSVG}</div></div></div>`;
    return `<style>
#sky { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
#sky .it { position: absolute; left: 0; top: calc(var(--oy, 0px) + var(--y) * var(--s, 1) * 1px); will-change: transform; }
#sky .band { position: absolute; left: 0; right: 0; height: calc(400px * var(--s, 1)); top: calc(var(--oy, 0px) + var(--y) * var(--s, 1) * 1px); }
#sky .sun { left: auto; right: calc(18px * var(--s, 1)); width: calc(130px * var(--s, 1)); }
#sky .sun svg { display: block; width: 100%; overflow: visible; }
#sky .rays { transform-box: view-box; transform-origin: 0 0; animation: sky-spin 60s linear infinite; }
#sky .cloud svg { display: block; width: calc(66px * var(--s, 1) * var(--k)); overflow: visible; }
#sky .bird svg { display: block; width: calc(22px * var(--s, 1) * var(--k)); overflow: visible; }
#sky .drift { animation: sky-drift linear infinite; }
#sky .bob { animation: sky-bob 6.5s ease-in-out infinite alternate; }
#sky .bird { transform-origin: 50% 90%; animation: sky-flap ease-in-out infinite; }
@keyframes sky-spin { to { transform: rotate(36deg); } }
@keyframes sky-drift { from { transform: translateX(calc(-80px * var(--s, 1))); } to { transform: translateX(calc(var(--w, 1000px) + 10px)); } }
@keyframes sky-bob { from { transform: translateY(calc(-7px * var(--s, 1))); } to { transform: translateY(calc(7px * var(--s, 1))); } }
@keyframes sky-flap { 0%, 58% { transform: scaleY(1); } 63% { transform: scaleY(1.7); } 68% { transform: scaleY(0.5); } 73% { transform: scaleY(1.7); } 78% { transform: scaleY(0.5); } 83% { transform: scaleY(1.5); } 89%, 100% { transform: scaleY(1); } }
@media (prefers-reduced-motion: reduce) { #sky * { animation: none !important; } #sky .drift { left: var(--p); } }
</style>
${SKY_BANDS.map(([y, c]) => `<div class="band" style="--y:${y};background:${c}"></div>`).join("")}
<div class="it sun" style="--y:150"><svg viewBox="-65 -65 130 130">${sunSVG()}</svg></div>
${cloud(300, 1.1, 240, -70, "8%")}${cloud(236, 0.9, 320, -230, "52%")}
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
    head(g, 0, 0, 80, (bot - top) / k, mood, false, 0, [10, 10, 0, 0]);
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
  // Sunny lagoon: (behind the canvas) banded sky, smiling sun, clouds and gulls; here, a far sea with a horizon,
  // a palm island and twinkling glints; in front, teal water with drifting rows of crests and a turtle that
  // pops up now and then, well to the side of the play area
  function drawScene(ctx, x0, x1, H, water, t, front) {
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (!front) {
      ctx.fillStyle = C.water2; ctx.fillRect(x0 - 10, HORIZON, x1 - x0 + 20, water - HORIZON + 20);
      const ix = x0 + 85;   // the island, at the left edge
      ctx.fillStyle = C.isle; ctx.strokeStyle = O; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(ix - 75, HORIZON + 1); ctx.quadraticCurveTo(ix - 45, HORIZON - 26, ix, HORIZON - 26); ctx.quadraticCurveTo(ix + 45, HORIZON - 26, ix + 75, HORIZON + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      palm(ctx, ix - 22, HORIZON - 16, 62, -1); palm(ctx, ix + 16, HORIZON - 14, 76, 1);
      ctx.fillStyle = "#f3e2bd"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(ix - 83, HORIZON + 1); ctx.quadraticCurveTo(ix, HORIZON - 9, ix + 83, HORIZON + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = O; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x0 - 10, HORIZON); ctx.lineTo(x1 + 10, HORIZON); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      [[170, 622, 7, 0], [430, 628, 6, 1.7], [560, 642, 5, 3.1], [40, 640, 5, 4.4]].forEach(([x, y, r, ph]) => {
        const k = t ? 0.55 + 0.45 * Math.sin(t * 0.0021 + ph) : 1;
        if (x > x0 && x < x1) sparkle(ctx, x, y, r * k);
      });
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
  function blockSVG(k, ang, look, size = 56, px = 0) {
    const s = SHAPES[k], pts = outline(k);
    const ext = pts ? Math.max(...pts.map(([x, y]) => Math.hypot(x, y))) : ballsOf(k) ? Math.max(...ballsOf(k).map(([x, y, r]) => Math.hypot(x, y) + r)) : s.r;
    const vb = ext * 2 + 10, sw = px ? 2.2 / px : Math.max(2.4, vb / size * 2.2);
    const deg = ang * 180 / Math.PI;
    const e = extent(k, ang), p = sw;
    const box = px ? `viewBox="${(e.minX - p).toFixed(1)} ${(e.minY - p).toFixed(1)} ${(e.maxX - e.minX + 2 * p).toFixed(1)} ${(e.maxY - e.minY + 2 * p).toFixed(1)}" width="${((e.maxX - e.minX + 2 * p) * px).toFixed(1)}" height="${((e.maxY - e.minY + 2 * p) * px).toFixed(1)}"`
      : `viewBox="${-vb / 2} ${-vb / 2} ${vb} ${vb}"`;
    if (ballsOf(k)) {
      const balls = ballsOf(k).map(([bx, by, r]) => `<circle cx="${bx}" cy="${by}" r="${r}" fill="${look.fill}" stroke="${O}" stroke-width="${sw.toFixed(2)}"/>` + [[-.22, -.05], [.22, -.05], [0, .28]].map(([dx, dy]) => `<circle cx="${(bx + dx * r).toFixed(1)}" cy="${(by + dy * r).toFixed(1)}" r="${(r * .1).toFixed(1)}" fill="${COCO.fibre}"/>`).join("")).join("");
      return `<svg ${box} aria-hidden="true"><g transform="rotate(${deg.toFixed(1)})">${balls}</g></svg>`;
    }
    const shape = pts ? `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}"` : `<circle r="${s.r}"`;
    let mark = look.grav ? `<path d="M-10 18V-16M-17 -9L-10 -16L-3 -9M10 -18V16M3 9L10 16L17 9" fill="none" stroke="${O}" stroke-width="${(sw * 0.9).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>` : "";
    if (look.coco) { const r = s.r; mark = `<path d="M${(-r * .62).toFixed(1)} ${(-r * .2).toFixed(1)}a${r * .68} ${r * .68} 0 0 1 ${(r * .42).toFixed(1)} ${(-r * .45).toFixed(1)}" fill="none" stroke="${COCO.lite}" stroke-width="${(sw * 1.4).toFixed(2)}" stroke-linecap="round"/>` + [[-.22, -.05], [.22, -.05], [0, .28]].map(([dx, dy]) => `<circle cx="${(dx * r).toFixed(1)}" cy="${(dy * r).toFixed(1)}" r="${(r * .1).toFixed(1)}" fill="${COCO.fibre}"/>`).join(""); }
    else if (pts && !look.grav && !look.ice) { const e = extent(k, 0), Wd = e.maxX - e.minX, Hd = e.maxY - e.minY; mark = [[0.68, 0.62, 3.2], [0.3, 0.72, 2.6]].map(([fx, fy, fr]) => `<circle cx="${(e.minX + Wd * fx).toFixed(1)}" cy="${(e.minY + Hd * fy).toFixed(1)}" r="${fr}" fill="${FLECK}"/>`).join(""); }
    return `<svg ${box} aria-hidden="true"><g transform="rotate(${deg.toFixed(1)})">${shape} fill="${look.fill}" stroke="${O}" stroke-width="${sw.toFixed(2)}" stroke-linejoin="round"${look.dashed ? ` stroke-dasharray="${(sw * 2).toFixed(1)} ${(sw * 1.5).toFixed(1)}"` : ""}/>${mark}</g></svg>`;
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

  return { NAME, TAG, O, C, SHAPES, headsOf, outline, partsOf, ballsOf, extent, blockLook, drawBlock, drawStone, drawFoam, drawScene, skyLayer, blockSVG, mascot };
})();
