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
  const HEAD = (() => { try { return new URLSearchParams(location.search).get("hbhead") || "D"; } catch (e) { return "D"; } })();   // review options for the head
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
      g.beginPath(); for (const [x, y, r] of lobes) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } for (let i = 0; i < 5; i++) { const x = W * (0.16 + i * 0.17), r = H * 0.2; g.moveTo(x + r, H - 6 - r * 0.6); g.arc(x, H - 6 - r * 0.6, r, 0, Math.PI * 2); }
      g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.fillStyle = v === 1 ? SAGED : SAGE; g.fill();
      for (const [x, y, r] of lobes) { circ(g, x - r * 0.25, y - r * 0.3, r * 0.42); g.fillStyle = SAGEL; g.fill(); }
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
  function buried(v) {
    const W = 300, H = 150;
    return bake(W, H, (g) => {
      g.beginPath(); g.ellipse(W / 2, H - 26, 130, 22, 0, 0, Math.PI * 2); fs(g, "#d9c49c", 4);
      if (v === 0) { circ(g, 150, H - 50, 40); fs(g, BONE, 6); circ(g, 150, H - 50, 15); fs(g, BONE2, 4); rr(g, 138, H - 128, 24, 60, 10); fs(g, BONE, 5); for (const sd of [-1, 1]) { ell(g, 150 + sd * 58, H - 56, 28, 13); fs(g, BONE, 5); } }
      else if (v === 1) { g.beginPath(); g.moveTo(70, H - 40); g.lineTo(210, H - 64); g.strokeStyle = O; g.lineWidth = 28; g.lineCap = "round"; g.stroke(); g.strokeStyle = BONE; g.lineWidth = 17; g.stroke(); circ(g, 216, H - 74, 17); fs(g, BONE, 5); circ(g, 220, H - 52, 15); fs(g, BONE, 5);
        g.beginPath(); g.moveTo(250, H - 30); g.lineTo(270, H - 80); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 5; g.stroke(); rr(g, 262, H - 96, 20, 20, 5); fs(g, RED, 3); }
      else { circ(g, 150, H - 52, 44); fs(g, "#efd9b0", 6); g.beginPath(); for (let a = 0; a < Math.PI * 5; a += 0.15) { const r = 4 + a * 2.6; g.lineTo(150 + Math.cos(a) * r, H - 52 + Math.sin(a) * r * 0.95); } g.strokeStyle = OCHRED; g.lineWidth = 5; g.stroke(); }
      g.beginPath(); g.moveTo(16, H - 22); g.quadraticCurveTo(W / 2, H - 2, W - 16, H - 22); g.lineTo(W - 16, H - 2); g.lineTo(16, H - 2); g.closePath(); fs(g, "#d9c49c", 4);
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
      const cl = sky.clouds[i], cw = cl.w * (1 + ue * 0.7), ch = cl.img.height / DPR * (1 + ue * 0.7), x = mod(i * W * 0.43 + 60 - skyX * (0.04 + i * 0.01) + t * (2 + i), W + cw * 2) - cw;
      g.drawImage(cl.img, px(x, DPR), px(hz * (0.08 + i * 0.12 + ue * (0.1 + i * 0.1)), DPR), cw, ch);
    }
    const hy = hz - sky.h + 2;
    for (let li = 0; li < 3; li++) {
      const L = sky.layers[li], sp = [0.08, 0.16, 0.3][li], off = px(mod(-skyX * sp, sky.w), DPR), dy = px(ue * sky.h * [0.7, 0.95, 1.2][li], DPR);
      for (let kk = -1; kk <= 1; kk++) { const ox = off + kk * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L, ox, hy + dy, sky.w, sky.h); }
    }
    if (ue > 0.25) for (let i = 0; i < 3; i++) {   // up here, wisps of cloud below the skyline, drifting past
      const cl = sky.clouds[i], cw = cl.w * 1.6, ch = cl.img.height / DPR * 1.6, x = mod(i * W * 0.5 + 200 - skyX * (0.3 + i * 0.1) + t * 6, W + cw * 2) - cw;
      g.globalAlpha = clamp((ue - 0.25) * 2, 0, 1); g.drawImage(cl.img, px(x, DPR), px(hz * (0.7 + i * 0.08), DPR), cw, ch); g.globalAlpha = 1;
    }
    g.fillStyle = CLAY; g.fillRect(-20, hz, W + 40, H - hz + 20);
    if (ue > 0.3) for (let i = 0; i < 4; i++) {   // and clouds drifting by below you, over the canyon floor
      const cl = sky.clouds[i % 4], cw = cl.w * 2.2, ch = cl.img.height / DPR * 2.2, x = mod(i * W * 0.37 + 90 - skyX * (0.5 + i * 0.12) + t * 9, W + cw * 2) - cw;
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
    hbjaws: 6400, hbvert0: 3900, hbvert1: 4400, hbbrib0: 5500, hbtailx: 5600, hbclaws: 3300, hbplate0: 2200, hbplate1: 2100, hbtent0: 1700, hbtent1: 1900, hbsieve: 760, hbgrid: 1300, hbbarrow: 640, hbsign: 900, hbjsign: 640, hbgantry: 3600,
    hbcliff0: 1500, hbcliff1: 1500, hbammo: 1500, hbinset: 1000, hbhoo0: 560, hbhoo1: 520, hbhoo2: 620, hbhoo3: 500, hbhooc0: 1500, hbhooc1: 1500,
    hbtrike: 1900, hbplates: 1900, hbdug0: 1100, hbdug1: 1100, hbflag: 200, hbjacket: 1200, hbcrane: 2600, hbstatue: 2300, hbbrachio: 24000,
    hbleg: 900, hbrib: 2400, hbchev: 360, hbcerv: 380, hbhip: 900, hbscap: 760, hbjaw: 1500, hbbrow: 600, hbcrest: 2600, hbhill0: 9000, hbhill1: 10000, hbhill2: 8000, hbbone0: 700, hbbone1: 700, hbbone2: 640, hbspine: 300, hbhead: 3900, hbhead1: 3900, hbheadside: 3900, hbnarch: 900,
    hbrpelvis: 5200, hbrrib: 5200, hbrspine: 5200, hbrleg: 2600, hbrarm: 420, hbrneck: 2400, hbrskull: 2100 };
  // ---------- the playground (Jaime 2026-12-27: "enter through the skull") ----------
  // a Stegosaurus back plate standing up out of the clay (the plate slalom)
  function plate1(v) {   // a run of a Stegosaurus's back: his spine half out of the clay, two staggered rows of rounded plates along it
    const W = 880, H = 540, PL = "#efdab0", PLD = "#dcbf8a";
    return bake(W, H, (g) => {
      g.lineJoin = "round"; foot(g, W / 2, H - 8, 340, 8);
      g.beginPath(); g.moveTo(10, H - 4); g.quadraticCurveTo(W / 2, H - 60, W - 10, H - 4); g.closePath(); fs(g, CLAY2, 6);
      const leaf = (x, h, w, far) => { const b = H - 96; g.beginPath(); g.moveTo(x - w, b); g.bezierCurveTo(x - w * 1.3, b - h * 0.5, x - w * 0.4, b - h * 0.8, x, b - h); g.bezierCurveTo(x + w * 0.4, b - h * 0.8, x + w * 1.3, b - h * 0.5, x + w, b); g.closePath(); fs(g, far ? PLD : PL, 7);
        g.beginPath(); g.moveTo(x, b - 6); g.lineTo(x, b - h * 0.8); g.strokeStyle = far ? "#c9a874" : PLD; g.lineWidth = 7; g.stroke(); };
      const hs = v ? [200, 300, 340, 280, 190] : [180, 280, 330, 300, 210];
      for (let k = 0; k < 5; k++) leaf(150 + k * 140 + 60, hs[k] * 0.8, 62, true);   // the far row, offset half a plate
      for (let k = 0; k < 5; k++) leaf(150 + k * 140, hs[k], 72, false);              // the near row
      g.beginPath(); g.moveTo(20, H - 70); g.quadraticCurveTo(W / 2, H - 140, W - 20, H - 70); g.lineTo(W - 20, H - 52); g.quadraticCurveTo(W / 2, H - 116, 20, H - 52); g.closePath(); fs(g, BONE, 7);   // his spine
      for (let x = 60; x < W - 30; x += 64) { const y = H - 70 - Math.sin((x - 20) / (W - 40) * Math.PI) * 60; g.beginPath(); g.ellipse(x, y + 4, 22, 14, 0, 0, Math.PI * 2); fs(g, BONE2, 5); }
    }, 1.5);
  }
  // THE RAPTOR CLAWS: two giant sickle-shaped toe claws rising from their toe bones either side and curving in over the road
  function clawArch() {   // a raptor's toe: three knuckled toe bones up the right side, and its one big sickle claw curving over the road
    const W = 1400, H = 900;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      // the toe bones, each joint a knuckle, stacked up the right-hand side
      for (const [x, y, w, h, r] of [[1220, H - 150, 150, 210, 0.25], [1170, H - 350, 130, 190, -0.15], [1120, H - 500, 112, 150, -0.45]]) {
        g.save(); g.translate(x, y); g.rotate(r); g.translate(-x, -y); rr(g, x - w / 2, y - h / 2, w, h, w * 0.45); fs(g, BONE, 9);
        g.beginPath(); g.ellipse(x, y - h / 2, w * 0.56, w * 0.26, 0, 0, Math.PI * 2); fs(g, BONE2, 8);   // the knuckle joint
        g.restore();
      }
      // the sickle claw: deep and flat-sided at its base on the last toe bone, sweeping up and over to the left, hooking
      // down hard to a sharp point
      g.beginPath(); g.moveTo(1230, 330); g.bezierCurveTo(1120, 40, 520, -10, 300, 200); g.bezierCurveTo(220, 280, 200, 400, 236, 470);
      g.quadraticCurveTo(250, 420, 330, 330); g.bezierCurveTo(520, 160, 960, 170, 1080, 360); g.closePath(); fs(g, BONE, 10);
      g.beginPath(); g.moveTo(1150, 300); g.bezierCurveTo(1040, 110, 560, 80, 360, 240); g.strokeStyle = BONED; g.lineWidth = 12; g.stroke();   // the groove down its side
      g.beginPath(); g.ellipse(1190, H - 40, 120, 52, 0, 0, Math.PI * 2); fs(g, BONE2, 9);   // the toe pad it stands on
      foot(g, 1190, H - 6, 120, 7);
    }, 1);
  }
  // ---------- round 4 (Jaime 2026-12-27: "lets go inside the skeleton", "the skull looks extremely goofy") ----------
  // THE SKULL GATEWAY: a fossil Brachiosaurus skull in profile, facing left, its mouth gaping: the upper skull tipped up
  // on its jaw hinge (at the back, on the right, the skull's back resting on a banded rock), the long low snout reaching
  // out over the road, the domed nasal crest arching high above, the little eye socket set back and up behind it, the
  // see-through openings of a real skull (nostril, antorbital, temporal), spoon-shaped peg teeth along the jaw edge, the
  // lower jaw sunk in the clay, its chin and teeth showing either side of the road. Weathered bone with cracks and chips.
  function skullGate(tilt) {
    const W = 2000, H = 1360, GY = H - 20, HX = 1690, HY = H - 220;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      const c = Math.cos(tilt), s = Math.sin(tilt), P = (x, y) => [HX + x * c - y * s, HY + x * s + y * c];
      const M = (x, y) => g.moveTo(...P(x, y)), L = (x, y) => g.lineTo(...P(x, y)), Q = (a, b, x, y) => g.quadraticCurveTo(...P(a, b), ...P(x, y)), B = (a, b, cc, d, x, y) => g.bezierCurveTo(...P(a, b), ...P(cc, d), ...P(x, y));
      const sil = () => { g.beginPath(); M(-1200, -40); B(-1215, -150, -1160, -230, -1060, -250); B(-960, -265, -880, -300, -820, -360);
        B(-780, -560, -760, -900, -560, -930); B(-380, -950, -300, -760, -330, -560); Q(-320, -480, -260, -460);
        B(-150, -440, -20, -420, 80, -380); B(170, -330, 200, -220, 190, -150); B(180, -60, 130, -10, 60, 40); Q(-40, 60, -160, 20); B(-450, 10, -800, 0, -1120, 10); Q(-1195, 10, -1200, -40); g.closePath(); };
      // the upper skull: bone, its lower half a shade darker, sutures, cracks, chips out of its edge
      sil(); fs(g, BONE, 0);
      g.save(); sil(); g.clip();
      g.beginPath(); M(-1220, -110); B(-1000, -150, -700, -190, -380, -230); B(-200, -250, 0, -240, 220, -200); L(220, 100); L(-1220, 100); g.closePath(); g.fillStyle = BONE2; g.fill();
      g.beginPath(); M(-830, -380); B(-780, -560, -720, -760, -580, -800); B(-450, -820, -380, -680, -380, -520); g.strokeStyle = BONED; g.lineWidth = 7; g.stroke();   // the crest's suture
      g.beginPath(); M(-330, -470); Q(-300, -300, -380, -120); g.stroke();
      g.beginPath(); M(-1100, -70); Q(-900, -110, -700, -110); g.stroke();
      g.strokeStyle = BONED; g.lineWidth = 6;   // weathering: cracks
      for (const cr of [[[-1000, -240], [-970, -190], [-990, -150], [-950, -110]], [[-560, -920], [-540, -860], [-570, -810]], [[-60, -380], [-40, -330], [-70, -300], [-50, -260]], [[120, -320], [90, -270], [110, -240]]]) {
        g.beginPath(); M(...cr[0]); for (let k = 1; k < cr.length; k++) L(...cr[k]); g.stroke(); }
      g.restore();
      // the openings of the skull, see-through: the big nostril high on the front of the crest, the antorbital opening,
      // the little eye socket set back and up, the temporal openings behind it
      const holes = () => { g.beginPath();
        g.ellipse(...P(-640, -700), 74, 120, tilt - 0.5, 0, Math.PI * 2);   // the big nostril, high on the front of the crest
        g.moveTo(...P(-330, -420)); g.ellipse(...P(-390, -420), 58, 64, tilt, 0, Math.PI * 2);   // the eye socket, set back under the crest
        g.moveTo(...P(-560, -300)); g.ellipse(...P(-620, -300), 60, 30, tilt - 0.15, 0, Math.PI * 2); };   // the little antorbital opening
      g.save(); g.globalCompositeOperation = "destination-out"; holes(); g.fill(); g.restore();
      holes(); g.strokeStyle = BONED; g.lineWidth = 16; g.stroke(); holes(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      sil(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      // the spoon-shaped peg teeth along the edge of his upper jaw (a gap or two where one fell out)
      for (let k = 0; k < 9; k++) { if (k === 4) continue;
        const x = -1130 + k * 92, y = 8, len = 86 - k * 3;
        g.save(); g.translate(...P(x, y)); g.rotate(tilt);
        g.beginPath(); g.moveTo(-17, -6); g.bezierCurveTo(-19, len * 0.45, -20, len * 0.8, -12, len * 0.96); g.quadraticCurveTo(0, len + 10, 12, len * 0.96); g.bezierCurveTo(20, len * 0.8, 19, len * 0.45, 17, -6); g.closePath(); fs(g, PAINT, 7);
        g.beginPath(); g.moveTo(0, len * 0.5); g.lineTo(0, len * 0.86); g.strokeStyle = BONE2; g.lineWidth = 5; g.stroke(); g.restore(); }
      // behind: the clay his skull lies half-buried in (drawn in behind the bone, so its holes still look through to the sky)
      const mound = () => { g.beginPath(); g.moveTo(1440, GY); g.bezierCurveTo(1480, GY - 180, 1640, GY - 300, 1800, GY - 300); g.bezierCurveTo(1930, GY - 300, 1985, GY - 160, 1985, GY); g.closePath(); };
      g.save(); g.globalCompositeOperation = "destination-over"; mound(); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); mound(); g.fillStyle = CLAY2; g.fill(); g.restore();
      // his lower jaw: a chunky bone hinged at the back of his skull, dropped open, its back end going down into the clay
      // beside the road on the right; its front end, the chin, curving up out of the clay on the left (the middle lies
      // buried under the road). Peg teeth stand along both
      g.beginPath(); g.moveTo(HX + 110, HY - 40); g.bezierCurveTo(HX + 130, HY + 80, HX + 40, GY - 90, HX - 10, GY - 30); g.lineTo(HX - 230, GY + 4); g.lineTo(HX - 230, GY - 70); g.bezierCurveTo(HX - 120, GY - 110, HX - 60, HY + 70, HX - 30, HY - 10); g.closePath(); fs(g, BONE, 10);
      g.beginPath(); g.moveTo(HX + 40, HY + 40); g.bezierCurveTo(HX + 40, HY + 120, HX - 40, GY - 70, HX - 210, GY - 30); g.strokeStyle = BONE2; g.lineWidth = 12; g.stroke();
      for (let k = 0; k < 3; k++) { const x = HX - 200 + k * 62, y = GY - 76 - k * 16, len = 50;
        g.beginPath(); g.moveTo(x - 16, y + 8); g.bezierCurveTo(x - 18, y - len * 0.45, x - 19, y - len * 0.8, x - 11, y - len * 0.96); g.quadraticCurveTo(x, y - len - 10, x + 11, y - len * 0.96); g.bezierCurveTo(x + 19, y - len * 0.8, x + 18, y - len * 0.45, x + 16, y + 8); g.closePath(); fs(g, PAINT, 6); }
      g.beginPath(); g.ellipse(HX + 60, HY - 30, 74, 56, 0, 0, Math.PI * 2); fs(g, BONE2, 9);   // the jaw joint, a big knob
      g.beginPath(); g.moveTo(560, GY + 4); g.lineTo(560, GY - 60); g.bezierCurveTo(400, GY - 70, 250, GY - 110, 220, GY - 190); g.bezierCurveTo(150, GY - 170, 110, GY - 60, 150, GY + 4); g.closePath(); fs(g, BONE, 10);   // the chin
      g.beginPath(); g.moveTo(190, GY - 40); g.quadraticCurveTo(300, GY - 60, 540, GY - 30); g.strokeStyle = BONE2; g.lineWidth = 10; g.stroke();
      for (let k = 0; k < 4; k++) { const x = 250 + k * 72, y = GY - 120 + k * 16, len = 54 - k * 3;
        g.beginPath(); g.moveTo(x - 16, y + 8); g.bezierCurveTo(x - 18, y - len * 0.45, x - 19, y - len * 0.8, x - 11, y - len * 0.96); g.quadraticCurveTo(x, y - len - 10, x + 11, y - len * 0.96); g.bezierCurveTo(x + 19, y - len * 0.8, x + 18, y - len * 0.45, x + 16, y + 8); g.closePath(); fs(g, PAINT, 6); }
      for (const [x, rx] of [[560, 70], [HX - 230, 80]]) { g.beginPath(); g.ellipse(x, GY + 4, rx, 40, 0, Math.PI, 0); g.closePath(); fs(g, CLAY2, 7); }
      // clay heaped where the bone goes into the ground, and loose stones
      for (const [x, rx] of [[1950, 40]]) { g.beginPath(); g.ellipse(x, GY + 4, rx, 46, 0, Math.PI, 0); g.closePath(); fs(g, CLAY2, 7); }
      for (const [x, r] of [[540, 18], [1530, 22], [1600, 12]]) { g.beginPath(); g.ellipse(x, GY - r * 0.4, r * 1.4, r, 0, 0, Math.PI * 2); fs(g, GREY, 5); }
    }, 1);
  }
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
      g.lineCap = "round";
      for (const sd of [-1, 1]) {
        const path = () => { g.beginPath(); g.moveTo(cx + sd * 50, top + 40); g.bezierCurveTo(cx + sd * 380, top - 10, cx + sd * 500, top + 380, cx + sd * 450, top + 600); g.bezierCurveTo(cx + sd * 430, H - 150, cx + sd * 350, H - 80, cx + sd * 330, H - 30); };
        path(); g.strokeStyle = O; g.lineWidth = 50; g.stroke(); path(); g.strokeStyle = BONE; g.lineWidth = 35; g.stroke();
        g.beginPath(); g.moveTo(cx + sd * 90, top + 46); g.bezierCurveTo(cx + sd * 370, top + 14, cx + sd * 470, top + 380, cx + sd * 430, top + 590); g.strokeStyle = BONE2; g.lineWidth = 9; g.stroke();
        g.beginPath(); g.ellipse(cx + sd * 330, H - 18, 62, 18, 0, Math.PI, 0); g.closePath(); fs(g, CLAY2, 5);
      }
      g.beginPath(); g.moveTo(cx - 60, top + 10); g.bezierCurveTo(cx - 50, top - 120, cx - 30, top - 190, cx + 10, top - 200); g.bezierCurveTo(cx + 40, top - 195, cx + 50, top - 120, cx + 60, top + 10); g.closePath(); fs(g, BONE, 8);   // its spine
      rr(g, cx - 90, top - 10, 180, 90, 40); fs(g, BONE, 8); g.beginPath(); g.ellipse(cx, top + 35, 40, 26, 0, 0, Math.PI * 2); fs(g, BONE2, 5);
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
      for (const [x, y, ang, r] of segs) {   // the vertebrae: spool-shaped, a joint at each end
        g.save(); g.translate(x, y); g.rotate(ang);
        rr(g, -r * 0.62, -r * 0.62, r * 1.24, r * 1.24, r * 0.4); fs(g, BONE, Math.max(3, r * 0.09));
        g.beginPath(); g.moveTo(-r * 0.2, -r * 0.42); g.quadraticCurveTo(0, -r * 0.3, r * 0.2, -r * 0.42); g.moveTo(-r * 0.2, r * 0.42); g.quadraticCurveTo(0, r * 0.3, r * 0.2, r * 0.42); g.strokeStyle = BONE2; g.lineWidth = Math.max(2, r * 0.08); g.stroke();
        g.restore(); }
      g.beginPath(); g.ellipse(230, H - 10, 160, 40, 0, Math.PI, 0); g.closePath(); fs(g, CLAY2, 7);
    }, 1);
  }
  // a plains cottonwood (Jaime: the old ones looked odd): a short stout trunk with deep bark furrows, forking into heavy
  // limbs that lean out, and a broad, ragged crown in separate leafy masses with gaps between them; each mass with one
  // outline, a darker inner leaf shape, light tops and leaf ticks (the town's trees, Hoodoo Digs' palette)
  function cottonwood(v) {
    const W = 460, H = 440;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      foot(g, W / 2, H - 8, 130, 10); seed = 71 + v * 13;
      const bx = W / 2 + (v - 1) * 10, limbs = [[bx - 6, H - 150, bx - 90 - v * 8, 170], [bx + 4, H - 160, bx + 92, 155 + v * 10], [bx, H - 170, bx + 4 - v * 12, 90]];
      const wood = (w) => { g.beginPath(); g.moveTo(bx - 26, H - 8); g.bezierCurveTo(bx - 20, H - 70, bx - 18, H - 120, bx - 6, H - 160); g.lineTo(bx + 6, H - 160); g.bezierCurveTo(bx + 16, H - 120, bx + 22, H - 70, bx + 30, H - 8); g.closePath();
        for (const [x0, y0, x1, y1] of limbs) { g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (x1 - x0) * 0.1, (y0 + y1) / 2 + 30, x1, y1); } };
      // the limbs first (outline, then bark), then the trunk
      g.beginPath(); for (const [x0, y0, x1, y1] of limbs) { g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (x1 - x0) * 0.1, (y0 + y1) / 2 + 30, x1, y1); } g.strokeStyle = O; g.lineWidth = 30; g.stroke(); g.strokeStyle = BARK; g.lineWidth = 19; g.stroke();
      g.beginPath(); g.moveTo(bx - 26, H - 8); g.bezierCurveTo(bx - 20, H - 70, bx - 22, H - 120, bx - 12, H - 168); g.lineTo(bx + 12, H - 168); g.bezierCurveTo(bx + 20, H - 120, bx + 22, H - 70, bx + 30, H - 8); g.closePath(); fs(g, BARK, 7);
      g.strokeStyle = BARKD; g.lineWidth = 4; for (let k = 0; k < 4; k++) { const x = bx - 13 + k * 8; g.beginPath(); g.moveTo(x, H - 14); g.bezierCurveTo(x + 2, H - 60, x - 3, H - 100, x + 1, H - 140 + k * 8); g.stroke(); }   // the furrowed bark
      // the crown: four or five separate masses, each a cluster of clumps
      const masses = [[bx - 90 - v * 8, 165, 92], [bx + 92, 150 + v * 10, 88], [bx + 4 - v * 12, 86, 104], [bx - 30, 215, 70], [bx + 50, 222, 64]];
      for (const [mx, my, mr] of masses) {
        const cl = []; for (let i = 0; i < 7; i++) { const a = rnd() * Math.PI * 2, d = 0.35 + rnd() * 0.65; cl.push([mx + Math.cos(a) * mr * 0.62 * d, my + Math.sin(a) * mr * 0.42 * d, mr * (0.36 + rnd() * 0.18)]); }
        cl.push([mx, my, mr * 0.55]);
        const blob = () => { g.beginPath(); for (const [x, y, r] of cl) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } };
        blob(); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); blob(); g.fillStyle = LEAF; g.fill();
        g.save(); blob(); g.clip();
        g.beginPath(); g.ellipse(mx + mr * 0.18, my + mr * 0.36, mr * 0.8, mr * 0.34, -0.12, 0, Math.PI * 2); g.fillStyle = LEAFD; g.fill();   // the darker inner leaf shape underneath
        g.restore();
        for (const [x, y, r] of cl) { if (y > my + mr * 0.1) continue; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.42, r * 0.42, r * 0.22, -0.3, 0, Math.PI * 2); g.fillStyle = LEAFL; g.fill(); }   // light tops
        g.strokeStyle = LEAFD; g.lineWidth = 3.4; for (let i = 0; i < 4; i++) { const x = mx + (rnd() - 0.5) * mr, y = my + (rnd() - 0.6) * mr * 0.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 6, x + 12, y); g.stroke(); }   // leaf ticks
      }
      // a twig or two showing between the masses
      g.strokeStyle = BARKD; g.lineWidth = 6; for (const [x, y, dx] of [[bx - 60, 205, -22], [bx + 70, 190, 24]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y - 26); g.stroke(); }
      // grass round its foot
      for (let i = 0; i < 9; i++) { const x = bx - 70 + i * 17 + rnd() * 6, h = 18 + rnd() * 20; g.beginPath(); g.moveTo(x - 4, H - 6); g.quadraticCurveTo(x, H - 6 - h * 0.6, x + (rnd() - 0.5) * 12, H - 6 - h); g.quadraticCurveTo(x + 3, H - 6 - h * 0.5, x + 4, H - 6); g.closePath(); fs(g, "#cfc488", 3); }
    });
  }
  // SKULL OPTIONS (Jaime 2026-12-28: "where's the eyes? ... non-distinct"): head-on gateways, ?hbhead=A/B/C picks one to
  // look at (only that one is baked). A: a classic front-facing fossil face; B: three-quarter, its right side showing;
  // C: chunkier, rounder, more cartoon-fossil. Each: a domed crest, two big dark eye sockets, cheekbones, the upper jaw's
  // teeth over the road, the lower jaw down both sides of the mouth from its hinges into the clay (its chin under the road)
  function skullFront(o) {
    const W = 2000, H = 1300, cx = 1000, GY = H - 20, MT = o.mt, lw = o.lw;
    const f = (sd) => (sd < 0 ? o.L : o.R), X = (sd, x) => cx + sd * f(sd) * x;
    return bake(W, H, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      const sil = () => { g.beginPath(); g.moveTo(X(-1, 700), GY);
        g.bezierCurveTo(X(-1, 760), GY - 240, X(-1, 900), 760, X(-1, 870), 620); g.bezierCurveTo(X(-1, 840), 470, X(-1, 760), 380, X(-1, 660), 340);
        g.bezierCurveTo(X(-1, 560), 140 + o.dome, X(-1, 260), 40, cx + o.dx, 40); g.bezierCurveTo(X(1, 260), 40, X(1, 560), 140 + o.dome, X(1, 660), 340);
        g.bezierCurveTo(X(1, 760), 380, X(1, 840), 470, X(1, 870), 620); g.bezierCurveTo(X(1, 900), 760, X(1, 760), GY - 240, X(1, 700), GY); g.closePath(); };
      const mouth = () => { g.beginPath(); g.moveTo(X(-1, 470), H + 10); g.lineTo(X(-1, 470), MT + 200); g.bezierCurveTo(X(-1, 470), MT + 40, X(-1, 260), MT, cx + o.dx * 0.3, MT);
        g.bezierCurveTo(X(1, 260), MT, X(1, 470), MT + 40, X(1, 470), MT + 200); g.lineTo(X(1, 470), H + 10); g.closePath(); };
      sil(); fs(g, BONE, 0);
      g.save(); sil(); g.clip();
      if (o.side) { g.beginPath(); g.moveTo(X(1, 380), 0); g.bezierCurveTo(X(1, 560), 300, X(1, 620), 520, X(1, 560), H); g.lineTo(W, H); g.lineTo(W, 0); g.closePath(); g.fillStyle = BONE2; g.fill(); }   // its side, turned a little towards you
      for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(X(sd, 760), 700, 150, 120, 0, 0, Math.PI * 2); g.fillStyle = BONE2; g.fill(); }   // under the cheekbones
      g.strokeStyle = BONED; g.lineWidth = 7;
      g.beginPath(); g.moveTo(X(-1, 220), 150); g.quadraticCurveTo(cx + o.dx, 110, X(1, 220), 150); g.stroke();   // the crest's suture
      for (const cr of [[[X(-1, 90), 70], [X(-1, 60), 130], [X(-1, 100), 180]], [[X(1, 700), 400], [X(1, 640), 450], [X(1, 680), 500]]]) { g.beginPath(); g.moveTo(...cr[0]); for (const p of cr.slice(1)) g.lineTo(...p); g.stroke(); }
      g.restore();
      // the lower jaw: down each side of the mouth from its hinge under the cheekbone into the clay, a dark gape line above
      for (const sd of [-1, 1]) {
        const ram = () => { g.beginPath(); g.moveTo(X(sd, 470), GY + 4); g.lineTo(X(sd, 470), MT + 240); g.quadraticCurveTo(X(sd, 560), MT + 160, X(sd, 700), MT + 150);
          g.bezierCurveTo(X(sd, 790), MT + 260, X(sd, 760), GY - 200, X(sd, 700), GY + 4); g.closePath(); };
        ram(); fs(g, BONE, lw); g.beginPath(); g.moveTo(X(sd, 520), GY - 30); g.quadraticCurveTo(X(sd, 560), MT + 300, X(sd, 650), MT + 200); g.strokeStyle = BONE2; g.lineWidth = 12; g.stroke();
        g.beginPath(); g.ellipse(X(sd, 720), MT + 170, 54 * f(sd), 50, 0, 0, Math.PI * 2); fs(g, BONE2, lw * 0.8);   // its hinge
        for (let k = 0; k < 3; k++) { const y = GY - 90 - k * 120, x = X(sd, 470); g.save(); g.translate(x, y); g.rotate(sd * 1.25); o.tooth(g, 52 * f(sd)); g.restore(); }   // its teeth, pointing in and up
      }
      // the open mouth, cut through (the neck tunnel shows beyond), a dark rim inside it for depth
      g.save(); g.globalCompositeOperation = "destination-out"; mouth(); g.fill(); g.restore();
      g.save(); mouth(); g.clip(); mouth(); g.strokeStyle = "#6e4a36"; g.lineWidth = 60; g.stroke();
      if (o.side) { g.fillStyle = "#8a6248"; g.beginPath(); g.moveTo(X(1, 470), MT + 120); g.lineTo(X(1, 380), MT + 220); g.lineTo(X(1, 380), H); g.lineTo(X(1, 480), H); g.closePath(); g.fill(); }   // the inside of his far cheek
      g.restore();
      mouth(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      // the upper jaw's teeth, hanging along the top of the mouth over the road
      for (let k = 0; k < o.nt; k++) { const q = (k + 0.5) / o.nt, a = Math.PI * (0.84 - q * 0.68), x = cx + o.dx * 0.3 + Math.cos(a) * (Math.cos(a) < 0 ? o.L : o.R) * 450, y = MT + 190 - Math.sin(a) * 186;
        g.save(); g.translate(x, y); g.rotate(-a + Math.PI / 2 + Math.PI); o.tooth(g, (Math.cos(a) < 0 ? o.L : o.R) * o.ts); g.restore(); }
      // his eye sockets: two big dark hollows looking at you, a bony rim round each, a heavy brow over it
      for (const sd of [-1, 1]) { const [ex, ey, rx, ry] = sd < 0 ? o.eyeL : o.eyeR;
        g.beginPath(); g.ellipse(ex, ey, rx + 26, ry + 24, 0, 0, Math.PI * 2); fs(g, BONE2, lw * 0.7);
        g.beginPath(); g.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); fs(g, "#4a2e20", lw * 0.8);
        if (o.glint) { g.beginPath(); g.ellipse(ex - rx * 0.3, ey - ry * 0.35, rx * 0.16, ry * 0.12, 0, 0, Math.PI * 2); g.fillStyle = "#6e4a36"; g.fill(); }
        g.beginPath(); g.moveTo(ex - rx * 1.15, ey - ry * 0.7); g.quadraticCurveTo(ex, ey - ry * 1.75, ex + rx * 1.15, ey - ry * 0.7); g.strokeStyle = O; g.lineWidth = lw * 1.1; g.stroke(); }
      // the nostrils: two small openings high on the dome
      for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx + o.dx + sd * f(sd) * 120, 200, 34 * f(sd), 56, sd * 0.3, 0, Math.PI * 2); fs(g, "#6e4a36", lw * 0.6); }
      sil(); g.strokeStyle = O; g.lineWidth = lw * 1.2; g.stroke();
      for (const [x, rx] of [[X(-1, 590), 200], [X(1, 590), 200]]) { g.beginPath(); g.ellipse(x, GY + 6, rx, 44, 0, Math.PI, 0); g.closePath(); fs(g, CLAY2, 7); }   // clay heaped round its foot
    }, 1);
  }
  const peg = (g, s) => { g.beginPath(); g.moveTo(-18 * s / 50, 0); g.bezierCurveTo(-20 * s / 50, s * 0.9, -14 * s / 50, s * 1.5, 0, s * 1.6); g.bezierCurveTo(14 * s / 50, s * 1.5, 20 * s / 50, s * 0.9, 18 * s / 50, 0); g.closePath(); fs(g, PAINT, 7); };
  const block = (g, s) => { rr(g, -s * 0.42, -4, s * 0.84, s * 1.2, s * 0.3); fs(g, PAINT, 9); };
  const SKULLS = {
    A: { L: 1, R: 1, dx: 0, mt: 760, dome: 0, lw: 10, nt: 9, ts: 50, tooth: peg, eyeL: [640, 520, 150, 130], eyeR: [1360, 520, 150, 130] },
    B: { L: 0.8, R: 1.1, dx: -70, mt: 760, dome: 20, lw: 10, nt: 9, ts: 50, tooth: peg, side: true, eyeL: [740, 520, 112, 120], eyeR: [1330, 520, 162, 136] },
    C: { L: 1.05, R: 1.05, dx: 0, mt: 780, dome: -60, lw: 15, nt: 7, ts: 62, tooth: block, glint: true, eyeL: [620, 500, 190, 168], eyeR: [1380, 500, 190, 168] },
  };
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    for (let v = 0; v < 3; v++) { SP["hbsage" + v] = M(sage(v)); SP["hbcot" + v] = M(cottonwood(v)); }
    for (let v = 0; v < 2; v++) { SP["hbgrass" + v] = M(grass(v)); SP["hbrock" + v] = M(rock(v)); SP["hbtent" + v] = M(tent(v)); SP["hbcliff" + v] = M(cliff(v)); SP["hbdug" + v] = M(dug(v)); }
    SP.hbsieve = M(sieve()); SP.hbgrid = M(grid()); SP.hbbarrow = M(barrow()); SP.hbflag = M(flag()); SP.hbjacket = M(jacket()); SP.hbcrane = M(crane()); SP.hbgantry = M(gantry());
    SP.hbsign = M(sign(0)); SP.hbsign1 = M(sign(1)); SP.hbsign2 = M(sign(2)); SP.hbjsign = M(jsign(0)); SP.hbjsign1 = M(jsign(1));
    for (let v = 0; v < 4; v++) SP["hbhoo" + v] = M(hoodoo(v, false));
    for (let v = 0; v < 2; v++) SP["hbhooc" + v] = M(hoodoo(v, true));
    SP.hbammo = M(inset("ammonite", true)); SP.hbinset = M(inset("fish")); SP.hbinset1 = M(inset("trilobite")); SP.hbinset2 = M(inset("wood"));
    SP.hbtrike = M(trike()); SP.hbplates = M(plates()); SP.hbjaws = M(SKULLS[HEAD] ? skullFront(SKULLS[HEAD]) : skullGate(0.44)); SP.hbvert0 = M(vertArch(0)); SP.hbvert1 = M(vertArch(2)); SP.hbbrib0 = M(brachRib(0)); SP.hbtailx = M(tailCurl()); SP.hbclaws = M(clawArch()); SP.hbplate0 = M(plate1(0)); SP.hbplate1 = M(plate1(1));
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
