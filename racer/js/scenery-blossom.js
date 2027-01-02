// Toot Toot Rally: the beauty layer for Cherry Blossom Valley (js/track-blossom.js), a Japanese-inspired spring valley.
// The colour is blossom pink over soft spring green: petal-strewn paths, pale spring grass with petal flecks, scalloped
// azalea hedges, and the far view's depth ladder of a great snowy peak, lilac ridges, green hills dotted with blossom
// clouds (a tiny pagoda among them) and a near rise of blossom trees.
// THE SHOWSTOPPER: THE BLOSSOM TUNNEL, cherry trees (barked trunks with their little lenticel lines, scalloped
// colour-blocked blossom) arching over the road from both sides one after another, pink and pale in turn, lanterns
// hanging from some of the boughs, the light coming through in shafts and dapples on the petal carpet, petals swirling.
// Then the vermilion arched bridge over the koi pond (koi gliding below with their ripples, lily pads and lotus, the moon
// bridge across the water with its reflection making a full circle, a little island shrine), the long row of vermilion
// torii up the shrine approach (a second tunnel), the five-storey pagoda (wind bells swinging at every eave), the
// temple bell in its belfry (the striker log swinging, the bell ringing out in rings), the waterfall into its misty pool,
// the water wheel turning at the thatched mill, the terraced hills, the tea bench under a red parasol on the ridge (Jaime's
// own gold-rimmed china cups and her brass dragon kettle from The Usual, steaming), the hot springs steaming, and the
// village: the tea house with its clock in the gable and a giant gold-rimmed teacup on the porch roof, the mochi and dango
// stall (its steamer basket steaming), wooden town houses, stone lanterns flickering, carp streamers flying, and strings
// of multicoloured paper lanterns (the Lantern Festival's own lantern) swaying over the road.
// In the air all race long: blossom petals falling and swirling (thick in the tunnel). On the road: rolling temari balls
// and drifts of fallen petals (js/track-blossom.js).
// Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once (the biggest at 1x,
// none over 2000 px). Big pieces near the camera fade out smoothly rather than popping.
window.BLOSSOM = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf3", GOLD = "#ffcf4d", GOLDD = "#e8a53a", GOLDL = "#ffe9a8",
    BARK = "#a07a78", BARKD = "#83606a", BARKL = "#c6a29c",
    VERM = "#ea5a40", VERMD = "#c8432f", VERML = "#ff8f6e", INK = "#4a3a40",
    TILE = "#6c7f9c", TILED = "#55667f", TILEL = "#93a5c0", COPPER = "#6fae9e", COPPERD = "#548f80", COPPERL = "#9fd3c3",
    WOOD = "#c99560", WOODD = "#a5733f", WOODL = "#e8bb85", DARKW = "#7a5640", PLASTER = "#fdf5e6", SHOJI = "#fffbf0",
    STONE = "#c2bbb0", STONED = "#a0988c", STONEL = "#ddd7cc", MOSS = "#9fcb78", MOSSD = "#7fb35e",
    LEAF = "#7fbf6a", LEAFD = "#5fa45a", LEAFL = "#a9db8a", PINE = "#5f9e6e", PINED = "#4a8459", PINEL = "#86c08c",
    WATER = "#86d3e3", WATERD = "#68bfd3", WATERL = "#c3eef5", INDIGO = "#41598c", THATCH = "#dcb96b", THATCHD = "#c09a4c",
    BRONZE = "#6f9c88", BRONZED = "#557f6d", BRONZEL = "#9cc7b2";
  // blossom colours: [deep, mid, main, light, highlight]
  const BLOOM = [["#ee7ea4", "#ff9dbd", "#ffbcd2", "#ffd9e6", "#fff2f6"], ["#f39bb8", "#ffbfd3", "#ffd6e3", "#ffeaf0", "#fffafb"], ["#e2689a", "#f585b0", "#ffa6c6", "#ffcde0", "#fff0f5"]];
  // the paper lanterns' colours (the Lantern Festival's): [body, rib]
  const LCOL = [["#ff8fa6", "#e86f8a"], ["#ffc94d", "#e8a53a"], ["#5fcfc0", "#3fb0a2"], ["#b9a0f0", "#9a80dc"], ["#ffb08a", "#ec8d68"], ["#8fd46e", "#6db552"], ["#ff7f66", "#e2604e"]];
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(90,50,60,.16)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  // round clusters, outlined as one shape (all the outlines first, then all the fills)
  function puffs(g, list, fill, lw) {
    if (lw) { g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke(); }
    g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.fillStyle = fill; g.fill();
  }
  // a cherry blossom: five round petals with a little notch, a pink heart and gold stamens
  function flower(g, x, y, r, col, heart) {
    g.fillStyle = col;
    for (let p = 0; p < 5; p++) {
      const a = p * Math.PI * 0.4 - Math.PI / 2, px = x + Math.cos(a) * r * 0.55, py = y + Math.sin(a) * r * 0.55;
      g.beginPath(); g.ellipse(px, py, r * 0.5, r * 0.4, a, 0, Math.PI * 2); g.fill();
    }
    if (r > 5) { g.strokeStyle = heart || "#f27aa0"; g.lineWidth = Math.max(1, r * 0.09); for (let p = 0; p < 5; p++) { const a = p * Math.PI * 0.4 - Math.PI / 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + 0.6) * r * 0.42, y + Math.sin(a + 0.6) * r * 0.42); g.stroke(); } }
    circ(g, x, y, Math.max(1.2, r * 0.2)); g.fillStyle = r > 5 ? GOLD : (heart || "#f27aa0"); g.fill();
  }
  // a big scalloped blossom cloud: colour-blocked layers (deep under, mid, main, light on top, highlights), outlined once
  // as a whole, with little five-petal flowers dotted over it. clumps: [[x, y, r]...]
  function bloomCloud(g, clumps, C, lw, sd) {
    const ring = (x, y, r, k) => { const out = [[x, y, r * 0.62 * k]]; for (let j = 0; j < 7; j++) { const a = j / 7 * Math.PI * 2 + x * 0.01; out.push([x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.5, r * 0.46 * k]); } return out; };
    const base = [], mid = [], top = [], lit = [];
    for (const [x, y, r] of clumps) {
      base.push(...ring(x, y, r, 1));
      mid.push(...ring(x - r * 0.06, y - r * 0.1, r * 0.86, 0.95));
      top.push(...ring(x - r * 0.14, y - r * 0.2, r * 0.62, 0.92));
      lit.push([x - r * 0.3, y - r * 0.42, r * 0.22], [x - r * 0.05, y - r * 0.5, r * 0.16], [x - r * 0.5, y - r * 0.18, r * 0.14]);
    }
    puffs(g, base, C[0], lw);
    puffs(g, mid, C[1]);
    puffs(g, top, C[2]);
    puffs(g, lit, C[3]);
    // scallop lines between the layers, so each layer reads as its own fluffy tier
    g.strokeStyle = "rgba(190,70,110,.32)"; g.lineWidth = Math.max(1.5, lw * 0.5);
    for (const [x, y, r] of clumps) { g.beginPath(); g.arc(x - r * 0.06, y - r * 0.1, r * 0.78, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
    seed = sd || 5;
    for (const [x, y, r] of clumps) for (let k = 0; k < Math.max(2, r / 22); k++) {
      const a = rnd() * Math.PI * 2, q = Math.sqrt(rnd()) * r * 0.85;
      flower(g, x + Math.cos(a) * q, y + Math.sin(a) * q * 0.85, Math.max(4, r * (0.09 + rnd() * 0.05)), rnd() < 0.5 ? C[4] : C[3]);
    }
  }
  // a run of cherry bark along a polyline, thick to thin: the outline, the bark, a shaded side, the lenticel dashes
  function bough(g, pts, w0, w1, lw) {
    const n = pts.length - 1;
    const W = (k) => lerp(w0, w1, k / n);
    g.lineCap = "round"; g.lineJoin = "round";
    for (let k = 0; k < n; k++) { g.beginPath(); g.moveTo(pts[k][0], pts[k][1]); g.lineTo(pts[k + 1][0], pts[k + 1][1]); g.strokeStyle = O; g.lineWidth = W(k) + lw * 2; g.stroke(); }
    for (let k = 0; k < n; k++) { g.beginPath(); g.moveTo(pts[k][0], pts[k][1]); g.lineTo(pts[k + 1][0], pts[k + 1][1]); g.strokeStyle = BARK; g.lineWidth = W(k); g.stroke(); }
    for (let k = 0; k < n; k++) {   // the shaded side
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, o = W(k) * 0.26;
      g.beginPath(); g.moveTo(x0 + nx * o, y0 + ny * o); g.lineTo(x1 + nx * o, y1 + ny * o); g.strokeStyle = BARKD; g.lineWidth = W(k) * 0.36; g.stroke();
      g.beginPath(); g.moveTo(x0 - nx * o * 1.1, y0 - ny * o * 1.1); g.lineTo(x1 - nx * o * 1.1, y1 - ny * o * 1.1); g.strokeStyle = "rgba(255,225,215,.22)"; g.lineWidth = W(k) * 0.14; g.stroke();
    }
    g.lineCap = "round";
    for (let k = 0; k < n; k++) {   // the cherry's lenticels: little light dashes across the bark
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = W(k);
      if (w < 10) continue;
      for (let d = w * 0.4; d < L; d += Math.max(10, w * 0.42)) {
        const cx = x0 + dx * d / L, cy = y0 + dy * d / L, h = w * (0.18 + ((d * 7 + k * 13) % 10) / 40);
        g.beginPath(); g.moveTo(cx - nx * h, cy - ny * h); g.lineTo(cx + nx * h, cy + ny * h); g.strokeStyle = BARKL; g.lineWidth = Math.max(2, w * 0.06); g.stroke();
      }
      if (w > 30 && k % 3 === 1) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; ell(g, cx + nx * w * 0.1, cy + ny * w * 0.1, w * 0.12, w * 0.16); g.fillStyle = BARKD; g.fill(); }   // a knot
    }
  }
  // a cubic bezier sampled as a polyline
  const bez = (p0, p1, p2, p3, n) => { n = n || 8; const out = []; for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; out.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return out; };
  // a curved temple roof: eaves sweeping up at the tips, tile rows, a ridge cap, gold at the tips. Returns its tips.
  function roof(g, cx, y, w, h, lift, col, dk, lt, lw) {
    const hw = w / 2;
    const path = () => {
      g.beginPath(); g.moveTo(cx - hw, y - lift);
      g.quadraticCurveTo(cx - hw * 0.78, y + h * 0.08, cx - hw * 0.5, y + h * 0.06); g.lineTo(cx + hw * 0.5, y + h * 0.06);
      g.quadraticCurveTo(cx + hw * 0.78, y + h * 0.08, cx + hw, y - lift);
      g.quadraticCurveTo(cx + hw * 0.62, y - h * 0.3, cx + hw * 0.3, y - h); g.lineTo(cx - hw * 0.3, y - h);
      g.quadraticCurveTo(cx - hw * 0.62, y - h * 0.3, cx - hw, y - lift); g.closePath();
    };
    path(); g.fillStyle = col; g.fill();
    g.save(); path(); g.clip();
    // tile rows: rows of little scallops, the lower rows wider
    const rows = Math.max(3, Math.round(h / 22));
    for (let r = 0; r < rows; r++) {
      const yy = y - h + (r + 0.6) * h / rows, sc = Math.max(8, h / rows * 0.75);
      g.beginPath(); for (let x = cx - hw - sc; x < cx + hw + sc; x += sc * 1.5) { g.moveTo(x, yy); g.arc(x + sc * 0.75, yy, sc * 0.75, Math.PI, 0, true); }
      g.strokeStyle = dk; g.lineWidth = Math.max(2, lw * 0.6); g.stroke();
    }
    g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(cx - hw, y - h, hw * 0.6, h * 1.2);
    g.fillStyle = "rgba(40,20,40,.12)"; g.fillRect(cx - hw, y - h * 0.06, w, h * 0.2);
    g.restore();
    path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    // the eave's edge board and the ridge cap
    g.beginPath(); g.moveTo(cx - hw, y - lift); g.quadraticCurveTo(cx - hw * 0.78, y + h * 0.08, cx - hw * 0.5, y + h * 0.06); g.lineTo(cx + hw * 0.5, y + h * 0.06); g.quadraticCurveTo(cx + hw * 0.78, y + h * 0.08, cx + hw, y - lift);
    g.strokeStyle = O; g.lineWidth = lw * 3.2; g.stroke(); g.strokeStyle = lt; g.lineWidth = lw * 1.6; g.stroke();
    rr(g, cx - hw * 0.32, y - h - lw * 2.4, hw * 0.64, lw * 4, lw * 2); fs(g, dk, lw * 0.8);
    for (const s of [-1, 1]) { circ(g, cx + s * hw * 0.32, y - h - lw * 0.4, lw * 2.6); fs(g, GOLD, lw * 0.7); circ(g, cx + s * hw, y - lift, lw * 2.2); fs(g, GOLD, lw * 0.7); }
    return [[cx - hw, y - lift], [cx + hw, y - lift]];
  }
  // a shoji screen: cream paper in a wooden lattice (a grid, both ways)
  function shoji(g, x, y, w, h, lw, cols, rows) {
    rr(g, x, y, w, h, 3); fs(g, SHOJI, lw);
    g.strokeStyle = WOODD; g.lineWidth = Math.max(2, lw * 0.6); g.beginPath();
    for (let c = 1; c < (cols || 3); c++) { g.moveTo(x + w * c / (cols || 3), y); g.lineTo(x + w * c / (cols || 3), y + h); }
    for (let r = 1; r < (rows || 4); r++) { g.moveTo(x, y + h * r / (rows || 4)); g.lineTo(x + w, y + h * r / (rows || 4)); }
    g.stroke();
    g.fillStyle = "rgba(255,214,140,.22)"; g.fillRect(x + 2, y + h * 0.5, w - 4, h * 0.5 - 2);
  }
  // a noren: a split cloth curtain over a doorway, with an emblem
  function noren(g, x, y, w, h, col, lw, emblem) {
    const n = 3, pw = w / n;
    for (let k = 0; k < n; k++) {
      g.beginPath(); g.moveTo(x + k * pw + 3, y); g.lineTo(x + (k + 1) * pw - 3, y); g.lineTo(x + (k + 1) * pw - 3, y + h - 8); g.quadraticCurveTo(x + (k + 0.5) * pw, y + h + 6, x + k * pw + 3, y + h - 8); g.closePath(); fs(g, col, lw);
    }
    rr(g, x - 8, y - 12, w + 16, 16, 7); fs(g, WOODD, lw);
    if (emblem) emblem(x + w / 2, y + h * 0.45, Math.min(pw, h) * 0.36);
  }
  // a Japanese paper lantern (chochin): a ribbed paper cylinder with black caps
  function chochin(g, x, y, w, h, col, lw) {
    rr(g, x - w * 0.3, y - h / 2 - h * 0.1, w * 0.6, h * 0.14, 4); fs(g, INK, lw * 0.7);
    rr(g, x - w * 0.3, y + h / 2 - h * 0.04, w * 0.6, h * 0.14, 4); fs(g, INK, lw * 0.7);
    ell(g, x, y, w / 2, h / 2); fs(g, col, lw);
    g.save(); ell(g, x, y, w / 2, h / 2); g.clip(); g.strokeStyle = "rgba(120,40,40,.35)"; g.lineWidth = Math.max(1.5, lw * 0.45);
    for (let k = -3; k <= 3; k++) { g.beginPath(); g.ellipse(x, y + k * h * 0.13, w / 2, h * 0.04, 0, 0, Math.PI); g.stroke(); }
    g.restore();
    ell(g, x - w * 0.18, y - h * 0.12, w * 0.08, h * 0.16, 0.2); g.fillStyle = "rgba(255,255,255,.45)"; g.fill();
  }
  // the Lantern Festival's paper lantern (cell units: a 1 x 1 cell, centre at x, y, size s), no face
  function paperLantern(g, x, y, s, c, lw) {
    const [body, rib] = LCOL[c % LCOL.length], sw = lw || Math.max(1.2, s * 0.06), sm = sw * 0.75;
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round"; g.lineCap = "round";
    const L = (v) => v / s;
    g.beginPath(); g.moveTo(0, -0.5); g.lineTo(0, -0.36); g.strokeStyle = "#fbe7c0"; g.lineWidth = L(sm); g.stroke();
    g.beginPath(); g.moveTo(0, 0.33); g.lineTo(0, 0.46); g.strokeStyle = "#ffd36e"; g.lineWidth = L(sw * 1.3); g.stroke();
    for (const [x0, y0, w0] of [[-0.17, -0.37, 0.34], [-0.14, 0.24, 0.28]]) { rr(g, x0, y0, w0, 0.1, 0.03); g.fillStyle = "#c99560"; g.fill(); g.strokeStyle = O; g.lineWidth = L(sm); g.stroke(); }
    ell(g, 0, 0, 0.37, 0.3); g.fillStyle = body; g.fill(); g.strokeStyle = O; g.lineWidth = L(sw); g.stroke();
    g.beginPath(); g.moveTo(-0.2, -0.25); g.quadraticCurveTo(-0.3, 0, -0.2, 0.25); g.moveTo(0.2, -0.25); g.quadraticCurveTo(0.3, 0, 0.2, 0.25); g.strokeStyle = rib; g.lineWidth = L(sm); g.stroke();
    ell(g, -0.13, -0.1, 0.07, 0.11, 0.3); g.fillStyle = "rgba(255,255,255,.45)"; g.fill();
    g.restore();
  }
  function glowRings(g, x, y, r, c) {
    const col = LCOL[c % LCOL.length][0];
    g.globalAlpha = 0.16; circ(g, x, y, r); g.fillStyle = "#ffc68a"; g.fill();
    g.globalAlpha = 0.2; circ(g, x, y, r * 0.72); g.fillStyle = col; g.fill();
    g.globalAlpha = 0.26; circ(g, x, y, r * 0.5); g.fillStyle = "#ffe08a"; g.fill(); g.globalAlpha = 1;
  }
  // a mossy stone: a lumpy grey rock with a lighter top and a cap of moss
  function rock(g, x, base, w, h, lw, moss) {
    const path = () => { g.beginPath(); g.moveTo(x - w / 2, base); g.bezierCurveTo(x - w * 0.55, base - h * 0.7, x - w * 0.2, base - h * 1.05, x + w * 0.05, base - h); g.bezierCurveTo(x + w * 0.4, base - h * 0.96, x + w * 0.56, base - h * 0.5, x + w / 2, base); g.closePath(); };
    path(); g.fillStyle = STONE; g.fill();
    g.save(); path(); g.clip(); ell(g, x + w * 0.3, base - h * 0.1, w * 0.45, h * 0.7); g.fillStyle = STONED; g.fill(); ell(g, x - w * 0.15, base - h * 0.85, w * 0.28, h * 0.18); g.fillStyle = STONEL; g.fill();
    if (moss) { g.beginPath(); g.ellipse(x - w * 0.05, base - h * 0.95, w * 0.36, h * 0.2, 0, 0, Math.PI * 2); g.fillStyle = MOSS; g.fill(); for (let k = 0; k < 4; k++) { circ(g, x - w * 0.3 + k * w * 0.18, base - h * 0.8, h * 0.08); g.fill(); } }
    g.restore(); path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }

  // ---------- (prop audit) pieces for the redrawn props: petals, five-petal blossoms, pointed leaves, faceted stones ----------
  // a petal pointing along angle a from (x, y), length L, width W: rounded, with the cherry's little notch at its tip
  // (notch false: a plain rounded tip, for azaleas)
  function petalPath(g, x, y, a, L, W, notch) {
    const c = Math.cos(a), s = Math.sin(a), X = (u, v) => x + u * c - v * s, Y = (u, v) => y + u * s + v * c, h = W * 0.62;
    g.moveTo(X(L * 0.1, 0), Y(L * 0.1, 0));
    if (notch === false) {
      g.bezierCurveTo(X(L * 0.3, -h), Y(L * 0.3, -h), X(L * 1.04, -h), Y(L * 1.04, -h), X(L, 0), Y(L, 0));
      g.bezierCurveTo(X(L * 1.04, h), Y(L * 1.04, h), X(L * 0.3, h), Y(L * 0.3, h), X(L * 0.1, 0), Y(L * 0.1, 0));
    } else {
      g.bezierCurveTo(X(L * 0.3, -h), Y(L * 0.3, -h), X(L * 0.98, -h), Y(L * 0.98, -h), X(L, -W * 0.17), Y(L, -W * 0.17));
      g.lineTo(X(L * 0.84, 0), Y(L * 0.84, 0)); g.lineTo(X(L, W * 0.17), Y(L, W * 0.17));
      g.bezierCurveTo(X(L * 0.98, h), Y(L * 0.98, h), X(L * 0.3, h), Y(L * 0.3, h), X(L * 0.1, 0), Y(L * 0.1, 0));
    }
    g.closePath();
  }
  const bloomPath = (g, x, y, r, rot, notch) => { for (let p = 0; p < 5; p++) petalPath(g, x, y, rot + p * 1.2566 - Math.PI / 2, r, r * 0.9, notch); };
  // a five-petal blossom. o: { rot, ol (outline width), sep (a deeper edge line, no outline colour), notch }
  function bloom5(g, x, y, r, col, deep, o) {
    o = o || {}; const rot = o.rot || 0;
    if (o.ol) { g.beginPath(); bloomPath(g, x, y, r, rot, o.notch); g.strokeStyle = O; g.lineWidth = o.ol * 2; g.stroke(); }
    g.beginPath(); bloomPath(g, x, y, r, rot, o.notch);
    if (o.sep) { g.strokeStyle = deep; g.lineWidth = r * 0.16; g.stroke(); }
    g.fillStyle = col; g.fill();
    circ(g, x, y, r * 0.27); g.fillStyle = deep; g.fill();
    g.fillStyle = GOLD;
    if (r > 11) for (let p = 0; p < 5; p++) { const a = rot + p * 1.2566 - Math.PI / 2 + 0.63; circ(g, x + Math.cos(a) * r * 0.33, y + Math.sin(a) * r * 0.33, r * 0.085); g.fill(); }
    else { circ(g, x, y, r * 0.13); g.fill(); }
  }
  // a pointed leaf from its base (x, y) along angle a: length L, width W
  function leafPath(g, x, y, a, L, W) {
    const c = Math.cos(a), s = Math.sin(a), X = (u, v) => x + u * c - v * s, Y = (u, v) => y + u * s + v * c, h = W * 0.55;
    g.moveTo(x, y);
    g.bezierCurveTo(X(L * 0.22, -h), Y(L * 0.22, -h), X(L * 0.68, -h * 0.9), Y(L * 0.68, -h * 0.9), X(L, 0), Y(L, 0));
    g.bezierCurveTo(X(L * 0.68, h * 0.9), Y(L * 0.68, h * 0.9), X(L * 0.22, h), Y(L * 0.22, h), x, y);
    g.closePath();
  }
  // a polygon with rounded corners (stones, slabs)
  function roundPoly(g, pts, r) {
    const n = pts.length, m = (i) => { const a = pts[i % n], b = pts[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    const s = m(n - 1); g.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], q = m(i); g.arcTo(p[0], p[1], q[0], q[1], r); }
    g.closePath();
  }
  // a tuft of pointed grass blades fanning up from (x, y)
  function tuft(g, x, y, h, n, lw, col) {
    const build = () => { for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + (k - (n - 1) / 2) * 0.42; leafPath(g, x + (k - (n - 1) / 2) * h * 0.12, y, a, h * (1 - Math.abs(k - (n - 1) / 2) * 0.18), h * 0.32); } };
    g.beginPath(); build(); g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke();
    g.beginPath(); build(); g.fillStyle = col || LEAF; g.fill();
  }
  // a faceted garden stone: a lighter top plane, a shaded right face, a crack, a moss cap with little drips.
  // f: the facet points in units of (w, h) from the base centre; moss 0..1 (how far the cap reaches)
  function stoneF(g, x, base, w, h, lw, moss, crack) {
    const P = (u, v) => [x + u * w, base - v * h];
    const out = [P(-0.5, 0), P(-0.47, 0.44), P(-0.3, 0.84), P(-0.06, 1), P(0.24, 0.95), P(0.44, 0.66), P(0.5, 0)];
    const path = () => { g.beginPath(); roundPoly(g, out, Math.min(w, h) * 0.14); };
    path(); g.fillStyle = STONE; g.fill();
    g.save(); path(); g.clip();
    g.beginPath(); roundPoly(g, [P(-0.6, 0.7), P(-0.06, 1.2), P(0.36, 1.1), P(0.3, 0.72), P(0.02, 0.64), P(-0.3, 0.66)], 6); g.fillStyle = STONEL; g.fill();
    g.beginPath(); roundPoly(g, [P(0.3, 0.72), P(0.6, 0.9), P(0.6, -0.1), P(0.14, -0.1), P(0.2, 0.42)], 6); g.fillStyle = STONED; g.fill();
    if (crack) { g.beginPath(); g.moveTo(...P(-0.04, 0.66)); g.lineTo(...P(0.04, 0.5)); g.lineTo(...P(-0.03, 0.36)); g.lineTo(...P(0.05, 0.2)); g.strokeStyle = "#8a8276"; g.lineWidth = Math.max(3, lw * 0.85); g.stroke(); }
    if (moss) {   // the moss cap: over the top plane, its lower edge in soft drips
      g.beginPath(); g.moveTo(...P(-0.6, 1.3)); g.lineTo(...P(0.5, 1.3)); g.lineTo(...P(0.5, 1 - 0.32 * moss));
      for (let k = 0; k <= 6; k++) { const u = 0.5 - k / 6 * 1.1, d = (k % 2 ? 0.1 : 0) * moss; g.lineTo(...P(u, 1 - (0.34 + d) * moss - (k === 3 ? 0.12 * moss : 0))); }
      g.closePath(); g.fillStyle = MOSS; g.fill();
      g.beginPath(); g.moveTo(...P(-0.6, 1.3)); g.lineTo(...P(0.5, 1.3)); g.lineTo(...P(0.5, 1 - 0.12 * moss)); g.lineTo(...P(-0.6, 1 - 0.18 * moss)); g.closePath(); g.fillStyle = "#b5da8e"; g.fill();
      for (let k = 0; k < 4; k++) { circ(g, x + (-0.3 + k * 0.18) * w, base - (1 - 0.24 * moss) * h, Math.max(2.5, h * 0.025)); g.fillStyle = MOSSD; g.fill(); }
    }
    g.restore(); path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  // (prop audit) a cherry canopy made of blossom clusters: lobes of five-petal flowers, the whole outer edge petal tips,
  // deep pink pockets between the clusters, the light from the upper left, twig tips poking out. clumps: [[x, y, r]...],
  // tips: [[clump, angle]...]
  function blossomCanopy(g, clumps, C, lw, sd, tips) {
    seed = sd;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y, r] of clumps) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.max(x1 - x0, y1 - y0) / 2;
    // each lobe: a ring of rim flowers (its edge all petal tips) and flowers filling it
    const lobes = clumps.map(([x, y, r]) => {
      const rim = [], fl = [], n = Math.round(r / 12);
      for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2 + rnd() * 0.3; rim.push([x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.74, r * (0.27 + rnd() * 0.05), rnd() * 1.3]); }
      const m = Math.round(r * r / 900);
      for (let j = 0; j < m; j++) { const q = Math.sqrt((j + 0.5) / m), a = j * 2.39996 + x * 0.05; fl.push([x + Math.cos(a) * q * r * 0.72, y + Math.sin(a) * q * r * 0.66, r * (0.25 + rnd() * 0.07), rnd() * 1.3]); }
      return { x, y, r, rim, fl };
    });
    const lobePath = (L) => { g.moveTo(L.x + L.r * 0.82, L.y); g.ellipse(L.x, L.y, L.r * 0.82, L.r * 0.76, 0, 0, Math.PI * 2); for (const [x, y, r, a] of L.rim) bloomPath(g, x, y, r, a); };
    const build = () => { for (const L of lobes) lobePath(L); };
    g.beginPath(); build(); g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke();
    g.beginPath(); build(); g.fillStyle = C[0]; g.fill();
    g.save(); g.beginPath(); build(); g.clip();
    // the lobes back to front (the top ones behind): each gets a deep scalloped edge where it overlaps the one behind,
    // then its flowers, darkest (lower right) first, lightest (upper left) on top
    const order = lobes.slice().sort((p, q) => p.y - q.y);
    order.forEach((L, i) => {
      if (i) { g.beginPath(); lobePath(L); g.strokeStyle = C[0]; g.lineWidth = lw * 2.2; g.stroke(); g.fillStyle = C[0]; g.fill(); }
      const all = L.rim.concat(L.fl).map(([x, y, r, a]) => {
        const k = (y - L.y) / L.r * 0.75 + (x - L.x) / L.r * 0.3 + ((x - cx) * 0.4 + (y - cy) * 0.8) / R * 0.3 + (rnd() - 0.5) * 0.35;
        return [k, x, y, r, a, rnd()];
      }).sort((p, q) => q[0] - p[0]);
      for (const [k, x, y, r, a, z] of all) {
        if (k > 0.25 && z < 0.1) continue;   // a pocket of the deep pink showing through
        const col = k > 0.38 ? C[1] : k > -0.32 ? C[2] : (k < -0.72 && z < 0.3 ? C[4] : C[3]);
        bloom5(g, x, y, r, col, C[0], { rot: a, sep: true });
      }
    });
    g.restore();
    // twig tips poking out of the edge, each with a blossom and a bud
    for (const [ci, a] of tips || []) {
      const [x, y, r] = clumps[ci], ca = Math.cos(a), sa = Math.sin(a);
      const ax = x + ca * r * 0.84, ay = y + sa * r * 0.78, bx = x + ca * r * 1.14, by = y + sa * r * 1.06;
      const fx = bx - sa * r * 0.16 + ca * r * 0.02, fy = by + ca * r * 0.16;
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.moveTo((ax + bx) / 2 + ca * r * 0.12, (ay + by) / 2 + sa * r * 0.12); g.lineTo(fx, fy);
      g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = BARKD; g.lineWidth = 6; g.stroke();
      bloom5(g, bx, by, 17, C[3], C[0], { rot: a, ol: 2.5 });
      circ(g, fx, fy, 7); fs(g, C[1], 2.5);
    }
  }

  // ---------- THE BLOSSOM TUNNEL: an arch of two cherry trees meeting over the road ----------
  // 1800 x 1300 at 1x (WORLD_W 4600: the trunks stand just outside the kerbs). Two variants: pink, and the paler white-
  // pink. HANG: where a lantern can hang off the boughs (drawn live, swaying).
  const ARCH = { w: 1800, h: 1300, hang: [[560, 360], [1240, 360]] };
  function archArt(v) {
    const C = BLOOM[v];
    return bake(ARCH.w, ARCH.h, (g) => {
      const lw = 7, M = (p) => [ARCH.w - p[0], p[1]];
      shadow(g, 110, 1292, 110, 9); shadow(g, 1690, 1292, 110, 9);
      // the trunks and the boughs over the top (each tree a little different)
      const L = bez([116, 1300], [70, 1010], [210, 760], [300, 560]).concat(bez([300, 560], [380, 400], [600, 250], [905, 205], 10).slice(1));
      const R = bez(M([116, 1300]), M([60, 990]), M([220, 780]), M([310, 570]), 10).concat(bez(M([310, 570]), M([400, 380]), M([620, 240]), M([890, 215]), 10).slice(1));
      const Lb = bez([240, 690], [150, 560], [120, 470], [130, 380], 6), Rb = bez(M([250, 700]), M([150, 580]), M([110, 470]), M([125, 400]), 6);
      const Lt = bez([520, 300], [520, 220], [470, 150], [420, 110], 5), Rt = bez(M([530, 300]), M([540, 210]), M([500, 150]), M([440, 110]), 5);
      // blossom clouds behind the boughs (the far side of the canopy)
      seed = 3 + v * 11;
      const back = [];
      for (let k = 0; k < 9; k++) { const u = k / 8, x = lerp(260, 1540, u), y = 170 + Math.abs(u - 0.5) * 260 - 20 + rnd() * 30; back.push([x, y, 100 + rnd() * 24]); }
      bloomCloud(g, back, [C[0], C[0], C[1], C[2], C[3]], lw, 21 + v);
      bough(g, Lb, 40, 14, lw); bough(g, Rb, 40, 14, lw); bough(g, Lt, 30, 12, lw); bough(g, Rt, 30, 12, lw);
      bough(g, L, 92, 30, lw); bough(g, R, 88, 28, lw);
      // a root flare at each foot
      for (const x of [116, 1684]) {
        const fl = () => { g.beginPath(); g.moveTo(x - 92, 1300); g.quadraticCurveTo(x - 50, 1268, x - 44, 1180); g.lineTo(x + 44, 1180); g.quadraticCurveTo(x + 50, 1268, x + 92, 1300); g.closePath(); };
        fl(); g.fillStyle = BARK; g.fill();
        g.beginPath(); g.moveTo(x - 92, 1300); g.quadraticCurveTo(x - 50, 1268, x - 44, 1180); g.moveTo(x + 44, 1180); g.quadraticCurveTo(x + 50, 1268, x + 92, 1300); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
        g.beginPath(); g.moveTo(x + 18, 1296); g.quadraticCurveTo(x + 26, 1250, x + 20, 1200); g.strokeStyle = BARKD; g.lineWidth = 14; g.stroke();
      }
      // the canopy: big clouds along the boughs and over the top, framing clouds lower down the outer sides
      const front = [];
      for (let k = 0; k <= 12; k++) {
        const u = k / 12, x = lerp(190, 1610, u), arc = Math.sin(u * Math.PI);
        front.push([x + (rnd() - 0.5) * 40, 390 - arc * 230 + rnd() * 30, 86 + arc * 36 + rnd() * 22]);
      }
      for (const [x, y, r] of [[150, 570, 104], [118, 770, 82], [1650, 570, 104], [1682, 780, 82], [300, 470, 100], [1500, 470, 100], [190, 340, 100], [1610, 340, 100]]) front.push([x, y, r]);
      bloomCloud(g, front, C, lw, 7 + v * 5);
      // weeping sprigs hanging below the canopy's inner edge, each with little flowers
      seed = 19 + v;
      for (let k = 0; k < 16; k++) {
        const u = 0.08 + k / 15 * 0.84, x = lerp(240, 1560, u), y0 = 420 - Math.sin(u * Math.PI) * 220 + 70, len = 60 + rnd() * 90;
        g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 10, y0 + len * 0.5, x + 4, y0 + len); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = BARK; g.lineWidth = 2.6; g.stroke();
        for (let j = 0; j < 4; j++) { const q = (j + 1) / 4; flower(g, x + 6 * Math.sin(q * 3), y0 + len * q, 9 + (j % 2) * 3, j % 2 ? C[4] : C[2]); }
      }
      // sunlight on the top of the canopy
      for (let k = 0; k < 7; k++) { const u = k / 6, x = lerp(330, 1470, u); ell(g, x, 160 - Math.sin(u * Math.PI) * 30 + 40, 36, 12, -0.2); g.fillStyle = "rgba(255,252,240,.55)"; g.fill(); }
    }, 1);
  }
  // roadside cherry trees: 0 a round pink one, 1 a pale one, 2 a weeping cherry with long hanging strands
  function treeArt(v) {
    const C = BLOOM[v];
    return bake(720, 820, (g) => {
      const lw = 6;
      shadow(g, 360, 812, 170, 10);
      bough(g, bez([360, 820], [350, 700], [370, 600], [350, 480], 6), 72, 46, lw);
      bough(g, bez([355, 560], [300, 480], [240, 430], [190, 350], 5), 36, 16, lw);
      bough(g, bez([360, 520], [420, 460], [480, 400], [540, 330], 5), 34, 14, lw);
      seed = 31 + v * 7;
      if (v === 2) {   // the weeping cherry: a dome, then strands of blossom hanging right down
        blossomCanopy(g, [[360, 250, 150], [230, 320, 110], [490, 320, 110], [300, 160, 100], [430, 170, 100]], C, lw, 41, [[3, -2.3], [4, -0.8]]);
        seed = 47;
        for (let k = 0; k < 22; k++) {
          const x = 150 + k * 20 + rnd() * 10, y0 = 260 + Math.abs(k - 10.5) * 6 + rnd() * 30, len = 240 + rnd() * 200 - Math.abs(k - 10.5) * 10;
          g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x - 14, y0 + len * 0.5, x - 4 + (k - 10.5) * 1.5, y0 + len); g.strokeStyle = BARKD; g.lineWidth = 3; g.stroke();
          for (let j = 1; j <= 6; j++) { const q = j / 6; flower(g, x - 10 * Math.sin(q * 2.2) + (k - 10.5) * 1.5 * q, y0 + len * q, 10 + (j % 3) * 2, j % 2 ? C[2] : C[3], C[0]); }
        }
      } else {
        const cl = [[360, 250, 160], [210, 330, 120], [510, 320, 125], [280, 150, 110], [450, 160, 110], [150, 230, 90], [570, 230, 90]];
        blossomCanopy(g, cl, C, lw, 13 + v * 3, [[5, Math.PI + 0.25], [6, -0.3], [3, -2.2], [4, -0.9], [1, 2.3], [2, 0.75]]);
        seed = 37 + v;
        // little sprays hanging under the canopy: a twig, two blossoms and a bud
        for (let k = 0; k < 5; k++) {
          const x = 220 + k * 70, y0 = 410 + (k % 2) * 18;
          g.beginPath(); g.moveTo(x, y0 - 10); g.lineTo(x + 4, y0 + 58); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = BARKD; g.lineWidth = 4; g.stroke();
          bloom5(g, x + 4, y0 + 34, 15, C[3], C[0], { rot: k, ol: 2.5 }); bloom5(g, x + 5, y0 + 64, 13, C[2], C[0], { rot: k + 2, ol: 2.5 });
        }
      }
      // fallen petals round the foot, each a single notched petal
      for (let k = 0; k < 16; k++) { const x = 210 + rnd() * 300, y = 794 + rnd() * 16, a = rnd() * 6.3; g.beginPath(); petalPath(g, x, y, a, 15, 13); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.fillStyle = k % 2 ? C[2] : C[3]; g.fill(); }
    }, 1.1);
  }
  // an azalea hedge, clipped into a low mound: pointed-leaf edging, a darker base, the light on the upper left, and
  // clusters of five-petal azalea flowers (each outlined, a deep throat)
  function azalea(v) {
    const fl = [["#e8508f", "#ff7fb2", "#ffc4dc"], ["#e8744a", "#ffa078", "#ffd8c2"]][v];   // deep, main, light
    return bake(640, 230, (g) => {
      g.translate(40, 0);
      const lw = 6;
      shadow(g, 280, 222, 268, 9);
      seed = 61 + v * 5;
      const top = (x) => 100 - Math.sin(x / 560 * Math.PI) * 30 + Math.sin(x * 0.02 + v * 2) * 6;
      const mound = () => { g.moveTo(8, 222); g.quadraticCurveTo(-2, top(24) + 36, 24, top(24)); for (let x = 44; x <= 536; x += 20) g.lineTo(x, top(x)); g.quadraticCurveTo(562, top(536) + 36, 552, 222); g.closePath(); };
      const tips = [];
      for (let x = 30; x <= 530; x += 19) tips.push([x + (rnd() - 0.5) * 8, top(x) + 8, -Math.PI / 2 + (rnd() - 0.5) * 0.9, 26 + rnd() * 8]);
      for (let k = 0; k < 4; k++) { tips.push([18, top(24) + 22 + k * 30, Math.PI + 0.5 - k * 0.25, 24 + rnd() * 6]); tips.push([542, top(536) + 22 + k * 30, -0.5 + k * 0.25, 24 + rnd() * 6]); }
      const build = () => { mound(); for (const [x, y, a, L] of tips) leafPath(g, x, y, a, L, L * 0.5); };
      g.beginPath(); build(); g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke();
      g.beginPath(); build(); g.fillStyle = LEAF; g.fill();
      g.save(); g.beginPath(); build(); g.clip();
      // the darker base, its top edge a row of leaf tips
      g.beginPath(); g.rect(-30, 180, 640, 80); for (let x = -10; x <= 580; x += 22) leafPath(g, x, 184, -Math.PI / 2 + (rnd() - 0.5) * 0.6, 24 + rnd() * 8, 13); g.fillStyle = LEAFD; g.fill();
      // the light on the upper left: pale leaf tips under the clipped top
      g.beginPath(); for (let x = 20; x <= 330; x += 16) { const y = top(x) + 24 + rnd() * 16; leafPath(g, x, y, -Math.PI / 2 - 0.3 + (rnd() - 0.5) * 0.8, 22 + rnd() * 6, 12); } g.fillStyle = LEAFL; g.fill();
      // inner leaf detail in the deeper green
      g.beginPath(); for (let k = 0; k < 44; k++) { const x = 30 + rnd() * 500, y = top(x) + 36 + rnd() * (150 - top(x)); leafPath(g, x, y, rnd() * 6.3, 16 + rnd() * 6, 9); } g.fillStyle = LEAFD; g.fill();
      g.restore();
      // the flower clusters
      for (const [cx, row] of [[86, 0], [180, 1], [272, 0], [372, 1], [462, 0], [132, 2], [322, 2], [420, 2], [228, 3], [508, 2]]) {
        const cy = top(cx) + 34 + row * 30, n = 3 + ((rnd() * 3) | 0);
        for (let j = n - 1; j >= 0; j--) {
          const a = j / n * Math.PI * 2 + rnd(), d = j ? 22 : 0, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8, r = 17 + rnd() * 5;
          bloom5(g, x, y, r, (j + row) % 3 === 2 ? fl[2] : fl[1], fl[0], { rot: rnd() * 1.2, ol: 3, notch: false });
        }
      }
    }, 1.2);
  }
  // a clump of bamboo: thick culms with dark node rings, one cut off short, and a few big fans of pointed leaves (it
  // sways live)
  function bamboo() {
    return bake(404, 900, (g) => {
      g.translate(18, 0);
      shadow(g, 170, 892, 124, 8);
      const G = "#8fcf74", GD = "#68ab57", GL = "#b8e49c", NODE = "#558f47";
      const culms = [[118, -0.03, 38, 70, 0], [240, 0.05, 34, 120, 0], [180, 0.02, 42, 40, 0], [58, -0.01, 32, 470, 1]];
      const PX = culms.map(([x, lean]) => (y) => x + (892 - y) * lean);
      culms.forEach(([x, lean, w, top, cut], i) => {
        const px = PX[i];
        g.lineCap = "butt";
        g.beginPath(); g.moveTo(px(898), 898); g.lineTo(px(top), top); g.strokeStyle = O; g.lineWidth = w + 12; g.stroke(); g.strokeStyle = G; g.lineWidth = w; g.stroke();
        g.beginPath(); g.moveTo(px(898) + w * 0.27, 898); g.lineTo(px(top) + w * 0.27, top); g.strokeStyle = GD; g.lineWidth = w * 0.4; g.stroke();
        g.beginPath(); g.moveTo(px(898) - w * 0.26, 898); g.lineTo(px(top) - w * 0.26, top); g.strokeStyle = GL; g.lineWidth = w * 0.16; g.stroke();
        g.lineCap = "round";
        for (let y = 850 - i * 30; y > top + 40; y -= 112) {   // the nodes: a dark ring with a pale ridge just above
          const nx = px(y), h = w * 0.5 - 4;
          g.beginPath(); g.moveTo(nx - h, y); g.quadraticCurveTo(nx, y + 9, nx + h, y); g.strokeStyle = NODE; g.lineWidth = 7; g.stroke();
          g.beginPath(); g.moveTo(nx - h + 2, y - 7); g.quadraticCurveTo(nx, y + 1, nx + h - 2, y - 7); g.strokeStyle = GL; g.lineWidth = 4; g.stroke();
        }
        const tx = px(top);
        if (cut) {   // cut off short: a slanted cut showing the pale hollow
          g.beginPath(); g.ellipse(tx, top, w / 2 + 7, w * 0.36 + 6, -0.3, 0, Math.PI * 2); g.fillStyle = O; g.fill();
          g.beginPath(); g.ellipse(tx, top, w / 2 + 1, w * 0.36, -0.3, 0, Math.PI * 2); g.fillStyle = "#ece2a8"; g.fill();
          g.beginPath(); g.ellipse(tx + 1, top + 1, w * 0.34, w * 0.2, -0.3, 0, Math.PI * 2); g.fillStyle = "#bfae62"; g.fill();
        } else { circ(g, tx, top, w / 2 + 6); g.fillStyle = O; g.fill(); circ(g, tx, top, w / 2); g.fillStyle = G; g.fill(); }
      });
      // the leaf fans: a twig and four or five long pointed leaves drooping out from it
      const fan = (ci, y, side, n, L) => {
        const bx = PX[ci](y), by = y, tx = bx + side * 26, ty = by - 14;
        g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = GD; g.lineWidth = 4; g.stroke();
        const ls = []; for (let k = 0; k < n; k++) { const a = side > 0 ? -0.2 + k * 0.36 : Math.PI + 0.2 - k * 0.36; ls.push([a, L * (1 - Math.abs(k - (n - 1) / 2) * 0.1)]); }
        g.beginPath(); for (const [a, l] of ls) leafPath(g, tx, ty, a, l, l * 0.3); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
        ls.forEach(([a, l], k) => {
          g.beginPath(); leafPath(g, tx, ty, a, l, l * 0.3); g.fillStyle = [LEAFL, LEAF, G, LEAFD, LEAF][k]; g.fill();
          g.beginPath(); g.moveTo(tx + Math.cos(a) * l * 0.15, ty + Math.sin(a) * l * 0.15); g.lineTo(tx + Math.cos(a) * l * 0.78, ty + Math.sin(a) * l * 0.78); g.strokeStyle = "rgba(60,110,50,.4)"; g.lineWidth = 3.5; g.stroke();
        });
      };
      fan(2, 430, 1, 4, 140); fan(0, 560, -1, 3, 70); fan(2, 300, -1, 4, 120); fan(1, 600, 1, 3, 78);
      fan(2, 96, -1, 4, 130); fan(2, 70, 1, 5, 140); fan(3, 540, 1, 3, 96);
    }, 1.1);
  }
  function lily(v) {   // a lily pad on the water: (v0) a closed lotus bud and a water drop, (v1) a pink lotus flower
    return bake(300, 130, (g) => {
      // the ripple round the pad: a pale water disc and a crisp ring
      ell(g, 150, 100, 130, 25); g.fillStyle = "rgba(195,238,245,.45)"; g.fill();
      g.beginPath(); g.ellipse(150, 100, 140, 27, 0, 0, Math.PI * 2); g.strokeStyle = WATERL; g.lineWidth = 4; g.stroke();
      const pad = () => { g.beginPath(); g.ellipse(140, 92, 110, 30, 0, 0.25, Math.PI * 2 - 0.05); g.lineTo(140, 92); g.closePath(); };
      pad(); g.fillStyle = "#7fc56e"; g.fill();
      g.save(); pad(); g.clip();
      ell(g, 150, 116, 124, 22); g.fillStyle = "#68b05c"; g.fill();   // the darker front rim
      ell(g, 96, 80, 50, 12); g.fillStyle = "#a3d98a"; g.fill();      // the light on the upper left
      g.strokeStyle = "#559a4f"; g.lineWidth = 4;                       // veins from the notch
      for (const a of [2.95, 2.5, 2.0, 1.55, 1.1, 0.7, -2.65, -2.2, -1.75, -1.3, -0.85]) { g.beginPath(); g.moveTo(140, 92); g.lineTo(140 + Math.cos(a) * 120, 92 + Math.sin(a) * 34); g.stroke(); }
      g.restore(); pad(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      if (v) {
        for (const [a, r] of [[-0.9, 1], [-0.45, 1], [0, 1.08], [0.45, 1], [0.9, 1]]) { g.save(); g.translate(150, 80); g.rotate(a); g.beginPath(); g.ellipse(0, -36 * r, 14, 34 * r, 0, 0, Math.PI * 2); fs(g, a === 0 ? "#ffd0e0" : "#ff9fc0", 4); g.restore(); }
        circ(g, 150, 70, 12); fs(g, GOLD, 3.5);
      } else {
        // a closed lotus bud on its stem, two little sepals at its foot
        g.beginPath(); g.moveTo(196, 98); g.quadraticCurveTo(204, 84, 200, 70); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = "#5fa45a"; g.lineWidth = 5; g.stroke();
        const bud = () => { g.beginPath(); g.moveTo(200, 20); g.bezierCurveTo(224, 40, 226, 64, 200, 74); g.bezierCurveTo(174, 64, 176, 40, 200, 20); g.closePath(); };
        bud(); g.fillStyle = "#ff9fc0"; g.fill();
        g.save(); bud(); g.clip(); ell(g, 189, 52, 10, 24, 0.12); g.fillStyle = "#ffd0e0"; g.fill(); ell(g, 214, 58, 9, 22, -0.1); g.fillStyle = "#f27aa0"; g.fill();
        g.beginPath(); g.moveTo(201, 28); g.quadraticCurveTo(206, 50, 201, 72); g.strokeStyle = "#e86f9a"; g.lineWidth = 3.5; g.stroke(); g.restore();
        bud(); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke();
        g.beginPath(); leafPath(g, 200, 74, Math.PI + 0.55, 22, 12); leafPath(g, 200, 74, -0.55, 22, 12); fs(g, "#7fc56e", 3.5);
        // a water drop resting on the pad
        ell(g, 92, 84, 11, 7.5); fs(g, WATERL, 3.5); ell(g, 95, 86, 5, 3); g.fillStyle = WATERD; g.fill(); circ(g, 88, 82, 2.6); g.fillStyle = CREAM; g.fill();
      }
    });
  }
  // a group of garden stones: faceted, mossy on top, one cracked, grass at their feet, a fallen blossom on the little one
  function rocksArt() {
    return bake(420, 210, (g) => {
      shadow(g, 210, 202, 192, 8);
      tuft(g, 46, 205, 34, 4, 2.5, LEAFD);
      stoneF(g, 135, 204, 196, 150, 5, 1, true);
      stoneF(g, 292, 204, 156, 106, 5, 0.6, false);
      tuft(g, 214, 205, 30, 3, 2.5, LEAF);
      stoneF(g, 214, 206, 94, 58, 4.5, 0, true);
      tuft(g, 376, 205, 32, 4, 2.5, LEAF); tuft(g, 98, 206, 26, 3, 2.5, LEAF);
      bloom5(g, 226, 150, 15, "#ffd6e3", "#f27aa0", { rot: 0.4, ol: 2.5 });
      g.beginPath(); petalPath(g, 300, 104, 2.4, 11, 10); petalPath(g, 120, 62, -0.6, 11, 10); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke(); g.fillStyle = "#ffbcd2"; g.fill();
    });
  }
  // stepping stones: irregular flat slabs (a pale top, a darker side), moss on their edges, clover and grass between,
  // a fallen blossom on one
  function stonesArt() {
    return bake(600, 137, (g) => {
      const clover = (x, y) => {
        const b = () => { g.beginPath(); for (const a of [Math.PI, 0, -Math.PI / 2]) { const cx = x + Math.cos(a) * 7, cy = y - 3 + Math.sin(a) * 3.5; g.moveTo(cx + 5.5, cy); g.ellipse(cx, cy, 5.5, 4, 0, 0, Math.PI * 2); } };
        b(); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); b(); g.fillStyle = LEAF; g.fill();
        circ(g, x, y - 4, 1.8); g.fillStyle = LEAFD; g.fill();
      };
      for (const [x, w, k] of [[80, 118, 0], [240, 136, 1], [405, 108, 2], [528, 78, 3]]) {
        ell(g, x + 4, 126, w / 2 + 6, 9); g.fillStyle = "rgba(90,50,60,.16)"; g.fill();
        const n = 9, pts = []; for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2 + k, q = 0.84 + ((j * 7 + k * 3) % 5) * 0.045; pts.push([x + Math.cos(a) * w / 2 * q, 96 + Math.sin(a) * 21 * q]); }
        const T = 14, sh = (dy) => pts.map(([px, py]) => [px, py + dy]);
        const build = () => { roundPoly(g, sh(T), 10); roundPoly(g, sh(T / 2), 10); roundPoly(g, pts, 10); };
        g.beginPath(); build(); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.fillStyle = STONED; g.fill();
        g.beginPath(); roundPoly(g, pts, 10); g.fillStyle = k % 2 ? STONEL : STONE; g.fill();
        g.save(); g.beginPath(); roundPoly(g, pts, 10); g.clip();
        ell(g, x - w * 0.16, 88, w * 0.24, 7); g.fillStyle = k % 2 ? "#ece7de" : STONEL; g.fill();
        circ(g, x + w * 0.2, 100, 3.5); g.fillStyle = STONED; g.fill(); circ(g, x + w * 0.05, 106, 2.5); g.fill();
        if (k !== 1) {   // moss creeping in from one edge
          g.beginPath(); roundPoly(g, [[x + w * 0.12, 74], [x + w * 0.6, 70], [x + w * 0.6, 118], [x + w * 0.3, 117], [x + w * 0.2, 107], [x + w * 0.27, 97], [x + w * 0.15, 88]], 6); g.fillStyle = MOSS; g.fill();
          circ(g, x + w * 0.42, 96, 3); g.fillStyle = MOSSD; g.fill(); circ(g, x + w * 0.5, 106, 2.5); g.fill();
        }
        g.restore();
        tuft(g, x - w / 2 + 2, 132, 18, 3, 2.2, LEAF);
      }
      clover(160, 128); clover(326, 130); clover(470, 127); clover(584, 128);
      tuft(g, 350, 132, 16, 3, 2.2, LEAFD);
      bloom5(g, 256, 94, 13, "#ffd6e3", "#f27aa0", { rot: 0.5, ol: 2.5 });
      g.beginPath(); petalPath(g, 214, 100, 2.6, 10, 9); petalPath(g, 424, 92, -0.5, 10, 9); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); g.fillStyle = "#ffbcd2"; g.fill();
    });
  }

  // ---------- the stone lantern (toro): its fire box window glows and flickers live ----------
  const TL = { w: 240, h: 520, win: [120, 236, 56, 60] };
  function stoneLantern() {
    return bake(TL.w, TL.h, (g) => {
      const lw = 5;
      shadow(g, 120, 512, 90, 8);
      rr(g, 40, 470, 160, 44, 10); fs(g, STONED, lw); rr(g, 60, 440, 120, 36, 10); fs(g, STONE, lw);
      rr(g, 92, 300, 56, 146, 12); fs(g, STONE, lw); g.beginPath(); g.moveTo(100, 340); g.lineTo(140, 340); g.moveTo(100, 400); g.lineTo(140, 400); g.strokeStyle = STONED; g.lineWidth = 4; g.stroke();
      rr(g, 50, 272, 140, 36, 10); fs(g, STONEL, lw);
      rr(g, 70, 196, 100, 82, 10); fs(g, STONE, lw);
      rr(g, TL.win[0] - TL.win[2] / 2, TL.win[1] - TL.win[3] / 2, TL.win[2], TL.win[3], 8); fs(g, "#ffe39a", lw);   // the window (the flame is drawn live)
      // the roof cap: a broad curved cap with upturned edges, moss on it, and the jewel on top
      g.beginPath(); g.moveTo(14, 196); g.quadraticCurveTo(40, 176, 70, 150); g.quadraticCurveTo(120, 110, 170, 150); g.quadraticCurveTo(200, 176, 226, 196); g.quadraticCurveTo(120, 206, 14, 196); g.closePath(); fs(g, STONE, lw);
      g.beginPath(); g.moveTo(52, 172); g.quadraticCurveTo(120, 128, 190, 172); g.strokeStyle = MOSS; g.lineWidth = 10; g.stroke();
      for (const x of [70, 105, 140, 172]) { circ(g, x, 164 - Math.sin((x - 52) / 138 * Math.PI) * 20, 7); g.fillStyle = MOSSD; g.fill(); }
      rr(g, 100, 108, 40, 24, 8); fs(g, STONE, lw);
      g.beginPath(); g.moveTo(120, 50); g.quadraticCurveTo(146, 82, 136, 104); g.lineTo(104, 104); g.quadraticCurveTo(94, 82, 120, 50); g.closePath(); fs(g, STONEL, lw);
      flower(g, 70, 470, 10, "#ffd6e3"); flower(g, 176, 480, 9, "#fff2f6");
    }, 1.4);
  }
  // the poles the lantern strings hang from: vermilion (a lighter left face, a shaded right one) on a granite plinth, a
  // gold bracket near the top with a hook ring at each end for the string, a gold ball on top
  function lpole() {
    return bake(120, 900, (g) => {
      shadow(g, 60, 894, 52, 6);
      rr(g, 44, 70, 32, 760, 10); g.fillStyle = VERM; g.fill();
      g.save(); rr(g, 44, 70, 32, 760, 10); g.clip(); g.fillStyle = VERML; g.fillRect(44, 70, 10, 760); g.fillStyle = VERMD; g.fillRect(66, 70, 10, 760); g.restore();
      rr(g, 44, 70, 32, 760, 10); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 14, 108, 92, 16, 7); fs(g, GOLDD, 5); g.fillStyle = GOLD; g.fillRect(18, 111, 84, 4);
      for (const x of [22, 98]) { g.beginPath(); g.arc(x, 136, 8, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 3.5; g.stroke(); }
      rr(g, 30, 52, 60, 22, 8); fs(g, GOLD, 5); g.fillStyle = GOLDD; g.fillRect(34, 64, 52, 6);
      circ(g, 60, 34, 18); g.fillStyle = GOLD; g.fill();
      g.save(); circ(g, 60, 34, 18); g.clip(); circ(g, 72, 40, 15); g.fillStyle = GOLDD; g.fill(); circ(g, 53, 28, 5); g.fillStyle = GOLDL; g.fill(); g.restore();
      circ(g, 60, 34, 18); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      // the foot: a black socket band, then a two-step granite plinth with moss on its edge
      rr(g, 36, 798, 48, 42, 8); fs(g, INK, 6); g.fillStyle = "#6a5860"; g.fillRect(41, 803, 9, 32);
      rr(g, 24, 832, 72, 26, 6); fs(g, STONE, 5); g.fillStyle = STONEL; g.fillRect(28, 835, 64, 6);
      const base = () => rr(g, 10, 852, 100, 42, 8);
      base(); g.fillStyle = STONE; g.fill(); g.save(); base(); g.clip(); g.fillStyle = STONEL; g.fillRect(10, 852, 100, 8); g.fillStyle = STONED; g.fillRect(84, 852, 30, 44);
      ell(g, 26, 856, 20, 7); g.fillStyle = MOSS; g.fill(); g.restore();
      base(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
    }, 1.5);
  }

  // ---------- the vermilion arched bridge over the koi pond ----------
  function vrail() {   // a bay of the bridge's railing: two vermilion rails between posts, a gold cap on each post
    return bake(520, 280, (g) => {
      const lw = 5;
      for (const y of [110, 190]) { rr(g, 10, y, 500, 22, 8); fs(g, VERM, lw); rr(g, 14, y + 3, 492, 6, 3); g.fillStyle = VERML; g.fill(); }
      for (const x of [40, 260, 480]) { rr(g, x - 18, 80, 36, 200, 8); fs(g, VERM, lw); rr(g, x - 12, 84, 8, 190, 3); g.fillStyle = VERML; g.fill(); rr(g, x - 22, 64, 44, 22, 8); fs(g, GOLD, lw); }
      rr(g, 6, 252, 508, 26, 6); fs(g, VERMD, lw);
    }, 1.5);
  }
  function vpost() {   // the bridge's end post: vermilion on a black base band, a gold ring collar and onion cap (giboshi)
    return bake(180, 440, (g) => {
      shadow(g, 90, 434, 62, 6);
      rr(g, 62, 116, 56, 290, 6); g.fillStyle = VERM; g.fill();
      g.save(); rr(g, 62, 116, 56, 290, 6); g.clip(); g.fillStyle = VERML; g.fillRect(62, 116, 15, 290); g.fillStyle = VERMD; g.fillRect(103, 116, 15, 290); g.restore();
      rr(g, 62, 116, 56, 290, 6); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 52, 386, 76, 48, 8); fs(g, INK, 6); g.fillStyle = "#6a5860"; g.fillRect(57, 391, 14, 38);
      rr(g, 56, 374, 68, 16, 6); fs(g, GOLD, 5); g.fillStyle = GOLDD; g.fillRect(60, 383, 60, 4);
      rr(g, 54, 100, 72, 22, 8); fs(g, GOLD, 5); g.fillStyle = GOLDD; g.fillRect(58, 112, 64, 6);
      const onion = () => { g.beginPath(); g.moveTo(74, 92); g.bezierCurveTo(36, 86, 34, 50, 66, 36); g.quadraticCurveTo(84, 28, 90, 10); g.quadraticCurveTo(96, 28, 114, 36); g.bezierCurveTo(146, 50, 144, 86, 106, 92); g.closePath(); };
      onion(); g.fillStyle = GOLD; g.fill();
      g.save(); onion(); g.clip(); ell(g, 128, 64, 28, 42); g.fillStyle = GOLDD; g.fill(); ell(g, 64, 58, 9, 17, 0.3); g.fillStyle = GOLDL; g.fill();
      g.beginPath(); g.moveTo(40, 76); g.quadraticCurveTo(90, 92, 140, 76); g.strokeStyle = GOLDD; g.lineWidth = 5; g.stroke(); g.restore();
      onion(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 66, 86, 48, 18, 7); fs(g, GOLDD, 5); g.fillStyle = GOLD; g.fillRect(70, 89, 40, 4);
    }, 1.5);
  }
  // the moon bridge across the pond: a high round vermilion arch, its reflection making the full circle (1400 x 820, 1x)
  const MOON = { w: 1400, h: 860, wl: 640 };
  function moonBridge() {
    return bake(MOON.w, MOON.h, (g) => {
      const lw = 6, cx = 700, wl = MOON.wl, R = 470;
      // the water
      g.beginPath(); g.ellipse(cx, wl + 110, 690, 200, 0, Math.PI, 0); g.lineTo(1390, MOON.h); g.lineTo(10, MOON.h); g.closePath(); g.fillStyle = WATER; g.fill();
      g.save(); g.clip();
      // the reflection: the arch upside down, paler, broken by ripples
      g.globalAlpha = 0.45; g.beginPath(); g.arc(cx, wl, R, 0, Math.PI); g.arc(cx, wl, R - 46, Math.PI, 0, true); g.closePath(); g.fillStyle = VERML; g.fill(); g.globalAlpha = 1;
      g.fillStyle = WATER; for (let y = wl + 30; y < MOON.h; y += 46) g.fillRect(0, y, MOON.w, 9);
      g.strokeStyle = WATERL; g.lineWidth = 5; for (let k = 0; k < 9; k++) { const y = wl + 40 + k * 22, x = 200 + ((k * 337) % 1000); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 90, y); g.stroke(); }
      g.restore();
      g.beginPath(); g.ellipse(cx, wl + 110, 690, 200, 0, Math.PI, 0); g.strokeStyle = WATERD; g.lineWidth = 5; g.stroke();
      // the arch itself: the deck's underside, the deck, railings with posts all the way over
      g.beginPath(); g.arc(cx, wl, R, Math.PI, 0); g.arc(cx, wl, R - 46, 0, Math.PI, true); g.closePath(); fs(g, VERM, lw);
      g.beginPath(); g.arc(cx, wl, R - 12, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = VERML; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.arc(cx, wl, R + 4, Math.PI, 0); g.strokeStyle = O; g.lineWidth = lw * 2.6; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = lw * 1.2; g.stroke();
      for (const off of [70, 120]) { g.beginPath(); g.arc(cx, wl, R + off, Math.PI * 1.04, Math.PI * 1.96); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = VERM; g.lineWidth = 8; g.stroke(); }
      for (let k = 0; k <= 14; k++) {
        const a = Math.PI * (1.04 + k / 14 * 0.92), x0 = cx + Math.cos(a) * (R + 6), y0 = wl + Math.sin(a) * (R + 6), x1 = cx + Math.cos(a) * (R + 128), y1 = wl + Math.sin(a) * (R + 128);
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = VERM; g.lineWidth = 8; g.stroke();
        if (k === 0 || k === 14 || k === 7) { circ(g, x1, y1, 13); fs(g, GOLD, 5); }
      }
      // the banks at each foot: stones and azaleas, and a stone lantern on the left
      rock(g, 210, wl + 40, 200, 90, 5, true); rock(g, 1190, wl + 40, 220, 100, 5, true);
      for (const [x, y] of [[120, wl + 20], [1290, wl + 14]]) { puffs(g, [[x, y, 40], [x + 40, y + 10, 34], [x - 36, y + 12, 30]], LEAF, 5); flower(g, x, y - 10, 14, "#ff6fa8"); flower(g, x + 32, y + 2, 12, "#ffd0e3"); }
      // lily pads on the water
      for (const [x, y, s] of [[420, 730, 1], [900, 760, 1.2], [1100, 690, 0.8], [300, 690, 0.8]]) { g.beginPath(); g.ellipse(x, y, 56 * s, 16 * s, 0, 0.3, Math.PI * 2); g.lineTo(x, y); g.closePath(); fs(g, "#7fc56e", 4); }
      circ(g, 900, 744, 14); fs(g, "#ff9fc0", 4);
    }, 0.85);
  }
  // a little island in the pond: a cloud-pruned pine, a stone lantern, rocks and a tiny vermilion shrine (1100 x 800, 1x)
  function isleArt() {
    return bake(1100, 800, (g) => {
      const lw = 6;
      g.beginPath(); g.ellipse(550, 740, 540, 70, 0, 0, Math.PI * 2); g.fillStyle = WATERL; g.fill();
      g.beginPath(); g.moveTo(80, 740); g.quadraticCurveTo(200, 560, 550, 540); g.quadraticCurveTo(900, 560, 1020, 740); g.closePath(); fs(g, MOSS, lw);
      g.save(); g.clip(); g.fillStyle = MOSSD; g.fillRect(0, 690, 1100, 60); for (let k = 0; k < 12; k++) { circ(g, 120 + k * 75, 620 + (k % 3) * 18, 16); g.fillStyle = "#b5dc8e"; g.fill(); } g.restore();
      // the pine: a twisting trunk and flat cloud pads of needles
      bough(g, bez([300, 700], [260, 560], [380, 470], [320, 330], 7), 46, 20, lw);
      bough(g, bez([320, 420], [400, 380], [470, 380], [540, 340], 5), 22, 10, lw);
      for (const [x, y, w] of [[320, 300, 150], [200, 400, 110], [520, 320, 120], [420, 220, 100]]) {
        g.beginPath(); g.ellipse(x, y, w, w * 0.36, 0, 0, Math.PI * 2); fs(g, PINED, lw);
        g.beginPath(); g.ellipse(x - 8, y - 8, w * 0.84, w * 0.26, 0, 0, Math.PI * 2); g.fillStyle = PINE; g.fill();
        g.strokeStyle = PINEL; g.lineWidth = 4; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x - w * 0.6 + k * w * 0.3, y - 4, w * 0.12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      }
      // the little shrine: a vermilion box with a curved roof, a tiny torii in front
      rr(g, 690, 520, 160, 120, 8); fs(g, VERM, lw); rr(g, 730, 550, 80, 90, 6); fs(g, "#5a3a32", lw * 0.8);
      roof(g, 770, 520, 240, 70, 14, COPPER, COPPERD, COPPERL, 5);
      for (const x of [880, 960]) { rr(g, x - 9, 560, 18, 140, 5); fs(g, VERM, 4); }
      g.beginPath(); g.moveTo(860, 566); g.quadraticCurveTo(920, 554, 982, 566); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = INK; g.lineWidth = 9; g.stroke();
      rr(g, 868, 590, 104, 12, 4); fs(g, VERM, 4);
      // a stone lantern and rocks
      rock(g, 600, 712, 120, 70, 5, true); rock(g, 990, 716, 110, 60, 5, false); rock(g, 160, 716, 130, 70, 5, true);
      rr(g, 470, 640, 50, 80, 8); fs(g, STONE, 5); rr(g, 450, 610, 90, 36, 10); fs(g, STONEL, 5); rr(g, 476, 618, 38, 22, 6); fs(g, "#ffe39a", 4);
      g.beginPath(); g.moveTo(430, 610); g.quadraticCurveTo(495, 560, 560, 610); g.closePath(); fs(g, STONE, 5);
      for (let k = 0; k < 10; k++) flower(g, 180 + k * 80, 690 + (k % 2) * 12, 10, k % 2 ? "#ffd6e3" : "#ff9dbd");
    }, 1);
  }

  // ---------- the torii gates up the shrine approach (1700 x 1250 at 1x, WORLD_W 4400: posts just outside the road) ----------
  const TO = { w: 1700, h: 1250 };
  function toriiArt() {
    return bake(TO.w, TO.h, (g) => {
      const lw = 7, cx = 850;
      for (const x of [122, 1578]) {
        shadow(g, x, 1244, 80, 8);
        g.beginPath(); g.moveTo(x - 40, 1250); g.lineTo(x - 34, 300); g.lineTo(x + 34, 300); g.lineTo(x + 40, 1250); g.closePath(); fs(g, VERM, lw);
        g.beginPath(); g.moveTo(x - 30, 1180); g.lineTo(x - 22, 320); g.lineTo(x - 8, 320); g.lineTo(x - 14, 1180); g.closePath(); g.fillStyle = VERML; g.fill();
        g.beginPath(); g.moveTo(x + 14, 1180); g.lineTo(x + 18, 320); g.lineTo(x + 30, 320); g.lineTo(x + 34, 1180); g.closePath(); g.fillStyle = VERMD; g.fill();
        rr(g, x - 52, 1150, 104, 100, 12); fs(g, INK, lw);   // the black foot wraps
        rr(g, x - 46, 1160, 30, 80, 6); g.fillStyle = "rgba(255,255,255,.14)"; g.fill();
        rr(g, x - 62, 1232, 124, 18, 6); fs(g, STONED, lw * 0.7);
      }
      // the lower tie beam (nuki), through the posts and out past them, its ends wedged
      rr(g, 40, 390, 1620, 62, 12); fs(g, VERM, lw); rr(g, 52, 398, 1596, 14, 6); g.fillStyle = VERML; g.fill();
      for (const x of [122, 1578]) { rr(g, x - 12, 382, 24, 78, 5); fs(g, VERMD, lw * 0.6); }
      // the centre strut and its plaque (gaku): a black board, a gold border, a gold blossom
      rr(g, cx - 34, 250, 68, 150, 8); fs(g, VERM, lw);
      rr(g, cx - 92, 216, 184, 224, 14); fs(g, INK, lw); rr(g, cx - 76, 232, 152, 192, 10); g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke();
      flower(g, cx, 328, 58, GOLD, GOLDD); circ(g, cx, 328, 12); fs(g, GOLDL, 3);
      // the upper beams: a vermilion lintel (shimaki) under the black top beam (kasagi), sweeping up at both ends
      const beam = (y0, th, ext, lift, col, lit) => {
        g.beginPath(); g.moveTo(cx - 850 + ext, y0 - lift); g.quadraticCurveTo(cx - 520, y0 + 8, cx, y0 + 10); g.quadraticCurveTo(cx + 520, y0 + 8, cx + 850 - ext, y0 - lift);
        g.lineTo(cx + 850 - ext - 8, y0 - lift + th); g.quadraticCurveTo(cx + 520, y0 + th + 8, cx, y0 + th + 10); g.quadraticCurveTo(cx - 520, y0 + th + 8, cx - 850 + ext + 8, y0 - lift + th); g.closePath(); fs(g, col, lw);
        if (lit) { g.beginPath(); g.moveTo(cx - 800 + ext, y0 - lift + 10); g.quadraticCurveTo(cx - 520, y0 + 18, cx, y0 + 20); g.quadraticCurveTo(cx + 520, y0 + 18, cx + 800 - ext, y0 - lift + 10); g.strokeStyle = lit; g.lineWidth = 7; g.stroke(); }
      };
      beam(184, 56, 52, 40, VERM, VERML);
      beam(120, 58, 26, 76, INK, "rgba(255,255,255,.2)");
      for (const s of [-1, 1]) { circ(g, cx + s * 818, 120 - 76 + 26, 15); fs(g, GOLD, 5); }   // gold caps on the beam ends
    }, 1);
  }

  // ---------- THE FIVE-STOREY PAGODA (1000 x 2000 at 1x): wind bells at every eave swing live ----------
  const PG = { w: 1000, h: 2000, bells: [], ring: null };
  function pagoda() {
    PG.bells.length = 0;
    return bake(PG.w, PG.h, (g) => {
      const lw = 7, cx = 500;
      shadow(g, cx, 1992, 420, 12);
      // the stone platform and steps
      rr(g, 110, 1900, 780, 96, 12); fs(g, STONE, lw); rr(g, 170, 1860, 660, 50, 10); fs(g, STONEL, lw);
      for (let k = 0; k < 3; k++) { rr(g, 420 - k * 14, 1910 + k * 28, 160 + k * 28, 26, 5); fs(g, STONED, 4); }
      let y = 1862;
      for (let k = 0; k < 5; k++) {
        const bw = 400 - k * 48, bh = k ? 148 : 196, rw = bw + 300 - k * 14, rh = 104 - k * 4;
        // the storey: white walls between vermilion pillars, a lattice window (a door on the ground floor)
        rr(g, cx - bw / 2, y - bh, bw, bh, 6); fs(g, PLASTER, lw);
        for (const u of [0, 0.33, 0.67, 1]) { const x = cx - bw / 2 + u * bw; rr(g, x - 14, y - bh, 28, bh, 5); fs(g, VERM, lw * 0.7); }
        rr(g, cx - bw / 2, y - bh + 26, bw, 18, 4); fs(g, VERM, lw * 0.6);
        if (k === 0) { rr(g, cx - 60, y - 150, 120, 150, 6); fs(g, "#6a4436", lw); for (const x of [cx - 30, cx + 30]) { circ(g, x, y - 76, 7); fs(g, GOLD, 3); } }
        else { rr(g, cx - 44, y - bh + 54, 88, bh - 70, 5); fs(g, "#e9d3b0", lw * 0.7); g.beginPath(); for (let j = 1; j < 4; j++) { g.moveTo(cx - 44 + j * 22, y - bh + 54); g.lineTo(cx - 44 + j * 22, y - 16); } g.moveTo(cx - 44, y - bh / 2 + 10); g.lineTo(cx + 44, y - bh / 2 + 10); g.strokeStyle = WOODD; g.lineWidth = 4; g.stroke(); }
        // a balcony railing round the upper storeys
        if (k) { rr(g, cx - bw / 2 - 26, y - 34, bw + 52, 16, 5); fs(g, VERM, lw * 0.6); for (let j = 0; j <= 8; j++) { rr(g, cx - bw / 2 - 22 + j * (bw + 44) / 8 - 4, y - 34, 8, 34, 3); fs(g, VERMD, 3); } }
        // the bracket band under the eave: dark wood with little vermilion blocks
        const ty = y - bh;
        rr(g, cx - bw / 2 - 40, ty - 34, bw + 80, 36, 6); fs(g, DARKW, lw * 0.7);
        for (let j = 0; j < 9; j++) { rr(g, cx - bw / 2 - 30 + j * (bw + 60) / 8 - 9, ty - 30, 18, 22, 3); fs(g, VERM, 3); }
        const tips = roof(g, cx, ty - 30, rw, rh, 34 - k * 3, COPPER, COPPERD, COPPERL, 6);
        for (const [tx, tyy] of tips) PG.bells.push([tx, tyy + 6]);
        y = ty - 30 - rh + 18;
      }
      // the spire: a gold pole with nine rings, a flame-wheel and a jewel on top
      rr(g, cx - 54, y - 40, 108, 44, 8); fs(g, GOLDD, lw);
      rr(g, cx - 14, y - 400, 28, 370, 8); fs(g, GOLD, lw * 0.8);
      for (let k = 0; k < 9; k++) { ell(g, cx, y - 66 - k * 30, 44 - k * 2.4, 10); fs(g, GOLD, 5); }
      PG.ring = [cx, y - 360];
      g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.moveTo(cx, y - 360); g.quadraticCurveTo(cx + Math.cos(a + 0.4) * 46, y - 360 + Math.sin(a + 0.4) * 28, cx + Math.cos(a) * 54, y - 360 + Math.sin(a) * 32); } g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(cx, y - 480); g.bezierCurveTo(cx + 24, y - 444, cx + 28, y - 414, cx, y - 400); g.bezierCurveTo(cx - 28, y - 414, cx - 24, y - 444, cx, y - 480); g.closePath(); fs(g, GOLD, lw * 0.8);
      // blossom trees at its feet
      bloomCloud(g, [[170, 1850, 96], [110, 1900, 66], [830, 1850, 96], [890, 1900, 62]], BLOOM[0], 6, 77);
    }, 1);
  }
  // the temple bell in its belfry (shoro): the bell and the striker log are drawn live (900 x 1000 at 1x)
  const BF = { w: 900, h: 1000, bell: [450, 352], log: [450, 520] };
  function belfry() {
    return bake(BF.w, BF.h, (g) => {
      const lw = 7;
      shadow(g, 450, 994, 420, 10);
      rr(g, 50, 880, 800, 116, 14); fs(g, STONE, lw);
      g.save(); rr(g, 50, 880, 800, 116, 14); g.clip(); g.strokeStyle = STONED; g.lineWidth = 4; g.beginPath();
      for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { const x = 50 + c * 100 + (r % 2) * 50, yy = 880 + r * 40; g.moveTo(x, yy); g.lineTo(x, yy + 40); g.moveTo(50, yy); g.lineTo(850, yy); }
      g.stroke(); g.restore();
      for (let k = 0; k < 3; k++) { rr(g, 360 - k * 16, 960 - k * 10 + 30, 180 + k * 32, 22, 5); fs(g, STONED, 4); }
      // the four posts (the back two darker), the tie beams
      for (const [x, back] of [[200, true], [700, true], [120, false], [780, false]]) { g.beginPath(); g.moveTo(x - (back ? 18 : 26), 884); g.lineTo(x - (back ? 15 : 22), 300); g.lineTo(x + (back ? 15 : 22), 300); g.lineTo(x + (back ? 18 : 26), 884); g.closePath(); fs(g, back ? VERMD : VERM, lw); if (!back) { rr(g, x - 14, 320, 8, 540, 3); g.fillStyle = VERML; g.fill(); } }
      rr(g, 80, 300, 740, 40, 8); fs(g, VERM, lw); rr(g, 90, 306, 720, 8, 3); g.fillStyle = VERML; g.fill();
      rr(g, 96, 620, 708, 26, 6); fs(g, VERM, lw * 0.8);
      // the roof: a broad curved roof, tile rows, gold at the tips
      roof(g, 450, 290, 836, 220, 40, TILE, TILED, TILEL, 7);
      rr(g, 160, 286, 580, 26, 6); fs(g, DARKW, lw * 0.6);
      for (let j = 0; j < 8; j++) { rr(g, 180 + j * 75, 288, 22, 20, 3); fs(g, VERM, 3); }
      // azaleas round the base
      puffs(g, [[96, 874, 44], [146, 884, 38], [804, 874, 44], [754, 886, 36]], LEAF, 5);
      for (const [x, y] of [[96, 852], [140, 868], [804, 854], [760, 870], [116, 884]]) flower(g, x, y, 13, "#ff6fa8");
    }, 1);
  }
  function bellArt() {   // the bronze temple bell: banded, with a grid of knobs on its shoulder, a striking boss
    return bake(260, 340, (g) => {
      const lw = 6;
      rr(g, 100, 6, 60, 40, 10); fs(g, BRONZED, lw);
      g.beginPath(); g.moveTo(130, 30); g.quadraticCurveTo(40, 34, 40, 140); g.lineTo(32, 310); g.quadraticCurveTo(130, 328, 228, 310); g.lineTo(220, 140); g.quadraticCurveTo(220, 34, 130, 30); g.closePath(); fs(g, BRONZE, lw);
      g.save(); g.clip(); g.fillStyle = BRONZED; g.fillRect(170, 0, 80, 340); g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(52, 0, 30, 340);
      g.strokeStyle = BRONZED; g.lineWidth = 6; for (const y of [150, 230, 290]) { g.beginPath(); g.moveTo(0, y); g.lineTo(260, y); g.stroke(); } g.beginPath(); g.moveTo(130, 150); g.lineTo(130, 290); g.stroke();
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { circ(g, 70 + c * 18 + (r % 2) * 9, 70 + r * 22, 6); g.fillStyle = BRONZEL; g.fill(); circ(g, 140 + c * 18 + (r % 2) * 9, 70 + r * 22, 6); g.fill(); }
      g.restore();
      circ(g, 92, 262, 18); fs(g, BRONZEL, 4); circ(g, 92, 262, 7); g.fillStyle = GOLD; g.fill();
    }, 1.5);
  }
  function logArt() {   // the striker log (shumoku): bark grain, a darker underside, end-grain rings, rope slings where it hangs
    return bake(330, 70, (g) => {
      const body = () => rr(g, 8, 14, 314, 46, 23);
      body(); g.fillStyle = "#d8b07c"; g.fill();
      g.save(); body(); g.clip();
      g.fillStyle = "#b98a56"; g.fillRect(0, 45, 330, 20); g.fillStyle = "#ecd2a2"; g.fillRect(0, 14, 330, 9);
      g.strokeStyle = "#b98a56"; g.lineWidth = 3.5;
      for (const [x0, x1, y] of [[60, 150, 31], [170, 290, 35], [86, 200, 38], [236, 312, 28], [120, 176, 27]]) { g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y - 3, x1, y); g.stroke(); }
      g.restore(); body(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      ell(g, 30, 37, 15, 20); fs(g, "#efd3a6", 4.5); ell(g, 30, 37, 9, 13); g.strokeStyle = "#c99a62"; g.lineWidth = 3.5; g.stroke(); ell(g, 30, 37, 3.5, 5); g.fillStyle = "#c99a62"; g.fill();
      for (const x of [99, 231]) {
        rr(g, x - 10, 11, 20, 54, 7); fs(g, "#ead09a", 4);
        g.strokeStyle = "#c4a062"; g.lineWidth = 3.5; for (let y = 20; y < 60; y += 10) { g.beginPath(); g.moveTo(x - 6, y + 4); g.lineTo(x + 6, y - 2); g.stroke(); }
        circ(g, x, 11, 5); fs(g, "#ead09a", 3.5);
      }
    }, 1.5);
  }

  // ---------- the village: the tea house (1600 x 1300 at 1x), its clock and the giant teacup drawn live ----------
  const TH = { w: 1600, h: 1300, clock: [800, 360, 84], cup: [800, 836], lants: [[290, 552], [1310, 552]] };
  function teaHouse() {
    return bake(TH.w, TH.h, (g) => {
      const lw = 7;
      shadow(g, 800, 1294, 760, 12);
      rr(g, 60, 1236, 1480, 62, 10); fs(g, STONE, lw);
      rr(g, 640, 1240, 320, 26, 5); fs(g, STONEL, 4);
      // the ground floor: dark wood posts, shoji, the doorway with its noren (a teacup on it), warm light inside
      rr(g, 100, 880, 1400, 360, 6); fs(g, "#8a5e44", lw);
      shoji(g, 140, 920, 320, 300, 5, 4, 5); shoji(g, 1140, 920, 320, 300, 5, 4, 5);
      rr(g, 540, 900, 520, 336, 6); fs(g, "#f7cf8a", lw);
      g.fillStyle = "rgba(255,240,200,.6)"; g.fillRect(560, 1080, 480, 150);
      for (const x of [100, 500, 1060, 1460]) { rr(g, x, 880, 40, 360, 6); fs(g, DARKW, lw * 0.8); }
      noren(g, 552, 900, 496, 190, INDIGO, 5, (x, y, s) => {
        g.save(); g.translate(x, y); g.strokeStyle = CREAM;
        g.beginPath(); g.moveTo(-s, -s * 0.3); g.lineTo(s, -s * 0.3); g.quadraticCurveTo(s, s * 0.9, 0, s * 0.9); g.quadraticCurveTo(-s, s * 0.9, -s, -s * 0.3); g.closePath(); g.fillStyle = CREAM; g.fill();
        g.beginPath(); g.arc(s * 1.05, s * 0.15, s * 0.32, -1.2, 1.4); g.lineWidth = s * 0.16; g.stroke();
        g.beginPath(); g.moveTo(-s * 0.3, -s * 0.6); g.quadraticCurveTo(-s * 0.5, -s * 0.9, -s * 0.2, -s * 1.2); g.moveTo(s * 0.25, -s * 0.6); g.quadraticCurveTo(s * 0.05, -s * 0.9, s * 0.35, -s * 1.2); g.lineWidth = s * 0.12; g.stroke();
        g.restore();
        for (const xx of [x - 160, x + 160]) flower(g, xx, y + 10, s * 0.55, "#ffc2d6");
      });
      // a little bench out front with a red cloth, a potted pine by the door
      rr(g, 1180, 1170, 260, 26, 6); fs(g, "#e2483e", lw * 0.8); for (const x of [1200, 1410]) { rr(g, x, 1190, 16, 48, 4); fs(g, DARKW, 4); }
      g.beginPath(); g.moveTo(400, 1236); g.lineTo(390, 1176); g.lineTo(480, 1176); g.lineTo(470, 1236); g.closePath(); fs(g, "#5f7fa6", 5);
      bough(g, [[436, 1176], [430, 1130], [440, 1090]], 16, 10, 5);
      for (const [x, y, w] of [[436, 1100, 70], [400, 1066, 46], [470, 1058, 50]]) { ell(g, x, y, w, w * 0.4); fs(g, PINE, 5); ell(g, x - 4, y - 5, w * 0.7, w * 0.22); g.fillStyle = PINEL; g.fill(); }
      // the porch roof over the ground floor (the giant teacup sits on its middle, drawn live)
      roof(g, 800, 880, 1500, 92, 14, TILE, TILED, TILEL, 6);
      rr(g, 690, 820, 220, 30, 8); fs(g, WOODD, 5);
      // the upper floor: plaster and dark beams, round lattice windows, a vermilion balcony
      rr(g, 180, 530, 1240, 280, 6); fs(g, PLASTER, lw);
      for (const x of [180, 480, 1120, 1390]) { rr(g, x, 530, 30, 280, 4); fs(g, DARKW, 5); }
      rr(g, 180, 600, 1240, 22, 4); fs(g, DARKW, 5);
      for (const x of [330, 1270]) { circ(g, x, 700, 74); fs(g, SHOJI, lw); g.save(); circ(g, x, 700, 74); g.clip(); g.strokeStyle = WOODD; g.lineWidth = 5; g.beginPath(); for (let k = -3; k <= 3; k++) { g.moveTo(x + k * 22, 620); g.lineTo(x + k * 22, 780); g.moveTo(x - 80, 700 + k * 22); g.lineTo(x + 80, 700 + k * 22); } g.stroke(); g.restore(); circ(g, x, 700, 74); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
      shoji(g, 560, 640, 480, 150, 5, 6, 3);
      rr(g, 150, 776, 1300, 22, 6); fs(g, VERM, lw * 0.8);
      for (let j = 0; j <= 20; j++) { rr(g, 160 + j * 64 - 5, 776, 10, 44, 3); fs(g, VERMD, 3); }
      // the big roof with its gable: a carved wooden fan pattern, the clock in the middle (drawn live), gold ridge ends
      roof(g, 800, 540, 1520, 260, 46, TILE, TILED, TILEL, 7);
      g.beginPath(); g.moveTo(560, 470); g.lineTo(800, 190); g.lineTo(1040, 470); g.closePath(); fs(g, WOODL, lw);
      g.save(); g.beginPath(); g.moveTo(560, 470); g.lineTo(800, 190); g.lineTo(1040, 470); g.closePath(); g.clip();
      g.strokeStyle = WOODD; g.lineWidth = 5; for (let r = 40; r < 300; r += 34) { g.beginPath(); g.arc(800, 480, r, Math.PI, 0); g.stroke(); }
      for (let k = 0; k < 9; k++) { const a = Math.PI + k / 8 * Math.PI; g.beginPath(); g.moveTo(800, 480); g.lineTo(800 + Math.cos(a) * 300, 480 + Math.sin(a) * 300); g.stroke(); }
      g.restore();
      g.beginPath(); g.moveTo(540, 480); g.lineTo(800, 176); g.lineTo(1060, 480); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = VERM; g.lineWidth = 20; g.stroke();
      circ(g, 800, 196, 30); fs(g, GOLD, 6); flower(g, 800, 196, 22, GOLDL, GOLDD);
      circ(g, TH.clock[0], TH.clock[1], TH.clock[2] + 26); fs(g, WOODD, lw);   // the clock's carved surround
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; circ(g, TH.clock[0] + Math.cos(a) * (TH.clock[2] + 14), TH.clock[1] + Math.sin(a) * (TH.clock[2] + 14), 8); g.fillStyle = GOLD; g.fill(); }
      // the hanging sign
      rr(g, 1180, 470, 220, 70, 12); fs(g, INK, 6); rr(g, 1190, 480, 200, 50, 8); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke(); words(g, "Blossom Tea", 1290, 506, 180, 34, GOLDL);
      // blossom trees at both ends
      bloomCloud(g, [[118, 920, 92], [124, 790, 76], [1482, 920, 92], [1476, 800, 76]], BLOOM[1], 6, 91);
    }, 0.85);
  }
  // a stand-in teacup, in case The Usual's own cup can't be read (offline before it was kept): the house teacup
  // (house/js/props.js "teacup", the rose sprig), drawn in canvas from the same paths
  const P2 = (d) => new Path2D(d);
  const E2 = (cx, cy, rx, ry) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); return p; };
  const R2 = (x, y, w, h, r) => { const p = new Path2D(); if (p.roundRect) p.roundRect(x, y, w, h, r); else p.rect(x, y, w, h); return p; };
  const F2 = (g, p, fill, w) => { if (fill) { g.fillStyle = fill; g.fill(p); } if (w) { g.strokeStyle = O; g.lineWidth = w; g.stroke(p); } };
  const I2 = (g, p, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(p); };
  function cupFallback() {
    return bake(300, 230, (g) => {
      const c = { b: "#f5ecd6", s: "#e2d3b4", l: "#fffaf0", trim: "#c9a050" };
      g.translate(140, 216); g.scale(6.4, 6.4);
      const rose = (x, y, r) => {
        for (const [dx, rot] of [[r * 0.2, 200], [-r * 0.2, -20]]) { g.save(); g.translate(x + dx, y + r * 0.55); g.rotate(rot * Math.PI / 180); g.fillStyle = "#6e9a52"; g.fill(P2(`M0,0 C${r * 0.5},${-r * 0.55} ${r * 1.4},${-r * 0.5} ${r * 1.9},0 C${r * 1.4},${r * 0.45} ${r * 0.5},${r * 0.45} 0,0Z`)); g.restore(); }
        let d = ""; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 - Math.PI / 2, a2 = (i + 1) / 6 * Math.PI * 2 - Math.PI / 2, am = (a + a2) / 2; if (!i) d += `M${x + Math.cos(a) * r * 0.86},${y + Math.sin(a) * r * 0.86}`; d += ` Q${x + Math.cos(am) * r * 1.22},${y + Math.sin(am) * r * 1.22} ${x + Math.cos(a2) * r * 0.86},${y + Math.sin(a2) * r * 0.86}`; }
        F2(g, P2(d + "Z"), "#c98478", 0.7);
        I2(g, P2(`M${x - r * 0.1},${y + r * 0.05} C${x - r * 0.55},${y - r * 0.45} ${x + r * 0.5},${y - r * 0.6} ${x + r * 0.45},${y + r * 0.05} C${x + r * 0.4},${y + r * 0.55} ${x - r * 0.55},${y + r * 0.6} ${x - r * 0.62},${y - r * 0.05}`), "#9a5a50", Math.max(0.6, r * 0.2));
      };
      F2(g, E2(0, -3.2, 19, 3.6), c.s, 1.4); F2(g, E2(0, -4, 19, 3.9), c.b, 1.4);
      I2(g, P2("M-16.6,-4.6 C-10,-1.6 10,-1.6 16.6,-4.6"), c.trim, 1);
      g.fillStyle = c.s; g.fill(E2(-1, -4.8, 9.5, 2));
      F2(g, P2("M-6.4,-9 L-7.2,-5.4 H3.2 L2.4,-9 Z"), c.s, 1.2);
      const handle = P2("M10.4,-23.6 C19.4,-25.4 19.6,-12.6 7.6,-13.6"); I2(g, handle, O, 4.8); I2(g, handle, c.b, 2);
      const body = P2("M-15,-27 C-15,-17 -10,-9.6 -5,-8.6 H1 C6,-9.6 11,-17 11,-27 Z");
      g.fillStyle = c.b; g.fill(body);
      g.fillStyle = c.s; g.fill(P2("M11,-27 C11,-17 6,-9.6 1,-8.6 H-.6 C3.6,-10.4 7.4,-17 7.6,-25.6 Z"));
      rose(-2.6, -17.4, 3.4); rose(6.2, -19.4, 1.9);
      I2(g, P2("M-14.6,-24.6 C-8,-22.2 4,-22.2 10.6,-24.6"), c.trim, 1.2);
      I2(g, P2("M-12.6,-22.4 C-12.2,-18 -10.4,-14.2 -7.8,-11.8"), c.l, 1.5);
      F2(g, body, null, 1.6);
      F2(g, E2(-2, -27, 13, 3.2), c.l, 1.4);
      g.fillStyle = "#a8642e"; g.fill(E2(-2, -26.5, 10.8, 2.3));
      I2(g, P2("M-8.6,-27.2 C-6,-28 -3,-28.1 -.6,-27.8"), "#c98a52", 1);
    }, 1.5);
  }
  // the tea house's paper lantern: the house paper lantern (props.js "lantern" v0: loop, brass caps, ribbed red paper,
  // a tassel), with a blossom crest on a cream disc (no lettering)
  function chochinArt() {
    return bake(120, 170, (g) => {
      const B = ["#c9a050", "#a8823a", "#e0bd72"];
      g.translate(60, 150); g.scale(3.4, 3.4);
      I2(g, E2(0, -37.6, 2.1, 2.1), O, 1.3); I2(g, P2("M0,-35.5 V-33.4"), O, 1.3);
      const bodyD = P2("M-15,-21.4 C-15,-29 -8.6,-33.2 0,-33.2 C8.6,-33.2 15,-29 15,-21.4 C15,-13.8 8.6,-9.4 0,-9.4 C-8.6,-9.4 -15,-13.8 -15,-21.4 Z");
      g.fillStyle = "#c9574a"; g.fill(bodyD);
      g.fillStyle = "#a8463c"; g.fill(P2("M4,-33 C11,-31.6 15,-27 15,-21.4 C15,-15.8 11,-11 4,-9.8 C8.4,-13 9.6,-17 9.6,-21.4 C9.6,-25.8 8.4,-29.8 4,-33 Z"));
      g.fillStyle = "#dc7a62"; g.fill(P2("M-4,-32.8 C-11,-31.2 -13.6,-26 -13.4,-21.4 C-13.4,-18 -12.4,-15 -10.6,-13 C-11.2,-16 -11.2,-19 -10.8,-22 C-10.2,-27 -7.8,-30.6 -4,-32.8 Z"));
      I2(g, P2("M-6.4,-32.6 C-11.6,-27 -11.6,-15.8 -6.4,-10 M6.4,-32.6 C11.6,-27 11.6,-15.8 6.4,-10 M0,-33 V-9.6"), "#8e3c32", 1.1);
      I2(g, P2("M-14.2,-25.4 C-6,-23.8 6,-23.8 14.2,-25.4 M-14.2,-17.4 C-6,-19 6,-19 14.2,-17.4"), "#e8a090", 0.9);
      g.fillStyle = CREAM; g.fill(E2(0, -21.4, 5.6, 5.6)); I2(g, E2(0, -21.4, 5.6, 5.6), "#8e3c32", 0.8);
      bloom5(g, 0, -21.4, 4.2, "#f585b0", "#e2689a", { rot: 0 });
      F2(g, bodyD, null, 1.6);
      F2(g, R2(-6.4, -35, 12.8, 3.4, 1), B[0], 1.2); I2(g, P2("M-5,-34.2 H2"), B[2], 0.9);
      F2(g, R2(-5.4, -10.8, 10.8, 3.2, 1), B[0], 1.2);
      I2(g, P2("M0,-7.6 V-6"), O, 1.2); F2(g, P2("M-1.8,-6.2 H1.8 L3.2,-.4 C1.2,.4 -1.2,.4 -3.2,-.4 Z"), "#e8a33a", 1.1);
      I2(g, P2("M-1,-4.6 L-1.6,-1 M1,-4.6 L1.6,-1 M0,-4.6 V-.6"), "#b87a2a", 0.8);
    }, 1.5);
  }
  // the mochi and dango stall: a wooden cart, an awning with a scalloped hem, a red parasol over a red bench,
  // skewers of three-colour dango, mochi on a plate, and a steamer basket (its steam drawn live from DG.steam)
  const DG = { w: 1000, h: 900, steam: [262, 440] };
  function dangoStall() {
    return bake(DG.w, DG.h, (g) => {
      const lw = 6;
      shadow(g, 500, 892, 460, 10);
      // the red parasol and the bench (on the right)
      rr(g, 860, 300, 14, 590, 5); fs(g, WOODD, 4);
      g.beginPath(); g.moveTo(640, 360); g.quadraticCurveTo(866, 160, 994, 352); g.quadraticCurveTo(866, 330, 640, 360); g.closePath(); fs(g, "#e2483e", lw);
      g.strokeStyle = "#ff8a6e"; g.lineWidth = 4; for (let k = 0; k < 7; k++) { const x = 650 + k * 52; g.beginPath(); g.moveTo(866, 236); g.lineTo(x, 352 - Math.abs(k - 3) * 4); g.stroke(); }
      circ(g, 866, 236, 14); fs(g, GOLD, 4);
      rr(g, 690, 770, 290, 28, 6); fs(g, "#e2483e", lw); for (const x of [710, 950]) { rr(g, x, 796, 16, 90, 4); fs(g, DARKW, 4); }
      // the cart: plank body with its grain, two big wheels
      rr(g, 130, 560, 520, 250, 10); fs(g, WOOD, lw);
      g.strokeStyle = WOODD; g.lineWidth = 4; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(134, 560 + k * 50); g.lineTo(646, 560 + k * 50); g.stroke(); }
      for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(170 + k * 80, 570 + (k % 2) * 50); g.quadraticCurveTo(200 + k * 80, 580 + (k % 2) * 50, 220 + k * 80, 570 + (k % 2) * 50); g.strokeStyle = WOODL; g.lineWidth = 3; g.stroke(); }
      for (const x of [220, 560]) { circ(g, x, 820, 70); fs(g, DARKW, lw); circ(g, x, 820, 54); fs(g, WOOD, lw * 0.6); g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.moveTo(x, 820); g.lineTo(x + Math.cos(a) * 54, 820 + Math.sin(a) * 54); } g.strokeStyle = DARKW; g.lineWidth = 6; g.stroke(); circ(g, x, 820, 14); fs(g, GOLD, 4); }
      // a little noren across the front with a dango on it
      noren(g, 170, 600, 440, 120, "#ff9dbd", 5, (x, y, s) => { g.beginPath(); g.moveTo(x - s * 1.6, y + s * 0.2); g.lineTo(x + s * 1.6, y - s * 0.2); g.strokeStyle = WOODD; g.lineWidth = 6; g.stroke(); circ(g, x - s * 0.9, y + s * 0.1, s * 0.5); fs(g, "#ff6f9c", 4); circ(g, x, y, s * 0.5); fs(g, CREAM, 4); circ(g, x + s * 0.9, y - s * 0.1, s * 0.5); fs(g, "#8fd06e", 4); });
      // posts and the little tiled roof, an awning with a scalloped hem (pink and cream scallops)
      for (const x of [150, 630]) { rr(g, x - 12, 250, 24, 320, 5); fs(g, DARKW, 5); }
      roof(g, 390, 270, 620, 110, 18, TILE, TILED, TILEL, 6);
      rr(g, 110, 268, 560, 56, 8); fs(g, CREAM, lw);
      for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(138 + k * 56, 322, 28, 0, Math.PI); g.closePath(); fs(g, k % 2 ? "#ffc2d6" : CREAM, 5); }
      words(g, "Mochi & Dango", 390, 297, 500, 36, O);
      // the counter: the steamer stack, dango skewers in a holder, mochi on a plate
      rr(g, 120, 540, 540, 28, 8); fs(g, WOODL, lw);
      for (let k = 0; k < 2; k++) { rr(g, 180, 500 - k * 40, 164, 40, 8); fs(g, "#e6c27e", 5); g.strokeStyle = "#c99a52"; g.lineWidth = 3; g.beginPath(); g.moveTo(184, 520 - k * 40); g.lineTo(340, 520 - k * 40); g.stroke(); }
      ell(g, 262, 460, 86, 18); fs(g, "#d9ae66", 5);
      rr(g, 390, 500, 90, 44, 8); fs(g, DARKW, 5);
      for (let k = 0; k < 5; k++) {
        const x = 402 + k * 17, top = 360 + (k % 2) * 16, tilt = (k - 2) * 0.06;
        g.save(); g.translate(x, 500); g.rotate(tilt);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, top - 500); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = "#f3d58e"; g.lineWidth = 3; g.stroke();
        [["#8fd06e", 0], [CREAM, 1], ["#ff8fb0", 2]].forEach(([c, j]) => { circ(g, 0, top - 500 + 30 + j * 32, 17); fs(g, c, 4); });
        g.restore();
      }
      ell(g, 560, 538, 70, 14); fs(g, CREAM, 5);
      for (const [x, y, c] of [[530, 520, CREAM], [570, 518, "#ffc2d6"], [550, 500, CREAM], [596, 526, "#ffc2d6"]]) { ell(g, x, y, 24, 16); fs(g, c, 4); }
      ell(g, 520, 528, 22, 10, -0.4); fs(g, "#8fd06e", 3);
      chochin(g, 150, 390, 56, 80, "#ff6f5e", 5);
    }, 1);
  }
  // a wooden town house (machiya): stone footing, dark timber, a lattice front, a noren doorway, a small porch roof,
  // plaster upstairs with a round window and a flower box, a tiled roof. v1 has a shop window of bowls and cups.
  function machiya(v) {
    const nc = ["#9a7fd4", "#3fa39a"][v];
    return bake(1000, 860, (g) => {
      const lw = 6;
      shadow(g, 500, 852, 470, 10);
      rr(g, 50, 820, 900, 38, 6); fs(g, STONE, lw);
      rr(g, 70, 520, 860, 302, 4); fs(g, "#8a5e44", lw);
      // the lattice (a fine grid with crossbars, so it reads as woodwork, never as stripes)
      const lx = v ? 560 : 100, lwid = 340;
      rr(g, lx, 550, lwid, 250, 4); fs(g, "#f3dcb4", lw * 0.7);
      g.strokeStyle = DARKW; g.lineWidth = 5; g.beginPath();
      for (let k = 1; k < 14; k++) { g.moveTo(lx + k * lwid / 14, 550); g.lineTo(lx + k * lwid / 14, 800); }
      for (let k = 1; k < 4; k++) { g.moveTo(lx, 550 + k * 62); g.lineTo(lx + lwid, 550 + k * 62); }
      g.stroke();
      if (v) {   // the shop window: shelves of bowls and little cups
        rr(g, 110, 560, 300, 240, 4); fs(g, "#f7d79a", lw * 0.7);
        for (const y of [640, 730]) { rr(g, 116, y, 288, 12, 3); fs(g, WOODD, 3); }
        for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = 150 + c * 70, y = 640 + r * 90; g.beginPath(); g.moveTo(x - 24, y - 34); g.lineTo(x + 24, y - 34); g.quadraticCurveTo(x + 24, y, x, y); g.quadraticCurveTo(x - 24, y, x - 24, y - 34); g.closePath(); fs(g, [CREAM, "#9fd3e6", "#ffc2d6", "#ffe39a"][(r + c) % 4], 4); g.beginPath(); g.moveTo(x - 22, y - 22); g.lineTo(x + 22, y - 22); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke(); }
        noren(g, 430, 560, 120, 130, nc, 4, (x, y, s) => flower(g, x, y, s, CREAM));
      } else {
        noren(g, 480, 556, 240, 150, nc, 5, (x, y, s) => flower(g, x, y, s * 1.1, CREAM, "#ffc2d6"));
        rr(g, 490, 706, 220, 114, 4); fs(g, "#5a3a32", lw * 0.7);
        for (const [x, c] of [[780, "#ff6fa8"], [860, GOLD]]) { g.beginPath(); g.moveTo(x - 30, 820); g.lineTo(x - 24, 770); g.lineTo(x + 24, 770); g.lineTo(x + 30, 820); g.closePath(); fs(g, "#c97a5a", 4); puffs(g, [[x, 750, 30], [x - 20, 762, 20], [x + 20, 760, 22]], LEAF, 4); flower(g, x - 6, 744, 11, c); flower(g, x + 14, 756, 9, c); }
      }
      for (const x of [70, 470, 900]) { rr(g, x, 520, 30, 302, 5); fs(g, DARKW, lw * 0.7); }
      chochin(g, v ? 420 : 760, 600, 50, 70, v ? "#ffd06e" : "#ff6f5e", 5);
      // the porch roof
      roof(g, 500, 524, 930, 78, 10, TILE, TILED, TILEL, 6);
      // upstairs
      rr(g, 110, 240, 780, 230, 4); fs(g, PLASTER, lw);
      for (const x of [110, 860]) { rr(g, x, 240, 30, 230, 4); fs(g, DARKW, 5); }
      rr(g, 110, 300, 780, 18, 3); fs(g, DARKW, 4);
      const wx = v ? 300 : 680; circ(g, wx, 390, 62); fs(g, SHOJI, lw); g.save(); circ(g, wx, 390, 62); g.clip(); g.strokeStyle = WOODD; g.lineWidth = 4; g.beginPath(); for (let k = -3; k <= 3; k++) { g.moveTo(wx + k * 18, 320); g.lineTo(wx + k * 18, 460); g.moveTo(wx - 70, 390 + k * 18); g.lineTo(wx + 70, 390 + k * 18); } g.stroke(); g.restore(); circ(g, wx, 390, 62); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      const sx = v ? 560 : 200; shoji(g, sx, 330, 220, 120, 4, 4, 2);
      rr(g, sx - 10, 446, 240, 26, 6); fs(g, WOOD, 4); for (let k = 0; k < 6; k++) flower(g, sx + 12 + k * 40, 440, 13, k % 2 ? "#ff8fb0" : "#ffd6e3");
      roof(g, 500, 250, 920, 150, 22, TILE, TILED, TILEL, 7);
    }, 0.9);
  }

  // ---------- the waterfall and its misty pool (1500 x 1300 at 1x): light runs down it, mist rises live ----------
  const FALLS = { w: 1500, h: 1300, x0: 640, x1: 860, top: 230, foot: 1030 };
  function cliff(g, x, y, w, h, lw, sd) {   // a layered rock face: strata ledges, a lighter top on each, tufts of grass and moss
    seed = sd;
    const layers = Math.round(h / 90);
    for (let k = 0; k < layers; k++) {
      const yy = y + k * h / layers, ww = w * (0.86 + rnd() * 0.18), xx = x + (w - ww) * rnd(), hh = h / layers + 26;
      g.beginPath(); g.moveTo(xx, yy + hh); g.lineTo(xx + 14, yy + 18); g.quadraticCurveTo(xx + ww * 0.3, yy - 8, xx + ww * 0.6, yy + 6); g.quadraticCurveTo(xx + ww * 0.85, yy - 6, xx + ww - 10, yy + 16); g.lineTo(xx + ww, yy + hh); g.closePath();
      g.fillStyle = k % 2 ? "#b5a59a" : "#a8988e"; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      g.beginPath(); g.moveTo(xx + 16, yy + 22); g.quadraticCurveTo(xx + ww * 0.3, yy + 4, xx + ww * 0.6, yy + 16); g.quadraticCurveTo(xx + ww * 0.85, yy + 6, xx + ww - 14, yy + 22); g.strokeStyle = "#cfc2b8"; g.lineWidth = 10; g.stroke();
      for (let j = 0; j < 3; j++) { const tx = xx + 30 + rnd() * (ww - 60); puffs(g, [[tx, yy + 12, 16], [tx + 16, yy + 16, 12], [tx - 14, yy + 16, 11]], rnd() < 0.5 ? MOSS : LEAF, 3); }
      if (rnd() < 0.5) { const tx = xx + 40 + rnd() * (ww - 80); flower(g, tx, yy + 4, 12, "#ff7fb0"); flower(g, tx + 18, yy + 10, 10, "#ffd0e3"); }
      g.strokeStyle = "rgba(90,60,70,.25)"; g.lineWidth = 4; for (let j = 0; j < 2; j++) { const cx = xx + 40 + rnd() * (ww - 80); g.beginPath(); g.moveTo(cx, yy + 34); g.lineTo(cx + 10, yy + hh - 20); g.stroke(); }
    }
  }
  function fallsArt() {
    return bake(FALLS.w, FALLS.h, (g) => {
      const lw = 6, F = FALLS;
      // the cliffs either side of the fall, blossom trees and pines on top
      cliff(g, 40, 300, 620, 760, lw, 5); cliff(g, 840, 260, 620, 800, lw, 9);
      cliff(g, 560, 120, 380, 140, lw, 13);
      bloomCloud(g, [[190, 300, 112], [330, 260, 100], [130, 370, 70], [1200, 260, 112], [1330, 310, 100], [1050, 230, 90]], BLOOM[0], 6, 31);
      for (const [x, y, w] of [[560, 120, 90], [930, 110, 80]]) { ell(g, x, y, w, w * 0.36); fs(g, PINED, 5); ell(g, x - 6, y - 8, w * 0.8, w * 0.24); g.fillStyle = PINE; g.fill(); }
      // the fall: a bright sheet of water, a lip at the top, darker channels (the light runs down it live)
      g.beginPath(); g.moveTo(F.x0, F.top); g.quadraticCurveTo(750, F.top - 30, F.x1, F.top); g.lineTo(F.x1 + 30, F.foot); g.lineTo(F.x0 - 30, F.foot); g.closePath(); fs(g, "#a9e4f0", lw);
      g.save(); g.clip(); g.strokeStyle = "#86d0e2"; g.lineWidth = 12; for (let k = 0; k < 6; k++) { const x = F.x0 + 20 + k * 36; g.beginPath(); g.moveTo(x, F.top); g.lineTo(x + (k - 2.5) * 10, F.foot); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(F.x0 - 6, F.top + 4); g.quadraticCurveTo(750, F.top - 34, F.x1 + 6, F.top + 4); g.strokeStyle = O; g.lineWidth = 18; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 9; g.stroke();
      // the pool: round, rocks all round its rim, foam where the fall lands, lily pads
      ell(g, 750, 1150, 560, 130); fs(g, WATER, lw);
      ell(g, 750, 1140, 440, 90); g.fillStyle = WATERL; g.fill();
      ell(g, 750, 1060, 200, 50); g.fillStyle = CREAM; g.fill();
      for (const [x, w, h] of [[220, 200, 120], [380, 140, 80], [1120, 180, 120], [1280, 220, 140], [560, 110, 60], [960, 120, 70]]) rock(g, x, 1170 + (x % 3) * 8, w, h, lw, x % 2 === 0);
      for (const [x, y] of [[620, 1210], [880, 1220], [760, 1250]]) { g.beginPath(); g.ellipse(x, y, 46, 13, 0, 0.3, Math.PI * 2); g.lineTo(x, y); g.closePath(); fs(g, "#7fc56e", 4); }
      flower(g, 880, 1210, 14, "#ff9fc0");
      // a stone lantern by the pool
      rr(g, 1380, 1100, 50, 120, 8); fs(g, STONE, 5); rr(g, 1360, 1060, 90, 46, 10); fs(g, STONEL, 5); rr(g, 1388, 1070, 34, 26, 6); fs(g, "#ffe39a", 4);
      g.beginPath(); g.moveTo(1336, 1062); g.quadraticCurveTo(1405, 1010, 1474, 1062); g.closePath(); fs(g, STONE, 5);
    }, 0.85);
  }
  // the thatched mill with its water wheel (the wheel turns live; water spills off the flume live)
  const MILL = { w: 1200, h: 900, hub: [300, 600], r: 250, spill: [306, 330] };
  function millArt() {
    return bake(MILL.w, MILL.h, (g) => {
      const lw = 7;
      shadow(g, 640, 892, 540, 10);
      // the house: plaster and timber walls, sliding doors, a steep thatched roof with its ridge
      rr(g, 520, 520, 600, 370, 6); fs(g, PLASTER, lw);
      for (const x of [520, 720, 920, 1090]) { rr(g, x, 520, 30, 370, 4); fs(g, DARKW, 5); }
      shoji(g, 760, 640, 300, 240, 5, 4, 4);
      rr(g, 560, 700, 120, 190, 4); fs(g, "#5a3a32", 5);
      g.beginPath(); g.moveTo(450, 560); g.lineTo(640, 190); g.lineTo(1000, 190); g.lineTo(1190, 560); g.closePath(); fs(g, THATCH, lw);
      g.save(); g.clip(); g.strokeStyle = THATCHD; g.lineWidth = 4; for (let k = 0; k < 40; k++) { const x = 460 + k * 18; g.beginPath(); g.moveTo(x, 560); g.lineTo(x + (x - 820) * -0.35, 200); g.stroke(); } g.fillStyle = THATCHD; for (const y of [300, 420]) g.fillRect(400, y, 900, 10); g.restore();
      g.beginPath(); g.moveTo(450, 560); g.quadraticCurveTo(820, 590, 1190, 560); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = THATCHD; g.lineWidth = 8; g.stroke();
      rr(g, 620, 170, 400, 40, 12); fs(g, DARKW, lw);
      for (let k = 0; k < 5; k++) { rr(g, 650 + k * 80, 160, 18, 60, 4); fs(g, WOODD, 4); }
      // the flume on its stilts, bringing water to the top of the wheel
      for (const x of [80, 180]) { rr(g, x, 330, 16, 560, 4); fs(g, WOODD, 4); }
      g.beginPath(); g.moveTo(30, 296); g.lineTo(320, 300); g.lineTo(320, 340); g.lineTo(30, 336); g.closePath(); fs(g, WOOD, lw);
      g.fillStyle = "#a9e4f0"; g.fillRect(36, 302, 280, 10);
      // the pool at the wheel's foot
      ell(g, 300, 860, 264, 38); fs(g, WATER, lw);
      rock(g, 90, 880, 110, 56, 5, true); rock(g, 560, 884, 110, 50, 5, false);
      bloomCloud(g, [[1086, 610, 80], [1110, 490, 62]], BLOOM[1], 6, 51);
    }, 1);
  }
  function wheelArt() {   // the water wheel: a wooden rim with paddles, spokes, a hub (560 x 560 at 1x)
    return bake(560, 560, (g) => {
      const c = 280, R = 240, lw = 7;
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; g.save(); g.translate(c + Math.cos(a) * R, c + Math.sin(a) * R); g.rotate(a); rr(g, -12, -30, 40, 60, 6); fs(g, WOOD, lw * 0.7); g.restore(); }
      circ(g, c, c, R); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = WOODD; g.lineWidth = 22; g.stroke();
      circ(g, c, c, R - 60); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 10; g.stroke();
      g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.moveTo(c, c); g.lineTo(c + Math.cos(a) * R, c + Math.sin(a) * R); } g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 12; g.stroke();
      circ(g, c, c, 46); fs(g, DARKW, lw); circ(g, c, c, 20); fs(g, GOLD, 5);
    }, 1);
  }

  // ---------- the terraced hills: stepped paddies of water and young green, blossom trees above (1500 x 720, 1x) ----------
  function terraces(v) {
    // a rounded hill stepped into paddies: each step follows the hill's own contour (nested hill shapes, narrower going up),
    // a flat top of sky-reflecting water or young rice, an earth bank under it with stones; blossom trees and a farmhouse on top
    return bake(1500, 720, (g) => {
      const lw = 6, s = v ? 1 : -1;
      seed = 71 + v * 9;
      const hill = (x) => { const u = clamp((x - 24) / 1452, 0, 1), b = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.8); return 716 - b * (600 + s * (u - 0.5) * 120) + Math.sin(u * 17 + v) * 6; };
      const lvl = (x, q) => 716 - 600 * q + (hill(x) - 110) * 0.22 + Math.sin(x / 1500 * 9 + q * 7 + v) * 8;   // a contour at height q: level, drooping a little with the hill
      const outline = () => { g.beginPath(); g.moveTo(24, 716); for (let x = 24; x <= 1476; x += 22) g.lineTo(x, hill(x)); g.lineTo(1476, 716); g.closePath(); };
      outline(); g.fillStyle = "#9cc777"; g.fill();
      g.save(); outline(); g.clip();
      const n = 4;
      for (let k = 0; k < n; k++) {
        const q0 = 1 - k / n, q1 = 1 - (k + 0.7) / n;
        const top = (x) => lvl(x, q0) + 2, flat = (x) => lvl(x, q1);
        // the flat (from this contour down to the bank): water or young rice
        g.beginPath(); for (let x = 0; x <= 1500; x += 20) g.lineTo(x, top(x)); for (let x = 1500; x >= 0; x -= 20) g.lineTo(x, flat(x)); g.closePath();
        g.fillStyle = (k + v) % 2 ? "#aee0f0" : "#c8e8a4"; g.fill();
        if ((k + v) % 2) { g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 5; for (let j = 0; j < 4; j++) { const x = 200 + rnd() * 1100, y = (top(x) + flat(x)) / 2; if (flat(x) - top(x) > 14) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 50, y); g.stroke(); } } }
        else { g.fillStyle = "#86c06a"; for (let j = 0; j < 50; j++) { const x = rnd() * 1500, y0 = top(x), y1 = flat(x); if (y1 - y0 > 16) { rr(g, x, y0 + 6 + rnd() * (y1 - y0 - 16), 4, 10, 2); g.fill(); } } }
        g.beginPath(); for (let x = 0; x <= 1500; x += 20) g.lineTo(x, top(x)); g.strokeStyle = O; g.lineWidth = lw * 0.8; g.stroke();
        // the earth bank's lip, with a few stones
        g.beginPath(); for (let x = 0; x <= 1500; x += 20) g.lineTo(x, flat(x)); g.strokeStyle = "#7fb35e"; g.lineWidth = 6; g.stroke();
        for (let j = 0; j < 4; j++) { const x = 100 + rnd() * 1300, y = flat(x) + 14; if (y < 700) { ell(g, x, y, 14, 8); fs(g, STONE, 3); } }
      }
      // rows of young rice dotted over the water paddies, a stone stair climbing straight up the hill through every
      // step (with a little lantern halfway), and blossom trees standing on the banks: the steps never read as stripes
      for (let k = 0; k < n; k++) {
        if (!((k + v) % 2)) continue;
        const top = (x) => lvl(x, 1 - k / n) + 2, flat = (x) => lvl(x, 1 - (k + 0.7) / n);
        g.fillStyle = "#7fbf6a";
        for (let x = 40; x < 1460; x += 34) { const y0 = top(x), y1 = flat(x); if (y1 - y0 < 18) continue; for (let y = y0 + 8; y < y1 - 6; y += 14) { rr(g, x + ((y / 14) % 2) * 17, y, 4, 8, 2); g.fill(); } }
      }
      const sx0 = v ? 520 : 960;
      for (let y = 700; y > hill(sx0) + 20; y -= 26) { const wd = 70 - (700 - y) * 0.03; rr(g, sx0 - wd / 2, y - 22, wd, 22, 5); fs(g, (y / 26) % 2 < 1 ? STONE : STONEL, 3); }
      rr(g, sx0 + 46, lvl(sx0, 0.5) - 70, 22, 70, 5); fs(g, STONE, 3); rr(g, sx0 + 38, lvl(sx0, 0.5) - 96, 38, 30, 6); fs(g, "#ffe39a", 3);
      g.restore();
      for (let k = 1; k < n; k++) { const x = (v ? 1100 : 340) + (k % 2) * 160, y = lvl(x, 1 - (k + 0.7) / n) + 4; if (y > hill(x) + 30 && y < 700) { bough(g, [[x, y], [x + 4, y - 40], [x - 2, y - 70]], 14, 8, 4); bloomCloud(g, [[x, y - 92, 38], [x - 30, y - 76, 26], [x + 30, y - 78, 26]], BLOOM[(k + v) % 3], 4, 41 + k); } }
      outline(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      // blossom trees along the top, a tiny thatched farmhouse
      const tx = v ? 900 : 600, ty = hill(tx);
      bloomCloud(g, [[tx - 260, hill(tx - 260) - 26, 56], [tx - 150, hill(tx - 150) - 34, 50], [tx + 230, hill(tx + 230) - 26, 56]], BLOOM[v], 6, 33 + v);
      rr(g, tx - 60, ty - 62, 120, 62, 4); fs(g, PLASTER, 5); g.beginPath(); g.moveTo(tx - 80, ty - 52); g.lineTo(tx, ty - 110); g.lineTo(tx + 80, ty - 52); g.closePath(); fs(g, THATCH, 5); rr(g, tx - 14, ty - 44, 28, 44, 3); fs(g, "#5a3a32", 4);
    }, 0.8);
  }
  // the tea bench on the ridge: a red parasol over a red-clothed bench (the cups and kettle on it drawn live)
  const ND = { w: 800, h: 900, seat: 600 };
  function nodate() {
    return bake(ND.w, ND.h, (g) => {
      const lw = 6;
      shadow(g, 400, 892, 360, 10);
      rr(g, 392, 120, 16, 770, 5); fs(g, WOODD, 4);
      const para = () => { g.beginPath(); g.moveTo(40, 300); g.quadraticCurveTo(400, -40, 760, 300); g.quadraticCurveTo(400, 260, 40, 300); g.closePath(); };
      para(); fs(g, "#e2483e", lw);
      g.save(); para(); g.clip(); circ(g, 400, 150, 90); g.fillStyle = "#ff7a62"; g.fill(); g.restore();
      g.strokeStyle = "#ff9a80"; g.lineWidth = 4; for (let k = 0; k <= 10; k++) { g.beginPath(); g.moveTo(400, 100); g.lineTo(60 + k * 68, 296 - Math.abs(k - 5) * 7); g.stroke(); }
      para(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      circ(g, 400, 100, 18); fs(g, GOLD, 5);
      rr(g, 90, ND.seat, 620, 50, 10); fs(g, "#e2483e", lw); rr(g, 96, ND.seat + 40, 608, 10, 4); g.fillStyle = "#c8382f"; g.fill();
      for (const x of [120, 660]) { rr(g, x, ND.seat + 46, 24, 240, 5); fs(g, DARKW, 5); }
      rr(g, 240, ND.seat - 16, 320, 20, 6); fs(g, WOOD, 5);   // the tray
      flower(g, 150, 880, 12, "#ffd6e3"); flower(g, 650, 884, 10, "#ff9dbd");
    }, 0.9);
  }
  // the hot springs: a rock-ringed pool of milky turquoise water (steam drawn live). v0 with a bamboo spout, v1 a bucket
  function spring(v) {
    return bake(1100, 500, (g) => {
      const lw = 6;
      ell(g, 550, 360, 450, 112); fs(g, "#a9e4e0", lw);
      ell(g, 540, 350, 350, 76); g.fillStyle = "#c8f0ec"; g.fill();
      g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 5; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(400 + k * 70, 350 + (k % 2) * 30, 50, 10, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      for (let k = 0; k < 13; k++) { const a = Math.PI * (0.05 + k / 12 * 0.9); rock(g, 550 - Math.cos(a) * 440, 380 + Math.sin(a) * 100, 130 - (k % 3) * 20, 76 - (k % 2) * 20, 5, k % 3 === 0); }
      for (const x of [150, 950]) rock(g, x, 330, 160, 116, 5, true);
      if (v === 0) { rr(g, 840, 200, 26, 160, 6); fs(g, "#8fcf74", 4); g.beginPath(); g.moveTo(850, 214); g.lineTo(700, 250); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = "#8fcf74"; g.lineWidth = 14; g.stroke(); g.beginPath(); g.moveTo(702, 254); g.quadraticCurveTo(690, 290, 694, 330); g.strokeStyle = "#e6fbff"; g.lineWidth = 8; g.stroke(); }
      else { g.beginPath(); g.moveTo(200, 270); g.lineTo(210, 340); g.lineTo(290, 340); g.lineTo(300, 270); g.closePath(); fs(g, WOODL, 5); g.beginPath(); g.moveTo(204, 296); g.lineTo(296, 296); g.strokeStyle = GOLDD; g.lineWidth = 5; g.stroke(); ell(g, 250, 270, 50, 12); fs(g, WOOD, 4); }
      for (let k = 0; k < 6; k++) flower(g, 160 + k * 160, 470 - (k % 2) * 20, 11, k % 2 ? "#ffd6e3" : "#ff9dbd");
    }, 0.9);
  }
  // the bathhouse: timber and plaster, a gable roof, a noren with the hot-spring mark, a chimney (smoke drawn live)
  const BH = { w: 1300, h: 1100, smoke: [1082, 140] };
  function bathHouse() {
    return bake(BH.w, BH.h, (g) => {
      const lw = 7;
      shadow(g, 650, 1094, 600, 12);
      rr(g, 1050, 150, 64, 420, 6); fs(g, "#b9867a", lw); rr(g, 1040, 140, 84, 30, 8); fs(g, STONED, 5);
      g.strokeStyle = "#9c6e62"; g.lineWidth = 4; for (let y = 190; y < 560; y += 40) { g.beginPath(); g.moveTo(1054, y); g.lineTo(1110, y); g.stroke(); }
      rr(g, 80, 1040, 1140, 56, 8); fs(g, STONE, lw);
      rr(g, 120, 560, 1060, 480, 6); fs(g, PLASTER, lw);
      for (const x of [120, 400, 880, 1150]) { rr(g, x, 560, 34, 480, 5); fs(g, DARKW, 5); }
      rr(g, 120, 760, 1060, 22, 4); fs(g, DARKW, 5);
      shoji(g, 180, 620, 190, 130, 4, 3, 2); shoji(g, 930, 620, 190, 130, 4, 3, 2);
      rr(g, 470, 780, 360, 260, 4); fs(g, "#f7cf8a", lw);
      noren(g, 476, 790, 348, 170, "#e2483e", 5, (x, y, s) => {   // the hot-spring mark: a bowl and three wavy wisps
        g.save(); g.translate(x, y); g.strokeStyle = CREAM; g.lineCap = "round"; g.lineWidth = s * 0.18;
        g.beginPath(); g.ellipse(0, s * 0.5, s * 1.1, s * 0.45, 0, 0, Math.PI); g.stroke();
        for (const dx of [-0.55, 0, 0.55]) { g.beginPath(); g.moveTo(dx * s, s * 0.35); g.bezierCurveTo((dx - 0.3) * s, 0, (dx + 0.3) * s, -s * 0.4, dx * s, -s * 0.85); g.stroke(); }
        g.restore();
      });
      // a woven bamboo fence section on each side (a diagonal weave)
      for (const x0 of [170, 900]) { rr(g, x0, 880, 230, 160, 4); fs(g, "#d9c27a", 5); g.save(); rr(g, x0, 880, 230, 160, 4); g.clip(); g.strokeStyle = "#b39a52"; g.lineWidth = 6; g.beginPath(); for (let k = -10; k < 20; k++) { g.moveTo(x0 + k * 28, 880); g.lineTo(x0 + k * 28 + 160, 1040); g.moveTo(x0 + k * 28 + 160, 880); g.lineTo(x0 + k * 28, 1040); } g.stroke(); g.restore(); }
      roof(g, 650, 570, 1216, 220, 38, TILE, TILED, TILEL, 7);
      g.beginPath(); g.moveTo(470, 470); g.lineTo(650, 300); g.lineTo(830, 470); g.closePath(); fs(g, WOODL, lw);
      circ(g, 650, 400, 40); fs(g, GOLD, 5); flower(g, 650, 400, 28, GOLDL, GOLDD);
      for (const x of [260, 1040]) chochin(g, x, 820, 60, 86, "#ff6f5e", 5);
      bloomCloud(g, [[140, 720, 86], [1170, 720, 86], [130, 590, 70]], BLOOM[2], 6, 61);
    }, 0.85);
  }
  // ---------- THE GOLDEN PAVILION on its mirror pond (1600 x 1800, baked at 0.8): three storeys, the upper two clad
  // in gold leaf with carved panels, dark shingle roofs sweeping up at the eaves, a gold phoenix on the top; its
  // reflection lying in the pond under it, broken by ripples. Glints run over the gold live.
  const KK = { w: 1600, h: 1800, wl: 1360, glints: [[560, 860], [1040, 840], [700, 560], [900, 600], [800, 190], [640, 800], [960, 800], [470, 1120]] };
  const SHING = "#6d5b5a", SHINGD = "#544546", SHINGL = "#8f7d7a";
  function goldWall(g, x, y, w, h, lw, cols) {   // a gold-leaf wall: carved panels between gold pillars, a shine across
    rr(g, x, y, w, h, 4); fs(g, GOLD, lw);
    g.save(); rr(g, x, y, w, h, 4); g.clip();
    const pw = w / cols;
    for (let c = 0; c < cols; c++) {
      const px0 = x + c * pw;
      rr(g, px0 + pw * 0.14, y + h * 0.12, pw * 0.72, h * 0.76, 6); g.fillStyle = GOLDL; g.fill(); g.strokeStyle = GOLDD; g.lineWidth = lw * 0.6; g.stroke();
      rr(g, px0 + pw * 0.26, y + h * 0.24, pw * 0.48, h * 0.52, 4); g.strokeStyle = GOLDD; g.lineWidth = lw * 0.45; g.stroke();
      g.beginPath(); const cx = px0 + pw / 2, cy = y + h / 2, d = Math.min(pw, h) * 0.14; g.moveTo(cx, cy - d); g.lineTo(cx + d, cy); g.lineTo(cx, cy + d); g.lineTo(cx - d, cy); g.closePath(); g.fillStyle = GOLDD; g.fill();
      rr(g, px0 - 8, y, 16, h, 4); g.fillStyle = GOLDD; g.fill();
    }
    g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.moveTo(x + w * 0.1, y); g.lineTo(x + w * 0.22, y); g.lineTo(x + w * 0.12, y + h); g.lineTo(x, y + h); g.closePath(); g.fill();
    g.fillStyle = "rgba(170,100,20,.16)"; g.fillRect(x + w * 0.78, y, w * 0.22, h);
    g.restore(); rr(g, x, y, w, h, 4); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function railing(g, x, y, w, lw, col, dk) {
    rr(g, x, y, w, 16, 5); fs(g, col, lw * 0.7);
    for (let k = 0; k <= Math.round(w / 46); k++) { rr(g, x + k * w / Math.round(w / 46) - 5, y + 14, 10, 34, 3); fs(g, dk, 3); }
    rr(g, x, y + 44, w, 12, 4); fs(g, col, lw * 0.6);
  }
  function pavilionBody(g, lw) {
    const cx = 800, wl = KK.wl;
    // the ground floor: natural wood and white plaster on posts over the water, shutters propped open, a veranda
    for (let k = 0; k <= 8; k++) { const x = 380 + k * 105; rr(g, x - 10, wl - 70, 20, 80, 4); fs(g, DARKW, 4); }
    rr(g, 340, wl - 90, 920, 30, 6); fs(g, WOOD, lw);
    rr(g, 400, wl - 330, 800, 244, 4); fs(g, PLASTER, lw);
    for (let k = 0; k < 5; k++) { const x = 420 + k * 160; shoji(g, x, wl - 300, 120, 196, 4, 3, 4); }
    for (let k = 0; k <= 5; k++) { rr(g, 400 + k * 160 - 12, wl - 330, 24, 244, 4); fs(g, DARKW, 4); }
    railing(g, 360, wl - 150, 880, lw, WOOD, DARKW);
    // roof 1
    roof(g, cx, wl - 330, 1180, 110, 30, SHING, SHINGD, SHINGL, lw);
    // the second floor in gold, with its balcony
    goldWall(g, 470, wl - 610, 660, 200, lw, 5);
    railing(g, 430, wl - 470, 740, lw, GOLD, GOLDD);
    rr(g, 450, wl - 420, 700, 20, 6); fs(g, GOLDD, lw * 0.7);
    roof(g, cx, wl - 610, 1020, 120, 34, SHING, SHINGD, SHINGL, lw);
    // the top floor in gold, with bell-shaped windows
    goldWall(g, 610, wl - 880, 380, 200, lw, 3);
    for (const x of [680, 800, 920]) { g.beginPath(); g.moveTo(x - 30, wl - 700); g.lineTo(x - 30, wl - 790); g.bezierCurveTo(x - 30, wl - 830, x - 12, wl - 836, x, wl - 852); g.bezierCurveTo(x + 12, wl - 836, x + 30, wl - 830, x + 30, wl - 790); g.lineTo(x + 30, wl - 700); g.closePath(); fs(g, "#5a3a2a", lw * 0.7); g.beginPath(); g.moveTo(x, wl - 846); g.lineTo(x, wl - 700); g.strokeStyle = GOLDD; g.lineWidth = 4; g.stroke(); }
    railing(g, 580, wl - 740, 440, lw, GOLD, GOLDD);
    // the top roof: steep, sweeping up, a gold spire base
    roof(g, cx, wl - 880, 700, 200, 46, SHING, SHINGD, SHINGL, lw);
    rr(g, cx - 40, wl - 1110, 80, 40, 10); fs(g, GOLDD, lw);
    // the gold phoenix on top: a round body, a crest, wings lifted, three long tail plumes curling up behind
    const px0 = 800, py0 = wl - 1170;
    g.save(); g.translate(px0, py0);
    for (const [a, l] of [[-0.5, 1], [-0.85, 0.85], [-0.2, 0.75]]) { g.beginPath(); g.moveTo(-10, 0); g.bezierCurveTo(-60 * l, -30 + a * 40, -120 * l, -80 * l + a * 30, -90 * l, -150 * l); g.bezierCurveTo(-70 * l, -110 * l, -40, -40, 12, -6); g.closePath(); fs(g, GOLDL, 5); }
    g.beginPath(); g.ellipse(0, 0, 46, 30, -0.2, 0, Math.PI * 2); fs(g, GOLD, 5);
    g.beginPath(); g.moveTo(-6, -14); g.quadraticCurveTo(40, -110, 80, -90); g.quadraticCurveTo(50, -50, 20, -4); g.closePath(); fs(g, GOLDL, 5);
    g.beginPath(); g.moveTo(30, -14); g.quadraticCurveTo(62, -40, 66, -66); g.quadraticCurveTo(86, -60, 80, -40); g.quadraticCurveTo(70, -20, 44, -8); g.closePath(); fs(g, GOLD, 5);
    circ(g, 70, -62, 4); g.fillStyle = O; g.fill();
    g.beginPath(); g.moveTo(80, -58); g.lineTo(96, -54); g.lineTo(80, -50); g.closePath(); fs(g, GOLDD, 3);
    g.restore();
    rr(g, cx - 8, wl - 1150, 16, 50, 4); fs(g, GOLDD, 4);
  }
  function kinkaku() {
    return bake(KK.w, KK.h, (g) => {
      const lw = 7, wl = KK.wl;
      // the reflection: the pavilion upside down and softened, lying on the real pond below the ground line (the
      // sprite is drawn lowered so its base meets the water), broken into bands of ripple
      g.save(); g.beginPath(); g.rect(0, wl, 1600, 1800 - wl); g.clip();
      g.globalAlpha = 0.34; g.translate(0, wl * 2 - 6); g.scale(1, -1); pavilionBody(g, lw);
      g.restore();
      g.save(); g.globalCompositeOperation = "destination-out";
      for (let y = wl + 30, k = 0; y < 1800; y += 26 + k * 5, k++) g.fillRect(0, y, 1600, 5 + k * 1.6);
      const fade = g.createLinearGradient(0, wl, 0, 1800); fade.addColorStop(0, "rgba(0,0,0,0)"); fade.addColorStop(1, "rgba(0,0,0,1)"); g.fillStyle = fade; g.fillRect(0, wl, 1600, 1800 - wl);
      g.restore();
      g.save();
      g.strokeStyle = WATERL; g.lineWidth = 6; seed = 81; for (let k = 0; k < 14; k++) { const x = 300 + rnd() * 1000, y = wl + 30 + rnd() * 300; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 70 + rnd() * 60, y); g.stroke(); }
      // the stone footing along the water's edge
      rr(g, 330, wl - 20, 940, 34, 12); fs(g, STONED, 5);
      // the banks: mossy rocks, a cloud-pruned pine on the left, a blossom tree on the right, lily pads
      for (const [x, w, h] of [[150, 200, 110], [300, 160, 80], [1300, 220, 110], [1460, 200, 130], [520, 90, 40]]) rock(g, x, wl + 30, w, h, 5, x % 3 === 0);
      bough(g, bez([200, wl], [170, wl - 160], [300, wl - 260], [240, wl - 420], 7), 40, 18, 6);
      for (const [x, y, w] of [[240, wl - 440, 130], [150, wl - 330, 100], [330, wl - 300, 96]]) { g.beginPath(); g.ellipse(x, y, w, w * 0.36, 0, 0, Math.PI * 2); fs(g, PINED, 6); g.beginPath(); g.ellipse(x - 8, y - 8, w * 0.84, w * 0.26, 0, 0, Math.PI * 2); g.fillStyle = PINE; g.fill(); g.strokeStyle = PINEL; g.lineWidth = 4; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x - w * 0.5 + k * w * 0.32, y - 4, w * 0.12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } }
      bough(g, bez([1420, wl], [1430, wl - 140], [1380, wl - 220], [1400, wl - 320], 6), 44, 20, 6);
      bloomCloud(g, [[1400, wl - 420, 120], [1300, wl - 360, 90], [1500, wl - 350, 86], [1420, wl - 520, 80]], BLOOM[0], 6, 87);
      for (const [x, y, s] of [[420, wl + 300, 1], [1100, wl + 360, 1.3], [1240, wl + 220, 0.8], [700, wl + 420, 1.1]]) { g.beginPath(); g.ellipse(x, y, 60 * s, 17 * s, 0, 0.3, Math.PI * 2); g.lineTo(x, y); g.closePath(); fs(g, "#7fc56e", 4); }
      circ(g, 1100, wl + 344, 16); fs(g, "#ff9fc0", 4);
      g.restore();
      // the pavilion itself
      pavilionBody(g, lw);
    }, 0.72);
  }

  // ---------- the midground: a tile-capped plaster wall with blossom spilling over, a thatched farmhouse, a little
  // roadside shrine, a raked-gravel garden, rows of round tea bushes ----------
  // the earthen wall (tsuiji): a stone footing, plaster, a little tiled roof along its top; v1 has a roofed gate
  function wallArt(v) {
    return bake(1400, 700, (g) => {
      const lw = 6;
      shadow(g, 700, 694, 680, 8);
      // blossom over the wall behind it
      bough(g, bez([v ? 1100 : 300, 420], [v ? 1080 : 320, 300], [v ? 1120 : 280, 240], [v ? 1060 : 360, 170], 5), 40, 16, lw);
      bloomCloud(g, v ? [[1100, 200, 120], [960, 250, 96], [1250, 240, 100]] : [[300, 190, 120], [170, 250, 96], [460, 240, 100], [600, 280, 70]], BLOOM[v ? 1 : 0], lw, 91 + v);
      // the footing: rounded stones in courses
      rr(g, 20, 590, 1360, 104, 8); fs(g, STONED, lw);
      g.save(); rr(g, 20, 590, 1360, 104, 8); g.clip();
      for (let r = 0; r < 2; r++) for (let x = 20 - (r % 2) * 50; x < 1380; x += 100) { rr(g, x + 4, 594 + r * 52, 92, 46, 16); g.fillStyle = r ? STONE : STONEL; g.fill(); g.strokeStyle = "rgba(90,70,60,.35)"; g.lineWidth = 3; g.stroke(); }
      g.restore(); rr(g, 20, 590, 1360, 104, 8); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      // the plaster, with a dark timber post now and then and a weathered warm wash low down
      rr(g, 40, 380, 1320, 214, 4); fs(g, PLASTER, lw);
      g.save(); rr(g, 40, 380, 1320, 214, 4); g.clip(); g.fillStyle = "rgba(230,190,140,.25)"; g.fillRect(40, 540, 1320, 60);
      for (let k = 0; k < 5; k++) { ell(g, 160 + k * 270, 470 + (k % 2) * 30, 50, 16); g.fillStyle = "rgba(230,200,160,.22)"; g.fill(); }
      g.restore();
      for (const x of [40, 690, 1330]) { rr(g, x - (x > 1300 ? 0 : 0), 380, 30, 214, 4); fs(g, DARKW, 5); }
      // a round window with a lattice (v0), a gate with a little roof and studded doors (v1)
      if (v) {
        rr(g, 560, 300, 300, 300, 4); fs(g, DARKW, lw);
        rr(g, 580, 330, 260, 270, 4); fs(g, "#a0683e", lw * 0.8);
        g.beginPath(); g.moveTo(710, 330); g.lineTo(710, 600); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        for (let r = 0; r < 4; r++) for (const x of [620, 670, 750, 800]) { circ(g, x, 370 + r * 60, 7); fs(g, GOLD, 2.5); }
        roof(g, 710, 310, 440, 120, 24, TILE, TILED, TILEL, lw);
      } else {
        circ(g, 1000, 480, 66); fs(g, SHOJI, lw); g.save(); circ(g, 1000, 480, 66); g.clip(); g.strokeStyle = WOODD; g.lineWidth = 5; g.beginPath(); for (let k = -3; k <= 3; k++) { g.moveTo(1000 + k * 20, 400); g.lineTo(1000 + k * 20, 560); } g.moveTo(920, 480); g.lineTo(1080, 480); g.stroke(); g.restore(); circ(g, 1000, 480, 66); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      }
      // the little tiled roof along the top
      roof(g, 700, 388, 1330, 70, 8, TILE, TILED, TILEL, lw);
      // azaleas at its foot
      seed = 33 + v;
      for (let k = 0; k < 6; k++) { const x = 90 + k * 245 + rnd() * 40; if (v && x > 520 && x < 900) continue; puffs(g, [[x, 650, 46], [x + 40, 662, 36], [x - 38, 664, 32]], LEAFD, 5); puffs(g, [[x - 4, 642, 34], [x + 34, 656, 24]], LEAF); for (let j = 0; j < 4; j++) flower(g, x - 30 + j * 22, 640 + (j % 2) * 14, 11, j % 2 ? "#ffd0e3" : "#ff6fa8"); }
    }, 0.8);
  }
  // a thatched farmhouse (minka): a deep hipped thatch roof in layered scallops, a smoke gable, timber and plaster,
  // a veranda, a water barrel, a vegetable bed and a blossom tree (smoke curls from the gable live, at MK.smoke)
  const MK = { w: 1300, h: 1000, smoke: [650, 150] };
  function minka() {
    return bake(MK.w, MK.h, (g) => {
      const lw = 7;
      shadow(g, 650, 992, 600, 12);
      // the blossom tree behind on the right
      bough(g, bez([1110, 760], [1120, 620], [1080, 540], [1120, 430], 6), 46, 20, lw);
      bloomCloud(g, [[1110, 380, 112], [1000, 440, 86], [1190, 450, 70]], BLOOM[2], 6, 63);
      // the walls: plaster panels between timber posts, shoji, the dark doorway with a noren
      rr(g, 200, 560, 900, 330, 4); fs(g, PLASTER, lw);
      for (const x of [200, 400, 650, 900, 1070]) { rr(g, x, 560, 30, 330, 4); fs(g, DARKW, 5); }
      rr(g, 200, 640, 900, 20, 3); fs(g, DARKW, 4);
      shoji(g, 240, 680, 150, 180, 4, 3, 3); shoji(g, 930, 680, 130, 180, 4, 3, 3);
      rr(g, 430, 670, 210, 220, 4); fs(g, "#5a3a32", lw);
      noren(g, 438, 676, 194, 110, INDIGO, 5, (x, y, s) => flower(g, x, y, s, CREAM));
      rr(g, 680, 680, 200, 180, 4); fs(g, "#f3dcb4", 5); g.strokeStyle = DARKW; g.lineWidth = 4; g.beginPath(); for (let k = 1; k < 8; k++) { g.moveTo(680 + k * 25, 680); g.lineTo(680 + k * 25, 860); } g.moveTo(680, 770); g.lineTo(880, 770); g.stroke();
      // the veranda
      rr(g, 170, 880, 960, 34, 6); fs(g, WOOD, lw); for (const x of [190, 640, 1100]) { rr(g, x, 910, 20, 60, 4); fs(g, DARKW, 4); }
      rr(g, 470, 912, 140, 40, 6); fs(g, STONE, 5);
      // the thatch: a hipped roof, layered in rows of scallops (each row a shade, a lighter lip), a ridge with its cap
      const roofP = () => { g.beginPath(); g.moveTo(90, 600); g.lineTo(330, 210); g.lineTo(970, 210); g.lineTo(1210, 600); g.quadraticCurveTo(650, 640, 90, 600); g.closePath(); };
      roofP(); g.fillStyle = THATCH; g.fill();
      g.save(); roofP(); g.clip();
      for (let r = 0; r < 7; r++) {
        const y = 250 + r * 54, sc = 30;
        g.beginPath(); for (let x = 60 + (r % 2) * sc; x < 1260; x += sc * 2) { g.moveTo(x - sc, y); g.quadraticCurveTo(x, y + 40, x + sc, y); }
        g.strokeStyle = THATCHD; g.lineWidth = 5; g.stroke();
        g.fillStyle = r % 2 ? "rgba(255,240,200,.18)" : "rgba(160,120,50,.12)"; g.fillRect(0, y, 1300, 54);
      }
      g.fillStyle = "rgba(255,250,230,.22)"; g.beginPath(); g.moveTo(330, 210); g.lineTo(520, 210); g.lineTo(260, 600); g.lineTo(90, 600); g.closePath(); g.fill();
      g.restore();
      roofP(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      g.beginPath(); g.moveTo(90, 600); g.quadraticCurveTo(650, 640, 1210, 600); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = THATCHD; g.lineWidth = 12; g.stroke();
      // the smoke gable on top: a little triangle of dark timber, the ridge cap with its crossed logs
      g.beginPath(); g.moveTo(540, 220); g.lineTo(650, 130); g.lineTo(760, 220); g.closePath(); fs(g, DARKW, lw);
      g.beginPath(); g.moveTo(580, 214); g.lineTo(650, 158); g.lineTo(720, 214); g.closePath(); fs(g, "#3d2a26", 4);
      rr(g, 300, 196, 700, 34, 12); fs(g, "#7f9c6a", lw);
      for (let k = 0; k < 6; k++) { const x = 360 + k * 116; g.beginPath(); g.moveTo(x - 24, 176); g.lineTo(x + 24, 236); g.moveTo(x + 24, 176); g.lineTo(x - 24, 236); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 7; g.stroke(); }
      // a water barrel, a vegetable bed with round cabbages, a lantern by the step
      g.beginPath(); g.moveTo(1150, 980); g.lineTo(1140, 880); g.lineTo(1250, 880); g.lineTo(1240, 980); g.closePath(); fs(g, WOOD, 5); for (const y of [905, 955]) { g.beginPath(); g.moveTo(1144, y); g.lineTo(1246, y); g.strokeStyle = DARKW; g.lineWidth = 6; g.stroke(); } ell(g, 1195, 880, 56, 12); fs(g, WATER, 4);
      rr(g, 20, 930, 200, 54, 12); fs(g, "#b58a66", 5);
      for (let k = 0; k < 4; k++) { circ(g, 50 + k * 46, 936, 22); fs(g, k % 2 ? LEAFL : LEAF, 4); circ(g, 50 + k * 46, 932, 9); g.fillStyle = "#d4efb0"; g.fill(); }
      chochin(g, 470, 620, 44, 62, "#ff6f5e", 4);
    }, 0.8);
  }
  // a little roadside shrine (hokora): a stone plinth, a tiny wooden house with a copper roof, a twisted rope with
  // zig-zag paper streamers, offering cups and flowers, a tiny torii in front
  function hokora() {
    return bake(440, 560, (g) => {
      const lw = 5;
      shadow(g, 220, 552, 190, 8);
      rr(g, 70, 470, 300, 84, 10); fs(g, STONED, lw); rr(g, 100, 430, 240, 50, 10); fs(g, STONE, lw);
      rr(g, 130, 250, 180, 186, 6); fs(g, WOOD, lw);
      rr(g, 160, 290, 120, 140, 4); fs(g, "#5a3a32", lw * 0.8);
      rr(g, 196, 330, 48, 70, 20); fs(g, "#f3dcb4", 4); circ(g, 220, 350, 12); fs(g, GOLD, 3);
      roof(g, 220, 254, 300, 110, 20, COPPER, COPPERD, COPPERL, lw);
      g.beginPath(); g.moveTo(130, 268); g.quadraticCurveTo(220, 296, 310, 268); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = THATCH; g.lineWidth = 8; g.stroke();
      for (const x of [160, 220, 280]) { g.beginPath(); g.moveTo(x, 282); g.lineTo(x + 10, 296); g.lineTo(x - 4, 310); g.lineTo(x + 8, 326); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 5; g.stroke(); }
      for (const x of [150, 290]) { rr(g, x - 14, 412, 28, 24, 6); fs(g, CREAM, 3.5); }
      for (const x of [96, 344]) { rr(g, x - 16, 380, 32, 92, 6); fs(g, "#5f7fa6", 4); puffs(g, [[x, 372, 20], [x - 14, 380, 14], [x + 14, 380, 14]], LEAF, 3.5); flower(g, x - 6, 366, 11, "#ff6fa8"); flower(g, x + 10, 376, 9, "#ffd0e3"); }
      // the tiny torii in front
      for (const x of [140, 300]) { rr(g, x - 9, 500, 18, 54, 4); fs(g, VERM, 3.5); }
      rr(g, 116, 496, 208, 14, 4); fs(g, INK, 3.5); rr(g, 128, 512, 184, 10, 3); fs(g, VERM, 3);
    }, 1.1);
  }
  // a raked-gravel garden: a raised gravel bed raked in long lines and in rings round two mossy rock groups, a little
  // pine with needle pads, a low bamboo fence tied with black cord along the front (1400 x 520, 0.8)
  function zenArt() {
    return bake(1400, 520, (g) => {
      const lw = 6, SAND = "#f1e8d4", RAKE = "#d2c3a0", ROCKS = [[420, 380, 1], [930, 400, 1.2]];
      ell(g, 700, 394, 680, 118); fs(g, "#d9c9a6", lw);   // the bed's raised edge
      const bed = () => { g.beginPath(); g.ellipse(700, 380, 680, 116, 0, 0, Math.PI * 2); };
      bed(); g.fillStyle = SAND; g.fill();
      g.save(); bed(); g.clip();
      g.strokeStyle = RAKE; g.lineWidth = 7; for (let y = 276; y < 520; y += 20) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(400, y - 8, 1000, y + 8, 1400, y); g.stroke(); }
      for (const [x, y, r] of ROCKS) for (let k = 4; k >= 1; k--) { g.beginPath(); g.ellipse(x, y, 124 * r + k * 30, 33 * r + k * 10, 0, 0, Math.PI * 2); g.fillStyle = SAND; g.fill(); g.strokeStyle = RAKE; g.lineWidth = 7; g.stroke(); }
      g.restore(); bed(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      // moss islands (a deeper green foot, little tufts) and the rocks on them
      for (const [x, y, r] of ROCKS) {
        const isl = () => ell(g, x, y + 4, 128 * r, 34 * r);
        isl(); g.fillStyle = MOSS; g.fill(); g.save(); isl(); g.clip(); ell(g, x + 10, y + 26 * r, 100 * r, 16 * r); g.fillStyle = MOSSD; g.fill(); g.restore(); isl(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        tuft(g, x - 118 * r, y + 16 * r, 24, 3, 2.5, MOSSD); tuft(g, x + 110 * r, y + 14 * r, 22, 3, 2.5, MOSSD);
        stoneF(g, x + 10, y + 12, 180 * r, 170 * r, 6, 0.8, r > 1.1);
        stoneF(g, x - 84 * r, y + 22, 76 * r, 62 * r, 5, 0.5, false);
      }
      stoneF(g, 670, 412, 90, 56, 5, 0, false);
      // the little pine: a crooked trunk and three flat pads of pointed needle tufts
      bough(g, bez([1200, 382], [1170, 300], [1240, 250], [1200, 180], 6), 26, 12, 5);
      const pad = (x, y, w) => {
        const build = () => { g.moveTo(x - w, y); g.quadraticCurveTo(x, y + w * 0.24, x + w, y); g.closePath(); for (let j = 0; j <= 8; j++) { const u = j / 8 * 2 - 1; leafPath(g, x + u * w * 0.84, y + 2, -Math.PI / 2 + u * 1.15, w * (0.52 - Math.abs(u) * 0.16), w * 0.32); } };
        g.beginPath(); build(); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.fillStyle = PINED; g.fill();
        g.save(); g.beginPath(); build(); g.clip();
        g.beginPath(); for (let j = 0; j <= 6; j++) { const u = j / 6 * 1.6 - 0.95; leafPath(g, x + u * w * 0.7, y - 2, -Math.PI / 2 + u * 1.0, w * (0.42 - Math.abs(u) * 0.12), w * 0.26); } g.fillStyle = PINE; g.fill();
        g.beginPath(); for (let j = 0; j <= 3; j++) { const u = -0.85 + j * 0.3; leafPath(g, x + u * w * 0.6, y - 8, -Math.PI / 2 + u * 0.9, w * 0.28, w * 0.18); } g.fillStyle = PINEL; g.fill();
        g.restore();
      };
      pad(1130, 236, 66); pad(1262, 246, 62); pad(1200, 176, 88);
      // a few fallen petals on the gravel
      g.beginPath(); for (const [x, y, a] of [[300, 330, 0.4], [560, 440, 2.2], [790, 330, 4.1], [1080, 440, 1.2], [180, 410, 5.1]]) petalPath(g, x, y, a, 14, 12);
      g.strokeStyle = O; g.lineWidth = 4.5; g.stroke(); g.fillStyle = "#ffc6d9"; g.fill();
      // the low bamboo fence along the front: bamboo posts with node rings, two rails, black cord ties at each post
      const FY = (k) => 470 + Math.sin(k / 8 * Math.PI) * 30;
      for (let k = 0; k < 9; k++) { const x = 110 + k * 147, y = FY(k); rr(g, x - 10, y - 74, 20, 84, 7); fs(g, "#c9ad62", 4.5); g.fillStyle = "#a88f48"; g.fillRect(x - 6, y - 44, 12, 4); g.fillStyle = "#e3d295"; g.fillRect(x - 6, y - 70, 5, 70); }
      for (const dy of [-56, -28]) {
        g.beginPath(); for (let k = 0; k <= 8; k++) { const x = 110 + k * 147, y = FY(k) + dy; k ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = "#cfb874"; g.lineWidth = 9; g.stroke();
        g.beginPath(); for (let k = 0; k <= 8; k++) { const x = 110 + k * 147, y = FY(k) + dy; g.moveTo(x - 7, y - 7); g.lineTo(x + 7, y + 7); g.moveTo(x + 7, y - 7); g.lineTo(x - 7, y + 7); } g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
      }
    }, 0.8);
  }
  // a row of clipped tea hedges: flat-topped rounded blocks edged in pointed leaf tips, a lighter clipped top, darker
  // tiers of leaves down the face, pale new shoots on top; (v1) a tea-picker's basket of fresh leaves at the foot
  function teaRow(v) {
    return bake(1300, 380, (g) => {
      const lw = 6;
      shadow(g, 650, 372, 630, 10);
      seed = 71 + v * 4;
      rr(g, 20, 330, 1260, 44, 14); fs(g, "#c9a37a", 5);
      g.fillStyle = "#b38a62"; for (let k = 0; k < 14; k++) { ell(g, 60 + k * 88 + rnd() * 30, 356 + rnd() * 8, 10, 4); g.fill(); }
      const M = v ? "#6fb865" : "#62ad5e", L = v ? "#9fd67e" : "#8fcf74", NEW = "#d4f2a8";
      for (const [x0, x1] of v ? [[40, 520], [552, 900], [932, 1262]] : [[38, 440], [472, 862], [894, 1262]]) {
        const yT = 150 + rnd() * 14, yB = 346, topY = (x) => yT - 4 - Math.sin((x - x0) / (x1 - x0) * Math.PI) * 14;
        const body = () => { g.moveTo(x0, yB); g.lineTo(x0, yT + 60); g.quadraticCurveTo(x0, yT, x0 + 56, yT - 4); g.quadraticCurveTo((x0 + x1) / 2, yT - 22, x1 - 56, yT - 4); g.quadraticCurveTo(x1, yT, x1, yT + 60); g.lineTo(x1, yB); g.closePath(); };
        const tips = [];
        for (let x = x0 + 30; x <= x1 - 30; x += 24) tips.push([x, topY(x) + 10, -Math.PI / 2 + (rnd() - 0.5) * 0.8, 30 + rnd() * 10]);
        for (let k = 0; k < 4; k++) { tips.push([x0 + 6, yT + 34 + k * 40, Math.PI + 0.3 - k * 0.12, 15]); tips.push([x1 - 6, yT + 34 + k * 40, -0.3 + k * 0.12, 15]); }
        tips.push([x0 + 16, yT + 8, -2.3, 26], [x1 - 16, yT + 8, -0.85, 26]);
        const build = () => { body(); for (const [x, y, a, l] of tips) leafPath(g, x, y, a, l, l * 0.5); };
        g.beginPath(); build(); g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke();
        g.beginPath(); build(); g.fillStyle = M; g.fill();
        g.save(); g.beginPath(); build(); g.clip();
        g.beginPath(); g.rect(x0 - 40, yT - 70, x1 - x0 + 80, 100); for (let x = x0 - 10; x <= x1 + 10; x += 20) leafPath(g, x, yT + 28, Math.PI / 2 + (rnd() - 0.5) * 0.6, 24 + rnd() * 6, 13); g.fillStyle = L; g.fill();
        for (const [y, c] of [[250, v ? "#64b060" : "#58a65a"], [296, "#4f9a57"]]) {
          g.beginPath(); g.rect(x0 - 40, y, x1 - x0 + 80, yB - y + 40); for (let x = x0 - 10; x <= x1 + 10; x += 19 + rnd() * 6) leafPath(g, x, y + 4 + (rnd() - 0.5) * 8, -Math.PI / 2 + (rnd() - 0.5) * 0.7, 24 + rnd() * 8, 13); g.fillStyle = c; g.fill();
        }
        g.beginPath(); g.rect(x1 - 40, yT - 70, 80, 400); for (let y = yT + 20; y < yB; y += 24) leafPath(g, x1 - 36, y, Math.PI + (rnd() - 0.5) * 0.6, 22, 12); g.fillStyle = "rgba(40,90,50,.2)"; g.fill();
        g.restore();
        for (let x = x0 + 50; x < x1 - 40; x += 46 + rnd() * 40) { const y = topY(x) + 4; g.beginPath(); leafPath(g, x, y, -Math.PI / 2 - 0.35, 22, 11); leafPath(g, x + 2, y, -Math.PI / 2 + 0.3, 20, 10); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.fillStyle = NEW; g.fill(); }
      }
      if (v) {   // a tea-picker's basket at the foot of the last row, heaped with fresh leaves
        const bx = 1120, by = 370;
        g.beginPath(); for (let k = 0; k < 7; k++) leafPath(g, bx - 33 + k * 11, by - 56, -Math.PI / 2 + (k - 3) * 0.32, 26, 14);
        g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.fillStyle = L; g.fill();
        const bsk = () => { g.beginPath(); g.moveTo(bx - 44, by - 62); g.lineTo(bx + 44, by - 62); g.lineTo(bx + 32, by); g.lineTo(bx - 32, by); g.closePath(); };
        bsk(); g.fillStyle = THATCH; g.fill();
        g.save(); bsk(); g.clip(); g.strokeStyle = THATCHD; g.lineWidth = 4; for (let y = by - 50; y < by; y += 12) { g.beginPath(); g.moveTo(bx - 50, y); g.lineTo(bx + 50, y); g.stroke(); }
        g.lineWidth = 3.5; for (let x = bx - 48; x < bx + 50; x += 14) { g.beginPath(); g.moveTo(x, by - 62); g.lineTo(x + (x - bx) * -0.25, by); g.stroke(); }
        g.fillStyle = "rgba(120,80,30,.18)"; g.fillRect(bx + 14, by - 70, 40, 80); g.restore();
        bsk(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        rr(g, bx - 48, by - 70, 96, 14, 6); fs(g, WOOD, 5);
      }
    }, 0.9);
  }
  // (prop audit) a blossom sprig over one end of a sign's roof beam: a twig, three blossoms, a bud and a leaf
  function sprig(g, x, y, s, side) {
    const P = (u, v) => [x + side * u * s, y + v * s];
    g.beginPath(); g.moveTo(...P(-12, 8)); g.quadraticCurveTo(...P(14, -4), ...P(38, 6)); g.moveTo(...P(14, 1)); g.lineTo(...P(24, -12));
    g.strokeStyle = O; g.lineWidth = 9 * s; g.stroke(); g.strokeStyle = BARKD; g.lineWidth = 4 * s; g.stroke();
    g.beginPath(); leafPath(g, ...P(30, 4), side > 0 ? 0.9 : Math.PI - 0.9, 22 * s, 11 * s); fs(g, LEAF, 2.5);
    bloom5(g, ...P(38, 6), 14 * s, "#ffbcd2", "#ee7ea4", { rot: 0.3, ol: 2.5 });
    bloom5(g, ...P(24, -12), 12 * s, "#ffd9e6", "#ee7ea4", { rot: 1.1, ol: 2.5 });
    bloom5(g, ...P(2, 6), 13 * s, "#ffbcd2", "#ee7ea4", { rot: 0.7, ol: 2.5 });
    circ(g, ...P(-14, 6), 5.5 * s); fs(g, "#ff9dbd", 2.5);
  }
  // a wooden signboard on two posts, under a little vermilion roof beam
  function signBoard(a, b, w, h, deco) {
    return bake(w, h, (g) => {
      shadow(g, w / 2, h - 6, w * 0.4, 6);
      for (const x of [w * 0.2, w * 0.8]) { rr(g, x - 9, h * 0.42, 18, h * 0.56, 6); fs(g, DARKW, 5); }
      g.beginPath(); g.moveTo(24, 40); g.quadraticCurveTo(w / 2, 22, w - 24, 40); g.lineTo(w - 24, h * 0.58); g.quadraticCurveTo(w / 2, h * 0.6, 24, h * 0.58); g.closePath(); fs(g, "#f3dcb4", 6);
      g.beginPath(); g.moveTo(16, 44); g.quadraticCurveTo(w / 2, 10, w - 16, 44); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = VERM; g.lineWidth = 12; g.stroke();
      words(g, a, w / 2, h * 0.3, w - 56, 42, O);
      if (b) words(g, b, w / 2, h * 0.46, w - 70, 28, "#a0644a");
      if (deco) deco(g);
    }, 1.3);
  }
  // carp streamers flying from a pole (three frames, so they ripple): black, red and blue carp, a pinwheel on top
  function koinobori(f) {
    return bake(560, 700, (g) => {
      shadow(g, 60, 694, 44, 6);
      rr(g, 50, 60, 20, 636, 6); fs(g, WOOD, 5);
      circ(g, 60, 46, 22); fs(g, GOLD, 5);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + f * 0.35; g.beginPath(); g.moveTo(60, 96); g.lineTo(60 + Math.cos(a) * 34, 96 + Math.sin(a) * 34); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = ["#ff6f5e", "#5fcfc0", GOLD][k % 3]; g.lineWidth = 5; g.stroke(); }
      [[INK, "#6e6470", 170, 420], ["#ff6f5e", "#ffb08a", 300, 360], ["#4f8fe0", "#9fd0f5", 430, 300]].forEach(([c, c2, y, len], k) => {
        const wv = (x) => Math.sin(x / len * Math.PI * 2 - f * 2.1 - k) * 16 * (x / len);
        const dy = (x) => y + wv(x) + x * 0.05;
        const body = () => {
          g.beginPath(); g.moveTo(72, dy(0) - 40);
          for (let x = 0; x <= len; x += 20) g.lineTo(72 + x, dy(x) - 40 + x * 0.03);
          g.lineTo(72 + len + 34, dy(len) - 52); g.lineTo(72 + len + 6, dy(len)); g.lineTo(72 + len + 34, dy(len) + 52);
          for (let x = len; x >= 0; x -= 20) g.lineTo(72 + x, dy(x) + 40 - x * 0.03);
          g.closePath();
        };
        body(); g.fillStyle = c; g.fill();
        g.save(); body(); g.clip(); g.fillStyle = c2; for (let x = 70; x < len; x += 46) for (const o of [-14, 14]) { g.beginPath(); g.arc(72 + x, dy(x) + o, 16, Math.PI * 0.1, Math.PI * 0.9); g.fill(); } g.restore();
        body(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        circ(g, 104, dy(30) - 6, 17); fs(g, CREAM, 4); circ(g, 104, dy(30) - 6, 7); g.fillStyle = INK; g.fill();
      });
    }, 0.8);
  }
  // a temari ball: bright thread wound round a ball in a star pattern, a gold band (the shine is drawn live, on top)
  const TBALL = [["#ff6f5e", "#ffd06e", CREAM], ["#5fcfc0", "#ff8fb0", CREAM], ["#b9a0f0", "#ffd06e", CREAM], ["#ff8fb0", "#5f9fe0", CREAM], ["#ffb04a", "#5fcfc0", CREAM]];
  function temari(c) {
    const [a, b, d] = TBALL[c];
    return bake(200, 200, (g) => {
      circ(g, 100, 100, 90); g.fillStyle = a; g.fill();
      g.save(); circ(g, 100, 100, 90); g.clip();
      g.lineWidth = 10;
      for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(100, 100, 90, 30, k * Math.PI / 4, 0, Math.PI * 2); g.strokeStyle = k % 2 ? b : d; g.stroke(); }
      g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 22 : 52, an = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(100 + Math.cos(an) * r, 100 + Math.sin(an) * r); } g.closePath(); g.fillStyle = b; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      circ(g, 100, 100, 14); g.fillStyle = d; g.fill();
      ell(g, 140, 140, 100, 90); g.fillStyle = "rgba(90,30,40,.14)"; g.fill();
      g.restore();
      circ(g, 100, 100, 88); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke();
      circ(g, 100, 100, 92); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
    });
  }

  // ---------- The Usual's own tea things (Jaime's gold-rimmed china cup and her brass dragon kettle) ----------
  // Read from the tea game's own art file against a stand-in window (as js/tieins.js does), so they always match. They
  // are kept here (not in the world's baked set), small. If the file can't be read, a stand-in cup is used.
  const TEA = { started: false, cup: null, kettle: null };
  function borrowTea() {
    if (TEA.started) return; TEA.started = true;
    (async () => {
      try {
        const r = await fetch("../house/js/tea-tin-art.js"); if (!r.ok) return;
        const win = {}; new Function("window", await r.text())(win);
        const TA = win.ART; if (!TA || !TA.cup) return;
        const svg = TA.cup("x").replace(/(class="c-liq"[^>]*?)fill="#fffdf8"/, '$1fill="#e3a560"').replace(/<path class="c-leaf"[^>]*\/>/, "");
        const ci = await A.svgImage(svg, 720, 552); if (ci) TEA.cup = A.mips(A.toCanvas(ci, 360, 276));
        if (TA.dragon) { const ki = await A.svgImage(TA.dragon(), 750, 540); if (ki) TEA.kettle = A.mips(A.toCanvas(ki, 375, 270)); }
      } catch (e) { /* no tea things: the stand-in cup is used */ }
    })();
  }

  // ---------- the far view: a spring sky, the great snowy peak, lilac ridges, blossom-dotted hills ----------
  let sky = null, now = 0, TR = null, WW = {}, SPR = null, DPRn = 1, LANT = null, PETALS = null;
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.3);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#74bdf0"); gr.addColorStop(0.5, "#b8ddf6"); gr.addColorStop(0.84, "#ffe1ea"); gr.addColorStop(1, "#fff0dc");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const TAU = Math.PI * 2;
    // THE GREAT SNOWY PEAK (Jaime, round 2: more mountain, generous snow caps): a broad Fuji-style cone with a flat
    // crater top, a big snowcap reaching half way down, its hem running down the gullies in long fingers, the shaded
    // side bluer, ridges down its flanks, a pink blush of spring evening on the sunny side, a forested skirt at its foot
    const pw = W * 0.78, ph = horizon * 0.88;
    const peak = A.bake(Math.ceil(pw * DPR), Math.ceil(ph * DPR), (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round";
      const cone = () => { c.beginPath(); c.moveTo(0, ph); c.quadraticCurveTo(pw * 0.33, ph * 0.5, pw * 0.455, ph * 0.035); c.quadraticCurveTo(pw * 0.5, ph * 0.015, pw * 0.545, ph * 0.035); c.quadraticCurveTo(pw * 0.67, ph * 0.5, pw, ph); c.closePath(); };
      cone(); c.fillStyle = "#8fa3dc"; c.fill();
      c.save(); cone(); c.clip();
      c.beginPath(); c.moveTo(pw * 0.5, 0); c.quadraticCurveTo(pw * 0.64, ph * 0.5, pw, ph); c.lineTo(pw, 0); c.closePath(); c.fillStyle = "#7d92cf"; c.fill();
      c.fillStyle = "rgba(255,190,210,.2)"; c.fillRect(0, 0, pw * 0.5, ph);
      // the snowcap: down to about half way, with long fingers of snow down the gullies
      const hem = (x) => { const d = Math.abs(x / pw - 0.5); return ph * (0.4 + d * 0.32); };
      c.beginPath(); c.moveTo(0, 0); c.lineTo(pw, 0);
      const NF = 15;
      for (let k = NF; k >= 0; k--) {
        const xa = pw * (0.2 + 0.6 * k / NF), xm = pw * (0.2 + 0.6 * (k - 0.5) / NF), long = (k * 7) % 3 === 0 ? 0.16 : (k % 2 ? 0.09 : 0.05);
        c.lineTo(xa, hem(xa)); if (k > 0) c.lineTo(xm, hem(xm) + ph * long);
      }
      c.closePath(); c.fillStyle = "#fdfbff"; c.fill();
      c.beginPath(); c.moveTo(pw * 0.5, 0); c.quadraticCurveTo(pw * 0.6, ph * 0.3, pw * 0.86, ph * 0.72); c.lineTo(pw, ph * 0.5); c.lineTo(pw, 0); c.closePath(); c.fillStyle = "rgba(170,185,235,.5)"; c.fill();   // the snow's shaded side
      c.strokeStyle = "rgba(110,120,180,.4)"; c.lineWidth = Math.max(1, pw * 0.0035);
      for (const [x0, x1] of [[0.47, 0.28], [0.49, 0.38], [0.515, 0.6], [0.53, 0.7], [0.545, 0.8]]) { c.beginPath(); c.moveTo(pw * x0, ph * 0.1); c.quadraticCurveTo(pw * (x0 + x1) / 2, ph * 0.5, pw * x1, ph * 0.92); c.stroke(); }
      c.fillStyle = "rgba(255,255,255,.65)"; for (const [x0, y0, x1] of [[0.44, 0.12, 0.4], [0.47, 0.08, 0.45]]) { c.beginPath(); c.moveTo(pw * x0, ph * y0); c.lineTo(pw * (x0 + 0.012), ph * y0); c.lineTo(pw * x1, ph * 0.3); c.closePath(); c.fill(); }   // sunlit snow ridges
      // the forested skirt: rounded blue-green treetops along its foot
      c.fillStyle = "#86a9b8"; c.beginPath(); c.moveTo(0, ph); for (let x = 0; x <= pw; x += pw / 40) c.lineTo(x, ph * 0.88 - Math.abs(Math.sin(x / pw * 31)) * ph * 0.025 - Math.max(0, 0.06 - Math.abs(x / pw - 0.5) * 0.2) * ph); c.lineTo(pw, ph); c.closePath(); c.fill();
      c.restore();
      cone(); c.strokeStyle = "rgba(100,90,150,.55)"; c.lineWidth = Math.max(1, pw * 0.0035); c.stroke();
    }, 1);
    const layer = (top, fill, line, extra, lw) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = lw || 2; c.stroke();
    }, 1);
    // far: lilac ridges with a fringe of tiny trees along their tops (scalloped)
    // LAYERED BLUE RANGES behind the valley (Jaime, round 2): a far pale range and a nearer deeper one, jagged peaks
    // with generous snow caps (their hems running down the gullies), the shaded faces bluer; they wrap, so tiles join
    const range = (list, base) => {
      const pk = list.map(([u, hh, ww]) => [u * w, h * hh, w * ww]);
      const top = (x) => { let m = h * base; for (const [px2, hh, ww] of pk) for (const o of [-w, 0, w]) { const d = Math.abs(x - px2 - o) / ww; if (d < 1) m = Math.min(m, h * base - (h * base - hh) * (1 - d) * (1 - 0.25 * d) - Math.sin(x * 0.21 + px2) * h * 0.004); } return m; };
      return { top, pk };
    };
    const snowy = (R, snow, shade) => (c) => {
      for (const [px2, hh, ww] of R.pk) for (const o of [-w, 0, w]) {
        const x0 = px2 + o; if (x0 + ww < 0 || x0 - ww > w) continue;
        c.beginPath(); c.moveTo(x0, hh); c.lineTo(x0 + ww, h); c.lineTo(x0 + ww * 0.15, h); c.closePath(); c.fillStyle = shade; c.fill();   // the shaded face
        const depth = (R.top(x0) - hh) + (h - hh) * 0.42;   // a big cap: down about four tenths of the peak
        c.beginPath(); c.moveTo(x0 - ww * 0.7, hh - 4);
        const n = 9; for (let k = 0; k <= n; k++) { const x = x0 - ww * 0.55 + ww * 1.1 * k / n, y = hh + depth * (0.55 + 0.45 * Math.cos((k / n - 0.5) * Math.PI)) * (k % 2 ? 1.25 : 0.85); c.lineTo(x, Math.max(R.top(x) + 2, y)); }
        c.lineTo(x0 + ww * 0.7, hh - 4); c.closePath(); c.fillStyle = snow; c.fill();
        c.beginPath(); c.moveTo(x0, hh); c.lineTo(x0 + ww * 0.5, hh + depth * 1.1); c.lineTo(x0 + ww * 0.2, hh + depth * 1.05); c.closePath(); c.fillStyle = "rgba(160,175,225,.45)"; c.fill();   // the cap's shaded side
      }
    };
    const R1 = range([[0.04, 0.1, 0.12], [0.16, 0.2, 0.09], [0.27, 0.06, 0.13], [0.4, 0.16, 0.1], [0.52, 0.04, 0.12], [0.63, 0.18, 0.09], [0.74, 0.08, 0.12], [0.87, 0.14, 0.1], [0.96, 0.03, 0.08]], 0.62);
    const far1 = layer(R1.top, "#c3d0f0", "rgba(110,120,180,.45)", snowy(R1, "#fbfcff", "#b2c1ea"));
    const R2 = range([[0.1, 0.3, 0.1], [0.22, 0.38, 0.08], [0.34, 0.26, 0.11], [0.47, 0.36, 0.08], [0.58, 0.28, 0.1], [0.7, 0.33, 0.09], [0.81, 0.24, 0.1], [0.93, 0.34, 0.08]], 0.7);
    const farTop = R2.top;
    const far = layer(farTop, "#a4b6e6", "rgba(100,105,165,.55)", (c) => { snowy(R2, "#fdfdff", "#93a7dc")(c); c.fillStyle = "#98acdf"; c.fillRect(0, h * 0.66, w, h); });
    seed = 7;
    // mid: green hills dotted with blossom clouds, a tiny pagoda on one of them
    const humps = []; for (let x = -40; x < w + 80; x += 90 + rnd() * 80) humps.push([x, 80 + rnd() * 70, 0.16 + rnd() * 0.14]);
    const midTop = (x) => { let m = h * 0.8; for (const [hx, r, hh] of humps) { const d = (x - hx) / r; if (Math.abs(d) < 1) m = Math.min(m, h * 0.8 - Math.sqrt(1 - d * d) * h * hh); } return m; };
    const mid = layer(midTop, "#b6dc96", "rgba(122,78,50,.55)", (c) => {
      c.fillStyle = "#a6d387"; c.fillRect(0, h * 0.74, w, h);
      for (let x = 10; x < w; x += 22 + rnd() * 26) {   // blossom clouds along the hilltops
        const y = midTop(x) + 4, r = h * (0.03 + rnd() * 0.025);
        c.beginPath(); for (const [dx, dy, k] of [[0, 0, 1], [-0.8, 0.3, 0.75], [0.8, 0.3, 0.75]]) { c.moveTo(x + dx * r + r * k, y + dy * r); c.arc(x + dx * r, y + dy * r, r * k, 0, TAU); }
        c.strokeStyle = "rgba(200,90,130,.55)"; c.lineWidth = 2; c.stroke(); c.fillStyle = rnd() < 0.6 ? "#ffc2d6" : "#ffe3ec"; c.fill();
      }
      const px0 = w * 0.36, py0 = midTop(w * 0.36) + 2, s = h * 0.05;   // the tiny pagoda
      c.fillStyle = "#e9866e"; c.strokeStyle = "rgba(122,78,50,.7)"; c.lineWidth = 1;
      for (let k = 0; k < 4; k++) { const yy = py0 - k * s * 0.7, ww = s * (1.3 - k * 0.2); c.beginPath(); c.moveTo(px0 - ww, yy - s * 0.3); c.quadraticCurveTo(px0, yy - s * 0.55, px0 + ww, yy - s * 0.3); c.lineTo(px0 + ww * 0.6, yy - s * 0.2); c.lineTo(px0 - ww * 0.6, yy - s * 0.2); c.closePath(); c.fillStyle = "#6f9f98"; c.fill(); c.stroke(); c.fillStyle = "#e9866e"; c.fillRect(px0 - ww * 0.35, yy - s * 0.2, ww * 0.7, s * 0.4); }
      c.beginPath(); c.moveTo(px0, py0 - s * 2.6); c.lineTo(px0, py0 - s * 3.4); c.strokeStyle = "#e8a53a"; c.lineWidth = 1.5; c.stroke();
    });
    // near: a soft green rise with a row of blossom trees (pink and white), little trunks under them
    const nearTop = (x) => h * 0.88 + Math.sin(x / w * TAU * 4 + 2) * h * 0.03 + Math.sin(x / w * TAU * 11) * h * 0.01;
    const near = layer(nearTop, "#a9d68a", "rgba(122,78,50,.8)", null);
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, 0); nc.lineJoin = "round";
    let nearMin = h;
    for (let x = 20; x < w - 20; x += 40 + rnd() * 70) {
      const y = nearTop(x) + 3, r = h * (0.05 + rnd() * 0.035), pink = rnd() < 0.65;
      nearMin = Math.min(nearMin, y - r * 2.6);
      nc.beginPath(); nc.moveTo(x, y); nc.lineTo(x, y - r * 1.2); nc.strokeStyle = O; nc.lineWidth = 3.4; nc.stroke(); nc.strokeStyle = "#a27a78"; nc.lineWidth = 1.8; nc.stroke();
      nc.beginPath(); for (const [dx, dy, k] of [[0, -1.7, 1], [-0.75, -1.25, 0.7], [0.75, -1.25, 0.7], [0, -1.1, 0.7]]) { nc.moveTo(x + dx * r + r * k, y + dy * r); nc.arc(x + dx * r, y + dy * r, r * k, 0, TAU); }
      nc.strokeStyle = "rgba(122,78,50,.75)"; nc.lineWidth = 2.8; nc.stroke(); nc.fillStyle = pink ? "#ffb3cd" : "#ffe6ee"; nc.fill();
      nc.beginPath(); nc.arc(x - r * 0.35, y - r * 2.15, r * 0.3, 0, TAU); nc.arc(x + r * 0.1, y - r * 2.35, r * 0.18, 0, TAU); nc.fillStyle = pink ? "#ffd3e2" : "#fffafb"; nc.fill();
    }
    const hh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,240,246,0)"); gr.addColorStop(0.4, "rgba(255,240,246,.5)"); gr.addColorStop(1, "rgba(255,240,246,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f) => { let v = 1e9; for (let x = 0; x <= w; x += 3) v = Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far1, span(R1.top), h), crop(far, span(farTop), h), crop(mid, span(midTop) - h * 0.1, h), crop(near, Math.min(nearMin, span(nearTop)), h)];
    // the canopy's shade, for the top of the view in the tunnel
    const shade = A.bake(64, Math.max(8, Math.round(H * 0.5)), (c, sw, sh) => {
      const gr = c.createLinearGradient(0, 0, 0, sh); gr.addColorStop(0, "rgba(150,50,100,.26)"); gr.addColorStop(1, "rgba(150,50,100,0)"); c.fillStyle = gr; c.fillRect(0, 0, sw, sh);
    }, 1);
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, peak, pw, ph, shade,
      sun: SC.sunArt(H * 0.4 * DPR / 200),
      clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.14, 0.17, 0.22][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  const KIT = () => window.SCENE.kit;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    g.drawImage(sky.grad, 0, 0, sky.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    const sr = H * 0.2, sunX = mod(W * 0.2 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.3 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    for (let i = 0; i < 5; i++) {
      const cl = sky.clouds[i % 4], cw = cl.w, sp = 0.05 + (i % 2) * 0.04;
      const x = mod(i * W * 0.47 + 80 - skyX * sp + t * (3 + i), W + cw * 2) - cw;
      g.drawImage(cl.img, px(x, DPR), px(horizon * (0.06 + (i % 3) * 0.12), DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    // the far pale range, then the great snowy peak in front of it, far off and steady (barely moving as you turn: it
    // comes round again every so often, so it stands over the valley from most of the lap)
    const hy = horizon - sky.h + 2;
    const L0 = sky.layers[0], off0 = px(mod(-skyX * 0.018, sky.w), DPR);
    for (let k = -1; k <= 1; k++) { const ox = off0 + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L0.img, ox, hy + L0.y, sky.w, L0.h); }
    const pkX = mod(W * 0.62 - skyX * 0.025, W * 2.0) - W * 0.8;
    if (pkX < W && pkX + sky.pw > 0) g.drawImage(sky.peak, px(pkX, DPR), px(horizon - sky.ph + H * 0.03, DPR), sky.pw, sky.ph);
    KIT().birds(g, W, H, horizon, t, skyX, 2, "rgba(110,80,110,.6)");
    [0.06, 0.2, 0.4].forEach((sp, li0) => {
      const li = li0 + 1, L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y, sky.w, L.h); }
    });
    g.fillStyle = "#a9d68a"; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }

  // ---------- the road ----------
  const GRAVEL = ["#efe2ca", "#e8d9bf"], PETALG = ["#f9d3de", "#f5c9d6"], GRASS = ["#c6e59d", "#bcdd92"],
    ROAD = ["#dccbb0", "#d1c0a4"], TROAD = ["#e9cdc4", "#e2c3ba"], KERB = ["#ea5a40", "#fffaf3"], PAINT = "#fffaf3",
    PLANK = ["#ecc58e", "#e2b87e"], WATERS = ["#86d3e3", "#7ecbdc"];
  const GROUND = { village: GRAVEL, lane: GRAVEL, court: GRAVEL, tunnel: PETALG, torii: GRAVEL, temple: GRASS, falls: GRASS, terrace: GRASS, ridge: GRASS, descent: GRASS, onsen: GRASS, pond: GRASS };
  const VERGE = { tunnel: "#f0b3c6", village: "#dccab0", lane: "#dccab0", torii: "#dccab0" };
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
  // the pond and the stream: slowly drifting bands of water, a mossy stone bank, ripple glints
  const flow = (i, C) => C[mod(Math.floor(i / 4 - now * 1.6), 2)];
  function water(g, x1, y1, w1, x2, y2, w2, side, r, i) {
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] - 0.16, r[0], mod(i, 3) ? "#b7b0a4" : "#a9a296");
    band(g, x1, y1, w1, x2, y2, w2, side, r[0], r[0] + o * 2, O);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] + o * 2, r[1], flow(i, WATERS));
    if (mod(i, 6) === 0) band(g, x1, y1, w1, x2, y2, w2, side, r[0] + 0.6 + mod(i * 0.37, 2.4), r[0] + 1.0 + mod(i * 0.37, 2.4), "rgba(255,255,255,.4)");
  }
  // fallen petals lying on the ground and on the road, fixed to their road piece
  const PCOL = ["#ffb3cb", "#fff0f4", "#ff9dbd", "#ffd6e3"];
  // (petals as little four-point lozenges, two colours per road piece, each colour filled in one go)
  function flecks(g, s, x1, y1, w1, x2, y2, w2, n, road) {
    if (y1 - y2 < 1.2 || w1 < 24) return;
    const sq = Math.min(1, (y1 - y2) / Math.max(1, w1 * 0.05)) * 0.5;
    for (let c = 0; c < 2; c++) {
      g.beginPath();
      for (let k = c; k < n; k += 2) {
        const u = road ? mod(s.i * 0.37 + k * 0.61, 1.8) - 0.9 : (1.25 + mod(s.i * 0.61 + k * 1.37, 3.4)) * ((s.i + k) % 2 ? 1 : -1);
        const pc = mod(k * 0.43 + s.i * 0.11, 1), x = lerp(x1, x2, pc) + u * lerp(w1, w2, pc), y = lerp(y1, y2, pc), L = Math.max(1.6, w1 * 0.03), h = Math.max(0.7, L * sq);
        const ca = Math.cos((k - 1) * 0.6), sa = Math.sin((k - 1) * 0.6);
        g.moveTo(x + ca * L, y + sa * h); g.lineTo(x - sa * L * 0.4, y + ca * h); g.lineTo(x - ca * L, y - sa * h); g.lineTo(x + sa * L * 0.4, y - ca * h); g.closePath();
      }
      g.fillStyle = PCOL[(s.i + c * 2) % 4]; g.fill();
    }
  }
  // ---------- the ground's texture: lying flat on the ground, fixed to their road piece ----------
  // hsh(i, k): a steady 0..1 for road piece i, item k (so nothing flickers or swims)
  const hsh = (i, k) => mod(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453, 1);
  // a flat oval on the ground at u road half-widths out, pc of the way along the piece, r half-widths across
  function flat(g, x1, y1, w1, x2, y2, w2, u, pc, r, sq) {
    const w = lerp(w1, w2, pc), rx = r * w, ry = Math.min(rx * (sq || 0.62), r * (y1 - y2) / 0.154);
    g.moveTo(lerp(x1, x2, pc) + u * w + rx, lerp(y1, y2, pc)); g.ellipse(lerp(x1, x2, pc) + u * w, lerp(y1, y2, pc), rx, Math.max(0.4, ry), 0, 0, Math.PI * 2);
  }
  const wetAt = (s, u) => { const w = u > 0 ? s.watR : s.watL; return w && Math.abs(u) > w[0] - 0.2; };
  // the grass: clover and moss patches (two-tone), petal drifts with a deeper pink under-edge, little white and gold
  // flowers, tufts; a stepping-stone path wandering along one side; on the gravel: raked lines and moss-edged stones
  function groundPlan(s, i, grass) {
    const nP = grass ? 3 : 1, P = [], D = [];
    for (let k = 0; k < nP; k++) { if (hsh(i, k) < (grass ? 0.55 : 0.75)) continue; const sd = hsh(i, k + 7) < 0.5 ? -1 : 1, u = sd * (1.3 + hsh(i, k + 3) * 5.5); if (!wetAt(s, u)) P.push([u, hsh(i, k + 11), 0.16 + hsh(i, k + 5) * 0.3]); }
    for (let k = 0; k < 2; k++) { if (hsh(i, k + 20) < 0.62) continue; const sd = hsh(i, k + 21) < 0.5 ? -1 : 1, u = sd * (1.24 + Math.pow(hsh(i, k + 22), 2) * 4.2); if (!wetAt(s, u)) D.push([u, hsh(i, k + 23), 0.12 + hsh(i, k + 24) * 0.22]); }
    return { grass, P, D };
  }
  function groundBits(g, s, x1, y1, w1, x2, y2, w2, W, z) {
    const dy = y1 - y2, i = s.i;
    if (dy < 0.35 || w1 < 6) return;
    const grass = GROUND[z] === GRASS, gravel = GROUND[z] === GRAVEL, near = w1 > 60;
    if (gravel) {   // raked gravel: soft ridges running along beside the road (they meet at the far end, like a rake drew them)
      for (const a of [1.42, 1.72, 2.02, 2.32, 2.62]) pair(g, x1, y1, w1, x2, y2, w2, a, a + 0.035, "rgba(255,250,235,.55)");
      for (const a of [1.46, 1.76, 2.06, 2.36, 2.66]) pair(g, x1, y1, w1, x2, y2, w2, a, a + 0.02, "rgba(160,130,95,.16)");
    }
    // moss and clover patches: a darker under-colour, a lighter top
    // (the patches' and drifts' places, once per road piece and ground: the heat pass, 2026-12-27)
    let pl = s._bg; if (!pl || pl.grass !== grass) pl = s._bg = groundPlan(s, i, grass);
    const P = pl.P;
    if (P.length) {
      g.beginPath(); for (const [u, pc, r] of P) flat(g, x1, y1, w1, x2, y2, w2, u, pc, r); g.fillStyle = grass ? "#acd889" : "#cfd8a8"; g.fill();
      g.beginPath(); for (const [u, pc, r] of P) flat(g, x1, y1, w1, x2, y2, w2, u - r * 0.15, pc + 0.1, r * 0.62); g.fillStyle = grass ? "#d4efb0" : "#b6d38f"; g.fill();
    }
    // petal drifts: a heap of pink with its shaded under-edge (the depth), mostly near the verge and round the trees
    const D = pl.D;
    if (D.length) {
      g.beginPath(); for (const [u, pc, r] of D) flat(g, x1, y1, w1, x2, y2, w2, u, pc - 0.12, r * 1.05); g.fillStyle = "#e898b2"; g.fill();
      g.beginPath(); for (const [u, pc, r] of D) flat(g, x1, y1, w1, x2, y2, w2, u, pc, r); g.fillStyle = "#ffc3d5"; g.fill();
      g.beginPath(); for (const [u, pc, r] of D) flat(g, x1, y1, w1, x2, y2, w2, u - r * 0.25, pc + 0.18, r * 0.5); g.fillStyle = "#ffe4ec"; g.fill();
    }
    // little flowers (white and gold) dotted in the grass, and tufts close up
    if (grass && near) {
      g.beginPath();
      for (let k = 0; k < 4; k++) { const sd = (k + i) % 2 ? 1 : -1, u = sd * (1.3 + hsh(i, k + 30) * 4), pc = hsh(i, k + 31); if (wetAt(s, u)) continue; const w = lerp(w1, w2, pc), x = lerp(x1, x2, pc) + u * w, y = lerp(y1, y2, pc), r = Math.max(0.8, w * 0.012); if (x < -r || x > W + r) continue; g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); g.moveTo(x + r * 3.2, y + r * 0.4); g.arc(x + r * 2.2, y + r * 0.4, r, 0, Math.PI * 2); }
      g.fillStyle = "#fffdf4"; g.fill();
      g.strokeStyle = "#7fb35e"; g.lineWidth = Math.max(0.8, w1 * 0.006); g.beginPath();
      for (let k = 0; k < 5; k++) { const sd = (k + i) % 2 ? -1 : 1, u = sd * (1.25 + hsh(i, k + 40) * 3.6), pc = hsh(i, k + 41); if (wetAt(s, u)) continue; const w = lerp(w1, w2, pc), x = lerp(x1, x2, pc) + u * w, y = lerp(y1, y2, pc), h = w * 0.035; if (x < -h || x > W + h) continue; g.moveTo(x - h * 0.5, y); g.lineTo(x - h * 0.7, y - h); g.moveTo(x, y); g.lineTo(x, y - h * 1.3); g.moveTo(x + h * 0.5, y); g.lineTo(x + h * 0.8, y - h * 0.9); }
      g.stroke();
    }
    // a stepping-stone path wandering along beside the road (both sides take turns), and lone stones on the gravel
    if ((grass || gravel) && i % 2 === 0) {
      const sd = Math.floor(i / 160) % 2 ? 1 : -1, u = sd * (gravel ? 1.55 + 0.25 * Math.sin(i * 0.11) : 2.2 + 0.7 * Math.sin(i * 0.045)), r = 0.11 + hsh(i, 50) * 0.04;
      if (!wetAt(s, u) && !(grass && hsh(Math.floor(i / 40), 51) < 0.35)) {
        g.beginPath(); flat(g, x1, y1, w1, x2, y2, w2, u, 0.3, r * 1.12); g.fillStyle = O; g.fill();
        g.beginPath(); flat(g, x1, y1, w1, x2, y2, w2, u, 0.36, r); g.fillStyle = STONE; g.fill();
        g.beginPath(); flat(g, x1, y1, w1, x2, y2, w2, u - r * 0.2, 0.48, r * 0.55); g.fillStyle = STONEL; g.fill();
        if (near) { g.beginPath(); flat(g, x1, y1, w1, x2, y2, w2, u + r * 0.7, 0.3, r * 0.35); g.fillStyle = MOSS; g.fill(); }
      }
    }
  }
  // the road: dressed stone paving (ishidatami) - soft joints across, staggered joints along, never stripes
  function paving(g, s, x1, y1, w1, x2, y2, w2) {
    const dy = y1 - y2; if (dy < 1.6 || w1 < 40) return;
    const i = s.i, lw = Math.max(0.6, dy * 0.05);
    g.strokeStyle = "rgba(140,110,90,.16)"; g.lineWidth = lw; g.beginPath();
    g.moveTo(x1 - w1 * 0.98, y1); g.lineTo(x1 + w1 * 0.98, y1);
    for (let u = -1 + (i % 3) * 0.24 + 0.16; u < 0.98; u += 0.72) { if (Math.abs(Math.abs(u) - 0.666) < 0.05) continue; g.moveTo(x1 + u * w1, y1); g.lineTo(x2 + u * w2, y2); }
    g.stroke();
    if (w1 > 120) {   // a lighter worn top on a few stones
      g.fillStyle = "rgba(255,248,235,.22)"; g.beginPath();
      for (let k = 0; k < 2; k++) { const u = -0.8 + hsh(i, k + 60) * 1.6; flat(g, x1, y1, w1, x2, y2, w2, u, 0.5, 0.1, 0.5); }
      g.fill();
    }
  }
  // THE STONE TEMPLE PATH (Jaime's round 2 wish: brick and stone roads with moss): up the shrine approach under the
  // torii and round past the pagoda, the road is paved in big granite flagstones, laid staggered, each its own grey with
  // a lighter worn top, moss growing green in the joints and a little clump of it at a corner here and there; a grey
  // stone kerb instead of the painted one
  const FLAG = ["#d3cdc1", "#c7c0b2", "#dcd7cc", "#bfb7a8", "#cbc5b9"], FLAGJ = "#9aa070", MOSSJ = "#8cc063", MOSSJL = "#b2dc86";
  const quadP = (g, x1, y1, w1, x2, y2, w2, ua, ub, pa, pb) => { const xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb), ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb); g.moveTo(xa + ua * wa, ya); g.lineTo(xa + ub * wa, ya); g.lineTo(xb + ub * wb, yb); g.lineTo(xb + ua * wb, yb); g.closePath(); };
  function flagstones(g, s, x1, y1, w1, x2, y2, w2) {
    const dy = y1 - y2, i = s.i;
    if (dy < 1.1 || w1 < 24) {
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, FLAG[i % 2 ? 0 : 4]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.5, dy * 0.22), x1 - w1, y1 - Math.max(0.5, dy * 0.22), FLAGJ);
      return;
    }
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, FLAGJ);
    const gap = Math.max(0.007, 0.8 / w1), gp = Math.min(0.08, 0.6 / dy), off = (i % 2) * 0.25, n = 4;
    for (let k = -1; k < n; k++) {
      const ua = Math.max(-1, -1 + (k + off * 2) * 2 / n) + gap, ub = Math.min(1, -1 + (k + off * 2 + 1) * 2 / n) - gap; if (ub <= ua + gap) continue;
      const hv = hsh(i, k + 11);
      g.beginPath(); quadP(g, x1, y1, w1, x2, y2, w2, ua, ub, gp, 1 - gp); g.fillStyle = FLAG[(hv * FLAG.length) | 0]; g.fill();
      if (dy > 2.5) { g.beginPath(); quadP(g, x1, y1, w1, x2, y2, w2, ua + (ub - ua) * 0.12, ub - (ub - ua) * 0.3, 0.4, 1 - gp * 1.6); g.fillStyle = "rgba(255,255,255,.2)"; g.fill(); }
      if (dy > 4 && hv > 0.86) { g.beginPath(); g.moveTo(lerp(x1, x2, 0.2) + (ua + (ub - ua) * 0.3) * lerp(w1, w2, 0.2), lerp(y1, y2, 0.2)); g.lineTo(lerp(x1, x2, 0.6) + (ua + (ub - ua) * 0.55) * lerp(w1, w2, 0.6), lerp(y1, y2, 0.6)); g.strokeStyle = "rgba(110,100,90,.35)"; g.lineWidth = Math.max(0.8, w1 * 0.004); g.stroke(); }   // a hairline crack
      if (hv < 0.55) {   // moss in its joints: along its near edge or its side, a clump at a corner
        g.beginPath(); if (hv < 0.3) quadP(g, x1, y1, w1, x2, y2, w2, ua - gap, ub + gap, 0, gp * 1.7); else quadP(g, x1, y1, w1, x2, y2, w2, ub - gap * 0.6, ub + gap * 1.6, 0, 1); g.fillStyle = MOSSJ; g.fill();
        if (dy > 3 && hv < 0.15) { g.beginPath(); flat(g, x1, y1, w1, x2, y2, w2, ua + 0.02, gp + 0.05, (ub - ua) * 0.1, 0.5); g.fillStyle = MOSSJL; g.fill(); }
      }
    }
  }
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone, k5 = Math.floor(i / 5) % 2;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (s.deck) {   // the arched bridge: the pond right across underneath, plank deck, vermilion edge beams
      g.fillStyle = flow(i, WATERS); g.fillRect(0, y2, W, y1 - y2);
      if (mod(i, 5) === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 + mod(i * 0.41, 3), 2.6 + mod(i * 0.41, 3), "rgba(255,255,255,.45)");
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.16, VERM);
      pair(g, x1, y1, w1, x2, y2, w2, 1.16, 1.16 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.0 + o, VERMD);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#c99a62");
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.85)");
      flecks(g, s, x1, y1, w1, x2, y2, w2, 2, true);
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    const G = GROUND[z] || GRAVEL, tun = z === "tunnel";
    g.fillStyle = G[k5]; g.fillRect(0, y2, W, y1 - y2);
    if (s.watR) water(g, x1, y1, w1, x2, y2, w2, 1, s.watR, i);
    if (s.watL) water(g, x1, y1, w1, x2, y2, w2, -1, s.watL, i);
    groundBits(g, s, x1, y1, w1, x2, y2, w2, W, z);
    flecks(g, s, x1, y1, w1, x2, y2, w2, tun ? 7 : 3, false);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, VERGE[z] || "#a9d384");
    if (s.stone) {   // the stone temple path: grey stone kerbs, granite flagstones, no paint
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, ["#a9a397", "#c9c3b7"][Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
      flagstones(g, s, x1, y1, w1, x2, y2, w2);
      drifts(g, s, x1, y1, w1, x2, y2, w2);
      window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : (tun ? TROAD : ROAD)[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    paving(g, s, x1, y1, w1, x2, y2, w2);
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    if (tun) {
      flecks(g, s, x1, y1, w1, x2, y2, w2, 4, true);
      const a0 = TR ? TR.stretch.tunnel - 6 : 0, dp = s.deep == null ? 1 : s.deep;
      // the shade of each arch's canopy across the road, and sunlight dappling through between them
      if (mod(i - a0, 4) === 0) { g.globalAlpha = 0.6 * dp; poly(g, 0, y1, W, y1, W, y2, 0, y2, "rgba(160,60,110,.16)"); g.globalAlpha = 1; }
      else for (let k = 0; k < 2; k++) {
        const u = mod(i * 0.73 + k * 1.9, 3.2) - 1.6, hw = 0.16 + mod(i * 0.31 + k, 0.14), q = 0.5 + 0.5 * Math.sin(now * 0.9 + i * 0.7 + k);
        g.globalAlpha = (0.25 + 0.25 * q) * dp; poly(g, x1 + (u - hw) * w1, y1, x1 + (u + hw) * w1, y1, x2 + (u + hw) * w2, y2, x2 + (u - hw) * w2, y2, "#fffbe8"); g.globalAlpha = 1;
      }
    }
    drifts(g, s, x1, y1, w1, x2, y2, w2);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  // a drift of fallen petals on the road: a soft pink heap with petals dotted over it, across a few road pieces
  function drifts(g, s, x1, y1, w1, x2, y2, w2) {
    const L = TR && TR.obstacles && TR.obstacles.list; if (!L) return;
    const z0 = s.i * TR.SEG, z1 = z0 + TR.SEG;
    for (const o of L) {
      if (o.kind !== "drift" || !o.on) continue;
      const zs = o.z - o.len / 2;
      let a = (z0 - zs) / o.len, b = (z1 - zs) / o.len;
      if (b <= 0 || a >= 1) { const LEN = TR.LEN; a = (z0 + LEN - zs) / o.len; b = (z1 + LEN - zs) / o.len; if (b <= 0 || a >= 1) { a = (z0 - LEN - zs) / o.len; b = (z1 - LEN - zs) / o.len; if (b <= 0 || a >= 1) continue; } }
      const sh = (u) => Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.35);
      const ua = clamp(a, 0, 1), ub = clamp(b, 0, 1), pa = (ua - a) / (b - a), pb = (ub - a) / (b - a);
      const ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb), xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb);
      const ha = o.w * 0.5 * sh(ua), hb = o.w * 0.5 * sh(ub);
      poly(g, xa + (o.x - ha - 0.03) * wa, ya, xa + (o.x + ha + 0.03) * wa, ya, xb + (o.x + hb + 0.03) * wb, yb, xb + (o.x - hb - 0.03) * wb, yb, O);
      poly(g, xa + (o.x - ha) * wa, ya, xa + (o.x + ha) * wa, ya, xb + (o.x + hb) * wb, yb, xb + (o.x - hb) * wb, yb, "#ffb8cf");
      poly(g, xa + (o.x - ha * 0.75) * wa, ya, xa + (o.x + ha * 0.6) * wa, ya, xb + (o.x + hb * 0.6) * wb, yb, xb + (o.x - hb * 0.75) * wb, yb, "#ffd3e1");
      if (w1 > 30) for (let k = 0; k < 5; k++) { const u = o.x + (mod(k * 0.37 + s.i * 0.21, 1) - 0.5) * ha * 1.6, pc = mod(k * 0.53, 1); g.fillStyle = PCOL[k % 4]; g.beginPath(); g.ellipse(lerp(xa, xb, pc) + u * lerp(wa, wb, pc), lerp(ya, yb, pc), Math.max(1.5, w1 * 0.025), Math.max(0.8, (ya - yb) * 0.3), k, 0, Math.PI * 2); g.fill(); }
    }
  }
  // the boost pads: a vermilion pad, cream chevrons lighting up one after another
  const PADC = [GOLD, "#ffb8cf", CREAM, "#ffd06e"];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, VERMD);
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]].forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  // how far ahead of you a sprite's road piece is (negative: just behind, still in view)
  function ahead(sp) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || sp.seg == null) return 999;
    const d = mod(sp.seg - TR.at(me.z).i, TR.N); return d > TR.N / 2 ? d - TR.N : d;
  }
  // a big piece close to the camera eases out over a few road pieces instead of vanishing in one frame
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  function sway(g, m, sx, sy, w, clip, k) {
    const h = w * m[0].height / m[0].width;
    if (sy - h > clip || w < 1.5 || sx + w < 0 || sx - w > g.canvas.width / DPRn) return;
    const clipIt = clip < sy; if (clipIt) { g.save(); g.beginPath(); g.rect(sx - w * 2, sy - h * 2, w * 4, clip - sy + h * 2); g.clip(); }
    g.save(); g.translate(sx, sy); g.transform(1, 0, k, 1, 0, 0); g.drawImage(A.pick(m, w * DPRn), -w / 2, -h, w, h); g.restore();
    if (clipIt) g.restore();
  }
  function puffAt(g, x, y, r, a) { g.globalAlpha = a; g.drawImage(SPR.bpuff, x - r, y - r * 0.87, r * 2, r * 1.75); g.globalAlpha = 1; }
  function steam(g, x, y, s, t, ph, n) {   // steam curling up, rising, swelling and fading
    for (let j = 0; j < (n || 3); j++) { const q = mod(t * 0.45 + j / (n || 3) + ph, 1); puffAt(g, x + Math.sin(q * 5 + j + ph) * s * 0.4, y - q * s * 3.2, s * (0.35 + q * 0.7), 0.8 * (1 - q)); }
  }
  // a baked paper lantern with its glow, centred at x, y, s across
  function lant(g, x, y, s, c) { if (s < 2) return; const m = LANT[mod(c, LANT.length)], im = A.pick(m, s * 1.8 * DPRn); g.drawImage(im, x - s * 0.9, y - s * 0.9, s * 1.8, s * 1.8); }
  let VK = 0, fT = -1;
  function frameStart(g, t) {
    if (t === fT) return; fT = t;
    const cw = g.canvas.width / DPRn, chh = g.canvas.height / DPRn, hz = Math.round(chh * 0.42);
    VK = (chh - hz) / (1300 * cw / 2);   // screen pixels up per world unit, per road half-width pixel
  }
  // a string of paper lanterns right across the road, from post to post, swaying a little
  function lstring(g, sp, sx, sy, ww, clip, t, draw, SP) {
    const rw = ww, vk = VK * rw, xs = [sx - 1.62 * rw, sx + 1.62 * rw], top = sy - 2300 * vk;
    const a = nearFade(sp, -3, 0); if (a <= 0 || top > clip) return;
    g.globalAlpha = a;
    for (const x of xs) draw(SP.blpole, x, sy, rw * 260 / 1300, clip);
    const sag = 340 * vk, lw = Math.max(0.8, rw * 0.018), sw = Math.sin(t * 1.3 + sp.ph) * 40 * vk;
    g.beginPath(); g.moveTo(xs[0], top); g.quadraticCurveTo(sx + sw, top + sag * 2, xs[1], top);
    g.strokeStyle = O; g.lineWidth = lw * 1.8; g.stroke(); g.strokeStyle = "#fbe7c0"; g.lineWidth = lw * 0.8; g.stroke();
    const n = 9, s = Math.max(3, rw * 0.17), stepK = rw < 5 ? 2 : 1;
    if (rw >= 2) for (let k = 1; k < n; k += stepK) {
      const u = k / n, x = (1 - u) * (1 - u) * xs[0] + 2 * u * (1 - u) * (sx + sw) + u * u * xs[1], y = top + 2 * u * (1 - u) * sag * 2;
      const dx = Math.sin(t * 2 + k + sp.ph) * s * 0.08;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + s * 0.4); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      lant(g, x + dx, y + s * 0.85, s, k + Math.round(sp.ph));
    }
    g.globalAlpha = 1;
  }
  // a little gold wind bell hanging off an eave tip, swinging
  function windBell(g, x, y, s, t, ph) {
    if (s < 1.5) return;
    const a = Math.sin(t * 3.1 + ph) * 0.35, bx = x + Math.sin(a) * s * 1.2, by = y + Math.cos(a) * s * 1.2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(bx, by); g.strokeStyle = O; g.lineWidth = Math.max(0.7, s * 0.12); g.stroke();
    g.save(); g.translate(bx, by); g.rotate(-a);
    g.beginPath(); g.moveTo(-s * 0.5, s * 0.8); g.quadraticCurveTo(-s * 0.5, -s * 0.1, 0, -s * 0.1); g.quadraticCurveTo(s * 0.5, -s * 0.1, s * 0.5, s * 0.8); g.closePath();
    g.fillStyle = GOLD; g.fill(); if (s > 3) { g.strokeStyle = O; g.lineWidth = Math.max(0.7, s * 0.14); g.stroke(); }
    g.restore();
  }
  // a koi gliding in a slow loop round its spot, a ripple ring trailing now and then
  const KOI = [["#ff8a3c", CREAM], [CREAM, "#ff6f4e"], ["#ffd06e", "#ff9a3c"], ["#ff6f4e", "#fffaf3"]];
  function koi(g, sp, sx, sy, ww, clip, t) {
    if (ww < 3 || sy > clip + 4) return;
    const a = t * 0.55 + sp.ph, dx = Math.cos(a) * ww * 0.5, dy = Math.sin(a) * ww * 0.08, x = sx + dx, y = sy - ww * 0.04 + dy;
    const dir = Math.sin(a) < 0 ? 1 : -1, L = ww * 0.32, [c1, c2] = KOI[sp.c || 0];
    const rq = mod(t * 0.5 + sp.ph, 1);
    g.globalAlpha = (1 - rq) * 0.7; g.beginPath(); g.ellipse(x, y, L * (0.5 + rq * 1.6), L * (0.14 + rq * 0.4), 0, 0, Math.PI * 2); g.strokeStyle = "#ffffff"; g.lineWidth = Math.max(0.8, ww * 0.012); g.stroke(); g.globalAlpha = 1;
    g.save(); g.translate(x, y); g.scale(dir, 1);
    const wig = Math.sin(t * 6 + sp.ph) * 0.3;
    g.beginPath(); g.moveTo(-L * 0.5, 0); g.lineTo(-L * 0.85, -L * 0.18 + wig * L * 0.1); g.lineTo(-L * 0.85, L * 0.18 + wig * L * 0.1); g.closePath(); g.fillStyle = c1; g.fill();
    g.beginPath(); g.ellipse(0, 0, L * 0.52, L * 0.14, 0, 0, Math.PI * 2); g.fillStyle = c1; g.fill();
    if (L > 6) { g.beginPath(); g.ellipse(L * 0.08, -L * 0.02, L * 0.18, L * 0.08, 0, 0, Math.PI * 2); g.fillStyle = c2; g.fill(); g.beginPath(); g.ellipse(0, 0, L * 0.52, L * 0.14, 0, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = Math.max(0.8, L * 0.05); g.stroke(); }
    g.restore();
  }
  // an arch drawn in three pieces (the canopy band over the top, the two trunks), skipping its empty middle, so a big
  // near arch doesn't push a screenful of see-through pixels
  const ARCH_PARTS = [[0, 0, 1800, 600], [0, 600, 380, 700], [1420, 600, 380, 700]];
  function archDraw(g, m, sx, sy, w, clip, parts) {
    const h = w * ARCH.h / ARCH.w, x0 = sx - w / 2, y0 = sy - h, CW = g.canvas.width / DPRn;
    if (w < 1.5 || x0 > CW || x0 + w < 0 || y0 > clip) return;
    const img = A.pick(m, w * DPRn);
    const cl = clip < sy ? KIT().clipTo(g, clip) : false;
    if (w < 160) g.drawImage(img, x0, y0, w, h);
    else {   // (tune-up: each piece cut to the part that's on the screen first, so a near arch many screens wide only
      // pushes the pixels you see: the tunnel was the blossom's slowest stretch by far)
      const kx = img.width / ARCH.w, ky = img.height / ARCH.h, u = w / ARCH.w, CH = g.canvas.height / DPRn, cut = img === m[0] ? parts : null;
      for (let n = 0; n < ARCH_PARTS.length; n++) {
        const pt = ARCH_PARTS[n], dx = x0 + pt[0] * u, dy = y0 + pt[1] * u, dw = pt[2] * u, dh = pt[3] * u;
        const X0 = Math.max(dx, 0), X1 = Math.min(dx + dw, CW), Y0 = Math.max(dy, 0), Y1 = Math.min(dy + dh, CH);
        if (X1 <= X0 || Y1 <= Y0) continue;
        if (cut) g.drawImage(cut[n], (X0 - dx) / u, (Y0 - dy) / u, (X1 - X0) / u, (Y1 - Y0) / u, X0, Y0, X1 - X0, Y1 - Y0);   // (the full-size pieces are at 1 px a unit)
        else g.drawImage(img, (pt[0] + (X0 - dx) / u) * kx, (pt[1] + (Y0 - dy) / u) * ky, (X1 - X0) / u * kx, (Y1 - Y0) / u * ky, X0, Y0, X1 - X0, Y1 - Y0);
      }
    }
    if (cl) g.restore();
  }
  // (fence sweep) roadside fences run ALONG the road's edge, post to post (js/scenery.js KIT.fence), not as pictures facing you
  const FENCES = { vrail: { kinds: ["vrail"], W: 600, h: 232, pw: 42, post: VERM, cap: "flat", capC: GOLD, O: "#7a3a2a", every: 3, rails: [[183, 26, VERM, 0], [91, 26, VERM, 0], [14, 30, VERMD, 0]] } };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    if (FENCES[sp.kind]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[sp.kind]);
    DPRn = DPR; frameStart(g, t);
    if (k === "arch0" || k === "arch1") {   // THE BLOSSOM TUNNEL: each arch eases out as you pass under it
      const d = ahead(sp); if (d > 84 && sp.n % 2) return true;   // far down the tunnel every other arch is plenty
      const a = nearFade(sp, -3, 0.5); if (a <= 0) return true;
      g.globalAlpha = a; archDraw(g, SP[k], sx, sy, ww, clip, SP[k + "p"]);
      if (sp.n % 4 === 1 && ww > 30) {   // two lanterns hanging from the boughs, swaying
        const h = ww * ARCH.h / ARCH.w, u = ww / ARCH.w, top = sy - h;
        const cl = KIT().clipTo(g, clip);
        ARCH.hang.forEach(([hx, hy], j) => {
          const x = sx + (hx - ARCH.w / 2) * u, y = top + hy * u, len = 120 * u, sw = Math.sin(t * 1.5 + sp.n + j) * len * 0.15;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + sw, y + len); g.strokeStyle = O; g.lineWidth = Math.max(0.8, 4 * u); g.stroke();
          lant(g, x + sw, y + len + 50 * u, 110 * u, sp.n + j * 3);
        });
        if (cl) g.restore();
      }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "tglow") {   // the far end of the blossom tunnel: daylight glowing through the last arch
      const d = ahead(sp); if (d < 2 || ww < 2) return true;
      const a = clamp((d - 2) / 10, 0, 1), h = ww * ARCH.h / ARCH.w, cx = sx, cy = sy - h * 0.34, r = ww * 0.62;
      const q = 0.9 + 0.1 * Math.sin(t * 1.3);
      g.globalAlpha = a * 0.75 * q; g.drawImage(SPR.bsun, cx - r * 1.5, cy - r * 1.1, r * 3, r * 2.2);
      g.globalAlpha = a * q; g.drawImage(SPR.bsun, cx - r * 0.75, cy - r * 0.6, r * 1.5, r * 1.2);
      g.globalAlpha = 1;
      return true;
    }
    if (k === "kinkaku") {   // the Golden Pavilion: glints running over its gold, the phoenix catching the sun
      const a = Math.min(KIT().fade(sp), nearFade(sp, 2, 14)); if (a <= 0 || sy - ww * 0.6 > clip) return true;
      const u = ww / KK.w; sy += (KK.h - KK.wl) * u; const h = ww * KK.h / KK.w, top = sy - h;
      g.globalAlpha = a; draw(SP.kinkaku, sx, sy, ww, null);
      if (ww > 24) {
        const cl = KIT().clipTo(g, clip);
        KK.glints.forEach(([gx, gy], j) => { const q = Math.sin(t * 1.6 + j * 2.1); if (q < 0.4) return; const r = (30 + 70 * (q - 0.4)) * u; g.drawImage(SPR.btw, sx + (gx - KK.w / 2) * u - r, top + gy * u - r, r * 2, r * 2); });
        for (let j = 0; j < 4; j++) { const q = mod(t * 0.15 + j / 4, 1), x = sx + (-560 + q * 1120) * u, y = top + (KK.wl + 60 + (j % 2) * 90) * u; g.globalAlpha = a * Math.sin(q * Math.PI) * 0.8; g.strokeStyle = "#ffffff"; g.lineWidth = Math.max(1, 6 * u); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 70 * u, y); g.stroke(); }
        if (cl) g.restore();
      }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "minka") {   // the farmhouse: smoke curling from its gable
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * MK.h / MK.w, u = ww / MK.w;
      g.globalAlpha = a; draw(SP.minka, sx, sy, ww, clip); g.globalAlpha = 1;
      if (ww > 20 && sy - h + MK.smoke[1] * u < clip) KIT().smoke(g, sx + (MK.smoke[0] - MK.w / 2) * u, sy - h + MK.smoke[1] * u, ww * 0.035, t, sp.ph || 0);
      return true;
    }
    if (k === "torii" || k === "toriiG") {
      const a = nearFade(sp, -3, 0.5); if (a <= 0) return true;
      g.globalAlpha = a; draw(SP.torii, sx, sy, ww, clip); g.globalAlpha = 1;
      return true;
    }
    if (k === "lstring") { lstring(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (k === "pagoda") {   // the pagoda: wind bells swinging at every eave tip, a glint on the spire
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * PG.h / PG.w, top = sy - h, u = ww / PG.w;
      g.globalAlpha = a; draw(SP.pagoda, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      PG.bells.forEach(([bx, by], j) => windBell(g, sx + (bx - PG.w / 2) * u, top + by * u, 26 * u, t, j * 1.3));
      if (PG.ring) { const q = Math.sin(t * 1.7); if (q > 0.5) { const r = (40 + 80 * (q - 0.5)) * u; g.drawImage(SPR.btw, sx + (PG.ring[0] - PG.w / 2) * u - r, top + PG.ring[1] * u - r, r * 2, r * 2); } }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "belfry") {   // the temple bell: the log draws back, swings in, the bell rings out in rings
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * BF.h / BF.w, top = sy - h, u = ww / BF.w;
      g.globalAlpha = a; draw(SP.belfry, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      const q = mod(t / 4.2 + 0.3, 1);
      let off; if (q < 0.7) off = Math.sin(q / 0.7 * Math.PI / 2) * 90; else if (q < 0.76) off = 90 * (1 - (q - 0.7) / 0.06); else off = Math.sin((q - 0.76) * 40) * 14 * (1 - (q - 0.76) / 0.24);
      const ring = q >= 0.76 ? (q - 0.76) / 0.24 : -1;
      const bsw = ring >= 0 ? Math.sin(ring * 18) * 0.05 * (1 - ring) : 0;
      const bx = sx + (BF.bell[0] - BF.w / 2) * u, by = top + BF.bell[1] * u, bw = 260 * u, bh = 340 * u;
      g.save(); g.translate(bx, by - 10 * u); g.rotate(bsw); g.drawImage(A.pick(SP.bbell, bw * DPR), -bw / 2, 0, bw, bh); g.restore();
      if (ring >= 0) for (let j = 0; j < 3; j++) { const rq = ring * 1.4 - j * 0.2; if (rq <= 0 || rq >= 1) continue; g.globalAlpha = a * (1 - rq) * 0.8; g.beginPath(); g.ellipse(bx, by + bh * 0.55, bw * (0.7 + rq * 1.4), bh * (0.5 + rq * 0.9), 0, 0, Math.PI * 2); g.strokeStyle = "#fff4c8"; g.lineWidth = Math.max(1, 12 * u * (1 - rq)); g.stroke(); }
      g.globalAlpha = a;
      const lx = sx + (BF.log[0] - BF.w / 2 + 150 + off) * u, ly = top + BF.log[1] * u, lwid = 330 * u;
      g.beginPath(); for (const dx of [0.3, 0.7]) { g.moveTo(sx + (BF.log[0] - BF.w / 2 + 150 + 330 * (dx - 0.5)) * u, top + 340 * u); g.lineTo(lx + lwid * (dx - 0.5), ly); } g.strokeStyle = "#d9b26a"; g.lineWidth = Math.max(0.8, 6 * u); g.stroke();
      g.drawImage(A.pick(SP.blog, lwid * DPR), lx - lwid / 2, ly - 35 * u, lwid, 70 * u);
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "teahouse") {   // the tea house: the real time on its gable clock, the giant teacup steaming, lanterns swaying
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * TH.h / TH.w, top = sy - h, u = ww / TH.w;
      g.globalAlpha = a; draw(SP.teahouse, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      KIT().clock(g, SP.bclk, sx + (TH.clock[0] - TH.w / 2) * u, top + TH.clock[1] * u, TH.clock[2] * u);
      const cupM = TEA.cup || SP.bcupF, cw = 300 * u, ch = cw * cupM[0].height / cupM[0].width;
      const cx = sx + (TH.cup[0] - TH.w / 2) * u, cy = top + TH.cup[1] * u;
      g.drawImage(A.pick(cupM, cw * DPR), cx - cw / 2, cy - ch, cw, ch);
      if (ww > 20) steam(g, cx - 10 * u, cy - ch * 0.95, 80 * u, t, 0.2, 3);
      TH.lants.forEach(([lx, ly], j) => {
        const sw = Math.sin(t * 1.6 + j * 2) * 0.12, L = 40 * u, x = sx + (lx - TH.w / 2) * u, y = top + ly * u, cw2 = 80 * u;
        g.save(); g.translate(x, y); g.rotate(sw);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, L); g.strokeStyle = O; g.lineWidth = Math.max(0.8, 4 * u); g.stroke();
        g.drawImage(A.pick(SP.bchoch, cw2 * DPR), -cw2 / 2, L, cw2, cw2 * 1.3); g.restore();
      });
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "dango") {   // the stall's steamer basket steaming
      draw(SP.dango, sx, sy, ww, clip);
      const h = ww * DG.h / DG.w, u = ww / DG.w;
      if (ww > 10 && sy - h < clip) { const cl = KIT().clipTo(g, clip); steam(g, sx + (DG.steam[0] - DG.w / 2) * u, sy - h + DG.steam[1] * u, 70 * u, t, sp.ph || 0, 4); if (cl) g.restore(); }
      return true;
    }
    if (k === "tlant") {   // a stone lantern: its little flame flickering in the window
      draw(SP.tlant, sx, sy, ww, clip);
      const h = ww * TL.h / TL.w, u = ww / TL.w, wx = sx + (TL.win[0] - TL.w / 2) * u, wy = sy - h + TL.win[1] * u;
      if (ww < 4 || wy > clip) return true;
      const f = 0.8 + Math.sin(t * 11 + (sp.ph || 0)) * 0.12 + Math.sin(t * 17 + (sp.ph || 0) * 2) * 0.08;
      g.drawImage(SPR.bglow, wx - 80 * u * f, wy - 80 * u * f, 160 * u * f, 160 * u * f);
      g.fillStyle = "#ffb03c"; g.beginPath(); g.ellipse(wx, wy + 6 * u, 10 * u * f, 18 * u * f, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff1b0"; g.beginPath(); g.ellipse(wx, wy + 10 * u, 5 * u * f, 9 * u * f, 0, 0, Math.PI * 2); g.fill();
      return true;
    }
    if (k === "koi") { koi(g, sp, sx, sy, ww, clip, t); return true; }
    if (k === "lily0" || k === "lily1") { draw(SP[k], sx, sy + Math.sin(t * 1.4 + (sp.ph || 0)) * ww * 0.015, ww, clip); return true; }
    if (k === "moon") {   // the moon bridge: glints sliding over its reflection
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * MOON.h / MOON.w, top = sy - h, u = ww / MOON.w;
      g.globalAlpha = a; draw(SP.moon, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      g.strokeStyle = "rgba(255,255,255,.8)"; g.lineCap = "round"; g.lineWidth = Math.max(1, 6 * u);
      for (let j = 0; j < 6; j++) { const q = mod(t * 0.12 + j / 6, 1), x = sx + (-560 + q * 1120) * u, y = top + (MOON.wl + 40 + (j % 3) * 50) * u; g.globalAlpha = a * Math.sin(q * Math.PI); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60 * u, y); g.stroke(); }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "falls") {   // the waterfall: light running down it, mist rising off the pool, a little rainbow of spray
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * FALLS.h / FALLS.w, top = sy - h, u = ww / FALLS.w, x0 = sx - ww / 2;
      g.globalAlpha = a; draw(SP.falls, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      const fl = (FALLS.foot - FALLS.top) * u;
      for (let j = 0; j < 8; j++) {
        const q = mod(t * 1.1 + j / 8, 1), lx = x0 + (FALLS.x0 + 14 + (j * 29) % (FALLS.x1 - FALLS.x0 - 40)) * u, ly = top + FALLS.top * u + q * fl * 0.9;
        g.fillStyle = j % 2 ? "rgba(255,255,255,.75)" : "rgba(230,250,255,.85)"; rr(g, lx, ly, 22 * u, fl * 0.14, 11 * u); g.fill();
      }
      for (let j = 0; j < 8; j++) { const q = mod(t * 0.6 + j / 8, 1); puffAt(g, x0 + (520 + j * 60 + Math.sin(j * 2.3) * 40) * u, top + (FALLS.foot + 20 - q * 240) * u, (60 + q * 110) * u, 0.85 * (1 - q)); }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "mill") {   // the water wheel turning, water spilling off the flume onto it
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * MILL.h / MILL.w, top = sy - h, u = ww / MILL.w;
      g.globalAlpha = a; draw(SP.mill, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      const hx = sx + (MILL.hub[0] - MILL.w / 2) * u, hy = top + MILL.hub[1] * u, r = 280 * u;
      g.save(); g.translate(hx, hy); g.rotate(-t * 0.7); g.drawImage(A.pick(SP.bwheel, r * 2 * DPR), -r, -r, r * 2, r * 2); g.restore();
      const fx0 = sx + (MILL.spill[0] - MILL.w / 2) * u, fy0 = top + MILL.spill[1] * u;
      for (let j = 0; j < 5; j++) { const q = mod(t * 2 + j / 5, 1); g.fillStyle = "rgba(200,240,250,.9)"; rr(g, fx0 + q * 10 * u, fy0 + q * 60 * u, 14 * u, 30 * u, 7 * u); g.fill(); }
      for (let j = 0; j < 3; j++) { const q = mod(t * 0.8 + j / 3, 1); puffAt(g, hx + (j - 1) * 80 * u, hy + 230 * u - q * 60 * u, (30 + q * 40) * u, 0.7 * (1 - q)); }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "nodate") {   // the tea bench: The Usual's cups and the dragon kettle on the tray, steaming
      draw(SP.nodate, sx, sy, ww, clip);
      const h = ww * ND.h / ND.w, top = sy - h, u = ww / ND.w;
      if (ww < 8 || top + ND.seat * u > clip) return true;
      const ty = top + (ND.seat - 14) * u;
      if (TEA.kettle) { const kw = 200 * u, kh = kw * 270 / 375; g.drawImage(A.pick(TEA.kettle, kw * DPR), sx + 40 * u, ty - kh, kw, kh); steam(g, sx + 50 * u, ty - kh * 0.8, 40 * u, t, 0.5, 3); }
      const cupM = TEA.cup || SP.bcupF;
      for (const dx of [-150, -70]) { const cw = 90 * u, ch = cw * cupM[0].height / cupM[0].width; g.drawImage(A.pick(cupM, cw * DPR), sx + dx * u - cw / 2, ty - ch, cw, ch); steam(g, sx + dx * u, ty - ch * 0.9, 26 * u, t, dx * 0.01, 2); }
      return true;
    }
    if (k === "spring0" || k === "spring1") {   // the hot springs steaming
      draw(SP[k], sx, sy, ww, clip);
      const h = ww * 500 / 1100, u = ww / 1100;
      if (ww > 10 && sy - h < clip) { const cl = KIT().clipTo(g, clip); for (let j = 0; j < 4; j++) steam(g, sx + (-300 + j * 200) * u, sy - h + 320 * u, 110 * u, t, (sp.ph || 0) + j * 0.27, 3); if (cl) g.restore(); }
      return true;
    }
    if (k === "bath") {   // the bathhouse: smoke from its chimney
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * BH.h / BH.w, top = sy - h, u = ww / BH.w;
      g.globalAlpha = a; draw(SP.bath, sx, sy, ww, clip); g.globalAlpha = 1;
      if (ww > 20 && top + BH.smoke[1] * u < clip) KIT().smoke(g, sx + (BH.smoke[0] - BH.w / 2) * u, top + BH.smoke[1] * u, ww * 0.04, t, 0.4);
      return true;
    }
    if (k === "isle" || k === "terr0" || k === "terr1") {
      const a = KIT().fade(sp); if (a <= 0) return true;
      g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip); g.globalAlpha = 1;
      return true;
    }
    if (k === "bamboo") { sway(g, SP.bamboo, sx, sy, ww, clip, Math.sin(t * 1.3 + (sp.ph || 0)) * 0.05); return true; }
    if (k === "btree0" || k === "btree1" || k === "btree2") { sway(g, SP[k], sx, sy, ww, clip, Math.sin(t * 0.9 + (sp.ph || 0)) * 0.018); return true; }
    if (k === "bflag0" || k === "bflag1" || k === "bflag2") { draw(SP["bkoi" + mod(Math.floor(t * 5 + (sp.ph || 0)), 3)], sx, sy, ww, clip); return true; }
    return false;
  }
  // a temari ball rolling across the road: a big bright ball with its shadow, rolling and bouncing a little; a drift's
  // burst of petals when someone drives through it
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    if (o.kind === "drift") {
      if (!o.on) return;
      const rb = 1300 * o.w * sc;
      if (rb > 3 && oy - rb < clip) for (let j = 0; j < 3; j++) {   // a few petals lifting and settling on the heap
        const q = mod(now * 0.6 + j / 3 + o.ph, 1), bx = ox + (j - 1) * rb * 0.3 + Math.sin(q * 6 + j) * rb * 0.05, by = oy - rb * 0.03 - Math.sin(q * Math.PI) * rb * 0.12, s = Math.max(1.5, rb * 0.05);
        g.save(); g.translate(bx, by); g.rotate(q * 6 + j); g.drawImage(PETALS[j % 3], -s, -s * 0.66, s * 2, s * 1.33); g.restore();
      }
      if (o.splash <= 0) return;
      const r = 520 * sc, q = 1 - o.splash; if (r < 1 || oy - r > clip) return;
      g.globalAlpha = Math.min(1, o.splash * 1.4);
      for (let j = 0; j < 12; j++) {
        const a = Math.PI + j / 11 * Math.PI, d = r * (0.3 + q * 1.1), s = Math.max(2, r * 0.07);
        const x = ox + (o.sx - o.x) * sc * 1300 + Math.cos(a) * d, y = oy + Math.sin(a) * d * 0.7 - Math.sin(q * Math.PI) * r * 0.5 + q * q * r * 0.4;
        g.save(); g.translate(x, y); g.rotate(j + q * 8); g.drawImage(PETALS[j % 3], -s, -s * 0.66, s * 2, s * 1.33); g.restore();
      }
      g.globalAlpha = 1;
      return;
    }
    if (o.kind !== "temari") return;
    const r = 1300 * 0.3 * sc, hy = o.bounce * r * 0.35;
    if (r < 0.8 || oy - r * 2 - hy > clip + 2) return;
    const clipIt = clip < oy + 2;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPR + 40, clip + 20); g.clip(); }
    g.fillStyle = "rgba(90,40,60,.22)"; g.beginPath(); g.ellipse(ox, oy, r * (0.9 - o.bounce * 0.15), r * 0.18, 0, 0, Math.PI * 2); g.fill();
    const d = r * 2, im = A.pick(SP["btem" + o.c], d * DPR);
    g.save(); g.translate(ox, oy - hy - r); g.rotate(o.rot); g.drawImage(im, -r, -r, d, d); g.restore();
    g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.ellipse(ox - r * 0.38, oy - hy - r * 1.4, r * 0.2, r * 0.12, -0.6, 0, Math.PI * 2); g.fill();
    if (clipIt) g.restore();
  }

  // ---------- atmosphere over the view: blossom petals falling and swirling, light shafts in the tunnel ----------
  let fxSeed = 23; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const petals = [], flies = [];
  let last = 0, deep = 0, swirl = null, swirlT = 3, onsenA = 0;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H;
    const R = window.__racer, me = R && R.player && R.player();
    if (me && TR && o.live) {
      const cs = TR.at(me.z), want = cs.zone === "tunnel" ? (cs.deep == null ? 1 : cs.deep) : 0;
      deep += (want - deep) * Math.min(1, dt * 2.5);
      onsenA += ((cs.onsen ? 1 : 0) - onsenA) * Math.min(1, dt * 1.5);
    }
    if (o.live) {
      // petals: always a flurry, thick under the blossoms; now and then a swirl spins a handful round
      const want = Math.round(26 + deep * 44);
      while (petals.length < want) petals.push({ x: rand() * W, y: -rand() * H * 0.9, vx: 0, vy: 18 + rand() * 24, rot: rand() * 6, vr: (rand() - 0.5) * 3, fl: rand() * 6, s: 0.7 + rand() * 0.7, ph: rand() * 6, img: PETALS[(rand() * 3) | 0] });
      if (petals.length > want + 6) petals.length = want;
      swirlT -= dt;
      if (swirlT <= 0) { swirl = { x: W * (0.25 + rand() * 0.5), y: H * (0.2 + rand() * 0.35), t: 0, life: 2.4, dir: rand() < 0.5 ? -1 : 1, r: H * (0.18 + rand() * 0.1) }; swirlT = (deep > 0.5 ? 2.5 : 5) + rand() * 3; }
      if (swirl) { swirl.t += dt; swirl.x -= o.curve * o.speed * 90 * dt; if (swirl.t > swirl.life) swirl = null; }
      for (const p of petals) {
        p.ph += dt * 1.6; p.fl += dt * (3 + p.s * 2);
        let tvx = -o.curve * o.speed * 110 + 12 + Math.sin(p.ph) * 24, tvy = p.vy * (1 + o.speed * 0.6);
        if (swirl) {
          const dx = p.x - swirl.x, dy = p.y - swirl.y, d = Math.hypot(dx, dy);
          if (d < swirl.r * 1.6) { const k = Math.sin(swirl.t / swirl.life * Math.PI) * (1 - d / (swirl.r * 1.6)), sp2 = swirl.r * 2.4; tvx += (-dy / Math.max(1, d)) * sp2 * swirl.dir * k; tvy = lerp(tvy, (dx / Math.max(1, d)) * sp2 * swirl.dir, k); }
        }
        p.vx = lerp(p.vx, tvx, dt * 3); const vy = lerp(tvy, tvy, 1);
        p.x += p.vx * dt; p.y += vy * dt; p.rot += p.vr * dt;
        if (p.y > H + 20 || p.x < -40 || p.x > W + 40) { p.y = -20; p.x = rand() * W * 1.2 - W * 0.1; }
      }
      // fireflies by the hot springs
      const wf = Math.round(onsenA * 12);
      while (flies.length < wf) flies.push({ x: rand() * W, y: H * (0.45 + rand() * 0.4), ph: rand() * 6, v: 10 + rand() * 14 });
      if (flies.length > wf) flies.length = wf;
      for (const f of flies) { f.ph += dt; f.x += (Math.sin(f.ph * 0.7) * f.v - o.curve * o.speed * 80) * dt; f.y += Math.cos(f.ph * 0.9) * f.v * 0.5 * dt; if (f.x < -10) f.x += W + 20; if (f.x > W + 10) f.x -= W + 20; }
    }
    // in the tunnel: the canopy's shade over the top of the view, sunbeams slanting through, gently shifting
    if (deep > 0.02 && sky) {
      g.globalAlpha = deep; g.drawImage(sky.shade, -2, -2, W + 4, H * 0.5); g.globalAlpha = 1;
      for (let k = 0; k < 5; k++) {
        const x0 = W * (0.06 + k * 0.21) + Math.sin(now * 0.23 + k * 1.7) * W * 0.04, wd = W * (0.035 + (k % 3) * 0.015), sl = W * 0.16;
        const a = deep * (0.07 + 0.05 * (0.5 + 0.5 * Math.sin(now * 0.8 + k * 2.1)));
        g.fillStyle = `rgba(255,250,226,${a.toFixed(3)})`; g.beginPath(); g.moveTo(x0, -4); g.lineTo(x0 + wd, -4); g.lineTo(x0 + wd * 2.2 + sl, H * 0.95); g.lineTo(x0 + sl, H * 0.95); g.closePath(); g.fill();
      }
    }
    const m0 = g.getTransform(), D = m0.a;
    g.globalAlpha = 0.95;
    for (const p of petals) {
      if (p.y < -10) continue;
      const s = 7 * p.s * (0.35 + 0.65 * H / 390), c = Math.cos(p.rot) * D, n = Math.sin(p.rot) * D, fl = 0.35 + 0.65 * Math.abs(Math.cos(p.fl));
      g.setTransform(c, n, -n * fl, c * fl, m0.e + p.x * D, m0.f + p.y * D); g.drawImage(p.img, -s, -s * 0.66, s * 2, s * 1.33);
    }
    g.setTransform(m0); g.globalAlpha = 1;
    for (const f of flies) { const q = 0.5 + 0.5 * Math.sin(f.ph * 3), r = H * 0.012 * (0.6 + q); g.globalAlpha = onsenA * (0.4 + 0.6 * q); g.drawImage(SPR.bfly, f.x - r * 2, f.y - r * 2, r * 4, r * 4); }
    g.globalAlpha = 1;
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.55); gr.addColorStop(0, "#74bdf0"); gr.addColorStop(0.75, "#ffe1ea"); gr.addColorStop(1, "#fff0dc"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#cdd0ef"; g.beginPath(); g.moveTo(w * 0.45, h * 0.56); g.lineTo(w * 0.66, h * 0.12); g.lineTo(w * 0.74, h * 0.12); g.lineTo(w * 0.98, h * 0.56); g.fill();
      g.fillStyle = "#fdfbff"; g.beginPath(); g.moveTo(w * 0.585, h * 0.28); g.lineTo(w * 0.66, h * 0.12); g.lineTo(w * 0.74, h * 0.12); g.lineTo(w * 0.82, h * 0.28); g.fill();
      g.fillStyle = "#a9d68a"; g.fillRect(0, h * 0.54, w, h * 0.46);
      g.fillStyle = PETALG[0]; g.beginPath(); g.moveTo(0, h * 0.6); g.lineTo(w, h * 0.6); g.lineTo(w, h); g.lineTo(0, h); g.fill();
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.45, h * 0.6); g.lineTo(w * 0.55, h * 0.6); g.lineTo(w * 0.85, h); g.lineTo(w * 0.15, h); g.fill();
      g.fillStyle = TROAD[0]; g.beginPath(); g.moveTo(w * 0.465, h * 0.6); g.lineTo(w * 0.535, h * 0.6); g.lineTo(w * 0.8, h); g.lineTo(w * 0.2, h); g.fill();
      for (const [s, a] of [[0.36, 0], [0.62, 1], [1, 0]]) { const m = SP["arch" + a][0], aw = w * 1.1 * s, ah = aw * m.height / m.width; g.drawImage(m, w / 2 - aw / 2, h * (0.6 + 0.4 * (s - 0.36) / 0.64) - ah, aw, ah); }
      for (let k = 0; k < 16; k++) { g.save(); g.translate(w * ((k * 0.37) % 1), h * ((k * 0.53) % 0.9)); g.rotate(k); g.fillStyle = PCOL[k % 4]; g.beginPath(); g.ellipse(0, 0, 3, 1.8, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    }, 2);
  }

  function setTrack(T) {
    TR = T; petals.length = 0; flies.length = 0; deep = 0; swirl = null; onsenA = 0;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  function petalArt(col) { return A.bake(30, 22, (g) => { g.beginPath(); g.moveTo(3, 11); g.bezierCurveTo(4, 1, 20, -1, 27, 6); g.lineTo(23, 11); g.lineTo(27, 16); g.bezierCurveTo(20, 23, 4, 21, 3, 11); g.closePath(); fs(g, col, 2.2); }); }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips, K = KIT();
    borrowTea();
    SP.arch0 = M(archArt(0)); SP.arch1 = M(archArt(1));
    // (tune-up) the full-size arch also kept as its three pieces, each its own canvas: drawing pieces of the one
    // 1800 x 1300 canvas cost about 2 ms a draw on the test browser (the tunnel ran 19 ms a frame, the rest of the
    // course 4); its own smaller canvases draw in a blink. The same pixels, so it looks just the same.
    for (const k of ["arch0", "arch1"]) { const src = SP[k][0]; SP[k + "p"] = ARCH_PARTS.map((pt) => A.bake(pt[2], pt[3], (q) => q.drawImage(src, pt[0], pt[1], pt[2], pt[3], 0, 0, pt[2], pt[3]), 1)); }
    for (let v = 0; v < 3; v++) SP["btree" + v] = M(treeArt(v));
    for (let v = 0; v < 2; v++) { SP["azalea" + v] = M(azalea(v)); SP["lily" + v] = M(lily(v)); SP["machi" + v] = M(machiya(v)); SP["terr" + v] = M(terraces(v)); SP["spring" + v] = M(spring(v)); }
    for (let f = 0; f < 3; f++) SP["bkoi" + f] = M(koinobori(f));
    for (let c = 0; c < 5; c++) SP["btem" + c] = M(temari(c));
    SP.bamboo = M(bamboo()); SP.rocks = M(rocksArt()); SP.stones = M(stonesArt());
    SP.tlant = M(stoneLantern()); SP.blpole = M(lpole()); SP.vrail = M(vrail()); SP.vpost = M(vpost());
    SP.moon = M(moonBridge()); SP.isle = M(isleArt()); SP.torii = M(toriiArt());
    SP.pagoda = M(pagoda()); SP.belfry = M(belfry()); SP.bbell = M(bellArt()); SP.blog = M(logArt());
    SP.teahouse = M(teaHouse()); SP.bclk = M(K.clockFace(110)); SP.bcupF = M(cupFallback());
    SP.bchoch = M(chochinArt());
    SP.dango = M(dangoStall()); SP.falls = M(fallsArt()); SP.mill = M(millArt()); SP.bwheel = M(wheelArt());
    SP.nodate = M(nodate()); SP.bath = M(bathHouse());
    SP.kinkaku = M(kinkaku()); SP.minka = M(minka()); SP.hokora = M(hokora()); SP.zen = M(zenArt());
    for (let v = 0; v < 2; v++) { SP["bwall" + v] = M(wallArt(v)); SP["tea" + v] = M(teaRow(v)); }
    // (prop audit) the daylight at the tunnel's end: flat stepped discs, no blur
    SP.bsun = A.bake(128, 96, (g) => { ell(g, 64, 48, 60, 44); g.globalAlpha = 0.4; g.fillStyle = "#ffe3ec"; g.fill(); ell(g, 64, 48, 44, 32); g.globalAlpha = 0.65; g.fillStyle = "#fff0e4"; g.fill(); ell(g, 64, 48, 27, 20); g.globalAlpha = 1; g.fillStyle = CREAM; g.fill(); }, 2);
    const fl = (g) => { flower(g, 40, 34, 22, "#ffb3cb"); }, fr = (g, w) => { flower(g, w - 40, 34, 22, "#ffd6e3"); };
    SP.vsign = M(signBoard("Cherry Blossom Valley", "this way!", 460, 320, (g) => { fl(g); fr(g, 460); }));
    SP.tsign = M(signBoard("Blossom Tunnel", "petals ahead", 380, 300, (g) => sprig(g, 340, 36, 1, -1)));
    SP.psign = M(signBoard("Koi Pond", "over the bridge", 340, 300, (g) => sprig(g, 40, 36, 1, 1)));
    SP.ssign = M(signBoard("Shrine Gates", "up the steps", 360, 300, (g) => sprig(g, 40, 36, 1, 1)));
    SP.rsign = M(signBoard("Ridge View", "have a cup of tea", 380, 300, (g) => sprig(g, 340, 36, 1, -1)));
    SP.msign = M(signBoard("Temari", "rolling ahead!", 320, 300, (g) => { sprig(g, 40, 36, 1, 1); circ(g, 160, 32, 17); fs(g, "#ff6f5e", 4); g.beginPath(); g.moveTo(146, 24); g.quadraticCurveTo(160, 36, 174, 24); g.moveTo(146, 40); g.quadraticCurveTo(160, 28, 174, 40); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke(); circ(g, 160, 32, 17); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }));
    SP.osign = M(signBoard("Hot Springs", "steamy and warm", 360, 300, (g) => sprig(g, 320, 36, 1, -1)));
    // (prop audit) the steam puff: two cream lobes, a flat foot, a soft lower tone, a light outline
    SP.bpuff = A.bake(80, 70, (g) => { const b = () => { g.beginPath(); g.moveTo(55, 36); g.arc(34, 36, 21, 0, Math.PI * 2); g.moveTo(71, 44); g.arc(56, 44, 15, 0, Math.PI * 2); g.moveTo(14, 46); g.roundRect ? g.roundRect(14, 38, 56, 20, 10) : g.rect(14, 38, 56, 20); }; b(); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.fillStyle = CREAM; g.fill(); g.save(); b(); g.clip(); g.fillStyle = "#f1e8e2"; g.fillRect(0, 48, 80, 22); g.restore(); }, 2);
    SP.btw = A.bake(40, 40, (g) => { window.SCENE.parts.twinkle(g, 20, 20, 17); fs(g, "#fffbe6", 3); }, 4);   // (prop audit) baked at 4x so its outline stays crisp drawn big
    // (prop audit) the lantern glow: three flat stepped warm discs at low alpha, no blur
    SP.bglow = A.bake(80, 80, (g) => { for (const [r, c, a] of [[38, "#ffd89a", 0.3], [27, "#ffcf80", 0.42], [15, "#ffe6a8", 0.62]]) { circ(g, 40, 40, r); g.globalAlpha = a; g.fillStyle = c; g.fill(); } g.globalAlpha = 1; }, 2);
    // (prop audit) a firefly: a flat two-tone halo, a little dark beetle body with an orange head and its glowing tail
    SP.bfly = A.bake(40, 40, (g) => { circ(g, 20, 20, 19); g.globalAlpha = 0.3; g.fillStyle = "#f2ffb0"; g.fill(); circ(g, 20, 21, 12.5); g.globalAlpha = 0.5; g.fillStyle = "#eaff9a"; g.fill(); g.globalAlpha = 1; ell(g, 20, 25, 4.6, 5); fs(g, "#fff3a0", 1.4); ell(g, 20, 18, 3.8, 4.6); fs(g, "#5a4650", 1.4); g.beginPath(); g.moveTo(20, 14.5); g.lineTo(20, 22); g.strokeStyle = "#3e3038"; g.lineWidth = 0.9; g.stroke(); circ(g, 20, 12.2, 2.3); fs(g, "#ef8a5a", 1.2); }, 3);
    LANT = LCOL.map((c, k) => M(bake(120, 120, (g) => { glowRings(g, 60, 60, 52, k); paperLantern(g, 60, 60, 66, k); })));
    PETALS = [petalArt("#ffb3cb"), petalArt("#fff2f6"), petalArt("#ff9dbd")];
    Object.assign(WORLD_W, { arch0: 4600, arch1: 4600, torii: 4400, toriiG: 5600, lstring: 1300, pagoda: 4400, belfry: 2600, teahouse: 3800, dango: 2000,
      machi0: 2100, machi1: 2100, tlant: 420, btree0: 1700, btree1: 1650, btree2: 1750, azalea0: 1140, azalea1: 1140, bamboo: 790, lily0: 520, lily1: 520, koi: 700,
      rocks: 760, stones: 1300, moon: 5200, isle: 3200, vrail: 600, vpost: 320, falls: 9000, mill: 4200, terr0: 6500, terr1: 6500, nodate: 1500,
      spring0: 2800, spring1: 2800, bath: 4000, kinkaku: 7600, minka: 4300, hokora: 950, zen: 3600, bwall0: 3600, bwall1: 3600, tea0: 3000, tea1: 3000, tglow: 4600, bflag0: 1100, bflag1: 1100, bflag2: 1100,
      vsign: 1150, tsign: 950, psign: 850, ssign: 900, rsign: 950, msign: 800, osign: 900 });
    WW = WORLD_W; SPR = SP;
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
