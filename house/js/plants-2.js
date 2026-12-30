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
  // (redrawn 2026-12-30, batch 5) The raised leaves are shallow CUPS held high on long prickly stalks: each shows its
  // pale blue-green underside as a rim below the top, a silver bead of rain rolling in it. A young leaf still ROLLED
  // up like a scroll rises on its own stalk. The big flower is a cup of broad pointed petals in two layers, blush pink
  // fading to cream at the base, round the flat-topped golden seed pod and its fringe of stamens; a fat bud beside it,
  // and an old seed head (a green "shower head" with seeds in its holes) nodding on the left.
  reg("lotus", { name: "Sacred lotus", zone: "pond", size: "m",
    fact: "Lotus leaves shed water so well that raindrops roll off and carry the dust away with them: a self-cleaning leaf." }, [224, 232], (K) => {
    let s = water(K, 4, 220, 194, 230);
    const stalk = (pts, w = 3) => K.stem(pts, w, w * .8, "#7f9c58", { band: "#9cb873" });
    // a raised leaf held as a shallow cup: its pale underside rim shows below the top, a bead of rain on it
    const cupPad = (cx, cy, rx, ry, f = {}) => { const und = ellPts(cx, cy + ry * .55, rx * .9, ry * .95, 40, f.rot || 0, (t) => .03 * Math.sin(t * 7 + (f.ph || 0)));
      let o = shape(K, und, "#a9c49a", K.mini ? "" : K.L(`M${K.n(cx - rx * .6)},${K.n(cy + ry * 1.2)} Q${K.n(cx)},${K.n(cy + ry * 1.7)} ${K.n(cx + rx * .6)},${K.n(cy + ry * 1.2)}`, "#8fae80", 1, .8), K.FW * .9);
      o += lotusPad(K, cx, cy, rx, ry, f);
      if (f.bead) o += ell(K, cx + f.bead[0], cy + f.bead[1], 3.2 * (K.mini ? 1.3 : 1), 2.4 * (K.mini ? 1.3 : 1), "#dfe9e4", .7) + (K.mini ? "" : K.C(cx + f.bead[0] - 1, cy + f.bead[1] - .8, .8, "#f6f2ea"));
      return o; };
    // the floating leaf, then the stalks, then the raised leaves
    s += ripple(K, 176, 212, 36) + lotusPad(K, 176, 208, 34, 7.6, { nx: -2, ph: 1 });
    s += stalk([[62, 214], [60, 170], [62, 128]], 3.2) + stalk([[188, 206], [186, 180], [180, 150]], 2.8) + stalk([[34, 214], [32, 150], [30, 98]], 2.4) + stalk([[150, 214], [152, 150], [156, 82]], 2.4);
    s += stalk([[204, 214], [204, 170], [200, 124]], 2.2);
    s += ripple(K, 62, 214, 9) + ripple(K, 34, 215, 6) + ripple(K, 114, 214, 8) + ripple(K, 150, 215, 6);
    // the young leaf, still rolled up like a scroll, on its own stalk
    const scroll = K.sm([[196, 124], [199, 112], [203, 100], [206, 92], [209, 100], [208, 114], [204, 126]]);
    s += K.F(scroll, "#86ab78") + K.clip(scroll, K.F("M204,88 H214 V130 H204Z", "#a6c494") + K.L("M201,122 Q206,108 207,94", "#5f8a5a", K.mini ? 1.3 : 1, .9)) + K.outline(scroll, K.FW * .85);
    s += cupPad(180, 146, 32, 9.4, { nx: 1, ny: 1, ph: 2.2, bead: [8, -1] }) + cupPad(62, 122, 46, 13, { nx: 2, ny: 1, bead: [-14, 2] });
    // the old seed head: a flat-topped green cone nodding over, seeds sitting in the holes of its top
    s += shape(K, [[20, 90], [22, 97], [28.6, 105], [31.4, 105], [38, 97], [40, 90]], "#9fb46a", (d) => K.F("M30,84 H44 V108 H30Z", "#b6c77c"));
    s += ell(K, 30, 90, 10, 3.6, "#b9c97c") + [[26, 90], [30, 88.6], [34, 90.4], [29, 91.6], [33, 88]].map(([x, y]) => K.C(x, y, K.mini ? 1.4 : 1.1, "#6f8a45")).join("");
    // the bud: a closed pointed teardrop of petals with green bracts at its base
    const BUD = "#e6aeb6", BUDB = "#f4dfc8";
    s += shape(K, [[156, 48], [163, 60], [165, 72], [160, 82], [152, 82], [147, 72], [149, 60]], BUD, K.F("M140,68 H168 V86 H140Z", BUDB) + K.L("M153,54 Q150,68 152,82 M159,54 Q162,68 158,82", "#cf8e98", K.mini ? 1.2 : .9, .9));
    s += K.petal([156, 84], -128, 8, 3, "#8aa860", { shape: "lance" }) + K.petal([156, 84], -52, 8, 3, "#8aa860", { shape: "lance" });
    // the flower: back petals, the seed pod with its fringe of stamens, front petals (bigger and fuller)
    const fx = 110, fy = 100, PET = "#eab6bc", PB = "#f6e3c8", PV = "#d38d98", fk = K.mini ? 1.25 : 1.1;
    s += stalk([[112, 214], [111, 160], [fx, fy + 4]], 3.2);
    const pf = { shape: "elliptic", band: PB, bandK: .56, bandW: .78, veins: 3, vein: PV, tipX: 2 };
    [[-138, 30], [-110, 34], [-70, 34], [-42, 30]].forEach(([a, l]) => { s += K.petal([fx, fy], a, l * fk, 10.5 * fk, "#e2a4ad", pf); });
    const py = fy - 17 * fk;
    s += shape(K, [[fx - 9 * fk, py], [fx - 5 * fk, py + 11 * fk], [fx + 5 * fk, py + 11 * fk], [fx + 9 * fk, py]], "#d4c95a");
    if (!K.mini) s += K.L([-10, -7, -4, -1, 2, 5, 8, 11].map((x) => `M${fx + x},${py + 3} l${x * .3},-5`).join(" "), "#e9b44c", 1.3, 1);
    s += ell(K, fx, py, 9 * fk, 3.2 * fk, "#e6d670") + [[-4, -.4], [0, -1.2], [4, -.2], [-1, 1]].map(([x, y]) => K.C(fx + x * fk, py + y * fk, K.mini ? 1.2 : .9, "#a9a142")).join("");
    [[-176, 28], [-152, 32], [-28, 32], [-4, 28]].forEach(([a, l]) => { s += K.petal([fx, fy], a, l * fk, 10.5 * fk, PET, pf); });
    s += K.petal([fx - 3, fy + 1], -118, 17 * fk, 9.5 * fk, PET, Object.assign({}, pf, { veins: 2 })) + K.petal([fx + 3, fy + 1], -62, 17 * fk, 9.5 * fk, PET, Object.assign({}, pf, { veins: 2 })) + K.petal([fx, fy + 2], -90, 13 * fk, 8 * fk, PET, Object.assign({}, pf, { veins: 2 }));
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
    // (redrawn 2026-12-30, batch 6) Nymphaea caerulea: round pads cut to the middle, one turning up its edge to show the
    // purple underside; the flower held a hand above the water: four green sepals freckled with dark flecks (its sign),
    // a star of slim pointed sky-blue petals, paler at the heart, round a gold crown of stamens; a freckled bud
    let s = water(K, 4, 192, 130, 176, [[14, 168, 34], [120, 170, 40], [150, 138, 26], [12, 138, 20]]);
    const pk = K.mini ? 1.5 : 1;
    // the back pad, its far edge curled up: the purple underside shows as a crescent above it
    const cu = K.sm([[122, 140], [136, 134.4], [150, 133], [164, 134.4], [178, 140], [164, 137.4], [150, 136.6], [136, 137.4]]);
    s += lilyPad(K, 150, 142, 30, 6.4 * pk, .62, { c: ["#5a8c4c", "#79a862", "#40703c"] }) + K.F(cu, "#8a4a6a") + K.clip(cu, K.L("M128,137.6 Q150,133.6 172,137.6", "#a8648a", .9, .9)) + K.outline(cu, K.FW * .8);
    s += lilyPad(K, 57, 156, 40, 10 * pk, .32) + lilyPad(K, 150, 165, 32, 7.6 * pk, .72);
    // the bud: slim and pointed, sepal-green freckled with plum, on its stalk
    const bx = 22, bud = [[bx, 92], [bx + 5, 104], [bx + 6, 118], [bx + 3, 126], [bx - 3, 126], [bx - 6, 118], [bx - 5, 104]];
    s += ripple(K, bx + 2, 156, 7) + K.stem([[bx + 2, 156], [bx + 1, 140], [bx, 125]], 2.6, 2.3, "#7d9a5a", { band: "#99b675" });
    s += shape(K, bud, "#7f9d62", K.F(`M${bx},88 H${bx + 10} V128 H${bx}Z`, "#94b276") + K.L(`M${bx},98 Q${bx - 2},112 ${bx},126`, "#5f7f48", K.mini ? 1.2 : .9, .9)
      + (K.mini ? "" : [[-2, 104], [2.4, 110], [-3, 116], [1.6, 119], [3.4, 102]].map(([x, y]) => ell(K, bx + x, y, .9, .5, "#5a3a4a", 0)).join("")) + K.F(`M${bx - 2},90 Q${bx},94 ${bx + 2},90 L${bx},86Z`, "#8fb0dc"));
    // the flower on its stalk: sepals behind, two rings of slim pointed petals (the outer spreading, the inner rising), gold heart
    const fx = 96, fy = K.mini ? 88 : 94, fk = K.mini ? 2.1 : 1.45, BL = "#86a8de", BB = "#c0d4f0", BV = "#5f84c4";
    s += ripple(K, 98, 152, 9) + K.stem([[98, 152], [100, 126], [fx, fy + 4]], 3, 2.6, "#7d9a5a", { band: "#99b675" });
    const fleck = (S) => K.mini ? "" : [.35, .55, .72].map((u, i) => { const a = S.R.at(u), o = (i % 2 ? 1 : -1) * 1.2; return ell(K, a.p[0] + a.nm[0] * o, a.p[1] + a.nm[1] * o, .9, .55, "#4a3a3a", 0); }).join("");
    s += K.ring(fx, fy, 4, 22 * fk, 5.2 * fk, "#7f9d62", { tilt: .62, rot: -45, shape: "lance", band: "#9ab87a", inside: fleck });
    s += K.ring(fx, fy, 12, 25 * fk, 4.6 * fk, BL, { tilt: .58, rot: -75, shape: "lance", band: BB, bandW: .45, bandK: .5, veins: 1, vein: BV });
    s += K.ring(fx, fy - 3.5 * fk, 10, 19 * fk, 4 * fk, "#7a9bd8", { tilt: .5, rot: -90, shape: "lance", band: "#b3c8ee", bandK: .45 });
    s += K.ring(fx, fy - 5.6 * fk, 12, 7.6 * fk, 1.9 * fk, "#e9b44c", { tilt: .55, rot: -80, shape: "lance", band: "#f3cf72", edge: false });
    s += ell(K, fx, fy - 6.4 * fk, 3.6 * fk, 1.6 * fk, "#f3cf72");
    return s;
  });

  // ================================================================ 3. Papyrus
  // Cyperus papyrus: a dense clump of tall smooth stems rising straight out of the water's edge, each topped by an
  // open fountain of fine green rays that arch out and droop at the ends, with little brown flower tufts at the tips.
  // Each ray is a thin outlined line (no closed disc), a few green bracts at the top of the stem.
  reg("papyrus", { name: "Papyrus", zone: "pond", size: "l",
    fact: "Ancient Egyptians sliced papyrus stems into strips and pressed them into sheets to write on. Our word paper comes from its name." }, [212, 292], (K) => {
    // (redrawn 2026-12-30, batch 7) a dense clump standing in open water: smooth three-sided stems (a light face down
    // each) rising from a skirt of papery brown sheaths at the water line, each topped by a big MOP: a burst of fine
    // green rays in every direction, the side ones arching over and hanging down, brown flower tufts at the ray tips
    // and a collar of short bracts where they leave the stem. Two young heads still closed like brushes.
    const mop = (c, R, back) => { const C = back ? ["#689748", "#87b462", "#4b7535"] : ["#79a653", "#9cc472", "#557f3c"], nR = K.mini ? 13 : 30, rays = [];
      for (let i = 0; i < nR; i++) { const t = i / (nR - 1), a = rad(146 + 248 * t + (i % 2 ? 3 : -3)), r = R * (i % 3 === 1 ? .84 : 1), up = -Math.sin(a);
        const end = [c[0] + Math.cos(a) * r * (up < 0 ? .92 : 1), c[1] - up * r * .74 + r * .34], ctl = [c[0] + Math.cos(a) * r * .62, c[1] - up * r * .88 - r * .12];
        rays.push({ d: `M${K.pt(c)} Q${K.pt(ctl)} ${K.pt(end)}`, end, up, a }); }
      rays.sort((p, q) => q.up - p.up);
      let s = K.L(rays.map((r) => r.d).join(" "), K.INK, (K.mini ? 2.3 : 2.2) * K.m, 1) + rays.map((r, i) => K.L(r.d, i % 2 ? C[0] : C[1], (K.mini ? 1.3 : 1.05) * K.m, 1)).join("");
      // the flower tufts: a little forked brown spikelet at each tip
      s += rays.map((r, i) => { if (K.mini && i % 2) return ""; const dx = Math.cos(r.a) * 2.2, dy = Math.max(.6, -r.up * 2 + 1);
        return K.L(`M${K.pt(r.end)} l${K.n(dx + 1.2)},${K.n(dy)} M${K.pt(r.end)} l${K.n(dx - 1.2)},${K.n(dy)}`, "#8a6a3a", (K.mini ? 1.4 : 1) * K.m, 1)
          + `<ellipse cx="${K.n(r.end[0])}" cy="${K.n(r.end[1])}" rx="${K.n(K.mini ? 2 : 1.5)}" ry="${K.n(K.mini ? 1.4 : 1)}" fill="#b08a4e" stroke="${K.INK}" stroke-width="${K.n(.55 * K.m)}"/>`; }).join("");
      s += [-158, -22, -128, -52, -90].map((a) => K.petal(c, a, R * .22, R * .05, C[2], { shape: "lance", edge: false, ow: K.FW * .6 })).join("");
      return s; };
    // a young head, still folded up like a brush, with its bracts
    const brush = (c) => { let s = ""; [-104, -96, -90, -84, -76].forEach((a, i) => { s += K.petal(c, a, 15 - Math.abs(i - 2) * 2, 2.2, i % 2 ? "#7aa654" : "#90bb68", { shape: "lance", edge: false, ow: K.FW * .55 }); });
      return s + K.petal(c, -122, 6, 1.6, "#557f3c", { shape: "lance", edge: false, ow: K.FW * .5 }) + K.petal(c, -58, 6, 1.6, "#557f3c", { shape: "lance", edge: false, ow: K.FW * .5 }); };
    let s = water(K, 4, 208, 252, 290, [[14, 282, 40], [150, 284, 44], [170, 260, 26], [60, 262, 22]]);
    const heads = [
      [104, 40, 32, 0, 1], [62, 64, 28, 1, 1], [148, 58, 29, 1, 1], [30, 108, 25, 0, 0], [184, 100, 25, 0, 1],
      [86, 104, 24, 0, 1], [128, 94, 24, 1, 0], [50, 152, 21, 0, 1], [164, 146, 22, 1, 0], [112, 140, 19, 0, 1],
    ].filter((h) => !K.mini || h[4]);
    const young = K.mini ? [[92, 86]] : [[92, 86], [138, 132]];
    const stemTo = (x, y, back) => { const b = [100 + (x - 104) * .14, 272], mid = [K.lerp(b, [x, y], .5)[0] - (x - b[0]) * .12, K.lerp(b, [x, y], .5)[1]];
      return K.stem([b, mid, [x, y]], 3.2, 2, back ? "#6a964c" : "#78a456", { band: back ? "#86ae64" : "#9cc472", ow: K.FW * .7 }); };
    heads.forEach(([x, y, , back]) => { s += stemTo(x, y, back); });
    young.forEach(([x, y]) => { s += stemTo(x, y + 2, 0); });
    heads.forEach(([x, y, R, back]) => { s += mop([x, y], R, back); });
    young.forEach((c) => { s += brush(c); });
    // the clump's foot at the water: papery brown sheaths round the stems, and the rings it makes in the water
    s += ripple(K, 100, 273, 30) + [[82, -118, 16], [88, -108, 20], [94, -98, 22], [100, -90, 20], [106, -82, 22], [112, -72, 20], [118, -62, 16]].map(([x, a, L], i) => K.petal([x, 273], a, L, 3.4, i % 2 ? "#a8824e" : "#bb9660", { shape: "lance", band: "#c9a874", edge: false })).join("");
    return s;
  });

  // ================================================================ 4. Cape sundew
  // (bed: a low mound of forest floor or bog moss for the plants redrawn 2026-12-30 that grow straight from the ground:
  // back = the mound (draw first), front(w, h, cx) = a lip drawn over the plant's base. f: col, light, fleck, litter)
  function bed(K, cx, by, rx, hh, f = {}) {
    const n = K.n, col = f.col || "#7a5a40", lt = f.light || "#93714f", fk = f.fleck || "#9a7a58", x0 = cx - rx, x1 = cx + rx, top = by - hh;
    const d = `M${n(x0)},${n(by)} C${n(x0 + rx * .14)},${n(top + hh * .1)} ${n(cx - rx * .45)},${n(top)} ${n(cx)},${n(top)} C${n(cx + rx * .45)},${n(top)} ${n(x1 - rx * .14)},${n(top + hh * .1)} ${n(x1)},${n(by)}Z`;
    const litter = (f.litter || []).map(([x, y, a, c]) => { const e = [x + Math.cos(rad(a)) * 7, y + Math.sin(rad(a)) * 7]; return K.F(K.leafShape([[x, y], K.lerp([x, y], e, .5), e], 2.6, { shape: "elliptic", N: 8 }).d, c || "#a88a4e"); }).join("");
    const back = `<ellipse cx="${n(cx)}" cy="${n(by + .6)}" rx="${n(rx * .98)}" ry="2.4" fill="#5a3e2a" opacity=".16"/>` + K.F(d, col)
      + K.clip(d, K.F(`M${n(x0)},${n(top - 2)} H${n(cx + rx * .1)} V${n(top + hh * .45)} H${n(x0)}Z`, lt, .7) + (K.mini ? "" : K.speckle(x0, x1, top, by, 5.4, fk, .8, .7)) + litter) + K.outline(d, K.OW * .8);
    const front = (w, h, c = cx) => { const t = `M${n(c - w)},${n(by)} C${n(c - w * .7)},${n(by - h)} ${n(c - w * .3)},${n(by - h * 1.08)} ${n(c)},${n(by - h * 1.08)} C${n(c + w * .3)},${n(by - h * 1.08)} ${n(c + w * .7)},${n(by - h)} ${n(c + w)},${n(by)}`;
      return K.F(t + "Z", col) + K.clip(t + "Z", K.mini ? "" : K.speckle(c - w, c + w, by - h * 1.1, by, 5.4, fk, .8, .7)) + K.L(t, K.INK, K.FW * .6, .9); };
    return { back, front, top };
  }
  const MOSS = { col: "#7d9a4c", light: "#98b464", fleck: "#b2c97a" };
  // Drosera capensis (redrawn 2026-12-30): growing in a wet cushion of bog moss, a loose rosette of long strap leaves,
  // each a green stalk then a blade glowing red with GLANDS: short red tentacles all over it, longest at the edges,
  // every one tipped with a glistening bead of clear sticky dew. One leaf has curled over at the tip. A tall slim
  // flower stalk nods with pink five-petalled flowers and a curled tip of buds. A little pool of bog water.
  reg("sundew", { name: "Cape sundew", zone: "floor", size: "s",
    fact: "Those sparkly beads on a sundew are sticky glue, not water. A leaf can slowly curl right around a tiny snack." }, [176, 168], (K) => {
    const X = 88, by = 162, Gd = bed(K, X, by, 82, 14, MOSS), RED = "#b8403a", REDL = "#d4685a", DEW = "#f4e8dc", DEWE = "#e8b08a";
    let s = Gd.back;
    // a little pool of bog water in the moss
    if (!K.mini) s += `<ellipse cx="140" cy="${by - 4}" rx="16" ry="3.4" fill="#6aa3ad" stroke="${K.INK}" stroke-width="${K.n(K.FW * .55)}"/><path d="M130,${by - 4.4} q5,1.6 10,0" fill="none" stroke="#8fc2c4" stroke-width="1.2"/>`;
    // the flower stalk (behind the leaves): slim and tall, nodding over at the top with buds
    s += K.stem([[X + 4, by - 8], [X + 8, 100], [X + 14, 44], [X + 26, 20], [X + 36, 18], [X + 40, 26]], 2.4, 1.8, "#7f9a52", { ow: K.FW * .55 });
    const fl = (x, y, r = 7.6) => K.ring(x, y, 5, r * (K.mini ? 1.3 : 1), r * .55, "#e3a0bc", { shape: "round", tilt: .85, band: "#efc6d8" }) + K.C(x, y, K.mini ? 1.8 : 1.4, "#e9c04c");
    s += K.stem([[X + 15, 50], [X + 6, 44], [X + 2, 38]], 1.7, 1.4, "#7f9a52", { ow: K.FW * .5 }) + K.stem([[X + 20, 30], [X + 16, 22], [X + 12, 16]], 1.7, 1.4, "#7f9a52", { ow: K.FW * .5 });
    s += fl(X + 2, 37) + fl(X + 12, 15, 5.6) + ell(K, X + 40.4, 27, 2.2, 2.8, "#d494b0", .7) + ell(K, X + 33, 17.6, 2, 2.4, "#d494b0", .7);
    // the leaves, back to front: [angle, length, droop, curl]
    const leaves = [[-150, 66, 18, 0], [-30, 64, 20, 0], [-128, 76, 8, 1], [-54, 74, 10, 0], [-108, 80, 4, 0], [-78, 82, 4, 0], [-164, 48, 30, 0], [-14, 46, 32, 1], [-92, 62, 2, 0]];
    leaves.forEach(([a, L, dr, curl], li) => {
      let pts = arc([X + Math.cos(rad(a)) * 4, by - 9], a, L, dr, 6);
      if (curl) { const e = pts[pts.length - 1], g = pts[pts.length - 2], l = Math.hypot(e[0] - g[0], e[1] - g[1]), T = [(e[0] - g[0]) / l, (e[1] - g[1]) / l], sd = Math.cos(rad(a)) > 0 ? 1 : -1, N = [-T[1] * sd, T[0] * sd];
        pts = pts.concat([[e[0] + T[0] * 4 + N[0] * 2.4, e[1] + T[1] * 4 + N[1] * 2.4], [e[0] + T[0] * 4 + N[0] * 7, e[1] + T[1] * 4 + N[1] * 7]]); }
      const R = K.along(pts, 40), stalkP = [0, .16, .32].map((u) => R.at(u).p), lam = [.3, .46, .62, .78, .9, 1].map((u) => R.at(u).p);
      s += K.stem(stalkP, 2.4, 2, "#86a552");
      const W = 4 * (K.mini ? 1.2 : 1), S = K.leafShape(lam, W, { shape: "strap" });
      // the tentacles: a halo all round the blade, longer at the edges and towards the tip, uneven, each with a dew bead
      let halo = "", beads = "";
      const nT = K.mini ? 5 : 14;
      for (let k = 0; k < nT; k++) for (const sd of [1, -1]) { const u = .06 + .9 * (k + (sd > 0 ? 0 : .5)) / nT, q = S.R.at(Math.min(.98, u)), j = Math.sin((li * 31 + k * 7 + sd * 3) * 12.9898) * .5 + .5;
        const e0 = [q.p[0] + q.nm[0] * sd * W * .7, q.p[1] + q.nm[1] * sd * W * .7], len = (2.6 + 2.6 * j + u * 1.6) * (K.mini ? 1.2 : 1);
        const e1 = [e0[0] + (q.nm[0] * sd * .8 + q.T[0] * .5) * len, e0[1] + (q.nm[1] * sd * .8 + q.T[1] * .5) * len];
        halo += `M${K.pt(e0)} L${K.pt(e1)} `;
        beads += K.C(e1[0], e1[1], (K.mini ? 1.7 : 1.3), DEW, 1) + (K.mini ? "" : K.C(e1[0] + .35, e1[1] + .35, .5, DEWE, .9)); }
      const H = K.leafShape(lam, W * 2.15, { shape: "strap" });
      s += K.F(H.d, "#e7a08c", .9) + K.L(halo, RED, (K.mini ? 1.5 : 1.1), 1);
      // the blade: red glands over the green, short dewy stubs on its face
      let ins = K.F(K.halfD(S, -1), "#a8303a", .22);
      if (!K.mini) for (let k = 0; k < 9; k++) { const q = S.R.at(.08 + .86 * k / 8), sd = k % 2 ? 1 : -1, p = [q.p[0] + q.nm[0] * sd * W * .32, q.p[1] + q.nm[1] * sd * W * .32]; ins += K.C(p[0], p[1], .9, REDL, 1) + K.C(p[0] - .2, p[1] - .3, .45, DEW, .95); }
      s += K.leaf(lam, W, "#9cc25a", { shape: "strap", light: "#b8d67a", veins: 0, tex: false, rib: "#b8564a", rw: .9, inside: ins, edge: false, ow: K.FW * .62 });
      s += beads;
    });
    s += Gd.front(30, 6, X);
    return s;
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
    // (redrawn 2026-12-30, batch 3: out of the pot onto a wet cushion of moss, and the leaves glisten with
    // their sticky dew)
    const Gd = PL.bed(K, 82, 133, 76, 16, PL.bed.MOSS), by = 116, c0 = [82, by - 1];
    const C = ["#a8c25a", "#c6da84", "#86a246"];
    const dew = (S) => { if (K.mini) return ""; let d = ""; for (let k = 0; k < 7; k++) { const q = S.R.at(.3 + .6 * ((k * .618) % 1)), sd = ((k * .382) % 1) * 1.4 - .7, p = S.map([q.p[0] + q.nm[0] * sd * 8, q.p[1] + q.nm[1] * sd * 8]);
      d += K.C(p[0], p[1], .9, "#f4ecd0", .95); } return d; };
    const lf = (a, L, c = c0, k = 1) => { L *= k; const t = [c[0] + Math.cos(rad(a)) * L, c[1] + Math.sin(rad(a)) * L], m = K.lerp(c, t, .5), map = (q) => [q[0], c[1] + (q[1] - c[1]) * .42];
      return K.leaf([c, m, t], 13.5 * k, C[0], { shape: "obovate", light: C[1], lightSide: Math.cos(rad(a)) > 0 ? -1 : 1, veins: 0, rib: C[2], rw: .8, map, fleck: 4.4, inside: dew }); };
    let s = Gd.back;
    // flower stalks first (behind), each flower nodding a little
    const st = { ow: K.FW * .55 };
    s += K.stem([[80, by - 2], [72, 70], [58, 36], [54, 26]], 2.6, 2, "#8a8452", st) + K.stem([[88, by - 2], [98, 80], [112, 54], [116, 46]], 2.6, 2, "#8a8452", st) + K.stem([[84, by - 2], [87, 76], [91, 56]], 2.2, 1.8, "#8a8452", st);
    s += shape(K, [[91, 46], [95, 53], [93, 58], [89, 57], [88, 51]], "#9a78cf", K.F("M86,54 H98 V60 H86Z", "#7f9a52"));
    const back = [-176, -150, -128, -98, -74, -50, -20], front = [8, 40, 68, 112, 142, 170];
    back.forEach((a, i) => { s += lf(a, [36, 42, 33, 40, 44, 34, 39][i], c0, 1.08); });
    front.forEach((a, i) => { s += lf(a, [30, 40, 44, 38, 42, 31][i], c0, 1.08); });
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
    // (redrawn 2026-12-30, batch 3: out of the stone dish into a wet bog of moss with a trickle of cold water, a fuller
    // clump of pitchers at different heights)
    const Gd = PL.bed(K, 100, 232, 96, 18, PL.bed.MOSS), by = 224;
    let s = Gd.back;
    if (!K.mini) s += `<path d="M120,228 C134,222 156,224 176,220 C186,219 190,224 182,227 C164,231 140,232 120,228Z" fill="#6aa3ad" stroke="${K.INK}" stroke-width="${K.n(K.FW * .55)}"/><path d="M134,226 q8,-2 16,-1 M160,224 q6,-1 12,0" fill="none" stroke="#8fc2c4" stroke-width="1.2"/>`;
    const Ps = [[156, 104, 1, 1.1, 1, 8], [46, 112, -1, 1.12, 1, -10], [130, 140, 1, 1.3, 1, 18], [70, 150, -1, 1.36, 1, -16], [100, 176, -1, 1.5, 1, 6], [34, 62, -1, .9, 0, -2], [170, 58, 1, .86, 0, 2], [112, 48, 1, .8, 0, 8]].filter((p) => !K.mini || p[4]);
    Ps.forEach(([x, H, d, k, , lean]) => { s += cobra(K, x, by, H, d, k, { lean }); });
    return s + Gd.front(70, 7, 100);
  });

  // ================================================================ 7. Nepenthes rajah
  // (redrawn 2026-12-30, batch 3: it read as a red pot) The giant pitcher plant of Mount Kinabalu, on a bed of moss: a
  // short sprawling stem with big leathery leaves, each leaf's tip running out into a TENDRIL that bends down and holds a
  // pitcher at its base. The big pitcher is a squat urn, mottled wine-red over yellow-green, two FRINGED WINGS running
  // down its front, a wide ribbed red rim round a tilted mouth (we see the waxy yellow-green inside and the dark pool),
  // and a huge oval lid held up at the back on a short neck. A smaller, greener pitcher sits on its own tendril.
  function rajah(K, cx, bot, H, W, f = {}) {
    const BODY = f.body || "#a8433e", LT = f.light || "#c4644c", MOT = f.mot || "#8a8a3e", MOTL = f.motL || "#a9a656", RIM = "#bf4a3e", RIMD = "#7f2a2a", LID = f.lid || "#a8433e";
    const x = (k) => cx + k * W, y = (k) => bot - k * H, n = K.n;
    const mc = [x(-.04), y(.9)], rx = W * .74, ry = W * .24, rot = -12;
    let s = "";
    // the lid on its short neck, behind: a big oval tipped up and back over the mouth, its underside showing
    s += K.stem([[x(.56), y(.94)], [x(.66), y(1.06)], [x(.62), y(1.2)]], W * .2, W * .14, BODY, { ow: K.FW * .8 });
    const lid = ellPts(x(.36), y(1.24), W * .56, W * .3, 32, 22), lidIn = ellPts(x(.33), y(1.26), W * .45, W * .2, 28, 22);
    s += shape(K, lid, LID, K.F(K.sm(lidIn), "#8a3434") + (K.mini ? "" : K.L(`M${n(x(.1))},${n(y(1.16))} Q${n(x(.3))},${n(y(1.3))} ${n(x(.62))},${n(y(1.38))} M${n(x(.04))},${n(y(1.24))} Q${n(x(.28))},${n(y(1.36))} ${n(x(.5))},${n(y(1.44))}`, "#b0503e", 1, .8)), K.FW * .95);
    // the urn: rounded, a little wider low down, its mouth tilted up towards the back (never a straight pot rim)
    const body = [[x(-.74), y(.86)], [x(-.9), y(.62)], [x(-.94), y(.34)], [x(-.78), y(.1)], [x(-.42), y(-.02)], [x(.1), y(-.04)], [x(.56), y(.04)], [x(.86), y(.24)], [x(.96), y(.52)], [x(.86), y(.82)], [x(.7), y(.98)]];
    const bd = K.sm(body);
    // mottling: soft irregular yellow-green blotches over the wine-red, more of them low down (a golden-angle scatter)
    const fr = (v) => v - Math.floor(v), nB = K.mini ? 12 : 34;
    let inside = K.F(K.sm(ellPts(x(-.46), y(.6), W * .26, H * .24, 16)), LT, .6);
    for (let i = 0; i < nB; i++) { const u = fr(i * .7549 + .13), v = Math.pow(fr(i * .5698 + .41), 1.5), bx = x(-.92 + 1.84 * u), by2 = y(.02 + .78 * v), r = W * (.06 + .06 * fr(i * .71)) * (K.mini ? 1.4 : 1) * (1.2 - v * .6);
      inside += K.F(K.sm(ellPts(bx, by2, r, r * .7, 12, i * 37, (t) => .07 * Math.sin(t * 3 + i))), i % 3 ? MOT : MOTL, .8); }
    if (!K.mini) inside += K.speckle(x(-.9), x(.9), y(.9), y(.06), 6.4, "#d68a64", .7, .55);
    // the two fringed wings down the front: a raised rib each, with a comb of short teeth
    const wing = (k0, k1) => { const pts = [[x(k0), y(.84)], [x(k0 - .04), y(.56)], [x(k1), y(.26)], [x(k1 + .06), y(.06)]], R = K.along(pts, 30);
      let t = K.L(K.sm(pts, false), "#7e2d2c", (K.mini ? 2.2 : 2.4), .95) + K.L(K.sm(pts, false), "#d27a56", K.mini ? 0 : 1, .9);
      if (!K.mini) { let d = ""; for (let i = 1; i < 12; i++) { const a = R.at(i / 12); d += `M${K.pt(a.p)} l${n(-a.nm[0] * 4.4 - 1.6)},${n(-a.nm[1] * 4.4)} `; } t += K.L(d, "#7e2d2c", 1.1, .9); }
      return t; };
    inside += wing(-.3, -.36) + wing(.1, .12);
    s += K.F(bd, BODY) + K.clip(bd, inside) + K.outline(bd, K.FW * 1.05);
    // the wide ridged rim (peristome) round the mouth, its inside wall waxy yellow-green, the dark pool low in front
    const per = ellPts(mc[0], mc[1], rx, ry, 44, rot), inner = ellPts(mc[0] + rx * .02, mc[1] + ry * .06, rx * .7, ry * .56, 34, rot);
    let rd = ""; const nr = K.mini ? 14 : 34; for (let i = 0; i < nr; i++) { const a = per[Math.round(i * 44 / nr) % 44], b = inner[Math.round(i * 34 / nr) % 34]; rd += `M${K.pt(K.lerp(b, a, .08))} L${K.pt(K.lerp(b, a, .94))} `; }
    s += shape(K, per, RIM, K.carve(rd, RIMD, "#eab49a", [.9, 0], K.mini ? 1.2 : .9, .9), K.FW * .95);
    s += K.F(K.sm(inner), "#c9c066") + K.clip(K.sm(inner), K.F(K.sm(ellPts(mc[0] + rx * .1, mc[1] + ry * .36, rx * .56, ry * .4, 24, rot)), "#5a3a2a") + K.F(K.sm(ellPts(mc[0] - rx * .2, mc[1] - ry * .18, rx * .4, ry * .22, 20, rot)), "#dcd88a", .9)) + K.outline(K.sm(inner), K.FW * .6);
    return s;
  }
  reg("rajah", { name: "Giant rajah pitcher", zone: "floor", size: "l",
    fact: "The rajah's pitcher can hold over three litres. Tree shrews sit on it to lick sweet nectar from the lid, and leave a little fertiliser behind." }, [244, 196], (K) => {
    const G = ["#6f9a4c", "#8fb866", "#4f7636"], Gd = PL.bed(K, 122, 192, 118, 16, Object.assign({ litter: [[20, 186, -20], [228, 186, 200, "#b99a5a"]] }, PL.bed.MOSS));
    let s = Gd.back;
    const lf = (rib, W, ls) => K.leaf(rib, W, G[0], { shape: "elliptic", light: G[1], lightSide: ls, vein: G[2], veins: 7 });
    const tendril = (pts) => K.stem(pts, 2.6, 2, "#8a8a46", { ow: K.FW * .6 });
    // the woody stem sprawling out of the moss, the leaves fanning from it
    s += K.stem([[70, 182], [66, 150], [58, 122], [50, 104]], 6, 4.4, "#7f6a42", { band: "#9a8456" });
    // tendrils: from leaf tips, bending down to the pitchers' backs
    s += tendril([[22, 128], [12, 140], [12, 158], [22, 168], [30, 172]]);
    s += tendril([[150, 52], [178, 40], [214, 46], [234, 72], [232, 112], [222, 140]]);
    s += lf([[52, 106], [36, 116], [22, 128]], 12, 1) + lf([[56, 112], [100, 74], [150, 52]], 15, -1) + lf([[50, 104], [40, 74], [34, 42]], 12.5, 1) + lf([[64, 148], [92, 136], [112, 134]], 11, -1);
    // the small greener pitcher (left) and the giant (right)
    s += rajah(K, 40, 184, 30, 24, { body: "#8f9a44", light: "#a9b45a", mot: "#a8433e", motL: "#c4644c", lid: "#8f9a44" });
    s += rajah(K, 162, 184, 86, 62);
    s += Gd.front(54, 7, 162) + Gd.front(20, 5, 40);
    return s;
  });
  // ================================================================ 8. Corpse flower (rare)
  // Amorphophallus titanum: one giant bloom straight from its corm: a tall cream-gold spike (the spadix) rising out of
  // a huge frilled vase (the spathe), green and speckled outside, deep wine-red inside, its rim fluted in soft ruffles.
  reg("corpseflower", { name: "Corpse flower", zone: "floor", size: "l", rare: true,
    fact: "It can take seven years to bloom, then the flower lasts just two days. It is famously stinky, and crowds still queue to see it." }, [184, 314], (K) => {
    // (redrawn 2026-12-30, batch 3: out of the stone pot; it rises straight from the forest floor, a little bigger)
    const Gd = PL.bed(K, 92, 311, 88, 15, { litter: [[18, 305, -20], [166, 306, 200, "#b99a5a"], [140, 302, 160, "#8a6a3a"]] }), by = 268.2, cx = 92, WINE = "#8a3346", WL = "#a5495a", WD = "#6a2636", OUT = "#6f9152", OUTL = "#8aab68";
    const ruff = (x0, y0, x1, y1, sag, n, amp) => { const pts = []; for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2), x = x0 + (x1 - x0) * t, yb = y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag;
      pts.push([x, yb + (i % 2 ? amp : -amp * .4)]); } return pts; };
    let s = "";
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
    return Gd.back + `<g transform="translate(0 26)">${s}</g>` + Gd.front(40, 6, 92);
  });
  // ================================================================ 9. Rafflesia (rare)
  // Rafflesia arnoldii (redrawn 2026-12-30, batch 9): the world's biggest single flower, sitting straight on the forest
  // floor on the woody host vine it lives inside (Tetrastigma): five thick round brick-red lobes freckled with cream
  // warts, round a raised central cup. The vine creeps over the leaf litter, ducking into the earth and out again, and
  // further along it a dark round bud like a little cabbage is pushing out of its bark. One drawing for the plaque and
  // the room alike: it is rooted on its own heap of litter (it once floated on a shelf-like slab).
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
    const by = 158, Gd = PL.bed(K, 124, by, 114, 16, { litter: [[26, 152, -16], [64, 146, 20, "#b99a5a"], [226, 152, 196], [186, 146, 150, "#9a7a48"]] });
    let s = Gd.back;
    const VINE = "#8c6a44", VB = "#a88458", vine = (pts, w0, w1) => K.stem(pts, w0, w1, VINE, { band: VB, ow: K.FW * .8 });
    // the host vine: out of the earth at the left, along under the flower, a loop up over the litter, back into the earth
    s += vine([[12, by - 2], [24, 146], [48, 140], [80, 142]], 7, 6.2) + vine([[150, 142], [178, 138], [204, 134], [226, 142], [238, by - 4]], 6.2, 5);
    if (!K.mini) s += K.L("M26,145 q5,-2 9,0 M190,137 q5,-2 9,0", "#73573a", .9, .8);
    // the bud on the vine: a dark round cabbage of overlapping brown-maroon bracts, a little cup of bark at its foot
    const bx = 206, bc = 122, br = K.mini ? 14 : 12.5;
    const cupD = `M${bx - 9},134 C${bx - 8},128 ${bx + 8},128 ${bx + 9},134Z`;
    s += K.F(cupD, "#9a7650") + K.outline(cupD, K.FW * .7);
    // (its bracts overlap like a cabbage's leaves, folded up round a dark core: shapes, never lines that could read as a face)
    const BR = ["#6e3a32", "#83483c", "#985446"], foot = [bx, bc + br * .9];
    s += ell(K, bx, bc, br * .78, br * .9, BR[0], K.FW / K.m * .85);
    s += K.petal(foot, -122, br * 1.7, br * .62, BR[1], { shape: "round", band: BR[2], bandK: .5, ow: K.FW * .8 }) + K.petal(foot, -58, br * 1.7, br * .62, BR[1], { shape: "round", band: BR[2], bandK: .5, ow: K.FW * .8 });
    s += K.petal([bx, bc + br * .95], -90, br * 1.25, br * .72, BR[2], { shape: "round", band: "#a8634f", bandK: .5, ow: K.FW * .8 });
    // the flower, sitting on the vine (its stub of vine shows either side)
    s += raffFlower(K);
    return s + Gd.front(17, 5, 30) + Gd.front(15, 5, 234);
  });

  // ================================================================ 10. Heliconia
  // Heliconia (a wild plantain): tall banana-like paddle leaves on long stalks from a clump, and upright spikes of
  // bright red boat-shaped bracts in two ranks on a zigzag stem, each bract edged in gold with a green tip.
  reg("heliconia", { name: "Heliconia", zone: "under", size: "l",
    fact: "Its bright red boats are not petals but sturdy bracts that hold rainwater. The real flowers are small and hide inside them." }, [208, 276], (K) => {
    // (redrawn 2026-12-30, batch 8) out of the pot and growing in a clump from the forest floor: six big paddle
    // leaves on long stalks (the back ones a shade darker), two of them torn along their side veins the way the wind
    // shreds them in the wild, and two flower spikes: a tall one in full colour and a young one still opening, each a
    // zigzag of red boat bracts in two ranks, gold along the edge, with a little cream flower peeping out of a boat
    const Gd = PL.bed(K, 104, 274, 98, 12, { litter: [[16, 269, -20], [192, 270, 200, "#b99a5a"], [166, 267, 160, "#8a6a3a"]] }), by = 266;
    const C = ["#4f8a55", "#74ab6c", "#36663f"], CB = ["#41774a", "#5f965e", "#2f5a38"];
    // tears: ink splits running in from the edge along a side vein (u along the blade, side, depth as a share of the half)
    const tears = (list) => (Sh) => list.map(([u, sd, k]) => { const a = Sh.R.at(u), b = Sh.R.at(Math.min(.97, u + .05)), hw = sd > 0 ? Sh.hwA : Sh.hwB, e = off(b, sd, hw(u + .05) * 1.05), i = off(a, sd, hw(u) * (1 - k));
      return K.L(`M${K.pt(i)} L${K.pt(e)}`, K.INK, (K.mini ? 1.5 : 1.3), 1); }).join("");
    const leaf = (x0, b, m, t, W, ls, tu, back, tr) => { const c = back ? CB : C;
      return K.stem([[x0, by], K.lerp([x0, by], b, .5).map((v, i) => v + (i ? 0 : (b[0] - x0) * -.1)), b], 4.2, 3.2, back ? "#5f8a4c" : "#6f9a58", { band: back ? "#7aa266" : "#8cb46c" })
        + K.leaf([b, m, t], W, c[0], { shape: "oblong", light: c[1], lightSide: ls, vein: c[2], veins: 9, slant: .03, reach: .96, turn: tu, rw: 1.4, fleck: 6, inside: tr ? tears(tr) : undefined }); };
    const off = (a, s, h) => [a.p[0] + a.nm[0] * s * h, a.p[1] + a.nm[1] * s * h];
    // a flower spike: a zigzag stem with bracts alternating left and right, smaller towards the top
    const bract = (b, sd, L, W, k) => { const a = rad(-90 + sd * 52), t = [b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L], m = [b[0] + Math.cos(a) * L * .5 + sd * 2, b[1] + Math.sin(a) * L * .5 + 3];
      const S = K.leafShape([b, m, t], W, { shape: "lance", turn: -.15 });
      const ins = K.F(K.halfD(S, -sd), "#d8574a") + K.L(K.sm(S[sd > 0 ? "B" : "A"].map((q) => K.lerp(q, S.R.at(.5).p, .12)), false), "#efc94c", (K.mini ? 2.6 : 2.4) * K.m, 1)
        + K.C(t[0], t[1], W * .55, "#7fa04e") + K.L(K.midribD(S, .9), "#a8302e", K.mini ? 1.2 : .9, .8);
      let o = K.F(S.d, "#c83a34") + K.clip(S.d, ins) + K.outline(S.d, K.FW * .9);
      // a little cream flower poking out of the boat's mouth (big only, the lower boats)
      if (!K.mini && k) { const fp = K.lerp(b, t, .42), fe = [fp[0] + sd * 7, fp[1] - 9]; o += K.stem([fp, K.lerp(fp, fe, .5), fe], 2, 1.4, "#efe0b0", { ow: K.FW * .5 }) + K.C(fe[0], fe[1], 1.2, "#86a048"); }
      return o; };
    const spike = (zz, sizes, k) => { let o = K.stem(zz.slice(1), 3.4 * k, 2.4 * k, "#e0a33c", { band: "#f0c35a" });
      sizes.forEach(([i, sd, L, W], j) => { o += bract(zz[i], sd, L * k, W * k, j < 2); });
      const e = zz[zz.length - 1]; return o + K.petal(e, -90, 10 * k, 3.4 * k, "#7fa04e", { shape: "lance" }); };
    let s = Gd.back;
    // the back leaves, rising tallest
    s += leaf(98, [78, 142], [62, 86], [56, 26], 14.5, 1, -.06, 1, [[.36, -1, .7], [.6, -1, .8]]) + leaf(110, [136, 132], [152, 78], [162, 22], 14.5, -1, .06, 1);
    s += leaf(94, [56, 160], [34, 120], [18, 74], 14, 1, -.1, 0) + leaf(114, [150, 156], [172, 114], [190, 68], 14, -1, .1, 0, [[.3, 1, .75], [.52, 1, .9], [.7, -1, .6]]);
    // the young spike, shorter, on the left
    const z2 = [[114, by], [126, 222], [132, 200], [138, 184], [132, 170], [137, 158], [134, 148]];
    s += K.stem(z2.slice(0, 2).concat([[131, 202]]), 3.6, 3.2, "#6f9a58", { band: "#8cb46c" });
    // the tall spike in the middle
    const zz = [[100, by], [96, 196], [92, 172], [100, 144], [91, 118], [99, 94], [92, 72], [96, 54]];
    s += K.stem(zz.slice(0, 2).concat([[93, 176]]), 4.4, 3.8, "#6f9a58", { band: "#8cb46c" });
    // the front leaves, low and spreading
    s += leaf(100, [44, 206], [22, 184], [10, 152], 12.5, 1, -.12) + leaf(110, [164, 204], [186, 182], [198, 150], 12.5, -1, .12);
    s += spike(z2, [[2, 1, 22, 6.4], [3, -1, 20, 6], [4, 1, 16, 5], [5, -1, 12, 4]], 1.05);
    s += spike(zz, [[2, -1, 30, 8], [3, 1, 28, 7.6], [4, -1, 25, 7], [5, 1, 22, 6.4], [6, -1, 18, 5.6]], 1.22);
    return s + Gd.front(26, 5, 104);
  });

  // ================================================================ 11. Torch ginger
  // Etlingera elatior: tall leafy canes with a few long lance leaves arching out in two ranks, and, on its own
  // leafless stalk straight from the soil (shorter than the canes), the torch: a wide flared ring of waxy rose-red
  // bracts edged in cream, layered inwards like a porcelain rose to a tight pointed heart.
  reg("torchginger", { name: "Torch ginger", zone: "under", size: "l",
    fact: "In Malaysia and Indonesia the young flower buds are sliced into salads and curries. The torch grows on its own stalk, straight out of the ground." }, [214, 284], (K) => {
    // (redrawn 2026-12-30, batch 4) planted in the forest floor, not a pot: a dense clump of four tall leafy canes, each
    // with long lance leaves in two ranks arching out and down (so it reads as a ginger thicket, not two bare poles),
    // and in front, each on its own leafless stalk straight from the ground and lower than the leaves: one open torch
    // (a wide flared ring of waxy rose-red bracts round a tight cone of smaller bracts, their florets edged gold) and
    // one torch still a fat closed bud
    const Gd = PL.bed(K, 106, 282, 100, 12, { litter: [[18, 277, -20], [196, 278, 200, "#b99a5a"], [170, 275, 160, "#8a6a3a"]] }), by = 274;
    const cane = (x0, top, back, list) => { const C = back ? PK.G.deep : PK.G.leaf, pts = [[x0, by], [x0 + (top[0] - x0) * .4, (by + top[1]) / 2], top];
      let s = K.stem(pts, 4.6, 3, back ? "#5f8a52" : "#6f9a58", { band: back ? "#7aa266" : "#8cb46c" }); const R = K.along(pts, 40);
      list.forEach(([u, sd, L, dr]) => { const q = R.at(u), a0 = q.ang + sd * 62;
        s += K.leaf(arc(q.p, a0, L, dr, 4), L * .13, C[0], { shape: "lance", light: C[1], lightSide: sd, vein: C[2], veins: 7, slant: .05 }); });
      return s; };
    let s = Gd.back;
    // the canes, back pair first (darker), then the front pair
    s += cane(96, [80, 14], 1, [[.34, -1, 80, 40], [.5, 1, 76, 34], [.66, -1, 70, 30], [.82, 1, 62, 22], [1, -1, 46, 12]]);
    s += cane(118, [140, 20], 1, [[.36, 1, 80, 40], [.52, -1, 74, 34], [.68, 1, 68, 28], [.86, -1, 54, 18], [1, 1, 42, 10]]);
    s += cane(84, [44, 56], 0, [[.4, -1, 74, 44], [.58, 1, 64, 30], [.76, -1, 60, 30], [.92, 1, 46, 16]]);
    s += cane(128, [170, 62], 0, [[.42, 1, 72, 44], [.6, -1, 62, 30], [.78, 1, 58, 30], [.94, -1, 44, 16]]);
    // the bud: a fat closed torch on a shorter stalk, its bracts overlapping like a tulip
    const bx = 70, bt = 208;
    s += K.stem([[88, by], [80, 240], [bx, bt + 6]], 3.6, 3.2, "#7f8a4e", { band: "#9aa462" });
    [[-90, 22, 9, "#c23a46"], [-118, 20, 8, "#cc4450"], [-62, 20, 8, "#cc4450"], [-100, 16, 6.6, "#d65a64"], [-80, 16, 6.6, "#d65a64"]].forEach(([a, L, w, c]) => { s += K.petal([bx, bt + 4], a, L * (K.mini ? 1.15 : 1), w * (K.mini ? 1.15 : 1), c, { shape: "ovate", band: "#e07880", bandK: .6, bandW: .5, edgeHi: "#f3d9cc" }); });
    // the open torch on its tall leafless stalk, in front
    const fx = 112, fy = 150, fk = K.mini ? 1.2 : 1;
    s += K.stem([[106, by], [104, 220], [fx, fy + 4]], 4.4, 3.8, "#7f8a4e", { band: "#9aa462" });
    const wax = (n, len, w, col, band, tilt, rot, dy) => K.ring(fx, fy - dy * fk, n, len * fk, w * fk, col, { tilt, rot, shape: "petal", band, bandK: .62, bandW: .66, edgeHi: "#f3d9cc" });
    s += wax(12, 40, 12, "#c83c44", "#d65a62", .44, -72, 0) + wax(9, 30, 10, "#cf4650", "#de6870", .56, -90, 4);
    // the cone: tiers of small bracts narrowing to a point, the florets' gold edges peeping out between them
    const tiers = [[0, 16, 7, "#c03a44"], [8, 13, 6, "#ca4450"], [15, 10, 5, "#d45260"], [21, 7, 4, "#dc6470"]];
    tiers.forEach(([dy, R0, w, c], t) => { const cy = fy - 8 * fk - dy * fk, n = 7 - t;
      for (let i = 0; i < n; i++) { const a = -90 + (i - (n - 1) / 2) * (110 / n); s += K.petal([fx + (i - (n - 1) / 2) * R0 * .32 * fk, cy + 4 * fk], a, R0 * fk, w * fk, c, { shape: "ovate", band: "#e2808a", bandK: .55, bandW: .5, edgeHi: "#f3d9cc", ow: K.FW * .7 }); }
      if (!K.mini && t < 3) for (let i = 0; i < n - 1; i++) s += K.C(fx + (i - (n - 2) / 2) * R0 * .32, cy - R0 * .55, 1.1, "#f0c24a"); });
    return s + Gd.front(30, 6, 104);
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
    // (redrawn 2026-12-30) growing from the forest floor up a fan trellis of bamboo canes, a FULL vine: two stems
    // twining up and spilling sideways, five-fingered leaves all along them, coiled tendrils gripping the canes, two
    // big open flowers (one facing us, one turned), a bud, and an egg-shaped orange fruit hanging below
    const X = 100, by = 238, Gd = bed(K, X, by, 90, 12, { litter: [[28, 232, -20], [172, 233, 200, "#b99a5a"]] }), G = PK.G.leaf, GB = PK.G.deep;
    let s = Gd.back;
    // the bamboo fan trellis: three canes from one point in the soil, two cross-ties
    const cane = (top) => K.stem([[X, by - 4], top], 3.2, 2.4, "#cfae72", { ow: K.FW * .6, band: "#e0c48e" });
    s += cane([34, 22]) + cane([X, 12]) + cane([166, 22]);
    const tie = "M52,98 Q100,92 148,98 M68,160 Q100,156 132,160";
    s += K.L(tie, K.INK, 3.8 * K.m, 1) + K.L(tie, "#c9a26a", 2.2 * K.m, 1);
    // the vines: back one first, with darker leaves, then the front one
    const vB = [[X + 4, by - 6], [118, 196], [136, 160], [130, 120], [148, 84], [158, 50], [150, 26]];
    const vA = [[X - 4, by - 6], [82, 200], [62, 168], [74, 128], [96, 104], [84, 70], [60, 44], [46, 30]];
    s += K.stem(vB, 2.6, 1.6, "#5f8440", { ow: K.FW * .6 });
    const VB = K.along(vB, 60), VA = K.along(vA, 60);
    [[.12, -10, 26], [.26, 190, 26], [.4, -30, 26], [.55, 200, 24], [.7, -20, 22], [.86, 180, 20], [.97, -60, 16]].forEach(([u, a, L]) => { s += palmLeaf(K, VB.at(u).p, a, L, GB); });
    if (!K.mini) s += tendrilCurl(K, VB.at(.33).p, 1, 5) + tendrilCurl(K, VB.at(.62).p, -1, 5) + tendrilCurl(K, VB.at(.9).p, 1, 4);
    // the hanging fruit (from the back vine): an orange egg on a slim stalk, with its three dry bracts at the top
    const fp = VB.at(.45).p, fc = [fp[0] + 14, fp[1] + 36];
    s += K.stem([fp, [fp[0] + 10, fp[1] + 14], [fc[0], fc[1] - 12]], 1.4, 1.2, "#7f9a52", { ow: K.FW * .5 });
    const egg = K.sm([[fc[0], fc[1] - 12], [fc[0] + 8, fc[1] - 7], [fc[0] + 9, fc[1] + 3], [fc[0] + 5, fc[1] + 10], [fc[0], fc[1] + 11.5], [fc[0] - 5, fc[1] + 10], [fc[0] - 9, fc[1] + 3], [fc[0] - 8, fc[1] - 7]]);
    s += K.F(egg, "#e0903a") + K.clip(egg, K.F(`M${fc[0] + 1},${fc[1] - 14} H${fc[0] + 12} V${fc[1] + 14} H${fc[0] + 1}Z`, "#c8742c") + (K.mini ? "" : K.speckle(fc[0] - 9, fc[0] + 9, fc[1] - 10, fc[1] + 10, 3.6, "#f0b060", .5, .8))) + K.outline(egg, K.FW * .8);
    s += [-40, 0, 40].map((da) => K.petal([fc[0], fc[1] - 11], -90 + da, 7, 2.6, "#9fae6a", { shape: "lance", edge: false, ow: K.FW * .5 })).join("");
    // the front vine and its leaves
    s += K.stem(vA, 2.8, 1.8, "#6f9445", { ow: K.FW * .6 });
    [[.1, 196, 28], [.22, -16, 28], [.34, 194, 28], [.46, -24, 26], [.58, 200, 26], [.7, -40, 24], [.82, 190, 22], [.95, -120, 18]].forEach(([u, a, L]) => { s += palmLeaf(K, VA.at(u).p, a, L, G); });
    if (!K.mini) s += tendrilCurl(K, VA.at(.4).p, -1, 5.4) + tendrilCurl(K, VA.at(.76).p, 1, 5);
    // two flowers and a bud on their own short stalks
    const fl = (R0, u, c, R, t) => { const q = R0.at(u).p; return K.stem([q, K.lerp(q, c, .5).map((v, i) => v + (i ? 3 : 0)), c], 1.8, 1.5, "#7f9a52", { ow: K.FW * .5 }) + passionBloom(K, c, R, { tilt: t }); };
    s += K.stem([VB.at(.8).p, [168, 70]], 1.6, 1.4, "#7f9a52", { ow: K.FW * .5 }) + shape(K, [[168, 58], [173, 66], [172, 74], [168, 76], [164, 74], [163, 66]], "#9fbf6a", K.F("M154,68 H184 V78 H154Z", "#7f9a52"));
    s += fl(VA, .64, [118, 72], K.mini ? 32 : 30, .96) + fl(VA, .28, [44, 150], K.mini ? 26 : 24, .74);
    s += Gd.front(26, 5);
    return s;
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
    // (redrawn 2026-12-30, batch 4) a real shrub growing in the ground, not a twig in a pot: a short woody trunk that
    // forks into five leafy branches, glossy toothed ovate leaves all along them (back ones a shade darker), and four
    // big red flowers out among the leaves, two seen face-on and two from the side as trumpets, each with its long
    // stamen column; a twisted bud at the top
    const Gd = PL.bed(K, 104, 224, 96, 12, { litter: [[18, 219, -20], [190, 220, 200, "#b99a5a"], [162, 217, 160, "#8a6a3a"]] }), by = 216, C = PK.G.deep, CB = ["#356a46", "#4f875a", "#284e36"];
    let s = Gd.back;
    const br = (pts, w) => K.stem(pts, w, w * .5, "#7d6a4a", { band: "#977f58" });
    const B = [
      [[102, 186], [80, 150], [58, 130], [36, 120]], [[104, 184], [92, 130], [80, 84], [66, 56]], [[104, 184], [106, 120], [98, 60], [92, 28]],
      [[106, 186], [124, 132], [146, 92], [166, 62]], [[106, 188], [136, 162], [158, 148], [180, 140]],
    ];
    s += br([[103, by], [104, 200], [104, 184]], 7);
    B.forEach((p) => { s += br(p, 4.6); });
    const lf = (b, a, L, ls, c = C) => { const t = [b[0] + Math.cos(rad(a)) * L, b[1] + Math.sin(rad(a)) * L];
      return K.stem([b, K.lerp(b, t, .16)], 1.6, 1.4, "#6f8f58", { ow: K.FW * .5 }) + K.leaf([K.lerp(b, t, .14), K.lerp(b, t, .55).map((v, i) => v + (i ? 2 : 0)), t], L * .3, c[0], { shape: "ovate", light: c[1], lightSide: ls, vein: c[2], veins: 5 }); };
    // leaves along each branch, alternating sides, then a fan at each tip; the back half of them darker
    const leaves = [];
    B.forEach((p, bi) => { const R = K.along(p, 30), us = K.mini ? [.4, .62, .84] : [.32, .44, .56, .68, .8, .92];
      us.forEach((u, i) => { const q = R.at(u), sd = i % 2 ? 1 : -1; leaves.push([q.p, q.ang + sd * 58, 28 - u * 4, -sd, (i + bi) % 3 === 0]); });
      const e = R.at(1); [-34, 0, 34].forEach((da, i) => { leaves.push([e.p, e.ang + da, 26, da > 0 ? -1 : 1, i !== 1]); }); });
    leaves.filter((l) => l[4]).forEach(([b, a, L, ls]) => { s += lf(b, a, L, ls, CB); });
    // the bud at the top of the tallest branch
    s += K.stem([[92, 28], [90, 16]], 1.8, 1.6, "#5f8a52", { ow: K.FW * .5 }) + shape(K, [[88, 0], [92, 6], [92, 14], [89, 18], [86, 14], [85, 6]], "#c8393a", K.F("M78,11 H98 V22 H78Z", "#6f9a58") + K.L("M88,3 Q87,10 89,16", "#9a2a35", 1, .9));
    leaves.filter((l) => !l[4]).forEach(([b, a, L, ls]) => { s += lf(b, a, L, ls); });
    // the flowers, out among the leaves
    const fk = K.mini ? 1.15 : 1;
    s += hibiscusSide(K, [50, 124], 200, 25 * fk) + hibiscusSide(K, [166, 140], -18, 23 * fk);
    s += hibiscusFace(K, [148, 88], 27 * fk) + hibiscusFace(K, [76, 72], 25 * fk);
    // a few leaves tucked over the flowers' bases so they grow in, not pinned on
    s += lf([60, 128], 130, 24, 1) + lf([156, 142], 50, 22, -1) + lf([138, 106], 70, 22, -1) + lf([84, 92], 110, 22, 1);
    return s + Gd.front(20, 5, 104);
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
    // (redrawn 2026-12-30, batch 3: planted in the ground at the pergola's foot, not a tiny pot; a leafier beam and
    // longer, fuller bunches of bigger claw flowers)
    const Gd = PL.bed(K, 102, 274, 100, 11, { litter: [[60, 268, -20], [150, 268, 200, "#b99a5a"], [110, 266, 160, "#8a6a3a"]] }), by = 266;
    let s = Gd.back;
    // the pergola: two posts set in the ground, the beam across them
    const post = (x, y1) => { const d = `M${x - 4},${y1} V14 H${x + 4} V${y1}Z`; return K.F(d, "#a87a4e") + K.clip(d, K.F(`M${x + 1},0 H${x + 6} V280 H${x + 1}Z`, "#946a42")) + K.outline(d, K.FW * .9); };
    s += post(26, 270) + post(186, 270);
    const beam = "M4,10 H200 V24 H4Z";
    s += K.F(beam, "#a87a4e") + K.clip(beam, K.L("M8,15 H120 M60,20 H196", "#8c6440", 1.2, .9) + K.F("M4,19 H200 V24 H4Z", "#946a42")) + K.outline(beam, K.FW);
    // the woody vine up the post and along under the beam
    s += K.stem([[22, by], [32, 200], [20, 160], [32, 120], [20, 80], [30, 44], [40, 28], [80, 26], [120, 32], [160, 27], [198, 30]], 4, 3.2, "#7d6a4a", { band: "#977f58" });
    const tri = (b, a, L, i) => { const C = i % 2 ? PK.G.deep : PK.G.leaf, st = [b[0] + Math.cos(rad(a)) * L * .3, b[1] + Math.sin(rad(a)) * L * .3];
      let s2 = K.stem([b, st], 1.8, 1.5, "#6f9a58", { ow: K.FW * .5 });
      [[0, 1], [-48, .78], [48, .78]].forEach(([da, k]) => { const t = [st[0] + Math.cos(rad(a + da)) * L * .7 * k, st[1] + Math.sin(rad(a + da)) * L * .7 * k]; s2 += K.leaf([st, K.lerp(st, t, .5), t], L * .17 * k, C[0], { shape: "elliptic", light: C[1], vein: C[2], veins: 4 }); });
      return s2; };
    [[[32, 120], 10, 30], [[22, 160], -16, 26], [[30, 200], 20, 28], [[28, 236], -20, 24], [[44, 27], 40, 26], [[60, 27], 70, 36], [[92, 28], 130, 28], [[104, 30], 110, 34], [[136, 30], 52, 26], [[150, 28], 64, 38], [[172, 28], 150, 26], [[190, 29], 110, 32], [[124, 31], 40, 30]].forEach(([b, a, L], i) => { s += tri(b, a, L * 1.25, i); });
    // the bunches: flowers in loose whorls round a hanging stalk, plump, overlapping, uneven, tapering down
    const truss = (x, y0, len, seed) => { let t = K.stem([[x, y0], [x + 3, y0 + len * .5], [x + 1, y0 + len]], 2.6, 2, "#6a5a6a", { ow: K.FW * .6 });
      const n = K.mini ? 7 : 14, fr = (v) => v - Math.floor(v);
      for (let i = 0; i < n; i++) { const u = .06 + .9 * i / n + fr(i * .37 + seed) * .03, p = [x + 3 * Math.sin(u * Math.PI), y0 + len * u], k = (1.2 - u * .66) * (K.mini ? 1.3 : 1);
        const per = i < n * .6 ? 3 : 2;
        for (let j = 0; j < per; j++) { const sd = j % 2 ? 1 : -1, spread = per === 3 && j === 2 ? 0 : 1, jt = (fr(i * .61 + j * .29 + seed) - .5) * 30;
          const a = spread ? (sd > 0 ? -30 - u * 22 : -150 + u * 22) + jt : -90 + jt * .6, b = [p[0] + sd * spread * 2.4, p[1] + (spread ? 0 : -1)];
          t += K.petal(b, a, 24 * k, 8.4 * k, u > .78 ? "#8fcab3" : (j === 2 ? "#4fb29c" : "#5fc0ab"), { shape: "elliptic", bend: (a > -90 ? 1 : -1) * .3, band: "#a8e0cf", bandK: .78, bandW: .45, edge: false, ow: K.FW * .75 }); } }
      return t + K.C(x + 1, y0 + len + 2, 2.4, "#8fbfa8"); };
    s += truss(76, 30, 196, .2) + truss(148, 31, 160, .7);
    // a few leaves in front, along the beam, so the bunches hang out of the foliage
    [[[52, 27], 160, 30], [[100, 29], 24, 32], [[122, 30], 150, 28], [[176, 28], 30, 30]].forEach(([b, a, L], i) => { s += tri(b, a, L, i + 1); });
    return s + Gd.front(18, 5, 26) + Gd.front(18, 5, 186);
  });

  // ================================================================ 15. Bleeding heart vine
  // Clerodendrum thomsoniae (redrawn 2026-12-30): growing from the forest floor up a cane hoop, a twining vine with dark
  // ribbed oval leaves in pairs, and big hanging bunches of its famous flowers: a puffy cream calyx shaped like a HEART
  // (its notch at the stalk, its point down), and out of the point a crimson five-petalled star with long fine stamens
  // curving out below. Some older calyxes have turned lilac, as they do once the red flower drops.
  function lantern(K, c, r, f = {}) {
    const n = K.n, x = c[0], y = c[1], lilac = f.lilac;
    // the heart: two round lobes at the top meeting in a notch, curving in to a soft point at the bottom
    const d = `M${n(x)},${n(y - r * .6)} C${n(x - r * .3)},${n(y - r * 1.15)} ${n(x - r * 1.15)},${n(y - r * 1)} ${n(x - r * 1.05)},${n(y - r * .2)} C${n(x - r)},${n(y + r * .4)} ${n(x - r * .4)},${n(y + r * .8)} ${n(x)},${n(y + r * 1.25)} C${n(x + r * .4)},${n(y + r * .8)} ${n(x + r)},${n(y + r * .4)} ${n(x + r * 1.05)},${n(y - r * .2)} C${n(x + r * 1.15)},${n(y - r * 1)} ${n(x + r * .3)},${n(y - r * 1.15)} ${n(x)},${n(y - r * .6)}Z`;
    const col = lilac ? "#d8c4dc" : "#f3e8cf", sh = lilac ? "#c2a8c8" : "#e2d2ae", ln = lilac ? "#ac90b4" : "#cdb98c";
    let s = K.stem([[x + (f.sx || 0), y - r * .6 - (f.sl || 8)], [x + (f.sx || 0) * .3, y - r * .6 - (f.sl || 8) * .4], [x, y - r * .6]], 1.3, 1.1, "#7f9a52", { ow: K.FW * .45 });
    s += K.F(d, col) + K.clip(d, K.F(`M${n(x + r * .1)},${n(y - r * 1.4)} H${n(x + r * 1.4)} V${n(y + r * 1.4)} H${n(x + r * .1)}Z`, sh)
      + K.L(`M${n(x - r * .5)},${n(y - r * .75)} Q${n(x - r * .55)},${n(y + r * .2)} ${n(x - r * .1)},${n(y + r * 1.05)} M${n(x + r * .5)},${n(y - r * .75)} Q${n(x + r * .55)},${n(y + r * .2)} ${n(x + r * .1)},${n(y + r * 1.05)}`, ln, K.mini ? 1.1 : .8, .9)) + K.outline(d, K.FW * .72);
    if (f.open) { const b = [x, y + r * 1.25];
      if (!K.mini) s += K.L(`M${n(b[0])},${n(b[1] + r * .3)} q${n(r * .5)},${n(r * .9)} ${n(r * 1.4)},${n(r * 1.2)} M${n(b[0])},${n(b[1] + r * .3)} q${n(r * .1)},${n(r * 1.1)} ${n(r * .8)},${n(r * 1.8)} M${n(b[0])},${n(b[1] + r * .3)} q${n(-r * .3)},${n(r * 1)} ${n(r * .2)},${n(r * 1.9)}`, "#c8303a", .85, 1)
        + K.C(b[0] + r * 1.4, b[1] + r * 1.5, .7, "#e9d68a") + K.C(b[0] + r * .8, b[1] + r * 2.1, .7, "#e9d68a") + K.C(b[0] + r * .2, b[1] + r * 2.2, .7, "#e9d68a");
      s += K.ring(b[0], b[1] + r * .5, 5, r * .8, r * .38, "#d23440", { tilt: .8, rot: -90, shape: "round", edge: false, ow: K.FW * .6, band: "#de4a50", bandK: .5 }); }
    return s;
  }
  reg("bleedingheart", { name: "Bleeding heart vine", zone: "under", size: "m",
    fact: "Each crimson flower peeps out of a puffy cream lantern. When the red flower drops, the lantern stays on and slowly turns lilac." }, [184, 236], (K) => {
    const X = 92, by = 228, Gd = bed(K, X, by, 86, 12, { litter: [[22, 222, -20], [164, 223, 200, "#b99a5a"]] }), C = ["#2f6a46", "#4c8a5e", "#1f4a30"], CB = ["#285c3c", "#3e7650", "#1a3e28"];
    let s = Gd.back;
    // the cane hoop, its feet in the soil
    const hoop = `M56,${by - 4} C46,140 40,60 92,30 C144,60 138,140 128,${by - 4}`;
    s += K.L(hoop, K.INK, 4.8 * K.m, 1) + K.L(hoop, "#cfae72", 3 * K.m, 1);
    // the two vines twining up either side of the hoop and meeting at the top
    const vA = [[86, by - 4], [64, 196], [50, 150], [54, 100], [70, 56], [92, 32]], vB = [[98, by - 4], [122, 196], [134, 150], [130, 100], [114, 56], [94, 34]];
    const A = K.along(vA, 40), B = K.along(vB, 40);
    // paired leaves: dark, oval, pointed, deeply ribbed
    const pair = (R, u, L, c) => { const q = R.at(u); let t = ""; [1, -1].forEach((sd) => { const a = rad(q.ang + sd * 72), tp = [q.p[0] + Math.cos(a) * L, q.p[1] + Math.sin(a) * L + L * .3];
      t += K.leaf([q.p, K.lerp(q.p, tp, .5), tp], L * .36, c[0], { shape: "ovate", light: c[1], lightSide: sd, vein: c[2], veins: 6, slant: .16, tipX: 2 }); }); return t; };
    [.3, .56, .82].forEach((u, i) => { s += pair(A, u + .04, 24 - i * 2, CB) + pair(B, u - .04, 24 - i * 2, CB); });
    s += K.stem(vA, 2.6, 1.8, "#6f8a4a", { ow: K.FW * .6 }) + K.stem(vB, 2.6, 1.8, "#6f8a4a", { ow: K.FW * .6 });
    [.16, .42, .68, .9].forEach((u, i) => { s += pair(A, u, 28 - i * 3, C) + pair(B, u + .06, 27 - i * 3, C); });
    // bunches of hearts hanging from short flower stalks: [where, [dx, dy, r, open, lilac]...]
    const bunch = (p, list) => { let o = ""; const st = [p[0] + list[0][0] * .3, p[1] + 8];
      o += K.stem([p, st], 1.6, 1.3, "#7f9a52", { ow: K.FW * .5 });
      list.forEach(([dx, dy, r, open, lilac]) => { o += lantern(K, [st[0] + dx, st[1] + dy], r * (K.mini ? 1.12 : 1), { open, lilac, sx: -dx, sl: dy - r * .4 }); }); return o; };
    s += bunch(A.at(.5).p, [[-10, 14, 8.6, 1], [6, 18, 8.8, 1], [-22, 24, 7.6, 0, 1], [-4, 34, 8, 1]]);
    s += bunch(B.at(.36).p, [[12, 14, 8.6, 1], [26, 22, 7.8, 0], [4, 30, 8.4, 1], [20, 38, 7.4, 0, 1]]);
    s += bunch([92, 34], [[-14, 12, 8, 1], [4, 14, 8.4, 1], [18, 22, 7.4, 0, 1]]);
    if (!K.mini) s += bunch(B.at(.72).p, [[10, 12, 7.6, 1], [22, 18, 7, 0]]) + bunch(A.at(.78).p, [[-12, 12, 7.4, 1]]);
    s += Gd.front(22, 4, 62) + Gd.front(22, 4, 124);
    return s;
  });

  // ================================================================ 16. Plumeria (frangipani)
  // Plumeria rubra: a small tree of thick, blunt, grey-green branches that fork in Ys, long veined leaves in tufts at
  // the branch tips, and clusters of waxy five-petalled pinwheel flowers, cream with a gold heart.
  function plumeriaBloom(K, c, R, rot = 0, tilt = 1) {
    let s = K.ring(c[0], c[1], 5, R, R * .46, "#f4e6cc", { tilt, rot: -90 + rot, shape: "obovate", turn: .42, band: "#efc95a", bandK: .42, bandW: .7, edgeHi: "#f8efdc" });
    return s + K.C(c[0], c[1], R * .14, "#e0a83c");
  }
  // Plumeria rubra (redrawn 2026-12-30, batch 5): a young frangipani growing from the forest floor. Its branches are
  // thick, soft and blunt, pale grey-green, forking again and again in Ys like a candelabra, and ringed with old LEAF
  // SCARS below each tip. The long paddle leaves grow ONLY in a spiral tuft at each tip, every side vein running
  // straight out to a vein along the edge. Over each tuft, a bunch of waxy five-petalled flowers on their own stalks,
  // the petals overlapping like a pinwheel, cream with a deep yellow heart; a few buds, rolled up like candles. A fallen
  // flower lies on the ground.
  reg("plumeria", { name: "Plumeria", zone: "under", size: "l",
    fact: "Plumeria smells sweetest at night. In Hawaii its waxy flowers are strung into leis." }, [214, 268], (K) => {
    const X = 106, by = 262, n = K.n, Gd = PL.bed(K, X, by, 94, 12, { litter: [[30, 256, -20], [188, 257, 200, "#b99a5a"]] }), C = ["#4f8a55", "#74ab6c", "#36663f"], CB = ["#41774a", "#5f9662", "#2f5a3e"];
    const BR = ["#a8a28c", "#c2bca6", "#7f7a66"];
    let s = Gd.back;
    // the fallen flower on the ground, lying flat
    s += plumeriaBloom(K, [160, by - 6], 13 * (K.mini ? 1.15 : 1), 20, .42);
    // the branches: one woody body, thick and blunt, forking in Ys
    const tips = [[50, 112], [84, 74], [128, 64], [164, 100], [106, 116]];
    const LP = [[[X, 200], [88, 176], [66, 146], [50, 112]], [[X - 1, 198], [96, 150], [88, 108], [84, 74]], [[X + 1, 198], [120, 150], [126, 104], [128, 64]], [[X + 1, 200], [134, 172], [154, 140], [164, 100]], [[X, 196], [X + 2, 160], [106, 116]]];
    const limb = (pts, w0, w1) => [K.tubeD(pts, w0, w1), BR[0], K.F(K.taperD(pts.map((q) => [q[0] - w0 * .2, q[1]]), w0 * .35, w1 * .3), BR[1])];
    s += K.unite([[K.taperD([[X, by - 3], [X - 1, 222], [X + 1, 196]], 17, 13), BR[0], K.F(K.taperD([[X - 4, by - 3], [X - 5, 222], [X - 3, 196]], 5, 4), BR[1])]].concat(LP.map((q, i) => limb(q, i === 4 ? 9.6 : 11.5, i === 4 ? 8.4 : 9))), K.OW * .42);
    // leaf scars: little crescents in rings round each branch below its tip
    if (!K.mini) { let sc = ""; LP.forEach((q) => { const R = K.along(q, 30); [.7, .8, .9].forEach((u, k) => { const a = R.at(u), w = 3.2; const c = [a.p[0] + a.nm[0] * (k % 2 ? 1.6 : -1.6), a.p[1] + a.nm[1] * (k % 2 ? 1.6 : -1.6)];
      sc += `M${n(c[0] - a.nm[0] * w)},${n(c[1] - a.nm[1] * w)} Q${n(c[0] - a.T[0] * 2)},${n(c[1] - a.T[1] * 2)} ${n(c[0] + a.nm[0] * w)},${n(c[1] + a.nm[1] * w)} `; }); }); s += K.L(sc, BR[2], 1, .85); }
    // a tuft of long leaves at a tip: they arch out and droop, side veins straight out to the edge
    const tuft = (x, y, list, cc) => list.map(([a, L], i) => { const t = [x + Math.cos(rad(a)) * L, y + Math.sin(rad(a)) * L * .8 + L * .24];
      return K.leaf([[x, y], K.lerp([x, y], t, .5).map((v, k) => v + (k ? -4 : 0)), t], L * .14, cc[0], { shape: "obovate", light: cc[1], lightSide: Math.cos(rad(a)) > 0 ? -1 : 1, vein: cc[2], veins: 10, slant: .02, reach: .96, ow: K.FW * .7 }); }).join("");
    const LS = [[-196, 46], [-158, 52], [-22, 52], [16, 46], [-124, 44], [-56, 44], [-90, 38]];
    tips.forEach(([x, y], j) => { s += tuft(x, y, LS.slice(0, 4).map(([a, L]) => [a + (j - 2) * 6, L * (j === 4 ? .78 : 1)]), CB); });
    tips.forEach(([x, y], j) => { s += tuft(x, y, LS.slice(4).map(([a, L]) => [a + (j - 2) * 8, L * (j === 4 ? .8 : 1)]), C); });
    // the flower bunches on their stalks over the tufts, and rolled candle buds
    const bud = (p, a) => { const e = go2(p, a, 10), d = K.taperD([p, e], 2.6, 3.6); return K.F(d, "#efd8b0") + K.clip(d, K.L(`M${K.pt(p)} L${K.pt(e)}`, "#e6b84c", 1, .8)) + K.outline(d, K.FW * .55); };
    const go2 = (p, a, l) => [p[0] + Math.cos(rad(a)) * l, p[1] + Math.sin(rad(a)) * l];
    const bunch = (x, y, list, buds = []) => { const hub = [x, y - 10]; let o = K.stem([[x, y - 2], hub], 2.2, 1.8, "#8a9a5a", { ow: K.FW * .5 });
      buds.forEach((a) => { o += K.stem([hub, go2(hub, a, 6)], 1.4, 1.2, "#8a9a5a", { ow: K.FW * .45 }) + bud(go2(hub, a, 6), a); });
      list.forEach(([dx, dy, r, rot, t]) => { o += K.stem([hub, [hub[0] + dx, hub[1] + dy]], 1.5, 1.3, "#8a9a5a", { ow: K.FW * .5 }); });
      list.forEach(([dx, dy, r, rot, t]) => { o += plumeriaBloom(K, [hub[0] + dx, hub[1] + dy], r * (K.mini ? 1.2 : 1), rot, t); }); return o; };
    s += bunch(84, 74, [[-13, -10, 13, 8, .8], [12, -12, 13.5, -12, .85], [0, -24, 12, 20, .72]], [-130, -60]) + bunch(46, 112, [[-8, -14, 12.5, 0, .8], [10, -8, 12, 16, .9]], [-110]);
    s += bunch(168, 100, [[6, -14, 13, -6, .85], [-10, -8, 11.5, 24, .75]], [-70]) + bunch(128, 64, [[8, -14, 12.5, 10, .8], [-8, -4, 11, -20, .86]], [-120]);
    return s + Gd.front(22, 5, X);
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
    // (redrawn 2026-12-30, batch 6: out of the pot, a shrub growing from the forest floor. Woody branches with glossy
    // dark leaves in pairs, deep carved veins; waxy double flowers spiralling in to a closed heart, pointed buds
    // twisting open, and one older flower turned butter-yellow, as gardenias do. A fallen petal on the ground)
    const Gd = PL.bed(K, 100, 194, 88, 11, { litter: [[24, 189, -16, "#a88a4e"], [176, 190, 200, "#9a8a50"]] }), by = 186, C = ["#3b6e4a", "#5b9064", "#2a523a"], CB = ["#33613f", "#4d7f56", "#244832"];
    let s = Gd.back;
    const BR = [[[100, by], [99, 150], [100, 112], [100, 74]], [[97, by], [86, 152], [68, 120], [52, 96]], [[103, by], [116, 150], [134, 120], [150, 98]],
      [[98, by - 14], [72, 160], [42, 146]], [[102, by - 16], [130, 158], [160, 146]]];
    const br = (pts) => K.stem(pts, 4, 2.4, "#7d6a4a", { band: "#977f58" });
    // leaves in opposite pairs along each branch: the back pairs darker, drawn first
    const pairs = (pts, us, L, c) => { const R = K.along(pts, 40); return us.map((u, i) => { const a = R.at(u), sp = 54 - u * 14; return [1, -1].map((sd) => { const ang = a.ang + sd * sp, l = L * (1 - u * .2);
      const t = [a.p[0] + Math.cos(rad(ang)) * l, a.p[1] + Math.sin(rad(ang)) * l];
      return K.leaf([a.p, K.lerp(a.p, t, .5).map((v, j) => v + (j ? 1.8 : 0)), t], l * .3, c[0], { shape: "elliptic", light: c[1], lightSide: sd, vein: c[2], veins: K.mini ? 4 : 6 }); }).join(""); }).join(""); };
    BR.forEach((b) => { s += pairs(b, [.42, .72], 27, CB); });
    BR.forEach((b) => { s += br(b); });
    BR.forEach((b, i) => { s += pairs(b, i < 3 ? [.3, .56, .84] : [.5, .86], 26, C); });
    // the flowers: rosettes of cream petals (the older one butter-yellow), and buds
    const GC = ["#f4e8cf", "#faf1df", "#fbf4e6", "#d9c79e"], OLD = ["#efd690", "#f5e2a8", "#f7e8bc", "#c9a85e"], fk = K.mini ? 1.3 : 1;
    const bud = (b, ang, k = 1) => { const a = rad(ang), e = [b[0] + Math.cos(a) * 16 * k, b[1] + Math.sin(a) * 16 * k], S = K.leafShape([b, K.lerp(b, e, .5), e], 4.4 * k, { shape: "lance", turn: .2 });
      return K.F(S.d, "#e9e0bc") + K.clip(S.d, K.F(K.halfD(S, 1), "#9fbf7a") + K.L(K.midribD(S, .9), "#b9a874", K.mini ? 1.2 : .9, .9)) + K.outline(S.d, K.FW * .8); };
    s += bud([100, 74], -94, 1.1) + bud([160, 146], -24, .9) + bud([118, 140], -66, .8);
    s += rosette(K, [52, 88], 21 * fk, GC) + rosette(K, [150, 90], 21 * fk, GC, { tilt: .66 }) + rosette(K, [104, 112], 17 * fk, GC, { tilt: .78 }) + rosette(K, [42, 140], 15 * fk, OLD, { tilt: .72 });
    s += Gd.front(26, 5, 100);
    // a fallen petal on the ground
    if (!K.mini) s += K.petal([136, by + 4], -8, 10, 4.4, "#f1e3c4", { shape: "obovate", edge: false, map: (q) => [q[0], by + 4 + (q[1] - by - 4) * .5] });
    return s;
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
    // (redrawn 2026-12-30) growing from the forest floor up a little teepee of three bamboo canes tied at the top: the
    // twining stems climb the canes and tumble back down in a full cloud of glossy leaves (each of five to seven
    // slim leaflets), covered in big sprays of starry five-petalled white flowers opening from rosy pink buds
    const X = 92, by = 230, Gd = bed(K, X, by, 86, 12, { litter: [[24, 224, -20], [162, 225, 200, "#b99a5a"]] }), G = PK.G.leaf, GB = PK.G.deep;
    // a compound leaf as ONE silhouette (the fern lesson: one outline round the lot, never one per leaflet): a stalk,
    // leaflets in pairs and one at the tip, joined; inside, the light leaflets and each midrib
    const leafy = (b, ang, L, C, n = 5) => { const a = rad(ang), e = [b[0] + Math.cos(a) * L * .62, b[1] + Math.sin(a) * L * .62 + L * .08], parts = [[K.taperD([b, K.lerp(b, e, .5), e], 1.6, 1.1), C[0]]];
      const lf = (q, aa, l, w, col) => { const t = [q[0] + Math.cos(aa) * l, q[1] + Math.sin(aa) * l + l * .12], S = K.leafShape([q, K.lerp(q, t, .5), t], w, { shape: "lance", N: K.mini ? 10 : 16 }); parts.push([S.d, col, K.L(K.midribD(S, .8), C[2], K.mini ? 1.1 : .8, .8)]); };
      const pairs = Math.floor((n - 1) / 2);
      for (let i = 0; i < pairs; i++) { const q = K.lerp(b, e, .35 + .6 * i / Math.max(1, pairs)); lf(q, a + rad(58), L * .36, L * .1, C[1]); lf(q, a - rad(58), L * .36, L * .1, C[0]); }
      lf(e, a, L * .42, L * .12, C[0]);
      return K.unite(parts, K.FW * .5); };
    let s = Gd.back;
    const cane = (b, t) => K.stem([b, t], 3, 2.4, "#cfae72", { ow: K.FW * .6, band: "#e0c48e" });
    s += cane([40, by - 4], [94, 22]) + cane([144, by - 4], [90, 22]) + cane([92, by - 2], [92, 18]);
    if (!K.mini) s += K.L("M86,30 L98,26 M86,26 L98,32", "#a8823a", 1.6, 1);
    // the vines: up the canes, then arching over and spilling down at the sides
    const vines = [[[86, by - 4], [70, 190], [58, 150], [72, 108], [84, 64], [92, 32], [72, 40], [50, 66], [40, 98]],
      [[98, by - 4], [116, 190], [128, 150], [112, 108], [100, 64], [92, 32], [112, 42], [134, 70], [146, 102]],
      [[92, by - 4], [96, 180], [88, 130], [96, 80], [92, 40]]];
    const R = vines.map((v) => K.along(v, 60));
    // back leaves first (darker), then the stems, then the front leaves
    R.forEach((V, k) => { for (let i = 0; i < 6; i++) { const u = .1 + .86 * i / 5, q = V.at(u), sd = i % 2 ? 1 : -1; s += leafy(q.p, q.ang + sd * 70, 40, GB, 5); } });
    vines.forEach((v) => { s += K.stem(v, 2.4, 1.6, "#6f8a4a", { ow: K.FW * .6 }); });
    R.forEach((V, k) => { for (let i = 0; i < 6; i++) { const u = .16 + .8 * i / 5, q = V.at(u), sd = i % 2 ? -1 : 1; s += leafy(q.p, q.ang + sd * 62, 44, G, 7); } });
    // the flower sprays: a few open stars and pink buds on fine stalks
    const spray = (p, list) => list.map(([dx, dy, kind, r]) => K.stem([p, [p[0] + dx, p[1] + dy]], 1.1, .9, "#7f9a52", { ow: K.FW * .4 }) + (kind ? starFlower(K, [p[0] + dx, p[1] + dy], (r || 8) * (K.mini ? 1.5 : 1.25), "#f6ecdc", { band: "#fbf6ea" }) : K.petal([p[0] + dx, p[1] + dy], dy < 0 ? -90 + dx * 5 : 90 - dx * 5, 9, 3, "#d68aa0", { shape: "ovate", band: "#e6aabb", edge: false, ow: K.FW * .55 }))).join("");
    const big = [[-8, -4, 1, 8.4], [8, -8, 1, 8.6], [0, -18, 0], [14, 6, 1, 8], [-14, 8, 0]], small = [[-6, -6, 1, 8], [8, -2, 1, 8], [0, -14, 0]];
    s += spray(R[0].at(.98).p, big) + spray(R[1].at(.98).p, big) + spray([92, 26], big) + spray(R[0].at(.42).p, small) + spray(R[1].at(.42).p, small);
    if (!K.mini) s += spray(R[0].at(.72).p, small) + spray(R[1].at(.72).p, small) + spray(R[2].at(.6).p, small) + spray(R[0].at(.2).p, [[-8, -4, 1, 7.6], [4, -10, 0]]) + spray(R[1].at(.2).p, [[8, -4, 1, 7.6], [-4, -10, 0]]);
    s += Gd.front(30, 5);
    return s;
  });

  // ================================================================ 19. Camellia
  // Camellia japonica: a shrub of glossy oval leaves and big rose-red flowers of round petals in two rings round a gold
  // boss of stamens; fat round buds.
  reg("camellia", { name: "Camellia", zone: "under", size: "m",
    fact: "Its cousin Camellia sinensis is the tea plant: every cup of green or black tea comes from camellia leaves." }, [196, 210], (K) => {
    // (redrawn 2026-12-30, batch 7) out of its pot and onto the forest floor: a woody shrub of three grey-brown stems,
    // thick with glossy dark leaves (each ending in a little point) set alternately along the twigs; big semi-double
    // rose-red flowers, petals in three rings round a gold crown of stamens, one half open, fat buds; and on the ground
    // a whole flower that has dropped, as camellias do, and two loose petals
    const by = 204, Gd = bed(K, 98, by, 92, 12, { litter: [[18, 199, -20, "#8a6a3a"], [178, 200, 200]] }), C = ["#2f5a3e", "#467a56", "#203f2b"], n = K.n;
    const R1 = "#c8384a", R1b = "#d85a68", R2 = "#d4485a", R2b = "#e06d78", VN = "#a52a3c";
    const bloom = (c, R, t = .74, rot = 0) => { let o = K.ring(c[0], c[1], 7, R, R * .58, R1, { tilt: t, rot: -70 + rot, shape: "round", band: R1b, bandK: .72, bandW: .7, veins: 3, vein: VN });
      o += K.ring(c[0], c[1] - R * .05, 6, R * .72, R * .46, R2, { tilt: t + .05, rot: -100 + rot, shape: "round", band: R2b, bandK: .7, veins: 2, vein: VN });
      o += K.ring(c[0], c[1] - R * .1, 5, R * .42, R * .32, "#dc5a68", { tilt: t + .1, rot: -54 + rot, shape: "round", band: "#e98a90", bandK: .6, edge: false });
      // the gold crown of stamens: a short cylinder of threads with anther dots on top
      const nS = K.mini ? 7 : 15; let st = "", dots = "";
      for (let i = 0; i < nS; i++) { const a = Math.PI * 2 * i / nS, x = c[0] + Math.cos(a) * R * .17, y = c[1] - R * .16 + Math.sin(a) * R * .17 * t; st += `M${n(c[0] + Math.cos(a) * R * .08)},${n(c[1] - R * .02)} L${n(x)},${n(y)} `; dots += K.C(x, y, K.mini ? 1.2 : .9, "#e9b83a"); }
      return o + K.L(st, "#f2d27a", (K.mini ? 1.6 : 1.1) * K.m, 1) + dots; };
    const half = (c, R, ang) => { let o = ""; [-34, 34, 0].forEach((d, i) => { o += K.petal(c, ang + d, R * (i < 2 ? .9 : 1), R * .5, i < 2 ? R1 : R2, { shape: "round", band: i < 2 ? R1b : R2b, bandK: .7, veins: 2, vein: VN }); });
      return o + K.petal(c, ang + 180, R * .4, R * .36, "#6f8a48", { shape: "round", edge: false }); };
    const bud = (c, r, ang = -90) => { const S = K.leafShape([c, [c[0] + Math.cos(rad(ang)) * r, c[1] + Math.sin(rad(ang)) * r], [c[0] + Math.cos(rad(ang)) * r * 2, c[1] + Math.sin(rad(ang)) * r * 2]], r * .95, { shape: "ovate" });
      return K.F(S.d, R1) + K.clip(S.d, K.F(K.halfD(S, 1), R1b) + K.F(K.sm([[c[0] - r * 1.4, c[1] + r * .6], [c[0] - r * 1.2, c[1] - r * .4], [c[0], c[1] - r * .9], [c[0] + r * 1.2, c[1] - r * .4], [c[0] + r * 1.4, c[1] + r * .6]].map((q) => [c[0] + (q[0] - c[0]) * Math.sin(rad(-ang)) - (q[1] - c[1]) * Math.cos(rad(-ang)) * 0, q[1]])), "#7f9a52")) + K.outline(S.d, K.FW * .75); };
    let s = Gd.back;
    // the branches
    const BR = [[[92, by - 6], [84, 150], [62, 112], [42, 84]], [[100, by - 6], [102, 140], [98, 92], [96, 50]], [[106, by - 6], [120, 146], [146, 110], [162, 80]],
      [[84, 152], [60, 148], [34, 132]], [[120, 148], [150, 152], [174, 140]], [[99, 112], [118, 88], [132, 64]]];
    BR.forEach((p, i) => { s += K.stem(p, i < 3 ? 5 : 3.2, i < 3 ? 2.2 : 1.6, "#7d6e5c", { band: "#968670" }); });
    // the leaves, alternately along every twig, glossy and dark, the light half catching the sky
    const lv = (p, ang, L, ls) => { const t = [p[0] + Math.cos(rad(ang)) * L, p[1] + Math.sin(rad(ang)) * L];
      return K.leaf([p, K.lerp(p, t, .5).map((v, i) => v + (i ? 1.4 : 0)), t], L * .36, C[0], { shape: "elliptic", light: C[1], lightSide: ls, vein: C[2], veins: 5, tipX: 2.4, fleck: 5 }); };
    let leaves = []; BR.forEach((p, bi) => { const R = K.along(p, 40), nl = bi < 3 ? 5 : 3;
      for (let i = 0; i < nl; i++) { if (K.mini && i % 3 === 2) continue; const u = .3 + .7 * (i + .5) / nl, a = R.at(Math.min(.98, u)), sd = (i + bi) % 2 ? 1 : -1;
        leaves.push([a.p, a.ang + sd * (48 + (i % 2) * 14), (bi < 3 ? 26 : 22) - i, sd]); } });
    leaves.sort((p, q) => p[0][1] - q[0][1]);
    leaves.forEach(([p, a, L, sd]) => { s += lv(p, a, L, sd); });
    // the tips: a leaf or a bud on every branch end
    s += bud([96, 50], 5.4) + bud([42, 84], 4.6, -120) + bud([174, 140], 4.4, -40) + bud([34, 132], 4.2, -150);
    const fk = K.mini ? 1.25 : 1;
    s += half([132, 64], 13 * fk, -70);
    s += bloom([58, 104], 21 * fk, .72, 8) + bloom([152, 98], 22 * fk, .66, -10) + bloom([104, 128], 18 * fk, .8, 20);
    // on the ground: the dropped flower lying on its side, and two loose petals
    s += K.ring(150, by - 9, 6, 11 * fk, 7 * fk, R1, { tilt: .42, rot: -80, shape: "round", band: R1b, bandK: .7, edge: false }) + K.ring(150, by - 10, 4, 6 * fk, 4.6 * fk, R2, { tilt: .5, rot: -60, shape: "round", edge: false })
      + `<ellipse cx="150" cy="${by - 11.4}" rx="${n(3.2 * fk)}" ry="${n(1.6 * fk)}" fill="#e9b83a" stroke="${K.INK}" stroke-width="${n(K.FW * .5)}"/>`;
    s += K.petal([40, by - 6], -10, 9 * fk, 5 * fk, R1, { shape: "round", edge: false }) + K.petal([60, by - 3], 200, 8 * fk, 4.6 * fk, R2, { shape: "round", edge: false });
    return s + Gd.front(18, 4, 100);
  });

  // ================================================================ 20. Lady's slipper orchid
  // Paphiopedilum (redrawn 2026-12-30): growing on the forest floor in leaf litter and moss, a fan of broad strap
  // leaves chequered in dark and pale green, and ONE big waxy flower on a tall wine-coloured stalk: a broad
  // top sepal, cream with green and purple veins running down it; two long side petals held out and down, freckled
  // with dark warts along their upper edge and flushed purple towards the tips; the glossy wine-red pouch (the
  // slipper) below, with its shine; and the yellow-green shield in the middle. A green bract at the top of the stalk.
  reg("ladyslipper", { name: "Lady's slipper orchid", zone: "floor", size: "s",
    fact: "Named for its pouch, shaped like a little slipper. These orchids grow slowly and a plant can live for decades." }, [160, 220], (K) => {
    const X = 80, by = 214, Gd = bed(K, X, by, 74, 12, { litter: [[22, 208, -20, "#a07a44"], [136, 209, 200, "#8a6a3a"], [116, 206, 160, "#b08a4e"]] }), C = ["#5e8a5a", "#86ae78", "#3f6a42"];
    let s = Gd.back;
    // a little cushion of moss at the base
    const ms = K.sm([[44, by - 6], [52, by - 14], [70, by - 17], [92, by - 17], [110, by - 13], [118, by - 6], [80, by - 4]]);
    s += K.F(ms, "#7d9a4c") + K.clip(ms, K.mini ? "" : K.speckle(44, 118, by - 18, by - 4, 3.8, "#a9c270", .9, .9)) + K.outline(ms, K.FW * .6);
    const fc = [82, 72];
    // the stalk: wine-coloured, a green bract at the top
    s += K.stem([[80, by - 12], [82, 160], [84, 110], [fc[0], fc[1] + 10]], 2.8, 2.2, "#6e3a40", { ow: K.FW * .6, band: "#8a5058" });
    s += K.petal([fc[0] + 1, fc[1] + 20], -72, 14, 4.6, "#7fa060", { shape: "lance", band: "#98b878", edge: false });
    // the chequered leaves: a fan of broad straps, dark tiles on pale
    const tess = (S) => { if (K.mini) return K.F(K.halfD(S, 1), C[1], .5); let m = "";
      for (let k = 0; k < 14; k++) { const u = .08 + .86 * k / 13, q = S.R.at(u); for (const sd of [-.5, .5]) { if ((k + (sd > 0 ? 1 : 0)) % 2) continue; const p = S.map([q.p[0] + q.nm[0] * sd * S.hwA(u), q.p[1] + q.nm[1] * sd * S.hwA(u)]);
        m += `<rect x="${K.n(p[0] - 3)}" y="${K.n(p[1] - 2.2)}" width="6" height="4.4" rx="1.2" fill="#3f6a42" opacity=".6" transform="rotate(${K.n(q.ang)} ${K.n(p[0])} ${K.n(p[1])})"/>`; } } return m; };
    const lf = (a, L, ls, W = 10) => { const b = [80, by - 10], t = [b[0] + Math.cos(rad(a)) * L, b[1] + Math.sin(rad(a)) * L + L * .34];
      return K.leaf([b, K.lerp(b, t, .5).map((v, i) => v + (i ? -L * .14 : 0)), t], W, C[0], { shape: "strap", light: C[1], lightSide: ls, vein: C[2], veins: 0, parallel: 1, inside: tess, tex: false }); };
    s += lf(-160, 58, 1) + lf(-20, 58, -1) + lf(-132, 52, 1, 11) + lf(-50, 54, -1, 11) + lf(-100, 40, 1, 9.6);
    // the side petals: long, held out and drooping, warts along the top edge, purple towards the tip
    const sideP = (sd) => { const a = sd > 0 ? 18 : 162, bend = sd > 0 ? -.1 : .1;
      let o = K.petal([fc[0] + sd * 4, fc[1] + 4], a, 42, 6.4, "#c8a87a", { shape: "strap", band: "#a8684c", bandK: 1, bandW: .9, bend, inside: (S) => {
        let w = K.F(K.leafShape(S.R.P.slice(0, Math.round(S.R.P.length * .45)), 8, { shape: "strap" }).d, "#d8c08e");
        if (!K.mini) for (let k = 0; k < 6; k++) { const q = S.R.at(.1 + .4 * k / 5); w += K.C(q.p[0] + q.nm[0] * -sd * 2.6, q.p[1] + q.nm[1] * -sd * 2.6 - 1.4, .9 + k * .08, "#5a2a30"); }
        return w; } });
      return o; };
    s += sideP(-1) + sideP(1);
    // the top sepal: broad, cream with a green heart, fine green and purple veins running down it
    s += K.petal([fc[0], fc[1] - 2], -90, 36, 17, "#f0ead0", { shape: "round", band: "#c8dc9a", bandK: .5, bandW: .66, veins: 7, vein: "#6a3a52" });
    // the pouch: a glossy wine-red slipper, its rim and a shine
    const pouch = K.sm([[fc[0] - 10, fc[1] + 6], [fc[0] - 14, fc[1] + 20], [fc[0] - 9, fc[1] + 34], [fc[0], fc[1] + 38], [fc[0] + 9, fc[1] + 34], [fc[0] + 14, fc[1] + 20], [fc[0] + 10, fc[1] + 6], [fc[0], fc[1] + 11]]);
    s += K.F(pouch, "#8a3038") + K.clip(pouch, K.F(`M${fc[0] + 2},${fc[1]} H${fc[0] + 18} V${fc[1] + 40} H${fc[0] + 2}Z`, "#6e2430") + K.L(`M${fc[0] - 6},${fc[1] + 16} Q${fc[0] - 7},${fc[1] + 26} ${fc[0] - 2},${fc[1] + 32}`, "#c0606a", K.mini ? 1.6 : 1.4, .95)
      + (K.mini ? "" : K.L(`M${fc[0] - 9},${fc[1] + 10} Q${fc[0]},${fc[1] + 15} ${fc[0] + 9},${fc[1] + 10}`, "#a8484e", 1, .9))) + K.outline(pouch, K.FW * .9);
    // the shield in the middle
    s += ell(K, fc[0], fc[1] + 3, 5.2, 4, "#c9cf6a", .8) + (K.mini ? "" : K.C(fc[0] - 1, fc[1] + 2, 1.2, "#e3e69a"));
    s += Gd.front(20, 4, 80);
    return s;
  });

  // ================================================================ 21. Vanilla orchid
  // Vanilla planifolia (redrawn 2026-12-30): growing from the forest floor and climbing a mossy old tree stump, a thick
  // fleshy green vine that zigzags up from node to node, a fat oval leaf and a little aerial root gripping the bark at
  // every node; a short cluster of waxy pale yellow-green orchid flowers (five slim tepals and a frilly trumpet lip);
  // and a hanging bunch of long green bean pods (the vanilla beans). One dark cured bean lies on the moss, curing.
  reg("vanilla", { name: "Vanilla orchid", zone: "under", size: "m",
    fact: "Vanilla beans are the pods of this climbing orchid. Each flower opens for just one day, so growers pollinate them by hand with a tiny stick." }, [180, 252], (K) => {
    const X = 90, by = 244, Gd = bed(K, X, by, 84, 12, { litter: [[22, 238, -20], [156, 239, 200, "#b99a5a"]] }), C = ["#5a9a4e", "#7cb86a", "#3f7238"];
    let s = Gd.back;
    // the stump: a thick old trunk with a broken top, bark grooves and moss patches
    const st = K.sm([[70, by - 10], [72, 120], [74, 40], [80, 30], [86, 36], [92, 26], [100, 34], [106, 30], [108, 120], [112, by - 10], [100, by - 9], [82, by - 9]]);
    let bark = K.F(`M92,0 H120 V${by} H92Z`, "#6a4f37");
    if (!K.mini) bark += K.L("M78,60 Q76,120 79,200 M86,48 Q88,130 85,230 M100,50 Q101,140 99,236", "#5a4230", 1.2, .9) + K.L("M79,62 Q77,122 80,202", "#9a7a58", .8, .8);
    const moss = [[72, 150, 10, 16], [104, 96, 8, 14], [74, 70, 7, 10], [100, 196, 9, 14]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#7d9a4c"/>` + (K.mini ? "" : K.speckle(x - rx, x + rx, y - ry, y + ry, 3.6, "#a9c270", .8, .9))).join("");
    s += K.F(st, "#7d6044") + K.clip(st, bark + moss) + K.outline(st, K.FW * .9);
    s += K.F("M80,30 L86,36 L92,26 L100,34 L106,30 Q93,38 80,30Z", "#a8845f") + K.outline("M80,30 L86,36 L92,26 L100,34 L106,30", K.FW * .6);
    // the vine, zigzagging up the front of the stump from node to node
    const nodes = [[88, by - 6], [100, 206], [80, 176], [100, 146], [80, 116], [100, 86], [82, 58], [96, 34], [108, 20]];
    // aerial roots: little pale cords from each node gripping the bark
    if (!K.mini) nodes.slice(1, -1).forEach((p, i) => { const sd = i % 2 ? 1 : -1; s += K.stem([p, [p[0] + sd * 5, p[1] + 3], [p[0] + sd * 8, p[1] + 9]], 1.6, 1.2, "#c8bc94", { ow: K.FW * .45 }); });
    s += K.stem(nodes, 4.4, 3.2, "#79a052", { band: "#94bb6a" });
    // a fat fleshy leaf at every node, alternating sides
    nodes.slice(1).forEach((p, i) => { const sd = i % 2 ? -1 : 1, a = rad(sd > 0 ? -18 : 198), L = 36 - i * 1.6, t = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L + 7];
      s += K.leaf([p, K.lerp(p, t, .5).map((v, j) => v + (j ? -5 : 0)), t], L * .3, C[0], { shape: "elliptic", light: C[1], lightSide: -sd, vein: C[2], veins: 0, parallel: 2, fleck: 6 }); });
    // the bunch of beans, hanging from a side stem
    const pb = [100, 146], hb = [pb[0] + 34, pb[1] + 2];
    s += K.stem([pb, [pb[0] + 18, pb[1] - 6], hb], 2.2, 1.8, "#79a052", { ow: K.FW * .55 });
    [[-10, 0], [-3, 3], [4, 1], [11, -1]].forEach(([dx, dy], i) => { const e = [hb[0] + dx * 1.5 + 2, hb[1] + 54 + dy * 2 + (i % 2) * 5];
      s += K.stem([hb, [hb[0] + dx * .7, hb[1] + 28], e], 5.4, 4.2, i % 2 ? "#7aa850" : "#92bc62", { band: "#b0d284", ow: K.FW * .65 }); });
    // the flowers: waxy pale yellow-green, five slim tepals behind a frilly trumpet lip
    const fl = (c, a, r) => { const ax = rad(a); let t = "";
      [-70, -30, 30, 70, 180].forEach((da) => { t += K.petal(c, a + da + 180, r, r * .22, "#e2e09a", { shape: "lance", band: "#eeecbc", edge: false, ow: K.FW * .7 }); });
      const tip = [c[0] + Math.cos(ax) * r * .95, c[1] + Math.sin(ax) * r * .95];
      t += K.stem([c, tip], r * .32, r * .58, "#f0e8b4", { ow: K.FW * .7 });
      if (!K.mini) t += K.L(`M${K.pt([tip[0] - Math.sin(ax) * r * .26, tip[1] + Math.cos(ax) * r * .26])} q${K.n(Math.cos(ax) * 2)},${K.n(Math.sin(ax) * 2)} ${K.n(Math.sin(ax) * r * .52)},${K.n(-Math.cos(ax) * r * .52)}`, "#d8c070", .8, 1);
      return t + K.C(tip[0], tip[1], r * .17, "#e8c45a"); };
    const fs = [[80, 116], [56, 104]], fs2 = [[100, 86], [126, 74]];
    s += K.stem([fs[0], [66, 112], fs[1]], 2, 1.6, "#79a052", { ow: K.FW * .5 }) + K.stem([fs2[0], [114, 78], fs2[1]], 2, 1.6, "#79a052", { ow: K.FW * .5 });
    const R = K.mini ? 19 : 16;
    s += K.stem([[56, 104], [48, 100], [40, 98]], 1.6, 1.4, "#79a052", { ow: K.FW * .5 }) + K.stem([[126, 74], [134, 68], [142, 66]], 1.6, 1.4, "#79a052", { ow: K.FW * .5 });
    s += fl([40, 98], 170, R) + fl([52, 116], 150, R * .9) + fl([142, 66], 10, R) + fl([132, 84], 40, R * .9);
    s += Gd.front(40, 8, 91);
    // a cured bean on the moss: dark brown, wrinkled
    if (!K.mini) { const cb = K.taperD([[124, by - 5], [140, by - 7], [158, by - 4]], 3.4, 2.6); s += K.F(cb, "#4a3022") + K.clip(cb, K.L(`M126,${by - 5.4} Q140,${by - 7.6} 156,${by - 4.6}`, "#6a4632", .9, 1)) + K.outline(cb, K.FW * .55); }
    return s;
  });

  // ================================================================ 22. Ghost orchid (rare)
  // Dendrophylax lindenii: leafless, it lives as a web of flat grey-green roots on a slab of cypress bark (hung on its
  // hook), and one pale flower on a long thin stalk seems to float in the air: small narrow sepals and petals, and a
  // broad lip with two long, curling, ribbon-like tails.
  reg("ghostorchid", { name: "Ghost orchid", zone: "canopy", size: "m", rare: true,
    fact: "The ghost orchid has no leaves at all. Its flat grey-green roots cling to the bark of a swamp tree and make its food from sunlight, and its pale flower seems to float." }, [196, 250], (K) => {
    let s = "";
    // what it lives on (Jaime 12-30: no loose slab on a hook): the weathered snag of an old swamp cypress, its top broken off
    // in a storm, its foot flaring into roots on a mossy hummock. In the room (K.bare) the Conservatory's own old tree
    // stands behind it instead, so its roots cling to that.
    // (its top is weathered round and mossy, with a little fern, never a sawn-off stump: the hub's reviewers, 12-30)
    const bark = "M52,28 C51,18 57,12 63,16 C66,6 77,5 80,14 C86,12 91,20 89,28 C88,90 92,170 96,226 C102,238 116,242 126,248 L16,248 C26,242 40,238 46,226 C50,170 54,90 52,26Z";
    if (!K.bare) { const hum = "M4,250 C14,238 40,232 70,232 C102,232 128,238 138,250Z";
      s += K.F(hum, "#7f9e5a") + K.clip(hum, K.mini ? "" : K.speckle(4, 138, 232, 250, 5, "#9cba70", .9, .8)) + K.outline(hum, K.FW * .9);
      // two cypress knees poking up out of the hummock (the swamp cypress's own breathing roots)
      [[14, 246, 9, 15], [118, 247, 8, 12]].forEach(([x, y, w, h]) => { const kd = `M${x},${y} C${x + 1},${y - h * .7} ${x + w * .3},${y - h} ${x + w * .5},${y - h} C${x + w * .75},${y - h} ${x + w * .9},${y - h * .5} ${x + w},${y}Z`;
        s += K.F(kd, "#9a7a58") + K.clip(kd, K.F(`M${x + w * .55},${y - h - 2} H${x + w + 2} V${y} H${x + w * .55}Z`, "#86684a", .6)) + K.outline(kd, K.FW * .8); });
      s += K.F(bark, "#9a7a58") + K.clip(bark, K.L("M60,24 Q57,140 54,236 M71,14 Q74,140 70,246 M82,20 Q79,140 88,240 M46,230 Q36,240 26,246 M96,230 Q106,240 116,246", "#7d6044", K.mini ? 1.6 : 1.3, .9) + K.F("M80,0 H130 V250 H80Z", "#86684a", .6) + (K.mini ? "" : K.speckle(40, 110, 20, 246, 7, "#b39472", .9, .7))) + K.outline(bark, K.FW);
      s += K.L("M54,24 C55,17 60,15 63,19 M67,13 C70,9 76,9 78,15", "#c9ab84", 1.4 * K.m, .9);
      const cap = "M49,30 C50,21 57,17 63,21 C67,13 78,12 81,20 C88,18 93,25 91,32 C80,27 62,28 49,30Z";
      s += K.F(cap, "#86ac5c") + K.L("M56,25 Q63,22 68,24 M74,20 Q80,19 85,24", "#a3c574", 1.4 * K.m, 1) + K.outline(cap, K.FW * .8);
      s += K.stem([[84, 22], [92, 12], [100, 8]], 1.8, 1.4, "#6f9a58", { ow: K.FW * .5 }) + K.leaf([[86, 18], [92, 9], [99, 2]], 3.4, "#6f9a58", { shape: "lance", veins: 0, tex: false }) + K.leaf([[84, 20], [78, 10], [74, 3]], 3, "#7fa65a", { shape: "lance", veins: 0, tex: false }); }
    // (redrawn 2026-12-30, batch 9) the roots: flat grey-green ribbons in loose, roughly parallel runs from a small clump
    // at (70, 105) (the room hangs the plant by that point), most running down the bark, two up, two wrapping round the
    // trunk's sides and turning down; their growing tips a brighter green. They are the plant's only green parts: they do
    // the leaves' work. (Never an even star of roots round a knot: that read as a spider.)
    const RT = "#a3b496", RB = "#c3cfb4", TIP = "#86b058";
    const roots = [[[64, 106], [59, 128], [63, 152], [57, 180], [61, 206], [56, 226]], [[71, 108], [74, 134], [70, 162], [76, 190], [73, 214]],
      [[67, 108], [65, 138], [68, 168], [64, 196]], [[76, 106], [82, 126], [80, 150], [85, 172]], [[66, 102], [61, 80], [65, 58], [60, 38]], [[72, 101], [77, 82], [74, 62]],
      [[63, 104], [53, 108], [48, 118], [47, 134]], [[77, 103], [87, 106], [92, 116], [93, 132]]];
    roots.filter((_, i) => !K.mini || [0, 1, 4, 6, 7].includes(i)).forEach((r) => {
      const d = K.taperD(r, K.mini ? 6.4 : 4.6, K.mini ? 4.6 : 3.4), n = r.length, t0 = K.lerp(r[n - 2], r[n - 1], .62);
      s += K.F(d, RT) + K.clip(d, K.L(K.sm(r, false), RB, 1.4 * K.m, 1) + K.C(r[n - 1][0], r[n - 1][1], 2.4, TIP) + K.F(K.taperD([t0, r[n - 1]], 3.8, 3.4), TIP)) + K.outline(d, K.FW * .7); });
    // the flower stalk: long, thin and nearly bare, arching out from the root knot so the flower hangs in the air; a small
    // green bud on a side stalk
    const fc = [140, 78];
    s += K.stem([[73, 103], [92, 82], [116, 70], [fc[0], fc[1] - 6]], 2.2, 1.7, "#96a882", { ow: K.FW * .5 });
    s += K.stem([[98, 78], [104, 92], [106, 104]], 1.7, 1.4, "#96a882", { ow: K.FW * .45 }) + K.petal([106, 102], 80, 9 * (K.mini ? 1.4 : 1), 3.4 * (K.mini ? 1.4 : 1), "#c8d0a4", { shape: "lance", ow: K.FW * .6 });
    // the flower: three narrow sepals and two petals spread above (cream, never pure white), and the broad lip below with
    // its two long ribbon tails that sweep down and out, twist, and curl up at their fine tips
    const PC = "#efe9d2", PB = "#f7f2e2", fk = K.mini ? 2.2 : 1.9;
    s += K.petal(fc, -90, 17 * fk, 2.5 * fk, PC, { shape: "lance", band: PB, edge: false }) + K.petal(fc, -150, 16 * fk, 2.3 * fk, PC, { shape: "lance", band: PB, edge: false, bend: -.06 }) + K.petal(fc, -30, 16 * fk, 2.3 * fk, PC, { shape: "lance", band: PB, edge: false, bend: .06 });
    s += K.petal(fc, 168, 13 * fk, 2.1 * fk, PC, { shape: "lance", edge: false }) + K.petal(fc, 12, 13 * fk, 2.1 * fk, PC, { shape: "lance", edge: false });
    const lp = [fc[0], fc[1] + 3 * fk];
    const tail = (sd) => { const b = [lp[0] + sd * 3.6 * fk, lp[1] + 11 * fk], q = (x, y) => [b[0] + sd * x * fk, b[1] + y * fk];
      return K.stem([b, q(3, 10), q(8, 20), q(11, 32), q(10, 44), q(12.5, 54), q(18, 60)], 2.9 * fk, .45 * fk, PC, { band: PB, ow: K.FW * .6 }); };
    s += tail(-1) + tail(1);
    s += K.petal(lp, 90, 14 * fk, 7.4 * fk, PC, { shape: "obovate", band: PB, bandK: .6 });
    s += K.L(`M${K.n(lp[0])},${K.n(lp[1] + 2 * fk)} V${K.n(lp[1] + 10 * fk)}`, "#d9cfa8", .9 * K.m, .9) + ell(K, fc[0], fc[1] + 1, 2.2 * fk, 2 * fk, "#c9d08a", .6);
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
    // (redrawn 2026-12-30, batch 4) an air plant, so no basket: perched on a mossy fallen log on the forest floor, its
    // silvery roots gripping the bark, a row of plump ridged pseudobulbs (each with its pair of strap leaves), and the
    // star: one long branching spray arching up and over, with side branches, carrying a whole crowd of golden dancers
    const by = 216, Gd = PL.bed(K, 107, 218, 102, 9, { litter: [[16, 213, -20], [198, 214, 200, "#b99a5a"]] }), C = PK.G.lime;
    let s = Gd.back;
    // the log
    const ly = 186, log = K.sm([[14, by - 4], [12, ly + 14], [20, ly], [100, ly - 2], [160, ly], [170, ly + 10], [168, by - 4], [96, by - 2]]);
    let ins = K.F(`M0,${ly + 12} H214 V${by} H0Z`, "#6a4f37");
    if (!K.mini) ins += K.L(`M26,${ly + 10} Q90,${ly + 6} 160,${ly + 10} M30,${ly + 21} Q90,${ly + 17} 156,${ly + 23}`, "#5a4230", 1.2, .9);
    ins += K.F(K.sm([[18, ly + 6], [56, ly - 4], [100, ly - 6], [140, ly - 4], [166, ly + 6], [136, ly + 8], [100, ly + 5], [50, ly + 8]]), "#7d9a4c") + (K.mini ? "" : K.speckle(18, 166, ly - 6, ly + 8, 3.8, "#a9c270", .9, .9));
    s += K.F(log, "#7d6044") + K.clip(log, ins) + K.outline(log, K.FW * .9);
    s += `<ellipse cx="167" cy="${ly + 15}" rx="6.5" ry="13" fill="#c2a37a" stroke="${K.INK}" stroke-width="${K.n(K.FW * .7)}"/>` + (K.mini ? "" : `<ellipse cx="167" cy="${ly + 15}" rx="3.4" ry="7.4" fill="none" stroke="#a8875e" stroke-width="1"/>`);
    const base = ly - 2;
    // roots over the log
    const root = (pts) => K.stem(pts, 2.6, 2, "#c9c6b4", { ow: K.FW * .55, band: "#dedbcc" });
    s += root([[50, base], [40, ly + 4], [34, ly + 18]]) + root([[66, base], [72, ly + 6], [80, ly + 20]]) + root([[88, base], [100, ly + 4], [108, ly + 16]]);
    // the spray, behind the leaves: a long arching main stalk with side branches
    const main = [[76, base - 6], [84, 130], [100, 76], [128, 40], [164, 26], [192, 34], [204, 52]];
    s += K.stem(main, 2.6, 1.6, "#7f8a4e", { ow: K.FW * .55 });
    const SP = K.along(main, 60), side = [[.36, -1, 34], [.5, 1, 30], [.62, -1, 30], [.74, 1, 26]], spots = [];
    side.forEach(([u, sd, L]) => { const q = SP.at(u), a = q.ang + sd * 58, e = [q.p[0] + Math.cos(rad(a)) * L, q.p[1] + Math.sin(rad(a)) * L + 8];
      const pts = [q.p, K.lerp(q.p, e, .5).map((v, i) => v + (i ? -4 : 0)), e]; s += K.stem(pts, 1.6, 1.2, "#7f8a4e", { ow: K.FW * .45 });
      const R = K.along(pts, 20); (K.mini ? [.6, 1] : [.4, .7, 1]).forEach((t) => spots.push(R.at(t).p)); });
    (K.mini ? [.42, .56, .7, .84, .96] : [.4, .46, .54, .6, .66, .72, .78, .84, .9, .96]).forEach((u, i) => { const q = SP.at(u), sd = i % 2 ? 1 : -1; spots.push([q.p[0] + q.nm[0] * sd * 8, q.p[1] + q.nm[1] * sd * 8 + 5]); });
    // the pseudobulbs and leaves
    const bulb = (x, h, w) => { const y = base + 2, d = K.sm([[x - w * .5, y + 1], [x - w * .62, y - h * .4], [x - w * .3, y - h], [x + w * .3, y - h], [x + w * .62, y - h * .4], [x + w * .5, y + 1]]);
      return K.F(d, "#8fae58") + K.clip(d, K.F(`M${x - w},${y - h - 2} H${x} V${y + 2} H${x - w}Z`, "#a9c46e") + K.L(`M${x - w * .2},${y} Q${x - w * .26},${y - h * .5} ${x - w * .14},${y - h + 1} M${x + w * .2},${y} Q${x + w * .26},${y - h * .5} ${x + w * .14},${y - h + 1}`, "#6f8a3e", K.mini ? 1.2 : .9, .9)) + K.outline(d, K.FW * .8); };
    const lf = (b, a, L, ls) => { const t = [b[0] + Math.cos(rad(a)) * L, b[1] + Math.sin(rad(a)) * L + L * .14]; return K.leaf([b, K.lerp(b, t, .5), t], 7.4, C[0], { shape: "strap", light: C[1], lightSide: ls, vein: C[2], veins: 0, parallel: 2 }); };
    s += bulb(48, 22, 15) + bulb(96, 20, 14);
    s += lf([46, base - 20], -128, 52, 1) + lf([50, base - 20], -92, 48, -1) + lf([94, base - 18], -62, 50, -1) + lf([98, base - 18], -26, 44, 1);
    s += bulb(72, 28, 18) + lf([70, base - 26], -108, 58, 1) + lf([74, base - 26], -58, 54, -1);
    s += Gd.front(20, 3, 30) + Gd.front(20, 3, 186);
    // the dancers
    spots.forEach((c, i) => { s += K.stem([[c[0], c[1] - 6], c], 1, .9, "#7f8a4e", { ow: K.FW * .4 }) + dancer(K, c, (K.mini ? 15 : 12.5) * (1 - (i % 3) * .06)); });
    return s;
  });

  // ================================================================ 24. Darwin's orchid (comet orchid)
  // Angraecum sesquipedale (redrawn 2026-12-30): a tree-dwelling orchid, here perched on a mossy fallen log on the
  // forest floor. A short upright stem in a neat fan of two ranks of thick, leathery strap leaves (each notched at the
  // tip), fat silvery aerial roots clinging over the log, and big waxy ivory STAR flowers on short arching stalks, each
  // trailing its extraordinary long green spur straight down below it (as long as the plant is tall).
  function cometBloom(K, c, R, spur) {
    let s = K.stem([[c[0] + R * .05, c[1] + R * .12], [c[0] + R * .12, c[1] + spur * .4], [c[0] - R * .05, c[1] + spur * .75], [c[0] + R * .1, c[1] + spur]], R * .14, R * .08, "#a9c07a", { band: "#c2d494", ow: K.FW * .6 });
    s += K.ring(c[0], c[1], 6, R, R * .24, "#efe7cc", { tilt: .94, rot: -90, shape: "lance", band: "#f6f0dc", bandK: .7, bandW: .5, edgeHi: "#f8f3e4" });
    s += K.petal([c[0], c[1] - R * .05], 90, R * .9, R * .4, "#f3ecd4", { shape: "ovate", band: "#f8f3e2", bandK: .6, veins: 2, vein: "#d6caa2" });
    return s + ell(K, c[0], c[1] - R * .08, R * .11, R * .1, "#d8d09a", .6);
  }
  reg("darwinorchid", { name: "Darwin's orchid", zone: "under", size: "m",
    fact: "Its nectar sits at the bottom of a spur about 30 cm long. Darwin guessed a moth with a tongue that long must exist, and 40 years later one was found." }, [206, 244], (K) => {
    const X = 96, by = 236, Gd = bed(K, 103, by, 98, 10, { litter: [[18, 231, -20], [190, 232, 200, "#b99a5a"]] }), C = ["#4f7d52", "#6f9e6a", "#36603a"];
    let s = Gd.back;
    // the fallen log: lying across, its cut end showing rings, bark grooves and moss on top
    const log = K.sm([[20, by - 6], [18, 212], [26, 196], [100, 194], [176, 196], [186, 206], [184, by - 6], [100, by - 4]]);
    let ins = K.F(`M0,${by - 16} H210 V${by} H0Z`, "#6a4f37");
    if (!K.mini) ins += K.L(`M34,206 Q100,202 170,206 M40,218 Q100,214 166,220 M30,228 Q90,226 150,230`, "#5a4230", 1.2, .9);
    ins += K.F(K.sm([[24, 200], [60, 190], [100, 188], [150, 190], [182, 200], [150, 202], [100, 199], [50, 202]]), "#7d9a4c") + (K.mini ? "" : K.speckle(24, 182, 188, 202, 3.8, "#a9c270", .9, .9));
    s += K.F(log, "#7d6044") + K.clip(log, ins) + K.outline(log, K.FW * .9);
    s += `<ellipse cx="183" cy="${by - 20}" rx="7" ry="14" fill="#c2a37a" stroke="${K.INK}" stroke-width="${K.n(K.FW * .7)}"/>` + (K.mini ? "" : `<ellipse cx="183" cy="${by - 20}" rx="3.6" ry="8" fill="none" stroke="#a8875e" stroke-width="1"/>`);
    // the aerial roots: fat silvery-grey cords with green tips, gripping over the log
    const root = (pts) => K.stem(pts, 3.4, 2.6, "#c9c6b4", { ow: K.FW * .6, band: "#dedbcc" });
    s += root([[X - 2, 192], [80, 194], [66, 204], [60, 222]]) + root([[X + 2, 192], [114, 196], [128, 210], [130, 228]]) + root([[X, 190], [96, 202], [100, 222]]);
    // the stem, and the two ranks of leaves fanning out from it, lowest the longest
    s += K.stem([[X, 194], [X, 150], [X + 1, 112]], 5, 4.4, "#6f8a4a", { band: "#8aa462" });
    const lv = [[166, 54, -1], [14, 56, 1], [-174, 52, -1], [-6, 52, 1], [-156, 46, -1], [-24, 46, 1], [-140, 38, -1], [-40, 38, 1], [-118, 28, -1], [-62, 28, 1]];
    lv.forEach(([a, L, ls], i) => { const b = [X + (i % 2 ? 2 : -2), 188 - i * 8], t = [b[0] + Math.cos(rad(a)) * L, b[1] + Math.sin(rad(a)) * L - L * .1];
      s += K.leaf([b, K.lerp(b, t, .5).map((v, j) => v + (j ? -L * .12 : 0)), t], 8, C[0], { shape: "strap", light: C[1], lightSide: ls, vein: C[2], veins: 0, parallel: 1, tex: false }); });
    // the flower stalks arching out from between the leaves, a bud, and the stars with their long spurs
    s += K.stem([[X - 1, 164], [72, 140], [48, 108]], 2.2, 1.8, "#7f9a52", { ow: K.FW * .5 }) + K.stem([[X + 1, 150], [124, 124], [152, 90]], 2.2, 1.8, "#7f9a52", { ow: K.FW * .5 });
    s += K.stem([[X, 120], [104, 98], [110, 82]], 1.6, 1.4, "#7f9a52", { ow: K.FW * .5 }) + shape(K, [[110, 70], [115, 78], [114, 84], [110, 86], [106, 84], [105, 78]], "#e8e2c0");
    const fk = K.mini ? 1.25 : 1;
    s += cometBloom(K, [46, 104], 24 * fk, 84) + cometBloom(K, [154, 84], 25 * fk, 96);
    s += Gd.front(20, 3, 30) + Gd.front(18, 3, 176);
    return s;
  });

  // ================================================================ 25. Bat flower
  // Tacca chantrieri (redrawn 2026-12-30, batch 3): on the forest floor, a low clump of big broad glossy leaves on short
  // stalks, and rising out of it on its own dark stalk the flower head: two large plum bracts spread up and out like
  // wings (one bigger and higher: never a matched pair), a cluster of small nodding plum flowers between them, and the
  // whiskers: a long hanging curtain of fine dark threads in two loose sprays, so they read as part of the flower.
  reg("batflower", { name: "Bat flower", zone: "floor", size: "m",
    fact: "Its deep plum bracts can be 30 cm across, and its long whisker threads can trail down over half a metre." }, [204, 236], (K) => {
    const Gd = window.PLANTS.bed(K, 102, 232, 96, 14, { litter: [[22, 226, -20], [178, 227, 200, "#b99a5a"], [150, 224, 150, "#8a6a3a"]] }), by = 222, C = PK.G.deep, CL = PK.G.leaf;
    let s = Gd.back;
    const leaf = (x0, b, t, W, ls, tu, c = C) => K.stem([[x0, by], K.lerp([x0, by], b, .5).map((v, i) => v - (i ? 4 : 0)), b], 4, 3.2, "#5f8a52", { band: "#7aa266" })
      + K.leaf([b, K.lerp(b, t, .5).map((v, i) => v + (i ? -8 : 0)), t], W, c[0], { shape: "elliptic", light: c[1], lightSide: ls, vein: c[2], veins: 8, turn: tu, fleck: 6 });
    const fc = [100, 70], PLM = "#4f3048", PLL = "#6a4560", PV = "#3a2236", PD = "#3e2638";
    // the back leaves
    s += leaf(92, [62, 168], [12, 128], 19, 1, -.08) + leaf(112, [140, 166], [194, 126], 19, -1, .08);
    // the flower stalk, then the whiskers (behind the front leaves)
    s += K.stem([[102, by], [104, 160], [fc[0] + 1, fc[1] + 8]], 3.6, 3, "#5a4a52", { band: "#6e5a64", ow: K.FW * .7 });
    const nW = K.mini ? 8 : 18; let wd = "";
    for (let i = 0; i < nW; i++) { const t = i / (nW - 1), sd = i % 2 ? 1 : -1, x0 = fc[0] + sd * (3 + t * 4), L = 96 + ((i * 37) % 34) - t * 16, spread = sd * (10 + ((i * 13) % 11) + t * 30);
      const ex = x0 + spread, ey = fc[1] + 12 + L, wv = ((i * 7) % 5 - 2) * 2.4;
      wd += `M${K.n(x0)},${K.n(fc[1] + 12)} C${K.n(x0 + spread * .15 + wv)},${K.n(fc[1] + 12 + L * .35)} ${K.n(ex - spread * .3 - wv)},${K.n(fc[1] + 12 + L * .7)} ${K.n(ex)},${K.n(ey)} q${K.n(sd * 3.4)},${K.n(3.2)} ${K.n(sd * 4.4)},${K.n(-1)} `; }
    s += K.L(wd, "#3a2236", (K.mini ? 2.2 : 1.8) * K.m, 1) + K.L(wd, "#7a5470", .7 * K.m, .85);
    // the front leaves, low and wide, arching out over the litter
    s += leaf(96, [56, 200], [8, 196], 15, 1, -.1, CL) + leaf(108, [148, 202], [198, 194], 15, -1, .1, CL);
    // the bracts: wings spread up and out, the left bigger and higher, the right smaller and turned a little away
    s += K.leaf([[fc[0] + 2, fc[1] + 4], [fc[0] + 26, fc[1] - 14], [fc[0] + 64, fc[1] - 24]], 21, PD, { shape: "ovate", light: PLM, lightSide: 1, vein: PV, veins: 5, edgeHi: "#5e3c56", turn: -.2, map: (q) => [q[0], q[1] + (q[0] - fc[0]) * .1] });
    s += K.leaf([[fc[0] - 2, fc[1] + 4], [fc[0] - 30, fc[1] - 26], [fc[0] - 62, fc[1] - 54]], 30, PLM, { shape: "ovate", light: PLL, lightSide: -1, vein: PV, veins: 6, edgeHi: "#7a5470", turn: .12 });
    // two narrow bracts hanging under the cluster
    s += K.petal([fc[0] + 3, fc[1] + 6], 62, 22, 3.8, "#4a2e44", { shape: "lance", band: "#5e3a56", edge: false }) + K.petal([fc[0] - 3, fc[1] + 6], 116, 19, 3.4, "#4a2e44", { shape: "lance", band: "#5e3a56", edge: false });
    // the small nodding flowers, clustered, maroon with olive tips
    [[-7, 11, 5.4], [1, 15, 5.8], [8, 10, 5.2], [-1, 5, 5], [6, 3, 4.6], [-6, 2, 4.4]].forEach(([dx, dy, r]) => { const c = [fc[0] + dx, fc[1] + dy];
      s += K.stem([fc, c], 1.4, 1.2, "#5a4a52", { ow: K.FW * .45 }) + shape(K, [[c[0], c[1] - r], [c[0] + r * .8, c[1] - r * .2], [c[0] + r * .5, c[1] + r * .8], [c[0] - r * .5, c[1] + r * .8], [c[0] - r * .8, c[1] - r * .2]], "#4e2a3e", K.F(`M${K.n(c[0] - r)},${K.n(c[1] + r * .2)} H${K.n(c[0] + r)} V${K.n(c[1] + r)} H${K.n(c[0] - r)}Z`, "#7f8a4e"), K.FW * .7); });
    return s + Gd.front(26, 6, 102);
  });
})();
