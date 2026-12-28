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
  const HEAD = (() => { try { return new URLSearchParams(location.search).get("hbhead") || "A"; } catch (e) { return "A"; } })();   // review options for the head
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

  // ---------- the pictures ----------
  function sage(v) {   // a sage bush: soft grey-green lobes, lighter tips
    const W = [180, 220, 150][v], H = [96, 112, 84][v];
    return bake(W, H, (g) => {
      foot(g, W / 2, H - 6, W * 0.42, 5);
      seed = 31 + v * 7; const lobes = [];
      for (let i = 0; i < 6 + v; i++) lobes.push([W * (0.18 + 0.64 * rnd()), H * (0.42 + 0.32 * rnd()), H * (0.2 + 0.12 * rnd())]);
      lobes.sort((a, b) => a[1] - b[1]);
      g.beginPath(); for (const [x, y, r] of lobes) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.rect(W * 0.2, H * 0.6, W * 0.6, H * 0.3);
      g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.fillStyle = v === 1 ? SAGED : SAGE; g.fill();
      for (const [x, y, r] of lobes) { circ(g, x - r * 0.25, y - r * 0.3, r * 0.42); g.fillStyle = SAGEL; g.fill(); }
      g.fillStyle = v === 1 ? SAGED : SAGE; g.fillRect(W * 0.2, H - 14, W * 0.6, 8);
      g.strokeStyle = BARKD; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(W * (0.38 + k * 0.12), H - 6); g.lineTo(W * (0.36 + k * 0.13), H - 22); g.stroke(); }
    });
  }
  function grass(v) {   // pale prairie grass tufts
    return bake(130, 76, (g) => {
      foot(g, 65, 70, 50, 4); seed = 51 + v;
      for (let i = 0; i < 11; i++) {
        const x = 22 + i * 8 + rnd() * 4, h = 34 + rnd() * 34, lean = (rnd() - 0.5) * 26;
        g.beginPath(); g.moveTo(x - 4, 72); g.quadraticCurveTo(x + lean * 0.3, 72 - h * 0.6, x + lean, 72 - h); g.quadraticCurveTo(x + lean * 0.3 + 3, 72 - h * 0.5, x + 4, 72); g.closePath();
        fs(g, v ? "#dccb92" : "#cfc488", 3);
      }
    });
  }
  function rock(v) {   // ironstone cobbles and a grey clay lump
    return bake(150, 80, (g) => {
      foot(g, 75, 74, 62, 5);
      const R = v ? [[50, 56, 34, 22, RUST], [100, 60, 26, 18, GREY], [78, 64, 18, 12, "#c98f6a"]] : [[64, 54, 40, 26, GREY], [108, 62, 22, 14, RUST]];
      for (const [x, y, rx, ry, c] of R) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI, 0); g.lineTo(x + rx, 74); g.lineTo(x - rx, 74); g.closePath(); fs(g, c, 5); g.beginPath(); g.ellipse(x - rx * 0.25, y - ry * 0.35, rx * 0.35, ry * 0.25, 0, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,.28)"; g.fill(); }
    });
  }
  function cottonwood(v) {   // a plains cottonwood: a grey trunk that forks, a big rounded crown of leaf clusters
    const W = 380, H = 440;
    return bake(W, H, (g) => {
      foot(g, W / 2, H - 8, 110, 9);
      seed = 71 + v * 13;
      // the trunk and its forks
      g.lineCap = "round";
      const trunk = () => { g.beginPath(); g.moveTo(W / 2 - 22, H - 8); g.quadraticCurveTo(W / 2 - 12, H - 140, W / 2 - 4, H - 190); g.lineTo(W / 2 - 70 - v * 10, H - 280); g.moveTo(W / 2 - 4, H - 190); g.lineTo(W / 2 + 64, H - 300); g.moveTo(W / 2 - 4, H - 190); g.lineTo(W / 2 + 6, H - 320); };
      trunk(); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); trunk(); g.strokeStyle = BARK; g.lineWidth = 24; g.stroke();
      g.beginPath(); g.moveTo(W / 2 - 22, H - 8); g.lineTo(W / 2 + 22, H - 8); g.lineTo(W / 2 + 6, H - 150); g.lineTo(W / 2 - 14, H - 150); g.closePath(); fs(g, BARK, 0);
      g.beginPath(); g.moveTo(W / 2 - 30, H - 8); g.lineTo(W / 2 + 30, H - 8); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.strokeStyle = BARKD; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(W / 2 - 8 + k * 6, H - 20 - k * 30); g.lineTo(W / 2 - 4 + k * 6, H - 60 - k * 30); g.stroke(); }
      // the crown: clusters, darker ones behind, lighter tops
      const cl = [];
      for (let i = 0; i < 13; i++) { const a = rnd() * Math.PI * 2, d = rnd(); cl.push([W / 2 + Math.cos(a) * 120 * d + (v - 1) * 10, 170 + Math.sin(a) * 96 * d - (i < 4 ? 20 : 0), 52 + rnd() * 26]); }
      cl.sort((a, b) => a[1] - b[1]);
      g.beginPath(); for (const [x, y, r] of cl) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); }
      g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.fillStyle = LEAFD; g.fill();
      for (const [x, y, r] of cl) { circ(g, x - r * 0.12, y - r * 0.16, r * 0.8); g.fillStyle = LEAF; g.fill(); }
      for (const [x, y, r] of cl) { circ(g, x - r * 0.3, y - r * 0.38, r * 0.34); g.fillStyle = LEAFL; g.fill(); }
      // little branch tips showing through
      g.strokeStyle = BARKD; g.lineWidth = 5; for (const [x, y] of [[W / 2 - 60, 238], [W / 2 + 54, 226]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x > W / 2 ? 18 : -18), y - 22); g.stroke(); }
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
  function grid() {   // a string-grid dig square: pegs, strings across, the dug pit with a bone showing
    const W = 400, H = 120;
    return bake(W, H, (g) => {
      g.beginPath(); g.moveTo(20, H - 8); g.lineTo(60, 56); g.lineTo(340, 56); g.lineTo(380, H - 8); g.closePath(); fs(g, "#d8c29a", 5);
      g.beginPath(); g.moveTo(70, H - 14); g.lineTo(92, 66); g.lineTo(308, 66); g.lineTo(330, H - 14); g.closePath(); g.fillStyle = "#c9ad82"; g.fill();
      g.beginPath(); g.moveTo(130, 92); g.lineTo(250, 84); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = BONE; g.lineWidth = 9; g.stroke();
      for (const [x, y] of [[130, 92], [250, 84]]) { circ(g, x, y - 5, 8); fs(g, BONE, 4); circ(g, x, y + 5, 8); fs(g, BONE, 4); }
      g.strokeStyle = "#fffaf3"; g.lineWidth = 2.6;
      const px = [20, 120, 200, 280, 380];
      for (const x of px) { g.beginPath(); g.moveTo(x, H - 8); g.lineTo(lerp(60, 340, (x - 20) / 360), 56); g.stroke(); }
      for (const t of [0, 0.5, 1]) { g.beginPath(); g.moveTo(lerp(20, 60, t), lerp(H - 8, 56, t)); g.lineTo(lerp(380, 340, t), lerp(H - 8, 56, t)); g.stroke(); }
      for (const [x, y] of [[20, H - 8], [380, H - 8], [60, 56], [340, 56], [200, H - 8]]) { rr(g, x - 5, y - 30, 10, 32, 3); fs(g, WOODL, 3.5); }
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
  function jsign(v) {   // the climb sign: a little Brachio on a diamond sign (v1: "Big jump!" with a kart flying)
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
      } else {   // a kart flying up off a ramp, three speed lines
        g.beginPath(); g.moveTo(48, 150); g.lineTo(112, 150); g.lineTo(112, 126); g.closePath(); g.fillStyle = O; g.fill();
        rr(g, 120, 82, 56, 28, 8); g.fillStyle = O; g.fill(); circ(g, 130, 114, 8); g.fill(); circ(g, 166, 114, 8); g.fill();
        g.lineWidth = 5; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(64 + k * 8, 90 + k * 14); g.lineTo(104 + k * 6, 88 + k * 12); g.stroke(); }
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
      const top = (x) => 30 + 26 * Math.sin(x / W * Math.PI * 2 + v * 2) + 14 * Math.sin(x / W * Math.PI * 6 + v);
      g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, top(x)); g.lineTo(W, H); g.closePath();
      g.save(); g.clip(); bandsOn(g, 0, 0, W, H, BANDS);
      g.strokeStyle = "rgba(122,78,50,.25)"; g.lineWidth = 3;
      for (const b of [0.2, 0.42, 0.58, 0.8]) { g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, H * b + Math.sin(x * 0.03 + v) * 5); g.stroke(); }
      seed = 91 + v; for (let k = 0; k < 14; k++) { const x = rnd() * W, y = H * (0.3 + rnd() * 0.6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 30 + rnd() * 30); g.strokeStyle = "rgba(122,78,50,.18)"; g.lineWidth = 4; g.stroke(); }
      g.restore();
      g.beginPath(); for (let x = 0; x <= W; x += 10) g.lineTo(x, top(x)); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
    }, 1.5);
  }
  // a find set into a slab of cliff rock (Hoodoo Digs' own drawing): the giant ammonite, a fish, a Parasaurolophus skull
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
      if (fa) { const b = fa.box(id), k = s / Math.max(b[2], b[3]); svgDraw(g, fa.find(id), cx - b[2] * k / 2, cy - b[3] * k / 2, b[2] * k, b[3] * k); }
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
      const svg = group ? fa.hoodooCluster(W / 2, H - 4, 300 + v * 40, 36, HOO, 3.2, v === 1) : fa.hoodooOne(W / 2, H - 4, [360, 300, 380, 240][v], [40, 36, 46, 34][v], HOO, 3.2, { v, cap: v !== 2 });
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
  function plates() {   // a row of Stegosaurus back plates standing out of the ground, the spine just showing
    const W = 560, H = 260;
    return bake(W, H, (g) => {
      foot(g, W / 2, H - 6, 250, 7);
      const P = [[80, 90, 0.8], [170, 140, 1], [270, 170, 1.1], [370, 140, 1], [460, 96, 0.82]];
      for (const [x, h, s] of P) {
        g.beginPath(); g.moveTo(x - 46 * s, H - 40); g.quadraticCurveTo(x - 50 * s, H - 40 - h * 0.7, x, H - 40 - h); g.quadraticCurveTo(x + 52 * s, H - 40 - h * 0.6, x + 44 * s, H - 40); g.closePath(); fs(g, "#e8c991", 6);
        g.beginPath(); g.moveTo(x - 24 * s, H - 46); g.quadraticCurveTo(x - 20 * s, H - 40 - h * 0.55, x + 2, H - 40 - h * 0.86); g.strokeStyle = "#d9b273"; g.lineWidth = 6; g.stroke();
      }
      g.beginPath(); g.moveTo(10, H - 4); g.quadraticCurveTo(120, H - 66, 280, H - 54); g.quadraticCurveTo(440, H - 70, W - 10, H - 4); g.closePath(); fs(g, CLAY2, 6);
      for (let x = 70; x < 500; x += 44) { circ(g, x, H - 52 + Math.sin(x) * 3, 12); fs(g, BONE, 4); }
    }, 1.5);
  }
  function dug(v) {   // a half-dug bone in a little pit: a long bone (v1: a vertebra and two ribs)
    const W = 340, H = 140;
    return bake(W, H, (g) => {
      g.beginPath(); g.ellipse(W / 2, H - 30, 150, 34, 0, 0, Math.PI * 2); fs(g, "#c9ad82", 5);
      if (!v) {
        g.beginPath(); g.moveTo(90, H - 40); g.lineTo(250, H - 52); g.strokeStyle = O; g.lineWidth = 26; g.lineCap = "round"; g.stroke(); g.strokeStyle = BONE; g.lineWidth = 16; g.stroke();
        for (const [x, y] of [[86, H - 50], [86, H - 30], [254, H - 62], [254, H - 42]]) { circ(g, x, y, 13); fs(g, BONE, 5); }
      } else {
        for (const [x, r] of [[110, -0.5], [230, 0.5]]) { g.beginPath(); g.moveTo(x, H - 30); g.quadraticCurveTo(x + r * 40, H - 90, x + r * 90, H - 70); g.strokeStyle = O; g.lineWidth = 16; g.lineCap = "round"; g.stroke(); g.strokeStyle = BONE; g.lineWidth = 9; g.stroke(); }
        circ(g, 170, H - 42, 26); fs(g, BONE, 6); circ(g, 170, H - 42, 9); fs(g, BONE2, 3); rr(g, 162, H - 104, 16, 50, 8); fs(g, BONE, 5);
      }
      g.beginPath(); g.moveTo(20, H - 22); g.quadraticCurveTo(W / 2, H - 4, W - 20, H - 22); g.lineTo(W - 20, H - 2); g.lineTo(20, H - 2); g.closePath(); fs(g, CLAY2, 4);
      rr(g, 300, H - 60, 6, 56, 3); fs(g, WOODL, 2.5); g.beginPath(); g.moveTo(306, H - 60); g.lineTo(330, H - 52); g.lineTo(306, H - 44); g.closePath(); fs(g, RED, 2.5);
    });
  }
  function flag() {   // a little survey flag on a wire
    return bake(80, 120, (g) => { foot(g, 30, 115, 16, 3); g.beginPath(); g.moveTo(30, 116); g.lineTo(30, 14); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.beginPath(); g.moveTo(32, 14); g.lineTo(70, 26); g.lineTo(32, 40); g.closePath(); fs(g, "#ff9a3c", 4); });
  }
  function jacket() {   // plaster-jacketed bones on a pallet: two white field jackets, numbers on them
    const W = 360, H = 190;
    return bake(W, H, (g) => {
      foot(g, W / 2, H - 6, 160, 6);
      rr(g, 30, H - 40, 300, 30, 6); fs(g, WOOD, 6); for (const x of [50, 170, 290]) { rr(g, x, H - 14, 24, 10, 3); fs(g, WOODD, 3); }
      g.beginPath(); g.ellipse(120, H - 80, 92, 50, -0.05, 0, Math.PI * 2); fs(g, PLASTER, 7);
      g.beginPath(); g.ellipse(250, H - 74, 70, 40, 0.08, 0, Math.PI * 2); fs(g, PLASTERD, 7);
      g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 4; for (const [x, y] of [[90, H - 110], [130, H - 60], [240, H - 98]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y + 8, x + 40, y - 2); g.stroke(); }
      words(g, "No. 12", 120, H - 82, 100, 26, "#c0703f"); words(g, "No. 13", 250, H - 76, 80, 22, "#c0703f");
    });
  }
  function crane() {   // the little yellow crane, its hook lowering a plaster jacket onto a pallet
    const W = 600, H = 560;
    return bake(W, H, (g) => {
      foot(g, 200, H - 8, 170, 10);
      // tracks and cab
      rr(g, 60, H - 70, 280, 60, 30); fs(g, "#6e6870", 7); for (let x = 96; x < 320; x += 52) { circ(g, x, H - 40, 16); fs(g, GREY, 4); }
      rr(g, 90, H - 190, 220, 124, 16); fs(g, YEL, 7); rr(g, 120, H - 176, 80, 60, 10); fs(g, "#bfe4f2", 5);
      rr(g, 220, H - 150, 70, 20, 6); fs(g, YELD, 4);
      // the boom (a lattice arm), up and out to the right
      const bx0 = 270, by0 = H - 170, bx1 = 520, by1 = 70;
      g.lineCap = "round";
      for (const [o, w] of [[O, 30], [YEL, 20]]) { g.beginPath(); g.moveTo(bx0, by0); g.lineTo(bx1, by1); g.strokeStyle = o; g.lineWidth = w; g.stroke(); }
      g.strokeStyle = YELD; g.lineWidth = 4;
      for (let k = 1; k < 9; k++) { const t = k / 9, x = lerp(bx0, bx1, t), y = lerp(by0, by1, t); g.beginPath(); g.moveTo(x - 7, y - 4); g.lineTo(x + 7, y + 4); g.stroke(); }
      g.beginPath(); g.moveTo(180, H - 190); g.lineTo(bx1 - 6, by1 + 4); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
      // the hook line, the hook and the jacket on its straps
      g.beginPath(); g.moveTo(bx1, by1); g.lineTo(bx1, 330); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.arc(bx1, 340, 12, -Math.PI * 0.5, Math.PI * 0.9); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(bx1, 350); g.lineTo(bx1 - 50, 400); g.moveTo(bx1, 350); g.lineTo(bx1 + 50, 400); g.lineWidth = 4; g.stroke();
      g.beginPath(); g.ellipse(bx1, 420, 66, 34, 0, 0, Math.PI * 2); fs(g, PLASTER, 7); words(g, "No. 14", bx1, 420, 80, 22, "#c0703f");
      rr(g, bx1 - 70, H - 36, 140, 26, 5); fs(g, WOOD, 6);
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
      circ(g, 24, 28, 24); fs(g, BONE, 7);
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
      const svg = skelOf("brachio"), b = fa.skelBox("brachio");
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
      const span = 360 - Math.abs(n - 4.5) * 6, top = 70 + Math.abs(n - 4.5) * 9, cx = RW / 2;
      for (const sd of [-1, 1]) {
        const path = () => { g.beginPath(); g.moveTo(cx + sd * 30, top + 20); g.bezierCurveTo(cx + sd * (span * 0.9), top - 10, cx + sd * (span + 70), top + 240, cx + sd * (span + 30), RH - 30); };
        path(); g.lineCap = "round"; g.strokeStyle = O; g.lineWidth = 46; g.stroke(); path(); g.strokeStyle = BONE; g.lineWidth = 32; g.stroke();
        g.beginPath(); g.moveTo(cx + sd * 60, top + 26); g.bezierCurveTo(cx + sd * span * 0.86, top + 8, cx + sd * (span + 50), top + 230, cx + sd * (span + 12), RH - 60); g.strokeStyle = BONE2; g.lineWidth = 8; g.stroke();
        // its foot sunk in the clay
        g.beginPath(); g.ellipse(cx + sd * (span + 30), RH - 18, 60, 16, 0, Math.PI, 0); fs(g, CLAY2, 5);
      }
      // the vertebra at the top: a round centrum, its spine up, the rib heads either side
      circ(g, cx, top + 26, 46); fs(g, BONE, 8); circ(g, cx, top + 26, 18); fs(g, BONE2, 4);
      rr(g, cx - 18, top - 70, 36, 70, 14); fs(g, BONE, 7);
    }, 1);
  }
  function rexPelvis() {   // the way in: his hips, a heavier arch, the hip blades out either side, the pubis down to the clay
    return bake(RW, RH, (g) => {
      const cx = RW / 2;
      for (const sd of [-1, 1]) {
        g.beginPath(); g.moveTo(cx + sd * 40, 80); g.quadraticCurveTo(cx + sd * 300, 20, cx + sd * 440, 140); g.quadraticCurveTo(cx + sd * 470, 220, cx + sd * 400, 250); g.quadraticCurveTo(cx + sd * 220, 210, cx + sd * 40, 200); g.closePath(); fs(g, BONE, 9);
        g.beginPath(); g.moveTo(cx + sd * 330, 230); g.bezierCurveTo(cx + sd * 420, 360, cx + sd * 430, 560, cx + sd * 400, RH - 30); g.lineCap = "round"; g.strokeStyle = O; g.lineWidth = 64; g.stroke(); g.strokeStyle = BONE; g.lineWidth = 48; g.stroke();
        g.beginPath(); g.ellipse(cx + sd * 400, RH - 18, 78, 18, 0, Math.PI, 0); fs(g, CLAY2, 5);
        circ(g, cx + sd * 330, 220, 36); fs(g, BONE2, 7); circ(g, cx + sd * 330, 220, 16); g.fillStyle = HOLE; g.fill();
      }
      circ(g, cx, 130, 56); fs(g, BONE, 8); rr(g, cx - 20, 30, 40, 80, 14); fs(g, BONE, 7);
    }, 1);
  }
  function rexSpine() {   // one vertebra overhead between the ribs, seen end-on from below
    return bake(300, 240, (g) => { rr(g, 130, 10, 40, 110, 16); fs(g, BONE, 7); circ(g, 150, 150, 70); fs(g, BONE, 8); circ(g, 150, 150, 30); fs(g, BONE2, 4); for (const sd of [-1, 1]) { ell(g, 150 + sd * 92, 142, 34, 18); fs(g, BONE, 6); } }, 1);
  }
  function rexLeg() {   // his hind leg folded beside him in the clay: thigh, shin and the big three-toed foot
    return bake(560, 420, (g) => {
      foot(g, 280, 412, 250, 9);
      const tube = (x1, y1, x2, y2, w) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineCap = "round"; g.strokeStyle = O; g.lineWidth = w + 12; g.stroke(); g.strokeStyle = BONE; g.lineWidth = w; g.stroke(); };
      tube(120, 120, 300, 300, 70); tube(300, 300, 470, 250, 56);
      circ(g, 120, 116, 58); fs(g, BONE, 8); circ(g, 300, 304, 46); fs(g, BONE, 8);
      for (const [dx, dy] of [[60, 120], [100, 140], [130, 100]]) tube(470, 250, 470 + dx * 0.6, 250 + dy * 0.9, 22);
      g.beginPath(); g.moveTo(20, 412); g.quadraticCurveTo(160, 330, 300, 360); g.quadraticCurveTo(450, 340, 540, 412); g.closePath(); fs(g, CLAY2, 6);
    }, 1);
  }
  function rexArm() {   // his little arm, the two fingers
    return bake(240, 220, (g) => {
      const tube = (x1, y1, x2, y2, w) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineCap = "round"; g.strokeStyle = O; g.lineWidth = w + 10; g.stroke(); g.strokeStyle = BONE; g.lineWidth = w; g.stroke(); };
      tube(40, 40, 120, 120, 34); tube(120, 120, 180, 150, 26); tube(180, 150, 220, 168, 12); tube(180, 150, 214, 190, 12);
      circ(g, 40, 40, 30); fs(g, BONE, 6);
      g.beginPath(); g.moveTo(10, 214); g.quadraticCurveTo(120, 180, 236, 214); g.closePath(); fs(g, CLAY2, 4);
    }, 1);
  }
  function rexNeck() {   // his neck: a connected chain of vertebrae curving up out of the clay toward the back of his skull
    return bake(560, 300, (g) => {
      const P = [[30, 250, 40], [140, 220, 38], [250, 180, 35], [350, 140, 32], [450, 110, 29], [540, 92, 26]];
      g.beginPath(); P.forEach(([x, y], k) => (k ? g.lineTo(x, y - 14) : g.moveTo(x, y - 14))); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = O; g.lineWidth = 46; g.stroke(); g.strokeStyle = BONE2; g.lineWidth = 32; g.stroke();
      for (const [x, y, r] of P) { ell(g, x, y, r * 1.15, r * 0.9); fs(g, BONE, 7); ell(g, x, y, r * 0.45, r * 0.35); g.fillStyle = BONED; g.fill(); }
      g.beginPath(); g.moveTo(0, 298); g.quadraticCurveTo(120, 230, 300, 280); g.lineTo(300, 298); g.closePath(); fs(g, CLAY2, 6);
    }, 1);
  }
  function rexSkull() {   // his skull, half-buried by the exit: Hoodoo Digs' own T. rex skull, side-on, facing right, out of the way
    const W = 640, H = 420;
    return bake(W, H, (g) => {
      const fa = FA(); foot(g, W / 2, H - 6, 290, 10);
      if (fa) { const b = fa.box("trex-skull"), k = 560 / b[2]; svgDraw(g, wrapSvg(b, fa.piece("trex-skull")), 30, 6, b[2] * k, b[3] * k); }
      g.beginPath(); g.moveTo(6, H - 4); g.quadraticCurveTo(80, H - 130, 230, H - 120); g.quadraticCurveTo(400, H - 140, 520, H - 100); g.quadraticCurveTo(600, H - 70, W - 6, H - 4); g.closePath(); fs(g, CLAY2, 7);
      g.strokeStyle = "rgba(122,78,50,.25)"; g.lineWidth = 4; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(60 + k * 90, H - 54 + (k % 2) * 14); g.lineTo(94 + k * 90, H - 50 + (k % 2) * 14); g.stroke(); }
    }, 1.5);
  }

  // ---------- the sky: a pale prairie sky in flat bands, clouds, rounded banded badlands hills ----------
  let sky = null, TR = null, now = 0, frame = 0;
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
      clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.11, 0.14, 0.17, 0.22][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  // the far valley floor, seen from up on the Brachio: flat bands on the ground plane at its real distances (so it
  // drifts by slowly, as far ground does), grey clay and sage, the river
  const VBAND = 2600, VCOL = ["#ebdfc6", "#e4d6ba", "#e9dcc1", "#ddd2bd", "#e6d8bc", "#d7d9bd"];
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
      g.fillStyle = VCOL[mod(b, 6)]; g.fillRect(-20, yf, W + 40, yPrev - yf + 0.6);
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
    for (let i = 0; i < 4; i++) {
      const cl = sky.clouds[i], cw = cl.w, x = mod(i * W * 0.43 + 60 - skyX * (0.04 + i * 0.01) + t * (2 + i), W + cw * 2) - cw;
      g.drawImage(cl.img, px(x, DPR), px(hz * (0.08 + i * 0.12), DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    const hy = hz - sky.h + 2;
    for (let li = 0; li < 3; li++) {
      const L = sky.layers[li], sp = [0.08, 0.16, 0.3][li], off = px(mod(-skyX * sp, sky.w), DPR);
      for (let kk = -1; kk <= 1; kk++) { const ox = off + kk * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L, ox, hy, sky.w, sky.h); }
    }
    g.fillStyle = CLAY; g.fillRect(-20, hz, W + 40, H - hz + 20);
    valley(g, W, H, hz);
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
  // the bone's half-width at a road piece's near end: pinched mid-bone, swelling at each joint
  function boneW(s, i) {
    const b = s.bone, T = TR && TR.brachio;
    if (b === "skull") { const q = T ? (i - T.skull) / (T.lip + 1 - T.skull) : 1; return 1.12 + 0.3 * Math.sin(Math.min(1, q * 1.4) * Math.PI / 2); }
    if (b === "snout") { const q = T ? (i - T.lip - 1) / 7 : 0; return 1.3 - 0.4 * q * q; }
    const P = PER[b] || 4, ph = mod(i, P) / P, grow = b === "neck" && T ? 0.07 * clamp(i - (T.skull - 4), 0, 4) : 0, base = grow + b === "tail" ? (T ? 1.02 + 0.12 * clamp((i - T.tail) / (T.back - T.tail), 0, 1) : 1.08) : b === "back" ? 1.16 : 1.06;
    return base - 0.08 + 0.14 * (0.5 + 0.5 * Math.cos(ph * Math.PI * 2));
  }
  function boneRoad(g, s, x1, y1, w1, x2, y2, w2, W) {
    const i = s.i, b = s.bone, f1 = boneW(s, i), f2 = boneW(s, i + 1), o = Math.max(0.7 / Math.max(1, w1), 0.016);
    if (b === "snout") { g.fillStyle = SCREE[0]; g.fillRect(0, y2, W, y1 - y2); }   // the hilltop just under his chin
    // remember this slab (for the hanging bones' clip)
    if (slabN < 400) { SLX1[slabN] = x1; SLY1[slabN] = y1; const ex = b === "skull" ? 0.38 : b === "snout" ? 0.26 : 0.16; SLW1[slabN] = w1 * (f1 + ex); SLX2[slabN] = x2; SLY2[slabN] = y2; SLW2[slabN] = w2 * (f2 + ex); slabN++; }
    // the outline, then the bone, its shaded sides, and down the middle a soft groove
    poly(g, x1 - w1 * (f1 + o), y1, x1 + w1 * (f1 + o), y1, x2 + w2 * (f2 + o), y2, x2 - w2 * (f2 + o), y2, O);
    poly(g, x1 - w1 * f1, y1, x1 + w1 * f1, y1, x2 + w2 * f2, y2, x2 - w2 * f2, y2, BONE);
    g.fillStyle = BONE2; g.beginPath();
    g.moveTo(x1 - w1 * f1, y1); g.lineTo(x1 - w1 * f1 * 0.84, y1); g.lineTo(x2 - w2 * f2 * 0.84, y2); g.lineTo(x2 - w2 * f2, y2); g.closePath();
    g.moveTo(x1 + w1 * f1, y1); g.lineTo(x1 + w1 * f1 * 0.84, y1); g.lineTo(x2 + w2 * f2 * 0.84, y2); g.lineTo(x2 + w2 * f2, y2); g.closePath(); g.fill();
    if (b === "skull" || b === "snout") {
      const T = TR.brachio, wall = (j) => (b === "skull" ? 0.1 + 0.2 * clamp((j - T.skull) / 3, 0, 1) : 0.3 - 0.12 * clamp((j - T.lip - 1) / 6, 0, 1)), sw1 = f1 + wall(i), sw2 = f2 + wall(i + 1);
      // his skull's sloping side walls, out past the roof's edge either side
      for (const sd of [-1, 1]) {
        poly(g, x1 + sd * w1 * f1, y1, x1 + sd * w1 * (sw1 + o), y1, x2 + sd * w2 * (sw2 + o), y2, x2 + sd * w2 * f2, y2, O);
        poly(g, x1 + sd * w1 * f1, y1, x1 + sd * w1 * sw1, y1, x2 + sd * w2 * sw2, y2, x2 + sd * w2 * f2, y2, BONE2);
      }
      pair(g, x1, y1, w1, x2, y2, w2, f1 - 0.02, f1 + 0.01, BONED);
      pair(g, x1, y1, w1, x2, y2, w2, -0.015, 0.015, BONED);   // the suture down the middle of his skull roof
      // the eye sockets: big dark ovals in the side walls, behind and below the crest, looking out either side
      if (b === "skull" && HEAD === "X" && i >= T.lip - 2 && i <= T.lip - 1) {
        const q = i - T.lip + 2, ym = lerp(y1, y2, 0.5), wm = lerp(w1, w2, 0.5), fm = lerp(f1, f2, 0.5), xm = lerp(x1, x2, 0.5), hh = Math.max(1.2, (y1 - y2) * 0.9);
        for (const sd of [-1, 1]) {
          g.beginPath(); g.ellipse(xm + sd * wm * (fm + (sw1 - f1) * 0.55), q ? y2 + hh * 0.2 : ym + hh * 0.25, wm * 0.15, hh * (q ? 0.42 : 0.6), 0, 0, Math.PI * 2);
          g.fillStyle = HOLE; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, wm * 0.016); g.stroke();
          if (!q) { g.beginPath(); g.ellipse(xm + sd * wm * (fm + (sw1 - f1) * 0.6), ym + hh * 0.3, wm * 0.08, hh * 0.36, 0, 0, Math.PI * 2); g.fillStyle = HOLED; g.fill(); }
        }
      }
      // his teeth: a row of little peg teeth along the bottom of each cheek wall, from below the eye to his nose
      if ((b === "skull" && i >= T.lip - 1) || b === "snout") {
        const n = 2, tl = Math.max(2, w1 * 0.11);
        for (const sd of [-1, 1]) for (let k = 0; k < n; k++) {
          const q = (k + 0.5) / n, x = lerp(x1 + sd * w1 * sw1, x2 + sd * w2 * sw2, q), y = lerp(y1, y2, q), tw = lerp(w1, w2, q) * 0.05;
          rr(g, x - tw, y - tl * 0.25, tw * 2, tl, tw); g.fillStyle = PAINT; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, tw * 0.45); g.stroke();
        }
      }
      if (b === "skull" && i === T.skull + 1) poly(g, x1 - w1 * f1 * 0.8, y1, x1 + w1 * f1 * 0.8, y1, x2 + w2 * f2 * 0.8, y1 - (y1 - y2) * 0.25, x2 - w2 * f2 * 0.8, y1 - (y1 - y2) * 0.25, BONED);
      // his nostrils, high on the top of his domed crest (as a Brachiosaurus's are), either side of the middle
      if (b === "skull" && HEAD === "C" && i >= T.lip - 1) {
        for (const sd of [-1, 1]) {
          g.beginPath(); g.ellipse(lerp(x1, x2, 0.5) + sd * lerp(w1, w2, 0.5) * 0.5, lerp(y1, y2, 0.55), lerp(w1, w2, 0.5) * 0.17, Math.max(1, (y1 - y2) * 0.34), 0, 0, Math.PI * 2);
          g.fillStyle = HOLE; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, w1 * 0.014); g.stroke();
        }
      }
      return;
    }
    pair(g, x1, y1, w1, x2, y2, w2, -0.03, 0.03, BONE2);   // the spine's ridge
    const P = PER[b] || 4;
    if (mod(i, P) === 0) {   // a joint: a dark line across, the knobbly ends either side (the kerb)
      const jy = Math.max(1, (y1 - y2) * 0.28);
      poly(g, x1 - w1 * f1, y1, x1 + w1 * f1, y1, x1 + w1 * f1, y1 - jy, x1 - w1 * f1, y1 - jy, BONED);
      const kr = w1 * 0.13, ky = y1 - jy * 0.5;
      for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(x1 + sd * w1 * (f1 + 0.02), ky, kr, Math.max(1, kr * 0.55), 0, 0, Math.PI * 2); g.fillStyle = BONE; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(0.8, w1 * 0.014); g.stroke(); }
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
  function crest(g, s) {
    const R = window.__racer, me = R && R.player && R.player(); if (me && me.z >= s.i * TR.SEG - 40) return;
    const p2 = s.p2.screen, x2 = p2.x, y2 = p2.y, w2 = p2.w, T = TR.brachio; if (w2 < 1 || s.gf !== frame) return;
    const sw2 = boneW(s, s.i + 1) + 0.3, hgt = w2 * 0.12, l = x2 - w2 * sw2, r = x2 + w2 * sw2;
    g.beginPath(); g.moveTo(l, y2 + 0.5); g.bezierCurveTo(l + w2 * 0.3, y2 - hgt * 1.3, r - w2 * 0.3, y2 - hgt * 1.3, r, y2 + 0.5); g.closePath();
    g.fillStyle = BONE; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, w2 * 0.018); g.stroke();
    const nw = w2 * 0.3, nh = w2 * 0.17, ny = y2 - hgt * 0.9;
    g.beginPath(); g.moveTo(x2 - nw, ny + 1); g.bezierCurveTo(x2 - nw * 0.8, ny - nh, x2 + nw * 0.8, ny - nh, x2 + nw, ny + 1); g.closePath();
    g.fillStyle = BONE; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, w2 * 0.02); g.stroke();
    g.beginPath(); g.moveTo(x2 - nw * 0.5, ny - nh * 0.2); g.quadraticCurveTo(x2, ny - nh * 0.85, x2 + nw * 0.5, ny - nh * 0.2); g.strokeStyle = BONE2; g.lineWidth = Math.max(1, w2 * 0.04); g.stroke();
    void T;
  }
  let DPRn = 2, cw0 = 800;
  const CLIFF = [{ kinds: ["hbcliff0", "hbcliff1"], W: 1500, gap: 6, inset: 0, flip: true }];
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind; if (k.charCodeAt(0) !== 104 || k.charCodeAt(1) !== 98) return false;   // "hb..."
    DPRn = DPR; cw0 = g.canvas.width / DPR;
    if (k === "hbcliff0" && window.SCENE.kit.picWalls(g, sp, sx, sy, ww, clip, SP, DPR, CLIFF)) return true;
    const s = TR && TR.segs[sp.seg != null ? sp.seg : 0];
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
    if (k === "hbcrest") { if (s) crest(g, s); return true; }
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
  const WW = { hbsage0: 520, hbsage1: 640, hbsage2: 440, hbgrass0: 340, hbgrass1: 340, hbrock0: 420, hbrock1: 420, hbcot0: 1800, hbcot1: 2000, hbcot2: 1600,
    hbtent0: 1700, hbtent1: 1900, hbsieve: 760, hbgrid: 1300, hbbarrow: 640, hbsign: 900, hbjsign: 640, hbgantry: 3600,
    hbcliff0: 1500, hbcliff1: 1500, hbammo: 1500, hbinset: 1000, hbhoo0: 560, hbhoo1: 520, hbhoo2: 620, hbhoo3: 500, hbhooc0: 1500, hbhooc1: 1500,
    hbtrike: 1900, hbplates: 1900, hbdug0: 1100, hbdug1: 1100, hbflag: 200, hbjacket: 1200, hbcrane: 2600, hbstatue: 2300, hbbrachio: 30000,
    hbleg: 900, hbrib: 2400, hbchev: 360, hbcerv: 380, hbhip: 900, hbscap: 760, hbjaw: 1500, hbbrow: 1100, hbcrest: 2600,
    hbrpelvis: 5200, hbrrib: 5200, hbrspine: 5200, hbrleg: 2600, hbrarm: 420, hbrneck: 2400, hbrskull: 2900 };
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    for (let v = 0; v < 3; v++) { SP["hbsage" + v] = M(sage(v)); SP["hbcot" + v] = M(cottonwood(v)); }
    for (let v = 0; v < 2; v++) { SP["hbgrass" + v] = M(grass(v)); SP["hbrock" + v] = M(rock(v)); SP["hbtent" + v] = M(tent(v)); SP["hbcliff" + v] = M(cliff(v)); SP["hbdug" + v] = M(dug(v)); }
    SP.hbsieve = M(sieve()); SP.hbgrid = M(grid()); SP.hbbarrow = M(barrow()); SP.hbflag = M(flag()); SP.hbjacket = M(jacket()); SP.hbcrane = M(crane()); SP.hbgantry = M(gantry());
    SP.hbsign = M(sign(0)); SP.hbsign1 = M(sign(1)); SP.hbsign2 = M(sign(2)); SP.hbjsign = M(jsign(0)); SP.hbjsign1 = M(jsign(1));
    for (let v = 0; v < 4; v++) SP["hbhoo" + v] = M(hoodoo(v, false));
    for (let v = 0; v < 2; v++) SP["hbhooc" + v] = M(hoodoo(v, true));
    SP.hbammo = M(inset("ammonite", true)); SP.hbinset = M(inset("fish")); SP.hbinset1 = M(inset("trilobite")); SP.hbinset2 = M(inset("wood"));
    SP.hbtrike = M(trike()); SP.hbplates = M(plates()); SP.hbbrachio = M(brachioFar());
    for (const s of ["trex", "stego", "trike", "para", "ankylo"]) SP["hbstatue_" + s] = M(statue(s));
    SP.hbleg = M(brLeg(false)); SP.hbrib = M(brRib()); SP.hbhip = M(brBlade("hip")); SP.hbscap = M(brBlade("scap"));
    SP.hbchev = M(brNub("chev")); SP.hbcerv = M(brNub("cerv")); SP.hbjaw = M(brJaw()); SP.hbbrow = M(brBrow()); SP.hbcrest = M(bake(40, 20, (g) => { g.beginPath(); g.ellipse(20, 20, 18, 16, 0, Math.PI, 0); fs(g, BONE, 2); }));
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
