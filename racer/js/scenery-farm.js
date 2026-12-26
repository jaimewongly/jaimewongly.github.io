// Toot Toot Rally: the beauty layer for Autumn Harvest Farm (js/track-farm.js), a golden-hour farm in harvest colours.
// The sky: a low golden-hour sun in a peach and honey sky, birds as specks; the far view is the depth ladder: warm
// soft-ochre and rust hills far off with copses, rolling golden fields with crop rows (a little red tractor putters along them, puffing; little hen houses,
// silos and wind pumps stand on them), then a scalloped autumn tree line in pumpkin, russet and gold.
// The ground is golden stubble with fallen leaves (it's autumn), dirt between the corn in the maze, plank floors in the
// hen house and on the covered bridge, a blue creek under it.
// By the road: the farmhouse (clapboard, a porch with pumpkins, a brick chimney smoking, a clock in the gable telling the
// real time, a weathervane swinging on the roof), the hot cider stand (its kettle steaming), hay wagons, hay bales,
// round bales and corn shocks, pumpkin patches (a caterpillar inching over the big pumpkin), apple trees (now and then an
// apple drops and bounces), sunflowers (a ladybird walking a leaf) and cattails swaying, split-rail fences, wind pumps
// turning, a silo, leaf piles.
// THE CORN MAZE: two rows of tall corn each side, swaying, scarecrows pointing the way at the turns, side alleys that go
// nowhere ("Dead end!"), fireflies in the shade, the wind pumps and the silo standing up over the corn.
// HENNY'S HEN HOUSE: the hero piece, right across the road at the end of the long straight, a cosy honey-and-walnut
// wooden coop (never a red barn) with its big doorway open; inside, timber frames with lanterns,
// sunlight through the windows, nest boxes of eggs with hens and chicks, hay along the walls, the open back doorway glowing.
// THE COVERED BRIDGE over the creek: a honey-timber portal on stone footings with a shingled roof, windows along its
// walls letting the light in.
// Moving all the time: falling leaves swirling, corn and sunflowers swaying, the weathervane, smoke and steam, the wind
// pumps, the tractor, birds, apples dropping, fireflies, the creek flowing, lanterns flickering.
// Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once, texture on every big
// flat shape (boards, shingles, bricks, bark, scalloped crowns, shading bands).
window.FARM = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf3", BARN = "#d9483b", BARND = "#b5382f", BARNL = "#ec6a55", TRIM = "#fff3e0", ROOFC = "#7d5248", ROOFD = "#653f37",
    WOOD = "#c99560", WOODD = "#a87444", WOODL = "#e6bb84", HAY = "#f2cd62", HAYD = "#d9ad44", HAYL = "#ffe59a",
    PUMP = "#ff8a2a", PUMPD = "#e2671c", PUMPL = "#ffad52", PALE = "#ffd79a", PALED = "#eebc72", STEM = "#7a8a3a",
    LEAF = "#7fae4a", LEAFD = "#5f8f38", CORN = "#d8c25a", CORND = "#b59a3c", CORNL = "#efe08a", CORNG = "#a9b850", COB = "#ffd45e",
    APPLE = "#e84a3a", ORANGE = "#f29a3a", RUSSET = "#d9603a", GOLDL = "#ffc84a", GOLD = "#ffcf4d",
    BRICK = "#c8644a", BRICKD = "#a84f3a", STONE = "#d8c8b4", STONED = "#bfae98", TEAL = "#5f9a8c",
    CLAP = "#fff1dc", CLAPD = "#ecd6b6", SUN = "#ffc93a", SEED = "#7a4a2a",
    HONEY = "#d9a35e", HONEYD = "#b9803f", HONEYL = "#ecc185", WALNUT = "#8a5a3a", WALNUTD = "#6b4229", WALNUTL = "#a8744c", COOPR = "#9c6540", COOPRD = "#77482c";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const KIT = () => window.SCENE.kit;
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(90,50,30,.16)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  // boards: vertical plank lines inside the current clip, knots, a shading band on the right, a light edge on the left
  function boards(g, x, y, w, h, step, line, shade) {
    g.strokeStyle = line; g.lineWidth = Math.max(2, step * 0.09);
    for (let bx = x + step; bx < x + w; bx += step) { g.beginPath(); g.moveTo(bx, y); g.lineTo(bx, y + h); g.stroke(); }
    seed = 7; g.fillStyle = line;
    for (let k = 0; k < w / step * 1.2; k++) { const bx = x + Math.floor(rnd() * w / step) * step + step * 0.5, by = y + rnd() * h; ell(g, bx, by, step * 0.07, step * 0.12); g.fill(); }
    if (shade) { g.fillStyle = "rgba(90,30,20,.16)"; g.fillRect(x + w * 0.78, y, w * 0.22, h); g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(x, y, w * 0.06, h); }
  }
  // scalloped shingle rows inside the current clip
  function shingles(g, x0, y0, x1, y1, r, col) {
    g.strokeStyle = col; g.lineWidth = Math.max(3, r * 0.22);
    for (let y = y0 + r, row = 0; y < y1 + r; y += r * 1.4, row++) { g.beginPath(); for (let x = x0 - r * 2 + (row % 2) * r; x < x1 + r * 2; x += r * 2) { g.moveTo(x - r, y); g.arc(x, y, r, Math.PI, 0, true); } g.stroke(); }
  }
  // a scalloped crown of leaves: clusters drawn back to front, each with a darker crescent and a light dab (colour blocks)
  function crown(g, cx, cy, rx, ry, cols, n, lw, sd) {
    seed = sd || 31; const cl = [];
    for (let k = 0; k < n; k++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()); cl.push([cx + Math.cos(a) * rx * d * 0.78, cy + Math.sin(a) * ry * d * 0.74, (0.3 + rnd() * 0.22) * Math.min(rx, ry), (rnd() * cols.length) | 0]); }
    cl.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r, c] of cl) {
      const [base, dk, lt] = cols[c];
      circ(g, x, y, r); g.fillStyle = base; g.fill();
      g.save(); circ(g, x, y, r); g.clip();
      ell(g, x + r * 0.35, y + r * 0.45, r * 0.95, r * 0.7); g.fillStyle = dk; g.fill();
      ell(g, x - r * 0.35, y - r * 0.38, r * 0.34, r * 0.22, -0.5); g.fillStyle = lt; g.fill();
      g.restore();
      circ(g, x, y, r); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    }
  }
  const CROWNS = [[[ORANGE, "#d97a26", "#ffc478"], [RUSSET, "#b84a2c", "#f28a62"], [GOLDL, "#e8a832", "#fff0a0"]],
    [[GOLDL, "#e8a832", "#fff0a0"], [ORANGE, "#d97a26", "#ffc478"], ["#c9b048", "#a8902e", "#efe08a"]]];
  // a bark trunk: brown, darker wavy grain lines, a knot, a light band on the left
  function trunk(g, pts, lw) {
    path(g, pts); g.fillStyle = "#9a6a44"; g.fill();
    g.save(); path(g, pts); g.clip();
    let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9; for (const [x, y] of pts) { mnx = Math.min(mnx, x); mxx = Math.max(mxx, x); mny = Math.min(mny, y); mxy = Math.max(mxy, y); }
    g.fillStyle = "#7d5236"; g.fillRect(mnx + (mxx - mnx) * 0.68, mny, (mxx - mnx), mxy - mny);
    g.fillStyle = "rgba(255,230,190,.22)"; g.fillRect(mnx, mny, (mxx - mnx) * 0.16, mxy - mny);
    g.strokeStyle = "#6f4630"; g.lineWidth = lw * 0.5;
    for (let x = mnx + 8; x < mxx; x += 14) { g.beginPath(); g.moveTo(x, mxy); for (let y = mxy; y > mny; y -= 18) g.lineTo(x + Math.sin(y * 0.07 + x) * 3, y); g.stroke(); }
    ell(g, (mnx + mxx) / 2, mny + (mxy - mny) * 0.6, 6, 10); g.fillStyle = "#6f4630"; g.fill();
    g.restore();
    path(g, pts); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function pumpkin(g, x, y, r, cols, lw, leaf) {   // round, ribbed, a stem (and a leaf)
    const [c, d, l] = cols || [PUMP, PUMPD, PUMPL];
    ell(g, x, y, r * 1.18, r); g.fillStyle = c; g.fill();
    g.save(); ell(g, x, y, r * 1.18, r); g.clip();
    ell(g, x + r * 0.5, y + r * 0.4, r * 1.1, r * 0.9); g.fillStyle = d; g.fill();
    g.strokeStyle = d; g.lineWidth = lw * 0.8;
    for (const k of [-0.62, -0.25, 0.25, 0.62]) { g.beginPath(); g.moveTo(x + k * r * 0.5, y - r); g.quadraticCurveTo(x + k * r * 1.7, y, x + k * r * 0.5, y + r); g.stroke(); }
    ell(g, x - r * 0.5, y - r * 0.45, r * 0.26, r * 0.14, -0.4); g.fillStyle = l; g.fill();
    g.restore();
    ell(g, x, y, r * 1.18, r); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    rr(g, x - r * 0.1, y - r * 1.28, r * 0.2, r * 0.42, r * 0.08); fs(g, STEM, lw * 0.8);
    if (leaf) { g.beginPath(); g.moveTo(x + r * 0.1, y - r * 1.05); g.quadraticCurveTo(x + r * 0.7, y - r * 1.5, x + r * 0.8, y - r * 0.95); g.quadraticCurveTo(x + r * 0.4, y - r * 0.8, x + r * 0.1, y - r * 1.05); fs(g, LEAF, lw * 0.7); }
  }
  const PCOLS = [[PUMP, PUMPD, PUMPL], [PALE, PALED, "#fff0d0"], ["#ff9c3a", "#e8742a", "#ffc070"]];
  function bale(g, x, y, w, h, lw) {   // a square hay bale: straw strokes, two twine bands, a lighter top
    rr(g, x, y, w, h, h * 0.14); g.fillStyle = HAY; g.fill();
    g.save(); rr(g, x, y, w, h, h * 0.14); g.clip();
    g.fillStyle = HAYL; g.fillRect(x, y, w, h * 0.22); g.fillStyle = HAYD; g.fillRect(x, y + h * 0.78, w, h * 0.22);
    seed = 3 + (x | 0); g.strokeStyle = HAYD; g.lineWidth = lw * 0.4;
    for (let k = 0; k < w * h / 260; k++) { const sx = x + rnd() * w, sy = y + rnd() * h, a = (rnd() - 0.5) * 0.8; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a) * h * 0.16, sy + Math.sin(a) * h * 0.16); g.stroke(); }
    g.fillStyle = "#b8743a"; for (const u of [0.28, 0.72]) g.fillRect(x + w * u - lw * 0.5, y, lw, h);
    g.restore();
    rr(g, x, y, w, h, h * 0.14); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function leafShape(g, x, y, len, wid, ang, col, lw) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.45, -wid, len, 0); g.quadraticCurveTo(len * 0.45, wid, 0, 0); g.closePath();
    fs(g, col, lw); g.beginPath(); g.moveTo(len * 0.1, 0); g.lineTo(len * 0.8, 0); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = Math.max(1.5, lw * 0.5); g.stroke();
    g.restore();
  }
  function maple(g, x, y, r, col, rot, lw) {
    const p = [[0, -1], [0.22, -0.55], [0.62, -0.72], [0.5, -0.3], [0.95, -0.12], [0.55, 0.12], [0.62, 0.45], [0.12, 0.3], [0.08, 0.85], [-0.08, 0.85], [-0.12, 0.3], [-0.62, 0.45], [-0.55, 0.12], [-0.95, -0.12], [-0.5, -0.3], [-0.62, -0.72], [-0.22, -0.55]];
    g.save(); g.translate(x, y); g.rotate(rot || 0); path(g, p.map(([a, b]) => [a * r, b * r])); fs(g, col, lw); g.restore();
  }
  function lantern(g, x, y, s, lw) {   // a little farm lantern: a wire loop, a glowing glass, a cap
    circ(g, x, y + s * 0.7, s * 1.3); g.fillStyle = "rgba(255,220,140,.35)"; g.fill();
    g.beginPath(); g.arc(x, y - s * 0.1, s * 0.3, Math.PI, 0); g.strokeStyle = O; g.lineWidth = lw * 0.6; g.stroke();
    rr(g, x - s * 0.36, y + s * 0.08, s * 0.72, s * 0.22, s * 0.08); fs(g, "#5b4b4f", lw * 0.6);
    rr(g, x - s * 0.3, y + s * 0.28, s * 0.6, s * 0.72, s * 0.2); fs(g, "#ffe08a", lw * 0.6);
    rr(g, x - s * 0.4, y + s * 0.98, s * 0.8, s * 0.2, s * 0.08); fs(g, "#5b4b4f", lw * 0.6);
  }

  // ---------- HENNY'S HEN HOUSE (the hero): 1800 x 1700 (1 px = 5 world), the road through its big open doorway ----------
  // A cosy honey-and-walnut wooden coop, never a barn (no red, no tall barn roof, no X-braced doors): a low
  // swooping shingled roof with a rooster weathervane (it rocks live), a round gable window with a chick peeking out, the
  // "Henny's Hen House" board, arched windows with flower boxes, lanterns either side of the door, a nesting-box hatch on
  // the left wing, a chicken ramp on the right, hens and chicks, hay, pumpkins and sunflowers round its feet.
  // The doorway is a hole: through it you see the inside (the rings) and the open back doorway.
  const BN = { w: 1800, h: 1700, door: { hw: 338, top: 1260 }, vane: [900, 238] };
  const qpt = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  // lap boards: honey planks laid level, each its own shade, a lighter top edge, a walnut shadow under each lap, butt
  // joints staggered, wavy grain and knots
  function lapBoards(g, x, y, w, h, step, sd) {
    seed = sd || 13; const tones = [HONEY, "#d49c58", "#dfab68", "#cf9652"];
    for (let by = y, r = 0; by < y + h; by += step, r++) {
      g.fillStyle = tones[(r * 3 + ((rnd() * 2) | 0)) % 4]; g.fillRect(x, by, w, step);
      g.fillStyle = "rgba(255,240,205,.3)"; g.fillRect(x, by, w, step * 0.14);
      g.fillStyle = HONEYD; g.fillRect(x, by + step * 0.84, w, step * 0.16);
      for (let jx = x + 80 + rnd() * 260; jx < x + w; jx += 260 + rnd() * 320) { g.fillStyle = HONEYD; g.fillRect(jx, by, 4, step); }
      g.strokeStyle = "rgba(140,88,44,.45)"; g.lineWidth = 2.5;
      for (let k = 0; k < 2; k++) { const gy = by + step * (0.34 + k * 0.26); g.beginPath(); for (let gx = x; gx <= x + w; gx += 24) g.lineTo(gx, gy + Math.sin(gx * 0.021 + r * 1.7 + k * 2) * step * 0.07); g.stroke(); }
      for (let k = 0; k < w / 380; k++) { const kx = x + rnd() * w, ky = by + step * (0.3 + rnd() * 0.4); ell(g, kx, ky, step * 0.16, step * 0.09); g.fillStyle = HONEYD; g.fill(); ell(g, kx, ky, step * 0.07, step * 0.04); g.fillStyle = WALNUTD; g.fill(); }
    }
  }
  // a walnut timber: grain running along it, a light edge, the brown outline
  function beam(g, x, y, w, h, lw) {
    const r = Math.min(w, h) * 0.18, vert = h > w;
    rr(g, x, y, w, h, r); g.fillStyle = WALNUT; g.fill();
    g.save(); rr(g, x, y, w, h, r); g.clip();
    g.strokeStyle = WALNUTD; g.lineWidth = Math.max(2, Math.min(w, h) * 0.07);
    for (let k = 1; k < 3; k++) {
      g.beginPath();
      if (vert) { const gx = x + w * k / 3; for (let gy = y; gy <= y + h; gy += 20) g.lineTo(gx + Math.sin(gy * 0.03 + k) * w * 0.06, gy); }
      else { const gy = y + h * k / 3; for (let gx = x; gx <= x + w; gx += 20) g.lineTo(gx, gy + Math.sin(gx * 0.03 + k) * h * 0.06); }
      g.stroke();
    }
    g.fillStyle = "rgba(255,225,180,.22)"; if (vert) g.fillRect(x, y, w * 0.24, h); else g.fillRect(x, y, w, h * 0.24);
    g.restore(); rr(g, x, y, w, h, r); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function chick(g, x, y, r, lw, face) {   // a tiny round chick: a yellow ball, a wing dab, a dot eye, an orange beak, little legs
    face = face || 1;
    for (const s of [-0.3, 0.22]) { g.beginPath(); g.moveTo(x + s * r, y + r * 0.8); g.lineTo(x + s * r, y + r * 1.3); g.strokeStyle = ORANGE; g.lineWidth = Math.max(1, lw * 0.9); g.stroke(); }
    circ(g, x, y, r); fs(g, "#ffe066", lw);
    ell(g, x - face * r * 0.2, y + r * 0.22, r * 0.45, r * 0.3, face * 0.4); g.fillStyle = "#f5c842"; g.fill();
    ell(g, x - face * r * 0.3, y - r * 0.45, r * 0.22, r * 0.12, -0.5); g.fillStyle = "rgba(255,255,255,.5)"; g.fill();
    circ(g, x + face * r * 0.34, y - r * 0.2, r * 0.13); g.fillStyle = O; g.fill();
    path(g, [[x + face * r * 0.8, y - r * 0.12], [x + face * r * 1.25, y + r * 0.02], [x + face * r * 0.8, y + r * 0.18]]); fs(g, ORANGE, lw * 0.7);
  }
  function hen(g, x, y, r, lw, face, peck) {   // a round chibi hen: a cream ball, a tail tuft, a red comb and wattle
    face = face || 1;
    const hx = x + face * r * (peck ? 0.95 : 0.55), hy = peck ? y + r * 0.3 : y - r * 0.62;
    for (const s of [-0.25, 0.25]) { g.beginPath(); g.moveTo(x + s * r, y + r * 0.7); g.lineTo(x + s * r, y + r * 1.25); g.strokeStyle = O; g.lineWidth = lw * 1.7; g.stroke(); g.strokeStyle = ORANGE; g.lineWidth = lw * 0.8; g.stroke(); }
    path(g, [[x - face * r * 0.6, y - r * 0.2], [x - face * r * 1.3, y - r * 0.9], [x - face * r * 1.15, y - r * 0.2], [x - face * r * 1.4, y + r * 0.05], [x - face * r * 0.75, y + r * 0.35]]); fs(g, "#f3e2c6", lw);
    ell(g, x, y + r * 0.1, r * 1.05, r * 0.82); fs(g, CREAM, lw);
    ell(g, x - face * r * 0.15, y + r * 0.22, r * 0.55, r * 0.36, face * 0.3); g.fillStyle = "#efdcbf"; g.fill();
    g.beginPath(); g.ellipse(x - face * r * 0.15, y + r * 0.22, r * 0.55, r * 0.36, face * 0.3, 0.2, 2.6); g.strokeStyle = "#d8bf98"; g.lineWidth = lw * 0.6; g.stroke();
    for (const k of [-0.28, 0, 0.28]) { circ(g, hx + k * r * 0.8, hy - r * 0.45, r * 0.17); fs(g, APPLE, lw * 0.6); }
    circ(g, hx, hy, r * 0.48); fs(g, CREAM, lw);
    ell(g, hx + face * r * 0.36, hy + r * 0.32, r * 0.1, r * 0.16); fs(g, APPLE, lw * 0.5);
    circ(g, hx + face * r * 0.14, hy - r * 0.08, r * 0.08); g.fillStyle = O; g.fill();
    path(g, [[hx + face * r * 0.4, hy - r * 0.08], [hx + face * r * 0.72, hy + r * 0.04], [hx + face * r * 0.4, hy + r * 0.16]]); fs(g, GOLDL, lw * 0.6);
  }
  function egg(g, x, y, r, col, lw) { ell(g, x, y, r * 0.78, r); fs(g, col, lw); ell(g, x - r * 0.25, y - r * 0.4, r * 0.18, r * 0.26, -0.4); g.fillStyle = "rgba(255,255,255,.55)"; g.fill(); }
  function straw(g, x, y, w, h, lw, sd) {   // a nest of straw: a heap with straws poking every way
    ell(g, x, y, w, h); g.fillStyle = HAY; g.fill();
    seed = sd || 5; g.strokeStyle = HAYD; g.lineWidth = lw * 0.5;
    for (let k = 0; k < 22; k++) { const a = rnd() * Math.PI * 2, d = rnd(), sx = x + Math.cos(a) * w * d * 0.9, sy = y + Math.sin(a) * h * d * 0.9, b = (rnd() - 0.5) * 1.4; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(b) * w * 0.35, sy + Math.sin(b) * h * 0.5); g.strokeStyle = k % 3 ? HAYD : HAYL; g.stroke(); }
    ell(g, x, y, w, h); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function sunflower(g, x, y, r, footX, footY, lw) {   // one tall sunflower: a curving stem, two leaves, the head
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (footX - x) * 0.15, (y + footY) / 2, footX, footY); g.strokeStyle = O; g.lineWidth = lw * 2.6; g.stroke(); g.strokeStyle = "#7aa848"; g.lineWidth = lw * 1.3; g.stroke();
    const my = (y + footY) / 2, mx = (x + footX) / 2;
    leafShape(g, mx, my, r * 1.4, r * 0.5, -2.6, LEAF, lw); leafShape(g, mx, my + r * 1.2, r * 1.4, r * 0.5, -0.4, "#9bbf5a", lw);
    for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; ell(g, x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, r * 0.36, r * 0.15, a); fs(g, k % 2 ? SUN : "#ffb02a", lw); }
    circ(g, x, y, r * 0.5); fs(g, SEED, lw);
    g.fillStyle = "#5a3420"; for (let k = 0; k < 14; k++) { const a = k * 2.4, d = Math.sqrt(k / 14) * r * 0.42; circ(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.05); g.fill(); }
  }
  function flowerBox(g, x, y, w, lw) {   // a walnut box of autumn mums with trailing leaves
    for (let k = 0; k < 4; k++) leafShape(g, x + w * (0.15 + k * 0.23), y + 30, 46, 16, 1.4 + (k % 2) * 0.5, k % 2 ? LEAF : LEAFD, lw * 0.6);
    const n = Math.round(w / 34);
    for (let k = 0; k < n; k++) { circ(g, x + 16 + k * (w - 32) / (n - 1), y - 8 - (k % 2) * 8, 18); fs(g, [ORANGE, GOLDL, RUSSET, GOLDL, PUMPL][k % 5], lw * 0.6); circ(g, x + 16 + k * (w - 32) / (n - 1), y - 8 - (k % 2) * 8, 6); g.fillStyle = "#9a5a2a"; g.fill(); }
    beam(g, x, y, w, 36, lw);
  }
  function archWindow(g, x, y, w, h, lw) {   // a round-topped window glowing warm, a walnut frame and mullions
    const win = () => { g.beginPath(); g.moveTo(x - w / 2, y + h); g.lineTo(x - w / 2, y + w / 2); g.arc(x, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y + h); g.closePath(); };
    win(); g.fillStyle = "#ffd98a"; g.fill();
    g.save(); win(); g.clip(); circ(g, x, y + h * 0.6, w * 0.7); g.fillStyle = "rgba(255,244,200,.7)"; g.fill(); g.restore();
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.moveTo(x - w / 2, y + h * 0.55); g.lineTo(x + w / 2, y + h * 0.55); g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke(); g.strokeStyle = WALNUT; g.lineWidth = lw; g.stroke();
    win(); g.strokeStyle = O; g.lineWidth = lw * 3.4; g.stroke(); win(); g.strokeStyle = WALNUT; g.lineWidth = lw * 2; g.stroke();
  }
  function barnFront() {
    return bake(BN.w, BN.h, (g) => {
      const C = 900, D = BN.door, G = 1700;
      // the two low wings either side, shed roofs sloping down to the outside
      for (const s of [-1, 1]) {
        const X = (x) => (s < 0 ? x : 1800 - x);
        const wall = () => path(g, [[X(52), G], [X(52), 1236], [X(262), 1112], [X(262), G]]);
        wall(); g.fillStyle = HONEY; g.fill(); g.save(); wall(); g.clip(); lapBoards(g, 40, 1100, 1720, 600, 42, s < 0 ? 21 : 22); g.fillStyle = "rgba(110,60,30,.16)"; g.fillRect(X(262) - (s < 0 ? 60 : 0), 1100, 60, 600); g.restore();
        wall(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
        const roof = () => path(g, [[X(290), 1070], [X(24), 1226], [X(30), 1284], [X(290), 1132]]);
        roof(); g.fillStyle = COOPR; g.fill(); g.save(); roof(); g.clip(); shingles(g, 0, 1040, 1800, 1300, 16, COOPRD); g.restore(); roof(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
        beam(g, X(52) - (s < 0 ? 18 : 18), 1250, 36, 390, 7);
      }
      // the main house: honey lap boards round the doorway (a hole)
      const body = () => { path(g, [[230, G], [230, 890], [C, 520], [1570, 890], [1570, G], [C + D.hw, G], [C + D.hw, D.top], [C - D.hw, D.top], [C - D.hw, G]]); };
      body(); g.fillStyle = HONEY; g.fill();
      g.save(); body(); g.clip();
      lapBoards(g, 230, 500, 1340, 1200, 46, 13);
      g.fillStyle = "rgba(110,60,30,.16)"; g.fillRect(1400, 480, 170, 1220);
      g.fillStyle = "rgba(255,240,210,.14)"; g.fillRect(230, 480, 60, 1220);
      g.fillStyle = "rgba(110,60,30,.2)"; g.fillRect(230, 916, 1340, 26);
      g.restore();
      body(); g.strokeStyle = O; g.lineWidth = 12; g.stroke();
      // the stone footing under the walls
      g.save(); g.beginPath(); g.rect(40, 1632, C - D.hw - 40, 68); g.rect(C + D.hw, 1632, 1760 - C - D.hw, 68); g.clip();
      g.fillStyle = STONE; g.fillRect(0, 1632, 1800, 68);
      seed = 5; for (let x = 40; x < 1760; x += 70 + rnd() * 30) { rr(g, x, 1640 + rnd() * 6, 60 + rnd() * 20, 52, 14); g.fillStyle = rnd() < 0.5 ? STONED : "#e6d8c6"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      g.restore();
      // the timber frame: corner posts, the tie beam under the gable, little knee braces, the door posts
      for (const x of [206, 1546]) beam(g, x, 880, 48, 760, 8);
      beam(g, 200, 880, 1400, 48, 8);
      for (const s of [-1, 1]) { g.save(); g.translate(C + s * 590, 990); g.rotate(s * -0.75); beam(g, -16, -90, 32, 180, 6); g.restore(); }
      for (const x of [C - D.hw - 52, C + D.hw]) beam(g, x, 1236, 52, 400, 8);
      // the low swooping roof: cedar shingles, a walnut barge board with a scalloped edge, a ridge cap
      const OUT = [[C, 392], [520, 640], [92, 922]], IN = [[158, 958], [560, 768], [C, 520]];
      for (const s of [-1, 1]) {
        const X = (p) => [s < 0 ? p[0] : 1800 - p[0], p[1]];
        const o = OUT.map(X), n = IN.map(X);
        const rf = () => { g.beginPath(); g.moveTo(...o[0]); g.quadraticCurveTo(...o[1], ...o[2]); g.quadraticCurveTo(X([96, 968])[0], 970, ...n[0]); g.quadraticCurveTo(...n[1], ...n[2]); g.closePath(); };
        rf(); g.fillStyle = COOPR; g.fill(); g.save(); rf(); g.clip(); shingles(g, 0, 370, 1800, 980, 20, COOPRD); g.fillStyle = "rgba(255,220,170,.14)"; g.fillRect(0, 370, 1800, 60); g.restore();
        rf(); g.strokeStyle = O; g.lineWidth = 11; g.stroke();
        for (let t = 0.06; t < 0.97; t += 0.055) { const [px, py] = qpt(n[0], n[1], n[2], t); circ(g, px, py + 16, 15); fs(g, WALNUTL, 5); }
        g.beginPath(); g.moveTo(...n[0]); g.quadraticCurveTo(...n[1], ...n[2]); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = WALNUT; g.lineWidth = 20; g.stroke();
      }
      rr(g, C - 46, 380, 92, 150, 20); fs(g, WALNUT, 9);
      // the weathervane's post and its compass arms (the gold rooster on top rocks live)
      rr(g, C - 9, BN.vane[1], 18, 160, 6); fs(g, GOLD, 6);
      rr(g, C - 120, 318, 240, 14, 6); fs(g, GOLD, 5);
      words(g, "W", C - 150, 324, 40, 40, "#8a5a2a"); words(g, "E", C + 150, 324, 40, 40, "#8a5a2a");
      for (const x of [C - 120, C + 120]) { circ(g, x, 325, 11); fs(g, GOLD, 4); }
      circ(g, C, 366, 18); fs(g, GOLD, 5);
      // the round gable window, glowing, a chick peeking out over the sill
      circ(g, C, 676, 74); fs(g, "#ffd98a", 9);
      g.save(); circ(g, C, 676, 74); g.clip(); circ(g, C, 700, 70); g.fillStyle = "rgba(255,244,200,.7)"; g.fill(); chick(g, C - 8, 704, 32, 4, 1); g.restore();
      rr(g, C - 90, 726, 180, 24, 8); fs(g, WALNUTL, 6);
      circ(g, C, 676, 82); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = WALNUT; g.lineWidth = 14; g.stroke();
      // the name board, an egg each end
      rr(g, C - 310, 770, 620, 96, 18); fs(g, WALNUT, 9); rr(g, C - 292, 784, 584, 68, 12); fs(g, "#fff1d6", 5);
      words(g, "Henny's Hen House", C, 818, 470, 52, WALNUTD);
      egg(g, C - 255, 818, 20, CREAM, 4); egg(g, C + 255, 818, 20, "#f0c79a", 4);
      // arched windows either side, flower boxes of mums under them
      for (const x of [390, 1410]) { archWindow(g, x, 980, 150, 180, 6); flowerBox(g, x - 96, 1166, 192, 6); }
      // the doorway: a walnut arch over a sunburst of honey boards, an egg for a keystone, the lintel
      const AL = [C - D.hw - 60, 1240], AC = [C, 1004], AR = [C + D.hw + 60, 1240];
      g.save(); g.beginPath(); g.moveTo(...AL); g.quadraticCurveTo(...AC, ...AR); g.closePath(); g.clip();
      for (let k = 0; k < 14; k++) { const a0 = Math.PI + k * Math.PI / 14, a1 = a0 + Math.PI / 14; g.beginPath(); g.moveTo(C, 1240); g.lineTo(C + Math.cos(a0) * 600, 1240 + Math.sin(a0) * 600); g.lineTo(C + Math.cos(a1) * 600, 1240 + Math.sin(a1) * 600); g.closePath(); g.fillStyle = k % 2 ? HONEYL : HONEY; g.fill(); g.strokeStyle = HONEYD; g.lineWidth = 4; g.stroke(); }
      g.restore();
      g.beginPath(); g.moveTo(...AL); g.quadraticCurveTo(...AC, ...AR); g.strokeStyle = O; g.lineWidth = 56; g.stroke(); g.strokeStyle = WALNUT; g.lineWidth = 40; g.stroke();
      g.strokeStyle = WALNUTD; g.lineWidth = 4; g.beginPath(); g.moveTo(...AL); g.quadraticCurveTo(...AC, ...AR); g.stroke();
      egg(g, C, 1118, 40, CREAM, 7);
      beam(g, C - D.hw - 60, 1216, D.hw * 2 + 120, 40, 8);
      g.beginPath(); g.moveTo(C - D.hw - 8, G); g.lineTo(C - D.hw - 8, D.top - 8); g.lineTo(C + D.hw + 8, D.top - 8); g.lineTo(C + D.hw + 8, G);
      g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = WALNUTL; g.lineWidth = 18; g.stroke();
      // lanterns on iron brackets either side of the door
      for (const s of [-1, 1]) {
        const px = C + s * (D.hw + 52), lx = C + s * (D.hw + 132);
        g.beginPath(); g.moveTo(px, 1290); g.lineTo(lx, 1290); g.moveTo(px, 1336); g.lineTo(lx - s * 30, 1290); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#5b4b4f"; g.lineWidth = 4; g.stroke();
        lantern(g, lx, 1300, 50, 8);
      }
      // the nesting-box hatch on the left wing: three cubbies of straw and eggs, a hen in one, the lid propped open
      path(g, [[62, 1330], [250, 1330], [238, 1258], [44, 1276]]); fs(g, WALNUTL, 8);
      g.beginPath(); g.moveTo(232, 1330); g.lineTo(226, 1272); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 4; g.stroke();
      beam(g, 60, 1330, 192, 150, 8);
      for (let k = 0; k < 3; k++) {
        const x = 72 + k * 58; rr(g, x, 1346, 52, 100, 8); fs(g, "#6b4229", 5);
        straw(g, x + 26, 1432, 28, 14, 4, 30 + k);
        if (k === 1) hen(g, x + 26, 1404, 22, 3, 1);
        else { egg(g, x + 18, 1420, 10, k ? "#f0c79a" : CREAM, 3); egg(g, x + 34, 1424, 10, CREAM, 3); }
      }
      rr(g, 60, 1474, 192, 22, 6); fs(g, WALNUTD, 6);
      // the right wing: an arched pop-hole, its little door swung open, a cleated ramp down, chicks coming and going
      const ph = () => { g.beginPath(); g.moveTo(1612, 1572); g.lineTo(1612, 1480); g.arc(1662, 1480, 50, Math.PI, 0); g.lineTo(1712, 1572); g.closePath(); };
      ph(); g.fillStyle = "#6b4229"; g.fill(); g.save(); ph(); g.clip(); circ(g, 1662, 1560, 70); g.fillStyle = "rgba(255,210,130,.35)"; g.fill(); chick(g, 1650, 1540, 22, 3, -1); g.restore();
      ph(); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); ph(); g.strokeStyle = WALNUT; g.lineWidth = 12; g.stroke();
      path(g, [[1726, 1440], [1772, 1424], [1772, 1576], [1726, 1572]]); fs(g, WALNUTL, 6);
      const ramp = () => path(g, [[1620, 1570], [1704, 1570], [1612, 1700], [1520, 1700]]);
      ramp(); fs(g, WOOD, 7);
      g.save(); ramp(); g.clip(); for (let k = 1; k < 6; k++) { const y = 1570 + k * 22; rr(g, 1480, y, 320, 9, 3); g.fillStyle = WOODD; g.fill(); } g.restore();
      ramp(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      chick(g, 1618, 1596, 18, 3, -1);
      // round the feet: hay bales, pumpkins, a hen pecking, a basket of eggs, tall sunflowers at the corners
      bale(g, 282, 1560, 170, 108, 7); bale(g, 300, 1468, 140, 94, 7); bale(g, 1300, 1572, 160, 104, 7);
      hen(g, 1468, 1638, 30, 4, -1, true);
      chick(g, 1418, 1676, 14, 3, 1);
      rr(g, 140, 1610, 100, 60, 18); fs(g, "#c99a62", 6); egg(g, 166, 1606, 16, CREAM, 4); egg(g, 192, 1602, 16, "#f0c79a", 4); egg(g, 216, 1608, 15, CREAM, 4);
      g.beginPath(); g.arc(190, 1620, 52, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = "#c99a62"; g.lineWidth = 5; g.stroke();
      pumpkin(g, 470, 1650, 44, PCOLS[0], 7, true); pumpkin(g, 1250, 1664, 30, PCOLS[1], 6); pumpkin(g, 1500, 1520, 24, PCOLS[2], 5);
      sunflower(g, 82, 1196, 54, 100, 1690, 5); sunflower(g, 142, 1300, 42, 120, 1690, 4.5);
      sunflower(g, 1736, 1300, 46, 1712, 1690, 5); sunflower(g, 1662, 1380, 36, 1690, 1690, 4.5);
    }, 1);
  }
  // the rooster on top of the weathervane (gold, facing right, an arrow under its feet), pivoting at RV.px/py
  const RV = { w: 340, h: 280, px: 170, py: 262 };
  function rooster() {
    return bake(RV.w, RV.h, (g) => {
      const GD = "#e8a832";
      path(g, [[24, 232], [300, 232], [300, 220], [330, 238], [300, 256], [300, 244], [24, 244]]); fs(g, GOLD, 5);
      path(g, [[10, 214], [50, 232], [10, 262], [36, 238]]); fs(g, GOLD, 4);
      rr(g, RV.px - 7, 226, 14, 40, 4); fs(g, GOLD, 4);
      for (const x of [150, 188]) { g.beginPath(); g.moveTo(x, 190); g.lineTo(x, 230); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke(); }
      // the tail: three big curling feathers
      for (const [cx, cy, r, a0, a1] of [[110, 120, 74, 2.3, 4.9], [118, 132, 52, 2.4, 5.0], [126, 146, 32, 2.5, 5.1]]) { g.beginPath(); g.arc(cx, cy, r, a0, a1); g.quadraticCurveTo(cx - r * 0.2, cy, cx + r * 0.3, cy + r * 0.5); g.closePath(); fs(g, GOLD, 5); }
      ell(g, 170, 168, 66, 44, -0.15); fs(g, GOLD, 6);
      g.beginPath(); g.ellipse(160, 172, 36, 22, 0.1, 0.1, 2.8); g.strokeStyle = GD; g.lineWidth = 5; g.stroke();
      path(g, [[204, 150], [222, 96], [252, 100], [246, 150]]); fs(g, GOLD, 5);
      for (const [x, y] of [[226, 62], [242, 58], [256, 66]]) { circ(g, x, y, 11); fs(g, GOLD, 4); }
      circ(g, 240, 86, 26); fs(g, GOLD, 5);
      path(g, [[262, 80], [290, 90], [262, 98]]); fs(g, GOLD, 4);
      ell(g, 258, 108, 7, 12); fs(g, GOLD, 3);
      circ(g, 246, 82, 4.5); g.fillStyle = O; g.fill();
      ell(g, 150, 150, 18, 8, -0.4); g.fillStyle = "rgba(255,255,255,.45)"; g.fill();
    }, 1);
  }
  // the nest boxes inside the hen house, along its walls: two rows of cubbies, straw and eggs, hens and chicks, a perch
  function nestBoxes() {
    return bake(900, 720, (g) => {
      shadow(g, 450, 712, 420, 10);
      for (const x of [40, 820]) beam(g, x, 70, 40, 640, 7);
      beam(g, 30, 60, 840, 40, 7);
      rr(g, 80, 100, 740, 540, 10); fs(g, HONEY, 8);
      g.save(); rr(g, 80, 100, 740, 540, 10); g.clip(); lapBoards(g, 80, 100, 740, 540, 36, 41); g.restore();
      const ROWS = [[124, 230], [384, 230]];
      ROWS.forEach(([y, h], r) => {
        for (let c = 0; c < 3; c++) {
          const x = 104 + c * 236; rr(g, x, y, 220, h, 14); fs(g, "#6b4229", 6);
          g.save(); rr(g, x, y, 220, h, 14); g.clip(); circ(g, x + 110, y + h, 150); g.fillStyle = "rgba(255,200,120,.16)"; g.fill(); g.restore();
          straw(g, x + 110, y + h - 40, 92, 34, 5, 50 + r * 3 + c);
          const who = (r * 3 + c) % 4;
          if (who === 1) hen(g, x + 112, y + h - 92, 54, 5, c ? -1 : 1);
          else if (who === 3) { chick(g, x + 82, y + h - 70, 26, 4, 1); egg(g, x + 140, y + h - 66, 24, CREAM, 4); }
          else { egg(g, x + 84, y + h - 64, 24, CREAM, 4); egg(g, x + 134, y + h - 60, 24, "#f0c79a", 4); if (who === 0) egg(g, x + 110, y + h - 80, 22, CREAM, 4); }
        }
        rr(g, 88, y + h, 724, 26, 6); fs(g, WALNUTL, 6);
      });
      // the perch across the front, a chick sitting on it
      rr(g, 20, 650, 860, 30, 15); fs(g, WALNUT, 7);
      for (const x of [60, 840]) beam(g, x - 16, 664, 32, 50, 5);
      chick(g, 620, 620, 26, 4, -1);
      seed = 61; for (let k = 0; k < 14; k++) { const x = 60 + rnd() * 780, y = 696 + rnd() * 14, a = (rnd() - 0.5) * 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 36, y + Math.sin(a) * 6); g.strokeStyle = k % 2 ? HAYD : HAY; g.lineWidth = 5; g.stroke(); }
    }, 1);
  }

  // ---------- the rings: the inside of the hen house and the covered bridge, drawn far to near ----------
  // Each road piece in a drive-through has a ring (track-farm.js): the band of wall and roof between this cross-section
  // and the one beyond it. Heights are in the sprites' scale (ww / 1300 px per world unit), so they meet the front's door.
  const RING = {
    bring: { TW: 1.62, pts: [[-1, 0], [-1, 2600], [-0.6, 3500], [0, 4300], [0.6, 3500], [1, 2600], [1, 0]], tie: 2600,
      near: [184, 126, 74], far: [88, 56, 36], day: [255, 222, 160], DW: 1.3, DH: 2200, wall: [178, 122, 72], win: [1500, 2100], winEvery: 10 },
    cring: { TW: 1.42, pts: [[-1, 0], [-1, 2300], [0, 3300], [1, 2300], [1, 0]], tie: 2300,
      near: [176, 122, 76], far: [84, 56, 38], day: [255, 224, 166], DW: 1.25, DH: 2000, wall: [172, 118, 72], win: [1100, 1700], winEvery: 3 },
  };
  const rgb = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const mixc = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
  const RG = { t: -1, grp: null, have: false, prev: [], px: 0, py: 0, pw: 0, exit: null };
  const buf = [];
  function ring(g, sp, sx, sy, ww, clip, t, cfg) {
    if (t !== RG.t) { RG.t = t; RG.grp = null; RG.exit = null; }
    if (sp.seg !== RG.grp) { RG.grp = sp.seg; RG.have = false; }
    if (!sp.lamp && !sp.exit && ww < 24 && sp.n % 3) return;   // far off, only every third ring: fewer, still seamless bands
    const a = KIT().fade(sp); if (a <= 0) return;
    const vk = ww / 1300, hw = cfg.TW * ww, P = cfg.pts;
    buf.length = 0; for (const [xf, h] of P) buf.push(sx + xf * hw, sy - h * vk);
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width + 40, clip + 20); g.clip(); }
    g.globalAlpha = a;
    const f = clamp((1300 / Math.max(1e-3, vk) - 1500) / 30000, 0, 1) * 0.8;   // darker into the distance
    let c = mixc(cfg.near, cfg.far, f); if (sp.n % 2) c = mixc(c, [0, 0, 0], 0.035);
    if (sp.toExit < 10) c = mixc(c, cfg.day, (1 - sp.toExit / 10) * 0.45);
    if (sp.exit) {   // the back wall: the outline with the open doorway cut out, the doors slid aside, daylight beyond
      const dw = cfg.DW * ww, dh = cfg.DH * vk;
      g.beginPath(); for (let k = 0; k < P.length; k++) k ? g.lineTo(buf[k * 2], buf[k * 2 + 1]) : g.moveTo(buf[0], buf[1]); g.closePath();
      g.rect(sx - dw, sy - dh, dw * 2, dh);
      g.fillStyle = rgb(mixc(cfg.wall, cfg.far, f * 0.6)); g.fill("evenodd");
      const lw = Math.max(1, ww * 0.03);
      g.fillStyle = rgb(mixc(cfg.wall, [236, 182, 120], 0.3));
      for (const s of [-1, 1]) g.fillRect(s < 0 ? sx - dw - ww * 0.3 : sx + dw + ww * 0.02, sy - dh, ww * 0.28, dh);
      g.beginPath(); g.moveTo(sx - dw, sy); g.lineTo(sx - dw, sy - dh); g.lineTo(sx + dw, sy - dh); g.lineTo(sx + dw, sy);
      g.strokeStyle = O; g.lineWidth = lw * 2.2; g.stroke(); g.strokeStyle = "#a8744c"; g.lineWidth = lw * 1.2; g.stroke();
      RG.exit = { x: sx, y: sy - dh * 0.5, r: dw };
    } else if (RG.have) {
      g.beginPath();
      for (let k = 0; k < P.length; k++) k ? g.lineTo(buf[k * 2], buf[k * 2 + 1]) : g.moveTo(buf[0], buf[1]);
      for (let k = P.length - 1; k >= 0; k--) g.lineTo(RG.prev[k * 2], RG.prev[k * 2 + 1]);
      g.closePath(); g.fillStyle = rgb(c); g.fill();
      if (sp.n % cfg.winEvery === 1 && ww > 3) {   // windows: sunlight on the walls between this ring and the next
        const [h1, h2] = cfg.win, pv = RG.pw / 1300;
        g.fillStyle = "rgba(255,226,160,.6)";
        for (const s of [-1, 1]) {
          const xn = sx + s * hw, xf = RG.px + s * cfg.TW * RG.pw;
          g.beginPath(); g.moveTo(xn, sy - h1 * vk); g.lineTo(xn, sy - h2 * vk); g.lineTo(xf, RG.py - h2 * pv); g.lineTo(xf, RG.py - h1 * pv); g.closePath(); g.fill();
        }
      }
    }
    if (sp.lamp && ww > 1.5) {   // a timber frame: the posts and rafters, the tie beam, a pair of lanterns hanging from it
      const lw = Math.max(1, ww * 0.07);
      g.beginPath(); for (let k = 0; k < P.length; k++) k ? g.lineTo(buf[k * 2], buf[k * 2 + 1]) : g.moveTo(buf[0], buf[1]);
      g.moveTo(sx - hw, sy - cfg.tie * vk); g.lineTo(sx + hw, sy - cfg.tie * vk);
      g.strokeStyle = O; g.lineWidth = lw * 1.5; g.stroke(); g.strokeStyle = rgb(mixc([120, 70, 44], cfg.far, f)); g.lineWidth = lw; g.stroke();
      if (ww > 6) for (const s of [-0.5, 0.5]) {
        const lx = sx + s * hw, ly = sy - cfg.tie * vk, ls = ww * 0.16;
        g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx, ly + ls * 0.9); g.strokeStyle = O; g.lineWidth = Math.max(0.8, lw * 0.25); g.stroke();
        if (ls > 1.5) { g.globalAlpha = a * (0.75 + 0.25 * Math.sin(t * 7 + sp.n)); g.drawImage(GLOW, lx - ls * 2, ly + ls * 0.4 - ls * 2, ls * 4, ls * 4); g.globalAlpha = a; lantern(g, lx, ly + ls * 0.9, ls, Math.max(0.8, lw * 0.3)); }
      }
    }
    g.globalAlpha = 1;
    if (clipIt) g.restore();
    RG.prev = buf.slice(); RG.px = sx; RG.py = sy; RG.pw = ww; RG.have = true;
  }

  // ---------- the covered bridge's portal: 1400 x 1100 (1 px = 4.29 world) ----------
  const CB = { w: 1400, h: 1100, hw: 379, top: 634 };
  function bridgePortal() {
    return bake(CB.w, CB.h, (g) => {
      const C = 700, G = 1100, arch = () => { g.lineTo(C - CB.hw, CB.top + 120); g.quadraticCurveTo(C - CB.hw, CB.top, C, CB.top); g.quadraticCurveTo(C + CB.hw, CB.top, C + CB.hw, CB.top + 120); g.lineTo(C + CB.hw, G); };
      // stone abutments down into the water
      for (const x of [C - 640, C + 460]) { rr(g, x, 980, 180, 120, 16); fs(g, STONE, 8); g.save(); rr(g, x, 980, 180, 120, 16); g.clip(); for (let k = 0; k < 6; k++) { rr(g, x + (k % 3) * 62 + (k > 2 ? 30 : 0) - 10, 990 + (k > 2 ? 56 : 0), 56, 48, 12); g.fillStyle = k % 2 ? STONED : "#e8dccb"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); } g.restore(); }
      // the front: honey timber boards round an arched opening (a hole: the inside shows through), walnut posts
      const body = () => { g.beginPath(); g.moveTo(140, G); g.lineTo(140, 520); g.lineTo(C, 250); g.lineTo(1260, 520); g.lineTo(1260, G); g.lineTo(C + CB.hw, G); g.lineTo(C + CB.hw, CB.top + 120); g.quadraticCurveTo(C + CB.hw, CB.top, C, CB.top); g.quadraticCurveTo(C - CB.hw, CB.top, C - CB.hw, CB.top + 120); g.lineTo(C - CB.hw, G); g.closePath(); };
      body(); g.fillStyle = HONEY; g.fill();
      g.save(); body(); g.clip();
      seed = 17; for (let x = 140; x < 1260; x += 40) { g.fillStyle = ["#d49c58", HONEY, "#dfab68", "#cf9652"][(rnd() * 4) | 0]; g.fillRect(x, 250, 40, 900); }
      boards(g, 140, 250, 1120, 900, 40, HONEYD, true);
      g.strokeStyle = "rgba(140,88,44,.4)"; g.lineWidth = 2.5; for (let x = 152; x < 1260; x += 40) { g.beginPath(); for (let y = 250; y <= 1100; y += 24) g.lineTo(x + 10 + Math.sin(y * 0.02 + x) * 3, y); g.stroke(); }
      g.save(); g.beginPath(); g.rect(140, 1020, 1120, 80); g.clip(); g.fillStyle = STONE; g.fillRect(140, 1020, 1120, 80);
      seed = 23; for (let x = 140; x < 1260; x += 64 + rnd() * 26) { rr(g, x, 1026 + rnd() * 6, 56 + rnd() * 18, 66, 14); g.fillStyle = rnd() < 0.5 ? STONED : "#e6d8c6"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      g.restore(); g.restore();
      body(); g.strokeStyle = O; g.lineWidth = 11; g.stroke();
      for (const x of [140, 1220]) beam(g, x, 520, 40, 500, 7);
      beam(g, 140, 600, 1120, 34, 7);
      // the shingled roof overhanging the gable
      for (const s of [-1, 1]) {
        const rf = () => path(g, [[C, 180], [C + s * 640, 540], [C + s * 640, 590], [C, 250]]);
        rf(); g.fillStyle = COOPR; g.fill(); g.save(); rf(); g.clip(); shingles(g, 0, 160, 1400, 600, 16, COOPRD); g.restore(); rf(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
        g.beginPath(); g.moveTo(C, 250); g.lineTo(C + s * 640, 590); g.strokeStyle = O; g.lineWidth = 24; g.stroke(); g.strokeStyle = WALNUT; g.lineWidth = 12; g.stroke();
      }
      // trim round the arch, the name board, a round window in the gable
      g.beginPath(); g.moveTo(C - CB.hw, G); arch(); g.strokeStyle = O; g.lineWidth = 40; g.stroke(); g.strokeStyle = WALNUT; g.lineWidth = 24; g.stroke();
      g.beginPath(); g.moveTo(C - CB.hw, G); arch(); g.strokeStyle = WALNUTD; g.lineWidth = 4; g.stroke();
      rr(g, C - 262, 410, 524, 116, 22); fs(g, WALNUT, 8); rr(g, C - 244, 424, 488, 88, 14); fs(g, "#fff1d6", 5);
      words(g, "Maple Creek", C, 456, 430, 50, WALNUTD); words(g, "Bridge", C, 494, 300, 28, "#8a5a44");
      circ(g, C, 340, 36); fs(g, "#ffe39a", 7);
      g.beginPath(); g.moveTo(C - 36, 340); g.lineTo(C + 36, 340); g.moveTo(C, 304); g.lineTo(C, 376); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      circ(g, C, 340, 44); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = WALNUT; g.lineWidth = 10; g.stroke();
      for (const x of [C - CB.hw - 150, C + CB.hw + 150]) lantern(g, x, 680, 46, 7);
      seed = 9; for (let k = 0; k < 9; k++) maple(g, 300 + rnd() * 800, 300 + rnd() * 240, 16 + rnd() * 10, [ORANGE, RUSSET, GOLDL][k % 3], rnd() * 6, 4);
    }, 1);
  }

  // ---------- the corn: a clump of stalks, leaves arching and drooping, cobs in their husks, tassels on top ----------
  // Never a row of even sticks (Jaime's no-stripes rule): every clump has stalks of very different heights and leans,
  // a darker back layer for depth, a bushy mass of broad leaves at the foot hiding the stalks' bottoms, long leaves
  // drooping across them, cobs and tassels at all heights, here and there a stalk broken over. Five shapes:
  // 0-2 tall, 3 a lower ragged clump, 4 a gappy one with a flopped-over stalk.
  const CORNV = [
    { n: 6, top: [60, 330], spread: 1 }, { n: 7, top: [40, 260], spread: 1 }, { n: 5, top: [90, 380], spread: 1 },
    { n: 6, top: [260, 520], spread: 0.9 }, { n: 4, top: [70, 470], spread: 1.1, flop: true }];
  const CSTALK = [[CORN, CORNL], ["#c9b850", "#e6d880"], ["#d8b85a", "#f2d68a"], [CORNG, "#c8d470"]];
  function cornClump(v) {
    const V = CORNV[v], Wd = 600, Hd = 1000, G = 990;
    return bake(Wd, Hd, (g) => {
      seed = 40 + v * 17;
      ell(g, 300, G, 270, 14); g.fillStyle = "rgba(90,60,20,.25)"; g.fill();
      const leaf = (x, y, s, L, col, droop, lw) => {   // a long ribbon leaf from (x, y) to side s; droop 0 arching up, 1 hanging down
        const ex = x + s * L, ey = y - L * lerp(0.35, -0.75, droop);
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * L * 0.55, y - L * lerp(0.85, 0.15, droop), ex, ey);
        g.quadraticCurveTo(x + s * L * 0.45, y - L * lerp(0.5, -0.05, droop) + 10, x, y + 26); g.closePath(); fs(g, col, lw);
        g.beginPath(); g.moveTo(x + s * 8, y + 2); g.quadraticCurveTo(x + s * L * 0.5, y - L * lerp(0.68, 0.1, droop), ex - s * 8, ey + 3); g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 3; g.stroke();
      };
      const stalks = [];
      for (let k = 0; k < V.n * 2; k++) {   // the back layer first (darker, a little lower), then the front
        const back = k < V.n, j = k % V.n, u = (j + 0.5) / V.n;
        const x = clamp(300 + (u - 0.5) * 320 * V.spread + (rnd() - 0.5) * 50 + (back ? 30 : -10), 110, 490), top = lerp(V.top[0], V.top[1], rnd()) + (back ? 50 : 0);
        const lean = clamp((rnd() - 0.5) * 80, 75 - x, 525 - x);   // the tassel stays well inside the picture
        stalks.push({ back, x, top: clamp(top, 64, 760), lean, col: CSTALK[(rnd() * CSTALK.length) | 0], w: 12 + rnd() * 6, flop: V.flop && !back && j === 1 });
      }
      for (const st of stalks) {
        const { x, top, lean, back, flop } = st, cS = back ? CORND : st.col[0], cL = back ? "#c9ae4e" : st.col[1];
        const at = (y) => x + lean * Math.pow((G - y) / (G - top), 1.6);
        g.beginPath(); g.moveTo(x, G);
        if (flop) { const mid = (top + G) / 2 + 80; g.quadraticCurveTo(at(mid + 60), mid + 40, at(mid), mid); g.quadraticCurveTo(at(mid) + 60, mid - 40, at(mid) + 150, mid + 30); }
        else g.quadraticCurveTo(at((top + G) / 2) - lean * 0.2, (top + G) / 2, at(top), top);
        g.strokeStyle = O; g.lineWidth = st.w + 9; g.stroke(); g.strokeStyle = cS; g.lineWidth = st.w; g.stroke();
        if (!flop) for (let y = G - 90 - rnd() * 40; y > top + 70; y -= 100 + rnd() * 50) { const xx = at(y); g.beginPath(); g.moveTo(xx - st.w * 0.6, y); g.lineTo(xx + st.w * 0.6, y); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
        // leaves up the stalk: arching near the top, drooping lower down (autumn corn), alternating sides
        const nL = 3 + ((rnd() * 3) | 0);
        for (let i = 0; i < nL; i++) {
          const y = lerp(G - 260, top + 60, (i + rnd() * 0.5) / nL); if (flop && y < (top + G) / 2) break;
          const s = (i + (st.x > 300 ? 1 : 0)) % 2 ? 1 : -1, xx = at(y), L = 80 + rnd() * 60;
          const sSafe = (xx + s * L > Wd - 14 || xx + s * L < 14) ? -s : s;
          leaf(xx, y, sSafe, Math.min(L, sSafe > 0 ? Wd - 16 - xx : xx - 16), rnd() < 0.2 ? CORNG : (back ? CORND : (i % 2 ? cS : cL)), clamp(1 - (G - y) / 700 + rnd() * 0.3, 0, 1), 4.5);
        }
        if (!back && !flop && rnd() < 0.75) {   // a cob in its husk, some husks peeled back to show the kernels
          const y = lerp(top + 120, G - 300, rnd()), xx = at(y), s = st.x > 300 ? -1 : 1, open = rnd() < 0.5;
          g.save(); g.translate(xx + s * 14, y); g.rotate(s * (0.3 + rnd() * 0.25));
          ell(g, 0, -34, 18, 46); fs(g, COB, 5);
          g.fillStyle = "#f2b630"; for (let r2 = -70; r2 < 0; r2 += 13) for (const dx of [-8, 0, 7]) { circ(g, dx, r2, 3.4); g.fill(); }
          if (open) { for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, 12); g.quadraticCurveTo(sd * 40, -10, sd * 34, -46); g.quadraticCurveTo(sd * 22, -20, 0, 6); g.closePath(); fs(g, sd < 0 ? "#e8d79a" : "#dcc98a", 4); } }
          else { g.beginPath(); g.moveTo(-20, 10); g.quadraticCurveTo(-26, -40, -4, -66); g.quadraticCurveTo(-8, -20, 0, 12); g.closePath(); fs(g, "#e8d79a", 4);
            g.beginPath(); g.moveTo(20, 10); g.quadraticCurveTo(26, -40, 6, -62); g.quadraticCurveTo(10, -20, 0, 12); g.closePath(); fs(g, "#dcc98a", 4); }
          g.beginPath(); g.moveTo(0, -78); g.quadraticCurveTo(-6, -96, -14, -100); g.moveTo(0, -78); g.quadraticCurveTo(6, -98, 12, -102); g.strokeStyle = "#c98a52"; g.lineWidth = 4; g.stroke();
          g.restore();
        }
        if (!flop) {   // the tassel, a little fan of golden spikes
          const tx = at(top), ty = top, nT = back ? 3 : 5;
          for (let j = 0; j < nT; j++) { const q = j - (nT - 1) / 2; g.beginPath(); g.moveTo(tx, ty + 10); g.quadraticCurveTo(tx + q * 10, ty - 28, tx + q * 20, ty - 38 + Math.abs(q) * 11); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = back ? "#d8b860" : "#f2d07a"; g.lineWidth = 4; g.stroke(); }
        } else { const ex = at((top + G) / 2) + 150, ey = (top + G) / 2 + 110; for (let j = -1; j <= 1; j++) { g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex + 20, ey + 10 + j * 8, ex + 34, ey + 24 + j * 12); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#f2d07a"; g.lineWidth = 4; g.stroke(); } }
      }
      // the bushy foot: broad leaves in a mound, darker inside, so the stalks never stand out as bare sticks
      for (let k = 0; k < 16; k++) {
        const x = 60 + rnd() * 480, y = G - 30 - rnd() * 140, s = x > 300 ? 1 : -1, L = 70 + rnd() * 60;
        leaf(x, y, (k % 3 === 0 ? -s : s), Math.min(L, (k % 3 === 0 ? -s : s) > 0 ? Wd - 16 - x : x - 16), [CORND, CORNG, "#c9ae4e", CORN][k % 4], 0.5 + rnd() * 0.5, 4.5);
      }
      const gr = g.createLinearGradient(0, G - 260, 0, G); gr.addColorStop(0, "rgba(90,60,20,0)"); gr.addColorStop(1, "rgba(90,60,20,.3)");
      g.fillStyle = gr; g.globalCompositeOperation = "source-atop"; g.fillRect(0, G - 260, Wd, 260); g.globalCompositeOperation = "source-over";   // the shade at the foot of the wall
    }, 1.4);
  }
  // a lantern on a post tucked into the corn: a rough post, a crook arm, the lantern hanging (it glows live)
  const LP = { w: 220, h: 720, lamp: [150, 170, 34] };
  function cornLantern() {
    return bake(LP.w, LP.h, (g) => {
      shadow(g, 70, 712, 60, 6);
      g.beginPath(); g.moveTo(58, 712); g.lineTo(62, 110); g.lineTo(84, 110); g.lineTo(86, 712); g.closePath(); fs(g, WOOD, 6);
      g.save(); g.beginPath(); g.rect(58, 110, 30, 602); g.clip(); g.fillStyle = WOODD; g.fillRect(76, 110, 12, 602); g.restore();
      for (const y of [260, 470]) { g.beginPath(); g.moveTo(64, y); g.lineTo(80, y + 14); g.strokeStyle = WOODD; g.lineWidth = 3; g.stroke(); }
      g.beginPath(); g.moveTo(72, 120); g.quadraticCurveTo(110, 80, 150, 96); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(150, 96); g.lineTo(150, 128); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      lantern(g, LP.lamp[0], 130, LP.lamp[2] * 1.6, 6);
      for (let k = 0; k < 3; k++) maple(g, 40 + k * 40, 700, 13, [ORANGE, RUSSET, GOLDL][k], k * 2, 3);
      pumpkin(g, 120, 676, 30, PCOLS[1], 5, true);
    }, 1.4);
  }
  // a tall sunflower that's grown up over the corn: a long stalk, big leaves, two great nodding heads
  function tallSun() {
    return bake(340, 1200, (g) => {
      g.beginPath(); g.moveTo(170, 1196); g.quadraticCurveTo(150, 700, 182, 230); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = "#7aa848"; g.lineWidth = 11; g.stroke();
      g.beginPath(); g.moveTo(176, 420); g.quadraticCurveTo(110, 330, 96, 250); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = "#7aa848"; g.lineWidth = 8; g.stroke();
      for (const [y, a, c] of [[980, -2.6, LEAF], [860, -0.5, "#9bbf5a"], [720, -2.8, LEAF], [600, -0.35, LEAF], [480, -2.5, "#9bbf5a"]]) leafShape(g, 166, y, 96, 34, a, c, 5);
      for (const [x, y, r] of [[96, 210, 70], [196, 150, 92]]) {
        for (let k = 0; k < 18; k++) { const a = k * Math.PI / 9; ell(g, x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, r * 0.36, r * 0.14, a); fs(g, k % 2 ? SUN : "#ffb02a", 4.5); }
        circ(g, x, y, r * 0.5); fs(g, SEED, 5.5);
        g.fillStyle = "#5a3420"; for (let k = 0; k < 18; k++) { const a = k * 2.4, d = Math.sqrt(k / 18) * r * 0.42; circ(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.045); g.fill(); }
        ell(g, x - r * 0.18, y - r * 0.2, r * 0.14, r * 0.08, -0.6); g.fillStyle = "rgba(255,255,255,.3)"; g.fill();
      }
    }, 1.4);
  }
  // ---------- by the road ----------
  function scarecrowBody(g, shirt, p1, p2, hat) {
    rr(g, 220, 250, 22, 450, 8); fs(g, WOOD, 6);
    rr(g, 70, 300, 320, 22, 8); fs(g, WOOD, 6);
    for (const x of [70, 390]) for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(x, 311); g.lineTo(x + (x < 230 ? -1 : 1) * 26 + j * 3, 311 + j * 9); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = HAY; g.lineWidth = 3.5; g.stroke(); }
    path(g, [[120, 296], [340, 296], [320, 470], [140, 470]]); fs(g, shirt, 7);
    rr(g, 150, 330, 46, 40, 6); fs(g, p1, 4); rr(g, 270, 380, 40, 36, 6); fs(g, p2, 4);
    rr(g, 160, 410, 140, 150, 16); fs(g, "#6f9ccf", 7); rr(g, 200, 430, 60, 40, 8); fs(g, "#8fb6e0", 4);
    for (const x of [178, 282]) { g.beginPath(); g.moveTo(x, 410); g.lineTo(x - (x < 230 ? -8 : 8), 300); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#6f9ccf"; g.lineWidth = 6; g.stroke(); }
    for (const x of [175, 255]) for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x + j * 8, 556); g.lineTo(x + j * 8 - 4 + j * 2, 600); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = HAY; g.lineWidth = 3.5; g.stroke(); }
    circ(g, 231, 236, 66); fs(g, "#e8c890", 7);
    for (const x of [206, 256]) { circ(g, x, 228, 8); g.fillStyle = O; g.fill(); }
    for (const x of [192, 270]) { circ(g, x, 252, 9); g.fillStyle = "rgba(255,120,110,.45)"; g.fill(); }
    g.beginPath(); g.moveTo(204, 258); g.quadraticCurveTo(231, 280, 258, 258); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
    for (let k = 0; k < 5; k++) { const x = 210 + k * 10.5, y = 262 + Math.sin(k / 4 * Math.PI) * 8; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y + 6); g.lineWidth = 3; g.stroke(); }
    ell(g, 231, 182, 120, 26); fs(g, HAY, 7); path(g, [[170, 182], [184, 110], [278, 110], [292, 182]]); fs(g, HAY, 7);
    rr(g, 176, 160, 110, 18, 6); fs(g, hat, 4);
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; ell(g, 280 + Math.cos(a) * 16, 150 + Math.sin(a) * 16, 11, 6, a); fs(g, SUN, 3); } circ(g, 280, 150, 11); fs(g, SEED, 3);
  }
  function scarecrowSign(dir) {   // a scarecrow on a pole holding out an arrow sign the way to go
    return bake(460, 700, (g) => {
      shadow(g, 230, 692, 110, 8);
      scarecrowBody(g, RUSSET, GOLDL, TEAL, RUSSET);
      g.save(); g.translate(dir > 0 ? 345 : 115, 520);
      path(g, dir > 0 ? [[-95, -36], [60, -36], [100, 0], [60, 36], [-95, 36]] : [[95, -36], [-60, -36], [-100, 0], [-60, 36], [95, 36]]); fs(g, TRIM, 7);
      words(g, "This way!", dir > 0 ? -12 : 12, 2, 150, 34, BARND);
      g.restore();
    }, 1.5);
  }
  function scarecrow() { return bake(460, 700, (g) => { shadow(g, 230, 692, 100, 8); scarecrowBody(g, TEAL, ORANGE, GOLDL, BARN); }, 1.5); }
  // (round 2) a leafy crown that reads as a TREE, not a ball: one scalloped silhouette, layered scallop bands (light on top,
  // the base colour, a dark underside) and little cupped leaf-cluster marks; cols = [light, base, dark]
  function leafCrown(g, cx, cy, rx, ry, cols, lw, sd, nb) {
    const [lt, base, dk] = cols; nb = nb || 12; seed = sd || 41;
    const pts = []; for (let k = 0; k < nb; k++) { const a = (k / nb) * Math.PI * 2 + (rnd() - 0.5) * 0.3, f = 0.86 + rnd() * 0.16; pts.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]); }
    const sil = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let k = 0; k < nb; k++) { const a = pts[k], b = pts[(k + 1) % nb], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; g.quadraticCurveTo(mx + (mx - cx) * 0.24, my + (my - cy) * 0.24, b[0], b[1]); } g.closePath(); };
    const band = (y0, amp, step, col) => { g.beginPath(); g.moveTo(cx - rx * 1.4, cy + ry * 1.5); g.lineTo(cx - rx * 1.4, y0); for (let x = cx - rx * 1.4; x < cx + rx * 1.4; x += step) g.quadraticCurveTo(x + step / 2, y0 - amp, x + step, y0 + Math.sin(x * 0.05) * amp * 0.25); g.lineTo(cx + rx * 1.4, cy + ry * 1.5); g.closePath(); g.fillStyle = col; g.fill(); };
    sil(); g.fillStyle = lt; g.fill();
    g.save(); sil(); g.clip();
    band(cy - ry * 0.42, ry * 0.2, rx * 0.36, base);
    band(cy + ry * 0.34, ry * 0.2, rx * 0.4, dk);
    ell(g, cx + rx * 0.95, cy + ry * 0.1, rx * 0.55, ry * 1.2); g.fillStyle = "rgba(90,40,20,.13)"; g.fill();   // the shaded side
    // leaf-cluster marks: little cupped strokes in rows, darker than the band they sit on
    g.lineWidth = lw * 0.75;
    for (let r = 0; r < 7; r++) {
      const y = cy - ry * 0.8 + r * ry * 0.27, half = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)) * 0.82;
      for (let x = cx - half + ((r % 2) * rx * 0.12); x < cx + half; x += rx * 0.24) {
        if (rnd() < 0.3) continue;
        const xx = x + (rnd() - 0.5) * rx * 0.08, yy = y + (rnd() - 0.5) * ry * 0.06, s = rx * 0.07;
        g.strokeStyle = y < cy - ry * 0.42 ? base : dk; if (y > cy + ry * 0.34) g.strokeStyle = "rgba(70,30,20,.45)";
        g.beginPath(); g.moveTo(xx - s, yy - s * 0.3); g.quadraticCurveTo(xx, yy + s * 0.8, xx + s, yy - s * 0.3); g.stroke();
      }
    }
    for (let k = 0; k < 6; k++) { const a = -2.3 + rnd() * 1.2, d = 0.45 + rnd() * 0.35; ell(g, cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, rx * 0.09, ry * 0.05, -0.5); g.fillStyle = "rgba(255,250,220,.45)"; g.fill(); }
    g.restore();
    sil(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  const APPLEC = ["#e6d872", "#bdb550", "#8f9442"], AUTC = ["#ffc95e", "#f08a32", "#c9602a"], RUSTC = ["#f6a35a", "#d9673a", "#a8482c"];
  // (round 2) the apple tree: a forked bark trunk you can see, an olive-gold crown, a few red apples with stems, a basket
  // at its foot; v1 is the big orange autumn maple (no apples: leaves drift off it)
  function appleTree(v) {
    return bake(700, 820, (g) => {
      shadow(g, 350, 806, 230, 14);
      trunk(g, [[306, 812], [318, 610], [236, 470], [262, 452], [338, 548], [356, 430], [384, 430], [372, 548], [440, 462], [466, 478], [384, 612], [394, 812]], 7);
      for (const [x, y] of [[250, 812], [448, 812]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + 350) / 2, y - 20, 350, y - 34); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = "#8a5c3c"; g.lineWidth = 7; g.stroke(); }   // roots
      leafCrown(g, 350, 290, 272, 232, v ? AUTC : APPLEC, 7, 31 + v * 9, 13);
      if (!v) {
        seed = 70; for (let k = 0; k < 10; k++) { const a = rnd() * 6.28, d = 0.25 + Math.sqrt(rnd()) * 0.55, x = 350 + Math.cos(a) * 250 * d, y = 300 + Math.sin(a) * 200 * d;
          g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 3, y - 26); g.strokeStyle = "#6f4630"; g.lineWidth = 4; g.stroke();
          circ(g, x, y, 17); fs(g, APPLE, 5); ell(g, x - 6, y - 6, 5, 3, -0.6); g.fillStyle = "rgba(255,255,255,.55)"; g.fill(); leafShape(g, x + 3, y - 22, 18, 7, -0.6, LEAF, 2.5); }
        // a woven basket of apples at its foot
        for (const [x, y] of [[512, 742], [540, 736], [566, 744], [528, 722], [556, 720]]) { circ(g, x, y, 15); fs(g, APPLE, 4); }
        rr(g, 488, 744, 104, 62, 12); fs(g, "#c99a5a", 6); g.save(); rr(g, 488, 744, 104, 62, 12); g.clip(); g.strokeStyle = "#a87444"; g.lineWidth = 4;
        for (let y = 756; y < 806; y += 12) { g.beginPath(); g.moveTo(488, y); g.lineTo(592, y); g.stroke(); } for (let x = 500; x < 592; x += 16) { g.beginPath(); g.moveTo(x, 744); g.lineTo(x, 806); g.stroke(); } g.restore();
        rr(g, 488, 744, 104, 62, 12); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        for (const [x, y] of [[200, 800], [262, 806]]) { circ(g, x, y - 12, 15); fs(g, APPLE, 4.5); }
      }
      seed = 90 + v; for (let k = 0; k < 8; k++) maple(g, 160 + rnd() * 300, 792 + rnd() * 16, 12, [ORANGE, RUSSET, GOLDL][k % 3], rnd() * 6, 3);
    }, 1.25);
  }
  function patch(v) {   // a pumpkin patch: a soil mound, curly vines, big leaves, pumpkins big and small
    return bake(600, 300, (g) => {
      ell(g, 300, 270, 290, 30); fs(g, "#a8743e", 6);
      seed = 50 + v;
      g.strokeStyle = LEAFD; g.lineWidth = 6;
      for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(30 + k * 112, 270); for (let j = 0; j < 4; j++) g.quadraticCurveTo(60 + k * 112 + j * 20, 240 - j * 6, 40 + k * 112 + j * 30, 262); g.stroke(); }
      for (let k = 0; k < 7; k++) { const x = 64 + rnd() * 472, y = 230 + rnd() * 30; g.save(); g.translate(x, y); g.rotate((rnd() - 0.5) * 1.2); g.beginPath(); g.moveTo(0, 0); for (let j = 0; j < 5; j++) { const a = -Math.PI * (0.1 + j * 0.2); g.quadraticCurveTo(Math.cos(a - 0.2) * 50, Math.sin(a - 0.2) * 50, Math.cos(a) * 46, Math.sin(a) * 46); } g.closePath(); fs(g, k % 2 ? LEAF : "#9bbf5a", 4.5); g.restore(); }
      const P = v ? [[140, 220, 66, 0], [330, 200, 92, 2], [490, 232, 48, 1], [240, 250, 34, 0]] : [[160, 200, 96, 0], [370, 226, 60, 1], [500, 240, 40, 2], [60, 250, 32, 0]];
      for (const [x, y, r, c] of P) pumpkin(g, x, y, r, PCOLS[c], 6, r > 50);
    }, 1.6);
  }
  function single(v) { return bake(300, 260, (g) => { shadow(g, 150, 250, 120, 10); pumpkin(g, 150, 160, 90, PCOLS[v], 7, true); }, 1.4); }
  function sunflowers(v) {
    return bake(360, 620, (g) => {
      shadow(g, 180, 612, 130, 9);
      const heads = v ? [[90, 150, 60], [250, 90, 70], [190, 260, 50]] : [[110, 110, 66], [260, 170, 58], [170, 300, 46]];
      for (const [x, y] of heads) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, 450, 180, 620); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = "#7aa848"; g.lineWidth = 7; g.stroke(); }
      leafShape(g, 150, 420, 80, 30, -2.6, LEAF, 5); leafShape(g, 205, 480, 80, 30, -0.4, LEAF, 5); leafShape(g, 160, 540, 80, 30, -2.8, "#9bbf5a", 5);
      for (const [x, y, r] of heads) {
        for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; ell(g, x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, r * 0.36, r * 0.15, a); fs(g, k % 2 ? SUN : "#ffb02a", 4); }
        circ(g, x, y, r * 0.5); fs(g, SEED, 5);
        g.fillStyle = "#5a3420"; for (let k = 0; k < 14; k++) { const a = k * 2.4, d = Math.sqrt(k / 14) * r * 0.42; circ(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.05); g.fill(); }
        ell(g, x - r * 0.18, y - r * 0.2, r * 0.14, r * 0.08, -0.6); g.fillStyle = "rgba(255,255,255,.3)"; g.fill();
      }
    }, 1.5);
  }
  function bales() { return bake(420, 300, (g) => { shadow(g, 210, 292, 200, 10); bale(g, 20, 170, 190, 120, 6); bale(g, 210, 170, 190, 120, 6); bale(g, 110, 56, 200, 118, 6); pumpkin(g, 330, 140, 30, PCOLS[0], 5); }); }
  function roll() {   // a round hay bale: the spiral on its end, straw texture
    return bake(360, 300, (g) => {
      shadow(g, 180, 292, 170, 10);
      rr(g, 60, 40, 260, 250, 40); g.fillStyle = HAY; g.fill(); g.save(); rr(g, 60, 40, 260, 250, 40); g.clip(); g.fillStyle = HAYD; g.fillRect(250, 40, 80, 260); seed = 4; g.strokeStyle = HAYD; g.lineWidth = 3; for (let k = 0; k < 60; k++) { const x = 60 + rnd() * 260, y = 40 + rnd() * 250; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y + (rnd() - 0.5) * 6); g.stroke(); } g.restore();
      rr(g, 60, 40, 260, 250, 40); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      ell(g, 100, 165, 60, 125); fs(g, HAYL, 6);
      g.beginPath(); for (let a = 0; a < 18; a += 0.2) { const r = a * 3.2; g.lineTo(100 + Math.cos(a) * r * 0.48, 165 + Math.sin(a) * r); } g.strokeStyle = HAYD; g.lineWidth = 4; g.stroke();
    });
  }
  function shock() {   // a corn shock: stalks tied in a teepee, a pumpkin at its foot
    return bake(320, 440, (g) => {
      shadow(g, 160, 432, 140, 9);
      seed = 8;
      for (let k = 0; k < 13; k++) { const xb = 40 + k * 20, xt = 150 + (k - 6) * 3; g.beginPath(); g.moveTo(xb, 430); g.lineTo(xt, 40); g.lineTo(xt + 16, 40); g.lineTo(xb + 22, 430); g.closePath(); fs(g, k % 3 ? CORN : CORND, 4); }
      for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(160, 60); g.quadraticCurveTo(160 + (k - 2.5) * 40, 0, 160 + (k - 2.5) * 60, 20 + rnd() * 30); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = CORNL; g.lineWidth = 4; g.stroke(); }
      rr(g, 120, 180, 80, 20, 8); fs(g, "#b8743a", 4);
      pumpkin(g, 230, 390, 44, PCOLS[0], 5, true); pumpkin(g, 92, 404, 28, PCOLS[1], 4.5);
    });
  }
  function leafPile() { return bake(300, 120, (g) => { shadow(g, 150, 112, 140, 8); seed = 12; for (let k = 0; k < 40; k++) { const a = rnd() * Math.PI, r = rnd(); maple(g, 150 + Math.cos(a) * 130 * r, 110 - Math.sin(a) * 80 * r, 13 + rnd() * 8, [ORANGE, RUSSET, GOLDL, "#e8742a"][k % 4], rnd() * 6, 3); } }); }
  function crate() {
    return bake(260, 200, (g) => {
      shadow(g, 130, 192, 120, 8);
      for (const [x, y] of [[70, 74], [110, 64], [150, 70], [190, 76], [90, 50], [170, 52], [130, 40]]) { circ(g, x, y, 24); fs(g, APPLE, 5); ell(g, x - 8, y - 8, 6, 3.5, -0.6); g.fillStyle = "rgba(255,255,255,.5)"; g.fill(); }
      rr(g, 30, 84, 200, 104, 10); fs(g, WOODL, 6); for (const y of [118, 152]) { g.beginPath(); g.moveTo(30, y); g.lineTo(230, y); g.strokeStyle = WOODD; g.lineWidth = 5; g.stroke(); }
      rr(g, 80, 104, 100, 30, 6); fs(g, TRIM, 4); words(g, "Apples", 130, 120, 90, 22, BARND);
    });
  }
  function reeds() { return bake(260, 320, (g) => { seed = 30; for (let k = 0; k < 7; k++) { const x = 40 + k * 30, top = 40 + rnd() * 90; g.beginPath(); g.moveTo(x, 320); g.quadraticCurveTo(x + 6, 200, x + (rnd() - 0.5) * 30, top); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#9cae4a"; g.lineWidth = 4.5; g.stroke(); if (k % 2 === 0) { rr(g, x - 10, top + 10, 20, 60, 10); fs(g, "#8a5a36", 4); } } for (const a of [-2.4, -0.7, -2.0]) leafShape(g, 130, 300, 110, 16, a, "#a8b850", 4); }); }
  function fence() {   // a split-rail fence: two posts, two rough rails with grain, a few leaves at its foot
    return bake(640, 200, (g) => {
      shadow(g, 320, 194, 300, 6);
      for (const y of [70, 128]) { rr(g, 10, y - 14, 620, 28, 10); fs(g, WOOD, 6); g.beginPath(); for (let x = 40; x < 600; x += 70) { g.moveTo(x, y - 4); g.lineTo(x + 40, y - 2); } g.strokeStyle = WOODD; g.lineWidth = 3; g.stroke(); }
      for (const x of [40, 600]) { rr(g, x - 16, 30, 32, 166, 8); fs(g, "#b58350", 6); g.fillStyle = "rgba(90,50,30,.18)"; g.fillRect(x + 4, 34, 10, 158); }
      seed = 2; for (let k = 0; k < 3; k++) maple(g, 120 + k * 170 + rnd() * 50, 186, 12, [ORANGE, RUSSET, GOLDL][k], rnd() * 6, 3);
    });
  }
  function wagon() {   // a hay wagon: plank bed, big red spoked wheels, a heap of hay with pumpkins on it
    return bake(760, 480, (g) => {
      shadow(g, 380, 468, 330, 12);
      const heap = () => { g.beginPath(); g.moveTo(90, 250); g.quadraticCurveTo(140, 70, 380, 60); g.quadraticCurveTo(620, 70, 680, 250); g.closePath(); };
      heap(); g.fillStyle = HAY; g.fill();
      g.save(); heap(); g.clip(); g.fillStyle = HAYD; g.fillRect(500, 40, 200, 220); seed = 6; g.strokeStyle = HAYD; g.lineWidth = 3.5; for (let k = 0; k < 120; k++) { const x = 100 + rnd() * 570, y = 60 + rnd() * 190, a = (rnd() - 0.5) * 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 24, y + Math.sin(a) * 24); g.stroke(); } g.fillStyle = HAYL; ell(g, 280, 110, 120, 30); g.fill(); g.restore();
      heap(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      pumpkin(g, 260, 112, 44, PCOLS[0], 6, true); pumpkin(g, 470, 96, 36, PCOLS[2], 5.5); pumpkin(g, 380, 70, 26, PCOLS[1], 5);
      rr(g, 70, 240, 620, 90, 10); fs(g, BARN, 7); g.save(); rr(g, 70, 240, 620, 90, 10); g.clip(); for (const y of [270, 300]) { g.beginPath(); g.moveTo(70, y); g.lineTo(690, y); g.strokeStyle = BARND; g.lineWidth = 5; g.stroke(); } g.restore();
      rr(g, 280, 256, 200, 50, 10); fs(g, TRIM, 5); words(g, "Hay rides", 380, 282, 180, 30, BARND);
      rr(g, 650, 290, 96, 16, 6); fs(g, WOODD, 5);
      for (const x of [170, 590]) {
        const r = 96, cy = 470 - r;
        circ(g, x, cy, r); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = BARN; g.lineWidth = 14; g.stroke();
        for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; g.beginPath(); g.moveTo(x, cy); g.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke(); }
        circ(g, x, cy, 20); fs(g, "#5b4b4f", 5);
      }
    }, 1.6);
  }
  // (round 2) a farm-market stall for the farm lane: a honey-wood counter, a scalloped rust awning on posts, crates of
  // apples and pumpkins, a shelf of pies and honey jars, a little chalkboard; v picks the goods
  function stall(v) {
    return bake(760, 640, (g) => {
      shadow(g, 380, 628, 350, 12);
      for (const x of [70, 666]) beam(g, x, 120, 26, 500, 5);
      rr(g, 90, 170, 580, 190, 8); fs(g, "#f3e2c4", 6);   // the back board
      g.save(); rr(g, 90, 170, 580, 190, 8); g.clip(); lapBoards(g, 90, 170, 580, 190, 38, 30 + v); g.restore(); rr(g, 90, 170, 580, 190, 8); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      beam(g, 100, 250, 560, 22, 5);   // a shelf of pies and honey jars
      for (let k = 0; k < 5; k++) { const x = 150 + k * 112;
        if ((k + v) % 2) { rr(g, x - 26, 196, 52, 54, 10); fs(g, "#f2b544", 5); rr(g, x - 28, 186, 56, 16, 5); fs(g, "#c99a5a", 4); rr(g, x - 16, 216, 32, 18, 4); fs(g, CREAM, 3); }
        else { ell(g, x, 240, 44, 12); fs(g, "#c98a4a", 5); g.beginPath(); g.ellipse(x, 236, 40, 22, 0, Math.PI, 0); g.closePath(); fs(g, "#e8b066", 5); for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(x + j * 12 - 6, 226); g.lineTo(x + j * 12 + 6, 222); g.strokeStyle = "#b9803f"; g.lineWidth = 3; g.stroke(); } } }
      g.beginPath(); g.moveTo(40, 150); g.lineTo(100, 56); g.lineTo(660, 56); g.lineTo(720, 150);   // the awning
      for (let x = 720; x > 40; x -= 68) g.quadraticCurveTo(x - 34, 210, x - 68, 150);
      g.closePath(); fs(g, v ? "#c96a3e" : "#b9803f", 8);
      g.save(); g.clip(); for (let x = 74; x < 720; x += 68) { g.beginPath(); g.moveTo(x, 56); g.lineTo(x, 150); g.strokeStyle = "rgba(90,40,20,.18)"; g.lineWidth = 4; g.stroke(); } g.restore();
      g.beginPath(); for (let x = 40; x < 720; x += 68) { g.moveTo(x, 150); g.quadraticCurveTo(x + 34, 210, x + 68, 150); } g.strokeStyle = CREAM; g.lineWidth = 9; g.stroke();
      rr(g, 270, 22, 220, 64, 16); fs(g, TRIM, 6); words(g, v ? "Fresh pies" : "Farm market", 380, 54, 190, 34, WALNUTD);
      // the counter, crates on it
      rr(g, 60, 400, 640, 220, 10); fs(g, HONEY, 7); g.save(); rr(g, 60, 400, 640, 220, 10); g.clip(); lapBoards(g, 60, 400, 640, 220, 44, 40 + v); g.restore(); rr(g, 60, 400, 640, 220, 10); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      for (const [x, kind] of [[120, 0], [300, 1], [480, v ? 0 : 2]]) {
        if (kind === 1) { for (const [px, py, r, c] of [[x + 40, 360, 40, 0], [x + 110, 366, 34, 2], [x + 76, 316, 28, 1]]) pumpkin(g, px, py, r, PCOLS[c], 5, true); }
        else for (let j = 0; j < 7; j++) { const px = x + 26 + (j % 4) * 38 + (j > 3 ? 18 : 0), py = j > 3 ? 336 : 360; circ(g, px, py, 19); fs(g, kind ? "#f2c14e" : APPLE, 4.5); ell(g, px - 6, py - 6, 5, 3, -0.6); g.fillStyle = "rgba(255,255,255,.5)"; g.fill(); }
        rr(g, x, 372, 160, 52, 8); fs(g, WOODL, 5); g.beginPath(); g.moveTo(x, 398); g.lineTo(x + 160, 398); g.strokeStyle = WOODD; g.lineWidth = 4; g.stroke();
      }
      rr(g, 520, 470, 140, 110, 10); fs(g, "#5b5450", 6); words(g, v ? "Apple pie" : "Pumpkins", 590, 506, 116, 26, CREAM); words(g, v ? "warm!" : "big ones!", 590, 546, 116, 22, GOLDL);
      lantern(g, 82, 160, 30, 5); lantern(g, 678, 160, 30, 5);
    }, 1.05);
  }
  // (round 3) THE OLD FARM MILL, a wooden smock mill on a far rise (Jaime: "are there any windmills?"): a stone base, a
  // tapered body of honey lap boards with walnut corner posts, a gallery with rails, a shingled cap, a door, little windows;
  // its sails (lattice frames, cream canvas) turn live. Brown and cream, never red, no barn.
  const MILL = { w: 700, h: 1300, hub: [350, 330] };
  function millTower() {
    return bake(MILL.w, MILL.h, (g) => {
      shadow(g, 350, 1288, 300, 14);
      // the brick-and-stone base
      rr(g, 150, 1010, 400, 280, 12); fs(g, STONE, 8);
      g.save(); rr(g, 150, 1010, 400, 280, 12); g.clip(); seed = 61;
      for (let y = 1016, r = 0; y < 1290; y += 46, r++) for (let x = 150 - (r % 2) * 40; x < 550; x += 80) { rr(g, x + 4, y, 72, 40, 10); g.fillStyle = rnd() < 0.5 ? STONED : "#e6d8c6"; g.fill(); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke(); }
      g.restore(); rr(g, 150, 1010, 400, 280, 12); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // the tapered wooden body
      const body = () => path(g, [[176, 1016], [262, 372], [438, 372], [524, 1016]]);
      body(); g.fillStyle = HONEY; g.fill(); g.save(); body(); g.clip(); lapBoards(g, 150, 360, 400, 660, 40, 71);
      g.fillStyle = "rgba(110,60,30,.18)"; g.fillRect(400, 360, 140, 660); g.restore();
      body(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      for (const [xa, xb] of [[262, 176], [438, 524]]) { g.beginPath(); g.moveTo(xa, 372); g.lineTo(xb, 1016); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = WALNUT; g.lineWidth = 16; g.stroke(); }
      // the gallery round the middle
      rr(g, 150, 700, 400, 34, 8); fs(g, WALNUT, 7);
      for (let x = 160; x <= 540; x += 38) { g.beginPath(); g.moveTo(x, 700); g.lineTo(x, 640); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = WALNUTL; g.lineWidth = 4; g.stroke(); }
      g.beginPath(); g.moveTo(146, 640); g.lineTo(554, 640); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = WALNUTL; g.lineWidth = 7; g.stroke();
      // windows and the door
      archWindow(g, 350, 470, 60, 90, 3); archWindow(g, 300, 790, 56, 80, 3);
      g.beginPath(); g.moveTo(300, 1290); g.lineTo(300, 1150); g.arc(350, 1150, 50, Math.PI, 0); g.lineTo(400, 1290); g.closePath(); fs(g, WALNUTD, 7);
      g.beginPath(); g.moveTo(350, 1100); g.lineTo(350, 1290); g.strokeStyle = WALNUT; g.lineWidth = 4; g.stroke(); circ(g, 380, 1210, 6); fs(g, GOLD, 3);
      for (const [x, c] of [[250, 0], [470, 2]]) pumpkin(g, x, 1262, 26, PCOLS[c], 4, true);
      // the boat-shaped shingled cap and the hub block
      const cap = () => { g.beginPath(); g.moveTo(232, 384); g.quadraticCurveTo(240, 250, 350, 222); g.quadraticCurveTo(460, 250, 468, 384); g.closePath(); };
      cap(); g.fillStyle = COOPR; g.fill(); g.save(); cap(); g.clip(); shingles(g, 220, 210, 480, 390, 15, COOPRD); g.restore(); cap(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      rr(g, 222, 372, 256, 26, 8); fs(g, WALNUT, 6);
      circ(g, 350, 216, 14); fs(g, GOLD, 5);
      rr(g, 318, MILL.hub[1] - 34, 64, 68, 14); fs(g, WALNUTD, 6);
    }, 1);
  }
  function millSails() {   // four lattice sails, cream canvas on walnut frames, on a hub (drawn round its centre)
    return bake(900, 900, (g) => {
      const c = 450;
      for (let k = 0; k < 4; k++) {
        g.save(); g.translate(c, c); g.rotate(k * Math.PI / 2);
        rr(g, -9, -440, 18, 440, 6); fs(g, WALNUT, 6);   // the stock
        const sail = () => rr(g, 14, -430, 92, 330, 8);
        sail(); g.fillStyle = "#fff4dc"; g.fill(); g.save(); sail(); g.clip(); g.fillStyle = "rgba(160,100,50,.14)"; g.fillRect(70, -430, 40, 330); g.restore();
        sail(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        g.strokeStyle = WALNUT; g.lineWidth = 5; for (let y = -400; y < -100; y += 50) { g.beginPath(); g.moveTo(14, y); g.lineTo(106, y); g.stroke(); }
        g.beginPath(); g.moveTo(60, -430); g.lineTo(60, -100); g.stroke();
        g.restore();
      }
      circ(g, c, c, 34); fs(g, WALNUTD, 7); circ(g, c, c, 12); fs(g, GOLD, 4);
    }, 1);
  }
  // the hot cider stand: a wooden booth, a scalloped awning, a copper kettle steaming (live), barrels and mugs
  const CIDER = { w: 820, h: 760, steam: [610, 300] };
  function cider() {
    return bake(CIDER.w, CIDER.h, (g) => {
      shadow(g, 410, 748, 380, 12);
      rr(g, 90, 200, 640, 380, 10); fs(g, WOODL, 7); g.save(); rr(g, 90, 200, 640, 380, 10); g.clip(); boards(g, 90, 200, 640, 380, 40, "#d4a86e", true); g.restore();
      for (const x of [90, 710]) { rr(g, x, 150, 26, 600, 8); fs(g, WOODD, 6); }
      g.beginPath(); g.moveTo(50, 230); g.lineTo(110, 100); g.lineTo(710, 100); g.lineTo(770, 230);
      for (let x = 770; x > 50; x -= 80) g.quadraticCurveTo(x - 40, 300, x - 80, 230);
      g.closePath(); fs(g, RUSSET, 8);
      g.beginPath(); g.moveTo(110, 100); g.lineTo(710, 100); g.strokeStyle = TRIM; g.lineWidth = 14; g.stroke();
      rr(g, 220, 30, 380, 90, 20); fs(g, TRIM, 8); words(g, "Hot Apple Cider", 410, 76, 340, 46, BARND);
      rr(g, 70, 470, 680, 280, 12); fs(g, WOOD, 8); g.save(); rr(g, 70, 470, 680, 280, 12); g.clip(); boards(g, 70, 470, 680, 280, 46, WOODD, true); g.restore();
      rr(g, 54, 450, 712, 36, 12); fs(g, WOODD, 7);
      rr(g, 540, 400, 140, 56, 8); fs(g, "#5b4b4f", 6);
      ell(g, 610, 360, 76, 56); fs(g, "#d98a52", 7); g.save(); ell(g, 610, 360, 76, 56); g.clip(); g.fillStyle = "#b96a3a"; g.fillRect(630, 300, 80, 120); g.restore();
      g.beginPath(); g.moveTo(670, 350); g.quadraticCurveTo(720, 330, 720, 300); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = "#d98a52"; g.lineWidth = 9; g.stroke();
      rr(g, 590, 296, 40, 18, 6); fs(g, "#b96a3a", 5);
      for (const [x, col] of [[180, CREAM], [260, GOLDL], [340, TRIM]]) { rr(g, x, 380, 56, 70, 10); fs(g, col, 5); g.beginPath(); g.arc(x + 62, 414, 16, -1.4, 1.4); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); ell(g, x + 28, 386, 22, 6); g.fillStyle = "#c97a3a"; g.fill(); }
      for (const [x, y] of [[430, 420], [470, 410], [450, 390], [490, 426]]) { circ(g, x, y, 20); fs(g, APPLE, 4.5); }
      for (const x of [60, 760]) { ell(g, x, 650, 56, 90); fs(g, "#b98455", 6); g.save(); ell(g, x, 650, 56, 90); g.clip(); for (const y of [600, 700]) { g.fillStyle = "#6b5a52"; g.fillRect(x - 60, y, 120, 12); } g.restore(); }
      pumpkin(g, 200, 700, 40, PCOLS[0], 6, true); pumpkin(g, 620, 706, 34, PCOLS[1], 5);
    }, 1.5);
  }
  // the farmhouse: clapboard walls, a porch, a brick chimney (smoke live), the clock in the gable (hands live),
  // the weathervane on the ridge (its arrow swings live)
  const FH = { w: 1400, h: 1300, clock: [700, 470, 66], chim: [1010, 236], vane: [700, 120] };
  function house() {
    return bake(FH.w, FH.h, (g) => {
      const G = 1300;
      shadow(g, 700, 1290, 620, 14);
      rr(g, 960, 250, 100, 300, 6); fs(g, BRICK, 8); g.save(); rr(g, 960, 250, 100, 300, 6); g.clip(); g.strokeStyle = BRICKD; g.lineWidth = 4; for (let y = 270, r = 0; y < 560; y += 26, r++) { g.beginPath(); g.moveTo(960, y); g.lineTo(1060, y); g.stroke(); for (let x = 960 + (r % 2) * 25; x < 1060; x += 50) { g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x, y); g.stroke(); } } g.restore();
      rr(g, 950, 236, 120, 30, 8); fs(g, BRICKD, 6);
      const walls = () => path(g, [[260, G], [260, 600], [700, 300], [1140, 600], [1140, G]]);
      walls(); g.fillStyle = CLAP; g.fill(); g.save(); walls(); g.clip();
      g.strokeStyle = CLAPD; g.lineWidth = 5; for (let y = 330; y < G; y += 30) { g.beginPath(); g.moveTo(260, y); g.lineTo(1140, y); g.stroke(); }
      g.fillStyle = "rgba(150,100,60,.14)"; g.fillRect(960, 300, 200, 1000); g.restore();
      walls(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      for (const s of [-1, 1]) {
        const rf = () => path(g, [[700, 250], [700 + s * 520, 640], [700 + s * 480, 660], [700, 330]]);
        rf(); g.fillStyle = "#b8553c"; g.fill(); g.save(); rf(); g.clip(); shingles(g, 100, 230, 1300, 680, 17, "#9a4430"); g.restore(); rf(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      }
      circ(g, FH.clock[0], FH.clock[1], FH.clock[2] + 22); fs(g, GOLD, 8);
      g.beginPath(); g.moveTo(700, 252); g.lineTo(700, 90); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      g.beginPath(); g.moveTo(660, 170); g.lineTo(740, 170); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      circ(g, 700, 236, 14); fs(g, GOLD, 5); circ(g, 700, 84, 10); fs(g, GOLD, 4);
      for (const x of [420, 980]) {
        const y = 650;
        for (const s of [-1, 1]) { rr(g, x + s * 66 - (s < 0 ? 34 : 0), y, 34, 150, 6); fs(g, TEAL, 5); }
        rr(g, x - 56, y, 112, 150, 8); fs(g, "#ffe39a", 7);
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 150); g.moveTo(x - 56, y + 75); g.lineTo(x + 56, y + 75); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        rr(g, x - 64, y + 148, 128, 26, 6); fs(g, WOOD, 5); for (let k = 0; k < 4; k++) { circ(g, x - 44 + k * 29, y + 142, 13); fs(g, [ORANGE, GOLDL, RUSSET, GOLDL][k], 4); }
      }
      rr(g, 640, 640, 120, 120, 60); fs(g, "#ffe39a", 7); g.beginPath(); g.moveTo(700, 640); g.lineTo(700, 760); g.moveTo(640, 700); g.lineTo(760, 700); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      path(g, [[200, 900], [1200, 900], [1160, 850], [240, 850]]); fs(g, "#b8553c", 8);
      rr(g, 200, 896, 1000, 26, 6); fs(g, TRIM, 6);
      for (const x of [240, 470, 930, 1160]) { rr(g, x - 14, 920, 28, 330, 6); fs(g, TRIM, 6); }
      rr(g, 640, 1010, 120, 240, 10); fs(g, BARN, 7); circ(g, 740, 1140, 8); fs(g, GOLD, 3);
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; maple(g, 700 + Math.cos(a) * 38, 1070 + Math.sin(a) * 38, 14, [ORANGE, RUSSET, GOLDL][k % 3], a, 3); }
      for (const x of [380, 1020]) { rr(g, x - 70, 1000, 140, 150, 8); fs(g, "#ffe39a", 7); g.beginPath(); g.moveTo(x, 1000); g.lineTo(x, 1150); g.moveTo(x - 70, 1075); g.lineTo(x + 70, 1075); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
      rr(g, 200, 1180, 1000, 22, 6); fs(g, TRIM, 6);
      for (let x = 220; x < 1190; x += 34) if (x < 620 || x > 780) { g.beginPath(); g.moveTo(x, 1200); g.lineTo(x, 1250); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = TRIM; g.lineWidth = 4; g.stroke(); }
      rr(g, 190, 1250, 1020, 30, 6); fs(g, WOOD, 6); for (let k = 0; k < 2; k++) { rr(g, 620 - k * 20, 1262 + k * 18, 160 + k * 40, 20, 4); fs(g, WOODL, 5); }
      pumpkin(g, 580, 1250, 36, PCOLS[0], 6, true); pumpkin(g, 820, 1256, 30, PCOLS[1], 5); pumpkin(g, 860, 1236, 22, PCOLS[2], 5);
      for (const x of [300, 1100]) { rr(g, x - 40, 1210, 80, 50, 10); fs(g, BRICK, 5); crown(g, x, 1190, 60, 34, [[GOLDL, "#e8a832", "#fff0a0"], [RUSSET, "#b84a2c", "#f28a62"]], 7, 4, x); }
      crown(g, 230, 1230, 90, 70, CROWNS[0], 8, 5, 77); crown(g, 1170, 1230, 90, 70, CROWNS[1], 8, 5, 78);
    }, 1);
  }
  // the wind pump: a lattice tower with a platform and a tail (baked); its fan of blades turns live at HUB
  const WP = { w: 520, h: 1200, hub: [260, 150] };
  function pumpTower() {
    return bake(WP.w, WP.h, (g) => {
      shadow(g, 260, 1192, 160, 10);
      const legs = () => { g.beginPath(); g.moveTo(140, 1190); g.lineTo(232, 200); g.moveTo(380, 1190); g.lineTo(288, 200); };
      legs(); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); legs(); g.strokeStyle = "#9aa4b4"; g.lineWidth = 8; g.stroke();
      const xAt = (y, s) => lerp(s < 0 ? 140 : 380, s < 0 ? 232 : 288, (1190 - y) / 990);
      g.beginPath(); for (let y = 1190; y > 260; y -= 150) { const y2 = y - 150; g.moveTo(xAt(y, -1), y); g.lineTo(xAt(y2, 1), y2); g.moveTo(xAt(y, 1), y); g.lineTo(xAt(y2, -1), y2); g.moveTo(xAt(y, -1), y); g.lineTo(xAt(y, 1), y); }
      g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#b9c2cf"; g.lineWidth = 3.5; g.stroke();
      rr(g, 200, 196, 120, 22, 6); fs(g, "#8a94a4", 6);
      path(g, [[280, 140], [470, 110], [500, 180], [470, 200], [280, 162]]); fs(g, BARN, 7); words(g, "FARM", 410, 158, 120, 34, TRIM);
      rr(g, 240, 130, 60, 44, 10); fs(g, "#8a94a4", 6);
      rr(g, 330, 1060, 170, 130, 14); fs(g, WOOD, 6); for (const y of [1090, 1150]) { g.fillStyle = "#6b5a52"; g.fillRect(332, y, 166, 10); }
    }, 1.3);
  }
  function pumpFan() {
    return bake(340, 340, (g) => {
      const c = 170;
      for (let k = 0; k < 18; k++) { g.save(); g.translate(c, c); g.rotate(k * Math.PI / 9); path(g, [[-10, -40], [10, -40], [26, -158], [-10, -160]]); fs(g, k % 2 ? TRIM : "#e8dccb", 4); g.restore(); }
      circ(g, c, c, 110); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); circ(g, c, c, 110); g.strokeStyle = "#9aa4b4"; g.lineWidth = 2.5; g.stroke();
      circ(g, c, c, 28); fs(g, BARN, 6); circ(g, c, c, 10); fs(g, GOLD, 4);
    }, 1.3);
  }
  function silo() {
    return bake(400, 1200, (g) => {
      shadow(g, 200, 1192, 180, 10);
      rr(g, 60, 220, 280, 975, 14); fs(g, "#e8dccb", 9);
      g.save(); rr(g, 60, 220, 280, 975, 14); g.clip();
      for (let y = 280; y < 1200; y += 80) { g.fillStyle = "#cdbfae"; g.fillRect(60, y, 280, 14); }
      g.fillStyle = "rgba(120,90,60,.2)"; g.fillRect(250, 220, 100, 980); g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(74, 220, 30, 980);
      g.restore();
      rr(g, 60, 220, 280, 975, 14); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      const dome = () => { g.beginPath(); g.moveTo(44, 236); g.quadraticCurveTo(60, 70, 200, 60); g.quadraticCurveTo(340, 70, 356, 236); g.closePath(); };
      dome(); fs(g, COOPR, 9);
      g.save(); dome(); g.clip(); g.strokeStyle = COOPRD; g.lineWidth = 7; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(200, 60); g.lineTo(200 + k * 60, 240); g.stroke(); } g.restore();
      dome(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      circ(g, 200, 52, 16); fs(g, GOLD, 5);
      g.strokeStyle = O; g.lineWidth = 5;
      for (let y = 300; y < 1180; y += 40) { g.beginPath(); g.moveTo(290, y); g.lineTo(320, y); g.stroke(); }
      g.beginPath(); g.moveTo(290, 280); g.lineTo(290, 1190); g.moveTo(320, 280); g.lineTo(320, 1190); g.stroke();
    }, 1.2);
  }
  function mazeGate() {   // the way into the maze: towers of hay bales, a board across, pumpkins and corn on top
    return bake(1600, 900, (g) => {
      const C = 800;
      for (const s of [-1, 1]) {
        const x0 = C + s * 540 - 126;
        shadow(g, x0 + 126, 890, 150, 8);
        for (let r = 0; r < 4; r++) bale(g, x0 + (r % 2) * 14 - 6, 770 - r * 118, 252, 118, 7);
        for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x0 + 30 + k * 64, 316); g.quadraticCurveTo(x0 + k * 70, 180, x0 + 30 + k * 60 + s * 20, 120); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = CORN; g.lineWidth = 6; g.stroke(); }
        pumpkin(g, x0 + 80, 290, 50, PCOLS[s < 0 ? 0 : 2], 7, true); pumpkin(g, x0 + 190, 302, 34, PCOLS[1], 6);
      }
      rr(g, C - 560, 150, 1120, 40, 12); fs(g, WOODD, 7);
      rr(g, C - 330, 60, 660, 150, 30); fs(g, TRIM, 9);
      words(g, "Corn Maze", C, 118, 540, 86, BARND); words(g, "find your way!", C, 180, 400, 36, "#8a5a44");
      for (const x of [C - 290, C + 290]) { for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; ell(g, x + Math.cos(a) * 26, 136 + Math.sin(a) * 26, 18, 9, a); fs(g, SUN, 4); } circ(g, x, 136, 18); fs(g, SEED, 4); }
    }, 1);
  }
  function nope() { return bake(360, 300, (g) => { shadow(g, 180, 292, 160, 8); rr(g, 172, 40, 16, 140, 6); fs(g, WOOD, 5); bale(g, 30, 170, 300, 120, 6); rr(g, 70, 30, 220, 76, 14); fs(g, TRIM, 6); words(g, "Dead end!", 180, 68, 190, 36, BARND); pumpkin(g, 300, 160, 26, PCOLS[0], 5); }); }
  function signBoard(a, b, w, h, deco) {
    return bake(w, h, (g) => {
      shadow(g, w / 2, h - 6, w * 0.42, 6);
      for (const x of [w * 0.22, w * 0.78]) { rr(g, x - 9, h * 0.4, 18, h * 0.6 - 4, 8); fs(g, WOODD, 5); }
      rr(g, 12, 18, w - 24, h * 0.52, 22); fs(g, TRIM, 7);
      g.save(); rr(g, 12, 18, w - 24, h * 0.52, 22); g.clip(); g.fillStyle = BARN; g.fillRect(12, 18, w, 16); g.restore();
      rr(g, 12, 18, w - 24, h * 0.52, 22); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      words(g, a, w / 2, 18 + h * 0.2, w - 70, h * 0.14, O);
      if (b) words(g, b, w / 2, 18 + h * 0.38, w - 80, h * 0.11, BARND);
      if (deco) deco(g);
    }, 1.5);
  }
  function hayPile() {
    return bake(360, 200, (g) => {
      shadow(g, 180, 192, 170, 8);
      const heap = () => { g.beginPath(); g.moveTo(10, 192); g.quadraticCurveTo(60, 30, 180, 26); g.quadraticCurveTo(300, 30, 350, 192); g.closePath(); };
      heap(); g.fillStyle = HAY; g.fill(); g.save(); heap(); g.clip(); g.fillStyle = HAYD; g.fillRect(250, 0, 120, 200); seed = 21; for (let k = 0; k < 110; k++) { const x = 20 + rnd() * 320, y = 40 + rnd() * 150, a = (rnd() - 0.5) * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); g.strokeStyle = k % 3 ? HAYD : HAYL; g.lineWidth = k % 3 ? 4.5 : 3.5; g.stroke(); } g.fillStyle = HAYL; ell(g, 140, 70, 70, 18, -0.2); g.fill(); g.fillStyle = "rgba(120,80,20,.18)"; g.fillRect(0, 150, 360, 50); g.restore();
      heap(); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); pumpkin(g, 290, 168, 26, PCOLS[0], 5);
    });
  }
  function pumpsPile() { return bake(300, 180, (g) => { shadow(g, 150, 172, 140, 8); pumpkin(g, 90, 130, 46, PCOLS[0], 6, true); pumpkin(g, 200, 136, 40, PCOLS[1], 6); pumpkin(g, 150, 80, 30, PCOLS[2], 5); }); }
  // THE PUMPKIN REGATTA: a giant hollowed-out pumpkin boat (the waterline at the foot), facing right, a mast for its flag
  const PB = { w: 420, h: 300, mast: [236, 20], num: [118, 224] };
  // (round 2) far more detail: deep ribs with a lit edge each, shading, speckles, a curly stem at the bow, a little patched
  // sail, oars over the rim, a hen skipper peeking out (a generic farm hen, not a cast friend), foam at the waterline
  function pumpBoat(c) {
    return bake(PB.w, PB.h, (g) => {
      const [col, dk, lt] = PCOLS[c], cx = 200, cy = 196, rx = 172, ry = 132, rim = 118, wl = 300;
      const rimW = rx * Math.sqrt(1 - ((rim - cy) / ry) ** 2);
      g.save(); g.beginPath(); g.rect(0, 0, PB.w, wl); g.clip();
      // the hollow seen over the far rim (the flesh-coloured inside wall, seeds stuck to it)
      ell(g, cx, rim, rimW, 26); g.fillStyle = "#e8873a"; g.fill(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      ell(g, cx, rim + 6, rimW * 0.9, 18); g.fillStyle = "#b8521c"; g.fill();
      // the little sail on the mast, swept back: cream canvas, a patch, a maple leaf painted on it
      const sail = () => path(g, [[PB.mast[0] - 4, 44], [PB.mast[0] - 4, rim - 14], [PB.mast[0] - 120, rim - 18]]);
      sail(); g.fillStyle = "#fff4dc"; g.fill(); g.save(); sail(); g.clip(); g.fillStyle = "rgba(160,100,50,.16)"; g.fillRect(PB.mast[0] - 130, 44, 50, 80); rr(g, PB.mast[0] - 40, 78, 26, 22, 4); g.fillStyle = "#f2d2a0"; g.fill(); g.restore();
      sail(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      maple(g, PB.mast[0] - 52, 90, 12, RUSSET, 0.3, 2.5);
      // the hen skipper in the hollow, at the bow, looking ahead
      // an oar each side, resting over the rim
      for (const [x, ang] of [[cx - 118, -0.55], [cx + 132, 0.75]]) { g.save(); g.translate(x, rim - 6); g.rotate(ang); rr(g, -6, -60, 12, 150, 5); fs(g, WOOD, 5); ell(g, 0, 98, 17, 32); fs(g, WOODL, 5); g.restore(); }
      hen(g, 290, rim - 14, 28, 4.5, 1);
      { const hx = 290 + 28 * 0.55, hy = rim - 14 - 28 * 0.62;   // (round 3) a bold red comb and a big beak, so the skipper reads as a hen from afar
        for (const k of [-0.32, 0, 0.32]) { circ(g, hx + k * 28 * 0.85 - 2, hy - 28 * 0.5 - (k ? 0 : 4), 28 * 0.22); fs(g, APPLE, 3.5); }
        circ(g, hx, hy, 28 * 0.48); fs(g, CREAM, 4.5);
        path(g, [[hx + 28 * 0.36, hy - 28 * 0.14], [hx + 28 * 0.95, hy + 28 * 0.04], [hx + 28 * 0.36, hy + 28 * 0.22]]); fs(g, "#ffa834", 3.5);
        ell(g, hx + 28 * 0.3, hy + 28 * 0.42, 28 * 0.12, 28 * 0.2); fs(g, APPLE, 3);
        circ(g, hx + 28 * 0.1, hy - 28 * 0.1, 28 * 0.1); g.fillStyle = O; g.fill(); }
      // the hull: a whole round giant pumpkin with its top cut off, ribbed, sitting low in the water
      const body = () => { g.beginPath(); g.moveTo(cx - rimW, rim); g.ellipse(cx, cy, rx, ry, 0, Math.PI + Math.asin((cy - rim) / ry), -Math.asin((cy - rim) / ry), true); g.ellipse(cx, rim, rimW, 26, 0, 0, Math.PI, false); g.closePath(); };
      body(); g.fillStyle = col; g.fill();
      g.save(); body(); g.clip();
      ell(g, cx + rx * 0.45, cy + 40, rx * 0.85, ry * 0.95); g.fillStyle = dk; g.fill();
      const ribs = [-0.82, -0.56, -0.28, 0, 0.28, 0.56, 0.82];
      for (const k of ribs) {   // each rib: a dark groove with a lit edge beside it
        const rib = (o) => { g.beginPath(); g.moveTo(cx + k * rimW + o, rim + 20); g.quadraticCurveTo(cx + k * rx * 1.12 + o * 1.6, cy + 10, cx + k * rx * 0.75 + o, cy + ry); };
        rib(-9); g.strokeStyle = k < 0.3 ? "rgba(255,236,190,.45)" : "rgba(255,220,170,.22)"; g.lineWidth = 7; g.stroke();
        rib(0); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); rib(2); g.strokeStyle = dk; g.lineWidth = 6; g.stroke();
      }
      ell(g, cx - rx * 0.55, cy - 22, 34, 18, -0.4); g.fillStyle = lt; g.fill(); ell(g, cx - rx * 0.62, cy - 30, 12, 6, -0.4); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
      seed = 40 + c; g.fillStyle = "rgba(120,50,10,.25)"; for (let k = 0; k < 26; k++) { ell(g, cx - rx * 0.8 + rnd() * rx * 1.6, rim + 40 + rnd() * 130, 3, 2, rnd() * 3); g.fill(); }   // speckles
      g.fillStyle = "rgba(60,90,120,.18)"; g.fillRect(0, wl - 46, PB.w, 46);   // the water's shade on the hull
      g.restore();
      body(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      ell(g, cx, rim, rimW, 26); g.save(); g.beginPath(); g.rect(0, rim, PB.w, 60); g.clip(); ell(g, cx, rim, rimW, 26); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = "#ffe2a8"; g.lineWidth = 8; g.stroke(); g.restore();   // the cut rim
      // the stem at the bow: a curly green-brown stalk with a tendril and a leaf
      g.beginPath(); g.moveTo(cx + rimW - 8, rim + 4); g.quadraticCurveTo(cx + rimW + 30, rim - 26, cx + rimW + 22, rim - 58); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = STEM; g.lineWidth = 11; g.stroke();
      g.beginPath(); g.moveTo(cx + rimW + 20, rim - 40); for (let a = 0; a < 9; a += 0.4) g.lineTo(cx + rimW + 34 + Math.cos(a) * (14 - a), rim - 44 + Math.sin(a) * (14 - a)); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.strokeStyle = LEAF; g.lineWidth = 2.5; g.stroke();
      leafShape(g, cx + rimW + 4, rim - 10, 42, 15, -0.3, LEAF, 4);
      // a curly vine trimming the side
      g.beginPath(); for (let x = cx - rimW * 0.8; x < cx + rimW * 0.6; x += 4) g.lineTo(x, rim + 38 + Math.sin(x * 0.08) * 6); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = LEAF; g.lineWidth = 3.5; g.stroke();
      leafShape(g, cx - rimW * 0.4, rim + 40, 34, 13, 0.6, LEAF, 4); leafShape(g, cx + rimW * 0.3, rim + 38, 30, 12, -0.5, "#9bbf5a", 4);
      rr(g, PB.num[0] - 40, PB.num[1] - 30, 80, 60, 14); fs(g, CREAM, 6); rr(g, PB.num[0] - 32, PB.num[1] - 22, 64, 44, 9); g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke();   // the race-number board
      // foam lapping round the waterline
      g.fillStyle = "rgba(255,255,255,.9)"; for (let x = 40; x < 370; x += 26) { circ(g, x, wl - 4 + Math.sin(x) * 2, 13); g.fill(); }
      g.restore();
      // the mast standing in the hollow (its flag flaps live)
      rr(g, PB.mast[0] - 6, PB.mast[1], 12, rim - PB.mast[1] + 6, 5); fs(g, WOODD, 5); circ(g, PB.mast[0], PB.mast[1] - 4, 10); fs(g, GOLD, 4);
    }, 1.4);
  }
  // the finish line: two posts in the water, bunting strung between them, a chequered board, a little lantern each
  function finishLine() {   // (round 3) the board hangs high from a cross beam, so it reads clearly over the boats sailing under it
    return bake(1300, 700, (g) => {
      for (const x of [80, 1220]) { rr(g, x - 20, 70, 40, 630, 10); fs(g, WOOD, 7); g.fillStyle = "rgba(90,50,30,.2)"; g.fillRect(x + 4, 74, 12, 620); lantern(g, x, 26, 36, 6); }
      beam(g, 50, 92, 1200, 34, 7);
      for (const x of [470, 830]) { g.beginPath(); g.moveTo(x, 126); g.lineTo(x, 140); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
      rr(g, 400, 136, 500, 126, 24); fs(g, TRIM, 8);
      g.save(); rr(g, 400, 136, 500, 126, 24); g.clip(); for (let k = 0; k < 20; k++) for (let j = 0; j < 2; j++) if ((k + j) % 2 === 0) { g.fillStyle = O; g.fillRect(400 + k * 25, 136 + j * 13, 25, 13); g.fillRect(400 + k * 25, 236 + (1 - j) * 13, 25, 13); } g.restore();
      rr(g, 400, 136, 500, 126, 24); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      words(g, "Finish!", 650, 200, 420, 62, BARND);
      const sag = (u) => 290 + Math.sin(u * Math.PI) * 70;
      g.beginPath(); for (let u = 0; u <= 1.001; u += 0.02) g.lineTo(80 + u * 1140, sag(u)); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      const cols = [PUMP, GOLDL, RUSSET, CREAM, TEAL];
      for (let k = 0; k < 16; k++) { const u0 = (k + 0.1) / 16, u1 = (k + 0.9) / 16, um = (u0 + u1) / 2; path(g, [[80 + u0 * 1140, sag(u0)], [80 + u1 * 1140, sag(u1)], [80 + um * 1140, sag(um) + 74]]); fs(g, cols[k % 5], 5); }
    }, 1.2);
  }
  // a lane buoy on the millpond: a little round float, red and cream, with a knob on top
  function buoy(v) {
    return bake(100, 110, (g) => {
      ell(g, 50, 92, 44, 12); g.fillStyle = "rgba(255,255,255,.5)"; g.fill();
      circ(g, 50, 60, 36); fs(g, [BARN, PUMP][v], 5);
      g.save(); circ(g, 50, 60, 36); g.clip(); g.fillStyle = CREAM; g.fillRect(0, 50, 100, 18); g.restore();
      circ(g, 50, 60, 36); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 42, 12, 16, 22, 5); fs(g, GOLDL, 4); ell(g, 38, 44, 9, 6, -0.6); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
    });
  }
  // the regatta's start dock out on the pond: a plank deck on posts, a little hut with a flag, bunting, pumpkins, lanterns
  function dock() {
    return bake(1200, 720, (g) => {
      for (const x of [90, 330, 570, 810, 1050]) { rr(g, x - 18, 460, 36, 240, 8); fs(g, WOODD, 6); }
      ell(g, 600, 690, 560, 22); g.fillStyle = "rgba(255,255,255,.4)"; g.fill();
      rr(g, 30, 440, 1140, 60, 10); fs(g, WOOD, 7);
      for (let x = 90; x < 1150; x += 90) { g.beginPath(); g.moveTo(x, 446); g.lineTo(x, 494); g.strokeStyle = WOODD; g.lineWidth = 4; g.stroke(); }
      // the judges' hut
      rr(g, 700, 230, 300, 214, 10); fs(g, HONEY, 7);
      for (let y = 262; y < 440; y += 34) { g.beginPath(); g.moveTo(706, y); g.lineTo(994, y); g.strokeStyle = HONEYD; g.lineWidth = 3; g.stroke(); }
      path(g, [[670, 240], [850, 120], [1030, 240]]); fs(g, "#8a5a36", 7);
      rr(g, 760, 290, 80, 70, 8); fs(g, "#bfe3f2", 5); rr(g, 870, 300, 90, 144, 8); fs(g, CREAM, 5);
      g.beginPath(); g.moveTo(850, 120); g.lineTo(850, 30); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      path(g, [[852, 32], [930, 52], [852, 76]]); fs(g, GOLDL, 5);
      // bunting from a post on the left end over to the hut
      rr(g, 60, 200, 26, 250, 8); fs(g, WOOD, 6); lantern(g, 73, 170, 30, 5);
      const sag = (u) => 230 + Math.sin(u * Math.PI) * 50;
      g.beginPath(); for (let u = 0; u <= 1.001; u += 0.05) g.lineTo(73 + u * 627, sag(u)); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      const cols = [PUMP, GOLDL, TEAL, CREAM, RUSSET];
      for (let k = 0; k < 9; k++) { const u0 = (k + 0.12) / 9, u1 = (k + 0.88) / 9, um = (u0 + u1) / 2; path(g, [[73 + u0 * 627, sag(u0)], [73 + u1 * 627, sag(u1)], [73 + um * 627, sag(um) + 54]]); fs(g, cols[k % 5], 4); }
      for (const [x, c, r] of [[200, 0, 46], [290, 2, 34], [420, 1, 52], [540, 0, 30]]) pumpkin(g, x, 440 - r * 0.8, r, PCOLS[c], 5, true);
      rr(g, 600, 380, 80, 60, 8); fs(g, "#c99a62", 5); g.beginPath(); g.moveTo(600, 410); g.lineTo(680, 410); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
    }, 1.2);
  }
  // the obstacles: a pumpkin rolling across (three colours), a hay bale on the road
  function rollPump(c) { return bake(220, 200, (g) => pumpkin(g, 110, 110, 82, PCOLS[c], 7, true)); }
  function roadBale() { return bake(340, 240, (g) => { shadow(g, 170, 230, 160, 9); bale(g, 20, 70, 300, 160, 7); }); }
  function tractor() {   // the little red tractor far off in the fields
    return bake(160, 110, (g) => {
      rr(g, 30, 40, 70, 40, 8); fs(g, BARN, 3); rr(g, 70, 14, 40, 44, 6); fs(g, BARN, 3); rr(g, 76, 20, 28, 22, 4); fs(g, "#bfe3f2", 2.5);
      rr(g, 30, 22, 8, 24, 3); fs(g, "#5b4b4f", 2);
      circ(g, 110, 82, 24); fs(g, "#5b4b4f", 3); circ(g, 110, 82, 10); fs(g, GOLD, 2.5); circ(g, 42, 90, 15); fs(g, "#5b4b4f", 3); circ(g, 42, 90, 6); fs(g, GOLD, 2);
    }, 1);
  }

  // ---------- the far view: golden-hour sky, autumn hills, golden fields, the autumn tree line ----------
  let sky = null, now = 0, TR = null, SPR = null, DPRn = 1, GLOW = null, LEAVES = null;
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.28);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#7fb6e6"); gr.addColorStop(0.45, "#bcd6ea"); gr.addColorStop(0.75, "#ffd9a6"); gr.addColorStop(1, "#ffbf7e");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const layer = (top, fill, line, extra, lw) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = lw || 2; c.stroke();
    }, 1);
    const TAU = Math.PI * 2;
    const farTop = (x) => h * 0.42 - (Math.sin(x / w * TAU * 2 + 0.4) * 0.5 + 0.5) * h * 0.24 - (Math.sin(x / w * TAU * 6) * 0.5 + 0.5) * h * 0.06;
    const frontTop = (x) => h * 0.5 - (Math.sin(x / w * TAU * 3 + 2.1) * 0.5 + 0.5) * h * 0.15 - (Math.sin(x / w * TAU * 8 + 0.7) * 0.5 + 0.5) * h * 0.03;
    seed = 3;
    // (round 2) the far hills in warm autumn tones, no lavender (Jaime): a hazy soft-ochre range behind, a rust-and-ochre range in
    // front with a quilt of stubble fields, copses of little trees in clumps and along stretches of the crest (never an even
    // fringe of bumps: that read as stitches)
    let farMin = h;
    const copse = (c, top, x0, n, s0, cols, crest) => {
      for (let k = 0; k < n; k++) {
        const x = x0 + k * s0 * (0.9 + rnd() * 0.5), s = s0 * (0.75 + rnd() * 0.5), y = top(x) + (crest ? s * 0.5 : h * (0.03 + rnd() * 0.1)), col = cols[(rnd() * cols.length) | 0];
        farMin = Math.min(farMin, y - s * 2);
        c.fillStyle = col; c.beginPath();
        if (rnd() < 0.35) { c.moveTo(x, y - s * 2); c.lineTo(x + s * 0.55, y); c.lineTo(x - s * 0.55, y); }   // a little spruce
        else { c.moveTo(x - s * 0.1, y); c.quadraticCurveTo(x - s * 0.8, y - s * 0.3, x - s * 0.5, y - s * 1.1); c.quadraticCurveTo(x, y - s * 1.9, x + s * 0.5, y - s * 1.1); c.quadraticCurveTo(x + s * 0.8, y - s * 0.3, x + s * 0.1, y); }   // a rounded broadleaf
        c.closePath(); c.fill();
        c.fillStyle = "rgba(255,230,190,.28)"; c.beginPath(); c.ellipse(x - s * 0.18, y - s * 1.15, s * 0.16, s * 0.3, 0.3, 0, TAU); c.fill();
      }
    };
    const far = A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      const ridge = (top, fill, line, extra) => {
        c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
        if (extra) { c.save(); c.clip(); extra(); c.restore(); }
        c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = 1.6; c.stroke();
      };
      ridge(farTop, "#e0ad7c", "rgba(130,72,40,.38)", () => {   // (hub) a warm hazy soft-ochre range, nothing that reads lavender
        c.beginPath(); for (let x = 0; x <= w; x += 4) c.lineTo(x, farTop(x) + h * 0.035); for (let x = w; x >= 0; x -= 4) c.lineTo(x, farTop(x) + h * 0.075); c.closePath(); c.fillStyle = "rgba(255,214,170,.3)"; c.fill();
        for (let x = 20; x < w; x += 90 + rnd() * 140) copse(c, farTop, x, 3 + ((rnd() * 6) | 0), h * 0.022, ["#c48a5a", "#b97f56", "#cf9660"], false);
      });
      for (let x = 30; x < w; x += 160 + rnd() * 220) copse(c, farTop, x, 6 + ((rnd() * 8) | 0), h * 0.024, ["#c48a5a", "#b97f56"], true);   // stretches of woods along the crest
      ridge(frontTop, "#d9935a", "rgba(122,60,40,.5)", () => {
        for (let k = 0; k < 14; k++) {   // the quilt of fields on the slope: ochre, rust and gold patches with furrow lines
          const x0 = k * w / 14 + rnd() * 20, x1 = x0 + w / 14 * (0.8 + rnd() * 0.5), y0 = frontTop((x0 + x1) / 2) + h * (0.03 + rnd() * 0.04), y1 = y0 + h * (0.06 + rnd() * 0.06);
          c.beginPath(); c.moveTo(x0, y0 + h * 0.01); c.lineTo(x1, y0); c.lineTo(x1 + 8, y1); c.lineTo(x0 - 6, y1 + h * 0.01); c.closePath(); c.fillStyle = ["#e3ad5e", "#c97a4a", "#e8c070", "#cf8a52"][k % 4]; c.fill();
          c.strokeStyle = "rgba(140,70,40,.25)"; c.lineWidth = 1; for (let j = 1; j < 4; j++) { const y = y0 + (y1 - y0) * j / 4; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y - 1); c.stroke(); }
        }
        for (let x = 40; x < w; x += 70 + rnd() * 110) copse(c, frontTop, x, 2 + ((rnd() * 5) | 0), h * 0.03, ["#b0603a", "#a85a48", "#c8783e", "#8f5a4a"], false);
      });
      for (let x = 80; x < w; x += 200 + rnd() * 260) copse(c, frontTop, x, 5 + ((rnd() * 7) | 0), h * 0.032, ["#b0603a", "#8f5a4a", "#c8783e"], true);
    }, 1);
    const midTop = (x) => h * 0.66 - Math.pow(Math.sin(x / w * TAU * 3 + 1) * 0.5 + 0.5, 1.4) * h * 0.22;
    const mid = layer(midTop, "#f2c35a", "rgba(122,78,50,.7)", (c) => {   // the fields: a patchwork of crop rows, golden and russet
      for (let k = 0; k < 9; k++) {
        const x0 = k * w / 9, x1 = x0 + w / 9, col = ["#f2c35a", "#e5a548", "#f6d27a", "#d98a4a", "#ecc05a"][k % 5];
        c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0 + 1, h); c.clip();
        c.fillStyle = col; c.fillRect(x0, 0, x1 - x0 + 1, h);
        c.strokeStyle = "rgba(160,90,40,.35)"; c.lineWidth = 1.2;
        for (let r = 0; r < 14; r++) { c.beginPath(); for (let x = x0; x <= x1; x += 6) c.lineTo(x, midTop(x) + h * (0.03 + r * 0.028) + Math.sin(x * 0.02 + k) * 1.5); c.stroke(); }
        c.restore();
      }
      c.strokeStyle = "rgba(122,78,50,.5)"; c.lineWidth = 1.4; for (let k = 1; k < 9; k++) { const x = k * w / 9; c.beginPath(); c.moveTo(x, midTop(x)); c.lineTo(x + 6, h); c.stroke(); }
    });
    // little hen houses, silos, wind pumps and haystacks standing on the fields (drawn over the field edge, so they stand up off it)
    const mc = mid.getContext("2d"); mc.setTransform(DPR, 0, 0, DPR, 0, 0); mc.lineJoin = "round"; mc.lineCap = "round";
    let midMin = h;
    for (const [u, kind] of [[0.12, 0], [0.37, 1], [0.6, 0], [0.82, 2], [0.95, 1], [0.24, 2]]) {
      const x = u * w, y = midTop(x) + h * 0.06, s = h * 0.1;
      mc.strokeStyle = O; mc.lineWidth = 1.4;
      midMin = Math.min(midMin, y - s * 1.9);
      if (kind === 0) {
        // a little honey-wood hen house (a low wing, a cedar roof, a round window) and a silo with a cedar cap
        mc.fillStyle = HONEYD; mc.fillRect(x - s * 1.45, y - s * 0.45, s * 0.5, s * 0.45); mc.strokeRect(x - s * 1.45, y - s * 0.45, s * 0.5, s * 0.45);
        mc.beginPath(); mc.moveTo(x - s * 0.9, y - s * 0.6); mc.lineTo(x - s * 1.55, y - s * 0.4); mc.lineTo(x - s * 1.5, y - s * 0.3); mc.lineTo(x - s * 0.9, y - s * 0.48); mc.closePath(); mc.fillStyle = COOPR; mc.fill(); mc.stroke();
        mc.fillStyle = HONEY; mc.fillRect(x - s, y - s * 0.72, s * 2, s * 0.72); mc.strokeRect(x - s, y - s * 0.72, s * 2, s * 0.72);
        mc.fillStyle = HONEYD; for (const f of [0.24, 0.48]) mc.fillRect(x - s, y - s * f, s * 2, Math.max(0.8, s * 0.04));
        mc.beginPath(); mc.moveTo(x - s * 1.25, y - s * 0.62); mc.quadraticCurveTo(x - s * 0.6, y - s * 0.85, x, y - s * 1.22); mc.quadraticCurveTo(x + s * 0.6, y - s * 0.85, x + s * 1.25, y - s * 0.62); mc.lineTo(x + s * 1.2, y - s * 0.5); mc.quadraticCurveTo(x + s * 0.6, y - s * 0.7, x, y - s * 1.0); mc.quadraticCurveTo(x - s * 0.6, y - s * 0.7, x - s * 1.2, y - s * 0.5); mc.closePath(); mc.fillStyle = COOPR; mc.fill(); mc.stroke();
        mc.beginPath(); mc.arc(x, y - s * 0.74, s * 0.15, 0, TAU); mc.fillStyle = "#ffe39a"; mc.fill(); mc.stroke();
        mc.beginPath(); mc.moveTo(x - s * 0.28, y); mc.lineTo(x - s * 0.28, y - s * 0.28); mc.arc(x, y - s * 0.28, s * 0.28, Math.PI, 0); mc.lineTo(x + s * 0.28, y); mc.closePath(); mc.fillStyle = WALNUTD; mc.fill(); mc.stroke();
        mc.fillStyle = "#e8dccb"; mc.fillRect(x + s * 1.1, y - s * 1.6, s * 0.45, s * 1.6); mc.strokeRect(x + s * 1.1, y - s * 1.6, s * 0.45, s * 1.6);
        mc.beginPath(); mc.arc(x + s * 1.325, y - s * 1.6, s * 0.225, Math.PI, 0); mc.fillStyle = COOPR; mc.fill(); mc.stroke();
      } else if (kind === 1) {
        mc.beginPath(); mc.moveTo(x - s * 0.3, y); mc.lineTo(x, y - s * 1.7); mc.lineTo(x + s * 0.3, y); mc.strokeStyle = "rgba(90,80,100,.85)"; mc.lineWidth = 1.6; mc.stroke();
        mc.beginPath(); mc.arc(x, y - s * 1.7, s * 0.36, 0, TAU); mc.fillStyle = "rgba(255,250,240,.6)"; mc.fill(); mc.strokeStyle = O; mc.lineWidth = 1.2; mc.stroke();
      } else {   // (round 2) a stack of square bales and two beehive haystacks, not a row of half-circles
        mc.lineWidth = 1;
        for (const [bx, by] of [[0, 0], [0.7, 0], [0.35, -0.42]]) { mc.fillStyle = HAY; mc.fillRect(x + bx * s, y - s * 0.42 + by * s, s * 0.68, s * 0.42); mc.strokeRect(x + bx * s, y - s * 0.42 + by * s, s * 0.68, s * 0.42); mc.fillStyle = HAYD; mc.fillRect(x + bx * s + s * 0.3, y - s * 0.42 + by * s, s * 0.06, s * 0.42); }
        for (const hx of [x + s * 2, x + s * 2.9]) { mc.beginPath(); mc.moveTo(hx - s * 0.4, y); mc.quadraticCurveTo(hx - s * 0.42, y - s * 0.8, hx, y - s * 1.05); mc.quadraticCurveTo(hx + s * 0.42, y - s * 0.8, hx + s * 0.4, y); mc.closePath(); mc.fillStyle = HAY; mc.fill(); mc.stroke(); mc.fillStyle = HAYD; mc.fillRect(hx - s * 0.38, y - s * 0.32, s * 0.76, s * 0.06); }
      }
    }
    const nearTop = (x) => h * 0.84 + Math.sin(x / w * TAU * 5 + 2) * h * 0.03 + Math.sin(x / w * TAU * 13) * h * 0.012;
    const near = layer(nearTop, "#e8a850", O, null);
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, 0); nc.lineJoin = "round"; nc.lineCap = "round";
    let nearMin = h;
    // (round 2) the autumn tree line, in clear tree shapes instead of a row of circles: copses of broadleaf trees with
    // trunks and scalloped crowns, tall golden poplars, dark spruces, and gaps of open field with a fence and a hay stack
    const TCOL = [[ORANGE, "#d97a26", "#ffc478"], [RUSSET, "#b84a2c", "#f28a62"], [GOLDL, "#e8a832", "#fff0a0"], ["#c9b048", "#a8902e", "#efe08a"]];
    const tree = (x, y, s, kind, col) => {
      const [c0, c1, c2] = col;
      nearMin = Math.min(nearMin, y - s * (kind === 1 ? 2.9 : 2.2));
      nc.strokeStyle = O; nc.lineWidth = 1.3;
      if (kind === 2) {   // a spruce: three tiers, the widest at the bottom drawn first so each tier above sits over it
        nc.fillStyle = "#7a5236"; nc.fillRect(x - s * 0.08, y - s * 0.4, s * 0.16, s * 0.4);
        for (let k = 0; k < 3; k++) { const yb = y - s * 0.3 - k * s * 0.5, hw = s * (0.62 - k * 0.15); nc.beginPath(); nc.moveTo(x - hw, yb); nc.lineTo(x, yb - s * 0.85); nc.lineTo(x + hw, yb); nc.closePath(); nc.fillStyle = k % 2 ? "#5f8a62" : "#4f7a56"; nc.fill(); nc.stroke(); }
        return;
      }
      nc.fillStyle = "#7a5236"; nc.fillRect(x - s * 0.09, y - s * 0.75, s * 0.18, s * 0.75); nc.strokeRect(x - s * 0.09, y - s * 0.75, s * 0.18, s * 0.75);
      const crownPath = () => {
        nc.beginPath();
        if (kind === 1) { nc.moveTo(x, y - s * 2.9); nc.quadraticCurveTo(x + s * 0.55, y - s * 1.9, x + s * 0.32, y - s * 0.7); nc.quadraticCurveTo(x, y - s * 0.55, x - s * 0.32, y - s * 0.7); nc.quadraticCurveTo(x - s * 0.55, y - s * 1.9, x, y - s * 2.9); }   // a poplar flame
        else { const n = 7, cy0 = y - s * 1.45, P = (k, r) => { const a = (k / n) * TAU - Math.PI / 2; return [x + Math.cos(a) * s * 0.85 * r, cy0 + Math.sin(a) * s * 0.78 * r]; };
          const p0 = P(0, 1); nc.moveTo(p0[0], p0[1]); for (let k = 0; k < n; k++) { const c = P(k + 0.5, 1.3), q = P(k + 1, 1); nc.quadraticCurveTo(c[0], c[1], q[0], q[1]); } }
        nc.closePath();
      };
      crownPath(); nc.fillStyle = c0; nc.fill();
      nc.save(); crownPath(); nc.clip(); nc.fillStyle = c1; nc.beginPath(); nc.moveTo(x - s * 1.4, y); nc.lineTo(x - s * 1.4, y - s * 1.2); for (let k = 0; k < 4; k++) nc.quadraticCurveTo(x - s * 1.4 + (k + 0.5) * s * 0.7, y - s * 1.45, x - s * 1.4 + (k + 1) * s * 0.7, y - s * 1.2); nc.lineTo(x + s * 1.4, y); nc.closePath(); nc.fill();
      nc.fillStyle = c2; nc.beginPath(); nc.ellipse(x - s * 0.3, y - s * (kind === 1 ? 2.1 : 1.85), s * 0.2, s * 0.13, -0.5, 0, TAU); nc.fill(); nc.restore();
      crownPath(); nc.stroke();
    };
    for (let x = 14; x < w - 14;) {
      const r = rnd(), y0 = nearTop(x) + 3;
      if (r < 0.5) {   // a copse: a few broadleaf trees, a poplar or a spruce among them
        const n = 2 + ((rnd() * 4) | 0); let xx = x;
        for (let k = 0; k < n && xx < w - 14; k++) { const s = h * (0.05 + rnd() * 0.035), kind = rnd() < 0.2 ? 1 : rnd() < 0.18 ? 2 : 0; tree(xx, nearTop(xx) + 3, s, kind, TCOL[(rnd() * 4) | 0]); xx += s * (1.3 + rnd() * 0.6); }
        x = xx + 10 + rnd() * 30;
      } else if (r < 0.7) { tree(x, y0, h * (0.06 + rnd() * 0.03), 1, TCOL[2 + ((rnd() * 2) | 0)]); x += 18 + rnd() * 30; }   // a lone poplar
      else if (r < 0.85) {   // open field: a stretch of split-rail fence
        const len = 40 + rnd() * 50; nc.strokeStyle = "#8a5a36"; nc.lineWidth = 1.4;
        for (const f of [0.012, 0.03]) { nc.beginPath(); for (let xx = x; xx <= x + len; xx += 4) nc.lineTo(xx, nearTop(xx) + 3 - h * f); nc.stroke(); }
        for (let xx = x; xx <= x + len; xx += 12) { nc.beginPath(); nc.moveTo(xx, nearTop(xx) + 3); nc.lineTo(xx, nearTop(xx) + 3 - h * 0.04); nc.stroke(); }
        x += len + 12;
      } else {   // a beehive haystack and a little bale
        const s = h * 0.05; nc.strokeStyle = O; nc.lineWidth = 1.2;
        nc.beginPath(); nc.moveTo(x - s * 0.6, y0); nc.quadraticCurveTo(x - s * 0.62, y0 - s * 1.1, x, y0 - s * 1.45); nc.quadraticCurveTo(x + s * 0.62, y0 - s * 1.1, x + s * 0.6, y0); nc.closePath(); nc.fillStyle = HAY; nc.fill(); nc.stroke();
        nc.fillStyle = HAYD; nc.fillRect(x - s * 0.58, y0 - s * 0.45, s * 1.16, s * 0.1);
        nc.fillStyle = HAY; nc.fillRect(x + s * 0.8, y0 - s * 0.5, s * 0.9, s * 0.5); nc.strokeRect(x + s * 0.8, y0 - s * 0.5, s * 0.9, s * 0.5);
        x += s * 2.4 + 14;
      }
    }
    const hh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,220,170,0)"); gr.addColorStop(0.4, "rgba(255,220,170,.45)"); gr.addColorStop(1, "rgba(255,220,170,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, Math.min(farMin, span(farTop, -1)), span(midTop, 1)), crop(mid, Math.min(midMin, span(midTop, -1)), span(nearTop, 1)), crop(near, Math.min(nearMin, span(nearTop, -1)), h)];
    const ts = H * 0.04, trac = A.bake(Math.ceil(ts * 1.5 * DPR), Math.ceil(ts * DPR), (c) => { c.drawImage(SPR.tractor, 0, 0, SPR.tractor.width, SPR.tractor.height, 0, 0, ts * 1.5 * DPR, ts * DPR); }, 1);
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, midTop, trac, ts,
      sun: SC.sunArt(H * 0.5 * DPR / 200), clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.13, 0.17, 0.22][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    g.drawImage(sky.grad, 0, 0, sky.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    const sr = H * 0.25, sunX = mod(W * 0.7 - skyX * 0.05, W * 1.6) - W * 0.3;   // the golden-hour sun, low and big
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.6 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    for (let i = 0; i < 5; i++) {
      const farC = i < 3, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.53 + 60 - skyX * sp + t * (farC ? 3 : 6), W + cw * 2) - cw;
      g.globalAlpha = farC ? 0.8 : 0.92; g.drawImage(cl.img, px(x, DPR), px(horizon * (farC ? 0.06 + (i % 3) * 0.1 : 0.03 + (i % 2) * 0.14), DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    KIT().birds(g, W, H, horizon, t, skyX, 3, "rgba(110,70,80,.7)");
    const hy = horizon - sky.h + 2;
    [0.08, 0.2, 0.4].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y, sky.w, L.h); }
      if (li === 1) {   // the little red tractor puttering along the fields, puffing
        const lx = mod(t * 9, sky.w), y = hy + sky.midTop(lx) + sky.h * 0.12;
        for (let k = -1; k <= 1; k++) {
          const sx = off + lx + k * sky.w; if (sx < -60 || sx > W + 60) continue;
          g.drawImage(sky.trac, sx - sky.ts * 0.75, y - sky.ts, sky.ts * 1.5, sky.ts);
          KIT().smoke(g, sx - sky.ts * 0.45, y - sky.ts * 0.85, sky.ts * 0.2, t * 2, 0);
        }
      }
    });
    g.fillStyle = GROUND[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }

  // ---------- the road ----------
  const GROUND = ["#e9bb5c", "#e2b254"], DIRT = ["#c99a58", "#c19152"], SOIL = ["#d49a52", "#cc914c"], ROAD = ["#d5cabf", "#cdc1b5"],
    KERB = ["#e8513f", "#fffaf3"], VERGE = "#c98d4a", PAINT = "#fffaf3", PLANK = ["#c99560", "#bd8a56"], FLOOR = ["#b07a4a", "#a87245"],
    BEAM = "#8a5a36", CREEK = ["#62b8de", "#58aed6"], LEAFC = ["#e0703a", "#c94f2e", "#f2a33a", "#d98a2a"];
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  // stubble and fallen leaves on the ground (cheap: a few tiny flat rects a piece, none far off)
  const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  function litter(g, x1, y1, w1, x2, y2, w2, i, W, z) {
    const dy = y1 - y2; if (dy < 0.7) return;
    for (let k = 0; k < 7; k++) {
      const a = hsh(i * 5 + k), side = a < 0.5 ? -1 : 1, q = hsh(i * 7 + k + 1), off = 1.24 + q * q * 4.5, x = x1 + side * w1 * off;
      if (x < -4 || x > W + 4) continue;
      if (k < 3 && z !== "maze") { const rw = Math.max(1.2, w1 * (0.03 + a * 0.03)), rh = Math.max(1, Math.min(dy * 0.9, rw * 0.45)); g.fillStyle = LEAFC[k % 4]; g.fillRect(x - rw / 2, y2 + dy * 0.1, rw, rh); }
      else { const rw = Math.max(0.8, w1 * 0.008), rh = Math.max(1, Math.min(dy * 2.2, w1 * 0.05)); g.fillStyle = z === "maze" ? "#a8803e" : "#c99a3e"; g.fillRect(x - rw / 2, y1 - rh, rw, rh); }
    }
  }
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (s.deck) {   // the covered bridge: the creek right across underneath, planks, a dark beam at the edge
      g.fillStyle = CREEK[mod(Math.floor(i / 3 - now * 4), 2)]; g.fillRect(0, y2, W, y1 - y2);
      if (mod(i, 5) === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 + mod(i * 0.41, 3), 2.4 + mod(i * 0.41, 3), "rgba(255,255,255,.5)");
      if (mod(i, 7) === 3) pair(g, x1, y1, w1, x2, y2, w2, 3.2 + mod(i * 0.7, 2), 3.3 + mod(i * 0.7, 2), LEAFC[i % 4]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.7, PLANK[(i + 1) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.7, 1.7 + o * 2, O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#a87444");
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.8)");
      return;
    }
    if (z === "barn") {   // the hen house floor: wide boards, straw strewn about
      g.fillStyle = FLOOR[i % 2]; g.fillRect(0, y2, W, y1 - y2);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.03, BEAM);
      if (i % 3 === 0) pair(g, x1, y1, w1, x2, y2, w2, 0.3 + hsh(i) * 0.4, 0.36 + hsh(i) * 0.4, HAYD);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.6)");
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    const k5 = Math.floor(i / 5) % 2;
    g.fillStyle = (z === "maze" ? DIRT : z === "patch" ? SOIL : GROUND)[k5]; g.fillRect(0, y2, W, y1 - y2);
    if (s.creek) {   // the banks down to the creek, the water off to both sides
      const wx = 1.6 + s.creek * 6;
      pair(g, x1, y1, w1, x2, y2, w2, 1.18, wx, "#c99a62");
      pair(g, x1, y1, w1, x2, y2, w2, wx, wx + 30, CREEK[mod(Math.floor(i / 3 - now * 4), 2)]);
      pair(g, x1, y1, w1, x2, y2, w2, wx, wx + o * 3, O);
      if (s.pond) {   // the millpond: glints drifting, lily pads, the pond's rushes along the causeway's edge
        if (mod(i, 4) === 1) pair(g, x1, y1, w1, x2, y2, w2, 3.4 + mod(i * 0.37 + now * 0.3, 6), 3.9 + mod(i * 0.37 + now * 0.3, 6), "rgba(255,255,255,.45)");
        if (mod(i, 7) === 2) pair(g, x1, y1, w1, x2, y2, w2, 2.8 + mod(i * 0.61, 4), 3.3 + mod(i * 0.61, 4), "#7fb04e");
        if (mod(i, 11) === 5) pair(g, x1, y1, w1, x2, y2, w2, 5.5 + mod(i * 0.29, 5), 6.2 + mod(i * 0.29, 5), "#8cbc58");
        pair(g, x1, y1, w1, x2, y2, w2, 1.6, 1.9, i % 2 ? "#a8b45a" : "#9aa852");   // the causeway's grassy top
      }
    } else if (z !== "maze") litter(g, x1, y1, w1, x2, y2, w2, i, W, z);
    if (z === "maze") pair(g, x1, y1, w1, x2, y2, w2, 1.2, 1.55, "rgba(90,60,20,.22)");   // the corn's shade on the ground
    if (s.lane) { farmLane(g, s, x1, y1, w1, x2, y2, w2, o); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  // (round 3) THE FARM LANE through the market up to the hen house (Jaime: moss and fancy setts didn't fit a dry farm):
  // packed warm earth, two darker wheel ruts, a strip of dry grass along the crown, straw and pebbles strewn about, grassy
  // verges with tufts
  const EARTH = ["#d2a066", "#caa062"], RUT = "rgba(130,80,40,.28)", CROWN = ["#c9b05e", "#bfa656"], VERGEG = ["#b9b45a", "#aaa852"];
  function farmLane(g, s, x1, y1, w1, x2, y2, w2, o) {
    const i = s.i, dy = y1 - y2;
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.22, VERGEG[Math.floor(i / 3) % 2]);   // the grassy verge
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, EARTH[Math.floor(i / 4) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 0.97, 1.0, "rgba(120,80,40,.22)");   // a soft dark edge where the earth meets the grass
    pair(g, x1, y1, w1, x2, y2, w2, 0.36, 0.56, RUT);   // the wheel ruts
    if (dy > 1.4) pair(g, x1, y1, w1, x2, y2, w2, 0.4, 0.43, "rgba(110,65,30,.25)");
    poly(g, x1 - w1 * 0.07, y1, x1 + w1 * 0.07, y1, x2 + w2 * 0.07, y2, x2 - w2 * 0.07, y2, CROWN[Math.floor(i / 2) % 2]);   // dry grass along the crown
    if (dy < 1.2) { pads(g, s, x1, y1, w1, x2, y2, w2); return; }
    const P = (pc, u) => [lerp(x1, x2, pc) + u * lerp(w1, w2, pc), lerp(y1, y2, pc)];
    // straw wisps and pebbles: a few short strokes and dots, different on every piece
    g.lineWidth = Math.max(0.8, w1 * 0.006); g.lineCap = "round";
    for (let k = 0; k < 5; k++) {
      const h1 = hsh(i * 11 + k), h2 = hsh(i * 13 + k + 5), u = (h1 * 2 - 1) * 0.95, [x, y] = P(h2, u), L = lerp(w1, w2, h2) * (0.03 + hsh(i + k * 7) * 0.03);
      if (k < 3) { g.strokeStyle = k % 2 ? HAYL : HAY; g.beginPath(); g.moveTo(x - L, y); g.lineTo(x + L, y - L * 0.2 * (k - 1)); g.stroke(); }
      else if (dy > 3) { g.fillStyle = k % 2 ? "#e8d2b0" : "#a88a6a"; g.beginPath(); g.ellipse(x, y, L * 0.4, Math.max(0.5, Math.min(dy * 0.2, L * 0.2)), 0, 0, Math.PI * 2); g.fill(); }
    }
    if (dy > 3 && i % 3 === 0) for (const sd of [-1, 1]) {   // grass tufts on the verge
      const [x, y] = P(0.5, sd * (1.08 + hsh(i + sd) * 0.08)), L = w1 * 0.025;
      g.strokeStyle = "#8f9a46"; g.beginPath(); for (const a of [-0.5, 0, 0.5]) { g.moveTo(x, y); g.lineTo(x + a * L, y - L * 1.4); } g.stroke();
    }
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  // boost pads: a russet pad, chevrons in harvest colours lighting up one after another
  const PADC = [GOLD, PUMP, GOLDL, "#ff9c3a"];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, "#a8402e");
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]].forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  function sway(g, m, sx, sy, w, clip, k) {
    const h = w * m[0].height / m[0].width;
    if (sy - h > clip || w < 1.5 || sx + w < 0 || sx - w > g.canvas.width / DPRn) return;
    if (w < 14) k = 0;
    const clipIt = clip < sy; if (clipIt) { g.save(); g.beginPath(); g.rect(sx - w * 2, sy - h * 2, w * 4, clip - sy + h * 2); g.clip(); }
    if (k) { g.save(); g.translate(sx, sy); g.transform(1, 0, k, 1, 0, 0); g.drawImage(A.pick(m, w * DPRn), -w / 2, -h, w, h); g.restore(); }
    else g.drawImage(A.pick(m, w * DPRn), sx - w / 2, sy - h, w, h);
    if (clipIt) g.restore();
  }
  let cornN = 0;
  // (fence sweep) roadside fences run ALONG the road's edge, post to post (js/scenery.js KIT.fence), not as pictures facing you
  const FENCES = { fence: { kinds: ["fence"], W: 1500, h: 390, pw: 75, post: "#b58350", cap: null, every: 3, rails: [[300, 66, WOOD, 0], [160, 66, WOOD, 0]] } };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    if (FENCES[sp.kind]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[sp.kind]);
    DPRn = DPR;
    if (k === "bring" || k === "cring") { ring(g, sp, sx, sy, ww, clip, t, RING[k]); return true; }
    if (k === "f_lantern") {   // the lantern in the corn, flickering warm in the shade
      draw(SP.f_lantern, sx, sy, ww, clip);
      const u = ww / LP.w, h = ww * LP.h / LP.w, ly = sy - h + (130 + LP.lamp[2] * 1.6 * 0.6) * u; if (ww < 4 || ly > clip) return true;
      const r = LP.lamp[2] * u * (3.2 + Math.sin(t * 7 + sp.ph) * 0.25 + Math.sin(t * 11.3 + sp.ph) * 0.15);
      g.globalAlpha = 0.8; g.drawImage(GLOW, sx + (LP.lamp[0] - LP.w / 2) * u - r, ly - r, r * 2, r * 2); g.globalAlpha = 1;
      return true;
    }
    if (k === "f_tallsun") { sway(g, SP.f_tallsun, sx, sy, ww, clip, Math.sin(t * 1.2 + sp.ph) * 0.05); return true; }
    if (k === "corn0" || k === "corn1" || k === "corn2" || k === "f_corn3" || k === "f_corn4") {
      if (sx + ww < 0 || sx - ww > g.canvas.width / DPR) return true;
      if (sp.row && ww < 30 && !sp.end) return true;          // far off, the inner row is enough
      if (ww < 10 && (cornN++ % 2)) return true;              // and further still, every third clump (they overlap anyway)
      sway(g, SP[k], sx, sy, ww, clip, Math.sin(t * 1.3 + sp.ph + sx * 0.002) * 0.035);
      return true;
    }
    if (k === "barn" || k === "cport" || k === "mgate") {
      const a = KIT().fade(sp); if (a <= 0) return true;
      g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip);
      if (k === "barn") {   // the gold rooster on the weathervane, rocking gently in the breeze
        const u = ww / BN.w, top = sy - ww * BN.h / BN.w, vw = RV.w * u;
        if (vw > 3) {
          const cl = KIT().clipTo(g, clip);
          g.save(); g.translate(sx + (BN.vane[0] - BN.w / 2) * u, top + BN.vane[1] * u); g.rotate(Math.sin(t * 0.9) * 0.07 + Math.sin(t * 2.3) * 0.025);
          g.drawImage(A.pick(SP.frooster, vw * DPR), -RV.px * u, -RV.py * u, vw, RV.h * u); g.restore();
          if (cl) g.restore();
        }
      }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "house") {
      const a = KIT().fade(sp); if (a <= 0) return true;
      g.globalAlpha = a;
      const u = ww / FH.w, top = sy - ww * FH.h / FH.w, x0 = sx - ww / 2;
      if (top < clip) KIT().smoke(g, x0 + FH.chim[0] * u, top + FH.chim[1] * u, 50 * u, t, 0.3);
      draw(SP.house, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      KIT().clock(g, SP.fclk, x0 + FH.clock[0] * u, top + FH.clock[1] * u, FH.clock[2] * u);
      // the weathervane: a gold arrow with a pumpkin on its tail, swinging round in the breeze
      const vx = x0 + FH.vane[0] * u, vy = top + FH.vane[1] * u, ang = Math.sin(t * 0.45) * 0.9 + Math.sin(t * 1.7) * 0.15, L = 110 * u, c = Math.cos(ang);
      if (L > 2) {
        g.lineCap = "round"; g.beginPath(); g.moveTo(vx - c * L, vy); g.lineTo(vx + c * L, vy); g.strokeStyle = O; g.lineWidth = Math.max(1.5, 14 * u); g.stroke(); g.strokeStyle = GOLD; g.lineWidth = Math.max(0.8, 7 * u); g.stroke();
        g.beginPath(); g.moveTo(vx + c * L * 1.3, vy); g.lineTo(vx + c * L * 0.95, vy - 24 * u); g.lineTo(vx + c * L * 0.95, vy + 24 * u); g.closePath(); g.fillStyle = GOLD; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, 5 * u); g.stroke();
        g.beginPath(); g.ellipse(vx - c * L * 1.1, vy, Math.max(1, Math.abs(c) * 26 * u), 22 * u, 0, 0, Math.PI * 2); g.fillStyle = PUMP; g.fill(); g.stroke();
      }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "f_mill") {   // the old farm mill: its sails turning slowly
      const a = KIT().fade(sp); if (a <= 0) return true;
      g.globalAlpha = a; draw(SP.f_mill, sx, sy, ww, clip);
      const u = ww / MILL.w, top = sy - ww * MILL.h / MILL.w, hy = top + MILL.hub[1] * u, r = 450 * u * 1.05;
      if (hy - r < clip && ww > 3) { const cl = KIT().clipTo(g, clip); g.save(); g.translate(sx, hy); g.rotate(t * 0.5 + (sp.ph || 0)); g.drawImage(SP.f_sails, -r, -r, r * 2, r * 2); g.restore(); if (cl) g.restore(); }
      g.globalAlpha = 1; return true;
    }
    if (k === "wpump") {   // the wind pump: the fan turning, gusting a little
      draw(SP.wpump, sx, sy, ww, clip);
      const u = ww / WP.w, top = sy - ww * WP.h / WP.w;
      if (top + WP.hub[1] * u > clip || ww < 4) return true;
      const r = 170 * u, cl = KIT().clipTo(g, clip);
      g.save(); g.translate(sx + (WP.hub[0] - WP.w / 2) * u, top + WP.hub[1] * u); g.rotate(t * (1.6 + Math.sin(t * 0.3 + sp.ph) * 0.6) + sp.ph); g.drawImage(A.pick(SP.wfan, r * 2 * DPR), -r, -r, r * 2, r * 2); g.restore();
      if (cl) g.restore();
      return true;
    }
    if (k === "cider") {   // steam curling off the kettle
      draw(SP.cider, sx, sy, ww, clip);
      const u = ww / CIDER.w, top = sy - ww * CIDER.h / CIDER.w;
      if (top < clip && ww > 6) KIT().smoke(g, sx + (CIDER.steam[0] - CIDER.w / 2) * u, top + CIDER.steam[1] * u, 40 * u, t * 1.4, sp.ph);
      return true;
    }
    if (k === "f_buoys") {   // a lane line of buoys bobbing across the pond on each side, a rope between them
      if (ww < 3) return true;
      const hwp = ww * 1300 / 200, bw = ww, W = g.canvas.width / DPR;
      for (const sd of [-1, 1]) {
        let px = null, py = 0;
        for (let x = sp.from; x <= sp.to; x += 1.1) {
          const bx = sx + sd * x * hwp; if (bx < -bw || bx > W + bw) { px = null; continue; }
          const by = sy + Math.sin(t * 2 + x * 1.3 + sp.ph) * bw * 0.08;
          if (px != null) { g.beginPath(); g.moveTo(px, py - bw * 0.25); g.lineTo(bx, by - bw * 0.25); g.strokeStyle = "rgba(122,78,50,.7)"; g.lineWidth = Math.max(1, bw * 0.05); g.stroke(); }
          if (by - bw * 1.1 < clip) g.drawImage(A.pick(SP["f_buoy" + ((x * 1.1 | 0) % 2)], bw * DPR), bx - bw / 2, by - bw * 1.1 * 0.84, bw, bw * 1.1);
          px = bx; py = by;
        }
      }
      return true;
    }
    if (k === "pboat") {   // a pumpkin boat racing downstream: bobbing, its flag flapping, a splash at the bow, a wake behind
      const span = sp.hi - sp.lo, q = mod(t * sp.v + sp.ph, span), x = sp.lo + q, hwp = ww * 1300 / 1400; ww *= sp.s || 1;
      let a = clamp(Math.min(q, span - q) / 1.5, 0, 1);
      if (sp.lo < 0) a *= clamp((Math.abs(x) - 2.6) / 0.25, 0, 1);   // under the bridge: it slips behind the portal (a quick fade, so no see-through ghosts)
      if (a <= 0.01 || ww < 2) return true;
      const bx = sx + x * hwp; if (bx + ww < 0 || bx - ww > g.canvas.width / DPR) return true;
      const by = sy + Math.sin(t * 2.2 + sp.ph) * ww * 0.02, rot = Math.sin(t * 1.7 + sp.ph * 2) * 0.05, h = ww * PB.h / PB.w, u = ww / PB.w;
      if (sy - h > clip) return true;
      const cl = KIT().clipTo(g, clip);
      g.globalAlpha = a;
      if (ww > 8) {   // the wake: two white streaks trailing behind, the splash at the bow
        g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = Math.max(1, ww * 0.025); g.lineCap = "round";
        for (let j = 0; j < 3; j++) { const f = mod(t * 1.5 + j / 3 + sp.ph, 1), wx = bx - ww * (0.45 + f * 0.6); g.globalAlpha = a * (1 - f); g.beginPath(); g.moveTo(wx, by - ww * 0.01); g.lineTo(wx - ww * 0.2, by + ww * 0.02 * (1 + f)); g.stroke(); }
        g.globalAlpha = a;
        g.globalAlpha = a * 0.8; g.lineWidth = Math.max(1, ww * 0.018); g.beginPath();   // the bow wave spreading back in a V
        g.moveTo(bx + ww * 0.44, by); g.quadraticCurveTo(bx, by + ww * 0.06, bx - ww * 0.7, by + ww * 0.1);
        g.moveTo(bx + ww * 0.44, by); g.quadraticCurveTo(bx, by - ww * 0.012, bx - ww * 0.7, by - ww * 0.02); g.stroke();
        g.globalAlpha = a;
        for (let j = 0; j < 7; j++) { const f = mod(t * 2.4 + j / 7 + sp.ph, 1), side = j % 2 ? 1 : -0.4; circ(g, bx + ww * (0.42 + f * 0.14 * side), by - ww * (0.03 + Math.sin(f * Math.PI) * (0.06 + (j % 3) * 0.03)), ww * (0.012 + (j % 3) * 0.008) * (1 - f * 0.5)); g.fillStyle = "rgba(255,255,255,.88)"; g.fill(); }   // spray off the bow
      }
      g.save(); g.translate(bx, by); g.rotate(rot);
      g.drawImage(A.pick(SP["pboat" + sp.col], ww * DPR), -ww / 2, -h, ww, h);
      if (ww > 24) {   // its flag on the mast, flapping, and its race number
        const mx = (PB.mast[0] - PB.w / 2) * u, my = -h + PB.mast[1] * u, fw = 90 * u, fl = Math.sin(t * 9 + sp.ph) * 10 * u;
        g.beginPath(); g.moveTo(mx, my + 4 * u); g.quadraticCurveTo(mx - fw * 0.5, my + fl, mx - fw, my + 20 * u + fl); g.lineTo(mx, my + 44 * u); g.closePath();
        g.fillStyle = [TEAL, GOLDL, BARN, "#8fb6e0"][sp.flag]; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, 4 * u); g.stroke();
        if (ww > 50) words(g, String(sp.num), (PB.num[0] - PB.w / 2) * u, -h + PB.num[1] * u, 56 * u, 50 * u, BARND);
      }
      g.restore();
      ell(g, bx, by, ww * 0.46, ww * 0.035); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = Math.max(1, ww * 0.014); g.stroke();   // the ripple round the waterline
      g.globalAlpha = 1;
      if (cl) g.restore();
      return true;
    }
    if (k === "sunf0" || k === "sunf1") {   // sunflowers nodding; a ladybird walking along a leaf on the near ones
      sway(g, SP[k], sx, sy, ww, clip, Math.sin(t * 1.6 + sp.ph) * 0.07);
      if (ww > 80 && sy < clip + 2) {
        const u = ww / 360, q = mod(t * 0.25 + sp.ph, 1), bx = sx + (-30 - q * 60) * u, by = sy - (620 - 420 - q * 10) * u - 200 * u;
        ell(g, bx, by, 9 * u, 7 * u); g.fillStyle = "#e8453a"; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(0.8, 2 * u); g.stroke();
        g.beginPath(); g.moveTo(bx, by - 7 * u); g.lineTo(bx, by + 7 * u); g.stroke();
        circ(g, bx - 9 * u, by, 3.5 * u); g.fillStyle = O; g.fill(); circ(g, bx + 3 * u, by - 3 * u, 1.6 * u); g.fill(); circ(g, bx + 4 * u, by + 3 * u, 1.6 * u); g.fill();
      }
      return true;
    }
    if (k === "reeds") { sway(g, SP.reeds, sx, sy, ww, clip, Math.sin(t * 2 + sp.ph) * 0.12); return true; }
    if (k === "scareL" || k === "scareR" || k === "scarecrow") { sway(g, SP[k], sx, sy, ww, clip, Math.sin(t * 1.1 + sp.ph) * 0.03); return true; }
    if (k === "apple0") {   // now and then an apple drops out of the tree and bounces
      draw(SP[k], sx, sy, ww, clip);
      if (ww < 30) return true;
      const q = mod(t * 0.22 + sp.ph * 0.17, 1); if (q > 0.3) return true;
      const p = q / 0.3, u = ww / 700, h = ww * 820 / 700, ax = sx + Math.sin(sp.ph * 3) * 180 * u;
      const y0 = sy - h + 380 * u, ground = sy - 14 * u, y = p < 0.6 ? lerp(y0, ground, (p / 0.6) * (p / 0.6)) : ground - Math.abs(Math.sin((p - 0.6) / 0.4 * Math.PI * 2)) * 60 * u * (1 - (p - 0.6) / 0.4);
      if (y < clip) { circ(g, ax + (p > 0.6 ? (p - 0.6) * 160 * u : 0), y, 17 * u); g.fillStyle = APPLE; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, 4 * u); g.stroke(); }
      return true;
    }
    if (k === "patch0") {   // a caterpillar inching over the big pumpkin
      draw(SP.patch0, sx, sy, ww, clip);
      if (ww < 70) return true;
      const u = ww / 600, top = sy - ww * 300 / 600; if (top + 100 * u > clip) return true;
      const cx = sx + (-185 + mod(t * 12 + sp.ph * 20, 90)) * u, cy = top + 98 * u;
      for (let j = 4; j >= 0; j--) { const bx = cx - j * 11 * u, by = cy - Math.abs(Math.sin(t * 5 - j * 0.8)) * 6 * u; circ(g, bx, by, (j ? 7 : 8.5) * u); g.fillStyle = j % 2 ? "#8fcf5a" : "#a8dc6a"; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(0.8, 2 * u); g.stroke(); }
      circ(g, cx + 3 * u, cy - 2 * u, 1.6 * u); g.fillStyle = O; g.fill();
      return true;
    }
    return false;
  }
  // the obstacles: a pumpkin rolling across (it hops when it bonks someone), a hay bale on the road (it wobbles)
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    if (o.kind === "pumpkin") {
      const d = 300 * o.size * sc, hop = Math.sin(o.hop * Math.PI) * d * 0.6;
      if (d < 1 || oy - d * 1.5 > clip + 2) return;
      const clipIt = clip < oy + 2;
      if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPR + 40, clip + 20); g.clip(); }
      g.fillStyle = "rgba(90,40,20,.2)"; g.beginPath(); g.ellipse(ox, oy, d * 0.45, d * 0.08, 0, 0, Math.PI * 2); g.fill();
      const m = SP["rpump" + o.col], h = d * 200 / 220;
      g.save(); g.translate(ox, oy - h * 0.5 - hop); g.rotate(o.rot); g.drawImage(A.pick(m, d * DPR), -d / 2, -h / 2, d, h); g.restore();
      if (o.poof > 0) { const q = 1 - o.poof / 0.45; g.globalAlpha = 1 - q; for (let j = 0; j < 6; j++) { const a = j * 1.05; maple(g, ox + Math.cos(a) * d * (0.4 + q), oy - h * 0.5 + Math.sin(a) * d * 0.5 * (0.4 + q), d * 0.1, LEAFC[j % 4], a + q * 4, Math.max(0.6, d * 0.012)); } g.globalAlpha = 1; }
      if (clipIt) g.restore();
      return;
    }
    if (o.kind === "bale") {
      const d = 520 * sc, m = SP.rbale, h = d * 240 / 340;
      if (d < 1 || oy - h > clip) return;
      const wob = Math.sin(o.wob * 18) * o.wob * 0.08, clipIt = clip < oy + 2;
      if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPR + 40, clip + 20); g.clip(); }
      g.save(); g.translate(ox, oy); g.rotate(wob); g.drawImage(A.pick(m, d * DPR), -d / 2, -h, d, h); g.restore();
      if (clipIt) g.restore();
    }
  }

  // ---------- atmosphere over the view: falling leaves swirling, fireflies in the maze, sunbeams in the hen house ----------
  let fxSeed = 17; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const leaves = [], flies = [];
  let last = 0, inBarn = 0, inMaze = 0, prevZone = "", flurry = null, CHICKS = null, FEATHERS = null, COVER = null;
  const RMF = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
  // (round 2, Jaime's idea) THE CHICK CLOUD: as you drive in through the hen house door, a flurry of chicks flutters up and
  // feathers drift down, filling the view for about a second, then it clears. Reduced motion: a few, drifting gently.
  function startFlurry(W, H) {   // (hub) a real white-out: ~3x the chicks and feathers, the near ones big, all over the screen
    const P = [], cx = W / 2, cy = H * 0.46, nC = RMF ? 8 : 64, nF = RMF ? 12 : 96;
    for (let k = 0; k < nC; k++) {
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()), near = rand() < 0.35, sp = RMF ? 0.04 : 0.35 + rand() * 0.8;
      P.push({ c: 1, x: cx + Math.cos(a) * W * 0.62 * d, y: cy + Math.sin(a) * H * 0.62 * d, vx: Math.cos(a) * W * sp, vy: Math.sin(a) * H * sp - H * 0.3, s: H * (near ? 0.09 + rand() * 0.07 : 0.04 + rand() * 0.04), g: RMF ? 0.3 : 1.2 + rand() * 1.2, ph: rand() * 6, f: rand() < 0.5 ? 1 : -1, d: rand() * 0.16, k: (rand() * 2) | 0 });
    }
    for (let k = 0; k < nF; k++) P.push({ c: 0, x: rand() * W, y: -H * 0.15 + rand() * H * 1.05, vx: (rand() - 0.5) * W * 0.35, vy: H * (0.08 + rand() * 0.22), s: H * (0.025 + rand() * 0.05), g: RMF ? 0.1 : 0.7 + rand() * 0.8, ph: rand() * 6, r: rand() * 6, spin: (rand() - 0.5) * 5, d: rand() * 0.18, k: (rand() * 3) | 0 });
    if (!RMF) for (let k = 0; k < 5; k++) { const sd = k % 2 ? 1 : -1;   // a few huge chicks right up at the camera, sweeping across
      P.push({ c: 1, x: W / 2 - sd * W * (0.1 + rand() * 0.3), y: H * (0.25 + rand() * 0.5), vx: sd * W * (0.9 + rand() * 0.6), vy: -H * (0.2 + rand() * 0.3), s: H * (0.2 + rand() * 0.08), g: 0.3, ph: rand() * 6, f: sd, d: 0.12 + k * 0.08, k: k % 2 }); }
    P.sort((p, q) => p.s - q.s);   // small (far) ones first, the big near ones over them
    flurry = { t: 0, P, dur: RMF ? 1.1 : 0.9 };
  }
  function drawFlurry(g, W, H, dt) {
    const F = flurry; F.t += dt; if (F.t > F.dur + 0.45) { flurry = null; return; }
    const out = clamp((F.dur + 0.45 - F.t) / 0.45, 0, 1);
    const puff = Math.sin(clamp(F.t / F.dur, 0, 1) * Math.PI) * (RMF ? 0.1 : 0.34);   // a warm haze of straw dust kicked up
    if (puff > 0.005) { g.fillStyle = `rgba(255,236,190,${(puff * out).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    const T0 = g.getTransform();
    // (round 3) the white-out: for a moment a solid wall of fluff (one baked sheet of packed chicks and feathers) fills the
    // screen edge to edge, rushing at you, then it falls away; the swarm and a few huge near chicks flutter over it
    let full = false;
    if (!RMF && COVER) {
      const t = F.t, cv = t < 0.2 ? 0 : t < 0.32 ? (t - 0.2) / 0.12 : t < 0.62 ? 1 : clamp(1 - (t - 0.62) / 0.22, 0, 1);
      if (cv > 0.01) {   // (audit 2026-12-25) solid all the time, never see-through: it rushes in from the door (growing), then falls away down out of view
        const ein = t < 0.32 ? cv : 1, eo = t > 0.62 ? 1 - cv : 0, z = (0.35 + 0.73 * ein * ein * (3 - 2 * ein)) + Math.max(0, t - 0.32) * 0.6;
        const cw = Math.max(W / COVER.width, H / COVER.height) * z, dw = COVER.width * cw, dh = COVER.height * cw;
        g.drawImage(COVER, (W - dw) / 2, (H - dh) / 2 - Math.max(0, t - 0.32) * H * 0.15 + eo * eo * H * 1.25, dw, dh);
        full = ein >= 1 && eo < 0.03;
      }
    }
    for (const p of F.P) {
      const lt = F.t - p.d; if (lt < 0 || (full && p.s < H * 0.06)) continue;   // behind the solid sheet the small ones can't be seen
      const fin = clamp(lt / 0.12, 0, 1) * out;
      if (p.c) {   // a chick: bursting out and up past you, growing as it passes, wings flapping
        const grow = RMF ? 1 : 1 + lt * p.g;
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += H * 0.35 * dt;
        const s = p.s * grow * 1.5 * fin, flap = Math.sin(now * 28 + p.ph) > 0 ? 0 : 1, im = CHICKS[p.k * 2 + flap];
        if (p.x < -s || p.x > W + s || p.y < -s || p.y > H + s) continue;
        if (s < 1) continue; g.setTransform(T0); g.translate(p.x, p.y + Math.sin(now * 9 + p.ph) * s * 0.1); g.scale(p.f, 1);   // solid chicks: they pop in and out by size, never see-through
        g.drawImage(im, -s, -s, s * 2, s * 2);
      } else {     // a feather: drifting down, rocking side to side
        p.ph += dt * p.g * 3; p.r += p.spin * dt * 0.4; p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.ph) * W * 0.06) * dt;
        const s = p.s * (RMF ? 1 : 1 + lt * p.g * 0.5) * fin; if (s < 1) continue;
        g.setTransform(T0); g.translate(p.x, p.y); g.rotate(p.r + Math.sin(p.ph) * 0.5); g.drawImage(FEATHERS[p.k], -s, -s, s * 2, s * 2);
      }
    }
    g.setTransform(T0);
    g.globalAlpha = 1;
  }
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, R = window.__racer, me = R && R.player && R.player();
    const zc = me && TR ? TR.at(me.z - 840).zone : "";
    if (o.live) {
      const za = me && TR ? TR.at(me.z - 840 + 1400).zone : "";   // the chick cloud bursts just as you reach the door
      if (za === "barn" && prevZone && prevZone !== "barn" && CHICKS) startFlurry(W, H);
      prevZone = za;
      inBarn = clamp(inBarn + (zc === "barn" || zc === "cbridge" ? dt * 2.5 : -dt * 7), 0, 1);   // (audit) out in the open the indoor hush and sunbeams clear quickly (no lingering grey veil)
      inMaze = clamp(inMaze + (zc === "maze" ? dt : -dt), 0, 1);
      const want = zc === "barn" || zc === "cbridge" ? 6 : 24;
      while (leaves.length < want) leaves.push({ x: rand() * W, y: -rand() * H, v: 24 + rand() * 30, ph: rand() * 6, s: H * (0.018 + rand() * 0.014), r: rand() * 6, spin: (rand() - 0.5) * 4, c: (rand() * 4) | 0 });
      if (leaves.length > want) leaves.length = want;
      for (const p of leaves) {
        p.ph += dt * 1.3; p.r += p.spin * dt;
        p.y += p.v * dt * (1 + o.speed * 0.6); p.x += (Math.sin(p.ph) * 40 - o.curve * o.speed * 120) * dt;
        if (p.y > H + 10 || p.x < -30 || p.x > W + 30) { p.y = -10; p.x = rand() * W * 1.2 - W * 0.1; }
      }
      while (flies.length < 12) flies.push({ x: rand() * W, y: H * (0.45 + rand() * 0.3), ph: rand() * 6, v: 10 + rand() * 14 });
      for (const f of flies) { f.ph += dt; f.x += (Math.sin(f.ph * 0.7) * f.v - o.curve * o.speed * 90) * dt; f.y += Math.cos(f.ph * 0.9) * 8 * dt; if (f.x < -10) f.x += W + 20; if (f.x > W + 10) f.x -= W + 20; }
    }
    const ib = inBarn * (RG.exit ? clamp((W * 1.2 - RG.exit.r * 2.2) / (W * 0.8), 0, 1) : 1);   // (audit) the hush lifts as the far doorway opens up round you
    if (ib > 0.01) {   // inside: a warm hush, sunbeams slanting through the boards, dust motes in them
      const inBarn = ib;
      g.fillStyle = `rgba(60,25,10,${(0.2 * inBarn).toFixed(3)})`; g.fillRect(0, 0, W, H);
      if (RG.exit) { const r = RG.exit.r * 2.2, big = clamp((W * 0.95 - r) / (W * 0.6), 0, 1); g.globalAlpha = 0.45 * inBarn * big * big; if (g.globalAlpha > 0.01) g.drawImage(GLOW, RG.exit.x - r, RG.exit.y - r, r * 2, r * 2); g.globalAlpha = 1; }   // the doorway's glow eases away as it grows
      g.fillStyle = `rgba(255,228,160,${(0.12 * inBarn).toFixed(3)})`;
      for (let k = 0; k < 3; k++) { const x = W * (0.12 + k * 0.32) + Math.sin(now * 0.3 + k) * W * 0.02; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + W * 0.07, 0); g.lineTo(x + W * 0.2, H); g.lineTo(x + W * 0.1, H); g.closePath(); g.fill(); }
      g.fillStyle = `rgba(255,240,200,${(0.6 * inBarn).toFixed(3)})`;
      for (let k = 0; k < 14; k++) { const x = mod(k * 97 + now * 8 * (k % 3 + 1), W), y = mod(k * 53 + Math.sin(now + k) * 20, H * 0.8); g.fillRect(x, y, 2, 2); }
    }
    if (inMaze > 0.01) {   // fireflies blinking in the corn's shade
      for (const f of flies) { const b = Math.max(0, Math.sin(now * 2.2 + f.ph * 3)); if (b < 0.2) continue; const r = H * 0.014 * b; g.globalAlpha = inMaze * b * 0.8; g.drawImage(GLOW, f.x - r * 3, f.y - r * 3, r * 6, r * 6); g.globalAlpha = inMaze * b; g.fillStyle = "#fff6b0"; g.fillRect(f.x - 1.5, f.y - 1.5, 3, 3); }
      g.globalAlpha = 1;
    }
    for (const p of leaves) { if (p.y < -5) continue; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.drawImage(LEAVES[p.c], -p.s, -p.s, p.s * 2, p.s * 2); g.restore(); }
    if (flurry) drawFlurry(g, W, H, o.live ? dt : 0);
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.55); gr.addColorStop(0, "#7fb6e6"); gr.addColorStop(0.7, "#ffd9a6"); gr.addColorStop(1, "#ffbf7e"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      circ(g, w * 0.8, h * 0.36, h * 0.14); g.fillStyle = "#ffd86a"; g.fill();
      g.fillStyle = "#e0ad7c"; g.beginPath(); g.moveTo(0, h * 0.5); g.quadraticCurveTo(w * 0.3, h * 0.32, w * 0.6, h * 0.44); g.quadraticCurveTo(w * 0.8, h * 0.36, w, h * 0.44); g.lineTo(w, h * 0.55); g.lineTo(0, h * 0.55); g.fill();
      g.fillStyle = GROUND[0]; g.fillRect(0, h * 0.52, w, h * 0.48);
      const b = SP.barn[0], bw = w * 0.5, bh = bw * b.height / b.width; g.drawImage(b, w * 0.5 - bw / 2, h * 0.64 - bh, bw, bh);
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.45, h * 0.64); g.lineTo(w * 0.55, h * 0.64); g.lineTo(w * 0.95, h); g.lineTo(w * 0.05, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.46, h * 0.64); g.lineTo(w * 0.54, h * 0.64); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.fill();
      for (const [k, x, s] of [["corn0", -0.02, 0.18], ["corn1", 0.1, 0.15], ["corn2", 0.84, 0.18]]) { const m = SP[k][0], cw = w * s; g.drawImage(m, w * x, h * 1.02 - cw * m.height / m.width, cw, cw * m.height / m.width); }
      const pm = SP.patch1[0], pw = w * 0.22; g.drawImage(pm, w * 0.66, h * 0.95 - pw * pm.height / pm.width, pw, pw * pm.height / pm.width);
      for (let k = 0; k < 6; k++) maple(g, w * (0.1 + k * 0.16), h * (0.12 + (k % 3) * 0.12), 4, LEAFC[k % 4], k, 1);
    }, 2);
  }

  function setTrack(T) {
    TR = T; leaves.length = 0; flies.length = 0;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    SP.barn = M(barnFront()); SP.cport = M(bridgePortal()); SP.mgate = M(mazeGate()); SP.house = M(house());
    SP.f_corn3 = M(cornClump(3)); SP.f_corn4 = M(cornClump(4)); SP.f_lantern = M(cornLantern()); SP.f_tallsun = M(tallSun());
    for (let v = 0; v < 3; v++) { SP["corn" + v] = M(cornClump(v)); SP["pumpkin" + v] = M(single(v)); SP["rpump" + v] = M(rollPump(v)); SP["pboat" + v] = M(pumpBoat(v)); }
    for (let v = 0; v < 2; v++) { SP["apple" + v] = M(appleTree(v)); SP["patch" + v] = M(patch(v)); SP["sunf" + v] = M(sunflowers(v)); }
    SP.scareL = M(scarecrowSign(-1)); SP.scareR = M(scarecrowSign(1)); SP.scarecrow = M(scarecrow());
    SP.bales = M(bales()); SP.roll = M(roll()); SP.shock = M(shock()); SP.leaves = M(leafPile()); SP.crate = M(crate()); SP.reeds = M(reeds());
    SP.f_mill = M(millTower()); SP.f_sails = millSails();
    SP.f_stall0 = M(stall(0)); SP.f_stall1 = M(stall(1)); SP.f_bigtree = SP.apple1;
    SP.fence = M(fence()); SP.wagon = M(wagon()); SP.cider = M(cider()); SP.wpump = M(pumpTower()); SP.wfan = M(pumpFan()); SP.silo = M(silo());
    SP.nope = M(nope()); SP.hay = M(hayPile()); SP.pumps = M(pumpsPile()); SP.rbale = M(roadBale()); SP.tractor = tractor();
    SP.fsign = M(signBoard("Harvest Farm", "pumpkins and apples", 440, 320, (g) => { pumpkin(g, 50, 52, 30, PCOLS[0], 4, true); pumpkin(g, 390, 52, 30, PCOLS[2], 4, true); }));
    SP.finish = M(finishLine()); SP.f_buoy0 = M(buoy(0)); SP.f_buoy1 = M(buoy(1)); SP.f_dock = M(dock());
    SP.regatta = M(signBoard("Pumpkin Regatta", "the boats race to the bridge!", 460, 340, (g) => { pumpkin(g, 50, 56, 28, PCOLS[0], 4, true); pumpkin(g, 410, 56, 28, PCOLS[2], 4, true); }));
    SP.msign = M(signBoard("Corn Maze", "this way!", 360, 300, null));
    SP.bsign = M(signBoard("Henny's Hen House", "drive right on in!", 420, 320, (g) => { chick(g, 46, 54, 22, 3, 1); chick(g, 374, 54, 22, 3, -1); }));
    SP.frooster = M(rooster()); SP.f_nests = M(nestBoxes());
    SP.fclk = M(KIT().clockFace(120)); 
    GLOW = A.bake(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,226,150,.9)"); gr.addColorStop(1, "rgba(255,226,150,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }, 1);
    // the chick cloud's chicks (two colours, wings up / wings down) and feathers (cream, white, a golden fluff)
    const flyChick = (col, up) => A.bake(120, 120, (c) => {   // (hub) a 20 px margin all round so the flapping wings are never cut
      c.translate(20, 20);
      for (const sd of [-1, 1]) { c.save(); c.translate(40 + sd * 18, 40); c.rotate(sd * (up ? -0.9 : 0.35)); c.beginPath(); c.ellipse(sd * 12, 0, 15, 8, 0, 0, Math.PI * 2); c.fillStyle = col[1]; c.fill(); c.strokeStyle = O; c.lineWidth = 3; c.stroke(); c.restore(); }
      c.save(); c.translate(40, 40); c.scale(0.9, 0.9); c.translate(-40, -40);
      for (const sx of [-6, 6]) { c.beginPath(); c.moveTo(40 + sx, 52); c.lineTo(40 + sx, 62); c.strokeStyle = ORANGE; c.lineWidth = 3; c.stroke(); }
      circ(c, 40, 40, 17); fs(c, col[0], 3);
      ell(c, 34, 32, 5, 3, -0.5); c.fillStyle = "rgba(255,255,255,.55)"; c.fill();
      circ(c, 46, 36, 2.6); c.fillStyle = O; c.fill(); circ(c, 47, 35, 0.9); c.fillStyle = "#fff"; c.fill();
      ell(c, 50, 44, 3.5, 2, 0); c.fillStyle = "rgba(255,140,140,.55)"; c.fill();
      path(c, [[54, 38], [62, 41], [54, 44]]); fs(c, ORANGE, 2);
      c.beginPath(); c.moveTo(38, 23); c.quadraticCurveTo(40, 16, 45, 18); c.strokeStyle = O; c.lineWidth = 2.5; c.stroke();
      c.restore();
    }, 2);
    CHICKS = [["#ffe066", "#f5c842"], ["#fff1a8", "#ffd95a"]].flatMap((col) => [flyChick(col, true), flyChick(col, false)]);
    FEATHERS = [["#fffaf0", "#e8d9c0"], ["#ffffff", "#dcd3c8"], ["#ffe680", "#e8c050"]].map(([c0, c1]) => A.bake(48, 48, (c) => {
      c.translate(24, 24); c.rotate(-0.6);
      c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(10, -8, 7, 6); c.quadraticCurveTo(3, 14, 0, 18); c.quadraticCurveTo(-6, 8, -7, -4); c.quadraticCurveTo(-5, -14, 0, -20); c.closePath();
      c.fillStyle = c0; c.fill(); c.strokeStyle = "rgba(122,78,50,.75)"; c.lineWidth = 1.6; c.stroke();
      c.strokeStyle = c1; c.lineWidth = 1.2; for (let k = -12; k < 12; k += 5) { c.beginPath(); c.moveTo(0, k); c.lineTo(6, k - 4); c.moveTo(0, k); c.lineTo(-5, k - 4); c.stroke(); }
      c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 22); c.strokeStyle = "rgba(122,78,50,.8)"; c.lineWidth = 1.4; c.stroke();
    }, 2));
    COVER = A.bake(960, 540, (c) => {   // the white-out sheet: packed chicks and feathers over a warm fluffy ground, no gaps
      const gr = c.createRadialGradient(480, 270, 40, 480, 270, 560); gr.addColorStop(0, "#fff6cc"); gr.addColorStop(1, "#ffe48a"); c.fillStyle = gr; c.fillRect(0, 0, 960, 540);
      let sd2 = 77; const r2 = () => ((sd2 = (sd2 * 9301 + 49297) % 233280) / 233280);
      for (let k = 0; k < 90; k++) { c.beginPath(); c.arc(r2() * 960, r2() * 540, 40 + r2() * 50, 0, Math.PI * 2); c.fillStyle = k % 2 ? "rgba(255,236,150,.7)" : "rgba(255,250,225,.7)"; c.fill(); }   // fluff
      for (let pass = 0; pass < 3; pass++) for (let y = -40; y < 580; y += 95) for (let x = -40 + (pass % 2) * 55; x < 1000; x += 110) {
        const s = 70 + r2() * 60, im = r2() < 0.75 ? CHICKS[(r2() * 4) | 0] : FEATHERS[(r2() * 3) | 0];
        c.save(); c.translate(x + (r2() - 0.5) * 60, y + (r2() - 0.5) * 50); c.rotate((r2() - 0.5) * 0.8); if (r2() < 0.5) c.scale(-1, 1); c.drawImage(im, -s, -s, s * 2, s * 2); c.restore();
      }
    }, 1);
    LEAVES = LEAFC.map((col, k) => A.bake(32, 32, (c) => {
      if (k % 2) maple(c, 16, 16, 13, col, 0, 1.6);
      else { c.translate(16, 16); c.rotate(0.6); c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(0, -9, 13, 0); c.quadraticCurveTo(0, 9, -13, 0); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = "rgba(122,78,50,.8)"; c.lineWidth = 1.4; c.stroke(); }
    }, 1));
    Object.assign(WORLD_W, { f_mill: 4200, f_stall0: 2000, f_stall1: 2000, f_bigtree: 3900, barn: 9000, bring: 1300, cring: 1300, cport: 6000, mgate: 6400, house: 6200,
      corn0: 1800, corn1: 1800, corn2: 1800, f_corn3: 1750, f_corn4: 1800, f_lantern: 720, f_tallsun: 1150, pumpkin0: 520, pumpkin1: 520, pumpkin2: 520,
      apple0: 2300, apple1: 2300, patch0: 1500, patch1: 1500, sunf0: 760, sunf1: 760, scareL: 1250, scareR: 1250, scarecrow: 1100,
      bales: 1100, roll: 900, shock: 900, leaves: 700, crate: 600, reeds: 600, fence: 1500, wagon: 2100, cider: 2300,
      wpump: 1500, pboat: 1400, finish: 5200, f_buoys: 200, f_dock: 3600, regatta: 1200, silo: 1800, nope: 1000, hay: 950, pumps: 700, fsign: 1100, msign: 900, bsign: 1100, f_nests: 1000 });
    SPR = SP;
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
