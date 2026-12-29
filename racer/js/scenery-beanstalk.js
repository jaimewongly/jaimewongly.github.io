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
      // the roots: knobbly pale bean roots (never smooth tusks, never a tree's brown roots), lumpy along their length, splitting into rootlets
      // and spreading into the soil at their feet
      const bz = (p, t) => { const u = 1 - t; return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]]; };
      const root = (p, w, sd) => {
        for (let pass = 0; pass < 3; pass++) for (let k = 0; k <= 48; k++) { const t = k / 48, [x, y] = bz(p, t), r = w * 0.5 * (1 - 0.25 * t + 0.35 * t * t * t) * (1 + 0.14 * Math.sin(t * 23 + sd)) ;
          if (pass === 0) { circ(g, x, y, r + 10); g.fillStyle = O; g.fill(); } else if (pass === 1) { circ(g, x, y, r); g.fillStyle = k % 9 < 4 ? "#d9c48e" : "#e6d3a2"; g.fill(); } else if (k % 6 === 2) { ell(g, x - r * 0.35, y, r * 0.18, r * 0.5, 0.2); g.fillStyle = "#f6ecc8"; g.fill(); circ(g, x + r * 0.3, y + r * 0.3, r * 0.12); g.fillStyle = "#b39a62"; g.fill(); } }
        for (const t of [0.45, 0.7, 0.88]) { const [x, y] = bz(p, t), dx = (p[6] - p[0] > 0 ? 1 : -1) * (60 + t * 60) * (Math.abs(p[6] - 1000) > 800 ? -0.6 : 1); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dx, y + 30, x + dx * 1.4, y + 140); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = "#d9c48e"; g.lineWidth = 12; g.stroke(); }
      };
      root([700, 380, 420, 520, 300, 900, 260, 1330], 170, 0); root([1300, 380, 1580, 520, 1700, 900, 1740, 1330], 170, 2);
      root([520, 300, 320, 420, 190, 820, 160, 1340], 110, 1); root([1480, 300, 1680, 420, 1810, 820, 1840, 1340], 110, 3);
      root([860, 420, 760, 640, 560, 840, 470, 1350], 80, 4); root([1140, 420, 1240, 640, 1440, 840, 1530, 1350], 80, 5);
      for (const x of [260, 1740]) soilMound(g, x, B, 470, 60);   // (a low soil skirt round their feet, not domes)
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
  function stalkMark() {   // a round stem: lit down its left, shaded down its right, ridges, node RINGS that curve round it (you look up at them)
    return bake(SMK.w, SMK.h, (g) => {
      const C = 320, wAt = (y) => 120 + (y / SMK.h) * 90, wob = (y) => Math.sin(y / 260) * 26;
      const body = () => { g.beginPath(); g.moveTo(C - wAt(SMK.h) - 60, SMK.h); g.quadraticCurveTo(C - wAt(1800), 1820, C - wAt(1700), 1700);
        for (let y = 1700; y >= 0; y -= 50) g.lineTo(C - wAt(y) + wob(y), y);
        for (let y = 0; y <= 1700; y += 50) g.lineTo(C + wAt(y) + wob(y), y);
        g.quadraticCurveTo(C + wAt(1800), 1820, C + wAt(SMK.h) + 60, SMK.h); g.closePath(); };
      body(); g.fillStyle = STALK; g.fill();
      g.save(); body(); g.clip();
      const band = (f0, f1, col) => { g.beginPath(); for (let y = 0; y <= SMK.h; y += 50) g.lineTo(C + wAt(y) * f0 + wob(y), y); for (let y = SMK.h; y >= 0; y -= 50) g.lineTo(C + wAt(y) * f1 + wob(y), y); g.closePath(); g.fillStyle = col; g.fill(); };
      band(-0.72, -0.3, "#86d066"); band(0.35, 1.3, "#5aa646"); band(0.78, 1.3, "#4f9a40");
      for (const f0 of [-0.5, -0.05, 0.25, 0.6]) { g.beginPath(); for (let y = 0; y <= SMK.h; y += 50) g.lineTo(C + wAt(y) * f0 + wob(y), y); g.strokeStyle = f0 < 0 ? "#9ad874" : "#4a9440"; g.lineWidth = 5; g.stroke(); }
      for (let y = 330; y < 1760; y += 250) {   // the nodes: rings bowing up (seen from below), a dark band and its lit lip
        const L = C - wAt(y) + wob(y) - 10, R = C + wAt(y) + wob(y) + 10, bow = 30 + wAt(y) * 0.12, th = 30;
        g.beginPath(); g.moveTo(L, y); g.quadraticCurveTo(C + wob(y), y - bow * 2, R, y); g.lineTo(R, y + th); g.quadraticCurveTo(C + wob(y), y + th - bow * 2, L, y + th); g.closePath(); g.fillStyle = "#4f9a40"; g.fill();
        g.beginPath(); g.moveTo(L, y); g.quadraticCurveTo(C + wob(y), y - bow * 2, R, y); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
        g.beginPath(); g.moveTo(L, y + th); g.quadraticCurveTo(C + wob(y), y + th - bow * 2, R, y + th); g.stroke();
        g.beginPath(); g.moveTo(L + 20, y + 9); g.quadraticCurveTo(C + wob(y), y + 9 - bow * 2, R - 20, y + 9); g.strokeStyle = "#8fd46e"; g.lineWidth = 8; g.stroke();
      }
      g.restore();
      body(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      for (let k = 0; k < 6; k++) { const y = 380 + k * 250, sd = k % 2 ? 1 : -1, x = C + sd * wAt(y) * 0.95 + wob(y); trifol(g, x, y, 96 - k * 4, sd > 0 ? -0.5 : Math.PI + 0.5, k % 2 ? LEAF : LEAFL, 6); }
      // its top lost in a cloud
      g.beginPath(); for (const [x, y, r] of [[170, 190, 110], [320, 150, 130], [470, 190, 110], [250, 250, 100], [400, 250, 100], [100, 260, 60], [540, 260, 60]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); }
      g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.fillStyle = CREAM; g.fill();
      g.beginPath(); for (const [x, y, r] of [[250, 270, 80], [400, 270, 80], [110, 275, 40], [530, 275, 40]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.fillStyle = "#e8eef6"; g.fill();
      soilMound(g, C, SMK.h, 480, 120);
    }, 0.45);
  }

  // ---------- the patch far below (leg 2): one top-down picture of the whole veggie patch, laid flat under you ----------
  // and drawn in perspective a band at a time (drawSky's ground), so it lies FLAT far below and shrinks as you climb.
  // It tiles edge to edge both ways (everything near an edge is drawn again one tile over). Beds of crops in chunky
  // rows, gravel paths, hedges, the race road with its start line, the potting shed, the greenhouse, the watering can,
  // a pond, round bushes. MAP units; baked at 0.75.
  const MAP = 1600;
  function patchMap() {
    return bake(MAP, MAP, (g) => {
      seed = 404;
      const wrap = (fn) => { for (const ox of [-MAP, 0, MAP]) for (const oy of [-MAP, 0, MAP]) { g.save(); g.translate(ox, oy); fn(); g.restore(); } };
      g.fillStyle = "#9fd27c"; g.fillRect(0, 0, MAP, MAP);
      // big calm fields (a 4 x 4 quilt of them per tile), each one flat crop colour with a few soft rows of a near shade,
      // soil-brown edges: from this high only the patchwork reads, never the single plants
      const FIELDS = [["#8fcf68", "#84c45e"], ["#a8d97e", "#9bcf72"], ["#e8d27a", "#dcc46c"], ["#c9a06a", "#bb935f"], ["#7cc25a", "#72b852"], ["#b8de8a", "#abd47e"], ["#9fd27c", "#9fd27c"]];
      for (let fy = 0; fy < MAP; fy += 400) for (let fx = 0; fx < MAP; fx += 400) {
        const c = FIELDS[Math.floor(rnd() * FIELDS.length)], vert = rnd() < 0.5;
        rr(g, fx + 14, fy + 14, 372, 372, 18); fs(g, c[0], 0);
        if (c[0] !== c[1]) { g.strokeStyle = c[1]; g.lineWidth = 16; for (let q = 50; q < 360; q += 52) { g.beginPath(); if (vert) { g.moveTo(fx + 14 + q, fy + 30); g.lineTo(fx + 14 + q, fy + 370); } else { g.moveTo(fx + 30, fy + 14 + q); g.lineTo(fx + 370, fy + 14 + q); } g.stroke(); } }
        rr(g, fx + 14, fy + 14, 372, 372, 18); g.strokeStyle = "#9a7a52"; g.lineWidth = 6; g.stroke();
      }
      // a few round trees by the field edges
      for (let n = 0; n < 12; n++) { const x = Math.floor(rnd() * 4) * 400 + (rnd() < 0.5 ? 0 : 200), y = Math.floor(rnd() * 4) * 400 + 200 * rnd(), r = 22 + rnd() * 10; wrap(() => { circ(g, x, y, r); fs(g, "#4f9a40", 4); circ(g, x - r * 0.3, y - r * 0.3, r * 0.42); g.fillStyle = "#6fbf52"; g.fill(); }); }
      // THE RACE ROAD: a winding loop of the veggie patch road (tan, coral kerbs), the checked start line on it
      const RP = []; for (let k = 0; k <= 120; k++) { const a = k / 120 * Math.PI * 2; RP.push([800 + Math.cos(a) * 520 + Math.sin(a * 3) * 90, 800 + Math.sin(a) * 430 + Math.cos(a * 2) * 70]); }
      const lane = (w, col) => { g.beginPath(); RP.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
      lane(44, O); lane(38, "#e8805a"); lane(30, "#dcc59a");
      { const [x, y] = RP[0], [x2, y2] = RP[1], a = Math.atan2(y2 - y, x2 - x); g.save(); g.translate(x, y); g.rotate(a); for (let r = 0; r < 2; r++) for (let q = 0; q < 4; q++) { g.fillStyle = (r + q) % 2 ? O : CREAM; g.fillRect(-8 + r * 8, -16 + q * 8, 8, 8); } g.restore(); }
      // the potting shed (its walnut roof from above), the greenhouse (glass and cream bars), the teal watering can, a pond
      const roofs = [[960, 430], [300, 1240]];
      for (const [x, y] of roofs) wrap(() => { rr(g, x - 6, y + 40, 90, 14, 4); g.fillStyle = "rgba(60,40,20,.25)"; g.fill(); rr(g, x, y, 84, 52, 5); fs(g, WALNUTD, 4); g.beginPath(); g.moveTo(x + 4, y + 26); g.lineTo(x + 80, y + 26); g.strokeStyle = "#5a3826"; g.lineWidth = 4; g.stroke(); });
      wrap(() => { rr(g, 560, 1000, 120, 70, 5); fs(g, "#d6eef4", 4); g.strokeStyle = CREAM; g.lineWidth = 4; for (let q = 1; q < 5; q++) { g.beginPath(); g.moveTo(560 + q * 24, 1002); g.lineTo(560 + q * 24, 1068); g.stroke(); } g.beginPath(); g.moveTo(562, 1035); g.lineTo(678, 1035); g.stroke(); });
      wrap(() => { circ(g, 1180, 980, 30); fs(g, TEAL, 4); g.beginPath(); g.moveTo(1150, 975); g.lineTo(1095, 940); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = TEAL; g.lineWidth = 5; g.stroke(); circ(g, 1180, 980, 16); g.fillStyle = TEALD; g.fill(); });
      wrap(() => { ell(g, 380, 520, 90, 60, 0.3); fs(g, "#8fd0e8", 4); ell(g, 350, 500, 30, 14, 0.3); g.fillStyle = "#c6ecf6"; g.fill(); circ(g, 420, 540, 10); g.fillStyle = "#7cc65a"; g.fill(); });
      // the giant pumpkins (still giant, from up here only a dot or two)
      for (const [x, y] of [[700, 300], [1400, 640], [120, 820]]) wrap(() => { circ(g, x, y, 22); fs(g, PUMP, 4); circ(g, x - 6, y - 6, 7); g.fillStyle = PUMPL; g.fill(); });
    }, 0.5);
  }

  // ---------- the stalk and leaf kit (legs 2 and 3) ----------
  // a stalk panel: 600 wide (the wall's tile, 2400 world), ribs at the same places in every panel so they join edge to
  // edge, two leaf joints (nodes) at the same heights; each panel has its own little thing between
  const PW = 600, PH = 1400, RIB = 150, NODES = [520, 1180];
  // the stem's skin (glow-up r3, Jaime: it read as "a ribbed silo or wall"): one flat green with long FIBRES running up
  // it at uneven spacing, each a dark groove with a light ridge beside it, gently wavy, a few broad fibre bundles a
  // shade lighter between. No light and shade baked in: the stalk's roundness is shaded LIVE across the screen
  // (stalkShade: a lit stripe down its middle, darker toward the edge where it turns away from you, an outline along
  // that edge), so it never repeats as stripes along the wall. (wavy: false for the column above, which is stretched to
  // the top of the view, so its fibres run straight on from the panel's top)
  const RIDGES = [[34, 6, 6], [104, 9, 8], [168, 5, 5], [236, 8, 7], [318, 6, 6], [388, 9, 8], [452, 5, 5], [528, 7, 7]];
  const BUNDLES = [[60, 34], [270, 40], [470, 30]];
  function ribs(g, h, wavy) {
    g.fillStyle = STALK; g.fillRect(0, 0, PW, h);
    const wv = (y, x0, amp) => (wavy ? Math.sin(y / 190 + x0) * amp + Math.sin(y / 71 + x0 * 2) * amp * 0.3 : 0);
    for (const [x0, w] of BUNDLES) { g.beginPath(); for (let y = 0; y <= h; y += 20) g.lineTo(x0 + wv(y, x0, 6), y); for (let y = h; y >= 0; y -= 20) g.lineTo(x0 + w + wv(y, x0, 6), y); g.closePath(); g.fillStyle = "#74c257"; g.fill(); }
    for (const [x0, amp, w] of RIDGES) {
      if (!wavy) continue;   // (r3 review: the stem's own fibres are drawn live, crowding toward its edges; the picture keeps only faint ones)
      const line = (dx, col, lw) => { g.beginPath(); for (let y = 0; y <= h; y += 20) g.lineTo(x0 + dx + wv(y, x0, amp), y); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
      line(0, "#67b54e", w * 0.5); line(w * 1.1, "#78c45a", w * 0.5);   // (r3: soft, so the round shading over them leads)
    }
  }
  function stalkPanel(v) {
    return bake(PW, PH, (g) => {
      ribs(g, PH, true);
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
  function stalkCol() { return bake(PW, 300, (g) => ribs(g, 300, false), 0.5); }   // the stalk on up, out of the top of the view
  function joint(out) {   // a leaf stalk springing off a node: a swollen foot hugging the stem, the stalk arching up and OUT (out: -1 to the left, 1 to the right), a big leaf
    return bake(900, 800, (g) => {
      if (out < 0) { g.translate(900, 0); g.scale(-1, 1); }   // (baked the other way round for a stalk on your right: a still picture, not a flip in play)
      g.beginPath(); g.moveTo(300, 790); g.bezierCurveTo(300, 640, 420, 520, 560, 470); g.strokeStyle = O; g.lineWidth = 62; g.stroke(); g.strokeStyle = STALKD; g.lineWidth = 44; g.stroke();
      g.beginPath(); g.moveTo(290, 760); g.bezierCurveTo(292, 640, 404, 530, 552, 478); g.strokeStyle = "#7cc65a"; g.lineWidth = 10; g.stroke();
      g.beginPath(); g.moveTo(170, 800); g.quadraticCurveTo(190, 700, 300, 690); g.quadraticCurveTo(420, 700, 440, 800); g.closePath(); fs(g, "#5aa646", 8);   // the swollen foot, a dome on the node
      g.beginPath(); g.moveTo(230, 770); g.quadraticCurveTo(250, 720, 300, 716); g.strokeStyle = "#86cc66"; g.lineWidth = 9; g.stroke();
      trifol(g, 560, 470, 300, -0.75, LEAF, 8); tendril(g, 200, 600, 44, 2.6, 1.6, 9, null, -1);
    }, 0.7);
  }
  function vrailPic() { return bake(300, 200, (g) => { for (const x of [40, 260]) { g.fillStyle = O; g.fillRect(x - 12, 40, 24, 160); g.fillStyle = LEAFD; g.fillRect(x - 7, 44, 14, 156); } g.beginPath(); g.moveTo(40, 70); g.quadraticCurveTo(150, 100, 260, 70); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = LEAF; g.lineWidth = 8; g.stroke(); }, 1); }
  // a GIANT bean leaf the size of a house: its stalk springs out of the beanstalk (the right edge here, at a node),
  // arches up and right over the road, and the three great leaflets hang out over the drop on the far side
  const LO = { w: 2400, h: 1300 };
  function leafOver(side) {
    return bake(LO.w, LO.h, (g) => {
      if (side < 0) { g.translate(LO.w, 0); g.scale(-1, 1); }   // (baked the other way round for the left: a still picture, not a flip in play)
      const st = (w, col) => { g.beginPath(); g.moveTo(2400, 780); g.bezierCurveTo(2120, 320, 1500, 200, 1080, 420); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
      st(104, O); st(76, STALKD);
      g.beginPath(); g.moveTo(2380, 740); g.bezierCurveTo(2110, 320, 1510, 215, 1100, 405); g.strokeStyle = "#7cc65a"; g.lineWidth = 14; g.stroke();
      // a groove along its top
      g.beginPath(); g.moveTo(2300, 610); g.bezierCurveTo(2050, 300, 1560, 250, 1200, 370); g.strokeStyle = STALKDD; g.lineWidth = 6; g.stroke();
      ell(g, 2385, 790, 46, 90, -0.2); fs(g, "#5aa646", 10);   // the collar where it leaves the stalk
      leaflet(g, 1080, 420, 560, 210, -2.75, A.shade(LEAF, -0.06), 12);   // up and back
      leaflet(g, 1080, 420, 680, 240, 1.75, LEAFD, 12);                   // hanging down over the drop
      leaflet(g, 1080, 420, 960, 320, Math.PI - 0.42, LEAF, 12);          // the great middle one, out and drooping
      tendril(g, 1720, 330, 80, 0.4, 1.7, 14); tendril(g, 560, 1000, 60, 2, 1.6, 12, null, -1);
    }, 0.5);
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
  function petal(v) {   // a fallen petal lying curled on the leaf's edge
    const c = BLC[v];
    return bake(400, 200, (g) => {
      shadow(g, 200, 192, 170, 7);
      g.beginPath(); g.moveTo(30, 150); g.bezierCurveTo(90, 60, 260, 30, 372, 70); g.bezierCurveTo(390, 110, 340, 170, 250, 176); g.quadraticCurveTo(120, 180, 30, 150); g.closePath(); fs(g, c[0], 7);   // one long petal lying on the leaf, its tip curling up
      g.beginPath(); g.moveTo(50, 150); g.quadraticCurveTo(200, 110, 350, 90); g.strokeStyle = c[1]; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(110, 120); g.bezierCurveTo(170, 80, 250, 62, 320, 62); g.strokeStyle = c[2]; g.lineWidth = 10; g.stroke();
    }, 1.3);
  }
  // THE TOP BLOSSOM (r3, Jaime: "didn't know those were petals"): ONE flower you drive into, its petals wrapped round
  // you as one surface, drawn the house's known-good tunnel way (js/scenery-pancake.js's syrup falls, the mountain's
  // Toot Toot Tunnel): RINGS, far to near, a cross-section on every 2nd road piece, each filling only the band between its
  // outline and the next one on, so every line runs ALONG the tunnel: five cupped petals round you (lower ones lapped over
  // the upper, an outlined edge at each lap, a lit rim beside it), each with its midrib and two side veins. The flower is
  // coral-pink at the mouth, peach deeper in and gold at its heart (flat bands, no gradient). The farthest ring each frame
  // is filled with the heart's pale gold: the light deep inside. The mouth (seen from the clouds) is a baked flower face
  // whose hole is this same outline: five big rounded petals curling back, their coral undersides showing at the tips.
  // The cross-section, world units (x across the road, y up): the base curve runs up the left wall, over and down.
  const PT = { FOOT: 3400, WALL: 3200, Y0: 1500, RY: 3100, B: 170, D: 230 };   // (B: each petal's cup; D: how far a lapping edge sits in)
  const PTX = [], PTY = [], PTE = [];   // the outline's points; each edge's colour (an index into a PCOL palette)
  function ptBase(u) {   // the base curve at u (0 the left foot, 1 the right foot) and its outward normal
    const s1 = 0.14, s2 = 0.86;
    if (u < s1) { const q = u / s1; return [lerp(-PT.FOOT, -PT.WALL, Math.sin(q * Math.PI / 2)), PT.Y0 * q]; }
    if (u > s2) { const q = (1 - u) / (1 - s2); return [lerp(PT.FOOT, PT.WALL, Math.sin(q * Math.PI / 2)), PT.Y0 * q]; }
    const ph = Math.PI * (1 - (u - s1) / (s2 - s1)); return [PT.WALL * Math.cos(ph), PT.Y0 + PT.RY * Math.sin(ph)];
  }
  const PLAP = [1, 1, 0, -1, -1];   // which end of each petal laps over its neighbour (1 its far end, -1 its near end, 0 neither)
  (() => {
    const TS = [0, 0.035, 0.08, 0.13, 0.22, 0.29, 0.31, 0.42, 0.485, 0.515, 0.58, 0.69, 0.71, 0.8, 0.88, 0.92, 0.965, 1];
    const at = (u, off) => { const e = 1e-4, p = ptBase(u), q = ptBase(Math.min(1, u + e)), r = ptBase(Math.max(0, u - e)); let nx = q[1] - r[1], ny = -(q[0] - r[0]); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      if (p[1] < 1) { nx = Math.sign(p[0]); ny = 0; } return [p[0] + nx * off, Math.max(0, p[1] + ny * off)]; };
    for (let pi = 0; pi < 5; pi++) {
      const lap = PLAP[pi];
      for (let k = 0; k < TS.length; k++) {
        const t = TS[k], u = (pi + t) / 5, inset = (lap > 0 ? t : lap < 0 ? 1 - t : 0), d = PT.D * Math.max(0, (inset - 0.75) / 0.25) ** 2;
        const P = at(u, PT.B * Math.sin(Math.PI * t) - d);
        if (k === 0 && pi > 0) {   // the step between this petal and the last (side-on to you: it hardly shows; in the shade)
          PTE.push(4);
        } else if (k > 0) {
          const tm = (TS[k - 1] + t) / 2, top = lap > 0 ? 1 - tm : lap < 0 ? tm : 9, tuck = lap > 0 ? tm : lap < 0 ? 1 - tm : Math.min(tm, 1 - tm);
          PTE.push(top < 0.04 ? 0 : top < 0.1 ? 1 : tuck < 0.13 ? 4 : Math.abs(tm - 0.5) < 0.03 ? 3 : Math.abs(tm - 0.3) < 0.02 || Math.abs(tm - 0.7) < 0.02 ? 5 : pi % 2 ? 6 : 2);
        }
        PTX.push(P[0]); PTY.push(P[1]);
      }
    }
  })();
  const PTS_T = (j) => j / 17;
  const PTN = PTX.length, PTS = { N: new Float32Array(PTN * 2), F: new Float32Array(PTN * 2), FE: new Float32Array(PTN * 2), T: new Float32Array(PTN * 2), tn: -1, have: false, a: 1, CH: 600 };
  const PTIP = [2, 1, 3, 0, 4], PTW = new Float32Array(18);
  for (let j = 0; j < 18; j++) PTW[j] = Math.pow(Math.sin(Math.PI * PTS_T(j)), 0.8);   // (the order the petal tips inside are drawn: the lower ones lap over the upper)
  // the flower's colours, mouth to heart: [the lap's outline, lit rim, petal, midrib, tucked shade, side vein, petal (alt)]
  const PCOL = [
    [O, "#fff0ee", "#ffc4c0", "#f08f8c", "#f4a4a2", "#ffdcd8", "#ffbab8"],
    [O, "#ffe8ea", "#ffb4b6", "#e98088", "#ee949a", "#ffd0d2", "#ffaaae"],
    [O, "#fff8de", "#ffe3a2", "#eebc58", "#f0c670", "#fff0c4", "#ffdc92"]];
  const PORD = [4, 2, 6, 5, 3, 1, 0];   // (the order they're filled: the tucked shade first, the laps' lit rims and outlines last, over the petal they lap)
  const HEART = "#fff4cc", PIN = "#ffd6cc", PIND = "#f6b4a6", GLOW1 = "#ffe9a6", GLOW2 = "#fff4cc";
  function petalRing(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    if (PTS.a < 1 && !sp.portal) return;   // (the mouth still easing in out of the haze: the inside waits for it)
    const u = ww / 1300, N = PTS.N, F = PTS.F, E = PTS.FE, CH = PTS.CH;
    if (!sp.portal && !sp.exit && PTS.have && (sp.n & 1) && ww < 60) return;   // (far off, every other ring is enough: the bands just run to the next)
    for (let k = 0; k < PTN; k++) { N[k * 2] = sx + PTX[k] * u; N[k * 2 + 1] = sy - PTY[k] * u; }
    const clipIt = clip != null && clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-4000, -9000, 12000, clip + 9000); g.clip(); }
    if (!PTS.have && !sp.portal) {   // the farthest ring in view: the heart's glow fills it (the light deep in the flower)
      g.beginPath(); g.moveTo(N[0], N[1]); for (let k = 1; k < PTN; k++) g.lineTo(N[k * 2], N[k * 2 + 1]); g.closePath(); g.fillStyle = HEART; g.fill();
      const hr = 1700 * u, hy = sy - 2300 * u; if (hr > 1.5) {   // ...and the flower's golden heart at the end of it: a round boss ringed with anthers
        g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * 0.6283, cx = sx + Math.cos(a) * hr, cy = hy + Math.sin(a) * hr * 0.9; g.moveTo(cx + hr * 0.3, cy); g.arc(cx, cy, hr * 0.3, 0, Math.PI * 2); } g.fillStyle = GOLDD; g.fill();
        g.beginPath(); g.arc(sx, hy, hr, 0, Math.PI * 2); g.fillStyle = GOLD; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, 30 * u); g.stroke();
        g.beginPath(); g.arc(sx - hr * 0.2, hy - hr * 0.2, hr * 0.5, 0, Math.PI * 2); g.fillStyle = GLOW1; g.fill(); }
    }
    if (PTS.have && sy - 4800 * u < CH + 50) {
      for (let k = 0; k < PTN * 2; k += 2) {   // the far outline pushed a pixel on into the farther band: no hairline seams
        const dx = F[k] - N[k], dy = F[k + 1] - N[k + 1], e = 1 / Math.max(1, Math.abs(dx) + Math.abs(dy)); E[k] = F[k] + dx * e; E[k + 1] = F[k + 1] + dy * e;
      }
      const pal = PCOL[sp.n < 22 ? 0 : sp.n < 44 ? 1 : 2], seam = ww > 500;
      for (let ci = 0; ci < 7; ci++) {
        const c = PORD[ci]; g.beginPath();
        for (let k = 0; k < PTN - 1; k++) {   // (each edge's quad runs a pixel past its ends, under its neighbours)
          if (PTE[k] !== c) continue; const a = k * 2, b = a + 2;
          let dx = N[b] - N[a], dy = N[b + 1] - N[a + 1], e = 0.9 / Math.max(0.9, Math.abs(dx) + Math.abs(dy)); dx *= e; dy *= e;
          let fx = E[b] - E[a], fy = E[b + 1] - E[a + 1], f = 0.9 / Math.max(0.9, Math.abs(fx) + Math.abs(fy)); fx *= f; fy *= f;
          g.moveTo(N[a] - dx, N[a + 1] - dy); g.lineTo(N[b] + dx, N[b + 1] + dy); g.lineTo(E[b] + fx, E[b + 1] + fy); g.lineTo(E[a] - fx, E[a + 1] - fy); g.closePath();
        }
        g.fillStyle = pal[c]; g.fill(); if (seam) { g.strokeStyle = pal[c]; g.lineWidth = 1.2; g.stroke(); }
      }
    }
    if (!sp.portal && (sp.n & 7) === 4) { PTS.T.set(N); PTS.tn = sp.n; }   // (kept: the far end of the next whorl of petal tips)
    if (!sp.portal && (sp.n & 7) === 0 && PTS.tn === sp.n + 4 && ww > 10 && sy - 4800 * u < CH + 50) {   // A WHORL OF PETAL TIPS: the next petals in, each a round tip lapping toward you
      const T2 = PTS.T, pal = PCOL[sp.n < 22 ? 0 : sp.n < 44 ? 1 : 2], lw = Math.max(1, 26 * u);
      const off = (sp.n & 15) === 8 ? 9 : 0;   // (every other whorl sits half a petal round: they lap like a rose's)
      for (let q = off ? 1 : 0; q < 5; q++) {
        const j0 = PTIP[q] * 18 - off; if (j0 < 0 || j0 + 17 >= PTN) continue; g.beginPath();
        for (let j = 0; j < 18; j++) { const a = (j0 + j) * 2, w = PTW[j]; const x = T2[a] + (N[a] - T2[a]) * w, y = T2[a + 1] + (N[a + 1] - T2[a + 1]) * w; if (j) g.lineTo(x, y); else g.moveTo(x, y); }
        for (let j = 17; j >= 0; j--) { const a = (j0 + j) * 2; g.lineTo(T2[a], T2[a + 1]); }
        g.closePath(); g.fillStyle = pal[PTIP[q] % 2 ? 6 : 2]; g.fill();
        g.beginPath(); for (let j = 1; j < 17; j++) { const a = (j0 + j) * 2, w = PTW[j] * 0.86; const x = T2[a] + (N[a] - T2[a]) * w, y = T2[a + 1] + (N[a + 1] - T2[a + 1]) * w; if (j > 1) g.lineTo(x, y); else g.moveTo(x, y); }
        g.strokeStyle = pal[1]; g.lineWidth = lw * 1.6; g.stroke();   // its lit edge
        g.beginPath(); for (let j = 0; j < 18; j++) { const a = (j0 + j) * 2, w = PTW[j]; const x = T2[a] + (N[a] - T2[a]) * w, y = T2[a + 1] + (N[a + 1] - T2[a + 1]) * w; if (j) g.lineTo(x, y); else g.moveTo(x, y); }
        g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      }
    }
    if (sp.portal) { if (PTS.a < 0.99) g.globalAlpha = PTS.a; draw(SP.bloomface, sx, sy, BF.w * BF.k * u, clip); g.globalAlpha = 1; }
    if (clipIt) g.restore();
    const tmp = PTS.F; PTS.F = PTS.N; PTS.N = tmp; PTS.have = true;
  }
  // THE MOUTH: the blossom facing you (1 px = 6 world units, its floor at the bottom, the road's centre at BF.cx); its
  // hole is the ring outline above. Five big rounded petals open out round the hole, the lower ones lapped over the upper
  // as inside; each curls back at its tip (the coral underside showing), a midrib and veins running out from the hole;
  // the coral back petals behind them. Pale inside, coral outside: a bean blossom you can't mistake.
  const BF = { w: 2600, h: 1900, cx: 1300, k: 6 };
  function bloomFace() {
    return bake(BF.w, BF.h, (g) => {
      const k = 1 / BF.k, C = BF.cx, B = BF.h, cy = B - PT.Y0 * k, X = (x) => C + x * k, Y = (y) => B - y * k;
      const hole = () => { g.moveTo(X(PTX[0]), Y(PTY[0])); for (let j = 1; j < PTN; j++) g.lineTo(X(PTX[j]), Y(PTY[j])); g.lineTo(X(PTX[PTN - 1]), B + 10); g.lineTo(X(PTX[0]), B + 10); g.closePath(); };
      // the back petals (coral, their backs to you), showing between and beyond the front ones
      for (let j = 0; j < 4; j++) { const a = Math.PI * (0.94 - j * 0.29); g.save(); g.translate(C, cy); g.rotate(-a + Math.PI / 2);
        g.beginPath(); g.moveTo(-360, 0); g.bezierCurveTo(-560, -560, -380, -980, 0, -1010); g.bezierCurveTo(380, -980, 560, -560, 360, 0); g.closePath(); fs(g, "#ff9ea4", 14);
        g.beginPath(); g.moveTo(0, -300); g.quadraticCurveTo(30, -700, 0, -960); g.strokeStyle = "#ee8088"; g.lineWidth = 14; g.stroke(); g.restore(); }
      // the five front petals, drawn upper first so the lower ones lap over them (as inside); each a broad rounded lobe
      for (const pi of [2, 1, 3, 0, 4]) {
        const j0 = pi * 18, j1 = j0 + 17, m = j0 + 9, mx = PTX[m], my = PTY[m] - PT.Y0;
        let ax = mx, ay = my; const l = Math.hypot(ax, ay) || 1; ax /= l; ay /= l;
        if (pi === 0 || pi === 4) { ax = Math.sign(mx); ay = 0.32; const l2 = Math.hypot(ax, ay); ax /= l2; ay /= l2; }
        const L = [2300, 2900, 3200, 2900, 2300][pi], wd = [2300, 2700, 2900, 2700, 2300][pi];
        const tx = PTX[m] + ax * L, ty = PTY[m] + ay * L, px = ay, py = -ax;   // its tip; across it (toward its first edge)
        const sx0 = PTX[j0], sy0 = PTY[j0], sx1 = PTX[j1], sy1 = PTY[j1];
        const lx = tx + px * wd * 0.5 - ax * wd * 0.32, ly = ty + py * wd * 0.5 - ay * wd * 0.32, rx = tx - px * wd * 0.5 - ax * wd * 0.32, ry = ty - py * wd * 0.5 - ay * wd * 0.32;   // its shoulders
        const edge = () => { g.moveTo(X(sx0), Y(sy0));
          g.bezierCurveTo(X(sx0 + ax * L * 0.3 + px * wd * 0.2), Y(sy0 + ay * L * 0.3 + py * wd * 0.2), X(lx - ax * wd * 0.3), Y(ly - ay * wd * 0.3), X(lx), Y(ly));
          g.bezierCurveTo(X(lx + ax * wd * 0.5), Y(ly + ay * wd * 0.5), X(rx + ax * wd * 0.5), Y(ry + ay * wd * 0.5), X(rx), Y(ry));   // the round tip
          g.bezierCurveTo(X(rx - ax * wd * 0.3), Y(ry - ay * wd * 0.3), X(sx1 + ax * L * 0.3 - px * wd * 0.2), Y(sy1 + ay * L * 0.3 - py * wd * 0.2), X(sx1), Y(sy1)); };
        g.beginPath(); edge(); for (let j = j1 - 1; j >= j0; j--) g.lineTo(X(PTX[j]), Y(PTY[j]));
        g.closePath(); fs(g, pi % 2 ? "#ffbab8" : "#ffc4c0", 0);
        g.save(); g.clip();
        const bx = PTX[m] + ax * 200, by = PTY[m] + ay * 200, ex = tx - ax * wd * 0.42, ey = ty - ay * wd * 0.42;
        g.beginPath(); g.moveTo(X(bx), Y(by)); g.quadraticCurveTo(X(lerp(bx, ex, 0.5) + px * 120), Y(lerp(by, ey, 0.5) + py * 120), X(ex), Y(ey)); g.strokeStyle = "#f08f8c"; g.lineWidth = 20; g.stroke();   // its midrib
        g.beginPath(); for (let v = 1; v <= 3; v++) for (let sd = -1; sd <= 1; sd += 2) { const f = v / 4, sx2 = lerp(bx, ex, f), sy2 = lerp(by, ey, f), l2 = wd * (0.42 - f * 0.08);   // side veins branching off it, curving out toward the edge
          g.moveTo(X(sx2), Y(sy2)); g.quadraticCurveTo(X(sx2 + px * sd * l2 * 0.5 + ax * l2 * 0.1), Y(sy2 + py * sd * l2 * 0.5 + ay * l2 * 0.1), X(sx2 + px * sd * l2 + ax * l2 * 0.45), Y(sy2 + py * sd * l2 + ay * l2 * 0.45)); }
        g.strokeStyle = "#f4a4a2"; g.lineWidth = 11; g.stroke();
        // the round tip curling back toward you: its pale underside, a crescent along the tip's edge
        g.beginPath(); g.moveTo(X(lx), Y(ly)); g.bezierCurveTo(X(lx + ax * wd * 0.5), Y(ly + ay * wd * 0.5), X(rx + ax * wd * 0.5), Y(ry + ay * wd * 0.5), X(rx), Y(ry));
        g.bezierCurveTo(X(rx + ax * wd * 0.12), Y(ry + ay * wd * 0.12), X(lx + ax * wd * 0.12), Y(ly + ay * wd * 0.12), X(lx), Y(ly)); g.closePath();
        g.fillStyle = "#fff0ee"; g.fill(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
        g.restore();
        g.beginPath(); edge(); g.strokeStyle = O; g.lineWidth = 14; g.stroke();
        g.beginPath(); for (let j = j0; j <= j1; j++) { const x = X(PTX[j]), y = Y(PTY[j]); if (j === j0) g.moveTo(x, y); else g.lineTo(x, y); } g.strokeStyle = "#fff0ee"; g.lineWidth = 34; g.stroke();   // the lit rim round the hole
      }
      g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); hole(); g.fill(); g.restore();
      g.beginPath(); g.moveTo(X(PTX[0]), Y(PTY[0])); for (let j = 1; j < PTN; j++) g.lineTo(X(PTX[j]), Y(PTY[j])); g.strokeStyle = O; g.lineWidth = 12; g.lineJoin = "round"; g.stroke();
    }, 0.5);
  }
  // the finish: two gold stamens rising either side and arching across, anthers at their tips, the banner hung between
  function stamenArch(banner) {
    return bake(2400, 1800, (g) => {
      const B = 1800, C = 1200;
      for (const sd of [-1, 1]) { const x0 = C + sd * 900, ex = C + sd * 150, ey = 620;
        g.beginPath(); g.moveTo(x0, B); g.bezierCurveTo(x0 + sd * 140, 1200, C + sd * 760, 560, ex, ey); g.strokeStyle = O; g.lineWidth = 64; g.stroke(); g.strokeStyle = YEL; g.lineWidth = 44; g.stroke();
        g.beginPath(); g.moveTo(x0 - sd * 10, B - 40); g.bezierCurveTo(x0 + sd * 120, 1200, C + sd * 740, 590, ex + sd * 20, ey + 10); g.strokeStyle = "#fff2b8"; g.lineWidth = 10; g.stroke();
        ell(g, ex, ey - 10, 110, 70, sd * 0.4); fs(g, GOLDD, 12); ell(g, ex - sd * 20, ey - 30, 40, 20, sd * 0.4); g.fillStyle = GOLD; g.fill(); }
      if (!banner) { for (const [x, y] of [[C - 300, 820], [C + 260, 770], [C - 40, 910]]) { circ(g, x, y, 26); fs(g, GOLD, 7); } return; }   // (the plain ones: pollen falling off the anthers)
      // the banner hung under the arch on two cords
      for (const x of [C - 520, C + 520]) { g.beginPath(); g.moveTo(x, 760); g.lineTo(x, 900); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 6; g.stroke(); }
      rr(g, C - 640, 890, 1280, 210, 40); fs(g, CREAM, 14);
      for (const ex of [C - 610, C + 450]) for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) if ((r + q) % 2 === 0) { g.fillStyle = O; g.fillRect(ex + q * 80, 920 + r * 75, 80, 75); }
      words(g, "Finish", C, 998, 780, 150, O);
    }, 0.5);
  }
  // a stamen standing on the blossom's floor: a gold filament leaning a little, a plump anther, pollen dots
  function stamen(v) {
    return bake(300, 1100, (g) => {
      const lean = v ? 26 : -22;
      ell(g, 150, 1086, 70, 14); g.fillStyle = "rgba(200,120,40,.25)"; g.fill();
      g.beginPath(); g.moveTo(150, 1100); g.bezierCurveTo(150, 800, 150 + lean, 440, 150 + lean * 1.4, 230); g.strokeStyle = O; g.lineWidth = 58; g.stroke(); g.strokeStyle = YEL; g.lineWidth = 40; g.stroke();
      g.beginPath(); g.moveTo(140, 1090); g.bezierCurveTo(140, 800, 140 + lean, 440, 140 + lean * 1.4, 240); g.strokeStyle = "#fff2b8"; g.lineWidth = 10; g.stroke();
      const ax = 150 + lean * 1.4; ell(g, ax, 160, 80, 110, lean * 0.004); fs(g, v ? GOLD : GOLDD, 10);   // a big pollen head, fuzzy with pollen
      for (let k = 0; k < 12; k++) { const a = k * 0.5236; circ(g, ax + Math.cos(a) * 80, 160 + Math.sin(a) * 110, 17); fs(g, v ? GOLD : GOLDD, 7); }
      for (const [x, y] of [[-28, -40], [22, -6], [-8, 44], [30, 50], [-36, 20]]) { circ(g, ax + x, 160 + y, 14); g.fillStyle = "#fff2b8"; g.fill(); }
    }, 0.8);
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
    // LEG 3: the sea of clouds at sunset, three layers of lumpy tops (far lilac, then pink, then near peach)
    const SEA = [["#e4b8c8", "#d0a0b8", 0.06, 10], ["#f8d2bc", "#ecb6a6", 0.1, 16], ["#fff0dc", "#f6d2bc", 0.16, 26], ["#ffe2c8", "#f4c0a0", 0.2, 38]];
    const sea = SEA.map(([top, under, dh, r], k) => { const th = Math.round(H * dh) + 30;
      return { h: th, img: tile(th, (c, h) => { seed = 80 + k * 9;   // (r3: solid lumps, every one a whole round, outlined first and filled over: no lines showing through)
        const bumps = []; let x = 0; while (x < w - r * 0.6) { const rr2 = r * (0.7 + rnd() * 0.6); bumps.push([x, h * 0.45 + rnd() * h * 0.15 + rr2 * 0.3, rr2]); x += rr2 * 1.3; }
        c.beginPath(); for (let o = -w; o <= w; o += w) for (const [bx, by, br] of bumps) { c.moveTo(bx + o + br, by); c.arc(bx + o, by, br, 0, Math.PI * 2); } c.strokeStyle = "rgba(122,78,50,.38)"; c.lineWidth = 2.4; c.stroke();
        c.fillStyle = top; c.fill(); c.fillRect(0, h * 0.62, w, h);
        c.fillStyle = under; c.fillRect(0, h * 0.8, w, h * 0.2);
      }) }; });
    // LEG 3's sky: long flat cloud bands across the sunset, lumpy and rounded at their ends (no stripes, no outlines)
    const cbh = Math.max(60, Math.round(horizon * 0.9)), cbands = tile(cbh, (c, h) => { seed = 140;   // (r3 review: broken lumpy clouds in two or three sizes, flat bottoms, wrapping round the tile's ends)
      for (const [y0, th, col, lit, n] of [[0.24, 0.1, "#a986c0", "#b898ca", 4], [0.48, 0.13, "#e9a2b4", "#f2b4c0", 3], [0.74, 0.16, "#ffc0a4", "#ffd0b4", 3]]) {
        for (let k = 0; k < n; k++) {
          const t2 = h * th * (0.7 + rnd() * 0.6), len = t2 * (5 + rnd() * 7), x = (k + rnd() * 0.6) * w / n, y = h * (y0 + (rnd() - 0.5) * 0.08), m = 3 + Math.floor(rnd() * 4), hx = [], hr = [];
          for (let j = 0; j < m; j++) { hx.push(len * (j + 0.5) / m + (rnd() - 0.5) * len * 0.1); hr.push(t2 * (0.55 + rnd() * 0.75) * (0.6 + 0.4 * Math.sin(Math.PI * (j + 0.5) / m))); }
          for (let o = -w; o <= w; o += w) {
            c.save(); c.beginPath(); c.rect(x + o - t2 * 3, y - t2 * 4, len + t2 * 6, t2 * 4.4); c.clip();
            c.beginPath(); for (let j = 0; j < m; j++) { c.moveTo(x + o + hx[j] + hr[j] * 1.6, y); c.ellipse(x + o + hx[j], y, hr[j] * 1.6, hr[j], 0, 0, Math.PI * 2); } c.fillStyle = col; c.fill();
            c.beginPath(); for (let j = 0; j < m; j++) { c.moveTo(x + o + hx[j] + hr[j] * 1.2, y + hr[j] * 0.2); c.ellipse(x + o + hx[j], y + hr[j] * 0.2, hr[j] * 1.2, hr[j] * 0.5, 0, 0, Math.PI * 2); } c.fillStyle = lit; c.fill();   // the low sun lighting its underside
            c.restore();
          }
        }
      } });
    // far stalk tops poking up out of the cloud sea, each with a blossom
    const ft = A.bake(120 * DPR, 260 * DPR, (c) => { c.scale(DPR, DPR); c.lineJoin = "round";
      c.fillStyle = "#5fa24c"; c.fillRect(48, 70, 24, 190); c.strokeStyle = O; c.lineWidth = 2; c.strokeRect(48, 70, 24, 190);
      for (const [x, y, a] of [[60, 150, -0.6], [60, 200, Math.PI + 0.6], [60, 110, Math.PI + 0.4]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(28, 0, 28, 11, 0, 0, Math.PI * 2); c.fillStyle = "#7cbf5a"; c.fill(); c.stroke(); c.restore(); }
      c.beginPath(); c.arc(60, 56, 26, 0, Math.PI * 2); c.fillStyle = CORAL; c.fill(); c.stroke(); c.beginPath(); c.arc(60, 64, 11, 0, Math.PI * 2); c.fillStyle = YEL; c.fill(); }, 1);
    const hh = Math.round(H * 0.16), haze = (col) => A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.5, `rgba(${col},.55)`); gr.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR); }, 1);
    const sunset = A.bake(200 * DPR, 200 * DPR, (c) => { c.scale(DPR, DPR); c.beginPath(); c.arc(100, 100, 84, 0, Math.PI * 2); c.fillStyle = "rgba(255,228,160,.45)"; c.fill(); c.beginPath(); c.arc(100, 100, 70, 0, Math.PI * 2); c.fillStyle = "#ffcf6a"; c.fill(); c.strokeStyle = O; c.lineWidth = 2.5; c.stroke(); }, 1);
    sky = { key: W + "x" + H + "x" + DPR, w, hlh, hills, frh, farRow, sea, ft, hh, cbh, cbands,
      grad: [grad([[0, "#9fd4f4"], [0.6, "#cdeaf2"], [1, "#fbe8c8"]]), grad([[0, "#4fb0ec"], [0.6, "#9fdcf2"], [1, "#e6f6ee"]]), grad([[0, "#6c5aa6"], [0.42, "#a77aae"], [0.72, "#e99aa2"], [1, "#ffc898"]])],
      haze: [haze("255,244,222"), haze("226,244,252"), haze("255,206,180")],
      sun: A.bake(Math.round(H * 0.34 * DPR), Math.round(H * 0.34 * DPR), (c) => { const r = H * 0.17 * DPR; c.beginPath(); c.arc(r, r, r * 0.62, 0, Math.PI * 2); c.fillStyle = "#ffd75e"; c.fill(); c.strokeStyle = O; c.lineWidth = 2.5 * DPR; c.stroke(); c.beginPath(); c.arc(r * 0.86, r * 0.84, r * 0.2, 0, Math.PI * 2); c.fillStyle = "#ffe89a"; c.fill(); }, 1), sunset,   // a flat sun disc (no halo)
      clouds: [0, 1].map((k) => { const cw = W * [0.14, 0.2][k]; return { img: SC().cloudArt(k, cw * DPR / 240), w: cw }; }),
      mix: A.bake(W * DPR, H * DPR, () => {}, 1) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function strip(g, img, w, h, off, y, W) { for (let k = -1; k <= 1; k++) { const ox = off + k * w; if (ox > W || ox + w < 0) continue; g.drawImage(img, ox, y, w, h); } }
  // the stalk landmarks: a speed-limited glide toward where they stand (they never jump across the sky)
  const LM = { x: null, h: 0, w: 0, wk: 0, tw: false, t: 0 };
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
      // (r3: once the twin's own wall, the road winding up round it, is in view, its body lines up with that wall and is as
      // wide as it, so there's ONE twin stalk: the wall in front, its body below the leaves down to the patch)
      let lo = 1e9, hi = -1e9;
      for (let k = Math.max(0, st.spiral2 - i); k < 200; k++) { const s = TR.segs[(i + k) % N]; if (s.i >= st.tendril) break; const P = s.p1.screen; if (s.p1.camera.z <= 200 || !P.scale) continue; const x = P.x - 1.6 * P.w; if (x < lo) lo = x; if (x > hi) hi = x; }
      if (hi > lo + 1) { target = (lo + hi) / 2; LM.wk = (hi - lo) / 0.5; h = H * 1.25 + H * 0.35; }
      else { const dA = Math.max(0, st.spiral2 - i), near = clamp(1 - dA / 200, 0, 1), s = TR.segs[(i + Math.min(dA + 30, 200)) % N], road = s.p1.camera.z > 1 ? clamp(s.p1.screen.x, -W * 0.6, W * 1.6) : W * 0.5;
        target = road - W * 0.12; LM.wk = W * 0.06; h = H * 1.25 + H * 0.35; }
      slide = -clamp((i - (st.spiral2 - 6)) / 24, 0, 1);
    }
    if (target == null) { LM.x = null; return; }
    const dt = clamp(t - LM.t, 0, 0.2); LM.t = t;
    const twin = i >= st.leaf1 - 30, wk = twin ? LM.wk : h * SMK.w / SMK.h;
    if (LM.x == null || dt === 0 || LM.tw !== twin) { LM.x = target; LM.h = h; LM.w = wk; LM.tw = twin; }
    else { const lim = W * 0.35 * dt; LM.x += clamp((target - LM.x) * Math.min(1, dt * (twin ? 6 : 2.5)), -lim * (twin ? 3 : 1), lim * (twin ? 3 : 1)); LM.h += (h - LM.h) * Math.min(1, dt * 3); LM.w += (wk - LM.w) * Math.min(1, dt * (twin ? 6 : 3)); }
    const hgt = LM.h, wid = LM.w, x0 = LM.x - wid / 2 + slide * W * 1.4;
    const base = i < st.stalk + 60 ? horizon + hgt * 0.03 : H * 1.25;   // the twin stalk's foot is far down in the patch below
    if (x0 > W || x0 + wid < 0) return;
    g.drawImage(A.pick(SPR.stalkmark, wid * DPR * 1.2), px(x0, DPR), px(base - hgt, DPR), wid, hgt);
  }
  // THE PATCH FAR BELOW (leg 2): the patch map laid flat under you, drawn in thin bands from the horizon down (each band
  // a strip of the map at its own distance, so it lies flat and the far rows crowd together), the camera higher and
  // higher above it as you climb (alt), so the whole patch shrinks away; flat haze over the far rows; then clouds
  // drifting BELOW you once you're high up. (No new objects: all numbers.)
  const HAZE1 = "#d4eeee";
  function groundBelow(g, W, H, horizon, skyX, t, DPR) {
    const m = SPR.bmap, f = H * 0.95, a2 = Math.pow(alt, 0.8), Hc = lerp(250, 1400, a2), S = skyX * 0.08, dyMax = H - horizon + 4;
    g.fillStyle = HAZE1; g.fillRect(-20, horizon, W + 40, dyMax + 20);
    const drop = (H - horizon) * 0.2 * a2;   // (a little cheat: the patch sinks below the true horizon as you climb, so there's air between it and you)
    let dyA = Math.max(1.5, H * 0.006);
    while (dyA < dyMax) {
      const dyB = Math.min(dyMax, Math.max(dyA + 1.2, dyA * 1.07)), DA = Hc * f / dyA, DB = Hc * f / dyB, Dm = (DA + DB) / 2;
      const span = W * Dm / f, y0 = horizon + drop + dyA * (1 - drop / dyMax), y1 = horizon + drop + dyB * (1 - drop / dyMax) + 0.7, hz = clamp((2 * f / (dyA + dyB) - 7) / 12, 0, 1);
      const far = span > MAP * 1.4, TL = far ? MAP * 3 : MAP, mm = far ? SPR.bmapfar : m;   // far rows: the 3 x 3 tiled copy (fewer pieces to draw)
      if (hz < 0.985 && span < TL * 3 && DA - DB < TL) {
        const vh = DA - DB, ky = (y1 - y0) / vh, kx = W / span, im = A.pick(mm, TL * Math.sqrt(kx * ky) * DPR * 1.2), kk = im.width / TL;
        const cx = S * Dm / f + t * 3, p0 = cx - span / 2, sy = mod(-DA, TL);
        // rows: the band may run over the tile's edge (two parts); columns likewise, as many as it spans
        for (let part = 0; part < 2; part++) {
          const ry = part ? 0 : sy, rh = part ? sy + vh - TL : Math.min(vh, TL - sy); if (rh <= 0) continue;
          const dy = y0 + (part ? (TL - sy) * ky : 0), dh = rh * ky;
          let pos = 0, sx = mod(p0, TL);
          while (pos < span - 0.01) { const len = Math.min(span - pos, TL - sx); g.drawImage(im, sx * kk, ry * kk, Math.max(0.5, len * kk), Math.max(0.5, rh * kk), pos * kx - 0.3, dy, len * kx + 0.6, dh + 0.4); pos += len; sx = 0; }
        }
      }
      if (hz > 0.01) { g.globalAlpha = Math.min(1, hz); g.fillStyle = HAZE1; g.fillRect(-20, y0, W + 40, y1 - y0); g.globalAlpha = 1; }
      dyA = dyB;
    }
    g.globalAlpha = 0.06 + a2 * 0.2; g.fillStyle = "#dcefff"; g.fillRect(-20, horizon, W + 40, dyMax + 20); g.globalAlpha = 1;   // the air between you and the patch: the higher, the bluer
    // clouds passing BELOW you: they come in as you climb (a layer of them near the top), nearer ones lower and bigger
    if (alt > 0.28) {
      for (let n = 0; n < 9; n++) {
        const gr = clamp((alt - 0.28 - n * 0.07) / 0.1, 0, 1); if (gr <= 0) break;   // each cloud comes in as you reach its height (grows in: never a see-through fade)
        const q = ((n * 0.37) % 1) * 0.85 + 0.1, cl = sky.clouds[n % 2], cw = W * (0.08 + q * q * 0.42) * (0.3 + 0.7 * gr) * (1 + alt * 0.3), chh = cw * cl.img.height / cl.img.width;
        const x = mod(n * W * 0.53 + 60 + t * (3 + q * 9) - S * (0.6 + q * 1.4), W + cw * 2) - cw, y = horizon + (H - horizon) * (0.03 + q * q * 0.55) - chh * 0.6;
        g.drawImage(cl.img, px(x, DPR), px(y, DPR), cw, chh);
      }
    }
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
      for (let k = 0; k < 3; k++) { const cl = sky.clouds[k % 2], x = mod(k * W * 0.53 + 120 - skyX * 0.05 + t * 5, W + cl.w * 2) - cl.w; g.drawImage(cl.img, px(x, DPR), px(Math.min(horizon - cl.img.height / DPR - 16, horizon * (0.06 + k * 0.1) + alt * horizon * 0.35), DPR), cl.img.width / DPR, cl.img.height / DPR); }
      groundBelow(g, W, H, horizon, skyX, t, DPR);
      if (TR) landmark(g, W, H, horizon, t, skyX, DPR);
      return;
    }
    // SUNSET above the clouds: the first stars, the sun sinking into the cloud sea, far stalk tops, the sea of clouds
    for (let k = 0; k < 14; k++) { const sx = mod(k * 97.3 - skyX * 0.02, W + 40) - 20, sy = horizon * (0.04 + (k * 37 % 30) / 100), tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + k)), r = H * 0.006 * (0.6 + (k % 3) * 0.3);
      g.globalAlpha = tw * 0.8; g.fillStyle = "#fff6d8"; g.beginPath(); g.moveTo(sx, sy - r * 2); g.lineTo(sx + r * 0.5, sy - r * 0.5); g.lineTo(sx + r * 2, sy); g.lineTo(sx + r * 0.5, sy + r * 0.5); g.lineTo(sx, sy + r * 2); g.lineTo(sx - r * 0.5, sy + r * 0.5); g.lineTo(sx - r * 2, sy); g.lineTo(sx - r * 0.5, sy - r * 0.5); g.closePath(); g.fill(); }
    g.globalAlpha = 1;
    const sr = H * 0.42, sunX = mod(W * 0.66 - skyX * 0.04, W * 1.6) - W * 0.3;   // a BIG sun sinking into the cloud sea
    strip(g, sky.cbands, sky.w, sky.cbh, px(mod(-skyX * 0.03 + t * 2, sky.w), DPR), horizon - sky.cbh, W);   // the cloud bands (the sun sinks in front of the far ones)
    g.drawImage(sky.sunset, px(sunX - sr, DPR), px(horizon - sr * 0.86, DPR), sr * 2, sr * 2);
    for (let k = 0; k < 7; k++) { const sc = 0.25 + (k * 37 % 5) * 0.12, fw = H * 0.12 * sc * 2.2, fh = fw * 260 / 120, x = mod(k * W * 0.29 + 80 - skyX * (0.05 + k * 0.012) - camI * W * 0.002 * (k % 3 + 1), W * 1.8) - W * 0.4; g.drawImage(sky.ft, px(x, DPR), px(horizon - fh * 0.82, DPR), fw, fh); }
    const sx0 = big ? x0 : -20, sw = big ? x1 - x0 : W + 40;
    g.fillStyle = "#f6d2bc"; g.fillRect(sx0, horizon, sw, (big ? yB : H + 20) - horizon);
    const Ls = sky.sea, OFF = [0.03, 0.07, 0.14, 0.22], Y = [0, 0.06, 0.15, 0.27];
    for (let k = 0; k < 4; k++) { const L2 = Ls[k], y = horizon - L2.h * 0.4 + H * Y[k], off = mod(-skyX * OFF[k] + t * (2 + k * 2), sky.w);
      for (let q = big ? Math.floor((x0 - off) / sky.w) : -1; q <= (big ? Math.ceil((x1 - off) / sky.w) : 1); q++) { const ox = off + q * sky.w; if (ox > (big ? x1 : W) || ox + sky.w < (big ? x0 : 0)) continue; g.drawImage(L2.img, px(ox, DPR), px(y, DPR), sky.w, L2.h); } }
    g.globalAlpha = 0.6; g.drawImage(sky.haze[2], big ? x0 : -20, horizon - sky.hh * 0.5, big ? x1 - x0 : W + 40, sky.hh * 1.2); g.globalAlpha = 1;
  }
  let now = 0;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    VIEW.hh = H - horizon;
    const R = window.__racer, me = R && R.player && R.player();
    if (me && TR) { const s = TR.at(me.z); camI = s.i; zone = s.zone; legNow = s.leg; const d = s.sky - skyK; skyK = Math.abs(d) > 0.6 ? s.sky : skyK + d * 0.08; alt += (s.alt - alt) * 0.06; rollA = rollFor(me.z); }
    else { camI = 0; rollA = 0; }
    PTS.have = false; PTS.CH = H; PTS.a = 1; PTS.tn = -1;   // (a new frame: the blossom's rings start again from the farthest; the mouth eases in out of the haze)
    if (me && TR) { const d = mod(TR.FINISH - 26 - camI, TR.N); PTS.a = d > TR.N / 2 ? 1 : clamp((204 - d) / 46, 0, 1); }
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
    ROAD = ["#dcc59a", "#d5bd91"], VROAD = ["#c6e494", "#bfe08c"], VTW = ["#acd479", "#dff2bc"], LROAD = ["#e2efb4", "#d9e9a8"], LMARG = ["#8ccf62", "#84c85c"], PODIN = ["#e6f3c4", "#dceeb6"], TILE = ["#c99363", "#bd8759"];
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
  // two bands either side whose edges may differ at the two ends (a1/b1 near, a2/b2 far: a leaf narrowing to its tip)
  function pair2(g, x1, y1, w1, x2, y2, w2, a1, b1, a2, b2, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b1, y1); g.lineTo(x1 - w1 * a1, y1); g.lineTo(x2 - w2 * a2, y2); g.lineTo(x2 - w2 * b2, y2); g.closePath();
    g.moveTo(x1 + w1 * b1, y1); g.lineTo(x1 + w1 * a1, y1); g.lineTo(x2 + w2 * a2, y2); g.lineTo(x2 + w2 * b2, y2); g.closePath();
    g.fill();
  }
  function leafDeck(g, s, x1, y1, w1, x2, y2, w2, M, o, M2) {   // a broad leaf for a road: margins out to M (M2 at the far end), a midrib, veins running out to the edge
    const i = s.i, N2 = M2 == null ? M : M2;
    pair2(g, x1, y1, w1, x2, y2, w2, M, M + 0.07, N2, N2 + 0.07, "#4f9a40");
    pair2(g, x1, y1, w1, x2, y2, w2, M, M + o, N2, N2 + o, O);
    pair2(g, x1, y1, w1, x2, y2, w2, 1, M, 1, N2, LMARG[Math.floor(i / 4) % 2]);
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, LROAD[Math.floor(i / 3) % 2]);
    const v = i % 10; if (v < 6 && Math.min(M, N2) > 1.2) { const u = 1.05 + v / 6 * (Math.min(M, N2) - 1.1); pair(g, x1, y1, w1, x2, y2, w2, u, u + 0.06, "#b4e290"); }   // the leaf's veins, out in its green margin
    poly(g, x1 - w1 * 0.05, y1, x1 + w1 * 0.05, y1, x2 + w2 * 0.05, y2, x2 - w2 * 0.05, y2, "#9fd479");   // its midrib down the middle
    pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.03, "#5aa646");
  }
  // the vine road round the stalk (and the tendrils): a broad vine for a road, its rounded dark rims, and its fibres
  // twisting round it (three bands that slide across a little every piece, so they run on the slant like a twisted rope)
  const TWIST = 0.05;
  function vineRoad(g, s, x1, y1, w1, x2, y2, w2, W, o) {
    const i = s.i;
    pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.17, "#3f7a32");
    pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.1, STALKD);
    pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.1 + o, O);
    pair(g, x1, y1, w1, x2, y2, w2, 1.02, 1.05, STALKL);
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, VROAD[Math.floor(i / 3) % 2]);
    for (let b = 0; b < 3; b++) {   // the twisting fibres
      const uN = mod(i * TWIST + b * 0.7, 2.1) - 1.05, uF = uN + TWIST;
      if (uF > 0.99 || uN < -0.99) continue;
      poly(g, x1 + (uN - 0.11) * w1, y1, x1 + (uN + 0.11) * w1, y1, x2 + (uF + 0.11) * w2, y2, x2 + (uF - 0.11) * w2, y2, VTW[0]);
      if (uN < 0.9) poly(g, x1 + (uN + 0.11) * w1, y1, x1 + (uN + 0.16) * w1, y1, x2 + (uF + 0.16) * w2, y2, x2 + (uF + 0.11) * w2, y2, VTW[1]);
    }
    if (i % 8 < 2) pair(g, x1, y1, w1, x2, y2, w2, 0.2 + (i % 8) * 0.25, 0.32 + (i % 8) * 0.25, "rgba(232,248,200,.5)");
    pair(g, x1, y1, w1, x2, y2, w2, 0.93, 1.0, "#9fd06e");   // the vine's rounded shoulder
  }
  // the side of a road in the air, dropping away under its open edge (side: -1 the left only, 1 the right, 0 both)
  function skirt(g, x1, y1, w1, x2, y2, w2, W, E, side, E2) {
    const k = VIEW.hh / (1300 * W / 2), t1 = 420 * w1 * k, t2 = 420 * w2 * k, F = E2 == null ? E : E2;
    if (t1 < 0.6) return;
    for (const sd of SIDES) { if (side && sd !== side) continue;
      const a1 = x1 + sd * w1 * E, a2 = x2 + sd * w2 * F, b1 = a1 + sd * w1 * 0.2, b2 = a2 + sd * w2 * 0.2, c1 = y1 + t1 * 0.55, c2 = y2 + t2 * 0.55, o1 = Math.max(0.7, w1 * 0.025), o2 = Math.max(0.7, w2 * 0.025);
      poly(g, a1, y1, a2, y2, b2 + sd * o2, c2 + o2, b1 + sd * o1, c1 + o1, O);   // the vine's round side, bulging out and under (its outline outside it)
      poly(g, a1, y1, a2, y2, b2, c2, b1, c1, "#3f7a32");
    }
  }
  const SIDES = [-1, 1];
  let seg0 = -1;
  // how far out the leaf's margins reach (road half-widths): broad along the leaf, narrowing to its TIP either side of
  // the hop (leaf 1 to its curled tip at the lip, leaf 2 out from its tip where you land)
  function leafM(i) {
    if (!TR) return 1.6;
    const st = TR.stretch, L = TR.LIP;
    if (i <= L + 1 && i > L - 40) { const q = clamp((i - (L - 40)) / 41, 0, 1); return lerp(1.6, 1.1, q * q * (3 - 2 * q)); }
    if (i >= st.leaf2 && i < st.leaf2 + 34) { const q = clamp((i - st.leaf2) / 34, 0, 1); return lerp(1.1, 1.6, q * q * (3 - 2 * q)); }
    return 1.6;
  }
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
    if (z === "leaf1" || z === "leaf2") {   // the giant leaves either side of the hop: each narrows to its tip at the gap
      const M1 = leafM(i), M2 = leafM(i + 1);
      skirt(g, x1, y1, w1, x2, y2, w2, W, M1 + 0.07, 0, M2 + 0.07);
      leafDeck(g, s, x1, y1, w1, x2, y2, w2, M1, o, M2);
      return; }
    if (s.leg === 2 && TR && i >= TR.FINISH - 26) {   // IN THE BLOSSOM'S HEART: its pale petal floor, golden rings of pollen round the heart
      pair(g, x1, y1, w1, x2, y2, w2, 3.9, 3.9 + o * 2, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 3.9, Math.floor(i / 5) % 2 ? PIN : "#ffdcd2");
      pair(g, x1, y1, w1, x2, y2, w2, 2.6, 2.66, PIND);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.05, PIND);
      const r = Math.floor((i - TR.FINISH + 400) / 4) % 3;
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, r === 0 ? GOLD : r === 1 ? GLOW1 : GLOW2);
      if (w1 > 3 && i % 2 === 0) { g.fillStyle = GOLDD; g.beginPath(); for (let k2 = 0; k2 < 4; k2++) { const u = hsh(i * 3.1 + k2) * 1.8 - 0.9, xx = lerp(x1, x2, 0.5) + u * lerp(w1, w2, 0.5), yy = lerp(y1, y2, 0.5), rr2 = Math.max(0.7, w1 * 0.018); if (xx < -5 || xx > W + 5) continue; g.moveTo(xx + rr2, yy); g.ellipse(xx, yy, rr2, rr2 * 0.5, 0, 0, Math.PI * 2); } g.fill(); }   // pollen
      if (fin) { poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PAINT); window.SCENE.checker(g, i - TR.FINISH, x1, y1, w1, x2, y2, w2); }
      return;
    }
    if (s.leg === 2 && z !== "curl" && z !== "roll" && z !== "rollEnd") {   // BLOSSOM TOP: broad leaves all the way
      leafDeck(g, s, x1, y1, w1, x2, y2, w2, 1.75, o);
      if (TR && i >= TR.FINISH - 46 && i < TR.FINISH - 26 && w1 > 3) { const nd = 1 + ((i - TR.FINISH + 46) >> 2); g.fillStyle = GOLDD; g.beginPath();   // pollen spilling out of the flower onto the leaf, thicker toward its mouth
        for (let k2 = 0; k2 < nd; k2++) { const u = hsh(i * 3.1 + k2) * 1.8 - 0.9, xx = lerp(x1, x2, 0.5) + u * lerp(w1, w2, 0.5), yy = lerp(y1, y2, 0.5), rr2 = Math.max(0.7, w1 * 0.018); if (xx < -5 || xx > W + 5) continue; g.moveTo(xx + rr2, yy); g.ellipse(xx, yy, rr2, rr2 * 0.5, 0, 0, Math.PI * 2); } g.fill(); }
      return;
    }
    // up the stalk: on the patch for the first few pieces, then nothing but air outside; the stalk's dark foot inside
    if (s.alt < 0.02 && s.leg === 1) { g.fillStyle = GRASS[Math.floor(i / 5) % 2]; g.fillRect(0, y2, W, y1 - y2); }
    if (s.side) { const sd = s.side; poly(g, x1 + sd * w1 * 1.12, y1, x1 + sd * w1 * 1.8, y1, x2 + sd * w2 * 1.8, y2, x2 + sd * w2 * 1.12, y2, "#4a8a3c"); }   // (only to just past the wall's foot: seen from across the gap it read as a bar across the sky)
    if (s.alt > 0.02) skirt(g, x1, y1, w1, x2, y2, w2, W, 1.17, s.side ? -s.side : 0);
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
  // THE STALK'S RINGS, drawn on the wall at their TRUE heights (not a set height over the road): the nodes are rings
  // round the stalk at fixed heights, so as the road climbs they slope down to meet it ahead. Each wall point draws
  // its own stretch to the next point, far to near with everything else.
  const RING = 16000;   // world height between nodes
  const VIEW = { hh: 220 };
  function quadY(g, x1, y1, x2, y2, a1, a2, b1, b2, col) { g.beginPath(); g.moveTo(x1, y1 - a1); g.lineTo(x2, y2 - a2); g.lineTo(x2, y2 - b2); g.lineTo(x1, y1 - b1); g.closePath(); g.fillStyle = col; g.fill(); }
  function lineY(g, x1, y1, x2, y2, a1, a2, lw, col) { g.beginPath(); g.moveTo(x1, y1 - a1); g.lineTo(x2, y2 - a2); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
  // THE STALK'S ROUNDNESS, shaded live (glow-up r3): the stalk you can see runs from one edge to the other across the
  // screen (an edge where it turns away out of sight, its silhouette, or the screen's edge beside you), worked out once
  // a frame from the wall's own points. The shade is laid across that span in flat bands that stay put on the screen,
  // as a round stem's light does: a lit stripe down its middle, darker bands toward each edge where it turns away, a
  // brown outline along that edge. Each wall stretch fills only its own share of each band (exact edges: no overlaps
  // to darken, no gaps).
  const JRING = 2300;
  const STK = { t: -1, on: false, n: 0, sA: -1, sB: -1, b: new Float64Array(30), f: new Float64Array(20), nf: 0 };
  const SHC = ["rgba(34,70,26,.62)", "rgba(34,70,26,.42)", "rgba(34,70,26,.2)", "rgba(236,255,196,.52)"], FIB = "rgba(40,84,30,.5)", FIBL = "rgba(200,240,160,.45)";
  function stalkView(T, t, W) {
    STK.t = t; STK.on = false; STK.n = 0; STK.sA = -1; STK.sB = -1;
    const st = T.stretch, i0 = camI; let a, c, side;
    if (i0 >= st.spiral1 - 60 && i0 < st.leaf1 + 4) { a = st.spiral1; c = st.leaf1; side = 1; }
    else if (i0 >= st.leaf1 && i0 < st.tendril + 4) { a = st.spiral2; c = st.tendril; side = -1; }
    else return;
    let lo = 1e9, hi = -1e9, li = -1, hj = -1;
    for (let k = -2; k < 205; k++) {
      const j = i0 + k; if (j < a) continue; if (j >= c) break;
      const s = T.segs[j], P = s.p1.screen; if (s.p1.camera.z <= 200 || !P.scale) continue;
      const x = P.x + side * 1.6 * P.w;
      if (x < lo) { lo = x; li = j; } if (x > hi) { hi = x; hj = j; }
    }
    if (li < 0 || hi - lo < 2) return;
    const silA = lo > -2, silB = hi < W + 2, xa = Math.max(-2, lo), xb = Math.min(W + 2, hi), d = xb - xa;
    if (d < 2) return;
    STK.on = true; if (silA) STK.sA = li; if (silB) STK.sB = hj;
    const B = STK.b; let n = 0;
    const put = (f0, f1, c2) => { if (f1 <= f0) return; B[n * 3] = xa + f0 * d; B[n * 3 + 1] = xa + f1 * d; B[n * 3 + 2] = c2; n++; };
    const rA = silA ? 0.17 : 0, rB = silB ? 0.83 : 1;   // the dark rims at each turning edge
    if (silA) { put(0, 0.05, 0); put(0.05, 0.17, 1); }
    if (silB) { put(0.83, 0.95, 1); put(0.95, 1, 0); }
    if (silA && !silB) { put(0.17, 0.3, 2); put(0.42, 0.7, 3); put(0.7, rB, 2); }         // the stalk on your right, its far edge turning away
    else if (silB && !silA) { put(rA, 0.3, 2); put(0.3, 0.58, 3); put(0.7, 0.83, 2); }   // on your left
    else if (silA && silB) put(0.36, 0.6, 3);                         // the whole stalk in view: a lit stripe down its middle
    STK.n = n;
    // the fibres up the stem, crowding together toward each edge where it turns away (so it reads round)
    let nf = 0; const F = STK.f;
    if (silA && silB) for (let k = 1; k < 16; k++) F[nf++] = xa + d * 0.5 * (1 - Math.cos(k * Math.PI / 16));
    else if (silA) for (let k = 1; k < 17; k++) F[nf++] = xa + d * (1 - Math.cos(k * Math.PI / 34));
    else if (silB) for (let k = 1; k < 17; k++) F[nf++] = xb - d * (1 - Math.cos(k * Math.PI / 34));
    STK.nf = nf;
  }
  function stalkBands(g, sp, ww, clip, draw, SP, t, DPR) {
    const R = window.__racer, T = R && R.T, q = sp._nx; if (!T || !q || sp._dup || sp._seg == null) return;
    if (t !== STK.t) stalkView(T, t, g.canvas.width / DPR);
    const s = T.segs[sp._seg], n = T.segs[q._seg], P = s.p1.screen, Q = n.p1.screen;
    if (!P.scale || !Q.scale || s.p1.camera.z <= 0 || n.p1.camera.z <= s.p1.camera.z) return;
    const rw = R.K.roadW, u1 = ww / 2400, u2 = u1 * Q.scale / P.scale, x1 = P.x + u1 * sp.x * rw, x2 = Q.x + u2 * q.x * rw, y1 = P.y, y2 = Q.y;
    if (Math.abs(x2 - x1) > 4000 || y1 < -50) return;
    const k1 = P.scale * VIEW.hh, k2 = Q.scale * VIEW.hh, w1 = s.p1.world.y, w2 = n.p1.world.y, side = sp.x < 0 ? -1 : 1;
    const cl = clip != null && clip < y1 + 2; if (cl) { g.save(); g.beginPath(); g.rect(-4000, -9000, 12000, clip + 9000); g.clip(); }
    // (the turn of road overhead is left out: drawn wall point by wall point it read as stacked slabs off the stalk)
    // the nodes: slim swollen rings round the stalk, a dark crease under a lit lip
    const top = w1 + y1 / k1 + 300, lw2 = Math.max(1, 9 * u1);
    for (let r = Math.ceil((w1 - 200) / RING); r * RING < top; r++) {
      const Y = r * RING, a1 = Math.max(0, (Y - 200 - w1) * k1), a2 = Math.max(0, (Y - 200 - w2) * k2), b1 = Math.max(0, (Y + 260 - w1) * k1), b2 = Math.max(0, (Y + 260 - w2) * k2);
      if (b1 <= 0 && b2 <= 0) continue;
      quadY(g, x1, y1, x2, y2, a1, a2, b1, b2, "#4f9a40");
      const c1 = Math.max(0, (Y + 120 - w1) * k1), c2 = Math.max(0, (Y + 120 - w2) * k2); quadY(g, x1, y1, x2, y2, c1, c2, b1, b2, "#8fd46e");
      if (a1 > 0 || a2 > 0) lineY(g, x1, y1, x2, y2, a1, a2, lw2, O);
      lineY(g, x1, y1, x2, y2, b1, b2, lw2, O);
    }
    // the round stem's light and shade, in flat bands across the screen
    if (STK.on) {
      const lo = Math.min(x1, x2), hi = Math.max(x1, x2), B = STK.b, dx = x2 - x1;
      for (let k = 0; k < STK.n; k++) {
        const a = Math.max(lo, B[k * 3]), b = Math.min(hi, B[k * 3 + 1]); if (b - a < 0.05) continue;
        const ya = dx ? y1 + (y2 - y1) * (a - x1) / dx : y1, yb = dx ? y1 + (y2 - y1) * (b - x1) / dx : y2;
        g.beginPath(); g.moveTo(a, ya); g.lineTo(b, yb); g.lineTo(b, -4); g.lineTo(a, -4); g.closePath(); g.fillStyle = SHC[B[k * 3 + 2]]; g.fill();
      }
      g.beginPath(); for (let k = 0; k < STK.nf; k++) { const fx = STK.f[k]; if (fx < lo || fx > hi) continue; const fy = dx ? y1 + (y2 - y1) * (fx - x1) / dx : y1; g.moveTo(fx, fy); g.lineTo(fx, -4); }
      g.strokeStyle = FIB; g.lineWidth = 2; g.stroke();
      g.beginPath(); for (let k = 0; k < STK.nf; k++) { const fx = STK.f[k] + 3; if (fx < lo || fx > hi) continue; const fy = dx ? y1 + (y2 - y1) * (fx - x1) / dx : y1; g.moveTo(fx, fy); g.lineTo(fx, -4); }
      g.strokeStyle = FIBL; g.lineWidth = 1.4; g.stroke();   // (each with a lit ridge beside it)
      for (let e = -1; e <= 1; e += 2) {   // the outline along each edge where it turns away (just outside it, so the nearer stretch never covers it)
        const at = e < 0 ? STK.sA : STK.sB; if (at < 0 || sp._seg !== at) continue;
        const ox = x1 + e * 1.2; g.beginPath(); g.moveTo(ox, y1 + 1); g.lineTo(ox, -4); g.strokeStyle = O; g.lineWidth = 2.4; g.stroke();
      }
    }
    // a leaf stalk springing off a node now and then (in front of the shade: it stands out from the stem)
    for (let r = Math.ceil((w1 - 200) / RING); r * RING < top; r++) {
      const Y = r * RING, a1 = (Y - 200 - w1) * k1, b1 = (Y + 260 - w1) * k1;
      if (a1 > 0 && mod(sp._seg + r * 29, 16) === 0 && u1 * 1400 > 4) draw(side > 0 ? SP.jointL : SP.jointR, x1 - side * 433 * u1, y1 - (a1 + b1) / 2 + 220 * u1, 2600 * u1, null);
    }
    for (let r = Math.ceil((w1 + 600) / JRING); r * JRING < top; r++) {   // ...and between the nodes, a leaf stalk now and then on the near stem too
      if (mod(sp._seg * 7 + r * 13, 23) !== 0 || u1 * 1400 <= 4) continue; const a1 = (r * JRING - w1) * k1;
      draw(side > 0 ? SP.jointL : SP.jointR, x1 - side * 433 * u1, y1 - a1 + 220 * u1, 2600 * u1, null);
    }
    if (cl) g.restore();
  }
  const FADE = { peaarch: 1, glass: 1, rootarch: 1, leafover: 1 };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    if (FENCES[k]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[k]);
    if (k === "podwall") { if (window.SCENE.kit.wall(g, sp, sx, sy, ww, clip, PODW) !== false) return true; draw(SP.podwall, sx, sy, ww, clip); return true; }
    if (k.length === 6 && k.startsWith("stalk")) {
      if (ww < 3) return true;
      if (window.SCENE.kit.picWalls(g, sp, sx, sy, ww, clip, SP, DPR, STALKW)) stalkBands(g, sp, ww, clip, draw, SP, t, DPR);
      return true;
    }
    if (FADE[k]) {   // the big things you drive under ease away just as they'd sweep past the camera (no popping)
      const Wv = g.canvas.width / DPR, f = k === "leafover" ? clamp((Wv * 5 - ww) / (Wv * 1.2), 0, 1) : clamp((Wv * 3.4 - ww) / (Wv * 1.2), 0, 1);
      if (f <= 0.01) return true;
      g.globalAlpha = f;
      draw(k === "leafover" ? (sp.side > 0 ? SP.leafoverR : SP.leafoverL) : SP[k], sx, sy, ww, clip);
      g.globalAlpha = 1;
      return true;
    }
    if (k === "pring") { petalRing(g, sp, sx, sy, ww, clip, t, draw, SP, DPR); return true; }   // THE TOP BLOSSOM: the petals wrapped round you, ring by ring
    if (k === "starch") {   // the stamen arches inside it: they pass over and off the screen's edges as you go under
      const Wv = g.canvas.width / DPR; if (ww > Wv * 8) return true;
      draw(sp.v ? SP.starch1 : SP.starch, sx, sy, ww, clip); return true;
    }
    if (k === "coil") { coilBits(g, sp, ww, DPR, t); return true; }
    if (k === "leafcurl") { leafBit(g, sp, g.canvas.width / DPR, clip); return true; }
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
  // THE HOP (r3, Jaime: "a hard ledge across the screen" at the takeoff): leaf 1 narrows to its TIP at the lip and curls
  // UP, its edges turning up either side of the road over its last pieces, then a pointed tip past the road's end, its
  // midrib running out to the point; the twin leaf's tip points back at you over the drop, drooping a little. All of it
  // is drawn in the roadside pass ("leafcurl" bits, one a road piece, far to near), so the nearer curl stands in front of
  // what's beyond it; the drop to the patch shows past it and either side. No outline across: only along its edges.
  const LCURL = 340, LTIP1 = 6, LTIP2 = 3;   // how high leaf 1's edges curl up at the lip (world); the tips' lengths (road pieces)
  const tipM = (q) => 1.1 * Math.pow(1 - q, 1.25), tipCen = (one, q) => (one ? 320 * Math.pow(q, 1.6) : -90 * q), tipEdg = (one, q) => (one ? lerp(LCURL, 320, q) : -90 * q);   // a tip's half-width, its middle's and its edges' lift
  function curlLift(i) { const q = clamp((i - (TR.LIP - 24)) / 25, 0, 1); return LCURL * q * q; }
  function leafBit(g, sp, W, clip) {
    const T = window.__racer && window.__racer.T; if (!T || !TR || sp.seg == null) return;
    const s = T.segs[sp.seg], A1 = s.p1.screen, A2 = s.p2.screen; if (!A1.scale || !A2.scale || s.p1.camera.z <= 200 || s.p2.camera.z <= s.p1.camera.z) return;
    const kk = VIEW.hh / (1300 * W / 2), i = sp.seg, x1 = A1.x, y1 = A1.y, w1 = A1.w, x2 = A2.x, y2 = A2.y, w2 = A2.w;
    if (w1 < 0.6 || (sp.tip && s.p1.camera.z < 700)) return;   // (a tip right under you, flying over it, would only show as slivers at the screen's foot)
    const cl = clip != null && clip < y1 + w1; if (cl) { g.save(); g.beginPath(); g.rect(-4000, -9000, 12000, clip + 9000); g.clip(); }
    const o1 = Math.max(0.9, w1 * 0.014), o2 = Math.max(0.9, w2 * 0.014);
    if (!sp.tip) {   // the curling edges along leaf 1's last pieces: from the road's edge up to the raised edge
      const m1 = leafM(i), m2 = leafM(i + 1), e1 = curlLift(i) * w1 * kk, e2 = curlLift(i + 1) * w2 * kk, col = LMARG[Math.floor(i / 4) % 2];
      for (let sd = -1; sd <= 1; sd += 2) {
        poly(g, x1 + sd * w1 * 0.99, y1, x1 + sd * w1 * m1, y1 - e1, x2 + sd * w2 * m2, y2 - e2, x2 + sd * w2 * 0.99, y2, col);
        poly(g, x1 + sd * w1 * (m1 - 0.05), y1 - e1 * 0.93, x1 + sd * w1 * m1, y1 - e1, x2 + sd * w2 * m2, y2 - e2, x2 + sd * w2 * (m2 - 0.05), y2 - e2 * 0.93, "#b8e690");   // its turned-up edge catching the light
        poly(g, x1 + sd * w1 * m1, y1 - e1, x1 + sd * (w1 * m1 + o1), y1 - e1 - o1 * 0.4, x2 + sd * (w2 * m2 + o2), y2 - e2 - o2 * 0.4, x2 + sd * w2 * m2, y2 - e2, O);   // the outline along it
      }
      if (i % 3 === 0) {   // the leaf's veins running out from its midrib up into the curl
        g.beginPath(); for (let sd = -1; sd <= 1; sd += 2) { g.moveTo(x1 + sd * w1 * 0.06, y1); g.quadraticCurveTo(x2 + sd * w2 * 0.6, y2, x2 + sd * w2 * (m2 - 0.06), y2 - e2 * 0.9); }
        g.strokeStyle = "#a9d880"; g.lineWidth = Math.max(1, w1 * 0.018); g.stroke();
      }
      poly(g, x1 - w1 * 0.05, y1, x1 + w1 * 0.05, y1, x2 + w2 * 0.05, y2, x2 - w2 * 0.05, y2, "#c3e79a");   // its midrib down the middle
    } else {   // a pointed tip past the road's end (leaf 1's curling up at the lip, the twin's drooping back toward you)
      const one = sp.tip === 1, L = one ? LTIP1 : LTIP2, n = one ? i - TR.LIP - 1 : TR.stretch.leaf2 - 1 - i, qa = n / L, qb = (n + 1) / L;   // (0 at the leaf's edge, 1 at the point)
      const Y0 = one ? T.segs[TR.LIP].p2.world.y : T.segs[TR.stretch.leaf2].p1.world.y;
      const qn = one ? qa : qb, qf = one ? qb : qa;   // (the near and far ends of this piece, along the tip)
      const k1 = w1 * kk, k2 = w2 * kk, b1 = Y0 - s.p1.world.y, b2 = Y0 - s.p2.world.y;
      const c1 = y1 - (b1 + tipCen(one, qn)) * k1, c2 = y2 - (b2 + tipCen(one, qf)) * k2, d1 = y1 - (b1 + tipEdg(one, qn)) * k1, d2 = y2 - (b2 + tipEdg(one, qf)) * k2, h1 = tipM(qn) * w1, h2 = tipM(qf) * w2;
      const p1 = Math.max(0, tipM(qn) - 0.13) * w1, p2 = Math.max(0, tipM(qf) - 0.13) * w2, e1 = (c1 - d1) * p1 / Math.max(1e-3, h1), e2 = (c2 - d2) * p2 / Math.max(1e-3, h2);
      for (let sd = -1; sd <= 1; sd += 2) poly(g, x1, c1, x1 + sd * h1, d1, x2 + sd * h2, d2, x2, c2, LMARG[0]);
      poly(g, x1 - p1, c1 - e1, x1 + p1, c1 - e1, x2 + p2, c2 - e2, x2 - p2, c2 - e2, LROAD[0]);   // the leaf's pale middle running on, narrowing to the point
      poly(g, x1 - p1, c1 - e1, x1, c1, x2, c2, x2 - p2, c2 - e2, LROAD[0]); poly(g, x1, c1, x1 + p1, c1 - e1, x2 + p2, c2 - e2, x2, c2, LROAD[1]);
      const r1 = Math.max(0.5, w1 * 0.05 * (1 - qn)), r2 = Math.max(0.5, w2 * 0.05 * (1 - qf));
      poly(g, x1 - r1, c1, x1 + r1, c1, x2 + r2, c2, x2 - r2, c2, "#9fd479");   // the midrib out to the point
      for (let sd = -1; sd <= 1; sd += 2) {
        poly(g, x1 + sd * h1 * 0.9, d1 + (c1 - d1) * 0.1, x1 + sd * h1, d1, x2 + sd * h2, d2, x2 + sd * h2 * 0.9, d2 + (c2 - d2) * 0.1, "#b8e690");
        poly(g, x1 + sd * h1, d1, x1 + sd * (h1 + o1), d1 - o1 * 0.4, x2 + sd * (h2 + o2), d2 - o2 * 0.4, x2 + sd * h2, d2, O);
      }
    }
    if (cl) g.restore();
  }
  // THE TENDRIL CURL as one twisting tube: a coiled tendril winding round the road (one turn every CPITCH pieces), its
  // loops a little uneven (radius, height and thickness all wander), drawn as overlapping round sections far to near,
  // each with its lit side, so the tube twists on round you; under the road it's hidden (the road runs through the coil)
  const CPITCH = 30;
  const COILF = { t: -1 };
  function coilBits(g, sp, ww, DPR, t) {   // the first bit drawn each frame draws the whole coil in view as one tube (outline, body, light: no joins)
    const R = window.__racer, T = R && R.T; if (!T || sp.seg == null || t === COILF.t) return;
    const sA = T.segs[sp.seg], PA = sA.p1.screen; if (!PA.scale || sA.p1.camera.z <= 0) return;
    COILF.t = t;
    let i0 = sp.seg; while (i0 > 0 && T.segs[i0 - 1].p1.camera.z >= 700 && T.segs[i0 - 1].p1.screen.scale && /^(curl|roll|rollEnd)$/.test(T.segs[i0 - 1].zone)) i0--;   // back to the nearest piece in view
    const u0 = ww / 1000 / PA.scale, Wv = g.canvas.width / DPR;
    let n = 0;
    for (let a = 0; a < 150 && n < 300; a++) {
      const s = T.segs[i0 + a], m = T.segs[i0 + a + 1]; if (!s || !m || !(s.zone === "curl" || s.zone === "roll" || s.zone === "rollEnd")) break;
      const P = s.p1.screen, Q = m.p1.screen; if (!P.scale || !Q.scale) break;
      for (let h = 0; h < 2; h++) {
        const q = h * 0.5, sc = lerp(P.scale, Q.scale, q), u = u0 * sc, jj = i0 + a + q;
        const th = (jj - TR.stretch.curl) / CPITCH * Math.PI * 2 + 0.8, rx = 2050 * (1 + 0.08 * Math.sin(jj * 0.21)), ry = 1750 * (1 + 0.06 * Math.sin(jj * 0.17 + 1)), hc = 1350 + 160 * Math.sin(jj * 0.13);
        const X = Math.cos(th) * rx, Y = hc + Math.sin(th) * ry;
        CP[n * 3] = lerp(P.x, Q.x, q) + X * u; CP[n * 3 + 1] = lerp(P.y, Q.y, q) - Y * u; CP[n * 3 + 2] = Y < 140 ? -1 : 200 * (1 + 0.25 * Math.sin(jj * 0.37)) * u; n++;
      }
    }
    if (n < 2) return;
    g.lineCap = "round"; g.lineJoin = "round";
    for (let pass = 0; pass < 3; pass++) {
      for (let k0 = n - 1; k0 > 0; k0 -= 4) {   // far to near, a short run at a time (each run its own thickness)
        const k1 = Math.max(0, k0 - 4); let rs = 0, on = false; g.beginPath();
        for (let k = k0; k >= k1; k--) { const r = CP[k * 3 + 2]; if (r < 0) { on = false; continue; } if (r > rs) rs = r; const x = CP[k * 3] - (pass === 2 ? r * 0.3 : 0), y = CP[k * 3 + 1] - (pass === 2 ? r * 0.35 : 0); if (on) g.lineTo(x, y); else { g.moveTo(x, y); on = true; } }
        if (rs < 0.3 || rs > Wv * 0.35) continue;
        g.strokeStyle = pass === 0 ? O : pass === 1 ? STALK : STALKL; g.lineWidth = pass === 0 ? rs * 2 + Math.max(1.4, rs * 0.32) : pass === 1 ? rs * 2 : rs * 0.55; g.stroke();
      }
    }
    g.lineCap = "butt"; g.lineJoin = "miter";
  }
  const CP = new Float32Array(900);
  const RAINBOW = ["#ff8a80", "#ffb26a", "#ffe07a", "#9fdc7a", "#7cc8f0", "#a99af0"];
  function obstacle() {}

  // ---------- atmosphere over the view ----------
  let fxSeed = 13; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const flies = [], motes = [], drift = [], wisps = [];
  const BURST = { t: -1, p: Array.from({ length: 60 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, k: 0 })) };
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
    // THE PAYOFF: the moment you cross the line in the blossom's heart, pollen and petals burst out all round you and
    // flat rings of golden light spread from the heart (flat colours fading, no glow), about 3 s
    const R0 = window.__racer;
    if (TR && R0 && R0.state === "finish" && camI >= TR.FINISH && BURST.t < 0) { BURST.t = 0; for (const p of BURST.p) { const a = rand() * Math.PI * 2, v = 0.25 + rand() * 0.9; p.x = 0; p.y = 0; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v * 0.7 - 0.15; p.rot = rand() * 6; p.vr = (rand() - 0.5) * 8; p.k = rand(); } }
    if (TR && R0 && R0.state !== "finish" && R0.state !== "results") BURST.t = -1;
    if (BURST.t >= 0 && BURST.t < 3.2) {
      if (o.live) BURST.t += dt;
      const e = BURST.t, cx = W / 2, cy = hz + (H - hz) * 0.12, n = RM ? 18 : BURST.p.length;
      if (!RM && e < 0.75) {   // (rising only above the heart: never over the karts)
        const gr = Math.min(1, e / 0.12), L0 = H * (0.06 + e * 1.3), L = L0 + H * 0.3 * gr;   // the rays fly out from the heart and off the screen (never shrink back)   // a flat burst of gold rays out of the heart, outlined
        if (gr > 0.02) { g.beginPath(); for (let r = 0; r < 9; r++) { const a = -Math.PI + (r + 0.5) / 9 * Math.PI, a1 = a - 0.07, a2 = a + 0.07; g.moveTo(cx + Math.cos(a) * L0, cy + Math.sin(a) * L0 * 0.7); g.lineTo(cx + Math.cos(a1) * L, cy + Math.sin(a1) * L * 0.7); g.quadraticCurveTo(cx + Math.cos(a) * L * 1.12, cy + Math.sin(a) * L * 0.78, cx + Math.cos(a2) * L, cy + Math.sin(a2) * L * 0.7); g.closePath(); } g.fillStyle = GOLD; g.fill(); g.strokeStyle = O; g.lineWidth = 1.5; g.stroke(); } }
      for (let k = 0; k < n; k++) { const p = BURST.p[k], q = e * (0.9 + p.k * 0.5), x = cx + p.vx * W * 0.55 * q, y = cy + (p.vy * H * 0.9 + q * H * 0.12) * q, a = clamp(2.8 - e, 0, 1); if (a <= 0) continue;
        if (k % 3 === 0) { const s2 = H * 0.05 * (0.6 + p.k) * a; g.save(); g.translate(x, y); g.rotate(p.rot + p.vr * e); g.drawImage(PETP[k % 2], -s2 / 2, -s2 * 0.35, s2, s2 * 0.7); g.restore(); }
        else { const r = H * (0.007 + p.k * 0.008) * a; g.fillStyle = k % 2 ? GOLD : "#fff2b8"; g.beginPath(); g.moveTo(x, y - r * 2); g.lineTo(x + r * 0.6, y - r * 0.6); g.lineTo(x + r * 2, y); g.lineTo(x + r * 0.6, y + r * 0.6); g.lineTo(x, y + r * 2); g.lineTo(x - r * 0.6, y + r * 0.6); g.lineTo(x - r * 2, y); g.lineTo(x - r * 0.6, y - r * 0.6); g.closePath(); g.fill(); }
      }
      g.globalAlpha = 1;
    }
    // THE CLOUD VEIL: a soft white veil while you climb through the cloud layer (never a white-out), wisps at the edges
    if (TR && camI >= TR.stretch.clouds - 20 && camI < TR.stretch.top + 30) {
      const st = TR.stretch, q = clamp((camI - (st.clouds - 20)) / (st.top + 30 - (st.clouds - 20)), 0, 1), v = Math.sin(q * Math.PI);
      g.globalAlpha = v * 0.14; g.fillStyle = "#fbfcff"; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      for (const p of wisps) { const e = p.t, x = p.sd < 0 ? lerp(W * 0.12, -W * 0.6, e) : lerp(W * 0.88, W * 1.6, e), y = H * (0.15 + p.y * 0.6) + e * H * 0.25 * (p.y - 0.5), w = W * (0.05 + e * 0.9) * p.s * Math.min(1, v * 2);
        if (w > 4) g.drawImage(PUFF, x - w / 2, y - w * 0.44, w, w * 0.875); }   // (opaque: a fading outlined puff read as a ghost ring)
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
  function setTrack(T) { TR = T && T.theme === "beanstalk" ? T : null; seg0 = -1; skyK = 0; alt = 0; rollA = 0; zone = "start"; camI = 0; legNow = 0; LM.x = null; drift.length = 0; flies.length = 0; wisps.length = 0; BURST.t = -1; }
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
    SP.bmap = M(patchMap()); { const b0 = SP.bmap[1]; SP.bmapfar = M(bake(1200, 1200, (g) => { for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) g.drawImage(b0, a * 400, b * 400, 400, 400); }, 0.5)); }
    SP.stalkcol = M(stalkCol()); SP.vrail = M(vrailPic()); SP.jointL = M(joint(-1)); SP.jointR = M(joint(1)); SP.leafoverR = M(leafOver(1)); SP.leafoverL = M(leafOver(-1));
    SP.podhang = M(podHang()); SP.bud = M(bud()); SP.leaf0 = M(bigLeaf(0)); SP.leaf1 = M(bigLeaf(1));
    SP.cloud0 = M(cloudPic(0, CLOUD_W)); SP.cloud1 = M(cloudPic(1, CLOUD_W)); SP.curlie = M(curlie()); SP.podwall = M(podWallPic());
    // leg 3
    SP.pcloud0 = M(cloudPic(0, CLOUD_P)); SP.pcloud1 = M(cloudPic(1, CLOUD_P));
    SP.bloomplant = M(bloomPlant()); for (let v = 0; v < 2; v++) { SP["bud" + v] = M(bloomHead(v, false)); SP["head" + v] = M(bloomHead(v, true)); }
    SP.petal0 = M(petal(0)); SP.petal1 = M(petal(1)); SP.bloomface = M(bloomFace()); SP.starch = M(stamenArch(true)); SP.starch1 = M(stamenArch(false)); SP.stamen0 = M(stamen(0)); SP.stamen1 = M(stamen(1));
    Object.assign(WORLD_W, { pumpkin0: 1700, pumpkin1: 2100, pumpkin2: 1550, bigpump: 4400, peaarch: 5800, peavine: 1000, cabbage0: 2300, cabbage1: 2300, carrot0: 1300, carrot1: 1300,
      can: 6800, snail: 2800, shed: 3300, pots: 1500, glass: 5800, trays: 1200, squash0: 2000, squash1: 2000, canes: 1400, radish: 760, lettuce: 760,
      sunflower0: 2200, sunflower1: 2000, packet: 1500, fork: 1100, tomato: 1500,
      rootarch: 6800, sign0: 900, sign1: 900, sign2: 900, sign3: 900,
      stalk0: 2400, stalk1: 2400, stalk2: 2400, stalk3: 2400, vrail: 1150, leafover: 8400, podhang: 700, bud: 700, leaf0: 3200, leaf1: 3200,
      cloud0: 4200, cloud1: 4200, curlie: 900, podwall: 1150, leafcurl: 1300, pcloud0: 4200, pcloud1: 4200, bloom: 2200, coil: 1000, petal0: 820, petal1: 820, pring: 1300, starch: 7600, stamen0: 900, stamen1: 900 });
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
