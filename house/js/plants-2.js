/* Conservatory plants, group 2: flowers and oddities (2026-12-30). 25 plants in the house plant style
 * (Storybook naturalist: house/js/plant-kit.js, rules in docs/playbooks/plants.md), registered with house/js/plants.js.
 * Load after sea-kit.js, plant-kit.js and plants.js.
 *
 * Each plant: PLANTS.add(id, { name, fact, zone, size, rare?, group: 2, box: [w, h] }, (K) => svg)
 *   art(K) returns a whole <svg viewBox="0 0 w h" width="w" height="h"> (1 px a unit). Every plant is drawn at the one
 *   shared scale, standing on its box's bottom: show it at 1.1 px a unit (big) or .3 (the 70 px miniature, K.mini) by
 *   rewriting width / height from box. house/plant-sheet-2.html is the review sheet. */
(function () {
  "use strict";
  const PK = window.PLANT_KIT, PL = window.PLANTS;
  const rad = (a) => a * Math.PI / 180;
  const reg = (id, data, box, art) => PL.add(id, Object.assign({ group: 2, box }, data), (K) =>
    `<svg viewBox="0 0 ${box[0]} ${box[1]}" width="${box[0]}" height="${box[1]}" xmlns="http://www.w3.org/2000/svg">${art(K)}</svg>`);

  // a drooping arc (as in plant-study.js): from base at ang0 degrees (-90 = up), L long, bending droop degrees down
  function arc(base, ang0, L, droop, k = 6) {
    const pts = [base]; let a = ang0, p = base; const sg = Math.cos(rad(ang0)) >= 0 ? 1 : -1;
    for (let i = 0; i < k; i++) { a += sg * droop / k; p = [p[0] + Math.cos(rad(a)) * L / k, p[1] + Math.sin(rad(a)) * L / k]; pts.push(p); }
    return pts;
  }
  const W0 = "#6aa3ad", W1 = "#8fc2c4", W2 = "#4f8b97";
  // open water seen from a low 3/4 view: a wide sheet with a soft wavy far edge and a few ripples (never an oval dish)
  function water(K, x0, x1, y0, y1, rip = []) {
    const w = x1 - x0, ym = (y0 + y1) / 2;
    if (K.bare) return "";   // the room: the plant stands in the Conservatory's own pond (one water for all)
    const d = K.sm([[x0 + 2, ym], [x0 + 10, y0 + 5], [x0 + w * .22, y0 + 1], [x0 + w * .4, y0 + 3], [x0 + w * .58, y0], [x0 + w * .78, y0 + 2.4], [x1 - 9, y0 + 5], [x1 - 1, ym],
      [x1 - 9, y1 - 1.6], [x0 + w * .5, y1], [x0 + 9, y1 - 1.6]]);
    const r1 = rip.length ? rip : [[x0 + w * .08, y1 - 7, w * .22], [x0 + w * .62, y1 - 5, w * .26], [x0 + w * .74, y0 + 7, w * .14], [x0 + w * .06, y0 + 7, w * .12]];
    const R = r1.map(([x, y, l]) => `M${K.n(x)},${K.n(y)} Q${K.n(x + l / 2)},${K.n(y + 2.4)} ${K.n(x + l)},${K.n(y)}`);
    return `<ellipse cx="${K.n((x0 + x1) / 2)}" cy="${K.n(y1 - .4)}" rx="${K.n(w * .44)}" ry="2.4" fill="#5a3e2a" opacity=".14"/>` + K.F(d, W0) + K.clip(d, K.ribs(R, W1, 1.6, .9)) + K.outline(d, K.FW * .8);
  }
  const ripple = (K, x, y, rx) => `<ellipse cx="${K.n(x)}" cy="${K.n(y)}" rx="${K.n(rx)}" ry="${K.n(rx * .22)}" fill="${W1}"/>`;
  // a closed shape from points: fill, markings clipped inside, outline
  const shape = (K, pts, col, inside = "", ow) => { const d = K.sm(pts); return K.F(d, col) + (inside ? K.clip(d, typeof inside === "function" ? inside(d) : inside) : "") + K.outline(d, ow || K.FW * .9); };
  const ell = (K, cx, cy, rx, ry, col, w) => `<ellipse cx="${K.n(cx)}" cy="${K.n(cy)}" rx="${K.n(rx)}" ry="${K.n(ry)}" fill="${col}"${w === 0 ? "" : ` stroke="${K.INK}" stroke-width="${K.n((w || .9) * K.m)}"`}/>`;
  const ellPts = (cx, cy, rx, ry, n = 40, rot = 0, wob) => { const r = rad(rot), out = []; for (let i = 0; i < n; i++) { const t = Math.PI * 2 * i / n, k = wob ? 1 + wob(t) : 1, x = Math.cos(t) * rx * k, y = Math.sin(t) * ry * k;
    out.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]); } return out; };
  // a moss bed in a stone dish (bog plants)
  const mossDish = (K, cx, y, w, h, mound = 6) => K.pot(cx, y, w, h, "stone", { soil: "#6f8f4a", mound, moundIn: K.mini ? "" : K.speckle(cx - w / 2, cx + w / 2, y - mound - 2, y + 4, 4.4, "#8fae5c", .9, .8) });

  // ================================================================ 1. Lotus
  // Nelumbo nucifera: round blue-green leaves held up ABOVE the water on stalks (the stalk meets the middle of the
  // leaf), one floating; a big cup flower of broad pointed petals, cream at the base and blush at the tips, round a
  // flat-topped yellow seed pod; a bud and a ripe green seed head on their own stalks.
  function lotusPad(K, cx, cy, rx, ry, f = {}) {
    const C = ["#6f9c70", "#94bd8e", "#4d7a55"], pts = ellPts(cx, cy, rx, ry, 44, f.rot || 0, (t) => .035 * Math.sin(t * 7 + (f.ph || 0)));
    const nv = [cx + (f.nx || 0), cy + (f.ny || 0)], d = K.sm(pts), nV = K.mini ? 9 : 17;
    let v = ""; for (let i = 0; i < nV; i++) { const q = pts[Math.round(i * pts.length / nV) % pts.length]; v += `M${K.pt(nv)} Q${K.pt(K.lerp(nv, q, .5).map((a, j) => a + (j ? -1 : 0)))} ${K.pt(K.lerp(nv, q, .94))} `; }
    const half = `M${K.pt([nv[0], cy - ry * 2])} L${K.pt([nv[0], cy + ry * 2])} L${K.pt([cx - rx * 1.3, cy + ry * 2])} L${K.pt([cx - rx * 1.3, cy - ry * 2])}Z`;
    let inside = K.F(half, C[1]) + K.carve(v, C[2], K.mix(C[0], "#fffdf8", .35), [1, 0], 1, .75);
    if (!K.mini) inside += K.speckle(cx - rx, cx + rx, cy - ry, cy + ry, 5.4, C[1], .6, .5);
    inside += K.insetLine(pts.slice(2, 22), [cx, cy], .86, K.mix(C[0], "#fffdf8", .4)) + K.C(nv[0], nv[1], K.mini ? 2 : 1.6, "#b7cf8e");
    return K.F(d, C[0]) + K.clip(d, inside) + K.outline(d, K.FW * .9);
  }
  reg("lotus", { name: "Sacred lotus", zone: "pond", size: "m",
    fact: "Lotus leaves shed water so well that raindrops roll off and carry the dust away with them: a self-cleaning leaf." }, [224, 232], (K) => {
    let s = water(K, 4, 220, 194, 230);
    const stalk = (pts, w = 3) => K.stem(pts, w, w * .8, "#7f9c58", { band: "#9cb873" });
    // the floating leaf, then the stalks, then the raised leaves
    s += ripple(K, 168, 210, 40) + lotusPad(K, 168, 206, 38, 8.4, { nx: -2, ph: 1 });
    s += stalk([[62, 214], [60, 170], [62, 124]], 3.2) + stalk([[184, 204], [182, 180], [178, 154]], 2.8);
    s += stalk([[44, 214], [42, 150], [38, 92]], 2.4) + stalk([[146, 214], [148, 150], [152, 78]], 2.4);
    s += ripple(K, 62, 214, 9) + ripple(K, 44, 215, 6);
    s += lotusPad(K, 178, 150, 32, 10, { nx: 1, ny: 1, ph: 2.2 }) + lotusPad(K, 62, 120, 44, 13.5, { nx: 2, ny: 1 });
    // the ripe seed head (a flat-topped green cone with a few seeds), on the left
    s += shape(K, [[28, 86], [30, 93], [36.6, 101], [39.4, 101], [46, 93], [48, 86]], "#9fb46a", (d) => K.F("M38,80 H52 V104 H38Z", "#b6c77c"));
    s += ell(K, 38, 86, 10, 3.6, "#b9c97c") + [[34, 86], [38, 84.6], [42, 86.4], [37, 87.6]].map(([x, y]) => K.C(x, y, K.mini ? 1.4 : 1.1, "#6f8a45")).join("");
    // the bud: a closed pointed teardrop of petals with green bracts at its base
    const BUD = "#ecbcc0", BUDB = "#f4dfc8";
    s += shape(K, [[152, 50], [158, 60], [160, 70], [156, 78], [148, 78], [144, 70], [146, 60]], BUD, K.F("M140,66 H164 V82 H140Z", BUDB) + K.L("M150,56 Q147,68 149,78 M154,56 Q158,68 155,78", "#d6979e", K.mini ? 1.2 : .9, .9));
    s += K.petal([152, 80], -128, 8, 3, "#8aa860", { shape: "lance" }) + K.petal([152, 80], -52, 8, 3, "#8aa860", { shape: "lance" });
    // the flower: back petals, the seed pod with its fringe of stamens, front petals
    const fx = 112, fy = 98, PET = "#efc2c6", PB = "#f6e3c8", PV = "#d9979f", fk = K.mini ? 1.2 : 1;
    s += stalk([[114, 214], [113, 160], [fx, fy + 4]], 3);
    const pf = { shape: "elliptic", band: PB, bandK: .56, bandW: .78, veins: 3, vein: PV, tipX: 2 };
    [[-122, 31], [-90, 33], [-58, 31]].forEach(([a, l]) => { s += K.petal([fx, fy], a, l * fk, 10.5 * fk, "#e9b3b9", pf); });
    const py = fy - 23 * fk;
    s += shape(K, [[fx - 9 * fk, py], [fx - 5 * fk, py + 11 * fk], [fx + 5 * fk, py + 11 * fk], [fx + 9 * fk, py]], "#d4c95a");
    if (!K.mini) s += K.L([-8, -5, -2, 2, 5, 8].map((x) => `M${fx + x},${py + 2} l${x * .25},-4`).join(" "), "#e9b44c", 1.2, 1);
    s += ell(K, fx, py, 9 * fk, 3.2 * fk, "#e6d670") + [[-4, -.4], [0, -1.2], [4, -.2], [-1, 1]].map(([x, y]) => K.C(fx + x * fk, py + y * fk, K.mini ? 1.2 : .9, "#a9a142")).join("");
    [[-165, 26], [-140, 31], [-40, 31], [-15, 26]].forEach(([a, l]) => { s += K.petal([fx, fy], a, l * fk, 10 * fk, PET, pf); });
    s += K.petal([fx, fy + 1], -92, 17 * fk, 9 * fk, PET, Object.assign({}, pf, { veins: 2 }));
    s += K.petal([fx, fy + 2], 150, 9, 3.6, "#8aa860", { shape: "lance" }) + K.petal([fx, fy + 2], 30, 9, 3.6, "#8aa860", { shape: "lance" });
    return s;
  });

  // ================================================================ 2. Sacred blue water lily
  // Nymphaea caerulea: flat round pads with one deep notch lying ON the water, and a star of narrow pointed sky-blue
  // petals held a little above it, a gold heart; a pointed bud.
  function lilyPad(K, cx, cy, rx, ry, notch, f = {}) {
    const C = f.c || ["#5f9450", "#80ae66", "#44733e"], n = 40, pts = [], na = notch * Math.PI;
    for (let i = 0; i <= n; i++) { const t = na + .12 + (Math.PI * 2 - .24) * i / n; pts.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
    pts.push([cx + Math.cos(na) * rx * .08, cy + Math.sin(na) * ry * .08]);
    const d = K.sm(pts); let v = ""; const nV = K.mini ? 6 : 11;
    for (let i = 1; i < nV; i++) { const t = na + Math.PI * 2 * i / nV, q = [cx + Math.cos(t) * rx * .9, cy + Math.sin(t) * ry * .9]; v += `M${K.n(cx)},${K.n(cy)} Q${K.pt(K.lerp([cx, cy], q, .5).map((a, j) => a + (j ? -.6 : 0)))} ${K.pt(q)} `; }
    const half = `M${K.n(cx)},${K.n(cy - ry * 2)} V${K.n(cy + ry * 2)} H${K.n(cx - rx * 1.3)} V${K.n(cy - ry * 2)}Z`;
    let inside = K.F(half, C[1]) + K.carve(v, C[2], K.mix(C[0], "#fffdf8", .35), [1, 0], .9, .7);
    if (!K.mini) inside += K.speckle(cx - rx, cx + rx, cy - ry, cy + ry, 5.2, C[1], .6, .5);
    inside += K.insetLine(pts.slice(3, 22), [cx, cy], .84, K.mix(C[0], "#fffdf8", .4));
    return ripple(K, cx, cy + ry * .7, rx * 1.05) + K.F(d, C[0]) + K.clip(d, inside) + K.outline(d, K.FW * .85);
  }
  reg("bluelily", { name: "Sacred blue water lily", zone: "pond", size: "s",
    fact: "The blue lily of ancient Egypt opens every morning and closes after lunch, so painters made it a sign of the sun." }, [196, 178], (K) => {
    let s = water(K, 4, 192, 130, 176, [[14, 168, 34], [120, 170, 40], [150, 138, 26], [12, 138, 20]]);
    const pk = K.mini ? 1.5 : 1;
    s += lilyPad(K, 56, 154, 40, 9.6 * pk, .32) + lilyPad(K, 148, 162, 34, 8 * pk, .7);
    // the bud on its stalk, standing well clear of the water
    s += ripple(K, 152, 158, 7) + K.stem([[152, 158], [153, 134], [154, 108]], 2.6, 2.3, "#7d9a5a", { band: "#99b675" });
    s += shape(K, [[154, 70], [160, 86], [161, 102], [157, 111], [151, 111], [147, 102], [148, 86]], "#7fa0c9", K.F("M140,101 H170 V116 H140Z", "#7d9a5a") + K.L("M154,76 Q151,96 153,111 M156,78 Q158,96 156,109", "#5f80b0", K.mini ? 1.2 : .9, .9));
    // the flower: held up on its stalk, green sepals behind, two tilted rings of broad blue petals (a cup), a gold heart
    const fx = 92, fy = K.mini ? 92 : 98, fk = K.mini ? 2.2 : 1.4, BL = "#86a8de", BB = "#bcd0f0", BV = "#5f84c4";
    s += ripple(K, 94, 150, 9) + K.stem([[94, 150], [96, 124], [fx, fy + 3]], 3, 2.6, "#7d9a5a", { band: "#99b675" });
    s += K.ring(fx, fy, 4, 20 * fk, 5.4 * fk, "#7f9d62", { tilt: .66, rot: -45, shape: "lance", band: "#9ab87a" });
    s += K.ring(fx, fy, 10, 23 * fk, 6.2 * fk, BL, { tilt: .66, rot: -72, shape: "lance", band: BB, bandW: .5, veins: 1, vein: BV });
    s += K.ring(fx, fy - 3 * fk, 8, 18 * fk, 5 * fk, "#7598d6", { tilt: .58, rot: -90, shape: "lance", band: "#a9c1ec" });
    s += K.ring(fx, fy - 5 * fk, 9, 7 * fk, 2.2 * fk, "#e9b44c", { tilt: .6, rot: -80, shape: "lance", band: "#f3cf72" });
    s += ell(K, fx, fy - 6 * fk, 4 * fk, 1.9 * fk, "#f3cf72");
    return s;
  });

  // ================================================================ 3. Papyrus
  // Cyperus papyrus: a dense clump of tall smooth stems rising straight out of the water's edge, each topped by an
  // open fountain of fine green rays that arch out and droop at the ends, with little brown flower tufts at the tips.
  // Each ray is a thin outlined line (no closed disc), a few green bracts at the top of the stem.
  function umbel(K, c, R, f = {}) {
    const nR = K.mini ? 11 : 21, a0 = 188, a1 = 352, C = f.c || ["#79a653", "#9cc472", "#557f3c"];
    const rays = []; for (let i = 0; i < nR; i++) { const a = rad(a0 + (a1 - a0) * i / (nR - 1) + (i % 2 ? 4 : -2)), r = R * (i % 3 === 1 ? .88 : 1), up = -Math.sin(a);
      const end = [c[0] + Math.cos(a) * r, c[1] - up * r * .78 + r * .5 * (1 - up)], ctl = [c[0] + Math.cos(a) * r * .62, c[1] - up * r * .9 - r * .08];
      rays.push({ d: `M${K.pt(c)} Q${K.pt(ctl)} ${K.pt(end)}`, end, up }); }
    rays.sort((p, q) => q.up - p.up);
    let s = K.L(rays.map((r) => r.d).join(" "), K.INK, (K.mini ? 2.2 : 2.3) * K.m, 1) + rays.map((r, i) => K.L(r.d, i % 2 ? C[0] : C[1], (K.mini ? 1.25 : 1.1) * K.m, 1)).join("");
    // the little brown flower tufts at the ray tips
    s += rays.map((r) => `<ellipse cx="${K.n(r.end[0])}" cy="${K.n(r.end[1])}" rx="${K.n(K.mini ? 2.2 : 1.7)}" ry="${K.n(K.mini ? 1.5 : 1.1)}" fill="#b08a4e" stroke="${K.INK}" stroke-width="${K.n(.6 * K.m)}"/>`).join("");
    s += [-150, -30, -115, -65].map((a) => K.petal(c, a, R * .2, R * .05, C[2], { shape: "lance", edge: false })).join("");
    return s;
  }
  reg("papyrus", { name: "Papyrus", zone: "pond", size: "l",
    fact: "Ancient Egyptians sliced papyrus stems into strips and pressed them into sheets to write on. Our word paper comes from its name." }, [212, 292], (K) => {
    let s = water(K, 4, 208, 252, 290, [[14, 282, 40], [150, 284, 44], [170, 260, 26]]);
    const heads = [
      [100, 34, 30, 1, 1], [64, 58, 27, 1, 1], [140, 52, 28, 1, 1], [30, 98, 25, 1, 0], [176, 92, 25, 1, 1],
      [84, 102, 24, 0, 1], [122, 96, 24, 0, 0], [52, 146, 22, 0, 1], [154, 140, 22, 0, 0],
    ].filter((h) => !K.mini || h[4]);
    const BK = ["#689748", "#87b462", "#4b7535"];
    heads.forEach(([x, y, R, back], i) => { const b = [96 + (x - 104) * .12, 270], mid = [K.lerp(b, [x, y], .5)[0] - (x - b[0]) * .12, K.lerp(b, [x, y], .5)[1]];
      s += K.stem([b, mid, [x, y]], 3, 2, back ? "#6a964c" : "#78a456", { band: "#94bd6e", ow: K.FW * .7 }); });
    heads.forEach(([x, y, R, back]) => { s += umbel(K, [x, y], R, { c: back ? BK : null }); });
    // the clump's base at the water: brown leaf sheaths round the stems, a ripple
    s += ripple(K, 98, 272, 26) + [[86, -112], [92, -100], [98, -90], [104, -80], [110, -70]].map(([x, a]) => K.petal([x, 272], a, 18, 3.4, "#a8824e", { shape: "lance", band: "#c29d64" })).join("");
    return s;
  });

  // ================================================================ 4. Cape sundew
  // Drosera capensis: a rosette of long narrow leaves on green stalks, the blades thick with short red tentacles,
  // each tipped with a bead of sticky dew; a tall slim flower stalk with a few small rosy flowers and a curled tip.
  reg("sundew", { name: "Cape sundew", zone: "floor", size: "s",
    fact: "Those sparkly beads on a sundew are sticky glue, not water. A leaf can slowly curl right around a tiny snack." }, [176, 168], (K) => {
    const P = K.pot(88, 128, 62, 40, "terracotta"), by = P.soilY, RED = "#b8473f", DEW = "#f3dfcf";
    let s = P.soil;
    // the flower stalk (behind the leaves): slim, tall, curled over at the tip with buds
    s += K.stem([[92, by], [96, 80], [104, 40], [116, 20], [124, 22], [126, 30]], 2.4, 1.8, "#7f9a52", { ow: K.FW * .55 });
    const fl = (x, y) => K.ring(x, y, 5, 6, 3.3, "#dca1c0", { shape: "round", tilt: .85, band: "#ebc3d6" }) + K.C(x, y, K.mini ? 1.6 : 1.3, "#e9c04c");
    s += K.stem([[103, 44], [97, 40], [94, 36]], 1.8, 1.5, "#7f9a52", { ow: K.FW * .5 }) + K.stem([[110, 28], [108, 22], [104, 18]], 1.8, 1.5, "#7f9a52", { ow: K.FW * .5 });
    s += fl(94, 36) + fl(104, 17) + ell(K, 126.4, 31, 2.2, 2.6, "#cf9ab2", .7);
    // long narrow upright leaves; two curl over at the tip. Each blade carries short red tentacles, each with a bead of
    // amber dew, leaning towards the tip (a few, distinct, never a fringe of legs)
    const leaves = [[-146, 70, 14, 0], [-126, 80, 8, 1], [-106, 86, 4, 0], [-90, 82, 2, 0], [-72, 86, 4, 1], [-54, 78, 10, 0], [-34, 68, 16, 0]];
    leaves.forEach(([a, L, dr, curl]) => {
      let pts = arc([88 + Math.cos(rad(a)) * 3, by], a, L, dr, 6);
      if (curl) { const e = pts[pts.length - 1], g = pts[pts.length - 2], T = [(e[0] - g[0]) / Math.hypot(e[0] - g[0], e[1] - g[1]), (e[1] - g[1]) / Math.hypot(e[0] - g[0], e[1] - g[1])], sd = Math.cos(rad(a)) > 0 ? 1 : -1, N = [-T[1] * sd, T[0] * sd];
        pts = pts.concat([[e[0] + T[0] * 4 + N[0] * 2, e[1] + T[1] * 4 + N[1] * 2], [e[0] + T[0] * 5 + N[0] * 6, e[1] + T[1] * 5 + N[1] * 6]]); }
      const R = K.along(pts, 40), stalkP = [0, .14, .3].map((u) => R.at(u).p), lam = [.28, .45, .62, .78, .9, 1].map((u) => R.at(u).p);
      s += K.stem(stalkP, 2.2, 1.8, "#86a552");
      const W = 3.2, S = K.leafShape(lam, W, { shape: "strap" });
      let ten = "", ins = "";
      // irregular little clusters, mostly on the upper face, uneven lengths and gaps (never an even row of legs)
      const hz = (a + L) * 7.3, spots = K.mini ? [[.3, 1, 1], [.7, -1, .9], [.9, 1, .8]] : [[.14, 1, .8], [.22, 1, 1.1], [.4, -1, .7], [.55, 1, 1], [.62, 1, .7], [.8, -1, .9], [.92, 1, .6]];
      spots.forEach(([u0, sd0, ln], k) => { const u = Math.min(.96, u0 + ((hz * (k + 3)) % 7) / 140), sd = (Math.floor(hz) + k) % 5 === 0 ? -sd0 : sd0, q = S.R.at(u), e0 = [q.p[0] + q.nm[0] * sd * W * .3, q.p[1] + q.nm[1] * sd * W * .3],
          len = ln * (K.mini ? 2.8 : 3.4), e1 = [e0[0] + (q.nm[0] * sd * .7 + q.T[0] * .7) * len, e0[1] + (q.nm[1] * sd * .7 + q.T[1] * .7) * len];
        ten += K.L(`M${K.pt(e0)} L${K.pt(e1)}`, RED, (K.mini ? 1.3 : .9), 1) + K.Co(e1[0], e1[1], K.mini ? 1.4 : 1.1, "#f0c25a", .5) + (K.mini ? "" : K.C(e1[0] - .4, e1[1] - .4, .4, DEW)); });
      if (!K.mini) [.3, .48, .7, .86].forEach((u, k) => { const q = S.R.at(u), sd = k % 2 ? 1 : -1; ins += K.C(q.p[0] + q.nm[0] * sd * W * .3, q.p[1] + q.nm[1] * sd * W * .3, .7, RED, .8); });
      s += ten + K.leaf(lam, W, "#93b452", { shape: "strap", light: "#afca70", veins: 0, tex: false, rib: "#b9634a", rw: 1, inside: ins });
    });
    return s + P.front;
  });

  // ================================================================ 5. Butterwort
  // Pinguicula: a flat star of soft, fleshy, yellow-green leaves lying on the soil with their edges rolled up a little,
  // and violet flowers on slim stalks, each with a pale throat and a spur behind.
  function violetBloom(K, c, r, f = {}) {
    const sx = f.sx || .78, map = (q) => [c[0] + (q[0] - c[0]) * sx, q[1]], col = "#9a78cf", pv = { band: "#c1aee6", bandK: .6, bandW: .62, veins: 2, vein: "#6f50a6", map, shape: "obovate", edge: false };
    let s = K.stem([c, [c[0] + (f.d || 1) * r * .7, c[1] - r * .1], [c[0] + (f.d || 1) * r * 1.25, c[1] + r * .3]], r * .3, r * .16, "#8a6cc0", { ow: K.FW * .6 });
    s += K.petal(c, -118, r * .82, r * .36, col, pv) + K.petal(c, -62, r * .82, r * .36, col, pv);
    s += K.petal(c, 160, r * .95, r * .42, col, pv) + K.petal(c, 20, r * .95, r * .42, col, pv) + K.petal(c, 90, r * 1.12, r * .5, col, pv);
    s += ell(K, c[0], c[1] + r * .08, r * .22 * sx, r * .26, "#f2e6c4", .7) + (K.mini ? "" : K.L(`M${K.n(c[0])},${K.n(c[1] + r * .1)} v${K.n(r * .4)}`, "#7f9a52", .7, .9));
    return s;
  }
  reg("butterwort", { name: "Butterwort", zone: "floor", size: "s",
    fact: "Butterwort leaves feel greasy, like butter, which is how it got its name. In Norway they were once used to thicken milk." }, [164, 136], (K) => {
    const P = K.pot(84, 108, 92, 32, "celadon"), by = P.soilY, c = [82, by - 1];
    const C = ["#a8c25a", "#c6da84", "#86a246"], map = (q) => [q[0], c[1] + (q[1] - c[1]) * .42];
    const lf = (a, L) => { const t = [c[0] + Math.cos(rad(a)) * L, c[1] + Math.sin(rad(a)) * L], m = K.lerp(c, t, .5);
      return K.leaf([c, m, t], 13.5, C[0], { shape: "obovate", light: C[1], lightSide: Math.cos(rad(a)) > 0 ? -1 : 1, veins: 0, rib: C[2], rw: .8, map, fleck: 4.4 }); };
    let s = P.soil;
    // flower stalks first (behind), each flower nodding a little
    const st = { ow: K.FW * .55 };
    s += K.stem([[80, by - 2], [72, 70], [58, 36], [54, 26]], 2.6, 2, "#8a8452", st) + K.stem([[88, by - 2], [98, 80], [112, 54], [116, 46]], 2.6, 2, "#8a8452", st) + K.stem([[84, by - 2], [87, 76], [91, 56]], 2.2, 1.8, "#8a8452", st);
    s += shape(K, [[91, 46], [95, 53], [93, 58], [89, 57], [88, 51]], "#9a78cf", K.F("M86,54 H98 V60 H86Z", "#7f9a52"));
    const back = [-176, -150, -128, -98, -74, -50, -20], front = [8, 40, 68, 112, 142, 170];
    back.forEach((a, i) => { s += lf(a, [36, 42, 33, 40, 44, 34, 39][i]); });
    s += P.front;
    front.forEach((a, i) => { s += lf(a, [30, 40, 44, 38, 42, 31][i]); });
    s += violetBloom(K, [54, 22], 13, { d: 1 }) + violetBloom(K, [116, 46], 12, { d: -1 });
    return s;
  });

  // ================================================================ 6. Cobra lily
  // Darlingtonia californica: a clump of tall twisted tubes rising from a mossy bog, each swelling into a round hood
  // bent forward, dotted with pale see-through windows and red veins, a small flared red-orange flap under its mouth.
  function cobra(K, x0, by, H, d, k = 1, f = {}) {
    const T = [x0 + d * 3 * k + (f.lean || 0), by - H], TUBE = "#8db35a", HOOD = "#a6c46c", VEIN = "#b0603e";
    // tube and hood are ONE silhouette (K.unite): the tube swells up into the hood, which arches forward
    const tp = [[x0, by], [x0 - d * 3 * k, by - H * .35], [x0 + d * 2 * k, by - H * .7], [T[0], T[1] + 4 * k]], tube = K.taperD(tp, 3 * k * (K.mini ? 1.15 : 1), 11 * k);
    const hc = [T[0] + d * 4 * k, T[1] - 7 * k], q = (x, y) => [hc[0] + d * x * k, hc[1] + y * k];
    const hd = K.sm([q(-9.4, 12), q(-10, 2), q(-7, -7), q(0, -10.5), q(7.5, -8.4), q(11.8, -2), q(11.6, 5), q(8, 9.6), q(3, 11), q(1.2, 13)]);
    let inside = K.F(K.sm([q(-12, 12), q(-12, -14), q(2, -14), q(-1, 0), q(2, 12)]), "#bcd486");
    inside += K.F(K.sm([q(1, 12), q(5, 7), q(12, 3.6), q(10, 10)]), "#6f8a3e");
    inside += K.L(`M${K.pt(q(-6, 11))} Q${K.pt(q(-6, -6))} ${K.pt(q(4, -9))} M${K.pt(q(-1, 11))} Q${K.pt(q(0, -3))} ${K.pt(q(9, -5))} M${K.pt(q(4, 7))} Q${K.pt(q(7, 2))} ${K.pt(q(11, 1))}`, VEIN, K.mini ? 1.1 : .8, .8);
    inside += K.mini ? K.C(...q(-2, -3), 1.8, "#f1e8cf") + K.C(...q(3, -6), 1.5, "#f1e8cf") : [[-4, -4], [0, -7], [4, -6.4], [-1, -1.4], [-6, 1.6], [3, -2.4], [-4.4, 5], [7, -4]].map(([x, y], i) => K.C(...q(x, y), [1.5, 1.2, 1.4, 1.1, 1.3, 1, 1.2, 1][i] * k, "#f1e8cf", .95)).join("");
    const tw = K.along([[x0 + 1, by - 4], [x0 - d * 3 * k, by - H * .4], [x0 + d * 3.5 * k, by - H * .75], [T[0] - d * 3 * k, T[1] + 6 * k]], 30);
    const tin = K.L(K.sm(tp, false), "#a9c97a", 2.2 * k, .8) + K.L(K.sm(tw.P.filter((_, i) => i % 3 === 0), false), "#6f9445", K.mini ? 1.2 : .9, .8);
    let s = K.unite([[tube, TUBE, tin], [hd, HOOD, inside]], K.FW * .9);
    // the flap that hangs under the mouth: one flared, notched leaf
    const fb = q(7.6, 9);
    // the forked fishtail: two short flared red lobes spreading from under the mouth
    s += K.stem([fb, [fb[0] + d * 1.2 * k, fb[1] + 4 * k]], 2.4 * k, 2 * k, "#c86a48", { ow: K.FW * .6 });
    const fe = [fb[0] + d * 1.2 * k, fb[1] + 4 * k];
    s += K.petal(fe, 90 - d * 40, 7.5 * k, 2.8 * k, "#c86a48", { shape: "obovate", band: "#dd8b5e", edge: false }) + K.petal(fe, 90 + d * 25, 7 * k, 2.6 * k, "#b85a40", { shape: "obovate", band: "#d27c56", edge: false });
    return s;
  }
  reg("cobralily", { name: "Cobra lily", zone: "floor", size: "m",
    fact: "Its hood is dotted with see-through windows, so light pours in like a tiny greenhouse. It likes its roots in cold running water." }, [200, 236], (K) => {
    const P = mossDish(K, 100, 202, 128, 30, 8), by = P.soilY - 6;
    let s = P.soil;
    const Ps = [[102, 168, 1, 1.5, 1], [68, 138, -1, 1.4, 1], [136, 124, 1, 1.36, 1], [86, 96, -1, 1.22, 1], [156, 80, 1, 1.15, 0]].filter((p) => !K.mini || p[4]);
    Ps.forEach(([x, H, d, k], i) => { s += cobra(K, x, by, H, d, k, { lean: [2, -12, 12, -6, 10][i] }); });
    return s + P.front;
  });

  // ================================================================ 7. Nepenthes rajah
  // The giant pitcher plant of Mount Kinabalu: a sprawling stem with big leaves, and an enormous round red urn sitting
  // on the moss (squat, never waisted like the hanging pitchers), its wide oblique mouth ringed by a deeply ridged rim
  // and a huge oval lid held up at the back; a smaller pitcher on a second tendril.
  function rajah(K, cx, bot, H, W, f = {}) {
    const BODY = "#a63f3a", LT = "#c25a48", SP = "#7e2d2c", RIM = "#b8463c", RIMD = "#7f2a2a", LID = "#b04a3e";
    const x = (k) => cx + k * W, y = (k) => bot - k * H;
    const mc = [x(-.04), y(.84)], rx = W * .44, ry = W * .17, rot = -14;
    // the lid, behind: a big oval rising up and back from the rear of the mouth
    const lid = ellPts(x(.4), y(1.04), W * .25, W * .17, 30, 34);
    let s = shape(K, lid, LID, K.F(K.sm(ellPts(x(.37), y(1.07), W * .2, W * .12, 24, 34)), "#c25e4c") + K.speckle(x(.1), x(.7), y(1.3), y(.85), K.mini ? 5 : 3.6, "#8fa45a", K.mini ? 1.4 : 1, .9));
    const body = [[x(.34), y(.9)], [x(.46), y(.68)], [x(.55), y(.4)], [x(.48), y(.13)], [x(.24), y(0)], [x(-.24), y(0)], [x(-.5), y(.13)], [x(-.58), y(.38)], [x(-.52), y(.62)], [x(-.41), y(.8)]];
    const bd = K.sm(body);
    let inside = K.F(`M${K.n(x(-1))},${K.n(y(1.2))} H${K.n(x(1))} V${K.n(bot + 4)} H${K.n(x(-1))}Z`, LT) + K.F(K.sm(ellPts(x(.16), y(.44), W * .56, H * .62, 30)), BODY);
    inside += K.speckle(x(-.5), x(.5), y(.75), y(.04), 5, SP, .9, .7) + (K.mini ? "" : K.speckle(x(-.45), x(.45), y(.6), y(.1), 9, "#d58b6a", .7, .6));
    inside += K.L(`M${K.n(x(-.12))},${K.n(y(.72))} C${K.n(x(-.16))},${K.n(y(.45))} ${K.n(x(-.14))},${K.n(y(.2))} ${K.n(x(-.08))},${K.n(y(.04))} M${K.n(x(.08))},${K.n(y(.7))} C${K.n(x(.1))},${K.n(y(.45))} ${K.n(x(.12))},${K.n(y(.2))} ${K.n(x(.08))},${K.n(y(.04))}`, "#8a3434", K.mini ? 1.4 : 1.1, .9);
    s += K.F(bd, BODY) + K.clip(bd, inside) + K.outline(bd, K.FW);
    // the wide ridged rim (peristome) round the dark mouth
    const per = ellPts(mc[0], mc[1], rx, ry, 40, rot), inner = ellPts(mc[0], mc[1] + ry * .1, rx * .64, ry * .5, 30, rot);
    let rd = ""; const nr = K.mini ? 10 : 26; for (let i = 0; i < nr; i++) { const a = per[Math.round(i * 40 / nr) % 40], b = inner[Math.round(i * 30 / nr) % 30]; rd += `M${K.pt(K.lerp(b, a, .06))} L${K.pt(K.lerp(b, a, .96))} `; }
    s += shape(K, per, RIM, K.carve(rd, RIMD, "#e7b49a", [.9, 0], K.mini ? 1.1 : .9, .9)) + K.F(K.sm(inner), "#6a2a28") + K.F(K.sm(ellPts(mc[0] + rx * .08, mc[1] + ry * .2, rx * .44, ry * .3, 24, rot)), "#4e2020");
    return s;
  }
  reg("rajah", { name: "Giant rajah pitcher", zone: "floor", size: "l",
    fact: "The rajah's pitcher can hold over three litres. Tree shrews sit on it to lick sweet nectar from the lid, and leave a little fertiliser behind." }, [244, 196], (K) => {
    const G = ["#7ea253", "#9cbe6e", "#5c7f3d"];
    const moss = "M6,192 C10,178 40,170 80,170 C130,168 196,170 230,180 C240,184 240,191 232,192Z";
    let s = `<ellipse cx="120" cy="192.4" rx="112" ry="2.4" fill="#5a3e2a" opacity=".16"/>` + K.F(moss, "#7f9a52") + K.clip(moss, (K.mini ? "" : K.speckle(8, 236, 172, 192, 4.6, "#9ab66a", .9, .8)) + K.L("M24,184 Q60,178 100,180 M140,182 Q180,178 220,184", "#6a8545", 1.3, .8)) + K.outline(moss, K.OW * .8);
    const lf = (rib, W, ls) => K.leaf(rib, W, G[0], { shape: "elliptic", light: G[1], lightSide: ls, vein: G[2], veins: 6 });
    const tendril = (pts) => K.stem(pts, 2.6, 1.8, "#8a9a4c");
    // the woody stem sprawling out of the moss, then the tendrils, the leaves, the pitchers
    s += K.stem([[96, 176], [94, 140], [88, 110], [80, 86]], 5, 3.6, "#8c7a4a", { band: "#a8955e" });
    s += tendril([[34, 118], [24, 122], [22, 138], [30, 148], [38, 150]]) + tendril([[118, 66], [150, 56], [184, 62], [200, 78], [202, 96]]);
    s += lf([[94, 146], [66, 138], [38, 120]], 13, 1) + lf([[86, 108], [100, 86], [118, 66]], 13.5, -1) + lf([[82, 92], [70, 70], [58, 44]], 11, 1);
    s += rajah(K, 40, 184, 40, 40) + rajah(K, 160, 182, 92, 92);
    return s;
  });

  // ================================================================ 8. Corpse flower (rare)
  // Amorphophallus titanum: one giant bloom straight from its corm: a tall cream-gold spike (the spadix) rising out of
  // a huge frilled vase (the spathe), green and speckled outside, deep wine-red inside, its rim fluted in soft ruffles.
  reg("corpseflower", { name: "Corpse flower", zone: "floor", size: "l", rare: true,
    fact: "It can take seven years to bloom, then the flower lasts just two days. It is famously stinky, and crowds still queue to see it." }, [184, 314], (K) => {
    const P = K.pot(92, 266, 104, 46, "stone"), by = P.soilY, cx = 92, WINE = "#8a3346", WL = "#a5495a", WD = "#6a2636", OUT = "#6f9152", OUTL = "#8aab68";
    const ruff = (x0, y0, x1, y1, sag, n, amp) => { const pts = []; for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2), x = x0 + (x1 - x0) * t, yb = y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag;
      pts.push([x, yb + (i % 2 ? amp : -amp * .4)]); } return pts; };
    let s = P.soil;
    // the back of the vase: its wine-red inside, rim ruffled, fluted
    const backRim = ruff(16, 178, 168, 178, -46, 6, 3.4);
    const back = [[70, by]].concat([[44, 228], [18, 192]], backRim, [[166, 192], [140, 228], [114, by]]);
    const bd = K.sm(back);
    let bin = K.F(`M${cx},120 H200 V${by + 4} H${cx}Z`, WD, .35);
    bin += K.L([30, 44, 58, 72, 86, 100, 114, 128, 142, 154].map((x) => `M${x},${130 + Math.abs(x - cx) * .55} Q${cx + (x - cx) * .5},210 ${cx + (x - cx) * .15},${by}`).join(" "), WD, K.mini ? 1.5 : 1.4, .95);
    if (!K.mini) bin += K.L([37, 51, 65, 79, 93, 107, 121, 135, 149].map((x) => `M${x + 1.2},${132 + Math.abs(x - cx) * .55} Q${cx + (x - cx) * .5 + 1.2},210 ${cx + (x - cx) * .15 + 1},${by}`).join(" "), "#b85c6c", 1, .85);
    s += K.F(bd, WINE) + K.clip(bd, bin) + K.outline(bd, K.FW);
    // the spadix, rising from deep inside
    const sp = K.tubeD([[cx, 222], [cx + .6, 150], [cx + 1.6, 70], [cx + 2.2, 30]], 32, 14);
    let spi = K.F(`M${cx - 30},20 H${cx - 1} V230 H${cx - 30}Z`, "#efd88c");
    spi += K.L([-6, 0, 6].map((o) => `M${cx + o},214 Q${cx + o * 1.05 + 1},130 ${cx + o * .6 + 2},40`).join(" "), "#c9a54a", K.mini ? 1.3 : 1, .8);
    if (!K.mini) spi += K.L([-3, 3, 9].map((o) => `M${cx + o},214 Q${cx + o * 1.05 + 1},130 ${cx + o * .6 + 2},40`).join(" "), "#f6e6ae", .8, .8) + K.speckle(cx - 14, cx + 16, 40, 210, 6.4, "#d8b85e", .7, .6);
    s += K.F(sp, "#e3c262") + K.clip(sp, spi) + K.outline(sp, K.FW);
    // the front of the vase: green outside with pale speckles, its ruffled rim curling over to show a band of wine
    const frontRim = ruff(26, 204, 158, 204, 16, 5, 3);
    const front = [[66, by + 2]].concat([[50, 242], [30, 216]], frontRim, [[154, 216], [134, 242], [118, by + 2]]);
    const fd = K.sm(front);
    let fin = K.F(K.sm(frontRim.map((q) => [q[0], q[1] - 6]).concat(frontRim.slice().reverse().map((q) => [q[0] + (q[0] - cx) * -.02, q[1] + 6.5]))), WL);
    fin += K.F(`M${cx + 8},150 H200 V${by + 6} H${cx + 8}Z`, OUTL, 0) + K.F(`M0,150 H${cx - 6} V${by + 6} H0Z`, OUTL);
    fin += K.L([40, 58, 76, 94, 112, 130, 146].map((x) => `M${x},${208 + Math.sin((x - 26) / 132 * Math.PI) * 16 + 4} Q${cx + (x - cx) * .6},244 ${cx + (x - cx) * .3},${by + 2}`).join(" "), "#557a3e", K.mini ? 1.3 : 1, .75);
    if (!K.mini) fin += K.speckle(30, 154, 220, by, 5.6, "#c9d9a2", .85, .8);
    s += K.F(fd, OUT) + K.clip(fd, fin) + K.outline(fd, K.FW);
    // the wine-red lip line along the top of the front rim
    s += K.L(K.sm(frontRim, false), K.INK, K.FW * .8, 1);
    return s + P.front;
  });
  // ================================================================ 9. Rafflesia (rare)
  // Rafflesia arnoldii: the world's biggest single flower, sitting straight on the forest floor on the vine it lives
  // inside: five thick round brick-red lobes freckled with cream warts, round a raised central cup; a dark round bud
  // like a little cabbage further along the vine.
  // the rafflesia's flower (shared by its plaque picture and its room picture)
  function raffFlower(K) { let s = "";
    // the flower: five thick round lobes, tilted towards us, warts scattered (never a grid)
    // warts: scattered by a golden-ratio walk, sizes varied, a soft peach-cream (never a polka-dot grid)
    let seed = 0; const cx = 116, cy = 113, RED = "#b8483e", wart = (S) => { seed += .29; let w = ""; const nW = K.mini ? 5 : 11;
      for (let k = 0; k < nW; k++) { const fr = (x) => x - Math.floor(x), u = .22 + .7 * fr(k * .618 + seed), sd = fr(k * .382 + seed * 1.7) * 1.6 - .8, q = S.R.at(u), hw = S.hwA(u), p = S.map([q.p[0] + q.nm[0] * sd * hw, q.p[1] + q.nm[1] * sd * hw]);
        w += K.C(p[0], p[1], (K.mini ? 2.2 : 1.4 + 1.3 * fr(k * .71 + seed)), "#ecceb6", .95); } return w; };
    s += K.ring(cx, cy, 5, 58, 32, RED, { tilt: .46, rot: -54, shape: "round", band: "#c95a48", bandK: .5, bandW: .6, inside: wart, ow: K.FW });
    // the raised central cup: a wall freckled like the lobes, a ridged rim, a dark opening
    const wall = K.sm([[cx - 22, cy - 9], [cx - 21, cy + 2], [cx - 12, cy + 8], [cx, cy + 9.6], [cx + 12, cy + 8], [cx + 21, cy + 2], [cx + 22, cy - 9]]);
    s += K.F(wall, "#a6403a") + K.clip(wall, K.speckle(cx - 22, cx + 22, cy - 2, cy + 10, K.mini ? 12 : 9, "#d9a48c", K.mini ? 1.4 : 1.2, .8)) + K.outline(wall, K.FW);
    s += ell(K, cx, cy - 9, 22, 7.6, "#c45a4a", K.FW / K.m) + ell(K, cx, cy - 8.4, 14, 4.4, "#6e2a2a", 0);
    return s;
  }
  reg("rafflesia", { name: "Rafflesia", zone: "floor", size: "l", rare: true,
    fact: "The biggest single flower in the world, up to a metre wide. It has no leaves, stem or roots of its own: it lives inside a jungle vine." }, [250, 160], (K) => {
    const litter = "M6,156 C12,142 46,134 92,134 C140,132 206,136 238,146 C248,150 248,156 238,157Z";
    // in the Conservatory room (K.bare) it sits on the ground draped over its host vine, which arches out of the earth
    // and back into it at both ends (no flat patch of litter: that read as a shelf on the sloping beds)
    if (K.bare) { const heap = "M44,158 C58,140 88,134 118,134 C150,134 180,140 194,158Z";
      let r = K.F(heap, "#6b4a34") + K.L("M60,146 Q118,136 178,146", "#86ac5c", 2.6, 1) + K.outline(heap, K.OW * .8);
      r += K.stem([[4, 160], [22, 146], [52, 136], [86, 136]], 6.4, 5.2, "#8c6a44", { band: "#a88458" }) + K.stem([[150, 138], [190, 134], [222, 142], [248, 160]], 5.6, 4.4, "#8c6a44", { band: "#a88458" });
      return r + raffFlower(K); }
    let s = `<ellipse cx="124" cy="157" rx="116" ry="2.4" fill="#5a3e2a" opacity=".16"/>` + K.F(litter, "#8a6a46") + K.clip(litter, (K.mini ? "" : K.speckle(8, 244, 136, 156, 5, "#a7845a", .9, .8)) + K.L("M20,150 Q60,142 104,144 M140,148 Q180,142 232,150", "#73573a", 1.3, .8)) + K.outline(litter, K.OW * .8);
    // fallen leaves on the litter (big only) and the woody host vine snaking along the ground
    if (!K.mini) s += K.leaf([[24, 148], [34, 144], [46, 146]], 5, "#b0874e", { shape: "elliptic", veins: 3, vein: "#8a6638", tex: false }) + K.leaf([[230, 150], [220, 146], [208, 148]], 4.6, "#a27c48", { shape: "elliptic", veins: 3, vein: "#7f5e36", tex: false });
    s += K.stem([[8, 142], [40, 138], [70, 144], [98, 138]], 6, 5, "#8c6a44", { band: "#a88458" }) + K.stem([[156, 140], [186, 142], [214, 136], [246, 140]], 5, 4.2, "#8c6a44", { band: "#a88458" });
    return s + raffFlower(K);
  });

  // ================================================================ 10. Heliconia
  // Heliconia (a wild plantain): tall banana-like paddle leaves on long stalks from a clump, and an upright spike of
  // bright red boat-shaped bracts in two ranks on a zigzag stem, each bract edged in gold with a green tip.
  reg("heliconia", { name: "Heliconia", zone: "under", size: "l",
    fact: "Its bright red boats are not petals but sturdy bracts that hold rainwater. The real flowers are small and hide inside them." }, [208, 276], (K) => {
    const P = K.pot(104, 224, 74, 50, "terracotta"), by = P.soilY, C = ["#4f8a55", "#74ab6c", "#36663f"];
    const leaf = (x0, b, m, t, W, ls, tu) => K.stem([[x0, by], K.lerp([x0, by], b, .5).map((v, i) => v + (i ? 0 : (b[0] - x0) * -.1)), b], 4.2, 3.2, "#6f9a58", { band: "#8cb46c" })
      + K.leaf([b, m, t], W, C[0], { shape: "oblong", light: C[1], lightSide: ls, vein: C[2], veins: 9, slant: .03, reach: .96, turn: tu, rw: 1.4, fleck: 6 });
    let s = P.soil;
    s += leaf(96, [70, 150], [44, 110], [30, 62], 12, 1, -.1) + leaf(112, [136, 146], [160, 104], [176, 58], 12, -1, .1);
    // the flower spike: a zigzag stem with bracts alternating left and right, smaller towards the top
    const zz = [[104, by], [103, 170], [100, 146], [107, 124], [100, 104], [106, 86], [102, 70], [105, 56]];
    s += K.stem(zz.slice(0, 2).concat([[101, 150]]), 4.4, 3.8, "#6f9a58", { band: "#8cb46c" });
    s += leaf(100, [52, 190], [26, 170], [12, 140], 10.5, 1, -.12) + leaf(108, [156, 188], [182, 166], [196, 138], 10.5, -1, .12);
    s += K.stem(zz.slice(1), 3.4, 2.4, "#e0a33c", { band: "#f0c35a" });
    const bract = (b, sd, L, W) => { const a = rad(-90 + sd * 52), t = [b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L], m = [b[0] + Math.cos(a) * L * .5 + sd * 2, b[1] + Math.sin(a) * L * .5 + 3];
      const S = K.leafShape([b, m, t], W, { shape: "lance", turn: -.15 });
      const ins = K.F(K.halfD(S, -sd), "#d8574a") + K.L(K.sm(S[sd > 0 ? "B" : "A"].map((q) => K.lerp(q, S.R.at(.5).p, .12)), false), "#efc94c", (K.mini ? 2.6 : 2.4) * K.m, 1)
        + K.C(t[0], t[1], W * .55, "#7fa04e") + K.L(K.midribD(S, .9), "#a8302e", K.mini ? 1.2 : .9, .8);
      return K.F(S.d, "#c83a34") + K.clip(S.d, ins) + K.outline(S.d, K.FW * .9); };
    [[2, 1, 30, 8], [3, -1, 28, 7.6], [4, 1, 25, 7], [5, -1, 22, 6.4], [6, 1, 18, 5.6], [7, -1, 14, 4.6]].forEach(([i, sd, L, W]) => { s += bract(zz[i], sd, L, W); });
    s += K.petal([105, 56], -90, 10, 3.4, "#7fa04e", { shape: "lance" });
    return s + P.front;
  });

  // ================================================================ 11. Torch ginger
  // Etlingera elatior: tall leafy canes with a few long lance leaves arching out in two ranks, and, on its own
  // leafless stalk straight from the soil (shorter than the canes), the torch: a wide flared ring of waxy rose-red
  // bracts edged in cream, layered inwards like a porcelain rose to a tight pointed heart.
  reg("torchginger", { name: "Torch ginger", zone: "under", size: "l",
    fact: "In Malaysia and Indonesia the young flower buds are sliced into salads and curries. The torch grows on its own stalk, straight out of the ground." }, [214, 284], (K) => {
    const P = K.pot(106, 234, 82, 46, "ochre"), by = P.soilY;
    const cane = (x0, top, back, list) => { const C = back ? PK.G.deep : PK.G.leaf, pts = [[x0, by], [x0 + (top[0] - x0) * .4, (by + top[1]) / 2], top];
      let s = K.stem(pts, 4.6, 3, back ? "#5f8a52" : "#6f9a58", { band: back ? "#7aa266" : "#8cb46c" }); const R = K.along(pts, 40);
      list.forEach(([u, sd, L, dr]) => { const q = R.at(u), a0 = q.ang + sd * 62;
        s += K.leaf(arc(q.p, a0, L, dr, 4), L * .13, C[0], { shape: "lance", light: C[1], lightSide: sd, vein: C[2], veins: 7, slant: .05 }); });
      return s; };
    let s = P.soil;
    s += cane(86, [66, 22], 1, [[.3, -1, 82, 40], [.5, 1, 78, 36], [.7, -1, 70, 30], [.88, 1, 60, 22], [1, -1, 44, 12]]);
    s += cane(126, [150, 36], 0, [[.34, 1, 80, 40], [.54, -1, 74, 34], [.74, 1, 66, 28], [.92, -1, 52, 16]]);
    // the torch on its own leafless stalk, in front
    const fx = 108, fy = 150, fk = K.mini ? 1.2 : 1;
    s += K.stem([[106, by], [104, 200], [fx, fy + 4]], 4.4, 3.8, "#7f8a4e", { band: "#9aa462" });
    const wax = (n, len, w, col, band, tilt, rot, dy) => K.ring(fx, fy - dy * fk, n, len * fk, w * fk, col, { tilt, rot, shape: "petal", band, bandK: .62, bandW: .66, edgeHi: "#f3d9cc" });
    s += wax(10, 36, 12, "#c83c44", "#d65a62", .46, -72, 0) + wax(8, 26, 10, "#cf4650", "#de6870", .6, -90, 4) + wax(7, 17, 8, "#d4505a", "#e27880", .72, -64, 8);
    [-118, -62, -90].forEach((a, i) => { s += K.petal([fx, fy - 9 * fk], a, (i === 2 ? 15 : 12) * fk, 5 * fk, "#c03a44", { shape: "petal", band: "#d65a62", bandK: .6, edgeHi: "#f3d9cc" }); });
    return s + P.front;
  });

  // ================================================================ 12. Blue passionflower
  // Passiflora caerulea: a vine climbing a bamboo fan trellis with five-fingered leaves and coiled tendrils, and its
  // famous flower: ten pale petals, a crown of fine threads banded purple, cream and blue, and in the middle the
  // stalked green ovary with five gold stamens and three purple stigmas; a bud.
  function passionBloom(K, c, R, f = {}) {
    const tilt = f.tilt || .9, map = (q) => [q[0], c[1] + (q[1] - c[1]) * tilt];
    let s = K.ring(c[0], c[1], 5, R, R * .3, "#dfe4cc", { tilt, rot: -54, shape: "elliptic", band: "#eef0de" }) + K.ring(c[0], c[1], 5, R * .94, R * .26, "#ece2d4", { tilt, rot: -90, shape: "elliptic", band: "#f4ecdd" });
    // the corona: fine threads in three bands (purple at the heart, a cream ring, blue tips)
    const nT = K.mini ? 18 : 40, band = (r0, r1, col, w) => { let d = ""; for (let i = 0; i < nT; i++) { const a = Math.PI * 2 * i / nT, cs = Math.cos(a), sn = Math.sin(a);
      d += `M${K.pt(map([c[0] + cs * r0, c[1] + sn * r0]))} L${K.pt(map([c[0] + cs * r1, c[1] + sn * r1]))} `; } return K.L(d, col, w * K.m, 1); };
    s += band(R * .42, R * .84, "#4f73bd", K.mini ? 1.3 : .95) + band(R * .3, R * .54, "#efe6d4", K.mini ? 1.4 : 1) + band(R * .16, R * .36, "#6a3f8a", K.mini ? 1.5 : 1.1);
    s += ell(K, c[0], c[1], R * .17, R * .17 * tilt, "#6a3f8a", .6);
    // the ovary column, five stamens, three stigmas
    const top = [c[0], c[1] - R * .22];
    s += K.stem([c, top], R * .08, R * .07, "#8fb05a", { ow: K.FW * .5 });
    for (let i = 0; i < 5; i++) { const a = rad(-90 + 72 * i + 36); s += K.petal([top[0] + Math.cos(a) * R * .08, top[1] + Math.sin(a) * R * .05 + R * .08], 90 + (i - 2) * 30, R * .2, R * .07, "#e6c24a", { shape: "elliptic", edge: false, ow: K.FW * .6 }); }
    s += ell(K, top[0], top[1], R * .09, R * .07, "#9fc06a", .6);
    for (let i = 0; i < 3; i++) { const a = rad(-90 + 120 * i); s += K.stem([top, [top[0] + Math.cos(a) * R * .24, top[1] + Math.sin(a) * R * .2 - R * .04]], R * .05, R * .04, "#7a4a6e", { ow: K.FW * .5 }) + K.C(top[0] + Math.cos(a) * R * .25, top[1] + Math.sin(a) * R * .21 - R * .04, R * .055, "#5e3656"); }
    return s;
  }
  // a five-fingered leaf: five lance lobes from one point, joined under one outline
  function palmLeaf(K, b, ang, L, col, f = {}) {
    const lobes = [0, -38, 38, -74, 74].map((da, i) => { const a = rad(ang + da), l = L * [1, .86, .86, .6, .6][i], t = [b[0] + Math.cos(a) * l, b[1] + Math.sin(a) * l];
      return K.leafShape([b, K.lerp(b, t, .5), t], l * .2, { shape: "lance" }); });
    const s = K.unite(lobes.map((S, i) => [S.d, i === 0 || i === 2 || i === 4 ? col[0] : K.mix(col[0], col[1], .4), K.L(K.midribD(S), col[2], K.mini ? 1.3 : 1, .9)]), K.FW * .45);
    return s;
  }
  const tendrilCurl = (K, p, dir, r) => { let d = `M${K.pt(p)}`; for (let i = 1; i <= 18; i++) { const t = i / 18, a = t * Math.PI * 3.2 * dir, rr = r * (1 - t * .6); d += ` L${K.n(p[0] + dir * r - Math.cos(a) * rr * dir)},${K.n(p[1] - Math.sin(a) * rr - t * r)}`; } return K.L(d, "#6f9445", (K.mini ? 1.4 : 1) * K.m, 1); };
  reg("passionflower", { name: "Blue passionflower", zone: "under", size: "m",
    fact: "Its flower has a crown of fine threads, five stamens and three stigmas, a bit like a tiny clock. Some passionflowers grow passion fruit." }, [200, 246], (K) => {
    const P = K.pot(100, 200, 64, 44, "terracotta"), by = P.soilY, G = PK.G.leaf;
    let s = P.soil;
    // the bamboo fan trellis
    const cane = (top) => K.stem([[100, by], top], 3, 2.4, "#cfae72", { ow: K.FW * .6 });
    s += cane([46, 28]) + cane([100, 18]) + cane([154, 28]);
    if (!K.mini) s += K.L("M60,110 Q100,104 140,110 M72,160 Q100,156 128,160", "#b8955a", 2.2, 1) + K.L("M60,110 Q100,104 140,110 M72,160 Q100,156 128,160", "#7a4e32", .6, .6);
    // the vine winding up the trellis, leaves along it, tendrils curling off
    const vine = [[98, by], [86, 170], [70, 140], [74, 110], [94, 86], [118, 70], [134, 48], [146, 30]];
    s += K.stem(vine, 2.6, 1.8, "#6f9445", { ow: K.FW * .6 });
    const V = K.along(vine, 60);
    [[.14, 190, 26], [.3, -20, 28], [.45, 200, 26], [.6, -24, 24], [.76, 196, 22], [.9, -40, 18]].forEach(([u, a, L]) => { const q = V.at(u).p; s += palmLeaf(K, q, a - 30 * Math.sign(Math.cos(rad(a))) * 0, L, G); });
    if (!K.mini) s += tendrilCurl(K, V.at(.36).p, -1, 5) + tendrilCurl(K, V.at(.68).p, 1, 5) + tendrilCurl(K, V.at(.97).p, 1, 4);
    // a bud and two flowers on their own short stalks
    const fl = (u, c, R, t) => { const q = V.at(u).p; return K.stem([q, K.lerp(q, c, .5).map((v, i) => v + (i ? 3 : 0)), c], 1.8, 1.5, "#7f9a52", { ow: K.FW * .5 }) + passionBloom(K, c, R, { tilt: t }); };
    s += K.stem([V.at(.84).p, [164, 64]], 1.6, 1.4, "#7f9a52", { ow: K.FW * .5 }) + shape(K, [[164, 52], [169, 60], [168, 68], [164, 70], [160, 68], [159, 60]], "#9fbf6a", K.F("M150,62 H180 V72 H150Z", "#7f9a52"));
    s += fl(.52, [134, 116], K.mini ? 30 : 27, .82) + fl(.22, [44, 168], K.mini ? 24 : 23, .9);
    return s + P.front;
  });

  // ================================================================ 13. Hibiscus
  // Hibiscus rosa-sinensis: a glossy dark-leaved shrub with big red flowers at different heights, one open face-on and
  // one a 3/4 trumpet, each with a deep crimson eye and a long column carrying gold pollen and red stigma pads; a bud.
  function hibColumn(K, c, ang, L, tilt = 1) {
    const ca = rad(ang), tip = [c[0] + Math.cos(ca) * L, c[1] + Math.sin(ca) * L * tilt];
    let s = K.stem([c, K.lerp(c, tip, .5).map((v, i) => v + (i ? -L * .06 : 0)), tip], 2.4, 2, "#e07a78", { ow: K.FW * .6 });
    const np = K.mini ? 3 : 7; for (let i = 0; i < np; i++) { const p = K.lerp(c, tip, .6 + .34 * i / np); s += K.Co(p[0] + (i % 2 ? 1.6 : -1.6), p[1] + (i % 2 ? -1 : 1), K.mini ? 1.6 : 1.3, "#f2c64c", .5); }
    for (let i = 0; i < 5; i++) { const a = ca + rad(-60 + 30 * i); s += K.Co(tip[0] + Math.cos(a) * 2.6, tip[1] + Math.sin(a) * 2.6, 1.3, "#b8233a", .6); }
    return s;
  }
  const HIB = { band: "#8e2430", bandK: .36, bandW: .6, veins: 5, vein: "#b5333a", edgeHi: "#e8706a" };
  function hibiscusFace(K, c, R) {
    return K.ring(c[0], c[1], 5, R, R * .58, "#d6413e", Object.assign({ tilt: .92, rot: -84, shape: "obovate" }, HIB)) + hibColumn(K, c, -48, R * 1.3, .92);
  }
  function hibiscusSide(K, b, ang, R) {
    // a 3/4 trumpet: five petals fanning out from the base along the flower's axis, back petals first
    let s = ""; [-64, 64, -32, 32, 0].forEach((da) => { s += K.petal(b, ang + da, R * (da === 0 ? .92 : 1), R * .5, "#d6413e", Object.assign({ shape: "obovate", bend: da > 0 ? -.06 : .06 }, HIB)); });
    return K.petal(b, ang + 180, R * .3, R * .14, "#6f9a58", { shape: "lance", edge: false }) + s + hibColumn(K, b, ang - 6, R * 1.45);
  }
  reg("hibiscus", { name: "Hibiscus", zone: "under", size: "m",
    fact: "Each hibiscus flower lasts about a day, but a happy plant opens new ones all summer. The dried flowers make a ruby-red tea." }, [210, 226], (K) => {
    const P = K.pot(104, 178, 66, 46, "indigo"), by = P.soilY, C = PK.G.deep;
    let s = P.soil;
    const br = (pts, w) => K.stem(pts, w, w * .6, "#7d6a4a", { band: "#977f58" });
    s += br([[100, by], [96, 140], [70, 110], [48, 100]], 4.4) + br([[106, by], [110, 136], [136, 100], [160, 70]], 4.4) + br([[103, by], [102, 120], [104, 70], [100, 44]], 4);
    const lf = (b, a, L, ls) => { const t = [b[0] + Math.cos(rad(a)) * L, b[1] + Math.sin(rad(a)) * L]; return K.leaf([b, K.lerp(b, t, .5).map((v, i) => v + (i ? 2 : 0)), t], L * .3, C[0], { shape: "ovate", light: C[1], lightSide: ls, vein: C[2], veins: 5 }); };
    const L = [[[48, 100], -150, 30, 1], [[48, 100], 160, 28, -1], [[60, 104], -100, 26, 1], [[80, 120], 150, 28, -1], [[160, 70], -30, 30, -1], [[160, 70], -80, 28, 1], [[150, 84], 10, 30, -1], [[132, 104], 30, 28, 1],
      [[100, 44], -120, 26, 1], [[100, 44], -60, 26, -1], [[103, 80], 200, 26, 1], [[104, 68], -10, 26, -1], [[96, 140], 160, 24, 1], [[110, 136], 20, 24, -1], [[140, 96], 70, 26, -1], [[70, 110], 110, 26, 1], [[120, 110], -40, 24, 1]];
    L.filter((_, i) => !K.mini || i % 3 !== 2).forEach(([b, a, l, ls]) => { s += lf(b, a, l, ls); });
    s += K.stem([[100, 44], [92, 28]], 1.8, 1.6, "#5f8a52", { ow: K.FW * .5 }) + shape(K, [[90, 10], [94, 18], [94, 26], [91, 30], [88, 26], [87, 18]], "#c8393a", K.F("M80,23 H100 V34 H80Z", "#6f9a58") + K.L("M90,13 Q89,20 91,28", "#9a2a35", 1, .9));
    const fk = K.mini ? 1.15 : 1;
    s += hibiscusSide(K, [56, 140], 200, 28 * fk) + hibiscusFace(K, [150, 92], 27 * fk);
    // two leaves tucked over the flowers' bases so they grow in, not pinned on
    s += lf([70, 124], 120, 24, 1) + lf([136, 104], 60, 22, -1);
    return s + P.front;
  });

  // ================================================================ 14. Jade vine
  // Strongylodon macrobotrys: a woody vine climbing a pergola post from its pot and running along the beam, with
  // three-part leaves, and dense hanging bunches of plump, curved, beak-shaped flowers in an unreal blue-green, wide at
  // the top of each bunch and tapering down.
  // a jade vine bunch: flowers in loose whorls round a hanging stalk, plump, overlapping, uneven, tapering down
  function jdTruss(K, x, y0, len, seed) { let t = K.stem([[x, y0], [x + 3, y0 + len * .5], [x + 1, y0 + len]], 2.6, 2, "#6a5a6a", { ow: K.FW * .6 });
    const n = K.mini ? 6 : 12, fr = (v) => v - Math.floor(v);
    for (let i = 0; i < n; i++) { const u = .06 + .9 * i / n + fr(i * .37 + seed) * .03, p = [x + 3 * Math.sin(u * Math.PI), y0 + len * u], k = (1.2 - u * .66) * (K.mini ? 1.3 : 1);
      const per = i < n * .6 ? 3 : 2;
      for (let j = 0; j < per; j++) { const sd = j % 2 ? 1 : -1, spread = per === 3 && j === 2 ? 0 : 1, jt = (fr(i * .61 + j * .29 + seed) - .5) * 30;
        const a = spread ? (sd > 0 ? -30 - u * 22 : -150 + u * 22) + jt : -90 + jt * .6, b = [p[0] + sd * spread * 2.4, p[1] + (spread ? 0 : -1)];
        t += K.petal(b, a, 20 * k, 7.2 * k, u > .78 ? "#8fcab3" : (j === 2 ? "#4fb29c" : "#5fc0ab"), { shape: "elliptic", bend: (a > -90 ? 1 : -1) * .3, band: "#a8e0cf", bandK: .78, bandW: .45, edge: false, ow: K.FW * .75 }); } }
    return t + K.C(x + 1, y0 + len + 2, 2.4, "#8fbfa8"); }
  reg("jadevine", { name: "Jade vine", zone: "canopy", size: "l",
    fact: "Its blue-green flowers are a colour almost no other flower has. In the wild, bats hang upside down to sip their nectar." }, [204, 276], (K) => {
    // in the Conservatory room (K.bare) it drapes over a limb of the old fig instead: no pot, no pergola, only the woody
    // vine lying along the top (the room puts it on the limb) and the bunches hanging down
    const jdTri = (b, a, L, i) => { const C = i % 2 ? PK.G.deep : PK.G.leaf, st = [b[0] + Math.cos(rad(a)) * L * .3, b[1] + Math.sin(rad(a)) * L * .3];
      let s2 = K.stem([b, st], 1.8, 1.5, "#6f9a58", { ow: K.FW * .5 });
      [[0, 1], [-48, .78], [48, .78]].forEach(([da, k]) => { const t = [st[0] + Math.cos(rad(a + da)) * L * .7 * k, st[1] + Math.sin(rad(a + da)) * L * .7 * k]; s2 += K.leaf([st, K.lerp(st, t, .5), t], L * .17 * k, C[0], { shape: "elliptic", light: C[1], vein: C[2], veins: 4 }); });
      return s2; };
    if (K.bare) {
      // (on its plaque, a piece of the mossy branch it drapes over; in the room the old fig's own limb is there)
      let s = K.mini ? "" : K.stem([[0, 40], [60, 34], [130, 36], [204, 31]], 9, 7, "#9a7656", { band: "#b8956c" }) + K.L("M10,33 Q70,27 130,29 Q170,28 200,25", "#86ac5c", 3, 1);
      s += K.stem([[2, 30], [40, 24], [80, 28], [120, 22], [160, 27], [202, 24]], 4.4, 3.4, "#7d6a4a", { band: "#977f58" });
      [[[24, 27], 150, 30], [[60, 25], 70, 36], [[104, 26], 110, 34], [[150, 25], 64, 38], [[190, 25], 110, 32], [[124, 24], 30, 30], [[40, 25], 200, 26]].forEach(([b, a, L], i) => { s += jdTri(b, a, L, i); });
      return s + jdTruss(K, 70, 28, 170, .2) + jdTruss(K, 150, 27, 140, .7) + jdTruss(K, 112, 25, 96, .45);
    }
    const P = K.pot(26, 236, 44, 38, "stone"), by = P.soilY;
    let s = P.soil;
    // the pergola: a post from the pot and one standing on a stone footing, the beam across them
    const post = (x, y1) => { const d = `M${x - 4},${y1} V14 H${x + 4} V${y1}Z`; return K.F(d, "#a87a4e") + K.clip(d, K.F(`M${x + 1},0 H${x + 6} V280 H${x + 1}Z`, "#946a42")) + K.outline(d, K.FW * .9); };
    s += post(26, by + 1) + post(186, 268) + `<rect x="176" y="264" width="20" height="10" rx="2" fill="#a9a194" stroke="${K.INK}" stroke-width="${K.n(K.FW * .8)}"/>`;
    const beam = "M4,10 H200 V24 H4Z";
    s += K.F(beam, "#a87a4e") + K.clip(beam, K.L("M8,15 H120 M60,20 H196", "#8c6440", 1.2, .9) + K.F("M4,19 H200 V24 H4Z", "#946a42")) + K.outline(beam, K.FW);
    // the woody vine up the post and along under the beam
    s += K.stem([[22, by], [32, 200], [20, 160], [32, 120], [20, 80], [30, 44], [40, 28], [80, 26], [120, 32], [160, 27], [198, 30]], 4, 3.2, "#7d6a4a", { band: "#977f58" });
    const tri = (b, a, L, i) => { const C = i % 2 ? PK.G.deep : PK.G.leaf, st = [b[0] + Math.cos(rad(a)) * L * .3, b[1] + Math.sin(rad(a)) * L * .3];
      let s2 = K.stem([b, st], 1.8, 1.5, "#6f9a58", { ow: K.FW * .5 });
      [[0, 1], [-48, .78], [48, .78]].forEach(([da, k]) => { const t = [st[0] + Math.cos(rad(a + da)) * L * .7 * k, st[1] + Math.sin(rad(a + da)) * L * .7 * k]; s2 += K.leaf([st, K.lerp(st, t, .5), t], L * .17 * k, C[0], { shape: "elliptic", light: C[1], vein: C[2], veins: 4 }); });
      return s2; };
    [[[32, 120], 10, 30], [[20, 160], 170, 30], [[30, 200], 20, 28], [[60, 27], 70, 36], [[104, 30], 110, 34], [[150, 28], 64, 38], [[190, 29], 110, 32], [[124, 31], 40, 30]].forEach(([b, a, L], i) => { s += tri(b, a, L, i); });
    // the bunches: flowers in loose whorls round a hanging stalk, plump, overlapping, uneven, tapering down
    const truss = (x, y0, len, seed) => jdTruss(K, x, y0, len, seed);
    s += truss(78, 30, 176, .2) + truss(150, 31, 140, .7);
    return s + P.front;
  });

  // ================================================================ 15. Bleeding heart vine
  // Clerodendrum thomsoniae: a twining vine on a cane hoop, dark ribbed leaves in pairs, and clusters of puffy cream
  // heart-shaped lanterns (the calyx), each with a small crimson star of a flower peeping out and long fine stamens.
  function lantern(K, c, r, f = {}) {
    const pts = [[c[0], c[1] - r * 1.05], [c[0] + r * .55, c[1] - r * .9], [c[0] + r * .95, c[1] - r * .2], [c[0] + r * .6, c[1] + r * .6], [c[0], c[1] + r * 1.05], [c[0] - r * .6, c[1] + r * .6], [c[0] - r * .95, c[1] - r * .2], [c[0] - r * .55, c[1] - r * .9]];
    let s = K.stem([[c[0], c[1] - r * 1.05], [c[0] + (f.sx || 0) * .4, c[1] - r * 1.05 - (f.sl || 6) * .6], [c[0] + (f.sx || 0), c[1] - r * 1.05 - (f.sl || 6)]], 1.4, 1.2, "#7f9a52", { ow: K.FW * .45 });
    s += shape(K, pts, "#f1e6cc", K.F(K.sm([[c[0], c[1] - r * 1.2], [c[0] + r * 1.1, c[1] - r * .2], [c[0] + r, c[1] + r * 1.2], [c[0], c[1] + r * 1.2]]), "#e2d3b0")
      + K.L(`M${K.n(c[0])},${K.n(c[1] - r)} Q${K.n(c[0] - r * .2)},${K.n(c[1])} ${K.n(c[0])},${K.n(c[1] + r)} M${K.n(c[0] - r * .5)},${K.n(c[1] - r * .7)} Q${K.n(c[0] - r * .7)},${K.n(c[1])} ${K.n(c[0] - r * .4)},${K.n(c[1] + r * .6)}`, "#cbb98e", K.mini ? 1.1 : .8, .9), K.FW * .75);
    if (f.open !== false) { const b = [c[0], c[1] + r * 1.15];
      s += K.ring(b[0], b[1] + r * .4, 5, r * .62, r * .32, "#c8303a", { tilt: .7, rot: -90, shape: "round", edge: false, ow: K.FW * .6 });
      if (!K.mini) s += K.L(`M${K.n(b[0])},${K.n(b[1] + r * .4)} q${K.n(r * .5)},${K.n(r * .8)} ${K.n(r * 1.3)},${K.n(r * 1.2)} M${K.n(b[0])},${K.n(b[1] + r * .4)} q${K.n(r * .1)},${K.n(r * 1)} ${K.n(r * .7)},${K.n(r * 1.6)}`, "#c8303a", .8, 1); }
    return s;
  }
  reg("bleedingheart", { name: "Bleeding heart vine", zone: "under", size: "m",
    fact: "Each crimson flower peeps out of a puffy cream lantern. When the red flower drops, the lantern stays on and slowly turns lilac." }, [184, 236], (K) => {
    const P = K.pot(92, 192, 60, 42, "celadon"), by = P.soilY, C = PK.G.deep;
    let s = P.soil;
    // the cane hoop
    const hoop = `M68,${by} C60,120 50,64 92,40 C134,64 124,120 116,${by}`;
    s += K.L(hoop, K.INK, 4.6 * K.m, 1) + K.L(hoop, "#cfae72", 2.8 * K.m, 1);
    // the vine twining up both sides of the hoop
    const vA = [[86, by], [70, 160], [62, 118], [66, 80], [80, 54], [92, 42]], vB = [[98, by], [114, 160], [122, 120], [118, 82], [104, 54], [94, 44]];
    s += K.stem(vA, 2.6, 1.8, "#6f8a4a", { ow: K.FW * .6 }) + K.stem(vB, 2.6, 1.8, "#6f8a4a", { ow: K.FW * .6 });
    const A = K.along(vA, 40), B = K.along(vB, 40);
    const pair = (R, u, L, out) => { const q = R.at(u); let t = ""; [1, -1].forEach((sd) => { const a = rad(q.ang + sd * 70 + (sd > 0 ? 0 : 0)), tp = [q.p[0] + Math.cos(a) * L, q.p[1] + Math.sin(a) * L + L * .25];
      t += K.leaf([q.p, K.lerp(q.p, tp, .5), tp], L * .34, C[0], { shape: "ovate", light: C[1], lightSide: sd, vein: C[2], veins: 5 }); }); return t; };
    [.2, .42, .64, .86].forEach((u, i) => { s += pair(A, u, 26 - i * 2) + pair(B, u + .08, 25 - i * 2); });
    // three clusters of lanterns hanging from the vine
    const cl = (p, list) => list.map(([dx, dy, r, open]) => lantern(K, [p[0] + dx, p[1] + dy], r, { open, sx: -dx, sl: dy - r * 1.05 })).join("");
    s += cl(A.at(.5).p, [[-14, 16, 8.4, 1], [0, 24, 8.8, 1], [-26, 26, 7.4, 0]]);
    s += cl(B.at(.38).p, [[12, 18, 8.6, 1], [28, 14, 7.6, 1], [20, 34, 8, 1]]);
    if (!K.mini) s += cl([92, 46], [[-10, 14, 7.8, 1], [8, 16, 8.2, 1]]);
    return s + P.front;
  });

  // ================================================================ 16. Plumeria (frangipani)
  // Plumeria rubra: a small tree of thick, blunt, grey-green branches that fork in Ys, long veined leaves in tufts at
  // the branch tips, and clusters of waxy five-petalled pinwheel flowers, cream with a gold heart.
  function plumeriaBloom(K, c, R, rot = 0, tilt = 1) {
    let s = K.ring(c[0], c[1], 5, R, R * .46, "#f4e6cc", { tilt, rot: -90 + rot, shape: "obovate", turn: .42, band: "#efc95a", bandK: .42, bandW: .7, edgeHi: "#f8efdc" });
    return s + K.C(c[0], c[1], R * .14, "#e0a83c");
  }
  reg("plumeria", { name: "Plumeria", zone: "under", size: "l",
    fact: "Plumeria smells sweetest at night. In Hawaii its waxy flowers are strung into leis." }, [214, 268], (K) => {
    const P = K.pot(106, 222, 78, 48, "stone"), by = P.soilY, C = PK.G.leaf;
    let s = P.soil;
    const br = (pts, w0, w1) => K.stem(pts, w0, w1, "#a49a84", { band: "#bcb39e" });
    // the trunk forks in Ys, blunt rounded tips
    const tips = [[48, 92], [92, 62], [128, 58], [170, 86]];
    s += br([[104, by], [104, 186], [100, 160]], 12, 10);
    s += br([[100, 162], [84, 136], [64, 116], [48, 92]], 9, 7) + br([[102, 162], [100, 120], [94, 90], [92, 62]], 9, 7) + br([[104, 160], [116, 128], [124, 96], [128, 58]], 9, 7) + br([[106, 164], [138, 140], [160, 112], [170, 86]], 9, 7);
    // a tuft of long leaves round each tip, then the flower clusters
    tips.forEach(([x, y], j) => { const n = K.mini ? 5 : 7;
      for (let i = 0; i < n; i++) { const a = rad(-200 + 220 * i / (n - 1) + j * 6), L = 40 + (i % 2) * 6, t = [x + Math.cos(a) * L, y + Math.sin(a) * L * .8 + L * .18];
        s += K.leaf([[x, y], K.lerp([x, y], t, .5).map((v, k) => v + (k ? -2 : 0)), t], 7.4, i % 2 ? C[0] : PK.G.deep[0], { shape: "elliptic", light: i % 2 ? C[1] : PK.G.deep[1], lightSide: Math.cos(a) > 0 ? -1 : 1, vein: C[2], veins: 7, slant: .02, reach: .95 }); } });
    const cluster = (x, y, list) => list.map(([dx, dy, r, rot, t]) => K.stem([[x, y], [x + dx, y + dy]], 1.6, 1.4, "#8a9a5a", { ow: K.FW * .5 }) + plumeriaBloom(K, [x + dx, y + dy], r * (K.mini ? 1.25 : 1), rot, t)).join("");
    s += cluster(92, 62, [[-10, -14, 12, 8, .8], [10, -16, 12.5, -12, .85], [0, -26, 11, 20, .7]]) + cluster(48, 92, [[-6, -16, 11.5, 0, .8], [10, -12, 11, 16, .9]]);
    s += cluster(170, 86, [[4, -16, 12, -6, .85], [-12, -12, 10.5, 24, .75]]) + cluster(128, 58, [[8, -16, 11.5, 10, .8]]);
    return s + P.front;
  });
  // ================================================================ 17. Gardenia
  // Gardenia jasminoides: a neat shrub of glossy dark leaves with deep carved veins, and creamy double flowers of
  // overlapping rounded petals spiralling in to a closed heart; a pointed green bud twisting open.
  function rosette(K, c, R, cols, f = {}) {
    // a flat waxy gardenia: two rings of broad petals overlapping in a pinwheel spiral, a small open heart
    const t = f.tilt || .8;
    let s = K.ring(c[0], c[1], 6, R, R * .5, cols[0], { tilt: t, rot: -80, shape: "obovate", turn: .34, band: cols[1], bandK: .5, edgeHi: cols[2], veins: 2, vein: cols[3] });
    s += K.ring(c[0], c[1] - R * .04, 6, R * .58, R * .4, cols[1], { tilt: t + .04, rot: -50, shape: "obovate", turn: .34, edge: false, ow: K.FW * .7 });
    return s + K.C(c[0], c[1] - R * .05, R * .12, "#e6d48e");
  }
  const bushLeaves = (K, list, C, f = {}) => list.map(([b, a, L, ls]) => { const t = [b[0] + Math.cos(rad(a)) * L, b[1] + Math.sin(rad(a)) * L];
    return K.leaf([b, K.lerp(b, t, .5).map((v, i) => v + (i ? 1.6 : 0)), t], L * (f.wk || .3), C[0], { shape: f.shape || "elliptic", light: C[1], lightSide: ls, vein: C[2], veins: f.veins || 6 }); }).join("");
  reg("gardenia", { name: "Gardenia", zone: "under", size: "m",
    fact: "Gardenias are cousins of the coffee plant. One flower can scent a whole room." }, [200, 196], (K) => {
    const P = K.pot(100, 150, 66, 44, "celadon"), by = P.soilY, C = ["#3b6e4a", "#5b9064", "#2a523a"];
    let s = P.soil;
    const br = (pts) => K.stem(pts, 3.6, 2.4, "#7d6a4a", { band: "#977f58" });
    s += br([[96, by], [84, 120], [56, 92]]) + br([[104, by], [118, 118], [148, 90]]) + br([[100, by], [101, 110], [100, 66]]);
    const L = [[[56, 92], -160, 30, 1], [[56, 92], -110, 28, -1], [[62, 102], 170, 30, 1], [[76, 114], 150, 26, -1], [[148, 90], -20, 30, -1], [[148, 90], -70, 28, 1], [[140, 100], 10, 30, -1], [[124, 112], 30, 26, 1],
      [[100, 66], -130, 26, 1], [[100, 66], -50, 26, -1], [[100, 84], 190, 28, 1], [[101, 92], -8, 28, -1], [[90, 128], 165, 24, 1], [[110, 126], 15, 24, -1], [[78, 98], -120, 22, -1], [[124, 96], -60, 22, 1]];
    s += bushLeaves(K, L.filter((_, i) => !K.mini || i % 3 !== 2), C, { wk: .32 });
    s += shape(K, [[100, 40], [104, 50], [104, 60], [100, 66], [96, 60], [96, 50]], "#9fbf7a", K.F("M100,38 H110 V68 H100Z", "#b9d394") + K.L("M100,44 Q97,54 101,64 M102,46 Q106,54 103,62", "#6f9a58", K.mini ? 1.2 : .9, .9) + K.F("M94,38 H106 V46 H94Z", "#f1e6cc"));
    const GC = ["#f4e8cf", "#faf1df", "#fbf4e6", "#d9c79e"], fk = K.mini ? 1.3 : 1;
    s += rosette(K, [52, 80], 20 * fk, GC) + rosette(K, [150, 92], 21 * fk, GC, { tilt: .66 }) + rosette(K, [108, 116], 16 * fk, GC, { tilt: .78 });
    return s + P.front;
  });

  // ================================================================ 18. Jasmine
  // Jasminum polyanthum: a twining vine up a bamboo stake, leaves of five small leaflets, and sprays of starry
  // five-petalled cream flowers opening from rosy tube buds.
  const starFlower = (K, c, r, col, f = {}) => K.ring(c[0], c[1], 5, r, r * .3, col, { tilt: f.tilt || .9, rot: f.rot || -90, shape: "elliptic", band: f.band || "#fbf3e2", edge: false, ow: K.FW * .65 }) + K.C(c[0], c[1], r * .16, f.eye || "#e3b85a");
  const tubeBud = (K, from, ang, L, col) => { const a = rad(ang), e = [from[0] + Math.cos(a) * L, from[1] + Math.sin(a) * L];
    return K.stem([from, e], L * .16, L * .26, col, { ow: K.FW * .55 }); };
  function pinnate(K, b, ang, L, C, n = 5) {
    const a = rad(ang), e = [b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L + L * .1]; let s = K.stem([b, K.lerp(b, e, .5), e], 1.8, 1.3, "#6f9445", { ow: K.FW * .45 });
    const pairs = Math.floor((n - 1) / 2);
    for (let i = 0; i < pairs; i++) { const u = .3 + .6 * i / Math.max(1, pairs), q = K.lerp(b, e, u);
      for (const sd of [1, -1]) { const aa = a + sd * rad(60), t = [q[0] + Math.cos(aa) * L * .32, q[1] + Math.sin(aa) * L * .32 + 1.5]; s += K.leaf([q, K.lerp(q, t, .5), t], L * .13, C[0], { shape: "lance", light: C[1], lightSide: sd, vein: C[2], veins: 0, tex: false }); } }
    const t = [e[0] + Math.cos(a) * L * .36, e[1] + Math.sin(a) * L * .36 + 1];
    return s + K.leaf([e, K.lerp(e, t, .5), t], L * .15, C[0], { shape: "lance", light: C[1], vein: C[2], veins: 0, tex: false });
  }
  reg("jasmine", { name: "Jasmine", zone: "under", size: "m",
    fact: "Jasmine tea is made by leaving tea leaves with fresh jasmine flowers overnight, so they soak up the scent." }, [184, 238], (K) => {
    const P = K.pot(92, 194, 58, 42, "ochre"), by = P.soilY, G = PK.G.leaf;
    let s = P.soil + K.stem([[92, by], [92, 100], [92.6, 16]], 3.2, 2.6, "#cfae72", { ow: K.FW * .65 }) + (K.mini ? "" : K.L("M90.4,60 H94.4 M90.4,130 H94.4", "#a8823a", 1.2, .9));
    const vine = [[88, by], [100, 170], [84, 146], [100, 122], [84, 98], [100, 74], [86, 50], [96, 30]];
    s += K.stem(vine, 2.4, 1.6, "#6f8a4a", { ow: K.FW * .6 });
    if (!K.mini) s += K.stem([[84, 98], [60, 88], [40, 96], [28, 116]], 2, 1.4, "#6f8a4a", { ow: K.FW * .55 }) + K.stem([[100, 74], [126, 66], [148, 76], [158, 98]], 2, 1.4, "#6f8a4a", { ow: K.FW * .55 });
    const lv = [[[100, 170], -10, 24], [[84, 146], 190, 24], [[100, 122], -20, 22], [[92, 160], 200, 22], [[90, 110], -10, 22], [[50, 90], -60, 18], [[138, 70], -110, 18], [[60, 88], -120, 20], [[40, 96], 150, 20], [[126, 66], -70, 20], [[148, 76], 20, 20], [[96, 30], -150, 18], [[86, 50], 200, 18], [[100, 74], -60, 18]];
    lv.filter((_, i) => !K.mini || [0, 1, 2, 3, 4, 11, 12, 13].includes(i)).forEach(([b, a, L]) => { s += pinnate(K, b, a, L * 1.45, G, 5); });
    const spray = (p, list) => list.map(([dx, dy, kind, r]) => K.stem([p, [p[0] + dx, p[1] + dy]], 1.1, .9, "#7f9a52", { ow: K.FW * .4 }) + (kind ? starFlower(K, [p[0] + dx, p[1] + dy], r * (K.mini ? 1.7 : 1.3), "#f4e8d2") : tubeBud(K, [p[0] + dx, p[1] + dy], -90 + dx * 4, 10, "#d494a2"))).join("");
    if (K.mini) s += spray([96, 30], [[-10, -4, 1, 10], [10, -8, 1, 10]]) + spray([100, 122], [[14, -6, 1, 10]]) + spray([84, 146], [[-14, -2, 1, 10]]);
    else s += spray([28, 116], [[-6, 4, 1, 8], [6, 8, 1, 8.5], [0, 16, 1, 7.5], [-10, 14, 0]]) + spray([158, 98], [[6, 4, 1, 8.5], [-6, 8, 1, 8], [2, 16, 0], [12, 14, 1, 7.5]]);
    if (!K.mini) s += spray([96, 30], [[-8, -6, 1, 8.5], [8, -8, 1, 8], [0, -16, 0]]);
    if (!K.mini) s += spray([70, 90], [[-2, -12, 1, 7.5], [8, -10, 0]]) + spray([110, 126], [[10, -6, 1, 8], [14, 4, 0]]);
    return s + P.front;
  });

  // ================================================================ 19. Camellia
  // Camellia japonica: a shrub of glossy oval leaves and big rose-red flowers of round petals in two rings round a gold
  // boss of stamens; fat round buds.
  function camelliaBloom(K, c, R, f = {}) {
    const t = f.tilt || .74;
    let s = K.ring(c[0], c[1], 6, R, R * .6, "#c8384a", { tilt: t, rot: -70, shape: "round", band: "#d85a68", bandK: .7, bandW: .7, veins: 3, vein: "#a52a3c" });
    s += K.ring(c[0], c[1] - R * .06, 5, R * .7, R * .52, "#d4485a", { tilt: t + .05, rot: -100, shape: "round", band: "#e06d78", bandK: .7 });
    const nS = K.mini ? 7 : 14; let st = "";
    for (let i = 0; i < nS; i++) { const a = Math.PI * 2 * i / nS, x = c[0] + Math.cos(a) * R * .2, y = c[1] - R * .1 + Math.sin(a) * R * .2 * t; st += `M${K.n(c[0])},${K.n(c[1] - R * .04)} L${K.n(x)},${K.n(y - R * .12)} `; }
    s += K.L(st, "#f2d27a", (K.mini ? 1.6 : 1.1) * K.m, 1) + ell(K, c[0], c[1] - R * .2, R * .2, R * .1, "#efc24a", .7);
    return s;
  }
  reg("camellia", { name: "Camellia", zone: "under", size: "m",
    fact: "Its cousin Camellia sinensis is the tea plant: every cup of green or black tea comes from camellia leaves." }, [196, 210], (K) => {
    const P = K.pot(98, 164, 64, 44, "terracotta"), by = P.soilY, C = ["#3f7550", "#5f9967", "#2f5a3e"];
    let s = P.soil;
    const br = (pts) => K.stem(pts, 3.8, 2.4, "#7d6a4a", { band: "#977f58" });
    s += br([[94, by], [80, 126], [52, 98]]) + br([[102, by], [118, 124], [148, 96]]) + br([[98, by], [99, 112], [96, 56]]);
    const L = [[[52, 98], -150, 28, 1], [[52, 98], 170, 28, -1], [[66, 112], -120, 24, 1], [[80, 124], 160, 24, -1], [[148, 96], -30, 28, -1], [[148, 96], 10, 28, 1], [[134, 110], -60, 24, -1], [[118, 122], 20, 24, 1],
      [[96, 56], -140, 24, 1], [[96, 56], -40, 24, -1], [[97, 80], 200, 26, 1], [[98, 88], -20, 26, -1], [[92, 136], 170, 22, 1], [[106, 134], 10, 22, -1]];
    s += bushLeaves(K, L.filter((_, i) => !K.mini || i % 3 !== 2), C, { wk: .36, shape: "ovate", veins: 5 });
    const bud = (x, y, r) => shape(K, ellPts(x, y, r, r * 1.1, 20), "#7f9a52", K.F(K.sm(ellPts(x, y - r * .5, r * .7, r * .6, 16)), "#c8384a") + K.L(`M${K.n(x - r * .6)},${K.n(y)} Q${K.n(x)},${K.n(y + r * .5)} ${K.n(x + r * .6)},${K.n(y)}`, "#5f7f40", 1, .9));
    s += bud(96, 50, 6) + bud(40, 84, 5);
    const fk = K.mini ? 1.3 : 1;
    s += camelliaBloom(K, [60, 84], 22 * fk) + camelliaBloom(K, [146, 100], 23 * fk, { tilt: .68 }) + camelliaBloom(K, [102, 124], 17 * fk, { tilt: .8 });
    return s + P.front;
  });

  // ================================================================ 20. Lady's slipper orchid
  // Paphiopedilum: a fan of strap leaves mottled with darker green, and one flower on a tall slim stalk: a broad striped
  // top sepal, two long side petals held out, and the glossy wine-brown pouch (the slipper) below.
  reg("ladyslipper", { name: "Lady's slipper orchid", zone: "floor", size: "s",
    fact: "Named for its pouch, shaped like a little slipper. These orchids grow slowly and a plant can live for decades." }, [160, 220], (K) => {
    const P = K.pot(80, 180, 54, 38, "stone"), by = P.soilY, C = ["#5e8a5a", "#7fa874", "#3f6a42"];
    let s = P.soil;
    const fc = [86, 80];
    s += K.stem([[82, by], [84, 130], [85, 96], [fc[0], fc[1] + 4]], 2.6, 2.2, "#6e5a44", { ow: K.FW * .6 });
    const mot = (S) => { if (K.mini) return ""; let m = ""; for (let k = 0; k < 9; k++) { const u = .12 + .8 * ((k * .618) % 1), sd = (k % 2 ? 1 : -1) * .45, q = S.R.at(u), p = S.map([q.p[0] + q.nm[0] * sd * S.hwA(u), q.p[1] + q.nm[1] * sd * S.hwA(u)]);
      m += `<ellipse cx="${K.n(p[0])}" cy="${K.n(p[1])}" rx="2.4" ry="1.4" fill="#3f6a42" opacity=".55" transform="rotate(${K.n(q.ang)} ${K.n(p[0])} ${K.n(p[1])})"/>`; } return m; };
    const lf = (a, L, ls) => { const b = [80, by], t = [b[0] + Math.cos(rad(a)) * L, b[1] + Math.sin(rad(a)) * L + L * .3]; return K.leaf([b, K.lerp(b, t, .5).map((v, i) => v + (i ? -L * .12 : 0)), t], 8, C[0], { shape: "strap", light: C[1], lightSide: ls, vein: C[2], veins: 0, parallel: 2, inside: mot }); };
    s += lf(-150, 56, 1) + lf(-30, 56, -1) + lf(-118, 46, 1) + lf(-62, 48, -1);
    s += K.petal(fc, 164, 34, 5.6, "#9a6a4a", { shape: "strap", band: "#b78a62", bandK: .8, bandW: .4, bend: .1 }) + K.petal(fc, 16, 34, 5.6, "#9a6a4a", { shape: "strap", band: "#b78a62", bandK: .8, bandW: .4, bend: -.1 });
    s += K.petal([fc[0], fc[1] - 2], -90, 30, 14, "#e8e4c4", { shape: "round", band: "#cfe0a6", bandK: .55, bandW: .7, veins: 5, vein: "#7a3b3a" });
    const pouch = K.sm([[fc[0] - 9, fc[1] + 4], [fc[0] - 12, fc[1] + 16], [fc[0] - 7, fc[1] + 28], [fc[0], fc[1] + 31], [fc[0] + 7, fc[1] + 28], [fc[0] + 12, fc[1] + 16], [fc[0] + 9, fc[1] + 4], [fc[0], fc[1] + 8]]);
    s += K.F(pouch, "#8a3d3a") + K.clip(pouch, K.F(`M${fc[0] - 14},${fc[1]} H${fc[0] - 2} V${fc[1] + 34} H${fc[0] - 14}Z`, "#a5524a") + K.L(`M${fc[0] - 5},${fc[1] + 12} Q${fc[0] - 6},${fc[1] + 22} ${fc[0] - 2},${fc[1] + 27}`, "#c8786a", K.mini ? 1.4 : 1.2, .9)) + K.outline(pouch, K.FW * .9);
    s += ell(K, fc[0], fc[1] + 1, 4.6, 3.4, "#c9cf7a", .8);
    return s + P.front;
  });

  // ================================================================ 21. Vanilla orchid
  // Vanilla planifolia: a thick green vine climbing a mossy pole by short roots, fleshy oval leaves one by one along
  // it, pale yellow-green trumpet flowers, and a hanging bunch of long green bean pods (the vanilla beans).
  reg("vanilla", { name: "Vanilla orchid", zone: "under", size: "m",
    fact: "Vanilla beans are the pods of this climbing orchid. Each flower opens for just one day, so growers pollinate them by hand with a tiny stick." }, [180, 252], (K) => {
    const P = K.pot(90, 208, 62, 42, "celadon"), by = P.soilY, C = PK.G.leaf;
    let s = P.soil;
    const pole = "M82," + by + " V16 Q82,10 90,10 Q98,10 98,16 V" + by + "Z";
    s += K.F(pole, "#7d6044") + K.clip(pole, K.F("M90,0 H100 V260 H90Z", "#6a4f37") + (K.mini ? "" : K.speckle(80, 100, 14, by, 4.2, "#8fae5c", .9, .85))) + K.outline(pole, K.FW * .8);
    const nodes = [[86, by], [96, 176], [84, 150], [96, 124], [84, 98], [96, 72], [86, 48], [94, 26]];
    s += K.stem(nodes, 4, 3, "#79a052", { band: "#94bb6a" });
    if (!K.mini) nodes.slice(1, -1).forEach((p, i) => { const sd = i % 2 ? 1 : -1; s += K.L(`M${K.pt(p)} q${sd * -4},2 ${sd * -6},6`, "#8a7a5a", 1.4, 1); });
    nodes.slice(1).forEach((p, i) => { const sd = i % 2 ? -1 : 1, a = rad(sd > 0 ? -20 : 200), L = 32 - i * 1.4, t = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L + 6];
      s += K.leaf([p, K.lerp(p, t, .5).map((v, j) => v + (j ? -4 : 0)), t], L * .3, C[0], { shape: "elliptic", light: C[1], lightSide: -sd, vein: C[2], veins: 0, parallel: 2, fleck: 6 }); });
    const pb = [96, 124];
    [[-10, 0], [-4, 2], [3, 1], [9, -1]].forEach(([dx, dy], i) => { const e = [pb[0] + 40 + dx * 1.4, pb[1] + 52 + dy * 3 + (i % 2) * 4];
      s += K.stem([[pb[0] + 34, pb[1] + 4], [pb[0] + 38 + dx * .6, pb[1] + 26], e], 3.6, 2.6, i % 2 ? "#6f9a4a" : "#7fa858", { band: "#9cc276", ow: K.FW * .7 }); });
    s += K.stem([pb, [pb[0] + 18, pb[1] - 4], [pb[0] + 34, pb[1] + 4]], 2, 1.6, "#79a052", { ow: K.FW * .55 });
    const fl = (c, a, r) => { const ax = rad(a); let t = "";
      [-60, -25, 25, 60, 180].forEach((da) => { t += K.petal(c, a + da + 180, r, r * .2, "#e6e1a4", { shape: "lance", band: "#efebbe", edge: false, ow: K.FW * .7 }); });
      const tip = [c[0] + Math.cos(ax) * r * .9, c[1] + Math.sin(ax) * r * .9];
      t += K.stem([c, tip], r * .3, r * .5, "#efe6b0", { ow: K.FW * .7 }) + K.C(tip[0], tip[1], r * .16, "#e8c45a");
      return t; };
    s += K.stem([[84, 98], [64, 92], [52, 82]], 1.8, 1.5, "#79a052", { ow: K.FW * .5 }) + fl([52, 80], 160, K.mini ? 18 : 15) + K.stem([[96, 72], [116, 64], [128, 52]], 1.8, 1.5, "#79a052", { ow: K.FW * .5 }) + fl([130, 50], 20, K.mini ? 18 : 15);
    return s + P.front;
  });

  // ================================================================ 22. Ghost orchid (rare)
  // Dendrophylax lindenii: leafless, it lives as a web of flat grey-green roots on a slab of cypress bark (hung on its
  // hook), and one pale flower on a long thin stalk seems to float in the air: small narrow sepals and petals, and a
  // broad lip with two long, curling, ribbon-like tails.
  reg("ghostorchid", { name: "Ghost orchid", zone: "canopy", size: "m", rare: true,
    fact: "The ghost orchid has no leaves at all. Its green roots do the leaves' work on the bark of a swamp tree, and its pale flower seems to float." }, [196, 250], (K) => {
    let s = "";
    // what it lives on (Jaime 12-30: no loose slab on a hook): the weathered snag of an old swamp cypress, its top broken off
    // in a storm, its foot flaring into roots on a mossy hummock. In the room (K.bare) the Conservatory's own old tree
    // stands behind it instead, so its roots cling to that.
    // (its top is weathered round and mossy, with a little fern, never a sawn-off stump: the hub's reviewers, 12-30)
    const bark = "M52,28 C51,18 57,12 63,16 C66,6 77,5 80,14 C86,12 91,20 89,28 C88,90 92,170 96,226 C102,238 116,242 126,248 L16,248 C26,242 40,238 46,226 C50,170 54,90 52,26Z";
    if (!K.bare) { const hum = "M4,250 C14,238 40,232 70,232 C102,232 128,238 138,250Z";
      s += K.F(hum, "#7f9e5a") + K.clip(hum, K.mini ? "" : K.speckle(4, 138, 232, 250, 5, "#9cba70", .9, .8)) + K.outline(hum, K.FW * .9);
      s += K.F(bark, "#9a7a58") + K.clip(bark, K.L("M60,24 Q57,140 54,236 M71,14 Q74,140 70,246 M82,20 Q79,140 88,240 M46,230 Q36,240 26,246 M96,230 Q106,240 116,246", "#7d6044", K.mini ? 1.6 : 1.3, .9) + K.F("M80,0 H130 V250 H80Z", "#86684a", .6) + (K.mini ? "" : K.speckle(40, 110, 20, 246, 7, "#b39472", .9, .7))) + K.outline(bark, K.FW);
      s += K.L("M54,24 C55,17 60,15 63,19 M67,13 C70,9 76,9 78,15", "#c9ab84", 1.4 * K.m, .9);
      const cap = "M49,30 C50,21 57,17 63,21 C67,13 78,12 81,20 C88,18 93,25 91,32 C80,27 62,28 49,30Z";
      s += K.F(cap, "#86ac5c") + K.L("M56,25 Q63,22 68,24 M74,20 Q80,19 85,24", "#a3c574", 1.4 * K.m, 1) + K.outline(cap, K.FW * .8);
      s += K.stem([[84, 22], [92, 12], [100, 8]], 1.8, 1.4, "#6f9a58", { ow: K.FW * .5 }) + K.leaf([[86, 18], [92, 9], [99, 2]], 3.4, "#6f9a58", { shape: "lance", veins: 0, tex: false }) + K.leaf([[84, 20], [78, 10], [74, 3]], 3, "#7fa65a", { shape: "lance", veins: 0, tex: false }); }
    // the roots: flat silvery-green ribbons clinging in loose, roughly parallel runs down and across the bark
    const roots = [[[66, 104], [60, 126], [64, 152], [58, 182], [62, 206]], [[72, 104], [76, 130], [72, 160], [78, 190]], [[68, 100], [62, 80], [66, 58], [60, 42]], [[74, 102], [82, 88], [80, 66]], [[70, 108], [54, 118], [46, 132]], [[76, 108], [90, 116], [96, 128]]];
    roots.filter((_, i) => !K.mini || i < 4).forEach((r) => { s += K.stem(r, 4.2, 3, "#a9b89a", { band: "#c2cfb2", ow: K.FW * .7 }) + K.C(r[r.length - 1][0], r[r.length - 1][1], 1.6 * (K.mini ? 1.3 : 1), "#86ad5c"); });
    const fc = [134, 84];
    s += K.stem([[74, 104], [96, 84], [118, 74], [fc[0], fc[1] - 6]], 2.2, 1.8, "#9fae86", { ow: K.FW * .5 });
    const PC = "#ece6cc", PB = "#f3eedc", fk = K.mini ? 2.3 : 1.95;
    s += K.petal(fc, -90, 18 * fk, 2.6 * fk, PC, { shape: "lance", band: PB, edge: false }) + K.petal(fc, -150, 16 * fk, 2.4 * fk, PC, { shape: "lance", band: PB, edge: false }) + K.petal(fc, -30, 16 * fk, 2.4 * fk, PC, { shape: "lance", band: PB, edge: false });
    s += K.petal(fc, 160, 14 * fk, 2.2 * fk, PC, { shape: "lance", edge: false }) + K.petal(fc, 20, 14 * fk, 2.2 * fk, PC, { shape: "lance", edge: false });
    const lp = [fc[0], fc[1] + 4 * fk];
    s += K.petal(lp, 90, 14 * fk, 7 * fk, PC, { shape: "obovate", band: PB, bandK: .6 });
    const tail = (sd) => { const b = [lp[0] + sd * 4 * fk, lp[1] + 12 * fk], pts = [b, [b[0] + sd * 6 * fk, b[1] + 14 * fk], [b[0] + sd * 14 * fk, b[1] + 26 * fk], [b[0] + sd * 24 * fk, b[1] + 30 * fk], [b[0] + sd * 28 * fk, b[1] + 24 * fk], [b[0] + sd * 24 * fk, b[1] + 19 * fk]]; return K.stem(pts, 2.8 * fk, 1 * fk, PC, { ow: K.FW * .6 }); };
    s += tail(-1) + tail(1);
    s += ell(K, fc[0], fc[1] + 1, 2.2 * fk, 2 * fk, "#c9d08a", .6);
    return s;
  });

  // ================================================================ 23. Dancing-lady orchid
  // Oncidium: plump ridged green pseudobulbs, each with a pair of strap leaves, and a long arching spray of many small
  // flowers, each a wide ruffled golden skirt (the lip) under a small crest of green-gold sepals (no bars: never a bee).
  function dancer(K, c, r) {
    let s = "";
    s += K.petal([c[0], c[1] - r * .1], -90, r * .52, r * .16, "#b9b452", { shape: "lance", edge: false, ow: K.FW * .6 });
    s += K.petal([c[0], c[1] - r * .1], -150, r * .48, r * .16, "#b9b452", { shape: "lance", edge: false, ow: K.FW * .6 }) + K.petal([c[0], c[1] - r * .1], -30, r * .48, r * .16, "#b9b452", { shape: "lance", edge: false, ow: K.FW * .6 });
    const sk = K.sm([[c[0] - r * .14, c[1] - r * .02], [c[0] - r * .5, c[1] + r * .3], [c[0] - r * .96, c[1] + r * .72], [c[0] - r * .5, c[1] + r * .9], [c[0], c[1] + r * .8], [c[0] + r * .5, c[1] + r * .9], [c[0] + r * .96, c[1] + r * .72], [c[0] + r * .5, c[1] + r * .3], [c[0] + r * .14, c[1] - r * .02]]);
    s += K.F(sk, "#f0c83c") + K.clip(sk, K.F(`M${K.n(c[0] - r)},${K.n(c[1] + r * .52)} H${K.n(c[0] + r)} V${K.n(c[1] + r)} H${K.n(c[0] - r)}Z`, "#f5d866") + (K.mini ? "" : K.L(`M${K.n(c[0] - r * .3)},${K.n(c[1] + r * .2)} Q${K.n(c[0] - r * .4)},${K.n(c[1] + r * .5)} ${K.n(c[0] - r * .32)},${K.n(c[1] + r * .76)} M${K.n(c[0] + r * .3)},${K.n(c[1] + r * .2)} Q${K.n(c[0] + r * .4)},${K.n(c[1] + r * .5)} ${K.n(c[0] + r * .32)},${K.n(c[1] + r * .76)}`, "#d8a52a", .7, .8))) + K.outline(sk, K.FW * .7);
    s += ell(K, c[0], c[1], r * .12, r * .14, "#c98a3a", .6);
    return s;
  }
  reg("dancinglady", { name: "Dancing-lady orchid", zone: "under", size: "m",
    fact: "Each little flower has a wide ruffled lip like a twirling skirt, and one spray can carry a hundred of them." }, [214, 220], (K) => {
    const P = K.pot(70, 182, 64, 36, "basket", { soil: "#6e4a30" }), by = P.soilY, C = PK.G.lime;
    let s = P.soil;
    const spray = [[74, by - 4], [80, 120], [96, 70], [124, 40], [158, 30], [188, 40], [200, 60]];
    s += K.stem(spray, 2.4, 1.6, "#7f8a4e", { ow: K.FW * .55 });
    const SP = K.along(spray, 60);
    const bulb = (x, h, w) => { const d = K.sm([[x - w * .5, by + 1], [x - w * .62, by - h * .4], [x - w * .3, by - h], [x + w * .3, by - h], [x + w * .62, by - h * .4], [x + w * .5, by + 1]]);
      return K.F(d, "#8fae58") + K.clip(d, K.F(`M${x - w},${by - h - 2} H${x} V${by + 2} H${x - w}Z`, "#a9c46e") + K.L(`M${x - w * .2},${by} Q${x - w * .26},${by - h * .5} ${x - w * .14},${by - h + 1} M${x + w * .2},${by} Q${x + w * .26},${by - h * .5} ${x + w * .14},${by - h + 1}`, "#6f8a3e", K.mini ? 1.2 : .9, .9)) + K.outline(d, K.FW * .8); };
    const lf = (b, a, L, ls) => { const t = [b[0] + Math.cos(rad(a)) * L, b[1] + Math.sin(rad(a)) * L + L * .14]; return K.leaf([b, K.lerp(b, t, .5), t], 7, C[0], { shape: "strap", light: C[1], lightSide: ls, vein: C[2], veins: 0, parallel: 2 }); };
    s += bulb(56, 22, 15) + bulb(86, 20, 14);
    s += lf([54, by - 20], -120, 50, 1) + lf([58, by - 20], -84, 46, -1) + lf([84, by - 18], -66, 48, -1) + lf([88, by - 18], -30, 44, 1);
    s += bulb(70, 26, 17) + lf([68, by - 24], -100, 54, 1) + lf([72, by - 24], -50, 50, -1);
    s += P.front;
    const us = K.mini ? [.42, .56, .7, .84, .96] : [.36, .44, .52, .6, .66, .72, .78, .84, .9, .96];
    us.forEach((u, i) => { const q = SP.at(u), sd = i % 2 ? 1 : -1, c = [q.p[0] + q.nm[0] * sd * 10, q.p[1] + q.nm[1] * sd * 10 + 6];
      s += K.stem([q.p, c], 1.2, 1, "#7f8a4e", { ow: K.FW * .45 }) + dancer(K, c, (K.mini ? 15 : 12) * (1 - Math.abs(u - .66) * .5)); });
    return s;
  });

  // ================================================================ 24. Darwin's orchid (comet orchid)
  // Angraecum sesquipedale: a stem with two neat ranks of thick strap leaves, and big waxy ivory star flowers, each
  // trailing an extraordinary long green spur down below it.
  function cometBloom(K, c, R) {
    let s = K.stem([[c[0] + R * .05, c[1] + R * .1], [c[0] + R * .2, c[1] + R * 1.2], [c[0] - R * .1, c[1] + R * 2.3], [c[0] + R * .15, c[1] + R * 3.1]], R * .14, R * .07, "#a9c07a", { band: "#c2d494", ow: K.FW * .6 });
    s += K.ring(c[0], c[1], 6, R, R * .22, "#efe7cc", { tilt: .92, rot: -90, shape: "lance", band: "#f6f0dc", bandK: .7, bandW: .5, edgeHi: "#f8f3e4" });
    s += K.petal([c[0], c[1] - R * .05], 90, R * .9, R * .38, "#f3ecd4", { shape: "ovate", band: "#f8f3e2", bandK: .6, veins: 2, vein: "#d6caa2" });
    return s + ell(K, c[0], c[1] - R * .08, R * .1, R * .09, "#e2d8a8", .6);
  }
  reg("darwinorchid", { name: "Darwin's orchid", zone: "under", size: "m",
    fact: "Its nectar sits at the bottom of a spur about 30 cm long. Darwin guessed a moth with a tongue that long must exist, and 40 years later one was found." }, [206, 244], (K) => {
    const P = K.pot(96, 200, 58, 42, "terracotta", { soil: "#6e4a30" }), by = P.soilY, C = ["#4f7d52", "#6f9e6a", "#36603a"];
    let s = P.soil;
    if (!K.mini) s += [[82, by - .5], [92, by + .6], [106, by - .6]].map(([x, y]) => `<rect x="${x - 2.4}" y="${y - 1.1}" width="4.8" height="2.2" rx=".8" fill="#9a6a42"/>`).join("");
    s += K.stem([[96, by], [96, 120], [97, 80]], 5, 4.4, "#6f8a4a", { band: "#8aa462" });
    const lv = [[160, 50, -1], [20, 52, 1], [170, 48, -1], [10, 50, 1], [-160, 44, -1], [-20, 46, 1], [-150, 38, -1], [-30, 40, 1]];
    lv.forEach(([a, L, ls], i) => { const b = [96 + (i % 2 ? 2 : -2), by - 14 - i * 9], t = [b[0] + Math.cos(rad(a)) * L, b[1] + Math.sin(rad(a)) * L - L * .12];
      s += K.leaf([b, K.lerp(b, t, .5).map((v, j) => v + (j ? -L * .14 : 0)), t], 7.6, C[0], { shape: "strap", light: C[1], lightSide: ls, vein: C[2], veins: 0, parallel: 1, tex: false }); });
    s += K.stem([[96, 128], [70, 112], [52, 92]], 2, 1.7, "#7f9a52", { ow: K.FW * .5 }) + K.stem([[98, 110], [126, 100], [148, 82]], 2, 1.7, "#7f9a52", { ow: K.FW * .5 });
    s += K.stem([[97, 84], [104, 66], [112, 56]], 1.6, 1.4, "#7f9a52", { ow: K.FW * .5 }) + shape(K, [[112, 46], [117, 54], [116, 60], [112, 62], [108, 60], [107, 54]], "#e8e2c0");
    const fk = K.mini ? 1.3 : 1;
    s += cometBloom(K, [50, 96], 22 * fk) + cometBloom(K, [150, 72], 23 * fk);
    return s + P.front;
  });

  // ================================================================ 25. Bat flower
  // Tacca chantrieri: broad glossy leaves on long stalks, and on its own stalk the flower head: two large broad bracts
  // of deep plum spread up and out (one larger, tilted: never a matched pair) behind a small cluster of hanging plum
  // flowers, with long fine whisker threads trailing below. Just the flower: no bat.
  reg("batflower", { name: "Bat flower", zone: "floor", size: "m",
    fact: "Its deep plum bracts can be 30 cm across, and its long whisker threads can trail down over half a metre." }, [204, 236], (K) => {
    const P = K.pot(102, 192, 66, 42, "ochre"), by = P.soilY, C = PK.G.deep;
    let s = P.soil;
    const leaf = (x0, b, t, W, ls, tu) => K.stem([[x0, by], K.lerp([x0, by], b, .5), b], 3.8, 3, "#5f8a52", { band: "#7aa266" }) + K.leaf([b, K.lerp(b, t, .5).map((v, i) => v + (i ? -4 : 0)), t], W, C[0], { shape: "elliptic", light: C[1], lightSide: ls, vein: C[2], veins: 7, turn: tu, fleck: 6 });
    s += leaf(96, [60, 160], [16, 136], 15, 1, -.1) + leaf(108, [146, 160], [190, 138], 15, -1, .1);
    const fc = [104, 96];
    s += K.stem([[102, by], [104, 150], [fc[0], fc[1] + 6]], 3.4, 3, "#5a4a52", { band: "#6e5a64", ow: K.FW * .7 });
    const PL = "#4f3048", PLL = "#6a4560", PV = "#3a2236";
    // the bracts: one big broad bract standing upright, a smaller one lower and behind it, turned away (3/4, never a
    // mirrored pair of wings), two narrow ones hanging; the whiskers fall long, off to one side
    const PD = "#3e2638";
    s += K.leaf([[fc[0] - 2, fc[1] + 2], [fc[0] - 20, fc[1] - 6], [fc[0] - 40, fc[1] - 4]], 13, PD, { shape: "ovate", light: PL, lightSide: 1, vein: PV, veins: 4, edgeHi: "#5e3c56", turn: -.3, map: (q) => [q[0], q[1] + (q[0] - fc[0]) * -.12] });
    s += K.leaf([[fc[0] + 2, fc[1] + 2], [fc[0] + 10, fc[1] - 30], [fc[0] + 14, fc[1] - 70]], 25, PL, { shape: "ovate", light: PLL, lightSide: -1, vein: PV, veins: 6, edgeHi: "#7a5470", turn: .12 });
    s += K.petal([fc[0] + 3, fc[1] + 5], 58, 22, 3.6, "#4a2e44", { shape: "lance", band: "#5e3a56", edge: false }) + K.petal([fc[0] - 3, fc[1] + 5], 118, 18, 3.2, "#4a2e44", { shape: "lance", band: "#5e3a56", edge: false });
    // (in the room, K.bare, the whiskers are shorter and fewer: at phone size the long ones read as a stray line)
    const nW = K.mini ? (K.bare ? 3 : 4) : 8; let wd = "";
    for (let i = 0; i < nW; i++) { const x0 = fc[0] + 4 + i * 1.6, L = (K.bare && K.mini ? 44 : 100) + ((i * 37) % 21), w = ((i * 13) % 7) - 3, ex = x0 + 18 + i * 3 + w * 2, ey = fc[1] + 10 + L;
      wd += `M${K.n(x0)},${K.n(fc[1] + 10)} C${K.n(x0 + 8 + w * 2)},${K.n(fc[1] + 10 + L * .35)} ${K.n(ex - w * 3)},${K.n(fc[1] + 10 + L * .7)} ${K.n(ex)},${K.n(ey)} q${K.n(w >= 0 ? 4 : -4)},3 ${K.n(w >= 0 ? 2 : -2)},-2 `; }
    s += K.L(wd, "#8a6a84", (K.mini ? 1.3 : .9) * K.m, .9);
    // the small drooping flowers, clustered (never a pair), maroon with green tips
    [[-7, 11, 5.4], [1, 16, 5.8], [8, 10, 5.2], [-1, 5, 5], [6, 3, 4.6], [-6, 2, 4.4]].forEach(([dx, dy, r]) => { const c = [fc[0] + dx, fc[1] + dy];
      s += K.stem([fc, c], 1.4, 1.2, "#5a4a52", { ow: K.FW * .45 }) + shape(K, [[c[0], c[1] - r], [c[0] + r * .8, c[1] - r * .2], [c[0] + r * .5, c[1] + r * .8], [c[0] - r * .5, c[1] + r * .8], [c[0] - r * .8, c[1] - r * .2]], "#4e2a3e", K.F(`M${K.n(c[0] - r)},${K.n(c[1] + r * .2)} H${K.n(c[0] + r)} V${K.n(c[1] + r)} H${K.n(c[0] - r)}Z`, "#7f8a4e"), K.FW * .7); });
    return s + P.front;
  });
})();
