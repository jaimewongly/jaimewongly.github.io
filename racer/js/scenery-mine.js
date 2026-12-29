// Toot Toot Rally: the beauty layer for Crystal Gem Mine (js/track-mine.js), a sparkling underground gem mine, cozy and
// never spooky. One clear colour: a deep violet-blue cavern lit by jewel-tone glows (amethyst, sapphire, emerald, ruby,
// topaz, rose quartz), with warm lantern gold for the miners' things.
// Outside (the start and the way home): an afternoon sky over lilac snowy peaks, a violet range with crystal spires
// poking out of it, a line of teal pines; the mine camp: the mine office (log walls, a porch, a clock in the gable telling
// the real time, a bell swinging in its belfry, chimney smoke), crates of gems, parked carts, the gem flume running,
// lantern posts, gem-veined rocks. THE MINE ENTRANCE: a timbered portal in a layered mountain face (gem veins, crystals,
// ledges with little pines), two lanterns swinging.
// Inside (the cavern): the backdrop is the cavern itself, in parallax: the far cavern wall glowing with crystal clusters
// and far lantern lights, crystal spires, a ridge of stalagmites and glowing mushrooms, and stalactites hanging from the
// top of the view; glints twinkle all over it. Down THE CRYSTAL SHAFT the upper cavern rises away past you and the lake
// cavern (its crystal waterfall, its islands) comes up into view. By the road: crystal clusters glowing and twinkling,
// glowing mushrooms, stalagmites, gem-veined rocks, big crystal formations, lantern posts swaying, the mine-cart rail
// with carts of gems rolling along it (the carts carry a few of Sparkle Swap's own Gem Buddies, js/tieins.js).
// THE GIANT GEODE: the hero, right across the road, split open: a rough round rind, agate bands, a ring of amethyst
// crystals round the hole; inside, rings of amethyst lined with huge crystal points, glinting.
// THE UNDERGROUND LAKE: mirror-still water with crystal reflections streaking it, crystal islands and their reflections,
// a far rail trestle with a cart crossing; the road trestle (railings, lanterns, a timber gate at each end).
// THE MINE WORKS: the crystal waterwheel turning under an underground waterfall, the ore elevator (pulley turning, the
// cage going up and down), CRYSTAL JUNCTION (the miners' station right over the road, its big clock telling the time).
// Moving all the time: twinkling crystals, glow pulses, rolling carts, lanterns swaying, dripping water and ripples,
// fireflies, sparkle motes, the waterfalls, the wheel, the lift, the bell, chimney smoke, birds outside.
// Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once (only while this world
// is raced: js/game.js WORLD_BAKE), texture on every big shape (layered rock, boards, logs, shingles, facets).
window.MINE = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf3", WOOD = "#c08a56", WOODD = "#93603a", WOODL = "#dcaa72", LOG = "#b47a4a", LOGD = "#8d5a34", LOGL = "#d39a64",
    ROOF = "#6a5a8e", ROOFD = "#54477a", GOLD = "#ffcf4d", GOLDD = "#e0a42e", STEEL = "#c9cbe0", STEELD = "#8e90ad",
    LAMPY = "#ffe08a", RED = "#e8574a", TEAL = "#4fb7a8", PINE = "#4f9c7a", PINED = "#3a7d60", PINEL = "#7cc39a",
    RK = "#a99cc6", RKD = "#8a7cb0", RKL = "#cbc0e2", CRK = "#4d4290", CRKD = "#3a3172", CRKL = "#6d60b2";
  const J = { am: ["#a46be0", "#7c47b8", "#dcc0fb"], sa: ["#4f8ff0", "#2f62c0", "#b4d4ff"], em: ["#3fc58a", "#22975f", "#b0f0d0"],
    ru: ["#f0506a", "#c03048", "#ffbcc6"], to: ["#ffc23d", "#e09a1e", "#fff0a8"], ro: ["#ff8fc4", "#de5f9f", "#ffd8ec"],
    aq: ["#5fe0e6", "#2fb0c0", "#cafbff"], qz: ["#f1ecfb", "#c6b9e6", "#fffaf3"] };
  const JL = [J.ru, J.sa, J.em, J.to, J.ro, J.am];
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const KIT = () => window.SCENE.kit;
  const TAU = Math.PI * 2;
  const shadow = (g, x, y, rx, ry, a) => { ell(g, x, y, rx, ry); g.fillStyle = `rgba(30,20,60,${a || 0.2})`; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };

  // ---------- the house kit for this world ----------
  // a crystal: a six-sided prism with a pointed tip, a light face, a dark face, facet lines and a glint
  function crystal(g, x, y, w, h, ang, C, lw) {
    const hw = w / 2, tip = Math.min(h * 0.3, w * 0.75);
    g.save(); g.translate(x, y); g.rotate(ang || 0);
    const body = () => path(g, [[-hw, 0], [-hw, -h + tip], [0, -h], [hw, -h + tip], [hw, 0]]);
    body(); g.fillStyle = C[0]; g.fill();
    g.save(); body(); g.clip();
    g.fillStyle = C[2]; path(g, [[-hw, 0], [-hw, -h + tip], [0, -h], [-hw * 0.3, -h + tip], [-hw * 0.3, 0]]); g.fill();
    g.fillStyle = C[1]; path(g, [[hw * 0.34, 0], [hw * 0.34, -h + tip], [0, -h], [hw, -h + tip], [hw, 0]]); g.fill();
    g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = Math.max(1.5, w * 0.07); g.beginPath(); g.moveTo(-hw * 0.68, -h * 0.12); g.lineTo(-hw * 0.68, -h + tip * 1.15); g.stroke();
    g.restore();
    body(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(-hw * 0.3, 0); g.lineTo(-hw * 0.3, -h + tip); g.lineTo(0, -h); g.moveTo(hw * 0.34, 0); g.lineTo(hw * 0.34, -h + tip); g.lineTo(0, -h);
    g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = lw * 0.45; g.stroke();
    g.restore();
  }
  // a cluster of crystals fanning out of a rocky base (cols: one palette, or a list to pick from)
  function cluster(g, cx, cy, s, cols, sd, n, lw) {
    seed = sd; const list = [];
    for (let k = 0; k < n; k++) { const u = n > 1 ? k / (n - 1) - 0.5 : 0, a = u * 0.95 + (rnd() - 0.5) * 0.16, big = 1 - Math.abs(u) * 0.9; list.push([cx + u * s * 0.72, a, s * (0.18 + 0.08 * big + rnd() * 0.04), s * (0.55 + 0.75 * big) * (0.75 + rnd() * 0.3), Array.isArray(cols[0]) ? cols[k % cols.length] : cols, Math.abs(u)]); }
    list.sort((p, q) => q[5] - p[5]);
    for (const [x, a, w, h, C] of list) crystal(g, x, cy + 4, w, h, a, C, lw);
    rockLump(g, cx, cy, s * 0.62, s * 0.2, lw, sd + 1);
  }
  // a low lump of rock (the foot of a cluster)
  function rockLump(g, cx, cy, rx, ry, lw, sd, dark) {
    seed = sd; const pts = [];
    for (let k = 0; k <= 10; k++) { const a = Math.PI + k / 10 * Math.PI, r = 0.85 + rnd() * 0.25; pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r * 1.6]); }
    pts.push([cx + rx, cy + ry * 0.4], [cx - rx, cy + ry * 0.4]);
    path(g, pts); g.fillStyle = dark ? CRK : RK; g.fill();
    g.save(); path(g, pts); g.clip(); g.fillStyle = dark ? CRKD : RKD; g.fillRect(cx + rx * 0.2, cy - ry * 2, rx, ry * 3); g.fillStyle = dark ? CRKL : RKL; g.fillRect(cx - rx, cy - ry * 2, rx * 0.4, ry * 3); g.restore();
    path(g, pts); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  // layered rock: strata bands following a gentle wave, lit ledge tops, cracks and pebbles (inside the current path)
  function strata(g, x0, y0, x1, y1, dark, light, step, sd) {
    seed = sd;
    for (let y = y0 + step * 0.6, k = 0; y < y1; y += step * (0.7 + rnd() * 0.6), k++) {
      const ph = rnd() * 6, amp = step * 0.18;
      const wave = (x) => y + Math.sin(x / 90 + ph) * amp + Math.sin(x / 31 + ph * 2) * amp * 0.3;
      if (k % 2) { g.beginPath(); for (let x = x0; x <= x1; x += 12) g.lineTo(x, wave(x)); for (let x = x1; x >= x0; x -= 12) g.lineTo(x, wave(x) + step * 0.42); g.closePath(); g.fillStyle = dark; g.fill(); }
      g.beginPath(); for (let x = x0; x <= x1; x += 12) g.lineTo(x, wave(x)); g.strokeStyle = "rgba(60,40,90,.38)"; g.lineWidth = Math.max(2, step * 0.07); g.stroke();
      g.beginPath(); for (let x = x0; x <= x1; x += 12) { const yy = wave(x) - step * 0.08; x % 96 < 60 ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.strokeStyle = light; g.lineWidth = Math.max(2, step * 0.09); g.stroke();
    }
    g.strokeStyle = "rgba(60,40,90,.45)"; g.lineWidth = Math.max(2, step * 0.06);
    for (let k = 0; k < (x1 - x0) / 70; k++) { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), l = step * (0.4 + rnd() * 0.6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.3, y + l * 0.5); g.lineTo(x + l * 0.1, y + l); g.stroke(); }
    for (let k = 0; k < (x1 - x0) / 40; k++) { circ(g, x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), step * (0.04 + rnd() * 0.05)); g.fillStyle = rnd() < 0.5 ? dark : light; g.fill(); }
  }
  // a gem vein: a seam through the rock with gem chips set along it, each with a white glint
  function vein(g, pts, cols, s, lw) {
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.strokeStyle = "rgba(60,40,90,.55)"; g.lineWidth = s * 0.9; g.stroke(); g.strokeStyle = "rgba(255,245,255,.25)"; g.lineWidth = s * 0.35; g.stroke();
    let k = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / (s * 1.6)));
      for (let j = 0; j < n; j++, k++) {
        const q = (j + 0.5) / n, x = lerp(ax, bx, q) + Math.sin(k * 2.3) * s * 0.3, y = lerp(ay, by, q) + Math.cos(k * 1.7) * s * 0.3, C = cols[k % cols.length], r = s * (0.45 + (k % 3) * 0.12);
        gemChip(g, x, y, r, C, lw, k);
      }
    }
  }
  function gemChip(g, x, y, r, C, lw, k) {   // a little cut gem: a diamond or a hexagon, a light table, a glint
    const hex = k % 2; g.beginPath();
    if (hex) for (let a = 0; a < 6; a++) g.lineTo(x + Math.cos(a * Math.PI / 3 + 0.5) * r, y + Math.sin(a * Math.PI / 3 + 0.5) * r * 0.86);
    else { g.moveTo(x, y - r); g.lineTo(x + r * 0.8, y); g.lineTo(x, y + r); g.lineTo(x - r * 0.8, y); }
    g.closePath(); g.fillStyle = C[0]; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(x - r * 0.35, y - r * 0.2); g.lineTo(x, y - r * 0.55); g.lineTo(x + r * 0.35, y - r * 0.2); g.lineTo(x, y + r * 0.1); g.closePath(); g.fillStyle = C[2]; g.fill();
    circ(g, x - r * 0.25, y - r * 0.3, Math.max(0.8, r * 0.14)); g.fillStyle = CREAM; g.fill();
  }
  // a heap of gems (in a cart, a crate, a sorting tub)
  function gemHeap(g, cx, cy, w, h, lw, sd) {
    seed = sd; const pts = [];
    for (let k = 0; k < 26; k++) { const u = rnd() * 2 - 1, v = rnd(); pts.push([cx + u * w * 0.5 * (1 - v * 0.45), cy - v * h * (1 - u * u * 0.6), JL[(rnd() * 6) | 0], w * (0.07 + rnd() * 0.04)]); }
    pts.sort((p, q) => q[1] - p[1]);
    for (let k = 0; k < pts.length; k++) gemChip(g, pts[k][0], pts[k][1], pts[k][3], pts[k][2], lw, k);
  }
  // timber: a square-sawn post or beam with grain lines, a lit edge and a shaded edge
  function timber(g, x, y, w, h, lw, col) {
    rr(g, x, y, w, h, Math.min(w, h) * 0.12); g.fillStyle = col || WOOD; g.fill();
    g.save(); rr(g, x, y, w, h, Math.min(w, h) * 0.12); g.clip();
    const vert = h > w;
    g.fillStyle = "rgba(255,240,210,.22)"; vert ? g.fillRect(x, y, w * 0.18, h) : g.fillRect(x, y, w, h * 0.18);
    g.fillStyle = "rgba(80,40,20,.2)"; vert ? g.fillRect(x + w * 0.74, y, w * 0.26, h) : g.fillRect(x, y + h * 0.74, w, h * 0.26);
    g.strokeStyle = "rgba(110,60,30,.45)"; g.lineWidth = Math.max(1.5, Math.min(w, h) * 0.05);
    for (let k = 1; k < 4; k++) { g.beginPath(); if (vert) { const xx = x + w * k / 4; g.moveTo(xx, y); for (let yy = y; yy <= y + h; yy += 20) g.lineTo(xx + Math.sin(yy * 0.05 + k) * w * 0.04, yy); } else { const yy = y + h * k / 4; g.moveTo(x, yy); for (let xx = x; xx <= x + w; xx += 20) g.lineTo(xx, yy + Math.sin(xx * 0.05 + k) * h * 0.04); } g.stroke(); }
    g.restore();
    rr(g, x, y, w, h, Math.min(w, h) * 0.12); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function boards(g, x, y, w, h, step, line) {   // horizontal planks inside the current clip
    g.strokeStyle = line; g.lineWidth = Math.max(2, step * 0.09);
    for (let by = y + step; by < y + h; by += step) { g.beginPath(); g.moveTo(x, by); g.lineTo(x + w, by); g.stroke(); }
    seed = 5; g.fillStyle = line; for (let k = 0; k < w * h / (step * step * 3); k++) { ell(g, x + rnd() * w, y + Math.floor(rnd() * h / step) * step + step * 0.5, step * 0.12, step * 0.07); g.fill(); }
  }
  function shingles(g, x0, y0, x1, y1, r, col) {
    g.strokeStyle = col; g.lineWidth = Math.max(3, r * 0.22);
    for (let y = y0 + r, row = 0; y < y1 + r; y += r * 1.4, row++) { g.beginPath(); for (let x = x0 - r * 2 + (row % 2) * r; x < x1 + r * 2; x += r * 2) { g.moveTo(x - r, y); g.arc(x, y, r, Math.PI, 0, true); } g.stroke(); }
  }
  // a miner's lantern: a wire bail, a dark cap, a glowing glass with two cage bars, a base
  // (prop audit) the house hurricane lantern (house/js/props.js "lantern" variant 1, redrawn on canvas): an iron wire
  // bail, a red vented cap and chimney, a glass globe with guard wires and a marigold flame, a brass collar, a red fount.
  // (x, y) is the top of the bail; it is about 0.88 s wide and 1.16 s tall.
  function lanternArt(g, x, y, s, lw, glass) {
    const u = s / 32, X = (v) => x + v * u, Y = (v) => y + (37.6 + v) * u, L = (n) => Math.max(1, n * u * 1.15);
    const bz = (pts) => { g.moveTo(X(pts[0]), Y(pts[1])); for (let i = 2; i < pts.length; i += 6) g.bezierCurveTo(X(pts[i]), Y(pts[i + 1]), X(pts[i + 2]), Y(pts[i + 3]), X(pts[i + 4]), Y(pts[i + 5])); };
    const RD = "#b85a4a", RDS = "#94463a", RDL = "#cc7464", IRON = "#4a4a48", BR = ["#c9a050", "#a8823a", "#e0bd72"];
    const line = (col, n) => { g.strokeStyle = col; g.lineWidth = L(n); g.stroke(); };
    g.beginPath(); bz([-11.6, -11, -12.6, -46, 12.6, -46, 11.6, -11]); line(O, 2.8); line(IRON, 1.1);   // the bail
    const globe = () => { g.beginPath(); bz([-5.4, -28.2, -11.6, -24.4, -11.8, -14.6, -7.8, -10.6]); g.lineTo(X(7.8), Y(-10.6)); g.bezierCurveTo(X(11.8), Y(-14.6), X(11.6), Y(-24.4), X(5.4), Y(-28.2)); g.closePath(); };
    globe(); g.fillStyle = glass || "#b9d6d3"; g.fill();
    g.beginPath(); bz([3.6, -27.4, 9.8, -23.4, 9.8, -14.4, 6.6, -11]); g.lineTo(X(8), Y(-11)); g.bezierCurveTo(X(11.4), Y(-14.6), X(11.4), Y(-23.6), X(5.4), Y(-28)); g.closePath(); g.fillStyle = "#9cc0bc"; g.fill();
    globe(); line(O, 1.4);
    g.beginPath(); g.rect(X(-1.6), Y(-15.6), 3.2 * u, 2.6 * u); g.fillStyle = BR[1]; g.fill(); line(O, 0.9);   // the burner
    g.beginPath(); bz([0, -25, -2.6, -22, -3, -18.6, -2.2, -17, -1.6, -15.8, 1.6, -15.8, 2.2, -17, 3, -18.6, 2.6, -22, 0, -25]); g.closePath(); g.fillStyle = "#e8a33a"; g.fill(); line(O, 0.9);   // the flame
    g.beginPath(); bz([0, -21.4, -1, -20, -1.1, -18.4, 0, -17.4, 1.1, -18.4, 1, -20, 0, -21.4]); g.closePath(); g.fillStyle = "#fff3d6"; g.fill();
    g.beginPath(); bz([-7.4, -24.6, -8.6, -21.6, -8.6, -17.6, -7.2, -14.6]); line("#e8f2ee", 1.5);
    g.beginPath(); bz([-6.6, -29, -13.8, -24, -13.6, -14, -9, -9.6]); bz([6.6, -29, 13.8, -24, 13.6, -14, 9, -9.6]); bz([-2.4, -29, -4.2, -24, -4.2, -15, -3, -10]); bz([2.4, -29, 4.2, -24, 4.2, -15, 3, -10]); line(IRON, 1.1);   // guard wires
    g.beginPath(); g.moveTo(X(-7.4), Y(-28)); g.lineTo(X(-5), Y(-32.2)); g.lineTo(X(5), Y(-32.2)); g.lineTo(X(7.4), Y(-28)); g.closePath(); g.fillStyle = RD; g.fill(); line(O, 1.3);   // the vented cap
    g.beginPath(); for (const v of [-4.4, -1.5, 1.5, 4.4]) { g.moveTo(X(v), Y(-31)); g.lineTo(X(v), Y(-29)); } line(RDS, 1);
    rr(g, X(-2.6), Y(-35.2), 5.2 * u, 3.2 * u, 0.8 * u); g.fillStyle = RDL; g.fill(); line(O, 1.2);
    rr(g, X(-9), Y(-11.4), 18 * u, 2.4 * u, u); g.fillStyle = BR[0]; g.fill(); line(O, 1.2);   // the brass collar
    const fount = () => { g.beginPath(); bz([-12.4, -8.6, -14, -6, -13.8, -2, -11.4, -0.6]); g.lineTo(X(11.4), Y(-0.6)); g.bezierCurveTo(X(13.8), Y(-2), X(14), Y(-6), X(12.4), Y(-8.6)); g.closePath(); };
    fount(); g.fillStyle = RD; g.fill();
    g.beginPath(); bz([12.4, -8.6, 14, -6, 13.8, -2, 11.4, -0.6]); g.lineTo(X(8.6), Y(-0.6)); g.bezierCurveTo(X(10.6), Y(-2.4), X(10.8), Y(-6), X(9.6), Y(-8.6)); g.closePath(); g.fillStyle = RDS; g.fill();
    g.beginPath(); bz([-11.2, -6.8, -11.6, -5, -11.2, -3.4, -10.2, -2.4]); line(RDL, 1.3);
    fount(); line(O, 1.5);
    g.beginPath(); g.moveTo(X(-12.4), Y(-8.6)); g.lineTo(X(12.4), Y(-8.6)); line(O, 1.2);
  }
  function pineTree(g, cx, foot, w, h, lw, sd, cols) {   // a pine: a bark trunk, five scalloped tiers, colour-blocked
    const [c0, c1, c2] = cols || [PINE, PINED, PINEL];
    rr(g, cx - w * 0.06, foot - h * 0.2, w * 0.12, h * 0.2, w * 0.03); fs(g, "#8d5a34", lw);
    seed = sd;
    for (let k = 0; k < 5; k++) {
      const q = k / 4, ty = foot - h * (0.16 + q * 0.62), tw = w * (0.5 - q * 0.3), th = h * 0.3;
      const tier = () => { g.beginPath(); g.moveTo(cx, ty - th); g.quadraticCurveTo(cx - tw * 0.4, ty - th * 0.4, cx - tw, ty); for (let j = 0; j <= 4; j++) { const x0 = cx - tw + j * tw / 2.5; g.quadraticCurveTo(x0 + tw / 5, ty + th * 0.14, Math.min(cx + tw, x0 + tw / 2.5), ty); } g.quadraticCurveTo(cx + tw * 0.4, ty - th * 0.4, cx, ty - th); g.closePath(); };
      tier(); g.fillStyle = c0; g.fill();
      g.save(); tier(); g.clip(); g.fillStyle = c1; g.beginPath(); g.moveTo(cx + tw * 0.05, ty - th); g.lineTo(cx + tw * 1.2, ty + th * 0.2); g.lineTo(cx + tw * 0.1, ty + th * 0.2); g.closePath(); g.fill();
      g.fillStyle = c2; for (let j = 0; j < 3; j++) { ell(g, cx - tw * (0.2 + j * 0.22), ty - th * (0.25 + rnd() * 0.25), tw * 0.09, th * 0.05, -0.5); g.fill(); } g.restore();
      tier(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    }
  }

  // ---------- by the road: crystals, mushrooms, stalagmites, rocks ----------
  const XT = [[J.am, J.ro], [J.sa, J.aq], [J.em, J.aq], [J.ro, J.am]];
  function xtal(v) {   // a crystal cluster: 420 x 480, growing out of a little rock
    return bake(420, 480, (g) => {
      shadow(g, 210, 466, 170, 12);
      const [C, D] = XT[v];
      cluster(g, 210, 440, 230, [C, C, D, C, C], 40 + v * 9, 5, 6);
      seed = 70 + v; for (let k = 0; k < 3; k++) crystal(g, 120 + k * 90 + rnd() * 30, 452, 22 + rnd() * 10, 50 + rnd() * 40, (rnd() - 0.5) * 0.8, k % 2 ? D : C, 4);
    }, 1.5);
  }
  const BX = [[J.am, J.qz, J.am, J.ro], [J.aq, J.sa, J.qz, J.aq]];
  function bigX(v) {   // a great crystal formation: 700 x 1000
    return bake(700, 1000, (g) => {
      shadow(g, 350, 980, 300, 18);
      const C = BX[v]; seed = 90 + v;
      const spec = [[-0.62, 0.6, 0.12], [0.6, 0.5, 0.14], [-0.3, 0.8, 0.17], [0.3, 0.86, 0.17], [0, 1, 0.2]];
      spec.forEach(([u, hh, ww], k) => crystal(g, 350 + u * 230, 950, 640 * ww, 880 * hh, u * 0.45, C[k % C.length], 8));
      rockLump(g, 350, 930, 300, 50, 8, 95 + v, true);
      for (let k = 0; k < 4; k++) crystal(g, 120 + k * 150, 958, 34, 80 + k * 10, (k - 1.5) * 0.3, C[(k + 1) % C.length], 5);
    }, 0.85);
  }
  function stalag(v) {   // a stalagmite: 300 x 640, drip rings, a puddle at its foot (v1: twin, a glowing crystal tip)
    return bake(300, 640, (g) => {
      shadow(g, 150, 626, 120, 10);
      // (prop audit) a lumpy dripstone silhouette (two or three bulges where it grew in spurts), a lit left face and a
      // shaded right face instead of scratchy rings, a wet tip, a flat puddle with a ripple ring and a crystal at the foot
      const cone = (cx, w, h, ph, wet) => {
        const n = 16, L = [], R = [], ridge = [], lit = [];
        for (let k = 0; k <= n; k++) {
          const q = k / n, ww = w * Math.pow(1 - q, 0.62), y = 630 - h * q;
          const bl = 1 + 0.16 * Math.sin(q * 10.5 + ph) * (1 - q * 0.3), br = 1 + 0.16 * Math.sin(q * 10.5 + ph + 0.7) * (1 - q * 0.3);
          L.push([cx - ww * bl, y]); R.push([cx + ww * br, y]); ridge.push([cx + ww * 0.22, y]); lit.push([cx - ww * bl * 0.52, y]);
        }
        const tip = [cx, 630 - h - 10];
        const pts = L.concat([tip], R.slice().reverse());
        path(g, pts); g.fillStyle = "#9b8cc6"; g.fill();
        g.save(); path(g, pts); g.clip();
        path(g, ridge.concat([tip, [cx + w * 1.6, 630 - h - 20], [cx + w * 1.6, 640]])); g.fillStyle = "#7f70b0"; g.fill();
        path(g, [[cx - w * 1.6, 640], [cx - w * 1.6, 630 - h - 20], tip].concat(lit.slice().reverse())); g.fillStyle = "#c2b6e4"; g.fill();
        for (let k = 2; k < n - 2; k += 4) { const [x0, y0] = R[k]; g.beginPath(); g.ellipse(x0 - w * 0.08, y0 - h * 0.02, w * 0.1 * (1 - k / n), h * 0.04, 0, 0, TAU); g.fillStyle = "#6c5e9e"; g.fill(); }   // shaded hollows under the bulges
        // (second pass) growth rings: bold curved bands round the cone, a darker band with a lit lip above it
        for (const q of [0.16, 0.36, 0.56, 0.74]) {
          const y = 630 - h * q, hw = w * Math.pow(1 - q, 0.62) * 1.3, bw = Math.max(9, h * 0.022);
          g.beginPath(); g.moveTo(cx - hw, y - bw * 0.2); g.quadraticCurveTo(cx, y + h * 0.05, cx + hw, y - bw * 0.2); g.lineTo(cx + hw, y + bw); g.quadraticCurveTo(cx, y + h * 0.05 + bw * 1.1, cx - hw, y + bw); g.closePath(); g.fillStyle = "#6f61a6"; g.fill();
          g.beginPath(); g.moveTo(cx - hw, y - bw * 0.2); g.quadraticCurveTo(cx, y + h * 0.05, cx + hw, y - bw * 0.2); g.strokeStyle = "#d6ccf0"; g.lineWidth = bw * 0.45; g.stroke();
        }
        if (wet) { path(g, [[cx - w * 0.5, 630 - h * 0.86], tip, [cx + w * 0.5, 630 - h * 0.86]]); g.fillStyle = "#b8d4f6"; g.fill(); path(g, [[cx - w * 0.2, 630 - h * 0.9], tip, [cx + w * 0.06, 630 - h * 0.9]]); g.fillStyle = "#e4f0ff"; g.fill(); }
        g.restore();
        path(g, pts); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        if (wet) { const dy = 630 - h - 38; g.beginPath(); g.moveTo(cx, dy - 20); g.quadraticCurveTo(cx + 15, dy + 2, cx, dy + 11); g.quadraticCurveTo(cx - 15, dy + 2, cx, dy - 20); g.closePath(); fs(g, "#a8d0ff", 5); circ(g, cx - 5, dy + 1, 4); g.fillStyle = "#e4f0ff"; g.fill(); }   // a drop about to land on the tip
      };
      ell(g, 150, 624, 126, 14); fs(g, "#5f70c8", 4);   // the puddle: flat water, a lighter ripple ring
      ell(g, 150, 624, 92, 9); g.strokeStyle = "#93a8ec"; g.lineWidth = 4; g.stroke();
      if (v === 1) { cone(90, 60, 330, 2.2, false); cone(190, 80, 470, 0.6, false); crystal(g, 190, 170, 46, 120, 0, J.aq, 5); crystal(g, 90, 316, 30, 70, -0.2, J.ro, 4); }
      else { cone(150, 96, 556, 1.3, true); }
      crystal(g, v ? 246 : 236, 632, 30, 72, 0.35, v ? J.am : J.aq, 4.5); crystal(g, v ? 256 : 254, 634, 20, 42, 0.5, v ? J.ro : J.am, 4);
      crystal(g, v ? 54 : 66, 634, 26, 60, -0.35, v ? J.aq : J.ro, 4.5); crystal(g, v ? 40 : 46, 634, 16, 34, -0.5, J.to, 3.5);   // (second pass) crystal buds both sides of the foot
      gemChip(g, v ? 140 : 150, 632, 11, v ? J.to : J.ro, 3, 1);
    }, 1.5);
  }
  const MC = [[["#6ff2e6", "#38c7c0", "#c8fff9"], ["#a7f58f", "#6fd06a", "#e2ffd4"]], [["#ff9fd8", "#e06bb6", "#ffe0f4"], ["#c8a6ff", "#9a72e8", "#efe4ff"]]];
  function mush(v) {   // glowing mushrooms: 320 x 260, round caps with spots, pale stems, little gills
    return bake(320, 260, (g) => {
      shadow(g, 160, 250, 140, 8);
      seed = 50 + v;
      const list = [[160, 230, 64, 150], [80, 240, 40, 90], [240, 238, 46, 104], [118, 246, 24, 50], [210, 248, 22, 44]];
      for (const [x, y, r, h] of list.slice().sort((a, b) => b[2] - a[2])) {
        const C = MC[v][(x / 80 | 0) % 2];
        rr(g, x - r * 0.22, y - h, r * 0.44, h, r * 0.2); fs(g, "#f4eee0", 5);
        g.beginPath(); g.moveTo(x - r, y - h + 4); g.quadraticCurveTo(x - r, y - h - r * 0.95, x, y - h - r * 0.95); g.quadraticCurveTo(x + r, y - h - r * 0.95, x + r, y - h + 4); g.quadraticCurveTo(x, y - h + r * 0.28, x - r, y - h + 4); g.closePath();
        g.fillStyle = C[0]; g.fill();
        g.save(); g.clip(); ell(g, x + r * 0.45, y - h, r * 0.8, r * 0.6); g.fillStyle = C[1]; g.fill(); ell(g, x - r * 0.4, y - h - r * 0.6, r * 0.32, r * 0.16, -0.4); g.fillStyle = C[2]; g.fill(); g.restore();
        g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        for (const [dx, dy, rs] of [[-0.45, -0.5, 0.13], [0.1, -0.72, 0.1], [0.5, -0.4, 0.11], [-0.1, -0.3, 0.08]]) { circ(g, x + dx * r, y - h + dy * r, r * rs); g.fillStyle = "#fffaf3"; g.fill(); }
      }
    }, 2);
  }
  // gem-veined rock outcrops (outside and in the cavern): layered strata, ledges, a seam of gems, a crystal or two
  function rock(v) {
    const W = v ? 420 : 600, H = v ? 520 : 380;
    return bake(W, H, (g) => {
      shadow(g, W / 2, H - 10, W * 0.44, 12);
      seed = 20 + v; const pts = [];
      const n = 12, top = v ? 40 : 90;
      for (let k = 0; k <= n; k++) { const q = k / n, x = 20 + q * (W - 40), bump = Math.sin(q * Math.PI); pts.push([x, H - 8 - bump * (H - top - 8) * (0.72 + rnd() * 0.32) * (v ? 1 - Math.abs(q - 0.45) * 0.4 : 1)]); }
      pts.push([W - 20, H - 6], [20, H - 6]);
      path(g, pts); g.fillStyle = RK; g.fill();
      g.save(); path(g, pts); g.clip(); strata(g, 0, top - 20, W, H, RKD, RKL, v ? 54 : 46, 30 + v);
      g.fillStyle = "rgba(60,40,100,.16)"; g.fillRect(W * 0.66, 0, W, H);
      vein(g, v ? [[60, 380], [150, 330], [250, 300], [360, 230]] : [[40, 300], [160, 250], [300, 270], [430, 220], [560, 250]], v ? [J.sa, J.to, J.sa, J.ro] : [J.ru, J.em, J.ru, J.am], v ? 26 : 24, 3);
      g.restore();
      path(g, pts); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      if (v) { cluster(g, 120, H - 20, 130, J.ro, 61, 4, 5); crystal(g, 300, 150, 40, 110, 0.3, J.aq, 5); }
      else { cluster(g, 430, 170, 120, J.am, 62, 4, 5); crystal(g, 120, 200, 34, 80, -0.4, J.em, 4); }
    }, 1.5);
  }
  function boulder() { return bake(260, 180, (g) => { shadow(g, 130, 172, 110, 7); rockLump(g, 130, 150, 110, 70, 6, 4); vein(g, [[60, 140], [130, 120], [200, 132]], [J.ro, J.sa], 16, 3); }, 1.5); }
  // (prop audit) a chunky clump of broad pointed blades in two greens (after house/js/props.js "wildflowers"), two cave
  // flowers on short stems: five round petals, a gold centre
  function tuft() {
    return bake(180, 120, (g) => {
      shadow(g, 90, 114, 74, 5);
      const blade = (x, a, len, w, c0, c1) => {
        g.save(); g.translate(x, 116); g.rotate(a);
        const leaf = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w, -len * 0.25, w * 0.85, -len * 0.75, 0, -len); g.bezierCurveTo(-w * 0.85, -len * 0.75, -w, -len * 0.25, 0, 0); g.closePath(); };
        leaf(); g.fillStyle = c0; g.fill();
        g.save(); leaf(); g.clip(); g.fillStyle = c1; g.fillRect(0, -len, w * 1.2, len); g.restore();
        leaf(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        g.restore();
      };
      const stem = (x0, x1, y1) => { g.beginPath(); g.moveTo(x0, 112); g.quadraticCurveTo(x0, y1 + 20, x1, y1); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#5d8c48"; g.lineWidth = 3.5; g.stroke(); };
      const flower = (x, y, c, cd) => {
        for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - Math.PI / 2; g.beginPath(); g.ellipse(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7.5, 9.5, a + Math.PI / 2, 0, TAU); g.fillStyle = k > 2 ? cd : c; g.fill(); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); }
        circ(g, x, y, 5.5); fs(g, "#e8a33a", 3);
      };
      stem(70, 58, 40); stem(118, 126, 30);
      blade(52, -0.58, 58, 14, "#7cae5c", "#5f9048"); blade(128, 0.6, 56, 14, "#7cae5c", "#5f9048");
      blade(62, -0.34, 84, 17, "#8cc068", "#6e9a52"); blade(118, 0.36, 80, 17, "#8cc068", "#6e9a52");
      blade(90, 0.02, 96, 19, "#7cae5c", "#5f9048");
      flower(58, 34, "#d8bcff", "#b48ae8"); flower(126, 26, "#ffaad6", "#e87ab4");
    }, 1.5);
  }
  // the outside: pines (teal, colour-blocked tiers)
  function pine(v) { return bake(330, 680, (g) => { shadow(g, 165, 670, 110, 9); pineTree(g, 165, 670, 300, 600, 6, 14 + v, v ? ["#5aa585", "#41856a", "#8ccfa8"] : null); }, 1.5); }
  // ---------- Mr. Picky round 1: a fuller cavern midground ----------
  // a timber prop set: two posts and a cap beam with braces, wedges, an iron band, a lantern hanging (live) and a
  // little crystal cluster growing at its foot (MP1.hook: where the lantern hangs)
  const MP1 = { w: 520, h: 760, hook: [260, 150] };
  function timberProp() {
    return bake(MP1.w, MP1.h, (g) => {
      shadow(g, 260, 748, 230, 10);
      for (const x of [70, 410]) timber(g, x, 110, 44, 640, 6, WOOD);
      timber(g, 40, 80, 440, 52, 6, LOG);
      for (const s of [-1, 1]) { const x0 = 260 + s * 168, x1 = 260 + s * 60; g.beginPath(); g.moveTo(x0, 300); g.lineTo(x1, 132); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = LOGL; g.lineWidth = 14; g.stroke(); }
      for (const x of [92, 432]) { rr(g, x - 30, 120, 60, 22, 6); fs(g, WOODD, 4); rr(g, x - 26, 420, 52, 16, 4); fs(g, STEELD, 4); circ(g, x - 12, 428, 3); g.fillStyle = STEEL; g.fill(); circ(g, x + 12, 428, 3); g.fill(); }
      g.beginPath(); g.moveTo(260, 132); g.lineTo(260, MP1.hook[1]); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rockLump(g, 92, 744, 70, 22, 5, 7, true); rockLump(g, 432, 744, 70, 22, 5, 8, true);
      cluster(g, 428, 742, 80, J.aq, 44, 4, 5); cluster(g, 86, 744, 66, J.ro, 45, 3, 4);
      for (let k = 0; k < 5; k++) gemChip(g, 160 + k * 50, 740, 11, JL[k], 2.5, k);
    }, 1.2);
  }
  // a crystal spire rising out of the depths of the shaft: three tall glowing points, their feet fading into the dark
  function spire(v) {
    return bake(460, 1500, (g) => {
      const C = v ? [J.aq, J.sa, J.qz] : [J.am, J.ro, J.qz];
      // (prop audit) no more fade into nothing: the spires stand on a solid lilac rock base (a lit top, a darker lower
      // course), the crystals' facet lines in a darker tone, chips of gem at the foot
      shadow(g, 230, 1488, 214, 10);
      crystal(g, 140, 1420, 120, 980, -0.06, C[1], 7); crystal(g, 315, 1420, 104, 880, 0.04, C[2], 7); crystal(g, 235, 1420, 150, 1300, 0, C[0], 8);
      for (const [x, ww, h, a, c] of [[140, 120, 980, -0.06, C[1]], [315, 104, 880, 0.04, C[2]], [235, 150, 1300, 0, C[0]]]) {   // a darker facet line up each
        g.save(); g.translate(x, 1420); g.rotate(a); g.beginPath(); g.moveTo(ww * 0.1, -30); g.lineTo(ww * 0.08, -h + Math.min(h * 0.3, ww * 0.75) + 30); g.strokeStyle = c[1]; g.lineWidth = 7; g.stroke(); g.restore();
      }
      for (let k = 0; k < 4; k++) crystal(g, 95 + k * 90, 1430, 36, 220 + (k % 2) * 120, (1.5 - k) * 0.08, C[k % 3], 5);
      seed = 33 + v; const pts = [];
      for (let k = 0; k <= 12; k++) { const a = Math.PI + k / 12 * Math.PI, r = 0.86 + rnd() * 0.2; pts.push([230 + Math.cos(a) * 214 * r, 1450 + Math.sin(a) * 92 * r]); }
      pts.push([444, 1490], [16, 1490]);
      path(g, pts); g.fillStyle = RK; g.fill();
      g.save(); path(g, pts); g.clip();
      g.fillStyle = RKD; g.beginPath(); g.moveTo(0, 1452); for (let x = 0; x <= 460; x += 46) g.lineTo(x, 1446 + Math.sin(x / 50 + v) * 8); g.lineTo(460, 1500); g.lineTo(0, 1500); g.closePath(); g.fill();
      g.fillStyle = RKL; path(g, [[20, 1450], [70, 1384], [150, 1362], [120, 1400], [60, 1440]]); g.fill();
      g.fillStyle = "#7a6ca4"; g.fillRect(330, 1340, 140, 160);
      g.restore();
      path(g, pts); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      for (const [x, y, r, c] of [[70, 1470, 15, J.to], [190, 1478, 12, v ? J.ro : J.aq], [300, 1474, 14, J.em], [392, 1466, 12, J.sa]]) gemChip(g, x, y, r, c, 3.5, x);
      crystal(g, 30, 1478, 20, 46, -0.5, C[0], 4); crystal(g, 428, 1476, 22, 50, 0.5, C[1], 4);
    }, 0.8);
  }
  // the miners' tools: a barrel, a crate of gems, a pickaxe and a shovel leaning on them, a coil of rope, a sieve
  function minerTools() {
    return bake(560, 380, (g) => {
      shadow(g, 280, 370, 250, 10);
      g.beginPath(); g.moveTo(150, 370); g.lineTo(220, 120); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 8; g.stroke();   // the pickaxe
      g.beginPath(); g.moveTo(150, 150); g.quadraticCurveTo(220, 100, 300, 140); g.lineTo(290, 152); g.quadraticCurveTo(222, 122, 158, 166); g.closePath(); fs(g, STEEL, 5);
      g.beginPath(); g.moveTo(420, 370); g.lineTo(380, 110); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 7; g.stroke();   // the shovel
      g.beginPath(); g.moveTo(360, 96); g.lineTo(400, 92); g.lineTo(396, 60); g.lineTo(364, 64); g.closePath(); fs(g, STEELD, 4);
      rr(g, 40, 200, 150, 170, 40); fs(g, "#a8743e", 6);   // the barrel, its hoops and staves
      g.save(); rr(g, 40, 200, 150, 170, 40); g.clip(); for (let x = 60; x < 190; x += 26) { g.beginPath(); g.moveTo(x, 200); g.lineTo(x, 370); g.strokeStyle = "rgba(110,60,30,.4)"; g.lineWidth = 3; g.stroke(); } g.restore();
      for (const y of [228, 330]) { rr(g, 38, y, 154, 14, 5); fs(g, STEELD, 3); }
      ell(g, 115, 206, 70, 14); fs(g, "#8d5a34", 4); gemHeap(g, 115, 206, 110, 30, 2.5, 13);
      rr(g, 250, 250, 170, 120, 8); g.fillStyle = WOOD; g.fill(); g.save(); rr(g, 250, 250, 170, 120, 8); g.clip(); boards(g, 250, 250, 170, 120, 30, WOODD); g.restore();   // the crate
      rr(g, 250, 250, 170, 120, 8); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); gemHeap(g, 335, 254, 150, 44, 2.5, 14);
      for (let k = 0; k < 3; k++) { ell(g, 480, 340 - k * 12, 54 - k * 6, 18 - k * 2); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = "#e0c27a"; g.lineWidth = 5; g.stroke(); }   // a coil of rope
      ell(g, 470, 250, 56, 16); fs(g, "#c9cbe0", 5); for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(470 + k * 18, 238); g.lineTo(470 + k * 18, 262); g.strokeStyle = "rgba(90,80,120,.6)"; g.lineWidth = 2; g.stroke(); }   // a sieve
      for (let k = 0; k < 6; k++) gemChip(g, 60 + k * 85, 368, 12, JL[(k + 2) % 6], 2.5, k);
    }, 1.5);
  }
  // a grove of tall glowing mushrooms: big domed caps with gills and spots, a ring of little ones round their feet
  function mushGrove(v) {
    return bake(720, 640, (g) => {
      shadow(g, 360, 626, 320, 12);
      const P = MC[v];
      const list = [[360, 620, 120, 430, 0], [190, 624, 86, 300, 1], [540, 622, 96, 340, 1], [90, 628, 50, 150, 0], [640, 630, 54, 170, 0], [280, 630, 44, 120, 1], [460, 632, 40, 110, 0]];
      for (const [x, y, r, h, c] of list) {
        const C = P[c];
        // (prop audit) stems like mush0/1's: thick and cream with a darker side, a little foot bulb; a frilly gill ring
        const sw = Math.max(12, r * 0.24);
        const stem = () => { g.beginPath(); g.moveTo(x - sw * 1.25, y); g.quadraticCurveTo(x - sw * 1.3, y - sw * 0.9, x - sw, y - sw * 1.2); g.quadraticCurveTo(x - sw * 0.82, y - h * 0.55, x - sw * 0.9, y - h); g.lineTo(x + sw * 0.9, y - h); g.quadraticCurveTo(x + sw * 0.82, y - h * 0.55, x + sw, y - sw * 1.2); g.quadraticCurveTo(x + sw * 1.3, y - sw * 0.9, x + sw * 1.25, y); g.closePath(); };
        stem(); g.fillStyle = "#f4eee0"; g.fill(); g.save(); stem(); g.clip(); g.fillStyle = "#ddd0c0"; g.fillRect(x + sw * 0.35, y - h, sw * 1.2, h); g.fillStyle = CREAM; g.fillRect(x - sw * 0.7, y - h, sw * 0.3, h); g.restore(); stem(); fs(g, null, 5);
        const fr = () => { g.beginPath(); g.moveTo(x - r * 0.82, y - h + 2); const n = 7; for (let j = 0; j < n; j++) { const xa = x - r * 0.82 + (j + 0.5) * r * 1.64 / n, xb = x - r * 0.82 + (j + 1) * r * 1.64 / n; g.quadraticCurveTo(xa, y - h + r * 0.34, xb, y - h + 2); } g.lineTo(x + r * 0.7, y - h - r * 0.1); g.lineTo(x - r * 0.7, y - h - r * 0.1); g.closePath(); };
        fr(); g.fillStyle = "#f2e4d2"; g.fill(); g.save(); fr(); g.clip(); g.fillStyle = "#dcc8b2"; g.fillRect(x + r * 0.2, y - h - r * 0.2, r, r * 0.7); g.restore(); fr(); fs(g, null, 4);
        g.beginPath(); g.moveTo(x - r, y - h + 4); g.quadraticCurveTo(x - r * 1.02, y - h - r * 1.05, x, y - h - r * 1.05); g.quadraticCurveTo(x + r * 1.02, y - h - r * 1.05, x + r, y - h + 4); g.quadraticCurveTo(x, y - h + r * 0.32, x - r, y - h + 4); g.closePath();
        g.fillStyle = C[0]; g.fill(); g.save(); g.clip(); ell(g, x + r * 0.5, y - h, r * 0.85, r * 0.7); g.fillStyle = C[1]; g.fill(); ell(g, x - r * 0.42, y - h - r * 0.66, r * 0.34, r * 0.16, -0.4); g.fillStyle = C[2]; g.fill(); g.restore();
        g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        for (const [dx, dy, rs] of [[-0.5, -0.5, 0.12], [0.12, -0.78, 0.1], [0.55, -0.42, 0.1], [-0.12, -0.3, 0.08], [0.3, -0.2, 0.06]]) { circ(g, x + dx * r, y - h + dy * r, r * rs); g.fillStyle = "#fffaf3"; g.fill(); }
      }
      // moss tufts round the feet: little clumps of pointed leaves in two greens
      const moss = (mx, s) => { for (const [a, l, c] of [[-0.7, 0.8, "#4f9c78"], [0.7, 0.8, "#4f9c78"], [-0.25, 1.1, "#73c294"], [0.3, 1, "#5fae86"]]) {
        g.save(); g.translate(mx, 632); g.rotate(a); g.beginPath(); g.moveTo(-s * 0.32, 0); g.quadraticCurveTo(-s * 0.3, -s * l * 0.6, 0, -s * l); g.quadraticCurveTo(s * 0.3, -s * l * 0.6, s * 0.32, 0); g.closePath(); fs(g, c, 3.5); g.restore(); } };
      for (const [mx, s] of [[130, 34], [240, 30], [300, 26], [430, 30], [500, 34], [600, 28], [680, 26], [40, 26]]) moss(mx, s);
      cluster(g, 360, 632, 90, v ? J.am : J.aq, 70 + v, 3, 4);
    }, 1.1);
  }

  // ---------- the camp: the mine office, crates, parked carts, the flume, lanterns, signs ----------
  const OF = { w: 1300, h: 1100, clock: [650, 455, 66], bell: [650, 236], chim: [935, 300], lamps: [[430, 760], [870, 760]] };
  function office() {
    return bake(OF.w, OF.h, (g) => {
      const G = 1100;
      shadow(g, 650, 1086, 600, 22);
      // the log walls: round logs stacked, darker under each, log ends at the corners
      const wall = () => { g.beginPath(); g.rect(190, 560, 920, 500); };
      wall(); g.fillStyle = LOG; g.fill();
      g.save(); wall(); g.clip();
      for (let y = 560; y < 1060; y += 44) { g.fillStyle = LOGD; g.fillRect(190, y + 32, 920, 12); g.fillStyle = LOGL; g.fillRect(190, y + 4, 920, 7); g.strokeStyle = "rgba(110,60,30,.4)"; g.lineWidth = 3; g.beginPath(); g.moveTo(190, y + 44); g.lineTo(1110, y + 44); g.stroke(); }
      seed = 3; g.fillStyle = LOGD; for (let k = 0; k < 40; k++) { ell(g, 200 + rnd() * 900, 580 + Math.floor(rnd() * 11) * 44 + 18, 10, 5); g.fill(); }
      g.fillStyle = "rgba(80,40,30,.18)"; g.fillRect(940, 560, 170, 500);
      g.restore(); wall(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      for (const x of [190, 1110]) for (let y = 582; y < 1060; y += 44) { circ(g, x, y, 24); fs(g, LOGL, 5); circ(g, x, y, 13); g.strokeStyle = LOGD; g.lineWidth = 3; g.stroke(); }
      // the stone footing
      g.save(); g.beginPath(); g.rect(160, 1040, 980, 60); g.clip(); seed = 6;
      for (let x = 160; x < 1140; x += 60 + rnd() * 30) { rr(g, x, 1044 + rnd() * 6, 54 + rnd() * 20, 50, 12); g.fillStyle = rnd() < 0.5 ? "#c9bfdc" : "#ddd5ea"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      g.restore();
      // the chimney (stones), behind the roof
      rr(g, 890, 250, 90, 300, 8); fs(g, "#cfc6de", 7);
      g.save(); rr(g, 890, 250, 90, 300, 8); g.clip(); for (let y = 262; y < 550; y += 34) for (let x = 890 + ((y / 34) % 2) * 22; x < 980; x += 44) { rr(g, x, y, 40, 28, 8); g.strokeStyle = "rgba(90,70,110,.45)"; g.lineWidth = 3; g.stroke(); } g.restore();
      rr(g, 880, 240, 110, 30, 8); fs(g, "#b8adcc", 6);
      // the roof: a steep gable, shingles, a cream trim along the edge
      const roof = () => path(g, [[120, 620], [650, 290], [1180, 620], [1140, 650], [650, 345], [160, 650]]);
      const face = () => path(g, [[200, 580], [650, 335], [1100, 580]]);
      face(); g.fillStyle = WOODL; g.fill(); g.save(); face(); g.clip(); boards(g, 200, 330, 900, 260, 34, WOODD); g.restore(); face(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      roof(); g.fillStyle = ROOF; g.fill(); g.save(); roof(); g.clip(); shingles(g, 100, 280, 1200, 660, 16, ROOFD); g.restore(); roof(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      g.beginPath(); g.moveTo(160, 650); g.lineTo(650, 345); g.lineTo(1140, 650); g.strokeStyle = O; g.lineWidth = 24; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 12; g.stroke();
      // the clock in the gable: a wooden surround and a gold rim (its face and hands are live)
      circ(g, OF.clock[0], OF.clock[1], OF.clock[2] + 22); fs(g, WOOD, 7); circ(g, OF.clock[0], OF.clock[1], OF.clock[2] + 8); fs(g, GOLD, 5);
      // the belfry on the ridge: two posts, a little roof, a gold ball (the bell swings live)
      for (const x of [600, 700]) timber(g, x - 10, 186, 20, 120, 5, WOODD);
      path(g, [[570, 196], [650, 130], [730, 196]]); fs(g, ROOF, 7); circ(g, 650, 120, 14); fs(g, GOLD, 5);
      rr(g, 590, 300, 120, 20, 6); fs(g, WOOD, 5);
      // the porch: a shingled awning on posts, a plank deck, a rail
      const aw = () => path(g, [[150, 740], [230, 690], [1070, 690], [1150, 740]]);
      aw(); g.fillStyle = ROOF; g.fill(); g.save(); aw(); g.clip(); shingles(g, 140, 680, 1160, 750, 12, ROOFD); g.restore(); aw(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      rr(g, 150, 736, 1000, 26, 8); fs(g, WOODL, 6);
      for (const x of [200, 440, 860, 1100]) timber(g, x - 14, 760, 28, 280, 5, WOOD);
      rr(g, 150, 1030, 1000, 26, 6); fs(g, WOOD, 6);
      for (const x0 of [200, 880]) { rr(g, x0, 940, 220, 14, 5); fs(g, WOODL, 4); for (let x = x0 + 20; x < x0 + 220; x += 34) { rr(g, x, 954, 10, 76, 4); fs(g, WOODL, 3); } }
      // the door, the windows (warm light, cross frames, a window box of little crystals)
      rr(g, 590, 830, 120, 210, 12); fs(g, WOODD, 8); g.save(); rr(g, 590, 830, 120, 210, 12); g.clip(); boards(g, 590, 830, 120, 210, 30, "#6e4426"); g.restore();
      rr(g, 615, 856, 70, 54, 10); fs(g, LAMPY, 5); circ(g, 690, 950, 7); fs(g, GOLD, 3);
      for (const x of [330, 970]) {
        rr(g, x - 72, 820, 144, 120, 10); fs(g, "#ffe39a", 7);
        g.beginPath(); g.moveTo(x, 820); g.lineTo(x, 940); g.moveTo(x - 72, 880); g.lineTo(x + 72, 880); g.strokeStyle = WOODD; g.lineWidth = 10; g.stroke();
        rr(g, x - 84, 808, 168, 144, 12); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
        rr(g, x - 90, 936, 180, 30, 8); fs(g, WOOD, 5);
        for (let k = 0; k < 5; k++) crystal(g, x - 64 + k * 32, 938, 18, 34 + (k % 2) * 14, (k - 2) * 0.15, JL[(k + (x > 600 ? 2 : 0)) % 6], 3);
      }
      // the sign over the door
      rr(g, 470, 772, 360, 50, 14); fs(g, CREAM, 6); words(g, "Mine Office", 650, 798, 320, 36, "#6a4fa0");
      // the lanterns on the porch beam (they glow live)
      for (const [x, y] of OF.lamps) { g.beginPath(); g.moveTo(x, 760); g.lineTo(x, y + 6); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); lanternArt(g, x, y + 6, 46, 6); }
      // on the porch: a crate of gems, a barrel, a pickaxe leaning on the wall
      rr(g, 880, 960, 130, 76, 8); fs(g, WOOD, 6); gemHeap(g, 945, 964, 120, 40, 2.5, 4);
      g.save(); rr(g, 880, 960, 130, 76, 8); g.clip(); boards(g, 880, 960, 130, 76, 26, WOODD); g.restore(); rr(g, 880, 960, 130, 76, 8); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 1030, 930, 90, 110, 26); fs(g, "#a8743e", 6); for (const y of [952, 1012]) { rr(g, 1030, y, 90, 12, 4); fs(g, STEELD, 3); }
      g.beginPath(); g.moveTo(520, 1036); g.lineTo(560, 880); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(516, 900); g.quadraticCurveTo(560, 866, 608, 890); g.lineTo(600, 898); g.quadraticCurveTo(560, 880, 520, 912); g.closePath(); fs(g, STEEL, 5);
      // gems in the grass at its foot
      for (let k = 0; k < 6; k++) gemChip(g, 240 + k * 160 + (k % 2) * 30, 1080, 16, JL[k], 3, k);
    }, 0.85);
  }
  function crates() {
    return bake(420, 300, (g) => {
      shadow(g, 210, 290, 200, 10);
      const box = (x, y, w, h) => {
        rr(g, x, y, w, h, 8); g.fillStyle = WOOD; g.fill(); g.save(); rr(g, x, y, w, h, 8); g.clip(); boards(g, x, y, w, h, h / 4, WOODD); g.restore();
        rr(g, x, y, w, h, 8); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        for (const [ax, ay] of [[x, y], [x + w - 26, y], [x, y + h - 26], [x + w - 26, y + h - 26]]) { rr(g, ax, ay, 26, 26, 5); fs(g, STEELD, 3); }
      };
      gemHeap(g, 120, 140, 190, 70, 3, 9); box(20, 140, 200, 150);
      rr(g, 64, 186, 112, 40, 8); fs(g, CREAM, 4); words(g, "GEMS", 120, 207, 96, 28, "#6a4fa0");
      gemHeap(g, 320, 182, 150, 50, 3, 10); box(240, 180, 160, 110);
      g.save(); g.translate(330, 160); g.rotate(-0.5); rr(g, -80, -14, 160, 22, 5); fs(g, WOODL, 5); g.restore();
    }, 2);
  }
  // a mine cart: a riveted wooden tub with iron bands, four little wheels, piled with gems (c: the tub's colour)
  const CARTC = [["#d9604f", "#b8463a"], ["#4fa7a0", "#3a8580"], ["#e9b244", "#c88f2a"]];
  const CT = { w: 360, h: 300 };
  function cartArt(c, rail) {
    return bake(CT.w, CT.h + (rail ? 30 : 0), (g) => {
      const [col, dk] = CARTC[c];
      if (rail) { rr(g, 8, 300, 344, 14, 6); fs(g, STEEL, 4); for (let x = 24; x < 360; x += 60) { rr(g, x, 310, 30, 18, 3); fs(g, WOODD, 3); } }
      shadow(g, 180, 292, 160, 8, 0.25);
      gemHeap(g, 180, 112, 270, 80, 3.5, 21 + c);
      const tub = () => path(g, [[40, 110], [320, 110], [296, 250], [64, 250]]);
      tub(); g.fillStyle = col; g.fill(); g.save(); tub(); g.clip(); g.fillStyle = dk; g.fillRect(230, 100, 120, 160); g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(40, 100, 30, 160);
      for (const y of [140, 200]) { g.fillStyle = STEELD; g.fillRect(30, y, 300, 16); for (let x = 60; x < 320; x += 44) { circ(g, x, y + 8, 4); g.fillStyle = STEEL; g.fill(); } }
      g.restore(); tub(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      rr(g, 30, 100, 300, 22, 8); fs(g, dk, 6);
      for (const x of [96, 264]) { circ(g, x, 262, 30); fs(g, "#5b4b6f", 6); circ(g, x, 262, 12); fs(g, GOLD, 4); }
    }, 2);
  }
  function flumeArt() {   // the gem flume: a plank trough on X-braced legs, sloping down to a sorting tub of gems
    return bake(FL.w, FL.h, (g) => {
      shadow(g, 560, 588, 520, 12);
      const [ax, ay] = FL.a, [bx, by] = FL.b;
      for (let k = 0; k < 5; k++) {   // the legs: pairs of posts with an X brace
        const q = k / 4, x = lerp(ax + 40, bx - 120, q), y = lerp(ay, by, q) + 40;
        // (prop audit) stout legs and braces, a deeper trough with water showing in it and gems riding down
        g.beginPath(); g.moveTo(x + 2, y + 24); g.lineTo(x + 52, 566); g.moveTo(x + 52, y + 24); g.lineTo(x + 2, 566); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 12; g.stroke();
        timber(g, x - 20, y, 38, 592 - y, 5, WOODD); timber(g, x + 36, y, 38, 592 - y, 5, WOODD);
        for (const xx of [x - 1, x + 55]) { rr(g, xx - 22, 568, 44, 24, 6); fs(g, "#b8adcc", 4.5); }
      }
      // the trough: plank sides, iron bands, the water in the channel (it runs live), gems riding along it
      g.beginPath(); g.moveTo(ax, ay - 62); g.lineTo(bx, by - 62); g.lineTo(bx, by - 34); g.lineTo(ax, ay - 34); g.closePath(); g.fillStyle = "#5aa4e4"; g.fill();
      g.save(); g.clip(); g.beginPath(); g.moveTo(ax, ay - 56); g.lineTo(bx, by - 56); g.lineTo(bx, by - 46); g.lineTo(ax, ay - 46); g.closePath(); g.fillStyle = "#9fd2f6"; g.fill(); g.restore();
      g.beginPath(); g.moveTo(ax, ay - 62); g.lineTo(bx, by - 62); g.lineTo(bx, by - 34); g.lineTo(ax, ay - 34); g.closePath(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      for (const [q, c] of [[0.14, J.ru], [0.36, J.sa], [0.58, J.em], [0.8, J.to]]) gemChip(g, lerp(ax, bx, q), lerp(ay, by, q) - 54, 20, c, 3.5, (q * 10) | 0);
      g.beginPath(); g.moveTo(ax, ay - 36); g.lineTo(bx, by - 36); g.lineTo(bx, by + 36); g.lineTo(ax, ay + 36); g.closePath(); g.fillStyle = WOOD; g.fill();
      g.save(); g.clip(); g.beginPath(); g.moveTo(ax, ay + 18); g.lineTo(bx, by + 18); g.lineTo(bx, by + 40); g.lineTo(ax, ay + 40); g.closePath(); g.fillStyle = WOODD; g.fill();
      g.beginPath(); g.moveTo(ax, ay - 30); g.lineTo(bx, by - 30); g.strokeStyle = WOODL; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(ax, ay - 8); g.lineTo(bx, by - 8); g.moveTo(ax, ay + 14); g.lineTo(bx, by + 14); g.strokeStyle = WOODD; g.lineWidth = 3.5; g.stroke(); g.restore();
      g.beginPath(); g.moveTo(ax, ay - 36); g.lineTo(bx, by - 36); g.lineTo(bx, by + 36); g.lineTo(ax, ay + 36); g.closePath(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      for (let q = 0.1; q < 1; q += 0.2) { const x = lerp(ax, bx, q), y = lerp(ay, by, q); rr(g, x - 7, y - 38, 14, 76, 4); fs(g, STEELD, 3.5); }
      // the sorting tub at the end: a round wooden tub full of sparkling gems, water spilling into it
      ell(g, 980, 470, 110, 34); fs(g, "#7fc2f2", 6); gemHeap(g, 980, 480, 190, 46, 3, 31);
      rr(g, 870, 470, 220, 110, 18); g.fillStyle = WOOD; g.fill(); g.save(); rr(g, 870, 470, 220, 110, 18); g.clip(); for (let x = 880; x < 1090; x += 28) { g.beginPath(); g.moveTo(x, 470); g.lineTo(x, 580); g.strokeStyle = WOODD; g.lineWidth = 3; g.stroke(); } g.restore();
      rr(g, 870, 470, 220, 110, 18); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); for (const y of [494, 552]) { rr(g, 866, y, 228, 12, 5); fs(g, STEELD, 3); }
      rr(g, 120, 250, 280, 64, 14); fs(g, CREAM, 6); words(g, "Gem Flume", 260, 282, 250, 40, "#6a4fa0");
    }, 1);
  }
  const FL = { w: 1100, h: 600, a: [60, 200], b: [940, 420] };
  const LP = { w: 160, h: 560, hook: [118, 102] };
  // (prop audit) a stout two-tone timber post on a stone footing, a little crystal cluster for a cap, an arm held by a
  // solid wedge brace and an iron hook at its tip; the house lantern hangs off the hook, swaying (live)
  function lampPost() {
    return bake(LP.w, LP.h, (g) => {
      shadow(g, 48, 552, 44, 6);
      // the post: a lit left face, a shaded right face
      rr(g, 30, 62, 36, 460, 6); g.fillStyle = WOOD; g.fill(); g.save(); rr(g, 30, 62, 36, 460, 6); g.clip();
      g.fillStyle = WOODL; g.fillRect(30, 62, 10, 460); g.fillStyle = WOODD; g.fillRect(54, 62, 14, 460);
      g.strokeStyle = "#a8743e"; g.lineWidth = 3; for (const y of [150, 270, 400]) { g.beginPath(); g.moveTo(42, y); g.quadraticCurveTo(46, y + 20, 43, y + 44); g.stroke(); }
      g.restore(); rr(g, 30, 62, 36, 460, 6); fs(g, null, 5);
      // the arm and its wedge brace
      rr(g, 24, 70, 112, 24, 6); g.fillStyle = WOOD; g.fill(); g.fillStyle = WOODD; g.fillRect(26, 86, 108, 7); rr(g, 24, 70, 112, 24, 6); fs(g, null, 5);
      path(g, [[66, 92], [66, 168], [116, 92]]); g.fillStyle = WOODL; g.fill(); path(g, [[66, 130], [66, 168], [92, 92], [104, 92]]); g.fillStyle = WOOD; g.fill(); path(g, [[66, 92], [66, 168], [116, 92]]); fs(g, null, 5);
      // the iron band and the hook
      rr(g, 108, 66, 18, 32, 4); fs(g, "#5b4b6f", 4);
      g.beginPath(); g.arc(118, 102, 6, -Math.PI * 0.5, Math.PI * 1.3); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#6e6280"; g.lineWidth = 3.5; g.stroke();
      circ(g, 117, 80, 3.5); g.fillStyle = STEEL; g.fill();
      // the cap plate and its crystals
      rr(g, 24, 52, 48, 14, 5); fs(g, "#5b4b6f", 4);
      crystal(g, 32, 56, 16, 30, -0.45, J.ro, 3.5); crystal(g, 64, 56, 16, 32, 0.45, J.aq, 3.5); crystal(g, 48, 56, 22, 46, 0, J.am, 4);
      // the stone footing: two courses, a lit top, a shaded side
      rr(g, 16, 504, 66, 52, 10); g.fillStyle = "#c9bfdc"; g.fill(); g.save(); rr(g, 16, 504, 66, 52, 10); g.clip();
      g.fillStyle = "#a99cc6"; g.fillRect(60, 500, 30, 60); g.fillStyle = "#ddd5ea"; g.fillRect(16, 504, 70, 9);
      g.strokeStyle = "#8a7cb0"; g.lineWidth = 3.5; g.beginPath(); g.moveTo(16, 530); g.lineTo(84, 530); g.moveTo(44, 530); g.lineTo(44, 556); g.stroke(); g.restore();
      rr(g, 16, 504, 66, 52, 10); fs(g, null, 5);
    }, 2);
  }
  function signBoard(a, b, w, h, deco, col) {
    return bake(w, h, (g) => {
      shadow(g, w / 2, h - 8, w * 0.4, 8);
      for (const x of [w * 0.22, w * 0.78]) timber(g, x - 11, h * 0.45, 22, h * 0.55 - 6, 4, WOODD);
      rr(g, 12, 18, w - 24, h * 0.56, 18); fs(g, WOODL, 7);
      g.save(); rr(g, 12, 18, w - 24, h * 0.56, 18); g.clip(); boards(g, 12, 18, w - 24, h * 0.56, h * 0.14, WOOD); g.restore();
      rr(g, 30, 34, w - 60, h * 0.56 - 32, 12); fs(g, CREAM, 4);
      words(g, a, w / 2, 34 + (h * 0.56 - 32) * 0.36, w - 100, h * 0.15, col || "#6a4fa0");
      if (b) words(g, b, w / 2, 34 + (h * 0.56 - 32) * 0.76, w - 110, h * 0.085, "#8a6a9a");
      if (deco) deco(g, w, h);
    }, 1.4);
  }
  const gemDeco = (g, w, h) => { crystal(g, 30, 30 + h * 0.2, 26, 60, -0.3, J.am, 4); crystal(g, w - 30, 30 + h * 0.2, 26, 60, 0.3, J.aq, 4); };

  // ---------- THE MINE ENTRANCE (outside) and the exit's mouth (in the cavern): 1800 x 1400, 1 px = 6.67 world ----------
  // The opening is a hole: through it you see the timbered adit (the rings). Posts 375 px either side of the middle, the
  // cap beam's underside at 405 px up (2500 and 2700 world: inside the rings' outline, so its edges never show).
  const MP = { w: 1800, h: 1400, hw: 375, top: 995, lamps: [[900 - 470, 960], [900 + 470, 960]] };
  function portal(cave) {
    return bake(MP.w, MP.h, (g) => {
      const C = 900, G = 1400, hw = MP.hw, top = MP.top;
      seed = cave ? 77 : 44;
      const face = [[30, G]]; for (let k = 0; k <= 18; k++) { const q = k / 18, x = 30 + q * (MP.w - 60), rise = Math.sin(q * Math.PI); const peak = (cave ? 60 : 90) + (k % 2 ? 60 : -10) + rnd() * 70; face.push([x, G - 40 - (G - 40 - peak) * Math.pow(rise, 0.45)]); } face.push([MP.w - 30, G]);   // it slopes down to the ground at both sides
      const hole = () => { g.moveTo(C - hw, G); g.lineTo(C - hw, top); g.lineTo(C + hw, top); g.lineTo(C + hw, G); g.closePath(); };
      g.beginPath(); face.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); hole();
      g.fillStyle = cave ? CRK : "#9a8cc0"; g.fill("evenodd");
      g.save(); g.beginPath(); face.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); hole(); g.clip("evenodd");
      strata(g, 0, 0, MP.w, G, cave ? CRKD : "#8070ad", cave ? CRKL : "#c0b2e2", 70, cave ? 12 : 13);
      g.fillStyle = "rgba(40,25,80,.14)"; g.fillRect(1250, 0, 600, G);
      vein(g, [[80, 900], [300, 820], [520, 860], [610, 760]], [J.ru, J.to, J.ru], 34, 4);
      vein(g, [[1220, 700], [1400, 780], [1600, 720], [1760, 800]], [J.sa, J.em, J.aq], 34, 4);
      vein(g, [[700, 600], [900, 560], [1120, 610]], [J.ro, J.am], 28, 4);
      if (!cave) {   // snow on the high ledges, little pines on them
        g.beginPath(); for (let x = 300; x <= 1500; x += 20) g.lineTo(x, face[Math.round(x / 100)][1] + 4); for (let x = 1500; x >= 300; x -= 20) g.lineTo(x, face[Math.round(x / 100)][1] + 46 + Math.sin(x / 40) * 16); g.closePath(); g.fillStyle = "#f4f1ff"; g.fill(); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = 4; g.stroke();
      }
      g.restore();
      g.beginPath(); face.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      // ledges with plants (outside: pines and tufts; in the cavern: glowing mushrooms and crystals)
      for (const [x, y, w] of [[260, 760, 220], [1500, 640, 240], [520, 470, 180], [1180, 380, 200]]) {
        rr(g, x - w / 2, y, w, 34, 14); fs(g, cave ? CRKL : RKL, 6);
        if (cave) { cluster(g, x, y + 4, w * 0.7, [J.am, J.aq, J.ro][(x / 400 | 0) % 3], x, 4, 5); }
        else { pineTree(g, x - w * 0.18, y + 6, 110, 220, 5, x); pineTree(g, x + w * 0.2, y + 6, 90, 170, 5, x + 1); }
      }
      for (const [x, y, s, c] of [[330, 1250, 240, J.am], [1490, 1240, 250, J.aq], [200, 1110, 150, J.ro], [1600, 1080, 150, J.em]]) cluster(g, x, y, s, c, x + y, 4, 6);
      // the timber frame: two great posts, a cap beam over them, corner braces, a header board
      timber(g, C - hw - 70, top - 30, 76, G - top + 30, 9, LOG);
      timber(g, C + hw - 6, top - 30, 76, G - top + 30, 9, LOG);
      timber(g, C - hw - 150, top - 110, hw * 2 + 300, 96, 9, LOG);
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(C + s * (hw - 6), top + 150); g.lineTo(C + s * (hw - 150), top - 14); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = LOGL; g.lineWidth = 20; g.stroke(); }
      for (const s of [-1, 1]) for (const y of [top + 60, top + 230]) { circ(g, C + s * (hw + 32), y, 8); g.fillStyle = STEELD; g.fill(); }
      rr(g, C - 330, top - 260, 660, 132, 22); fs(g, CREAM, 9);
      g.save(); rr(g, C - 330, top - 260, 660, 132, 22); g.clip(); g.fillStyle = "rgba(160,120,200,.14)"; g.fillRect(C - 330, top - 160, 660, 40); g.restore();
      words(g, cave ? "Back to daylight" : "Crystal Gem Mine", C, top - 202, 590, 68, "#6a4fa0");
      words(g, cave ? "up the exit tunnel" : "mind the carts, enjoy the sparkle", C, top - 152, 520, 30, "#8a6a9a");
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(C + s * 250, top - 128); g.lineTo(C + s * 250, top - 110); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
      crystal(g, C - 330, top - 236, 44, 110, -0.4, J.am, 6); crystal(g, C + 330, top - 236, 44, 110, 0.4, J.aq, 6);
      // the lanterns' hooks (the lanterns themselves swing live)
      for (const [x, y] of MP.lamps) { g.beginPath(); g.moveTo(C + Math.sign(x - C) * (hw + 30), y - 40); g.lineTo(x, y - 40); g.lineTo(x, y - 20); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = STEELD; g.lineWidth = 4; g.stroke(); }
      // crates and a cart by the posts, gems on the ground
      if (!cave) { rr(g, C + hw + 120, 1290, 150, 100, 10); fs(g, WOOD, 7); gemHeap(g, C + hw + 195, 1296, 140, 40, 3, 6); }
      for (let k = 0; k < 7; k++) gemChip(g, 120 + k * 240 + (k % 2) * 50, 1380, 18, JL[k % 6], 3, k);
    }, 0.78);
  }

  // ---------- the rings: the adit and the exit tunnel (timber sets), the geode (crystal points), far to near ----------
  // Each road piece of a drive-through has a ring (js/track-mine.js): the band of wall between this cross-section and the
  // one just beyond it. Heights in world units (ww / 1300 px a unit), widths in ww (the road's half-width there).
  const GEO = [];
  for (let k = 0; k <= 14; k++) { const a = -0.22 + (Math.PI + 0.44) * k / 14; GEO.push([Math.cos(a), 2500 + Math.sin(a) * 3000]); }
  // (Jaime round 2: the geode's lower walls were one tall flat purple plane each side) they rise in four bulging courses
  const GWALL = [[1.035, 430], [0.985, 880], [1.03, 1360]];
  const RING = {
    tring: { TW: 2.05, pts: [[-1, 0], [-1, 2300], [-0.82, 2900], [-0.36, 3250], [0.36, 3250], [0.82, 2900], [1, 2300], [1, 0]],
      near: [104, 86, 160], far: [26, 20, 52], day: [210, 200, 236], cap: 2600 },
    gring: { TW: 2.5, pts: [[1, 0]].concat(GWALL, GEO, GWALL.map(([x, h]) => [-x, h]).reverse(), [[-1, 0]]), near: [134, 82, 196], far: [44, 24, 78], day: [200, 170, 240] },
  };
  const rgb = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const mixc = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
  const RG = { t: -1, grp: null, have: false, prev: [], px: 0, py: 0, pw: 0, exit: null, seen: false, seenNext: false };
  const buf = [], FAC = { ln: [], ag: [], pk: [], bk: [[], [], [], [], [], [], [], []] }, GTONE = [[236, 206, 255], [64, 30, 116], [190, 120, 240], [120, 96, 220]];
  const capW = (w) => Math.min(6, Math.max(1, w));   // outlines never drawn gigantic right by the camera
  function ring(g, sp, sx, sy, ww, clip, t, kind) {
    const cfg = RING[kind];
    if (t !== RG.t) { RG.t = t; RG.grp = null; RG.exit = null; }
    if (sp.grp !== RG.grp) { RG.grp = sp.grp; RG.have = false; }
    if (!sp.lamp && !sp.exit && ww < 24 && sp.n % 3) return;   // far off, only every third ring: fewer, still seamless bands
    const a = KIT().fade(sp); if (a <= 0) return;
    const vk = ww / 1300, hw = cfg.TW * ww, P = cfg.pts;
    buf.length = 0; for (const [xf, h] of P) buf.push(sx + xf * hw, sy - h * vk);
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width + 40, clip + 20); g.clip(); }
    g.globalAlpha = a;
    const f = clamp((1300 / Math.max(1e-3, vk) - 1500) / 32000, 0, 1) * 0.85;   // darker into the distance
    const lit = kind === "tring" ? (sp.lamp ? 1 : mod(sp.n - 2, 5) === 1 || mod(sp.n - 2, 5) === 4 ? 0.55 : 0.3) : 0.92;
    let c = mixc(mixc(cfg.near, [40, 30, 80], 1 - lit), cfg.far, f);
    if (sp.toExit < 12) c = mixc(c, cfg.day, (1 - sp.toExit / 12) * 0.55);
    if (sp.exit) { RG.exit = { x: sx, y: sy - (kind === "gring" ? 2500 : 1600) * vk, r: hw * 1.1, kind }; RG.seenNext = true; }
    else if (RG.have) {
      g.beginPath();
      for (let k = 0; k < P.length; k++) k ? g.lineTo(buf[k * 2], buf[k * 2 + 1]) : g.moveTo(buf[0], buf[1]);
      for (let k = P.length - 1; k >= 0; k--) g.lineTo(RG.prev[k * 2], RG.prev[k * 2 + 1]);
      g.closePath(); g.fillStyle = rgb(c); g.fill();
      if (kind === "gring" && ww > 3) {   // Mr. Picky round 2 (Jaime): faceted crystal walls with real geode texture, cell by cell
        // every cell is cut into two crystal facets (one catching the light, one in shade), tones vary like a geode's lining,
        // agate banding runs through some cells, and here and there a crystal-lined pocket glints (dark hollow, druzy rim)
        // (frame cost) the band's flat fill is the cell's other half: each cell paints ONE opaque facet triangle over it,
        // in its own lit or shaded geode tone, so the wall is painted about 1.5 times over, not 3; far rings keep the
        // flat band (LOD), facet lines and agate only up close, pockets only right up close
        const cx = sx, cy = sy - 2500 * vk, fine = ww > 9, facets = ww > 5;
        FAC.ln.length = 0; FAC.ag.length = 0; FAC.pk.length = 0; for (const L of FAC.bk) L.length = 0;
        if (facets) for (let k = 0; k < P.length - 1; k++) {
          const h = hsh(k * 3.1 + Math.floor((sp.n + k * 1.7) / 3) * 7.7), h2 = hsh(k * 5.3 + sp.n * 1.9), h3 = hsh(k * 7.7 + Math.floor(sp.n / 2) * 3.3 + 0.5);
          const ax = buf[k * 2], ay = buf[k * 2 + 1], bx = buf[k * 2 + 2], by = buf[k * 2 + 3], qx = RG.prev[k * 2 + 2], qy = RG.prev[k * 2 + 3], dx = RG.prev[k * 2], dy = RG.prev[k * 2 + 1];
          const odd = (k + sp.n) % 2, ti = h < 0.3 ? 0 : h < 0.55 ? 1 : h < 0.8 ? 2 : 3;   // the facet goes in one of 8 colour buckets (4 geode tones x lit / shaded)
          FAC.bk[ti * 2 + (h2 < 0.5 ? 0 : 1)].push(odd ? [ax, ay, bx, by, qx, qy] : [bx, by, qx, qy, dx, dy]);
          if (fine && h2 < 0.3) FAC.ln.push(odd ? [ax, ay, qx, qy] : [bx, by, dx, dy]);
          // agate banding through a run of cells: fine bands of pale violet across the cell
          if (fine && h > 0.62 && h < 0.8) for (const q of [0.3, 0.5, 0.7]) FAC.ag.push([lerp(ax, dx, q), lerp(ay, dy, q), lerp(bx, qx, q), lerp(by, qy, q)]);
          // a crystal-lined pocket: a dark hollow, a rim of little crystal points round it pointing in, a glint inside
          if (ww > 12 && h3 > 0.8 && sp.n % 2 === 0) FAC.pk.push([ax, ay, bx, by, qx, qy, dx, dy, k]);
        }
        for (let bi = 0; bi < 8; bi++) {   // one fill per bucket
          const L = FAC.bk[bi]; if (!L.length) continue;
          const base = mixc(c, mixc(GTONE[bi >> 1], cfg.far, f), 0.3), col = bi & 1 ? mixc(base, [30, 12, 60], 0.28) : mixc(base, mixc([250, 232, 255], cfg.far, f), 0.34);
          g.beginPath(); for (const T6 of L) { g.moveTo(T6[0], T6[1]); g.lineTo(T6[2], T6[3]); g.lineTo(T6[4], T6[5]); g.closePath(); } g.fillStyle = rgb(col); g.fill();
        }
        if (FAC.ln.length) { g.beginPath(); for (const L4 of FAC.ln) { g.moveTo(L4[0], L4[1]); g.lineTo(L4[2], L4[3]); } g.strokeStyle = "rgba(255,240,255,.45)"; g.lineWidth = capW(ww * 0.012); g.stroke(); }
        if (FAC.ag.length) { g.beginPath(); for (const L4 of FAC.ag) { g.moveTo(L4[0], L4[1]); g.lineTo(L4[2], L4[3]); } g.strokeStyle = "rgba(240,226,255,.42)"; g.lineWidth = capW(ww * 0.03); g.stroke(); }
        for (const [ax, ay, bx, by, qx, qy, dx, dy, k] of FAC.pk) {
          const mx = (ax + bx + qx + dx) / 4, my = (ay + by + qy + dy) / 4, ins = 0.62, pk = [[ax, ay], [bx, by], [qx, qy], [dx, dy]].map(([x, y]) => [mx + (x - mx) * ins, my + (y - my) * ins]);
          g.beginPath(); pk.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = rgb(mixc([40, 16, 76], cfg.far, f * 0.7)); g.fill();
          if (fine) { g.strokeStyle = O; g.lineWidth = capW(ww * 0.018); g.stroke(); }
          const C = [J.am, J.aq, J.ro, J.qz, J.sa][(k + sp.n) % 5];
          for (let side = 0; side < 2; side++) {
            g.beginPath();
            for (let j = side; j < 8; j += 2) {
              const e = j / 8 * 4, e0 = Math.floor(e), ef = e - e0, [x0, y0] = pk[e0], [x1, y1] = pk[(e0 + 1) % 4], bxx = lerp(x0, x1, ef), byy = lerp(y0, y1, ef);
              const tx = lerp(bxx, mx, 0.5 + (j % 3) * 0.1), ty = lerp(byy, my, 0.5 + (j % 3) * 0.1);
              g.moveTo(bxx + (x1 - x0) * 0.06, byy + (y1 - y0) * 0.06); g.lineTo(tx, ty); g.lineTo(bxx - (x1 - x0) * 0.06, byy - (y1 - y0) * 0.06); g.closePath();
            }
            g.fillStyle = rgb(mixc(hexc(C[side ? 2 : 0]), cfg.far, f * 0.8)); g.fill();
          }
          const tw = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 2.2 + k * 1.3 + sp.n)), 4), r = Math.min(Math.abs(bx - ax) + Math.abs(by - ay), ww * 0.5) * 0.35;
          if (r > 1.5) { g.globalAlpha = a * tw; g.drawImage(TWINK, mx - r, my - r, r * 2, r * 2); g.globalAlpha = a; }
        }
        if (ww > 7 && !sp.lamp) for (let k = 1 + (sp.n % 3); k < P.length - 1; k += 3) {   // little druzy points between the big ones
          const bx = (buf[k * 2] + RG.prev[k * 2]) / 2, by = (buf[k * 2 + 1] + RG.prev[k * 2 + 1]) / 2, dx = cx - bx, dy = cy - by, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
          const len = L * (0.07 + ((k * 5 + sp.n) % 4) * 0.025), wd = ww * 0.07, C = [J.am, J.qz, J.ro, J.am, J.aq][(k * 3 + sp.n) % 5], px = -uy * wd, py = ux * wd, tx = bx + ux * len, ty = by + uy * len;
          g.beginPath(); g.moveTo(bx + px, by + py); g.lineTo(tx, ty); g.lineTo(bx - px, by - py); g.closePath(); g.fillStyle = rgb(mixc(hexc(C[0]), cfg.far, f * 0.8)); g.fill();
          g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.lineTo(bx + px, by + py); g.closePath(); g.fillStyle = rgb(mixc(hexc(C[2]), cfg.far, f * 0.8)); g.fill();
          if (ww > 14) { g.beginPath(); g.moveTo(bx + px, by + py); g.lineTo(tx, ty); g.lineTo(bx - px, by - py); g.strokeStyle = O; g.lineWidth = capW(ww * 0.02); g.stroke(); }
        }
      }
      if (kind === "gring" && ww > 4) {   // the geode's rings of crystal: a lit rib along each, facet lines across the band
        g.beginPath(); for (let k = 1; k < P.length - 1; k++) k > 1 ? g.lineTo(buf[k * 2], buf[k * 2 + 1]) : g.moveTo(buf[2], buf[3]);
        g.strokeStyle = rgb(mixc([226, 196, 255], cfg.far, f)); g.lineWidth = capW(ww * 0.035); g.stroke();
        g.beginPath(); for (let k = 2 + (sp.n % 2); k < P.length - 2; k += 2) { g.moveTo(buf[k * 2], buf[k * 2 + 1]); g.lineTo(RG.prev[k * 2], RG.prev[k * 2 + 1]); }
        g.strokeStyle = rgb(mixc([96, 52, 150], cfg.far, f)); g.lineWidth = capW(ww * 0.02); g.stroke();
      }
      if (ww > 5 && sp.n % 4 === 1) {   // gems glinting in the walls
        for (let j = 0; j < 2; j++) {
          const k = 1 + ((sp.n * 3 + j * 5) % (P.length - 2)), x = (buf[k * 2] + RG.prev[k * 2]) / 2, y = (buf[k * 2 + 1] + RG.prev[k * 2 + 1]) / 2;
          const tw = Math.pow(Math.max(0, Math.sin(t * 2.6 + sp.n * 1.7 + j * 2)), 3), r = Math.max(1, ww * 0.06);
          const C = JL[(sp.n + j) % 6]; g.fillStyle = C[0]; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.8, y); g.lineTo(x, y + r); g.lineTo(x - r * 0.8, y); g.closePath(); g.fill();
          if (tw > 0.05 && r > 1.5) { g.globalAlpha = a * tw; g.drawImage(TWINK, x - r * 2, y - r * 2, r * 4, r * 4); g.globalAlpha = a; }
        }
      }
    }
    if (sp.lamp && ww > 1.5) {
      const lw = capW(ww * 0.05);
      if (kind === "tring") {   // a timber set: two posts and a cap beam, a lantern hanging from it, swinging a little
        const ph = hw * 0.94, cy = sy - cfg.cap * vk, pw = Math.max(1, ww * 0.12);
        g.fillStyle = rgb(mixc([150, 100, 62], cfg.far, f)); g.strokeStyle = O; g.lineWidth = lw;
        for (const s of [-1, 1]) { g.beginPath(); g.rect(sx + s * ph - pw / 2, cy, pw, sy - cy); g.fill(); g.stroke(); }
        g.beginPath(); g.rect(sx - ph - pw * 0.6, cy - pw * 0.8, ph * 2 + pw * 1.2, pw * 0.9); g.fill(); g.stroke();
        if (ww > 5) {
          const ls = ww * 0.2, sw = Math.sin(t * 1.6 + sp.ph) * 0.12, lx = sx, ly = cy + pw * 0.1;
          if (ls > 1.5) { g.globalAlpha = a * (0.6 + 0.2 * Math.sin(t * 5 + sp.n)); g.drawImage(GLOW, lx - ls * 2.4, ly + ls * 0.9 - ls * 2.4, ls * 4.8, ls * 4.8); g.globalAlpha = a; }
          g.save(); g.translate(lx, ly); g.rotate(sw); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, ls * 0.5); g.strokeStyle = O; g.lineWidth = Math.max(0.8, Math.min(3, lw * 0.5)); g.stroke();
          g.drawImage(A.pick(LANT, ls * DPRn), -ls * 0.5, ls * 0.45, ls, ls * LANT[0].height / LANT[0].width); g.restore();
        }
      } else {   // the geode: huge crystal points round the ring, glowing
        const n = P.length - 2;
        for (let k = 1; k <= n; k += 1) {
          if ((k + sp.n) % 2 || k < 2 || k > n - 1) continue;   // (not right down at the foot of the walls)
          const bx = buf[k * 2], by = buf[k * 2 + 1], cx = sx, cy = sy - 2500 * vk, dx = cx - bx, dy = cy - by, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
          const len = L * (0.22 + ((k * 7 + sp.n) % 5) * 0.05), wd = ww * 0.16, C = [J.am, J.qz, J.ro, J.am, J.sa][(k + sp.n) % 5];
          const tx = bx + ux * len, ty = by + uy * len, px = -uy * wd, py = ux * wd;
          g.beginPath(); g.moveTo(bx + px, by + py); g.lineTo(bx + px + ux * len * 0.72, by + py + uy * len * 0.72); g.lineTo(tx, ty); g.lineTo(bx - px + ux * len * 0.72, by - py + uy * len * 0.72); g.lineTo(bx - px, by - py); g.closePath();
          g.fillStyle = rgb(mixc(hexc(C[0]), cfg.far, f * 0.8)); g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
          g.beginPath(); g.moveTo(bx + px * 0.2, by + py * 0.2); g.lineTo(tx, ty); g.lineTo(bx + px, by + py); g.closePath(); g.fillStyle = rgb(mixc(hexc(C[2]), cfg.far, f * 0.8)); g.fill();
          g.beginPath(); g.moveTo(bx - px * 0.35, by - py * 0.35); g.lineTo(tx, ty); g.lineTo(bx - px + ux * len * 0.72, by - py + uy * len * 0.72); g.lineTo(bx - px, by - py); g.closePath(); g.fillStyle = rgb(mixc(hexc(C[1]), cfg.far, f * 0.8)); g.fill();
          if (ww > 10) { g.beginPath(); g.moveTo(bx + px * 0.2, by + py * 0.2); g.lineTo(tx, ty); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = capW(ww * 0.015); g.stroke(); }
          if (ww > 8 && (k + sp.n) % 4 === 0) { const r = ww * 0.3, q = 0.35 + 0.25 * Math.sin(t * 2 + k + sp.n); g.globalAlpha = a * q; g.drawImage(GLOWV, tx - r, ty - r, r * 2, r * 2); g.globalAlpha = a; }
        }
      }
    }
    g.globalAlpha = 1;
    if (clipIt) g.restore();
    RG.prev = buf.slice(); RG.px = sx; RG.py = sy; RG.pw = ww; RG.have = true;
  }
  const hexc = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

  // ---------- THE GIANT GEODE (the hero): 1900 x 1600, 1 px = 6.84 world; the road through the split ----------
  const GD = { w: 1900, h: 1600, cx: 950, cy: 1600 - 2500 / 6.84, rx: 3250 / 6.84 * 0.97, ry: 3000 / 6.84 * 0.97 };
  function geodeFront() {
    return bake(GD.w, GD.h, (g) => {
      const C = GD.cx, G = GD.h, H = () => { g.ellipse(C, GD.cy, GD.rx, GD.ry, 0, 0, TAU); }, HY = GD.cy;
      seed = 5; const rind = [];
      for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, r = 1 + (rnd() - 0.5) * 0.06 + (k % 2 ? 0.03 : 0); rind.push([C + Math.cos(a) * 850 * r, 830 + Math.sin(a) * (Math.sin(a) > 0 ? 820 : 730) * r]); }   // (its foot runs into the ground)
      const shell = () => { g.beginPath(); rind.forEach(([x, y], i) => (i ? g.lineTo(x, Math.min(G, y)) : g.moveTo(x, Math.min(G, y)))); g.closePath(); };
      shadow(g, C, G - 10, 920, 30, 0.3);
      shell(); g.beginPath(); rind.forEach(([x, y], i) => (i ? g.lineTo(x, Math.min(G, y)) : g.moveTo(x, Math.min(G, y)))); g.closePath(); H();
      g.fillStyle = "#9d8fb4"; g.fill("evenodd");
      g.save(); shell(); g.clip();
      for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(C, 820, 900 - k * 40, 760 - k * 36, 0, 0, TAU); g.strokeStyle = k % 2 ? "rgba(70,50,100,.22)" : "rgba(230,220,250,.18)"; g.lineWidth = 16; g.stroke(); }
      g.fillStyle = "rgba(50,30,80,.16)"; g.fillRect(C + 380, 0, 700, G);
      seed = 9; for (let k = 0; k < 60; k++) { const a = rnd() * TAU, r = 0.6 + rnd() * 0.4; circ(g, C + Math.cos(a) * 880 * r, 820 + Math.sin(a) * 740 * r, 8 + rnd() * 18); g.fillStyle = rnd() < 0.5 ? "rgba(80,60,110,.35)" : "rgba(220,210,240,.35)"; g.fill(); }
      for (let k = 0; k < 14; k++) { const a = rnd() * TAU, r = 0.75 + rnd() * 0.2; circ(g, C + Math.cos(a) * 880 * r, 820 + Math.sin(a) * 740 * r, 14 + rnd() * 16); g.fillStyle = rnd() < 0.5 ? "#a8c890" : "#c9d99a"; g.fill(); }   // lichen
      // the cut face round the split: agate bands (white, lilac, pale blue), then the crystal lining
      // (Mr. Picky round 1) the agate bands wave like real agate, each edged with a fine line, flecked and frosted
      const wavy = (d, ph) => { g.beginPath(); for (let k = 0; k <= 120; k++) { const a = k / 120 * TAU, w = d + Math.sin(a * 5 + ph) * 9 + Math.sin(a * 13 + ph * 2) * 4; const x = C + Math.cos(a) * (GD.rx + w), y = HY + Math.sin(a) * (GD.ry + w); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
      const AG = [[176, "#4e3f74"], [150, "#6a5592"], [132, "#f4f0fb"], [118, "#d8c6f2"], [104, "#b9a2e6"], [92, "#eef4ff"], [80, "#c7a2ee"], [66, "#9c6cd8"], [54, "#f6efff"], [44, "#dcc6fa"]];
      AG.forEach(([d, col], n) => { wavy(d, n * 0.7); g.fillStyle = col; g.fill(); g.strokeStyle = n % 3 === 0 ? "rgba(70,40,110,.45)" : "rgba(255,255,255,.5)"; g.lineWidth = 3; g.stroke(); });
      seed = 21; for (let k = 0; k < 160; k++) { const a = rnd() * TAU, d = 50 + rnd() * 120; circ(g, C + Math.cos(a) * (GD.rx + d), HY + Math.sin(a) * (GD.ry + d), 2 + rnd() * 4); g.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,.75)" : "rgba(90,50,140,.35)"; g.fill(); }
      // the rind: a pitted, lumpy skin, lit bumps along it
      for (let k = 0; k < 40; k++) { const [x, y] = rind[k]; if (y > G - 30) continue; const a = k / 40 * TAU; circ(g, x - Math.cos(a) * 40, Math.min(G - 20, y - Math.sin(a) * 40), 46 + (k % 3) * 12); g.fillStyle = k % 2 ? "rgba(200,190,225,.35)" : "rgba(70,55,100,.25)"; g.fill(); }
      for (let k = 0; k < 18; k++) { let x = C + (rnd() - 0.5) * 1500, y = 300 + rnd() * 1100; if (Math.hypot((x - C) / (GD.rx + 190), (y - HY) / (GD.ry + 190)) < 1) continue; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { x += (rnd() - 0.5) * 70; y += 20 + rnd() * 40; g.lineTo(x, y); } g.strokeStyle = "rgba(60,40,90,.4)"; g.lineWidth = 5; g.stroke(); }
      g.restore();
      g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); H(); g.fill(); g.restore();   // the split stays open
      // the crystal lining: amethyst points all round the hole, pointing in, light faces up
      for (let k = 0; k < 44; k++) {
        const a = k / 44 * TAU, bx = C + Math.cos(a) * (GD.rx + 40), by = HY + Math.sin(a) * (GD.ry + 40);
        if (by > G - 20) continue;
        const len = 70 + (k % 3) * 34, ang = Math.atan2(HY - by, C - bx) + Math.PI / 2;
        crystal(g, bx, by, 46 + (k % 2) * 16, len + 40, ang, k % 5 === 0 ? J.ro : k % 3 === 0 ? J.qz : J.am, 5);
      }
      g.beginPath(); H(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      g.save(); g.beginPath(); g.rect(0, 0, GD.w, G - 6); H(); g.clip("evenodd"); shell(); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.restore();   // (not across the split)
      // crystals poking out of the rind, rubble and gems at its foot
      for (const [x, y, s, c] of [[330, 660, 160, J.am], [1570, 600, 170, J.aq], [920, 260, 130, J.ro], [250, 1180, 150, J.em], [1650, 1150, 160, J.sa]]) cluster(g, x, y, s, c, x, 4, 6);
      for (const [x, s] of [[170, 100], [1730, 100], [360, 80], [1540, 90]]) rockLump(g, x, G - 18, s, s * 0.42, 6, x);
      rr(g, C - 270, 70, 540, 104, 22); fs(g, CREAM, 8); words(g, "The Giant Geode", C, 112, 490, 52, "#6a4fa0"); words(g, "drive right through!", C, 150, 360, 26, "#8a6a9a");
      for (let k = 0; k < 8; k++) gemChip(g, 160 + k * 220, G - 14, 18, JL[k % 6], 3, k);
    }, 0.85);
  }

  // ---------- THE CRYSTAL SHAFT: the giant crystal column (panels of it), depth signs (the rail: railRun) ----------
  const PC = [[J.am, "#8a5cc8"], [["#9c7ee8", "#7458c4", "#d6c8fb"], "#7a62c6"], [J.am, "#8a5cc8"]];
  function pillar(v) {   // one tall panel of the crystal column: 600 x 1600, great facets, fracture lines, veins, ledges
    return bake(600, 1600, (g) => {
      const [C] = PC[v]; seed = 60 + v * 11;
      // Mr. Picky round 1: no more full-height facet stripes. The column is a stack of crystal growths, each a pointed
      // termination (a chevron) over the one below: a light face and a shaded face meeting at a ridge, growth lines
      // echoing the point, phantom points glowing inside, sparkling inclusions and little clusters on the ledges.
      g.fillStyle = C[1]; g.fillRect(0, 0, 600, 1600);
      const bands = []; for (let y = -60; y < 1600;) { const bh = 120 + rnd() * 110; bands.push([y, bh]); y += bh; }
      for (const [y, bh] of bands) {   // a crown of crystal points across the panel, each with a lit face and a shaded face
        const pts = [[-20, y + 60 + rnd() * 50]]; let x = -20;
        while (x < 620) { const pw = 120 + rnd() * 110, peak = [x + pw * (0.35 + rnd() * 0.3), y + rnd() * 24]; x += pw; pts.push(peak, [x, y + 55 + rnd() * 60]); }
        const edge = (o) => { g.beginPath(); pts.forEach(([px, py], n) => (n ? g.lineTo(px, py + o) : g.moveTo(px, py + o))); };
        edge(0); g.lineTo(640, 1610); g.lineTo(-20, 1610); g.closePath(); g.fillStyle = C[0]; g.fill();
        g.save(); edge(0); g.lineTo(640, 1610); g.lineTo(-20, 1610); g.closePath(); g.clip();
        for (let n = 1; n < pts.length - 1; n += 2) {
          const [vx0, vy0] = pts[n - 1], [px, py] = pts[n], [vx1, vy1] = pts[n + 1], foot = y + bh + 140;
          path(g, [[vx0, vy0], [px, py], [px - 8, foot], [vx0, foot]]); g.fillStyle = C[2]; g.globalAlpha = 0.78; g.fill(); g.globalAlpha = 1;   // the lit face
          path(g, [[px, py], [vx1, vy1], [vx1, foot], [px + 8, foot]]); g.fillStyle = "rgba(48,20,104,.46)"; g.fill();   // the shaded face
          g.beginPath(); g.moveTo(px, py); g.lineTo(px - 4, foot); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 5; g.stroke();   // the ridge
          g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 3;   // growth lines echoing the point
          for (let j = 1; j < 3; j++) { const o = j * bh * 0.3; g.beginPath(); g.moveTo(vx0, vy0 + o); g.lineTo(px, py + o); g.lineTo(vx1, vy1 + o); g.stroke(); }
          if (rnd() < 0.5) { const gx = px + (rnd() - 0.5) * 60, gy = py + bh * 0.55, r0 = 46 + rnd() * 30;   // a phantom point glowing inside
            const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r0); gr.addColorStop(0, "rgba(255,246,255,.7)"); gr.addColorStop(1, "rgba(255,246,255,0)"); g.fillStyle = gr; g.fillRect(gx - r0, gy - r0, r0 * 2, r0 * 2);
            g.beginPath(); g.moveTo(gx - 22, gy + 26); g.lineTo(gx, gy - 22); g.lineTo(gx + 22, gy + 26); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 3; g.stroke(); }
        }
        for (let j = 0; j < 7; j++) { circ(g, rnd() * 600, y + rnd() * bh, 2 + rnd() * 4); g.fillStyle = rnd() < 0.6 ? "rgba(255,255,255,.75)" : C[2]; g.fill(); }   // sparkling inclusions
        g.restore();
        edge(0); g.strokeStyle = "rgba(50,24,100,.7)"; g.lineWidth = 7; g.stroke();   // the points' outline, a lit lip under it
        edge(9); g.strokeStyle = "rgba(255,240,255,.5)"; g.lineWidth = 4; g.stroke();
      }
      g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 3;
      for (let k = 0; k < 5; k++) { const y = 100 + rnd() * 1400, x = rnd() * 400; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60 + rnd() * 120, y + (rnd() - 0.5) * 50); g.lineTo(x + 110 + rnd() * 120, y + 20 + rnd() * 30); g.stroke(); }   // fine fracture lines
      vein(g, [[0, 400 + v * 120], [200, 360 + v * 80], [400, 430], [600, 380]], v === 1 ? [J.to, J.ru] : [J.sa, J.em, J.ro], 28, 3);
      // (round 2, Jaime: geode texture on the purple walls) crystal-lined pockets: a banded agate rim round a dark hollow,
      // a ring of little crystal points growing inward, a glint at the heart
      for (let k = 0; k < 2; k++) {
        const px = 140 + rnd() * 320, py = 520 + k * 560 + rnd() * 200, rx = 70 + rnd() * 30, ry = 54 + rnd() * 20;
        for (const [d, col] of [[30, "#e9dcff"], [22, "#a88ae6"], [14, "#f6f0ff"], [7, "#7a5ac8"]]) { ell(g, px, py, rx + d, ry + d); g.fillStyle = col; g.fill(); }
        ell(g, px, py, rx, ry); g.fillStyle = "#2a1650"; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        for (let j = 0; j < 14; j++) { const a = j / 14 * TAU, bx = px + Math.cos(a) * rx * 0.96, by = py + Math.sin(a) * ry * 0.96, C2 = [J.am, J.qz, J.ro, J.aq][(j + k + v) % 4];
          g.save(); g.translate(bx, by); g.rotate(a - Math.PI / 2); g.beginPath(); g.moveTo(-10, 0); g.lineTo(0, 26 + (j % 3) * 8); g.lineTo(10, 0); g.closePath(); g.fillStyle = C2[j % 2 ? 2 : 0]; g.fill(); g.strokeStyle = "rgba(40,20,80,.6)"; g.lineWidth = 2; g.stroke(); g.restore(); }
        const gr = g.createRadialGradient(px, py, 0, px, py, rx * 0.5); gr.addColorStop(0, "rgba(255,240,255,.8)"); gr.addColorStop(1, "rgba(255,240,255,0)"); g.fillStyle = gr; g.fillRect(px - rx, py - ry, rx * 2, ry * 2);
      }
      for (let k = 0; k < 3; k++) { const y = 300 + k * 420 + rnd() * 100, x0 = 40 + rnd() * 300; rr(g, x0, y, 180, 26, 10); fs(g, "#c9b8f0", 5); crystal(g, x0 + 50, y + 4, 30, 70, -0.2, J.qz, 4); crystal(g, x0 + 110, y + 4, 26, 54, 0.3, JL[(k + v) % 6], 4); }
      if (v === 2) { g.beginPath(); g.moveTo(400, 1080); g.lineTo(450, 1080); g.lineTo(450, 1110); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); lanternArt(g, 450, 1110, 70, 6); }
      g.beginPath(); g.moveTo(0, 1600); for (let x = 0; x <= 600; x += 40) g.lineTo(x, 1556 + Math.sin(x / 40 + v) * 12); g.lineTo(600, 1600); g.closePath(); fs(g, "#5b4a92", 0);
      for (let x = 30; x < 600; x += 70) crystal(g, x, 1590, 24, 46 + (x % 3) * 12, (x % 5 - 2) * 0.15, x % 2 ? J.aq : J.ro, 4);
    }, 0.72);
  }
  function depthSign(n) { return signBoard(n ? "Nearly at the bottom!" : "Halfway down", n ? "the lake is just below" : "round and round the crystal", 440, 330, gemDeco); }

  // ---------- THE LAKE: islands with reflections, the trestle's legs, gates, the far rail trestle ----------
  const IS = { w: 700, h: 760, water: 430 };
  function isle(v) {   // a crystal island: rock and crystals on the water, its reflection below (rippled, fading)
    return bake(IS.w, IS.h, (g) => {
      const top = (c) => {
        rockLump(c, 350, IS.water - 10, 300, 70, 6, 81 + v, true);
        cluster(c, 350, IS.water - 30, 270, v ? [J.aq, J.sa, J.aq, J.qz] : [J.am, J.ro, J.am, J.qz], 82 + v, 5, 6);
        for (const x of [150, 560]) crystal(c, x, IS.water - 20, 34, 90, (x - 350) / 600, v ? J.sa : J.ro, 5);
      };
      top(g);
      const m = A.mk(IS.w, IS.water), q = m.getContext("2d"); q.lineJoin = "round"; q.lineCap = "round"; top(q);
      // (prop audit) the reflection: one flat, darker, low-contrast mirrored copy (tinted solid with the lake's blue), cut
      // across by a few solid ripple gaps, each band nudged sideways; no faded alpha streaks
      q.globalCompositeOperation = "source-atop"; q.fillStyle = "rgba(42,56,140,.7)"; q.fillRect(0, 0, IS.w, IS.water); q.globalCompositeOperation = "source-over";
      const k = (IS.h - IS.water - 24) / IS.water;   // squashed a little
      for (const [a, b, dx] of [[0, 0.3, 0], [0.34, 0.56, 9], [0.61, 0.79, -8], [0.84, 1, 6]]) {
        const sy0 = IS.water * (1 - b), sh = IS.water * (b - a);
        g.save(); g.translate(dx, IS.water + 6 + IS.water * a * k + IS.water * (b - a) * k); g.scale(1, -1);
        g.drawImage(m, 0, sy0, IS.w, sh, 0, 0, IS.w, sh * k); g.restore();
      }
      ell(g, 350, IS.water + 4, 320, 16); g.strokeStyle = "#8fa2e6"; g.lineWidth = 6; g.stroke();
    }, 0.85);
  }
  function tLeg() {   // a trestle bent at the deck's edge: a railing post with a rail cap, X-braced legs down into the water
    // (second pass: it read as a spike on sticks) a sturdy bent: a capped railing post, a deck cap beam, two stout
    // two-tone legs, a bold X of braces with iron bolts at the ends and the crossing, a tie beam, a ripple at the foot
    return bake(220, 520, (g) => {
      const D = 300;   // the deck line
      ell(g, 110, 506, 96, 11); g.fillStyle = "#3d64b8"; g.fill(); ell(g, 110, 504, 70, 7); g.strokeStyle = "#86a8ea"; g.lineWidth = 4; g.stroke();
      for (const x of [34, 154]) timber(g, x, D + 6, 32, 196, 5, WOODD);
      const brace = (x0, y0, x1, y1) => {
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = O; g.lineWidth = 24; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 15; g.stroke();
        g.beginPath(); g.moveTo(x0 + 3, y0 + 4); g.lineTo(x1 + 3, y1 + 4); g.strokeStyle = WOODD; g.lineWidth = 5; g.stroke();
      };
      brace(56, D + 26, 164, D + 176); brace(164, D + 26, 56, D + 176);
      timber(g, 26, D + 92, 168, 22, 4.5, LOG);
      for (const [x, y] of [[56, D + 26], [164, D + 26], [56, D + 176], [164, D + 176], [110, D + 101]]) { circ(g, x, y, 7); fs(g, STEELD, 3.5); circ(g, x - 2, y - 2, 2.5); g.fillStyle = STEEL; g.fill(); }
      timber(g, 14, D - 16, 192, 30, 5, LOG);
      timber(g, 94, 176, 32, D - 178, 5, WOOD);
      timber(g, 66, 150, 88, 30, 5, LOGL);   // the rail cap
      for (const x of [80, 140]) { circ(g, x, 165, 5); fs(g, STEELD, 3); }
      rr(g, 94, 226, 32, 12, 4); fs(g, "#5b4b6f", 3.5);   // an iron band
    }, 1.5);
  }
  const TGT = { w: 1500, h: 1200, lamps: [[370, 720], [1130, 720]] };
  function tGate() {   // the trestle's gate: two log towers, a cross beam with the name board, crystals on top
    return bake(TGT.w, TGT.h, (g) => {
      const C = 750, G = 1200, hw = 345, top = 640;
      for (const s of [-1, 1]) {
        const x = C + s * (hw + 40);
        for (const dx of [-46, 46]) timber(g, x + dx - 26, top - 120, 52, G - top + 120, 7, LOG);
        for (const y of [top + 60, top + 260, top + 440]) timber(g, x - 90, y, 180, 34, 6, LOGD);
        g.beginPath(); g.moveTo(x - 60, top + 90); g.lineTo(x + 60, top + 270); g.moveTo(x + 60, top + 90); g.lineTo(x - 60, top + 270); g.strokeStyle = O; g.lineWidth = 18; g.stroke(); g.strokeStyle = LOGL; g.lineWidth = 9; g.stroke();
        cluster(g, x, top - 120, 170, s < 0 ? J.am : J.aq, x, 4, 6);
      }
      timber(g, C - hw - 150, top - 90, hw * 2 + 300, 80, 8, LOG);
      rr(g, C - 300, top - 260, 600, 150, 26); fs(g, CREAM, 9);
      words(g, "Crystal Lake", C, top - 205, 540, 64, "#4a6ab0"); words(g, "Trestle Bridge", C, top - 148, 400, 34, "#8a6a9a");
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(C + s * 220, top - 110); g.lineTo(C + s * 220, top - 90); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
      for (const [x, y] of TGT.lamps) { g.beginPath(); g.moveTo(x, top - 10); g.lineTo(x, y - 20); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
    }, 0.8);
  }
  const RT = { w: 1900, h: 700, deck: 250, water: 480 };
  function railTrestle() {   // the far rail trestle across the lake: a long X-braced timber bridge, its reflection
    return bake(RT.w, RT.h, (g) => {
      // (second pass: a scratchy hairline lattice) fewer, thicker bents: two-tone posts, one bold X per bay, a tie beam,
      // a deep deck beam with sleeper ends, and a steel rail on top
      const D = RT.deck, Wl = RT.water, draw = (c) => {
        c.lineCap = "round"; c.lineJoin = "round";
        const bar = (x0, y0, x1, y1, w, col) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = O; c.lineWidth = w + 8; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
        for (let x = 110; x < RT.w - 200; x += 210) {
          bar(x + 40, D + 30, x + 170, Wl - 20, 12, "#b07a4a"); bar(x + 170, D + 30, x + 40, Wl - 20, 12, "#c08a56");
        }
        for (let x = 110; x <= RT.w - 200 + 210; x += 210) {
          const px = Math.min(x, RT.w - 120);
          c.beginPath(); c.rect(px - 13, D, 26, Wl - D); c.fillStyle = "#c08a56"; c.fill(); c.fillStyle = "#93603a"; c.fillRect(px + 3, D, 10, Wl - D);
          c.beginPath(); c.rect(px - 13, D, 26, Wl - D); c.strokeStyle = O; c.lineWidth = 7; c.stroke();
        }
        rr(c, 80, D + 130, RT.w - 160, 20, 5); c.fillStyle = "#b07a4a"; c.fill(); c.fillStyle = "#93603a"; c.fillRect(82, D + 142, RT.w - 164, 6); rr(c, 80, D + 130, RT.w - 160, 20, 5); c.strokeStyle = O; c.lineWidth = 6; c.stroke();
        rr(c, 70, D - 30, RT.w - 140, 42, 7); c.fillStyle = "#c08a56"; c.fill(); c.fillStyle = "#93603a"; c.fillRect(72, D, RT.w - 144, 10);
        c.fillStyle = "#8d5a34"; for (let x = 96; x < RT.w - 90; x += 60) c.fillRect(x, D - 24, 14, 22);   // sleeper ends
        rr(c, 70, D - 30, RT.w - 140, 42, 7); c.strokeStyle = O; c.lineWidth = 7; c.stroke();
        rr(c, 70, D - 44, RT.w - 140, 14, 4); c.fillStyle = STEEL; c.fill(); c.fillStyle = STEELD; c.fillRect(72, D - 36, RT.w - 144, 5); rr(c, 70, D - 44, RT.w - 140, 14, 4); c.strokeStyle = O; c.lineWidth = 5; c.stroke();
      };
      draw(g);
      const m = A.mk(RT.w, Wl), q = m.getContext("2d"); q.lineJoin = "round"; q.lineCap = "round"; draw(q);
      for (let y = 0; y < RT.h - Wl; y += 10) { const sy = Wl - y - 10; if (sy < 0) break; g.globalAlpha = 0.4 * (1 - y / (RT.h - Wl)); g.drawImage(m, 0, sy, RT.w, 10, Math.sin(y * 0.1) * 5, Wl + y, RT.w, 8); }
      g.globalAlpha = 1;
      for (const [x, s, c] of [[150, 160, J.am], [1750, 170, J.aq]]) { rockLump(g, x, Wl - 40, 96, 110, 6, x, true); cluster(g, x, Wl - 120, s * 0.8, c, x, 4, 6); }   // the rock either end it stands on
    }, 0.66);
  }

  // ---------- THE MINE WORKS: the crystal waterwheel, the ore elevator, Crystal Junction ----------
  const WH = { w: 1100, h: 1300, hub: [560, 760], r: 400, fall: [[300, 250], [470, 330]] };
  function wheelHouse() {   // the cliff the underground waterfall pours out of, the flume to the wheel, the axle stand, the pool
    return bake(WH.w, WH.h, (g) => {
      // (prop audit) a solid rock wall (not a curling arm), the flume with water in it, a stout timber axle stand (two
      // A-legs and a tie beam on stone piers), a flat pool with two ripple rings, a little ticket hut with the sign
      const cliff = [[20, 1300], [34, 980], [22, 640], [36, 330], [70, 150], [190, 80], [330, 104], [450, 150], [500, 250], [450, 340], [340, 372], [270, 520], [244, 800], [262, 1060], [250, 1300]];
      path(g, cliff); g.fillStyle = CRK; g.fill(); g.save(); path(g, cliff); g.clip(); strata(g, 0, 60, 520, 1300, CRKD, CRKL, 64, 71); g.fillStyle = CRKD; g.fillRect(190, 0, 330, 1300); vein(g, [[30, 560], [130, 520], [230, 580]], [J.em, J.aq], 26, 3); g.restore(); path(g, cliff); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      path(g, [[288, 282], [318, 252], [346, 286], [330, 320], [300, 318]]); fs(g, "#1e1946", 5);   // the cleft the falls pour out of
      cluster(g, 210, 168, 100, J.aq, 72, 4, 6); cluster(g, 120, 700, 80, J.am, 73, 3, 5);
      // the flume from the falls to the top of the wheel: a plank trough, water in it, iron bands, two trestle legs
      for (const x of [380, 520]) timber(g, x - 14, 335 + (x - 330) * 0.1, 28, 170, 5, WOODD);
      g.beginPath(); g.moveTo(320, 290); g.lineTo(600, 318); g.lineTo(600, 336); g.lineTo(320, 308); g.closePath(); fs(g, "#6fb8ee", 5);
      g.beginPath(); g.moveTo(320, 304); g.lineTo(600, 332); g.lineTo(600, 376); g.lineTo(320, 348); g.closePath(); g.fillStyle = WOOD; g.fill(); g.save(); g.clip(); g.fillStyle = WOODD; g.fillRect(300, 354, 320, 40); g.beginPath(); g.moveTo(320, 328); g.lineTo(600, 356); g.strokeStyle = WOODD; g.lineWidth = 3.5; g.stroke(); g.restore(); fs(g, null, 7);
      for (const x of [380, 500]) { g.beginPath(); g.moveTo(x, 306 + (x - 320) * 0.1); g.lineTo(x, 350 + (x - 320) * 0.1); g.strokeStyle = STEELD; g.lineWidth = 9; g.stroke(); }
      // the pool: flat water, two ripple rings, a pebble rim
      ell(g, 560, 1236, 410, 50); fs(g, "#3d64b8", 7);
      for (const [rx, ry] of [[300, 34], [170, 19]]) { ell(g, 560, 1232, rx, ry); g.strokeStyle = "#86a8ea"; g.lineWidth = 6; g.stroke(); }
      // the axle stand: an A of two stout legs each side of the hub, a tie beam, stone piers under the feet
      const [hx, hy] = WH.hub;
      const leg = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = O; g.lineWidth = 72; g.stroke(); g.strokeStyle = LOG; g.lineWidth = 56; g.stroke();
        const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L * 16, ny = (x1 - x0) / L * 16; g.beginPath(); g.moveTo(x0 + nx, y0 + ny); g.lineTo(x1 + nx, y1 + ny); g.strokeStyle = LOGD; g.lineWidth = 16; g.stroke(); };
      for (const s of [-1, 1]) leg(hx + s * 20, hy, hx + s * 300, 1150);
      timber(g, hx - 250, 1068, 500, 40, 7, LOGD);
      for (const s of [-1, 1]) {   // a stone pier: two courses of blocks, a lit top, a shaded side
        const px = hx + s * 300;
        rr(g, px - 70, 1140, 140, 110, 12); g.fillStyle = "#b8adcc"; g.fill(); g.save(); rr(g, px - 70, 1140, 140, 110, 12); g.clip();
        g.fillStyle = "#968aba"; g.fillRect(px + 26, 1130, 60, 130); g.fillStyle = "#d4cbe4"; g.fillRect(px - 70, 1140, 140, 12);
        g.strokeStyle = "#7d71a4"; g.lineWidth = 5; g.beginPath(); g.moveTo(px - 70, 1196); g.lineTo(px + 70, 1196); g.moveTo(px - 10, 1140); g.lineTo(px - 10, 1196); g.moveTo(px + 30, 1196); g.lineTo(px + 30, 1250); g.stroke(); g.restore();
        rr(g, px - 70, 1140, 140, 110, 12); fs(g, null, 7);
      }
      rr(g, hx - 60, hy - 40, 120, 80, 14); fs(g, STEELD, 6);
      // the ticket hut: log walls, a shingled roof, the sign board, a lit ticket window with a counter, a stone step
      const roofH = () => path(g, [[890, 1000], [990, 912], [1090, 1000], [1080, 1012], [990, 932], [900, 1012]]);
      rr(g, 914, 990, 152, 280, 6); g.fillStyle = LOG; g.fill(); g.save(); rr(g, 914, 990, 152, 280, 6); g.clip();
      for (let y = 1000; y < 1270; y += 36) { g.fillStyle = LOGD; g.fillRect(914, y + 26, 152, 10); g.fillStyle = LOGL; g.fillRect(914, y + 2, 152, 6); }
      g.fillStyle = "rgba(80,40,30,.18)"; g.fillRect(1030, 990, 40, 280); g.restore(); rr(g, 914, 990, 152, 280, 6); fs(g, null, 7);
      path(g, [[920, 998], [990, 936], [1060, 998]]); fs(g, WOODL, 5);
      roofH(); g.fillStyle = ROOF; g.fill(); g.save(); roofH(); g.clip(); shingles(g, 880, 900, 1100, 1020, 11, ROOFD); g.restore(); roofH(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      rr(g, 922, 1020, 136, 50, 10); fs(g, CREAM, 5); words(g, "Crystal Wheel", 990, 1046, 118, 26, "#4a6ab0");
      rr(g, 940, 1090, 100, 76, 10); fs(g, LAMPY, 6); g.beginPath(); g.moveTo(990, 1090); g.lineTo(990, 1166); g.strokeStyle = WOODD; g.lineWidth = 7; g.stroke();
      rr(g, 930, 1160, 120, 18, 5); fs(g, WOODL, 5);
      shadow(g, 990, 1292, 96, 6);
      rr(g, 904, 1262, 172, 30, 8); fs(g, "#b8adcc", 6);
      crystal(g, 1060, 1262, 20, 44, 0.3, J.ro, 4);
      for (const [x, c] of [[120, J.am], [820, J.aq]]) cluster(g, x, 1276, 96, c, x, 3, 5);
    }, 0.82);
  }
  function wheelRotor() {   // the wheel: a timber rim with paddles, eight spokes, a crystal set at every spoke's end
    return bake(860, 860, (g) => {
      const c = 430, R = 384;
      g.beginPath(); g.arc(c, c, R, 0, TAU); g.arc(c, c, R - 60, 0, TAU, true); g.fillStyle = WOOD; g.fill("evenodd"); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.arc(c, c, R - 30, 0, TAU); g.strokeStyle = WOODD; g.lineWidth = 4; g.stroke();
      for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; g.save(); g.translate(c + Math.cos(a) * (R - 6), c + Math.sin(a) * (R - 6)); g.rotate(a); rr(g, -14, -36, 50, 72, 6); fs(g, WOODL, 5); g.restore(); }
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.save(); g.translate(c, c); g.rotate(a); rr(g, 20, -16, R - 80, 32, 8); fs(g, WOOD, 5); g.restore(); }
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + TAU / 16; const x = c + Math.cos(a) * (R - 110), y = c + Math.sin(a) * (R - 110); gemChip(g, x, y, 40, JL[k % 6], 5, k); }
      circ(g, c, c, 70); fs(g, STEELD, 7); circ(g, c, c, 34); fs(g, GOLD, 5);
    }, 0.8);
  }
  const EL = { w: 800, h: 1500, wheel: [400, 250], cage: [400, 1100], top: 360 };
  // (prop audit) the ore lift's headframe: stout two-tone timber legs and braces, a shingled shed roof over the wheel
  // housing (posts, bearing blocks, iron brackets), a lantern on a hook, a little gate either side of the shaft
  function elevator() {
    return bake(EL.w, EL.h, (g) => {
      shadow(g, 400, 1486, 360, 14);
      const xa = (y) => lerp(310, 130, (y - 300) / 1180), xb = (y) => lerp(490, 670, (y - 300) / 1180);
      const beam = (x0, y0, x1, y1, w) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = O; g.lineWidth = w + 14; g.stroke(); g.strokeStyle = LOG; g.lineWidth = w; g.stroke();
        const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L * w * 0.28, ny = dx / L * w * 0.28; g.beginPath(); g.moveTo(x0 - nx, y0 - ny); g.lineTo(x1 - nx, y1 - ny); g.strokeStyle = LOGL; g.lineWidth = w * 0.26; g.stroke();
        g.beginPath(); g.moveTo(x0 + nx, y0 + ny); g.lineTo(x1 + nx, y1 + ny); g.strokeStyle = LOGD; g.lineWidth = w * 0.26; g.stroke(); };
      // the wheel housing behind the wheel: two posts, bearing blocks, iron brackets up to the roof beam
      for (const x of [244, 532]) timber(g, x, 110, 24, 200, 5, LOGD);
      g.beginPath(); g.moveTo(256, 140); g.lineTo(400, 250); g.lineTo(544, 140); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = "#6e6280"; g.lineWidth = 7; g.stroke();
      for (const x of [244, 532]) { rr(g, x - 8, 230, 40, 40, 6); fs(g, "#5b4b6f", 5); circ(g, x + 12, 250, 6); g.fillStyle = STEEL; g.fill(); }
      // the shed roof: a shingled gable, a cream trim, a crystal on the ridge
      const roof = () => path(g, [[200, 124], [400, 34], [600, 124], [590, 138], [400, 54], [210, 138]]);
      path(g, [[220, 124], [400, 46], [580, 124]]); fs(g, WOODD, 6);
      roof(); g.fillStyle = ROOF; g.fill(); g.save(); roof(); g.clip(); shingles(g, 190, 20, 610, 140, 12, ROOFD); g.restore(); roof(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      crystal(g, 400, 44, 26, 40, 0, J.am, 4);
      // the legs and the braces
      beam(130, 1480, 310, 300, 46); beam(670, 1480, 490, 300, 46);
      for (let k = 0; k < 5; k++) { const y0 = 330 + k * 224, y1 = y0 + 224;
        beam(xa(y0) + 8, y0, xb(y1) - 8, y1, 18); beam(xb(y0) - 8, y0, xa(y1) + 8, y1, 18);
        timber(g, xa(y1) - 16, y1 - 16, xb(y1) - xa(y1) + 32, 32, 6, LOGD); }
      timber(g, 220, 296, 360, 44, 7, LOG);   // the head platform
      for (const x of [240, 320, 480, 560]) { circ(g, x, 318, 5); g.fillStyle = STEELD; g.fill(); }
      // the shaft opening, the gates either side, the board
      ell(g, 400, 1470, 160, 30); fs(g, "#2a2258", 7);
      for (const s of [-1, 1]) {
        const xo = 400 + s * 170, xf = 400 + s * 290;
        for (const x of [xo, xf]) timber(g, x - 10, 1376, 20, 104, 4, WOODD);
        for (const y of [1396, 1440]) timber(g, Math.min(xo, xf), y, 120, 14, 3.5, WOOD);
        g.beginPath(); g.moveTo(xo, 1404); g.lineTo(xf, 1446); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 4.5; g.stroke();
        rr(g, xo - s * 4 - 7, 1412, 14, 18, 4); fs(g, GOLD, 3);
      }
      rr(g, 250, 1290, 300, 90, 18); fs(g, CREAM, 7); words(g, "Ore Lift", 400, 1336, 260, 50, "#6a4fa0");
      for (const x of [268, 532]) { circ(g, x, 1310, 6); fs(g, STEELD, 2.5); }
      // the lantern on its hook
      g.beginPath(); g.moveTo(xb(600) - 10, 590); g.lineTo(624, 590); g.lineTo(624, 614); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#6e6280"; g.lineWidth = 3.5; g.stroke();
      lanternArt(g, 624, 612, 62, 6);
    }, 0.82);
  }
  // (prop audit) the pulley: a dark iron rim, a deep groove with the rope wound round it (twisted strands), a lighter
  // web with a darker ring, six stout spokes, a gold hub with four bolts
  function pulley() {
    return bake(260, 260, (g) => {
      const c = 130;
      circ(g, c, c, 120); fs(g, "#6e6280", 8);
      circ(g, c, c, 108); g.fillStyle = "#d9b56a"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      for (let k = 0; k < 40; k++) { const a = k / 40 * TAU; g.beginPath(); g.moveTo(c + Math.cos(a) * 95, c + Math.sin(a) * 95); g.lineTo(c + Math.cos(a + 0.1) * 107, c + Math.sin(a + 0.1) * 107); g.strokeStyle = "#a8803e"; g.lineWidth = 4; g.stroke(); }
      circ(g, c, c, 94); fs(g, STEEL, 5);
      g.beginPath(); g.arc(c, c, 84, Math.PI * 0.95, Math.PI * 1.6); g.strokeStyle = "#e4e5f2"; g.lineWidth = 8; g.stroke();
      circ(g, c, c, 76); g.strokeStyle = STEELD; g.lineWidth = 7; g.stroke();
      for (let k = 0; k < 6; k++) { g.save(); g.translate(c, c); g.rotate(k / 6 * TAU); rr(g, 20, -9, 60, 18, 5); fs(g, STEELD, 4); g.restore(); }
      circ(g, c, c, 32); fs(g, GOLD, 5); g.beginPath(); g.arc(c, c, 26, Math.PI * 0.1, Math.PI * 0.9); g.strokeStyle = GOLDD; g.lineWidth = 5; g.stroke();
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.78; circ(g, c + Math.cos(a) * 19, c + Math.sin(a) * 19, 5); fs(g, GOLDD, 2.5); }
      circ(g, c, c, 8); fs(g, "#5b4b6f", 3);
    }, 1.5);
  }
  // (prop audit) the ore cage: a riveted iron frame with a gold roof cap and a hook, a dark inside behind the bars, gems
  // heaped on a plank floor, a barred door on the right with a gold latch
  function cage() {
    return bake(200, 230, (g) => {
      const IR = "#5b4b6f", IRL = "#7a6a92";
      g.beginPath(); g.arc(100, 13, 6, 0, TAU); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = IRL; g.lineWidth = 3.5; g.stroke();   // the hook ring
      rr(g, 28, 34, 144, 178, 6); g.fillStyle = "#33295c"; g.fill();   // the dark inside
      gemHeap(g, 100, 188, 118, 50, 2.5, 51);
      rr(g, 26, 186, 148, 20, 4); g.fillStyle = WOOD; g.fill(); g.fillStyle = WOODD; g.fillRect(26, 198, 148, 8); g.beginPath(); for (const x of [64, 104, 142]) { g.moveTo(x, 188); g.lineTo(x, 204); } g.strokeStyle = "#6e4426"; g.lineWidth = 3; g.stroke(); rr(g, 26, 186, 148, 20, 4); fs(g, null, 4);
      g.beginPath(); for (const x of [46, 66, 86]) { g.moveTo(x, 38); g.lineTo(x, 186); } for (const x of [118, 136, 154]) { g.moveTo(x, 46); g.lineTo(x, 180); } g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = IRL; g.lineWidth = 3.5; g.stroke();   // the bars
      rr(g, 104, 40, 60, 146, 5); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = IR; g.lineWidth = 5; g.stroke();   // the door frame
      g.beginPath(); g.moveTo(104, 112); g.lineTo(164, 112); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = IR; g.lineWidth = 5; g.stroke();
      rr(g, 96, 104, 18, 18, 4); fs(g, GOLD, 3.5); circ(g, 105, 113, 3); g.fillStyle = GOLDD; g.fill();   // the latch
      for (const [x, w] of [[16, 16], [168, 16]]) { rr(g, x, 34, w, 182, 5); g.fillStyle = IR; g.fill(); g.fillStyle = IRL; g.fillRect(x + 2, 36, 5, 178); rr(g, x, 34, w, 182, 5); fs(g, null, 4.5); for (const y of [54, 118, 196]) { circ(g, x + w / 2, y, 3.5); g.fillStyle = STEEL; g.fill(); } }   // the corner posts
      rr(g, 10, 206, 180, 18, 5); g.fillStyle = IR; g.fill(); g.fillStyle = "#463a5e"; g.fillRect(12, 216, 176, 6); rr(g, 10, 206, 180, 18, 5); fs(g, null, 4.5);   // the base bar
      rr(g, 8, 18, 184, 22, 7); g.fillStyle = GOLD; g.fill(); g.fillStyle = GOLDD; g.fillRect(10, 31, 180, 8); g.fillStyle = "#ffe08a"; g.fillRect(14, 21, 120, 4); rr(g, 8, 18, 184, 22, 7); fs(g, null, 5);   // the gold roof cap
      for (const x of [30, 70, 130, 170]) { circ(g, x, 29, 3.5); g.fillStyle = GOLDD; g.fill(); }
    }, 1.5);
  }
  // CRYSTAL JUNCTION: the miners' station right over the road: platforms either side, a canopy on posts, a great beam
  // across the road with the name board and the station clock hanging under it (live), lanterns, benches, crates of gems
  const JS = { w: 1900, h: 1300, hw: 350, top: 750, clock: [950, 640, 74], lamps: [[560, 720], [1340, 720], [210, 760], [1690, 760]] };
  function junction() {
    return bake(JS.w, JS.h, (g) => {
      const C = 950, G = 1300, hw = JS.hw, top = JS.top;
      for (const s of [-1, 1]) {   // the platforms: plank decks on timber, benches, crates, the canopy over them
        const x0 = s < 0 ? 80 : C + hw + 40, x1 = s < 0 ? C - hw - 40 : 1820;
        rr(g, x0, G - 110, x1 - x0, 60, 10); fs(g, WOODL, 7); g.save(); rr(g, x0, G - 110, x1 - x0, 60, 10); g.clip(); for (let x = x0; x < x1; x += 40) { g.beginPath(); g.moveTo(x, G - 110); g.lineTo(x, G - 50); g.strokeStyle = WOOD; g.lineWidth = 3; g.stroke(); } g.restore();
        for (let x = x0 + 30; x < x1; x += 120) timber(g, x, G - 50, 22, 50, 4, WOODD);
        const roof = () => path(g, [[x0 - 30, top - 30], [x1 + 30, top - 30], [x1 + 30 - s * 0, top + 40], [x0 - 30, top + 40]]);
        for (const px of [x0 + 20, (x0 + x1) / 2 - 12, x1 - 44]) timber(g, px, top + 30, 26, G - 110 - top - 30, 5, LOG);
        roof(); g.fillStyle = ROOF; g.fill(); g.save(); roof(); g.clip(); shingles(g, x0 - 40, top - 40, x1 + 40, top + 40, 14, ROOFD); g.restore(); roof(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
        const bx = (x0 + x1) / 2 + s * 30;   // a bench and a crate of gems
        timber(g, bx - 110, G - 190, 220, 22, 5, WOOD); for (const dx of [-90, 70]) timber(g, bx + dx, G - 170, 18, 60, 4, WOODD); timber(g, bx - 110, G - 260, 220, 18, 4, WOODL);
        rr(g, bx + s * 200 - 70, G - 220, 140, 110, 10); fs(g, WOOD, 6); gemHeap(g, bx + s * 200, G - 216, 130, 40, 3, 60 + s);
      }
      // the great beam across the road, braces, the name board
      timber(g, C - hw - 120, top - 120, hw * 2 + 240, 90, 9, LOG);
      for (const s of [-1, 1]) { timber(g, C + s * hw - 34, top - 120, 68, G - 110 - top + 120, 8, LOG); g.beginPath(); g.moveTo(C + s * (hw - 30), top + 140); g.lineTo(C + s * (hw - 190), top - 34); g.strokeStyle = O; g.lineWidth = 30; g.stroke(); g.strokeStyle = LOGL; g.lineWidth = 16; g.stroke(); }
      rr(g, C - 330, top - 320, 660, 170, 26); fs(g, CREAM, 9);
      words(g, "Crystal Junction", C, top - 262, 600, 66, "#6a4fa0"); words(g, "miners' station: all carts stop here", C, top - 198, 540, 28, "#8a6a9a");
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(C + s * 240, top - 150); g.lineTo(C + s * 240, top - 120); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); crystal(g, C + s * 330, top - 300, 46, 120, s * 0.4, s < 0 ? J.am : J.aq, 6); }
      // the station clock hangs from the beam on two rods (its face is live)
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(C + s * 40, top - 30); g.lineTo(C + s * 40, JS.clock[1] - 60); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); }
      circ(g, JS.clock[0], JS.clock[1], JS.clock[2] + 24); fs(g, WOOD, 8); circ(g, JS.clock[0], JS.clock[1], JS.clock[2] + 10); fs(g, GOLD, 5);
      for (const [x, y] of JS.lamps) { g.beginPath(); g.moveTo(x, top + 30); g.lineTo(x, y - 30); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); }
    }, 0.82);
  }
  function signal() {   // a crossing signal: a post, a crossbuck saying CARTS, a lamp box with two lights, a bell
    return bake(200, 560, (g) => {
      // (prop audit) a bold crossbuck of two-tone boards (cream with a red band, a centre bolt), two clear red lamps
      // under hoods on a dark backboard, the bell, a two-tone post on an iron base plate
      shadow(g, 100, 552, 56, 6);
      rr(g, 86, 120, 28, 420, 6); g.fillStyle = "#d8d2e6"; g.fill(); g.fillStyle = "#b3aacb"; g.fillRect(102, 122, 12, 416); g.fillStyle = "#eeeaf6"; g.fillRect(88, 122, 6, 416); rr(g, 86, 120, 28, 420, 6); fs(g, null, 5);
      for (const y of [360, 450]) { rr(g, 82, y, 36, 14, 4); fs(g, "#8e90ad", 3.5); }
      rr(g, 54, 530, 92, 24, 6); g.fillStyle = "#6e6280"; g.fill(); g.fillStyle = "#57496e"; g.fillRect(56, 544, 88, 8); rr(g, 54, 530, 92, 24, 6); fs(g, null, 4.5);
      for (const x of [66, 134]) { circ(g, x, 540, 4); g.fillStyle = STEEL; g.fill(); }
      for (const a of [0.52, -0.52]) {
        g.save(); g.translate(100, 132); g.rotate(a);
        rr(g, -90, -19, 180, 38, 8); g.fillStyle = CREAM; g.fill(); g.save(); rr(g, -90, -19, 180, 38, 8); g.clip(); g.fillStyle = "#e9dcc6"; g.fillRect(-92, 8, 184, 14); g.restore();
        rr(g, -76, -7, 152, 12, 5); g.fillStyle = RED; g.fill(); g.fillStyle = "#c04538"; g.fillRect(-76, 0, 152, 5);
        rr(g, -90, -19, 180, 38, 8); fs(g, null, 5.5);
        g.restore();
      }
      circ(g, 100, 132, 9); fs(g, "#8e90ad", 4);
      rr(g, 26, 214, 148, 82, 16); g.fillStyle = "#4b4166"; g.fill(); g.fillStyle = "#3b3354"; g.fillRect(28, 270, 144, 24); rr(g, 26, 214, 148, 82, 16); fs(g, null, 5);
      for (const x of [65, 135]) {
        circ(g, x, 255, 24); fs(g, "#9a3a42", 4.5);
        g.beginPath(); g.arc(x, 255, 16, Math.PI * 1.05, Math.PI * 1.55); g.strokeStyle = "#c25a5e"; g.lineWidth = 6; g.stroke();
        g.beginPath(); g.arc(x, 255, 31, Math.PI * 1.05, Math.PI * 1.95); g.arc(x, 255, 25, Math.PI * 1.95, Math.PI * 1.05, true); g.closePath(); fs(g, "#2e2744", 4);   // the hood
      }
      g.beginPath(); g.moveTo(100, 296); g.lineTo(100, 304); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      const bell = () => { g.beginPath(); g.moveTo(80, 334); g.quadraticCurveTo(78, 302, 100, 300); g.quadraticCurveTo(122, 302, 120, 334); g.lineTo(128, 344); g.lineTo(72, 344); g.closePath(); };
      bell(); g.fillStyle = GOLD; g.fill(); g.save(); bell(); g.clip(); g.fillStyle = GOLDD; g.fillRect(106, 296, 30, 52); g.fillStyle = "#ffe08a"; g.fillRect(84, 308, 7, 24); g.restore(); bell(); fs(g, null, 4.5);
      g.beginPath(); g.moveTo(74, 338); g.quadraticCurveTo(100, 342, 126, 338); g.strokeStyle = "#b27a2a"; g.lineWidth = 3.5; g.stroke();
    }, 2);
  }
  // (prop audit) a falling shard: a main crystal with a smaller one fused to its side, broken off a chipped rock base
  // (prop audit) the mine's clock dial: the house dial (cream face, bold hour marks) with a little amethyst set in the
  // bezel at 12 and gem chips at 3, 6 and 9 (the hands are live, KIT.clock)
  function mineClock() {
    const cf = KIT().clockFace(120), q = cf.getContext("2d");
    crystal(q, 128, 31, 20, 26, 0, J.am, 3);
    for (const [x, y, c, k] of [[236, 128, J.aq, 1], [128, 236, J.ro, 0], [20, 128, J.em, 1]]) gemChip(q, x, y, 8, c, 2.5, k);
    return cf;
  }
  function fallXtal(v) {
    return bake(140, 260, (g) => {
      const C = JL[[5, 1, 4, 2][v]];
      crystal(g, 46, 226, 34, 104, -0.24, C, 4);
      crystal(g, 82, 232, 62, 216, 0.04, C, 5);
      const base = [[22, 222], [40, 214], [58, 224], [78, 212], [100, 222], [118, 216], [124, 236], [110, 252], [92, 244], [74, 254], [54, 246], [34, 252], [18, 238]];
      path(g, base); g.fillStyle = RK; g.fill(); g.save(); path(g, base); g.clip(); g.fillStyle = RKD; g.fillRect(70, 236, 60, 30); g.fillRect(14, 244, 120, 20); g.fillStyle = RKL; g.fillRect(14, 210, 30, 26); g.restore();
      path(g, base); fs(g, null, 5);
      path(g, [[58, 232], [70, 226], [78, 236], [66, 240]]); fs(g, C[2], 3);
    }, 1.5);
  }

  // ---------- the far view: day (outside) and the cavern (inside) ----------
  let sky = null, now = 0, TR = null, SPR = null, DPRn = 1, GLOW = null, GLOWV = null, GLOWC = null, GLOWP = null, TWINK = null, LANT = null, LANTC = null;
  let mode = { day: true, p: 0, tun: false, zone: "camp" };
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.36), R = Math.min(DPR, 1990 / w);
    const grad = (stops) => A.bake(4, Math.ceil(horizon + 40), (c) => { const gr = c.createLinearGradient(0, 0, 0, horizon + 40); stops.forEach(([p, col]) => gr.addColorStop(p, col)); c.fillStyle = gr; c.fillRect(0, 0, 4, horizon + 40); }, Math.min(DPR, 1990 / (horizon + 40)));
    const layer = (top, fill, line, extra, lw, hh) => { const LH = hh || h; return A.bake(w * R, LH * R, (c) => {
      c.scale(R, R); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, LH + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, LH + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = lw || 2; c.stroke();
    }, 1); };
    const over = (cv) => { const c = cv.getContext("2d"); c.setTransform(R, 0, 0, R, 0, 0); c.lineJoin = "round"; c.lineCap = "round"; return c; };
    const wrapDraw = (x, r, f) => { f(x); if (x < r) f(x + w); if (x > w - r) f(x - w); };
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (cv, y0, y1, LH) => { LH = LH || h; y0 = Math.max(0, Math.floor(y0 - 4)); y1 = Math.min(LH, Math.ceil(y1 + 3)); const out = A.mk(cv.width, Math.ceil((y1 - y0) * R)); out.getContext("2d").drawImage(cv, 0, -y0 * R); return { img: out, y: y0, h: y1 - y0 }; };
    const P = (x, k, ph) => Math.sin(x / w * TAU * k + ph) * 0.5 + 0.5;
    seed = 3;
    // DAY: lilac snowy peaks, a violet range with crystal spires, a teal pine line
    const pk = []; for (let k = 0; k < 9; k++) pk.push([(k + 0.3 + rnd() * 0.4) / 9 * w, h * (0.16 + rnd() * 0.14), 0.9 + rnd() * 0.5]);
    const pd = (x, px) => { const d = Math.abs(x - px); return Math.min(d, w - d); };
    const farTop = (x) => { let m = 0; for (const [px, ph, s] of pk) m = Math.max(m, ph - pd(x, px) * s * 0.55); return h * 0.56 - m - P(x, 7, 1) * h * 0.02; };
    const dFar = layer(farTop, "#c4b4e6", "rgba(122,78,90,.4)", (c) => {
      c.beginPath(); for (let x = 0; x <= w; x += 4) c.lineTo(x, farTop(x)); for (let x = w; x >= 0; x -= 4) c.lineTo(x, h * 0.44 + Math.sin(x * 0.05) * h * 0.012 + Math.sin(x * 0.013) * h * 0.02); c.closePath(); c.fillStyle = "#f6f3ff"; c.fill();
      c.strokeStyle = "rgba(150,130,200,.5)"; c.lineWidth = 1.4; for (const [px, ph] of pk) { c.beginPath(); c.moveTo(px, h * 0.56 - ph); c.lineTo(px - ph * 0.5, h * 0.62); c.stroke(); }
      c.fillStyle = "rgba(255,226,210,.3)"; c.fillRect(0, h * 0.58, w, h * 0.1);
    });
    const midTop = (x) => h * 0.7 - Math.pow(P(x, 4, 0.6), 1.5) * h * 0.18 - P(x, 11, 2) * h * 0.04;
    const dMid = layer(midTop, "#9a85cf", "rgba(90,60,120,.7)", (c) => {
      for (let k = 0; k < 7; k++) { c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, midTop(x) + h * (0.03 + k * 0.035) + Math.sin(x * 0.03 + k) * 2); c.strokeStyle = "rgba(70,50,120,.25)"; c.lineWidth = 1.4; c.stroke(); }
    });
    const mc = over(dMid); let midMin = h;
    for (let k = 0; k < 7; k++) { const x = (k + 0.5) / 7 * w + (k % 2) * 30, y = midTop(x) + 3, s = h * (0.05 + (k % 3) * 0.02); midMin = Math.min(midMin, y - s * 1.2); wrapDraw(x, 40, (xx) => { for (let j = -1; j <= 1; j++) crystal(mc, xx + j * s * 0.45, y + 2, s * 0.32, s * (1.1 - Math.abs(j) * 0.4), j * 0.4, [J.ro, J.aq, J.am][(k + j + 3) % 3], 1.2); }); }
    const nearTop = (x) => h * 0.86 + Math.sin(x / w * TAU * 5 + 2) * h * 0.02;
    const dNear = layer(nearTop, "#5aa585", O, null);
    const nc = over(dNear); let nearMin = h;
    for (let x = 6; x < w; x += 16 + rnd() * 18) { const y = nearTop(x) + 3, s = h * (0.07 + rnd() * 0.06); nearMin = Math.min(nearMin, y - s * 1.5); wrapDraw(x, 30, (xx) => pineTree(nc, xx, y + s * 0.2, s * 0.8, s * 1.5, 1.2, (x | 0), rnd() < 0.5 ? null : ["#5aa585", "#41856a", "#8ccfa8"])); }
    // THE CAVERN, upper: the far wall (glowing crystals, far lantern lights), crystal spires, the stalagmite ridge
    const cFarTop = (x) => h * 0.12 + P(x, 3, 0.2) * h * 0.2 + P(x, 9, 1.4) * h * 0.06;
    const glints = [];
    const cFar = layer(cFarTop, "#3b3180", "rgba(150,130,230,.35)", (c) => {
      for (let k = 0; k < 6; k++) { c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, cFarTop(x) + h * (0.06 + k * 0.1) + Math.sin(x * 0.02 + k * 2) * 4); c.strokeStyle = "rgba(140,120,220,.22)"; c.lineWidth = 2; c.stroke(); }
      for (let k = 0; k < 9; k++) { const x = (k + 0.5) / 9 * w, y = cFarTop(x) + h * (0.25 + (k % 3) * 0.12), s = h * 0.06, col = [J.aq, J.ro, J.am][k % 3];
        wrapDraw(x, 30, (xx) => { c.beginPath(); c.ellipse(xx, y + s * 0.42, s * 0.62, s * 0.14, 0, 0, TAU); c.fillStyle = "#2c2468"; c.fill(); for (let j = -1; j <= 1; j++) crystal(c, xx + j * s * 0.4, y + s * 0.4, s * 0.26, s * (0.9 - Math.abs(j) * 0.35), j * 0.4, col, 1); });   // (prop audit) no glow halo: a flat ledge
        glints.push([0, x, y - s * 0.6, col[2], k]); }
      for (let k = 0; k < 7; k++) { const x = (k + 0.2) / 7 * w, y = cFarTop(x) + h * 0.5; wrapDraw(x, 10, (xx) => { circ(c, xx, y, 2.4); c.fillStyle = "#ffe08a"; c.fill(); }); glints.push([0, x, y, "#ffe08a", 20 + k]); }
    });
    const cMidTop = (x) => h * 0.5 - Math.pow(P(x, 5, 1.1), 2) * h * 0.14;
    const cMid = layer(cMidTop, "#2e2870", "rgba(150,120,230,.4)", (c) => { for (let k = 0; k < 5; k++) { c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, cMidTop(x) + h * (0.05 + k * 0.08)); c.strokeStyle = "rgba(120,100,210,.25)"; c.lineWidth = 2; c.stroke(); } });
    const cmc = over(cMid); let cMidMin = h;
    for (let k = 0; k < 11; k++) { const x = (k + 0.4) / 11 * w, y = cMidTop(x) + 4, s = h * (0.1 + (k % 4) * 0.035), col = [J.am, J.sa, J.ro, J.aq][k % 4]; cMidMin = Math.min(cMidMin, y - s * 1.1);
      wrapDraw(x, 60, (xx) => { for (let j = -2; j <= 2; j++) crystal(cmc, xx + j * s * 0.22, y + 3, s * 0.2, s * (1 - Math.abs(j) * 0.25), j * 0.25, j % 2 ? col : [J.qz, col][k % 2], 1.3); });
      glints.push([1, x, y - s * 0.8, "#ffffff", 40 + k]); }
    const cNearTop = (x) => h * 0.82 + Math.sin(x / w * TAU * 4 + 1) * h * 0.03;
    const cNear = layer(cNearTop, "#241f58", O, (c) => { c.fillStyle = "rgba(120,100,210,.18)"; for (let x = 0; x < w; x += 9) { c.fillRect(x, cNearTop(x) + 6 + (x % 5) * 3, 3, 2); } });
    const cnc = over(cNear); let cNearMin = h;
    for (let x = 20; x < w; x += 40 + rnd() * 50) { const y = cNearTop(x) + 3, s = h * (0.06 + rnd() * 0.08); cNearMin = Math.min(cNearMin, y - s * 1.1);
      if (rnd() < 0.6) wrapDraw(x, 30, (xx) => { cnc.beginPath(); cnc.moveTo(xx - s * 0.3, y + 2); cnc.lineTo(xx, y - s); cnc.lineTo(xx + s * 0.3, y + 2); cnc.closePath(); cnc.fillStyle = "#3a3180"; cnc.fill(); cnc.strokeStyle = O; cnc.lineWidth = 1.2; cnc.stroke(); cnc.beginPath(); cnc.moveTo(xx - s * 0.1, y - s * 0.3); cnc.lineTo(xx, y - s); cnc.strokeStyle = "rgba(200,190,255,.4)"; cnc.lineWidth = 1.4; cnc.stroke(); });
      else { const col = ["#6ff2e6", "#ff9fd8", "#a7f58f"][(x | 0) % 3]; wrapDraw(x, 30, (xx) => { for (let j = 0; j < 3; j++) { const mx = xx + (j - 1) * s * 0.3, mh = s * (0.3 + (j % 2) * 0.2); cnc.fillStyle = "#f4eee0"; cnc.fillRect(mx - 1, y - mh, 2, mh); cnc.beginPath(); cnc.ellipse(mx, y - mh, s * 0.16, s * 0.09, 0, Math.PI, 0); cnc.fillStyle = col; cnc.fill(); cnc.strokeStyle = O; cnc.lineWidth = 0.8; cnc.stroke(); } }); glints.push([2, x, y - s * 0.4, col, 60 + (x | 0)]); }
    }
    // THE CAVERN, lower (the lake cavern, seen from the bottom of the shaft): the great wall with its crystal waterfall,
    // the crystal islands far out on the water
    const lFarTop = (x) => h * 0.08 + P(x, 2, 2.2) * h * 0.18 + P(x, 7, 0.4) * h * 0.05;
    const falls = [w * 0.27, w * 0.71];
    const lFar = layer(lFarTop, "#2f3a86", "rgba(140,170,255,.35)", (c) => {
      for (let k = 0; k < 7; k++) { c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, lFarTop(x) + h * (0.05 + k * 0.09) + Math.sin(x * 0.025 + k) * 4); c.strokeStyle = "rgba(140,160,255,.22)"; c.lineWidth = 2; c.stroke(); }
      for (const fx0 of falls) {   // (prop audit) not a pale bar: a cleft at the top and a flat falling sheet with wavy edges
        const y0 = lFarTop(fx0) + h * 0.02, fw = h * 0.03, edge = (sd) => { for (let y = y0; y <= h + 2; y += 3) c.lineTo(fx0 + sd * (fw + (y - y0) * 0.035 + Math.sin(y * 0.35 + sd) * 0.8), y); };
        c.beginPath(); c.ellipse(fx0, y0, fw * 1.5, fw * 0.7, 0, 0, TAU); c.fillStyle = "#1c2258"; c.fill();
        c.beginPath(); c.moveTo(fx0 - fw, y0); edge(-1); c.lineTo(fx0 + fw, h + 2); for (let y = h + 2; y >= y0; y -= 3) c.lineTo(fx0 + (fw + (y - y0) * 0.035 + Math.sin(y * 0.35 + 1) * 0.8), y); c.closePath(); c.fillStyle = "#6f98dc"; c.fill(); c.strokeStyle = "#232a6a"; c.lineWidth = 1.2; c.stroke();
        c.fillStyle = "#a6c6f2"; c.fillRect(fx0 - fw * 0.3, y0 + 2, fw * 0.6, h);
      }
      for (let k = 0; k < 8; k++) { const x = (k + 0.7) / 8 * w, y = lFarTop(x) + h * (0.3 + (k % 2) * 0.15), s = h * 0.07, col = [J.aq, J.sa, J.am, J.ro][k % 4];
        wrapDraw(x, 30, (xx) => { c.beginPath(); c.ellipse(xx, y + s * 0.42, s * 0.62, s * 0.14, 0, 0, TAU); c.fillStyle = "#26306e"; c.fill(); for (let j = -1; j <= 1; j++) crystal(c, xx + j * s * 0.4, y + s * 0.4, s * 0.26, s * (0.9 - Math.abs(j) * 0.3), j * 0.4, col, 1); });
        glints.push([3, x, y - s * 0.5, col[2], 80 + k]); }
    });
    const lMidTop = (x) => h * 0.84 - Math.pow(P(x, 6, 0.3), 6) * h * 0.2;
    const lMid = layer(lMidTop, "#28307a", "rgba(140,170,255,.5)", (c) => { c.fillStyle = "rgba(170,200,255,.35)"; for (let k = 0; k < 9; k++) c.fillRect(0, h * 0.86 + k * h * 0.016, w, 1.4); });
    const lmc = over(lMid); let lMidMin = h;
    for (let k = 0; k < 6; k++) { const x = (k + 0.5) / 6 * w + 20, y = lMidTop(x) + 2, s = h * 0.09, col = [J.am, J.aq, J.ro][k % 3]; lMidMin = Math.min(lMidMin, y - s * 1.2);
      wrapDraw(x, 50, (xx) => { for (let j = -1; j <= 1; j++) crystal(lmc, xx + j * s * 0.3, y + 2, s * 0.24, s * (1 - Math.abs(j) * 0.35), j * 0.3, col, 1.2); lmc.globalAlpha = 0.35; for (let j = -1; j <= 1; j++) { lmc.save(); lmc.translate(0, (y + 2) * 2); lmc.scale(1, -1); crystal(lmc, xx + j * s * 0.3, y + 2, s * 0.24, s * (1 - Math.abs(j) * 0.35) * 0.7, j * 0.3, col, 0.8); lmc.restore(); } lmc.globalAlpha = 1; });
      glints.push([4, x, y - s * 0.7, col[2], 100 + k]); }
    // the stalactites hanging from the top of the view (the cavern's ceiling): a wrapping fringe
    const fh = Math.round(H * 0.2), fringe = A.bake(w * R, fh * R, (c) => {
      c.scale(R, R); c.lineJoin = "round"; c.lineCap = "round";
      c.fillStyle = "#1c1744"; c.fillRect(0, 0, w, fh * 0.16);
      seed = 41; const list = [];
      for (let x = 0; x < w; x += 14 + rnd() * 26) list.push([x, fh * (0.3 + rnd() * 0.66), 6 + rnd() * 16, rnd()]);
      for (const [x, L, s, q] of list) wrapDraw(x, s * 2, (xx) => {
        c.beginPath(); c.moveTo(xx - s, fh * 0.1); c.lineTo(xx - s * 0.4, L * 0.7); c.lineTo(xx, L); c.lineTo(xx + s * 0.4, L * 0.7); c.lineTo(xx + s, fh * 0.1); c.closePath();
        c.fillStyle = q < 0.5 ? "#2a2360" : "#332b70"; c.fill(); c.strokeStyle = O; c.lineWidth = 1.4; c.stroke();
        c.beginPath(); c.moveTo(xx - s * 0.5, fh * 0.14); c.lineTo(xx - s * 0.15, L * 0.75); c.strokeStyle = "rgba(170,150,240,.45)"; c.lineWidth = 1.4; c.stroke();
        if (q > 0.7) { crystal(c, xx, L + 1, s * 0.5, s * 1.1, Math.PI, q > 0.85 ? J.aq : J.ro, 1); }
      });
      c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, fh * 0.16 + Math.sin(x * 0.05) * 3); c.lineTo(w, 0); c.lineTo(0, 0); c.closePath(); c.fillStyle = "#1c1744"; c.fill();
    }, 1);
    const hh = Math.round(H * 0.12), haze = (col) => A.bake(4, hh, (c) => { const gr = c.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, col + "00"); gr.addColorStop(0.45, col + "73"); gr.addColorStop(1, col + "00"); c.fillStyle = gr; c.fillRect(0, 0, 4, hh); }, 1);
    sky = { key: W + "x" + H + "x" + DPR, w, h, R, fh, fringe, hh, glints, falls, lFarTop,
      dayGrad: grad([[0, "#7fb9ea"], [0.5, "#bcd6f0"], [0.82, "#f6dcd8"], [1, "#ffd2b0"]]),
      caveGrad: grad([[0, "#15112f"], [0.45, "#241d55"], [0.85, "#3b2f7e"], [1, "#4e3f98"]]),
      day: [crop(dFar, span(farTop, -1), h), crop(dMid, Math.min(midMin, span(midTop, -1)), h), crop(dNear, Math.min(nearMin, span(nearTop, -1)), h)],
      up: [crop(cFar, span(cFarTop, -1), h), crop(cMid, Math.min(cMidMin, span(cMidTop, -1)), h), crop(cNear, Math.min(cNearMin, span(cNearTop, -1)), h)],
      low: [crop(lFar, span(lFarTop, -1), h), crop(lMid, Math.min(lMidMin, span(lMidTop, -1)), h)],
      dayHaze: haze("#ffe2d0"), caveHaze: haze("#7a5ad0"),
      sun: SC.sunArt(H * 0.4 * DPR / 200), clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.13, 0.17, 0.22][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  const DAYZ = { camp: 1, valley: 1, out: 1 };
  function camZone() {
    const R = window.__racer, me = R && R.player && R.player();
    if (!me || !TR) return null;
    return TR.at(me.z - 840);
  }
  function drawLayers(g, set, sps, hy, skyX, W, a, dy) {
    set.forEach((L, li) => {
      const off = px(mod(-skyX * sps[li], sky.w), DPRn), y = hy + L.y + dy[li];
      g.globalAlpha = a;
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, y, sky.w, L.h); }
      if (dy[li] < -1) { g.fillStyle = li === 2 ? "#241f58" : li === 1 ? "#2e2870" : "#3b3180"; g.fillRect(-20, y + L.h - 1, W + 40, -dy[li] + 2); }   // the rock goes on down under it
    });
    g.globalAlpha = 1;
  }
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    RG.seen = RG.seenNext; RG.seenNext = false;
    const cs = camZone(), z = cs ? cs.zone : "camp";
    const inT = z === "adit" || z === "exit", R0 = !TR ? null : z === "adit" ? TR.adit : TR.exitTun;
    const tun = inT && !!R0 && R0.a + R0.len - cs.i > 5, day = inT ? z === "exit" : !!DAYZ[z];   // (in the last few pieces you're out)
    // (bgfix: how deep in the tunnel, by distance, smoothstepped like the pirate cave's: in over 40 pieces, out over the
    // last 72, so the tint eases off gently on the way out instead of a white flash)
    let tunD = 0;
    if (inT && R0) { const q = clamp(Math.min((cs.i - R0.a) / 40, (R0.a + R0.len - cs.i) / 72), 0, 1); tunD = q * q * (3 - 2 * q); }
    mode = { day, p: inT ? (z === "exit" ? 1 : 0) : cs ? cs.depth : 0, tun, zone: z, tunD };
    if (tun && !RG.seen) { g.fillStyle = "#1a1532"; g.fillRect(-20, -20, W + 40, H + 40); return; }   // deep in a tunnel: the rock hides everything
    const hy = horizon - sky.h + 2;
    if (day) {
      g.drawImage(sky.dayGrad, 0, 0, sky.dayGrad.width, sky.dayGrad.height, -20, -20, W + 40, horizon + 40);
      const sr = H * 0.2, sunX = mod(W * 0.72 - skyX * 0.05, W * 1.6) - W * 0.3;
      g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.28 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
      for (let i = 0; i < 4; i++) {
        const cl = sky.clouds[i % 4], cw = cl.w, x = mod(i * W * 0.47 + 40 - skyX * (i < 2 ? 0.05 : 0.1) + t * (i < 2 ? 3 : 5), W + cw * 2) - cw;
        g.globalAlpha = 0.9; g.drawImage(cl.img, px(x, DPR), px(horizon * (0.05 + (i % 3) * 0.1), DPR), cl.img.width / DPR, cl.img.height / DPR);
      }
      g.globalAlpha = 1;
      KIT().birds(g, W, H, horizon, t, skyX, 2, "rgba(90,70,120,.7)");
      drawLayers(g, sky.day, [0.08, 0.2, 0.4], hy, skyX, W, 1, [0, 0, 0]);
      g.fillStyle = GROUND[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
      return;
    }
    // the cavern: the upper cavern rises away as you go down the shaft; the lake cavern comes up from below
    g.drawImage(sky.caveGrad, 0, 0, sky.caveGrad.width, sky.caveGrad.height, -20, -20, W + 40, horizon + 40);
    const p = mode.p, e = p * p * (3 - 2 * p), up = -e * H * 0.55, lo = (1 - e) * H * 0.5;
    if (p < 0.999) drawLayers(g, sky.up, [0.08, 0.2, 0.4], hy, skyX, W, 1, [up * 0.6, up * 0.85, up]);
    if (p > 0.001) {
      drawLayers(g, sky.low, [0.07, 0.18], hy, skyX, W, 1, [lo, lo * 0.8]);
      // the crystal waterfalls pouring down the far wall
      const off = mod(-skyX * 0.07, sky.w);
      g.fillStyle = "rgba(220,240,255,.55)";
      for (const fx0 of sky.falls) for (let k = -1; k <= 1; k++) {
        const x = off + fx0 + k * sky.w; if (x < -40 || x > W + 40) continue;
        const y0 = hy + sky.lFarTop(fx0) + lo, fw = sky.h * 0.05;
        for (let j = 0; j < 5; j++) { const q = mod(t * 0.9 + j / 5, 1); g.fillRect(x - fw * 0.4 + (j % 3) * fw * 0.3, y0 + q * (horizon - y0), Math.max(1, fw * 0.12), (horizon - y0) * 0.14); }
      }
    }
    // twinkling glints on the backdrop
    for (const [li, gx, gy, col, ph] of sky.glints) {
      const isLow = li >= 3; if ((isLow && p < 0.02) || (!isLow && p > 0.98)) continue;
      const tw = Math.pow(Math.max(0, Math.sin(t * 1.9 + ph * 1.37)), 6); if (tw < 0.05) continue;
      const sp = [0.08, 0.2, 0.4, 0.07, 0.18][li], dy = isLow ? (li === 3 ? lo : lo * 0.8) : (li === 0 ? up * 0.6 : li === 1 ? up * 0.85 : up);
      const x = mod(gx - skyX * sp, sky.w), y = hy + gy + dy, r = sky.h * 0.05 * (0.5 + tw);
      for (let k = -1; k <= 1; k++) { const xx = x + k * sky.w; if (xx < -20 || xx > W + 20) continue; g.globalAlpha = tw; g.drawImage(TWINK, xx - r, y - r, r * 2, r * 2); }
    }
    g.globalAlpha = 1;
    // the ceiling: stalactites hanging from the top (they rise out of view down the shaft, and come back over the lake)
    const fy = -sky.fh * Math.sin(Math.PI * clamp(p, 0, 1)) * 0.9, foff = px(mod(-skyX * 0.12, sky.w), DPR);
    for (let k = -1; k <= 1; k++) { const ox = foff + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(sky.fringe, ox, fy - 2, sky.w, sky.fh); }
    if (fy < -1) { g.fillStyle = "#1c1744"; g.fillRect(-20, -20, W + 40, 18); }
    g.fillStyle = CFLOOR[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { if (!sky || (mode.tun && !RG.seen)) return; g.globalAlpha = mode.day ? 1 : 0.6; g.drawImage(mode.day ? sky.dayHaze : sky.caveHaze, -20, horizon - H * 0.035, W + 40, sky.hh); g.globalAlpha = 1; }

  // ---------- the road ----------
  const GROUND = ["#d8c9ae", "#d0c0a4"], CFLOOR = ["#3c3376", "#373070"], GEOF = ["#5c3d90", "#563889"], ROAD = ["#d6cfdc", "#cec6d6"],
    CROAD = ["#a69dcb", "#a097c5"], GROAD = ["#b9a6de", "#b29fd8"], KERB = ["#9a7ad8", "#fffaf3"], CKERB = ["#ffc94a", "#fff3d6"],
    VERGE = "#b9a88c", CVERGE = "#2c2560", PAINT = "#fffaf3", PLANK = ["#c99560", "#bd8a56"], BEAM = "#7d5236",
    WATER = ["#2d3f92", "#2a3b8a"], SHORE = ["#6a5ea8", "#62579f"], VOID = "#120e2c", BALLAST = ["#6c6496", "#665e90"], TIE = "#7a5236";
  const T_FLOOR = [70, 58, 104], T_LIT = [170, 124, 96], T_FAR = [24, 20, 44], T_ROAD = [120, 108, 150], T_ROADL = [214, 176, 132];
  const POOL = [1, 0.62, 0.26, 0.1, 0.26, 0.62];
  const tunRoad = [], tunFloor = [], tunKerb = [];
  for (let p = 0; p < 6; p++) {
    tunRoad.push([]); tunFloor.push([]); tunKerb.push([]);
    for (let d = 0; d < 8; d++) {
      const f = d / 7 * 0.85, lit = POOL[p];
      tunRoad[p].push(rgb(mixc(mixc(T_ROAD, T_ROADL, lit), T_FAR, f)));
      tunFloor[p].push(rgb(mixc(mixc(T_FLOOR, T_LIT, lit * 0.7), T_FAR, f)));
      tunKerb[p].push(rgb(mixc(mixc([170, 150, 200], [255, 214, 150], lit), T_FAR, f)));
    }
  }
  const CAMD = 1 / Math.tan(50 * Math.PI / 180);
  const distStep = (scale) => clamp(Math.floor((CAMD / Math.max(1e-6, scale) - 1500) / 4200), 0, 7);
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
  function rails(g, s, x1, y1, w1, x2, y2, w2, r, dark) {   // the mine-cart rail: ballast, sleepers, two steel rails
    const i = s.i;
    band(g, x1, y1, w1, x2, y2, w2, 1, r - 0.3, r + 0.3, dark ? dark[0] : BALLAST[Math.floor(i / 4) % 2]);
    if (i % 2 === 0) band(g, x1, y1, w1, x2, y2, w2, 1, r - 0.24, r + 0.24, dark ? dark[1] : TIE);
    band(g, x1, y1, w1, x2, y2, w2, 1, r - 0.15, r - 0.11, dark ? dark[2] : STEEL);
    band(g, x1, y1, w1, x2, y2, w2, 1, r + 0.11, r + 0.15, dark ? dark[2] : STEEL);
  }
  const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  function specks(g, x1, y1, w1, y2, i, W, cols, n) {   // little gem specks glinting on the cavern floor
    const dy = y1 - y2; if (dy < 0.6) return;
    for (let k = 0; k < n; k++) {
      const a = hsh(i * 5 + k), side = a < 0.5 ? -1 : 1, q = hsh(i * 7 + k + 1), x = x1 + side * w1 * (1.25 + q * q * 4);
      if (x < -4 || x > W + 4) continue;
      const r = Math.max(0.8, Math.min(w1 * 0.018, dy * 0.8)), c = cols[(i + k) % cols.length];
      g.fillStyle = c; g.fillRect(x - r, y2 + dy * 0.3, r * 2, Math.max(0.8, r * 0.9));
    }
  }
  let padAt = new Map();
  const SPECK = ["#c8a6ff", "#6ff2e6", "#ff9fd8", "#ffe08a", "#8fc0ff"];
  // a patch on the ground between road widths ua..ub (signed, road half-widths), from pa to pb along the piece (0 near)
  function quad(g, x1, y1, w1, x2, y2, w2, pa, pb, ua, ub, col) {
    const ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb), xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb);
    poly(g, xa + ua * wa, ya, xa + ub * wa, ya, xb + ub * wb, yb, xb + ua * wb, yb, col);
  }
  // the ground's texture (Mr. Picky round 1: it read as one flat colour): rows of rock flagstones three pieces deep, each
  // stone its own shade with a lit lip, gem gravel in the joints, glowing cracks in a few stones, puddles mirroring the
  // crystals' colours. Day (the camp): loose patches of dirt, gravel and grass instead of paving.
  const FLAGS = {
    cave: { u0: 1.2, mortar: "#211b4e", stones: ["#4a4094", "#5b50b0", "#3b327e", "#655abc", "#4e43a2"], lit: "rgba(190,172,250,.34)", crack: true, pud: "#4a56c4", sparse: 0 },
    geo: { u0: 1.2, mortar: "#3a2468", stones: ["#6a46a0", "#7a56b0", "#5e3c96", "#8662be"], lit: "rgba(240,215,255,.36)", crack: true, pud: "#8a62d8", sparse: 0 },
    day: { u0: 1.25, stones: ["#cbbb9c", "#d3c5a9", "#c4b292", "#a8c088", "#b3cc90", "#d9cdb4"], lit: "rgba(255,250,235,.3)", crack: false, pud: null, sparse: 0.42 },
  };
  const CRACKC = [[111, 242, 230], [255, 159, 216], [200, 166, 255], [255, 224, 138]];
  function floorTex(g, s, x1, y1, w1, x2, y2, w2, W, P) {
    const dy = y1 - y2; if (dy < 1.1) return;
    const i = s.i, row = Math.floor(i / 3), ri = i % 3, pa = ri === 0 ? Math.min(0.34, 1.4 / dy) : 0;   // the joint at each row's near edge
    const uL = (x1 + 20) / Math.max(1, w1), uR = (W - x1 + 20) / Math.max(1, w1);
    for (const sd of [-1, 1]) {
      const uMax = Math.min(sd < 0 ? uL : uR, 11);
      let u = P.u0 + hsh(row * 3.7 + sd) * 0.25, k = 0;
      while (u < uMax && k < 16) {
        const h = hsh(row * 13.1 + k * 7.7 + sd * 3.3), wid = (0.42 + h * 0.75) * (1 + u * 0.14), a = u + 0.08 + u * 0.006, b = Math.min(u + wid - 0.03, uMax);
        u += wid; k++;
        if (P.sparse && hsh(row * 5.3 + k * 2.1 + sd) < P.sparse) continue;
        const ua = sd < 0 ? -b : a, ub = sd < 0 ? -a : b, col = P.stones[(h * 97 | 0) % P.stones.length];
        quad(g, x1, y1, w1, x2, y2, w2, pa, 1, ua, ub, col);
        if (ri === 0 && dy > 2.2) quad(g, x1, y1, w1, x2, y2, w2, pa, pa + (1 - pa) * 0.3, ua, ub, P.lit);
        if (P.crack && h > 0.86 && dy > 1.6) {   // a glowing crack running along the stone
          const m = (ua + ub) / 2 + (h - 0.93) * (ub - ua), C = CRACKC[(row + k) % 4], pul = 0.55 + 0.45 * Math.sin(now * 2.2 + row * 1.3 + k);
          quad(g, x1, y1, w1, x2, y2, w2, pa, 1, m - 0.07, m + 0.07, `rgba(${C[0]},${C[1]},${C[2]},${(0.16 * pul).toFixed(3)})`);
          quad(g, x1, y1, w1, x2, y2, w2, pa, 1, m - 0.018 + (ri - 1) * 0.02, m + 0.018 + (ri - 1) * 0.02, `rgba(${C[0]},${C[1]},${C[2]},${(0.5 + 0.45 * pul).toFixed(3)})`);
        }
      }
      if (P.pud) {   // now and then a puddle across a row, mirroring the crystals' glow
        const hp = hsh(row * 2.9 + sd * 1.7); if (hp < 0.84) continue;
        const c0 = P.u0 + 0.6 + hsh(row * 4.1 + sd) * 2.4, hw = 0.35 + hsh(row * 6.3) * 0.4, sh = (q) => Math.pow(Math.max(0, Math.sin(Math.PI * q)), 0.6);
        const qa = ri / 3, qb = (ri + 1) / 3, ha = hw * sh(qa), hb = hw * sh(qb), xa = x1, xb = x2;
        const pd = (o, col) => poly(g, xa + sd * (c0 - ha * o) * w1, y1, xa + sd * (c0 + ha * o) * w1, y1, xb + sd * (c0 + hb * o) * w2, y2, xb + sd * (c0 - hb * o) * w2, y2, col);
        pd(1.12, "rgba(26,20,60,.55)"); pd(1, P.pud);
        const C = CRACKC[row % 4]; pd(0.34, `rgba(${C[0]},${C[1]},${C[2]},.55)`); pd(0.1, "rgba(255,255,255,.7)");
      }
    }
  }
  // the road's own texture: worn patches, a few chips of gem pressed into it (subtle, so the lines still read)
  function roadTex(g, s, x1, y1, w1, x2, y2, w2, dark) {
    const dy = y1 - y2; if (dy < 1.4) return;
    const row = Math.floor(s.i / 3);
    for (let k = 0; k < 3; k++) {
      const h = hsh(row * 9.7 + k * 3.1), c = (h - 0.5) * 1.6, wd = 0.08 + hsh(row * 2.3 + k) * 0.22;
      quad(g, x1, y1, w1, x2, y2, w2, 0, 1, c - wd, c + wd, k === 1 ? "rgba(255,255,255,.07)" : dark ? "rgba(40,24,90,.09)" : "rgba(110,90,60,.07)");
    }
    if (dy > 3) for (let k = 0; k < 2; k++) { const h = hsh(s.i * 3.3 + k * 1.9), c = (h - 0.5) * 1.7, r = 0.012 + h * 0.012; quad(g, x1, y1, w1, x2, y2, w2, 0.3, 0.6, c - r, c + r, dark ? SPECK[(s.i + k) % 5] : "#b9a88a"); }
  }
  // (round 2) the sparkle cave's road is laid in stone flags: a running bond of lilac-grey flagstones, each its own shade
  // with a lit near lip, glowing moss in the joints (teal-green, a few cyan specks), a gem pressed in here and there
  const FLAGR = ["#b3a8c9", "#a89cc0", "#c1b6d6", "#9d92b8", "#b9b0cc"], MOSSJ = ["#5fae86", "#73c294", "#4f9c78"];
  function flagRoad(g, s, x1, y1, w1, x2, y2, w2) {
    const dy = y1 - y2, i = s.i, row = Math.floor(i / 2), ri = i % 2;   // a row of flags is two road pieces long
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, "#5d5378");   // the joints
    if (dy < 1.1) { poly(g, x1 - w1 * 0.97, y1, x1 + w1 * 0.97, y1, x2 + w2 * 0.97, y2, x2 - w2 * 0.97, y2, FLAGR[row % 2]); return; }
    const pa = ri ? 0 : Math.min(0.3, 1.4 / dy), ju = Math.max(0.018, 0.9 / Math.max(1, w1));   // the joint at the row's near edge; across
    let u = -1 + hsh(row * 2.3) * 0.35 - 0.35, k = 0;
    while (u < 1 && k < 9) {
      const h = hsh(row * 11.3 + k * 4.1), wd = 0.4 + h * 0.32, a = Math.max(-1, u + ju), b = Math.min(1, u + wd - ju); u += wd; k++;
      if (b <= a) continue;
      quad(g, x1, y1, w1, x2, y2, w2, pa, 1, a, b, FLAGR[(h * 53 | 0) % FLAGR.length]);
      if (dy > 2) { if (!ri) quad(g, x1, y1, w1, x2, y2, w2, pa, pa + (1 - pa) * 0.4, a, b, "rgba(255,250,255,.2)"); else quad(g, x1, y1, w1, x2, y2, w2, 0.7, 1, a, b, "rgba(50,36,80,.13)"); }
      if (!ri && h > 0.45 && dy > 1.6) { const m = lerp(a, b, hsh(row * 3.7 + k)), r = Math.min(0.16, (b - a) * 0.45); quad(g, x1, y1, w1, x2, y2, w2, 0, Math.min(1, pa * 1.6), m - r, m + r, MOSSJ[k % 3]); }   // moss creeping along the cross joint
      if (h < 0.45 && dy > 1.6) quad(g, x1, y1, w1, x2, y2, w2, pa, Math.min(1, 0.45 + h * 1.3), b - ju * 0.5, b + ju * 2.5, MOSSJ[(k + 1) % 3]);   // moss up a long joint
      if (ri && h > 0.88 && dy > 3) { const m = (a + b) / 2, r = 0.035; quad(g, x1, y1, w1, x2, y2, w2, 0.2, 0.6, m - r, m + r, SPECK[(row + k) % 5]); }   // a gem chip pressed in
    }
    if (dy > 2.2 && i % 3 === 0) { const m = (hsh(i * 9.1) - 0.5) * 1.6; g.fillStyle = "rgba(150,255,230,.85)"; const x = x1 + m * w1, y = y1 - dy * 0.1, r = Math.max(1, Math.min(3, dy * 0.15)); g.fillRect(x - r, y - r, r * 2, r * 2); }   // a moss glow speck
  }
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (z === "adit" || z === "exit") {   // the tunnel floor: light pools under the lanterns, darker into the distance
      const p = mod(i - (z === "adit" ? TR.adit.a : TR.exitTun.a) - 2, 5) === 0 ? 0 : mod(i - (z === "adit" ? TR.adit.a : TR.exitTun.a) - 2, 5) + (mod(i - (z === "adit" ? TR.adit.a : TR.exitTun.a) - 2, 5) > 2 ? 1 : 0), d = distStep(p1.scale);
      const pp = Math.min(5, p);
      g.fillStyle = tunFloor[pp][d]; g.fillRect(0, y2, W, y1 - y2);
      if (s.rail) rails(g, s, x1, y1, w1, x2, y2, w2, s.rail, [tunFloor[(pp + 3) % 6][d], tunFloor[pp][Math.min(7, d + 2)], tunKerb[pp][d]]);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.12, tunKerb[pp][d]);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, tunRoad[pp][d]);
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, tunKerb[pp][d]);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, tunKerb[pp][d]);
      return;
    }
    if (s.deck) {   // the trestle: the lake right across underneath, crystal reflections streaking it, the plank deck
      g.fillStyle = WATER[mod(Math.floor(i / 4 - now * 1.2), 2)]; g.fillRect(0, y2, W, y1 - y2);
      if (mod(i, 3) === 0) pair(g, x1, y1, w1, x2, y2, w2, 1.6 + mod(i * 0.37, 3), 1.9 + mod(i * 0.37, 3), ["rgba(200,170,255,.45)", "rgba(120,240,240,.4)", "rgba(255,160,220,.4)"][i % 3]);
      if (mod(i, 7) === 2) pair(g, x1, y1, w1, x2, y2, w2, 4 + mod(i * 0.7, 4), 4.6 + mod(i * 0.7, 4), "rgba(255,255,255,.3)");
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.1, BEAM);
      pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.1 + o * 2, O);
      if (i % 4 === 0) pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.3, "#6a4428");   // a cap beam's ends under the deck
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#a87444");
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.8)");
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    const day = z === "camp" || z === "valley" || z === "out" || z === "fix" || z === "court", k5 = Math.floor(i / 5) % 2;
    const geo = z === "geode";
    g.fillStyle = !day && !s.lake && z !== "shaft" && y1 - y2 >= 1.1 ? (geo ? FLAGS.geo : FLAGS.cave).mortar : (day ? GROUND : geo ? GEOF : CFLOOR)[k5]; g.fillRect(0, y2, W, y1 - y2);
    if (z === "shaft") {   // the drop on the outside of the spiral: down into the glowing dark
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.24, Math.max(2, (W - x1 + 20) / Math.max(1, w1) + 2), VOID);
      if (y1 - y2 > 0.5) for (let k = 0; k < 3; k++) { const q = hsh(i * 3 + k), xx = x1 + w1 * (1.5 + q * 6); if (xx < W + 4) { g.fillStyle = SPECK[(i + k) % 5]; g.fillRect(xx, y2 + (y1 - y2) * 0.4, Math.max(1, w1 * 0.012), Math.max(1, (y1 - y2) * 0.5)); } }
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.18, 1.24, "#5b4a92");
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.24, 1.24 + o * 1.5, O);
    } else if (s.lake) {   // the lake off both sides: a pebble shore, then still water with crystal reflections
      pair(g, x1, y1, w1, x2, y2, w2, 1.18, 1.5, SHORE[Math.floor(i / 3) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.5, 40, WATER[mod(Math.floor(i / 4 - now * 1.2), 2)]);
      const lap = 0.05 + 0.04 * Math.sin(i * 0.4 + now * 2);
      pair(g, x1, y1, w1, x2, y2, w2, 1.5 - lap * 0.4, 1.5 + lap, "rgba(220,230,255,.7)");
      if (mod(i, 3) === 1) pair(g, x1, y1, w1, x2, y2, w2, 2.4 + mod(i * 0.53, 4), 2.8 + mod(i * 0.53, 4), ["rgba(200,170,255,.4)", "rgba(120,240,240,.36)", "rgba(255,160,220,.36)"][i % 3]);
    } else if (day) { floorTex(g, s, x1, y1, w1, x2, y2, w2, W, FLAGS.day); specks(g, x1, y1, w1, y2, i, W, ["#b8a88a", "#c9a6e8", "#9cc98a"], 4); }
    else { floorTex(g, s, x1, y1, w1, x2, y2, w2, W, geo ? FLAGS.geo : FLAGS.cave); specks(g, x1, y1, w1, y2, i, W, SPECK, 8); }
    if (s.rail) rails(g, s, x1, y1, w1, x2, y2, w2, s.rail);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, day ? VERGE : CVERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, (day ? KERB : CKERB)[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : (day ? ROAD : geo ? GROAD : CROAD)[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    if (z === "sparkle") flagRoad(g, s, x1, y1, w1, x2, y2, w2); else roadTex(g, s, x1, y1, w1, x2, y2, w2, !day);
    if (s.xrail) {   // a crossing: two rails right across the road, planks between them
      if (s.xrail === 2) poly(g, x1 - w1 * 1.1, y1, x1 + w1 * 1.1, y1, x2 + w2 * 1.1, y2, x2 - w2 * 1.1, y2, "#a87a50");
      else { const ya = lerp(y1, y2, 0.4), yb = lerp(y1, y2, 0.62), xa = lerp(x1, x2, 0.4), xb = lerp(x1, x2, 0.62), wa = lerp(w1, w2, 0.4), wb = lerp(w1, w2, 0.62);
        poly(g, xa - wa * 4, ya, xa + wa * 4, ya, xb + wb * 4, yb, xb - wb * 4, yb, STEELD); poly(g, xa - wa * 4, ya, xa + wa * 4, ya, xa + wa * 4, lerp(ya, yb, 0.5), xa - wa * 4, lerp(ya, yb, 0.5), STEEL); }
      return;
    }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  // boost pads: a deep violet pad with jewel chevrons lighting up one after another
  const PADC = [J.am[2], J.aq[0], J.ro[0], J.to[0]];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, "#5a3d9c");
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]].forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  // where each picture's glow and twinkles sit (image fractions: x, y, glow size in widths, colour)
  const GLW = { xtal0: [0.5, 0.45, 0.9, "v"], xtal1: [0.5, 0.45, 0.9, "c"], xtal2: [0.5, 0.45, 0.9, "c"], xtal3: [0.5, 0.45, 0.9, "p"],
    bigx0: [0.5, 0.45, 0.9, "v"], bigx1: [0.5, 0.45, 0.9, "c"], mush0: [0.5, 0.4, 1.0, "c"], mush1: [0.5, 0.4, 1.0, "p"], stalag1: [0.63, 0.25, 0.7, "c"],
    isle0: [0.5, 0.33, 0.8, "v"], isle1: [0.5, 0.33, 0.8, "c"],
    mn_spire0: [0.5, 0.3, 0.7, "v"], mn_spire1: [0.5, 0.3, 0.7, "c"], mn_mushg0: [0.5, 0.32, 0.8, "c"], mn_mushg1: [0.5, 0.32, 0.8, "p"] };
  const TWK = { xtal0: [[0.5, 0.15], [0.3, 0.42], [0.72, 0.38]], xtal1: [[0.5, 0.15], [0.3, 0.42], [0.72, 0.38]], xtal2: [[0.5, 0.15], [0.3, 0.42], [0.7, 0.4]], xtal3: [[0.5, 0.15], [0.3, 0.42], [0.72, 0.38]],
    bigx0: [[0.5, 0.08], [0.33, 0.3], [0.68, 0.3], [0.2, 0.55]], bigx1: [[0.5, 0.08], [0.33, 0.3], [0.68, 0.3], [0.8, 0.55]], mn_spire0: [[0.5, 0.06], [0.3, 0.32], [0.72, 0.38]], mn_spire1: [[0.5, 0.06], [0.3, 0.32], [0.72, 0.38]], rock0: [[0.3, 0.6], [0.7, 0.55], [0.78, 0.25]], rock1: [[0.4, 0.62], [0.7, 0.3]],
    isle0: [[0.5, 0.05], [0.32, 0.25]], isle1: [[0.5, 0.05], [0.68, 0.25]], pillar0: [[0.3, 0.3], [0.6, 0.6], [0.4, 0.85]], pillar1: [[0.5, 0.2], [0.25, 0.55], [0.7, 0.75]], pillar2: [[0.6, 0.35], [0.3, 0.6], [0.55, 0.9]],
    geode: [[0.38, 0.62], [0.62, 0.6], [0.5, 0.4], [0.3, 0.8], [0.7, 0.82]], crates: [[0.3, 0.45], [0.75, 0.6]], pcart0: [[0.4, 0.3]], pcart1: [[0.6, 0.3]], pcart2: [[0.5, 0.3]] };
  const glowOf = (c) => (c === "v" ? GLOWV : c === "c" ? GLOWC : c === "p" ? GLOWP : GLOW);
  function twinkles(g, list, sx, sy, ww, h, t, ph, a) {
    for (let k = 0; k < list.length; k++) {
      const tw = Math.pow(Math.max(0, Math.sin(t * 2.3 + ph * 1.7 + k * 2.1)), 5); if (tw < 0.05) continue;
      const r = clamp(ww * 0.06, 2, 18) * (0.6 + tw);
      g.globalAlpha = tw * (a == null ? 1 : a); g.drawImage(TWINK, sx + (list[k][0] - 0.5) * ww - r, sy - h + list[k][1] * h - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
  }
  function swingLantern(g, x, y, s, t, ph, a, img) {   // a lantern hanging at (x, y), swaying, with its glow
    const sw = Math.sin(t * 1.5 + ph) * 0.14, L = s * 0.5;
    g.globalAlpha = (a == null ? 1 : a) * (0.55 + 0.15 * Math.sin(t * 5 + ph));
    const gr = s * 2.6; g.drawImage(GLOW, x + Math.sin(sw) * L * 2 - gr, y + L * 1.8 - gr, gr * 2, gr * 2);
    g.globalAlpha = a == null ? 1 : a;
    g.save(); g.translate(x, y); g.rotate(sw);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, L); g.strokeStyle = O; g.lineWidth = Math.max(0.8, Math.min(3, s * 0.06)); g.stroke();
    const im = img || LANT; g.drawImage(A.pick(im, s * DPRn), -s * 0.5, L * 0.9, s, s * im[0].height / im[0].width);
    g.restore(); g.globalAlpha = 1;
  }
  // (r3-d3: the audit's "cards side by side": these rows of face-on pictures are laid along the road as one wall each)
  const PICWALLS = [{ kinds: ["pillar0", "pillar1", "pillar2"], W: 2400, gap: 7, inset: 700 }];
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    if (window.SCENE.kit.picWalls(g, sp, sx, sy, ww, clip, SP, DPR, PICWALLS)) return true;   // the crystal column in the shaft
    const k = sp.kind;
    DPRn = DPR;
    if (k === "tring" || k === "gring") { ring(g, sp, sx, sy, ww, clip, t, k); return true; }
    const m = SP[k];
    const cw = g.canvas.width / DPR;
    if (m && m[0] && (sx + ww < -20 || sx - ww > cw + 20) && k !== "mportal" && k !== "xportal" && k !== "geode" && k !== "jstation" && k !== "tgate") return true;
    if (k === "mportal" || k === "xportal" || k === "geode" || k === "jstation" || k === "tgate") {
      const a = KIT().fade(sp); if (a <= 0) return true;
      g.globalAlpha = a;
      const big = k === "geode" ? GD : k === "jstation" ? JS : k === "tgate" ? TGT : MP, u = ww / big.w, top = sy - ww * big.h / big.w, x0 = sx - ww / 2;
      if (k === "geode" && ww > 20) {   // the glow inside the split, pulsing
        const r = GD.rx * u * 1.5, q = 0.45 + 0.2 * Math.sin(t * 1.4); g.globalAlpha = a * q; g.drawImage(GLOWV, sx - r, top + GD.cy * u - r, r * 2, r * 2); g.globalAlpha = a;
      }
      draw(SP[k], sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      if (k === "geode") twinkles(g, TWK.geode, sx, sy, ww, ww * GD.h / GD.w, t, 1, a);
      if ((k === "mportal" || k === "xportal") && ww > 30) for (const [lx, ly] of MP.lamps) swingLantern(g, x0 + lx * u, top + (ly - 20) * u, 90 * u, t, lx, a);
      if (k === "tgate" && ww > 30) for (const [lx, ly] of TGT.lamps) swingLantern(g, x0 + lx * u, top + (ly - 20) * u, 80 * u, t, lx, a);
      if (k === "jstation") {
        if (ww > 30) for (const [lx, ly] of JS.lamps) swingLantern(g, x0 + lx * u, top + (ly - 30) * u, 70 * u, t, lx, a);
        KIT().clock(g, SP.mclk, x0 + JS.clock[0] * u, top + JS.clock[1] * u, JS.clock[2] * u);
        drawGems(g, x0 + 950 * u, top + (JS.top - 110) * u, u * 60, t, 3);
      }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "office") {
      const a = KIT().fade(sp); if (a <= 0) return true;
      g.globalAlpha = a;
      const u = ww / OF.w, top = sy - ww * OF.h / OF.w, x0 = sx - ww / 2;
      if (top < clip) KIT().smoke(g, x0 + OF.chim[0] * u, top + OF.chim[1] * u, 50 * u, t, 0.3);
      draw(SP.office, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      KIT().clock(g, SP.mclk, x0 + OF.clock[0] * u, top + OF.clock[1] * u, OF.clock[2] * u);
      // the bell swinging in its belfry
      const bs = 70 * u, ba = Math.sin(t * 2.2) * 0.35;
      if (bs > 2) { g.save(); g.translate(x0 + OF.bell[0] * u, top + (OF.bell[1] - 40) * u); g.rotate(ba); g.drawImage(A.pick(SP.mbell, bs * DPR), -bs / 2, 0, bs, bs * 130 / 120); g.restore(); }
      for (const [lx, ly] of OF.lamps) if (ww > 20) { const r = 80 * u, q = 0.5 + 0.15 * Math.sin(t * 5 + lx); g.globalAlpha = a * q; g.drawImage(GLOW, x0 + lx * u - r, top + (ly + 40) * u - r, r * 2, r * 2); g.globalAlpha = a; }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "mn_tprop") {   // a timber prop set, its lantern swaying under the cap beam
      draw(SP.mn_tprop, sx, sy, ww, clip);
      if (ww < 6) return true;
      const u = ww / MP1.w, top = sy - ww * MP1.h / MP1.w, x0 = sx - ww / 2;
      if (top > clip) return true;
      const cl = KIT().clipTo(g, clip); swingLantern(g, x0 + MP1.hook[0] * u, top + MP1.hook[1] * u, 80 * u, t, sp.ph || 0); if (cl) g.restore();
      return true;
    }
    if (k === "lamp" || k === "tlamp") {   // a lantern post: the lantern hangs off the arm and sways
      draw(SP.lamp, sx, sy, ww, clip);
      if (ww < 3) return true;
      const u = ww / LP.w, top = sy - ww * LP.h / LP.w, x0 = sx - ww / 2;
      if (top > clip) return true;
      const cl = KIT().clipTo(g, clip); swingLantern(g, x0 + LP.hook[0] * u, top + LP.hook[1] * u, 70 * u, t, sp.ph || 0, null, LANTC); if (cl) g.restore();
      return true;
    }
    if (k === "flume") {   // water running down the flume, splashing into the sorting tub
      draw(SP.flume, sx, sy, ww, clip);
      const u = ww / FL.w, top = sy - ww * FL.h / FL.w, x0 = sx - ww / 2;
      if (ww < 10 || top > clip) return true;
      const cl = KIT().clipTo(g, clip); g.fillStyle = "rgba(255,255,255,.8)";
      for (let j = 0; j < 7; j++) { const q = mod(t * 0.7 + j / 7 + (sp.ph || 0), 1), x = lerp(FL.a[0], FL.b[0], q), y = lerp(FL.a[1], FL.b[1], q) - 50; g.fillRect(x0 + x * u, top + y * u, 40 * u, Math.max(1, 5 * u)); }
      for (let j = 0; j < 4; j++) { const q = mod(t * 1.6 + j / 4, 1); circ(g, x0 + (FL.b[0] + 20 + q * 30) * u, top + (FL.b[1] - 30 + q * 50 - Math.sin(q * Math.PI) * 30) * u, 8 * u * (1 - q * 0.5)); g.fill(); }
      twinkles(g, [[0.88, 0.8], [0.92, 0.78]], sx, sy, ww, ww * FL.h / FL.w, t, 3);
      if (cl) g.restore();
      return true;
    }
    if (k === "pcart") { draw(SP["pcart" + sp.col], sx, sy, ww, clip); if (ww > 30 && sy - ww * 0.4 < clip) { const cl = KIT().clipTo(g, clip); drawGems(g, sx, sy - ww * 0.56, ww * 0.16, t, sp.col); if (cl) g.restore(); } return true; }
    if (k === "wheel") {   // the crystal waterwheel turning, the underground waterfall pouring onto it
      const a = 1; draw(SP.wheel, sx, sy, ww, clip);
      const u = ww / WH.w, top = sy - ww * WH.h / WH.w, x0 = sx - ww / 2;
      if (ww < 6) return true;
      const cl = KIT().clipTo(g, clip);
      const R = 430 * u, hx = x0 + WH.hub[0] * u, hy = top + WH.hub[1] * u;
      g.save(); g.translate(hx, hy); g.rotate(t * 0.5); g.drawImage(A.pick(SP.wrotor, R * 2 * DPR), -R, -R, R * 2, R * 2); g.restore();
      g.fillStyle = "rgba(210,235,255,.8)";   // the falls: from the cleft into the flume, and off its end onto the wheel
      for (let j = 0; j < 6; j++) { const q = mod(t * 1.3 + j / 6, 1); g.fillRect(x0 + (300 + (j % 3) * 14) * u, top + (250 + q * 60) * u, Math.max(1, 8 * u), 26 * u); }
      for (let j = 0; j < 8; j++) { const q = mod(t * 1.5 + j / 8, 1); g.fillRect(x0 + (590 + (j % 4) * 10) * u, top + (360 + q * 300) * u, Math.max(1, 9 * u), 40 * u); }
      for (let j = 0; j < 5; j++) { const q = mod(t * 1.1 + j / 5, 1); circ(g, x0 + (480 + j * 60) * u, top + (1210 - Math.sin(q * Math.PI) * 50) * u, 14 * u * (1 - q * 0.6)); g.fill(); }
      twinkles(g, [[0.5, 0.38], [0.62, 0.62], [0.4, 0.72]], sx, sy, ww, ww * WH.h / WH.w, t, 2, a);
      if (cl) g.restore();
      return true;
    }
    if (k === "elev") {   // the ore lift: the pulley turning, the cage going up and down the cable
      draw(SP.elev, sx, sy, ww, clip);
      const u = ww / EL.w, top = sy - ww * EL.h / EL.w, x0 = sx - ww / 2;
      if (ww < 8) return true;
      const cl = KIT().clipTo(g, clip);
      const q = (Math.sin(t * 0.45 + sp.ph) + 1) / 2, cy = top + lerp(360, 1300, q) * u, wx = x0 + EL.wheel[0] * u, wy = top + EL.wheel[1] * u, pr = 130 * u;
      g.beginPath(); g.moveTo(wx - pr * 0.7, wy); g.lineTo(wx - pr * 0.7, cy); g.moveTo(wx + pr * 0.7, wy); g.lineTo(wx + pr * 0.7, top + 1460 * u); g.strokeStyle = O; g.lineWidth = Math.max(0.8, Math.min(3, 6 * u)); g.stroke();
      g.save(); g.translate(wx, wy); g.rotate(Math.cos(t * 0.45 + sp.ph) * 3); g.drawImage(A.pick(SP.pulley, pr * 2 * DPR), -pr, -pr, pr * 2, pr * 2); g.restore();
      const cwid = 200 * u * 0.9; g.drawImage(A.pick(SP.cage, cwid * DPR), wx - pr * 0.7 - cwid / 2, cy, cwid, cwid * 230 / 200);
      if (cl) g.restore();
      return true;
    }
    if (k === "xsig") {   // the crossing signal: the lights flash in turn and the bell wiggles while carts come
      draw(SP.xsig, sx, sy, ww, clip);
      const on = TR && TR.xings && TR.xings[sp.xing] && TR.xings[sp.xing].flash > 0;
      if (!on || ww < 4) return true;
      const u = ww / 200, top = sy - ww * 560 / 200, x0 = sx - ww / 2, f = Math.floor(t * 3) % 2;
      const cl = KIT().clipTo(g, clip);
      const lx = x0 + (f ? 135 : 65) * u, ly = top + 255 * u;
      circ(g, lx, ly, 22 * u); g.fillStyle = "#ff5a4a"; g.fill(); const r = 70 * u; g.globalAlpha = 0.7; g.drawImage(GLOWP, lx - r, ly - r, r * 2, r * 2); g.globalAlpha = 1;
      if (cl) g.restore();
      return true;
    }
    if (k === "rail") { railRun(g, sp, sx, sy, ww, clip, t); return true; }
    if (k === "tleg") {   // a trestle bent: the railing above the deck and its legs down into the lake (drawn down past the deck)
      const h = ww * 520 / 220, D = 300 / 520;
      if (ww < 1.5 || sy - h * D > clip) return true;
      const im = A.pick(SP.tleg, ww * DPR);
      g.drawImage(im, sx - ww / 2, sy - h * D, ww, h);
      return true;
    }
    if (k === "isle0" || k === "isle1" || (k.startsWith("bigx") && sp.refl)) {
      if (k.startsWith("bigx")) {   // a crystal formation standing in the lake: its reflection under it
        const h = ww * 1000 / 700; if (sy - h > clip + 2 || ww < 1.5) return true;
        glowBehind(g, k, sx, sy, ww, h, t, sp.ph);
        draw(SP[k], sx, sy, ww, null);
        g.save(); g.globalAlpha = 0.32; g.translate(0, sy); g.scale(1, -0.6); g.drawImage(A.pick(SP[k], ww * DPR), sx - ww / 2, -h, ww, h); g.restore();
        twinkles(g, TWK[k], sx, sy, ww, h, t, sp.ph);
        return true;
      }
      const h = ww * IS.h / IS.w, wl = IS.water / IS.h;   // the waterline sits on the road's level
      if (sy - h * wl > clip + 2 || ww < 1.5) return true;
      glowBehind(g, k, sx, sy + h * (1 - wl), ww, h, t, sp.ph);
      g.drawImage(A.pick(SP[k], ww * DPR), sx - ww / 2, sy - h * wl, ww, h);
      twinkles(g, TWK[k], sx, sy + h * (1 - wl), ww, h, t, sp.ph);
      return true;
    }
    if (k === "rtrestle") {   // the far rail trestle, a cart rolling across it
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * RT.h / RT.w, top = sy - h * (RT.water / RT.h);
      if (top > clip) return true;
      g.globalAlpha = a; g.drawImage(A.pick(SP.rtrestle, ww * DPR), sx - ww / 2, top, ww, h);
      const q = mod(t * 0.04 + 0.2, 1), cwid = ww * 0.06, cx = sx - ww / 2 + q * ww, cy = top + (RT.deck - 30) * h / RT.h;
      g.drawImage(A.pick(SP.rcart0, cwid * DPR), cx - cwid / 2, cy - cwid * 0.83, cwid, cwid * 300 / 360);
      g.globalAlpha = 1;
      return true;
    }
    if (GLW[k] || TWK[k]) {   // crystals, mushrooms, rocks, the column: a glow pulsing behind, twinkles on top
      if (!m) return true;
      const h = ww * m[0].height / m[0].width;
      if (sy - h > clip || ww < 1.5) return true;
      if (GLW[k] && ww > 6) { const cl = clip < sy ? KIT().clipTo(g, clip) : false; glowBehind(g, k, sx, sy, ww, h, t, sp.ph || 0); if (cl) g.restore(); }
      draw(m, sx, sy, ww, clip);
      if (TWK[k] && ww > 10) { const cl = clip < sy ? KIT().clipTo(g, clip) : false; twinkles(g, TWK[k], sx, sy, ww, h, t, sp.ph || 0); if (cl) g.restore(); }
      return true;
    }
    return false;
  }
  // a timber railing running along the road (the shaft's outer rail, the trestle's railings): like the rings, each rail
  // point draws the stretch between itself and the one just beyond it, so the rails run on smoothly round the bends
  const RL = {};
  function railRun(g, sp, sx, sy, ww, clip, t) {
    let st = RL[sp.side]; if (!st || st.t !== t) st = RL[sp.side] = { t, have: false, n: 0, x: 0, y: 0, vk: 0 };
    const vk = ww / 1300, a = KIT().fade(sp);
    if (st.have && st.n - sp.n === 2 && a > 0 && ww > 0.6) {
      const clipIt = clip < sy - 1; if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width + 40, clip + 20); g.clip(); }
      g.globalAlpha = a; const lw = capW(ww * 0.012);
      for (const [h0, h1, col] of [[190, 250, WOOD], [400, 480, WOODL]]) {
        g.beginPath(); g.moveTo(st.x, st.y - h1 * st.vk); g.lineTo(sx, sy - h1 * vk); g.lineTo(sx, sy - h0 * vk); g.lineTo(st.x, st.y - h0 * st.vk); g.closePath();
        g.fillStyle = col; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      }
      if (sp.post !== false || sp.n % 4 === 0) {   // a post (every few points), with an iron band
        const pw = Math.max(1, 46 * vk), top = sy - 520 * vk;
        g.fillStyle = WOODD; g.fillRect(sx - pw / 2, top, pw, sy - top); g.strokeStyle = O; g.lineWidth = lw; g.strokeRect(sx - pw / 2, top, pw, sy - top);
        if (pw > 3) { g.fillStyle = STEELD; g.fillRect(sx - pw / 2, sy - 330 * vk, pw, Math.max(1, 30 * vk)); }
      }
      g.globalAlpha = 1; if (clipIt) g.restore();
    }
    st.have = true; st.n = sp.n; st.x = sx; st.y = sy; st.vk = vk;
  }
  function glowBehind(g, k, sx, sy, ww, h, t, ph) {
    const G0 = GLW[k]; if (!G0) return;
    const r = ww * G0[2], q = 0.4 + 0.22 * Math.sin(t * 1.8 + (ph || 0));
    g.globalAlpha = q; g.drawImage(glowOf(G0[3]), sx + (G0[0] - 0.5) * ww - r, sy - h + G0[1] * h - r, r * 2, r * 2); g.globalAlpha = 1;
  }
  // a few of Sparkle Swap's own Gem Buddies (js/tieins.js), bobbing; my own gems if they couldn't be read
  function drawGems(g, x, y, s, t, v) {
    const G = window.TIEINS && TIEINS.GEMS && TIEINS.GEMS.faces;
    if (s < 3) return;
    for (let j = 0; j < 3; j++) {
      const gx = x + (j - 1) * s * 0.95, gy = y - Math.abs(Math.sin(t * 3 + j * 1.3 + v)) * s * 0.18 - (j === 1 ? s * 0.3 : 0);
      const im = G ? G[(v * 2 + j) % G.length] : null;
      if (im) g.drawImage(A.pick(im, s * DPRn), gx - s / 2, gy - s / 2, s, s);
      else gemChip(g, gx, gy, s * 0.42, JL[(v + j) % 6], Math.max(0.8, s * 0.05), j);
    }
  }
  // the obstacles: carts on the rail beside the road, carts crossing the road, falling crystals
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    if (o.kind === "rcart" || o.kind === "xcart") {
      const d = (o.kind === "xcart" ? 640 : 560) * sc, m = SP["rcart" + o.col], h = d * 300 / 360;
      if (d < 1.5 || oy - h > clip || ox + d < 0 || ox - d > g.canvas.width / DPR) return;
      const clipIt = clip < oy + 2;
      if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPR + 40, clip + 20); g.clip(); }
      g.globalAlpha = o.a == null ? 1 : o.a;
      const bob = Math.abs(Math.sin(now * 9 + (o.ph || 0) + o.z * 0.01)) * d * 0.012, wob = (o.bump || 0) * Math.sin(now * 30) * 0.08;
      g.save(); g.translate(ox, oy - bob); g.rotate(wob); g.drawImage(A.pick(m, d * DPR), -d / 2, -h, d, h); g.restore();
      if (d > 40) drawGems(g, ox, oy - bob - h * 0.68, d * 0.18, now, o.col + (o.kind === "xcart" ? 1 : 0));
      g.globalAlpha = 1;
      if (clipIt) g.restore();
      return;
    }
    if (o.kind === "drop") {   // a crystal dropping from the ceiling: its shadow grows where it'll land
      const r = 150 * sc, hy = o.h * sc, near = clamp(1 - o.h / 5500, 0, 1);
      if (r < 0.8 || oy - r * 3 - hy > clip + 2) return;
      const clipIt = clip < oy + 2;
      if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPR + 40, clip + 20); g.clip(); }
      if (o.down && o.stand <= 0) {   // popping into sparkles
        const q = 1 - o.pop / 0.5; g.globalAlpha = 1 - q;
        for (let j = 0; j < 7; j++) { const a = j / 7 * TAU, s = r * 0.6 * (1 - q * 0.5); g.drawImage(TWINK, ox + Math.cos(a) * r * (0.4 + q * 1.4) - s, oy - r * 0.8 + Math.sin(a) * r * (0.3 + q) - s, s * 2, s * 2); }
        g.globalAlpha = 1;
      } else {
        g.fillStyle = `rgba(20,10,50,${(0.16 + 0.24 * near).toFixed(3)})`; g.beginPath(); g.ellipse(ox, oy, r * (0.4 + 0.5 * near), r * (0.09 + 0.07 * near), 0, 0, TAU); g.fill();
        const d = r * 1.1, hh = d * 260 / 140, wob = o.down ? Math.sin(now * 20) * 0.04 * o.stand : Math.sin(now * 6 + o.spin) * 0.15;
        g.save(); g.translate(ox, oy - hy); g.rotate(wob); g.drawImage(A.pick(SP["fallx" + o.col], d * DPR), -d / 2, -hh + (o.down ? hh * 0.12 : 0), d, hh); g.restore();
        if (o.down) { const s = r * 0.5 * (0.6 + 0.4 * Math.sin(now * 12)); g.drawImage(TWINK, ox - s + r * 0.2, oy - hh * 0.7 - s, s * 2, s * 2); }
      }
      if (clipIt) g.restore();
    }
  }

  // ---------- atmosphere over the view ----------
  // In the cavern: fireflies drifting and blinking, sparkle motes, drips falling (ripples on the lake). In the tunnels: a
  // hush (the music muffled), the exit glowing. In the geode: a violet glow and a shower of glints. Out of the exit
  // tunnel: a bright burst of daylight.
  let fxSeed = 17; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const flies = [], motes = [], drips = [];
  let last = 0, inTun = 0, inGeo = 0, cave = 0, flash = 0, wasExit = false, muffled = false;
  function setMuffle(on) { if (on === muffled) return; muffled = on; try { if (window.MUSIC && MUSIC.muffle) MUSIC.muffle(on); } catch (e) { /* no matter */ } }
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, z = mode.zone;
    if (o.live) {
      const tun = mode.tun;
      inTun += ((mode.tunD || 0) - inTun) * Math.min(1, dt * 10); if (inTun < 0.002) inTun = 0;
      inGeo = clamp(inGeo + (z === "geode" ? dt * 2 : -dt * 2), 0, 1);
      cave = clamp(cave + (!mode.day && !tun ? dt : -dt * 2), 0, 1);
      if (wasExit && z === "out") flash = 0;   // (bgfix: no white flash on the way out)
      wasExit = z === "exit"; flash = Math.max(0, flash - dt * 1.4);
      setMuffle(tun);
      while (flies.length < 22) flies.push({ x: rand() * W, y: H * (0.3 + rand() * 0.4), ph: rand() * 6, v: 10 + rand() * 14 });
      for (const f of flies) { f.ph += dt; f.x += (Math.sin(f.ph * 0.7) * f.v - o.curve * o.speed * 90) * dt; f.y += Math.cos(f.ph * 0.9) * 8 * dt; if (f.x < -10) f.x += W + 20; if (f.x > W + 10) f.x -= W + 20; }
      while (motes.length < 12) motes.push({ x: rand() * W, y: rand() * H * 0.8, v: 6 + rand() * 10, ph: rand() * 6, c: (rand() * 5) | 0 });
      for (const m of motes) { m.ph += dt; m.y -= m.v * dt; m.x += (Math.sin(m.ph) * 8 - o.curve * o.speed * 110) * dt; if (m.y < -10 || m.x < -20 || m.x > W + 20) { m.y = H * (0.5 + rand() * 0.4); m.x = rand() * W; } }
      const wet = z === "lake" || z === "sparkle" || z === "works" || z === "shaft";
      if (wet && cave > 0.5 && drips.length < 4 && rand() < dt * 2.2) drips.push({ x: W * (0.1 + rand() * 0.8), y: H * 0.02, to: H * (0.62 + rand() * 0.3), v: 0, ring: 0 });
      for (let i = drips.length - 1; i >= 0; i--) { const d = drips[i]; if (d.ring) { d.ring += dt * 1.6; if (d.ring > 1) drips.splice(i, 1); continue; } d.v += 900 * dt; d.y += d.v * dt; d.x -= o.curve * o.speed * 110 * dt; if (d.y >= d.to) { d.ring = 0.01; } }
    }
    if (inTun > 0.01) {
      g.fillStyle = `rgba(16,10,36,${(0.22 * inTun).toFixed(3)})`; g.fillRect(0, 0, W, H);
      if (RG.exit && RG.exit.kind === "tring") { const r = RG.exit.r * 2.4; g.globalAlpha = 0.5 * inTun; g.drawImage(mode.day ? GLOW : GLOWV, RG.exit.x - r, RG.exit.y - r, r * 2, r * 2); g.globalAlpha = 1; }
    }
    if (inGeo > 0.01) {   // inside the geode: a violet glow, glints everywhere
      g.fillStyle = `rgba(120,60,200,${(0.12 * inGeo).toFixed(3)})`; g.fillRect(0, 0, W, H);
      for (let k = 0; k < 16; k++) { const tw = Math.pow(Math.max(0, Math.sin(now * 2.6 + k * 1.9)), 4); if (tw < 0.05) continue; const x = mod(k * 137 + now * (k % 3 + 1) * 6, W), y = mod(k * 71, H * 0.7), r = H * 0.02 * (0.5 + tw); g.globalAlpha = tw * inGeo; g.drawImage(TWINK, x - r, y - r, r * 2, r * 2); }
      g.globalAlpha = 1;
    }
    if (cave > 0.01) {
      for (const f of flies) { const b = Math.max(0, Math.sin(now * 2.2 + f.ph * 3)); if (b < 0.2) continue; const r = H * 0.014 * b; g.globalAlpha = cave * b * 0.8; g.drawImage(GLOW, f.x - r * 3, f.y - r * 3, r * 6, r * 6); g.globalAlpha = cave * b; g.fillStyle = "#fff6b0"; g.fillRect(f.x - 1.5, f.y - 1.5, 3, 3); }
      for (const m of motes) { const tw = 0.5 + 0.5 * Math.sin(now * 3 + m.ph * 2), r = H * 0.008 * (0.6 + tw); g.globalAlpha = cave * tw * 0.8; g.drawImage(TWINK, m.x - r, m.y - r, r * 2, r * 2); }
      g.strokeStyle = "rgba(200,220,255,.8)"; g.lineCap = "round";
      for (const d of drips) {
        if (!d.ring) { g.globalAlpha = cave; g.lineWidth = 2; g.beginPath(); g.moveTo(d.x, d.y - 8); g.lineTo(d.x, d.y); g.stroke(); continue; }
        g.globalAlpha = cave * (1 - d.ring); g.lineWidth = 1.5; g.beginPath(); g.ellipse(d.x, d.to, 4 + d.ring * H * 0.05, 1 + d.ring * H * 0.012, 0, 0, TAU); g.stroke();
      }
      g.globalAlpha = 1;
    }
    if (flash > 0.01) { g.fillStyle = `rgba(255,250,232,${(0.75 * flash * flash).toFixed(3)})`; g.fillRect(0, 0, W, H); }
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.6); gr.addColorStop(0, "#15112f"); gr.addColorStop(0.7, "#2e2468"); gr.addColorStop(1, "#4e3f98"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      seed = 4; for (let k = 0; k < 14; k++) { const x = rnd() * w, L = h * (0.06 + rnd() * 0.12); g.beginPath(); g.moveTo(x - 4, 0); g.lineTo(x, L); g.lineTo(x + 4, 0); g.closePath(); g.fillStyle = "#2a2360"; g.fill(); }
      g.fillStyle = CFLOOR[0]; g.fillRect(0, h * 0.55, w, h * 0.45);
      const b = SP.geode[0], bw = w * 0.56, bh = bw * b.height / b.width; g.drawImage(b, w * 0.5 - bw / 2, h * 0.66 - bh, bw, bh);
      g.fillStyle = CKERB[0]; g.beginPath(); g.moveTo(w * 0.45, h * 0.66); g.lineTo(w * 0.55, h * 0.66); g.lineTo(w * 0.95, h); g.lineTo(w * 0.05, h); g.fill();
      g.fillStyle = CROAD[0]; g.beginPath(); g.moveTo(w * 0.46, h * 0.66); g.lineTo(w * 0.54, h * 0.66); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.fill();
      for (const [k, x, s] of [["xtal0", -0.03, 0.22], ["mush0", 0.15, 0.12], ["xtal1", 0.8, 0.22]]) { const m = SP[k][0], cw = w * s; g.drawImage(m, w * x, h * 1.02 - cw * m.height / m.width, cw, cw * m.height / m.width); }
      for (let k = 0; k < 8; k++) { const x = w * (0.08 + k * 0.12), y = h * (0.15 + (k % 3) * 0.1), r = 3 + (k % 2) * 2; g.drawImage(TWINK, x - r * 2, y - r * 2, r * 4, r * 4); }
    }, 2);
  }

  function setTrack(T) {
    TR = T; flies.length = 0; motes.length = 0; drips.length = 0;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    SP.mportal = M(portal(false)); SP.xportal = M(portal(true)); SP.geode = M(geodeFront()); SP.office = M(office());
    SP.jstation = M(junction()); SP.tgate = M(tGate()); SP.wheel = M(wheelHouse()); SP.wrotor = M(wheelRotor()); SP.elev = M(elevator());
    SP.pulley = M(pulley()); SP.cage = M(cage()); SP.rtrestle = M(railTrestle());
    for (let v = 0; v < 4; v++) { SP["xtal" + v] = M(xtal(v)); SP["fallx" + v] = M(fallXtal(v)); }
    for (let v = 0; v < 3; v++) { SP["pillar" + v] = M(pillar(v)); SP["rcart" + v] = M(cartArt(v, false)); SP["pcart" + v] = M(cartArt(v, true)); }
    for (let v = 0; v < 2; v++) { SP["bigx" + v] = M(bigX(v)); SP["stalag" + v] = M(stalag(v)); SP["mush" + v] = M(mush(v)); SP["rock" + v] = M(rock(v)); SP["pine" + v] = M(pine(v)); SP["isle" + v] = M(isle(v)); }
    SP.mn_spire0 = M(spire(0)); SP.mn_spire1 = M(spire(1)); SP.mn_tprop = M(timberProp()); SP.mn_tools = M(minerTools()); SP.mn_mushg0 = M(mushGrove(0)); SP.mn_mushg1 = M(mushGrove(1));
    SP.boulder = M(boulder()); SP.tuft = M(tuft()); SP.crates = M(crates()); SP.flume = M(flumeArt()); SP.lamp = M(lampPost());
    SP.tleg = M(tLeg()); SP.xsig = M(signal()); SP.dsign0 = M(depthSign(0)); SP.dsign1 = M(depthSign(1));
    SP.wsign = M(signBoard("Crystal Gem Mine", "this way to the sparkle!", 460, 340, gemDeco));
    SP.msign = M(signBoard("Mine Entrance", "lights on, lovely!", 400, 320, gemDeco));
    SP.gsign = M(signBoard("Giant Geode", "straight ahead!", 400, 320, gemDeco));
    SP.lsign = M(signBoard("Crystal Lake", "over the trestle bridge", 420, 320, gemDeco, "#4a6ab0"));
    SP.csign = M(signBoard("Crystal Junction", "the miners' station", 440, 320, gemDeco));
    SP.ssign = M(signBoard("Sparkle Cave", "watch for the shadows!", 440, 320, gemDeco));
    SP.esign = M(signBoard("Way Out", "back to the sunshine", 400, 320, gemDeco));
    SP.xwarn = M(signBoard("Mind the carts!", "they cross here", 420, 320, gemDeco, RED));
    SP.mclk = M(mineClock()); SP.mbell = M(KIT().bellArt());
    const radial = (col) => A.bake(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, col.replace("A", ".9")); gr.addColorStop(1, col.replace("A", "0")); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }, 1);
    GLOW = radial("rgba(255,214,140,A)"); GLOWV = radial("rgba(196,140,255,A)"); GLOWC = radial("rgba(110,240,232,A)"); GLOWP = radial("rgba(255,140,200,A)");
    TWINK = A.bake(32, 32, (c) => { const gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,.9)"); gr.addColorStop(0.3, "rgba(255,245,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 32, 32);
      c.beginPath(); c.moveTo(16, 1); c.quadraticCurveTo(17.5, 14.5, 31, 16); c.quadraticCurveTo(17.5, 17.5, 16, 31); c.quadraticCurveTo(14.5, 17.5, 1, 16); c.quadraticCurveTo(14.5, 14.5, 16, 1); c.closePath(); c.fillStyle = "#fff"; c.fill(); }, 1);
    LANT = M(A.bake(80, 100, (g) => lanternArt(g, 40, 2, 80, 5), 2));
    LANTC = M(A.bake(80, 100, (g) => lanternArt(g, 40, 2, 80, 5, "#ffe7a0"), 2));   // (second pass) the post lantern: a lit amber pane
    Object.assign(WORLD_W, { mportal: 12000, xportal: 12000, geode: 13000, tring: 1300, gring: 1300, office: 7800, jstation: 11000, tgate: 8000,
      wheel: 7000, elev: 4800, rtrestle: 30000, xtal0: 1000, xtal1: 1000, xtal2: 1000, xtal3: 1000, bigx0: 3200, bigx1: 3200,
      stalag0: 1300, stalag1: 1300, mush0: 620, mush1: 620, rock0: 2200, rock1: 1500, pine0: 2420, pine1: 2420, isle0: 3000, isle1: 3000,
      pillar0: 2400, pillar1: 2400, pillar2: 2400, boulder: 900, tuft: 520, crates: 1500, pcart: 1300, flume: 5200, lamp: 520, tlamp: 520,
      rail: 1300, tleg: 700, mn_tprop: 1500, mn_spire0: 2600, mn_spire1: 2600, mn_tools: 1000, mn_mushg0: 1500, mn_mushg1: 1500, xsig: 560, dsign0: 1200, dsign1: 1200, wsign: 1250, msign: 1100, gsign: 1100, lsign: 1150, csign: 1200, ssign: 1200, esign: 1100, xwarn: 1150 });
    SPR = SP;
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
