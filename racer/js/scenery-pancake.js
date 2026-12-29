// Toot Toot Rally: the beauty layer for Pancake Peaks (js/track-pancake.js), a whole breakfast land.
// A morning sky with a FRIED-EGG SUN and cream clouds; the far view is the depth ladder: pale lilac pancake mountains far
// off, with PANCAKE PEAK among them (a towering stack, a butter "glacier" melting down its top, syrup rivers running
// down its sides; it grows as you come towards the plateau), golden pancake-stack hills nearer, and a whipped-cream bank
// dotted with strawberries and blueberries. The ground is a pancake too: warm batter with golden cooked spots, berries.
// By the road: muffin cottages (paper-cup walls, a blueberry-muffin roof, smoke from the chimney), giant strawberries
// and blueberry bushes swaying, banana trees, croissants lying in the fields, cocoa mugs steaming, eggs in egg cups,
// syrup-bottle lamps, berry bunting over the road (fluttering), jam jars, orange trees by the OJ river.
// THE PANCAKE SWITCHBACKS: the stacks' layers as one wall laid along the road (SCENE.kit.wall), butter pats along the
// ledge, the meadow falling away below. BUTTER PLATEAU: butter pats, a syrup jug, a giant fork; the butter-pat ramp.
// THE BUTTER JUMP over the syrup lake (the plateau's pancake cliff under you), onto THE WAFFLE floating in it.
// THE SYRUP FALLS: a towering pancake cliff with syrup pouring off it into the lake; the road goes in behind the curtain,
// under the overhang (a tunnel drawn ring by ring, one wrapped surface; the curtain flowing live on your right).
// THE CEREAL BOWL: the milk on your left with ring cereal bobbing and a giant spoon, the bowl's glazed rim on your right.
// THE TOASTER STRAIGHT (the live setpiece): giant pastel toasters along the verge pop their toast high as you come.
// The OJ hump bridge over the orange-juice river, orange slices bobbing.
// Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once.
window.BREAKFAST = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf3", BATTER = "#f9dfa8", CAKE = "#f8d999", CAKED = "#e9b466", CAKEL = "#fdeac0", BROWN = "#d99447", BROWND = "#b9742f",
    SYRUP = "#d27a26", SYRUPD = "#b2601b", SYRUPL = "#f0a54a", BUTTER = "#ffe27a", BUTTERD = "#f0c94a", BUTTERL = "#fff4bd",
    STRAW = "#f0505a", STRAWD = "#cc3a48", SEED = "#ffe9a0", LEAF = "#5fb35a", LEAFD = "#3f9447", BLUE = "#5a73c9", BLUED = "#3f57a8", BLUEL = "#9aaeea",
    MILK = "#fdf8ee", MILKD = "#efe6d4", BOWL = "#f4a08e", BOWLD = "#e07f6c", MINT = "#a5ddd2", MINTD = "#7cc4b8", TOAST = "#f2c47c", CRUST = "#bf7a3e",
    OJ = "#ffa53a", OJD = "#f08f22", OJL = "#ffc970", PINK = "#f7a8bf", PINKD = "#e889a3", SKYB = "#a9cdf2", LILAC = "#d8d0ec", LILACD = "#c2b8de",
    BANANA = "#ffe066", BANANAD = "#eec23e", CHOC = "#8a5638", GOLD = "#ffcf4d", CORAL = "#ff8577", WHITE = "#fffdf6", YOLK = "#ffc93a", YOLKD = "#f2a922";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(110,60,30,.16)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  // ---------- little drawing helpers ----------
  // THE PANCAKES (glow-up 12-28, Jaime: "remember how beautiful those cakes are for the cake game"): drawn the way Cake
  // Stacks draws a cake tier (cake-stacks/js/candle.js: a soft rounded tier, its icing running over the edge in round
  // drips, one brown outline), made a pancake: a soft disc seen from the side and a touch from above (rounded ends, its
  // top and bottom edges curving down a little at the front, so it bulges), golden-brown crust top and bottom with the
  // lighter cooked rim round its middle; syrup pooled on the top one running over its edge in round drips; a butter pat.
  const PG = "#e5a14c", PGD = "#cd8636", PRIM = "#f9dba2", PRIML = "#fff0cf";
  function cakeShape(g, cx, y, rx, th) {   // a pancake's side: round ends, the top and bottom edges dipping at the front
    const r = th * 0.5, sag = th * 0.16, L = cx - rx, R = cx + rx;
    g.beginPath(); g.moveTo(L + r, y - r);
    g.quadraticCurveTo(cx, y - r + sag * 2, R - r, y - r);
    g.bezierCurveTo(R + r * 0.36, y - r, R + r * 0.36, y + r, R - r, y + r);
    g.quadraticCurveTo(cx, y + r + sag * 2, L + r, y + r);
    g.bezierCurveTo(L - r * 0.36, y + r, L - r * 0.36, y - r, L + r, y - r); g.closePath();
  }
  const frontY = (cx, y, rx, th, x) => { const r = th * 0.5, s = clamp((x - (cx - rx + r)) / Math.max(1, 2 * (rx - r)), 0, 1); return y - r + 4 * th * 0.16 * s * (1 - s); };
  function pancake(g, cx, y, rx, th, lw) {
    const r = th * 0.5, sag = th * 0.16, L = cx - rx - r, R = cx + rx + r;
    const smile = (y0) => { g.moveTo(L, y0); g.quadraticCurveTo(cx, y0 + sag * 2, R, y0); };
    cakeShape(g, cx, y, rx, th); g.fillStyle = PG; g.fill();
    g.save(); g.clip();
    g.beginPath(); smile(y + r * 0.34); g.lineTo(R, y + th); g.lineTo(L, y + th); g.closePath(); g.fillStyle = PGD; g.fill();   // the browned underside
    g.beginPath(); smile(y - r * 0.34); g.lineTo(R, y + r * 0.34); g.quadraticCurveTo(cx, y + r * 0.34 + sag * 2, L, y + r * 0.34); g.closePath(); g.fillStyle = PRIM; g.fill();   // the lighter cooked rim
    rr(g, cx - rx * 0.78, y - th * 0.08 + sag * 0.7, rx * 0.4, th * 0.09, th * 0.045); g.fillStyle = PRIML; g.fill();   // a soft shine on the rim
    g.restore();
    cakeShape(g, cx, y, rx, th); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  // syrup on the top pancake: a pool on the top, running over the front edge in round drips of different lengths (Cake
  // Stacks' drip edge), the long ones running on down the stack; lens: each drip's length in pancake thicknesses
  function syrupTop(g, cx, y, rx, th, lw, lens) {
    ell(g, cx - rx * 0.04, y - th * 0.55, rx * 0.66, th * 0.3); fs(g, SYRUP, lw * 0.8);
    const x0 = cx - rx * 0.7, x1 = cx + rx * 0.62, m = lens.length * 2 - 1, d = (x1 - x0) / m, b = th * 0.14, fy = (x) => frontY(cx, y, rx, th, x);
    g.beginPath(); g.moveTo(x0, fy(x0) - th * 0.2);
    g.quadraticCurveTo(cx, y - th * 0.95, x1, fy(x1) - th * 0.2);
    let x = x1; g.lineTo(x, fy(x) + b);
    for (let j = 0; j < m; j++) {
      const xn = x - d, xm = x - d / 2, yb = fy(xm) + b;
      if (j % 2 === 0) { const L = lens[j >> 1] * th; g.quadraticCurveTo(x - d * 0.12, yb + L * 0.6, x - d * 0.02, yb + L - d * 0.3); g.arc(xm, yb + L, d * 0.6, -0.5, Math.PI + 0.5); g.quadraticCurveTo(xn + d * 0.12, yb + L * 0.6, xn, fy(xn) + b); }   // (each drip swells into a round drop at its tip)
      else g.quadraticCurveTo(xm, yb - d * 0.3, xn, fy(xn) + b);
      x = xn;
    }
    g.closePath(); fs(g, SYRUP, lw * 0.85);
    g.fillStyle = SYRUPL;   // the shine down each drip, and on the pool
    for (let j = 0; j < lens.length; j++) { const xm = x1 - d * (j * 2 + 0.5), L = lens[j] * th; if (L > th * 0.3) rr(g, xm - d * 0.16, fy(xm) + b, d * 0.14, L * 0.8, d * 0.07), g.fill(); }
    ell(g, cx - rx * 0.26, y - th * 0.62, rx * 0.22, th * 0.07, -0.08); g.fill();
  }
  // a stack of pancakes, bottom up (by: the bottom one's foot), each a little different, the top one's face showing,
  // syrup over it and a butter pat melting on top
  function stack(g, cx, by, n, rx0, rx1, th, lw, k0, opts) {
    const o = opts || {}, T = (k) => th * (0.88 + hsh(k * 5.3 + (k0 || 0) * 1.1) * 0.24);   // (each pancake its own thickness)
    let y = by - T(0) * 0.5, rx = rx0;
    for (let k = 0; k < n; k++) {
      const q = n > 1 ? k / (n - 1) : 0, h = hsh(k * 3.7 + (k0 || 0)), x = cx + (h - 0.5) * th * 0.6, tk = T(k);
      rx = lerp(rx0, rx1, Math.pow(q, 1.15)) * (0.93 + hsh(k * 1.9 + (k0 || 0)) * 0.14);
      if (k === n - 1) { ell(g, x, y - tk * 0.5 + tk * 0.16, rx - tk * 0.2, tk * 0.46); fs(g, PG, lw); ell(g, x - rx * 0.1, y - tk * 0.6, rx * 0.6, tk * 0.22); g.fillStyle = "#eeb262"; g.fill(); }   // the top one's face
      pancake(g, x, y, rx, tk, lw);
      if (k < n - 1) y -= (tk + T(k + 1)) * 0.43;
      else { syrupTop(g, x, y, rx, tk, lw, o.lens || [0.5, 2.4, 0.8, 0.3, 1.6, 0.6]); if (!o.noButter) butterPat(g, x + rx * 0.08, y - tk * 0.48, Math.min(rx * 0.5, tk * 1.5), lw, true); }
    }
    return y;
  }
  // a syrup drip running down from (x, y): a rounded runnel
  function drip(g, x, y, w, len, lw, col) {
    g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y + len - w / 2); g.arc(x, y + len - w / 2, w / 2, Math.PI, 0, true); g.lineTo(x + w / 2, y); g.closePath();
    g.fillStyle = col || SYRUP; g.fill(); if (lw) { g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
  }
  // a butter pat: a soft cube, a lighter top, a little melted puddle
  function butterPat(g, cx, by, s, lw, melt) {
    if (melt) { ell(g, cx, by - s * 0.04, s * 0.78, s * 0.16); fs(g, BUTTER, lw * 0.8); }
    rr(g, cx - s * 0.5, by - s * 0.74, s, s * 0.7, s * 0.12); fs(g, BUTTERD, lw);
    rr(g, cx - s * 0.5, by - s * 0.92, s, s * 0.34, s * 0.12); fs(g, BUTTER, lw);
    rr(g, cx - s * 0.36, by - s * 0.86, s * 0.34, s * 0.09, s * 0.04); g.fillStyle = BUTTERL; g.fill();
  }
  function strawberry(g, cx, by, r, lw) {   // a strawberry standing up: heart-round, seeds, leafy cap and a stalk
    g.beginPath(); g.moveTo(cx, by); g.bezierCurveTo(cx - r * 1.25, by - r * 0.55, cx - r * 1.15, by - r * 1.85, cx, by - r * 1.62);
    g.bezierCurveTo(cx + r * 1.15, by - r * 1.85, cx + r * 1.25, by - r * 0.55, cx, by); g.closePath(); fs(g, STRAW, lw);
    g.save(); g.clip(); ell(g, cx + r * 0.45, by - r * 0.55, r * 0.7, r * 1.1); g.fillStyle = STRAWD; g.fill(); g.restore();
    g.fillStyle = SEED;
    for (let k = 0; k < 14; k++) { const a = k * 2.4, q = (k % 5) / 5 + 0.1, x = cx + Math.cos(a) * r * 0.75 * q * 1.2, y = by - r * (0.35 + ((k * 7) % 11) / 11 * 1.05); ell(g, x, y, r * 0.05, r * 0.08, 0.3); g.fill(); }
    for (let k = 0; k < 5; k++) {   // the leafy cap
      const a = -Math.PI / 2 + (k - 2) * 0.55; g.beginPath(); g.moveTo(cx, by - r * 1.62);
      g.quadraticCurveTo(cx + Math.cos(a - 0.4) * r * 0.7, by - r * 1.62 + Math.sin(a - 0.4) * r * 0.25 + r * 0.3, cx + Math.cos(a) * r * 0.9, by - r * 1.5 + r * 0.18);
      g.quadraticCurveTo(cx + Math.cos(a + 0.4) * r * 0.5, by - r * 1.5, cx, by - r * 1.62); fs(g, LEAF, lw * 0.8);
    }
    rr(g, cx - r * 0.07, by - r * 2.0, r * 0.14, r * 0.42, r * 0.06); fs(g, LEAFD, lw * 0.7);
    ell(g, cx - r * 0.42, by - r * 1.2, r * 0.14, r * 0.24, -0.4); g.fillStyle = "rgba(255,255,255,.4)"; g.fill();
  }
  function blueberry(g, x, y, r, lw) {
    circ(g, x, y, r); fs(g, BLUE, lw);
    g.save(); circ(g, x, y, r); g.clip(); ell(g, x + r * 0.35, y + r * 0.4, r * 0.9, r * 0.8); g.fillStyle = BLUED; g.fill(); g.restore();
    circ(g, x, y, r); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI * 0.2, q = k % 2 ? 0.13 : 0.3; g.lineTo(x + Math.cos(a) * r * q, y - r * 0.45 + Math.sin(a) * r * q * 0.8); } g.closePath();   // its little star crown
    g.fillStyle = BLUED; g.fill(); g.strokeStyle = O; g.lineWidth = lw * 0.6; g.lineJoin = "round"; g.stroke();
    ell(g, x - r * 0.4, y - r * 0.38, r * 0.2, r * 0.13, -0.6); g.fillStyle = "rgba(255,255,255,.45)"; g.fill();
  }
  function leaf(g, x, y, len, wid, ang, col, lw) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.45, -wid, len, 0); g.quadraticCurveTo(len * 0.45, wid, 0, 0); g.closePath(); fs(g, col, lw);
    g.beginPath(); g.moveTo(len * 0.1, 0); g.lineTo(len * 0.8, 0); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = Math.max(1.5, lw * 0.5); g.stroke();
    g.restore();
  }
  // a cereal loop seen at a slant: a fat ring, its hole showing the milk
  function loop(g, x, y, r, col, lw) {
    g.beginPath(); g.ellipse(x, y, r, r * 0.5, 0, 0, Math.PI * 2); g.ellipse(x, y - r * 0.04, r * 0.42, r * 0.2, 0, 0, Math.PI * 2, true); g.fillStyle = col; g.fill("evenodd");
    g.save(); g.beginPath(); g.ellipse(x, y, r, r * 0.5, 0, 0, Math.PI * 2); g.clip(); g.beginPath(); g.ellipse(x, y + r * 0.34, r * 1.1, r * 0.32, 0, 0, Math.PI * 2); g.fillStyle = A.shade(col, -0.16); g.fill(); g.restore();
    g.beginPath(); g.ellipse(x, y, r, r * 0.5, 0, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.ellipse(x, y - r * 0.04, r * 0.42, r * 0.2, 0, 0, Math.PI * 2); g.stroke();
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3; ell(g, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.36, r * 0.06, r * 0.035); g.fillStyle = "rgba(255,255,255,.55)"; g.fill(); }
  }
  // ---------- the pictures ----------
  function straw(v) {   // a giant strawberry in the field, a leaf or two at its foot
    return bake(260, 290, (g) => {
      shadow(g, 130, 282, 100, 8);
      if (v) { leaf(g, 128, 284, 100, 26, -2.6, LEAF, 4); leaf(g, 132, 284, 92, 24, -0.5, LEAFD, 4); }
      strawberry(g, 130, 284, v ? 92 : 104, 6);
    });
  }
  function bush() {   // a blueberry bush: leafy, heavy with berries
    return bake(320, 230, (g) => {
      g.translate(10, 0); shadow(g, 150, 222, 130, 9);
      g.beginPath(); g.moveTo(24, 224); g.bezierCurveTo(4, 150, 60, 70, 120, 84); g.bezierCurveTo(150, 30, 240, 50, 248, 110); g.bezierCurveTo(296, 120, 298, 200, 276, 224); g.closePath(); fs(g, LEAF, 6);
      g.save(); g.clip(); ell(g, 200, 220, 140, 70); g.fillStyle = LEAFD; g.fill(); g.restore();
      for (const [x, y, a] of [[70, 110, -2.2], [190, 70, -1.0], [250, 140, -0.3], [40, 180, -2.8]]) leaf(g, x, y, 46, 14, a, LEAFD, 3.5);
      for (const [x, y, r] of [[90, 150, 26], [130, 128, 24], [168, 160, 27], [210, 124, 22], [236, 176, 24], [120, 186, 22], [60, 194, 20], [190, 196, 21]]) blueberry(g, x, y, r, 4.5);
    });
  }
  function banana() {   // a banana tree: a curvy trunk, big leaves, a bunch of giant bananas
    return bake(300, 540, (g) => {
      shadow(g, 150, 532, 70, 7);
      g.beginPath(); g.moveTo(132, 534); g.bezierCurveTo(126, 400, 156, 300, 146, 190); g.lineTo(170, 190); g.bezierCurveTo(182, 300, 158, 420, 170, 534); g.closePath(); fs(g, "#c9a060", 6);
      g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 3; for (let y = 230; y < 520; y += 46) { g.beginPath(); g.moveTo(138 + (y % 3), y); g.quadraticCurveTo(152, y + 10, 166, y - 2); g.stroke(); }
      for (const [a, l] of [[-2.7, 150], [-2.0, 140], [-1.2, 150], [-0.45, 140], [-3.1, 110], [0.05, 112]]) leaf(g, 158, 196, l, 34, a, a < -1.6 ? LEAFD : LEAF, 5);
      for (let k = 0; k < 4; k++) {   // the bunch
        const x = 120 + k * 22, y = 236 + (k % 2) * 10;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 30, y + 46, x - 8, y + 96); g.quadraticCurveTo(x + 6, y + 60, x + 16, y + 6); g.closePath(); fs(g, BANANA, 4.5);
        g.beginPath(); g.moveTo(x + 8, y + 10); g.quadraticCurveTo(x - 6, y + 50, x - 4, y + 86); g.strokeStyle = BANANAD; g.lineWidth = 4; g.stroke();
      }
      rr(g, 140, 222, 40, 22, 8); fs(g, "#8a6a3a", 4);
    });
  }
  function croissant() {   // a giant croissant lying in the field: fat crescent segments, glazed
    return bake(440, 260, (g) => {
      shadow(g, 220, 250, 190, 10);
      const segsX = [[60, 200, 50, 46], [120, 176, 66, 70], [220, 160, 84, 92], [320, 176, 66, 70], [380, 200, 50, 46]];
      for (const [x, y, rx, ry] of [segsX[0], segsX[4], segsX[1], segsX[3], segsX[2]]) {
        ell(g, x, y, rx, ry); fs(g, "#e7a24c", 6);
        g.save(); ell(g, x, y, rx, ry); g.clip(); ell(g, x, y + ry * 0.55, rx * 1.1, ry * 0.6); g.fillStyle = "#c98236"; g.fill(); g.restore();
        ell(g, x, y, rx, ry); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        ell(g, x - rx * 0.3, y - ry * 0.5, rx * 0.35, ry * 0.12, -0.3); g.fillStyle = "rgba(255,240,200,.6)"; g.fill();
      }
    });
  }
  // a muffin cottage: a paper-cup house (its pleats are the walls), a muffin-top roof with blueberries, a chimney
  const MUF = { w: 520, h: 640, chim: [380, 96] };
  function muffin(v) {
    return bake(MUF.w, MUF.h, (g) => {
      const cup = v ? SKYB : PINK, cupd = v ? "#86b2e0" : PINKD;
      shadow(g, 260, 630, 230, 10);
      g.beginPath(); g.moveTo(70, 300); g.lineTo(450, 300); g.lineTo(410, 628); g.lineTo(110, 628); g.closePath(); fs(g, cup, 7);
      g.save(); g.clip(); for (let k = 0; k < 9; k++) { const x0 = 70 + k * 42.2, x1 = 110 + k * 33.3; if (k % 2) { g.beginPath(); g.moveTo(x0, 300); g.lineTo(x0 + 42.2, 300); g.lineTo(x1 + 33.3, 628); g.lineTo(x1, 628); g.closePath(); g.fillStyle = cupd; g.fill(); } } g.restore();
      g.beginPath(); g.moveTo(70, 300); g.lineTo(450, 300); g.lineTo(410, 628); g.lineTo(110, 628); g.closePath(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      // the door and two windows
      rr(g, 220, 470, 84, 158, [42, 42, 4, 4]); fs(g, "#a86a3e", 6); circ(g, 284, 556, 7); fs(g, GOLD, 3);
      for (const x of [140, 334]) { rr(g, x, 380, 64, 64, 32); fs(g, "#fff1b8", 6); g.beginPath(); g.moveTo(x + 32, 382); g.lineTo(x + 32, 442); g.moveTo(x + 2, 412); g.lineTo(x + 62, 412); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      // the chimney (a little stick of cinnamon)
      rr(g, 360, 90, 44, 130, 10); fs(g, "#b8743c", 6); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(372, 100); g.lineTo(372, 210); g.stroke();
      // the muffin top roof
      g.beginPath(); g.moveTo(40, 318); g.bezierCurveTo(10, 250, 70, 180, 140, 190); g.bezierCurveTo(170, 110, 330, 100, 370, 180); g.bezierCurveTo(450, 170, 520, 250, 480, 318); g.quadraticCurveTo(260, 346, 40, 318); g.closePath(); fs(g, "#e2a556", 7);
      g.save(); g.clip(); ell(g, 300, 330, 260, 60); g.fillStyle = "#c98a3e"; g.fill(); ell(g, 200, 170, 120, 30); g.fillStyle = "#f0c27a"; g.fill(); g.restore();
      for (const [x, y, r] of [[120, 260, 20], [200, 220, 22], [290, 190, 20], [380, 236, 22], [440, 284, 18], [250, 280, 18], [330, 290, 16], [160, 300, 15]]) blueberry(g, x, y, r, 4);
      g.fillStyle = "#fff4d8"; for (const [x, y] of [[170, 250], [240, 250], [320, 240], [400, 270], [210, 300]]) { rr(g, x, y, 16, 7, 3); g.fill(); }   // sugar crumbs
    });
  }
  function lamp() {   // a lamp post like a syrup bottle on a stick: a golden pole, a cream globe with a butter cap
    return bake(120, 540, (g) => {
      shadow(g, 60, 534, 30, 5);
      rr(g, 48, 150, 24, 386, 10); fs(g, "#e2a556", 5);
      rr(g, 34, 510, 52, 26, 10); fs(g, "#c98a3e", 5);
      circ(g, 60, 104, 46); fs(g, "#fff3c8", 6); ell(g, 44, 88, 12, 18, -0.4); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
      rr(g, 30, 36, 60, 26, 10); fs(g, BUTTER, 5); rr(g, 40, 150, 40, 16, 6); fs(g, BUTTERD, 4);
    });
  }
  function bunting(f) {   // berry bunting over the road: little pennants on a rope between two strawberry-topped posts
    return bake(1200, 560, (g) => {
      for (const x of [40, 1160]) { rr(g, x - 13, 120, 26, 436, 10); fs(g, "#e2a556", 5); strawberry(g, x, 124, 34, 5); }
      const sag = [60, 54, 66][f], y0 = 160;
      const yAt = (x) => y0 + sag * Math.sin(Math.PI * (x - 40) / 1120);
      g.beginPath(); for (let x = 40; x <= 1160; x += 20) g.lineTo(x, yAt(x)); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      const cols = [STRAW, BUTTER, BLUE, "#ffb36a", CREAM];
      for (let k = 0; k < 13; k++) {
        const x = 90 + k * 80, y = yAt(x), sw = [0, 6, -6][(k + f) % 3];
        g.beginPath(); g.moveTo(x - 28, y); g.lineTo(x + 28, y + 2); g.lineTo(x + sw, y + 64); g.closePath(); fs(g, cols[k % 5], 4.5);
        if (k % 5 === 1) { circ(g, x + sw * 0.4, y + 22, 7); fs(g, STRAW, 2.5); }
      }
    }, 1.5);
  }
  function signBoard(a, b, w, h, deco, col) {
    return bake(w, h + 30, (g) => {
      g.translate(0, 30);
      shadow(g, w / 2, h - 6, w * 0.42, 6);
      for (const x of [w * 0.22, w * 0.78]) { rr(g, x - 9, h * 0.4, 18, h * 0.6 - 4, 8); fs(g, "#e2a556", 5); }
      rr(g, 12, 18, w - 24, h * 0.52, 22); fs(g, CREAM, 7);
      g.save(); rr(g, 12, 18, w - 24, h * 0.52, 22); g.clip(); g.fillStyle = col || STRAW; g.fillRect(12, 18, w, 16); g.restore();
      rr(g, 12, 18, w - 24, h * 0.52, 22); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      words(g, a, w / 2, 18 + h * 0.21, w - 70, h * 0.14, O);
      if (b) words(g, b, w / 2, 18 + h * 0.39, w - 80, h * 0.105, BROWND);
      if (deco) deco(g, w, h);
    });
  }
  function mug() {   // a giant cocoa mug with a marshmallow (steam drawn live)
    return bake(420, 380, (g) => {
      g.translate(10, 0); shadow(g, 180, 372, 150, 9);
      g.beginPath(); g.arc(310, 210, 70, -1.2, 1.2); g.lineWidth = 40; g.strokeStyle = O; g.stroke(); g.lineWidth = 26; g.strokeStyle = CORAL; g.stroke();
      rr(g, 40, 100, 280, 272, 40); fs(g, CORAL, 7);
      g.save(); rr(g, 40, 100, 280, 272, 40); g.clip(); g.fillStyle = "#f06e60"; g.fillRect(230, 100, 100, 280); g.restore();
      rr(g, 40, 100, 280, 272, 40); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      ell(g, 180, 104, 136, 26); fs(g, CHOC, 6);
      rr(g, 140, 70, 70, 54, 14); fs(g, CREAM, 5); rr(g, 196, 82, 56, 44, 12); fs(g, "#fff0f4", 5);
      for (const [x, y] of [[100, 200], [180, 250], [250, 190], [120, 300], [230, 310]]) { circ(g, x, y, 14); g.fillStyle = "#fff3e6"; g.fill(); }
    });
  }
  function eggCup() {   // a boiled egg in an egg cup, a little hat of a top
    return bake(300, 340, (g) => {
      shadow(g, 150, 332, 100, 8);
      rr(g, 80, 300, 140, 32, 12); fs(g, BLUE, 6);
      g.beginPath(); g.moveTo(110, 302); g.lineTo(190, 302); g.lineTo(178, 240); g.bezierCurveTo(250, 230, 250, 170, 240, 160); g.lineTo(60, 160); g.bezierCurveTo(50, 170, 50, 230, 122, 240); g.closePath(); fs(g, BLUEL, 6);
      ell(g, 150, 110, 84, 104); fs(g, "#fff3dc", 6);
      g.save(); ell(g, 150, 110, 84, 104); g.clip(); ell(g, 190, 140, 70, 110); g.fillStyle = "#f6e2c0"; g.fill(); g.restore();
      ell(g, 150, 110, 84, 104); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(58, 160); g.lineTo(242, 160); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      ell(g, 120, 64, 16, 26, -0.4); g.fillStyle = "rgba(255,255,255,.6)"; g.fill();
    });
  }
  // THE PANCAKE STACK WALL's lone picture (the wall itself is drawn along the road by SCENE.kit.wall) and the cliff art
  function stackPic(v) {
    return bake(600, 460, (g) => { stack(g, 300, 452, 5, 262, 246, 74, 6, v * 7, { lens: [0.4, 1.9, 0.7, 2.6, 0.5] }); }, 1);
  }
  function butterBlock() {   // a butter pat on the plateau (and along the ramp), its puddle melting
    return bake(300, 200, (g) => { shadow(g, 150, 190, 130, 8); butterPat(g, 150, 192, 170, 6, true); });
  }
  function jug() {   // a syrup jug: a cream jug, syrup brimming and dripping off the spout
    return bake(490, 560, (g) => {
      g.translate(10, 0); shadow(g, 220, 550, 180, 10);
      g.beginPath(); g.arc(352, 300, 76, -1.3, 1.3); g.lineWidth = 46; g.strokeStyle = O; g.stroke(); g.lineWidth = 30; g.strokeStyle = "#f6ead0"; g.stroke();
      g.beginPath(); g.moveTo(110, 120); g.lineTo(330, 120); g.bezierCurveTo(350, 260, 380, 420, 330, 548); g.lineTo(110, 548); g.bezierCurveTo(60, 420, 90, 260, 110, 120); g.closePath(); fs(g, "#f6ead0", 8);
      g.save(); g.clip(); g.fillStyle = "#e9d8b8"; g.fillRect(260, 100, 140, 460); g.fillStyle = BLUEL; g.fillRect(60, 380, 340, 30); g.restore();
      g.beginPath(); g.moveTo(110, 120); g.lineTo(330, 120); g.bezierCurveTo(350, 260, 380, 420, 330, 548); g.lineTo(110, 548); g.bezierCurveTo(60, 420, 90, 260, 110, 120); g.closePath(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(100, 112); g.lineTo(40, 70); g.lineTo(40, 110); g.lineTo(110, 150); g.closePath(); fs(g, "#f6ead0", 7);
      ell(g, 220, 118, 116, 24); fs(g, SYRUP, 7);
      drip(g, 46, 104, 22, 150, 5); drip(g, 150, 126, 22, 70, 5); drip(g, 270, 128, 20, 100, 5);
      ell(g, 190, 112, 40, 8); g.fillStyle = SYRUPL; g.fill();
    });
  }
  function fork() {   // a giant fork stuck tines-down in the plateau, the handle up
    return bake(220, 940, (g) => {
      shadow(g, 110, 930, 90, 8);
      const SIL = "#dfe6ee", SILD = "#b9c4d2";
      g.beginPath(); g.moveTo(92, 40); g.quadraticCurveTo(110, 20, 128, 40); g.lineTo(134, 520); g.lineTo(86, 520); g.closePath(); fs(g, SIL, 7);
      g.fillStyle = SILD; g.fillRect(112, 60, 14, 450); g.beginPath(); g.moveTo(92, 40); g.quadraticCurveTo(110, 20, 128, 40); g.lineTo(134, 520); g.lineTo(86, 520); g.closePath(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(40, 940); g.lineTo(40, 700); g.quadraticCurveTo(40, 560, 110, 520); g.quadraticCurveTo(180, 560, 180, 700); g.lineTo(180, 940); g.closePath(); fs(g, SIL, 7);
      g.fillStyle = SILD; for (const x of [70, 100, 130]) g.fillRect(x, 720, 20, 222);
      g.fillStyle = "#c9ced8"; g.fillRect(150, 640, 24, 300);
      g.beginPath(); g.moveTo(40, 940); g.lineTo(40, 700); g.quadraticCurveTo(40, 560, 110, 520); g.quadraticCurveTo(180, 560, 180, 700); g.lineTo(180, 940); g.closePath(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      ell(g, 110, 930, 96, 14); fs(g, CAKED, 0);
    }, 1.2);
  }
  // floating in the syrup lake: a blueberry, a strawberry slice, a little waffle island with a butter pat
  function berryF() { return bake(200, 140, (g) => { ell(g, 100, 126, 92, 14); fs(g, SYRUPL, 4); blueberry(g, 100, 92, 48, 5); ell(g, 100, 128, 70, 9); g.fillStyle = SYRUP; g.fill(); }); }
  function strawF() {
    return bake(260, 150, (g) => {
      ell(g, 130, 134, 120, 14); fs(g, SYRUPL, 4);
      g.beginPath(); g.moveTo(130, 136); g.bezierCurveTo(20, 120, 20, 30, 130, 40); g.bezierCurveTo(240, 30, 240, 120, 130, 136); g.closePath(); fs(g, STRAW, 6);
      g.save(); g.clip(); ell(g, 130, 92, 70, 40); g.fillStyle = "#ff8f96"; g.fill(); ell(g, 130, 92, 30, 18); g.fillStyle = "#ffd0d0"; g.fill(); g.restore();
      g.fillStyle = SEED; for (const [x, y] of [[70, 80], [190, 80], [100, 116], [160, 116], [130, 60]]) { ell(g, x, y, 4, 6); g.fill(); }
    });
  }
  function waffleSq(g, x, y, w, h, lw) {   // a waffle square seen a little from above (grid pockets)
    rr(g, x, y, w, h, Math.min(w, h) * 0.12); fs(g, "#efb556", lw);
    g.save(); rr(g, x, y, w, h, Math.min(w, h) * 0.12); g.clip();
    const n = 4, cw = w / n, ch = h / n; g.fillStyle = "#d08f36";
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) rr(g, x + a * cw + cw * 0.16, y + b * ch + ch * 0.18, cw * 0.68, ch * 0.64, cw * 0.1), g.fill();
    g.restore(); rr(g, x, y, w, h, Math.min(w, h) * 0.12); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function isle() { return bake(360, 190, (g) => { ell(g, 180, 172, 170, 16); fs(g, SYRUPL, 4); waffleSq(g, 40, 70, 280, 100, 6); g.fillStyle = "#c98236"; g.fillRect(44, 160, 272, 12); butterPat(g, 190, 108, 80, 5); }); }
  function melt() { return bake(200, 120, (g) => { ell(g, 100, 106, 92, 12); fs(g, BUTTER, 4); butterPat(g, 100, 106, 92, 5); drip(g, 40, 100, 14, 18, 3, BUTTER); }); }
  // a sheet of falling syrup between x0 and x1 (from y0 down to y1): overlapping ribbons with wavy edges in three tones,
  // light runnels sliding down (f: the frame, so the runnels move), a lip at the top and splash puffs at the foot
  function syrupSheet(g, x0, x1, y0, y1, f, lw, foam) {
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0 - 6); g.lineTo(x1 + 4, y1); g.lineTo(x0 - 8, y1); g.closePath(); g.fillStyle = "#dc8630"; g.fill();
    g.save(); g.clip();
    const TONES = [SYRUPD, SYRUP, "#e8973a", SYRUPD, "#d9822e"];
    for (let x = x0 - 10, n = 0; x < x1 + 20; n++) {
      const wd = 26 + ((n * 37) % 5) * 9, ph = n * 1.9;
      g.beginPath(); g.moveTo(x, y0 - 10);
      for (let y = y0 - 10; y <= y1 + 10; y += 30) g.lineTo(x + Math.sin(y * 0.012 + ph) * 6, y);
      for (let y = y1 + 10; y >= y0 - 10; y -= 30) g.lineTo(x + wd + Math.sin(y * 0.012 + ph + 0.8) * 6, y);
      g.closePath(); g.fillStyle = TONES[n % 5]; g.fill();
      x += wd * 0.8 + ((n * 13) % 3) * 6;
    }
    g.fillStyle = "rgba(255,212,140,.6)";
    for (let k = 0, x = x0 + 16; x < x1 - 4; k++, x += 34 + ((k * 7) % 3) * 10) { const len = 70 + ((k * 31) % 4) * 30, y = y0 + mod(k * 151 + f * 64, y1 - y0 + len) - len; rr(g, x, y, 7, len, 3.5); g.fill(); }
    g.restore();
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 - 8, y1); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    if (foam) for (let x = x0 + 16, k = 0; x < x1 + 20; x += 52, k++) { circ(g, x, y1 - 8 - ((k + f) % 2) * 12, 28 + ((k + f) % 3) * 7); fs(g, "#f7c27a", lw * 0.7); }
  }
  // a column of pancakes seen edge-on, for the cliffs (clipped by the caller)
  function cliffBands(g, x0, y0, w, h, lw, k0) {
    for (let y = y0 + h, k = k0 || 0; y > y0 - 80; k++) { const th = 74 + ((k * 29) % 4) * 10; pancake(g, x0 + w / 2 + ((k * 37) % 23) - 11, y, w / 2 + 40, th, lw); y -= th * 0.86; }
  }
  // ---------- THE SYRUP FALLS TUNNEL (glow-up 12-28) ----------
  // Jaime: the old falls arches (a baked face-on picture every 3 road pieces) read as "many flat pieces arranged in
  // front of each other instead of one flat one kind of wrapped". Now it is drawn the house's known-good way for a
  // tunnel (js/scenery-mountain.js's Toot Toot Tunnel, 313dc96b; the volcano and the mine the same): RINGS, far to near,
  // a cross-section on every 2nd road piece, and each ring fills only the band between its own outline and the one just
  // beyond it, so the cliff, the overhang and the curtain are one surface wrapped along the road. Every line runs ALONG
  // the tunnel (the pancake layers and their creases, the syrup lip); only the syrup runnels on the curtain run across.
  // The cross-section, in world units (x across the road, y up): the pancake cliff on your left (each pancake bulging
  // toward you, a crease between), the overhang's underside (its pancakes seen from below), the syrup lip, the curtain
  // on your right with foam at its foot. The mouth (seen from the shore) is a baked cliff face whose hole is this same
  // outline, drawn at the first ring, so the face and the tunnel meet exactly.
  const TUN = { XL: -1780, XR: 1750, SHL: 2650, CROWN: 3700, LIP: 3050 };
  const TC = [PGD, PRIM, PG, O, "#d18c3c", "#e6a856", SYRUPL, SYRUP, "#f7c27a"];
  const TX = [], TY = [], TE = [];   // the outline's points and each edge's colour (an index into TC; edge k joins k and k+1)
  (() => {
    const pt = (x, y, c) => { if (c != null) TE.push(c); TX.push(x); TY.push(y); };
    pt(TUN.XL, 0);
    let y0 = 0;
    for (const th of [560, 640, 520, 600, 330]) {   // the cliff's pancakes, each bulging toward the road
      pt(TUN.XL, y0 + 24, 3);
      for (const f of [0.15, 0.3, 0.5, 0.68, 0.84, 1]) pt(TUN.XL + 120 * Math.sin(Math.PI * f), y0 + th * f, f <= 0.3 ? 0 : f <= 0.68 ? 1 : 2);
      y0 += th;
    }
    const ax = (a) => lerp(TUN.XL, TUN.XR, a), ay = (a) => { const b = lerp(TUN.SHL, TUN.LIP, a); return b + (TUN.CROWN - b) * Math.sin(Math.PI * a); };
    for (const [a0, a1] of [[0, 0.24], [0.24, 0.5], [0.5, 0.76], [0.76, 1]]) {   // the overhang: its pancakes seen from below
      pt(ax(a0 + 0.012), ay(a0 + 0.012), 3);
      for (let j = 1; j <= 3; j++) { const a = lerp(a0 + 0.012, a1, j / 3); pt(ax(a), ay(a), 4); }
    }
    pt(TUN.XR + 30, TUN.LIP - 160, 6);   // the syrup lip, pouring over the overhang's edge
    pt(TUN.XR + 50, 1900, 7); pt(TUN.XR + 54, 1760, 6); pt(TUN.XR + 60, 300, 7); pt(TUN.XR + 70, 0, 8);   // the curtain, foam at its foot
  })();
  const TNP = TX.length, TUNS = { N: new Float32Array(TNP * 2), F: new Float32Array(TNP * 2), FE: new Float32Array(TNP * 2), have: false, a: 1 };
  const TCOLS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  function tunRing(g, sp, sx, sy, ww, clip, t, SP) {
    if (TUNS.a < 1 && !sp.portal) return;   // (the mouth is still easing in out of the haze: the inside waits for it)
    const u = ww / 1300, N = TUNS.N, F = TUNS.F, E = TUNS.FE, CH = g.canvas.height / DPRn;
    for (let k = 0; k < TNP; k++) { N[k * 2] = sx + TX[k] * u; N[k * 2 + 1] = sy - TY[k] * u; }
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-4000, -9000, 12000, clip + 9000); g.clip(); }
    if (TUNS.have && sy - TUN.CROWN * u < CH + 50) {
      for (let k = 0; k < TNP * 2; k += 2) {   // the far outline pushed a pixel on into the farther band: no hairline seams
        const dx = F[k] - N[k], dy = F[k + 1] - N[k + 1], e = 1 / Math.max(1, Math.abs(dx) + Math.abs(dy)); E[k] = F[k] + dx * e; E[k + 1] = F[k + 1] + dy * e;
      }
      // (no base fill under the colours: its soft edge showed as a light hairline at every ring; the colours cover the band)
      const seam = ww > 500;   // (far rings are a few pixels deep: no seam shows, so no strokes)
      for (let ci = 0; ci < TCOLS.length; ci++) {
        const c = TCOLS[ci]; g.beginPath();
        for (let k = 0; k < TNP - 1; k++) {   // (each edge's quad runs a pixel past its ends, under its neighbours: no light hairlines between colours)
          if (TE[k] !== c) continue; const a = k * 2, b = a + 2;
          let dx = N[b] - N[a], dy = N[b + 1] - N[a + 1], e = 0.9 / Math.max(0.9, Math.abs(dx) + Math.abs(dy)); dx *= e; dy *= e;
          let fx = E[b] - E[a], fy = E[b + 1] - E[a + 1], f = 0.9 / Math.max(0.9, Math.abs(fx) + Math.abs(fy)); fx *= f; fy *= f;
          g.moveTo(N[a] - dx, N[a + 1] - dy); g.lineTo(N[b] + dx, N[b + 1] + dy); g.lineTo(E[b] + fx, E[b + 1] + fy); g.lineTo(E[a] - fx, E[a + 1] - fy); g.closePath();
        }
        g.fillStyle = TC[c]; g.fill(); if (seam) { g.strokeStyle = TC[c]; g.lineWidth = 1.2; g.stroke(); }   // (and, on the near rings, a stroke in its own colour: no hairline seams)
      }
    }
    if (sp.exit) {   // the far end's rim (seen from inside), so the opening has a finished edge
      g.beginPath(); g.moveTo(N[0], N[1]); for (let k = 1; k < TNP; k++) g.lineTo(N[k * 2], N[k * 2 + 1]);
      g.strokeStyle = PGD; g.lineWidth = Math.max(2, 90 * u); g.lineJoin = "round"; g.stroke(); g.strokeStyle = O; g.lineWidth = Math.max(1, 26 * u); g.stroke();
    }
    if (sp.portal) {   // the mouth: the cliff face (its hole is this ring's outline), the curtain flowing live
      g.globalAlpha = TUNS.a; const fw = FF.w * 6 * u;
      big(g, SP.pkFallsFace, sx, sy, fw, clip);
      if (fw > 40) {
        const k = fw / FF.w, top = sy - FF.h * k;
        g.fillStyle = "rgba(255,205,130,.55)"; g.beginPath();
        for (let m = 0; m < 6; m++) { const x = sx + (FF.curtL + 24 + m * 56 - FF.w / 2) * k, y = top + (FF.cT + mod(t * 300 + m * 173, FF.h - FF.cT - 80)) * k; g.rect(x, y, 7 * k, 80 * k); }
        g.fill();
      }
      g.globalAlpha = 1;
    }
    if (clipIt) g.restore();
    const tmp = TUNS.F; TUNS.F = TUNS.N; TUNS.N = tmp; TUNS.have = true;
  }
  // THE SYRUP FALLS' MOUTH: a towering pancake cliff over the road, the curtain pouring off its top on the right into the
  // lake (1 px = 6 world units, 1500 x 1200, the road's centre at px 750); its hole is the tunnel's outline (TUN above)
  const FF = { w: 1500, h: 1200, curtL: 1046, cT: 220 };   // (cT: the curtain's top, set when it's baked)
  function fallsFace() {
    return bake(FF.w, FF.h, (g) => {
      const top = (x) => 150 - Math.sin(x * 0.006) * 30 - Math.sin(x * 0.017 + 1) * 14;
      const hole = () => { g.moveTo(750 + TX[0] / 6, FF.h - TY[0] / 6); for (let k = 1; k < TNP; k++) g.lineTo(750 + TX[k] / 6, FF.h - TY[k] / 6); g.lineTo(750 + TX[TNP - 1] / 6, FF.h + 10); g.lineTo(750 + TX[0] / 6, FF.h + 10); g.closePath(); };
      g.save(); g.beginPath(); g.rect(-10, -10, FF.w + 20, FF.h + 20); hole(); g.clip("evenodd");
      // (glow-up: the cliff is a giant stack, its pancakes' round ends finishing both sides; no raw picture edge)
      const ty = stack(g, 750, FF.h + 30, 13, 680, 630, 92, 6, 5, { lens: [0.5, 2.2, 0.7, 4.0, 0.4, 1.4, 0.6, 3.0, 0.9, 0.3, 2.6], noButter: true });
      butterPat(g, 430, ty - 20, 170, 6); butterPat(g, 780, ty - 30, 130, 6);
      // the curtain, pouring off the top pancake over a lip of syrup, into the lake (the pancakes' ends peek out past it)
      const cT = ty - 20, cR = 1390; FF.cT = cT;
      syrupSheet(g, FF.curtL, cR, cT, FF.h, 0, 7, true);
      g.beginPath(); g.moveTo(cR + 4, cT); g.lineTo(cR + 8, FF.h); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      rr(g, FF.curtL - 40, cT - 34, cR - FF.curtL + 60, 50, 24); fs(g, SYRUPL, 6);
      g.restore();
      // the mouth's rim (the outline round the hole, not along the ground), syrup dripping off its lip
      g.beginPath(); g.moveTo(750 + TX[0] / 6, FF.h - TY[0] / 6); for (let k = 1; k < TNP; k++) g.lineTo(750 + TX[k] / 6, FF.h - TY[k] / 6);
      g.strokeStyle = O; g.lineWidth = 9; g.lineJoin = "round"; g.stroke();
      for (let k = 0; k < 9; k++) { const a = 0.1 + k * 0.1, x = 750 + lerp(TUN.XL, TUN.XR, a) / 6, b = lerp(TUN.SHL, TUN.LIP, a), y = FF.h - (b + (TUN.CROWN - b) * Math.sin(Math.PI * a)) / 6; drip(g, x, y - 6, 16, 22 + ((k * 29) % 40), 4); }
    }, 1);
  }
  function loopPic(v) { const col = ["#ff9a5a", "#ffd24d", "#ff7fa8"][v]; return bake(220, 130, (g) => { ell(g, 110, 104, 104, 20); fs(g, MILKD, 3); loop(g, 110, 74, 90, col, 6); }); }
  function bananaF() {   // a banana slice floating in the milk: a cream disc, its seeds in a little ring
    return bake(200, 110, (g) => { ell(g, 100, 92, 92, 14); fs(g, MILKD, 3); ell(g, 100, 70, 84, 34); fs(g, "#fff1b8", 6); ell(g, 100, 66, 64, 24); g.fillStyle = "#fff7d4"; g.fill();
      g.fillStyle = "#c9a060"; for (let k = 0; k < 6; k++) { const a = k * 1.047; ell(g, 100 + Math.cos(a) * 22, 66 + Math.sin(a) * 9, 4, 2.5); g.fill(); } });
  }
  function spoon() {   // a giant spoon standing in the milk, the handle leaning out of the bowl
    return bake(420, 1040, (g) => {
      const SIL = "#dfe6ee", SILD = "#b9c4d2"; g.translate(0, 40);
      ell(g, 210, 984, 190, 16); fs(g, MILKD, 4);
      g.beginPath(); g.moveTo(186, 990); g.lineTo(232, 990); g.lineTo(276, 260); g.lineTo(240, 254); g.closePath(); fs(g, SIL, 7);
      g.fillStyle = SILD; g.fillRect(212, 500, 16, 486);
      g.beginPath(); g.moveTo(186, 990); g.lineTo(232, 990); g.lineTo(276, 260); g.lineTo(240, 254); g.closePath(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      ell(g, 270, 150, 112, 150, 0.12); fs(g, SIL, 8);
      g.save(); ell(g, 270, 150, 112, 150, 0.12); g.clip(); ell(g, 300, 180, 80, 120, 0.12); g.fillStyle = SILD; g.fill(); g.restore();
      ell(g, 270, 150, 112, 150, 0.12); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      ell(g, 236, 96, 26, 50, 0.3); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
      for (const [x, y] of [[150, 990], [262, 992]]) { circ(g, x, y - 8, 14); fs(g, MILK, 3); }
    }, 1.2);
  }
  // a giant toaster (the toast is drawn live, popping out of the slots): mint, rounded, a lever, a dial
  const TO = { w: 560, h: 420, slots: [[190, 96], [370, 96]], sw: 120 };
  function toaster() {
    return bake(TO.w, TO.h, (g) => {
      shadow(g, 280, 404, 270, 14);
      for (const x of [110, 450]) { rr(g, x - 30, 390, 60, 22, 9); fs(g, "#5a8f88", 6); }
      rr(g, 40, 92, 480, 318, 70); fs(g, MINT, 8);
      g.save(); rr(g, 40, 92, 480, 318, 70); g.clip(); g.fillStyle = MINTD; g.fillRect(400, 80, 140, 340); g.fillStyle = "#c4ece4"; g.fillRect(70, 120, 40, 260); g.restore();
      rr(g, 40, 92, 480, 318, 70); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      for (const [x, y] of TO.slots) { rr(g, x - TO.sw / 2, y - 2, TO.sw, 26, 12); fs(g, "#5a8f88", 6); }
      rr(g, 496, 200, 54, 30, 12); fs(g, CORAL, 6); rr(g, 514, 160, 12, 120, 6); fs(g, "#5a8f88", 4);
      circ(g, 160, 300, 34); fs(g, CREAM, 6); g.beginPath(); g.moveTo(160, 300); g.lineTo(180, 278); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      for (const x of [110, 450]) { rr(g, x - 30, 392, 60, 24, 10); fs(g, "#5a8f88", 6); }
      g.fillStyle = "rgba(255,255,255,.55)"; rr(g, 230, 280, 150, 18, 9); g.fill(); rr(g, 230, 320, 110, 18, 9); g.fill();
    });
  }
  function toastSlice() {   // a slice of toast: golden, a crusty edge, a butter pat on it
    return bake(200, 210, (g) => {
      g.beginPath(); g.moveTo(20, 206); g.lineTo(20, 70); g.bezierCurveTo(0, 10, 70, -6, 100, 26); g.bezierCurveTo(130, -6, 200, 10, 180, 70); g.lineTo(180, 206); g.closePath(); fs(g, CRUST, 7);
      g.beginPath(); g.moveTo(38, 196); g.lineTo(38, 76); g.bezierCurveTo(24, 34, 76, 22, 100, 48); g.bezierCurveTo(124, 22, 176, 34, 162, 76); g.lineTo(162, 196); g.closePath(); g.fillStyle = TOAST; g.fill();
      g.fillStyle = "#e3a85a"; for (const [x, y] of [[70, 110], [130, 140], [90, 170], [140, 90]]) { ell(g, x, y, 12, 8); g.fill(); }
      butterPat(g, 100, 140, 64, 4);
    });
  }
  function crumbs(v) {
    return bake(160, 80, (g) => {
      const L = [[[30, 60, 22], [80, 66, 14], [124, 58, 18]], [[44, 64, 16], [100, 58, 24]], [[30, 66, 12], [70, 60, 20], [120, 66, 14]]][v];
      for (const [x, y, r] of L) { rr(g, x - r, y - r * 0.7, r * 2, r * 1.4, r * 0.4); fs(g, v === 1 ? CRUST : TOAST, 3.5); }
      ell(g, 80, 74, 70, 6); g.fillStyle = "rgba(110,60,30,.14)"; g.fill();
    });
  }
  function jamJar(v) { return bake(240, 300, (g) => jamDraw(g, v)); }
  function jamDraw(g, v) {
    const jam = v ? BLUED : STRAWD;
    {
      shadow(g, 120, 292, 100, 8);
      rr(g, 30, 70, 180, 222, 40); fs(g, "#eaf4f6", 6);
      g.save(); rr(g, 30, 70, 180, 222, 40); g.clip(); g.fillStyle = jam; g.fillRect(30, 110, 180, 190); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(52, 120, 22, 150); g.restore();
      rr(g, 30, 70, 180, 222, 40); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 52, 170, 136, 70, 14); fs(g, CREAM, 5); if (v) blueberry(g, 120, 204, 24, 4); else strawberry(g, 120, 230, 26, 4);
      rr(g, 22, 36, 196, 46, 16); fs(g, v ? BLUEL : CORAL, 6);
    }
  }
  // ---------- THE GIANT BREAKFAST (glow-up 12-28, Jaime: "the scenery is a little bit plain... large giant fruit on the
  // sides instead of like tiny ones"): building-sized fruit standing out in the fields, baked at 1x (they stand far out,
  // so they're never drawn bigger than about this on a phone); the giant fork is the plateau's fork, bigger ----------
  function gStraw(v) {   // a giant strawberry, its leaves at its foot (v 1: leaning a little, a bite-sized notch of shine)
    return bake(640, 660, (g) => {
      shadow(g, 320, 650, 250, 14);
      leaf(g, 314, 652, 230, 56, -2.75, LEAF, 7); leaf(g, 326, 652, 220, 52, -0.4, LEAFD, 7);
      if (v) { g.translate(320, 650); g.rotate(0.08); g.translate(-320, -650); }
      strawberry(g, 320, 650, 228, 9);
    }, 1);
  }
  function gBlue() {   // three giant blueberries heaped together on their leaves
    return bake(780, 560, (g) => {
      shadow(g, 390, 548, 330, 14);
      for (const [x, a] of [[205, -2.7], [560, -0.35], [390, -1.6]]) leaf(g, x, 540, 200, 50, a, a < -1.5 ? LEAFD : LEAF, 7);
      blueberry(g, 230, 400, 150, 9); blueberry(g, 560, 410, 140, 9); blueberry(g, 400, 330, 170, 9);
    }, 1);
  }
  function gBanana() {   // a giant banana slice standing on its edge like a wheel, half sunk in the batter
    return bake(640, 600, (g) => {
      shadow(g, 320, 588, 270, 14);
      g.save(); g.beginPath(); g.rect(0, 0, 640, 586); g.clip();
      ell(g, 350, 330, 262, 270); fs(g, "#f3d77a", 9);   // its edge (the slice's thickness)
      ell(g, 310, 330, 262, 270); fs(g, "#fff1b8", 9);
      ell(g, 310, 330, 200, 206); g.fillStyle = "#fff7d6"; g.fill();
      ell(g, 310, 330, 74, 76); g.fillStyle = "#fbe7a6"; g.fill();
      g.fillStyle = "#b98a4a"; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2; ell(g, 310 + Math.cos(a) * 46, 330 + Math.sin(a) * 47, 11, 6, a); g.fill(); }
      ell(g, 220, 220, 60, 22, -0.7); g.fillStyle = "rgba(255,255,255,.6)"; g.fill();
      g.restore();
      g.beginPath(); g.moveTo(40, 586); g.quadraticCurveTo(320, 600, 600, 586); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
    }, 1);
  }
  function gOrange() {   // a giant orange half, its cut face turned to the road, segments and all
    return bake(700, 620, (g) => {
      shadow(g, 350, 606, 300, 14);
      ell(g, 380, 330, 290, 276); fs(g, OJD, 9);   // the peel, round behind
      g.save(); ell(g, 380, 330, 290, 276); g.clip(); ell(g, 470, 400, 200, 230); g.fillStyle = "#e57f16"; g.fill(); g.restore();
      ell(g, 380, 330, 290, 276); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      ell(g, 330, 330, 250, 262); fs(g, "#fff0c8", 9);   // the pith ring, then the segments
      ell(g, 330, 330, 222, 234); g.fillStyle = OJ; g.fill();
      g.strokeStyle = "#fff0c8"; g.lineWidth = 14; g.beginPath();
      for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; g.moveTo(330, 330); g.lineTo(330 + Math.cos(a) * 222, 330 + Math.sin(a) * 234); } g.stroke();
      g.fillStyle = OJL; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 + Math.PI / 10; ell(g, 330 + Math.cos(a) * 140, 330 + Math.sin(a) * 148, 34, 14, a); g.fill(); }
      circ(g, 330, 330, 24); g.fillStyle = "#fff0c8"; g.fill();
      ell(g, 330, 330, 222, 234); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      ell(g, 240, 190, 50, 20, -0.8); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
    }, 1);
  }
  function gJam(v) { return bake(624, 780, (g) => { g.scale(2.6, 2.6); jamDraw(g, v); }, 1); }
  function orangeF() { return bake(220, 110, (g) => { ell(g, 110, 96, 104, 12); fs(g, OJL, 4); g.beginPath(); g.arc(110, 92, 86, Math.PI, 0); g.closePath(); fs(g, OJD, 6); g.beginPath(); g.arc(110, 92, 68, Math.PI, 0); g.closePath(); g.fillStyle = OJL; g.fill(); g.strokeStyle = "#fff0c8"; g.lineWidth = 5; g.beginPath(); for (let k = 1; k < 6; k++) { const a = Math.PI + k * Math.PI / 6; g.moveTo(110, 92); g.lineTo(110 + Math.cos(a) * 66, 92 + Math.sin(a) * 66); } g.stroke(); }); }
  function orangeTree() {
    return bake(340, 560, (g) => {
      shadow(g, 170, 552, 90, 8);
      g.beginPath(); g.moveTo(150, 554); g.quadraticCurveTo(160, 420, 140, 300); g.lineTo(196, 300); g.quadraticCurveTo(184, 420, 194, 554); g.closePath(); fs(g, "#a8743f", 6);
      g.beginPath(); g.moveTo(40, 280); g.bezierCurveTo(0, 150, 100, 40, 170, 60); g.bezierCurveTo(250, 30, 350, 140, 300, 280); g.bezierCurveTo(260, 340, 80, 340, 40, 280); g.closePath(); fs(g, LEAF, 7);
      g.save(); g.clip(); ell(g, 240, 300, 150, 90); g.fillStyle = LEAFD; g.fill(); g.restore();
      for (const [x, y] of [[90, 160], [170, 110], [250, 170], [130, 240], [220, 250], [290, 230]]) { circ(g, x, y, 30); fs(g, OJ, 5); circ(g, x - 9, y - 9, 7); g.fillStyle = "rgba(255,255,255,.5)"; g.fill(); }
    });
  }
  function bits(v) {   // bits of breakfast on the verge (300 x 130): blueberries, crumbs, a strawberry slice, a loop
    return bake(300, 130, (g) => {
      ell(g, 150, 122, 130, 6); g.fillStyle = "rgba(110,60,30,.1)"; g.fill();
      if (v === 0) { blueberry(g, 70, 100, 22, 4); blueberry(g, 116, 108, 18, 4); rr(g, 180, 96, 36, 24, 8); fs(g, TOAST, 3.5); }
      else if (v === 1) { g.beginPath(); g.moveTo(150, 122); g.bezierCurveTo(90, 116, 90, 62, 150, 66); g.bezierCurveTo(210, 62, 210, 116, 150, 122); g.closePath(); fs(g, STRAW, 4); circ(g, 70, 110, 10); fs(g, BUTTER, 3); }
      else { loop(g, 90, 106, 30, "#ffd24d", 4); loop(g, 200, 112, 26, "#ff7fa8", 4); }
    });
  }
  function rimPic() { return bake(300, 150, (g) => { rr(g, 0, 40, 300, 110, 20); fs(g, BOWL, 6); rr(g, 0, 30, 300, 30, 14); fs(g, CREAM, 5); }); }
  // the fried-egg sun and Pancake Peak (the far landmark), baked for the sky
  function eggSun(r) {
    return bake(r * 2.6, r * 2.4, (g) => {
      const cx = r * 1.3, cy = r * 1.2;
      g.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2, q = r * (1 + 0.12 * Math.sin(k * 2.1) + 0.08 * Math.sin(k * 3.7)); g.lineTo(cx + Math.cos(a) * q * 1.18, cy + Math.sin(a) * q * 0.95); } g.closePath(); fs(g, WHITE, r * 0.05);
      circ(g, cx + r * 0.08, cy + r * 0.02, r * 0.5); fs(g, YOLK, r * 0.05);
      g.save(); circ(g, cx + r * 0.08, cy + r * 0.02, r * 0.5); g.clip(); circ(g, cx + r * 0.3, cy + r * 0.24, r * 0.5); g.fillStyle = YOLKD; g.fill(); g.restore();
      circ(g, cx + r * 0.08, cy + r * 0.02, r * 0.5); g.strokeStyle = O; g.lineWidth = r * 0.05; g.stroke();
      ell(g, cx - r * 0.1, cy - r * 0.16, r * 0.16, r * 0.1, -0.5); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
    }, 1);
  }
  const PK = { w: 640, h: 820 };
  function peak() {   // PANCAKE PEAK: a towering stack, a butter glacier melting down the top, syrup rivers
    return bake(PK.w, PK.h, (g) => {
      // (glow-up: soft rounded pancakes, the cooked rims, syrup running over the top in round drips, the long ones
      // pouring on down the stack, and the butter glacier, a big pat melting over the top)
      const ty = stack(g, 320, 798, 11, 286, 172, 66, 5, 3, { lens: [0.6, 1.9, 1.0, 0.4, 2.6, 0.8, 1.4], noButter: true });
      g.beginPath(); g.moveTo(236, ty - 40); g.lineTo(404, ty - 46); g.lineTo(414, ty - 6); g.quadraticCurveTo(424, ty + 70, 404, ty + 120); g.arc(394, ty + 120, 10, 0, Math.PI); g.quadraticCurveTo(376, ty + 40, 344, ty + 24);
      g.lineTo(304, ty + 20); g.quadraticCurveTo(272, ty + 100, 256, ty + 74); g.quadraticCurveTo(240, ty + 20, 226, ty); g.closePath(); fs(g, BUTTER, 5);
      g.fillStyle = BUTTERL; rr(g, 398, ty + 4, 7, 70, 3.5); g.fill();
      butterPat(g, 320, ty - 30, 130, 5);
      blueberry(g, 214, ty - 26, 30, 4); blueberry(g, 246, ty - 12, 26, 4); strawberry(g, 432, ty - 2, 34, 4);   // berries on top, like the cakes' toppings
    }, 1);
  }

  // ---------- the far view ----------
  let sky = null, now = 0, TR = null, WW = {}, SPR = null, DPRn = 1, alt = 0;
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.3);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#6fbcef"); gr.addColorStop(0.5, "#aedcf4"); gr.addColorStop(0.82, "#ffe8c8"); gr.addColorStop(1, "#ffd8a6");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const layer = (top, fill, line, extra, lw) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = lw || 2; c.stroke();
    }, 1);
    const TAU = Math.PI * 2;
    // the far range: flat-topped pancake mountains (stacks), pale lilac with their layers showing
    const stackTop = (x, n, hh, base) => { const p = mod(x / w * n, 1), f = Math.min(1, Math.abs(p - 0.5) * 2); return base - hh * (f < 0.62 ? 1 : 1 - (f - 0.62) / 0.38 * 0.9); };
    const farTop = (x) => Math.min(stackTop(x, 4, h * 0.3, h * 0.62), stackTop(x + w * 0.11, 7, h * 0.2, h * 0.64));
    const far = layer(farTop, LILAC, "rgba(110,90,140,.45)", (c) => {
      c.fillStyle = "#e6dff4"; for (let k = 0; k < 4; k++) { const x = (k + 0.3) * w / 4; c.beginPath(); c.moveTo(x, farTop(x) + 4); c.lineTo(x + w * 0.05, farTop(x) + 4); c.lineTo(x + w * 0.035, h * 0.72); c.lineTo(x - w * 0.01, h * 0.72); c.closePath(); c.fill(); }
      c.fillStyle = LILACD; for (let k = 0; k < 7; k++) { const x = (k + 0.7) * w / 7; c.beginPath(); c.ellipse(x, farTop(x) + h * 0.06, h * 0.035, h * 0.012, 0, 0, TAU); c.fill(); }
      c.fillStyle = "#fff3c2"; for (let k = 0; k < 4; k++) { const x = (k + 0.5) * w / 4; c.fillRect(x - h * 0.05, farTop(x) - h * 0.012, h * 0.1, h * 0.03); }
    });
    seed = 3;
    const midTop = (x) => h * 0.74 - Math.pow(Math.sin(x / w * TAU * 4 + 1) * 0.5 + 0.5, 1.5) * h * 0.26;
    const mid = layer(midTop, "#f4c56c", "rgba(122,78,50,.7)", (c) => {   // golden pancake-stack hills: layer lines, butter on top
      c.strokeStyle = "rgba(180,110,50,.45)"; c.lineWidth = 1.6;
      for (let y = h * 0.5; y < h; y += h * 0.04) { c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, y + Math.sin(x * 0.02 + y) * 2); c.stroke(); }
      for (let k = 0; k < 4; k++) { const x = (k + 0.37) * w / 4 - w / 32, y = midTop(x); c.fillStyle = BUTTER; c.fillRect(x - h * 0.03, y - h * 0.02, h * 0.06, h * 0.03); c.strokeStyle = "rgba(122,78,50,.6)"; c.strokeRect(x - h * 0.03, y - h * 0.02, h * 0.06, h * 0.03); }
    });
    const nearTop = (x) => h * 0.88 + Math.sin(x / w * TAU * 5 + 2) * h * 0.035 + Math.sin(x / w * TAU * 13) * h * 0.012;
    const near = layer(nearTop, "#fff1da", O, null);   // a whipped-cream bank, dotted with berries
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, 0); nc.lineJoin = "round"; nc.lineCap = "round";
    let nearMin = h;
    for (let x = 30; x < w - 30; x += 50 + rnd() * 80) {
      const y = nearTop(x) + 2, s = h * (0.03 + rnd() * 0.025); nearMin = Math.min(nearMin, y - s * 2.2);
      if (rnd() < 0.5) strawberry(nc, x, y, s, 1.4); else { blueberry(nc, x, y - s * 0.6, s * 0.6, 1.3); blueberry(nc, x + s * 0.8, y - s * 0.5, s * 0.5, 1.3); }
    }
    // THE VALLEY far below (seen past a ledge's edge, the plateau's rim and the bowl's side): the meadow in the haze,
    // its strawberries, bushes, muffin roofs and syrup ponds getting bigger towards the bottom of the view
    const vh = Math.round(H * 0.62), vw = Math.round(W * 1.5), valley = A.bake(vw * DPR, vh * DPR, (c) => {
      c.scale(DPR, DPR);
      const gr = c.createLinearGradient(0, 0, 0, vh); gr.addColorStop(0, "#fbe9cf"); gr.addColorStop(0.25, "#f6dcaa"); gr.addColorStop(1, "#f2cf92"); c.fillStyle = gr; c.fillRect(0, 0, vw, vh);
      seed = 7;
      for (let y = 4; y < vh; y += 2 + y * 0.06) {
        const q = y / vh, sz = 1.2 + q * q * 16, n = Math.max(1, Math.round(vw / (sz * 9)));
        for (let k = 0; k < n; k++) {
          if (rnd() < 0.55) continue;
          const x = rnd() * vw, r = rnd(), a = 0.35 + q * 0.65; c.globalAlpha = a;
          if (r < 0.2) { c.beginPath(); c.ellipse(x, y, sz * 1.6, sz * 0.5, 0, 0, Math.PI * 2); c.fillStyle = SYRUP; c.fill(); }
          else if (r < 0.45) { c.beginPath(); c.arc(x, y, sz * 0.5, 0, Math.PI * 2); c.fillStyle = STRAW; c.fill(); c.fillStyle = LEAF; c.fillRect(x - sz * 0.25, y - sz * 0.6, sz * 0.5, sz * 0.2); }
          else if (r < 0.75) { c.beginPath(); c.ellipse(x, y, sz * 0.9, sz * 0.5, 0, Math.PI, 0); c.fillStyle = LEAF; c.fill(); c.fillStyle = BLUE; c.fillRect(x - sz * 0.3, y - sz * 0.3, sz * 0.25, sz * 0.25); c.fillRect(x + sz * 0.15, y - sz * 0.2, sz * 0.25, sz * 0.25); }
          else if (r < 0.88) { c.beginPath(); c.ellipse(x, y, sz * 1.0, sz * 0.55, 0, Math.PI, 0); c.fillStyle = "#e2a556"; c.fill(); c.fillStyle = PINK; c.fillRect(x - sz * 0.7, y, sz * 1.4, sz * 0.6); }
          else { c.fillStyle = "#fff4d8"; c.fillRect(x - sz * 1.4, y - sz * 0.12, sz * 2.8, sz * 0.24); }
          if (sz > 6) { c.globalAlpha = a * 0.6; c.strokeStyle = O; c.lineWidth = 1; c.beginPath(); c.arc(x, y - sz * 0.1, sz * 0.55, Math.PI, 0); c.stroke(); }
        }
      }
      c.globalAlpha = 1;
      const hz = c.createLinearGradient(0, 0, 0, vh * 0.3); hz.addColorStop(0, "rgba(251,233,207,1)"); hz.addColorStop(1, "rgba(251,233,207,0)"); c.fillStyle = hz; c.fillRect(0, 0, vw, vh * 0.3);
    }, 1);
    const hh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,236,206,0)"); gr.addColorStop(0.4, "rgba(255,236,206,.5)"); gr.addColorStop(1, "rgba(255,236,206,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop, -1), h), crop(mid, span(midTop, -1), h), crop(near, Math.min(nearMin, span(nearTop, -1)), h)];
    const sr = H * 0.11;
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, valley, vw, vh, sun: eggSun(Math.round(sr * DPR)), sr,
      clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.13, 0.17, 0.22][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  const PKG = { x: null, s: 0, t: 0 };   // Pancake Peak's glide (speed-limited)
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const R = window.__racer, me = R && R.player && R.player();
    let prog = 0;
    if (me && TR) { const s = TR.at(me.z); alt += (s.alt - alt) * 0.05; const d = mod(TR.stretch.plat + 60 - s.i, TR.N); prog = clamp(1 - d / (TR.N * 0.45), 0, 1); }
    TUNS.have = false; TUNS.a = 1;   // (a new frame: the tunnel's rings start again from the farthest)
    if (me && TR) { const d = mod(TR.stretch.falls - 3 - TR.at(me.z).i, TR.N); TUNS.a = d > TR.N / 2 ? 1 : clamp((204 - d) / 46, 0, 1); }   // (past the mouth, inside: always)
    g.drawImage(sky.grad, 0, 0, sky.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    const sr = sky.sr, sunX = mod(W * 0.78 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr * 1.3, DPR), px(horizon * 0.24 + alt * horizon * 0.2 - sr * 1.2, DPR), sr * 2.6, sr * 2.4);
    for (let i = 0; i < 5; i++) {
      const farC = i < 3, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.53 + 60 - skyX * sp + t * (farC ? 3 : 6), W + cw * 2) - cw;
      g.globalAlpha = farC ? 0.9 : 1; g.drawImage(cl.img, px(x, DPR), px(horizon * (farC ? 0.08 + (i % 3) * 0.1 : 0.04 + (i % 2) * 0.15) + alt * horizon * (farC ? 0.3 : 0.6), DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    const sink = alt * sky.h * 0.8, hy = horizon - sky.h + 2;
    [0.08, 0.2, 0.4].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR), dy = sink * (0.4 + li * 0.42);
      if (li === 1 && SPR && SPR.pkPeak) {   // PANCAKE PEAK, among the far stacks, growing as you come towards the plateau
        const tx = mod(W * 1.02 - skyX * 0.1, W * 2.4) - W * 0.7, ts = H * (0.3 + 0.32 * prog), dtt = clamp(t - PKG.t, 0, 0.2); PKG.t = t;
        if (PKG.x == null || dtt === 0 || Math.abs(tx - PKG.x) > W * 0.6) { PKG.x = tx; PKG.s = ts; } else { const k = Math.min(1, dtt * 4); PKG.x += (tx - PKG.x) * k; PKG.s += (ts - PKG.s) * k; }
        const ph = PKG.s, pw = ph * PK.w / PK.h, base = hy + sky.h * 0.8 + sink * 0.55;
        // (high up, it sinks away behind the hills in front, never see-through: the sun's outline showed through it)
        const pa = clamp(1 - (alt - 0.45) / 0.25, 0, 1), dn = (1 - pa) * ph * 1.05;
        if (pa > 0.02 && PKG.x + pw / 2 > 0 && PKG.x - pw / 2 < W) g.drawImage(A.pick(SPR.pkPeak, pw * DPR), PKG.x - pw / 2, base - ph + dn, pw, ph);
      }
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y + dy, sky.w, L.h); }
    });
    if (alt > 0.04) {   // the valley far below shows wherever no ground is drawn (past an edge)
      g.fillStyle = "#f2cf92"; g.fillRect(-20, horizon + sky.vh - 8, W + 40, H);
      const off = px(mod(-skyX * 0.5, sky.vw), DPR);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.vw; if (ox > W + 20 || ox + sky.vw < -20) continue; g.drawImage(sky.valley, ox - 20, horizon - 2, sky.vw, sky.vh); }
    } else { g.fillStyle = GROUND[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20); }
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }

  // ---------- the road ----------
  const GROUND = ["#f9dfa8", "#f5d89c"], TOPG = ["#f0bf6c", "#ecb864"], TOASTG = ["#efc078", "#e9b86c"], FAR = "#fbe9cf", KERB = [STRAW, CREAM], BKERB = [BOWL, CREAM], YKERB = [BUTTERD, CREAM],
    ROAD = ["#ddd0c3", "#d4c6b8"], PAINT = "#fffaf3", PLANK = ["#e8b26a", "#dca660"], LIQ = { syrup: ["#de8c34", SYRUP], oj: [OJ, "#f79a2e"], milk: [MILK, "#f7f0e2"] },
    LIQL = { syrup: "rgba(255,200,120,.5)", oj: "rgba(255,235,170,.6)", milk: "rgba(236,226,206,.9)" }, BANK = { syrup: BROWND, oj: "#e69a50", milk: BOWLD };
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
  const flowCol = (liq, i) => LIQ[liq][mod(Math.floor(i / 3 - now * (liq === "milk" ? 1.5 : 3)), 2)];
  // the syrup lake's gloss: flat pale ripples and a long shine, both sides (u0: keep clear of the road out to here)
  function syrupShine(g, x1, y1, w1, x2, y2, w2, i, u0) {
    if (mod(i, 3) === 0) { const a = Math.max(u0, 0.6 + mod(i * 0.61, 4)); pair(g, x1, y1, w1, x2, y2, w2, a, a + 0.5 + mod(i * 0.23, 0.6), SYRUPL); }
    if (mod(i, 4) === 1) { const a = Math.max(u0, 2.5 + mod(i * 0.37, 5)); pair(g, x1, y1, w1, x2, y2, w2, a, a + 1.6, "rgba(255,214,150,.55)"); }
    if (mod(i, 11) === 5) { const a = Math.max(u0, 1.4 + mod(i * 0.29, 2)); pair(g, x1, y1, w1, x2, y2, w2, a, a + 0.18, "#fff1cf"); }
  }
  function river(g, x1, y1, w1, x2, y2, w2, side, r, i, liq) {
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] - 0.14, r[0], BANK[liq]);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0], r[0] + o * 2, O);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] + o * 2, r[1], flowCol(liq, i));
    if (mod(i, 7) === 0) band(g, x1, y1, w1, x2, y2, w2, side, r[0] + 0.5 + mod(i * 0.37, 1.5), r[0] + 0.9 + mod(i * 0.37, 1.5), LIQL[liq]);
  }
  // the pancake ground: batter with golden cooked patches, berry bits (batched: one fill per colour per piece)
  const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const BATCH = new Map(), BKEYS = [], BLISTS = [];
  function qpoly(x1, y1, x2, y2, x3, y3, x4, y4, col) { let L = BATCH.get(col); if (!L) { BATCH.set(col, (L = [])); BKEYS.push(col); BLISTS.push(L); } L.push(x1, y1, x2, y2, x3, y3, x4, y4); }
  function flush(g) { for (let b = 0; b < BKEYS.length; b++) { const col = BKEYS[b], L = BLISTS[b]; if (!L.length) continue; g.fillStyle = col; g.beginPath(); for (let k = 0; k < L.length; k += 8) { g.moveTo(L[k], L[k + 1]); g.lineTo(L[k + 2], L[k + 3]); g.lineTo(L[k + 4], L[k + 5]); g.lineTo(L[k + 6], L[k + 7]); g.closePath(); } g.fill(); L.length = 0; } }
  function quad(x1, y1, w1, x2, y2, w2, pa, pb, ua, ub, col) {
    const ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb), xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb);
    qpoly(xa + ua * wa, ya, xa + ub * wa, ya, xb + ub * wb, yb, xb + ua * wb, yb, col);
  }
  const GTEX = {
    batter: { u0: 1.22, tones: ["#f2c47a", "#fbe8c0", "#eeb96a", "#fdeccc", "#f6cf8a"], sparse: 0.4, berries: true },
    top: { u0: 1.22, tones: ["#e9ad58", "#f6cd82", "#e2a24e", "#ffe08a", "#f3c472"], sparse: 0.36, butter: true },
    toast: { u0: 1.22, tones: ["#e4a75a", "#f6d290", "#dc9c50", "#f3c880"], sparse: 0.34 },
  };
  const FLECK = [BLUE, STRAW, "#fff4d8", BLUED, "#ffd24d"];
  function groundTex(g, s, x1, y1, w1, x2, y2, w2, W, P, lim) {
    const dy = y1 - y2; if (dy < 0.9) return;
    const i = s.i, row = Math.floor(i / 3), ri = i % 3;
    const uL = (x1 + 20) / Math.max(1, w1), uR = (W - x1 + 20) / Math.max(1, w1);
    for (const sd of [-1, 1]) {
      const rv = sd > 0 ? s.rivR : s.rivL, uMax = Math.min(sd < 0 ? uL : uR, 8, rv ? rv[0] - 0.2 : 99, lim && (s.drop === 2 || s.drop === sd) ? lim : 99);
      let u = P.u0 + hsh(row * 3.7 + sd) * 0.4, k = 0;
      while (u < uMax && k < 9) {
        const h = hsh(row * 13.1 + k * 7.7 + sd * 3.3), wid = (0.5 + h * 1.1) * (1 + u * 0.16), a = u, b = Math.min(u + wid, uMax);
        u += wid; k++;
        if (hsh(row * 5.3 + k * 2.1 + sd) < P.sparse) continue;
        const ua = sd < 0 ? -b : a, ub = sd < 0 ? -a : b, sh = (q) => 0.25 + 0.75 * Math.sin(Math.PI * q);
        const qa = ri / 3, qb = (ri + 1) / 3, inA = (b - a) * (1 - sh(qa)) * 0.5, inB = (b - a) * (1 - sh(qb)) * 0.5;
        qpoly(x1 + (ua + inA) * w1, y1, x1 + (ub - inA) * w1, y1, x2 + (ub - inB) * w2, y2, x2 + (ua + inB) * w2, y2, P.tones[(h * 97 | 0) % P.tones.length]);
        if (dy < 1.3) continue;
        const c = (ua + ub) / 2, hw = (ub - ua) / 2;
        if (P.butter && h > 0.78 && ri === 1) {   // a melting butter puddle and a syrup pool
          const hr = Math.min(0.45, hw * 0.45);
          quad(x1, y1, w1, x2, y2, w2, 0, 1, c - hr, c + hr, h > 0.9 ? SYRUP : BUTTER);
          quad(x1, y1, w1, x2, y2, w2, 0.3, 0.7, c - hr * 0.5, c, h > 0.9 ? SYRUPL : BUTTERL);
        } else if (P.berries && h > 0.86 && ri === 1) {   // a blueberry or strawberry bit pressed into the batter
          const hr = Math.min(0.2, hw * 0.3);
          quad(x1, y1, w1, x2, y2, w2, 0.1, 0.9, c - hr, c + hr, h > 0.93 ? STRAW : BLUE);
        } else if (h > 0.35) for (let j = 0; j < 2; j++) {   // little cooked bubbles (the pancake's pocks) and sugar flecks
          const q = hsh(row * 7 + k * 3 + j * 1.3 + ri), cc = lerp(ua, ub, 0.12 + q * 0.76), r2 = 0.03 + q * 0.03, pa = 0.1 + hsh(q * 91 + j) * 0.45;
          quad(x1, y1, w1, x2, y2, w2, pa, pa + 0.4, cc - r2, cc + r2, P.berries ? (j ? "#e2a24e" : "#fff4d8") : FLECK[(j * 2 + k + row) % 5]);
        }
      }
    }
    flush(g);
  }
  let padAt = new Map();
  const SLOPE = (s) => (s.p2.world.y - s.p1.world.y) / 200;
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (s.gap) {   // the jump: the plateau's pancake cliff falling away, then the syrup lake
      const steep = SLOPE(s) < -0.3;
      g.fillStyle = steep ? [CAKE, CAKED, CAKEL][Math.floor(i / 2) % 3] : flowCol("syrup", i); g.fillRect(0, y2, W, y1 - y2);
      if (!steep) syrupShine(g, x1, y1, w1, x2, y2, w2, i, 0);
      return;
    }
    if (s.waffle) {   // THE WAFFLE floating in the syrup: the lake right across, a crust edge, the grid of pockets
      g.fillStyle = flowCol("syrup", i); g.fillRect(0, y2, W, y1 - y2);
      syrupShine(g, x1, y1, w1, x2, y2, w2, i, 1.4);
      pair(g, x1, y1, w1, x2, y2, w2, 1.18, 1.18 + o * 2, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.18, "#c98236");
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, "#efb556");
      if (i % 4 !== 0) {   // the pockets: four lanes of squares, a ridge every 4th piece
        g.fillStyle = "#d39339"; g.beginPath();
        for (const [a, b] of [[-0.94, -0.56], [-0.44, -0.06], [0.06, 0.44], [0.56, 0.94]]) { g.moveTo(x1 + a * w1, y1); g.lineTo(x1 + b * w1, y1); g.lineTo(x2 + b * w2, y2); g.lineTo(x2 + a * w2, y2); g.closePath(); }
        g.fill();
      }
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (s.deck) {   // the OJ hump bridge: juice right across underneath, biscuit planks, a gold rail line
      g.fillStyle = flowCol("oj", i); g.fillRect(0, y2, W, y1 - y2);
      if (mod(i, 5) === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 + mod(i * 0.41, 3), 2.5 + mod(i * 0.41, 3), LIQL.oj);
      pair(g, x1, y1, w1, x2, y2, w2, 1.2, 1.38, BROWND);   // the deck's side beam over the juice
      pair(g, x1, y1, w1, x2, y2, w2, 1.38, 1.38 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.2, PLANK[(i + 1) % 2]);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#cf9450");
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.85)");
      return;
    }
    const high = z === "climb" || z === "plat" || z === "ramp" || z === "slope", toastZ = z === "toast";
    const gcol = (high ? TOPG : toastZ ? TOASTG : GROUND)[Math.floor(i / 5) % 2];
    const edge = z === "plat" || z === "ramp" ? 4.6 : z === "slope" ? 2.2 : s.rim ? 2.4 : 1.62;   // where the ground stops and the drop begins (the ledges, the plateau's rim, the bowl's side)
    if (s.drop) {   // the drop: nothing drawn past the edge, so the valley far below (drawn with the sky) shows; the ledge's pancake rim
      const dL = s.drop === 2 || s.drop === -1, dR = s.drop === 2 || s.drop === 1, e2 = edge + 0.16;
      poly(g, dL ? x1 - e2 * w1 : -10, y1, dR ? x1 + e2 * w1 : W + 10, y1, dR ? x2 + e2 * w2 : W + 10, y2, dL ? x2 - e2 * w2 : -10, y2, gcol);
      for (const sd of [-1, 1]) {
        if (sd < 0 ? !dL : !dR) continue;
        band(g, x1, y1, w1, x2, y2, w2, sd, edge, edge + 0.16, s.rim ? BOWLD : CAKED);
        band(g, x1, y1, w1, x2, y2, w2, sd, edge + 0.16, edge + 0.16 + o * 2, O);
      }
    } else { g.fillStyle = gcol; g.fillRect(0, y2, W, y1 - y2); }
    groundTex(g, s, x1, y1, w1, x2, y2, w2, W, high ? GTEX.top : toastZ ? GTEX.toast : GTEX.batter, s.drop ? edge - 0.05 : 0);
    if (s.rivR) river(g, x1, y1, w1, x2, y2, w2, 1, s.rivR, i, s.liq);
    if (s.rivL) river(g, x1, y1, w1, x2, y2, w2, -1, s.rivL, i, s.liq);
    if (s.rim) {   // the bowl's rim: a glazed band each side of the road (the milk inside on the left)
      band(g, x1, y1, w1, x2, y2, w2, -1, 1.11, 1.55, BOWL); band(g, x1, y1, w1, x2, y2, w2, 1, 1.11, 2.4, BOWL);
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.9, 2.4, BOWLD); if (mod(i, 6) < 3) band(g, x1, y1, w1, x2, y2, w2, 1, 1.4, 1.5, CREAM);
      band(g, x1, y1, w1, x2, y2, w2, 1, 2.4, 2.4 + o * 2, O);
    }
    const kerb = s.rim ? BKERB : high ? YKERB : KERB;
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, s.rim ? BOWLD : high ? BROWN : "#e2a556");
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, kerb[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    const startLine = i === START || i === START + 1;
    if (z === "ramp") {   // the butter-pat ramp: the road turns to butter, a lighter stripe up the middle
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, i % 2 ? BUTTER : "#ffe68e");
      pair(g, x1, y1, w1, x2, y2, w2, 0.86, 1.0, BUTTERD);
      if (i % 4 < 2) pair(g, x1, y1, w1, x2, y2, w2, 0.2, 0.34, BUTTERL);
      return;
    }
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  // the boost pads (on the waffle, down the toaster straight): a syrup-gold pad, chevrons lighting up in turn
  const PADC = [BUTTER, STRAW, BLUEL, "#ffb36a"];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (let n = 0; n < list.length; n++) {
      const p = list[n].p, k = list[n].k, hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      const X = (pc, off) => lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), Y = (pc) => lerp(y1, y2, pc);
      const q = (pa, pb, xa, xb, col) => poly(g, X(pa, xa), Y(pa), X(pa, xb), Y(pa), X(pb, xb), Y(pb), X(pb, xa), Y(pb), col);
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, SYRUPD);
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      g.moveTo(X(0.12, -0.17), Y(0.12)); g.lineTo(X(0.55, 0), Y(0.55)); g.lineTo(X(0.12, 0.17), Y(0.12)); g.lineTo(X(0.42, 0.17), Y(0.42)); g.lineTo(X(0.88, 0), Y(0.88)); g.lineTo(X(0.42, -0.17), Y(0.42)); g.closePath(); g.fill();
    }
  }

  // ---------- the walls and fences laid along the road (js/scenery.js KIT) ----------
  // THE PANCAKE STACK: one wall along the inside of each hairpin, standing far up the screen (layer on layer of
  // pancake, the browned rims between, syrup running down here and there); heights in world units
  const LH = 820;   // one pancake layer (on average: each layer its own thickness, so the stack never looks ruled)
  const LAYS = []; for (let y = 0, k = 0; y < LH * 14; k++) { const th = LH * (0.74 + ((k * 37) % 7) / 7 * 0.5); LAYS.push(y, th); y += th; }
  // (glow-up: the same pancake as everywhere else, the browned underside, the lighter cooked rim with its soft shine,
  // the golden crust on top; where a run starts nearest you it ends in the stack's own round pancake edges (end), never
  // a raw cut face: Jaime "we can see the edge of it where the shape ends")
  const STACK = { kinds: ["pkStack0", "pkStack1"], W: 2400, h: LH * 14, d: 300, style: "cake", gap: 6, every: 0, inset: 0, face: [PRIM, PRIM], top: [PG, PG], dark: [PGD, PGD],
    end(g, x1, xo, y1, hi1, u1, sp, side) {   // the run's near end: a column of the stack's round pancake ends, rounded and outlined
      const cx = x1 + side * 760 * u1, rx = 980 * u1, lw = Math.max(0.8, 6 * u1);
      if (rx < 1) return;
      for (let j = 0; j < LAYS.length; j += 2) {
        const th = LAYS[j + 1] * u1 * 1.02, y = y1 - (LAYS[j] + LAYS[j + 1] * 0.5) * u1; if (y + th < 0) break;
        if (y - th > g.canvas.height) continue;
        pancake(g, cx + (hsh(j * 1.7) - 0.5) * 60 * u1, y, rx * (0.96 + hsh(j * 2.3) * 0.08), th, lw);
      }
    },
    tex(g, st, sp, P, u1, u2, h1) {
      const e = st._e || 0, n = sp._seg;
      const lay = (f1, f2, col) => {
        let any = false; g.beginPath();
        for (let j = 0; j < LAYS.length; j += 2) {
          const y = LAYS[j], th = LAYS[j + 1], a = P(-e, y + th * f1), b = P(1 + e, y + th * f1); if (a[1] < -2 && b[1] < -2) break;
          const c = P(1 + e, y + th * f2), d = P(-e, y + th * f2); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); any = true;
        }
        if (any) { g.fillStyle = col; g.fill(); g.strokeStyle = col; g.lineWidth = 1.2; g.stroke(); }   // (stroked in its own colour too: no light seam where two stretches meet)
      };
      lay(0, 0.26, PGD); lay(0.74, 1, PG); lay(0.6, 0.66, PRIML);
      { let any = false; g.beginPath();   // every third pancake has syrup poured over it: a glossy band along its top edge
        for (let j = 2; j < LAYS.length; j += 6) { const y = LAYS[j], th = LAYS[j + 1], a = P(-e, y + th * 0.84), b = P(1 + e, y + th * 0.84); if (a[1] < -2 && b[1] < -2) break;
          const c = P(1 + e, y + th), d = P(-e, y + th); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); any = true; }
        if (any) { g.fillStyle = SYRUP; g.fill(); g.strokeStyle = SYRUP; g.lineWidth = 1.2; g.stroke(); } }
      if (h1 < 30) return;
      // the outline between layers, and syrup dripping down from a layer here and there
      g.strokeStyle = O; g.lineWidth = Math.max(0.8, 7 * (u1 + u2) / 2); g.beginPath();
      for (let j = 2; j < LAYS.length; j += 2) { const a = P(-e, LAYS[j]), b = P(1 + e, LAYS[j]); if (a[1] < -2 && b[1] < -2) break; g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } g.stroke();
      // round syrup drips running down from the syrup bands (outlined, a shine down each, Cake Stacks' drip)
      const dl = Math.max(0.6, 4.5 * (u1 + u2) / 2);
      for (let m = 0; m < 3; m++) {
        if (hsh(n * 3.1 + m) < 0.35) continue;
        const j = 2 + 6 * ((n * 7 + m * 3) % 3), y0 = LAYS[j] + LAYS[j + 1] * 0.86, t = 0.12 + m * 0.3 + hsh(n + m * 9) * 0.14, a = P(t, y0), b = P(t, y0 - 160 - hsh(n * 3 + m) * 520), wd = Math.max(1, 90 * lerp(u1, u2, t));
        if (a[1] > -4) { g.beginPath(); g.moveTo(a[0] - wd / 2, a[1]); g.lineTo(b[0] - wd / 2, b[1]); g.arc(b[0], b[1], wd * 0.66, Math.PI + 0.45, -0.45, true); g.lineTo(a[0] + wd / 2, a[1]);   // (a round drop at the tip)
          g.fillStyle = SYRUP; g.fill(); g.strokeStyle = O; g.lineWidth = dl; g.stroke();
          if (wd > 5) { g.fillStyle = SYRUPL; g.fillRect(a[0] - wd * 0.28, a[1], wd * 0.16, (b[1] - a[1]) * 0.85); } }
      }
    } };
  // the bowl's rim on the right (a low glazed lip) and the fences: butter pats along the ledges, the OJ bridge railing
  const RIM = { kinds: ["pkRim"], W: 600, h: 260, d: 220, style: "stone", gap: 4, every: 0, inset: 0, face: [BOWL], top: [CREAM], dark: [BOWLD],
    tex(g, st, sp, P, u1, u2, h1) { if (h1 < 4) return; const e = st._e || 0, a = P(-e, 150), b = P(1 + e, 150), c = P(1 + e, 190), d = P(-e, 190); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], CREAM); } };
  const BOWLFAR = { kinds: ["pkBowlFar"], W: 600, h: 900, d: 400, style: "stone", gap: 4, every: 0, inset: 0, face: [BOWL], top: [CREAM], dark: [BOWLD],
    tex(g, st, sp, P, u1, u2, h1) { if (h1 < 3) return; const e = st._e || 0, a = P(-e, 560), b = P(1 + e, 560), c = P(1 + e, 680), d = P(-e, 680); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], CREAM);
      const f = P(-e, 0), q = P(1 + e, 0), r = P(1 + e, 200), w = P(-e, 200); poly(g, f[0], f[1], q[0], q[1], r[0], r[1], w[0], w[1], BOWLD); } };
  const FENCES = { pkLedge: { kinds: ["pkLedge"], W: 900, h: 150, pw: 190, post: BUTTER, cap: "flat", capC: BUTTERL, every: 3, rails: [[60, 34, SYRUP, 0]] },
    pkRail: { kinds: ["pkRail"], W: 900, h: 330, pw: 70, post: "#e2a556", cap: "ball", capC: [OJ, STRAW], every: 3, rails: [[300, 40, CREAM, 0], [170, 40, CREAM, 0]] } };

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  function ahead(sp) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || sp.seg == null) return 999;
    const d = mod(sp.seg - TR.at(me.z).i, TR.N); return d > TR.N / 2 ? d - TR.N : d;
  }
  const KIT = () => window.SCENE.kit;
  // a big picture drawn only where it's on the screen (a near arch is many screens wide: cut it to what shows)
  function big(g, m, sx, sy, w, clip, cw, chh) {
    const img0 = m[0], h = w * img0.height / img0.width, x0 = sx - w / 2, y0 = sy - h, CW = g.canvas.width / DPRn, CH = g.canvas.height / DPRn;
    if (w < 1.5 || x0 > CW || x0 + w < 0 || y0 > clip) return;
    const img = A.pick(m, w * DPRn), k = img.width / w;
    const X0 = Math.max(x0, -2), X1 = Math.min(x0 + w, CW + 2), Y0 = Math.max(y0, -2), Y1 = Math.min(sy, clip, CH + 2);
    if (X1 <= X0 || Y1 <= Y0) return;
    g.drawImage(img, (X0 - x0) * k, (Y0 - y0) * k, (X1 - X0) * k, (Y1 - Y0) * k, X0, Y0, X1 - X0, Y1 - Y0);
  }
  function bob(m, sx, sy, ww, clip, t, ph, amt, draw) {   // a floater bobbing: it dips into the liquid (the surface hides its foot)
    const d = (Math.sin(t * 1.8 + ph) * 0.5 + 0.5) * amt * ww;
    draw(m, sx, sy + d, ww, Math.min(clip, sy + 0.5));
  }
  const TS = { up: 0.55, hang: 0.25, down: 0.5, rest: 1.3 };   // the toast's pop: up, a hang at the top, back down, a rest
  function drawToaster(g, sp, sx, sy, ww, clip, t, draw, SP) {
    const d = ahead(sp);
    if (d > 56 || d < -2) sp.at = null; else if (sp.at == null && d < 44) sp.at = t + (sp.ph % 0.3);
    const u = ww / TO.w, h = ww * TO.h / TO.w, top = sy - h;
    if (top > clip || ww < 1.5) return;
    if (sp.at != null && ww > 6) {   // the toast: two slices fly up out of the slots, turn a little, and drop back in
      const cyc = TS.up + TS.hang + TS.down + TS.rest, q = mod(t - sp.at, cyc);
      let lift = 0;
      if (q < TS.up) { const p = q / TS.up; lift = 1 - (1 - p) * (1 - p); } else if (q < TS.up + TS.hang) lift = 1 - 0.04 * Math.sin((q - TS.up) / TS.hang * Math.PI);
      else if (q < TS.up + TS.hang + TS.down) { const p = (q - TS.up - TS.hang) / TS.down; lift = 1 - p * p; }
      if (lift > 0) {
        const cl = KIT().clipTo(g, clip), tw = TO.sw * 0.92 * u, th = tw * 210 / 200;
        for (let n = 0; n < 2; n++) {
          const [ox, oy] = TO.slots[n], L = lift * (n ? 1.08 : 0.94) * h * 1.6, spin = lift * (n ? -0.35 : 0.28) * Math.sin(q * 3), cx = sx + (ox - TO.w / 2) * u, cy = top + (oy + 30) * u - L;
          g.save(); g.translate(cx, cy); g.rotate(spin); g.drawImage(A.pick(SP.pkToast, tw * DPRn), -tw / 2, -th * 0.5, tw, th); g.restore();
        }
        if (cl) g.restore();
      }
    }
    draw(SP.pkToaster, sx, sy, ww, clip);
  }
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    DPRn = DPR;
    if (FENCES[k]) return KIT().fence(g, sp, sx, sy, ww, clip, FENCES[k]);
    if (k === "pkStack0" || k === "pkStack1") { if (KIT().wall(g, sp, sx, sy, ww, clip, STACK) === false) draw(SP[k], sx, sy, ww, clip); return true; }
    if (k === "pkBowlFar") { if (KIT().wall(g, sp, sx, sy, ww, clip, BOWLFAR) === false) draw(SP.pkRim, sx, sy, ww, clip); return true; }
    if (k === "pkRim") { if (KIT().wall(g, sp, sx, sy, ww, clip, RIM) === false) draw(SP.pkRim, sx, sy, ww, clip); return true; }
    if (k.startsWith("pkBits") || k.startsWith("pkCrumb")) { if (ww > 7) draw(SP[k], sx, sy, ww, clip); return true; }   // far off they'd be specks
    if (GIANT[k]) { const a = KIT().fade(sp); if (a <= 0) return true; g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip); g.globalAlpha = 1; return true; }   // the giant breakfast eases in out of the haze
    if (k === "pkRing") { tunRing(g, sp, sx, sy, ww, clip, t, SP); return true; }   // THE SYRUP FALLS: the tunnel, ring by ring
    if (k === "pkToaster") { const a = KIT().fade(sp); if (a <= 0) return true; g.globalAlpha = a; drawToaster(g, sp, sx, sy, ww, clip, t, draw, SP); g.globalAlpha = 1; return true; }
    if (k === "pkStraw0" || k === "pkStraw1" || k === "pkBlue" || k === "pkOrange") { KIT().sway(g, SP[k], sx, sy, ww, clip, t, sp.ph || 0, 0.035, draw); return true; }
    if (k === "pkBanana") { KIT().sway(g, SP.pkBanana, sx, sy, ww * (0.85 + mod((sp.ph || 0) * 1.618, 1) * 0.4), clip, t, sp.ph || 0, 0.05, draw); return true; }
    if (k === "pkBanF" || k === "pkBerryF" || k === "pkStrawF" || k === "pkIsle" || k === "pkOrangeF") { bob(SP[k], sx, sy, ww, clip, t, sp.ph || 0, 0.05, draw); return true; }
    if (k === "pkLoop0" || k === "pkLoop1" || k === "pkLoop2") { bob(SP[k], sx, sy, ww * (0.8 + mod((sp.ph || 0) * 0.7, 1) * 0.5), clip, t, sp.ph || 0, 0.06, draw); return true; }
    if (k === "pkBunt") { draw(SP["pkBunt" + mod(Math.floor(t * 6 + sp.ph), 3)], sx, sy, ww, clip); return true; }
    if (k === "pkMuffin0" || k === "pkMuffin1") {   // smoke from the cinnamon chimney
      draw(SP[k], sx, sy, ww, clip);
      const u = ww / MUF.w, h = ww * MUF.h / MUF.w; if (sy - h > clip || ww < 12) return true;
      const cl = KIT().clipTo(g, clip); KIT().smoke(g, sx + (MUF.chim[0] - MUF.w / 2) * u, sy - h + MUF.chim[1] * u, 40 * u, t, sp.x * 0.3); if (cl) g.restore();
      return true;
    }
    if (k === "pkMug") {
      draw(SP.pkMug, sx, sy, ww, clip);
      const u = ww / 420, h = ww * 380 / 420; if (sy - h > clip || ww < 12) return true;
      const cl = KIT().clipTo(g, clip); KIT().smoke(g, sx - 10 * u, sy - h + 60 * u, 46 * u, t, sp.ph || 0); if (cl) g.restore();
      return true;
    }
    if (k === "pkJug" || k === "pkFork" || k === "pkSpoon") { const a = KIT().fade(sp); if (a <= 0) return true; g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip); g.globalAlpha = 1; return true; }
    return false;
  }
  const GIANT = { pkGStraw0: 1, pkGStraw1: 1, pkGBlue: 1, pkGBanana: 1, pkGOrange: 1, pkGJam0: 1, pkGJam1: 1, pkGFork: 1 };
  function obstacle() {}

  // ---------- the menu card's little picture (a fallback: the real card is a baked in-game view) ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, "#6fbcef"); gr.addColorStop(0.8, "#ffe8c8"); gr.addColorStop(1, "#ffd8a6"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const pk = SP.pkPeak && SP.pkPeak[0]; if (pk) { const ph = h * 0.5, pw = ph * pk.width / pk.height; g.drawImage(pk, w * 0.62 - pw / 2, h * 0.54 - ph, pw, ph); }
      g.fillStyle = GROUND[0]; g.fillRect(0, h * 0.52, w, h * 0.48);
      g.fillStyle = SYRUP; g.beginPath(); g.moveTo(w * 0.55, h * 0.52); g.lineTo(w, h * 0.52); g.lineTo(w, h); g.lineTo(w * 0.8, h); g.fill();
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.42, h * 0.52); g.lineTo(w * 0.52, h * 0.52); g.lineTo(w * 0.8, h); g.lineTo(0, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.435, h * 0.52); g.lineTo(w * 0.505, h * 0.52); g.lineTo(w * 0.75, h); g.lineTo(w * 0.05, h); g.fill();
      const s = SP.pkStraw0 && SP.pkStraw0[0]; if (s) g.drawImage(s, w * 0.04, h * 0.5, w * 0.12, w * 0.12 * s.height / s.width);
    }, 2);
  }

  function setTrack(T) {
    TR = T; alt = 0; PKG.x = null;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
    for (const s of T.segs) for (const sp of s.sprites) if (sp.kind === "pkToaster") sp.at = null;
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    for (let v = 0; v < 2; v++) { SP["pkStraw" + v] = M(straw(v)); SP["pkMuffin" + v] = M(muffin(v)); SP["pkStack" + v] = M(stackPic(v)); SP["pkJam" + v] = M(jamJar(v)); }
    for (let v = 0; v < 3; v++) { SP["pkBunt" + v] = M(bunting(v)); SP["pkBits" + v] = M(bits(v)); SP["pkCrumb" + v] = M(crumbs(v)); SP["pkLoop" + v] = M(loopPic(v)); }
    SP.pkBlue = M(bush()); SP.pkBanana = M(banana()); SP.pkCroiss = M(croissant()); SP.pkLamp = M(lamp()); SP.pkMug = M(mug()); SP.pkEgg = M(eggCup());
    SP.pkButter = M(butterBlock()); SP.pkJug = M(jug()); SP.pkFork = M(fork()); SP.pkBerryF = M(berryF()); SP.pkStrawF = M(strawF()); SP.pkIsle = M(isle()); SP.pkMelt = M(melt());
    SP.pkFallsFace = M(fallsFace()); SP.pkSpoon = M(spoon()); SP.pkToaster = M(toaster()); SP.pkToast = M(toastSlice());
    SP.pkGStraw0 = M(gStraw(0)); SP.pkGStraw1 = M(gStraw(1)); SP.pkGBlue = M(gBlue()); SP.pkGBanana = M(gBanana()); SP.pkGOrange = M(gOrange()); SP.pkGJam0 = M(gJam(0)); SP.pkGJam1 = M(gJam(1)); SP.pkGFork = SP.pkFork;
    SP.pkOrangeF = M(orangeF()); SP.pkOrange = M(orangeTree()); SP.pkRim = M(rimPic()); SP.pkBowlFar = SP.pkRim; SP.pkBanF = M(bananaF()); SP.pkPeak = M(peak());
    SP.pkSign0 = M(signBoard("Butter Jump!", "hold on tight", 420, 300, (g, w) => { butterPat(g, 52, 70, 50, 4); butterPat(g, w - 52, 70, 50, 4); }, BUTTERD));
    SP.pkSign1 = M(signBoard("Syrup Falls", "drive behind", 400, 300, null, SYRUP));
    SP.pkSign2 = M(signBoard("Toaster Row", "mind the toast!", 400, 300, null, MINTD));
    SP.pkSign3 = M(signBoard("Pancake Peaks", "breakfast is served", 440, 300, (g, w) => { strawberry(g, 52, 84, 26, 4); strawberry(g, w - 52, 84, 26, 4); }, STRAW));
    SP.pkSign4 = M(signBoard("Up the Stacks", "switchbacks ahead", 400, 300, null, BLUE));
    Object.assign(WORLD_W, { pkStraw0: 1000, pkStraw1: 900, pkBlue: 960, pkBanana: 1000, pkCroiss: 1700, pkMuffin0: 2000, pkMuffin1: 2000, pkLamp: 360, pkBunt: 3300,
      pkSign0: 1000, pkSign1: 950, pkSign2: 950, pkSign3: 1050, pkSign4: 950, pkMug: 1440, pkEgg: 760, pkStack0: 2400, pkStack1: 2400, pkLedge: 900, pkRail: 900,
      pkButter: 800, pkJug: 2230, pkFork: 950, pkBerryF: 460, pkStrawF: 620, pkIsle: 1000, pkMelt: 300, pkRing: 1300, pkLoop0: 860, pkLoop1: 860, pkLoop2: 860,
      pkSpoon: 1700, pkRim: 600, pkBowlFar: 600, pkBanF: 560, pkToaster: 2800, pkCrumb0: 420, pkCrumb1: 420, pkCrumb2: 420, pkJam0: 760, pkJam1: 760, pkOrangeF: 600, pkOrange: 1300,
      pkBits0: 680, pkBits1: 680, pkBits2: 680, pkGStraw0: 3600, pkGStraw1: 3300, pkGBlue: 4300, pkGBanana: 3300, pkGOrange: 3900, pkGJam0: 2900, pkGJam1: 2900, pkGFork: 2700 });
    WW = WORLD_W; SPR = SP;
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, card };
})();
