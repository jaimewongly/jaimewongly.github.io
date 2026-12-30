/* The plant STYLE STUDY (2026-12-30): eight hard cases drawn in the house plant style (Storybook naturalist,
 * house/js/plant-kit.js), for the future museum Conservatory. Nothing live uses this file yet.
 * window.PLANT_STUDY = { list: [{ id, name }], box(id), draw(id, { mini, k, w, h }) -> an <svg> string (k: a fixed scale, px a unit; or fit w x h), inner(id, mini) }
 * Every plant draws in its own natural box (0..w, 0..h), standing on the box's bottom. mini = the 70 px miniature
 * (bolder strokes, fewer leaflets, veins and speckles: branch on K.mini). The playbook: docs/playbooks/plants.md. */
(function () {
  "use strict";
  const PK = window.PLANT_KIT;
  const ART = {}, LIST = [];
  const add = (id, name, box, art) => { ART[id] = { box, art }; LIST.push({ id, name }); };
  const rad = (a) => a * Math.PI / 180;

  // a drooping arc: from base, starting at ang0 degrees (-90 = straight up), L long, bending droop degrees towards
  // the ground over its length (gravity), in k steps
  function arc(base, ang0, L, droop, k = 6) {
    const pts = [base]; let a = ang0, p = base; const sg = Math.cos(rad(ang0)) >= 0 ? 1 : -1;
    for (let i = 0; i < k; i++) { a += sg * droop / k; p = [p[0] + Math.cos(rad(a)) * L / k, p[1] + Math.sin(rad(a)) * L / k]; pts.push(p); }
    return pts;
  }

  // ---------------------------------------------------------------- 1. Boston fern
  // Nephrolepis exaltata: a fountain of long arching fronds that cascade well below the rim, each one rib with many short
  // blunt leaflets in pairs (overlapping, under ONE outline per frond: a scalloped ribbon, never a hairy scribble); one
  // fiddlehead tucked low in the crown. A terracotta pot.
  add("bostonfern", "Boston fern", [250, 216], (K) => {
    // round 2, silhouette first: nine big arching fronds from one clear crown, each a feather ribbon with lobed edges
    // (K.frond2), the back ones a shade darker, two spilling over the rim and down the pot, one fiddlehead
    const P = K.pot(125, 120, 72, 58, "terracotta"), by = P.soilY, cx = 125;
    const fr = (bx, a, L, droop, back, ls, w = 8.4) => K.frond2(arc([cx + bx, by - 1], a, L, droop, 8), { w, n: Math.round(L / 7.2), depth: .5, lean: .6,
      col: back ? PK.G.fernBack[0] : PK.G.fern[0], light: back ? PK.G.fernBack[1] : PK.G.fern[1], vein: back ? PK.G.fernBack[2] : PK.G.fern[2], lightSide: ls });
    let s = P.soil;
    s += [[-5, -126, 112, 80, 1], [5, -54, 112, 80, -1], [-2, -102, 104, 54, 1], [2, -78, 104, 54, -1]].map(([bx, a, L, d, ls]) => fr(bx, a, L, d, 1, ls)).join("");
    s += K.fiddlehead([cx - 1, by], [cx - 2, by - 18], 5.4, PK.G.fern[1], { dir: 1, groove: PK.G.fern[2] });
    s += [[-6, -152, 104, 92, 1], [6, -28, 104, 92, -1], [-1, -114, 90, 66, -1], [1, -66, 90, 66, 1]].map(([bx, a, L, d, ls]) => fr(bx, a, L, d, 0, ls)).join("");
    s += P.front;
    // two fronds spilling over the front of the rim and cascading down beside the pot
    s += fr(-14, -172, 92, 104, 0, 1, 7.8) + fr(14, -8, 92, 104, 0, -1, 7.8);
    return s;
  });

  // ---------------------------------------------------------------- 2. Monstera
  // Monstera deliciosa: big glossy heart-shaped leaves of different sizes on thick stalks, uneven splits with rounded
  // ends cut in from the edge between the side veins, long holes beside the midrib; one young leaf not split yet.
  let MUID = 0;
  function monsteraLeaf(K, base, ang, Lf, W, f = {}) {
    const a = rad(ang), dir = [Math.cos(a), Math.sin(a)], nm = [-dir[1], dir[0]], sx = f.sx || 1;
    const W2 = (x, v) => [base[0] + dir[0] * v + nm[0] * x * sx, base[1] + dir[1] * v + nm[1] * x * sx];
    const ctl = [[0, 0], [.2, -.1], [.56, -.14], [.88, -.02], [1, .24], [.96, .5], [.78, .75], [.44, .93], [0, 1]];
    // slits: [where along the edge, depth towards the midrib, width]
    const edgeOf = (side, slits) => {
      const E = K.cr(ctl.map(([x, v]) => [x * W * side, v * Lf]), 14), N = E.length, out = [];
      const sl = slits.map(([s, dp, g]) => [Math.round(s * (N - 1)), dp, Math.round(g * (K.mini ? 1.5 : 1))]);
      for (let i = 0; i < N; i++) {
        const k = sl.findIndex(([j, , g]) => Math.abs(i - j) <= g);
        if (k < 0) { out.push(E[i]); continue; }
        const [j, dp, g] = sl[k]; if (i !== j - g) continue;
        const e0 = E[j - g], e1 = E[Math.min(N - 1, j + g)], ec = E[j], anchor = [0, Math.min(.9, Math.max(.06, ec[1] / Lf - .18)) * Lf];
        const i0 = K.lerp(e0, anchor, dp), i1 = K.lerp(e1, anchor, dp), tip = K.lerp(ec, anchor, dp + .06);
        out.push(e0, K.lerp(e0, i0, .5), i0, K.lerp(K.lerp(i0, i1, .5), tip, .7), i1, K.lerp(e1, i1, .5), e1);
      }
      return out;
    };
    const slR = f.slits ? f.slits[0] : [], slL = f.slits ? f.slits[1] : [];
    const R = edgeOf(1, slR), Lp = edgeOf(-1, slL);
    const loop = R.concat(Lp.slice(0, -1).reverse()).map(([x, v]) => W2(x, v));
    let d = K.sm(loop);
    // holes: long ovals beside the midrib (see-through: even-odd)
    let holes = "";
    if (!K.mini) (f.holes || []).forEach(([v, sd, k]) => {
      const c = [sd * W * .27, v * Lf], e1 = [sd * .78, .62], e2 = [-.62, sd * .78], A = W * .16 * (k || 1), B = W * .055, pts = [];
      for (let j = 0; j < 16; j++) { const t = j / 16 * Math.PI * 2; pts.push(W2(c[0] + e1[0] * Math.cos(t) * A + e2[0] * Math.sin(t) * B, c[1] + e1[1] * Math.cos(t) * A + e2[1] * Math.sin(t) * B)); }
      holes += K.sm(pts); });
    d += " " + holes;
    const ls = f.lightSide || 1, lightD = "M" + [[0, -.2 * Lf], [0, 1.05 * Lf], [-1.3 * W * ls, 1.05 * Lf], [-1.3 * W * ls, -.2 * Lf]].map(([x, v]) => K.pt(W2(x, v))).join(" L") + "Z";
    // veins: from the midrib out along the middle of each segment, and fine ones between (the woodblock texture)
    let veins = "", fine = "";
    [[1, slR], [-1, slL]].forEach(([sd, sl]) => { const ss = sl.map((q) => q[0]), segs = [.24].concat(ss.map((s, i) => (s + (ss[i + 1] || .92)) / 2));
      const E = K.cr(ctl.map(([x, v]) => [x * W * sd, v * Lf]), 14);
      const vein = (s, k) => { const e = E[Math.round(s * (E.length - 1))], an = [0, Math.max(.04, e[1] / Lf - .2) * Lf];
        return `M${K.pt(W2(an[0], an[1]))} Q${K.pt(W2(e[0] * .45, an[1] + (e[1] - an[1]) * .35))} ${K.pt(W2(e[0] * k, e[1] - (e[1] - an[1]) * .05))} `; };
      segs.forEach((s) => { veins += vein(s, .9); }); if (!K.mini) ss.forEach((s) => { fine += vein(s - .02, .3); }); });
    const mid = `M${K.pt(W2(0, 0))} Q${K.pt(W2(W * .03, Lf * .5))} ${K.pt(W2(0, Lf * .95))}`;
    let xs = loop.map((q) => q[0]), ys = loop.map((q) => q[1]);
    const fleck = K.mini ? "" : K.speckle(Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), 5.6, f.light, .65, .55);
    const inside = K.F(lightD, f.light) + fleck + K.L(fine, f.vein, .6, .45) + K.L(veins, f.vein, K.mini ? 1.2 : 1, .75) + K.L(mid, f.vein, K.mini ? 1.7 : 1.5, .95);
    const id = "mlh" + (++MUID);
    return `<path d="${d}" fill="${f.col}" fill-rule="evenodd"/><clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})">${inside}</g>` + K.outline(d, K.FW * .85);
  }
  add("monstera", "Monstera", [236, 224], (K) => {
    const P = K.pot(118, 166, 68, 54, "celadon"), by = P.soilY, Gd = PK.G.deep, Gl = PK.G.leaf;
    const stalk = (x0, end) => K.stem([[x0, by], [x0 + (end[0] - x0) * .22, by - (by - end[1]) * .55], end], 5.6, 4, "#6f9a58", { band: "#8cb46c" });
    const S = (m) => K.mini ? m.filter((_, i) => i % 2 === 0) : m;
    const leaves = [
      { b: [128, 80], a: -70, L: 70, W: 38, c: Gd, sx: .9, slits: [S([[.34, .6, 3], [.47, .7, 3], [.6, .55, 4], [.73, .66, 3], [.84, .48, 3]]), S([[.33, .66, 3], [.48, .52, 4], [.61, .68, 3], [.75, .58, 3]])], holes: [[.42, 1], [.55, -1, .8], [.66, 1, .7]] },
      { b: [78, 104], a: -200, L: 66, W: 36, c: Gl, sx: .8, lightSide: -1, slits: [S([[.38, .64, 3], [.52, .54, 3], [.66, .66, 4], [.8, .5, 3]]), S([[.36, .58, 3], [.5, .68, 3], [.66, .5, 3], [.8, .6, 3]])], holes: [[.48, -1, .8]] },
      { b: [160, 110], a: 22, L: 58, W: 32, c: Gl, sx: .78, slits: [S([[.4, .56, 3], [.56, .66, 3], [.72, .5, 3]]), S([[.42, .62, 3], [.6, .52, 3], [.76, .6, 3]])], holes: [[.5, 1, .8]] },
    ];
    let s = P.soil;
    leaves.forEach((l, i) => { s += stalk(112 + i * 4, l.b); });
    // a young leaf, just unfurled: small, heart-shaped, not split yet
    s += K.stem([[120, by], [114, by - 30], [104, by - 52]], 4.4, 3.4, "#7fa85e", { band: "#9cc276" });
    s += monsteraLeaf(K, [104, by - 52], -122, 34, 18, { col: "#79a95e", light: "#9cc77c", vein: "#567f44", sx: .9 });
    leaves.forEach((l) => { s += monsteraLeaf(K, l.b, l.a, l.L, l.W, { col: l.c[0], light: l.c[1], vein: l.c[2], sx: l.sx, lightSide: l.lightSide, slits: l.slits, holes: l.holes }); });
    return s + P.front;
  });

  // ---------------------------------------------------------------- 3. Moth orchid
  // Phalaenopsis: broad, thick, glossy leaves low over a woven basket of bark, a silvery aerial root, and one spike from
  // the leaf base tied to a bamboo stake, arching out: each flower on its own short stalk off the spike, buds at the tip.
  // Flat-faced flowers: a top sepal and two lower sepals, two broad petals, a small three-lobed lip with a yellow crest.
  // Cream petals with flat rosy veins (not pink all over), a magenta lip.
  function orchidBloom(K, c, R, f = {}) {
    const PET = "#c99ad6", BAND = "#ddbde6", VEIN = "#8c5aa6", LIP = "#844076", SIDE = "#e0b3e2", CREST = "#f2c94c";
    const pv = { band: BAND, bandK: .62, bandW: .6, veins: 3, vein: VEIN };
    let s = "";
    s += K.petal(c, 60, R * .98, R * .27, PET, Object.assign({ shape: "lance" }, pv)) + K.petal(c, 120, R * .98, R * .27, PET, Object.assign({ shape: "lance" }, pv));
    s += K.petal(c, -90, R * 1.02, R * .29, PET, Object.assign({ shape: "elliptic" }, pv));
    s += K.petal(c, -10, R * 1.06, R * .5, PET, Object.assign({ shape: "elliptic", bend: -.05 }, pv)) + K.petal(c, 190, R * 1.06, R * .5, PET, Object.assign({ shape: "elliptic", bend: .05 }, pv));
    const lc = [c[0], c[1] + R * .14];
    s += K.petal(lc, 34, R * .38, R * .16, SIDE, { shape: "round", band: "#eccdea" }) + K.petal(lc, 146, R * .38, R * .16, SIDE, { shape: "round", band: "#eccdea" });
    const tip = [c[0], c[1] + R * .76];
    s += K.petal(lc, 90, R * .64, R * .22, LIP, { shape: "obovate", band: "#a35a90", bandK: .5 });
    s += `<ellipse cx="${K.n(c[0])}" cy="${K.n(c[1] + R * .2)}" rx="${K.n(R * .08)}" ry="${K.n(R * .06)}" fill="${CREST}" stroke="${K.INK}" stroke-width="${K.n(.8 * K.m)}"/>`;
    s += `<ellipse cx="${K.n(c[0])}" cy="${K.n(c[1] - R * .03)}" rx="${K.n(R * .1)}" ry="${K.n(R * .15)}" fill="#f1e2ee" stroke="${K.INK}" stroke-width="${K.n(.8 * K.m)}"/>`;
    return s;
  }
  add("orchid", "Moth orchid", [196, 224], (K) => {
    const P = K.pot(82, 176, 62, 44, "basket", { soil: "#6e4a30" }), by = P.soilY, Gd = PK.G.deep;
    let s = P.soil;
    if (!K.mini) s += [[64, by - .6], [74, by + .6], [92, by - .8], [100, by + .4]].map(([x, y]) => `<rect x="${x - 2.4}" y="${y - 1.1}" width="4.8" height="2.2" rx=".8" fill="#9a6a42"/>`).join("");
    // the bamboo stake, the spike tied to it, arching out
    s += K.stem([[80, by], [80.3, 140], [80.8, 104]], 3.2, 2.8, "#cfae72", { ow: K.FW * .7 }) + (K.mini ? "" : K.L("M78.8,150 H82.4", "#a8823a", 1.2, .9));
    const spike = [[86, by], [85, 136], [85.6, 104], [92, 76], [108, 56], [130, 47], [151, 50], [166, 61]];
    s += K.stem(spike, 2.8, 1.7, "#77804c");
    if (!K.mini) s += `<rect x="78.6" y="118" width="10" height="3.6" rx="1.2" fill="#a8823a" stroke="${K.INK}" stroke-width=".9"/>`;
    // silvery aerial roots reaching up out of the bark (behind the leaves), green tips
    const root = (pts) => K.stem(pts, 4, 3.2, "#c2cdb0", { band: "#dde4cf" }) + K.C(pts[pts.length - 1][0], pts[pts.length - 1][1], 1.7 * (K.mini ? 1.3 : 1), "#86ad5c");
    s += root([[72, by - 2], [64, by - 14], [56, by - 22], [50, by - 24]]) + root([[94, by - 2], [104, by - 16], [114, by - 32]]);
    // the leaves over the bark: thick, parallel-veined
    const lf = (rib, W, t, ls) => K.leaf(rib, W, Gd[0], { shape: "elliptic", light: Gd[1], lightSide: ls, vein: Gd[2], veins: 0, parallel: 3, turn: t, fleck: 6 });
    s += lf([[84, by - 1], [98, by - 18], [114, by - 26]], 10, .1, 1);
    s += lf([[80, by], [58, by - 10], [30, by - 4]], 14, -.15, -1) + lf([[84, by], [110, by - 10], [138, by - 3]], 14.5, .15, 1);
    s += P.front;
    // flowers, each on a short stalk off the spike (the biggest lowest), buds at the tip
    const bloom = (from, c, r) => K.stem([from, K.lerp(from, c, .5).map((v, i) => v + (i ? -1.5 : 0)), c], 1.8, 1.4, "#77804c") + orchidBloom(K, c, r);
    const bud = (from, x, y, r) => K.stem([from, [x, y]], 1.5, 1.2, "#77804c") + `<ellipse cx="${K.n(x)}" cy="${K.n(y)}" rx="${K.n(r)}" ry="${K.n(r * 1.18)}" fill="#e8ecc4" stroke="${K.INK}" stroke-width="${K.n(K.FW * .8)}"/>` + K.L(`M${K.n(x - r * .45)},${K.n(y - r * .2)} Q${K.n(x)},${K.n(y + r * .5)} ${K.n(x + r * .45)},${K.n(y - r * .2)}`, "#b9c28a", 1, .9);
    s += bud([164, 59], 169, 70, 3.8) + bud([154, 52], 157, 64, 5);
    s += bloom([132, 47], [134, 62], 21) + bloom([102, 62], [104, 82], 22.5) + bloom([86.2, 104], [90, 120], 23);
    return s;
  });

  // ---------------------------------------------------------------- 4. Pitcher plant
  // Nepenthes: broad leaves arching out, each midrib running on into a tendril that holds up a long speckled pitcher with
  // a ridged red rim (the peristome) round a dark mouth, and an upright lid. A cream glazed pot.
  add("pitcher", "Pitcher plant", [226, 214], (K) => {
    // (redrawn 2026-12-30, batch 7) out of its pot and onto a cushion of wet moss, the way Nepenthes grows: a low
    // rosette of glossy strap leaves whose midribs run on into tendrils carrying the round-bellied LOWER pitchers that
    // sit on the moss (two fringed wings down their fronts, one blushed red), and a young climbing stem with the slim
    // funnel-shaped UPPER pitchers, each hanging from the curl of its tendril. Every pitcher: a ribbed red rim (the
    // peristome) round a dark mouth, the lid held up over it, speckled walls.
    const PLs = window.PLANTS, Gd = PLs.bed(K, 113, 210, 106, 13, PLs.bed.MOSS), Gl = PK.G.leaf, n = K.n;
    const tab = (T) => (v) => { for (let i = 1; i < T.length; i++) if (v <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i]; return x + (y - x) * (v - a) / (b - a); } return T[T.length - 1][1]; };
    const LOW = tab([[0, .64], [.12, .54], [.32, .58], [.52, .84], [.72, 1], [.86, .92], [.96, .58], [1, .1]]), UP = tab([[0, .86], [.1, .72], [.32, .58], [.62, .5], [.82, .42], [.94, .28], [1, .06]]);
    const jug = (cx, bot, H, W, f = {}) => {
      const prof = f.low ? LOW : UP, top = bot - H, A = [], B = [], k = K.mini ? 12 : 20;
      for (let i = 0; i <= k; i++) { const v = i / k, w = W * prof(v), y = top + v * H; A.push([cx - w, y]); B.push([cx + w, y]); }
      const d = K.sm(A.concat(B.slice().reverse())), c = f.col || (f.low ? ["#9fbd56", "#bcd47c", "#a8433a"] : ["#c2cd72", "#d6df98", "#b8663e"]);
      const rx = W * prof(0) * 1.06, ry = rx * .3, sd = f.lid || 1;
      // the lid first (it stands up behind the mouth, hinged at the back of the rim)
      let s = K.petal([cx + sd * rx * .35, top - ry * .2], -90 + sd * 46, H * (f.low ? .24 : .28), rx * .62, f.lidCol || c[0], { shape: "ovate", edge: false, ow: K.FW * .8,
        inside: K.mini ? "" : K.speckle(cx - rx * 2, cx + rx * 2, top - H * .5, top, 3.4, c[2], .6, .6) });
      let inside = K.F(`M${n(cx)},${n(top - 2)} H${n(cx - W * 1.4)} V${n(bot + 2)} H${n(cx)}Z`, c[1]);
      // the speckles: irregular blotches, thicker low down
      const hsh = (i) => { const x = Math.sin(i * 78.233 + cx * 1.7) * 43758.5; return x - Math.floor(x); }, nb = K.mini ? 7 : 22;
      for (let i = 0; i < nb; i++) { const v = .14 + .82 * Math.sqrt(hsh(i)), w = W * prof(v), x = cx + (hsh(i + 50) * 2 - 1) * w * .9, y = top + v * H, r = (K.mini ? 1.6 : 1.1) + hsh(i + 90) * (K.mini ? 1 : 1.3);
        inside += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.3)}" ry="${n(r)}" fill="${c[2]}" opacity=".8"/>`; }
      if (f.low) { // the two wings: raised ridges down the front, with a soft fringe
        let wg = "", fr = ""; for (const s2 of [-1, 1]) { const pts = []; for (let i = 0; i <= 10; i++) { const v = .14 + .66 * i / 10; pts.push([cx + s2 * W * prof(v) * .32, top + v * H]); }
          wg += K.sm(pts, false) + " "; if (!K.mini) pts.slice(1, -1).forEach((q, i) => { if (i % 2) return; fr += `M${K.pt(q)} l${n(s2 * 2.4)},${n(-1)} `; }); }
        inside += K.L(wg, "#6f8a3a", K.mini ? 1.4 : 1.1, .9) + K.L(fr, "#6f8a3a", .8, .8); }
      inside += K.L(`M${n(cx - W * .62)},${n(top + H * .2)} Q${n(cx - W * .7)},${n(top + H * .6)} ${n(cx - W * .5)},${n(top + H * .92)}`, K.mix(c[1], "#fffdf8", .3), K.mini ? 1.2 : .9, .7);
      s += K.F(d, c[0]) + K.clip(d, inside) + K.outline(d, K.FW);
      // the peristome: a red ribbed ring round the dark mouth
      const cy = top + ry * .2;
      s += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f.rim || "#c2463f"}" stroke="${K.INK}" stroke-width="${n(K.FW * .9)}"/>`;
      let rd = ""; const nr = K.mini ? 8 : 20; for (let i = 0; i < nr; i++) { const a = Math.PI * 2 * i / nr; rd += `M${n(cx + Math.cos(a) * rx * .7)},${n(cy + Math.sin(a) * ry * .62)} L${n(cx + Math.cos(a) * rx * .97)},${n(cy + Math.sin(a) * ry * .95)} `; }
      return s + K.L(rd, "#8e2f2f", K.mini ? 1.2 : .8, .85) + `<ellipse cx="${n(cx)}" cy="${n(cy + ry * .08)}" rx="${n(rx * .62)}" ry="${n(ry * .5)}" fill="#3e2a20"/>`;
    };
    const lf = (rib, W, ls) => K.leaf(rib, W, Gl[0], { shape: "lance", light: Gl[1], lightSide: ls, vein: Gl[2], veins: 5, slant: .2 });
    const tendril = (pts) => K.stem(pts, 2.2, 1.5, "#7f9f4c");
    // a little coil at the end of a tendril that has not made a pitcher yet
    const coil = (p, dir) => { let d = `M${K.pt(p)}`; for (let i = 1; i <= 14; i++) { const t = i / 14, a = t * Math.PI * 2.6 * dir, r = 4.2 * (1 - t * .6); d += ` L${n(p[0] + Math.sin(a) * r * dir)},${n(p[1] + 4.2 - Math.cos(a) * r)}`; } return K.L(d, K.INK, 2.6 * K.m, 1) + K.L(d, "#7f9f4c", 1.3 * K.m, 1); };
    let s = Gd.back;
    // the climbing stem and its leaves, tendrils and upper pitchers (behind the rosette)
    s += K.stem([[108, 198], [100, 160], [110, 118], [128, 80], [142, 44]], 4.2, 2.4, "#7f9f4c", { band: "#9cba66" });
    s += tendril([[64, 106], [64, 124], [62, 146], [54, 158], [46, 156]]) + tendril([[172, 74], [176, 92], [178, 116], [184, 126], [186, 122]]);
    s += lf([[110, 118], [88, 108], [66, 106]], 8.5, 1) + lf([[128, 80], [150, 72], [170, 74]], 8.5, -1) + lf([[101, 158], [122, 150], [140, 152]], 7.5, -1) + lf([[140, 50], [126, 34], [118, 22]], 6, 1);
    s += coil([141, 152], 1) + coil([117, 21], -1);
    s += jug(46, 156, 40, 11, { lid: -1 }) + jug(186, 124, 36, 10);
    // the rosette: tendrils first (they run on from the leaf tips down to the bottoms of the lower pitchers)
    s += tendril([[56, 178], [44, 186], [36, 202], [34, 206]]) + tendril([[170, 182], [186, 190], [194, 204], [196, 206]]) + tendril([[136, 192], [142, 200], [144, 207]]);
    s += lf([[110, 199], [92, 176], [80, 150]], 10, 1) + lf([[114, 199], [134, 178], [150, 160]], 10, -1);
    s += lf([[108, 198], [84, 184], [58, 178]], 12, 1) + lf([[116, 198], [142, 186], [170, 184]], 12, -1) + lf([[114, 199], [124, 192], [136, 194]], 7, -1);
    s += jug(34, 207, 44, 15, { low: 1, lid: -1, col: ["#b8564a", "#cc705c", "#8a3030"], lidCol: "#a8a050", rim: "#9e3434" }) + jug(196, 207, 40, 13, { low: 1 }) + jug(146, 209, 22, 7.5, { low: 1 });
    // moss tucked round the lower pitchers' feet
    s += Gd.front(20, 4, 34) + Gd.front(18, 4, 196) + Gd.front(12, 3, 146) + Gd.front(26, 5, 112);
    return s;
  });

  // ---------------------------------------------------------------- 5. Venus flytrap
  // Dionaea: a low rosette of flat green leaf-stalks, each ending in a trap of two rounded lobes, rose-red inside,
  // fringed with fine green bristles (soft eyelashes, never teeth); the traps open to different angles, one shut.
  // In a shallow stone dish of moss.
  function trap(K, E, ang, Lt, open, f = {}) {
    const a = rad(ang), T = [Math.cos(a), Math.sin(a)], N = [-T[1], T[0]], up = f.up || (N[1] < 0 ? 1 : -1), op = f.op || 1;
    const W = (u, v) => [E[0] + T[0] * u + N[0] * v, E[1] + T[1] * u + N[1] * v];
    const lobe = (side, dep) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, u = Lt * t, v = side * dep * Math.sin(Math.PI * Math.pow(t, .85)) * (1 - .12 * t); pts.push(W(u, v)); } return pts; };
    const GR = "#86ad52", GL = "#a3c46c", RED = "#b4554f", REDD = "#8c3c3c", CIL = "#93b85c";
    const cilia = (pts) => { let d = ""; const nc = K.mini ? 5 : 8; for (let i = 1; i <= nc; i++) { const t = .1 + .8 * i / (nc + 1), j = Math.round(t * 16), p = pts[j], q = pts[Math.min(16, j + 1)], o = pts[Math.max(0, j - 1)];
        let nx = -(q[1] - o[1]), ny = q[0] - o[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const c = W(Lt * t, 0); if (nx * (p[0] - c[0]) + ny * (p[1] - c[1]) < 0) { nx = -nx; ny = -ny; }
        const len = (f.cl || 2.2) * (K.mini ? 1.25 : 1); d += `M${K.pt(p)} l${K.n((nx * .75 + T[0] * .6) * len)},${K.n((ny * .75 + T[1] * .6) * len)} `; }
      return K.L(d, GL, K.mini ? 1.2 : .8, 1); };
    const hinge = K.sm(lobe(1, 0), false);
    if (f.flat) {
      const A = lobe(1, Lt * .44), B = lobe(-1, Lt * .38), d = K.sm(A.concat(B.slice(1, -1).reverse()));
      // each half's rose centre on its own, a green band left along the middle, so it reads as two flat lobes
      const half = (P, sd) => K.sm(P.slice(2, 15).map((p, i) => K.lerp(W(Lt * (i + 2) / 16, sd * Lt * .07), p, .6)).concat([W(Lt * .84, sd * Lt * .07), W(Lt * .16, sd * Lt * .07)]));
      return cilia(A) + cilia(B) + K.F(d, GR) + K.clip(d, K.F(K.sm(A.concat([E])), GL) + K.F(half(A, 1), "#c46a60") + K.F(half(B, -1), "#b4554f")) + K.outline(d, K.FW) + K.L(hinge, "#5d8a3c", .9 * K.m, .8);
    }
    if (!open) {
      const A = lobe(1, Lt * .24), B = lobe(-1, Lt * .24), d = K.sm(A.concat(B.slice(1, -1).reverse()));
      return cilia(A) + cilia(B) + K.F(d, GR) + K.clip(d, K.F(K.sm(A.concat([E])), GL)) + K.outline(d, K.FW) + K.L(hinge, K.INK, 1.2 * K.m, .8);
    }
    const A = lobe(up, Lt * .66 * op), B = lobe(-up, Lt * .36 * (2 - op) * .8);
    const dA = K.sm(A.concat([E])), dB = K.sm(B.concat([E]));
    const face = (pts, k) => K.sm(pts.map((p, i) => K.lerp(W(Lt * i / 16, 0), p, k)).concat([E]));
    const hairs = K.mini ? "" : [.36, .5, .64].map((t, i) => { const p = W(Lt * t, up * Lt * op * (i === 1 ? .24 : .16)); return K.L(`M${K.pt(p)} l${K.n(-N[0] * up * 2)},${K.n(-N[1] * up * 2)}`, REDD, .9, .9); }).join("");
    const veins = K.mini ? "" : K.L([.25, .45, .65, .82].map((t) => `M${K.pt(W(Lt * t, 0))} L${K.pt(W(Lt * (t + .06), up * Lt * op * .4 * Math.sin(Math.PI * t)))}`).join(" "), REDD, .6, .45);
    let s = cilia(A) + K.F(dA, GR) + K.clip(dA, K.F(face(A, .76), RED) + veins + hairs) + K.outline(dA, K.FW);
    s += cilia(B) + K.F(dB, GR) + K.clip(dB, K.F(face(B, .55), GL)) + K.outline(dB, K.FW) + K.L(hinge, K.INK, 1.1 * K.m, .9);
    return s;
  }
  add("flytrap", "Venus flytrap", [204, 148], (K) => {
    const moss = K.mini ? "" : K.speckle(40, 164, 92, 108, 4.4, "#8fae5c", .9, .8);
    const S = K.pot(102, 108, 100, 28, "stone", { soil: "#6f8f4a", mound: 6, moundIn: moss }), by = S.soilY - 4;
    const pet = (end, W) => K.leaf([[102, by], K.lerp([102, by], end, .5), end], W * .82, "#7fa84e", { shape: "obovate", light: "#9cc26a", vein: "#5d8a3c", veins: 0, tex: false });
    const L = [
      { e: [86, 58], a: -110, Lt: 23, o: 1, op: .5, up: 1 }, { e: [118, 66], a: -66, Lt: 19, o: 0 },
      { e: [62, 84], a: -150, Lt: 24, o: 1, flat: 1 }, { e: [146, 70], a: -38, Lt: 27, o: 1, flat: 1 },
    ];
    // the miniature: taller leaf-stalks and bigger traps, so the rosette still reads at room size
    const g = K.mini ? [1.12, 1.3, 1.14] : [1, 1, 1], at = (e) => [102 + (e[0] - 102) * g[0], by + (e[1] - by) * g[1]];
    let s = S.soil;
    L.forEach((l) => { const e = at(l.e); s += pet(e, 5.4) + trap(K, e, l.a, l.Lt * g[2], l.o, { up: l.up, op: l.op, flat: l.flat }); });
    s += pet(at([46, 102]), 6) + trap(K, at([46, 102]), -172, 24 * g[2], 1, { op: .84 }) + pet(at([166, 96]), 6) + trap(K, at([166, 96]), -10, 28 * g[2], 1, { flat: 1 });
    return s + S.front;
  });

  // ---------------------------------------------------------------- 6. Giant Amazon water lily
  // Victoria amazonica: a huge round floating pad with an upturned rim (red-purple outside, a notch where the halves
  // meet), its top webbed with radiating ribs and rings, smaller pads behind, a round prickly bud on its stalk, and a big
  // many-petalled flower opening cream with a blush heart. Seen from a little above, in a stone pool.
  function pad(K, cx, cy, rx, ry, wall, f = {}) {
    const E = (k, dy = 0, kr = 1) => { const pts = []; for (let i = 0; i < 48; i++) { const t = Math.PI * 2 * i / 48; pts.push([cx + Math.cos(t) * rx * kr, cy + dy + Math.sin(t) * ry * kr]); } return pts; };
    const top = E(0, -wall), base = E(0, 0);
    const silD = K.sm(top.slice(24).concat([top[0]], base.slice(0, 25)));
    const frontD = K.sm(top.slice(0, 25).concat(base.slice(0, 25).reverse()));
    const floorD = K.sm(E(0, -wall * .45, .955));
    const GR = f.g || "#5b8f45", RIMIN = "#7fa857", RIMOUT = "#a5464f", RIBC = "#7aa95a";
    let ribs = ""; const nR = K.mini ? 8 : 28;
    for (let i = 0; i < nR; i++) { const t = Math.PI * 2 * i / nR; ribs += `M${K.n(cx)},${K.n(cy - wall * .45)} L${K.n(cx + Math.cos(t) * rx)},${K.n(cy - wall * .45 + Math.sin(t) * ry)} `; }
    const rings = (K.mini ? [.55] : [.3, .55, .78]).map((k) => `<ellipse cx="${K.n(cx)}" cy="${K.n(cy - wall * .45)}" rx="${K.n(rx * k)}" ry="${K.n(ry * k)}" fill="none" stroke="${RIBC}" stroke-width="${K.n(K.mini ? 1.3 : .9)}" opacity=".8"/>`).join("");
    const fleck = K.mini ? "" : K.speckle(cx - rx, cx + rx, cy - ry - wall, cy + ry, 5, "#6f9f52", .7, .6);
    let s = K.F(silD, RIMIN) + K.F(floorD, GR) + K.clip(floorD, fleck + (K.mini ? "" : `<g transform="translate(1.1,0)">${K.L(ribs, "#9cc47a", .7, .7)}</g>`) + K.L(ribs, "#467a35", K.mini ? 1.2 : 1, .8) + rings);
    let wr = ""; for (let i = 1; i < 24; i += (K.mini ? 2 : 1)) { const t = Math.PI * i / 24; wr += `M${K.n(cx + Math.cos(t) * rx)},${K.n(cy - wall + Math.sin(t) * ry)} L${K.n(cx + Math.cos(t) * rx)},${K.n(cy + Math.sin(t) * ry)} `; }
    s += K.F(frontD, RIMOUT) + K.clip(frontD, K.L(wr, "#c46068", K.mini ? 1.2 : 1, .8) + (f.band ? K.L(K.sm(E(0, -wall * .3).slice(0, 25), false), "#7a2c38", wall * .42, 1) : ""));
    if (f.notch) { const t = Math.PI * f.notch, p = [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; s += K.L(`M${K.n(p[0])},${K.n(p[1] - wall - .5)} L${K.n(p[0])},${K.n(p[1] + .3)}`, K.INK, 1.4 * K.m, 1); }
    s += K.outline(silD, K.FW) + K.L(K.sm(top.slice(0, 25), false), K.INK, K.FW * .8, 1);
    return s;
  }
  add("waterlily", "Giant water lily", [240, 168], (K) => {
    // round 2: seen from a low 3/4 view (no oval pool: that read as a dish), the big pad with its tall upturned red rim,
    // two pads behind, ripples on open water, the prickly bud and the flower RISING above the water on their stalks
    const W0 = "#6aa3ad", W1 = "#8fc2c4", W2 = "#4f8b97";
    let s = K.bare ? "" : `<ellipse cx="120" cy="165" rx="104" ry="2.6" fill="#5a3e2a" opacity=".14"/>`;
    // open water: a low, wide sheet with a soft wavy far edge, outlined thin
    const water = "M6,140 C14,128 40,122 70,121 C96,118 112,123 134,120 C160,117 196,121 222,128 C236,133 238,152 226,160 C196,166 150,166 120,166 C80,166 34,166 14,160 C4,156 2,146 6,140Z";
    if (!K.bare) s += K.F(water, W0) + K.clip(water, K.ribs(["M20,152 Q50,158 84,156", "M150,160 Q186,158 214,150", "M196,130 Q214,132 226,140", "M16,138 Q26,130 44,128"], W1, 1.6, .9) + K.ribs(["M30,160 Q60,164 96,162", "M132,163 Q170,164 206,158"], W2, 1.2, .6)) + K.outline(water, K.FW * .8);
    if (!K.mini) s += pad(K, 60, 128, 34, 8.6, 4.2, { g: "#55873f", notch: .62 });
    s += pad(K, 190, 126, 30, 7.4, 3.6, { notch: .4 });
    // the bud on its stout prickly stalk, standing up out of the water
    s += `<ellipse cx="30" cy="146" rx="8" ry="2" fill="${W1}"/>` + K.stem([[30, 146], [28.6, 128], [31.4, 112]], 3.6, 3.2, "#8a5552", { band: "#a8696a" });
    const bd = K.sm([[31.6, 88], [38, 97], [38.6, 106], [33.2, 112.6], [30.2, 112.6], [24.8, 106], [25.4, 97]]);
    s += K.F(bd, "#9b5452") + K.clip(bd, K.F("M31.6,86 H42 V116 H31.6Z", "#b7655f") + K.speckle(22, 42, 90, 112, 3.4, "#efc2b2", .7, .95)) + K.outline(bd, K.FW);
    s += K.mini ? pad(K, 104, 140, 82, 32, 16, { notch: .3, band: 1 }) : pad(K, 104, 142, 82, 25, 11.5, { notch: .3 });
    // the flower: on its stalk rising above the pad's rim, a cup of cream outer petals, a blush heart, gold stamens
    const fx = K.mini ? 196 : 204, fy = K.mini ? 124 : 140, fk = K.mini ? 1.9 : 1, fo = K.mini ? { ow: K.FW * 1.1 } : {};
    s += `<ellipse cx="204" cy="${fy + 7}" rx="30" ry="4.6" fill="${W1}"/><ellipse cx="214" cy="160" rx="10" ry="2.2" fill="${W1}"/>` + K.stem([[214, 160], [214, 154], [208, fy + 5]], 4.2, 3.6, "#8a5552", { band: "#a8696a" });
    s += K.ring(fx, fy, 13, 33 * fk, 8.2 * fk, K.mini ? "#efd9b4" : "#f3e2c4", Object.assign(fo, { tilt: .46, rot: -75, shape: "lance", band: "#f8edd8", veins: 2, vein: "#cfae8e" }));
    s += K.ring(fx, fy - 5.5 * fk, 10, 23 * fk, 6.4 * fk, "#f1d9c4", { tilt: .55, rot: -90, shape: "lance", band: "#f6e6d6", veins: 0 }) + K.ring(fx, fy - 7 * fk, 8, 14 * fk, 4.6 * fk, "#e6aeb2", { tilt: .58, rot: -80, shape: "lance", band: "#efc6c4" });
    s += K.ring(fx, fy - 9.5 * fk, 9, 8 * fk, 3.2 * fk, "#e9b44c", { tilt: .58, rot: -80, shape: "lance", band: "#f3cf72" });
    s += `<ellipse cx="${fx}" cy="${fy - 10 * fk}" rx="${4.4 * fk}" ry="${2.1 * fk}" fill="#f3cf72" stroke="${K.INK}" stroke-width="${K.n(.9 * K.m)}"/>`;
    return s;
  });

  // ---------------------------------------------------------------- 7. Bird-of-paradise
  // Strelitzia reginae: big blue-green paddle leaves in a two-sided fan on long stalks, each with a pale cream midrib, and
  // the flower on its own tall stalk, held out beside the leaves like a bird's head: a green beak-shaped spathe edged in
  // plum, orange sepals fanned up like a crest, and a blue arrow-shaped petal pointing forward.
  add("strelitzia", "Bird-of-paradise", [220, 236], (K) => {
    const P = K.pot(100, 182, 62, 52, "indigo"), by = P.soilY, C = ["#5c8d74", "#84b296", "#3f6c55"], MR = "#e3d8a0";
    const petiole = (x0, end) => K.stem([[x0, by], [x0 + (end[0] - x0) * .3, by - (by - end[1]) * .5], end], 5.6, 4.2, "#6f9a7c", { band: "#93bb9c" });
    const pad = (b, m, t, W, ls, tu) => K.leaf([b, m, t], W, C[0], { shape: "paddle", light: C[1], lightSide: ls, vein: C[2], veins: 7, slant: .05, reach: .95, rib: MR, rw: 1.9, turn: tu, tex: false, inside: (S) => K.mini ? "" : K.speckle(Math.min(b[0], t[0]) - W, Math.max(b[0], t[0]) + W, Math.min(b[1], t[1]), Math.max(b[1], t[1]), 6.4, C[1], .6, .5) });
    const Ls = [[[46, 120], [30, 96], [20, 58], 10.5, 1, -.12, 94], [[72, 92], [62, 56], [58, 12], 12, 1, -.1, 98], [[96, 70], [96, 38], [102, 2], 10.5, 1, -.28, 100],
      [[118, 94], [124, 62], [126, 22], 11, -1, .2, 102], [[142, 124], [166, 108], [192, 84], 10, -1, .15, 106]];
    // two more leaves behind (round 2: a fuller fan), drawn first
    const back = [[[60, 108], [40, 82], [36, 40], 10.5, 1, -.1, 96], [[110, 82], [112, 50], [114, 12], 10, -1, .14, 101]];
    let s = P.soil;
    // the flower stalk first (behind the near leaves), then the stalks and leaves
    s += K.stem([[106, by], [124, 140], [144, 104], [150, 78]], 4.4, 3.6, "#6f9a7c", { band: "#93bb9c" });
    back.forEach(([b, m, t, W, ls, tu, x0]) => { s += petiole(x0, b) + pad(b, m, t, W, ls, tu); });
    Ls.forEach(([b, , , , , , x0]) => { s += petiole(x0, b); });
    Ls.forEach(([b, m, t, W, ls, tu]) => { s += pad(b, m, t, W, ls, tu); });
    // the leaf bases gathered in a sheath where they leave the soil
    const sh = K.sm([[92, by + 2], [93, by - 14], [97, by - 24], [103, by - 24], [107, by - 14], [108, by + 2]]);
    s += K.F(sh, "#7fa486") + K.clip(sh, K.L(`M96,${by} Q98,${by - 12} 99,${by - 22} M104,${by} Q103,${by - 12} 102,${by - 21}`, "#5c8a6a", K.mini ? 1.3 : 1, .8)) + K.outline(sh, K.FW * .8);
    const B = [149, 78];
    const sep = { shape: "lance", band: "#f7b45c", bandW: .5, bandK: .7 };
    s += K.petal([162, 72], -58, 36, 5.2, "#ef8a33", sep) + K.petal([159, 72], -82, 40, 5.4, "#ef8a33", sep) + K.petal([156, 73], -104, 33, 5, "#ef8a33", sep);
    const sp = K.leafShape([B, [170, 76], [204, 64]], 8.6, {});
    s += K.F(sp.d, "#6f9258") + K.clip(sp.d, K.F(K.halfD(sp, 1), "#93566c") + K.L(K.midribD(sp, .95), "#c9a2a0", K.mini ? 1.5 : 1.2, .9)) + K.outline(sp.d, K.FW);
    s += K.petal([164, 72], -26, 30, 4.2, "#3f63b8", { shape: "lance", band: "#7593d8", bandW: .45, bandK: .7 });
    return s + P.front;
  });

  // ---------------------------------------------------------------- 8. Saguaro cactus
  // Carnegiea gigantea: a tall ribbed column with two slimmer arms that leave it two-thirds of the way up on long elbows
  // and bend up, soft woodblock rib bands, cream areoles in neat rows, and small cream flower cups on the tips. Standing
  // in a mound of desert sand with pebbles (the conservatory's dry bed).
  add("saguaro", "Saguaro cactus", [170, 236], (K) => {
    // (redrawn 2026-12-30, batch 7) an older saguaro in the dry house's sand: the tall pleated column has grown three
    // arms (a long one low on the left, a young one higher up, one on the right), each leaving on a short elbow and
    // turning up; deep carved pleats with light ridges, rows of woolly areoles each with a little star of spines, cream
    // flower cups on the crown and the arm tips; a few pebbles and a tuft of dry desert grass at its foot
    const BODY = "#6f9a5a", LT = "#86b06c", RD = "#527b45", AR = "#f1e4bf", n = K.n;
    const Gd = window.PLANTS.bed(K, 85, 234, 81, 14, { col: "#dcbc84", light: "#ead1a0", fleck: "#c4a06a" });
    let s = Gd.back;
    // the grass tuft behind (right of the foot)
    [[-60, 22], [-76, 26], [-96, 20], [-112, 16], [-48, 16]].forEach(([a, L], i) => { s += K.petal([136, 226], a, L, 2.2, i % 2 ? "#b8a65a" : "#a8964a", { shape: "lance", edge: false, ow: K.FW * .55 }); });
    const trunk = { pts: [[85, 228], [85, 130], [84.4, 40]], w: 28 }, armL = { pts: [[74, 156], [58, 158], [48, 146], [45, 120], [45, 86]], w: 14.5 },
      armL2 = { pts: [[75, 104], [66, 104], [61, 96], [60, 78]], w: 10.5 }, armR = { pts: [[96, 124], [112, 126], [121, 112], [123, 88], [123, 62]], w: 13.5 };
    const all = [trunk, armL, armL2, armR], parts = all.map((p) => [K.tubeD(p.pts, p.w, p.w * .96), BODY]);
    s += K.unite(parts, K.OW * .5);
    [1, 2, 3, 0].forEach((pi) => { const p = all[pi], R = K.along(p.pts, 60), nr = pi ? (K.mini ? 1 : 2) : (K.mini ? 2 : 3), d = parts[pi][0], u0 = pi ? .12 : .02;
      const sp = R.P, lit = sp.map((q, i) => { const a = R.at(i / R.N); return [q[0] - a.nm[0] * p.w * .9, q[1] - a.nm[1] * p.w * .9]; });
      let inside = K.F("M" + sp.concat(lit.reverse()).map(K.pt).join(" L") + "Z", LT, .85);
      const line = (k) => { const q = []; for (let j = 0; j <= 30; j++) { const u = u0 + (1 - u0) * j / 30, a = R.at(Math.min(1, u)); q.push([a.p[0] + a.nm[0] * k * p.w * .5, a.p[1] + a.nm[1] * k * p.w * .5]); }
        const e = R.at(1); q.push([e.p[0] + e.T[0] * p.w * .42 * Math.cos(k * 1.2) + e.nm[0] * k * p.w * .3, e.p[1] + e.T[1] * p.w * .42 * Math.cos(k * 1.2) + e.nm[1] * k * p.w * .3]); return q; };
      for (let i = -nr; i <= nr; i++) { const k = Math.sin(i / (nr + 1) * Math.PI / 2);
        if (!K.mini) inside += K.L(K.sm(line(k + .1), false), "#9cc282", 1 * (1 - Math.abs(k) * .3), .85);
        inside += K.L(K.sm(line(k), false), RD, (K.mini ? 1.5 : 1.3) * (1 - Math.abs(k) * .25), .9);
        if (i < nr) { const q = line(Math.sin((i + .5) / (nr + 1) * Math.PI / 2)), st = Math.max(2, Math.round(30 * (K.mini ? 26 : 15) / R.len));
          for (let j = 3 + (i & 1) * 2; j < 29; j += st) { inside += K.C(q[j][0], q[j][1], K.mini ? 1.3 : 1.1, AR, 1);
            if (!K.mini) inside += K.L(`M${n(q[j][0] - 2.2)},${n(q[j][1] - .8)} L${n(q[j][0] + 2.2)},${n(q[j][1] + .8)} M${n(q[j][0] - .8)},${n(q[j][1] - 2.2)} L${n(q[j][0] + .8)},${n(q[j][1] + 2.2)}`, "#e9dcb4", .55, .9); } } }
      s += K.clip(d, inside); });
    // the flowers: small cream CUPS seen from the side (a green ovary base, a flared cup with a scalloped rim, a yellow
    // heart), on the crown and the arm tips only: never round discs
    const cup = (x, y, k = 1, tl = 0) => { const r = tl * Math.PI / 180, R = (q) => [x + (q[0] * Math.cos(r) - q[1] * Math.sin(r)) * k, y + (q[0] * Math.sin(r) + q[1] * Math.cos(r)) * k];
      const base = K.sm([[-2.6, 0], [-3, -3], [-2.2, -6], [2.2, -6], [3, -3], [2.6, 0], [0, 1.4]].map(R));
      const cupD = K.sm([[-2.4, -5.6], [-4.6, -9], [-6.8, -12.6], [-4.8, -13.4], [-2.4, -12.4], [0, -13.8], [2.4, -12.4], [4.8, -13.4], [6.8, -12.6], [4.6, -9], [2.4, -5.6]].map(R));
      const mouth = K.sm([[-5.2, -12.6], [0, -14.6], [5.2, -12.6], [0, -11.4]].map(R));
      return K.F(cupD, "#f4e8cc") + K.clip(cupD, K.F(K.sm([[-1.6, -5.6], [-3.4, -9.4], [-2, -13], [2, -13], [3.4, -9.4], [1.6, -5.6]].map(R)), "#ebdcb8")
          + (K.mini ? "" : K.L(K.sm([[-1, -6.4], [-2.2, -11]].map(R), false) + " " + K.sm([[1, -6.4], [2.2, -11]].map(R), false), "#d9c49a", .7, .9))) + K.outline(cupD, K.FW * .7)
        + K.F(mouth, "#e8c04a") + K.outline(mouth, K.FW * .5)
        + K.F(base, "#7f9e4e") + K.clip(base, K.F(K.sm([[-2.6, 0], [-3, -3], [-2.2, -6], [0, -6], [0, 1]].map(R)), "#93b25e")) + K.outline(base, K.FW * .7); };
    const top = 42 - 14;
    s += cup(76.4, top + 5.4, 1.3, -36) + cup(92.6, top + 5.6, 1.3, 34) + cup(84.4, top + 1.4, 1.42, 0);
    s += cup(44, 86 - 12, 1.05, -20) + cup(124, 62 - 11, 1.05, 18);
    s += Gd.front(24, 5, 85);
    s += [[30, 230, 4.4], [140, 231, 3.8], [118, 226, 2.6], [52, 227, 2.4]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${K.n(r * .62)}" fill="#b9ab96" stroke="${K.INK}" stroke-width="${K.n(K.FW * .7)}"/>`).join("");
    return s;
  });

  // ---------------------------------------------------------------- the API
  window.PLANT_STUDY = {
    list: LIST,
    box: (id) => ART[id].box,
    art: (id) => ART[id].art,   // the drawing itself, art(K): the Conservatory's collection (house/js/plants-1.js) reuses it
    inner: (id, mini) => ART[id].art(PK.hand({ mini })),
    draw(id, o = {}) { const [w, h] = ART[id].box, k = o.k || Math.min((o.w || w) / w, (o.h || h) / h);
      return `<svg viewBox="0 0 ${w} ${h}" width="${Math.round(w * k)}" height="${Math.round(h * k)}" xmlns="http://www.w3.org/2000/svg">${ART[id].art(PK.hand({ mini: !!o.mini }))}</svg>`; },
  };
})();
