// Wobble Rock art: every picture is drawn here (canvas for the scene, SVG for the tray), so a new theme
// drops in by replacing this one file. PLACEHOLDER ART: flat fills, the house brown outline, plain wood.
window.ART = (() => {
  "use strict";
  const NAME = "Wobble Rock";                       // the game's display name, used everywhere
  const TAG = "a block balancing game";
  const O = "#7a4e32";
  const WOOD = ["#f2c88e", "#eab878", "#f6d7a4", "#e7bf86"];
  const GRAIN = "#d29e62";
  const ICE = "#d4f0fb", ICE_LINE = "#a9d9ec";
  const C = {
    // a zen garden: sage hills, raked sand, bamboo, a teal pond with a koi living in it
    sky: "#e7f0df", cloud: "#ffffff", hill: "#cfe0c7", hill2: "#b9d2b4", sand: "#f2e7cf", rake: "#e0d1b0",
    bamboo: "#a8cf8e", leaf: "#bfe0a5",
    water: "#9fd6cf", water2: "#bfe6e0", foam: "#e6f6f2",
    stone: "#d9d0c6", stoneDark: "#c6bbae", danger: "#f08a96",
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
  };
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
    if (!pts) return (cache[k] = { pts: null, parts: null });
    const [cx, cy] = centroid(pts), mv = p => p.map(([x, y]) => [x - cx, y - cy]);
    return (cache[k] = { pts: mv(pts), parts: s.parts ? s.parts.map(mv) : null });
  }
  const outline = k => geom(k).pts;
  const partsOf = k => geom(k).parts;
  // the shape's box after turning it by `ang`, around its centre of mass
  function extent(k, ang) {
    const pts = outline(k);
    if (!pts) { const r = SHAPES[k].r; return { minX: -r, maxX: r, minY: -r, maxY: r }; }
    const c = Math.cos(ang), s = Math.sin(ang);
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const [x, y] of pts) { const X = x * c - y * s, Y = x * s + y * c; minX = Math.min(minX, X); maxX = Math.max(maxX, X); minY = Math.min(minY, Y); maxY = Math.max(maxY, Y); }
    return { minX, maxX, minY, maxY };
  }

  // a block's look: wood (one of a few warm tones), ice, vanishing (dotted edge) or the gravity block (lilac, arrows)
  const GRAV = "#d9cdf7", GRAV_LINE = "#b6a5e6";
  function blockLook(b, i) {
    if (b.k === "grav") return { fill: GRAV, line: GRAV_LINE, dashed: false, grav: true };
    return { fill: b.ice ? ICE : WOOD[i % WOOD.length], line: b.ice ? ICE_LINE : GRAIN, dashed: !!b.vanish };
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
  function drawBlock(ctx, k, x, y, ang, look, alpha = 1, lw = 3) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = alpha;
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const s = SHAPES[k], pts = outline(k);
    if (pts) pathPoly(ctx, pts); else { ctx.beginPath(); ctx.arc(0, 0, s.r, 0, Math.PI * 2); }
    ctx.fillStyle = look.fill; ctx.fill();
    // a few drawn grain lines, kept inside the shape
    ctx.save(); ctx.clip();
    ctx.strokeStyle = look.line; ctx.lineWidth = lw * 0.7;
    if (look.grav) { ctx.restore(); arrows(ctx, lw); ctx.save(); }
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

  function drawStone(ctx, piece, lw = 3) {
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

  // the koi from Double Bubble, kept as a picture (img/koi.svg) so it is exactly the same fish
  const KOI = new Image(); KOI.src = "img/koi.svg";
  function ridge(ctx, x0, x1, base, pts, fill) {           // a soft line of hills, pts as [fraction across, height]
    ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x0 - 40, base);
    pts.forEach(([fx, h]) => ctx.lineTo(x0 + (x1 - x0) * fx, base - h));
    ctx.lineTo(x1 + 40, base); ctx.closePath(); ctx.fill();
  }
  function bamboo(ctx, x, top, base) {
    ctx.save(); ctx.strokeStyle = O; ctx.lineWidth = 3; ctx.fillStyle = C.bamboo;
    ctx.beginPath(); ctx.roundRect(x - 9, top, 18, base - top, 6); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2.4; for (let y = top + 70; y < base - 10; y += 70) { ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.stroke(); }
    ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.ellipse(x + 22, top + 40, 22, 7, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // a zen garden: sage hills, bamboo and raked sand behind; a teal pond in front, where the koi lives
  function drawScene(ctx, x0, x1, H, water, t, front) {
    if (!front) {
      ctx.fillStyle = C.sky; ctx.fillRect(x0, -400, x1 - x0, H + 800);
      ridge(ctx, x0, x1, water, [[0, 190], [0.22, 260], [0.45, 180], [0.62, 230], [0.82, 280], [1, 200]], C.hill);
      ridge(ctx, x0, x1, water, [[0, 100], [0.18, 140], [0.4, 80], [0.6, 120], [0.85, 90], [1, 140]], C.hill2);
      ctx.fillStyle = C.sand; ctx.fillRect(x0 - 40, water - 40, x1 - x0 + 80, 44);
      ctx.strokeStyle = C.rake; ctx.lineWidth = 2.5;
      for (let y = water - 32; y < water; y += 8) { ctx.beginPath(); ctx.moveTo(x0 - 40, y); ctx.lineTo(x1 + 40, y); ctx.stroke(); }
      bamboo(ctx, x0 + 26, water - 360, water + 10); bamboo(ctx, x0 + 56, water - 300, water + 10); bamboo(ctx, x1 - 34, water - 330, water + 10);
      return;
    }
    ctx.save();
    ctx.fillStyle = C.water;
    ctx.beginPath(); ctx.moveTo(x0, H + 400);
    for (let x = x0; x <= x1 + 20; x += 20) ctx.lineTo(x, water + Math.sin(x * 0.03 + t * 0.002) * 3);
    ctx.lineTo(x1 + 20, H + 400); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.water2; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const wx = x0 + ((i * 173 + t * 0.01) % (x1 - x0)), wy = water + 40 + (i % 4) * 34;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 12, wy - 6, wx + 24, wy); ctx.stroke();
    }
    koi(ctx, x0, x1, water, t);
    ctx.strokeStyle = O; ctx.lineWidth = 3; ctx.lineJoin = "round";
    ctx.beginPath(); for (let x = x0; x <= x1 + 20; x += 20) { const y = water + Math.sin(x * 0.03 + t * 0.002) * 3; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    ctx.restore();
  }
  // The koi swims a slow loop around the stone, about 40 seconds a lap: nearer (bigger, clearer) one way,
  // further off (smaller, fainter) the other, and it turns by narrowing to a sliver at each end.
  function koi(ctx, x0, x1, water, t) {
    if (!KOI.complete || !KOI.naturalWidth) return;
    const p = t * Math.PI * 2 / 40000, near = Math.sin(p);
    const cx = (x0 + x1) / 2, R = Math.min(250, (x1 - x0) / 2 - 70);
    const x = cx + R * Math.cos(p), y = water + 36 + near * 8 + Math.sin(t * 0.0011) * 2;   // just under the surface, which is all a phone shows
    const dir = Math.max(-1, Math.min(1, -Math.sin(p) * 4));   // +1 swimming right, -1 left; through 0 as it turns
    const s = 0.95 + near * 0.15, w = 92 * s, h = w * 57 / 86;
    ctx.save();
    ctx.globalAlpha = 0.72 + near * 0.18;
    ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.0035) * 0.04);
    ctx.scale(Math.sign(dir || 1) * Math.max(0.12, Math.abs(dir)), 1);
    ctx.drawImage(KOI, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  // ---------- SVG for the tray ----------
  function blockSVG(k, ang, look, size = 56) {
    const s = SHAPES[k], pts = outline(k);
    const ext = pts ? Math.max(...pts.map(([x, y]) => Math.hypot(x, y))) : s.r;
    const vb = ext * 2 + 10, sw = Math.max(2.4, vb / size * 2.2);
    const deg = ang * 180 / Math.PI;
    const shape = pts ? `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}"` : `<circle r="${s.r}"`;
    const mark = look.grav ? `<path d="M-10 18V-16M-17 -9L-10 -16L-3 -9M10 -18V16M3 9L10 16L17 9" fill="none" stroke="${O}" stroke-width="${(sw * 0.9).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>` : "";
    return `<svg viewBox="${-vb / 2} ${-vb / 2} ${vb} ${vb}" aria-hidden="true"><g transform="rotate(${deg.toFixed(1)})">${shape} fill="${look.fill}" stroke="${O}" stroke-width="${sw.toFixed(2)}" stroke-linejoin="round"${look.dashed ? ` stroke-dasharray="${(sw * 2).toFixed(1)} ${(sw * 1.5).toFixed(1)}"` : ""}/>${mark}</g></svg>`;
  }

  // the little ornament on the title plate: two blocks balanced on a pebble
  function mascot() {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><g class="m-bal">
      <ellipse cx="20" cy="34" rx="9" ry="4.4" fill="${C.stone}" stroke="${O}" stroke-width="2"/>
      <g class="m-top"><rect x="5" y="24" width="30" height="6" rx="1.6" fill="${WOOD[0]}" stroke="${O}" stroke-width="2"/>
      <rect x="14" y="13" width="12" height="11" rx="1.6" fill="${WOOD[1]}" stroke="${O}" stroke-width="2"/>
      <circle cx="17.6" cy="18" r="1.1" fill="${O}"/><circle cx="22.4" cy="18" r="1.1" fill="${O}"/>
      <path d="M18.8 20.2q1.2 1 2.4 0" fill="none" stroke="${O}" stroke-width="1.1" stroke-linecap="round"/></g>
    </g></svg>`;
  }

  return { NAME, TAG, O, C, SHAPES, outline, partsOf, extent, blockLook, drawBlock, drawStone, drawScene, blockSVG, mascot };
})();
