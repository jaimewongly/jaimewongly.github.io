// Toot Toot Rally: the world of Hoodoo Badlands (js/track-hoodoo.js), a fossil playground in Drumheller-style badlands.
// Its colours: real badlands, cream, putty-grey and ochre bands with thin coal seams on rounded hills, grey clay, sage,
// a blue river and fresh green cottonwoods under a pale prairie sky (no mesas, cacti, saloons or sun disc: it must
// feel nothing like Tumbleweed Gulch). Flat fills, the house brown outline #7a4e32, no gradients, glow or shadowBlur.
// THE HERO: THE BRACHIOSAURUS you drive up: the road IS his bones (each vertebra a pale slab pinched in the middle, its
// knobbly joint bumps for kerbs), his legs stand on the valley floor, his ribs curve down past the edges, his hip and
// shoulder blades stand up beside you, and at the top of his neck his head sits as it should (Jaime 2026-12-27: "we
// seem to have a problem with putting heads on backwards and weird angles"): seen from behind as you climb, the skull
// is wider than the neck and joins it straight on, the eye sockets look out either side, the cheeks and jaws flare
// below, and the domed crest is the top of his head against the sky: the kicker you fly off. His snout points on
// ahead, nose down, his chin on the top of the landing hill.
// THE T. REX RIBCAGE TUNNEL: he lies belly-down in the clay, ten pairs of ribs arching over the road with his spine
// along the top, in at his hips and out past his neck to his skull, half-buried by the exit.
// Hoodoo Digs' own drawings (../hoodoo-digs/js/art.js, FOSSIL_ART, SVG) are drawn straight onto canvas here (svgDraw,
// a little SVG reader for the plain shapes that art uses): the hoodoos, the Triceratops and T. rex skulls, the
// Dinosaur Trail's skeletons, the finds in the cliff face and the Brachio across the valley.
window.BADLANDS = (() => {
  "use strict";
  const A = window.ART, O = A.O, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const BONE = "#f5e7c8", BONE2 = "#e6cfa3", BONED = "#d2b582", HOLE = "#b88a64", HOLED = "#94664a",
    CREAM = "#f7ecd6", CLAY = "#efe3cc", CLAY2 = "#e4d4b6", CLAYD = "#d8c49f", GREY = "#cfc5bc", GREYD = "#b9ada4", PUTTY = "#ddd3c6",
    OCHRE = "#e8c08c", OCHRED = "#d9a46f", RUST = "#d98f6a", COAL = "#6f5b52", COALL = "#8a7468",
    SAGE = "#a9ba80", SAGED = "#8aa062", SAGEL = "#c3cf9c", LEAF = "#9cc370", LEAFD = "#7fa956", LEAFL = "#b9d78c", BARK = "#9a8070", BARKD = "#7d6658",
    RIVER = "#8fc6f0", RIVER2 = "#86bfe9", RIVERL = "#d8ecfb", SKY0 = "#c2e4f1", SKY1 = "#cfeaf3", SKY2 = "#dcf0f2", SKY3 = "#e8f4ee",
    CANVAS = "#f3ead8", CANVASD = "#ddd0b4", WOOD = "#c99560", WOODD = "#9c6c42", WOODL = "#e0b47a", GOLD = "#ffd45e", GOLDM = "#f6b93f", GOLDD = "#e39a2e",
    YEL = "#f6c94e", YELD = "#d9a630", PLASTER = "#f4f0e6", PLASTERD = "#ddd6c6", RED = "#e8735a", TEAL = "#7cc9c0", PAINT = "#fffaf3";
  const HOO = ["#efc28d", "#e3a473", "#f7dcb6", "#8f6a52"];   // Hoodoo Digs' own hoodoo colours
  const HEAD = "D";   // (the old bone-road head code below still reads this; it is no longer drawn)
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const bake = (w, h, fn, res) => A.bake(w, h, fn, res || 2);
  const CAMD = 1 / Math.tan(50 * Math.PI / 180);   // the game's camera depth (fov 100)
  const FONT = "Fredoka, Nunito, system-ui, sans-serif";
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px ${FONT}`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  const foot = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(90,60,40,.16)"; g.fill(); };

  // ---------- svgDraw: Hoodoo Digs' SVG drawings, straight onto a canvas (paths, circles, ellipses, rects, groups,
  // transforms, clip paths; its bone-texture masks and patterns are left out) ----------
  const NUM = /-?[\d.]+(?:e-?\d+)?/g;
  const nums = (s) => (s ? (s.match(NUM) || []).map(Number) : []);
  function applyTransform(g, tr) {
    if (!tr) return;
    const re = /(\w+)\s*\(([^)]*)\)/g; let m;
    while ((m = re.exec(tr))) {
      const v = nums(m[2]);
      if (m[1] === "translate") g.translate(v[0] || 0, v[1] || 0);
      else if (m[1] === "scale") g.scale(v[0], v[1] == null ? v[0] : v[1]);
      else if (m[1] === "rotate") { const a = (v[0] || 0) * Math.PI / 180; if (v.length >= 3) { g.translate(v[1], v[2]); g.rotate(a); g.translate(-v[1], -v[2]); } else g.rotate(a); }
      else if (m[1] === "matrix") g.transform(v[0], v[1], v[2], v[3], v[4], v[5]);
    }
  }
  function shapePath(el) {
    const t = el.tagName, n = (a) => parseFloat(el.getAttribute(a)) || 0;
    if (t === "path") return new Path2D(el.getAttribute("d") || "");
    const p = new Path2D();
    if (t === "circle") p.arc(n("cx"), n("cy"), Math.max(0, n("r")), 0, Math.PI * 2);
    else if (t === "ellipse") p.ellipse(n("cx"), n("cy"), Math.max(0, n("rx")), Math.max(0, n("ry")), 0, 0, Math.PI * 2);
    else if (t === "rect") { const rx = n("rx") || n("ry"); if (rx && p.roundRect) p.roundRect(n("x"), n("y"), n("width"), n("height"), rx); else p.rect(n("x"), n("y"), n("width"), n("height")); }
    else if (t === "polygon" || t === "polyline") { const v = nums(el.getAttribute("points")); for (let i = 0; i + 1 < v.length; i += 2) (i ? p.lineTo(v[i], v[i + 1]) : p.moveTo(v[i], v[i + 1])); if (t === "polygon") p.closePath(); }
    else if (t === "line") { p.moveTo(n("x1"), n("y1")); p.lineTo(n("x2"), n("y2")); }
    else return null;
    return p;
  }
  function svgNode(g, el, st, clips) {
    const t = el.tagName;
    if (t === "defs" || t === "clipPath" || t === "mask" || t === "pattern" || t === "title" || t === "text" || t === "style") return;
    if (el.getAttribute("mask")) return;   // the bone texture overlay (a mask and a pattern): left out
    const s = Object.assign({}, st);
    for (const a of ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "fill-rule", "stroke-dasharray"]) { const v = el.getAttribute(a); if (v != null) s[a] = v; }
    const op = el.getAttribute("opacity"), fo = el.getAttribute("fill-opacity");
    g.save();
    if (op != null) g.globalAlpha *= parseFloat(op);
    if (t === "svg" && el !== st.root) {
      const vb = nums(el.getAttribute("viewBox")), x = parseFloat(el.getAttribute("x")) || 0, y = parseFloat(el.getAttribute("y")) || 0;
      const w = parseFloat(el.getAttribute("width")), h = parseFloat(el.getAttribute("height"));
      g.translate(x, y); if (vb.length === 4 && w && h) { g.scale(w / vb[2], h / vb[3]); g.translate(-vb[0], -vb[1]); }
    }
    applyTransform(g, el.getAttribute("transform"));
    const cp = el.getAttribute("clip-path");
    if (cp) { const id = (cp.match(/#([^)]+)/) || [])[1], c = id && clips[id]; if (c) g.clip(c); }
    const p = shapePath(el);
    if (p) {
      const f = s.fill == null ? "#000" : s.fill;
      if (f !== "none" && f.indexOf("url(") < 0) { const a0 = g.globalAlpha; if (fo != null) g.globalAlpha *= parseFloat(fo); g.fillStyle = f; g.fill(p, s["fill-rule"] === "evenodd" ? "evenodd" : "nonzero"); g.globalAlpha = a0; }
      if (s.stroke && s.stroke !== "none" && s.stroke.indexOf("url(") < 0) {
        g.strokeStyle = s.stroke; g.lineWidth = parseFloat(s["stroke-width"] || 1); g.lineCap = s["stroke-linecap"] || "butt"; g.lineJoin = s["stroke-linejoin"] || "miter";
        g.setLineDash(s["stroke-dasharray"] && s["stroke-dasharray"] !== "none" ? nums(s["stroke-dasharray"]) : []); g.stroke(p);
      }
    }
    for (const ch of el.children) svgNode(g, ch, s, clips);
    g.restore();
  }
  // draw an SVG string into g so that its viewBox (or box) fills x, y, w, h
  function svgDraw(g, svg, x, y, w, h, box) {
    let doc; try { doc = new DOMParser().parseFromString(svg, "image/svg+xml"); } catch (e) { return false; }
    const root = doc.documentElement; if (!root || root.tagName !== "svg") return false;
    const vb = box || nums(root.getAttribute("viewBox")); if (vb.length !== 4) return false;
    const clips = {};
    for (const c of root.querySelectorAll("clipPath")) { const p = new Path2D(); for (const ch of c.children) { const q = shapePath(ch); if (q) p.addPath(q); } clips[c.getAttribute("id")] = p; }
    g.save(); g.translate(x, y); g.scale(w / vb[2], h / vb[3]); g.translate(-vb[0], -vb[1]);
    svgNode(g, root, { root }, clips);
    g.restore(); g.setLineDash([]);
    return true;
  }
  const FA = () => window.FOSSIL_ART;
  const wrapSvg = (vb, inner) => `<svg viewBox="${vb.join(" ")}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  // ---------- little drawing helpers (bake-time only) ----------
  const lrng = (s) => () => ((s = (s * 9301 + 49297) % 233280) / 233280);   // a local seeded random (leaves the world's seed alone)
  // a long bone: a shaft with two round knobs at each end, one outline round the lot, a darker tone down one side
  function longBone(g, x1, y1, x2, y2, w, fill, shade) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const r = w * 0.42, off = w * 0.3, lw = Math.max(3, w * 0.16), knobs = [];
    for (const [x, y, s] of [[x1, y1, -1], [x2, y2, 1]]) for (const q of [-1, 1]) knobs.push([x + nx * off * q + ux * s * r * 0.3, y + ny * off * q + uy * s * r * 0.3]);
    g.lineCap = "round";
    const pass = (col, grow) => {
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = col; g.lineWidth = w * 0.8 + grow * 2; g.stroke();
      g.beginPath(); for (const [x, y] of knobs) { g.moveTo(x + r + grow, y); g.arc(x, y, r + grow, 0, Math.PI * 2); } g.fillStyle = col; g.fill();
    };
    pass(O, lw); pass(fill || BONE, 0);
    g.beginPath(); g.moveTo(x1 + ux * r - nx * w * 0.2, y1 + uy * r - ny * w * 0.2); g.lineTo(x2 - ux * r - nx * w * 0.2, y2 - uy * r - ny * w * 0.2);
    g.strokeStyle = shade || BONE2; g.lineWidth = w * 0.24; g.stroke();
    for (const k of [0, 2]) { const [x, y] = knobs[k]; circ(g, x - nx * r * 0.3, y - ny * r * 0.3, r * 0.5); g.fillStyle = shade || BONE2; g.fill(); }
  }
  function tag(g, x, by, s, txt) {   // a little numbered find tag on a peg
    rr(g, x - 3 * s, by - 44 * s, 6 * s, 44 * s, 3 * s); fs(g, WOODL, 2.5 * s);
    rr(g, x + 1 * s, by - 52 * s, 34 * s, 22 * s, 5 * s); fs(g, PAINT, 3 * s);
    words(g, txt, x + 18 * s, by - 41 * s, 26 * s, 15 * s, "#c0703f");
  }
  function brush(g, x, y, ang, s) {   // a dig brush lying on its side: a wooden handle, a tin band, soft bristles
    g.save(); g.translate(x, y); g.rotate(ang); g.lineJoin = "round";
    rr(g, -40 * s, -5 * s, 48 * s, 10 * s, 5 * s); fs(g, WOOD, 3 * s);
    rr(g, 4 * s, -8 * s, 11 * s, 16 * s, 3 * s); fs(g, GREY, 3 * s);
    g.beginPath(); g.moveTo(15 * s, -9 * s); g.lineTo(32 * s, -11 * s); g.quadraticCurveTo(40 * s, 0, 32 * s, 11 * s); g.lineTo(15 * s, 9 * s); g.closePath(); fs(g, "#d6a26a", 3 * s);
    g.restore();
  }
  function trowel(g, x, y, ang, s) {   // a pointing trowel lying flat: a red handle, a rounded steel blade
    g.save(); g.translate(x, y); g.rotate(ang); g.lineJoin = "round";
    rr(g, -44 * s, -5 * s, 30 * s, 10 * s, 5 * s); fs(g, RED, 3 * s);
    rr(g, -16 * s, -3 * s, 12 * s, 6 * s, 2 * s); fs(g, GREYD, 2.5 * s);
    g.beginPath(); g.moveTo(-6 * s, -12 * s); g.quadraticCurveTo(26 * s, -12 * s, 36 * s, 0); g.quadraticCurveTo(26 * s, 12 * s, -6 * s, 12 * s); g.quadraticCurveTo(-10 * s, 0, -6 * s, -12 * s); g.closePath(); fs(g, GREY, 3 * s);
    g.beginPath(); g.moveTo(0, 2 * s); g.lineTo(22 * s, 2 * s); g.strokeStyle = GREYD; g.lineWidth = 3.5 * s; g.lineCap = "round"; g.stroke();
    g.restore();
  }
  function lance(g, x, y, ang, len, wid) {   // a pointed leaf from (x, y) along ang, wid wide (adds to the current path)
    const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
    g.moveTo(x, y);
    g.quadraticCurveTo(x + c * len * 0.45 + nx * wid, y + s * len * 0.45 + ny * wid, x + c * len, y + s * len);
    g.quadraticCurveTo(x + c * len * 0.45 - nx * wid, y + s * len * 0.45 - ny * wid, x, y);
  }
  function leafLobe(g, cx, cy, rx, ry, n, rot) {   // a leafy mass: an oval edged with pointed leaf tips (not a circle blob)
    const st = Math.PI * 2 / n, P = (a, k) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
    g.beginPath(); g.moveTo(...P(rot, 1));
    for (let i = 0; i < n; i++) { const a = rot + i * st; g.quadraticCurveTo(...P(a + st * 0.22, 1.12), ...P(a + st * 0.62, 1.15)); g.quadraticCurveTo(...P(a + st * 0.86, 1.05), ...P(a + st, 1)); }
    g.closePath();
  }
  // a banded badlands rock (the hoodoos' cream, orange and tan layers) with a flat top facet and a shady right side
  function stratRock(g, x, by, hw, h, lw) {
    const path = () => { g.beginPath(); g.moveTo(x - hw, by); g.quadraticCurveTo(x - hw - 2, by - h * 0.7, x - hw * 0.55, by - h); g.lineTo(x + hw * 0.4, by - h + h * 0.05); g.quadraticCurveTo(x + hw + 2, by - h * 0.6, x + hw, by); g.closePath(); };
    path(); g.fillStyle = CREAM; g.fill(); g.save(); path(); g.clip();
    bandsOn(g, x - hw - 4, by - h, hw * 2 + 8, h, [[0.24, 0.4, OCHRE], [0.4, 0.5, CREAM], [0.5, 0.66, "#e3a473"], [0.66, 0.78, PUTTY], [0.78, 1, OCHRED]]);
    g.beginPath(); g.moveTo(x - hw * 0.55, by - h); g.lineTo(x + hw * 0.4, by - h + h * 0.05); g.lineTo(x + hw * 0.5, by - h * 0.8); g.lineTo(x - hw * 0.72, by - h * 0.82); g.closePath(); g.fillStyle = "#fbf1dd"; g.fill();
    g.fillStyle = "rgba(122,78,50,.12)"; g.fillRect(x + hw * 0.45, by - h, hw, h);
    g.restore(); path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  // a fossil fern frond: a curving stem, paired pointed leaflets smaller toward its curled tip; on a stone slab, or a
  // faint imprint in the rock (slab false)
  function fernPrint(g, cx, cy, s, slab, ang) {
    g.save(); g.translate(cx, cy); if (ang) g.rotate(ang); g.lineJoin = "round"; g.lineCap = "round";
    const lw = Math.max(2.5, s * 0.016);
    if (slab) {
      const sl = () => { g.beginPath(); g.moveTo(-s * 0.3, -s * 0.42); g.quadraticCurveTo(s * 0.1, -s * 0.5, s * 0.36, -s * 0.36); g.quadraticCurveTo(s * 0.46, 0, s * 0.34, s * 0.36); g.quadraticCurveTo(0, s * 0.48, -s * 0.34, s * 0.38); g.quadraticCurveTo(-s * 0.46, 0, -s * 0.3, -s * 0.42); g.closePath(); };
      sl(); g.fillStyle = "#d3c4a9"; g.fill(); g.save(); sl(); g.clip(); g.beginPath(); g.ellipse(s * 0.12, s * 0.3, s * 0.5, s * 0.2, -0.2, 0, Math.PI * 2); g.fillStyle = "#c3b190"; g.fill(); g.restore();
      sl(); g.strokeStyle = O; g.lineWidth = lw * 1.4; g.stroke();
    }
    const A = [-s * 0.18, s * 0.34], C = [s * 0.2, s * 0.06], B = [s * 0.04, -s * 0.32];
    const q = (t, i) => (1 - t) * (1 - t) * A[i] + 2 * (1 - t) * t * C[i] + t * t * B[i], dq = (t, i) => 2 * (1 - t) * (C[i] - A[i]) + 2 * t * (B[i] - C[i]);
    const col = slab ? "#b8996f" : "rgba(122,78,50,.2)";
    g.beginPath();
    for (let i = 0; i < 9; i++) { const t = 0.08 + i * 0.1, x = q(t, 0), y = q(t, 1), a = Math.atan2(dq(t, 1), dq(t, 0)), L = s * 0.2 * (1 - t * 0.65); for (const sd of [-1, 1]) lance(g, x, y, a + sd * 1.05, L, L * 0.5); }
    if (slab) { g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
    g.fillStyle = col; g.fill();
    if (slab) { g.beginPath(); for (let i = 0; i < 9; i++) { const t = 0.08 + i * 0.1, x = q(t, 0), y = q(t, 1), a = Math.atan2(dq(t, 1), dq(t, 0)), L = s * 0.2 * (1 - t * 0.65); for (const sd of [-1, 1]) { g.moveTo(x, y); g.lineTo(x + Math.cos(a + sd * 1.05) * L * 0.7, y + Math.sin(a + sd * 1.05) * L * 0.7); } } g.strokeStyle = "#9a7a55"; g.lineWidth = lw * 0.9; g.stroke(); }
    g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...C, ...B); g.strokeStyle = slab ? O : col; g.lineWidth = s * 0.05; g.stroke();
    if (slab) { g.strokeStyle = "#a3815a"; g.lineWidth = s * 0.026; g.stroke(); }
    g.beginPath(); g.arc(B[0] - s * 0.035, B[1], s * 0.035, 0, Math.PI * 1.7); g.strokeStyle = slab ? "#a3815a" : col; g.lineWidth = s * 0.03; g.stroke();
    g.restore();
  }
  // a Stegosaurus plate: a broad rounded pentagon, a ridge up its middle, its right face a shade darker
  function pentPlate(g, x, b, h, w, fill, face, ridge, lw) {
    const pts = [[x - w * 0.74, b], [x - w, b - h * 0.56], [x, b - h], [x + w, b - h * 0.6], [x + w * 0.74, b]], R = [w * 0.1, w * 0.5, w * 0.55, w * 0.5, w * 0.1];
    const path = () => { g.beginPath(); g.moveTo(x, b); for (let i = 0; i < 5; i++) { const p = pts[i], n = pts[(i + 1) % 5]; g.arcTo(p[0], p[1], n[0], n[1], R[i]); } g.closePath(); };
    path(); g.fillStyle = fill; g.fill();
    g.save(); path(); g.clip(); g.fillStyle = face; g.fillRect(x + w * 0.06, b - h - 4, w * 1.3, h + 8); g.restore();
    g.beginPath(); g.moveTo(x, b - 4); g.lineTo(x, b - h * 0.8); g.strokeStyle = ridge; g.lineWidth = Math.max(4, w * 0.1); g.lineCap = "round"; g.stroke();
    path(); g.strokeStyle = O; g.lineWidth = lw; g.lineJoin = "round"; g.stroke();
  }
  const SKK = { O, bone: BONE, bone2: BONE2, far: "#e9d6ae", hole: HOLE, plate: "#e8c991", ghost: false };   // Hoodoo Digs' own bone colours

  // ---------- the pictures ----------
  function sage(v) {   // a low silvery sagebrush: short woody stems under a soft mound of grey-green leaves, a fringe of small fronds, a few pale yellow flecks
    const W = [180, 220, 150][v], H = [96, 112, 84][v];
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      foot(g, W / 2, H - 5, W * 0.42, 5);
      const r = lrng(31 + v * 7), base = H - 7, cx = W / 2, my = base - H * 0.42, mrx = W * 0.36, mry = H * 0.27;
      for (let k = 0; k < 4; k++) { const o = k / 3 - 0.5, x0 = cx + o * W * 0.12; g.beginPath(); g.moveTo(x0, base + 2); g.quadraticCurveTo(x0, base - H * 0.12, cx + o * W * 0.4, my + mry * 0.4); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = BARK; g.lineWidth = 4.5; g.stroke(); }
      const fr = [];
      for (let j = 0; j < 26; j++) { const u = j / 25 - 0.5, sx = cx + u * mrx * 1.7 + (r() - 0.5) * 6, sy = my + mry * (0.1 + 0.5 * r()) + Math.abs(u) * mry * 0.6, ang = -Math.PI / 2 + u * 1.9 + (r() - 0.5) * 0.35, len = H * (0.2 + 0.1 * r()) * (1 - Math.abs(u) * 0.5); fr.push([sx, sy, ang, len]); }
      // the fronds' outline first, then the mound and the fronds over it, so it reads as one soft bush
      g.beginPath(); for (const [x, y, a, l] of fr) lance(g, x, y, a, l, l * 0.36); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      leafLobe(g, cx, my, mrx, mry, 14, r()); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke(); g.fillStyle = "#77856a"; g.fill();
      g.beginPath(); for (const [x, y, a, l] of fr) lance(g, x, y, a, l, l * 0.36); g.fillStyle = "#9aa88a"; g.fill();
      g.beginPath(); for (let j = 0; j < fr.length; j += 2) { const [x, y, a, l] = fr[j]; lance(g, x + Math.cos(a) * l * 0.3, y + Math.sin(a) * l * 0.3, a, l * 0.55, l * 0.16); } g.fillStyle = "#b9c5a8"; g.fill();   // pale silvery streaks
      for (const j of [5, 12, 19]) { const [x, y, a, l] = fr[j]; circ(g, x + Math.cos(a) * l * 0.95, y + Math.sin(a) * l * 0.95, 2.6); g.fillStyle = "#f1dc84"; g.fill(); }
    });
  }
  function grass(v) {   // a soft prairie grass tuft: broad wheat blades with round tips, tan inner blades, two or three seed heads
    return bake(130, 76, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      foot(g, 65, 71, 50, 4);
      const r = lrng(51 + v * 5), B = 72, bl = [];
      for (let i = 0; i < 9; i++) { const x = 26 + i * 9.6 + r() * 4, h = 24 + r() * 24 + (i > 2 && i < 6 ? 8 : 0), lean = (x - 65) * 0.35 + (r() - 0.5) * 12; bl.push([x, h, lean, 6 + r() * 2.5]); }
      const blade = (x, h, lean, w) => { const tx = x + lean, ty = B - h; g.moveTo(x - w, B); g.quadraticCurveTo(x - w * 0.5 + lean * 0.3, B - h * 0.55, tx - w * 0.35, ty + 3); g.quadraticCurveTo(tx, ty - 3, tx + w * 0.35, ty + 3); g.quadraticCurveTo(x + w * 0.5 + lean * 0.3, B - h * 0.5, x + w, B); g.closePath(); };
      const heads = v ? [[1, 1.25], [6, 1.2]] : [[2, 1.3], [5, 1.2], [8, 1.15]];
      for (const [i, k] of heads) {
        const [x, h, lean] = bl[i], tx = x + lean * k, ty = Math.max(24, B - h * k - 6);
        g.beginPath(); g.moveTo(x, B - 8); g.quadraticCurveTo(x + lean * 0.4, B - h * 0.7, tx, ty); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.strokeStyle = "#c9a465"; g.lineWidth = 2.4; g.stroke();
        g.beginPath(); for (let j = 0; j < 3; j++) { const y = ty + 2 - j * 6; lance(g, tx, y, -Math.PI / 2 - 0.55, 9, 6); lance(g, tx, y, -Math.PI / 2 + 0.55, 9, 6); } lance(g, tx, ty - 12, -Math.PI / 2, 10, 6);
        g.strokeStyle = O; g.lineWidth = 2.6; g.stroke(); g.fillStyle = "#e2c27a"; g.fill();
      }
      g.beginPath(); for (const b of bl) blade(...b); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke(); g.fillStyle = v ? "#e8cd8c" : "#e2c27a"; g.fill();
      g.beginPath(); for (let i = 1; i < bl.length; i += 2) { const [x, h, lean, w] = bl[i]; blade(x + 1, h * 0.72, lean * 0.7, w * 0.42); } g.fillStyle = "#c9a465"; g.fill();   // the tan inner blades
    });
  }
  function rock(v) {   // banded badlands rocks (the hoodoos' layers), a flat top, a pebble or two, a sprig of sage
    return bake(150, 80, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      foot(g, 75, 75, 62, 5);
      const R = v ? [[50, 34, 46], [108, 24, 30]] : [[64, 44, 52], [120, 20, 24]];
      for (const [x, hw, h] of R) stratRock(g, x, 75, hw, h, 4.5);
      for (const [x, y, rx, ry, c] of [[15, 73, 7, 4.5, GREY], [139, 73, 6, 4, OCHRE]]) { ell(g, x, y, rx, ry); fs(g, c, 3); }
      const sx = v ? 84 : 102, L = [[-1.0, 17], [-1.35, 21], [-1.75, 20], [-2.1, 16]];
      g.beginPath(); for (const [a, l] of L) lance(g, sx, 75, a, l, l * 0.42); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke(); g.fillStyle = "#9aa88a"; g.fill();
    });
  }
  function tent(v) {   // a canvas dig tent: a wall tent, one flap rolled up, guy ropes, a little pennant
    const W = 440, H = 320;
    return bake(W, H, (g) => {
      foot(g, W / 2, H - 8, 200, 9);
      const L = 60, R = W - 60, ridge = 70, eave = 160, base = H - 10;
      g.strokeStyle = O; g.lineWidth = 3; for (const [a, b] of [[L, 24], [R, W - 24]]) { g.beginPath(); g.moveTo(a, eave + 10); g.lineTo(b, base); g.stroke(); circ(g, b, base - 2, 5); fs(g, WOODD, 2); }
      // walls and roof
      g.beginPath(); g.moveTo(L, base); g.lineTo(L, eave); g.lineTo(W / 2, ridge); g.lineTo(R, eave); g.lineTo(R, base); g.closePath(); fs(g, v ? CANVAS : "#efe2c6", 7);
      g.beginPath(); g.moveTo(L - 14, eave + 8); g.lineTo(W / 2, ridge - 6); g.lineTo(R + 14, eave + 8); g.lineTo(R + 4, eave + 22); g.lineTo(W / 2, ridge + 12); g.lineTo(L - 4, eave + 22); g.closePath(); fs(g, v ? OCHRE : TEAL, 6);
      // the door: open, a dark inside, the flap rolled up over it
      const dx = W / 2 - 52, dw = 104;
      g.beginPath(); g.moveTo(dx, base); g.lineTo(dx, eave + 26); g.lineTo(dx + dw, eave + 26); g.lineTo(dx + dw, base); g.closePath(); fs(g, "#8a6a52", 5);
      rr(g, dx - 8, eave + 14, dw + 16, 22, 11); fs(g, CANVASD, 5);
      g.beginPath(); g.moveTo(dx + 20, eave + 36); g.lineTo(dx + 20, base); g.moveTo(dx + dw - 20, eave + 36); g.lineTo(dx + dw - 20, base); g.strokeStyle = "#6e5242"; g.lineWidth = 4; g.stroke();
      // a crate of finds inside the door, a brush on it
      rr(g, dx + 22, base - 46, 60, 40, 5); fs(g, WOODL, 5); rr(g, dx + 30, base - 60, 36, 12, 5); fs(g, BONE, 4);
      // the pennant on the pole
      g.beginPath(); g.moveTo(W / 2, ridge - 4); g.lineTo(W / 2, ridge - 58); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(W / 2 + 2, ridge - 58); g.lineTo(W / 2 + 46, ridge - 46); g.lineTo(W / 2 + 2, ridge - 34); g.closePath(); fs(g, v ? RED : GOLD, 4);
    });
  }
  function sieve() {   // a sieve table: a wooden frame on legs, its mesh, a bucket of dirt
    const W = 280, H = 170;
    return bake(W, H, (g) => {
      foot(g, W / 2, H - 6, 120, 6);
      for (const x of [40, 210]) { rr(g, x, 70, 16, 94, 5); fs(g, WOODD, 5); }
      g.beginPath(); g.moveTo(20, 60); g.lineTo(240, 40); g.lineTo(254, 66); g.lineTo(32, 88); g.closePath(); fs(g, WOOD, 6);
      g.save(); g.beginPath(); g.moveTo(34, 64); g.lineTo(234, 46); g.lineTo(244, 62); g.lineTo(42, 82); g.closePath(); g.clip();
      g.fillStyle = "#e7d7b6"; g.fillRect(0, 0, W, H); g.strokeStyle = "#a88a6a"; g.lineWidth = 1.6;
      for (let k = 0; k < 24; k++) { g.beginPath(); g.moveTo(30 + k * 9.5, 40); g.lineTo(36 + k * 9.5, 90); g.stroke(); }
      for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(20, 50 + k * 8); g.lineTo(254, 30 + k * 8); g.stroke(); }
      g.restore();
      circ(g, 120, 60, 7); fs(g, BONE, 3); circ(g, 170, 54, 5); fs(g, GREY, 3);
      g.beginPath(); g.moveTo(222, 108); g.lineTo(266, 108); g.lineTo(260, 162); g.lineTo(228, 162); g.closePath(); fs(g, "#9cb0c4", 5);
      g.beginPath(); g.ellipse(244, 108, 22, 6, 0, Math.PI, 0); fs(g, "#b88a64", 4);
    });
  }
  function grid() {   // a string-grid dig square: fat stakes with red tops, thick string, a tan floor with every other square dug, a bone showing
    const W = 400, H = 120;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      const P = (u, t) => [lerp(lerp(24, 376, u), lerp(64, 336, u), t), lerp(H - 10, 60, t)];
      foot(g, W / 2, H - 6, 190, 5);
      g.beginPath(); g.moveTo(...P(0, 0)); g.lineTo(...P(1, 0)); g.lineTo(...P(1, 1)); g.lineTo(...P(0, 1)); g.closePath(); fs(g, "#dcc79f", 5);
      const cols = 4, rows = 2;
      for (let c = 0; c < cols; c++) for (let rw = 0; rw < rows; rw++) if ((c + rw) % 2 === 0) {
        const a = P(c / cols + 0.02, rw / rows + 0.05), b = P((c + 1) / cols - 0.02, rw / rows + 0.05), d = P((c + 1) / cols - 0.02, (rw + 1) / rows - 0.05), e = P(c / cols + 0.02, (rw + 1) / rows - 0.05);
        g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...d); g.lineTo(...e); g.closePath(); g.fillStyle = "#c4a676"; g.fill();
        g.beginPath(); g.moveTo(...e); g.lineTo(...d); g.lineTo(d[0], d[1] + 7); g.lineTo(e[0], e[1] + 7); g.closePath(); g.fillStyle = "#a98b62"; g.fill();   // the dug square's far wall
      }
      { const a = P(0.55, 0.16), b = P(0.71, 0.3); longBone(g, a[0], a[1], b[0], b[1], 13); }   // a bone showing in a dug square
      const str = (p, q) => { g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = PAINT; g.lineWidth = 3.4; g.stroke(); };
      for (let c = 0; c <= cols; c++) str(P(c / cols, 0), P(c / cols, 1));
      for (let rw = 0; rw <= rows; rw++) str(P(0, rw / rows), P(1, rw / rows));
      for (let rw = rows; rw >= 0; rw--) for (let c = 0; c <= cols; c++) {
        if (rw === 1 && c % 2) continue;
        const [x, y] = P(c / cols, rw / rows), s = 1 - rw * 0.16;
        rr(g, x - 7 * s, y - 32 * s, 14 * s, 34 * s, 4 * s); fs(g, WOODL, 4);
        rr(g, x - 8 * s, y - 40 * s, 16 * s, 12 * s, 4 * s); fs(g, RED, 4);
      }
    });
  }
  function barrow() {   // a wheelbarrow with a pick and a shovel
    return bake(250, 170, (g) => {
      g.translate(0, 18); foot(g, 120, 144, 100, 5);
      g.strokeStyle = O; g.lineWidth = 8; g.beginPath(); g.moveTo(150, 30); g.lineTo(196, 30); g.moveTo(40, 40); g.lineTo(30, 120); g.stroke();
      g.strokeStyle = WOODD; g.lineWidth = 5; g.beginPath(); g.moveTo(150, 30); g.lineTo(196, 30); g.stroke();
      g.beginPath(); g.moveTo(26, 50); g.lineTo(176, 50); g.lineTo(156, 108); g.lineTo(52, 108); g.closePath(); fs(g, "#7fa8a0", 6);
      g.beginPath(); g.ellipse(100, 52, 74, 10, 0, Math.PI, 0); fs(g, "#b88a64", 4);
      circ(g, 104, 120, 24); fs(g, "#4f4a55", 6); circ(g, 104, 120, 8); fs(g, GREY, 3);
      g.strokeStyle = O; g.lineWidth = 9; g.beginPath(); g.moveTo(70, 46); g.lineTo(120, 4); g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(100, 14); g.quadraticCurveTo(122, -2, 146, 12); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = GREY; g.lineWidth = 5; g.stroke();
    });
  }
  function sign(v) {   // a wooden sign on two posts, a little bone on top
    const T = ["Dig Camp", "River Flats", "Dinosaur Trail"][v];
    return bake(320, 230, (g) => {
      foot(g, 160, 224, 110, 5);
      for (const x of [70, 250]) { rr(g, x - 9, 80, 18, 146, 5); fs(g, WOODD, 5); }
      rr(g, 20, 40, 280, 100, 18); fs(g, WOODL, 7); rr(g, 34, 52, 252, 76, 12); fs(g, CREAM, 4);
      words(g, T, 160, 92, 230, 40);
      g.beginPath(); g.moveTo(120, 30); g.lineTo(200, 30); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = BONE; g.lineWidth = 9; g.stroke();
      for (const [x, y] of [[118, 25], [118, 36], [202, 25], [202, 36]]) { circ(g, x, y, 7); fs(g, BONE, 3.5); }
    });
  }
  function jsign(v) {   // the climb sign: a little Brachio on a diamond sign (v1: falling rocks, three tumbling off a ledge)
    return bake(240, 250, (g) => {
      foot(g, 120, 244, 60, 5);
      rr(g, 110, 120, 20, 126, 5); fs(g, WOODD, 5);
      g.beginPath(); g.moveTo(120, 8); g.lineTo(222, 108); g.lineTo(120, 208); g.lineTo(18, 108); g.closePath(); fs(g, GOLD, 8);
      g.beginPath(); g.moveTo(120, 30); g.lineTo(200, 108); g.lineTo(120, 186); g.lineTo(40, 108); g.closePath(); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
      g.strokeStyle = O; g.lineCap = "round"; g.lineJoin = "round";
      if (!v) {   // a Brachio silhouette: tail, back, the long neck up to the right, his head at the top facing right
        g.beginPath(); g.moveTo(58, 132); g.quadraticCurveTo(84, 118, 104, 116); g.lineTo(132, 112); g.quadraticCurveTo(146, 92, 150, 62); g.lineWidth = 12; g.stroke();
        g.beginPath(); g.ellipse(160, 58, 16, 9, -0.15, 0, Math.PI * 2); g.fillStyle = O; g.fill();
        for (const x of [98, 110, 126, 138]) { g.beginPath(); g.moveTo(x, 116); g.lineTo(x, 146); g.lineWidth = 8; g.stroke(); }
      } else {
        g.save(); g.beginPath(); g.moveTo(120, 34); g.lineTo(196, 108); g.lineTo(120, 182); g.lineTo(44, 108); g.closePath(); g.clip(); g.fillStyle = O;
        g.beginPath(); g.moveTo(30, 84); g.lineTo(94, 84); g.quadraticCurveTo(106, 86, 103, 98); g.lineTo(96, 122); g.lineTo(102, 200); g.lineTo(30, 200); g.closePath(); g.fill();   // the ledge
        g.fillRect(90, 168, 130, 40);   // the ground below
        g.restore();
        const stone = (x, y, r, a) => { g.beginPath(); for (let k = 0; k < 6; k++) { const t = a + k / 6 * Math.PI * 2, q = r * (k % 2 ? 0.84 : 1); k ? g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q) : g.moveTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } g.closePath(); g.fillStyle = O; g.fill(); g.lineWidth = 5; g.stroke(); };
        stone(126, 86, 13, 0.3); stone(146, 118, 11.5, 1.1); stone(144, 150, 10, 0.6);
        g.lineWidth = 4; for (const [x, y, rr0] of [[124, 86, 21], [144, 118, 19], [142, 150, 17]]) { g.beginPath(); g.arc(x, y, rr0, Math.PI * 1.05, Math.PI * 1.45); g.stroke(); }
      }
    });
  }
  function bandsOn(g, x, y, w, h, list) {   // flat badlands bands across a rect (inside a clip): [from, to, colour] in 0..1 of h
    for (const [a, b, c] of list) { g.fillStyle = c; g.fillRect(x, y + h * a, w, h * (b - a) + 0.6); }
  }
  // the banded cliff face of the coulee (laid along the road as one wall, SCENE.kit.picWalls): rounded ledges, cream,
  // putty and ochre layers, a thin coal seam, the odd crumb of scree; its top a soft rounded skyline (badlands, not mesas)
  const BANDS = [[0, 0.12, CREAM], [0.12, 0.2, PUTTY], [0.2, 0.235, COAL], [0.235, 0.36, OCHRE], [0.36, 0.42, CREAM], [0.42, 0.55, GREY], [0.55, 0.58, COALL],
    [0.58, 0.7, OCHRED], [0.7, 0.8, CREAM], [0.8, 0.88, PUTTY], [0.88, 1, CLAY2]];
  function cliff(v) {
    const W = 600, H = 520;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      const top = (x) => 30 + 26 * Math.sin(x / W * Math.PI * 2 + v * 2) + 14 * Math.sin(x / W * Math.PI * 6 + v);
      g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, top(x)); g.lineTo(W, H); g.closePath();
      g.save(); g.clip(); bandsOn(g, 0, 0, W, H, BANDS);
      g.fillStyle = "rgba(122,78,50,.14)";   // the ledges: a soft darker step under each harder band
      for (const b of [0.2, 0.42, 0.58, 0.8]) { g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, H * b + Math.sin(x * 0.03 + v) * 5); for (let x = W; x >= 0; x -= 20) g.lineTo(x, H * b + 12 + Math.sin(x * 0.03 + v) * 5); g.closePath(); g.fill(); }
      const r = lrng(91 + v);
      g.fillStyle = "rgba(122,78,50,.2)";   // a few chunky crevices
      for (let k = 0; k < 6; k++) { const x = 40 + r() * (W - 80), y = H * (0.26 + r() * 0.55), L = 40 + r() * 40, w = 7 + r() * 5;
        g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.4, y + L * 0.5, x + 2, y + L); g.quadraticCurveTo(x + w * 0.5, y + L * 0.45, x + w, y); g.quadraticCurveTo(x, y - 4, x - w, y); g.closePath(); g.fill(); }
      { const x = 90 + r() * 140 + v * 240, y = H * 0.48; circ(g, x, y, 16); fs(g, "#efd9b0", 4); g.beginPath(); for (let a = 0; a < Math.PI * 4.6; a += 0.2) { const q = 2 + a * 0.85; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.strokeStyle = OCHRED; g.lineWidth = 3.5; g.stroke(); }   // a little ammonite
      { const x = 400 - v * 250 + r() * 60, y = H * 0.64; longBone(g, x - 26, y + 5, x + 26, y - 5, 14); }   // a chip of bone
      g.restore();
      g.beginPath(); for (let x = 0; x <= W; x += 10) g.lineTo(x, top(x)); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
    }, 1.5);
  }
  // a find set into a slab of cliff rock (Hoodoo Digs' own drawing): the giant ammonite, a fish, the petrified log (and our own fern frond)
  function inset(id, big) {
    const W = big ? 520 : 360, H = big ? 470 : 320;
    return bake(W, H, (g) => {
      const fa = FA();
      g.beginPath(); g.moveTo(10, H); g.lineTo(18, 70); g.quadraticCurveTo(W / 2, 4, W - 18, 66); g.lineTo(W - 10, H); g.closePath();
      g.save(); g.clip(); bandsOn(g, 0, 0, W, H, [[0, 0.3, PUTTY], [0.3, 0.36, COALL], [0.36, 0.7, OCHRE], [0.7, 1, CREAM]]); g.restore();
      g.beginPath(); g.moveTo(10, H); g.lineTo(18, 70); g.quadraticCurveTo(W / 2, 4, W - 18, 66); g.lineTo(W - 10, H); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the find, in a soft dug-out hollow
      const s = big ? 340 : 230, cx = W / 2, cy = H * 0.52;
      ell(g, cx, cy, s * 0.6, s * 0.48); g.fillStyle = "#c9ad82"; g.fill(); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = 4; g.stroke();
      if (id === "fern") fernPrint(g, cx, cy, s * 0.95, true);   // a fossil fern frond (it was a trilobite: no bugs in the house)
      else if (fa) { const b = fa.box(id), k = s / Math.max(b[2], b[3]); svgDraw(g, fa.find(id), cx - b[2] * k / 2, cy - b[3] * k / 2, b[2] * k, b[3] * k); }
      if (id === "wood") { fernPrint(g, cx - s * 0.3, cy - s * 0.34, s * 0.42, false, -1.35); fernPrint(g, cx + s * 0.3, cy + s * 0.34, s * 0.4, false, 1.75); }   // fern imprints in the rock beside the log
      if (big) { // little pick marks round the hollow
        g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 4; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * s * 0.66, cy + Math.sin(a) * s * 0.52); g.lineTo(cx + Math.cos(a) * s * 0.74, cy + Math.sin(a) * s * 0.58); g.stroke(); }
      }
    }, big ? 1.5 : 2);
  }
  // a hoodoo, or a group of three, from Hoodoo Digs' own drawing
  function hoodoo(v, group) {
    const W = group ? 300 : 140, H = group ? 420 : 400;
    return bake(W, H, (g) => {
      const fa = FA(); if (!fa) return;
      foot(g, W / 2, H - 6, W * 0.42, 6);
      const svg = group ? fa.hoodooCluster(W / 2, H - 4, 300 + v * 40, 36, HOO, 3.2, v === 1) : fa.hoodooOne(W / 2, H - 4, [360, 300, 380, 240][v], [40, 36, 46, 34][v], HOO, 3.2, { v, cap: true });
      svgDraw(g, wrapSvg([0, 0, W, H], svg), 0, 0, W, H);
    }, 2);
  }
  // a whole skeleton from Hoodoo Digs, all pieces found (box: the drawing's own box)
  function skelOf(set) {
    const fa = FA(); const D = fa && fa.DINO[set];
    return fa ? fa.skeleton(set, Object.keys(D.pieces).map((p) => set + "-" + p), { ground: false }) : "";
  }
  // a Dinosaur Trail statue: the skeleton standing on a stone plinth with a little name plate
  const NAMES = { trex: "T. rex", stego: "Stegosaurus", trike: "Triceratops", para: "Parasaurolophus", ankylo: "Ankylosaurus" };
  function statue(set) {
    const W = 560, H = 380;
    return bake(W, H, (g) => {
      foot(g, W / 2, H - 6, 250, 8);
      rr(g, 40, H - 90, W - 80, 84, 14); fs(g, PUTTY, 7); rr(g, 24, H - 32, W - 48, 28, 10); fs(g, GREY, 6);
      rr(g, W / 2 - 110, H - 76, 220, 44, 10); fs(g, CREAM, 4); words(g, NAMES[set], W / 2, H - 54, 190, 30);
      const fa = FA(); if (!fa) return;
      svgDraw(g, skelOf(set), 30, 0, W - 60, (W - 60) * 130 / 240, [0, 0, 240, 130]);
      if (set === "trex") {   // Hoodoo Digs' T. rex skull has a tooth row: close his mouth over it (no teeth in the house)
        const k = (W - 60) / 240, X = (u) => 30 + u * k, Y = (v) => v * k;
        const px = g.getImageData(Math.round(X(198) * 1.5), Math.round(Y(57.2) * 1.5), 1, 1).data;
        const jaw = px[3] > 200 ? `rgb(${px[0]},${px[1]},${px[2]})` : BONE2;
        g.beginPath(); g.moveTo(X(188), Y(50.4)); g.lineTo(X(236.4), Y(45.1)); g.quadraticCurveTo(X(235), Y(50.2), X(228.5), Y(52.4));
        g.lineTo(X(222), Y(54)); g.lineTo(X(205), Y(56)); g.lineTo(X(188), Y(56.4)); g.closePath(); g.fillStyle = jaw; g.fill();
        g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = O; g.lineWidth = 1.5 * k;
        g.beginPath(); g.moveTo(X(186.5), Y(50.6)); g.lineTo(X(236.4), Y(45.1)); g.quadraticCurveTo(X(235), Y(50.2), X(228.5), Y(52.4)); g.stroke();   // the closed lip line
      }
    }, 1.5);
  }
  // the Triceratops skull poking out of the ground, a little clay mound round it, flags, a brush
  function trike() {
    const W = 520, H = 330;
    return bake(W, H, (g) => {
      const fa = FA(); foot(g, W / 2, H - 8, 230, 9);
      if (fa) { const b = fa.box("trike-skull"), k = 400 / b[2]; svgDraw(g, wrapSvg(b, fa.piece("trike-skull")), 60, 20, b[2] * k, b[3] * k); }
      g.beginPath(); g.moveTo(10, H - 4); g.quadraticCurveTo(70, H - 110, 200, H - 96); g.quadraticCurveTo(320, H - 120, 440, H - 90); g.quadraticCurveTo(500, H - 70, W - 10, H - 4); g.closePath(); fs(g, CLAY2, 6);
      g.strokeStyle = "rgba(122,78,50,.25)"; g.lineWidth = 4; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(60 + k * 70, H - 50 + (k % 2) * 12); g.lineTo(90 + k * 70, H - 46 + (k % 2) * 12); g.stroke(); }
    }, 1.5);
  }
  function plates() {   // a run of a Stegosaurus's back by the road: broad rounded plates in two staggered rows on a curved ridge of bone beads
    const W = 560, H = 260;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; foot(g, W / 2, H - 6, 250, 7);
      const sy = (x) => H - 50 - Math.sin(Math.PI * (x - 20) / 520) * 36;
      g.beginPath(); g.moveTo(10, H - 4); g.quadraticCurveTo(110, H - 70, 280, H - 70); g.quadraticCurveTo(450, H - 70, W - 10, H - 4); g.closePath(); fs(g, CLAY2, 6);
      for (const [x, h] of [[150, 100], [240, 124], [330, 120], [420, 96]]) pentPlate(g, x, sy(x) - 4, h, h * 0.4, BONE2, "#d8bd8c", "#cfae7a", 5);   // the far row, a shade darker
      for (const [x, h] of [[100, 88], [195, 128], [285, 146], [375, 126], [465, 90]]) pentPlate(g, x, sy(x) + 6, h, h * 0.42, BONE, BONE2, "#e0c595", 6);
      for (let x = 50; x <= 510; x += 30) { const y = sy(x) + 10; ell(g, x, y, 17, 13); fs(g, BONE, 4.5); ell(g, x + 3, y + 4, 9, 5); g.fillStyle = BONE2; g.fill(); }   // his spine's bone beads
    }, 1.5);
  }
  function dug(v) {   // a half-dug bone in a little pit: a long bone (v1: a long bone, a line of vertebra beads and a brush)
    const W = 340, H = 140;
    return bake(W, H, (g) => {
      g.lineJoin = "round";
      g.beginPath(); g.ellipse(W / 2, H - 30, 150, 34, 0, 0, Math.PI * 2); fs(g, "#c9ad82", 5);
      if (!v) {
        g.beginPath(); g.moveTo(90, H - 40); g.lineTo(250, H - 52); g.strokeStyle = O; g.lineWidth = 26; g.lineCap = "round"; g.stroke(); g.strokeStyle = BONE; g.lineWidth = 16; g.stroke();
        for (const [x, y] of [[86, H - 50], [86, H - 30], [254, H - 62], [254, H - 42]]) { circ(g, x, y, 13); fs(g, BONE, 5); }
      } else {
        longBone(g, 62, H - 40, 192, H - 56, 22);
        for (let k = 0; k < 4; k++) { const x = 216 + k * 21, y = H - 52 + k * 2, r = 11 - k * 1.3; rr(g, x - r * 0.4, y - r * 1.9, r * 0.8, r * 1.5, r * 0.4); fs(g, BONE, 4); ell(g, x, y, r, r * 0.82); fs(g, BONE, 4.5); ell(g, x + r * 0.2, y + r * 0.25, r * 0.5, r * 0.32); g.fillStyle = BONE2; g.fill(); }
        brush(g, 232, H - 28, 0.04, 1.0);
      }
      g.beginPath(); g.moveTo(20, H - 22); g.quadraticCurveTo(W / 2, H - 4, W - 20, H - 22); g.lineTo(W - 20, H - 2); g.lineTo(20, H - 2); g.closePath(); fs(g, CLAY2, 4);
      rr(g, 300, H - 60, 6, 56, 3); fs(g, WOODL, 2.5); g.beginPath(); g.moveTo(306, H - 60); g.lineTo(330, H - 52); g.lineTo(306, H - 44); g.closePath(); fs(g, RED, 2.5);
    });
  }
  function flag() {   // a survey flag: a swallowtail pennant with a fold, its wire stake in a little sand mound, a numbered tag
    return bake(80, 120, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      foot(g, 30, 115, 24, 4);
      g.beginPath(); g.moveTo(28, 112); g.lineTo(28, 16); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = GREYD; g.lineWidth = 3; g.stroke();
      const fl = () => { g.beginPath(); g.moveTo(30, 15); g.lineTo(70, 19); g.lineTo(57, 29); g.lineTo(70, 39); g.lineTo(30, 42); g.closePath(); };
      fl(); g.fillStyle = "#ff9a3c"; g.fill(); g.save(); fl(); g.clip(); g.fillStyle = "#e57d2a"; g.fillRect(30, 29, 50, 20); g.restore();
      fl(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      rr(g, 31, 62, 19, 13, 3); fs(g, PAINT, 3); g.beginPath(); g.moveTo(36, 68.5); g.lineTo(45, 68.5); g.strokeStyle = "#c0703f"; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.ellipse(28, 114, 22, 9, 0, Math.PI, 0); g.closePath(); fs(g, CLAY2, 3.5);
    });
  }
  function jacket() {   // plaster field jackets on a pallet: two lumpy casts wrapped in burlap strips, a bone end poking out of one
    const W = 360, H = 190;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      foot(g, W / 2, H - 6, 160, 6);
      rr(g, 30, H - 40, 300, 30, 6); fs(g, WOOD, 6); for (const x of [50, 170, 290]) { rr(g, x, H - 14, 24, 10, 3); fs(g, WOODD, 3); }
      g.beginPath(); g.moveTo(40, H - 25); g.lineTo(320, H - 25); g.strokeStyle = WOODD; g.lineWidth = 4; g.stroke();
      const lump = (cx, cy, rx, ry, rot, ph) => { g.beginPath(); for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI * 2, q = 1 + 0.05 * Math.sin(a * 5 + ph) + 0.03 * Math.sin(a * 3 + ph * 2), x = Math.cos(a) * rx * q, y = Math.sin(a) * ry * q;
        const X = cx + x * Math.cos(rot) - y * Math.sin(rot), Y = cy + x * Math.sin(rot) + y * Math.cos(rot); k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); };
      const cast = (cx, cy, rx, ry, rot, ph, col, col2) => {
        lump(cx, cy, rx, ry, rot, ph); g.fillStyle = col; g.fill();
        g.save(); lump(cx, cy, rx, ry, rot, ph); g.clip();
        g.beginPath(); g.ellipse(cx + rx * 0.1, cy + ry * 0.9, rx * 1.1, ry * 0.55, rot, 0, Math.PI * 2); g.fillStyle = col2; g.fill();
        for (const k of [-0.64, 0.64]) {   // the burlap strips round it
          const x = cx + k * rx; g.beginPath(); g.moveTo(x - 8, cy - ry * 1.2); g.quadraticCurveTo(x + 10, cy, x - 4, cy + ry * 1.2); g.strokeStyle = "#e3d8c2"; g.lineWidth = 20; g.stroke();
          g.strokeStyle = "#cfc2a6"; g.lineWidth = 3; for (let t = -0.8; t <= 0.8; t += 0.32) { const y = cy + t * ry, xx = x + 4 * (1 - t * t); g.beginPath(); g.moveTo(xx - 8, y - 2); g.lineTo(xx + 8, y + 2); g.stroke(); }
        }
        g.restore(); lump(cx, cy, rx, ry, rot, ph); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      };
      longBone(g, 270, H - 74, 328, H - 86, 24);   // a bone end poking out of the far jacket
      cast(250, H - 76, 70, 42, 0.08, 1.3, PLASTERD, "#d0c7b4");
      cast(118, H - 82, 94, 52, -0.05, 0.4, PLASTER, PLASTERD);
      words(g, "No. 12", 118, H - 84, 90, 26, "#c0703f"); words(g, "No. 13", 268, H - 80, 62, 22, "#c0703f");
    });
  }
  function crane() {   // the little yellow crane, its hook lowering a plaster jacket onto a pallet
    const W = 600, H = 560, GRY = "#6e6870", GRYL = "#8d8790";
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      foot(g, 240, H - 8, 210, 10);
      // tracks: a dark belt, its road wheels, tread blocks
      rr(g, 60, H - 70, 280, 60, 30); fs(g, GRY, 7);
      g.fillStyle = GRYL; for (let x = 84; x < 330; x += 26) rr(g, x - 7, H - 68, 14, 9, 3), g.fill();
      for (let x = 96; x < 320; x += 52) { circ(g, x, H - 40, 17); fs(g, GREY, 5); circ(g, x, H - 40, 6); g.fillStyle = GREYD; g.fill(); }
      // the counterweight at the back and the cab body
      rr(g, 46, H - 170, 70, 92, 12); fs(g, GRY, 7); g.fillStyle = GRYL; rr(g, 56, H - 160, 50, 14, 5); g.fill();
      const cab = () => rr(g, 90, H - 196, 220, 130, 18);
      cab(); g.fillStyle = YEL; g.fill(); g.save(); cab(); g.clip(); g.fillStyle = YELD; g.fillRect(90, H - 100, 230, 40); g.fillRect(270, H - 200, 50, 140); g.restore(); cab(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      rr(g, 112, H - 182, 100, 70, 10); fs(g, GRY, 5);   // the window: a dark frame, two panes, a sash bar
      rr(g, 120, H - 174, 40, 54, 6); g.fillStyle = "#bfe4f2"; g.fill(); rr(g, 166, H - 174, 38, 54, 6); g.fill();
      g.fillStyle = "#a9d6ea"; g.fillRect(120, H - 140, 40, 18); g.fillRect(166, H - 140, 38, 18);
      for (let k = 0; k < 3; k++) { rr(g, 232, H - 176 + k * 18, 52, 9, 4); g.fillStyle = YELD; g.fill(); }   // the engine vents
      rr(g, 230, H - 236, 14, 44, 5); fs(g, GRY, 5);   // the exhaust stack
      // the boom: a lattice arm, two-tone, with cross-braces, up and out to the right
      const bx0 = 270, by0 = H - 176, bx1 = 520, by1 = 74, dx = bx1 - bx0, dy = by1 - by0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      const w0 = 30, w1 = 18, Q = (t, s) => { const w = lerp(w0, w1, t); return [bx0 + dx * t + nx * w * s, by0 + dy * t + ny * w * s]; };
      const boom = () => { g.beginPath(); g.moveTo(...Q(0, -1)); g.lineTo(...Q(1, -1)); g.lineTo(...Q(1, 1)); g.lineTo(...Q(0, 1)); g.closePath(); };
      boom(); g.fillStyle = YEL; g.fill();
      g.save(); boom(); g.clip();
      g.beginPath(); for (let k = 0; k < 9; k++) { const t0 = 0.04 + k * 0.104, t1 = t0 + 0.052, t2 = t0 + 0.104; g.moveTo(...Q(t0, -0.5)); g.lineTo(...Q(t1, 0.5)); g.lineTo(...Q(t2, -0.5)); g.closePath(); g.moveTo(...Q(t1, 0.5)); g.lineTo(...Q(t2, -0.5)); g.lineTo(...Q(Math.min(1, t1 + 0.104), 0.5)); g.closePath(); }
      g.fillStyle = "#c98f22"; g.fill();   // the open lattice, seen as darker triangles
      g.beginPath(); for (let k = 0; k <= 18; k++) { const t = 0.04 + k * 0.052; g.moveTo(...Q(t, k % 2 ? 0.5 : -0.5)); g.lineTo(...Q(Math.min(1, t + 0.052), k % 2 ? -0.5 : 0.5)); } g.strokeStyle = YEL; g.lineWidth = 7; g.stroke();   // the braces
      g.fillStyle = YELD; g.beginPath(); g.moveTo(...Q(0, 0.55)); g.lineTo(...Q(1, 0.55)); g.lineTo(...Q(1, 1.1)); g.lineTo(...Q(0, 1.1)); g.closePath(); g.fill();   // the shady lower chord
      g.restore(); boom(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      circ(g, bx0, by0, 20); fs(g, GRY, 6); circ(g, bx0, by0, 7); g.fillStyle = GREY; g.fill();   // the boom's foot pin
      circ(g, bx1, by1, 16); fs(g, GRY, 6); circ(g, bx1, by1, 6); g.fillStyle = GREY; g.fill();   // the sheave at its tip
      const rope = (x0, y0, x1, y1, w) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = O; g.lineWidth = w + 6; g.stroke(); g.strokeStyle = "#cdb48c"; g.lineWidth = w; g.stroke(); };
      rope(150, H - 196, bx1 - 10, by1 + 6, 6);   // the pendant cable back to the cab
      rope(bx1, by1 + 12, bx1, 306, 7);   // the hook line
      // the hook block: a yellow block with a dark stripe, a steel hook under it
      rr(g, bx1 - 26, 296, 52, 44, 10); g.fillStyle = YEL; g.fill(); g.save(); rr(g, bx1 - 26, 296, 52, 44, 10); g.clip(); g.fillStyle = GRY; g.fillRect(bx1 - 30, 312, 60, 12); g.restore(); rr(g, bx1 - 26, 296, 52, 44, 10); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(bx1, 340); g.lineTo(bx1, 352); g.arc(bx1 - 10, 352, 10, 0, Math.PI * 0.95); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = GREY; g.lineWidth = 7; g.stroke();
      // the straps and the plaster jacket
      for (const sd of [-1, 1]) rope(bx1, 360, bx1 + sd * 50, 402, 6);
      g.beginPath(); g.ellipse(bx1, 420, 66, 34, 0, 0, Math.PI * 2); g.fillStyle = PLASTER; g.fill();
      g.save(); g.beginPath(); g.ellipse(bx1, 420, 66, 34, 0, 0, Math.PI * 2); g.clip(); g.fillStyle = PLASTERD; g.fillRect(bx1 - 70, 432, 140, 30); g.fillStyle = "#e7d6b8"; g.fillRect(bx1 - 40, 384, 16, 80); g.fillRect(bx1 + 26, 384, 16, 80); g.restore();
      g.beginPath(); g.ellipse(bx1, 420, 66, 34, 0, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); words(g, "No. 14", bx1, 420, 60, 22, "#c0703f");
      rr(g, bx1 - 70, H - 36, 140, 26, 5); fs(g, WOOD, 6); g.fillStyle = WOODD; g.fillRect(bx1 - 66, H - 20, 132, 6);   // the pallet
    }, 1.5);
  }
  // the start gantry: two giant leg bones (femurs) standing either side, a canvas banner strung between
  function gantry() {
    const W = 1240, H = 620;
    return bake(W, H, (g) => {
      for (const x of [70, W - 70]) {
        foot(g, x, H - 8, 70, 8);
        g.beginPath(); g.moveTo(x, H - 50); g.lineTo(x, 110); g.strokeStyle = O; g.lineWidth = 62; g.lineCap = "round"; g.stroke(); g.strokeStyle = BONE; g.lineWidth = 48; g.stroke();
        g.beginPath(); g.moveTo(x - 9, H - 80); g.lineTo(x - 9, 140); g.strokeStyle = BONE2; g.lineWidth = 12; g.stroke();
        for (const [dx, y, r] of [[-26, 84, 34], [24, 92, 30], [-24, H - 38, 34], [26, H - 44, 32]]) { circ(g, x + dx, y, r); fs(g, BONE, 7); }
        circ(g, x - 30, 78, 12); g.fillStyle = "#fff7e2"; g.fill();
      }
      rr(g, 110, 120, W - 220, 150, 30); fs(g, CANVAS, 8);
      rr(g, 132, 140, W - 264, 110, 20); g.strokeStyle = OCHRED; g.lineWidth = 5; g.stroke();
      // the checkered strip under the banner
      g.save(); rr(g, 110, 270, W - 220, 40, 6); g.clip(); g.fillStyle = PAINT; g.fillRect(0, 0, W, H); g.fillStyle = "#3a2f35";
      for (let c = 0; c < 52; c++) for (let r = 0; r < 2; r++) if ((c + r) % 2) g.fillRect(110 + c * 20, 270 + r * 20, 20, 20);
      g.restore(); rr(g, 110, 270, W - 220, 40, 6); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      words(g, "Hoodoo Badlands", W / 2, 196, W - 380, 78);
      // a golden ammonite medallion at each end of the banner
      for (const x of [196, W - 196]) { circ(g, x, 196, 40); fs(g, GOLD, 6); g.beginPath(); for (let a = 0; a < Math.PI * 5; a += 0.2) { const r = 6 + a * 2.1; g.lineTo(x + Math.cos(a) * r, 196 + Math.sin(a) * r); } g.strokeStyle = GOLDD; g.lineWidth = 4; g.stroke(); }
    }, 1.5);
  }

  // ---------- the Brachiosaurus's own pieces (drawn by special(), so they can hang below the road and stand on the floor) ----------
  function brLeg(front) {   // a leg seen from behind: thigh (or upper arm), knee, shin, ankle, a broad foot; a pillar of bone
    const W = 220, H = 1000;
    return bake(W, H, (g) => {
      const x = W / 2, knee = front ? 470 : 430;
      const tube = (x1, y1, x2, y2, w) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineCap = "round"; g.strokeStyle = O; g.lineWidth = w + 12; g.stroke(); g.strokeStyle = BONE; g.lineWidth = w; g.stroke(); g.beginPath(); g.moveTo(x1 - w * 0.22, y1 + 30); g.lineTo(x2 - w * 0.22, y2 - 30); g.strokeStyle = BONE2; g.lineWidth = w * 0.24; g.stroke(); };
      tube(x, 70, x + 4, knee - 30, 92);
      tube(x + 4, knee + 40, x - 2, H - 140, 74);
      circ(g, x - 26, knee, 44); fs(g, BONE, 8); circ(g, x + 30, knee + 4, 40); fs(g, BONE, 8);
      circ(g, x, 68, 58); fs(g, BONE, 8); circ(g, x - 18, 54, 18); g.fillStyle = "#fff7e2"; g.fill();
      ell(g, x, H - 122, 54, 34); fs(g, BONE, 7);
      // the foot: toes splayed, resting on the ground
      g.beginPath(); g.moveTo(x - 92, H - 14); g.quadraticCurveTo(x - 88, H - 92, x, H - 100); g.quadraticCurveTo(x + 88, H - 92, x + 92, H - 14); g.closePath(); fs(g, BONE, 8);
      g.strokeStyle = BONE2; g.lineWidth = 8; for (const d of [-54, -18, 18, 54]) { g.beginPath(); g.moveTo(x + d * 0.6, H - 86); g.lineTo(x + d, H - 22); g.stroke(); }
      ell(g, x, H - 8, 98, 6); g.fillStyle = "rgba(90,60,40,.18)"; g.fill();
    }, 1);
  }
  function brRib() {   // a rib from the spine (top left), curving out and down round his body; mirrored for the left side
    const W = 630, H = 550;
    return bake(W, H, (g) => {
      g.translate(14, 14);
      const path = () => { g.beginPath(); g.moveTo(14, 26); g.bezierCurveTo(300, 0, 560, 90, 566, 260); g.bezierCurveTo(570, 380, 520, 460, 450, 500); };
      path(); g.lineCap = "round"; g.strokeStyle = O; g.lineWidth = 44; g.stroke(); path(); g.strokeStyle = BONE; g.lineWidth = 31; g.stroke();
      g.beginPath(); g.moveTo(50, 30); g.bezierCurveTo(300, 12, 540, 100, 548, 260); g.strokeStyle = BONE2; g.lineWidth = 8; g.stroke();
    }, 1);
  }
  function brBlade(kind) {   // a hip blade (ilium) or a shoulder blade (scapula), standing up beside the spine
    const W = 300, H = 420;
    return bake(W, H, (g) => {
      g.beginPath();
      if (kind === "hip") { g.moveTo(40, H - 6); g.quadraticCurveTo(8, 130, 120, 50); g.quadraticCurveTo(230, 0, 280, 120); g.quadraticCurveTo(292, 250, 230, H - 6); }
      else { g.moveTo(90, H - 6); g.quadraticCurveTo(60, 200, 110, 40); g.quadraticCurveTo(150, 4, 200, 40); g.quadraticCurveTo(250, 200, 210, H - 6); }
      g.closePath(); fs(g, BONE, 9);
      g.beginPath(); if (kind === "hip") { g.moveTo(80, H - 30); g.quadraticCurveTo(60, 160, 140, 90); } else { g.moveTo(120, H - 30); g.quadraticCurveTo(110, 160, 140, 70); }
      g.strokeStyle = BONE2; g.lineWidth = 14; g.lineCap = "round"; g.stroke();
      circ(g, kind === "hip" ? 200 : 160, kind === "hip" ? 120 : 110, 12); g.fillStyle = BONED; g.fill();
    }, 1);
  }
  function brNub(kind) {   // the tail's little side bones (chevrons) and the neck's thin ribs, just past the edge
    const W = 230, H = 250;
    return bake(W, H, (g) => {
      g.translate(14, 14);
      g.beginPath(); if (kind === "chev") { g.moveTo(14, 20); g.quadraticCurveTo(120, 30, 150, 190); } else { g.moveTo(14, 20); g.quadraticCurveTo(110, 40, 186, 120); }
      g.lineCap = "round"; g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = BONE; g.lineWidth = 22; g.stroke();
      circ(g, 20, 22, 20); fs(g, BONE, 6);
    }, 1);
  }
  // the head, seen from behind as you come up the neck (see the note at the top): the cheek and the jaw's back corner
  // either side, flaring out and down below his skull's side walls (the eye sockets and the crest are drawn on the road)
  function brJaw() {
    const W = 420, H = 520;
    return bake(W, H, (g) => {
      g.beginPath(); g.moveTo(10, 30); g.quadraticCurveTo(250, 0, 360, 120); g.quadraticCurveTo(420, 260, 330, 420); g.quadraticCurveTo(240, 520, 120, 470);
      g.quadraticCurveTo(170, 340, 120, 200); g.quadraticCurveTo(80, 110, 10, 110); g.closePath(); fs(g, BONE, 10);
      g.beginPath(); g.moveTo(60, 60); g.quadraticCurveTo(260, 40, 320, 160); g.quadraticCurveTo(360, 280, 300, 400); g.strokeStyle = BONE2; g.lineWidth = 22; g.lineCap = "round"; g.stroke();
      // the lower jaw's back corner, a separate bone, hinged under the cheek
      g.beginPath(); g.moveTo(170, 300); g.quadraticCurveTo(300, 330, 320, 430); g.quadraticCurveTo(300, 500, 220, 500); g.quadraticCurveTo(170, 420, 170, 300); g.closePath(); fs(g, BONE, 9);
      g.beginPath(); g.ellipse(250, 200, 34, 22, 0.5, 0, Math.PI * 2); g.fillStyle = HOLE; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
    }, 1);
  }
  function brBrow() {   // the brow over his eye socket, seen from behind: a rounded boss of bone; the socket opens on its OUTER
    // face, looking out sideways (and a little forward), so from behind you see only its rim, never a hole looking back at you
    const W = 360, H = 300;
    return bake(W, H, (g) => {
      const boss = () => { g.beginPath(); g.moveTo(10, H - 4); g.quadraticCurveTo(24, 100, 170, 60); g.quadraticCurveTo(300, 30, 340, 140); g.quadraticCurveTo(356, 220, 350, H - 4); g.closePath(); };
      boss(); fs(g, BONE, 10);
      g.beginPath(); g.moveTo(50, H - 30); g.quadraticCurveTo(64, 130, 180, 96); g.strokeStyle = BONE2; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
      g.save(); boss(); g.clip();
      // the socket, seen three-quarters from behind: a big oval on the boss's outer-front, its deep inside showing
      g.beginPath(); g.ellipse(276, 168, 64, 86, 0.25, 0, Math.PI * 2); g.fillStyle = BONE2; g.fill(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.ellipse(290, 172, 44, 66, 0.25, 0, Math.PI * 2); g.fillStyle = HOLE; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.ellipse(302, 178, 24, 42, 0.25, 0, Math.PI * 2); g.fillStyle = HOLED; g.fill();
      g.restore(); boss(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
    }, 1);
  }
  // the Brachio across the valley, side-on (Hoodoo Digs' own skeleton, the game's long neck), facing left: from the
  // ribcage stretch you're driving back the way you came, so his head points back toward where you climbed him
  function brachioFar() {
    const W = 1000, H = 1040;
    return bake(W, H, (g) => {
      const fa = FA(); if (!fa) return;
      // his legs spread out under him (Hoodoo Digs' four legs are one piece: stretched about their middle, so the hind
      // pair stand under his hips and the front pair under his shoulders), drawn behind his body, then the rest
      const b = fa.skelBox("brachio"), P = (n) => fa.piece("brachio-" + n);
      const svg = wrapSvg(b, `<g transform="translate(111 0) scale(1.32 1) translate(-111 0)">${P("legs")}</g>` + P("tail") + P("body") + P("neck") + P("skull"));
      g.save(); g.translate(W, 0); g.scale(-1, 1);
      const k = (W - 40) / b[2]; svgDraw(g, svg, 20, H - 10 - b[3] * k, b[2] * k, b[3] * k, b);
      g.restore();
      ell(g, W / 2, H - 14, W * 0.36, 10); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
    }, 1);
  }

  // ---------- the T. rex ribcage ----------
  const RW = 1000, RH = 760;   // the rib arch's canvas (1 px = 5.2 world units: the arch spans 5200, 3950 high)
  function rexRib(n) {   // a pair of ribs arching over the road from the clay either side, meeting his spine at the top
    return bake(RW, RH, (g) => {
      g.lineJoin = "round";
      const span = 360 - Math.abs(n - 4.5) * 6, top = 70 + Math.abs(n - 4.5) * 9, cx = RW / 2;
      for (const sd of [-1, 1]) {
        const path = () => { g.beginPath(); g.moveTo(cx + sd * 30, top + 20); g.bezierCurveTo(cx + sd * (span * 0.9), top - 10, cx + sd * (span + 70), top + 240, cx + sd * (span + 30), RH - 30); };
        path(); g.lineCap = "round"; g.strokeStyle = O; g.lineWidth = 60; g.stroke(); path(); g.strokeStyle = BONE; g.lineWidth = 44; g.stroke();
        g.beginPath(); g.moveTo(cx + sd * 80, top + 34); g.bezierCurveTo(cx + sd * (span * 0.88), top + 8, cx + sd * (span + 58), top + 240, cx + sd * (span + 20), RH - 60); g.strokeStyle = BONE2; g.lineWidth = 14; g.stroke();   // its inner edge, a tan tone
        g.beginPath(); g.ellipse(cx + sd * (span + 30), RH - 18, 70, 18, 0, Math.PI, 0); g.closePath(); fs(g, CLAY2, 5);
        circ(g, cx + sd * 66, top + 22, 30); fs(g, BONE, 7); circ(g, cx + sd * 72, top + 28, 13); g.fillStyle = BONE2; g.fill();   // the rib's knobbly head, where it meets the spine
      }
      // the vertebra at the top: its spine up, a wing either side, the round centrum
      for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx + sd * 52, top + 2, 30, 15, sd * 0.4, 0, Math.PI * 2); fs(g, BONE, 6); }
      rr(g, cx - 20, top - 62, 40, 74, 18); fs(g, BONE, 7); rr(g, cx + 2, top - 50, 10, 50, 5); g.fillStyle = BONE2; g.fill();
      circ(g, cx, top + 26, 48); fs(g, BONE, 8); circ(g, cx, top + 26, 19); fs(g, HOLE, 4);
    }, 1);
  }
  function rexPelvis() {   // the way in: his hips, a heavier arch: broad hip blades fanning up either side, a socket in each, the pubis down to the clay
    return bake(RW, RH, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      const cx = RW / 2;
      for (const sd of [-1, 1]) {
        g.beginPath(); g.moveTo(cx + sd * 330, 250); g.bezierCurveTo(cx + sd * 420, 380, cx + sd * 430, 560, cx + sd * 400, RH - 30); g.strokeStyle = O; g.lineWidth = 80; g.stroke(); g.strokeStyle = BONE; g.lineWidth = 64; g.stroke();
        g.beginPath(); g.moveTo(cx + sd * 362, 310); g.bezierCurveTo(cx + sd * 440, 410, cx + sd * 446, 560, cx + sd * 420, RH - 70); g.strokeStyle = BONE2; g.lineWidth = 18; g.stroke();
        g.beginPath(); g.ellipse(cx + sd * 400, RH - 18, 86, 20, 0, Math.PI, 0); g.closePath(); fs(g, CLAY2, 5);
        const blade = () => { g.beginPath(); g.moveTo(cx + sd * 50, 230); g.bezierCurveTo(cx + sd * 40, 120, cx + sd * 140, 40, cx + sd * 300, 44); g.bezierCurveTo(cx + sd * 440, 48, cx + sd * 476, 140, cx + sd * 450, 220);
          g.bezierCurveTo(cx + sd * 430, 280, cx + sd * 360, 296, cx + sd * 300, 280); g.bezierCurveTo(cx + sd * 220, 262, cx + sd * 120, 252, cx + sd * 50, 230); g.closePath(); };
        blade(); g.fillStyle = BONE; g.fill();
        g.save(); blade(); g.clip(); g.beginPath(); g.moveTo(cx + sd * 30, 200); g.bezierCurveTo(cx + sd * 200, 176, cx + sd * 380, 196, cx + sd * 490, 150); g.lineTo(cx + sd * 490, 320); g.lineTo(cx + sd * 30, 320); g.closePath(); g.fillStyle = BONE2; g.fill(); g.restore();
        g.beginPath(); g.moveTo(cx + sd * 130, 112); g.quadraticCurveTo(cx + sd * 270, 72, cx + sd * 410, 116); g.strokeStyle = BONED; g.lineWidth = 10; g.stroke();   // the ridge along the blade's top
        blade(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
        circ(g, cx + sd * 340, 246, 46); fs(g, BONE2, 8); circ(g, cx + sd * 340, 246, 25); fs(g, HOLE, 5);   // the hip socket
      }
      rr(g, cx - 22, 30, 44, 90, 18); fs(g, BONE, 7);
      circ(g, cx, 150, 60); fs(g, BONE, 8); g.save(); circ(g, cx, 150, 60); g.clip(); g.fillStyle = BONE2; g.fillRect(cx - 70, 162, 140, 60); g.restore(); circ(g, cx, 150, 60); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      circ(g, cx, 146, 22); fs(g, HOLE, 5);
    }, 1);
  }
  function rexSpine() {   // a short run of his backbone overhead between the ribs: three vertebrae stacked with darker discs between, each
    // a pinched drum of bone with a round side wing either side, a stubby spine on top
    return bake(300, 240, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      const cx = 150, B = [[16, 56, 0.86], [86, 60, 0.94], [160, 64, 1]];   // [top y, height, width scale] of each body, smaller toward the top
      rr(g, cx - 18, 4, 36, 30, 14); fs(g, BONE, 6); g.fillStyle = BONE2; g.fillRect(cx + 2, 10, 10, 20);   // the top spine nub
      for (let i = 0; i < 2; i++) {   // the discs between the bodies: narrower, darker, sunk in
        const y = B[i][0] + B[i][1] - 6, w = 96 * B[i][2];
        rr(g, cx - w / 2, y, w, B[i + 1][0] - y + 6, 8); fs(g, BONED, 6);
      }
      for (const [y, h, s] of B) {
        const w = 132 * s;
        for (const sd of [-1, 1]) {   // the side wings (transverse processes): a short arm and a round end
          g.beginPath(); g.moveTo(cx + sd * w * 0.4, y + h * 0.5); g.lineTo(cx + sd * (w * 0.5 + 26 * s), y + h * 0.42); g.strokeStyle = O; g.lineWidth = 26 * s; g.stroke(); g.strokeStyle = BONE2; g.lineWidth = 14 * s; g.stroke();
          circ(g, cx + sd * (w * 0.5 + 30 * s), y + h * 0.42, 13 * s); fs(g, BONE, 5);
        }
        const body = () => { g.beginPath(); g.moveTo(cx - w / 2, y + 10); g.quadraticCurveTo(cx - w / 2 + 12, y + h * 0.5, cx - w / 2, y + h - 10); g.quadraticCurveTo(cx - w / 2, y + h, cx - w / 2 + 12, y + h);
          g.lineTo(cx + w / 2 - 12, y + h); g.quadraticCurveTo(cx + w / 2, y + h, cx + w / 2, y + h - 10); g.quadraticCurveTo(cx + w / 2 - 12, y + h * 0.5, cx + w / 2, y + 10);
          g.quadraticCurveTo(cx + w / 2, y, cx + w / 2 - 12, y); g.lineTo(cx - w / 2 + 12, y); g.quadraticCurveTo(cx - w / 2, y, cx - w / 2, y + 10); g.closePath(); };
        body(); g.fillStyle = BONE; g.fill();
        g.save(); body(); g.clip(); g.fillStyle = BONE2; g.fillRect(cx - w, y + h * 0.62, w * 2, h); g.fillRect(cx + w * 0.22, y - 4, w, h + 8);   // shade low and right
        g.fillStyle = BONED; rr(g, cx - w * 0.3, y + h * 0.3, w * 0.6, h * 0.22, h * 0.11); g.fill(); g.restore();   // the pinched waist
        body(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      }
    }, 1);
  }
  function rexLeg() {   // his hind leg in a dig pit: chunky thigh and shin bones with knob ends, a foot of three round-ended toes, a find tag
    return bake(560, 420, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      foot(g, 280, 412, 250, 9);
      g.beginPath(); g.ellipse(290, 350, 250, 56, 0, 0, Math.PI * 2); fs(g, "#c9ad82", 6);
      longBone(g, 300, 296, 120, 140, 62);
      longBone(g, 452, 250, 302, 300, 48);
      for (const [x2, y2] of [[512, 316], [478, 336], [526, 280]]) longBone(g, 458, 256, x2, y2, 22);
      g.beginPath(); g.moveTo(20, 412); g.quadraticCurveTo(160, 360, 300, 378); g.quadraticCurveTo(450, 362, 540, 412); g.closePath(); fs(g, CLAY2, 6);
      tag(g, 64, 400, 1.3, "No. 9");
    }, 1);
  }
  function rexArm() {   // his little arm in a dig pit: two chunky bones and two short round-ended fingers
    return bake(240, 220, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      g.beginPath(); g.ellipse(124, 186, 108, 26, 0, 0, Math.PI * 2); fs(g, "#c9ad82", 4);
      longBone(g, 122, 132, 44, 62, 32);
      longBone(g, 178, 160, 128, 136, 24);
      longBone(g, 186, 160, 214, 168, 13); longBone(g, 182, 166, 202, 190, 13);
      g.beginPath(); g.moveTo(10, 216); g.quadraticCurveTo(120, 186, 232, 216); g.closePath(); fs(g, CLAY2, 4);
    }, 1);
  }
  function rexNeck() {   // his neck: a chain of vertebrae, smaller toward his skull, each with a little spine on top and a wing below
    return bake(560, 300, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      const P = [[34, 250, 42], [138, 222, 37], [242, 186, 33], [338, 152, 29], [428, 124, 25], [510, 106, 21]];
      for (const [x, y, r] of P) {   // the spines and wings first, so each vertebra sits over their roots
        g.beginPath(); g.moveTo(x - r * 0.4, y - r * 0.5); g.quadraticCurveTo(x - r * 0.5, y - r * 1.5, x - r * 0.12, y - r * 1.72); g.quadraticCurveTo(x + r * 0.26, y - r * 1.6, x + r * 0.36, y - r * 0.5); g.closePath(); fs(g, BONE, 6);
        g.beginPath(); g.ellipse(x + r * 0.25, y + r * 0.82, r * 0.72, r * 0.3, 0.5, 0, Math.PI * 2); fs(g, BONE2, 5);
      }
      for (let k = 0; k < P.length - 1; k++) { const [x1, y1, r1] = P[k], [x2, y2, r2] = P[k + 1]; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = O; g.lineWidth = (r1 + r2) * 0.6 + 12; g.stroke(); g.strokeStyle = BONE2; g.lineWidth = (r1 + r2) * 0.6; g.stroke(); }
      for (const [x, y, r] of P) { ell(g, x, y, r * 1.1, r * 0.86); fs(g, BONE, 7); ell(g, x + r * 0.2, y + r * 0.28, r * 0.55, r * 0.32); g.fillStyle = BONE2; g.fill(); }
      g.beginPath(); g.moveTo(0, 298); g.quadraticCurveTo(120, 230, 300, 280); g.lineTo(300, 298); g.closePath(); fs(g, CLAY2, 6);
    }, 1);
  }
  function rexSkull() {   // his skull, half-buried by the exit: Hoodoo Digs' own T. rex skull, side-on, facing right, sunk in the clay to
    // its jaw line (so no teeth show), a dig flag at the back of his head and a brush on the mound
    const W = 640, H = 420;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      const fa = FA(); foot(g, W / 2, H - 6, 290, 10);
      g.beginPath(); g.moveTo(34, 390); g.lineTo(34, 108); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 6; g.stroke();
      const fl = () => { g.beginPath(); g.moveTo(38, 108); g.lineTo(98, 116); g.lineTo(80, 132); g.lineTo(98, 148); g.lineTo(38, 152); g.closePath(); };
      fl(); g.fillStyle = RED; g.fill(); g.save(); fl(); g.clip(); g.fillStyle = "#cf5f48"; g.fillRect(36, 131, 70, 24); g.restore(); fl(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      const sk = fa && fa.DINO && fa.DINO.trex && fa.DINO.trex.parts.skull;
      if (sk) { const b = [172, 14, 70, 54], k = 8; svgDraw(g, wrapSvg(b, sk(SKK)), 40, 52, b[2] * k, b[3] * k); }
      g.beginPath(); g.moveTo(6, H - 4); g.quadraticCurveTo(14, 340, 90, 322); g.bezierCurveTo(200, 314, 360, 316, 450, 302); g.bezierCurveTo(520, 290, 560, 278, 592, 300); g.quadraticCurveTo(632, 330, W - 6, H - 4); g.closePath(); fs(g, CLAY2, 7);
      g.strokeStyle = "rgba(122,78,50,.25)"; g.lineWidth = 5; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(60 + k * 90, H - 54 + (k % 2) * 14); g.lineTo(94 + k * 90, H - 50 + (k % 2) * 14); g.stroke(); }
      brush(g, 470, 352, 0.12, 1.6);
    }, 1.5);
  }

  // ---------- round 2: more badlands ----------
  // a rounded badlands hill: soft humps in flat bands, cream, putty, ochre and grey, a thin coal seam, sage at its foot
  function hill(v) {
    const W = 1800, H = 640;
    return bake(W, H, (g) => {
      seed = 301 + v * 17; const hump = [];
      for (let i = 0; i < 4 + v; i++) hump.push([W * (0.3 + 0.4 * rnd()), W * (0.12 + 0.1 * rnd()), H * (0.45 + 0.45 * rnd())]);
      const top = (x) => { let y = H - 6; for (const [c, r, h] of hump) { const d = Math.abs(x - c) / r; if (d < 1) y = Math.min(y, H - 6 - h * Math.cos(d * Math.PI / 2)); } return y; };
      const edge = () => { g.beginPath(); g.moveTo(0, H - 4); for (let x = 0; x <= W; x += 12) g.lineTo(x, top(x)); g.lineTo(W, H - 4); g.closePath(); };
      edge(); g.save(); g.clip();
      const L = [[0, CREAM], [0.16, PUTTY], [0.27, OCHRE], [0.36, COAL], [0.385, CREAM], [0.5, GREY], [0.6, OCHRED], [0.7, CREAM], [0.8, PUTTY], [0.9, CLAY2]];
      for (let n = 0; n < L.length; n++) {
        const [a, c] = L[n], b = n + 1 < L.length ? L[n + 1][0] : 1.01;
        g.fillStyle = c; g.beginPath();
        for (let x = 0; x <= W; x += 20) g.lineTo(x, H * (0.06 + a * 0.94) + Math.sin(x * 0.004 + v + n) * 10);
        for (let x = W; x >= 0; x -= 20) g.lineTo(x, H * (0.06 + b * 0.94) + Math.sin(x * 0.004 + v + n + 1) * 10);
        g.closePath(); g.fill();
      }
      g.strokeStyle = "rgba(122,78,50,.22)"; g.lineWidth = 4;   // little runnels down the slopes
      for (let k = 0; k < 18; k++) { const x = rnd() * W, y = top(x) + 20; if (y > H - 60) continue; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y + 50, x + 4, y + 90 + rnd() * 80); g.stroke(); }
      for (let x = 10; x < W; x += 16 + rnd() * 30) { circ(g, x, H - 12 - rnd() * 14, 9 + rnd() * 9); g.fillStyle = rnd() < 0.5 ? SAGE : SAGED; g.fill(); }
      g.restore(); g.beginPath(); g.moveTo(0, H - 4); for (let x = 0; x <= W; x += 12) g.lineTo(x, top(x)); g.lineTo(W, H - 4); g.strokeStyle = O; g.lineWidth = 7; g.stroke();   // (no line along its foot)
    }, 1);
  }
  // a fossil half-buried by the road: a big vertebra, a leg bone's end with a little brush, a curl of an ammonite
  function buried(v) {   // a fossil half-buried by the road: crossed bones with a brush, a trowel and a tag; a leg bone's end with a brush; an ammonite
    const W = 300, H = 150;
    return bake(W, H, (g) => {
      g.lineJoin = "round";
      g.beginPath(); g.ellipse(W / 2, H - 26, 130, 22, 0, 0, Math.PI * 2); fs(g, "#d9c49c", 4);
      if (v === 0) {
        longBone(g, 52, H - 40, 196, H - 64, 18);
        longBone(g, 100, H - 76, 172, H - 30, 14);
        tag(g, 254, H - 20, 0.95, "7");
      }
      else if (v === 1) { g.beginPath(); g.moveTo(70, H - 40); g.lineTo(210, H - 64); g.strokeStyle = O; g.lineWidth = 28; g.lineCap = "round"; g.stroke(); g.strokeStyle = BONE; g.lineWidth = 17; g.stroke(); circ(g, 216, H - 74, 17); fs(g, BONE, 5); circ(g, 220, H - 52, 15); fs(g, BONE, 5);
        g.beginPath(); g.moveTo(250, H - 30); g.lineTo(270, H - 80); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 5; g.stroke(); rr(g, 262, H - 96, 20, 20, 5); fs(g, RED, 3); }
      else { circ(g, 150, H - 52, 44); fs(g, "#efd9b0", 6); g.beginPath(); for (let a = 0; a < Math.PI * 5; a += 0.15) { const r = 4 + a * 2.6; g.lineTo(150 + Math.cos(a) * r, H - 52 + Math.sin(a) * r * 0.95); } g.strokeStyle = OCHRED; g.lineWidth = 5; g.stroke(); }
      g.beginPath(); g.moveTo(16, H - 22); g.quadraticCurveTo(W / 2, H - 2, W - 16, H - 22); g.lineTo(W - 16, H - 2); g.lineTo(16, H - 2); g.closePath(); fs(g, "#d9c49c", 4);
      if (v === 0) { brush(g, 78, H - 20, 0.12, 0.8); trowel(g, 196, H - 22, -0.18, 0.8); }
    });
  }
  // THE HEAD, seen from behind as you come up onto it (see the note at boneRoad): the back of his domed crest rising in
  // the middle (the road runs straight up its back), the sides of his skull lower either side with his eye sockets set
  // into them, seen three-quarters from behind so they look out and forward, and below each a peek of his tooth row,
  // the edge of his snout running on ahead. v1: a taller, narrower crest.
  function headBack(v) {
    const W = 800, H = 460, cx = W / 2, top = v ? 16 : 34, PALE = "#faf1e0";
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      // one skull growing out of the last vertebra: a narrow rounded base (no ground line: the road runs straight on up),
      // flaring out to his cheekbones at the eye sockets, then his domed crest, narrower, rising on top
      const side = (sd) => [[cx + sd * 150, H], [cx + sd * 170, H - 70], [cx + sd * 300, H - 150], [cx + sd * 392, H - 210],   // base, cheek, cheekbone tip
        [cx + sd * 360, H - 270], [cx + sd * 250, H - 290], [cx + sd * 200, top + 120], [cx + sd * 130, top + 6]];   // socket's top, dome flank, dome top
      const sil = (closed) => {
        const L = side(-1), R = side(1);
        g.beginPath(); g.moveTo(L[0][0], L[0][1]);
        g.bezierCurveTo(L[1][0], L[1][1], L[2][0], L[2][1], L[3][0], L[3][1]);
        g.bezierCurveTo(L[4][0] - 30, L[4][1] - 10, L[5][0] - 20, L[5][1] + 10, L[5][0], L[5][1]);
        g.bezierCurveTo(L[6][0], L[6][1], L[7][0], L[7][1], cx, top);
        g.bezierCurveTo(R[7][0], R[7][1], R[6][0], R[6][1], R[5][0], R[5][1]);
        g.bezierCurveTo(R[5][0] + 20, R[5][1] + 10, R[4][0] + 30, R[4][1] - 10, R[3][0], R[3][1]);
        g.bezierCurveTo(R[2][0], R[2][1], R[1][0], R[1][1], R[0][0], R[0][1]);
        if (closed) g.closePath(); };
      sil(true); g.fillStyle = PALE; g.fill();
      g.save(); sil(true); g.clip();
      // the crest's flanks, a touch darker; the road's line carried faintly up its middle
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * 120, top + 40); g.quadraticCurveTo(cx + sd * 240, H - 300, cx + sd * 230, H - 240); g.lineTo(cx + sd * 400, H - 240); g.lineTo(cx + sd * 400, top); g.closePath(); g.fillStyle = BONE; g.fill(); }
      g.beginPath(); g.moveTo(cx - 140, H); g.quadraticCurveTo(cx - 90, top + 140, cx - 40, top + 30); g.lineTo(cx + 40, top + 30); g.quadraticCurveTo(cx + 90, top + 140, cx + 140, H); g.closePath(); g.fillStyle = "#fdf7ea"; g.fill();
      // faint bone seams over the dome
      g.strokeStyle = BONE2; g.lineWidth = 5;
      g.beginPath(); g.moveTo(cx - 150, top + 110); g.quadraticCurveTo(cx, top + 70, cx + 150, top + 110); g.stroke();
      g.beginPath(); g.moveTo(cx - 200, H - 250); g.quadraticCurveTo(cx, H - 290, cx + 200, H - 250); g.stroke();
      g.restore();
      // the eye sockets: big dark round-triangular holes high on his sides behind the crest, each with a raised pale rim,
      // turned so you see they open forward; a cheekbone ridge and the jaw-hinge line run forward below each
      for (const sd of [-1, 1]) {
        const ex = cx + sd * 312, ey = H - 232;
        const hole = (r) => { g.beginPath(); g.moveTo(ex - sd * r * 0.9, ey - r * 0.9); g.quadraticCurveTo(ex + sd * r * 1.1, ey - r * 1.1, ex + sd * r * 0.9, ey + r * 0.2); g.quadraticCurveTo(ex + sd * r * 0.2, ey + r * 1.2, ex - sd * r * 0.7, ey + r * 0.6); g.quadraticCurveTo(ex - sd * r * 1.2, ey - r * 0.1, ex - sd * r * 0.9, ey - r * 0.9); g.closePath(); };
        hole(58); g.fillStyle = PALE; g.fill(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
        hole(40); g.fillStyle = HOLED; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        g.beginPath(); g.moveTo(ex - sd * 10, ey - 30); g.quadraticCurveTo(ex + sd * 26, ey - 30, ex + sd * 28, ey + 4); g.strokeStyle = "#6e4a36"; g.lineWidth = 10; g.stroke();   // the hollow's deep side
        g.beginPath(); g.moveTo(cx + sd * 170, H - 120); g.quadraticCurveTo(cx + sd * 280, H - 150, cx + sd * 370, H - 196); g.strokeStyle = BONE2; g.lineWidth = 12; g.stroke();   // cheekbone
        g.beginPath(); g.moveTo(cx + sd * 172, H - 60); g.quadraticCurveTo(cx + sd * 250, H - 96, cx + sd * 300, H - 140); g.strokeStyle = O; g.lineWidth = 5; g.stroke();   // the jaw hinge's line, running forward
      }
      // the nostril arch at the very top: a small bony lip at the takeoff, a dark slit of the nasal opening beyond
      g.beginPath(); g.ellipse(cx, top + 26, 46, 10, 0, 0, Math.PI * 2); g.fillStyle = HOLED; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(cx - 70, top + 44); g.quadraticCurveTo(cx, top + 22, cx + 70, top + 44); g.strokeStyle = BONE; g.lineWidth = 12; g.stroke();
      sil(false); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
    }, 2);
  }
  // THE HEAD side-on (option D): Hoodoo Digs' own Brachiosaurus skull, facing right (the way the neck bends), with the
  // top of his neck rising into the back of it
  function headSide() {
    const W = 1200, H = 820;
    return bake(W, H, (g) => {
      const fa = FA(); if (!fa) return;
      const b = fa.box("brachio-skull"), k = Math.min((W - 60) / b[2], (H - 60) / b[3]);
      svgDraw(g, wrapSvg(b, fa.piece("brachio-skull")), 40, H - 30 - b[3] * k, b[2] * k, b[3] * k);
      // his domed crest blended into the cranium as one skull (one outline over the top), and his eye socket as a flat
      // bony hollow; positions are the Hoodoo Digs skull's own (box x 164, y -10 once the neck lift is taken off)
      const T0 = H - 30 - b[3] * k, P = (x, y) => [40 + (x - 164) * k, T0 + (y + 10) * k];
      const tf = g.getTransform(), q0 = P(195, 12), px = g.getImageData(Math.round(q0[0] * tf.a + tf.e), Math.round(q0[1] * tf.d + tf.f), 1, 1).data, BN = `rgb(${px[0]},${px[1]},${px[2]})`;
      const top = () => { g.beginPath(); g.moveTo(...P(171, 6.4)); g.bezierCurveTo(...P(173.4, 0), ...P(177, -7), ...P(184.6, -7)); g.bezierCurveTo(...P(190.6, -7), ...P(193.6, -1), ...P(197.6, 6.2)); };
      top(); g.lineTo(...P(197.6, 10)); g.lineTo(...P(171, 10)); g.closePath(); g.fillStyle = BN; g.fill();
      top(); g.strokeStyle = O; g.lineWidth = 1.5 * k; g.lineCap = "round"; g.stroke();
      g.beginPath(); g.moveTo(...P(176, 6)); g.quadraticCurveTo(...P(182, 3), ...P(187, 5)); g.strokeStyle = BONED; g.lineWidth = 0.9 * k; g.stroke();   // a suture
      g.beginPath(); g.ellipse(...P(179, 10.4), 3.4 * k, 3.9 * k, 0, 0, Math.PI * 2); g.fillStyle = "#4a2e20"; g.fill(); g.strokeStyle = O; g.lineWidth = 1.3 * k; g.stroke();   // the eye socket: an empty hollow
      g.beginPath(); g.ellipse(...P(172.6, 14), 1.6 * k, 2.2 * k, 0.3, 0, Math.PI * 2); g.fillStyle = "#4a2e20"; g.fill(); g.strokeStyle = O; g.lineWidth = 1.1 * k; g.stroke();   // the opening behind it, by his jaw hinge
      g.beginPath(); g.ellipse(...P(185.4, -1.4), 2.4 * k, 1.6 * k, -0.17, 0, Math.PI * 2); g.fillStyle = HOLED; g.fill(); g.strokeStyle = O; g.lineWidth = 1.1 * k; g.stroke();   // the nasal opening on the crest
    }, 1);
  }
  // a neural spine of his neck: a rounded bony blade standing up off the edge of the vertebra
  function nSpine() {   // a forked neural spine (a sauropod's neck spines are paired): two narrow bony prongs on a base
    return bake(150, 140, (g) => {
      // a vertebra's neural spine: a tall thin blade of bone leaning back, notched and ridged, rising from its round centrum
      g.beginPath(); g.moveTo(52, 112); g.bezierCurveTo(50, 70, 60, 30, 86, 6); g.quadraticCurveTo(100, 0, 98, 16); g.bezierCurveTo(86, 40, 92, 80, 100, 112); g.closePath(); fs(g, BONE, 6);
      g.beginPath(); g.moveTo(74, 104); g.bezierCurveTo(70, 70, 76, 40, 88, 20); g.strokeStyle = BONE2; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.ellipse(75, 120, 50, 18, 0, 0, Math.PI * 2); fs(g, BONE2, 6);   // its centrum, the round body of the vertebra
    }, 1);
  }
  // (head option C) the raised bony bar of his nasal arch
  function nArch() {
    return bake(400, 160, (g) => {
      g.beginPath(); g.moveTo(10, 154); g.quadraticCurveTo(200, -40, 390, 154); g.lineTo(330, 154); g.quadraticCurveTo(200, 40, 70, 154); g.closePath(); fs(g, BONE, 8);
    }, 1);
  }

  // ---------- the sky: a pale prairie sky in flat bands, clouds, rounded banded badlands hills ----------
  let sky = null, TR = null, now = 0, frame = 0;
  function stratus(k, cw, DPR) {   // a long flat prairie cloud: low soft humps on a flat base, cream with one darker lower tone, no gloss
    const ch = cw * 0.3, res = Math.min(4, DPR * 2);
    const c = A.bake(cw, ch, (g) => {
      const s = cw / 240, lw = Math.max(1.5, 2.4 * s), b = ch - lw * 1.5;
      const H = [[0.2, 0.42], [0.38, 0.16 + k * 0.08], [0.6, 0.26], [0.78, 0.4 - k * 0.06], [0.94, 0.62]];
      const path = () => { g.beginPath(); g.moveTo(cw * 0.05, b); g.quadraticCurveTo(cw * 0.01, b, cw * 0.02, b - ch * 0.16);
        let px = 0.02, py = b - ch * 0.16;
        for (const [x, y] of H) { const X = cw * x, Y = ch * y; g.quadraticCurveTo((px + X) / 2, Math.min(py, Y) - ch * 0.12, X, Y); px = X; py = Y; }
        g.quadraticCurveTo(cw * 0.995, ch * 0.7, cw * 0.97, b - 1); g.quadraticCurveTo(cw * 0.96, b, cw * 0.93, b); g.closePath(); };
      path(); g.fillStyle = PAINT; g.fill();
      g.save(); path(); g.clip(); g.fillStyle = "#e9eef0"; g.beginPath(); g.moveTo(0, b - ch * 0.2); g.quadraticCurveTo(cw * 0.5, b - ch * 0.34, cw, b - ch * 0.22); g.lineTo(cw, ch); g.lineTo(0, ch); g.closePath(); g.fill(); g.restore();
      path(); g.strokeStyle = O; g.lineWidth = lw; g.lineJoin = "round"; g.stroke();
    }, res);
    return { img: c, w: cw, h: ch };
  }
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.4)), h = Math.round(H * 0.28);
    const hillsLayer = (seedv, amp, base, bands, line, sage) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      seed = seedv; const bumps = []; for (let i = 0; i < 9; i++) bumps.push([rnd(), 0.05 + rnd() * 0.07, 0.4 + rnd() * 0.6]);
      const top = (x) => { let v = 0; for (const [c0, hw, ht] of bumps) { const d = Math.abs(mod(x / w - c0 + 0.5, 1) - 0.5) / hw; if (d < 1.6) v = Math.max(v, ht * Math.cos(Math.min(1.57, d))); } return h * base - v * h * amp; };
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath();
      c.save(); c.clip();
      for (const [a, b, col] of bands) { c.fillStyle = col; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * a + Math.sin(x * 0.012 + seedv) * h * 0.012); for (let x = w; x >= 0; x -= 8) c.lineTo(x, h * b + Math.sin(x * 0.012 + seedv) * h * 0.012); c.closePath(); c.fill(); }
      if (sage) { for (let x = 6; x < w; x += 7 + rnd() * 11) { const y = h * (0.86 + rnd() * 0.12); circ(c, x, y, h * (0.012 + rnd() * 0.012)); c.fillStyle = rnd() < 0.5 ? SAGE : SAGED; c.fill(); } }
      c.restore();
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = 2; c.stroke();
    }, 1);
    const far = hillsLayer(5, 0.5, 0.82, [[0, 0.5, "#e3dccf"], [0.5, 0.56, "#d8cfc2"], [0.56, 0.62, "#ebd9bd"], [0.62, 1, "#e6ded2"]], "rgba(122,78,50,.3)", false);
    const mid = hillsLayer(11, 0.55, 0.9, [[0, 0.46, "#efe1c8"], [0.46, 0.52, "#d9cfc3"], [0.52, 0.545, "#9a877c"], [0.545, 0.64, "#e9c99a"], [0.64, 0.72, "#f2e6d0"], [0.72, 0.78, "#d6ccbf"], [0.78, 1, "#ecdcbf"]], "rgba(122,78,50,.5)", false);
    const near = hillsLayer(19, 0.36, 0.98, [[0, 0.62, "#f2e4c9"], [0.62, 0.66, "#8a7468"], [0.66, 0.76, "#e8c08c"], [0.76, 0.84, "#efe3cc"], [0.84, 1, "#e0d6c0"]], O, true);
    sky = { key: W + "x" + H + "x" + DPR, w, h, layers: [far, mid, near],
      clouds: [0, 1, 2, 3].map((k) => stratus(k % 2, W * [0.13, 0.17, 0.2, 0.26][k], DPR)) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  // the far valley floor, seen from up on the Brachio: flat bands on the ground plane at its real distances (so it
  // drifts by slowly, as far ground does), grey clay and sage, the river
  const VBAND = 2600, VCOL = ["#ebdfc6", "#e4d6ba", "#e9dcc1", "#ddd2bd", "#e6d8bc", "#d7d9bd", "#e6d3b0", "#dcd2c4", "#e9d7b8", "#d5d6b4"];
  const VRIVER = (b) => { const m = mod(b, 23); return m === 0 ? RIVER : m === 22 || m === 1 ? "#d6cfc0" : m === 11 ? COALL : null; };   // now and then the river, its grey banks, a coal seam
  function climbUp() {   // how high the camera is over the valley floor round the Brachio (0 off his bones)
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR) return 0;
    const pSeg = TR.at(me.z); if (!pSeg.bone) return 0;
    const pc = (me.z % TR.SEG) / TR.SEG; return Math.max(0, lerp(pSeg.p1.world.y, pSeg.p2.world.y, pc) - TR.brachio.yG);
  }
  function valley(g, W, H, hz) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR) return;
    const pSeg = TR.at(me.z), pc = (me.z % TR.SEG) / TR.SEG, y = lerp(pSeg.p1.world.y, pSeg.p2.world.y, pc);
    const jv = window.JUMPS && JUMPS.view ? JUMPS.view(me) : null, lift = jv && me.air ? jv.lift : 0;
    const hgt = y + R.K.camH + lift - TR.brachio.yG; if (hgt < 400) return;
    const H0 = H - Math.round(H * 0.42), camZ = me.z - R.K.camH * CAMD, k = CAMD * hgt * H0;
    let zNear = k / Math.max(1, H - hz); if (zNear < 1) zNear = 1;
    let b = Math.floor((camZ + zNear) / VBAND), yPrev = H + 2;
    for (let n = 0; n < 400; n++, b++) {
      const zf = (b + 1) * VBAND - camZ, yf = hz + k / zf;
      g.fillStyle = VRIVER(b) || VCOL[mod(b * 7, 10)]; g.fillRect(-20, yf, W + 40, yPrev - yf + 0.6);
      if (yPrev - yf < 1.2) { g.fillRect(-20, hz, W + 40, yf - hz + 1); break; }
      yPrev = yf;
    }
  }
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; frame++; slabN = 0; gclip = 1e9;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const hz = horizon;
    // flat bands, palest at the horizon
    g.fillStyle = SKY0; g.fillRect(-20, -20, W + 40, hz * 0.42 + 20);
    g.fillStyle = SKY1; g.fillRect(-20, hz * 0.42, W + 40, hz * 0.26);
    g.fillStyle = SKY2; g.fillRect(-20, hz * 0.68, W + 40, hz * 0.2);
    g.fillStyle = SKY3; g.fillRect(-20, hz * 0.88, W + 40, hz * 0.12 + 2);
    // THE CLIMB, faked the way the hamster wheel fakes its roll (Jaime 2026-12-27): the higher you are on his bones, the
    // further the badlands' hills sink below you (the near ones fastest), and the clouds come down round you, bigger
    const ue = 0;   // (round 4: no more climb; you drive at ground level inside him)
    for (let i = 0; i < 4; i++) {
      const cl = sky.clouds[i], cw = cl.w * (1 + ue * 0.7), ch = cl.h * (1 + ue * 0.7), x = mod(i * W * 0.43 + 60 - skyX * (0.04 + i * 0.01) + t * (2 + i), W + cw * 2) - cw;
      g.drawImage(cl.img, px(x, DPR), px(hz * (0.08 + i * 0.12 + ue * (0.1 + i * 0.1)), DPR), cw, ch);
    }
    const hy = hz - sky.h + 2;
    for (let li = 0; li < 3; li++) {
      const L = sky.layers[li], sp = [0.08, 0.16, 0.3][li], off = px(mod(-skyX * sp, sky.w), DPR), dy = px(ue * sky.h * [0.7, 0.95, 1.2][li], DPR);
      for (let kk = -1; kk <= 1; kk++) { const ox = off + kk * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L, ox, hy + dy, sky.w, sky.h); }
    }
    if (ue > 0.25) for (let i = 0; i < 3; i++) {   // up here, wisps of cloud below the skyline, drifting past
      const cl = sky.clouds[i], cw = cl.w * 1.6, ch = cl.h * 1.6, x = mod(i * W * 0.5 + 200 - skyX * (0.3 + i * 0.1) + t * 6, W + cw * 2) - cw;
      g.globalAlpha = clamp((ue - 0.25) * 2, 0, 1); g.drawImage(cl.img, px(x, DPR), px(hz * (0.7 + i * 0.08), DPR), cw, ch); g.globalAlpha = 1;
    }
    g.fillStyle = CLAY; g.fillRect(-20, hz, W + 40, H - hz + 20);
    if (ue > 0.3) for (let i = 0; i < 4; i++) {   // and clouds drifting by below you, over the canyon floor
      const cl = sky.clouds[i % 4], cw = cl.w * 2.2, ch = cl.h * 2.2, x = mod(i * W * 0.37 + 90 - skyX * (0.5 + i * 0.12) + t * 9, W + cw * 2) - cw;
      g.globalAlpha = clamp((ue - 0.3) * 1.6, 0, 0.85); g.drawImage(cl.img, px(x, DPR), px(hz + (H - hz) * (0.04 + i * 0.07), DPR), cw, ch); g.globalAlpha = 1;
    }
  }
  function drawHaze() { }

  // ---------- the road ----------
  const GROUND = { camp: [CLAY, "#e9dcc2"], hoodoos: ["#f1dfc0", "#ead6b4"], river: ["#e4ddd0", "#dcd4c5"], coulee: ["#e8dcc6", "#e0d3bb"], meadow: ["#e3dfbf", "#dcd7b5"],
    sage: ["#e3dfbf", "#dcd7b5"], field: [CLAY, "#e7d9bd"], ribs: ["#e4ddd0", "#dcd4c5"], quarry: ["#e6e0d6", "#ddd6ca"], trail: [CLAY, "#e9dcc2"], scree: [CREAM, OCHRE], brachio: [CLAY, "#e9dcc2"] };
  const SCREE = [CREAM, CREAM, "#f0dfc0", OCHRE, OCHRE, PUTTY, CREAM, "#ead2a8", GREY, CREAM, OCHRED, CREAM, COALL];
  const ROAD = ["#d9cbb0", "#d2c3a6"], KERB = [CREAM, RUST], VERGE = "#dccca9";
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  function band(g, x1, y1, w1, x2, y2, w2, side, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 + side * w1 * a, y1); g.lineTo(x1 + side * w1 * b, y1); g.lineTo(x2 + side * w2 * b, y2); g.lineTo(x2 + side * w2 * a, y2); g.closePath(); g.fill();
  }
  // the bones' slabs drawn this frame, near to far (for the hanging bones' clip: what's nearer hides them)
  const SLX1 = new Float32Array(400), SLY1 = new Float32Array(400), SLW1 = new Float32Array(400), SLX2 = new Float32Array(400), SLY2 = new Float32Array(400), SLW2 = new Float32Array(400);
  let slabN = 0, gclip = 1e9;
  const PER = { tail: 3, back: 5, neck: 4 };
  // THE HEAD (Jaime 2026-12-27; matched to Hoodoo Digs' own Brachiosaurus skull): you come up the back of his neck onto
  // the back of his skull. Piece by piece from there: the back of the skull (a little wider than the neck); the skull
  // at his eyes, widest, the eye sockets small and set into its sides (seen from above, looking out sideways); then his
  // domed crest rising, narrower, its flanks sloping down either side: the ramp you fly off; past its top the nasal
  // arch with his big nostril openings either side of the bony bar, and his broad snout running on ahead, nose down,
  // its tooth rows along both edges, rounded at the tip. One skull, facing the way he (and you) go.
  const SKW = [1.12, 1.24, 1.26, 1.0, 0.9], SKWALL = [0.04, 0.08, 0.08, 0.3, 0.38];
  function boneW(s, i) {
    const b = s.bone, T = TR && TR.brachio;
    if (b === "skull") return SKW[clamp(i - T.skull, 0, 4)];
    if (b === "snout") { const k = i - T.lip; return k >= 10 ? 0.5 : k >= 9 ? 0.82 : 0.96 - 0.01 * k; }
    const P = PER[b] || 4, ph = mod(i, P) / P;
    const base = b === "tail" ? 1.14 - 0.42 * clamp((i - T.tail) / (T.end - T.tail), 0, 1) : b === "back" ? 0.96 : 0.84 + 0.035 * clamp(i - (T.skull - 4), 0, 4);
    return base - 0.08 + 0.14 * (0.5 + 0.5 * Math.cos(ph * Math.PI * 2));   // pinched mid-bone, swelling at each joint
  }
  function sideWall(s, i) {
    const b = s.bone, T = TR.brachio;
    if (b === "skull") return SKWALL[clamp(i - T.skull, 0, 4)];
    if (b === "snout") { const k = i - T.lip; return k >= 10 ? 0.06 : k >= 9 ? 0.14 : 0.18; }
    return 0;
  }
  function hole(g, x, y, rx, ry, lw, deep) {
    g.beginPath(); g.ellipse(x, y, Math.max(0.6, rx), Math.max(0.6, ry), 0, 0, Math.PI * 2); g.fillStyle = HOLE; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    if (deep) { g.beginPath(); g.ellipse(x, y + ry * 0.15, rx * 0.55, ry * 0.6, 0, 0, Math.PI * 2); g.fillStyle = HOLED; g.fill(); }
  }
  function boneRoad(g, s, x1, y1, w1, x2, y2, w2, W) {
    const i = s.i, b = s.bone, T = TR.brachio, f1 = boneW(s, i), f2 = boneW(s, i + 1), o = Math.max(0.7 / Math.max(1, w1), 0.016);
    const e1 = sideWall(s, i), e2 = s.bone === "skull" && i === T.lip ? 0.3 : sideWall(s, i + 1), lw = Math.max(1, w1 * 0.014);
    if (b === "snout") { g.fillStyle = SCREE[0]; g.fillRect(0, y2, W, y1 - y2); }   // the hilltop just under his chin
    if (slabN < 400) { SLX1[slabN] = x1; SLY1[slabN] = y1; SLW1[slabN] = w1 * (f1 + e1 + 0.16); SLX2[slabN] = x2; SLY2[slabN] = y2; SLW2[slabN] = w2 * (f2 + e2 + 0.16); slabN++; }
    const F1 = f1 + e1, F2 = f2 + e2;
    // the outline, the bone, its shaded sides
    poly(g, x1 - w1 * (F1 + o), y1, x1 + w1 * (F1 + o), y1, x2 + w2 * (F2 + o), y2, x2 - w2 * (F2 + o), y2, O);
    poly(g, x1 - w1 * F1, y1, x1 + w1 * F1, y1, x2 + w2 * F2, y2, x2 - w2 * F2, y2, BONE);
    if (e1 > 0 || e2 > 0) for (const sd of [-1, 1]) poly(g, x1 + sd * w1 * f1, y1, x1 + sd * w1 * F1, y1, x2 + sd * w2 * F2, y2, x2 + sd * w2 * f2, y2, BONE2);   // the skull's flanks
    else { g.fillStyle = BONE2; g.beginPath();
      g.moveTo(x1 - w1 * f1, y1); g.lineTo(x1 - w1 * f1 * 0.86, y1); g.lineTo(x2 - w2 * f2 * 0.86, y2); g.lineTo(x2 - w2 * f2, y2); g.closePath();
      g.moveTo(x1 + w1 * f1, y1); g.lineTo(x1 + w1 * f1 * 0.86, y1); g.lineTo(x2 + w2 * f2 * 0.86, y2); g.lineTo(x2 + w2 * f2, y2); g.closePath(); g.fill(); }
    if (b === "skull" || b === "snout") {
      const k = i - T.skull, xm = lerp(x1, x2, 0.5), ym = lerp(y1, y2, 0.5), wm = lerp(w1, w2, 0.5), hh = Math.max(1, y1 - y2);
      if (b === "skull") pair(g, x1, y1, w1, x2, y2, w2, -0.012, 0.012, BONED);   // the suture down the middle of his skull roof
      if (b === "skull" && k === 0) pair(g, x1, y1, w1, x1, y1 - hh * 0.3, w1, 0, f1 * 0.9, BONED);   // the back edge of his skull, over the neck
      // his eye sockets, small, set into the sides of his skull (seen from above, looking out sideways), a brow over each
      if (b === "skull" && HEAD === "C" && (k === 1 || k === 2)) for (const sd of [-1, 1]) {
        const ex = xm + sd * wm * (lerp(f1 + e1, f2 + e2, 0.5) - 0.07), ey = k === 1 ? y2 + hh * 0.1 : ym + hh * 0.05;
        hole(g, ex, ey, wm * 0.085, hh * (k === 1 ? 0.55 : 0.6), lw, true);
        g.beginPath(); g.ellipse(ex - sd * wm * 0.05, ey, wm * 0.06, hh * 0.62, 0, sd > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, sd > 0 ? Math.PI * 1.5 : Math.PI * 0.5); g.strokeStyle = BONED; g.lineWidth = Math.max(1, wm * 0.03); g.stroke();
      }
      // his domed crest: a ridge line up its middle and the curve of its flanks
      if (b === "skull" && k >= 3) { pair(g, x1, y1, w1, x2, y2, w2, f1 * 0.98, f1 * 1.02, BONED); }
      // past its top: the nasal arch (the bony bar down the middle) with his big nostril openings either side
      if (b === "snout" && i - T.lip <= 2) {
        const q = i - T.lip;
        for (const sd of [-1, 1]) hole(g, xm + sd * wm * 0.4, q === 1 ? y2 + hh * 0.05 : ym - hh * 0.15, wm * 0.26, hh * (q === 1 ? 0.6 : 0.55), lw, q === 1);
        if (HEAD === "C" && q === 1) pair(g, x1, y1, w1, x2, y2, w2, -0.05, 0.05, BONE2);
      }
      // his tooth rows: little white peg teeth all along both edges of his snout
      if (b === "snout") {
        const n = 0, tl = 0;   // (no teeth along his sides: only round the tip of his nose, at the front)
        for (const sd of [-1, 1]) for (let t = 0; t < n; t++) {
          const q = (t + 0.5) / n, x = lerp(x1 + sd * w1 * F1, x2 + sd * w2 * F2, q), y = lerp(y1, y2, q), tw = lerp(w1, w2, q) * 0.028;
          rr(g, x - tw, y - tl * 0.2, tw * 2, tl, tw); g.fillStyle = PAINT; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, tw * 0.45); g.stroke();
        }
        if (i - T.lip === 10) for (let t = -2; t <= 2; t++) {   // and round the tip of his nose
          const x = x2 + t * w2 * 0.12, tw = w2 * 0.04, tl = Math.max(2, w2 * 0.09);
          rr(g, x - tw, y2 - tl * 0.1, tw * 2, tl, tw); g.fillStyle = PAINT; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, tw * 0.45); g.stroke();
        }
      }
      return;
    }
    pair(g, x1, y1, w1, x2, y2, w2, -0.03, 0.03, BONE2);   // the groove down the middle, between his neural spines
    const P = PER[b] || 4;
    if (mod(i, P) === 0) {   // a joint: the rounded end of one vertebra fitting into the next (a curved seam, not a rung)
      const jy = Math.max(1, (y1 - y2) * 0.35);
      g.beginPath(); g.moveTo(x1 - w1 * f1, y1); g.quadraticCurveTo(x1, y1 - jy * 2.4, x1 + w1 * f1, y1); g.lineTo(x1 + w1 * f1, y1 + 0.5); g.lineTo(x1 - w1 * f1, y1 + 0.5); g.closePath(); g.fillStyle = BONED; g.fill();
      g.beginPath(); g.moveTo(x1 - w1 * f1, y1); g.quadraticCurveTo(x1, y1 - jy * 2.4, x1 + w1 * f1, y1); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      if (false) {   // (the round ends of the vertebrae: read as knobs on stalks, so off), showing both sides at each joint (on his back, his ribs curve away instead)
        const kr = w1 * 0.13, ky = y1 - jy * 0.4;
        for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(x1 + sd * w1 * (f1 + 0.02), ky, kr, Math.max(1, kr * 0.55), 0, 0, Math.PI * 2); g.fillStyle = BONE; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(0.8, w1 * 0.014); g.stroke(); }
      }
    }
  }
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone, k5 = Math.floor(i / 5) % 2;
    s.gclip = gclip; s.slabN = slabN; s.gf = frame;
    if (s.bone) { boneRoad(g, s, x1, y1, w1, x2, y2, w2, W); return; }
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (z === "scree") { g.fillStyle = SCREE[mod(Math.floor(i / 4), SCREE.length)]; g.fillRect(0, y2, W, y1 - y2); }
    else { const base = GROUND[z] || GROUND.camp; g.fillStyle = base[k5]; g.fillRect(0, y2, W, y1 - y2); }
    gclip = Math.min(gclip, y2);
    if (s.seaL < 40) {   // the river on the left: a strip of grey clay, then the water with ripples
      const far = (x1 + 20) / Math.max(1, w1) + 2, L = s.seaL;
      band(g, x1, y1, w1, x2, y2, w2, -1, 1.18, L + 0.05, ["#d6cfc0", "#cfc8b8"][Math.floor(i / 6) % 2]);
      if (L < far) {
        band(g, x1, y1, w1, x2, y2, w2, -1, L, Math.max(L + 0.1, far + 4), Math.floor(i / 4 + now * 1.4) % 2 ? RIVER : RIVER2);
        const lap = 0.08 + 0.06 * Math.sin(i * 0.35 + now * 2.2);
        band(g, x1, y1, w1, x2, y2, w2, -1, L - lap * 0.5, L + lap, RIVERL);
        if (i % 5 === 0) band(g, x1, y1, w1, x2, y2, w2, -1, L + 1.4 + (i % 3) * 0.9, L + 1.7 + (i % 3) * 0.9, "rgba(255,255,255,.4)");
      }
    }
    if (z !== "scree" && i % 7 === 0 && y1 - y2 > 0.6) pair(g, x1, y1, w1, x2, y2, w2, 1.6, 2.2 + (i % 3) * 0.4, "rgba(169,186,128,.32)");   // patches of sage-green in the clay
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.2, VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, "#9a6e50");
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    if (s.print) {   // THE FOOTPRINT TRAIL: a big three-toed dinosaur's tracks pressed into the road, left, right (each over 3 pieces)
      const sd = s.print.sd, part = s.print.part, c1 = x1 + sd * w1 * 0.42, c2 = x2 + sd * w2 * 0.42, u1 = w1 * 0.22, u2 = w2 * 0.22;
      g.lineCap = "round"; const RIM = "#f1e9d8", PIT = "#a98f68";
      for (const [col, grow] of [[RIM, 1.35], [PIT, 1]]) {   // a light rim pushed up round each sunken print
        g.fillStyle = col; g.strokeStyle = col;
        if (part === 0) { g.beginPath(); g.ellipse((c1 + c2) / 2, (y1 + y2) / 2, (u1 + u2) * 0.5 * grow, Math.max(1, (y1 - y2) * 0.5 * grow), 0, 0, Math.PI * 2); g.fill(); }
        else for (const t of [-1, 0, 1]) {
          const a1 = part === 1 ? 0.3 : 1.2, a2 = part === 1 ? 1.2 : 2.1, tw = (part === 1 ? 0.5 : 0.34) * (u1 + u2) * 0.5 * grow;
          g.beginPath(); g.moveTo(c1 + t * u1 * a1, y1 + 0.5); g.lineTo(c2 + t * u2 * a2, y2 + (part === 2 ? (y1 - y2) * 0.2 : 0)); g.lineWidth = Math.max(1, tw); g.stroke();
        }
      }
    }
  }

  // ---------- special: what the plain sprite() can't do ----------
  // a hanging or standing bone of the Brachio: clipped so the nearer slabs (and nearer ground) hide it, never the far valley
  function boneClip(g, s, clip, W) {
    g.save(); g.beginPath();
    if (!s || s.gf !== frame) { g.rect(-20, -20, W + 40, clip + 20); g.clip(); return; }
    g.rect(-20, -20, W + 40, Math.min(1e5, s.gclip) + 20);
    const n = Math.min(slabN, s.slabN + 1);
    if (n > 0) {
      g.moveTo(SLX1[0] - SLW1[0], SLY1[0] + 1);
      for (let k = 0; k < n; k++) g.lineTo(SLX2[k] - SLW2[k], SLY2[k]);
      for (let k = n - 1; k >= 0; k--) g.lineTo(SLX2[k] + SLW2[k], SLY2[k]);
      g.lineTo(SLX1[0] + SLW1[0], SLY1[0] + 1); g.closePath();
    }
    g.clip("evenodd");
  }
  function hang(g, m, sx, sy, w, anchor, flip) {   // a picture w wide, its top (anchor 0) or bottom (anchor 1) at sy
    const im = A.pick(m, w * DPRn), h = w * m[0].height / m[0].width, y = sy - h * anchor;
    if (sx + w < -20 || sx - w > cw0 + 20 || w < 1.5) return;
    if (flip) { g.save(); g.translate(sx, 0); g.scale(-1, 1); g.drawImage(im, -w / 2, y, w, h); g.restore(); } else g.drawImage(im, sx - w / 2, y, w, h);
  }
  // the top of his domed crest against the sky (the kicker you fly off) and his nose, the arch of bone over his
  // nostrils standing up at the front of it, pointing the way he faces. Drawn as a sprite (after the road, so the far
  // ground beyond the crest can't paint over it), and left out once you're past the crest, so it never covers your kart
  function crest(g, s, SP) {
    if (HEAD === "C") return;
    const R = window.__racer, me = R && R.player && R.player(); if (!me || s.gf !== frame) return;
    const p2 = s.p2.screen, x2 = p2.x, y2 = p2.y, w2 = p2.w; if (w2 < 1) return;
    // once you're over the top it sinks away under you (in a few frames), so it never stands in front of your kart
    const q = clamp((me.z - (s.i + 1) * TR.SEG + 120) / (2.5 * TR.SEG), 0, 1); if (q >= 1) return;
    const D = HEAD === "D", m = SP[D ? "hbheadside" : HEAD === "B" ? "hbhead1" : "hbhead"], w = w2 * (D ? 1.8 : 2.3), h = w * m[0].height / m[0].width, im = A.pick(m, w * DPRn);
    const hx = D ? x2 - w * 0.26 : x2 - w / 2, sink = D ? 0.02 : 0;   // side-on: his domed crest over the road, his snout on round the bend; his jaw is below the road
    g.save(); g.beginPath(); g.rect(-20, -20, cw0 + 40, y2 + 21 + w2 * 0.02); g.clip();
    const iy = y2 + w2 * 0.02 - h * (1 - q - sink);
    if (D) {   // the road runs on up the back of his skull onto the crown of his crest: a deck strip narrowing to the top
      const tx = hx + w * 0.18, ty = iy + h * 0.6, by = y2 + w2 * 0.02;   // (onto the back of his cranium; his crest rises beyond)
      g.beginPath(); g.moveTo(x2 - w2 * 0.5, by); g.bezierCurveTo(x2 - w2 * 0.45, by - (by - ty) * 0.25, tx - w * 0.09, ty + (by - ty) * 0.2, tx - w * 0.06, ty + h * 0.02); g.lineTo(tx + w * 0.06, ty - h * 0.05);
      g.bezierCurveTo(tx + w * 0.09, ty + (by - ty) * 0.2, x2 + w2 * 0.45, by - (by - ty) * 0.25, x2 + w2 * 0.5, by); g.closePath();
      g.fillStyle = BONE; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, w2 * 0.012); g.stroke();
      g.save(); g.clip(); g.strokeStyle = BONE2; g.lineWidth = Math.max(1, w2 * 0.008);
      for (let k = 1; k < 6; k++) { const yy = by - (by - ty) * (k / 6) ** 0.8; g.beginPath(); g.moveTo(x2 - w2, yy); g.lineTo(x2 + w2, yy); g.stroke(); }
      g.restore();
      // the neck's last vertebrae: round joint knobs along both edges of the ramp
      for (let k = 1; k < 5; k++) { const f = k / 5, yy = by - (by - ty) * f, e = (1 - f) * w2 * 0.5 + f * w * 0.06;
        for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(tx + w * 0.01 + (x2 - tx) * (1 - f) + sd * e, yy, w2 * 0.05 * (1 - f * 0.6), w2 * 0.03 * (1 - f * 0.6), 0, 0, Math.PI * 2); g.fillStyle = BONE; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, w2 * 0.008); g.stroke(); } }
    }
    g.drawImage(im, hx, iy, w, h);   // (his skull over the ramp's top, so the road runs on into the back of his head)
    if (D) {   // and the road carried on over the back of his cranium to the foot of his crest: a lighter deck strip on his roof
      const P = (u, v) => [hx + w * u, iy + h * v];
      g.beginPath(); g.moveTo(...P(0.085, 0.56)); g.quadraticCurveTo(...P(0.09, 0.42), ...P(0.17, 0.38)); g.lineTo(...P(0.27, 0.3));
      g.quadraticCurveTo(...P(0.25, 0.4), ...P(0.2, 0.45)); g.quadraticCurveTo(...P(0.14, 0.5), ...P(0.13, 0.6)); g.closePath();
      g.fillStyle = "#f6e7c6"; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, w2 * 0.01); g.stroke();
    }

    g.restore();
  }
  let DPRn = 2, cw0 = 800;
  const CLIFF = [{ kinds: ["hbcliff0", "hbcliff1"], W: 1500, gap: 6, inset: 0, flip: true }];
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind; if (k.charCodeAt(0) !== 104 || k.charCodeAt(1) !== 98) return false;   // "hb..."
    DPRn = DPR; cw0 = g.canvas.width / DPR;
    if (k === "hbcliff0" && window.SCENE.kit.picWalls(g, sp, sx, sy, ww, clip, SP, DPR, CLIFF)) return true;
    const s = TR && TR.segs[sp.seg != null ? sp.seg : 0];
    if (sp.floor != null && k !== "hbleg") {   // far below on the valley floor, beside his bones
      const sc = ww / ((WW[k] || 600) * cw0 / 2), chh = g.canvas.height / DPR, hz = Math.round(chh * 0.42);
      const fy = sy + sc * (s.p1.world.y - sp.floor) * (chh - hz);
      if (fy < -50 || ww < 0.8) return true;
      boneClip(g, s, Math.min(clip, 1e5), cw0); draw(SP[k], sx, fy, ww, 1e5); g.restore(); return true;
    }
    if (k === "hbnarch") { if (HEAD === "C") draw(SP.hbnarch, sx, sy, ww, clip); return true; }
    if (k === "hbbrow") return true;
    if (k === "hbleg") {   // his legs, from the valley floor up to the underside of his body
      const sc = ww / (WW.hbleg * cw0 / 2), chh = g.canvas.height / DPR, hz = Math.round(chh * 0.42);
      const fy = sy + sc * (s.p1.world.y - sp.floor + 30) * (chh - hz);   // his feet on the valley floor
      const top = sy + sc * 200 * (chh - hz), w = ww;
      if (fy - top < 2) return true;
      boneClip(g, s, clip, cw0);
      const m = SP.hbleg, im = A.pick(m, w * DPR);
      if (sx + w > -20 && sx - w < cw0 + 20) g.drawImage(im, sx - w / 2, top, w, fy - top);
      g.restore(); return true;
    }
    if (k === "hbrib" || k === "hbchev" || k === "hbcerv" || k === "hbjaw") {   // hanging from the road's edge, outward
      boneClip(g, s, clip, cw0);
      hang(g, SP[k], sx + sp.sd * ww * 0.5, sy - ww * (k === "hbjaw" ? 0.24 : k === "hbrib" ? 0.22 : 0.06), ww, 0, sp.sd < 0);
      g.restore(); return true;
    }
    if (k === "hbcrest") { if (s) crest(g, s, SP); return true; }
    if (k === "hbbrow") {
      boneClip(g, s, clip, cw0); hang(g, SP.hbbrow, sx + sp.sd * ww * 0.2, sy + ww * 0.22, ww, 1, sp.sd < 0); g.restore(); return true;
    }
    if (k === "hbhip" || k === "hbscap") {   // standing up beside the spine (and the head's brows)
      boneClip(g, s, clip, cw0);
      hang(g, SP[k], sx + sp.sd * ww * 0.3, sy + ww * 0.12, ww, 1, sp.sd < 0);
      g.restore(); return true;
    }
    if (k === "hbrspine") {   // a vertebra overhead between the ribs, at the height of the arch's top
      const h = ww * 0.66;
      if (sy - h > clip) return true;
      hang(g, SP.hbrspine, sx, sy - h, ww * 0.16, 0.5, false); return true;
    }
    if (k === "hbrleg" || k === "hbrarm") { draw(SP[k], sx, sy, ww, clip); return true; }
    if (k === "hbrrib") { draw(SP["hbrrib" + (sp.n % 3)], sx, sy, ww, clip); return true; }
    return false;
  }
  function obstacle() { }

  // ---------- atmosphere: a little dust off the scree, and the tunnel of ribs' soft shade ----------
  function fx(g, o) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR) return;
    const cs = TR.at(me.z - 840);
    if (cs.zone === "ribs") {   // the light through the ribs: a soft warm shade, eased in and out
      const d = cs.i - TR.stretch.ribs, e = TR.stretch.exit - cs.i, q = clamp(Math.min(d / 20, e / 24), 0, 1), a = q * q * (3 - 2 * q) * 0.08;
      if (a > 0.004) { g.fillStyle = `rgba(120,80,50,${a.toFixed(3)})`; g.fillRect(0, 0, o.W, o.H); }
    }
  }

  // ---------- the menu card's little picture (a fallback: the real card is a baked in-game view) ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      g.fillStyle = SKY0; g.fillRect(0, 0, w, h * 0.3); g.fillStyle = SKY2; g.fillRect(0, h * 0.3, w, h * 0.22);
      g.beginPath(); g.moveTo(0, h * 0.52); g.quadraticCurveTo(w * 0.2, h * 0.34, w * 0.42, h * 0.48); g.quadraticCurveTo(w * 0.7, h * 0.3, w, h * 0.46); g.lineTo(w, h * 0.55); g.lineTo(0, h * 0.55); g.closePath(); g.fillStyle = OCHRE; g.fill();
      g.fillStyle = CLAY; g.fillRect(0, h * 0.54, w, h * 0.46);
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.46, h * 0.54); g.lineTo(w * 0.56, h * 0.54); g.lineTo(w * 0.9, h); g.lineTo(w * 0.15, h); g.fill();
      g.strokeStyle = O; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(w * 0.62, h * 0.5); g.quadraticCurveTo(w * 0.76, h * 0.42, w * 0.82, h * 0.12); g.stroke();
      g.strokeStyle = BONE; g.lineWidth = 3.6; g.stroke();
      ell(g, w * 0.85, h * 0.1, w * 0.04, h * 0.03); fs(g, BONE, 1.4);
    }, 2);
  }

  // ---------- baking ----------
  const WW = { hbsage0: 520, hbsage1: 640, hbsage2: 440, hbgrass0: 340, hbgrass1: 340, hbrock0: 420, hbrock1: 420, hbcot0: 2200, hbcot1: 2450, hbcot2: 1950,
    hbbigskull: 8000, hbvert0: 3900, hbvert1: 4400, hbbrib0: 5500, hbtailx: 5600, hbclaws: 3300, hbplate0: 2200, hbplate1: 2100, hbtent0: 1700, hbtent1: 1900, hbsieve: 760, hbgrid: 1300, hbbarrow: 640, hbsign: 900, hbjsign: 640, hbgantry: 3600,
    hbcliff0: 1500, hbcliff1: 1500, hbammo: 1500, hbinset: 1000, hbhoo0: 560, hbhoo1: 520, hbhoo2: 620, hbhoo3: 500, hbhooc0: 1500, hbhooc1: 1500,
    hbtrike: 1900, hbplates: 1900, hbdug0: 1100, hbdug1: 1100, hbflag: 200, hbjacket: 1200, hbcrane: 2600, hbstatue: 2300, hbbrachio: 24000,
    hbleg: 900, hbrib: 2400, hbchev: 360, hbcerv: 380, hbhip: 900, hbscap: 760, hbjaw: 1500, hbbrow: 600, hbcrest: 2600, hbhill0: 9000, hbhill1: 10000, hbhill2: 8000, hbbone0: 700, hbbone1: 700, hbbone2: 640, hbspine: 300, hbhead: 3900, hbhead1: 3900, hbheadside: 3900, hbnarch: 900,
    hbrpelvis: 5200, hbrrib: 5200, hbrspine: 5200, hbrleg: 2600, hbrarm: 420, hbrneck: 2400, hbrskull: 2100 };
  // ---------- the playground (Jaime 2026-12-27: "enter through the skull") ----------
  // a Stegosaurus back plate standing up out of the clay (the plate slalom)
  function plate1(v) {   // a run of a Stegosaurus's back: broad rounded plates in two staggered rows on a curved ridge of bone beads
    const W = 880, H = 540;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; foot(g, W / 2, H - 8, 340, 8);
      g.beginPath(); g.moveTo(10, H - 4); g.quadraticCurveTo(W / 2, H - 200, W - 10, H - 4); g.closePath(); fs(g, CLAY2, 6);
      const sy = (x) => H - 50 - Math.sin(Math.PI * (x - 20) / (W - 40)) * 80;
      const hs = v ? [200, 300, 340, 280, 190] : [180, 280, 330, 300, 210];
      for (let k = 0; k < 4; k++) { const x = 220 + k * 140; pentPlate(g, x, sy(x) - 6, (hs[k] + hs[k + 1]) * 0.42, Math.min(90, (hs[k] + hs[k + 1]) * 0.16), BONE2, "#d8bd8c", "#cfae7a", 7); }   // the far row
      for (let k = 0; k < 5; k++) { const x = 150 + k * 140; pentPlate(g, x, sy(x) + 8, hs[k], Math.min(100, hs[k] * 0.36), BONE, BONE2, "#e0c595", 8); }
      for (let x = 50; x <= W - 50; x += 46) { const y = sy(x) + 12; ell(g, x, y, 26, 19); fs(g, BONE, 6); ell(g, x + 4, y + 6, 13, 7); g.fillStyle = BONE2; g.fill(); }   // his spine's bone beads
    }, 1.5);
  }
  // THE FERN ARCH (it was a raptor's claw: no claws in the house): a giant fossil fern frond rising from a banded rock on
  // the right, arching over the road, its tip a round curled fiddlehead
  function clawArch() {   // a giant fossil fern frond by the road: a thick stem rising from a clay mound, arching over and curling into a
    // fiddlehead, broad round-ended leaflets (pinnae) in pairs along it, each with a midrib and lobed edges; in fossil stone tones
    const W = 1400, H = 900;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      foot(g, 1160, H - 6, 220, 8);
      const P0 = [1160, 760], P1 = [1150, 270], P2 = [660, 210], P3 = [400, 420];
      const bz = (t, i) => { const u = 1 - t; return u * u * u * P0[i] + 3 * u * u * t * P1[i] + 3 * u * t * t * P2[i] + t * t * t * P3[i]; };
      const dz = (t, i) => { const u = 1 - t; return 3 * u * u * (P1[i] - P0[i]) + 6 * u * t * (P2[i] - P1[i]) + 3 * t * t * (P3[i] - P2[i]); };
      const STONE = "#e2c99c", STONE2 = "#cfb084", STONED = "#b8946a";
      const pin = (x, y, a, L, w) => {   // one pinna: an oblong leaflet with a rounded end and three soft lobes down each side
        const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, P = (p, q) => [x + c * p + nx * q, y + s * p + ny * q];
        g.moveTo(...P(0, -w * 0.5));
        for (let j = 0; j < 3; j++) g.quadraticCurveTo(...P(L * (j + 0.5) / 3.4, -w * 0.78), ...P(L * (j + 1) / 3.4, -w * (0.52 - j * 0.06)));
        g.quadraticCurveTo(...P(L * 1.04, -w * 0.4), ...P(L, 0)); g.quadraticCurveTo(...P(L * 1.04, w * 0.4), ...P(L * 3 / 3.4, w * 0.34));
        for (let j = 2; j >= 0; j--) g.quadraticCurveTo(...P(L * (j + 0.5) / 3.4, w * 0.78), ...P(L * j / 3.4, w * (j ? 0.52 - (j - 1) * 0.06 : 0.5)));
        g.closePath();
      };
      const pp = [];
      for (let i = 9; i >= 0; i--) { const t = 0.08 + i * 0.092, x = bz(t, 0), y = bz(t, 1), a = Math.atan2(dz(t, 1), dz(t, 0)), L = 200 * (1 - t * 0.68); pp.push([x, y, a - 1.5, L, L * 0.52], [x, y, a + 1.5, L * 0.86, L * 0.5]); }
      for (const [x, y, a, L, w] of pp) {   // each pinna on its own (tip end first): outlined, its lower half a shade darker, a midrib
        g.beginPath(); pin(x, y, a, L, w); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.fillStyle = STONE; g.fill();
        g.save(); g.beginPath(); pin(x, y, a, L, w); g.clip(); g.translate(x, y); g.rotate(a); g.fillStyle = STONE2; g.fillRect(-10, w * 0.06, L + 20, w); g.restore();
        g.beginPath(); g.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.lineTo(x + Math.cos(a) * L * 0.84, y + Math.sin(a) * L * 0.84); g.strokeStyle = STONED; g.lineWidth = 9; g.stroke();
      }
      const stem = () => { g.beginPath(); g.moveTo(...P0); g.bezierCurveTo(...P1, ...P2, ...P3); };
      stem(); g.strokeStyle = O; g.lineWidth = 52; g.stroke(); stem(); g.strokeStyle = STONE2; g.lineWidth = 36; g.stroke();
      g.save(); g.translate(5, 8); stem(); g.strokeStyle = STONED; g.lineWidth = 10; g.stroke(); g.restore();
      // the fiddlehead: the stem rolls on into a tight coil with little leaflet buds round it
      const fx = 330, fy = 480, coil = []; for (let a = 0; a < Math.PI * 3.4; a += 0.08) { const q = 92 - a * 8.2; coil.push([fx + Math.cos(-a - 0.5) * q, fy + Math.sin(-a - 0.5) * q]); }
      g.beginPath(); g.moveTo(...P3); for (const p of coil) g.lineTo(...p);
      g.strokeStyle = O; g.lineWidth = 46; g.stroke(); g.strokeStyle = STONE2; g.lineWidth = 30; g.stroke();
      g.beginPath(); g.moveTo(...coil[0]); for (const p of coil) g.lineTo(p[0] + 4, p[1] + 6); g.strokeStyle = STONED; g.lineWidth = 8; g.stroke();
      circ(g, coil[coil.length - 1][0], coil[coil.length - 1][1], 22); fs(g, STONE2, 8);
      // the clay mound it grows from, a few pebbles and a find tag
      g.beginPath(); g.moveTo(930, H - 4); g.bezierCurveTo(960, H - 120, 1080, H - 150, 1170, H - 146); g.bezierCurveTo(1270, H - 142, 1360, H - 100, 1386, H - 4); g.closePath(); fs(g, CLAY2, 10);
      g.save(); g.beginPath(); g.moveTo(930, H - 4); g.bezierCurveTo(960, H - 120, 1080, H - 150, 1170, H - 146); g.bezierCurveTo(1270, H - 142, 1360, H - 100, 1386, H - 4); g.closePath(); g.clip();
      g.beginPath(); g.ellipse(1220, H - 10, 210, 70, 0, 0, Math.PI * 2); g.fillStyle = CLAYD; g.fill(); g.restore();
      for (const [x, y, rx] of [[990, H - 40, 18], [1300, H - 60, 14], [1240, H - 24, 20]]) { ell(g, x, y, rx, rx * 0.7); fs(g, GREY, 5); }
      tag(g, 1030, H - 70, 2.2, "No. 7");
    }, 1);
  }
  // ---------- round 4 (Jaime 2026-12-27: "lets go inside the skeleton") ----------
  // THE NECK TUNNEL: you drive at ground level through his neck, through one great vertebra after another: each one an
  // arch (you pass through its neural canal), the tall neural spine on top, the side processes out to either side with
  // the long cervical ribs from them down into the clay, the hollows (pleurocoels) in its sides; feet sunk in clay
  function vertArch(v) {
    const W = 1200, H = 1240, cx = W / 2, IW = 330, LW = 92, IT = 520 - v * 20;   // inner half-width, leg width, inner top
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      const arch = () => { g.beginPath(); g.moveTo(cx - IW - LW, H - 20); g.lineTo(cx - IW - LW + 10, IT + 150); g.bezierCurveTo(cx - IW - LW + 20, IT - 90, cx - 160, IT - 150, cx, IT - 150);
        g.bezierCurveTo(cx + 160, IT - 150, cx + IW + LW - 20, IT - 90, cx + IW + LW - 10, IT + 150); g.lineTo(cx + IW + LW, H - 20); g.lineTo(cx + IW, H - 20); g.lineTo(cx + IW, IT + 140);
        g.bezierCurveTo(cx + IW, IT + 20, cx + 140, IT - 30, cx, IT - 30); g.bezierCurveTo(cx - 140, IT - 30, cx - IW, IT + 20, cx - IW, IT + 140); g.lineTo(cx - IW, H - 20); g.closePath(); };
      // the cervical ribs: from the side processes out and down into the clay, behind the arch
      for (const sd of [-1, 1]) { const p = () => { g.beginPath(); g.moveTo(cx + sd * (IW + LW + 60), IT + 40); g.bezierCurveTo(cx + sd * (IW + LW + 170), IT + 200, cx + sd * (IW + LW + 150), H - 300, cx + sd * (IW + LW + 110), H - 30); };
        p(); g.strokeStyle = O; g.lineWidth = 50; g.stroke(); p(); g.strokeStyle = BONE2; g.lineWidth = 36; g.stroke(); }
      // the neural spine on top: one tall blade, broad at its base, its top rounded, leaning back a little
      const sh = 300 - v * 40;
      g.beginPath(); g.moveTo(cx - 110, IT - 120); g.bezierCurveTo(cx - 80, IT - 150 - sh * 0.5, cx - 60, IT - 140 - sh, cx + 10, IT - 150 - sh); g.bezierCurveTo(cx + 70, IT - 155 - sh, cx + 80, IT - 140 - sh * 0.5, cx + 110, IT - 120); g.closePath(); fs(g, BONE, 9);
      g.beginPath(); g.moveTo(cx, IT - 130); g.lineTo(cx + 6, IT - 130 - sh * 0.8); g.strokeStyle = BONE2; g.lineWidth = 9; g.stroke();
      arch(); fs(g, BONE, 10);
      g.save(); arch(); g.clip();
      for (const sd of [-1, 1]) { g.fillStyle = BONE2; g.fillRect(sd < 0 ? cx - IW - LW : cx + IW + LW * 0.45, IT, LW * 0.55, H); }   // the outer sides shaded
      g.strokeStyle = BONED; g.lineWidth = 8; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * (IW + 8), IT + 40); g.lineTo(cx + sd * (IW + LW * 0.5), IT + 260); g.lineTo(cx + sd * (IW + LW - 8), IT + 40); g.moveTo(cx + sd * (IW + LW * 0.5), IT + 260); g.lineTo(cx + sd * (IW + LW * 0.5), IT + 420); g.stroke(); }   // the bony ridges (laminae) down its sides
      g.strokeStyle = BONED; g.lineWidth = 6; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * (IW + 30), IT + 560); g.lineTo(cx + sd * (IW + 60), IT + 610); g.lineTo(cx + sd * (IW + 40), IT + 660); g.stroke(); }   // cracks
      g.restore();
      // the side processes: stout wings out either side of the arch's top, each with a knobbed end
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * (IW + LW - 20), IT - 10); g.quadraticCurveTo(cx + sd * (IW + LW + 60), IT - 40, cx + sd * (IW + LW + 110), IT + 10); g.quadraticCurveTo(cx + sd * (IW + LW + 120), IT + 80, cx + sd * (IW + LW + 50), IT + 90); g.quadraticCurveTo(cx + sd * (IW + LW + 10), IT + 70, cx + sd * (IW + LW - 20), IT + 80); g.closePath(); fs(g, BONE, 8); }
      // the joints on its shoulders (where it meets the next one)
      for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx + sd * 150, IT - 128, 64, 34, sd * -0.3, 0, Math.PI * 2); fs(g, BONE2, 7); }
      for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx + sd * (IW + LW / 2), H - 16, LW * 0.9, 30, 0, Math.PI, 0); g.closePath(); fs(g, CLAY2, 6); }
      for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx + sd * (IW + LW + 110), H - 14, 60, 20, 0, Math.PI, 0); g.closePath(); fs(g, CLAY2, 5); }
    }, 1);
  }
  // HIS RIBCAGE: deep barrel ribs (a sauropod's, not the T. rex's arches): from the spine up top, out wide round his
  // belly and back in to the clay, a vertebra with its spine on top of each pair
  function brachRib(v) {
    const W = 1000, H = 1100, cx = W / 2, top = 240 + v * 20;
    return bake(W, H, (g) => {
      g.lineCap = "round"; g.lineJoin = "round";
      for (const sd of [-1, 1]) {
        const path = () => { g.beginPath(); g.moveTo(cx + sd * 50, top + 40); g.bezierCurveTo(cx + sd * 380, top - 10, cx + sd * 500, top + 380, cx + sd * 450, top + 600); g.bezierCurveTo(cx + sd * 430, H - 150, cx + sd * 350, H - 80, cx + sd * 330, H - 30); };
        path(); g.strokeStyle = O; g.lineWidth = 62; g.stroke(); path(); g.strokeStyle = BONE; g.lineWidth = 46; g.stroke();
        g.beginPath(); g.moveTo(cx + sd * 100, top + 50); g.bezierCurveTo(cx + sd * 370, top + 18, cx + sd * 476, top + 380, cx + sd * 432, top + 596); g.bezierCurveTo(cx + sd * 414, H - 160, cx + sd * 340, H - 100, cx + sd * 322, H - 60); g.strokeStyle = BONE2; g.lineWidth = 14; g.stroke();   // the inner edge, a tan tone
        g.beginPath(); g.ellipse(cx + sd * 330, H - 18, 66, 18, 0, Math.PI, 0); g.closePath(); fs(g, CLAY2, 5);
        circ(g, cx + sd * 92, top + 34, 32); fs(g, BONE, 7); circ(g, cx + sd * 98, top + 40, 14); g.fillStyle = BONE2; g.fill();   // the rib's knobbly head
      }
      // the vertebra on top: a short rounded spine, a wing either side, its round body
      for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx + sd * 112, top - 4, 48, 22, sd * 0.35, 0, Math.PI * 2); fs(g, BONE, 7); }
      rr(g, cx - 30, top - 136, 60, 146, 30); fs(g, BONE, 8); rr(g, cx + 4, top - 116, 15, 106, 7); g.fillStyle = BONE2; g.fill();
      rr(g, cx - 90, top - 10, 180, 90, 40); fs(g, BONE, 8); g.beginPath(); g.ellipse(cx, top + 35, 40, 26, 0, 0, Math.PI * 2); fs(g, HOLE, 5);
    }, 1);
  }
  // THE WAY OUT: his tail, rising out of the clay on the left, arching over the road and curling round on the right,
  // vertebra by vertebra, smaller and smaller to its tip, little spines on top and chevrons below
  function tailCurl() {
    const W = 1600, H = 1200;
    return bake(W, H, (g) => {
      g.lineJoin = "round";
      const pts = [[230, 1190], [250, 900], [330, 560], [520, 290], [800, 190], [1080, 250], [1290, 430], [1400, 640], [1370, 800], [1260, 840], [1200, 760], [1230, 680], [1300, 670]].map(([x, y]) => [x, H - (H - y) * 0.7]);
      const at = (u) => { const f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), t = f - i, p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        const cr = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (-a + 3 * b - 3 * c2 + d) * t * t * t);
        return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]; };
      const n = 30, segs = [];
      for (let k = 0; k < n; k++) { const u = k / n, a = at(u), b = at(Math.min(1, u + 0.5 / n)), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), r = 84 * (1 - u) ** 1.2 + 12; segs.push([a[0], a[1], ang, r]); }
      for (const [x, y, ang, r] of segs) {   // a little spine on each vertebra's back (the arch's outside) and a chevron bone below
        if (r < 17) continue;
        g.save(); g.translate(x, y); g.rotate(ang); const lw = Math.max(3, r * 0.09);
        g.beginPath(); g.moveTo(-r * 0.42, -r * 0.4); g.quadraticCurveTo(-r * 0.58, -r * 1.22, -r * 0.22, -r * 1.34); g.quadraticCurveTo(r * 0.16, -r * 1.2, r * 0.3, -r * 0.4); g.closePath(); fs(g, BONE, lw);
        g.beginPath(); g.ellipse(-r * 0.12, r * 0.74, r * 0.24, r * 0.42, 0.5, 0, Math.PI * 2); fs(g, BONE2, lw);
        g.restore();
      }
      for (const [x, y, ang, r] of segs) {   // the vertebrae: spool-shaped, a joint at each end
        g.save(); g.translate(x, y); g.rotate(ang);
        rr(g, -r * 0.62, -r * 0.62, r * 1.24, r * 1.24, r * 0.4); fs(g, BONE, Math.max(3, r * 0.09));
        g.beginPath(); g.moveTo(-r * 0.2, -r * 0.42); g.quadraticCurveTo(0, -r * 0.3, r * 0.2, -r * 0.42); g.moveTo(-r * 0.2, r * 0.42); g.quadraticCurveTo(0, r * 0.3, r * 0.2, r * 0.42); g.strokeStyle = BONE2; g.lineWidth = Math.max(2, r * 0.08); g.stroke();
        g.restore(); }
      g.beginPath(); g.ellipse(230, H - 10, 160, 40, 0, Math.PI, 0); g.closePath(); fs(g, CLAY2, 7);
    }, 1);
  }
  // a plains cottonwood: a short stout trunk with bark plates, heavy limbs leaning out, and a broad crown of three layered
  // leafy lobes, each edged in pointed leaves with a darker under-tone and a sunlit top (no circle blobs, no scratches)
  function cwLeaf(g, x, y, ang, len, wid) {   // a cottonwood leaf: broad and flat at its base, a pointed tip (adds to the current path)
    const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c, P = (a, b) => [x + c * a + nx * b, y + s * a + ny * b];
    g.moveTo(...P(0, 0));
    g.bezierCurveTo(...P(-len * 0.08, wid * 0.9), ...P(len * 0.42, wid * 1.05), ...P(len, 0));
    g.bezierCurveTo(...P(len * 0.42, -wid * 1.05), ...P(-len * 0.08, -wid * 0.9), ...P(0, 0));
  }
  function cottonwood(v) {
    const W = 460, H = 440;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      foot(g, W / 2, H - 8, 130, 10); const r = lrng(71 + v * 13);
      const bx = W / 2 + (v - 1) * 10, limbs = [[bx - 6, H - 150, bx - 84 - v * 6, 204], [bx + 4, H - 160, bx + 86, 196 + v * 8], [bx, H - 170, bx + 2 - v * 8, 134]];
      g.beginPath(); for (const [x0, y0, x1, y1] of limbs) { g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (x1 - x0) * 0.1, (y0 + y1) / 2 + 30, x1, y1); } g.strokeStyle = O; g.lineWidth = 30; g.stroke(); g.strokeStyle = BARK; g.lineWidth = 19; g.stroke();
      const trunk = () => { g.beginPath(); g.moveTo(bx - 28, H - 8); g.bezierCurveTo(bx - 20, H - 70, bx - 22, H - 120, bx - 12, H - 168); g.lineTo(bx + 12, H - 168); g.bezierCurveTo(bx + 20, H - 120, bx + 22, H - 70, bx + 32, H - 8); g.closePath(); };
      trunk(); g.fillStyle = BARK; g.fill();
      g.save(); trunk(); g.clip(); g.fillStyle = "#b29988";   // the bark: long plates with darker furrows between
      for (let row = 0; row < 4; row++) for (let c = 0; c < 3; c++) { const x = bx - 15 + c * 14 + (row % 2) * 6, y = H - 34 - row * 40; rr(g, x - 4.5, y - 17, 9, 32, 4.5); g.fill(); }
      g.restore(); trunk(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      // THE CROWN: one leafy silhouette, its edge all pointed cottonwood leaves (no stacked circles), on a wavy core
      const cx = W / 2 + (v - 1) * 4, cy = 188, RX = 140 - v * 4, RY = 106 + v * 4, ph = v * 1.7;
      const rad = (a) => 1 + 0.1 * Math.sin(3 * a + ph) + 0.05 * Math.sin(5 * a + ph * 2);
      const edge = (a, k) => [cx + Math.cos(a) * RX * rad(a) * k, cy + Math.sin(a) * RY * rad(a) * k * (Math.sin(a) > 0 ? 0.86 : 1)];
      const leaves = [];
      for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + r() * 0.1, [x, y] = edge(a, i % 2 ? 0.8 : 0.88), L = (i % 2 ? 46 : 56) + r() * 10; leaves.push([x, y, a + (r() - 0.5) * 0.6, L, L * 0.62]); }
      const core = () => { g.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = edge(i / 60 * Math.PI * 2, 0.9); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); };
      const crown = () => { core(); for (const [x, y, a, L, w] of leaves) cwLeaf(g, x, y, a, L, w); };
      crown(); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.fillStyle = LEAF; core(); g.fill(); g.beginPath(); for (const [x, y, a, L, w] of leaves) cwLeaf(g, x, y, a, L, w); g.fill();
      g.save(); crown(); g.clip();
      g.beginPath(); for (let i = 0; i < 9; i++) { const x = cx - RX * 1.05 + i * RX * 0.27, y = cy + RY * (0.42 + 0.12 * Math.sin(i * 1.9 + ph)); cwLeaf(g, x, y + 40, -Math.PI / 2 + (r() - 0.5) * 0.6, 70, 40); }
      g.rect(cx - RX * 1.4, cy + RY * 0.62, RX * 2.8, RY); g.fillStyle = LEAFD; g.fill();   // the shady lower leaves
      for (const [x, y, a, L, w] of leaves) if (Math.sin(a) > 0.35) { g.beginPath(); cwLeaf(g, x, y, a, L * 0.95, w * 0.9); g.fill(); }
      g.restore();
      // sunlit clusters up on the left: little sprays of leaves in the light tone
      for (const [ox, oy, n] of [[-0.42, -0.42, 5], [0.1, -0.62, 4], [-0.72, 0.02, 3], [0.46, -0.2, 3]]) {
        const sx = cx + ox * RX, sy = cy + oy * RY; g.beginPath();
        for (let j = 0; j < n; j++) cwLeaf(g, sx + (j - n / 2) * 12, sy + (j % 2) * 8, -Math.PI / 2 - 0.9 + j * (1.8 / (n - 1 || 1)), 34, 17);
        g.fillStyle = LEAFL; g.fill();
      }
      // darker leaf notches inside the crown, so it reads as many leaves
      g.beginPath(); for (const [ox, oy, a] of [[-0.2, 0.05, 2.2], [0.35, 0.18, 0.9], [-0.55, 0.32, 2.6], [0.62, -0.38, 1.2], [0.0, -0.3, 1.9]]) cwLeaf(g, cx + ox * RX, cy + oy * RY, a, 30, 14);
      g.fillStyle = LEAFD; g.fill();
      for (const [x, y] of [[bx - 120, 160], [bx + 40, 92], [bx + 120, 214], [bx - 40, 186]]) { circ(g, x, y, 5); g.fillStyle = PAINT; g.fill(); }   // a few tufts of cotton
      g.beginPath(); for (let i = 0; i < 8; i++) { const x = bx - 64 + i * 18 + r() * 6; lance(g, x, H - 6, -Math.PI / 2 + (x - bx) / 160 + (r() - 0.5) * 0.4, 16 + r() * 14, 8); }   // grass round its foot
      g.strokeStyle = O; g.lineWidth = 3.5; g.stroke(); g.fillStyle = "#e2c27a"; g.fill();
    });
  }
  // THE BIG SKULL (Jaime 2026-12-28: "a big side view fossil beside the road ... a ridiculously big skull"): a giant
  // meat-eater's fossil skull in profile, half-buried in a clay mound by the meadow, its jaws closed (no teeth in the
  // house): long snout, the row of openings (nostril, antorbital, eye socket, the big one behind the eye), a cracked bone
  // plate on his brow, the lower jaw hinged at the back; a dig flag stuck in the clay by his snout, a brush on the mound
  function bigSkull() {
    const W = 2000, H = 1100, GY = H - 16;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      // the dig flag by his snout (its stake goes down into the mound, drawn over it later)
      g.beginPath(); g.moveTo(96, 1050); g.lineTo(96, 350); g.strokeStyle = O; g.lineWidth = 24; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 12; g.stroke();
      const fl = () => { g.beginPath(); g.moveTo(104, 350); g.lineTo(246, 368); g.lineTo(196, 404); g.lineTo(246, 440); g.lineTo(104, 452); g.closePath(); };
      fl(); g.fillStyle = RED; g.fill(); g.save(); fl(); g.clip(); g.fillStyle = "#cf5f48"; g.fillRect(100, 402, 160, 60); g.restore(); fl(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      g.save(); g.translate(0, 110);
      // the lower jaw, closed up under the skull: from the hinge forward to its chin
      const jaw = () => { g.beginPath(); g.moveTo(1800, 694); g.bezierCurveTo(1500, 646, 1300, 624, 1100, 604); g.bezierCurveTo(800, 578, 500, 548, 262, 534); g.quadraticCurveTo(196, 540, 210, 600);
        g.quadraticCurveTo(240, 652, 360, 662); g.bezierCurveTo(800, 700, 1300, 760, 1830, 812); g.quadraticCurveTo(1890, 750, 1800, 694); g.closePath(); };
      jaw(); g.fillStyle = BONE; g.fill();
      g.save(); jaw(); g.clip(); g.beginPath(); g.moveTo(200, 632); g.bezierCurveTo(800, 664, 1300, 724, 1880, 764); g.lineTo(1900, 900); g.lineTo(200, 900); g.closePath(); g.fillStyle = BONE2; g.fill(); g.restore();
      g.beginPath(); g.ellipse(1450, 712, 120, 28, 0.1, 0, Math.PI * 2); g.fillStyle = "#4a2e20"; g.fill(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();   // the opening in his lower jaw
      g.strokeStyle = BONED; g.lineWidth = 7; g.beginPath(); g.moveTo(700, 640); g.lineTo(730, 670); g.lineTo(716, 690); g.stroke();
      jaw(); g.strokeStyle = O; g.lineWidth = 14; g.stroke();
      // the upper skull: snout tip on the left, rising to the brow and the skull roof, down the back to the hinge
      const sk = () => { g.beginPath(); g.moveTo(170, 480); g.bezierCurveTo(170, 400, 230, 350, 320, 345); g.bezierCurveTo(600, 330, 900, 250, 1150, 205);
        g.bezierCurveTo(1300, 180, 1450, 170, 1600, 190); g.bezierCurveTo(1760, 210, 1860, 300, 1880, 440); g.bezierCurveTo(1890, 560, 1860, 650, 1800, 700);
        g.lineTo(1720, 690); g.bezierCurveTo(1500, 640, 1300, 620, 1100, 600); g.bezierCurveTo(800, 575, 500, 545, 250, 530); g.quadraticCurveTo(175, 525, 170, 480); g.closePath(); };
      sk(); g.fillStyle = BONE; g.fill();
      g.save(); sk(); g.clip();
      g.beginPath(); g.moveTo(160, 470); g.bezierCurveTo(600, 470, 1100, 500, 1500, 520); g.bezierCurveTo(1700, 530, 1850, 520, 1900, 500); g.lineTo(1900, 720); g.lineTo(160, 720); g.closePath(); g.fillStyle = BONE2; g.fill();   // the lower half a shade darker
      g.beginPath(); g.ellipse(1620, 470, 170, 110, -0.3, 0, Math.PI * 2); g.fillStyle = "#efdcb6"; g.fill();   // the cheek, a pale tan
      g.strokeStyle = BONED; g.lineWidth = 7;   // sutures and cracks
      g.beginPath(); g.moveTo(560, 350); g.quadraticCurveTo(640, 450, 600, 540); g.stroke();
      g.beginPath(); g.moveTo(1080, 220); g.quadraticCurveTo(1060, 300, 1110, 360); g.stroke();
      g.beginPath(); g.moveTo(400, 360); g.lineTo(430, 410); g.lineTo(410, 450); g.stroke();
      g.restore();
      const holes = () => { g.beginPath();
        g.ellipse(300, 420, 60, 34, -0.2, 0, Math.PI * 2);
        g.moveTo(1010, 380); g.bezierCurveTo(1010, 300, 880, 290, 780, 330); g.bezierCurveTo(660, 380, 640, 450, 720, 470); g.bezierCurveTo(820, 480, 1010, 460, 1010, 380);
        g.moveTo(560, 430); g.ellipse(530, 430, 30, 22, -0.2, 0, Math.PI * 2);
        g.moveTo(1320, 340); g.ellipse(1245, 345, 75, 110, 0.2, 0, Math.PI * 2);
        g.moveTo(1640, 380); g.bezierCurveTo(1650, 290, 1560, 250, 1490, 280); g.bezierCurveTo(1420, 320, 1420, 440, 1480, 500); g.bezierCurveTo(1560, 560, 1640, 480, 1640, 380); };
      holes(); g.fillStyle = "#4a2e20"; g.fill(); holes(); g.strokeStyle = BONED; g.lineWidth = 18; g.stroke(); holes(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      g.beginPath(); g.moveTo(1120, 250); g.quadraticCurveTo(1200, 150, 1350, 215); g.quadraticCurveTo(1250, 205, 1150, 268); g.closePath(); fs(g, BONE2, 10);   // the heavy brow ridge over his eye
      // a cracked bone plate on his brow, behind the eye
      g.beginPath(); g.moveTo(1400, 196); g.lineTo(1500, 180); g.lineTo(1590, 196); g.lineTo(1574, 236); g.lineTo(1450, 244); g.closePath(); fs(g, "#efdcb6", 8);
      g.beginPath(); g.moveTo(1488, 184); g.lineTo(1508, 206); g.lineTo(1494, 222); g.lineTo(1516, 240); g.strokeStyle = BONED; g.lineWidth = 7; g.stroke();
      sk(); g.strokeStyle = O; g.lineWidth = 15; g.stroke();
      g.beginPath(); g.ellipse(1790, 700, 70, 56, 0, 0, Math.PI * 2); fs(g, BONE2, 9); g.beginPath(); g.ellipse(1790, 700, 30, 22, 0, 0, Math.PI * 2); fs(g, BONED, 5);   // the jaw hinge
      g.restore();
      // the clay mound he lies half-buried in, a few stones, a brush
      g.beginPath(); g.moveTo(30, GY); g.bezierCurveTo(40, 770, 110, 694, 260, 700); g.bezierCurveTo(420, 712, 700, 800, 1000, 826); g.bezierCurveTo(1350, 852, 1750, 850, 1985, GY); g.closePath(); fs(g, CLAY2, 8);
      g.beginPath(); g.moveTo(300, 1050); g.quadraticCurveTo(900, 1030, 1700, 980); g.strokeStyle = CLAYD; g.lineWidth = 8; g.stroke();
      for (const [x, y, r] of [[240, 1040, 22], [1180, 1030, 16], [1540, 1000, 20], [1880, 1010, 14]]) { g.beginPath(); g.ellipse(x, y, r * 1.4, r, 0, 0, Math.PI * 2); fs(g, GREY, 5); }
      brush(g, 1420, 950, -0.1, 3.2);
    }, 1);
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    for (let v = 0; v < 3; v++) { SP["hbsage" + v] = M(sage(v)); SP["hbcot" + v] = M(cottonwood(v)); }
    for (let v = 0; v < 2; v++) { SP["hbgrass" + v] = M(grass(v)); SP["hbrock" + v] = M(rock(v)); SP["hbtent" + v] = M(tent(v)); SP["hbcliff" + v] = M(cliff(v)); SP["hbdug" + v] = M(dug(v)); }
    SP.hbsieve = M(sieve()); SP.hbgrid = M(grid()); SP.hbbarrow = M(barrow()); SP.hbflag = M(flag()); SP.hbjacket = M(jacket()); SP.hbcrane = M(crane()); SP.hbgantry = M(gantry());
    SP.hbsign = M(sign(0)); SP.hbsign1 = M(sign(1)); SP.hbsign2 = M(sign(2)); SP.hbjsign = M(jsign(0)); SP.hbjsign1 = M(jsign(1));
    for (let v = 0; v < 4; v++) SP["hbhoo" + v] = M(hoodoo(v, false));
    for (let v = 0; v < 2; v++) SP["hbhooc" + v] = M(hoodoo(v, true));
    SP.hbammo = M(inset("ammonite", true)); SP.hbinset = M(inset("fish")); SP.hbinset1 = M(inset("fern")); SP.hbinset2 = M(inset("wood"));
    SP.hbtrike = M(trike()); SP.hbplates = M(plates()); SP.hbbigskull = M(bigSkull()); SP.hbvert0 = M(vertArch(0)); SP.hbvert1 = M(vertArch(2)); SP.hbbrib0 = M(brachRib(0)); SP.hbtailx = M(tailCurl()); SP.hbclaws = M(clawArch()); SP.hbplate0 = M(plate1(0)); SP.hbplate1 = M(plate1(1));
    for (const s of ["trex", "stego", "trike", "para", "ankylo"]) SP["hbstatue_" + s] = M(statue(s));
    for (let v = 0; v < 3; v++) { SP["hbhill" + v] = M(hill(v)); SP["hbbone" + v] = M(buried(v)); }
    SP.hbrpelvis = M(rexPelvis()); for (let v = 0; v < 3; v++) SP["hbrrib" + v] = M(rexRib(v * 3)); SP.hbrspine = M(rexSpine());
    SP.hbrleg = M(rexLeg()); SP.hbrarm = M(rexArm()); SP.hbrneck = M(rexNeck()); SP.hbrskull = M(rexSkull());
    Object.assign(WORLD_W, WW, { hbsign1: 900, hbsign2: 900, hbjsign1: 640, hbinset1: 1000, hbinset2: 1000, hbrrib0: 5200, hbrrib1: 5200, hbrrib2: 5200,
      hbstatue_trex: 2300, hbstatue_stego: 2300, hbstatue_trike: 2300, hbstatue_para: 2300, hbstatue_ankylo: 2300 });
  }
  // the variants are separate pictures: point each sprite at its own (sign 0-2, the climb signs, the insets, the statues)
  function setTrack(T) {
    TR = T; slabN = 0;
    for (const s of T.segs) for (const sp of s.sprites) {
      if (sp.kind === "hbsign" && sp.v) sp.kind = "hbsign" + sp.v;
      else if (sp.kind === "hbjsign" && sp.v) sp.kind = "hbjsign" + sp.v;
      else if (sp.kind === "hbinset" && sp.v) sp.kind = "hbinset" + sp.v;
      else if (sp.kind === "hbstatue") sp.kind = "hbstatue_" + sp.v;
    }
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card, svgDraw };
})();
