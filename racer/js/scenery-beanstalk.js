// Toot Toot Rally: the beauty layer for Up the Beanstalk (js/track-beanstalk.js), the journey. ONE world bake holds the
// three legs' kits (the cup 7 plan's memory budget: about 175 MB, a hard stop at 185):
//   LEG 1  THE VEGGIE PATCH (morning): a giant kitchen garden and we're seed-sized. Giant pumpkins (one with a first-prize
//          rosette), the pea-pod tunnel (open pods arching over the road, peas the size of karts), cabbages, carrot tops
//          swaying, the giant watering can (its spout over the road, a rainbow in the spray), the garden snail on its hill,
//          the potting shed (brown, never a red barn), the greenhouse you drive through, bean canes, and always THE
//          BEANSTALK ahead, rising out of the patch right up into the clouds (it grows as you come).
//   LEG 2  THE BEANSTALK (midday): through the root arch and up. The stalk is a smooth ribbed green vegetable with leaf
//          joints (not bark: Beetle Jungle Climb is the tree), a vine road wound round it with a vine rail on the outside,
//          and outside that NOTHING but air: the veggie patch far below you, shrinking as you climb, little clouds below
//          you near the top. Out along a giant leaf, a hop off its curled tip to the twin stalk, round it the other way,
//          along a tendril and up through the cloud layer (a soft veil, never a white-out).
//   LEG 3  BLOSSOM TOP (sunset): above a sea of pink and gold clouds, broad leaves for a road, the pod bridge, giant bean
//          blossoms opening as you pass, THE TENDRIL CURL (inside a coiled tendril, the whole sky rolls once round you, as
//          Hamster Hideaway's wheel loop; the road, the karts and the coil never turn), fireflies, fallen petals, and the
//          finish line in the heart of the top blossom.
// Legs 2 and 3 share the stalk and leaf kit (leaves, clouds, tendrils, the vine rail). Each leg has its own sky; the
// sky changes only inside a gate (the root arch, the cloud veil), blended over many pieces, so it never pops.
// House look: flat fills, the one brown outline, baked once; no bugs but a caterpillar, a snail, a ladybird (a beetle)
// and the fireflies.
window.BEANSTALK = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf3", CORAL = "#f2705e", CORALD = "#d9533f", CORALL = "#ff9a88", YEL = "#ffe08a", GOLD = "#ffd45e", GOLDD = "#e0a83a",
    LILAC = "#c7a6f0", LILACD = "#a886d6", LILACL = "#ebdcf8", PINK = "#ffb8c8", TEAL = "#6fc2c8", TEALD = "#4fa3ad", TEALL = "#a6e2e4",
    STALK = "#6fbf52", STALKD = "#57a443", STALKL = "#9ad874", STALKDD = "#447f36",
    LEAF = "#7cc65a", LEAFD = "#5aa646", LEAFL = "#a8de7e", VEIN = "#c9eca0",
    PUMP = "#ff8a2a", PUMPD = "#e2671c", PUMPL = "#ffad52", PALE = "#ffd79a", PALED = "#eebc72",
    SOIL = "#b07a4c", SOILD = "#8f5f3a", SOILL = "#c99363", WOOD = "#c99560", WOODD = "#a87444", WOODL = "#e6bb84",
    WALNUT = "#8a5a3a", WALNUTD = "#6b4229", WALNUTL = "#a8744c", TERRA = "#dc8458", TERRAD = "#b8653f", TERRAL = "#f0a47c",
    ROOT = "#efd9ac", ROOTD = "#d2b07a", ROOTL = "#fbebc8";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(90,50,30,.16)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    let s = size; g.font = `600 ${s}px Fredoka, Nunito, system-ui, sans-serif`;
    while (g.measureText(text).width > maxW && s > 10) { s -= 2; g.font = `600 ${s}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col || O; g.fillText(text, cx, cy);
  }
  // ---------- the drawing kit ----------
  function leaflet(g, x, y, len, wid, ang, fill, lw, vein) {   // a broad pointed bean leaflet, its base at (x, y)
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.2, -wid * 1.05, len * 0.75, -wid * 0.75, len, 0); g.bezierCurveTo(len * 0.75, wid * 0.75, len * 0.2, wid * 1.05, 0, 0); g.closePath();
    fs(g, fill, lw);
    g.beginPath(); g.moveTo(len * 0.04, 0); g.quadraticCurveTo(len * 0.5, -wid * 0.06, len * 0.86, 0); g.strokeStyle = vein || A.shade(fill, -0.18); g.lineWidth = Math.max(1.5, lw * 0.7); g.stroke();
    for (let k = 1; k <= 3; k++) { const p = k * 0.2; g.beginPath(); g.moveTo(len * p, 0); g.quadraticCurveTo(len * (p + 0.1), -wid * 0.35, len * (p + 0.2), -wid * 0.55); g.moveTo(len * p, 0); g.quadraticCurveTo(len * (p + 0.1), wid * 0.35, len * (p + 0.2), wid * 0.55); g.lineWidth = Math.max(1, lw * 0.45); g.stroke(); }
    g.beginPath(); g.moveTo(len * 0.1, -wid * 0.3); g.quadraticCurveTo(len * 0.3, -wid * 0.75, len * 0.55, -wid * 0.62); g.strokeStyle = "rgba(255,255,230,.45)"; g.lineWidth = Math.max(1.5, wid * 0.1); g.stroke();
    g.restore();
  }
  // a bean leaf: three leaflets on a stalk (the middle one forward, two to the sides)
  function trifol(g, x, y, s, ang, fill, lw) {
    const px = x + Math.cos(ang) * s * 0.42, py = y + Math.sin(ang) * s * 0.42;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + px) / 2 + Math.sin(ang) * s * 0.05, (y + py) / 2 - Math.cos(ang) * s * 0.05, px, py);
    g.strokeStyle = O; g.lineWidth = lw * 2.4; g.stroke(); g.strokeStyle = STALKD; g.lineWidth = lw * 1.2; g.stroke();
    leaflet(g, px, py, s * 0.8, s * 0.36, ang - 1.2, A.shade(fill, -0.08), lw);
    leaflet(g, px, py, s * 0.8, s * 0.36, ang + 1.2, A.shade(fill, -0.04), lw);
    leaflet(g, px, py, s, s * 0.42, ang, fill, lw);
  }
  // a tendril: a stem that winds into a tight spiral
  function tendril(g, x, y, r, a0, turns, lw, col, dir) {
    const n = 40, d = dir || 1;
    g.beginPath();
    const tn = Math.min(turns, 1.15); for (let k = 0; k <= n; k++) { const q = k / n, a = a0 + d * q * tn * Math.PI * 2, rr2 = r * (1 - q * 0.6); g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
    g.strokeStyle = O; g.lineWidth = lw * 1.9; g.stroke(); g.strokeStyle = col || STALKL; g.lineWidth = lw; g.stroke();
  }
  function stem(g, x0, y0, x1, y1, bend, w, col) {
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1);
    g.strokeStyle = O; g.lineWidth = w + 8; g.stroke(); g.strokeStyle = col || STALKD; g.lineWidth = w; g.stroke();
    g.beginPath(); g.moveTo(x0 - w * 0.2, y0); g.quadraticCurveTo((x0 + x1) / 2 + bend - w * 0.2, (y0 + y1) / 2, x1 - w * 0.2, y1); g.strokeStyle = "rgba(255,255,220,.3)"; g.lineWidth = w * 0.25; g.stroke();
  }
  function pea(g, x, y, r, lw) {
    circ(g, x, y, r); g.fillStyle = "#9edc72"; g.fill();
    g.save(); circ(g, x, y, r); g.clip(); circ(g, x + r * 0.35, y + r * 0.35, r * 0.9); g.fillStyle = "#86c95e"; g.fill(); g.restore();
    circ(g, x, y, r); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    ell(g, x - r * 0.35, y - r * 0.38, r * 0.26, r * 0.18, -0.6); g.fillStyle = "#d6f4b4"; g.fill();
  }
  function pumpkin(g, x, y, r, cols, lw, leaf) {   // round, ribbed, a stem (and a leaf): the same pumpkin as Hayride Harvest's
    const c = cols[0], d = cols[1], l = cols[2];
    ell(g, x, y, r * 1.18, r); g.fillStyle = c; g.fill();
    g.save(); ell(g, x, y, r * 1.18, r); g.clip();
    ell(g, x + r * 0.5, y + r * 0.4, r * 1.1, r * 0.9); g.fillStyle = d; g.fill();
    g.strokeStyle = d; g.lineWidth = lw * 0.8;
    for (const k of [-0.62, -0.25, 0.25, 0.62]) { g.beginPath(); g.moveTo(x + k * r * 0.5, y - r); g.quadraticCurveTo(x + k * r * 1.7, y, x + k * r * 0.5, y + r); g.stroke(); }
    ell(g, x - r * 0.5, y - r * 0.45, r * 0.26, r * 0.14, -0.4); g.fillStyle = l; g.fill();
    g.restore();
    ell(g, x, y, r * 1.18, r); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    rr(g, x - r * 0.1, y - r * 1.28, r * 0.2, r * 0.42, r * 0.08); fs(g, "#7a8a3a", lw * 0.8);
    if (leaf) { g.beginPath(); g.moveTo(x + r * 0.1, y - r * 1.05); g.quadraticCurveTo(x + r * 0.7, y - r * 1.5, x + r * 0.8, y - r * 0.95); g.quadraticCurveTo(x + r * 0.4, y - r * 0.8, x + r * 0.1, y - r * 1.05); fs(g, LEAF, lw * 0.7); }
  }
  const PCOLS = [[PUMP, PUMPD, PUMPL], [PALE, PALED, "#fff0d0"], ["#ff9c3a", "#e8742a", "#ffc070"]];
  function squashLeaf(g, x, y, r, ang, fill, lw) {   // a big round lobed leaf (pumpkin and squash plants)
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath();
    for (let k = 0; k <= 5; k++) { const a = -Math.PI * 0.95 + k * Math.PI * 0.38, a2 = a + Math.PI * 0.19; g.quadraticCurveTo(Math.cos(a2) * r * 1.25, Math.sin(a2) * r * 0.85 - r * 0.2, Math.cos(a + Math.PI * 0.38) * r, Math.sin(a + Math.PI * 0.38) * r * 0.7 - r * 0.2); }
    g.lineTo(0, r * 0.2); g.closePath(); fs(g, fill, lw);
    g.strokeStyle = A.shade(fill, -0.18); g.lineWidth = Math.max(1, lw * 0.55);
    for (let k = 0; k < 5; k++) { const a = -Math.PI * 0.95 + (k + 0.5) * Math.PI * 0.38; g.beginPath(); g.moveTo(0, r * 0.1); g.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.6 - r * 0.2); g.stroke(); }
    g.restore();
  }
  function soilMound(g, cx, by, w, h) {
    g.beginPath(); g.moveTo(cx - w / 2, by); g.quadraticCurveTo(cx - w * 0.4, by - h, cx, by - h); g.quadraticCurveTo(cx + w * 0.4, by - h, cx + w / 2, by); g.closePath(); fs(g, SOIL, Math.max(3, h * 0.08));
    for (let k = 0; k < 5; k++) { ell(g, cx - w * 0.3 + k * w * 0.15, by - h * (0.35 + (k % 2) * 0.2), w * 0.035, h * 0.08); g.fillStyle = SOILD; g.fill(); }
    ell(g, cx - w * 0.15, by - h * 0.72, w * 0.12, h * 0.1); g.fillStyle = SOILL; g.fill();
  }

  // ---------- LEG 1 pictures: the veggie patch ----------
  function pumpkins(v) {
    if (v === 0) return bake(420, 340, (g) => { shadow(g, 210, 332, 180, 8); squashLeaf(g, 110, 200, 80, -0.3, LEAF, 5); squashLeaf(g, 320, 190, 70, 0.4, LEAFD, 5); tendril(g, 340, 110, 26, 0, 1.6, 4); pumpkin(g, 210, 230, 100, PCOLS[0], 7, true); });
    if (v === 1) return bake(540, 340, (g) => { shadow(g, 270, 332, 240, 8); squashLeaf(g, 420, 170, 80, 0.5, LEAF, 5); tendril(g, 90, 120, 28, 1, 1.4, 4); pumpkin(g, 190, 220, 108, PCOLS[0], 7, true); pumpkin(g, 410, 268, 62, PCOLS[1], 6, false); });
    return bake(400, 320, (g) => { shadow(g, 200, 312, 170, 8); squashLeaf(g, 300, 160, 74, 0.3, LEAF, 5); tendril(g, 80, 130, 24, 2, 1.5, 4); pumpkin(g, 190, 214, 96, PCOLS[2], 7, true); });
  }
  function bigPump() {   // the giant prize pumpkin the S winds round: thick curling vine, big leaves, a first-prize rosette
    return bake(1000, 800, (g) => {
      shadow(g, 500, 788, 470, 12);
      squashLeaf(g, 200, 540, 130, -0.5, LEAFD, 8); squashLeaf(g, 810, 520, 125, 0.5, LEAFD, 8); squashLeaf(g, 740, 290, 110, 0.2, LEAF, 8);
      g.beginPath(); g.moveTo(90, 770); g.bezierCurveTo(150, 650, 260, 720, 330, 640); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = "#7a9a3a"; g.lineWidth = 22; g.stroke();
      tendril(g, 120, 640, 40, 0, 1.6, 8, "#9ab84a"); tendril(g, 900, 380, 40, 2, 1.7, 8, "#9ab84a");
      pumpkin(g, 500, 470, 300, PCOLS[0], 12, false);
      // the curly stem, thick and twisting
      g.beginPath(); g.moveTo(470, 200); g.quadraticCurveTo(440, 130, 500, 95); g.quadraticCurveTo(560, 70, 560, 120); g.strokeStyle = O; g.lineWidth = 56; g.stroke(); g.strokeStyle = "#7a8a3a"; g.lineWidth = 40; g.stroke();
      g.beginPath(); g.moveTo(460, 180); g.quadraticCurveTo(440, 130, 490, 102); g.strokeStyle = "#9aac54"; g.lineWidth = 10; g.stroke();
      squashLeaf(g, 330, 190, 95, -0.4, LEAF, 8);
      // the rosette: a blue ribbon pinned on, gold middle, "1st"
      const rx = 690, ry = 420;
      for (const [dx, a] of [[-26, 0.25], [26, -0.25]]) { g.save(); g.translate(rx + dx, ry + 60); g.rotate(a); g.beginPath(); g.moveTo(-24, 0); g.lineTo(24, 0); g.lineTo(26, 120); g.lineTo(0, 100); g.lineTo(-26, 120); g.closePath(); fs(g, "#6fa8dc", 7); g.restore(); }
      g.beginPath(); for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, r = k % 2 ? 70 : 84; g.lineTo(rx + Math.cos(a) * r, ry + Math.sin(a) * r); } g.closePath(); fs(g, "#6fa8dc", 7);
      circ(g, rx, ry, 52); fs(g, GOLD, 6); words(g, "1st", rx, ry + 3, 80, 46, O);
    }, 1);
  }
  function peaArch() {   // THE PEA-POD TUNNEL: an open pea pod arching over the road, its peas along the inside, giant peas at its feet
    return bake(1800, 1000, (g) => {
      const C = 900, B = 1000;
      shadow(g, 170, 990, 150, 10); shadow(g, 1630, 990, 150, 10);
      const arc = (rx, ry) => { g.moveTo(C - rx, B); g.ellipse(C, B, rx, ry, 0, Math.PI, 0); };
      // the pod shell (a thick green crescent band)
      g.beginPath(); arc(790, 880); g.lineTo(C + 620, B); g.ellipse(C, B, 620, 720, 0, 0, Math.PI, true); g.closePath(); fs(g, "#74c056", 12);
      g.save(); g.beginPath(); arc(790, 880); g.lineTo(C + 620, B); g.ellipse(C, B, 620, 720, 0, 0, Math.PI, true); g.closePath(); g.clip();
      g.beginPath(); g.ellipse(C, B, 700, 800, 0, Math.PI, 0); g.strokeStyle = "#5fae4a"; g.lineWidth = 40; g.stroke();
      g.beginPath(); g.ellipse(C - 40, B, 760, 860, 0, Math.PI * 1.1, Math.PI * 1.55); g.strokeStyle = "rgba(255,255,220,.35)"; g.lineWidth = 16; g.stroke();
      g.restore();
      // the open inside of the pod: a pale band along the inner edge, the peas sitting in it
      g.beginPath(); g.ellipse(C, B, 620, 720, 0, Math.PI, 0); g.lineTo(C + 540, B); g.ellipse(C, B, 540, 640, 0, 0, Math.PI, true); g.closePath(); fs(g, "#d4eeaa", 8);
      for (let k = 0; k < 11; k++) { const a = Math.PI + (k + 0.5) / 11 * Math.PI, x = C + Math.cos(a) * 580, y = B + Math.sin(a) * 680; pea(g, x, y, 62, 8); }
      // the pod's stalk and its starry calyx at the left foot, a tendril off the top
      g.beginPath(); g.moveTo(C - 770, B - 40); g.quadraticCurveTo(C - 860, B - 200, C - 800, B - 320); g.strokeStyle = O; g.lineWidth = 30; g.stroke(); g.strokeStyle = STALKD; g.lineWidth = 18; g.stroke();
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.5; g.beginPath(); g.moveTo(C - 700, B - 60); g.quadraticCurveTo(C - 700 + Math.cos(a) * 40, B - 60 + Math.sin(a) * 40 - 20, C - 700 + Math.cos(a) * 90, B - 60 + Math.sin(a) * 90); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = STALK; g.lineWidth = 12; g.stroke(); }
      tendril(g, C + 140, 150, 56, 1, 1.8, 9);
      // giant peas at the feet, rolled out of the pod
      pea(g, 120, 900, 92, 9); pea(g, 290, 930, 64, 8); pea(g, 1680, 900, 92, 9); pea(g, 1520, 935, 58, 8);
    }, 0.9);
  }
  function peaVine() {   // a pea plant up a bamboo cane: tendrils, little pods, white flowers
    return bake(300, 700, (g) => {
      soilMound(g, 150, 700, 180, 46);
      rr(g, 140, 30, 20, 650, 8); fs(g, "#e8cf8e", 5); for (const y of [160, 330, 500]) { rr(g, 136, y, 28, 12, 5); fs(g, "#d4b26a", 4); }
      g.beginPath(); for (let y = 670; y > 60; y -= 8) g.lineTo(150 + Math.sin(y / 46) * 36, y); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = STALK; g.lineWidth = 6; g.stroke();
      for (let k = 0; k < 6; k++) { const y = 600 - k * 96, sd = k % 2 ? 1 : -1, x = 150 + Math.sin(y / 46) * 36; leaflet(g, x, y, 70, 30, sd > 0 ? -0.4 : Math.PI + 0.4, k % 2 ? LEAF : LEAFL, 4); }
      for (const [x, y] of [[90, 260], [215, 420], [95, 560]]) { g.save(); g.translate(x, y); g.rotate(0.3); g.beginPath(); g.moveTo(-14, -60); g.quadraticCurveTo(22, -20, 6, 60); g.quadraticCurveTo(-24, 10, -14, -60); fs(g, "#8cd46a", 4); for (let k = 0; k < 3; k++) { circ(g, -4 + k * 2, -26 + k * 28, 9); g.fillStyle = "#b5e88e"; g.fill(); } g.restore(); }
      tendril(g, 220, 200, 20, 0, 1.6, 4); tendril(g, 80, 420, 18, 2, 1.6, 4, null, -1); tendril(g, 210, 610, 16, 1, 1.4, 3);
      for (const [x, y] of [[200, 110], [100, 360]]) { for (let k = 0; k < 2; k++) { ell(g, x + (k ? 12 : -12), y, 16, 22, k ? 0.4 : -0.4); fs(g, CREAM, 4); } circ(g, x, y + 10, 6); g.fillStyle = LEAFL; g.fill(); }
    }, 1.2);
  }
  function cabbage(v) {
    const C = v ? ["#b07ab8", "#8f5a9a", "#d2a6d8"] : ["#a2d876", "#78b85a", "#cdeea2"];
    return bake(560, 400, (g) => {
      shadow(g, 280, 392, 250, 8);
      for (let k = 0; k < 7; k++) { const a = Math.PI + (k + 0.5) / 7 * Math.PI, x = 280 + Math.cos(a) * 170, y = 300 + Math.sin(a) * 100;
        g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); ell(g, 0, 0, 120, 82); fs(g, k % 2 ? C[1] : A.shade(C[1], 0.08), 6);
        g.beginPath(); g.moveTo(0, 70); g.lineTo(0, -60); g.strokeStyle = C[2]; g.lineWidth = 6; g.stroke(); for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(0, 20); g.quadraticCurveTo(s2 * 40, -10, s2 * 70, -30); g.lineWidth = 4; g.stroke(); } g.restore(); }
      ell(g, 280, 250, 160, 136); fs(g, C[0], 7);
      g.save(); ell(g, 280, 250, 160, 136); g.clip(); ell(g, 330, 290, 150, 120); g.fillStyle = A.shade(C[0], -0.08); g.fill(); g.restore();
      for (const [x, y, r, a] of [[200, 230, 110, 0.4], [360, 220, 110, -0.4], [280, 170, 90, 0]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.8, a, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
      for (const [x, y] of [[230, 210], [330, 200]]) { g.beginPath(); g.moveTo(x, y + 60); g.quadraticCurveTo(x + 10, y, x + 30, y - 40); g.strokeStyle = C[2]; g.lineWidth = 5; g.stroke(); }
      ell(g, 220, 180, 40, 22, -0.5); g.fillStyle = "rgba(255,255,235,.4)"; g.fill();
    }, 1.3);
  }
  function carrot(v) {   // a carrot's orange shoulder in its soil, a tall fan of feathery tops
    return bake(360, 700, (g) => {
      const tops = (x, y, n, h) => { for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + (k - (n - 1) / 2) * 0.19, ex = x + Math.cos(a) * h * (0.7 + (k % 2) * 0.3), ey = y + Math.sin(a) * h * (0.7 + (k % 2) * 0.3);
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + ex) / 2 - Math.cos(a) * 10, (y + ey) / 2, ex, ey); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = "#6fb850"; g.lineWidth = 5; g.stroke();
        for (let j = 1; j <= 5; j++) { const q = j / 6, fx = lerp(x, ex, q), fy = lerp(y, ey, q); for (const sd of [-1, 1]) leaflet(g, fx, fy, 34 - j * 3, 10, a + sd * 0.9, j % 2 ? "#7ccc5a" : "#94d86c", 2.5); } } };
      const one = (x, r, h) => { tops(x, 600, 5, h); g.beginPath(); g.moveTo(x - r, 640); g.quadraticCurveTo(x - r, 590, x, 586); g.quadraticCurveTo(x + r, 590, x + r, 640); g.closePath(); fs(g, "#ff9140", 6);
        for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(x - r * 0.6, 612 + k * 16); g.lineTo(x - r * 0.2, 612 + k * 16); g.strokeStyle = "#e0722a"; g.lineWidth = 4; g.stroke(); } };
      if (v) { one(120, 44, 330); one(245, 52, 420); } else one(180, 58, 500);
      soilMound(g, 180, 700, 290, 76);
    }, 1.2);
  }
  const SPOUT = [150, 300];   // the watering can's rose, in its picture (px)
  function wateringCan() {   // the giant watering can: teal with gold bands, a long spout reaching out over the road, a ladybird
    return bake(2000, 1100, (g) => {
      shadow(g, 1500, 1090, 420, 14);
      // the spout (behind the body): a long tapering tube up to the rose
      g.beginPath(); g.moveTo(1210, 980); g.lineTo(1170, 860); g.lineTo(SPOUT[0] + 40, SPOUT[1] - 30); g.lineTo(SPOUT[0] + 60, SPOUT[1] + 30); g.closePath(); fs(g, TEAL, 12);
      g.beginPath(); g.moveTo(1180, 900); g.lineTo(SPOUT[0] + 60, SPOUT[1] - 8); g.strokeStyle = TEALL; g.lineWidth = 12; g.stroke();
      // the rose: a flared head full of holes
      g.save(); g.translate(SPOUT[0], SPOUT[1]); g.rotate(-0.55); ell(g, 0, 0, 50, 118); fs(g, GOLD, 10); ell(g, 6, 0, 36, 96); fs(g, "#f2c14e", 5);
      for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 70 * Math.sqrt(k / 14); circ(g, 6 + Math.cos(a) * r * 0.34, Math.sin(a) * r, 6); g.fillStyle = "#b8862a"; g.fill(); } g.restore();
      // the back handle (a loop on the right) and the top handle
      g.beginPath(); g.moveTo(1850, 520); g.bezierCurveTo(1990, 520, 1990, 860, 1850, 860); g.strokeStyle = O; g.lineWidth = 74; g.stroke(); g.strokeStyle = TEALD; g.lineWidth = 52; g.stroke();
      g.beginPath(); g.moveTo(1250, 430); g.bezierCurveTo(1300, 180, 1700, 180, 1760, 430); g.strokeStyle = O; g.lineWidth = 74; g.stroke(); g.strokeStyle = TEAL; g.lineWidth = 52; g.stroke();
      g.beginPath(); g.moveTo(1290, 380); g.bezierCurveTo(1340, 220, 1660, 220, 1720, 380); g.strokeStyle = TEALL; g.lineWidth = 12; g.stroke();
      // the body: a round-shouldered drum, flat shade on the right, a light band on the left, gold bands, rivets
      g.beginPath(); g.moveTo(1150, 1060); g.lineTo(1150, 500); g.quadraticCurveTo(1150, 420, 1230, 420); g.lineTo(1770, 420); g.quadraticCurveTo(1850, 420, 1850, 500); g.lineTo(1850, 1060); g.closePath(); fs(g, TEAL, 12);
      g.fillStyle = TEALD; g.fillRect(1700, 440, 140, 610); g.fillStyle = TEALL; g.fillRect(1200, 470, 70, 580);
      for (const y of [560, 1000]) { g.fillStyle = GOLD; g.fillRect(1156, y - 22, 688, 44); g.strokeStyle = O; g.lineWidth = 8; g.strokeRect(1156, y - 22, 688, 44); for (let x = 1200; x < 1820; x += 70) { circ(g, x, y, 7); g.fillStyle = "#c9962e"; g.fill(); } }
      g.beginPath(); g.moveTo(1150, 1060); g.lineTo(1150, 500); g.quadraticCurveTo(1150, 420, 1230, 420); g.lineTo(1770, 420); g.quadraticCurveTo(1850, 420, 1850, 500); g.lineTo(1850, 1060); g.closePath(); g.strokeStyle = O; g.lineWidth = 12; g.stroke();
      ell(g, 1500, 430, 330, 40); fs(g, "#5ab0b8", 10); ell(g, 1500, 432, 280, 26); g.fillStyle = "#3f8f99"; g.fill();
      // a ladybird (a beetle) out for a walk on the side
      g.save(); g.translate(1430, 780); g.rotate(-0.3); ell(g, 0, 0, 46, 38); fs(g, "#ef5a4a", 7); g.beginPath(); g.moveTo(0, -38); g.lineTo(0, 38); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      for (const [x, y] of [[-20, -10], [22, -12], [-18, 18], [20, 16]]) { circ(g, x, y, 8); g.fillStyle = O; g.fill(); } ell(g, 0, -44, 22, 16); fs(g, "#5b4b4f", 5); g.restore();
    }, 0.7);
  }
  function snail() {   // the garden snail on the hill top: a friendly face, eye stalks, a big caramel shell
    return bake(900, 660, (g) => {
      g.translate(900, 0); g.scale(-1, 1);   // (drawn facing left, baked facing right: it sits left of the road, looking at it)
      shadow(g, 450, 650, 420, 10);
      // the soft foot along the ground, the head rising at the left
      g.beginPath(); g.moveTo(860, 640); g.quadraticCurveTo(880, 560, 760, 560); g.lineTo(300, 560); g.quadraticCurveTo(250, 560, 240, 470); g.quadraticCurveTo(230, 330, 160, 330);
      g.quadraticCurveTo(70, 330, 70, 440); g.quadraticCurveTo(70, 560, 120, 600); g.quadraticCurveTo(160, 640, 260, 640); g.closePath(); fs(g, "#ecd0a8", 9);
      g.beginPath(); g.moveTo(140, 620); g.lineTo(840, 620); g.strokeStyle = "#d8b88a"; g.lineWidth = 14; g.stroke();
      ell(g, 120, 420, 26, 40, -0.2); g.fillStyle = "#f6e2c4"; g.fill();
      // eye stalks with eyes, cheeks and a little smile
      for (const [bx, tx, ty] of [[130, 100, 190], [190, 210, 200]]) { g.beginPath(); g.moveTo(bx, 350); g.quadraticCurveTo(bx - 4, 260, tx, ty); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = "#ecd0a8"; g.lineWidth = 14; g.stroke();
        circ(g, tx, ty, 22); fs(g, "#ecd0a8", 7); ell(g, tx + 3, ty + 2, 9, 12); g.fillStyle = "#4a3a36"; g.fill(); circ(g, tx, ty - 3, 3.5); g.fillStyle = CREAM; g.fill(); }
      ell(g, 110, 470, 18, 11); g.fillStyle = "#ffb0c0"; g.fill(); ell(g, 205, 470, 16, 10); g.fillStyle = "#ffb0c0"; g.fill();
      g.beginPath(); g.arc(158, 455, 22, 0.3, Math.PI - 0.3); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the shell: a big spiral, flat bands, a light swirl
      const cx = 560, cy = 360;
      circ(g, cx, cy, 240); fs(g, "#e8a868", 11);
      g.save(); circ(g, cx, cy, 240); g.clip(); circ(g, cx + 70, cy + 80, 230); g.fillStyle = "#d48e52"; g.fill(); g.restore();
      g.beginPath(); for (let k = 0; k <= 80; k++) { const q = k / 80, a = -Math.PI / 2 + q * Math.PI * 5, r = 230 * (1 - q * 0.92); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      g.beginPath(); for (let k = 0; k <= 80; k++) { const q = k / 80, a = -Math.PI / 2 + q * Math.PI * 5 + 0.35, r = 212 * (1 - q * 0.92); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      g.strokeStyle = "#f6c88a"; g.lineWidth = 16; g.stroke();
      circ(g, cx, cy, 240); g.strokeStyle = O; g.lineWidth = 11; g.stroke();
      ell(g, cx - 120, cy - 130, 50, 26, -0.6); g.fillStyle = "rgba(255,248,230,.55)"; g.fill();
    }, 1.1);
  }
  function shed() {   // the potting shed: walnut boards, a dark shingle roof, a round window with a flower box, the door ajar
    return bake(900, 820, (g) => {
      shadow(g, 450, 812, 430, 10);
      // walls
      g.beginPath(); g.moveTo(130, 810); g.lineTo(130, 330); g.lineTo(770, 330); g.lineTo(770, 810); g.closePath(); fs(g, WALNUTL, 10);
      g.save(); g.beginPath(); g.moveTo(130, 810); g.lineTo(130, 330); g.lineTo(770, 330); g.lineTo(770, 810); g.closePath(); g.clip();
      for (let y = 360; y < 820; y += 46) { g.fillStyle = WALNUT; g.fillRect(130, y, 640, 6); g.fillStyle = "rgba(255,240,210,.18)"; g.fillRect(130, y + 6, 640, 8); }
      g.fillStyle = "rgba(60,30,10,.18)"; g.fillRect(660, 330, 110, 480); g.restore();
      // roof
      g.beginPath(); g.moveTo(70, 360); g.lineTo(450, 90); g.lineTo(830, 360); g.lineTo(790, 390); g.lineTo(450, 150); g.lineTo(110, 390); g.closePath(); fs(g, WALNUTD, 10);
      g.beginPath(); g.moveTo(110, 360); g.lineTo(450, 120); g.lineTo(790, 360); g.lineTo(770, 330); g.lineTo(130, 330); g.closePath(); g.fillStyle = "#7d5238"; g.fill();
      for (let k = 1; k < 5; k++) { const y = 120 + k * 50, hw = (y - 120) * 340 / 240; g.beginPath(); for (let x = 450 - hw; x < 450 + hw; x += 40) { g.moveTo(x, y); g.arc(x + 20, y, 20, Math.PI, 0, true); } g.strokeStyle = "#5a3826"; g.lineWidth = 5; g.stroke(); }
      g.beginPath(); g.moveTo(70, 360); g.lineTo(450, 90); g.lineTo(830, 360); g.strokeStyle = O; g.lineWidth = 12; g.stroke();
      // the door, ajar, tools inside
      rr(g, 470, 500, 220, 310, 14); fs(g, "#4a3424", 8);
      rr(g, 490, 500, 120, 310, 12); fs(g, "#5f9a8c", 8); circ(g, 590, 660, 10); fs(g, GOLD, 4);
      for (const y of [540, 740]) { g.fillStyle = "#4f8578"; g.fillRect(500, y, 100, 12); }
      g.beginPath(); g.moveTo(650, 520); g.lineTo(650, 800); g.strokeStyle = WOODL; g.lineWidth = 10; g.stroke(); for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(620 + k * 15, 520); g.lineTo(620 + k * 15, 560); g.strokeStyle = "#9aa4a8"; g.lineWidth = 6; g.stroke(); }
      // round window, flower box
      circ(g, 290, 520, 82); fs(g, WOOD, 10); circ(g, 290, 520, 62); fs(g, "#cfeaf2", 6);
      g.beginPath(); g.moveTo(228, 520); g.lineTo(352, 520); g.moveTo(290, 458); g.lineTo(290, 582); g.strokeStyle = WOOD; g.lineWidth = 10; g.stroke();
      ell(g, 262, 494, 16, 10, -0.6); g.fillStyle = "rgba(255,255,255,.6)"; g.fill();
      rr(g, 180, 610, 220, 60, 10); fs(g, TERRA, 8);
      for (let k = 0; k < 6; k++) { const x = 200 + k * 36; leaflet(g, x, 612, 34, 12, -1.8 + (k % 2) * 0.5, LEAF, 3); circ(g, x + 6, 588 - (k % 2) * 10, 13); fs(g, [CORAL, YEL, PINK, LILAC][k % 4], 4); }
      // a sign over the door, and pots stacked by the wall
      rr(g, 160, 380, 260, 70, 14); fs(g, CREAM, 6); words(g, "Potting Shed", 290, 416, 230, 40, O);
      for (const [x, y, w] of [[60, 810, 90], [60, 730, 76], [820, 810, 100]]) { g.beginPath(); g.moveTo(x - w / 2, y - w * 0.8); g.lineTo(x + w / 2, y - w * 0.8); g.lineTo(x + w * 0.38, y); g.lineTo(x - w * 0.38, y); g.closePath(); fs(g, TERRA, 6); rr(g, x - w * 0.56, y - w * 0.9, w * 1.12, w * 0.2, 4); fs(g, TERRAL, 5); }
    }, 1);
  }
  function pots() {   // terracotta pots: a stack, one on its side, one with a seedling
    return bake(500, 460, (g) => {
      shadow(g, 250, 452, 230, 8);
      const pot = (x, y, w, h) => { g.beginPath(); g.moveTo(x - w / 2, y - h); g.lineTo(x + w / 2, y - h); g.lineTo(x + w * 0.38, y); g.lineTo(x - w * 0.38, y); g.closePath(); fs(g, TERRA, 6);
        g.fillStyle = TERRAD; g.fillRect(x + w * 0.16, y - h * 0.8, w * 0.2, h * 0.78); rr(g, x - w * 0.56, y - h - h * 0.24, w * 1.12, h * 0.26, 6); fs(g, TERRAL, 6); };
      pot(150, 450, 170, 150); pot(150, 330, 150, 120); pot(150, 230, 130, 100);
      g.save(); g.translate(370, 400); g.rotate(1.35); g.translate(-370, -400); pot(370, 470, 140, 130); g.restore();
      pot(380, 300, 120, 100);
      g.beginPath(); g.moveTo(380, 196); g.lineTo(380, 120); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = STALK; g.lineWidth = 5; g.stroke();
      leaflet(g, 380, 128, 60, 24, -2.6, LEAFL, 4); leaflet(g, 380, 128, 60, 24, -0.5, LEAF, 4);
    }, 1.3);
  }
  function glassArch() {   // THE GREENHOUSE: a glass bay over the road, cream glazing bars, hanging pots of trailing flowers
    return bake(1800, 1120, (g) => {
      const GL = "rgba(206,236,244,.42)", BAR = CREAM;
      // side walls of glass panes (outside the road), the pitched roof over it
      for (const x0 of [100, 1500]) { g.fillStyle = GL; g.fillRect(x0, 440, 200, 680); for (let x = x0; x <= x0 + 200; x += 100) { g.fillStyle = O; g.fillRect(x - 11, 440, 22, 680); g.fillStyle = BAR; g.fillRect(x - 7, 440, 14, 680); }
        for (const y of [640, 880]) { g.fillStyle = O; g.fillRect(x0, y - 9, 200, 18); g.fillStyle = BAR; g.fillRect(x0, y - 5, 200, 10); } }
      g.beginPath(); g.moveTo(100, 440); g.lineTo(900, 90); g.lineTo(1700, 440); g.lineTo(1610, 470); g.lineTo(900, 180); g.lineTo(190, 470); g.closePath(); g.fillStyle = GL; g.fill();
      for (let k = 0; k <= 8; k++) { const q = k / 8, xa = lerp(100, 900, q), ya = lerp(440, 90, q), xb = lerp(190, 900, q), yb = lerp(470, 180, q);
        g.beginPath(); g.moveTo(xa, ya); g.lineTo(xb, yb); g.moveTo(1800 - xa, ya); g.lineTo(1800 - xb, yb); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = BAR; g.lineWidth = 11; g.stroke(); }
      for (const [a, b] of [[[100, 440], [900, 90]], [[900, 90], [1700, 440]], [[190, 470], [900, 180]], [[900, 180], [1610, 470]]]) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = BAR; g.lineWidth = 16; g.stroke(); }
      for (const x of [100, 300, 1500, 1700]) { g.fillStyle = O; g.fillRect(x - 14, 430, 28, 690); g.fillStyle = BAR; g.fillRect(x - 9, 430, 18, 690); }
      // a ridge finial, glints on the glass
      circ(g, 900, 76, 22); fs(g, GOLD, 7);
      for (const [x, y] of [[480, 330], [1320, 330], [170, 560], [1590, 760]]) { g.beginPath(); g.moveTo(x - 30, y + 30); g.lineTo(x + 30, y - 30); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 10; g.stroke(); }
      // hanging pots of trailing flowers
      for (const [x, top] of [[560, 300], [1240, 300]]) { g.beginPath(); g.moveTo(x, top); g.lineTo(x, top + 120); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        g.beginPath(); g.moveTo(x - 46, top + 120); g.lineTo(x + 46, top + 120); g.lineTo(x + 32, top + 180); g.lineTo(x - 32, top + 180); g.closePath(); fs(g, TERRA, 6);
        for (let k = 0; k < 5; k++) { const vx = x - 40 + k * 20, vl = 60 + (k % 2) * 50; g.beginPath(); g.moveTo(vx, top + 130); g.quadraticCurveTo(vx + 10, top + 150 + vl * 0.5, vx - 6, top + 150 + vl); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = LEAF; g.lineWidth = 4; g.stroke(); circ(g, vx - 6, top + 150 + vl, 10); fs(g, k % 2 ? PINK : CORAL, 4); } }
    }, 0.8);
  }
  function trays() {   // a potting bench with a tray of seedlings
    return bake(400, 270, (g) => {
      shadow(g, 200, 262, 190, 7);
      for (const x of [50, 350]) { g.fillStyle = O; g.fillRect(x - 12, 130, 24, 136); g.fillStyle = WOOD; g.fillRect(x - 8, 130, 16, 132); }
      rr(g, 20, 120, 360, 30, 6); fs(g, WOOD, 6);
      rr(g, 40, 92, 320, 34, 6); fs(g, WALNUT, 6);
      for (let k = 0; k < 8; k++) { const x = 60 + k * 40; g.beginPath(); g.moveTo(x, 96); g.lineTo(x, 70); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = STALKL; g.lineWidth = 3; g.stroke();
        leaflet(g, x, 72, 22, 9, -2.5, LEAF, 2.5); leaflet(g, x, 72, 22, 9, -0.6, LEAFL, 2.5); }
    }, 1.4);
  }
  function squash(v) {   // squash leaves, a yellow trumpet flower, a courgette (or a round yellow squash)
    return bake(500, 380, (g) => {
      shadow(g, 250, 372, 230, 8);
      squashLeaf(g, 130, 220, 100, -0.4, LEAFD, 6); squashLeaf(g, 370, 210, 96, 0.4, LEAF, 6); squashLeaf(g, 250, 170, 90, 0, LEAFL, 6);
      if (v) { pumpkin(g, 330, 300, 62, ["#ffd45e", "#e8b23a", "#fff0a0"], 6, false); }
      else { g.save(); g.translate(250, 320); g.rotate(-0.12); rr(g, -150, -34, 300, 68, 34); fs(g, "#5f9a4a", 6); g.fillStyle = "#7cb85e"; g.fillRect(-130, -20, 250, 10); rr(g, 140, -14, 30, 28, 8); fs(g, "#a8c870", 4); g.restore(); }
      g.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; g.lineTo(140 + Math.cos(a) * 60, 290 + Math.sin(a) * 48); g.lineTo(140 + Math.cos(a + 0.63) * 28, 290 + Math.sin(a + 0.63) * 22); } g.closePath(); fs(g, "#ffd45e", 5);
      circ(g, 140, 290, 14); g.fillStyle = "#f2a83a"; g.fill();
    }, 1.3);
  }
  function canes() {   // bean canes tied in a teepee, runner beans climbing them: leaves, coral-red flowers, long pods
    return bake(420, 920, (g) => {
      soilMound(g, 210, 920, 340, 60);
      for (const [x0, x1] of [[80, 200], [340, 220], [210, 210]]) { g.beginPath(); g.moveTo(x0, 900); g.lineTo(x1, 40); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = "#e8cf8e"; g.lineWidth = 13; g.stroke(); }
      g.beginPath(); g.moveTo(190, 90); g.lineTo(232, 110); g.moveTo(190, 110); g.lineTo(232, 90); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#f4e6cf"; g.lineWidth = 4; g.stroke();
      for (const [x0, x1, ph] of [[80, 200, 0], [340, 220, 2]]) { g.beginPath(); for (let y = 880; y > 120; y -= 10) { const q = (900 - y) / 860, x = lerp(x0, x1, q) + Math.sin(y / 40 + ph) * 22; g.lineTo(x, y); } g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = STALK; g.lineWidth = 5; g.stroke(); }
      for (let k = 0; k < 9; k++) { const y = 820 - k * 82, left = k % 2 === 0, q = (900 - y) / 860, x = left ? lerp(80, 200, q) : lerp(340, 220, q); trifol(g, x, y, 62, left ? Math.PI + 0.5 : -0.5, k % 3 ? LEAF : LEAFL, 3.5); }
      for (const [x, y] of [[120, 300], [300, 420], [150, 600], [280, 200]]) for (let k = 0; k < 3; k++) { const fx = x + (k - 1) * 18, fy = y + Math.abs(k - 1) * 12; ell(g, fx, fy, 14, 12); fs(g, CORAL, 4); ell(g, fx, fy + 6, 8, 6); g.fillStyle = CORALD; g.fill(); }
      for (const [x, y] of [[240, 520], [110, 460], [320, 700]]) { g.save(); g.translate(x, y); g.rotate(0.1); g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(18, 80, 2, 170); g.quadraticCurveTo(-14, 90, -8, 0); fs(g, "#7cbf5a", 4); g.restore(); }
    }, 1.0);
  }
  function radish() { return bake(240, 220, (g) => { soilMound(g, 120, 220, 220, 34); ell(g, 120, 168, 46, 40); fs(g, "#f06a8a", 6); ell(g, 104, 152, 12, 8, -0.5); g.fillStyle = "#ffb0c4"; g.fill(); for (const a of [-2.2, -1.57, -0.9]) leaflet(g, 120, 130, 80, 30, a, LEAF, 4); }, 1.5); }
  function lettuce() { return bake(240, 220, (g) => { shadow(g, 120, 214, 110, 6); for (let k = 0; k < 9; k++) { const a = Math.PI + (k + 0.5) / 9 * Math.PI; ell(g, 120 + Math.cos(a) * 60, 150 + Math.sin(a) * 50, 50, 38, a); fs(g, k % 2 ? "#a8e07a" : "#bfe88e", 5); } ell(g, 120, 160, 64, 50); fs(g, "#cdeea0", 5); ell(g, 100, 140, 18, 10, -0.4); g.fillStyle = "rgba(255,255,230,.5)"; g.fill(); }, 1.5); }
  function sunflower(v) {   // a giant sunflower towering over the patch, its big face turned to the morning
    return bake(560, 1300, (g) => {
      soilMound(g, 280, 1300, 300, 60);
      g.beginPath(); g.moveTo(280, 1290); g.bezierCurveTo(250, 1000, 320, 700, 280, 330); g.strokeStyle = O; g.lineWidth = 46; g.stroke(); g.strokeStyle = "#6fae4a"; g.lineWidth = 30; g.stroke();
      g.beginPath(); g.moveTo(272, 1270); g.bezierCurveTo(242, 1000, 312, 700, 272, 340); g.strokeStyle = "rgba(255,255,220,.3)"; g.lineWidth = 7; g.stroke();
      for (const [y, sd] of [[1050, -1], [860, 1], [640, -1]]) { g.save(); g.translate(285, y); g.rotate(sd > 0 ? -0.5 : Math.PI + 0.5); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(60, -80, 180, -70, 220, 0); g.bezierCurveTo(180, 60, 60, 70, 0, 0); fs(g, sd > 0 ? LEAF : LEAFD, 7); g.beginPath(); g.moveTo(10, 0); g.lineTo(200, 0); g.strokeStyle = A.shade(LEAF, -0.2); g.lineWidth = 4; g.stroke(); g.restore(); }
      const cx = 280, cy = 280, R = v ? 200 : 230;
      for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 18; k++) { const a = (k + ring * 0.5) / 18 * Math.PI * 2; g.save(); g.translate(cx + Math.cos(a) * R * 0.62, cy + Math.sin(a) * R * 0.62); g.rotate(a); ell(g, R * 0.22, 0, R * 0.32, R * 0.11); fs(g, ring ? "#ffd45e" : "#f6b43a", 5); g.restore(); }
      circ(g, cx, cy, R * 0.62); fs(g, "#8a5a3a", 8); circ(g, cx, cy, R * 0.46); g.fillStyle = "#74482d"; g.fill();
      g.fillStyle = "#a8744c"; for (let k = 0; k < 60; k++) { const a = k * 2.4, r = R * 0.58 * Math.sqrt(k / 60); circ(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, R * 0.025); g.fill(); }
    }, 0.8);
  }
  function seedPacket() {   // the giant seed packet on its stick at the start: "Magic Beans"
    return bake(520, 760, (g) => {
      soilMound(g, 260, 760, 240, 50);
      g.fillStyle = O; g.fillRect(244, 380, 32, 360); g.fillStyle = WOOD; g.fillRect(250, 380, 20, 356);
      g.save(); g.translate(260, 250); g.rotate(-0.05);
      rr(g, -210, -220, 420, 440, 20); fs(g, CREAM, 10);
      rr(g, -186, -196, 372, 120, 14); fs(g, "#6fa8dc", 7); words(g, "Magic Beans", 0, -136, 340, 64, CREAM);
      for (const [x, y, a, c] of [[-90, 40, -0.4, "#c98ab8"], [10, 70, 0.3, "#f4ecd2"], [100, 30, -0.1, "#c98ab8"], [-40, 130, 0.5, "#9ad874"], [80, 140, -0.3, "#f4ecd2"]]) {
        g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-46, -8); g.bezierCurveTo(-40, -44, 40, -44, 46, -8); g.bezierCurveTo(50, 30, 10, 20, 0, 12); g.bezierCurveTo(-10, 24, -50, 30, -46, -8); fs(g, c, 6);
        circ(g, -12, -16, 5); g.fillStyle = "rgba(122,78,50,.35)"; g.fill(); circ(g, 14, -6, 4); g.fill(); g.restore(); }
      g.beginPath(); for (let k = 0; k <= 12; k++) g.lineTo(-210 + k * 35, 220 + (k % 2 ? 12 : 0)); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.restore();
      trifol(g, 410, 150, 70, -0.5, LEAF, 4);
    }, 1.0);
  }
  function fork() {   // a giant garden fork stuck in the soil
    return bake(320, 1000, (g) => {
      soilMound(g, 160, 1000, 300, 70);
      g.fillStyle = O; g.fillRect(140, 60, 40, 560); g.fillStyle = WOOD; g.fillRect(147, 60, 26, 556); g.fillStyle = WOODL; g.fillRect(150, 70, 6, 540);
      rr(g, 100, 20, 120, 60, 26); fs(g, WOOD, 8); g.save(); g.beginPath(); g.rect(130, 34, 60, 32); g.restore();
      rr(g, 70, 610, 180, 60, 18); fs(g, "#b7c2c6", 8);
      for (const x of [86, 133, 187, 234]) { g.beginPath(); g.moveTo(x, 660); g.lineTo(x, 950); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = "#c9d2d6"; g.lineWidth = 20; g.stroke(); g.beginPath(); g.moveTo(x - 4, 670); g.lineTo(x - 4, 900); g.strokeStyle = "#eef2f2"; g.lineWidth = 5; g.stroke(); }
      soilMound(g, 160, 1000, 280, 46);
    }, 0.9);
  }
  function tomato() {   // a tomato plant up its cane: trusses of ripe tomatoes, yellow flowers
    return bake(460, 960, (g) => {
      soilMound(g, 230, 960, 300, 56);
      g.fillStyle = O; g.fillRect(222, 40, 22, 880); g.fillStyle = "#e8cf8e"; g.fillRect(227, 40, 12, 878);
      g.beginPath(); for (let y = 920; y > 90; y -= 10) g.lineTo(230 + Math.sin(y / 70) * 30, y); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = "#6fae4a"; g.lineWidth = 9; g.stroke();
      for (let k = 0; k < 7; k++) { const y = 840 - k * 110, sd = k % 2 ? 1 : -1; for (let j = 0; j < 3; j++) leaflet(g, 230 + Math.sin(y / 70) * 30, y, 90 - j * 14, 30, (sd > 0 ? -0.3 : Math.PI + 0.3) + (j - 1) * 0.5 * sd, j % 2 ? LEAFD : LEAF, 4); }
      for (const [x, y, n] of [[130, 300, 3], [330, 470, 4], [120, 640, 3], [320, 760, 2]]) for (let k = 0; k < n; k++) { const tx = x + (k - (n - 1) / 2) * 52, ty = y + Math.abs(k - (n - 1) / 2) * 22, r = 32 - k * 2;
        circ(g, tx, ty, r); fs(g, k === n - 1 && n > 2 ? "#ffa84a" : "#ef5a4a", 6); ell(g, tx - r * 0.35, ty - r * 0.35, r * 0.25, r * 0.16, -0.5); g.fillStyle = "rgba(255,240,230,.6)"; g.fill();
        g.beginPath(); for (let q = 0; q < 5; q++) { const a = -Math.PI / 2 + q * 1.256; g.moveTo(tx, ty - r * 0.9); g.lineTo(tx + Math.cos(a) * r * 0.45, ty - r * 0.9 + Math.sin(a) * r * 0.3); } g.strokeStyle = "#5a9e44"; g.lineWidth = 5; g.stroke(); }
      for (const [x, y] of [[300, 200], [150, 520]]) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.256; g.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); g.lineTo(x + Math.cos(a + 0.63) * 7, y + Math.sin(a + 0.63) * 7); } g.closePath(); fs(g, YEL, 3); }
    }, 1.0);
  }
  function rootArch() {   // LEG 2 gate: pale roots arching over the road out of the stalk's foot, soil at their feet, the name board
    return bake(2000, 1400, (g) => {
      const C = 1000, B = 1400;
      for (const x of [260, 1740]) { shadow(g, x, B - 10, 260, 12); }
      // the stalk's foot along the top: the green flares into roots
      g.beginPath(); g.moveTo(240, 300); g.bezierCurveTo(300, 40, 700, 30, C, 30); g.bezierCurveTo(1300, 30, 1700, 40, 1760, 300); g.quadraticCurveTo(1500, 420, C, 430); g.quadraticCurveTo(500, 420, 240, 300); g.closePath(); fs(g, STALK, 12);   // the stalk's foot, flaring into its roots
      g.save(); g.clip(); g.fillStyle = STALKD; g.fillRect(1300, 0, 500, 440); g.fillStyle = "#86d066"; g.fillRect(500, 0, 160, 440); g.restore();
      // the roots: thick pale tapering arms reaching down to the soil both sides
      const root = (pts, w) => { g.beginPath(); g.moveTo(pts[0], pts[1]); g.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]); g.strokeStyle = O; g.lineWidth = w + 20; g.stroke(); g.strokeStyle = ROOT; g.lineWidth = w; g.stroke();
        g.beginPath(); g.moveTo(pts[0] - w * 0.2, pts[1]); g.bezierCurveTo(pts[2] - w * 0.2, pts[3], pts[4] - w * 0.2, pts[5], pts[6], pts[7]); g.strokeStyle = ROOTL; g.lineWidth = w * 0.2; g.stroke(); };
      root([700, 380, 420, 520, 300, 900, 260, 1390], 150); root([1300, 380, 1580, 520, 1700, 900, 1740, 1390], 150);
      root([520, 300, 260, 400, 120, 800, 80, 1390], 100); root([1480, 300, 1740, 400, 1880, 800, 1920, 1390], 100);
      root([860, 420, 700, 640, 520, 820, 430, 1390], 70); root([1140, 420, 1300, 640, 1480, 820, 1570, 1390], 70);
      for (const [x, y] of [[330, 760], [1660, 700], [190, 1000], [1810, 1050], [470, 1150]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 50, y + 40, x - 70, y + 110); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = ROOTD; g.lineWidth = 6; g.stroke(); }
      for (const x of [260, 1740]) soilMound(g, x, B, 440, 140);
      // the name board, hung from the arch on two ropes
      for (const x of [800, 1200]) { g.beginPath(); g.moveTo(x, 420); g.lineTo(x, 560); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 5; g.stroke(); }
      rr(g, 660, 540, 680, 150, 30); fs(g, WALNUT, 10); rr(g, 684, 562, 632, 106, 22); fs(g, CREAM, 6);
      words(g, "Up the Beanstalk", C, 618, 590, 78, O);
      trifol(g, 700, 560, 110, -2.4, LEAF, 5); trifol(g, 1300, 560, 110, -0.7, LEAFL, 5);
    }, 0.7);
  }
  const SIGNS = ["Up we go!", "Halfway up!", "Hop!", "Nearly there!"];
  function sign(v) {   // a little wooden board on a post, a bean sprig on top
    return bake(440, 380, (g) => {
      shadow(g, 220, 372, 90, 7);
      g.fillStyle = O; g.fillRect(204, 150, 32, 226); g.fillStyle = WOOD; g.fillRect(210, 150, 20, 222);
      rr(g, 20, 40, 400, 150, 26); fs(g, WALNUT, 9); rr(g, 40, 58, 360, 114, 18); fs(g, CREAM, 6);
      words(g, SIGNS[v], 220, 118, 330, 66, O);
      trifol(g, 370, 66, 56, -0.6, LEAF, 4);
    }, 1.2);
  }
  // the beanstalk far ahead (leg 1), and the twin stalk across the gap (leg 2): a tall ribbed green stalk with leaf
  // joints, leaves off both sides, its top lost in a cloud
  const SMK = { w: 640, h: 2000 };
  function stalkMark() {
    return bake(SMK.w, SMK.h, (g) => {
      const C = 320, wAt = (y) => 120 + (y / SMK.h) * 90;
      g.beginPath(); g.moveTo(C - wAt(SMK.h) - 60, SMK.h); g.quadraticCurveTo(C - wAt(1800), 1820, C - wAt(1700), 1700);
      for (let y = 1700; y >= 0; y -= 50) g.lineTo(C - wAt(y) + Math.sin(y / 260) * 26, y);
      for (let y = 0; y <= 1700; y += 50) g.lineTo(C + wAt(y) + Math.sin(y / 260) * 26, y);
      g.quadraticCurveTo(C + wAt(1800), 1820, C + wAt(SMK.h) + 60, SMK.h); g.closePath(); fs(g, STALK, 10);
      g.save(); g.clip(); { g.beginPath(); for (let y = 0; y <= SMK.h; y += 50) g.lineTo(C + wAt(y) * 0.45 + Math.sin(y / 260) * 26, y); for (let y = SMK.h; y >= 0; y -= 50) g.lineTo(C + wAt(y) * 1.2 + Math.sin(y / 260) * 26, y); g.closePath(); g.fillStyle = STALKD; g.fill(); }
      for (let y = 260; y < 1700; y += 300) { g.fillStyle = "rgba(60,110,40,.2)"; g.fillRect(0, y, SMK.w, 18); } g.restore();
      for (let k = 0; k < 6; k++) { const y = 400 + k * 260, sd = k % 2 ? 1 : -1, x = C + sd * wAt(y) * 0.9 + Math.sin(y / 260) * 26; trifol(g, x, y, 90 - k * 4, sd > 0 ? -0.5 : Math.PI + 0.5, k % 2 ? LEAF : LEAFL, 6); }
      // its top lost in a cloud
      g.beginPath(); for (const [x, y, r] of [[170, 190, 110], [320, 150, 130], [470, 190, 110], [250, 250, 100], [400, 250, 100], [100, 260, 60], [540, 260, 60]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); }
      g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.fillStyle = CREAM; g.fill();
      g.beginPath(); for (const [x, y, r] of [[250, 270, 80], [400, 270, 80], [110, 275, 40], [530, 275, 40]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.fillStyle = "#e8eef6"; g.fill();
      soilMound(g, C, SMK.h, 480, 120);
    }, 0.45);
  }

  // ---------- the stalk and leaf kit (legs 2 and 3) ----------
  // a stalk panel: 600 wide (the wall's tile, 2400 world), ribs at the same places in every panel so they join edge to
  // edge, two leaf joints (nodes) at the same heights; each panel has its own little thing between
  const PW = 600, PH = 1400, RIB = 150, NODES = [520, 1180];
  function ribs(g, h) {
    g.fillStyle = STALK; g.fillRect(0, 0, PW, h);
    // a smooth stem: one flat colour; a soft streak or two (a vegetable's skin, not bamboo's ribs)
    g.fillStyle = "#79c65a"; g.fillRect(60, 0, 90, h); g.fillStyle = "#66b54d"; g.fillRect(380, 0, 40, h);
  }
  function stalkPanel(v) {
    return bake(PW, PH, (g) => {
      ribs(g, PH);
      for (const y of NODES) { for (let x = 0; x < PW; x += 300) { ell(g, x + 150, y, 130, 34); g.fillStyle = "#64b34b"; g.fill(); ell(g, x + 140, y - 10, 90, 16); g.fillStyle = "#86d066"; g.fill(); } }   // a leaf joint: a soft node bump
      for (let k = 0; k < 3; k++) { const x0 = 90 + k * 190, y0 = 160 + k * 380; g.beginPath(); for (let q = 0; q <= 24; q++) { const yy = y0 + q * 14; g.lineTo(x0 + Math.sin(q / 24 * Math.PI * 2.4 + k) * 46, yy); } g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = "#86cc62"; g.lineWidth = 7; g.stroke(); }   // thin vines twining up it
      g.fillStyle = "rgba(40,70,30,.28)"; g.fillRect(0, PH - 60, PW, 60);   // the foot, in the road's shade
      if (v === 0) { g.beginPath(); g.moveTo(260, NODES[0] - 20); g.quadraticCurveTo(240, NODES[0] - 120, 300, NODES[0] - 170); g.strokeStyle = O; g.lineWidth = 28; g.stroke(); g.strokeStyle = STALKD; g.lineWidth = 16; g.stroke(); leaflet(g, 300, NODES[0] - 170, 120, 50, -1.0, LEAFL, 5); leaflet(g, 300, NODES[0] - 170, 100, 40, -2.4, LEAF, 5); }
      if (v === 1) { tendril(g, 330, NODES[1] - 120, 60, 0, 1.7, 9); trifol(g, 220, NODES[0] + 40, 140, -0.9, LEAF, 5); }
      if (v === 2) {   // a caterpillar on its way up (a friendly one: round segments, a smile)
        const x = 300; for (let k = 5; k >= 0; k--) { const y = 980 - k * 52 + Math.sin(k) * 6; circ(g, x + Math.sin(k * 1.3) * 14, y, 34); fs(g, k % 2 ? "#c6e86a" : "#b2dc58", 6); circ(g, x + Math.sin(k * 1.3) * 14 - 16, y + 18, 8); g.fillStyle = "#e8f6a0"; g.fill(); }
        const hy = 980 - 6 * 52; circ(g, x, hy, 40); fs(g, "#d4ee7a", 7);
        for (const s2 of [-1, 1]) { ell(g, x + s2 * 15, hy - 4, 7, 10); g.fillStyle = "#4a3a36"; g.fill(); ell(g, x + s2 * 24, hy + 14, 8, 5); g.fillStyle = "#ffb0c0"; g.fill(); g.beginPath(); g.moveTo(x + s2 * 12, hy - 34); g.lineTo(x + s2 * 22, hy - 60); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); circ(g, x + s2 * 22, hy - 62, 6); fs(g, YEL, 3); }
        g.beginPath(); g.arc(x, hy + 10, 12, 0.3, Math.PI - 0.3); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      }
      if (v === 3) {   // a little snail and a leaf bud
        const x = 260, y = 900; ell(g, x + 10, y + 46, 76, 16); fs(g, "#ecd0a8", 5); circ(g, x + 20, y, 46); fs(g, "#e8a868", 6);
        g.beginPath(); for (let k = 0; k <= 30; k++) { const q = k / 30, a = q * Math.PI * 4, r = 40 * (1 - q * 0.9); g.lineTo(x + 20 + Math.cos(a) * r, y + Math.sin(a) * r); } g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        for (const tx of [-70, -50]) { g.beginPath(); g.moveTo(x - 52, y + 40); g.lineTo(x + tx, y + 6); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); circ(g, x + tx, y + 4, 6); g.fillStyle = "#4a3a36"; g.fill(); }
        g.beginPath(); g.moveTo(420, NODES[0] - 20); g.quadraticCurveTo(440, NODES[0] - 80, 410, NODES[0] - 130); g.quadraticCurveTo(380, NODES[0] - 80, 420, NODES[0] - 20); fs(g, LEAFL, 5);
      }
    }, 0.9);
  }
  function stalkCol() { return bake(PW, 300, (g) => ribs(g, 300), 0.5); }   // the stalk on up, out of the top of the view
  function upRoad() {   // the next turn of the spiral overhead, seen from below on the stalk: the vine road's side, rail posts, leaf tips
    return bake(PW, 250, (g) => {
      g.fillStyle = O; g.fillRect(0, 96, PW, 92); g.fillStyle = "#c3e08e"; g.fillRect(0, 102, PW, 26); g.fillStyle = "#5a9e44"; g.fillRect(0, 128, PW, 54);   // the vine road one turn up: its edge and underside
    }, 0.9);
  }
  function vrailPic() { return bake(300, 200, (g) => { for (const x of [40, 260]) { g.fillStyle = O; g.fillRect(x - 12, 40, 24, 160); g.fillStyle = LEAFD; g.fillRect(x - 7, 44, 14, 156); } g.beginPath(); g.moveTo(40, 70); g.quadraticCurveTo(150, 100, 260, 70); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = LEAF; g.lineWidth = 8; g.stroke(); }, 1); }
  function leafOver(side) {   // a great bean leaf on a long stalk out of the stalk, arching high over the road
    return bake(2000, 900, (g) => {
      if (side < 0) { g.translate(2000, 0); g.scale(-1, 1); }   // (baked the other way round for the left: a still picture, not a flip in play)
      g.beginPath(); g.moveTo(1960, 900); g.bezierCurveTo(1900, 600, 1700, 340, 1200, 300); g.strokeStyle = O; g.lineWidth = 70; g.stroke(); g.strokeStyle = STALKD; g.lineWidth = 48; g.stroke();
      g.beginPath(); g.moveTo(1930, 880); g.bezierCurveTo(1870, 600, 1690, 370, 1220, 330); g.strokeStyle = "rgba(255,255,220,.28)"; g.lineWidth = 12; g.stroke();
      leaflet(g, 1200, 300, 520, 190, Math.PI + 0.3, LEAFD, 10);
      leaflet(g, 1200, 300, 300, 120, -2.55, A.shade(LEAF, -0.04), 10);
      leaflet(g, 1200, 300, 700, 230, Math.PI + 0.02, LEAF, 10);
      tendril(g, 1560, 330, 70, 0, 1.7, 12);
    }, 0.6);
  }
  function podHang() {   // a long bean pod hanging off the stalk, coral flowers at its stem
    return bake(300, 700, (g) => {
      g.beginPath(); g.moveTo(150, 0); g.quadraticCurveTo(170, 60, 150, 110); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = STALKD; g.lineWidth = 10; g.stroke();
      g.beginPath(); g.moveTo(130, 110); g.quadraticCurveTo(200, 360, 150, 680); g.quadraticCurveTo(110, 650, 120, 600); g.quadraticCurveTo(140, 360, 110, 120); g.closePath(); fs(g, "#7cbf5a", 7);
      for (let k = 0; k < 5; k++) { ell(g, 150 + Math.sin(k) * 4, 190 + k * 92, 18, 30); g.fillStyle = "#94d070"; g.fill(); }
      g.beginPath(); g.moveTo(124, 140); g.quadraticCurveTo(150, 360, 130, 600); g.strokeStyle = "rgba(255,255,220,.35)"; g.lineWidth = 7; g.stroke();
      for (const [x, y] of [[100, 90], [200, 80], [210, 130]]) { ell(g, x, y, 22, 18); fs(g, CORAL, 5); ell(g, x, y + 8, 12, 8); g.fillStyle = CORALD; g.fill(); }
    }, 1.1);
  }
  function bud() { return bake(300, 300, (g) => { g.beginPath(); g.moveTo(150, 300); g.quadraticCurveTo(140, 200, 160, 120); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = STALKD; g.lineWidth = 14; g.stroke(); leaflet(g, 160, 150, 105, 44, -1.9, LEAFL, 6); leaflet(g, 160, 150, 100, 40, -0.9, LEAF, 6); tendril(g, 200, 220, 30, 2, 1.6, 6); }, 1.1); }
  function bigLeaf(v) {   // a bean leaf out over the drop (seen a little from above), for leaves all round
    return bake(1000, 700, (g) => {
      if (v) { trifol(g, 500, 690, 420, -1.3, LEAF, 9); tendril(g, 800, 470, 50, 1, 1.7, 9); }
      else { trifol(g, 520, 690, 400, -1.75, LEAFL, 9); tendril(g, 230, 500, 44, 0, 1.6, 9, null, -1); }
    }, 0.9);
  }
  // a cloud bank: puffs outlined only on the outside (all outlines first, then all fills), a flat second tone underneath
  function cloudPic(v, pal) {
    return bake(1100, 540, (g) => {
      const P = v ? [[180, 400, 150], [380, 300, 200], [610, 330, 190], [820, 380, 160], [970, 450, 110], [290, 450, 130], [700, 460, 140], [90, 480, 80]]
        : [[150, 430, 130], [330, 340, 180], [540, 250, 220], [760, 330, 180], [940, 430, 130], [450, 450, 150], [650, 450, 150]];
      const path = (k) => { g.beginPath(); for (const [x, y, r] of P) { const rr2 = r * k; g.moveTo(x + rr2, y); g.arc(x, y, rr2, 0, Math.PI * 2); } };
      g.save(); g.beginPath(); g.rect(0, 0, 1100, 530); g.clip();
      path(1); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.fillStyle = pal[0]; g.fill();
      g.save(); path(1); g.clip(); g.beginPath(); for (const [x, y, r] of P) { g.moveTo(x + r, y + r * 0.45); g.arc(x, y + r * 0.45, r, 0, Math.PI * 2); } g.fillStyle = pal[1]; g.fill();
      g.restore();
      g.restore();
    }, 0.75);
  }
  const CLOUD_W = [CREAM, "#e3ecf6", "#ffffff"], CLOUD_P = ["#fff0dc", "#f6c9b4", "#fffaf3"];
  function curlie() { return bake(400, 620, (g) => { leaflet(g, 200, 600, 140, 50, -2.6, LEAFL, 5); leaflet(g, 200, 600, 140, 50, -0.5, LEAF, 5); g.beginPath(); g.moveTo(200, 600); g.bezierCurveTo(160, 450, 280, 330, 220, 200); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = STALKL; g.lineWidth = 12; g.stroke(); tendril(g, 220, 150, 70, 1.5, 1.8, 12); }, 1.1); }
  function podWallPic() { return bake(300, 200, (g) => { rr(g, 10, 40, 280, 160, 60); fs(g, STALK, 8); }, 1); }

  // ---------- LEG 3 pictures ----------
  function bloomPlant() {   // a blossom's stem and leaves (the head is drawn on it live: a bud that opens as you come)
    return bake(600, 900, (g) => {
      g.beginPath(); g.moveTo(300, 900); g.bezierCurveTo(260, 700, 360, 500, 300, 250); g.strokeStyle = O; g.lineWidth = 40; g.stroke(); g.strokeStyle = STALKD; g.lineWidth = 24; g.stroke();
      g.beginPath(); g.moveTo(290, 880); g.bezierCurveTo(250, 700, 350, 500, 292, 260); g.strokeStyle = "rgba(255,255,220,.3)"; g.lineWidth = 6; g.stroke();
      trifol(g, 290, 640, 220, -0.4, LEAF, 7); trifol(g, 320, 480, 190, Math.PI + 0.5, LEAFL, 7); tendril(g, 200, 760, 40, 0, 1.6, 7, null, -1);
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.55; g.beginPath(); g.moveTo(300, 262); g.quadraticCurveTo(300 + Math.cos(a) * 30, 262 + Math.sin(a) * 30 - 10, 300 + Math.cos(a) * 64, 262 + Math.sin(a) * 50); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = STALK; g.lineWidth = 10; g.stroke(); }
    }, 0.8);
  }
  const BLC = [[CORAL, CORALD, CORALL, YEL], [LILACL, LILAC, "#fffaf3", GOLD]];
  const HEAD = { w: 520, h: 480, cx: 260, cy: 300 };   // the head's picture; its foot (cx, cy + 150) sits on the stem's top (300, 262)
  function bloomHead(v, open) {   // a bean flower: a big notched banner petal behind, two wing petals, the keel (or a closed bud)
    const c = BLC[v];
    return bake(HEAD.w, HEAD.h, (g) => {
      const x = HEAD.cx, y = HEAD.cy;
      if (!open) {
        g.beginPath(); g.moveTo(x, y + 150); g.bezierCurveTo(x - 110, y + 60, x - 60, y - 140, x + 10, y - 190); g.bezierCurveTo(x + 70, y - 120, x + 110, y + 60, x, y + 150); g.closePath(); fs(g, c[0], 9);
        g.beginPath(); g.moveTo(x + 6, y + 140); g.bezierCurveTo(x + 70, y + 40, x + 50, y - 100, x + 10, y - 180); g.strokeStyle = c[1]; g.lineWidth = 12; g.stroke();
        g.beginPath(); g.moveTo(x - 40, y + 70); g.quadraticCurveTo(x - 50, y - 40, x - 10, y - 120); g.strokeStyle = c[2]; g.lineWidth = 12; g.stroke();
        return;
      }
      g.beginPath(); g.moveTo(x, y + 120); g.bezierCurveTo(x - 260, y + 60, x - 280, y - 250, x - 60, y - 280); g.quadraticCurveTo(x, y - 230, x, y - 250); g.quadraticCurveTo(x, y - 230, x + 60, y - 280);
      g.bezierCurveTo(x + 280, y - 250, x + 260, y + 60, x, y + 120); g.closePath(); fs(g, c[0], 10);
      g.beginPath(); g.moveTo(x, y + 100); g.bezierCurveTo(x - 150, y + 40, x - 170, y - 170, x - 50, y - 210); g.strokeStyle = c[2]; g.lineWidth = 16; g.stroke();
      for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, y + 60); g.quadraticCurveTo(x + k * 40, y - 80, x + k * 70, y - 190); g.strokeStyle = c[1]; g.lineWidth = 6; g.stroke(); }
      for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(x, y + 140); g.bezierCurveTo(x + s2 * 190, y + 140, x + s2 * 210, y - 10, x + s2 * 110, y - 40); g.quadraticCurveTo(x + s2 * 40, y + 40, x, y + 140); g.closePath(); fs(g, c[1], 9); }
      g.beginPath(); g.moveTo(x - 46, y + 140); g.bezierCurveTo(x - 60, y + 20, x + 60, y + 20, x + 46, y + 140); g.closePath(); fs(g, c[3], 8);
      g.beginPath(); g.moveTo(x, y + 40); g.quadraticCurveTo(x + 30, y - 10, x + 10, y - 50); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = c[3]; g.lineWidth = 6; g.stroke();
    }, 0.9);
  }
  function coil() {   // THE TENDRIL CURL: one turn of the coiled tendril you drive inside, arching over the road
    return bake(1800, 1600, (g) => {
      const C = 900, B = 1600;
      g.beginPath(); g.moveTo(140, B); g.lineTo(140, 900); g.ellipse(C, 900, 760, 800, 0, Math.PI, 0); g.lineTo(1660, B);
      g.strokeStyle = O; g.lineWidth = 120; g.stroke(); g.strokeStyle = STALK; g.lineWidth = 90; g.stroke();
      g.beginPath(); g.moveTo(120, B); g.lineTo(120, 900); g.ellipse(C, 900, 780, 820, 0, Math.PI, Math.PI * 1.6); g.strokeStyle = STALKL; g.lineWidth = 22; g.stroke();
      g.beginPath(); g.moveTo(1680, B); g.lineTo(1680, 900); g.ellipse(C, 900, 780, 820, 0, 0, -Math.PI * 0.35, true); g.strokeStyle = STALKD; g.lineWidth = 22; g.stroke();
      leaflet(g, 1500, 360, 220, 80, -0.6, LEAFL, 8); tendril(g, 300, 380, 60, 0, 1.6, 10, null, -1);
    }, 0.5);
  }
  function petal(v) {   // a fallen petal lying curled on the leaf's edge
    const c = BLC[v];
    return bake(400, 200, (g) => {
      shadow(g, 200, 192, 170, 7);
      g.beginPath(); g.moveTo(30, 150); g.bezierCurveTo(90, 60, 260, 30, 372, 70); g.bezierCurveTo(390, 110, 340, 170, 250, 176); g.quadraticCurveTo(120, 180, 30, 150); g.closePath(); fs(g, c[0], 7);   // one long petal lying on the leaf, its tip curling up
      g.beginPath(); g.moveTo(50, 150); g.quadraticCurveTo(200, 110, 350, 90); g.strokeStyle = c[1]; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(110, 120); g.bezierCurveTo(170, 80, 250, 62, 320, 62); g.strokeStyle = c[2]; g.lineWidth = 10; g.stroke();
    }, 1.3);
  }
  // THE TOP BLOSSOM: a giant bean blossom facing you, the road running into its heart: petals all round a round
  // opening, gold stamens curling over it, the finish banner across it
  const TB = { w: 2400, h: 1900, cx: 1200, hole: 380, holeTop: 980 };
  function topBloom() {
    return bake(TB.w, TB.h, (g) => {
      const C = TB.cx, B = TB.h, hr = TB.hole, ht = TB.holeTop, cy = ht + hr;   // the opening: a round arch from the road up to holeTop
      const c = BLC[0];
      const petal2 = (a, len, wid, col, lw) => { g.save(); g.translate(C, cy); g.rotate(a); g.beginPath(); g.moveTo(-wid * 0.5, 0); g.bezierCurveTo(-wid * 1.1, -len * 0.5, -wid * 0.7, -len, 0, -len); g.bezierCurveTo(wid * 0.7, -len, wid * 1.1, -len * 0.5, wid * 0.5, 0); g.closePath(); fs(g, col, lw);
        g.beginPath(); g.moveTo(0, -hr * 0.9); g.quadraticCurveTo(wid * 0.15, -len * 0.6, 0, -len * 0.9); g.strokeStyle = c[1]; g.lineWidth = 14; g.stroke();
        g.beginPath(); g.moveTo(-wid * 0.45, -hr); g.bezierCurveTo(-wid * 0.85, -len * 0.5, -wid * 0.55, -len * 0.9, -wid * 0.1, -len * 0.95); g.strokeStyle = c[2]; g.lineWidth = 22; g.stroke(); g.restore(); };
      // the back petals, then the front ones, all round
      for (let k = 0; k < 6; k++) petal2(-Math.PI * 0.75 + k * Math.PI * 0.3, 1000, 560, c[1], 14);
      for (let k = 0; k < 5; k++) petal2(-Math.PI * 0.6 + k * Math.PI * 0.3, 900, 520, c[0], 14);
      // the heart: a gold ring round the opening, the opening itself left clear (the road runs on through it)
      g.beginPath(); g.moveTo(C - hr - 140, B); g.lineTo(C - hr - 140, cy); g.arc(C, cy, hr + 140, Math.PI, 0); g.lineTo(C + hr + 140, B); g.closePath(); fs(g, YEL, 14);
      g.beginPath(); g.moveTo(C - hr - 70, B); g.lineTo(C - hr - 70, cy); g.arc(C, cy, hr + 70, Math.PI, 0); g.lineTo(C + hr + 70, B); g.closePath(); fs(g, GOLD, 10);
      for (let k = 0; k < 14; k++) { const a = Math.PI + (k + 0.5) / 14 * Math.PI, r1 = hr + 80, r2 = hr + 130; g.beginPath(); g.moveTo(C + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.lineTo(C + Math.cos(a) * r2, cy + Math.sin(a) * r2); g.strokeStyle = GOLDD; g.lineWidth = 10; g.stroke(); }
      g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(C - hr, B + 2); g.lineTo(C - hr, cy); g.arc(C, cy, hr, Math.PI, 0); g.lineTo(C + hr, B + 2); g.closePath(); g.fill(); g.restore();
      g.beginPath(); g.moveTo(C - hr, B); g.lineTo(C - hr, cy); g.arc(C, cy, hr, Math.PI, 0); g.lineTo(C + hr, B); g.strokeStyle = O; g.lineWidth = 14; g.stroke();
      // the stamens: gold curls arching out over the opening, round anthers
      for (let k = -3; k <= 3; k++) { const x0 = C + k * 60, y0 = ht + 10, a = -Math.PI / 2 + k * 0.16, L = 230 - Math.abs(k) * 22, ex = x0 + Math.cos(a) * L, ey = y0 + Math.sin(a) * L; g.beginPath(); g.moveTo(x0, y0); g.lineTo(ex, ey); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = YEL; g.lineWidth = 14; g.stroke(); ell(g, ex, ey, 30, 20, a); fs(g, GOLDD, 8); }   // a fan of straight stamens
      // the finish banner across the top of the opening, checks at its ends
      const by = ht + 60; rr(g, C - hr - 30, by, (hr + 30) * 2, 130, 30); fs(g, CREAM, 12);
      for (const ex of [C - hr - 10, C + hr - 90]) for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) if ((r + q) % 2 === 0) { g.fillStyle = O; g.fillRect(ex + q * 50, by + 16 + r * 50, 50, 50); }
      words(g, "Finish", C, by + 68, 440, 100, O);
    }, 0.55);
  }

  // ---------- the skies (one per leg; each a screen-size bake, all three made together) ----------
  let sky = null;
  const SC = () => window.SCENE.parts;
  function bakeSky(W, H, horizon, DPR) {
    const w = Math.max(1000, Math.round(W * 1.3));
    const grad = (stops) => A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR); for (const [p, col] of stops) gr.addColorStop(p, col);
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const bands = (cols, at) => A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => { const hh = (horizon + 40) * DPR; c.fillStyle = cols[0]; c.fillRect(0, 0, (W + 40) * DPR, hh); for (let k = 0; k < at.length; k++) { c.fillStyle = cols[k + 1]; c.fillRect(0, Math.round(hh * at[k]), (W + 40) * DPR, hh); } }, 1);   // a sunset in flat bands
    const tile = (h, fn) => A.bake(w * DPR, h * DPR, (c) => { c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round"; fn(c, h); }, 1);
    // LEG 1: far hills with hedgerows and round trees, a far row of garden (fences, a cottage roof, canes) on the horizon
    const hlh = Math.round(H * 0.16), hills = tile(hlh, (c, h) => { seed = 21;
      const top = (x) => h * (0.56 + 0.14 * Math.sin(x / w * Math.PI * 4) + 0.1 * Math.sin(x / w * Math.PI * 10 + 1));
      c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, top(x)); c.lineTo(w, h); c.closePath(); c.fillStyle = "#b8dca0"; c.fill(); c.strokeStyle = "rgba(122,78,50,.35)"; c.lineWidth = 1.2; c.stroke();
      for (let x = 10; x < w; x += 30 + rnd() * 50) { const y = top(x), r = 5 + rnd() * 5; c.fillStyle = "#8fc282"; c.fillRect(x - 1, y - r, 2, r); c.beginPath(); c.arc(x, y - r, r, 0, Math.PI * 2); c.fillStyle = rnd() < 0.5 ? "#9fcc8a" : "#86bb78"; c.fill(); }
      c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, h * 0.78 + 0.08 * h * Math.sin(x / w * Math.PI * 8 + 2)); c.lineTo(w, h); c.closePath(); c.fillStyle = "#a6d48e"; c.fill(); });
    const frh = Math.round(H * 0.08), farRow = tile(frh, (c, h) => { seed = 33;   // a far garden fence with canes and a cottage roof or two
      c.fillStyle = "#9ccf7e"; c.fillRect(0, h * 0.7, w, h * 0.3);
      for (let x = 4; x < w; x += 9) { c.fillStyle = "#f4ead8"; c.fillRect(x, h * 0.48, 4, h * 0.3); }
      c.fillStyle = "#f4ead8"; c.fillRect(0, h * 0.55, w, 2);
      for (let x = 60; x < w; x += 180 + rnd() * 140) { if (rnd() < 0.4) { c.beginPath(); c.moveTo(x - 22, h * 0.6); c.lineTo(x, h * 0.18); c.lineTo(x + 22, h * 0.6); c.closePath(); c.fillStyle = "#a8744c"; c.fill(); c.fillStyle = "#efe4cc"; c.fillRect(x - 16, h * 0.6, 32, h * 0.2); }
        else { for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x + k * 6 - 6, h * 0.75); c.lineTo(x, h * 0.12); c.strokeStyle = "#cdb27a"; c.lineWidth = 1.5; c.stroke(); } c.beginPath(); c.arc(x, h * 0.42, 6, 0, Math.PI * 2); c.fillStyle = "#86bb78"; c.fill(); } } });
    // LEG 2: the patch far below, four layers from far (small, hazy) to near (rich): grass, veggie beds in rows with
    // their crops, paths, a greenhouse glinting, pumpkins, the blue watering can
    const DOWN_H = [0.12, 0.2, 0.28, 0.36], DOWN_S = [0.12, 0.2, 0.34, 0.55];
    const down = DOWN_H.map((dh, k) => { const th = Math.round(H * dh), s = DOWN_S[k] * H / 400;
      return { h: th, img: tile(th, (c, h) => { seed = 50 + k * 17;
        c.fillStyle = ["#a8d496", "#98cc84", "#8cc678", "#82c06c"][k]; c.fillRect(0, 0, w, h);
        let y = 4 * s;
        while (y < h) { const bh = (34 + rnd() * 18) * s; let x = -rnd() * 40 * s;
          while (x < w) { const bw = (70 + rnd() * 80) * s, kind = rnd();
            if (kind < 0.12) { c.fillStyle = "#efe2c4"; c.fillRect(x, y, bw, bh * 0.4); x += bw + 6 * s; continue; }   // a gravel path
            if (kind < 0.3) { x += bw * 0.8; continue; }   // a stretch of lawn
            const by0 = y + (rnd() - 0.5) * bh * 0.6, bh0 = bh * (0.6 + rnd() * 0.7);
            { const y = by0, bh = bh0;
            c.fillStyle = "#b07a4c"; c.fillRect(x, y, bw, bh);
            const crop = kind < 0.4 ? "#6fbf52" : kind < 0.6 ? "#8fd06a" : kind < 0.7 ? "#5fae4e" : kind < 0.88 ? "#4f9e40" : "#9a6aa8";
            c.fillStyle = crop; c.fillRect(x + 2 * s, y + 2 * s, bw - 4 * s, bh - 4 * s);   // a bed seen from high up: a patch of its crop
            for (let n = 0; n < bw / (14 * s); n++) { c.beginPath(); c.arc(x + (7 + n * 14) * s, y + bh * (0.35 + (n % 2) * 0.3), Math.max(0.8, 2.6 * s), 0, Math.PI * 2); c.fillStyle = "rgba(40,80,30,.35)"; c.fill(); }
            if (kind > 0.6 && kind < 0.7) for (let rx = x + 6 * s; rx < x + bw - 4 * s; rx += 12 * s) { c.beginPath(); c.arc(rx, y + bh / 2, Math.max(1, 3.5 * s), 0, Math.PI * 2); c.fillStyle = "#ff8a2a"; c.fill(); }   // pumpkins
            c.strokeStyle = "#7a4e32"; c.lineWidth = Math.max(0.6, 1.2 * s); c.strokeRect(x, y, bw, bh); }
            x += bw + (6 + rnd() * 8) * s;
          }
          y += bh + (8 + rnd() * 10) * s;
        }
        for (let n = 0; n < 3; n++) { const gx = rnd() * w, gy = rnd() * h * 0.7, gw = 40 * s, gh = 16 * s; c.fillStyle = "#d6eef4"; c.fillRect(gx, gy, gw, gh); c.strokeStyle = "#fffaf3"; c.lineWidth = Math.max(0.6, s * 1.2); for (let q = 1; q < 5; q++) { c.beginPath(); c.moveTo(gx + q * gw / 5, gy); c.lineTo(gx + q * gw / 5, gy + gh); c.stroke(); } c.strokeRect(gx, gy, gw, gh); }
        if (k > 0) for (let n = 0; n < 2; n++) { const cx = rnd() * w, cy = rnd() * h; c.beginPath(); c.arc(cx, cy, 7 * s, 0, Math.PI * 2); c.fillStyle = "#6fc2c8"; c.fill(); }
        if (k < 2) { c.fillStyle = k ? "rgba(214,236,250,.22)" : "rgba(214,236,250,.42)"; c.fillRect(0, 0, w, h); }   // the far fields fade into the air
        for (let n = 0; n < 10; n++) { const tx = rnd() * w, ty = rnd() * h, r = 6 * s; c.beginPath(); c.arc(tx, ty, Math.max(1.2, r), 0, Math.PI * 2); c.fillStyle = "#4f9a40"; c.fill(); c.strokeStyle = "#7a4e32"; c.lineWidth = Math.max(0.5, s); c.stroke(); }   // round bushes
      }) }; });
    // LEG 3: the sea of clouds at sunset, three layers of lumpy tops (far lilac, then pink, then near peach)
    const SEA = [["#e4b8c8", "#d0a0b8", 0.06, 10], ["#f8d2bc", "#ecb6a6", 0.1, 16], ["#fff0dc", "#f6d2bc", 0.16, 26]];
    const sea = SEA.map(([top, under, dh, r], k) => { const th = Math.round(H * dh) + 30;
      return { h: th, img: tile(th, (c, h) => { seed = 80 + k * 9;
        c.beginPath(); c.moveTo(0, h); let x = 0; while (x < w + r) { const rr2 = r * (0.7 + rnd() * 0.6); c.arc(x, h * 0.45 + rnd() * h * 0.15, rr2, Math.PI, 0); x += rr2 * 1.4; } c.lineTo(w + r, h); c.closePath();
        c.fillStyle = top; c.fill(); c.strokeStyle = "rgba(122,78,50,.35)"; c.lineWidth = 1.2; c.stroke();
        c.fillStyle = under; c.fillRect(0, h * 0.78, w, h * 0.22);
      }) }; });
    // far stalk tops poking up out of the cloud sea, each with a blossom
    const ft = A.bake(120 * DPR, 260 * DPR, (c) => { c.scale(DPR, DPR); c.lineJoin = "round";
      c.fillStyle = "#5fa24c"; c.fillRect(48, 70, 24, 190); c.strokeStyle = O; c.lineWidth = 2; c.strokeRect(48, 70, 24, 190);
      for (const [x, y, a] of [[60, 150, -0.6], [60, 200, Math.PI + 0.6], [60, 110, Math.PI + 0.4]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(28, 0, 28, 11, 0, 0, Math.PI * 2); c.fillStyle = "#7cbf5a"; c.fill(); c.stroke(); c.restore(); }
      c.beginPath(); c.arc(60, 56, 26, 0, Math.PI * 2); c.fillStyle = CORAL; c.fill(); c.stroke(); c.beginPath(); c.arc(60, 64, 11, 0, Math.PI * 2); c.fillStyle = YEL; c.fill(); }, 1);
    const hh = Math.round(H * 0.16), haze = (col) => A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.5, `rgba(${col},.55)`); gr.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR); }, 1);
    const sunset = A.bake(200 * DPR, 200 * DPR, (c) => { c.scale(DPR, DPR); c.beginPath(); c.arc(100, 100, 70, 0, Math.PI * 2); c.fillStyle = "#ffcf6a"; c.fill(); c.strokeStyle = O; c.lineWidth = 2.5; c.stroke(); }, 1);
    const pinkCloud = A.bake(240 * DPR, 98 * DPR, (c) => { c.scale(DPR, DPR); c.drawImage(SC().cloudArt(0, 1), 0, 0, 240, 98); c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(255,170,160,.45)"; c.fillRect(0, 0, 240, 98); }, 1);
    sky = { key: W + "x" + H + "x" + DPR, w, hlh, hills, frh, farRow, down, sea, ft, hh,
      grad: [grad([[0, "#9fd4f4"], [0.6, "#cdeaf2"], [1, "#fbe8c8"]]), grad([[0, "#4fb0ec"], [0.6, "#9fdcf2"], [1, "#e6f6ee"]]), bands(["#7a62aa", "#d4849c", "#ffc08a"], [0.45, 0.78])],
      haze: [haze("255,244,222"), haze("226,244,252"), haze("255,206,180")],
      sun: A.bake(Math.round(H * 0.34 * DPR), Math.round(H * 0.34 * DPR), (c) => { const r = H * 0.17 * DPR; c.beginPath(); c.arc(r, r, r * 0.62, 0, Math.PI * 2); c.fillStyle = "#ffd75e"; c.fill(); c.strokeStyle = O; c.lineWidth = 2.5 * DPR; c.stroke(); c.beginPath(); c.arc(r * 0.86, r * 0.84, r * 0.2, 0, Math.PI * 2); c.fillStyle = "#ffe89a"; c.fill(); }, 1), sunset, pinkCloud,   // a flat sun disc (no halo)
      clouds: [0, 1].map((k) => { const cw = W * [0.14, 0.2][k]; return { img: SC().cloudArt(k, cw * DPR / 240), w: cw }; }),
      mix: A.bake(W * DPR, H * DPR, () => {}, 1) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function strip(g, img, w, h, off, y, W) { for (let k = -1; k <= 1; k++) { const ox = off + k * w; if (ox > W || ox + w < 0) continue; g.drawImage(img, ox, y, w, h); } }
  // the stalk landmarks: a speed-limited glide toward where they stand (they never jump across the sky)
  const LM = { x: null, h: 0, t: 0 };
  let skyK = 0, alt = 0, rollA = 0, zone = "start", camI = 0, legNow = 0;
  const RM = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function rollFor(z) { return RM || !TR || !TR.rollAt ? 0 : TR.rollAt(z); }
  function landmark(g, W, H, horizon, t, skyX, DPR) {
    const st = TR.stretch, i = camI, N = TR.N;
    let target = null, h = 0, slide = 0;
    if (i < st.stalk + 60) {   // LEG 1: the beanstalk ahead, rising out of the patch into the clouds; it grows as you come
      const dA = Math.max(0, st.stalk + 25 - i), near = clamp(1 - dA / 1500, 0, 1);
      h = horizon * (1.5 + 3.2 * near * near * near);
      const farX = mod(W * 0.58 - skyX * 0.03, W * 1.6) - W * 0.3;
      const s = TR.segs[(i + Math.min(dA, 200)) % N], road = s.p1.camera.z > 1 ? clamp(s.p1.screen.x, -W * 0.6, W * 1.6) : W * 0.5;
      const pull = s.p1.camera.z > 1 ? 1 : 0; target = lerp(farX, road + W * 0.04, pull);
      slide = clamp((i - (st.stalk + 24)) / 26, 0, 1);   // past the root arch: it slides off to the right (you're at its foot now)
    } else if (i >= st.leaf1 - 30 && i < st.spiral2 + 20) {   // LEG 2: the twin stalk across the gap, ahead and a little left
      const dA = Math.max(0, st.spiral2 - i), near = clamp(1 - dA / 200, 0, 1);
      h = H * (2.2 + 2.4 * near);
      const s = TR.segs[(i + Math.min(dA + 30, 200)) % N], road = s.p1.camera.z > 1 ? clamp(s.p1.screen.x, -W * 0.6, W * 1.6) : W * 0.5;
      target = road - W * (0.12 + 0.25 * near);
      slide = -clamp((i - (st.spiral2 - 6)) / 24, 0, 1);
    }
    if (target == null) { LM.x = null; return; }
    const dt = clamp(t - LM.t, 0, 0.2); LM.t = t;
    if (LM.x == null || dt === 0) { LM.x = target; LM.h = h; }
    else { const lim = W * 0.35 * dt; LM.x += clamp((target - LM.x) * Math.min(1, dt * 2.5), -lim, lim); LM.h += (h - LM.h) * Math.min(1, dt * 3); }
    const hgt = LM.h, wid = hgt * SMK.w / SMK.h, x0 = LM.x - wid / 2 + slide * W * 1.4;
    const base = i < st.stalk + 60 ? horizon + hgt * 0.03 : H * 1.25;   // the twin stalk's foot is far down in the patch below
    if (x0 > W || x0 + wid < 0) return;
    g.drawImage(A.pick(SPR.stalkmark, wid * DPR * 1.2), px(x0, DPR), px(base - hgt, DPR), wid, hgt);
  }
  // one leg's whole sky (into g), out to (x0, yT, x1, yB) when the world is rolling
  function legSky(g, L, W, H, horizon, skyX, t, DPR, x0, yT, x1, yB) {
    const big = x0 < -1;
    if (big) { g.fillStyle = L === 2 ? "#6c5aa6" : L === 1 ? "#4fb0ec" : "#9fd4f4"; g.fillRect(x0, yT, x1 - x0, horizon - yT); g.drawImage(sky.grad[L], x0, -20, x1 - x0, horizon + 40); }
    else g.drawImage(sky.grad[L], 0, 0, sky.grad[L].width, (horizon + 40) * DPR, -20, -20, W + 40, horizon + 40);
    if (L === 0) {   // MORNING over the veggie patch
      const sr = H * 0.17, sunX = mod(W * 0.2 - skyX * 0.05, W * 1.6) - W * 0.3;
      g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.3 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
      for (let k = 0; k < 3; k++) { const cl = sky.clouds[k % 2], x = mod(k * W * 0.57 + 60 - skyX * 0.05 + t * 4, W + cl.w * 2) - cl.w; g.drawImage(cl.img, px(x, DPR), px(horizon * (0.08 + k * 0.12), DPR), cl.img.width / DPR, cl.img.height / DPR); }
      strip(g, sky.hills, sky.w, sky.hlh, px(mod(-skyX * 0.04, sky.w), DPR), horizon - sky.hlh + 2, W);
      strip(g, sky.farRow, sky.w, sky.frh, px(mod(-skyX * 0.09, sky.w), DPR), horizon - sky.frh + 2, W);
      g.fillStyle = "#8ccc5e"; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
      if (TR) landmark(g, W, H, horizon, t, skyX, DPR);
      return;
    }
    if (L === 1) {   // MIDDAY up the stalk: the patch far below you, shrinking as you climb
      const sr = H * 0.15, sunX = mod(W * 0.5 - skyX * 0.05, W * 1.6) - W * 0.3;
      g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.12 - sr, DPR), sky.sun.width / DPR * 0.9, sky.sun.height / DPR * 0.9);
      for (let k = 0; k < 3; k++) { const cl = sky.clouds[k % 2], x = mod(k * W * 0.53 + 120 - skyX * 0.05 + t * 5, W + cl.w * 2) - cl.w; g.drawImage(cl.img, px(x, DPR), px(horizon * (0.06 + k * 0.1) + alt * horizon * 0.35, DPR), cl.img.width / DPR, cl.img.height / DPR); }
      const hA = clamp(1 - alt * 12, 0, 1); if (hA > 0.01) { g.globalAlpha = hA; strip(g, sky.hills, sky.w, sky.hlh, px(mod(-skyX * 0.03, sky.w), DPR), horizon - sky.hlh * (1 - alt * 2) + 2, W); g.globalAlpha = 1; }
      g.fillStyle = "#a8d496"; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
      const e = Math.min(1, Math.pow(alt, 0.6) * 1.15), END = [0.0, 0.07, 0.2, 0.4], SPX = [0.04, 0.08, 0.15, 0.26];
      for (let k = 0; k < 4; k++) {
        const L2 = sky.down[k], y = px(horizon + lerp(-H * 0.02 * (k + 1), H * END[k], e), DPR);
        if (y > H) continue;
        strip(g, L2.img, sky.w, L2.h, px(mod(-skyX * SPX[k], sky.w), DPR), y, W);
        if (k === 1 && alt > 0.2) {   // little clouds drifting BELOW you (you're that high up)
          g.globalAlpha = clamp((alt - 0.2) * 2.2, 0, 0.95);
          for (let n = 0; n < 4; n++) { const cl = sky.clouds[n % 2], cw = cl.w * (0.6 + n * 0.14), chh = cw * cl.img.height / cl.img.width, x = mod(n * W * 0.41 + 90 - skyX * (0.1 + n * 0.03) + t * 5, W + cw * 2) - cw;
            g.drawImage(cl.img, px(x, DPR), px(horizon + H * (0.04 + n * 0.06), DPR), cw, chh); }
          g.globalAlpha = 1;
        }
      }
      g.fillStyle = "#dcefff"; g.globalAlpha = 0.05 + alt * 0.15; g.fillRect(-20, horizon, W + 40, H - horizon + 20);   // the air between you and the patch: the higher, the bluer
      g.globalAlpha = 0.35; g.drawImage(sky.haze[1], -20, horizon - sky.hh * 0.6, W + 40, sky.hh * 1.4); g.globalAlpha = 1;
      if (TR) landmark(g, W, H, horizon, t, skyX, DPR);
      return;
    }
    // SUNSET above the clouds: the first stars, the sun sinking into the cloud sea, far stalk tops, the sea of clouds
    for (let k = 0; k < 14; k++) { const sx = mod(k * 97.3 - skyX * 0.02, W + 40) - 20, sy = horizon * (0.04 + (k * 37 % 30) / 100), tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + k)), r = H * 0.006 * (0.6 + (k % 3) * 0.3);
      g.globalAlpha = tw * 0.8; g.fillStyle = "#fff6d8"; g.beginPath(); g.moveTo(sx, sy - r * 2); g.lineTo(sx + r * 0.5, sy - r * 0.5); g.lineTo(sx + r * 2, sy); g.lineTo(sx + r * 0.5, sy + r * 0.5); g.lineTo(sx, sy + r * 2); g.lineTo(sx - r * 0.5, sy + r * 0.5); g.lineTo(sx - r * 2, sy); g.lineTo(sx - r * 0.5, sy - r * 0.5); g.closePath(); g.fill(); }
    g.globalAlpha = 1;
    const sr = H * 0.24, sunX = mod(W * 0.66 - skyX * 0.04, W * 1.6) - W * 0.3;
    g.drawImage(sky.sunset, px(sunX - sr, DPR), px(horizon - sr * 0.55, DPR), sr * 2, sr * 2);
    for (let k = 0; k < 3; k++) { const cw = W * (0.16 + k * 0.04), x = mod(k * W * 0.47 + 200 - skyX * 0.05 + t * 3, W + cw * 2) - cw; g.drawImage(sky.pinkCloud, px(x, DPR), px(horizon * (0.18 + k * 0.13), DPR), cw, cw * 98 / 240); }
    for (let k = 0; k < 7; k++) { const sc = 0.25 + (k * 37 % 5) * 0.12, fw = H * 0.12 * sc * 2.2, fh = fw * 260 / 120, x = mod(k * W * 0.29 + 80 - skyX * (0.05 + k * 0.012) - camI * W * 0.002 * (k % 3 + 1), W * 1.8) - W * 0.4; g.drawImage(sky.ft, px(x, DPR), px(horizon - fh * 0.82, DPR), fw, fh); }
    const sx0 = big ? x0 : -20, sw = big ? x1 - x0 : W + 40;
    g.fillStyle = "#f6d2bc"; g.fillRect(sx0, horizon, sw, (big ? yB : H + 20) - horizon);
    const Ls = sky.sea, OFF = [0.03, 0.07, 0.14], Y = [0, 0.06, 0.15];
    for (let k = 0; k < 3; k++) { const L2 = Ls[k], y = horizon - L2.h * 0.4 + H * Y[k], off = mod(-skyX * OFF[k] + t * (2 + k * 2), sky.w);
      for (let q = big ? Math.floor((x0 - off) / sky.w) : -1; q <= (big ? Math.ceil((x1 - off) / sky.w) : 1); q++) { const ox = off + q * sky.w; if (ox > (big ? x1 : W) || ox + sky.w < (big ? x0 : 0)) continue; g.drawImage(L2.img, px(ox, DPR), px(y, DPR), sky.w, L2.h); } }
    g.globalAlpha = 0.6; g.drawImage(sky.haze[2], big ? x0 : -20, horizon - sky.hh * 0.5, big ? x1 - x0 : W + 40, sky.hh * 1.2); g.globalAlpha = 1;
  }
  let now = 0;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const R = window.__racer, me = R && R.player && R.player();
    if (me && TR) { const s = TR.at(me.z); camI = s.i; zone = s.zone; legNow = s.leg; const d = s.sky - skyK; skyK = Math.abs(d) > 0.6 ? s.sky : skyK + d * 0.08; alt += (s.alt - alt) * 0.06; rollA = rollFor(me.z); }
    else { camI = 0; rollA = 0; }
    const a = Math.floor(skyK + 1e-6), f = skyK - a;
    const rolling = Math.abs(Math.sin(rollA / 2)) > 0.0005;
    if (rolling) {   // THE TENDRIL CURL: only the sky rolls (once round the far end of the road); its edges reach past every corner
      const vx = W / 2, vy = horizon, big = Math.hypot(Math.max(vx, W - vx), Math.max(vy, H - vy)) + 8;
      g.save(); g.translate(vx, vy); g.rotate(rollA); g.translate(-vx, -vy);
      legSky(g, 2, W, H, horizon, skyX, t, DPR, vx - big, vy - big, vx + big, vy + big);
      g.restore();
      return;
    }
    legSky(g, a, W, H, horizon, skyX, t, DPR, 0, 0, W, H);
    if (f > 0.002 && a < 2) {   // across a gate: the next sky blended in softly (drawn whole, then laid over)
      const mc = sky.mix, m = mc.getContext("2d");
      m.setTransform(DPR, 0, 0, DPR, 0, 0); m.clearRect(0, 0, W, H);
      legSky(m, a + 1, W, H, horizon, skyX, t, DPR, 0, 0, W, H);
      g.globalAlpha = f; g.drawImage(mc, 0, 0, W, H); g.globalAlpha = 1;
    }
  }
  function drawHaze(g, W, H, horizon) {
    if (!sky) return;
    const L = Math.round(skyK) | 0; g.globalAlpha = L === 1 ? 0.35 : 0.55; g.drawImage(sky.haze[clamp(L, 0, 2)], -20, horizon - H * 0.06, W + 40, sky.hh); g.globalAlpha = 1;
  }

  // ---------- the road ----------
  const GRASS = ["#8ccc5e", "#84c457"], SOILB = ["#b07a4c", "#a87348"], KERB = ["#e8805a", "#fffaf3"], VERGE = "#6fb54f", PAINT = "#fffaf3",
    ROAD = ["#dcc59a", "#d5bd91"], VROAD = ["#dcedb4", "#d4e8aa"], LROAD = ["#e2efb4", "#d9e9a8"], LMARG = ["#8ccf62", "#84c85c"], PODIN = ["#e6f3c4", "#dceeb6"], TILE = ["#c99363", "#bd8759"];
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
  function quad(g, x1, y1, w1, x2, y2, w2, pa, pb, ua, ub, col) {
    const ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb), xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb);
    poly(g, xa + ua * wa, ya, xa + ub * wa, ya, xb + ub * wb, yb, xb + ua * wb, yb, col);
  }
  const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  // the patch's ground: grass with clover patches, a soil bed by the road with its furrows and sprouts
  function patchGround(g, s, x1, y1, w1, x2, y2, w2, W) {
    const i = s.i, dy = y1 - y2, k5 = Math.floor(i / 5) % 2;
    g.fillStyle = s.zone === "pots" ? TILE[Math.floor(i / 3) % 2] : GRASS[k5]; g.fillRect(0, y2, W, y1 - y2);
    if (s.zone === "pots") return;
    if (dy > 1.1) for (const sd of [-1, 1]) { const row = Math.floor(i / 4), u = 3 + hsh(row * 3.1 + sd) * 4, wd = 0.6 + hsh(row * 7.7 + sd) * 1.4; if (hsh(row * 1.3 + sd) < 0.5) quad(g, x1, y1, w1, x2, y2, w2, 0, 1, sd < 0 ? -u - wd : u, sd < 0 ? -u : u + wd, "#9cd46c"); }
    pair(g, x1, y1, w1, x2, y2, w2, 1.22, 2.7, SOILB[Math.floor(i / 3) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.2, 1.26, WALNUT);
    if (dy > 0.8) { pair(g, x1, y1, w1, x2, y2, w2, 1.6, 1.66, SOILD); pair(g, x1, y1, w1, x2, y2, w2, 2.05, 2.11, SOILD); pair(g, x1, y1, w1, x2, y2, w2, 2.5, 2.56, SOILD); }
    if (dy > 2 && i % 2 === 0) { g.fillStyle = "#7cc65a"; g.beginPath(); for (let k = 0; k < 6; k++) { const sd = k % 2 ? 1 : -1, u = sd * [1.42, 1.85, 2.3][k % 3] + sd * 0.02, xx = lerp(x1, x2, 0.4) + u * lerp(w1, w2, 0.4), yy = lerp(y1, y2, 0.4), r = Math.max(0.8, w1 * 0.02); if (xx < -5 || xx > W + 5) continue; g.moveTo(xx + r, yy); g.ellipse(xx, yy, r, r * 0.6, 0, 0, Math.PI * 2); } g.fill(); }
  }
  function leafDeck(g, s, x1, y1, w1, x2, y2, w2, M, o) {   // a broad leaf for a road: margins out to M, a midrib, veins running out to the edge
    const i = s.i;
    pair(g, x1, y1, w1, x2, y2, w2, M, M + 0.07, "#4f9a40");
    pair(g, x1, y1, w1, x2, y2, w2, M, M + o, O);
    pair(g, x1, y1, w1, x2, y2, w2, 1, M, LMARG[Math.floor(i / 4) % 2]);
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, LROAD[Math.floor(i / 3) % 2]);
    const v = i % 10; if (v < 6) { const u = 1.05 + v / 6 * (M - 1.1); pair(g, x1, y1, w1, x2, y2, w2, u, u + 0.06, "#b4e290"); }   // the leaf's veins, out in its green margin
    poly(g, x1 - w1 * 0.05, y1, x1 + w1 * 0.05, y1, x2 + w2 * 0.05, y2, x2 - w2 * 0.05, y2, "#9fd479");   // its midrib down the middle
    pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.03, "#5aa646");
  }
  function vineRoad(g, s, x1, y1, w1, x2, y2, w2, W, o) {   // the vine road round the stalk (and the tendrils): rounded green edges, pale vein marks
    const i = s.i;
    pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.17, "#3f7a32");
    pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.1, STALKD);
    pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.1 + o, O);
    pair(g, x1, y1, w1, x2, y2, w2, 1.02, 1.05, STALKL);
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, VROAD[Math.floor(i / 3) % 2]);
    if (i % 8 < 2) pair(g, x1, y1, w1, x2, y2, w2, 0.2 + (i % 8) * 0.25, 0.32 + (i % 8) * 0.25, "rgba(232,248,200,.6)");
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, "#effada");
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "#effada");
  }
  let seg0 = -1;
  function segment(g, s, p1, p2, W, START) {
    if (seg0 < 0 && TR) seg0 = TR.stretch.leaf2;
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    const fin = TR && (i === TR.FINISH || i === TR.FINISH + 1);
    if (s.gap) return;   // nothing there but air (you hop it): the patch far below shows through
    if (s.leg === 0 || z === "stalk") {   // THE VEGGIE PATCH
      patchGround(g, s, x1, y1, w1, x2, y2, w2, W);
      pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, VERGE);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, "#9a6e50");
      const startLine = i === START || i === START + 1;
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
      if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
      if (i % 9 < 3) poly(g, x1 - w1 * 0.5, y1, x1 + w1 * 0.05, y1, x2 + w2 * 0.05, y2, x2 - w2 * 0.5, y2, "rgba(255,248,225,.22)");
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
      window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (s.pod) {   // THE POD BRIDGE: the pale inside of an open bean pod, its rims (the walls rise from them), a seam down the middle
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.36, "#cbe6a0");
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.04, "#b9dc8c");
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PODIN[Math.floor(i / 3) % 2]);
      if (i % 4 < 2) poly(g, x1 - w1 * 0.02, y1, x1 + w1 * 0.02, y1, x2 + w2 * 0.02, y2, x2 - w2 * 0.02, y2, "#b9dc8c");
      pair(g, x1, y1, w1, x2, y2, w2, 0.55, 0.6, "rgba(190,224,150,.5)");
      return;
    }
    if (z === "leaf1" || z === "leaf2") {
      leafDeck(g, s, x1, y1, w1, x2, y2, w2, 1.6, o);
      const lip = TR ? TR.LIP : -9, e1 = z === "leaf1" && i >= lip - 1 && i <= lip, e2 = z === "leaf2" && seg0 === i;
      if (e1 || e2) { const yy = e1 ? y2 : y1, ww2 = e1 ? w2 : w1, xx = e1 ? x2 : x1, t2 = Math.max(2, Math.abs(y1 - y2) * 0.9);   // the leaf's edge, its underside showing over the drop
        g.fillStyle = O; g.fillRect(xx - ww2 * 1.62, yy - (e1 ? 0 : t2), ww2 * 3.24, t2 + 1); g.fillStyle = "#4f9a40"; g.fillRect(xx - ww2 * 1.6, yy - (e1 ? 0 : t2) + 1, ww2 * 3.2, Math.max(1, t2 - 2)); }
      return; }
    if (s.leg === 2 && z !== "curl" && z !== "roll" && z !== "rollEnd") {   // BLOSSOM TOP: broad leaves all the way
      leafDeck(g, s, x1, y1, w1, x2, y2, w2, 1.75, o);
      if (fin) { poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PAINT); window.SCENE.checker(g, i - TR.FINISH, x1, y1, w1, x2, y2, w2); }
      return;
    }
    // up the stalk: on the patch for the first few pieces, then nothing but air outside; the stalk's dark foot inside
    if (s.alt < 0.02 && s.leg === 1) { g.fillStyle = GRASS[Math.floor(i / 5) % 2]; g.fillRect(0, y2, W, y1 - y2); }
    if (s.side) { const sd = s.side; if (sd > 0) poly(g, x1 + w1 * 1.12, y1, W + 20, y1, W + 20, y2, x2 + w2 * 1.12, y2, "#4a8a3c"); else poly(g, -20, y1, x1 - w1 * 1.12, y1, x2 - w2 * 1.12, y2, -20, y2, "#4a8a3c"); }
    vineRoad(g, s, x1, y1, w1, x2, y2, w2, W, o);
  }

  // ---------- by the road ----------
  let SPR = null, TR = null, GLOWF = null, PUFF = null, PETP = null, DROP = null;
  const FENCES = { vrail: { kinds: ["vrail"], W: 1150, h: 300, pw: 64, post: LEAFD, cap: "round", capC: LEAFL, every: 3, rails: [[250, 44, LEAF, 46], [130, 34, "#6fb850", 26]] } };
  const PODW = { kinds: ["podwall"], W: 1150, h: 400, d: 220, style: "hedge", face: "#6fbf52", top: "#b8e48e", dark: STALKD, gap: 14,
    tex(g, st, sp, P, u1, u2, h1, face, dark) {   // the beans bulging through the shell (one every three pieces), a light line along the top
      let a = P(0, 340), b = P(1 + st._e, 340), c = P(1 + st._e, 372), d = P(0, 372); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fillStyle = "#9ad874"; g.fill();
      if (sp._seg % 3 === 0 && h1 > 10) { a = P(0.5, 200); const r = 120 * u1; g.beginPath(); g.ellipse(a[0], a[1], r * 1.2, r, 0, 0, Math.PI * 2); g.fillStyle = "#86c95e"; g.fill(); g.beginPath(); g.ellipse(a[0] - r * 0.3, a[1] - r * 0.3, r * 0.4, r * 0.25, 0, 0, Math.PI * 2); g.fillStyle = "#a8de7e"; g.fill(); }
      a = P(0, 60); b = P(1 + st._e, 60); c = P(1 + st._e, 110); d = P(0, 110); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fillStyle = dark; g.fill(); } };
  const STALKW = [{ kinds: ["stalk0", "stalk1", "stalk2", "stalk3"], W: 2400, gap: 7, inset: 0, crop: [0.0, 1.0], up: () => SPR.stalkcol }];
  const UP_H = 0.42, TURN = 0.95;   // the next turn of the spiral, overhead on the stalk (in panel widths up)
  const FADE = { peaarch: 1, glass: 1, rootarch: 1, coil: 1, leafover: 1 };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    if (FENCES[k]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[k]);
    if (k === "podwall") { if (window.SCENE.kit.wall(g, sp, sx, sy, ww, clip, PODW) !== false) return true; draw(SP.podwall, sx, sy, ww, clip); return true; }
    if (k.length === 6 && k.startsWith("stalk")) {
      if (ww < 3) return true;
      if (window.SCENE.kit.picWalls(g, sp, sx, sy, ww, clip, SP, DPR, STALKW)) {
        const by = sy + ww * 0.02;
        if (sp.up && !sp._mid) for (let n = 0; n < 1; n++) {   // the turns of the spiral above you, one over another, up and up
          if (sp.climb > 0.86 - n * 0.16) break;
          const uy = by - ww * (UP_H + n * TURN); if (uy < -ww * 0.1) break;
          draw(SP.uproad, sx, uy, ww, clip);
        }

      }
      return true;
    }
    if (FADE[k]) {   // the big things you drive under ease away just as they'd sweep past the camera (no popping)
      const Wv = g.canvas.width / DPR, f = clamp((Wv * 3.4 - ww) / (Wv * 1.2), 0, 1);
      if (f <= 0.01) return true;
      g.globalAlpha = f;
      draw(k === "leafover" ? (sp.side > 0 ? SP.leafoverR : SP.leafoverL) : SP[k], sx, sy, ww, clip);
      g.globalAlpha = 1;
      return true;
    }
    if (k === "topbloom") {   // eases in out of the haze, then grows; you finish in its heart
      const f = window.SCENE.kit.fade(sp); if (f <= 0.01) return true;
      const Wv = g.canvas.width / DPR, f2 = f * clamp((Wv * 3 - ww) / (Wv * 1.2), 0, 1); if (f2 <= 0.01) return true;
      g.globalAlpha = f2; draw(SP.topbloom, sx, sy, ww, clip); g.globalAlpha = 1; return true;
    }
    if (k === "gantry") return false;
    if (k === "can") {   // the watering can, its spout over the road: drops falling from the rose, a rainbow in the spray
      draw(SP.can, sx, sy, ww, clip);
      const u = ww / 2000, rx = sx - ww / 2 + SPOUT[0] * u, ry = sy - 1100 * u + SPOUT[1] * u, fall = sy - ry;
      if (ww < 30 || fall < 4) return true;
      const cl = clip != null && clip < sy + 2; if (cl) { g.save(); g.beginPath(); g.rect(-4000, -9000, 12000, clip + 9000); g.clip(); }
      // the rainbow: flat bands in an arc under the spout, a little see-through like a real one in spray
      const RB = RAINBOW, rcx = rx + 140 * u, rcy = sy, rr0 = fall * 0.78;
      const bw2 = Math.max(1, fall * 0.045); g.beginPath(); g.arc(rcx, rcy, rr0 - (RB.length - 1) * bw2 / 2, Math.PI, Math.PI * 2); g.strokeStyle = O; g.lineWidth = bw2 * RB.length + 3; g.stroke();
      for (let n = 0; n < RB.length; n++) { g.beginPath(); g.arc(rcx, rcy, rr0 - n * bw2, Math.PI, Math.PI * 2); g.strokeStyle = RB[n]; g.lineWidth = bw2 + 0.5; g.stroke(); }
      if (!RM) for (let n = 0; n < 26; n++) {   // the drops: a spray fanning out and falling
        const q = mod(t * 0.9 + n * 0.0385, 1), spread = (hsh(n * 3.7) - 0.5) * 0.9, dx = (spread * 380 + 60 * q) * u, x = rx + dx * q * 2.2 - q * 40 * u, y = ry + q * q * fall;
        const dr = Math.max(1.2, 14 * u);
        g.drawImage(DROP, x - dr, y - dr * 1.4, dr * 2, dr * 2.8);
      }
      if (cl) g.restore();
      return true;
    }
    if (k === "podhang" || k === "bud") { if (sy - ww * 2.4 < clip) draw(SP[k], sx, sy - ww * (k === "bud" ? 1.6 : 1.25), ww, clip); return true; }   // up on the stalk
    if (k === "leaf0" || k === "leaf1" || k.startsWith("cloud") || k.startsWith("pcloud")) {   // out over the drop: sunk below the road's level, peeking up
      const c2 = clip == null ? sy : Math.min(clip, sy), m = SP[k];
      if (sp.low) { draw(m, sx, sy + ww * 0.28, ww, c2); return true; }
      const bob = k[0] === "l" ? 0 : Math.sin(t * 0.6 + sp.x) * ww * 0.01;
      draw(m, sx, sy + ww * (k[0] === "l" ? 0.2 : 0.16) + bob, ww, c2);
      return true;
    }
    if (k === "bloom") {   // a blossom on its stem, rising from below; its bud opens as you come (a quick bloom, no fade)
      const c2 = clip == null ? sy : Math.min(clip, sy), m = SP.bloomplant, im = m[0], h = ww * im.height / im.width, by = sy + ww * 0.3;
      if (by - h > c2) return true;
      draw(m, sx, by, ww, c2);
      const Wv = g.canvas.width / DPR, e = clamp((ww - Wv * 0.04) / (Wv * 0.12), 0, 1), sw = Math.sin(t * 1.4 + sp.ph) * 0.05;
      const hx = sx - ww / 2 + 300 / 600 * ww, hy = by - h + 262 / 900 * h, hw = ww * HEAD.w / 600;
      if (hy - hw > c2) return true;
      g.save(); if (c2 != null) { g.beginPath(); g.rect(-4000, -9000, 12000, c2 + 9000); g.clip(); }
      g.translate(hx, hy); g.rotate(sw);
      const s0 = e < 0.5 ? 1 : 1 - (e - 0.5) * 2, s1 = e < 0.35 ? 0 : 1 - Math.pow(1 - (e - 0.35) / 0.65, 3) * 1.0;
      const foot = (HEAD.cy + 150) / HEAD.h;
      if (s0 > 0.02) { const b = A.pick(SP["bud" + sp.v], hw * DPR), bw = hw * s0, bh = bw * HEAD.h / HEAD.w; g.drawImage(b, -bw * HEAD.cx / HEAD.w, -bh * foot, bw, bh); }
      if (s1 > 0.02) { const b = A.pick(SP["head" + sp.v], hw * DPR), bw = hw * (0.35 + 0.65 * s1), bh = bw * HEAD.h / HEAD.w; g.drawImage(b, -bw * HEAD.cx / HEAD.w, -bh * foot, bw, bh); }
      g.restore();
      return true;
    }
    if (k === "curlie" || k === "canes" || k === "peavine" || k === "carrot0" || k === "carrot1") { window.SCENE.kit.sway(g, SP[k], sx, sy, ww, clip, t, sp.x * 3 + (sp.ph || 0), k[0] === "c" && k[1] === "a" && k[2] === "r" ? 0.05 : 0.035, draw); return true; }
    return false;
  }
  const RAINBOW = ["#ff8a80", "#ffb26a", "#ffe07a", "#9fdc7a", "#7cc8f0", "#a99af0"];
  function obstacle() {}

  // ---------- atmosphere over the view ----------
  let fxSeed = 13; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const flies = [], motes = [], drift = [], wisps = [];
  let last = 0;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, hz = o.horizon, L = legNow;
    const climbing = zone === "spiral1" || zone === "spiral2" || zone === "tendril" || zone === "clouds", rise = climbing ? o.speed * H * 0.25 : 0;
    if (o.live) {
      // leaves (leg 2) and petals (leg 3) drifting down, motes of pollen up (the patch), fireflies at dusk
      const wantD = L === 0 ? 0 : L === 1 ? 6 : zone === "petals" ? 12 : 7;
      while (drift.length < wantD) drift.push({ x: rand() * W, y: -rand() * H, vy: 22 + rand() * 26, rot: rand() * 6, vr: (rand() - 0.5) * 2.4, ph: rand() * 6, s: H * (0.026 + rand() * 0.016), k: drift.length % 3 });
      if (drift.length > wantD) drift.length = wantD;
      for (const p of drift) { p.ph += dt * 1.5; p.rot += p.vr * dt; p.x += (Math.sin(p.ph) * 34 - o.curve * o.speed * 90) * dt; p.y += (p.vy * (1 + o.speed * 0.5) + rise * 0.5) * dt; if (p.y > H + 20 || p.x < -40 || p.x > W + 40) { p.y = -20; p.x = rand() * W * 1.2 - W * 0.1; } }
      const wantF = L < 2 ? 0 : zone === "flies" ? 34 : 14;
      while (flies.length < wantF) flies.push({ x: rand() * W, y: hz * 0.4 + rand() * (H - hz * 0.4), ph: rand() * 6, sp: 0.5 + rand() * 0.8, s: H * (0.014 + rand() * 0.01), vx: (rand() - 0.5) * 30 });
      if (flies.length > wantF) flies.length = wantF;
      for (const p of flies) { p.ph += dt * p.sp; p.x += (p.vx + Math.cos(p.ph * 1.3) * 22 - o.curve * o.speed * 70) * dt; p.y += Math.sin(p.ph) * 16 * dt; if (p.x < -20) p.x += W + 40; if (p.x > W + 20) p.x -= W + 40; }
      const wantM = L === 0 ? 14 : L === 1 ? 8 : 0;
      while (motes.length < wantM) motes.push({ x: rand() * W, y: rand() * H, vy: -(6 + rand() * 12), ph: rand() * 6, s: H * (0.005 + rand() * 0.005) });
      if (motes.length > wantM) motes.length = wantM;
      for (const p of motes) { p.ph += dt; p.x += (Math.sin(p.ph) * 8 - o.curve * o.speed * 60) * dt; p.y += (p.vy + rise * 1.2) * dt; if (p.y < -10 || p.x < -10 || p.x > W + 10) { p.y = H + 5; p.x = rand() * W; } else if (p.y > H + 10) { p.y = -5; p.x = rand() * W; } }
      // in the cloud layer: wisps sweeping past the screen's edges (never over the road ahead)
      const wantW = zone === "clouds" ? 6 : 0;
      while (wisps.length < wantW) wisps.push({ sd: wisps.length % 2 ? 1 : -1, y: rand(), t: rand(), s: 0.5 + rand() * 0.5 });
      if (wisps.length > wantW) wisps.length = wantW;
      for (const p of wisps) { p.t += dt * (0.5 + o.speed * 0.9); if (p.t > 1) { p.t = 0; p.y = rand(); p.s = 0.5 + rand() * 0.5; } }
    }
    for (const p of motes) { g.globalAlpha = 0.55; g.drawImage(MOTE, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
    g.globalAlpha = 1;
    for (const p of drift) { const img = L === 2 ? PETP[p.k % 2] : LEAFP[p.k]; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.drawImage(img, -p.s / 2, -p.s / 2, p.s, p.s * 0.7); g.restore(); }
    for (const p of flies) {   // a firefly: a soft glow that twinkles on and off, a tiny dark body in it
      const tw = 0.35 + 0.65 * Math.max(0, Math.sin(p.ph * 3)), r = p.s * (1.8 + tw * 1.6);
      g.globalAlpha = 0.25 + tw * 0.75; g.drawImage(GLOWF, p.x - r, p.y - r, r * 2, r * 2);
      g.globalAlpha = 0.85; g.fillStyle = "#5b4b4f"; g.beginPath(); g.arc(p.x - p.s * 0.3, p.y - p.s * 0.25, p.s * 0.2, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    // THE CLOUD VEIL: a soft white veil while you climb through the cloud layer (never a white-out), wisps at the edges
    if (TR && camI >= TR.stretch.clouds - 20 && camI < TR.stretch.top + 30) {
      const st = TR.stretch, q = clamp((camI - (st.clouds - 20)) / (st.top + 30 - (st.clouds - 20)), 0, 1), v = Math.sin(q * Math.PI);
      g.globalAlpha = v * 0.14; g.fillStyle = "#fbfcff"; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      for (const p of wisps) { const e = p.t, x = p.sd < 0 ? lerp(W * 0.25, -W * 0.5, e) : lerp(W * 0.75, W * 1.5, e), y = H * (0.15 + p.y * 0.6) + e * H * 0.25 * (p.y - 0.5), w = W * (0.35 + e * 0.6) * p.s;
        g.globalAlpha = Math.min(1, v * 1.6) * Math.min(1, Math.sin(e * Math.PI) * 2); g.drawImage(PUFF, x - w / 2, y - w * 0.44, w, w * 0.875); }
      g.globalAlpha = 1;
    }
  }

  // ---------- the menu card's little picture (a fallback: the real card is a baked in-game view) ----------
  function card(w, h) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#6c5aa6"); gr.addColorStop(0.5, "#f2907a"); gr.addColorStop(1, "#ffcf86"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#ffd2b4"; g.fillRect(0, h * 0.7, w, h * 0.3);
      g.fillStyle = STALK; g.fillRect(w * 0.42, h * 0.05, w * 0.12, h * 0.8); g.strokeStyle = O; g.lineWidth = 1.5; g.strokeRect(w * 0.42, h * 0.05, w * 0.12, h * 0.8);
      for (let k = 0; k < 4; k++) { const y = h * (0.75 - k * 0.18); g.beginPath(); g.moveTo(w * 0.36, y + h * 0.05); g.quadraticCurveTo(w * 0.48, y - h * 0.03, w * 0.6, y - h * 0.02); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.strokeStyle = "#c3e08e"; g.lineWidth = 3; g.stroke(); }
      circ(g, w * 0.48, h * 0.1, w * 0.07); g.fillStyle = CORAL; g.fill(); g.stroke();
    }, 2);
  }

  let MOTE = null, LEAFP = null;
  function setTrack(T) { TR = T && T.theme === "beanstalk" ? T : null; seg0 = -1; skyK = 0; alt = 0; rollA = 0; zone = "start"; camI = 0; legNow = 0; LM.x = null; drift.length = 0; flies.length = 0; wisps.length = 0; }
  async function warm(breathe) {   // the three skies, made under the warm-up card (the first frame remakes them if the size changed)
    const cv = document.getElementById("road"); if (!cv || !cv.clientWidth) return;
    const W = cv.clientWidth, H = cv.clientHeight, DPR = cv.width / W;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, Math.round(H * 0.42), DPR);
    await breathe();
  }
  function bakeAll(SP, WORLD_W) {
    SPR = SP; const M = A.mips;
    // leg 1
    for (let v = 0; v < 3; v++) SP["pumpkin" + v] = M(pumpkins(v));
    SP.bigpump = M(bigPump()); SP.peaarch = M(peaArch()); SP.peavine = M(peaVine());
    SP.cabbage0 = M(cabbage(0)); SP.cabbage1 = M(cabbage(1)); SP.carrot0 = M(carrot(0)); SP.carrot1 = M(carrot(1));
    SP.can = M(wateringCan()); SP.snail = M(snail()); SP.shed = M(shed()); SP.pots = M(pots()); SP.glass = M(glassArch()); SP.trays = M(trays());
    SP.squash0 = M(squash(0)); SP.squash1 = M(squash(1)); SP.canes = M(canes()); SP.radish = M(radish()); SP.lettuce = M(lettuce());
    SP.rootarch = M(rootArch()); for (let v = 0; v < 4; v++) SP["sign" + v] = M(sign(v)); SP.stalkmark = M(stalkMark());
    SP.sunflower0 = M(sunflower(0)); SP.sunflower1 = M(sunflower(1)); SP.packet = M(seedPacket()); SP.fork = M(fork()); SP.tomato = M(tomato());
    // the stalk and leaf kit (legs 2 and 3)
    for (let v = 0; v < 4; v++) SP["stalk" + v] = M(stalkPanel(v));
    SP.stalkcol = M(stalkCol()); SP.uproad = M(upRoad()); SP.vrail = M(vrailPic()); SP.leafoverR = M(leafOver(1)); SP.leafoverL = M(leafOver(-1));
    SP.podhang = M(podHang()); SP.bud = M(bud()); SP.leaf0 = M(bigLeaf(0)); SP.leaf1 = M(bigLeaf(1));
    SP.cloud0 = M(cloudPic(0, CLOUD_W)); SP.cloud1 = M(cloudPic(1, CLOUD_W)); SP.curlie = M(curlie()); SP.podwall = M(podWallPic());
    // leg 3
    SP.pcloud0 = M(cloudPic(0, CLOUD_P)); SP.pcloud1 = M(cloudPic(1, CLOUD_P));
    SP.bloomplant = M(bloomPlant()); for (let v = 0; v < 2; v++) { SP["bud" + v] = M(bloomHead(v, false)); SP["head" + v] = M(bloomHead(v, true)); }
    SP.coil = M(coil()); SP.petal0 = M(petal(0)); SP.petal1 = M(petal(1)); SP.topbloom = M(topBloom());
    Object.assign(WORLD_W, { pumpkin0: 1700, pumpkin1: 2100, pumpkin2: 1550, bigpump: 4400, peaarch: 5800, peavine: 1000, cabbage0: 2300, cabbage1: 2300, carrot0: 1300, carrot1: 1300,
      can: 6800, snail: 2800, shed: 3300, pots: 1500, glass: 5800, trays: 1200, squash0: 2000, squash1: 2000, canes: 1400, radish: 760, lettuce: 760,
      sunflower0: 2200, sunflower1: 2000, packet: 1500, fork: 1100, tomato: 1500,
      rootarch: 6800, sign0: 900, sign1: 900, sign2: 900, sign3: 900,
      stalk0: 2400, stalk1: 2400, stalk2: 2400, stalk3: 2400, uproad: 2400, vrail: 1150, leafover: 6200, podhang: 700, bud: 700, leaf0: 3200, leaf1: 3200,
      cloud0: 4200, cloud1: 4200, curlie: 900, podwall: 1150, pcloud0: 4200, pcloud1: 4200, bloom: 2200, coil: 5200, petal0: 820, petal1: 820, topbloom: 9600 });
    const radial = (size, stops) => A.bake(size, size, (g) => { const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); for (const [p, c] of stops) gr.addColorStop(p, c); g.fillStyle = gr; g.fillRect(0, 0, size, size); }, 1);
    GLOWF = radial(64, [[0, "rgba(255,255,200,1)"], [0.25, "rgba(255,240,140,.85)"], [0.6, "rgba(255,220,120,.25)"], [1, "rgba(255,220,120,0)"]]);
    MOTE = radial(24, [[0, "rgba(255,252,220,.95)"], [0.5, "rgba(255,248,200,.5)"], [1, "rgba(255,248,200,0)"]]);
    LEAFP = [LEAF, LEAFL, "#b5e36a"].map((c) => A.bake(40, 40, (g) => leaflet(g, 4, 20, 32, 11, 0, c, 2)));
    PETP = [CORAL, LILACL].map((c) => A.bake(40, 30, (g) => { g.beginPath(); g.moveTo(4, 15); g.bezierCurveTo(6, 2, 28, 0, 36, 10); g.lineTo(31, 15); g.lineTo(36, 20); g.bezierCurveTo(28, 30, 6, 28, 4, 15); g.closePath(); fs(g, c, 2); }));
    DROP = A.bake(20, 28, (g) => { g.beginPath(); g.moveTo(10, 2); g.quadraticCurveTo(18, 16, 10, 26); g.quadraticCurveTo(2, 16, 10, 2); g.fillStyle = "#bfe6f6"; g.fill(); g.strokeStyle = "#6fb0cc"; g.lineWidth = 2; g.stroke(); });
    PUFF = A.bake(170, 150, (g) => { const P = [[52, 92, 40], [92, 64, 50], [126, 94, 34], [84, 106, 36]]; g.beginPath(); for (const [x, y, r] of P) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.fillStyle = CREAM; g.fill(); g.beginPath(); for (const [x, y, r] of P) { g.moveTo(x + r * 0.8, y + r * 0.35); g.arc(x, y + r * 0.35, r * 0.8, 0, Math.PI * 2); } g.save(); g.clip(); g.fillStyle = "#e3ecf6"; g.fillRect(0, 90, 170, 60); g.restore(); }, 1);   // a cloud puff sweeping past
  }

  return { bake: bakeAll, setTrack, warm, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card, roll: () => rollA };
})();
