/* Trench Lights deep-sea friends, group 3: soft and shelled. The drawings only: each one's name, fact, tier, zone and size are
 * in creatures.js (LIST). Read docs/playbooks/sea-creatures.md first. Each drawing is art(K) in the house sea style
 * (Storybook naturalist, house/js/sea-kit.js): its own natural box [w, h], nose to the left, K's helpers only.
 * Soft and shelled animals get NO scales: soft dot skin, bands, spots, comb rows and the nautilus's shell stripes instead.
 * The see-through ones (glass octopus, cockatoo squid, sea angel, the siphonophore's bells, the crown jelly's dome) are
 * flat pale "glass" fills with their insides drawn on top (no transparency effects). */
(function () {
  "use strict";
  const DEEP = window.MUSEUM_DEEP; if (!DEEP) return;

  // ---- geometry only (path strings; every mark is drawn with K) ----
  const r2 = (v) => +(+v).toFixed(2);
  // an ellipse as a path, turned rot degrees
  const ell = (x, y, rx, ry, rot = 0) => { const a = rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), P = [];
    for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2, px = Math.cos(t) * rx, py = Math.sin(t) * ry; P.push([x + px * c - py * s, y + px * s + py * c]); }
    return P; };
  // a scalloped edge from the first point to the last, bulging away from c between each pair
  const scallop = (pts, c, bulge = .3) => { let d = `M${r2(pts[0][0])},${r2(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += ` Q${r2(m[0] + (m[0] - c[0]) * bulge)},${r2(m[1] + (m[1] - c[1]) * bulge)} ${r2(b[0])},${r2(b[1])}`; }
    return d; };
  // a puffy closed outline: each edge of the polygon bulges outward by amt (fur)
  const puffy = (pts, amt) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); const sg = a > 0 ? 1 : -1;
    let d = `M${r2(pts[0][0])},${r2(pts[0][1])}`;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      d += ` Q${r2(mx + sg * dy / l * amt)},${r2(my - sg * dx / l * amt)} ${r2(q[0])},${r2(q[1])}`; }
    return d + "Z"; };
  // points turned rot degrees round (ox, oy), moved by (tx, ty)
  const turn = (pts, rot, ox, oy, tx = 0, ty = 0) => { const a = rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [ox + tx + (x - ox) * c - (y - oy) * s, oy + ty + (x - ox) * s + (y - oy) * c]); };
  const dots = (K, pts, r, col, op) => pts.map(([x, y]) => K.C(x, y, r, col, op)).join("");

  // the "glass" colours of the see-through ones
  const GL = "#d3ebf1", GL2 = "#b4d9e3", GL3 = "#97c6d3", GLH = "#ecf8fa";

  // ---- the glass octopus: nearly see-through, one soft body flowing into thick curled arms; its tall eyes sit in silver
  //      rims, and the little rounded orange gland of its tummy shows through ----
  function glassoctopus(K) {
    const mini = K.mini, k = mini ? .7 : 1, Y = (p) => p.map(([x, y]) => [x, 76 + (y - 76) * k]);
    const mantle = "M55,4 C76,4 86,22 85,40 C84,56 77,67 72,77 L38,77 C33,67 26,56 25,40 C24,22 34,4 55,4Z";
    const arms = [
      [[40, 70], [35, 90], [28, 104], [25, 116], [28, 123], [33, 121]],
      [[46, 72], [43, 94], [40, 112], [40, 126], [44, 131], [47, 127]],
      [[52, 72], [51, 96], [49, 114], [48, 130]],
      [[58, 72], [60, 96], [63, 112], [65, 124], [69, 128], [71, 123]],
      [[64, 72], [68, 94], [72, 110], [75, 122]],
      [[70, 70], [75, 90], [82, 103], [85, 115], [82, 121], [78, 119]]].map(Y);
    const W = arms.map((a) => a[1]);
    let web = `M36,68 L${r2(W[0][0])},${r2(W[0][1])}`; for (let i = 1; i < W.length; i++) web += ` Q${r2((W[i][0] + W[i - 1][0]) / 2)},${r2((W[i][1] + W[i - 1][1]) / 2 - 6)} ${r2(W[i][0])},${r2(W[i][1])}`; web += " L74,68Z";
    const er = 3.4, rx = er * 1.25 * (mini ? 1.4 : 1) * 1.3, ry = rx * 1.5;
    const rim = (x, rot) => K.P(K.sm(ell(x, 60, rx, ry, rot)), "#c9d5de", 1.3 * K.m) + K.F(K.sm(ell(x - rx * .25, 60 - ry * .4, rx * .45, ry * .2, rot)), "#e6edf2");
    return `${K.unite(arms.map((a) => [K.taperD(a, mini ? 13 : 11, mini ? 5 : 3.6), GL, K.skin(0, 110, 70, 136, 5, GL2, .8)]).concat([[web, "#e2f3f6"],
        [mantle, GL, `${K.F("M20,68 C40,76 70,76 90,68 V90 H20Z", "#e2f3f6")}${K.skin(30, 80, 10, 64, 4.4, GL3, .7)}${K.L("M38,14 C33,24 33,36 36,46 M72,14 C77,24 77,36 74,46", GL2, 1.6 * K.m)}`]]))}
      ${K.L(W.map((p, i) => `M${r2(arms[i][0][0])},${r2(arms[i][0][1] + 8)} L${r2(p[0])},${r2(p[1])}`).join(" "), GL3, 1.3 * K.m)}
      ${K.P(K.sm(ell(55, 41, mini ? 5 : 3.8, mini ? 12 : 12.5)), "#f0a45c", 1.2 * K.m)}${K.L("M54,33 C53.4,37 53.4,43 53.8,47", "#f8cf98", 1.3 * K.m)}
      ${K.L("M36,14 C40,9 46,7 51,7", GLH, 2.6 * K.m)}
      ${rim(42, -10)}${rim(68, 10)}${K.eye(42, 61, er, "#9fb8c8")}${K.eye(68, 61, er, "#9fb8c8")}
      ${K.blush(31, 70, 2.8)}${K.blush(79, 70, 2.8)}${K.smile(55, 69, 4.6)}`;
  }

  // ---- the firefly squid: a little plum-red squid peppered with blue lights, and three big bright lights ON the tips of
  //      its two lowest arms. Arms, head, mantle and the rhombus fins are one joined body ----
  function fireflysquid(K) {
    const mini = K.mini, R = "#b45a72", DK = "#93445c", LT = "#d98a9a", SP = "#7a3550", FIN = "#c46a80", RIB = "#9c4a62", ARM = "#c2687e", HD = "#bd6479", BL = "#5cc6ff", BC = "#d8f6ff";
    // a slim mantle tapering to a point, its open collar a little wider than the head (the neck pinch)
    const mantle = "M44,21 C62,18 86,22 104,29 C112,32 118,34 124,36 C118,38 112,40 104,43 C86,50 62,54 44,51 C46,42 46,30 44,21Z";
    const head = "M22,31 C22,25 30,23 40,25 C44,26 47,28 48,30 L48,42 C47,44 44,46 40,47 C30,49 22,47 22,41Z";
    // the diamond fins on the end of the mantle
    const finT = "M90,28 C96,22 102,18 106,17 C113,22 119,29 124,36 C112,33 100,30 90,28Z", finB = "M90,44 C96,50 102,54 106,55 C113,50 119,43 124,36 C112,39 100,42 90,44Z";
    // eight short arms in a tidy bundle, the lowest pair longer with the three big lights on each tip
    const arms = [[[26, 30], [16, 25], [6, 22]], [[24, 33], [14, 30.5], [4, 29]], [[24, 36], [13, 36], [3, 36.5]], [[24, 39], [14, 41.5], [5, 44]],
      [[26, 42], [17, 48], [9, 53]], [[27, 44], [18, 54], [8, 64]], [[29, 45], [22, 56], [17, 68]]];
    const lights = mini ? [[58, 44], [74, 44], [90, 40], [64, 34], [82, 33]]
      : [[54, 45], [63, 46.5], [72, 46], [81, 44.5], [90, 42], [99, 39.5], [58, 38.5], [67, 39], [76, 38.5], [85, 37], [94, 35.5], [62, 31.5], [74, 31], [86, 30.5]];
    const tipL = []; [arms[5], arms[6]].forEach((a) => { const p = a[1], q = a[2]; (mini ? [[.62, .95], [1, 1.15]] : [[.46, .8], [.73, .95], [1, 1.1]]).forEach(([u, sz]) => tipL.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, sz])); });
    return `${K.unite(arms.map((a, i) => [K.taperD(a, mini ? 7.4 : 6, i > 4 ? (mini ? 4.6 : 3.8) : (mini ? 4 : 3)), ARM]).concat([[finT, FIN, K.L("M98,24 L108,19 M104,28 L115,26 M110,31 L119,32", RIB, 1.3 * K.m, .8)], [finB, FIN, K.L("M98,48 L108,53 M104,44 L115,46 M110,41 L119,40", RIB, 1.3 * K.m, .8)],
        [mantle, R, `${K.F("M30,6 H132 V30 C100,26 70,24 30,27Z", DK)}${K.F("M30,45 C60,52 100,46 132,38 V64 H30Z", LT)}${K.skin(56, 110, 24, 34, 5.5, SP, .8)}`],
        [head, HD, K.F("M10,42 C20,46 34,48 50,44 V60 H10Z", LT)]]))}
      ${K.L("M44,22 C46,30 46,42 44,50", DK, 1.6 * K.m, .9)}
      ${lights.map(([x, y]) => K.glow(x, y, mini ? 1.9 : 1.3, BL, BC)).join("")}
      ${tipL.map(([x, y, sz]) => { const r = (mini ? 2.3 : 1.9) * sz; return `<g class="dk-lit">${K.C(x, y, r * 1.8, BL, .32)}</g>${K.Co(x, y, r, BC, 1 * K.m)}`; }).join("")}
      ${K.eye(35, 34, 3, "#e6c79a")}${K.blush(40, 42, 2.4)}${K.smile(27, 41.5, 3.2)}`;
  }


  // ---- the cockatoo squid: a clear round balloon of a squid with soft bumps all over, a short thick crest of arms on top
  //      in its own glass colour, a round bottom and two small tilted fins with a gap between ----
  function cockatoosquid(K) {
    const mini = K.mini;
    const bal = K.sm([[48, 22], [70, 30], [86, 52], [88, 76], [80, 96], [64, 108], [49, 111], [34, 108], [18, 96], [10, 76], [12, 52], [26, 30]]);
    const crest = [[36, 27, 30, 13], [41, 25, 38, 9], [47, 24, 47, 8], [53, 24, 56, 9], [58, 26, 64, 13]];
    let bumps = ""; const rows = mini ? [[50, [26, 70]], [72, [18, 80]], [92, [26, 72]]] : [[46, [26, 72]], [60, [18, 80]], [74, [16, 82]], [88, [20, 78]], [100, [32, 66]]];
    rows.forEach(([y, [x0, x1]], ri) => { for (let x = x0 + (ri % 2 ? 5 : 0); x <= x1; x += mini ? 13 : 10) bumps += K.C(x, y + Math.sin(x) * 1.5, mini ? 2.4 : 1.9, GL2) + K.C(x - .5, y + Math.sin(x) * 1.5 - .6, mini ? 1.1 : .8, GLH); });
    const finL = "M45,106 C38,107 31,112 30,119 C37,120 43,116 47,110Z", finR = "M53,106 C60,107 67,112 68,119 C61,120 55,116 51,110Z";
    return `${K.unite(crest.map(([bx, by, tx, ty]) => [K.taperD([[bx, by + 6], [bx + (tx - bx) * .3, by - 4], [tx, ty]], mini ? 10 : 8.6, mini ? 7 : 5.8), GL, K.F(`M0,0 H96 V14 H0Z`, GL2)]).concat([[finL, GL2], [finR, GL2],
        [bal, GL, `${K.F("M0,100 C30,106 70,106 100,98 V120 H0Z", GL2)}${K.F("M20,30 C34,44 62,44 76,30 V20 H20Z", "#c6e3ec")}${bumps}${dots(K, [[28, 64], [70, 62], [22, 82], [76, 82], [62, 98], [36, 98], [48, 56], [34, 50], [64, 50]], mini ? 2.8 : 2.3, "#e994a6")}`]]))}
      ${K.P(K.sm(ell(48, 80, mini ? 6 : 5, mini ? 8 : 7)), "#e07a58", 1.4 * K.m)}${K.C(46.5, 77, 1.4, "#f4ae8c")}${K.Co(58, 82, mini ? 3.4 : 2.8, "#7f6a8e", 1.2 * K.m)}
      ${K.L("M20,56 C22,48 26,42 30,38", GLH, 2.6 * K.m)}
      ${K.eye(36, 33, 3.9, "#a9c6d3")}${K.eye(60, 33, 3.9, "#a9c6d3")}${K.blush(28, 43, 2.6)}${K.blush(68, 43, 2.6)}${K.smile(48, 41, 4)}`;
  }

  // ---- the piglet squid: round and pink with freckles, a tuft of arms like a hairdo, and its little piggy snout (the
  //      siphon). Tuft, body and tail fins are one joined body ----
  function pigletsquid(K) {
    const mini = K.mini, PK = "#f6b4c0", DK = "#e2879a", LT = "#fbd0d7", SP = "#cc6680", ARM = "#f6b6c2";
    const B = "M50,26 C74,26 88,43 88,63 C88,85 72,100 50,100 C28,100 12,85 12,63 C12,43 26,26 50,26Z";
    const tuft = [[40, 30, 24, 12, -1], [44, 28, 34, 6, -1], [48, 27, 44, 3, -1], [52, 27, 56, 3, 1], [56, 28, 66, 6, 1], [60, 30, 76, 12, 1]];
    const arm = ([bx, by, tx, ty, s]) => K.taperD([[bx, by + 6], [bx + s * 1, by - 8], [tx - s * 3, ty + 5], [tx, ty], [tx + s * 4, ty + 1], [tx + s * 4, ty + 4]], mini ? 8 : 6.4, mini ? 4.4 : 3.2);
    const freck = mini ? [[26, 76], [74, 76], [36, 88], [64, 88]] : [[24, 72], [30, 82], [40, 90], [60, 90], [70, 82], [76, 72], [22, 60], [78, 60], [34, 36], [66, 36], [50, 92]];
    return `${K.unite(tuft.map((t) => [arm(t), ARM]).concat([["M50,94 C41,96 34,101 37,107 C41,110 47,106 50,101 C53,106 59,110 63,107 C66,101 59,96 50,94Z", DK],
        [B, PK, `${K.F("M0,80 C26,94 74,94 100,80 V110 H0Z", LT)}${K.F("M30,30 C40,26 60,26 70,30 C64,36 58,38 50,38 C42,38 36,36 30,30Z", "#facbd3")}${K.F("M50,72 C57,76 58,86 50,94 C42,86 43,76 50,72Z", "#eea3b3")}${K.skin(18, 82, 40, 96, 5, "#ec9aac", .8)}${dots(K, freck, mini ? 2 : 1.6, SP, .9)}`]]))}
      ${K.eye(36, 47, 4.4, "#c9928a")}${K.eye(64, 47, 4.4, "#c9928a")}
      ${K.P("M50,54 C57,54 61,58 61,62 C61,67 56,69 50,69 C44,69 39,67 39,62 C39,58 43,54 50,54Z", "#ec98aa", 1.8 * K.m)}${K.C(46, 61.5, mini ? 2 : 1.7, "#b55470")}${K.C(54, 61.5, mini ? 2 : 1.7, "#b55470")}
      ${K.blush(24, 61, mini ? 4.4 : 3.8)}${K.blush(76, 61, mini ? 4.4 : 3.8)}${K.smile(50, 75, 7)}`;
  }

  // ---- the bigfin squid: a salmon mantle with two wide wing fins from its sides, and long arms that leave it in ONE
  //      bundle, bend softly at the elbow and trail far below ----
  function bigfinsquid(K, len) {
    const mini = K.mini, OR = "#ea9479", DK = "#d07860", LT = "#f6bfa6", FIN = "#f0a68a", ARM = "#f8dccd", RIB = "#d98468";
    const mantle = "M62,1 C70,1 76,18 76,42 C76,62 74,76 72,82 L52,82 C50,76 48,62 48,42 C48,18 54,1 62,1Z";
    const finL = "M54,14 C42,6 24,2 14,6 C8,10 10,22 20,30 C30,38 42,42 50,44Z", finR = "M70,14 C82,6 100,2 110,6 C116,10 114,22 104,30 C94,38 82,42 74,44Z";
    const head = "M50,76 C46,88 52,98 62,100 C72,98 78,88 74,76Z";
    const big = len > 150, ey = 104 + (len - 100) * .06, xs = mini ? [30, 46, 62, 78, 94] : [22, 36, 50, 62, 74, 88, 102];
    const arms = xs.map((ex, i) => { const N = xs.length, bx = 55 + i * 14 / (N - 1), ty = len - [10, 2, 8, 0, 4, 9, 1, 7][i] * (big ? 1 : .6), pts = [[bx, 92], [bx + (ex - bx) * .62, ey - 5], [ex, ey], [ex, ey + 10]];
      for (let y = ey + 24; y < ty; y += 14) pts.push([ex + (ex - 62) * .04 * (y - ey) / 12 + Math.sin(y / 18 + i) * (big ? 2.4 : 1.6), y]);
      pts.push([ex + (ex - 62) * .04 * (ty - ey) / 12, ty]);
      return [K.taperD(pts, mini ? 8.4 : 7.2, mini ? 3.6 : 2.6), ARM]; });
    const finIn = (s) => `${K.F(s < 0 ? "M0,26 C20,40 40,44 60,44 V50 H0Z" : "M124,26 C104,40 84,44 64,44 V50 H124Z", LT)}${K.L(s < 0 ? "M20,14 C30,22 40,28 50,32 M18,22 C28,30 38,34 48,38" : "M104,14 C94,22 84,28 74,32 M106,22 C96,30 86,34 76,38", RIB, 1.3 * K.m, .7)}`;
    return `${K.unite(arms.concat([[finL, FIN, finIn(-1)], [finR, FIN, finIn(1)],
        [mantle, OR, `${K.F("M40,0 H70 C66,20 66,50 70,90 H40Z", DK)}${K.skin(50, 74, 8, 74, 5, "#f4b39c", .9)}`],
        [head, OR, K.F("M40,90 C52,96 72,96 84,90 V104 H40Z", LT)]]))}
      ${K.eye(55, 85, 2.8, "#e6c49a")}${K.eye(69, 85, 2.8, "#e6c49a")}${K.blush(51, 93.5, 2.4)}${K.blush(73, 93.5, 2.4)}${K.smile(62, 93, 4)}`;
  }

  // ---- the atolla jellyfish: a low flat deep-red disc with a groove ring, a crown of lappets round its rim, a ring of blue
  //      lights, short tentacles and its one long trailing tentacle ----
  function atolla(K) {
    const mini = K.mini, RD = "#c13f4e", DK = "#a33242", RM = "#c94755", TN = "#f2b9b4", BL = "#64ccff";
    const lap = []; for (let i = 0; i <= 12; i++) lap.push([116 - i * 9, i % 2 ? 62 : 56]);
    let rim = ""; for (let i = 1; i < lap.length; i++) { const a = lap[i - 1], b = lap[i]; rim += ` Q${r2((a[0] + b[0]) / 2)},${r2(Math.max(a[1], b[1]) + (i % 2 ? 1 : -1))} ${b[0]},${b[1]}`; }
    const bell = `M8,56 C10,49 22,46 34,45 C34,30 46,24 62,24 C78,24 90,30 90,45 C102,46 114,49 116,56${rim}Z`;
    const ten = mini ? [18, 40, 62, 84] : [16, 28, 41, 53, 66, 79, 91];
    const LEN = [26, 16, 30, 20, 34, 18, 24], tents = ten.map((x, i) => { const l = (mini ? .7 : 1) * LEN[i % LEN.length]; return K.taper([[x, 58], [x + 2, 58 + l * .35], [x - 1.4, 58 + l * .7], [x + 1, 58 + l]], mini ? 3.4 : 2.4, mini ? 2 : 1.2, "#f8d6d2", 1.1 * K.m); }).join("");
    const longT = K.taper([[104, 58], [110, 70], [104, 82], [110, 91], [118, 95]], mini ? 6.4 : 5, mini ? 3.4 : 2.2, TN);
    return `${longT}${tents}
      ${K.body(bell, RM, `${K.F("M20,0 H104 V45 H20Z", RD)}${K.F("M34,0 C40,34 84,34 90,0Z", DK)}${K.L("M20,50 L14,57 M34,48 L30,59 M48,48 L46,59 M62,48 V59 M76,48 L78,59 M90,48 L94,59 M104,50 L110,57", "#de7a7c", 1.5 * K.m)}${K.skin(40, 84, 30, 42, 4.4, "#d56070", .8)}`)}
      ${K.L("M34,45 C48,49.5 76,49.5 90,45", "#7e2434", 2.6 * K.m)}
      ${[[22, 50.5], [37, 48.4], [52, 48], [72, 48], [87, 48.4], [102, 50.5]].map(([x, y]) => K.glow(x, y, mini ? 2.1 : 1.6, BL, "#d8f6ff")).join("")}
      ${K.eye(53, 36, 2.6, "#f2c0b0")}${K.eye(71, 36, 2.6, "#f2c0b0")}${K.blush(45, 41, 2.4)}${K.blush(79, 41, 2.4)}${K.smile(62, 41, 4.4)}`;
  }

  // ---- the crown jellyfish: a tall pointed bell in ONE unbroken outline, clear on top with its deep red middle showing,
  //      a groove round it like a crown, and soft tentacles below ----
  function crownjelly(K) {
    const mini = K.mini, GLP = "#f5d3da", IN = "#a33a62", RD = "#c64a6c", DK = "#a73a5a", TN = "#cf6585";
    const lp = []; for (let i = 0; i <= 8; i++) lp.push([82 - i * 8, i % 2 ? 92 : 86]);
    let edge = ""; for (let i = 1; i < lp.length; i++) edge += ` Q${r2((lp[i - 1][0] + lp[i][0]) / 2)},${i % 2 ? 94 : 92} ${lp[i][0]},${lp[i][1]}`;
    const bell = `M23,58 C27,26 39,5 50,5 C61,5 73,26 77,58 C81,66 83,76 82,86${edge}C17,76 19,66 23,58Z`;
    const T = mini ? 104 : 128;
    const down = (x0, dx, ty) => K.taper([[x0, 86], [x0 + dx, (86 + ty) / 2 - 6], [x0 - dx * .6, ty - 14], [x0 + dx * .5, ty]], mini ? 6 : 4.6, mini ? 3 : 1.8, TN);
    return `${down(22, -8, T - 16)}${down(78, 8, T - 16)}${down(34, -5, T - 4)}${down(66, 5, T - 4)}${down(50, 3, T)}
      ${K.body(bell, RD, `${K.F("M0,0 H100 V58 C80,61 20,61 0,58Z", GLP)}${K.F("M50,20 C57,29 63,44 65,64 L35,64 C37,44 43,29 50,20Z", IN)}${K.L("M47,28 C44,36 42,46 41,56", "#c86a8a", 1.5 * K.m)}${K.skin(26, 76, 10, 54, 4.6, "#e6b4c0", .9)}${K.F("M10,80 C30,86 70,86 92,80 V100 H10Z", DK)}${K.bands(["M30,84 L28,92", "M42,86 L41,94", "M58,86 L59,94", "M70,84 L72,92"], "#b04466", 1.3, .7)}`)}
      ${K.L("M38,20 C42,13 46,10 50,9", K.CREAM, 2.4 * K.m, .9)}
      ${K.L("M23,58 C38,61.5 62,61.5 77,58", "#8a2c4a", 2.4 * K.m)}
      ${K.eye(41, 71, 2.8, "#f2c4cf")}${K.eye(59, 71, 2.8, "#f2c4cf")}${K.blush(32, 78, 2.8)}${K.blush(68, 78, 2.8)}${K.smile(50, 78, 4.6)}`;
  }

  // ---- the siphonophore: a whole team on one thick curving stem: an orange float with a face, a bunch of clear swimming
  //      bells following the curve, then four or five big members hung along it (a leafy bract with a light, a red-orange
  //      feeder and a beaded fishing line each). A loose S on the card, a C in the bubble: the same animal ----
  function siphonophore(K) {
    const mini = K.mini, ST = "#ec8656", FD = "#e8664e", TN = "#f6aebc", BD = "#f58aa0", S = mini ? 1.3 : 1.55;
    const at = mini ? (u) => { const a = Math.PI * (1.05 + 1.4 * u); return [62 + 38 * Math.cos(a), 62 + 34 * Math.sin(a)]; }
      : (u) => [36 + u * 250, 70 + 38 * Math.sin(Math.PI * (2 * u - .15))];
    const tan = (u) => { const a = at(Math.max(0, u - .01)), b = at(Math.min(1, u + .01)); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; };
    const sp = []; for (let u = 0; u <= 1.001; u += mini ? .05 : .04) sp.push(at(u));
    const bellU = mini ? [.11, .19, .27] : [.075, .125, .175, .225], us = mini ? [.46, .7, .94] : [.3, .45, .6, .76, .92], tl = mini ? .5 : 1;
    // the swimming bells: neat clear bells set alternately either side of the stem, each opening towards the tail
    const bell = (u, side) => { const [x, y] = at(u), a = tan(u), pl = (pts) => turn(pts.map(([px, py]) => [x + px * S, y + (py + side * 4.6) * S]), a, x, y);
      const cup = pl([[-7.4, 0], [-5.6, -5], [0, -6.8], [5.4, -5.2], [7.6, -2.4], [6.6, 0], [7.6, 2.4], [5.4, 5.2], [0, 6.8], [-5.6, 5]]);
      const inn = pl([[6.6, -3], [2.6, -2.8], [.6, 0], [2.6, 2.8], [6.6, 3]]), dot = pl([[-2.4, 0]])[0];
      return K.P(K.sm(cup), GL, 1.4 * K.m) + K.L(K.sm(inn, false), GL3, 1.3 * K.m) + K.C(dot[0], dot[1], .9 * S, "#f6c49a"); };
    const bells = bellU.map((u, i) => bell(u, i % 2 ? 1 : -1)).join("");
    let cor = "";
    us.forEach((u, i) => { const [x, yy] = at(u), k = (mini ? 1.25 : 1.3) - .3 * i / (us.length - 1), t = k * tl, kb = k * (mini ? 1.2 : 1.35);
      cor += K.taper([[x + 2, yy + 4], [x + 7 * t, yy + 16 * t], [x - 2 * t, yy + 30 * t], [x + 3 * t, yy + 44 * t]], mini ? 4 : 3.2, mini ? 2.6 : 1.8, TN, 1.3 * K.m)
        + [[x + 5.4 * t, yy + 16 * t], [x + .6 * t, yy + 29 * t], [x + 3 * t, yy + 43 * t]].map(([bx, by]) => K.Co(bx, by, 2.3 * k * (mini ? 1.1 : 1), BD, 1.2 * K.m)).join("");
      cor += K.P(`M${r2(x)},${r2(yy - 1)} C${r2(x - 11 * kb)},${r2(yy - 4 * kb)} ${r2(x - 9 * kb)},${r2(yy - 17 * kb)} ${r2(x - 1 * kb)},${r2(yy - 17 * kb)} C${r2(x + 7 * kb)},${r2(yy - 17 * kb)} ${r2(x + 8 * kb)},${r2(yy - 6 * kb)} ${r2(x)},${r2(yy - 1)}Z`, GL, 1.5 * K.m) + K.glow(x - 1.4 * kb, yy - 10 * kb, 1.5 * kb, "#8fe6ff", "#e2fbff");
      cor += K.P(`M${r2(x - 4 * kb)},${r2(yy + 1)} C${r2(x - 5 * kb)},${r2(yy + 11 * kb)} ${r2(x + 5 * kb)},${r2(yy + 11 * kb)} ${r2(x + 4 * kb)},${r2(yy + 1)}Z`, FD, 1.5 * K.m); });
    const [fx, fy] = at(0), FS = S * 1.3, fl = (pts) => pts.map(([px, py]) => [fx + px * FS, fy + py * FS]);
    const float = `${K.body(K.sm(fl([[-14, 0], [-11, -9], [0, -13], [9, -10.5], [13, 0], [9, 9], [0, 12], [-10, 9]])), "#f29a62", K.F(K.sm(fl([[-11, -4], [-6, -11], [1, -12], [-5, -8], [-8, -1]])), "#f8c08e"))}
      ${K.eye(fx - 4 * FS, fy - 1.5 * FS, 3, "#f6d2a0")}${K.blush(fx + 3 * FS, fy + 5 * FS, 3)}${K.smile(fx - 8.6 * FS, fy + 5 * FS, 4.4)}`;
    return `${K.taper(sp, mini ? 9 : 8, mini ? 6.4 : 5.4, ST)}${cor}${bells}${float}`;
  }

  // ---- the sea angel: a little see-through sea snail with no shell, two single rounded paddle wings (no veins) and an
  //      orange tummy. Head, wings and body are one joined body ----
  function seaangel(K) {
    const mini = K.mini, ORG = "#f0844a", ORL = "#f6ad7a", W = "#cfe7f0";
    const B = K.sm([[44, 7], [57, 10], [62, 22], [57, 37], [61, 56], [58, 78], [51, 96], [44, 108], [37, 96], [30, 78], [27, 56], [31, 37], [26, 22], [31, 10]]);
    const wing = (s) => { const x = 44 + s * 10; return `M${x},38 C${x + s * 9},37 ${x + s * 17},39 ${x + s * 22},44 C${x + s * 26},49 ${x + s * 23},57 ${x + s * 16},57 C${x + s * 10},57 ${x + s * 4},54 ${x},51Z`; };
    return `${K.unite([[wing(-1), W], [wing(1), W], ["M35,13 C33,5 36,3 39,6 C39.5,8 39,11 38.5,13Z", ORL], ["M53,13 C55,5 52,3 49,6 C48.5,8 49,11 49.5,13Z", ORL],
        [B, GL, `${K.F("M0,76 C30,86 60,86 90,76 V112 H0Z", GL2)}${K.F("M28,0 H60 V10 C54,14 34,14 28,10Z", ORL)}${K.skin(28, 62, 36, 104, 4.4, GL3, .7)}${K.L("M36,40 C40,44 48,44 52,40", GL3, 1.5 * K.m)}`]])}
      ${K.P(K.sm([[44, 50], [53, 55], [55, 68], [50, 80], [44, 86], [38, 80], [33, 68], [35, 55]]), ORG, 1.6 * K.m)}${K.L("M41,56 C38,62 38,70 40,76", "#f9c49a", 1.6 * K.m)}
      ${K.L("M32,26 C33,18 37,13 41,12", GLH, 2.4 * K.m)}
      ${K.eye(38.5, 24.5, 2.5, "#a9c6d3")}${K.eye(49.5, 24.5, 2.5, "#a9c6d3")}${K.blush(33, 31.5, 2.4)}${K.blush(55, 31.5, 2.4)}${K.smile(44, 31, 4)}`;
  }

  // ---- the sea pig: a plump pink sea cucumber on soft round nub feet, soft flaps standing up on its back, little feeding
  //      tentacles round its mouth ----
  function seapig(K) {
    const mini = K.mini, PK = "#f3b0bd", DK = "#e3919f", LT = "#fbd5dc", LEG = "#f8c8d1", LB = "#eaaab7";
    const B = "M14,50 C12,34 26,25 50,25 C76,25 104,29 112,44 C118,56 110,67 92,68 L34,68 C20,68 14,60 14,50Z";
    const foot = (x, fill, h = 0) => K.P(K.sm(ell(x, 70 - h, 6.2, 7)), fill, K.FW);
    const bump = ([x, yy]) => `M${x - 5},${yy + 4} C${x - 4},${yy - 5} ${x + 4},${yy - 5} ${x + 5},${yy + 4}Z`;
    return `${[38, 57, 76, 93].map((x) => foot(x, LB, 2)).join("")}${[27, 47, 66, 85, 101].map((x) => foot(x, LEG)).join("")}
      ${K.unite([[K.taperD([[42, 34], [40, 20], [35, mini ? 11 : 8]], mini ? 10 : 8.4, mini ? 6 : 4.8), PK], [K.taperD([[30, 36], [25, 22], [17, mini ? 14 : 11]], mini ? 10 : 8.4, mini ? 6 : 4.8), PK], [K.taperD([[56, 32], [56, 20], [54, 15]], mini ? 8.4 : 7, mini ? 5 : 4), PK],
        [bump([72, 25]), PK], [bump([86, 27]), PK], [bump([99, 32]), PK],
        [B, PK, `${K.F("M0,58 C40,64 80,64 120,54 V80 H0Z", DK)}${K.F("M36,30 C56,26 86,28 104,38 C86,36 60,34 36,36Z", LT)}${K.F("M48,44 C62,40 86,42 96,50 C84,52 60,52 48,48Z", "#eda1b1")}${K.skin(30, 110, 30, 62, 5, "#e893a4", .9)}${dots(K, [[60, 54], [76, 56], [90, 44], [70, 38]], mini ? 2.2 : 1.6, "#e08597")}`]])}
      ${[[10, 58], [14, 63], [20, 66]].map(([x, yy]) => K.Co(x, yy, mini ? 3 : 2.6, LT, 1.3 * K.m)).join("")}
      ${K.eye(25, 42, 3, "#c98692")}${K.blush(33, 51, 3.2)}${K.smile(19.5, 51, 4)}`;
  }

  // ---- the chambered nautilus: a coiled cream shell banded with rusty flame stripes; its hooded head and soft tentacles
  //      are one joined body peeping out of the shell ----
  function nautilus(K) {
    const mini = K.mini, SH = "#f6e9d4", ST = "#c8693e", STL = "#dd8b5c", HD = "#b06d47", HDL = "#d6996c", BD = "#efc7a8", TN = "#f2d6bd";
    const cx = 76, cy = 52, R = 44;
    const shell = `M40,22 C52,11 63,8 ${cx},8 C100,8 ${cx + R},28 ${cx + R},${cy} C${cx + R},76 100,96 ${cx},96 C60,96 47,90 39,80 C47,70 50,60 50,51 C50,40 47,30 40,22Z`;
    // the flame stripes: from near the middle out to the rim over the top and back of the shell, curving a little
    let stripes = ""; const nS = mini ? 7 : 11;
    for (let i = 0; i < nS; i++) { const a0 = (205 + i * 190 / (nS - 1)) * Math.PI / 180, pts = [];
      for (let j = 0; j <= 4; j++) { const r = R * (.3 + .82 * j / 4), a = a0 + .3 * j / 4 + Math.sin(j * 1.7) * .03; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      stripes += K.F(K.taperD(pts, mini ? 3 : 2.2, mini ? 10 : 7.4), i % 2 ? STL : ST); }
    const tents = (mini ? [[26, 48, 4, 44], [24, 54, 3, 56], [26, 60, 6, 66]] : [[26, 46, 4, 38], [24, 50, 2, 47], [24, 54, 2, 56], [25, 58, 3, 64], [27, 62, 8, 72], [30, 64, 14, 78]])
      .map(([bx, by, tx, ty]) => [K.taperD([[bx + 4, by], [(bx + tx) / 2, (by + ty) / 2 - 2], [tx, ty]], mini ? 6 : 4.6, mini ? 3.6 : 2.6), TN]);
    const bodyD = "M20,42 C22,62 30,76 40,82 C48,72 52,60 50,46 C42,44 30,42 20,42Z", hood = "M16,30 C20,18 34,13 44,19 C52,26 53,40 49,50 C40,48 28,46 18,44 C14,40 14,34 16,30Z";
    return `${K.body(shell, SH, `${stripes}${K.F("M44,64 C60,82 92,92 124,86 V100 H40Z", SH)}${K.bands([`M${cx - R + 6},${cy + 30} C${cx - 10},${cy + 44} ${cx + 30},${cy + 40} ${cx + R - 4},${cy + 14}`], "#e6d2b2", 1.6, .8)}`)}
      ${K.L("M42,26 C56,18 80,22 88,40 C96,58 84,72 70,66 C62,62 64,50 74,50", K.INK, 1.8 * K.m)}${K.Co(74, 52, mini ? 4.8 : 4.2, "#e8d2b4", 1.5 * K.m)}${K.C(73, 51, 1.3, K.CREAM)}
      ${K.unite(tents.concat([[bodyD, BD, K.F("M14,64 C26,72 38,74 54,70 V90 H14Z", "#e6b292")], [hood, HD, `${dots(K, [[26, 24], [36, 21], [42, 30], [30, 33], [44, 40]], mini ? 2.4 : 2, HDL)}${K.skin(18, 50, 18, 44, 4.6, "#c78457", .8)}`]]))}
      ${K.L("M18,44 C28,46 40,48 49,50", "#9a5a3a", 1.6 * K.m)}
      ${K.eye(30, 55, 3.2, "#e3c79a")}${K.blush(38, 63, 3.2)}${K.smile(24, 63.5, 4)}`;
  }

  // ---- the yeti crab: a warm cream squat lobster low to the ground: a flat banded shell, a short pointed rostrum, a tail
  //      fan peeking out behind, three short bent legs, and big pale-gold fur-cloud arms from the lower front (it farms
  //      snacks in the fur) ending in pink mitten pincers ----
  function yeticrab(K) {
    const mini = K.mini, SH = "#efe3c8", SHD = "#dccaa6", SHL = "#f8efdb", FZ = "#f3e7cb", FZD = "#e2d3b0", CL = "#f2a7a0", CLD = "#e58a86";
    // a broad flat oval shell, a short pointed rostrum, the tail tucked under with its fan just peeking out behind
    const shell = "M50,46 C50,35 64,29 82,29 C102,29 114,37 114,47 C114,56 104,62 84,62 C64,62 50,57 50,46Z";
    const ros = "M53,41 C49,42 46,43 43,44.5 C46,46 49,47 53,48Z";
    const tail = "M106,52 C114,52 120,56 121,61 C118,63 113,64 109,62 C106,60 104,56 106,52Z";
    // a long fuzzy arm from the front shoulder: one elbow, its outline a soft even scallop of fur
    const fur = (pts, w0, w1) => { const T = [], B = [], M = mini ? 2 : 3;
      for (let s = 0; s < pts.length - 1; s++) { const [x0, y0] = pts[s], [x1, y1] = pts[s + 1], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
        for (let i = s ? 1 : 0; i <= M; i++) { const u = i / M, g = (s + u) / (pts.length - 1), ww = (w0 + (w1 - w0) * g) / 2, cx = x0 + dx * u, cy = y0 + dy * u; T.push([cx + nx * ww, cy + ny * ww]); B.push([cx - nx * ww, cy - ny * ww]); } }
      return puffy(T.concat(B.reverse()), mini ? 4.2 : 3.2); };
    // small pink pincers at the wrist, pointing forward
    const claw = (x, y, a, fill) => { const up = turn([[x + 2, y - 1.5], [x - 4, y - 5.5], [x - 11, y - 4], [x - 12, y - 1.6], [x - 5, y - .6]], a, x, y), lo = turn([[x + 2, y + 1.5], [x - 4, y + 5], [x - 10, y + 3.6], [x - 11, y + 1.4], [x - 5, y + .6]], a, x, y);
      return K.P(K.sm(up), fill) + K.P(K.sm(lo), fill); };
    const leg = (pts) => K.taper(pts, mini ? 12 : 10.5, mini ? 10 : 8.6, SH);
    const farU = [[66, 37], [59, 32], [51, 27]], far = [[51, 27], [25, 22]], nearU = [[62, 56], [54, 61], [47, 67]], near = [[47, 67], [18, 63]];
    const upper = (pts, fill) => K.taper(pts, mini ? 9 : 7.4, mini ? 8 : 6.6, fill);
    return `${K.P(tail, SHD)}${upper(farU, SHD)}${claw(25, 22, -8, CLD)}${K.P(fur(far, mini ? 16 : 14, mini ? 13 : 11), FZD)}${upper(nearU, SH)}
      ${leg([[96, 58], [101, 63], [102, 70]])}
      ${K.unite([[ros, SH], [shell, SH, `${K.F("M40,52 C60,62 100,62 120,50 V70 H40Z", SHD)}${K.F("M64,34 C74,30 94,30 106,37 C94,36 76,36 64,39Z", SHL)}${K.bands(["M74,30 C71,40 72,52 76,62", "M90,29.5 C88,40 89,52 92,62"], SHD, 1.8, .8)}${K.skin(58, 112, 36, 58, 5, "#e2d0ac", .9)}`]])}
      ${leg([[70, 59], [67, 65], [68, 71]])}${leg([[84, 60], [84, 66], [86, 72]])}
      ${claw(18, 63, 6, CL)}${K.P(fur(near, mini ? 19 : 17, mini ? 15 : 13), FZ)}
      ${K.eye(58, 39, 2.7, "#e2c48a")}${K.blush(63, 47, 2.6)}${K.smile(53, 48, 3.2)}`;
  }


  // ---- the giant tube worm: tall cream tubes swaying up from one warm vent rock, each topped with a tall bright red
  //      feathery plume standing upright on its tube ----
  function tubeworm(K, H) {
    const mini = K.mini, TB = "#efe4cf", TBD = "#d6c6a8", RD = "#e2464f", RDD = "#b52f3e", RDL = "#f27c78", RK = "#8f8079", RKD = "#776963";
    const base = H - 16, big = H > 130;
    const tube = (x0, x1, top, w, sway) => { const c = (u) => x0 + (x1 - x0) * u * u + sway * Math.sin(u * Math.PI * 2), y = (u) => base + 4 - (base + 4 - top) * u;
      const L = [], R = []; for (let u = 0; u <= 1.001; u += .1) { L.push([c(u) - w / 2, y(u)]); R.push([c(u) + w / 2, y(u)]); }
      const d = K.sm(L, false) + ` L${r2(R[R.length - 1][0])},${top} ` + K.sm(R.reverse(), false).replace(/^M[^C]+/, "") + "Z";
      const rings = []; for (let u = .08; u < .96; u += mini ? .14 : .08) { const cx = c(u), yy = y(u); rings.push(`M${r2(cx - w / 2 + 1)},${r2(yy)} Q${r2(cx)},${r2(yy + 2.4)} ${r2(cx + w / 2 - 1)},${r2(yy)}`); }
      const ang = Math.atan2(c(1) - c(.92), y(.92) - y(1)) * 180 / Math.PI;
      return { ang, x: c(1), top, at: c, svg: K.body(d, TB, K.bands(rings, TBD, 1.4, .9)) + K.P(K.sm(ell(c(1), top, w / 2 + 1, 2.6, ang)), TBD, 1.5 * K.m) }; };
    // a plume: tall and upright, a little wider than its tube, its edge a soft feathery fringe
    const plume = (x, top, w, ht, ang) => { const pts = [], nP = mini ? 7 : 11; for (let i = 0; i < nP; i++) { const a = Math.PI + i * Math.PI / (nP - 1); pts.push([x + Math.cos(a) * w * .5, top - 1 + Math.sin(a) * ht]); }
      const P2 = turn(pts, ang, x, top), cc = turn([[x, top - ht * .45]], ang, x, top)[0], lo = turn([[x + w * .5, top + 2], [x - w * .5, top + 2]], ang, x, top);
      const d = scallop(P2, cc, .35) + ` C${r2(lo[0][0])},${r2(lo[0][1])} ${r2(lo[1][0])},${r2(lo[1][1])} ${r2(P2[0][0])},${r2(P2[0][1])}Z`;
      let fil = ""; for (let i = 2; i < nP - 2; i++) { const e = P2[i]; fil += `M${r2(x)},${top} Q${r2((x + e[0]) / 2)},${r2((top + e[1]) / 2 + 2)} ${r2(x + (e[0] - x) * .84)},${r2(top + (e[1] - top) * .84)} `; }
      const dk = turn([[x - w, top - ht * .2], [x + w, top - ht * .2], [x + w, top + 4], [x - w, top + 4]], ang, x, top);
      return K.body(d, RD, `${K.F(`M${dk.map((p) => `${r2(p[0])},${r2(p[1])}`).join(" L")}Z`, RDD)}${K.L(fil, RDL, 1.5 * K.m)}`); };
    const rock = `M2,${H} C4,${base - 4} 18,${base - 10} 32,${base - 6} C42,${base - 14} 62,${base - 14} 72,${base - 6} C84,${base - 10} 98,${base - 2} 98,${H}Z`;
    const ft = base - (big ? 100 : 70);
    const tb = [tube(42, 20, base - (big ? 80 : 56), 13, 2), tube(58, 82, base - (big ? 66 : 46), 13, -2), tube(50, 50, ft, 22, big ? 3.5 : 2.5)];
    const ph = [[19, big ? 26 : 21], [19, big ? 26 : 21], [29, big ? 34 : 28]];
    const fx = tb[2].at(1 - 16 / (base + 4 - ft));
    return `${tb.map((t, i) => t.svg + plume(t.x, t.top, ph[i][0], ph[i][1], t.ang)).join("")}
      ${K.body(rock, RK, `${K.F(`M0,${base + 4} C30,${base} 70,${base} 100,${base + 4} V${H + 4} H0Z`, RKD)}${dots(K, [[20, base + 2], [80, base + 1], [44, base + 8]], 2, "#a39590")}`)}
      ${K.eye(fx - 5.6, ft + 15, 2.2, "#e6c49a")}${K.eye(fx + 5.6, ft + 15, 2.2, "#e6c49a")}${K.blush(fx - 7.4, ft + 22.5, 2.2)}${K.blush(fx + 7.4, ft + 22.5, 2.2)}${K.smile(fx, ft + 22, 3.6)}`;
  }

  DEEP.add({
    glassoctopus: { box: [110, 136], art: (K) => glassoctopus(K), mini: { box: [110, 118], art: (K) => glassoctopus(K) } },
    fireflysquid: { box: [132, 72], art: (K) => fireflysquid(K) },
    cockatoosquid: { box: [96, 122], art: (K) => cockatoosquid(K) },
    pigletsquid: { box: [100, 112], art: (K) => pigletsquid(K) },
    bigfinsquid: { box: [124, 214], art: (K) => bigfinsquid(K, 210), mini: { box: [124, 146], art: (K) => bigfinsquid(K, 142) } },
    atolla: { box: [124, 100], art: (K) => atolla(K) },
    crownjelly: { box: [100, 132], art: (K) => crownjelly(K), mini: { box: [100, 108], art: (K) => crownjelly(K) } },
    siphonophore: { box: [290, 172], art: (K) => siphonophore(K), mini: { box: [122, 120], art: (K) => siphonophore(K) } },
    seaangel: { box: [90, 112], art: (K) => seaangel(K) },
    seapig: { box: [124, 84], art: (K) => seapig(K) },
    nautilus: { box: [124, 104], art: (K) => nautilus(K) },
    yeticrab: { box: [126, 84], art: (K) => yeticrab(K) },
    tubeworm: { box: [100, 148], art: (K) => tubeworm(K, 148), mini: { box: [100, 112], art: (K) => tubeworm(K, 112) } },
  });
})();
