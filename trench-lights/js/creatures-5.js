/* Trench Lights sea friends, group 5: the Open Ocean (eight from the big blue near the surface) and ten more from the
 * deep. Unlike groups 0-3, each friend brings its own data with its drawing (`data`: name, fact, tier, zone, size), so
 * creatures.js's LIST is not edited for them. Read docs/playbooks/sea-creatures.md first. Each drawing is art(K) in the
 * house sea style (Storybook naturalist, house/js/sea-kit.js): its own natural box [w, h], nose to the left, K's helpers
 * only. Fish get calm woodblock scales (finer on the sharks); soft animals (the squids, jellies, the man o' war, the
 * sea slug, the sailor, the sea cucumber, the anemone) get their own textures instead. */
(function () {
  "use strict";
  const DEEP = window.MUSEUM_DEEP; if (!DEEP) return;

  // ---- geometry only (path strings; every mark is drawn with K) ----
  const r2 = (v) => +(+v).toFixed(2);
  const ell = (x, y, rx, ry) => `M${r2(x - rx)},${r2(y)} A${r2(rx)},${r2(ry)} 0 1 0 ${r2(x + rx)},${r2(y)} A${r2(rx)},${r2(ry)} 0 1 0 ${r2(x - rx)},${r2(y)}Z`;
  // y on a polyline at x
  const yAt = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return pts[pts.length - 1][1]; };
  // a fin along a contour (a long dorsal or anal fin): base points on the contour from x0 to x1, h(t) tall, dir -1 up, 1 down
  const alongX = (K, edge, x0, x1, n, h, dir, col, f) => { const b = [], o = [];
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = yAt(edge, x); b.push([x, y - dir * 1.6]); o.push([x + (f && f.lean ? f.lean * t : 0), y + dir * h(t)]); }
    return K.ridge(b, o, col, f); };
  // a tapered limb with rings across it (the flower hat jelly's banded tentacles)
  function ringed(K, pts, w0, w1, fill, ring, step) {
    const d = K.taperD(pts, w0, w1), poly = K.resample(K.cr(pts, 6), 60), L = K.plen(poly), N = Math.max(2, Math.round(L / step));
    let rings = ""; for (let i = 1; i < N; i++) { const k = Math.round(i / N * 60), p = poly[k], q = poly[Math.min(60, k + 1)], a = poly[Math.max(0, k - 1)], tx = q[0] - a[0], ty = q[1] - a[1], l = Math.hypot(tx, ty) || 1, w = (w0 + (w1 - w0) * i / N) * .7;
      rings += `M${K.pt([p[0] - ty / l * w, p[1] + tx / l * w])} L${K.pt([p[0] + ty / l * w, p[1] - tx / l * w])} `; }
    return K.P(d, fill, K.FW * .8) + K.clip(d, K.L(rings, ring, 1.6 * (K.mini ? 1.2 : 1), .85)) + K.outline(d, K.FW * .8);
  }
  // every fin here has perfectly smooth edges (the kit's tiny scallop read as a zigzag at this size)
  const S = (K) => Object.assign({}, K, { fin: (b1, b2, c, col, f) => K.fin(b1, b2, c, col, Object.assign({ dip: 0 }, f || {})) });
  const dots = (K, pts, r, col, op) => pts.map(([x, y, k]) => K.C(x, y, r * (k || 1), col, op)).join("");

  // =============================== THE OPEN OCEAN ===============================

  // ---- the sailfish: a long blue fish with its spear of a bill, the great spotted sail all along its back, rows of
  // pale blue spots down its sides, and a deep crescent tail ----
  function sailfish(K) {
    const BL = "#5f82bd", BK = "#34508f", SV = "#e4eaf3", SAIL = "#4c61ad", SB = "#6f86cc", SP = "#2f3f7f", RIB = "#2f3f7a", FIN = "#4f6cb0", BAND = "#7f98d2", SC = "#5070a8", HI = "#8ea8d6", DOT = "#b4e2f8";
    const back = [[44, 63], [52, 58], [62, 54], [84, 52], [112, 53], [140, 57], [164, 62], [180, 66], [190, 68]];
    const B = K.sm([[2, 69.5], [20, 67], [40, 63.4], [50, 58.6], [62, 54.4], [84, 52.2], [112, 53.2], [140, 57.2], [164, 62.2], [180, 66], [190, 68.4], [190, 74.6], [178, 76.6], [160, 80], [136, 84], [110, 86], [84, 86], [62, 83], [50, 79], [42, 75.2], [20, 71.6]]);
    const sailH = K.table([[0, 30], [.12, 48], [.3, 52], [.5, 48], [.7, 38], [.88, 22], [1, 6]]);
    const sb = [], so = []; const NS = K.mini ? 9 : 16;
    for (let i = 0; i <= NS; i++) { const t = i / NS, x = 54 + 96 * t, y = yAt(back, x); sb.push([x, y + 1.6]); so.push([x + 6 * t, y - sailH(t)]); }
    const sailD = `M${K.pt(sb[0])} ${so.map((p) => `L${K.pt(p)}`).join(" ")} L${K.pt(sb[NS])}Z`;
    let spots = ""; if (!K.mini) for (let i = 1; i < NS; i++) for (let j = 0; j < 3; j++) { const a = sb[i], b = so[i], t = .3 + j * .22 + (i % 2) * .1; if (t > .9) continue; spots += K.C(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 1.5, SP, .8); }
    else for (let i = 2; i < NS; i += 2) { const a = sb[i], b = so[i]; spots += K.C(a[0] + (b[0] - a[0]) * .5, a[1] + (b[1] - a[1]) * .5, 2.2, SP, .8); }
    let bars = ""; for (let x = 78; x <= 172; x += K.mini ? 16 : 9) for (let y = 61; y <= 78; y += K.mini ? 7 : 4.4) bars += K.C(x + (y - 61) * .12, y + (x - 78) * .06, K.mini ? 1.5 : 1.05, DOT, .95);
    const ff = { band: BAND, rib: RIB };
    return `${K.ridge(sb, so, SAIL, { band: SB, rib: RIB, every: K.mini ? 1 : 1 })}${K.clip(sailD, spots)}
      ${K.fin([186, 67.6], [186, 75.4], [[196, 58], [210, 40], [228, 22], [222, 44], [210, 64], [206, 71.5], [210, 79], [222, 99], [228, 110], [210, 102], [196, 85]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([164, 62.4], [172, 64.4], [[166, 56], [171, 53.6], [175, 58], [175, 63.6]], FIN, ff)}
      ${K.fin([156, 80.6], [166, 78], [[158, 86], [164, 88.6], [170, 85], [170, 79]], FIN, ff)}
      ${K.fin([92, 86], [114, 85.4], [[94, 92], [100, 96], [110, 94], [116, 88]], FIN, ff)}
      ${K.body(B, BL, `${K.F("M0,0 H200 V64 C160,58 110,56 60,59 C50,60 40,62 0,66Z", BK)}${K.F("M0,72 C40,74 90,78 140,74 C160,72 180,72 200,71 V112 H0Z", SV)}
        ${K.clip("M68,0 H200 V112 H68Z", K.scales(69, 190, 50, 88, 2.6, SC, HI))}${bars}${K.lateral([[68, 66], [110, 65.5], [150, 67], [186, 70.6]], "#cfe0f1")}`)}
      ${K.outline("M66,56 C71,64 71,75 66,83", 1.9 * K.m)}
      ${K.fin([70, 71], [70, 75], [[78, 70], [88, 73], [92, 77.6], [86, 80], [76, 78]], "#8fa8d8", { band: "#b9cbea", rib: RIB, open: 1 })}
      ${K.fin([72, 83], [78, 84], [[80, 89], [86, 93], [88, 91], [84, 86]], FIN, { rib: RIB, soft: 1 })}
      ${K.eye(56, 65, 3.4, "#cfe0f2")}${K.mouth("M38,72.4 Q46,75.2 54,73.6")}${K.blush(60, 75.4, 3)}`;
  }

  // ---- the flying fish: a slim blue torpedo with great clear wing fins spread wide to glide, little hind wings, and a
  // forked tail whose lower lobe is longer (it sculls the water to take off) ----
  function flyingfish(K) {
    const BL = "#5a8ccf", BK = "#2f5f9e", SV = "#e5edf6", WG = "#bfe1f4", WB = "#e2f1fa", RIB = "#5f8fbd", FIN = "#7aa6d8", BAND = "#a9c8ea", SC = "#4b79b5", HI = "#8cb2de";
    const B = K.sm([[7, 41], [13, 33], [27, 28.6], [50, 27.4], [76, 29.4], [96, 33.6], [108, 36.4], [108, 42.4], [96, 45], [74, 49], [50, 51], [28, 50.4], [14, 47]]);
    const ff = { band: BAND, rib: RIB };
    return `${K.fin([70, 48.6], [78, 47.4], [[82, 56], [94, 63], [104, 64], [100, 57], [90, 50]], WG, { band: WB, rib: RIB })}
      ${K.fin([106, 36.6], [106, 42.2], [[113, 29], [121, 20], [126, 17], [121, 29], [115, 38.5], [118, 47], [126, 61], [131, 70], [120, 63], [110, 50]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([82, 30.6], [94, 33], [[84, 25], [89, 22.6], [95, 25], [97, 31]], FIN, ff)}
      ${K.fin([84, 46.4], [94, 44.4], [[86, 51], [91, 53], [97, 50], [98, 45]], FIN, ff)}
      ${K.body(B, BL, `${K.F("M0,0 H120 V33 C90,28 50,27 0,31Z", BK)}${K.F("M0,43 C30,47 70,47 120,39 V80 H0Z", SV)}${K.F("M26,37 C56,36 84,37 108,39 L108,41 C84,39.6 56,39 26,40Z", "#9fc4ec", .6)}
        ${K.clip("M33,0 H120 V80 H33Z", K.scales(34, 108, 26, 52, 2.7, SC, HI))}${K.lateral([[34, 42], [64, 42.6], [94, 41], [106, 40]], "#dce9f6")}`)}
      ${K.outline("M31,30 C35,36 35,44 30,49.4", 1.9 * K.m)}
      ${K.fin([36, 35], [42, 37.6], [[50, 22], [66, 12], [86, 5], [102, 6], [106, 11], [96, 19], [80, 28], [62, 36]], WG, { band: WB, rib: RIB, open: 1 })}
      ${K.eye(19, 36.4, 3.4, "#d6e4f4")}${K.mouth("M7.6,41.6 Q11,44 16,43")}${K.blush(23, 44.2, 2.8)}`;
  }

  // ---- the mahi-mahi: a bright gold fish with a tall blunt forehead, a long blue fin all down its back, blue freckles,
  // a green-gold back, and a deeply forked yellow tail ----
  function mahimahi(K) {
    const GD = "#f0c43c", BK = "#3f9a86", GR = "#a9c65a", BE = "#f8e7a2", DF = "#3a7fc8", DB = "#6aa6e2", RIB = "#2f5e98", TL = "#e0c64a", TB = "#efe08e", TR = "#a98a2a", SC = "#d4a52c", HI = "#fbe28c", SP = "#3b8fd0";
    const back = [[12, 36], [16, 22], [28, 14], [44, 12], [70, 16], [100, 24], [126, 34], [146, 42]], belly = [[40, 74], [66, 74], [96, 70], [124, 62], [146, 56]];
    const B = K.sm([[8, 50], [10, 36], [16, 22.4], [28, 14.2], [44, 12], [70, 16], [100, 24], [126, 34], [146, 42], [154, 45], [154, 53], [146, 56], [124, 62], [96, 70], [66, 74], [40, 74], [22, 68], [12, 60]]);
    const sp = K.mini ? [[56, 46], [80, 52], [104, 48], [72, 36]] : [[50, 44], [60, 54], [70, 40], [78, 58], [88, 46], [96, 36], [100, 56], [110, 46], [120, 52], [64, 64], [86, 64], [118, 40], [132, 48], [44, 56]];
    return `${alongX(K, back, 30, 146, K.mini ? 10 : 22, K.table([[0, 11], [.2, 16], [.6, 14], [1, 9]]), -1, DF, { band: DB, rib: RIB })}
      ${alongX(K, belly, 76, 146, K.mini ? 6 : 12, K.table([[0, 9], [.3, 11], [1, 8]]), 1, TL, { band: TB, rib: TR })}
      ${K.fin([152, 45], [152, 53], [[160, 34], [168, 20], [174, 12], [170, 30], [162, 45], [162, 49], [170, 64], [174, 84], [166, 76], [158, 64]], TL, { band: TB, rib: TR, tail: 1 })}
      ${K.body(B, GD, `${K.F("M0,0 H160 V43 C120,30 70,22 30,26 C20,27 12,30 0,34Z", BK)}${K.F("M0,34 C14,30 24,28 34,28 C70,26 120,34 160,45 L160,48 C120,38 70,31 34,32 C24,33 14,36 0,40Z", GR)}${K.F("M0,62 C40,68 100,64 160,52 V96 H0Z", BE)}
        ${K.clip("M38,0 H160 V96 H38Z", K.scales(39, 154, 12, 76, 3.2, SC, HI))}${dots(K, sp, K.mini ? 2.2 : 1.6, SP, .9)}${K.lateral([[40, 48], [80, 47], [120, 47], [150, 49]], "#fff1c4")}`)}
      ${K.outline("M34,30 C40,40 40,56 34,66", 1.9 * K.m)}
      ${K.fin([42, 52], [42, 57], [[50, 51], [60, 54], [64, 58.6], [58, 61.6], [48, 60]], "#f4d468", { band: "#f9e7a4", rib: TR, open: 1 })}
      ${K.eye(22, 41, 4, "#e9dcae")}${K.mouth("M9,52.4 Q14,56 21,54.6")}${K.blush(28, 54.6, 3.2)}`;
  }

  // ---- the bluefin tuna: a big blue-backed silver torpedo, a crescent tail, and the little yellow finlets in a row
  // along its back and belly to the tail ----
  function bluefin(K) {
    const SV = "#c9d3e2", BK = "#2f4e86", MD = "#6f92c8", BE = "#e6ecf4", FIN = "#4a6698", BAND = "#7590c0", RIB = "#2c4373", YL = "#f2c94c", SC = "#93a3bd", HI = "#e6ecf4";
    const back = [[50, 20], [80, 18], [106, 22], [128, 30], [144, 38], [150, 41]], belly = [[80, 70], [106, 66], [128, 58], [144, 50], [150, 47]];
    const B = K.sm([[6, 44], [12, 34], [26, 26], [50, 20], [80, 18], [106, 22], [128, 30], [144, 38], [151, 41], [151, 47], [144, 50], [128, 58], [106, 66], [80, 70], [50, 68], [26, 62], [12, 54]]);
    const finlet = (x, side) => { const y = yAt(side < 0 ? back : belly, x), d = side < 0 ? `M${x - 1.8},${r2(y + 1.2)} C${x - 1.4},${r2(y - 3)} ${x + 1.6},${r2(y - 5)} ${x + 2.6},${r2(y - 4)} C${x + 2.8},${r2(y - 2)} ${x + 2.2},${r2(y)} ${x + 1.8},${r2(y + 1)}Z` : `M${x - 1.8},${r2(y - 1.2)} C${x - 1.4},${r2(y + 3)} ${x + 1.6},${r2(y + 5)} ${x + 2.6},${r2(y + 4)} C${x + 2.8},${r2(y + 2)} ${x + 2.2},${r2(y)} ${x + 1.8},${r2(y - 1)}Z`; return K.P(d, YL, 1.2 * K.m); };
    const FL = K.mini ? [118, 130, 142] : [115, 122, 129, 136, 143];
    return `${K.fin([149, 40.4], [149, 47.6], [[156, 30], [166, 14], [175, 5], [172, 20], [162, 38], [160, 44], [162, 50], [172, 68], [175, 83], [166, 74], [156, 58]], FIN, { band: BAND, rib: RIB, tail: 1 })}
      ${K.fin([54, 19.6], [76, 18.2], [[56, 11], [62, 6], [70, 6.6], [76, 11], [78, 16]], FIN, { band: BAND, rib: RIB })}
      ${K.fin([96, 20.6], [106, 22], [[98, 13], [102, 8], [106, 10], [108, 18]], YL, { band: "#f8e19a", rib: "#b9902a" })}
      ${K.fin([96, 67.4], [106, 66], [[98, 75], [102, 80], [106, 78], [108, 70]], YL, { band: "#f8e19a", rib: "#b9902a" })}
      ${FL.map((x) => finlet(x, -1) + finlet(x, 1)).join("")}
      ${K.body(B, SV, `${K.F("M0,0 H160 V42 C120,34 80,34 40,35 C26,35.5 14,37 0,40Z", BK)}${K.F("M0,40 C14,37 26,35.5 40,35 C80,34 120,34 160,42 L160,45 C120,38 80,38.4 40,39.4 C26,40 14,41 0,43Z", MD)}${K.F("M0,56 C40,64 100,62 160,46 V90 H0Z", BE)}
        ${K.clip("M38,0 H160 V90 H38Z", K.scales(39, 152, 16, 72, 2.9, SC, HI))}${K.lateral([[40, 42], [80, 41.4], [120, 42], [148, 44]], "#eef2f8")}`)}
      ${K.outline("M36,26 C42,36 42,52 36,62", 1.9 * K.m)}
      ${K.fin([42, 44], [42, 48.4], [[52, 43], [64, 46], [70, 50], [62, 52.6], [50, 51]], "#6f88b4", { band: "#9fb2d2", rib: RIB, open: 1 })}
      ${K.eye(25, 39.4, 3.6, "#cfdcec")}${K.mouth("M7,47.4 Q12,50.2 19,49")}${K.blush(30, 49, 3)}`;
  }

  // ---- the Portuguese man o' war: a clear blue balloon floating on the sea with a pink frilled crest along its top
  // like a sail, little blue clusters underneath and long blue tentacles trailing down ----
  function manowar(K, H) {
    const mini = K.mini, BL = "#a9cdf2", TOP = "#d4e7fa", LO = "#b0b2ee", CR = "#ee86c4", CB = "#f7bfe0", CRIB = "#c95a9c", TN = "#7d96e6", TN2 = "#a08ce6", PO = "#5f7fe0", BEAD = "#dfe6ff";
    const fl = K.sm([[6, 44], [10, 33], [22, 26], [44, 23.6], [68, 25], [88, 29], [104, 36], [112, 44], [107, 51], [92, 55], [70, 57], [46, 57], [24, 55], [11, 50]]);
    // the crest: a tall frilled sail along the float's top, its edge in soft waves
    const top = [[16, 30], [22, 26.6], [44, 24.2], [68, 25.4], [88, 29.4], [100, 34]];
    const cb = [], co = []; const NC = mini ? 7 : 14;
    for (let i = 0; i <= NC; i++) { const t = i / NC, x = 18 + 80 * t, y = yAt(top, x), h = 4 + 17 * Math.pow(Math.sin(Math.PI * (.12 + t * .8)), .9);
      cb.push([x, y + 4]); co.push([x + 3 * t, y - h + (i % 2 ? 1.6 : -1.6)]); }
    const crest = `M${K.pt(cb[0])} ${K.sm(co, false).replace(/^M/, "L")} L${K.pt(cb[NC])} ${cb.slice().reverse().map((p) => `L${K.pt(p)}`).join(" ")}Z`;
    const crIn = `${K.F(`M${K.pt(cb[0])} ${co.map((q, i) => `L${K.pt(K.lerp(cb[i], q, .5))}`).join(" ")} L${K.pt(cb[NC])}Z`, CB)}${K.L(co.slice(1, -1).map((q, i) => `M${K.pt(cb[i + 1])} L${K.pt(K.lerp(cb[i + 1], q, .82))}`).join(" "), CRIB, 1.2 * K.m, .7)}`;
    // the tentacles hang mostly from the front half, long and wavy, beaded with stingers
    const T = H - 4, xs = mini ? [24, 40, 58, 76] : [20, 30, 40, 52, 64, 76, 88];
    const LONG = mini ? [0, 1] : [0, 2, 4];
    const tl = (i) => LONG.includes(i) ? (T - 60) * (1 - i * .03) : (mini ? 16 : 22) + (i % 2) * 6;
    const tents = xs.map((x, i) => { const l = tl(i), w = mini ? 4.6 : 3.4, ph = i * 1.3;
      return K.taper([[x, 54], [x + 3 * Math.sin(ph), 58 + l * .25], [x - 3 * Math.sin(ph + 1), 58 + l * .5], [x + 3 * Math.sin(ph + 2), 58 + l * .75], [x - 1, 58 + l]], w, w * .55, i % 2 ? TN2 : TN, 1.2 * K.m); }).join("");
    let beads = ""; if (!mini) xs.forEach((x, i) => { const l = tl(i); for (let t = .2; t < .95; t += .14) beads += K.C(x + Math.sin(t * 4 + i * 1.3) * 2.2, 58 + l * t, 1.15, BEAD, .95); });
    const polyp = (x, y, k, c) => K.P(K.sm([[x - 5 * k, y], [x - 4.4 * k, y + 7 * k], [x, y + 10 * k], [x + 4.4 * k, y + 7 * k], [x + 5 * k, y]]), c, 1.3 * K.m);
    const polyps = (mini ? [[30, 56, 1.1, PO], [52, 57, 1.2, TN2], [74, 56, 1.1, PO]] : [[24, 55, .9, PO], [36, 57, 1.1, TN2], [48, 57.6, 1, PO], [60, 57.6, 1.15, TN2], [72, 57, .95, PO], [86, 55, .8, TN2], [98, 52, .7, PO]]).map(([x, y, k, c]) => polyp(x, y, k, c)).join("");
    return `${tents}${beads}${polyps}<g transform="rotate(-12 56 42)">
      ${K.unite([[crest, CR, crIn], [fl, BL, `${K.F("M0,0 H120 V36 C80,30 40,30 0,38Z", TOP)}${K.F("M0,51 C30,55 80,55 120,46 V70 H0Z", LO)}${K.bands(["M16,45 C40,48 74,48 104,42"], "#c2dcf6", 2, .8)}`]])}
      ${K.L("M16,38 C20,32 26,28.6 34,27.4", K.CREAM, 2.2 * K.m, .9)}
      ${K.eye(30, 42, 2.8, "#cfe4f8")}${K.eye(46, 42, 2.8, "#cfe4f8")}${K.blush(23, 49, 2.6)}${K.blush(53, 49, 2.6)}${K.smile(38, 48, 4.4)}</g>`;
  }

  // ---- the blue glaucus (blue dragon): a tiny sea slug seen from above, floating upside down: a slim blue body with a
  // silver stripe, and three pairs of fans of soft blue fingers spread out to its sides ----
  function glaucus(K) {
    const mini = K.mini, DB = "#2f5ec8", MB = "#5f8ff0", LB = "#9cc4f6", SV = "#e6effb", FG = "#5486ea", FT = "#3a66d0";
    const upE = [[8, 42], [12, 34], [22, 31.4], [38, 32.6], [58, 35.6], [82, 38.6], [100, 40.4]], dnE = [[8, 42], [12, 50], [22, 52.6], [38, 51.4], [58, 48.4], [82, 45.4], [100, 43.6]];
    const B = K.sm([[8, 42], [12, 34], [22, 31.4], [38, 32.6], [58, 35.6], [82, 38.6], [100, 40.6], [110, 42], [100, 43.4], [82, 45.4], [58, 48.4], [38, 51.4], [22, 52.6], [12, 50]]);
    // a fan of fingers on a short stalk at the body's edge, spread out and a little back (dir -1 up, 1 down)
    const fan = (x, dir, k) => { const yb = yAt(dir < 0 ? upE : dnE, x) - dir * 2.4, st = [x + 3 * k, yb + dir * 7 * k];
      const parts = [[K.taperD([[x - 1, yb], [x + 1.6 * k, yb + dir * 4 * k], st], 8 * k, 6.4 * k), FG]];
      const nF = mini ? 4 : 6; for (let i = 0; i < nF; i++) { const a = (-140 + 120 * i / (nF - 1)) * Math.PI / 180, L = (mini ? 11 : 11) * k * (1 - Math.abs(i - (nF - 1) / 2) / nF * .3), dx = Math.cos(a), dy = Math.abs(Math.sin(a)) * dir;
        const e = [st[0] - dx * L * -1, st[1] + dy * L + dir * 2 * k];
        parts.push([K.taperD([st, [st[0] + (e[0] - st[0]) * .55, st[1] + (e[1] - st[1]) * .55], e], (mini ? 7 : 6) * k, (mini ? 6.4 : 5.4) * k), i % 2 ? FG : FT]); }
      return parts; };
    const sizes = [[30, 1.12], [56, .96], [78, .76]];
    const fans = []; sizes.forEach(([x, k]) => { fans.push(...fan(x, -1, k), ...fan(x, 1, k)); });
    return `${K.unite(fans.concat([[B, DB, `${K.F("M0,38 C30,37 70,40 124,42 C70,44 30,47 0,46Z", MB)}${K.F("M14,39.6 C36,38.6 70,40.4 106,42 C70,43.6 36,45.4 14,44.4Z", SV)}${K.skin(20, 96, 34, 50, 4, LB, .7)}`]]))}
      ${K.eye(15.4, 39, 2.2, "#d6e6fa")}${K.eye(15.4, 45.4, 2.2, "#d6e6fa")}${K.blush(22, 36.6, 1.8)}${K.blush(22, 47.8, 1.8)}${K.mouth("M9.4,40.4 Q8.2,42.2 9.4,44")}`;
  }

  // ---- the by-the-wind sailor: a little deep-blue raft with blue rings, a clear sail standing up on it, and a fringe
  // of short blue tentacles below; it goes wherever the wind blows ----
  function velella(K) {
    const mini = K.mini, DB = "#3d6fd0", MB = "#6f9cec", LB = "#a9c8f6", SAIL = "#cfe3f6", SRIM = "#8db4e6", TN = "#5f86e0";
    const disc = ell(52, 64, 45, 15);
    const sail = "M16,62 C30,54 46,34 64,10 C67,6 72,6 73,10 C72,26 76,44 86,60 Z";
    const tents = (mini ? [18, 34, 52, 70, 86] : [14, 24, 34, 44, 54, 64, 74, 84, 92]).map((x, i) => K.taper([[x, 74], [x - 1, 80 + (i % 2) * 2], [x + 1, 86 + (i % 3) * 2]], mini ? 4.4 : 3.4, mini ? 3 : 2.2, TN, 1.1 * K.m)).join("");
    return `${tents}
      ${K.unite([[sail, SAIL, `${K.F("M64,10 C67,6 72,6 73,10 C72,26 76,44 86,60 L80,62 C72,46 68,28 68,12Z", "#cfe2f4")}${K.bands(["M30,58 C42,46 54,30 66,12", "M50,58 C58,44 64,28 69,12", "M68,58 C70,44 70,28 71,12"], SRIM, 1.3, .7)}`],
        [disc, DB, `${K.F(ell(52, 61, 40, 10.6), MB)}${K.F(ell(52, 59.6, 30, 7.2), LB)}${K.bands([ell(52, 60.6, 35, 9), ell(52, 59.4, 22, 5)], DB, 1.3, .55)}`]])}
      ${K.L("M16,62 C30,54 46,34 64,10", SRIM, 2.2 * K.m, .9)}${K.L("M28,56 C38,48 48,36 58,22", K.CREAM, 1.6 * K.m, .7)}
      ${K.eye(42, 66.4, 2.8, "#d2e4f8", { ring: true })}${K.eye(62, 66.4, 2.8, "#d2e4f8", { ring: true })}${K.blush(34, 71, 2.6)}${K.blush(70, 71, 2.6)}${K.smile(52, 71, 4.6)}`;
  }

  // ---- the flower hat jelly: a clear little bell with orange-brown stripes, and its banded tentacles curled up all
  // over the top and round the rim like a hat of flowers, their tips shining pink and green ----
  function flowerhat(K, H) {
    const mini = K.mini, GL = "#e6f2e6", RIM = "#d4e6d2", CAN = "#d79a62", GON = "#e7b46e", TN = "#fbeedb", RG = "#8a4e72", PK = "#ff8cc6", LM = "#c4f06a";
    const bell = "M18,74 C17,46 32,30 58,30 C84,30 99,46 98,74 C90,79 74,81 58,81 C42,81 26,79 18,74Z";
    // a curl: out from its root along heading a (degrees) for a while, then curling round (dir 1 or -1)
    const curl = (x, y, a, len, dir, k = 1, bend = 1) => { const P = [[x, y]]; let h = a * Math.PI / 180, p = [x, y]; const N = 9, s = len / N;
      for (let i = 1; i <= N; i++) { if (i > 4) h += dir * (.26 + (i - 4) * .1) * bend; p = [p[0] + Math.cos(h) * s * k, p[1] + Math.sin(h) * s * k]; P.push(p); } return P; };
    const ups = mini ? [[36, 44, -125, 1], [58, 36, -90, -1], [80, 44, -55, 1]]
      : [[28, 52, -150, 1], [38, 42, -125, -1], [50, 36, -102, 1], [66, 36, -78, -1], [78, 42, -55, 1], [88, 52, -30, -1]];
    const lows = mini ? [[26, 78, 100, 1], [44, 80, 92, -1], [72, 80, 88, 1], [90, 78, 80, -1]] : [[22, 76, 104, 1], [34, 79, 96, -1], [46, 80, 92, 1], [58, 81, 90, -1], [70, 80, 88, 1], [82, 79, 84, -1], [94, 76, 76, 1]];
    const L = mini ? 16 : 15, LL = mini ? 32 : 44;
    const T = (pts, i) => ringed(K, pts, mini ? 6.6 : 5.2, mini ? 5 : 3.8, TN, RG, mini ? 6 : 4.2) + K.Co(pts[pts.length - 1][0], pts[pts.length - 1][1], mini ? 3.4 : 2.7, i % 2 ? LM : PK, 1.1 * K.m);
    const canals = [0, 1, 2, 3, 4, 5, 6].map((i) => { const x = 26 + i * 10.6; return `M58,33 C${r2(58 + (x - 58) * .6)},44 ${x},60 ${x},78`; });
    return `${ups.map(([x, y, a, d], i) => T(curl(x, y, a, L, d), i)).join("")}${lows.map(([x, y, a, d], i) => T(curl(x, y, a, LL, d, 1, .62), i + 1)).join("")}
      ${K.body(bell, GL, `${K.F("M0,70 C30,76 80,76 116,70 V90 H0Z", RIM)}${K.bands(canals, CAN, 2.6, .95)}${K.F(ell(58, 58, 13, 6.4), GON, .85)}${K.skin(28, 90, 38, 68, 4.6, "#cfe2cf", .9)}`)}
      ${K.L("M30,48 C34,40 42,35 50,34", K.CREAM, 2.2 * K.m, .9)}
      ${K.eye(48, 63, 2.8, "#e2efd8")}${K.eye(68, 63, 2.8, "#e2efd8")}${K.blush(41, 70, 2.6)}${K.blush(75, 70, 2.6)}${K.smile(58, 69.6, 4.6)}`;
  }

  // =============================== THE EXTRA DEEP ===============================

  // ---- the giant squid: the showpiece. A long red mantle ending in two small fins like an arrowhead, the biggest eye
  // in the sea, eight thick arms leaving in one bundle, and two long feeding tentacles with sucker clubs ----
  function giantsquid(K, mini) {
    const RD = "#c95f5a", DK = "#9e4044", LT = "#e99a8c", ARM = "#d8766a", AR2 = "#e3907e", SK = "#b44c4e", SU = "#fbe2d6", FIN = "#c25a56";
    const mx0 = mini ? 66 : 174, mL = mini ? 82 : 136, cy = mini ? 50 : 56;
    const mantle = K.sm([[mx0, cy - 21], [mx0 + mL * .2, cy - 23], [mx0 + mL * .5, cy - 20], [mx0 + mL * .8, cy - 12], [mx0 + mL, cy - 3], [mx0 + mL + 4, cy], [mx0 + mL, cy + 3], [mx0 + mL * .8, cy + 12], [mx0 + mL * .5, cy + 20], [mx0 + mL * .2, cy + 23], [mx0, cy + 21]]);
    const fx = mx0 + mL * .8, fL = mL * .26;
    const finT = `M${r2(fx)},${r2(cy - 11)} C${r2(fx + fL * .3)},${r2(cy - 28)} ${r2(fx + fL * .8)},${r2(cy - 24)} ${r2(fx + fL * 1.12)},${r2(cy - 4)} L${r2(fx + fL)},${r2(cy)}Z`;
    const finB = `M${r2(fx)},${r2(cy + 11)} C${r2(fx + fL * .3)},${r2(cy + 28)} ${r2(fx + fL * .8)},${r2(cy + 24)} ${r2(fx + fL * 1.12)},${r2(cy + 4)} L${r2(fx + fL)},${r2(cy)}Z`;
    const hx = mx0 - (mini ? 22 : 34);
    const head = K.sm([[hx - 2, cy - 13], [hx + (mx0 - hx) * .5, cy - 18], [mx0 + 4, cy - 19], [mx0 + 4, cy + 19], [hx + (mx0 - hx) * .5, cy + 18], [hx - 2, cy + 13]]);
    // eight thick arms leave the head in one bundle, part softly at the elbow and curl a little at the tips
    const ax = hx + 4, AL = mini ? 46 : 84, spread = mini ? [-15, -9, -3, 3, 9, 15] : [-24, -17, -10, -3.5, 3.5, 10, 17, 24];
    const arms = spread.map((dy, i) => { const len = AL * (.86 + (i % 3) * .07), c = dy < 0 ? -1 : 1;
      const pts = [[ax + 6, cy + dy * .22], [ax - len * .3, cy + dy * .42], [ax - len * .68, cy + dy * .9], [ax - len * .9, cy + dy * 1.12 + c * 2], [ax - len, cy + dy * 1.1 + c * 6]];
      return [K.taperD(pts, mini ? 10.4 : 12.6, mini ? 4.2 : 4.6), i % 2 ? ARM : AR2]; });
    // the two long feeding tentacles, each ending in a club
    const tent = (side) => { const pts = mini ? [[ax, cy + side * 3], [ax - 30, cy + side * 12], [ax - 50, cy + side * 30], [ax - 46, cy + side * 44]]
      : [[ax, cy + side * 3], [ax - 46, cy + side * 10], [ax - 84, cy + side * 30], [ax - 104, cy + side * 48], [ax - 124, cy + side * 52]];
      const tip = pts[pts.length - 1], pre = pts[pts.length - 2], a = Math.atan2(tip[1] - pre[1], tip[0] - pre[0]), cl = mini ? 10 : 16;
      const e = [tip[0] + Math.cos(a) * cl, tip[1] + Math.sin(a) * cl], m = K.lerp(tip, e, .4), nx = -Math.sin(a), ny = Math.cos(a), cw = mini ? 6 : 7.4;
      const club = K.sm([K.lerp(pre, tip, .6), [m[0] + nx * cw, m[1] + ny * cw], e, [m[0] - nx * cw, m[1] - ny * cw]]);
      tent.dots.push([m[0], m[1]], [K.lerp(tip, e, .15)[0], K.lerp(tip, e, .15)[1]], [K.lerp(tip, e, .7)[0], K.lerp(tip, e, .7)[1]]);
      return [[K.taperD(pts, mini ? 6.4 : 7, mini ? 4.4 : 4.4), ARM], [club, AR2]]; };
    tent.dots = [];
    const T = tent(-1).concat(tent(1));
    let suck = tent.dots.map(([x, y]) => K.C(x, y, mini ? 1.6 : 1.5, SU, .95)).join(""); if (!mini) spread.forEach((dy, i) => { const len = AL * (.86 + (i % 3) * .07); for (let t = .5; t < .9; t += .1) suck += K.C(ax - len * t, cy + dy * (.42 + (t - .3) * 1.24) + (dy < 0 ? 2.6 : -2.6), 1.2, SU, .95); });
    const skin = K.skin(mx0 + 8, mx0 + mL - 10, cy - 20, cy + 20, 4.2, SK, .95);
    return `${K.unite(T.concat(arms).concat([[finT, FIN, K.L(`M${r2(fx + 4)},${r2(cy - 9)} L${r2(fx + fL * .6)},${r2(cy - 20)} M${r2(fx + 8)},${r2(cy - 6)} L${r2(fx + fL * .9)},${r2(cy - 11)}`, DK, 1.2 * K.m, .6)],
        [finB, FIN, K.L(`M${r2(fx + 4)},${r2(cy + 9)} L${r2(fx + fL * .6)},${r2(cy + 20)} M${r2(fx + 8)},${r2(cy + 6)} L${r2(fx + fL * .9)},${r2(cy + 11)}`, DK, 1.2 * K.m, .6)],
        [mantle, RD, `${K.F(`M0,0 H330 V${cy - 6} C260,${cy - 10} 200,${cy - 10} 0,${cy - 8}Z`, DK)}${K.F(`M0,${cy + 9} C200,${cy + 12} 260,${cy + 10} 330,${cy + 4} V140 H0Z`, LT)}${skin}`],
        [head, RD, `${K.F(`M0,${cy + 7} H${mx0 + 10} V140 H0Z`, LT)}${K.skin(hx + 4, mx0, cy - 12, cy + 12, 5, SK, .8)}`]]))}
      ${suck}${K.outline(`M${mx0 + 1},${cy - 17} C${mx0 + 5},${cy - 6} ${mx0 + 5},${cy + 6} ${mx0 + 1},${cy + 17}`, 1.6 * K.m)}
      ${K.eye(hx + (mx0 - hx) * .5 + 1, cy - 3, mini ? 5.2 : 6.6, "#d6e2ee", { ring: "#f6d2c6" })}${K.blush(hx + (mx0 - hx) * .5 - 4, cy + 9, mini ? 3 : 3.6)}`;
  }

  // ---- the strawberry squid: a red squid speckled all over with little lights like a strawberry's seeds; one big eye
  // (it looks up) and one small one (it looks down), and webbed arms ----
  function strawberry(K, H) {
    const mini = K.mini, RD = "#d4475e", DK = "#b33a50", LT = "#ec7d8a", ARM = "#dc5868", SEED = "#ffe6a8", FIN = "#cf4a5e";
    const mantle = "M50,4 C66,4 76,20 76,40 C76,54 72,62 68,66 L32,66 C28,62 24,54 24,40 C24,20 34,4 50,4Z";
    const finL = ell(50, 13, 25, 9), finR = "";
    const head = "M29,60 C25,74 32,88 50,90 C68,88 75,74 71,60Z";
    const T = H - 6, xs = mini ? [26, 40, 60, 74] : [22, 32, 42, 58, 68, 78];
    const arms = xs.map((x, i) => [K.taperD([[44 + i * (12 / (xs.length - 1)), 86], [x + (x - 50) * .02, 98], [x + (x - 50) * .1, T - 10 + (i % 2) * 4], [x + (x - 50) * .14 + (i % 2 ? 2 : -2), T - (i % 3) * 3]], mini ? 8.4 : 7, mini ? 4 : 2.8), ARM]);
    const web = `M26,96 C34,104 42,106 50,104 C58,106 66,104 74,96 L70,86 L30,86Z`;
    const sd = []; const st = mini ? 8.4 : 6;
    for (let y = 10; y < 86; y += st * .8) for (let x = 26 + ((y / (st * .8)) % 2) * st / 2; x < 76; x += st) { const inM = y < 64 && Math.abs(x - 50) < (y < 20 ? 10 + y : 24) - 2, inH = y >= 64 && y < 86 && Math.abs(x - 50) < 18; if ((inM || inH) && Math.hypot(x - 40, y - 74) > 8 && Math.hypot(x - 61, y - 75) > 5) sd.push([x, y]); }
    const seeds = sd.map(([x, y]) => K.Co(x, y, mini ? 1.7 : 1.25, SEED, .8 * K.m)).join("");
    return `${K.unite(arms.concat([[web, ARM, K.F("M20,96 C40,100 60,100 80,96 V110 H20Z", DK, .5)], [finL, FIN, K.L("M30,12 C40,8 60,8 70,12", DK, 1.2 * K.m, .6)], [mantle, RD, `${K.F("M38,0 H62 C58,20 58,44 62,66 H38 C42,44 42,20 38,0Z", LT, .55)}`], [head, RD, ""]]))}
      ${K.outline("M30,64 C40,67.6 60,67.6 70,64", 1.5 * K.m)}${seeds}
      ${K.eye(40, 74, mini ? 4.8 : 5.4, "#f3d0c0")}${K.eye(62, 76, mini ? 2.2 : 2.4, "#f3d0c0")}${K.blush(34, 83, 2.6)}${K.blush(67, 83, 2.6)}${K.smile(51, 83, 4.2)}`;
  }

  // ---- the headless chicken monster: a pink see-through sea cucumber that swims, a big frilly veil over its front, a
  // little webbed tail, its red tummy showing through, and soft feeding tentacles below ----
  function chicken(K) {
    const mini = K.mini, PK = "#f6b2c0", PK2 = "#f9cdd6", VL = "#f19bb4", VB = "#f8c3d2", RIB = "#d26a8c", GUT = "#c4566e", TN = "#f4a6b8";
    const B = K.sm([[26, 64], [30, 50], [44, 42], [66, 40], [88, 45], [102, 56], [104, 68], [94, 78], [70, 84], [46, 83], [30, 76]]);
    const vb = [], vo = []; const NV = mini ? 6 : 12;
    for (let i = 0; i <= NV; i++) { const t = i / NV, a = Math.PI * (1.05 - t * .95); vb.push([44 + Math.cos(a) * 16 + t * 8, 50 - Math.sin(a) * 6 + 2]); vo.push([44 + Math.cos(a) * 36 + t * 10, 44 - Math.sin(a) * 38 - (i % 2 ? 0 : 1.5)]); }
    const veil = `M${K.pt(vb[0])} ${K.sm(vo, false).replace(/^M/, "L")} L${K.pt(vb[NV])} ${vb.slice().reverse().map((p) => `L${K.pt(p)}`).join(" ")}Z`;
    const vIn = `${K.F(`M0,0 H120 V30 C90,20 40,20 0,30Z`, VL, .0)}${K.L(vo.slice(1, -1).map((q, i) => `M${K.pt(vb[i + 1])} L${K.pt(K.lerp(vb[i + 1], q, .86))}`).join(" "), RIB, 1.3 * K.m, .75)}${K.F(`M${K.pt(vb[0])} ${vb.map((p, i) => `L${K.pt(K.lerp(p, vo[i], .45))}`).join(" ")} L${K.pt(vb[NV])}Z`, VB, .8)}`;
    const tail = "M96,52 C104,44 112,42 118,46 C116,52 121,56 118,62 C122,66 117,72 112,76 C106,78 100,74 96,70Z";
    const tents = (mini ? [[30, 74, -14], [40, 80, -8]] : [[28, 72, -16], [34, 78, -12], [42, 82, -6], [50, 84, 0]]).map(([x, y, dx]) => [K.taperD([[x, y - 3], [x + dx * .5, y + 6], [x + dx, y + 10]], mini ? 6 : 4.6, mini ? 4.4 : 3.4), TN]);
    return `${K.unite(tents.concat([[tail, VB, ""], [veil, VL, vIn], [B, PK, `${K.F("M0,70 C40,80 80,80 120,66 V100 H0Z", PK2)}${K.L("M40,66 C54,60 70,58 84,62 C92,64 96,68 98,72", GUT, 3 * K.m, .45)}${K.skin(40, 96, 48, 78, 6, "#d86a86", .5)}${K.skin(34, 98, 46, 80, 4.6, "#e48aa2", .7)}`]]))}
      ${K.L("M36,54 C40,48 48,45 56,45", K.CREAM, 2 * K.m, .85)}
      ${K.eye(38, 60, 3.2, "#f6d6de")}${K.mouth("M27,68 Q30,71 34,70")}${K.blush(44, 69, 3)}`;
  }

  // ---- the flashlight fish: a small dark-blue fish with a bright lamp under each eye (full of glowing bacteria), fins
  // edged in pale blue ----
  function flashlight(K) {
    const NV = "#5562a0", BK = "#424e86", LT = "#7f8bc0", FIN = "#5a68a6", BAND = "#7e8cc6", RIM = "#a9c4f0", RIB = "#2e386a", SC = "#36427a", HI = "#6a77b0";
    const B = K.sm([[8, 37], [12, 26], [24, 18.4], [42, 15.4], [62, 17.4], [80, 24], [92, 30], [92, 40.6], [80, 45], [62, 52], [42, 55], [24, 52.4], [12, 47]]);
    const ff = { band: BAND, rib: RIB };
    return `${K.fin([90, 30.4], [90, 40.4], [[98, 21], [106, 12], [110, 15], [104, 29], [101, 35.4], [104, 41], [110, 55], [106, 59], [98, 50]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([36, 16.6], [50, 15.6], [[38, 10], [43, 6.6], [49, 7.6], [52, 13]], FIN, ff)}
      ${K.fin([58, 17], [80, 24], [[60, 8], [68, 6], [78, 10.6], [84, 20]], FIN, ff)}
      ${K.fin([58, 52.4], [80, 45], [[60, 60], [68, 63], [78, 59], [84, 49]], FIN, ff)}
      ${K.body(B, NV, `${K.F("M0,0 H110 V27 C80,22 40,20 0,25Z", BK)}${K.F("M0,44 C30,52 70,50 110,38 V70 H0Z", LT)}${K.clip("M38,0 H110 V70 H38Z", K.scales(39, 92, 14, 56, 2.9, SC, HI))}${K.lateral([[40, 30], [64, 30], [88, 34]], "#a9b6e2")}`)}
      ${K.outline("M36,20 C42,30 42,44 36,52", 1.9 * K.m)}
      ${K.fin([46, 38], [46, 42], [[54, 37], [62, 39.6], [65, 43.4], [60, 46], [52, 45]], "#5f6ca4", { band: "#8592c6", rib: RIB, open: 1 })}
      <g class="dk-lit">${K.C(26, 35, 13, "#b8fff2", .26)}${K.C(26, 35, 9.4, "#b8fff2", .5)}</g>
      ${K.P(`M19,34.4 C21,31.6 30,31.4 33.4,33.6 C35,35.6 33,38.4 28,38.6 C25,38.6 23,37.2 21,37.6 C18.6,37.8 18,36 19,34.4Z`, "#c8fff2", 1.3 * K.m)}${K.F("M21.6,34 C24,32.8 29,32.6 31.4,33.6 C28,33.8 24.6,34.4 21.6,35.4Z", K.CREAM, .9)}
      ${K.eye(23, 26.6, 4.4, "#ccd6f0")}${K.mouth("M8.8,37.6 Q10.6,41.6 14.6,42.8")}${K.blush(35, 44, 2.6)}`;
  }

  // ---- the cookiecutter shark: a little cigar of a brown shark with big green eyes, a dark collar round its throat,
  // and a softly glowing tummy ----
  function cookiecutter(K) {
    const BR = "#8c6a58", DK = "#6e5244", BE = "#a98a76", COL = "#4c3830", FIN = "#7e5f50", RIB = "#5c4438", SC = "#7a5c4c", HI = "#a8866f", GL = "#b6ffd8";
    const B = K.sm([[4, 26], [8, 19], [20, 15], [44, 14], [80, 16], [104, 19.6], [118, 22.6], [118, 29.4], [104, 32.4], [80, 36], [44, 38], [20, 37], [8, 33]]);
    const belly = [[20, 37], [44, 38], [80, 36], [104, 32.4], [116, 29.6]];
    const L = []; for (let x = 42; x <= 110; x += K.mini ? 14 : 6) L.push([x, yAt(belly, x) - 3]);
    return `${K.fin([116, 22.8], [116, 29.2], [[124, 16], [133, 8], [140, 9], [135, 19], [130, 26], [134, 32], [140, 41], [134, 44], [124, 37]], FIN, { soft: 1, rib: RIB, tail: 1 })}
      ${K.fin([84, 16.4], [94, 17.6], [[86, 11.6], [90, 10], [94, 12], [96, 17]], FIN, { soft: 1, rib: RIB })}${K.fin([100, 19], [108, 20.6], [[102, 14.6], [105, 13.4], [108, 15], [110, 20]], FIN, { soft: 1, rib: RIB })}
      ${K.fin([92, 34.6], [100, 33.4], [[94, 39], [98, 40.6], [102, 38], [102, 34]], FIN, { soft: 1, rib: RIB })}
      ${K.body(B, BR, `${K.F("M0,0 H130 V21 C90,18 40,17 0,22Z", DK)}${K.F("M0,31 C40,35 90,33 130,26 V50 H0Z", BE)}${K.scales(30, 118, 12, 40, 2.2, SC, HI)}${K.F("M22,8 C25,20 25,30 22,42 L33,42 C36,30 36,20 33,8Z", COL, .85)}`)}
      ${L.map(([x, y]) => K.glow(x, y, K.mini ? 1.8 : 1.1, GL, "#efffef")).join("")}
      ${K.fin([40, 32], [46, 33.4], [[44, 40], [48, 46], [52, 44], [52, 36]], FIN, { soft: 1, rib: RIB })}
      ${K.eye(15, 23.4, 4.2, "#a8e6a0")}${K.mouth("M6.4,31 Q10,34.6 15.4,33.2")}${K.blush(19, 31, 2.4)}`;
  }

  // ---- the sea toad: a round rosy fish that walks on the floor on its fins like little legs, freckled in yellow, with
  // a big upturned smile and a tiny fluffy lure on its forehead ----
  function seatoad(K) {
    const RO = "#e8806a", BK = "#d26650", BE = "#f6b6a0", FIN = "#e2785e", BAND = "#f2a48c", RIB = "#b85440", SP = "#f6cc5a", SC = "#c86450", HI = "#f6a890", LU = "#f6a6b8";
    const B = K.sm([[13, 48], [17, 33], [31, 22], [52, 18], [72, 22], [88, 32], [98, 44], [104, 52], [104, 61], [96, 67], [84, 73], [62, 78], [40, 78], [24, 72], [15, 62]]);
    const sp = K.mini ? [[48, 32], [70, 40], [56, 52], [84, 50]] : [[44, 28], [58, 26], [72, 32], [52, 40], [66, 44], [80, 42], [88, 52], [60, 56], [74, 60], [46, 52], [36, 40]];
    const ff = { band: BAND, rib: RIB };
    return `${K.fin([102, 52], [102, 62], [[110, 44], [117, 45], [120, 56], [117, 66], [110, 70]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([72, 23], [90, 34], [[74, 16], [82, 14], [90, 20], [95, 30]], FIN, ff)}
      ${K.fin([70, 76], [86, 71], [[72, 84], [78, 88], [86, 86], [92, 78]], FIN, ff)}
      ${K.lobe(36, 74, 108, 10, 8, RO, FIN, { band: BAND, rib: RIB, fan: 9, spread: 6.4 })}
      ${K.body(B, RO, `${K.F("M0,0 H110 V34 C80,24 40,20 0,30Z", BK)}${K.F("M0,62 C30,74 70,76 110,60 V96 H0Z", BE)}${K.clip("M34,0 H110 V96 H34Z", K.scales(35, 104, 16, 80, 2.8, SC, HI))}${dots(K, sp, K.mini ? 2.6 : 2, SP, .95)}${K.lateral([[36, 44], [60, 42], [84, 46], [100, 54]], "#fbd2c2")}`)}
      ${K.lobe(58, 72, 76, 12, 9, RO, FIN, { band: BAND, rib: RIB, fan: 11, spread: 7.6 })}
      ${K.L("M24,23 C22,16 18,12 13,11", K.INK, (2.2 + 2) * (K.mini ? 1.3 : 1))}${K.L("M24,23 C22,16 18,12 13,11", "#f2a48c", 2.2 * (K.mini ? 1.3 : 1))}
      ${K.P(K.sm([[13, 7], [16.4, 8.4], [17, 11.6], [14.6, 14.4], [11, 14.2], [8.6, 11.4], [9.4, 8.2]]), LU, 1.2 * K.m)}
      ${K.eye(34, 33, 3.8, "#f3d8a8")}${K.mouth("M13,47 Q18,53.6 28,50.4 Q31,49 32,47")}${K.blush(38, 46, 3)}`;
  }

  // ---- the deep-sea lizardfish: a long pale fish with a flat lizard-like head and a long mouth (a few neat teeth just
  // showing), its eyes up on top looking for supper, and soft brown saddles ----
  function lizardfish(K) {
    const TA = "#cfb48a", BK = "#a48660", BE = "#f2e4c8", SA = "#9a7a52", FIN = "#c6a77a", BAND = "#e0c9a0", RIB = "#8a6a48", SC = "#b89a70", HI = "#e2d6c4";
    const B = K.sm([[3, 36], [8, 28.4], [20, 23], [40, 21.6], [70, 22.4], [110, 24.4], [140, 26.4], [153, 28.4], [153, 34.6], [140, 36.4], [110, 40], [70, 43], [40, 44.4], [18, 43.4], [8, 41]]);
    const jaw = K.bez([5, 37], [12, 38], [22, 38.4], [32, 37.6], 20);
    const sad = (K.mini ? [62, 104] : [52, 80, 108, 132]).map((x) => K.F(K.blotD(x, 25, K.mini ? 2.6 : 2.2, 0), SA, .8)).join("");
    const ff = { band: BAND, rib: RIB };
    return `${K.fin([151, 28.4], [151, 34.6], [[158, 22], [166, 15], [172, 17], [166, 27], [162, 31.4], [166, 36], [172, 46], [166, 48], [158, 41]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([66, 22.4], [84, 23], [[68, 13], [73, 8], [80, 8.6], [86, 14], [88, 21]], FIN, ff)}
      ${K.P("M124,25.6 C125,21 129,20 131,22 C130,24 130,25.6 130,27Z", FIN, K.FW)}
      ${K.fin([100, 40.6], [132, 36.6], [[102, 46], [112, 48], [124, 46], [134, 41]], FIN, ff)}
      ${K.fin([62, 43.4], [72, 42.6], [[64, 50], [70, 55], [78, 54], [78, 46]], FIN, ff)}
      ${K.body(B, TA, `${K.F("M0,0 H170 V27 C120,24 60,22 0,26Z", BK)}${K.F("M0,40 C50,42 110,38 170,32 V60 H0Z", BE)}${sad}${K.clip("M40,0 H170 V60 H40Z", K.scales(41, 153, 20, 46, 2.7, SC, HI))}${K.lateral([[42, 33], [80, 32.6], [120, 32], [150, 31.6]], "#f2eadc")}`)}
      ${K.outline("M38,23.4 C42,30 42,38 38,43.6", 1.9 * K.m)}
      ${K.fin([42, 35.6], [42, 39], [[50, 35], [58, 37], [61, 40], [56, 42.4], [48, 41.6]], "#cdbca6", { band: "#e2d6c4", rib: RIB, open: 1 })}
      ${K.mouth("M5,37 C12,38 22,38.4 32,37.6")}${K.teeth(jaw, 2, 2.2, 2, .3, .7, [18, 44])}
      ${K.eye(22, 26.2, 4.2, "#cfe8a8")}${K.blush(30, 40, 3)}`;
  }

  // ---- the Venus flytrap anemone: on a tall stalk on a pebble, its cup opens wide like the plant it is named after,
  // its rim fringed with short soft tentacles ----
  function flytrap(K) {
    const mini = K.mini, ST = "#f6d6bc", ST2 = "#ecc2a2", CUP = "#f2ac84", CUP2 = "#e8966e", IN = "#e47a5e", IN2 = "#cf6650", TN = "#fde4cc", RK = "#9aa2b2", RK2 = "#848c9c";
    const stalk = "M42,118 C42,104 43,92 44,76 L56,76 C57,92 58,104 58,118Z";
    // the trap: two rounded lobes cupped open upwards on the stalk, the soft orange inside showing, their rims fringed with
    // plump round finger tentacles
    const lobeL = "M50,82 C34,82 20,70 16,52 C13,40 18,28 28,26 C32,40 40,54 50,62Z", lobeR = "M50,82 C66,82 80,70 84,52 C87,40 82,28 72,26 C68,40 60,54 50,62Z";
    const inside = "M28,26 C32,40 40,54 50,62 C60,54 68,40 72,26 C64,32 57,38 50,42 C43,38 36,32 28,26Z";
    const F0 = mini ? [[16, 44, -152], [22, 30, -112], [32, 30, -72]] : [[15, 48, -160], [16, 38, -140], [21, 29, -114], [28, 25, -88], [33, 33, -62], [39, 43, -52]];
    const fingers = F0.concat(F0.map(([x, y, a]) => [100 - x, y, -180 - a])).map(([x, y, a]) => { const r = a * Math.PI / 180, L = mini ? 9 : 8;
      return [K.taperD([[x - Math.cos(r) * 2, y - Math.sin(r) * 2], [x + Math.cos(r) * L * .5, y + Math.sin(r) * L * .5], [x + Math.cos(r) * L, y + Math.sin(r) * L]], mini ? 6.4 : 5.2, mini ? 6 : 4.8), TN]; });
    return `${K.body("M28,118 C30,110 40,106 50,106 C62,106 72,110 74,118Z", RK, K.F("M28,114 H80 V120 H28Z", RK2))}
      ${K.unite(fingers.concat([[stalk, ST, `${K.F("M52,74 H62 V120 H52Z", ST2)}${K.bands(["M43,92 C47,93.6 53,93.6 57,92", "M42.4,104 C47,105.6 53,105.6 57.6,104"], "#e3b292", 1.4, .7)}`],
        [inside, IN, K.F("M36,34 C42,42 46,48 50,52 C54,48 58,42 64,34 C58,38 54,40 50,42 C46,40 42,38 36,34Z", IN2, .7)],
        [lobeL, CUP, K.bands(["M22,40 C26,58 36,72 50,76"], CUP2, 1.4, .7)], [lobeR, CUP, K.bands(["M78,40 C74,58 64,72 50,76"], CUP2, 1.4, .7)]]))}
      ${K.L("M20,46 C22,56 28,64 34,70", K.CREAM, 1.8 * K.m, .7)}
      ${K.eye(43.5, 68, 2.7, "#f6d8c4")}${K.eye(56.5, 68, 2.7, "#f6d8c4")}${K.blush(38, 74.4, 2.2)}${K.blush(62, 74.4, 2.2)}${K.smile(50, 74, 4)}`;
  }

  // ---- the Greenland shark: a big, slow, heavy grey shark with a short round nose, small fins set far back, a frost
  // of pale spots, and gentle ice-blue eyes ----
  function greenland(K) {
    const GR = "#838a9a", BK = "#5f6577", BE = "#cdd2da", FR = "#e2e8f0", SPC = "#5f6576", FIN = "#7a8092", RIB = "#555b6c", SC = "#767c8c", HI = "#a4aab7";
    const B = K.sm([[4, 43], [8, 33], [20, 27], [44, 23.6], [80, 22.4], [120, 25], [156, 32], [176, 38], [189, 40.6], [189, 48.4], [176, 50.4], [156, 56], [120, 64], [80, 68], [44, 67], [20, 61], [8, 53]]);
    let sp = ""; if (!K.mini) [[60, 32], [76, 28], [92, 34], [108, 30], [124, 36], [140, 40], [84, 42], [116, 46], [70, 40], [150, 46], [100, 52], [132, 52]].forEach(([x, y], i) => { sp += K.C(x, y, i % 2 ? 1.1 : 1.5, i % 3 ? SPC : FR, .8); });
    else [[70, 34], [104, 36], [134, 44]].forEach(([x, y]) => { sp += K.C(x, y, 1.8, SPC, .8); });
    const sl = (x) => `M${x},36 C${x + 1.6},42 ${x + 1.6},48 ${x},54`;
    return `${K.fin([186, 40.4], [186, 48.4], [[196, 32], [207, 22], [218, 17], [214, 30], [206, 42], [204, 48], [208, 56], [202, 59], [194, 54]], FIN, { soft: 1, rib: RIB, tail: 1 })}
      ${K.fin([98, 23.6], [116, 24.8], [[100, 17], [106, 13], [113, 14], [118, 20]], FIN, { soft: 1, rib: RIB })}${K.fin([140, 29], [152, 31.6], [[142, 23], [147, 20.6], [152, 22], [154, 29]], FIN, { soft: 1, rib: RIB })}
      ${K.fin([118, 64.4], [132, 61.6], [[120, 71], [126, 74], [132, 72], [136, 63]], FIN, { soft: 1, rib: RIB })}
      ${K.body(B, GR, `${K.F("M0,0 H200 V40 C150,32 80,30 0,36Z", BK)}${K.F("M0,52 C50,62 130,60 200,46 V90 H0Z", BE)}${K.F("M10,56 C50,64 100,63 160,54 L160,57 C100,66 50,67 10,60Z", FR, .6)}${K.clip("M50,0 H200 V90 H50Z", K.scales(51, 188, 20, 68, 2.3, SC, HI))}${sp}`)}
      ${K.L([36, 40, 44, 48, 52].map(sl).join(" "), RIB, 1.4 * K.m, .85)}
      ${K.fin([52, 58], [66, 61], [[56, 70], [62, 80], [72, 80], [76, 64]], FIN, { soft: 1, rib: RIB })}
      ${K.eye(22, 37.4, 3.3, "#cfe4f2")}${K.mouth("M6,50.4 Q13,53.6 22,51.6")}${K.blush(28, 47, 3)}`;
  }

  // ---- the hagfish: a soft pink eel-like fish in a gentle S, a frill of fin round its tail, little whiskers round its
  // mouth, small kind eyes and a pearly row of dots down its side ----
  function hagfish(K, mini) {
    const PK = "#dca2a6", BK = "#c48892", BE = "#f2c9c6", FIN = "#e6b2b4", BAND = "#f2cfcf", RIB = "#b87880", POR = "#fff0ea", SC = "#c48e94", HI = "#f2cfcf";
    const R = mini ? K.ribbon([[14, 34], [36, 28], [60, 36], [84, 46], [106, 40]], K.table([[0, 6.6], [.06, 8.4], [.25, 9], [.75, 8], [.92, 5.6], [1, 1.8]]), 60, 2)
      : K.ribbon([[14, 32], [52, 25], [92, 33], [132, 40], [176, 30]], K.table([[0, 6.6], [.04, 8.4], [.2, 9], [.8, 8.4], [.94, 6], [1, 1.8]]), 90, 2);
    const fold = (side) => { const b = [], o = []; const N = mini ? 6 : 10; for (let i = 0; i <= N; i++) { const u = .7 + .3 * i / N, a = R.at(Math.min(.995, u)), e = side < 0 ? a.top : a.bot, h = 5.6 * Math.sin(Math.PI * Math.min(1, (u - .7) / .3 * .9 + .05));
      b.push([e[0] - a.nm[0] * side * 1.4, e[1] - a.nm[1] * side * 1.4]); o.push([e[0] + a.nm[0] * side * h, e[1] + a.nm[1] * side * h]); } return K.ridge(b, o, FIN, { band: BAND, rib: RIB, soft: 1 }); };
    const back = []; for (let i = 0; i <= 40; i++) { const a = R.at(i / 40 * 1.02 - .01); back.push(K.lerp(a.top, a.bot, -.3)); }
    for (let i = 40; i >= 0; i--) { const a = R.at(i / 40 * 1.02 - .01); back.push(K.lerp(a.top, a.bot, .3)); }
    const belly = []; for (let i = 0; i <= 40; i++) { const a = R.at(i / 40 * 1.02 - .01); belly.push(K.lerp(a.top, a.bot, .7)); }
    for (let i = 40; i >= 0; i--) { const a = R.at(i / 40 * 1.02 - .01); belly.push(K.lerp(a.top, a.bot, 1.3)); }
    const pores = []; for (let u = .14; u < .8; u += mini ? .09 : .04) { const a = R.at(u); pores.push(K.lerp(a.top, a.bot, .68)); }
    const n0 = R.at(0), whisk = [[-.6, -5, 3], [-.2, -6.4, .8], [.25, -6, -1.6], [.6, -4.6, -3.6]].map(([f, dx, dy]) => { const p = K.lerp(n0.top, n0.bot, .5 + f * .5); return K.taper([p, [p[0] + dx * 1.1, p[1] + dy * .8], [p[0] + dx * 1.9, p[1] + dy * 1.8]], mini ? 4.6 : 3.8, mini ? 3.4 : 2.8, "#f4c8c4", 1.2 * K.m); }).join("");
    const hd = R.at(mini ? .07 : .045), eyeP = K.lerp(hd.top, hd.bot, .36), m0 = K.lerp(n0.top, n0.bot, .72), m1 = K.lerp(R.at(mini ? .05 : .03).top, R.at(mini ? .05 : .03).bot, .78);
    return `${whisk}${fold(-1)}${fold(1)}
      ${K.body(R.d, PK, `${K.F(K.sm(back), BK)}${K.F(K.sm(belly), BE)}${K.skin(0, 200, 0, 70, 5, BK, .35)}${pores.map((p) => K.Co(p[0], p[1], mini ? 1.4 : 1.05, POR, .7 * K.m)).join("")}`)}
      ${K.eye(eyeP[0], eyeP[1], mini ? 2.4 : 2.6, "#f4dcd8")}${K.mouth(`M${K.pt(m0)} Q${K.pt([(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2 + 1.6])} ${K.pt(m1)}`)}${K.blush(eyeP[0] + 6, eyeP[1] + 6, 2.6)}`;
  }

  // ---- data + drawings: name, fact, tier, zone and size live here with each drawing (group 5) ----
  const g = 5, D = (zone, tier, size, name, fact, more) => Object.assign({ group: g, zone, tier, size, name, fact }, more || {});
  DEEP.add({
    // the open ocean
    sailfish: { data: D("open", "rare", "long", "Sailfish", "One of the fastest fish in the sea. It raises the great sail on its back to round up little fish, then folds it flat to zoom."),
      box: [232, 112], art: (K) => sailfish(S(K)) },
    flyingfish: { data: D("open", "common", "small", "Flying Fish", "Glides over the waves on its wing-like fins, sometimes farther than a football field, to get away from hungry fish below."),
      box: [134, 74], art: (K) => flyingfish(S(K)) },
    mahimahi: { data: D("open", "common", "large", "Mahi-mahi", "Its name means \"strong strong\" in Hawaiian. It shines gold, green and blue, and can change its colours in a flash."),
      box: [176, 90], art: (K) => mahimahi(S(K)) },
    bluefintuna: { data: D("open", "uncommon", "large", "Bluefin Tuna", "Keeps itself warmer than the sea around it and tucks its fins into neat slots to swim faster. Some cross a whole ocean."),
      box: [178, 88], art: (K) => bluefin(S(K)) },
    manowar: { data: D("open", "uncommon", "medium", "Portuguese Man o' War", "Not one animal but a whole team living together. Its blue balloon floats on top of the sea and catches the wind like a sail."),
      box: [118, 150], art: (K) => manowar(S(K), 150), mini: { box: [118, 108], art: (K) => manowar(S(K), 108) } },
    glaucus: { data: D("open", "rare", "small", "Blue Glaucus", "A blue sea slug smaller than your thumb. It floats upside down on the sea, held up by a gulp of air in its tummy."),
      box: [128, 76], art: (K) => glaucus(S(K)) },
    velella: { data: D("open", "common", "small", "By-the-wind Sailor", "A little blue raft with a sail on top. It can't steer, so it goes wherever the wind blows, sometimes thousands at a time."),
      box: [104, 92], art: (K) => velella(S(K)) },
    flowerhat: { data: D("open", "uncommon", "medium", "Flower Hat Jelly", "Wears its tentacles curled up all over its bell, like a hat covered in flowers, and their tips shine pink and green."),
      box: [116, 130], art: (K) => flowerhat(S(K), 130), mini: { box: [116, 116], art: (K) => flowerhat(S(K), 104) } },
    // the extra deep
    giantsquid: { data: D("twilight", "rare", "long", "Giant Squid", "Has the biggest eyes of any animal, as big as dinner plates. Nobody took a picture of a living one in the deep until 2004.", { w: .5 }),
      box: [320, 116], art: (K) => giantsquid(S(K), false), mini: { box: [156, 104], art: (K) => giantsquid(S(K), true) } },
    strawberrysquid: { data: D("twilight", "uncommon", "medium", "Strawberry Squid", "Speckled with tiny lights like a strawberry's seeds. One eye is big for looking up, the other small for looking down."),
      box: [100, 128], art: (K) => strawberry(S(K), 128), mini: { box: [100, 112], art: (K) => strawberry(S(K), 112) } },
    chickenmonster: { data: D("trench", "uncommon", "medium", "Headless Chicken Monster", "A sea cucumber that swims! Pink and see-through, it flaps its frilly veil to fly over the deep sea floor."),
      box: [124, 92], art: (K) => chicken(S(K)) },
    flashlightfish: { data: D("twilight", "common", "small", "Flashlight Fish", "Carries little lamps under its eyes, full of glowing bacteria. It blinks them on and off to talk to its friends."),
      box: [112, 66], art: (K) => flashlight(S(K)) },
    cookiecutter: { data: D("twilight", "common", "small", "Cookiecutter Shark", "A shark about as long as your arm that takes neat round bites, like a cookie cutter. Its tummy glows, all but a dark collar."),
      box: [144, 50], art: (K) => cookiecutter(S(K)) },
    seatoad: { data: D("trench", "common", "small", "Sea Toad", "Walks along the sea floor on its fins like little legs, and can puff itself up with water to look bigger."),
      box: [122, 92], art: (K) => seatoad(S(K)) },
    lizardfish: { data: D("trench", "uncommon", "medium", "Deep-sea Lizardfish", "Lies very still on the deep sea floor with its long mouth ready, waiting for supper to swim past."),
      box: [176, 58], art: (K) => lizardfish(S(K)) },
    flytrap: { data: D("trench", "common", "small", "Venus Flytrap Anemone", "Looks just like the plant it is named after. It opens wide to catch bits drifting by, then folds shut."),
      box: [100, 122], art: (K) => flytrap(S(K)) },
    greenlandshark: { data: D("twilight", "rare", "large", "Greenland Shark", "May live for 400 years, longer than any other animal with a backbone. It swims very slowly through icy water."),
      box: [222, 82], art: (K) => greenland(S(K)) },
    hagfish: { data: D("trench", "common", "medium", "Hagfish", "Has no jaws and four little hearts, and it can tie itself in a knot to wriggle free."),
      box: [190, 56], art: (K) => hagfish(S(K), false), mini: { box: [120, 64], art: (K) => hagfish(S(K), true) } },
  });
})();
