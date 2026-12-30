/* Conservatory plants, group 3: trees, palms and food plants (2026-12-30).
 * Drawn in the house plant style (house/js/plant-kit.js, docs/playbooks/plants.md), at the shared scale, each in its own
 * box standing on the box's bottom. Trees come as young trees in a pot or bed, sized to fit under the glass ("l").
 * Fruit is drawn ripe. Each plant: PLANTS.add(id, { name, fact, zone, size, rare?, group: 3, box: [w, h] }, (K) => <svg>).
 * The helpers below (leafAt, sprig, wood, fruit, palmFrond, fanLeaf) are new and live only in this file. */
(function () {
  "use strict";
  const PK = window.PLANT_KIT, G = PK.G, mix = PK.mix, TB = window.SEA_KIT.table;
  const rad = (a) => a * Math.PI / 180;
  function add(id, data, box, art) {
    window.PLANTS.add(id, Object.assign({ group: 3, box }, data),
      (K) => `<svg viewBox="0 0 ${box[0]} ${box[1]}" width="${box[0]}" height="${box[1]}" xmlns="http://www.w3.org/2000/svg">${art(K)}</svg>`);
  }
  // a drooping arc (as in plant-study.js): from base at ang0 degrees (-90 = up), L long, bending droop degrees down
  function arc(base, ang0, L, droop, k = 6) {
    const pts = [base]; let a = ang0, p = base; const sg = Math.cos(rad(ang0)) >= 0 ? 1 : -1;
    for (let i = 0; i < k; i++) { a += sg * droop / k; p = [p[0] + Math.cos(rad(a)) * L / k, p[1] + Math.sin(rad(a)) * L / k]; pts.push(p); }
    return pts;
  }
  const dirOf = (a) => [Math.cos(rad(a)), Math.sin(rad(a))];
  const go = (p, a, l) => [p[0] + Math.cos(rad(a)) * l, p[1] + Math.sin(rad(a)) * l];
  const off = (a, s, h) => [a.p[0] + a.nm[0] * s * h, a.p[1] + a.nm[1] * s * h];

  // ---------------------------------------------------------------- shared helpers (new, this file only)
  // one leaf from p pointing ang degrees, L long, W half wide; f.g sags the tip by L*g, f.bend curves it sideways,
  // f.o goes straight to K.leaf (shape, lightSide, veins...)
  function leafAt(K, p, ang, L, W, c, f = {}) {
    const d = dirOf(ang), nm = [-d[1], d[0]], g = f.g || 0, b = f.bend || 0;
    const mid = [p[0] + d[0] * L * .5 + nm[0] * b * L, p[1] + d[1] * L * .5 + nm[1] * b * L + g * L * .22];
    const tip = [p[0] + d[0] * L, p[1] + d[1] * L + g * L];
    // (fewer outline points and no fleck on the many small crown leaves keeps each drawing light to render)
    return K.leaf([p, mid, tip], W, c[0], Object.assign({ shape: "elliptic", light: c[1], vein: c[2], veins: L < 20 ? 3 : 5, tex: L >= 34, fleck: 4.6, N: K.mini ? 10 : L < 34 ? 14 : 20, edge: !(K.mini && L < 34) }, f.o || {}));
  }
  // a leafy sprig: a thin twig along an arc with leaves alternating up it and one at the tip. Returns the svg; the
  // twig's points are in f.out (for hanging fruit). f: n, ll (leaf length), lw, c (colours), la (leaf angle off the
  // twig), g (leaf sag), droop (twig), w (twig width), tc (twig colour), o (K.leaf options), back (darker)
  function sprig(K, base, ang, len, f = {}) {
    const pts = arc(base, ang, len, f.droop || 0, 4), R = K.along(pts, 30), n = f.n || 5, c = f.c || G.leaf;
    let s = K.stem(pts, f.w || 2.2, (f.w || 2.2) * .45, f.tc || "#7d6a48", { ow: K.FW * .6 });
    for (let i = 0; i < n; i++) { const u = .22 + .66 * i / Math.max(1, n - 1), a = R.at(u), sd = i % 2 ? 1 : -1, l = (f.ll || 16) * (1 - .18 * u);
      s += leafAt(K, a.p, a.ang + sd * (f.la || 48), l, (f.lw || 5.2) * (1 - .15 * u), c, { g: f.g != null ? f.g : .12, o: Object.assign({ lightSide: sd }, f.o || {}) }); }
    const e = R.at(1); s += leafAt(K, e.p, e.ang, (f.ll || 16) * .9, (f.lw || 5.2) * .85, f.tipc || c, { g: (f.g != null ? f.g : .12) * .6, o: f.o });
    if (f.out) f.out.push(...R.P);
    return s;
  }
  // trunks and branches as ONE joined body (K.unite), each limb [pts, w0, w1]: flat bark colour, a light band down the
  // upper-left side, and carved bark grooves (f.bark: "lines" short grooves, "rings" leaf scars across, "plates")
  const BARK = { brown: ["#8c6a4c", "#a8845f", "#664a35"], grey: ["#9a9384", "#b8b1a1", "#736d60"], green: ["#9aa184", "#b6bb9c", "#737a5f"],
    tan: ["#a8875e", "#c2a37a", "#7f6343"], red: ["#9a5a44", "#b6765c", "#73402f"] };
  function wood(K, limbs, c = BARK.brown, f = {}) {
    const parts = limbs.map(([pts, w0, w1, g]) => { const d = K.taperD(pts, w0, w1), R = K.along(pts, 40), m = R.at(.5), s = (m.nm[0] * -.8 + m.nm[1] * -.6) > 0 ? 1 : -1;
      const A = [], B = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = R.at(u), w = (w0 + (w1 - w0) * u) / 2; A.push(off(a, s, w * .12)); B.push(off(a, s, w * 1.8 + 2)); }
      let inside = K.F("M" + A.concat(B.reverse()).map(K.pt).join(" L") + "Z", c[1]);
      const bark = g || f.bark || "lines", hi = mix(c[1], "#fffdf8", .25), Ln = R.len;
      if (bark === "lines" || bark === "plates") { let dd = ""; const ng = Math.max(2, Math.round(Ln / (K.mini ? 22 : 11)));
        for (let j = 0; j < ng; j++) { const u = (j + .3) / ng, ks = bark === "plates" ? [-.5, .05, .52] : [-.42, .2], k = ks[j % ks.length] + ((j * 37) % 7 - 3) * .03;
          const u2 = Math.min(1, u + Math.min(.3, 12 / Ln)), w = (w0 + (w1 - w0) * u) / 2, a = R.at(u), b = R.at(u2), mid = R.at((u + u2) / 2);
          dd += `M${K.pt(off(a, 1, k * w))} Q${K.pt(off(mid, 1, (k + .1) * w))} ${K.pt(off(b, 1, k * w))} `; }
        inside += K.carve(dd, c[2], hi, [-.9, -.3], K.mini ? 1.1 : .9, .8); }
      if (bark === "rings") { let dd = ""; const ng = Math.max(2, Math.round(Ln / (K.mini ? 14 : f.ringStep || 7)));
        for (let j = 1; j < ng; j++) { const u = j / ng, a = R.at(u), w = (w0 + (w1 - w0) * u) / 2;
          dd += `M${K.pt(off(a, 1, w * 1.1))} Q${K.pt([a.p[0] + a.T[0] * -w * .35, a.p[1] + a.T[1] * -w * .35])} ${K.pt(off(a, -1, w * 1.1))} `; }
        inside += K.carve(dd, c[2], hi, [0, -1], K.mini ? 1.1 : .9, .8); }
      return [d, c[0], inside]; });
    return K.unite(parts, K.OW * .42);
  }
  // a fruit: an oval (rx, ry), turned ang degrees, f.shape(t) a radius factor (t = 0 at the bottom). Flat two tones: the
  // light crescent upper left, the inked light band inside the edge, f.marks (clipped inside), f.fleck
  function fruitPts(c, rx, ry, ang, shape, N = 32) {
    const pts = [], a = rad(ang || 0);
    for (let i = 0; i < N; i++) { const t = Math.PI * 2 * i / N, r = shape ? shape(t) : 1, x = Math.sin(t) * rx * r, y = Math.cos(t) * ry * r;
      pts.push([c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]); }
    return pts;
  }
  function fruit(K, c, rx, ry, ang, col, light, f = {}) {
    const pts = fruitPts(c, rx, ry, ang, f.shape), d = K.sm(pts), N = pts.length;
    let inside = `<g transform="translate(${K.n(rx * .26)},${K.n(ry * .17)})">${K.F(d, col)}</g>`;
    if (f.marks) inside += typeof f.marks === "function" ? f.marks(d, pts) : f.marks;
    if (!K.mini && Math.max(rx, ry) > 5) inside += K.insetLine(pts.slice(Math.round(N * .5), Math.round(N * .78)), c, .8, mix(light, "#fffdf8", .4), .9, .85);
    if (!K.mini && f.fleck) inside += K.speckle(c[0] - rx, c[0] + rx, c[1] - ry, c[1] + ry, f.fleckStep || 3.6, f.fleck, .5, .6);
    return K.F(d, light) + K.clip(d, inside) + K.outline(d, K.FW * (f.ow || .82));
  }
  // a short stalk from a to b (fruit stalks, flower stalks)
  const stalk = (K, a, b, w = 1.8, col = "#7a7a44") => K.stem([a, K.lerp(a, b, .5).map((v, i) => v + (i ? 0 : (b[0] - a[0]) * .1)), b], w, w * .8, col, { ow: K.FW * .6 });
  // a leafy crown, SILHOUETTE FIRST (the fern lesson for trees): one mass whose edge is cut into leaf tips, never a
  // circle blob. ctl: a rough closed outline of the crown. Inside: the light upper-left half, and a woodblock field of
  // carved leaves pointing outwards and down. c: [fill, light, vein]. f: h (leaf-tip size), step (spacing of tips),
  // lean, leafL (carved leaf length), tex (their spacing), slim (carved leaf width), dx/dy (light shift)
  const hash = (i) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
  function inPoly(p, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function canopy(K, ctl, c, f = {}) {
    const ring = K.cr(ctl, 12, true), loop = ring.concat([ring[0]]), h = (f.h || 8) * (K.mini ? 1.25 : 1), step = (f.step || 9) * (K.mini ? 1.5 : 1);
    const M = Math.max(8, Math.round(K.plen(loop) / step)), P = K.resample(loop, M), ctr = [ctl.reduce((a, q) => a + q[0], 0) / ctl.length, ctl.reduce((a, q) => a + q[1], 0) / ctl.length];
    const pts = [], lean = f.lean != null ? f.lean : .25, seed = f.seed || 1;
    for (let i = 0; i < M; i++) { const p = P[i], q = P[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, T = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
      let nO = [T[1], -T[0]]; if (nO[0] * (p[0] - ctr[0]) + nO[1] * (p[1] - ctr[1]) < 0) nO = [-nO[0], -nO[1]];
      const hh = h * (.75 + .5 * hash(i + seed * 17)), m = K.lerp(p, q, .5), gv = f.droop || .3;
      const dir = [nO[0] * (1 - gv) + 0, nO[1] * (1 - gv) + gv], dl = Math.hypot(...dir) || 1;
      const tip = [m[0] + dir[0] / dl * hh + T[0] * hh * lean, m[1] + dir[1] / dl * hh + T[1] * hh * lean];
      const sh1 = K.lerp(p, tip, .5).map((v, j) => v - T[j] * l * .16 + nO[j] * hh * .08), sh2 = K.lerp(q, tip, .5).map((v, j) => v + T[j] * l * .1 + nO[j] * hh * .08);
      pts.push([p[0] - nO[0] * hh * .12, p[1] - nO[1] * hh * .12], sh1, tip, sh2); }
    const d = K.sm(pts), xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let inside = `<g transform="translate(${K.n(f.dx != null ? f.dx : (x1 - x0) * .16)},${K.n(f.dy != null ? f.dy : (y1 - y0) * .2)})">${K.F(d, c[0])}</g>`;
    // the carved leaf field
    const st = (f.tex || 11) * (K.mini ? 1.7 : 1), LL = (f.leafL || h * 1.15) * (K.mini ? 1.3 : 1), sl = f.slim || .3; let dk = "", lt = "", fl = "";
    let row = 0;
    for (let y = y0 + st * .5; y < y1; y += st * .8, row++) for (let x = x0 + (row % 2 ? st * .5 : 0); x < x1; x += st) {
      const j = hash(x * 3.1 + y * 7.7 + seed), m = [x + (j - .5) * st * .5, y + (hash(x + y + seed) - .5) * st * .4];
      if (!inPoly(m, P)) continue;
      let a = Math.atan2(m[1] - ctr[1], m[0] - ctr[0]); a = Math.atan2(Math.sin(a) + .9, Math.cos(a)) + (j - .5) * .7;
      const T = [Math.cos(a), Math.sin(a)], N = [-T[1], T[0]], A = [m[0] - T[0] * LL / 2, m[1] - T[1] * LL / 2], B = [m[0] + T[0] * LL / 2, m[1] + T[1] * LL / 2];
      const s1 = [m[0] + N[0] * LL * sl, m[1] + N[1] * LL * sl], s2 = [m[0] - N[0] * LL * sl, m[1] - N[1] * LL * sl];
      const lf = `M${K.pt(A)} Q${K.pt(s1)} ${K.pt(B)} Q${K.pt(s2)} ${K.pt(A)}Z`;
      if (j < .45) fl += K.F(lf, c[1], .95); else if (j > .7) fl += K.F(lf, mix(c[0], c[2], .45), .8);
      if (!K.mini) { dk += `M${K.pt(A)} L${K.pt(K.lerp(A, B, .78))} `; if (j < .45) lt += `M${K.pt(K.lerp(A, s1, .5))} Q${K.pt(s1)} ${K.pt(K.lerp(B, s1, .4))} `; } }
    inside += fl + (K.mini ? "" : K.L(lt, mix(c[1], "#fffdf8", .3), .8, .75) + K.L(dk, c[2], .8, .75));
    return K.F(d, c[0]) + K.clip(d, inside + (f.inside || "")) + K.outline(d, K.FW * (f.ow || .85));
  }

  // a cluster of leaves fanning out from one twig end (spread a0..a1 degrees, -90 = up), each sagging under its own
  // weight, the outer ones drawn first so the middle ones sit on top. Crowns are built from these, with the branches
  // showing between them: never one blob
  function tuft(K, c, n, L, W, cols, f = {}) {
    const a0 = f.a0 != null ? f.a0 : -172, a1 = f.a1 != null ? f.a1 : -8, mid = (a0 + a1) / 2, list = [];
    for (let i = 0; i < n; i++) list.push([a0 + (a1 - a0) * i / (n - 1) + (hash(i + c[0]) - .5) * 14, .82 + .3 * hash(i * 3 + c[1])]);
    list.sort((p, q) => Math.abs(q[0] - mid) - Math.abs(p[0] - mid));
    return list.map(([a, k]) => leafAt(K, c, a, L * k, W * (.9 + .2 * k), cols, { g: (f.g || .35) * (1 - Math.abs(Math.sin(rad(a))) * .5),
      o: { shape: f.shape || "elliptic", lightSide: a < mid ? 1 : -1, veins: f.veins != null ? f.veins : 4, ow: f.ow || K.FW * .62 } })).join("");
  }

  // ================================================================ BATCH 1: food plants

  // ---------------------------------------------------------------- Cacao
  // Theobroma cacao: a small understory tree whose ribbed pods grow straight out of the trunk and main branches
  // (cauliflory), yellow, orange and maroon when ripe; big leaves hanging from the branches like a curtain, the new
  // flush limp and bronze; tiny cream flowers on the bark. Growing in the forest floor.
  add("cacao", { name: "Cacao tree", zone: "under", size: "l",
    fact: "Every chocolate bar starts as a seed in one of these pods. The pods grow straight out of the trunk, as if the tree forgot where fruit usually goes." },
  [220, 292], (K) => {
    // (redrawn 2026-12-30, batch 8) out of the stone planter and into the forest floor: a slim straight trunk that
    // ends in a JORQUETTE (cacao's whorl of fan branches, all leaving one point), long drip-tipped leaves hanging from
    // them like a curtain, a limp bronze new flush on top, six ribbed warty pods at every stage of ripening straight
    // out of the bark, cushions of tiny pink-cream flowers on the trunk, and on the ground a pod split open showing the
    // cream pulp round its beans
    const X = 110, by = 284, Gd = ground(K, X, 290, 100, 12, { litter: [[22, 285, -20, "#8a6a3a"], [196, 286, 200, "#a07a44"]] });
    const PODP = TB([[0, .42], [.08, .8], [.3, 1], [.62, .95], [.86, .6], [1, 0]]);
    const pod = (from, ang, L, W, col, light, rid) => { const b = go(from, ang, 3), dd = dirOf(ang);
      return stalk(K, from, b, 2.6, "#7c8446") + K.leaf([b, [b[0] + dd[0] * L * .5, b[1] + dd[1] * L * .5 + 1.5], [b[0] + dd[0] * L, b[1] + dd[1] * L + 3]], W, col,
        { shape: PODP, light, vein: rid, veins: 0, parallel: 2, vw: 1.3, rib: rid, rw: 1, tex: false, edgeHi: mix(col, "#fffdf8", .35),
          inside: (Sh) => K.mini ? "" : K.speckle(b[0] - L, b[0] + L, b[1] - L, b[1] + L, 5.4, mix(col, rid, .5), .6, .7) }); };
    const D = G.deep, B = G.fernBack, BR = ["#bf7658", "#d89a7c", "#8f4f3a"];
    const hang = (p, a, L, c, ls, g = .15) => leafAt(K, p, a, L, L * .24, c, { g, o: { lightSide: ls, veins: 6 } });
    let s = Gd.back;
    // the leaves behind the branches
    s += hang([40, 98], 122, 46, B, 1) + hang([66, 104], 102, 48, B, 1) + hang([154, 104], 78, 48, B, -1) + hang([180, 98], 58, 46, B, -1)
      + hang([88, 78], -150, 36, B, 1, .5) + hang([132, 78], -30, 36, B, -1, .5) + hang([34, 96], 150, 34, B, 1, .5) + hang([186, 96], 30, 34, B, -1, .5)
      + hang([70, 70], 110, 42, B, 1) + hang([150, 70], 70, 42, B, -1);
    // the trunk and its jorquette: five fan branches all leaving one point
    const J = [X - 1, 122];
    s += wood(K, [[[[X, by + 1], [X - 1.4, 230], [X, 170], J], 15, 11], [[J, [90, 108], [62, 98], [28, 94]], 8, 3], [[J, [130, 108], [158, 98], [192, 94]], 8, 3],
      [[J, [96, 98], [80, 82], [62, 70]], 7, 2.8], [[J, [124, 98], [140, 82], [158, 70]], 7, 2.8], [[J, [X + 1, 96], [X - 2, 62]], 6, 2.6]], ["#8f7559", "#a98f70", "#6a523c"]);
    // cushions of tiny pink-cream flowers on the bark (under the pods)
    if (!K.mini) [[116, 140], [103, 186], [117, 232], [104, 254], [116, 262], [102, 150]].forEach(([x, y]) => { [[0, 0], [-3.4, 2], [3, 2.4]].forEach(([dx, dy]) => { s += K.ring(x + dx, y + dy, 5, 2.8, 1.3, "#f4dcd0", { shape: "round", ow: K.FW * .42 }) + K.C(x + dx, y + dy, .8, "#c97a78"); }); });
    // pods on the trunk and the main branches: green (young), yellow, orange, maroon
    s += pod([103, 150], 114, 40, 13, "#e3a03a", "#efbf62", "#b57826") + pod([117, 178], 64, 38, 12.4, "#a9473a", "#c66852", "#7e3329")
      + pod([88, 108], 104, 30, 9.6, "#9fb04a", "#bccc6a", "#76842f") + pod([104, 206], 120, 32, 10.6, "#dc8735", "#eaa95a", "#ad6224")
      + pod([117, 228], 58, 30, 10, "#c4a43a", "#dcc25e", "#94782a") + pod([136, 106], 72, 24, 8, "#9fb04a", "#bccc6a", "#76842f");
    // the front leaves, hanging from the branches like a curtain, and the limp bronze new flush at the top
    s += hang([30, 94], 116, 44, D, 1) + hang([50, 98], 100, 50, D, -1, .05) + hang([74, 100], 86, 42, D, 1, .05)
      + hang([190, 94], 64, 44, D, -1) + hang([170, 98], 80, 50, D, 1, .05) + hang([146, 100], 94, 42, D, -1, .05)
      + hang([62, 70], 140, 40, D, 1) + hang([158, 70], 40, 40, D, -1);
    s += [[114, 40, 1], [72, 38, -1], [94, 30, 1], [132, 32, -1]].map(([a, L, ls]) => leafAt(K, [X - 2, 66], a, L, L * .2, BR, { g: .22, o: { shape: "lance", lightSide: ls, veins: 5 } })).join("");
    // on the ground: a ripe pod split open, the beans in their cream pulp
    const gp = [158, by - 1], half = (sd) => K.sm([[gp[0] - 20, gp[1] - 2], [gp[0] - 10, gp[1] + sd * 2], [gp[0] + 10, gp[1] + sd * 2], [gp[0] + 22, gp[1] - 4], [gp[0] + 10, gp[1] - 6 - (sd < 0 ? 0 : 4)], [gp[0] - 10, gp[1] - 6 - (sd < 0 ? 0 : 4)]]);
    s += K.F(half(1), "#c96a2e") + K.outline(half(1), K.FW * .6);
    const pulp = K.sm([[gp[0] - 16, gp[1] - 4], [gp[0] - 10, gp[1] - 11], [gp[0], gp[1] - 13], [gp[0] + 10, gp[1] - 12], [gp[0] + 18, gp[1] - 6], [gp[0], gp[1] - 3]]);
    s += K.F(pulp, "#f2e8d2") + K.clip(pulp, [[-9, -7], [-2, -9], [5, -9], [12, -7], [2, -5]].map(([dx, dy]) => `<ellipse cx="${gp[0] + dx}" cy="${gp[1] + dy}" rx="3" ry="2" fill="#8a4e4a" stroke="${K.INK}" stroke-width="${K.n(K.FW * .4)}"/>`).join("")) + K.outline(pulp, K.FW * .5);
    s += K.F(half(-1), "#e08a3a") + K.clip(half(-1), K.L(`M${gp[0] - 16},${gp[1] - 1} Q${gp[0]},${gp[1] + 1} ${gp[0] + 18},${gp[1] - 3}`, "#b8682a", 1, .9)) + K.outline(half(-1), K.FW * .6);
    return s + Gd.front(26, 5, X);
  });

  // ---------------------------------------------------------------- Coffee
  // Coffea arabica (redrawn 2026-12-30, batch 5): a young shrub growing from the forest floor. One upright stem with
  // level side branches in tiers (longest low down, so it makes a soft pyramid), each branch drooping a little at its
  // tip. Glossy dark leaves with wavy edges sit in OPPOSITE PAIRS along the branches. At the leaf joints, tight clusters
  // of coffee cherries hug the branch (ripe red, some orange and green), and up top a few clusters of small white starry
  // flowers. A couple of fallen red cherries on the ground.
  add("coffee", { name: "Coffee plant", zone: "under", size: "m",
    fact: "Coffee beans are the seeds of red cherries like these. Goats in Ethiopia are said to have found them first, and got very bouncy." },
  [210, 236], (K) => {
    const X = 105, by = 230, Gd = window.PLANTS.bed(K, X, by, 88, 12, { litter: [[30, 224, -20], [178, 225, 200, "#b99a5a"]] });
    const D = ["#3d6f48", "#5b9262", "#2b5238"], L = ["#4b8552", "#6ea76a", "#33633e"];
    const RED = ["#b8322c", "#d65a48"], ORG = ["#d9792f", "#eba05a"], GRN = ["#94ac48", "#b4c86a"], BARKC = "#8a7650", n = K.n;
    let s = Gd.back, top = "", fr = "";
    // fallen cherries on the ground
    s += fruit(K, [150, by - 6], 3.6, 3.2, 20, RED[0], RED[1], { ow: .7 }) + fruit(K, [158, by - 5], 3.4, 3, -10, "#8a2a2a", "#a8443c", { ow: .7 });
    // the upright stem
    s += K.stem([[X, by - 4], [X - 1, 170], [X + 1, 110], [X, 36]], 6.4, 2.2, BARKC, { band: "#a28c62", ow: K.FW * .7 });
    // a wavy-edged glossy leaf (the coffee leaf's edges ripple)
    const wavy = (u) => PK.PROF.elliptic(u) * (1 + .07 * Math.sin(u * 26));
    const lf = (p, ang, l, w, c, sd, g) => leafAt(K, p, ang, l, w, c, { g, bend: sd * .05, o: { shape: wavy, lightSide: sd, veins: 6, rw: 1.1 } });
    // a cherry cluster hugging the branch at a joint: fat round cherries, each with a dark dimple at its tip
    const cl = (p, cols) => { const o = [[-3.8, 2], [3.8, 2.2], [0, 5.4], [-6.4, 6.6], [6, 7.2], [-1.6, 10]];
      return cols.map((cc, i) => fruit(K, [p[0] + o[i][0], p[1] + o[i][1]], 4.6, 5, (i % 2 ? 10 : -10), cc[0], cc[1], { ow: .72 })
        + (K.mini ? "" : K.C(p[0] + o[i][0] + .5, p[1] + o[i][1] + 3.6, .9, "#5a2a24", .7))).join(""); };
    // small white star flowers in a tight knot at a joint (five slim petals each, a thin outline so they stay crisp)
    const flw = (p) => { let o = ""; [[-5, 0], [4, -2], [0, 4]].forEach(([dx, dy], i) => { const c = [p[0] + dx, p[1] + dy];
      o += K.ring(c[0], c[1], 5, 6.4 * (K.mini ? 1.25 : 1), 2.2, "#f3e8d4", { shape: "lance", tilt: .92, rot: -90 + i * 23, edge: false, ow: K.FW * .5 }) + K.C(c[0], c[1], 1.2, "#d9b85a"); }); return o; };
    // the tiers of branches: [side, y on stem, length, colours, cherries per joint, flowers?]
    const tiers = [[-1, 184, 76, L, [[RED, RED, ORG, RED, RED, GRN], [RED, RED, RED, ORG]]], [1, 176, 74, L, [[RED, RED, GRN, RED, RED], [RED, RED, ORG]]],
      [-1, 140, 60, L, [[RED, RED, RED, ORG, GRN], null], 1], [1, 132, 58, D, [[RED, RED, ORG, GRN], null], 1],
      [-1, 98, 42, D, [null, null], 1], [1, 90, 40, D, [[GRN, RED, GRN], null]], [-1, 62, 26, D, [null, null]], [1, 58, 24, D, [null, null]]];
    tiers.forEach(([sd, y, len, c, cs, fl], ti) => {
      const pts = arc([X + sd * 1.5, y], sd < 0 ? -174 : -6, len, 12 + len * .16, 5), R = K.along(pts, 24);
      s += K.stem(pts, 3.2, 1.3, BARKC, { ow: K.FW * .6 });
      (len > 30 ? [.34, .72] : [.5]).forEach((u, j) => { const a = R.at(u), l = (40 - ti * 2.2) * (1 - u * .12), w = l * .3;
        // the pair: one leaf sweeping up and out, one hanging down under the branch
        s += lf(a.p, a.ang - sd * 40, l, w, c, 1, .3) + lf(a.p, a.ang + sd * 50, l * .9, w, c, -1, .22);
        if (cs[j]) fr += cl([a.p[0], a.p[1] + 1], cs[j]);
        if (fl && j === 1 - (ti > 3 ? 1 : 0)) top += flw([a.p[0] + sd * 2, a.p[1] - 2]); });
      const e = R.at(1); s += lf(e.p, e.ang + sd * 8, 26 - ti * 1.2, 7.4, c, sd, .25); });
    // the leading shoot at the top: a young pair, lighter green
    s += lf([X, 40], -122, 20, 6, ["#6a9e5c", "#8cbc78", "#4a7a44"], 1, -.05) + lf([X, 40], -58, 20, 6, ["#6a9e5c", "#8cbc78", "#4a7a44"], -1, -.05);
    return s + fr + top + Gd.front(14, 4, X);
  });

  // ---------------------------------------------------------------- Banana
  // Musa: a soft trunk of wrapped leaf sheaths, huge paddle leaves with a pale midrib and fine side veins (a few
  // wind tears), and a bunch on an arching stalk: hands of ripe yellow bananas curving UP, the maroon bell below.
  add("banana", { name: "Banana plant", zone: "under", size: "l",
    fact: "A banana plant is not a tree at all but a giant herb, its trunk made of rolled-up leaves. Bananas grow pointing up at the sun." },
  [252, 314], (K) => {
    // (redrawn 2026-12-30, batch 6: out of the pot into the forest floor, with a young sucker (a pup) coming up beside
    // the mother plant, an old leaf hanging dry and brown down the trunk, and the front leaves torn into strips by
    // wind, which is how every real banana leaf ends up)
    const Gd = ground(K, 116, 312, 108, 12, { litter: [[26, 307, -16, "#a88a4e"], [214, 308, 200, "#9a8a50"]] }), by = 303, C = ["#5f9a4e", "#82b768", "#457a3c"], CB = ["#4f8645", "#6ea25b", "#3c6a37"], MR = "#dcd59c";
    const blade = (base, ang, Lb, droop, W, c, ls) => { const pts = arc(base, ang, Lb, droop, 6), R = K.along(pts, 40), q = [];
      for (let i = 0; i <= 6; i++) q.push(R.at(.14 + .86 * i / 6).p);
      let s = K.stem(pts.slice(0, 3), 4.4, 3.6, "#7ba25a", { band: "#98bd74" });
      const tears = K.mini ? "" : (S) => (W > 18.8 ? [.3, .42, .52, .66, .74, .8, .88] : [.42, .66, .8]).map((u, i) => { const a = S.R.at(u), sd = i % 2 ? 1 : -1, hw = sd > 0 ? S.hwA(u) : S.hwB(u);
        return K.L(`M${K.pt(off(a, sd, hw * 1.05))} L${K.pt(off(S.R.at(u - .015), sd, hw * .45))}`, K.INK, 1.3, 1); }).join("");
      return s + K.leaf(q, W, c[0], { shape: "oblong", light: c[1], lightSide: ls, vein: c[2], veins: 13, slant: .02, reach: .97, rib: MR, rw: 1.7, tex: false, inside: tears }); };
    let s = Gd.back;
    const top = [113, 112];
    // the pup: a little banana of its own, three young leaves on a short pseudostem
    const pup = [74, by - 46];
    s += blade(pup, -136, 48, 16, 8.6, CB, 1) + blade(pup, -70, 40, 14, 8.2, C, -1);
    s += K.stem([[76, by + 1], [75, by - 22], [74, pup[1]]], 10, 6.6, "#93a85a", { band: "#b0c47c" }) + blade(pup, -104, 42, 8, 8.4, C, 1);
    s += blade(top, -122, 128, 52, 20, CB, 1) + blade(top, -58, 128, 52, 20, CB, -1);
    // the soft trunk of wrapped leaf sheaths: overlapping sheath edges, brown blotches, a dry brown sheath at the foot
    const ps = K.taperD([[112, by + 1], [112, 210], [113, 150], [113, top[1] - 4]], 28, 18);
    let pin = K.F(`M80,${by} L101,${by} L106,${top[1] - 10} L80,${top[1] - 10}Z`, "#b0c47c");
    pin += K.carve(`M118,${by} Q121,200 117,${top[1] + 26} M105,${by - 6} Q103,186 108,${top[1] + 4} M122,${by - 46} Q124,170 120,${top[1] + 10} M110,${by - 70} Q112,160 113,${top[1] + 2}`, "#6f8a48", "#c0d08e", [-1, 0], K.mini ? 1.2 : 1, .85);
    if (!K.mini) pin += [[106, 196, 1.8], [118, 176, 1.4], [109, 152, 1.2], [119, 214, 1.5], [104, 130, 1.1]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 2.2}" fill="#7d6a3e" opacity=".7"/>`).join("");
    s += K.F(ps, "#93a85a") + K.clip(ps, pin) + K.outline(ps, K.FW);
    // an old leaf, dead and dry, hanging down the trunk from the crown
    s += K.leaf([[106, top[1] + 6], [94, 150], [90, 196], [94, 214]], 7.4, "#a8804e", { shape: "strap", light: "#c09a62", lightSide: 1, vein: "#7d5a34", veins: 0, parallel: 2, tex: false, rib: "#8a6a40" });
    // the bunch on its stalk (behind the front leaves), hands of bananas curving up, the bell at the end
    const st = [[118, 118], [146, 116], [166, 128], [174, 152], [174, 190], [171, 216]], R = K.along(st, 40);
    s += K.stem(st, 4.6, 3.4, "#7f8a4c", { band: "#9aa462" });
    const finger = (a, sd, l, back) => { const p = a, pts = [p, [p[0] + sd * l * .45, p[1] + 2], [p[0] + sd * l * .86, p[1] - l * .2], [p[0] + sd * l, p[1] - l * .62]];
      const d = K.taperD(pts, 5.8, 3), col = back ? "#e0b43c" : "#eec64a", lt = back ? "#eccb62" : "#f6dc7a";
      return K.F(d, col) + K.clip(d, K.L(K.sm(pts.map((q) => [q[0] - sd * .6, q[1] - 1.2]), false), lt, 2.2, .9) + K.L(K.sm(pts.map((q) => [q[0] + sd * .3, q[1] + 1.1]), false), "#c99a32", .8, .8)) + K.outline(d, K.FW * .7)
        + K.C(pts[3][0] + sd * .3, pts[3][1] - 1.1, 1.3 * (K.mini ? 1.2 : 1), "#6e5a2e"); };
    [[.34, 19], [.48, 18], [.62, 16], [.75, 14]].forEach(([u, l]) => { const a = R.at(u).p;
      s += finger(a, -1, l * .9, 1) + finger(a, 1, l * .9, 1);
      s += finger([a[0] - 2, a[1] + 2], -1, l, 0) + finger([a[0] + 2, a[1] + 2], 1, l, 0) + finger([a[0], a[1] + 3], -1, l * .55, 0) + finger([a[0], a[1] + 3], 1, l * .55, 0); });
    const bell = K.sm([[171, 212], [177, 218], [178.6, 230], [174.6, 242], [171, 247], [167.2, 242], [163.6, 230], [165, 218]]);
    s += K.F(bell, "#7d3a52") + K.clip(bell, K.F("M150,205 L171,205 L171,250 L150,250Z", "#98516a") + K.L("M165,224 Q171,231 177,224 M166.6,235 Q171,240 175.8,235", "#5f2a3e", K.mini ? 1.2 : 1, .85)) + K.outline(bell, K.FW * .85);
    // the front leaves
    s += blade(top, -98, 112, 22, 18.5, C, 1) + blade(top, -150, 118, 86, 19.5, C, 1) + blade(top, -28, 106, 74, 19, C, -1);
    return s + Gd.front(30, 5, 113);
  });

  // ---------------------------------------------------------------- Pineapple
  // Ananas comosus: a full rosette of long, stiff grey-green leaves, and nestled in the middle the golden fruit, its
  // skin a lattice of diamond eyes, topped by its own little crown of leaves. In a shallow terracotta bed.
    add("pineapple", { name: "Pineapple", zone: "floor", size: "s",
    fact: "One pineapple takes about two years to grow, and only one fruit grows on each plant. Twist off the crown and it can grow a whole new one." },
  [240, 210], (K) => {
    // (redrawn 2026-12-30, batch 7) out of the bowl and onto the forest floor, the way it grows in a field: a big
    // rosette of long, stiff, channelled leaves, grey-green with a silvery half and bronze-red edges, arching out all
    // round; in the middle the golden fruit on its stout stalk, a lattice of eyes (each fruitlet with its little bract),
    // still green at the foot; its own crown of short stiff leaves on top; a young sucker plant at the side
    const X = 120, Gd = ground(K, X, 206, 114, 12, { litter: [[18, 202, -20], [222, 203, 200, "#8a6a3a"], [64, 199, 160, "#b08a4e"]] }), by = 198;
    const C = ["#6c9474", "#90b596", "#4d7457"], CB = ["#5a8268", "#76a084", "#3f6450"], RB = "#a8665a";
    const lf = (x, a, L, c, W = 6.4, red = 0) => { const flat = Math.abs(Math.cos(rad(a))), pts = arc([X + x, by], a, L, 4 + flat * 24, 6);
      return K.leaf(pts, W, c[0], { shape: "lance", light: c[1], lightSide: Math.cos(rad(a)) < 0 ? 1 : -1, vein: c[2], veins: 0, parallel: 1, tex: false,
        inside: red && !K.mini ? (S) => K.L(K.sm(S.A, false), RB, 1.5, .55) + K.L(K.sm(S.B, false), RB, 1.5, .55) : "" }); };
    let s = Gd.back;
    // the young sucker at the side (behind the big rosette)
    [[-150, 26], [-120, 30], [-96, 28], [-70, 24], [-40, 20], [-170, 18]].forEach(([a, L], i) => { const flat = Math.abs(Math.cos(rad(a))), b = [38, by + 4];
      s += K.leaf(arc(b, a, L, 6 + flat * 30, 5), 4, (i % 2 ? CB : C)[0], { shape: "lance", light: (i % 2 ? CB : C)[1], lightSide: Math.cos(rad(a)) < 0 ? 1 : -1, vein: C[2], veins: 0, parallel: K.mini ? 0 : 1, tex: false }); });
    // the back of the rosette
    const back = [[-166, 90], [-14, 90], [-148, 100], [-32, 100], [-130, 104], [-50, 104], [-114, 100], [-66, 100], [-102, 92], [-78, 92], [-90, 86]];
    back.filter((_, i) => !K.mini || i % 3 !== 1).forEach(([a, L], i) => { s += lf(i % 2 ? 2.4 : -2.4, a, L, CB, 6.2, i % 3 === 0); });
    // the fruit on its stalk
    const cx = X, cy = 110, rx = 23, ry = 30;
    s += K.stem([[X, by], [X, 150], [X, cy + 24]], 8, 7, "#7f9a5e", { band: "#98b276" });
    const marks = () => { let d = "", e = "", b = ""; const st = K.mini ? 10 : 7.4;
      for (let k = -60; k <= 60; k += st) d += `M${cx - 38},${cy + k - 34} Q${cx},${cy + k + 3} ${cx + 38},${cy + k + 34} M${cx + 38},${cy + k - 34} Q${cx},${cy + k + 3} ${cx - 38},${cy + k + 34} `;
      const g = K.F(`M${cx - 30},${cy + ry * .42} Q${cx},${cy + ry * .3} ${cx + 30},${cy + ry * .42} V${cy + ry + 4} H${cx - 30}Z`, "#b9a548", .75);
      if (!K.mini) for (let r = -5; r <= 5; r++) for (let c = -4; c <= 4; c++) { const x = cx + c * 7.4 + (r % 2 ? 3.7 : 0), y = cy + r * 6.4; if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > .82) continue;
        e += `M${K.n(x - 1.8)},${K.n(y + 1.4)} L${K.n(x)},${K.n(y - .6)} L${K.n(x + 1.8)},${K.n(y + 1.4)} `; b += K.C(x, y - 1.8, .7, "#8a5a2a", .8); }
      return g + K.L(d, "#a26c28", K.mini ? 1.2 : 1, .9) + K.L(e, "#7d8f44", 1, .9) + b; };
    s += fruit(K, [cx, cy], rx, ry, 0, "#dca23a", "#ebc263", { shape: (t) => 1 - .06 * Math.cos(t), marks });
    // the small bracts round the foot of the fruit
    [[-150, 9], [-30, 9], [-118, 8], [-62, 8]].forEach(([a, L]) => { s += K.petal([cx + Math.cos(rad(a)) * 6, cy + ry - 4], a + 180 + (a < -90 ? 30 : -30), L, 3, "#8aa86a", { shape: "lance", edge: false, ow: K.FW * .6 }); });
    // the crown: short stiff leaves fanning up out of the top
    const cr = (a, L, c) => K.leaf(arc([cx, cy - ry + 3], a, L, 10, 3), 4.2, c[0], { shape: "lance", light: c[1], lightSide: Math.cos(rad(a)) < 0 ? 1 : -1, vein: c[2], veins: 0, parallel: 0, tex: false });
    [[-140, 22], [-40, 22], [-124, 30], [-56, 30], [-108, 36], [-72, 36], [-90, 40], [-156, 16], [-24, 16], [-98, 30], [-82, 30]].filter((_, i) => !K.mini || i < 9).forEach(([a, L], i) => { s += cr(a, L, i < 4 ? CB : C); });
    // the front leaves, arching out over the ground and hiding the stalk
    [[-166, 88], [-14, 88], [-152, 88], [-26, 90], [-136, 80], [-44, 80], [-120, 70], [-60, 70], [-106, 58], [-74, 58], [-97, 50], [-83, 50]].filter((_, i) => !K.mini || i % 4 !== 3).forEach(([a, L], i) => { s += lf(i % 2 ? 3.6 : -3.6, a, L, C, 6.8, i % 3 === 1); });
    return s + Gd.front(30, 5, X);
  });

  // ---------------------------------------------------------------- Papaya
  // Carica papaya: one slim grey-green trunk marked with old leaf scars, a crown of big, deeply lobed leaves (each lobe
  // wavy-edged, all under one outline) on long stalks, and the fruit snug round the trunk, ripening green to orange.
  add("papaya", { name: "Papaya", zone: "under", size: "l",
    fact: "A papaya can grow from a seed to a fruiting tree in less than a year. Its seeds taste a bit like black pepper." },
  [230, 304], (K) => {
    // (redrawn 2026-12-30, batch 3: planted in the ground, not a cream pot; bigger hand leaves and a fuller ring of fruit)
    const Gd = window.PLANTS.bed(K, 115, 301, 100, 14, { litter: [[30, 295, -20], [196, 296, 200, "#b99a5a"], [160, 292, 160, "#8a6a3a"]] }), by = 264, C = ["#5a9150", "#7db26a", "#3f6f3c"], CB = ["#4c8146", "#6a9c5c", "#386437"];
    const crown = [115, 86];
    // one big palmate leaf: seven broad wavy lobes from one point, joined under one outline, with carved veins
    const LOBE = TB([[0, .12], [.18, .55], [.36, .9], [.46, .66], [.6, 1], [.78, .72], [.9, .4], [1, 0]]);
    // one big hand-shaped leaf: seven long lobes from one point, under one outline, carved veins (the monstera way)
    const leafP = (c, ang, R, col, tilt = 1) => { const parts = [], veins = [];
      for (let i = 0; i < 7; i++) { const a = ang - 108 + 216 * i / 6, l = R * (1 - .32 * Math.abs(i - 3) / 3), dd = dirOf(a);
        const rib = [c, [c[0] + dd[0] * l * .5, c[1] + dd[1] * l * .5 * tilt + l * .04], [c[0] + dd[0] * l, c[1] + dd[1] * l * tilt + l * .1]];
        const S = K.leafShape(rib, l * .24, { shape: LOBE }); parts.push([S.d, col[0], K.F(K.halfD(S, i < 3 ? 1 : -1), col[1])]);
        veins.push(K.midribD(S, .92)); if (!K.mini) veins.push(K.veinD(S, 3, { reach: .62, slant: .16, v0: .2 })); }
      const d = parts.map((p) => p[0]).join(" ");
      return K.unite(parts, K.OW * .42) + K.clip(d, K.carve(veins.join(" "), col[2], mix(col[1], "#fffdf8", .3), [.8, .8], K.mini ? 1.3 : 1, .85)); };
    const pet = (end) => K.stem([crown, K.lerp(crown, end, .5).map((v, i) => v - (i ? 8 : 0)), end], 3.2, 2.2, "#8fae68", { band: "#acc884" });
    let s = "";
    const back = [[[70, 40], -124, 40, .8], [[160, 38], -58, 40, .8], [[116, 30], -90, 34, .8]], front = [[[52, 90], -172, 44, .75], [[178, 94], -8, 44, .75], [[70, 136], 138, 36, .7], [[162, 136], 42, 36, .7]];
    back.forEach(([e, a, R, t]) => { s += pet(e) + leafP(e, a, R, CB, t); });
    s += wood(K, [[[[115, by + 1], [114, 200], [116, 130], [115, crown[1] - 2]], 13, 9.4, "rings"]], BARK.green, { ringStep: 9 });
    // the fruit, snug round the trunk under the crown
    const pear = (t) => 1 + .16 * Math.cos(t);
    [[102, 102, "#9fb350", "#bacb6c"], [128, 104, "#8fae4a", "#acc664"], [115, 110, "#e99b38", "#f3bd5e"], [100, 122, "#d6be48", "#e5d36c"], [130, 124, "#eda23b", "#f5c262"], [115, 132, "#e88d36", "#f2ae58"], [101, 142, "#e99b38", "#f3bd5e"], [129, 144, "#d6be48", "#e5d36c"]].forEach(([x, y, c, l]) => { s += fruit(K, [x, y], 8, 13, x < 115 ? 6 : -6, c, l, { shape: pear }); });
    front.forEach(([e, a, R, t]) => { s += pet(e) + leafP(e, a, R, C, t); });
    return Gd.back + `<g transform="translate(0 26)">${s}</g>` + Gd.front(26, 6, 115);
  });

  // ---------------------------------------------------------------- Mango
  // Mangifera indica: a young tree on a short stout trunk, a dense dome crown of long lance leaves (a few bronze new
  // leaves drooping on top), and ripe mangoes hanging below it on long stalks: sunny orange, a rosy blush, a green shoulder.
  add("mango", { name: "Mango tree", zone: "under", size: "l",
    fact: "Mango trees can live for over 300 years and still bear fruit. India grows more mangoes than the rest of the world put together." },
  [244, 300], (K) => {
    // (redrawn 2026-12-30, batch 8) out of the pot and planted in the ground: a stout trunk forking low into strong
    // limbs, the dense dome crown of long drooping lance leaves with limp bronze-red new flushes on top, two upright
    // sprays of its tiny cream-pink flowers, five ripe mangoes hanging on long stalks below the crown, and a windfall
    // mango lying in the leaf litter
    const X = 122, by = 292, Gd = ground(K, X, 298, 112, 12, { litter: [[22, 293, -20, "#8a6a3a"], [222, 294, 200, "#a07a44"], [70, 290, 160, "#b0874e"]] });
    const D = G.deep, B = G.fernBack, BR = ["#a65a3f", "#c27c5c", "#7e4130"];
    const Y = 18;   // the old crown, lowered onto the longer trunk
    let s = Gd.back, t = "";
    const BK = [[76, 80], [112, 54], [150, 62], [184, 86]], FR = [[50, 104], [88, 92], [128, 74], [166, 98], [198, 114], [112, 116]];
    const limb = (c, w) => [[[122, 180], [122 + (c[0] - 122) * .4, 180 - (180 - c[1]) * .62], c], w, w * .36];
    t += wood(K, [[[[X, by - Y + 1], [121, 232], [122.6, 180]], 20, 14]].concat(BK.map((c) => limb(c, 7)), FR.map((c) => limb(c, 9))));
    // the flower sprays: upright cone-shaped panicles of tiny cream-pink flowers, behind the front leaves
    const panicle = (b, h) => { let o = K.stem([b, [b[0] + 1, b[1] - h]], 2.2, 1.2, "#b0604e", { ow: K.FW * .5 }); const rows = K.mini ? 4 : 7;
      for (let r = 0; r < rows; r++) { const u = r / rows, y = b[1] - 3 - (h - 4) * u, w = (1 - u) * h * .26 + 2, nc = Math.max(1, Math.round(w / (K.mini ? 4 : 3)));
        for (let j = 0; j <= nc; j++) { const x = b[0] - w + 2 * w * j / nc + (r % 2 ? 1 : 0); o += K.Co(x, y - (j % 2) * 1.2, (K.mini ? 2.4 : 1.9), (r + j) % 3 ? "#f4e0c8" : "#e8a898", .45); } }
      return o; };
    // the crown, built from drooping clusters of long narrow leaves, branches showing between them
    const tf = (c, n, L, cols) => tuft(K, c, 3, L * .9, L * .11, cols, { shape: "lance", g: 1.1, a0: -120, a1: -60, veins: 0 }) + tuft(K, c, n - 3, L, L * .11, cols, { shape: "lance", g: .08, a0: 40, a1: 140, veins: 0 });
    BK.forEach((c) => { t += tf(c, 8, 44, D); });
    t += panicle([100, 46], 30) + panicle([156, 52], 26);
    FR.forEach((c, i) => { t += tf(c, 8, 44, i % 2 ? G.leaf : ["#5c9858", "#80b674", "#3f6f40"]); });
    // limp bronze-red new flushes on top of the crown
    [[112, 50], [70, 76], [184, 80]].forEach(([x, y], i) => { t += tuft(K, [x, y], 4, 30, 3.6, BR, { shape: "lance", g: 1.2, a0: -150 + i * 6, a1: -30, veins: 0 }); });
    // mangoes on long stalks, hanging below the crown
    const mango = (from, c, ry, ang) => { const MS = (q) => 1 + .1 * Math.sin(q) - .06 * Math.cos(2 * q);
      const blush = () => K.F(K.sm(fruitPts([c[0] + ry * .45, c[1] - ry * .55], ry * .95, ry * .8, ang)), "#d75b3e") + K.F(K.sm(fruitPts([c[0] - ry * .2, c[1] - ry * 1.15], ry * .6, ry * .45, ang)), "#a9b04a");
      return stalk(K, from, [c[0], c[1] - ry + 1], 1.8, "#7f7642") + fruit(K, c, ry * .72, ry, ang, "#efa53e", "#f6c766", { shape: MS, marks: blush }); };
    t += mango([84, 112], [80, 142], 15, 8) + mango([148, 120], [152, 154], 15.5, -6) + mango([192, 128], [196, 156], 13, -10) + mango([114, 128], [114, 156], 12.5, 4) + mango([58, 112], [54, 140], 12, 10);
    s += `<g transform="translate(0 ${Y})">${t}</g>`;
    // the windfall: a ripe mango lying on its side in the litter
    s += fruit(K, [186, by - 7], 9, 13.6, 78, "#efa53e", "#f6c766", { marks: () => K.F(K.sm(fruitPts([180, by - 9], 9, 7, 78)), "#d75b3e") });
    return s + Gd.front(30, 6, X);
  });

  // ---------------------------------------------------------------- Dragon fruit
  // Selenicereus (pitaya): a climbing cactus with broad three-ribbed stems, notched at each areole, scrambling up a
  // wooden post and tumbling back down over its crossbar; the fruit hot pink with big green-tipped scales. Sandy bed.
  add("dragonfruit", { name: "Dragon fruit", zone: "dry", size: "m",
    fact: "Dragon fruit grows on a climbing cactus whose huge flowers open for just one night. Inside, it is speckled like a poppy-seed cake." },
  [220, 262], (K) => {
    const P = K.pot(110, 226, 104, 34, "ochre", { mound: 9, soil: "#d9b77e" }), by = P.soilY - 6;
    const GC = ["#5e9a58", "#80b674", "#40723f"];
    const cstem = (pts, W) => { const R = K.along(pts, 80), A = [], B = [], nw = Math.max(2, Math.round(R.len / (K.mini ? 24 : 17))), ar = [];
      W *= K.mini ? 1.12 : 1;
      for (let i = 0; i <= 80; i++) { const u = i / 80, a = R.at(u), w = W * (1 - .14 * u) * (.62 + .38 * Math.pow(Math.abs(Math.sin(u * nw * Math.PI + .6)), .35)); A.push(off(a, 1, w)); B.push(off(a, -1, w)); }
      for (let j = 0; j < nw; j++) { const u = (j + 1 - .6 / Math.PI) / nw; if (u > .98) continue; const a = R.at(u), w = W * (1 - .14 * u) * .62; ar.push(off(a, 1, w), off(a, -1, w)); }
      const e = R.at(1), tip = [e.p[0] + e.T[0] * W * .6, e.p[1] + e.T[1] * W * .6], d = K.sm(A.concat([tip], B.reverse()));
      let inside = K.F("M" + R.P.map(K.pt).join(" L") + " L" + R.P.slice().reverse().map((q, i) => K.pt(off(R.at(1 - i / R.N), 1, W * 2))).join(" L") + "Z", GC[1]);
      inside += K.carve(K.sm(R.P.filter((_, i) => i % 5 === 0), false), GC[2], "#a3cc8e", [-.8, -.4], K.mini ? 1.4 : 1.2, .9);
      const tufts = ar.map((q, i) => K.mini ? K.C(q[0], q[1], 1.3, "#d9c79a") : K.L(`M${K.pt(q)} l${i % 2 ? 2.4 : -2.4},-1.6 M${K.pt(q)} l${i % 2 ? 2.8 : -2.8},.4 M${K.pt(q)} l${i % 2 ? 1.2 : -1.2},2`, "#6f5a3a", .7, .95) + K.C(q[0], q[1], .9, "#d9c79a")).join("");
      return K.F(d, GC[0]) + K.clip(d, inside) + K.outline(d, K.FW * .9) + tufts; };
    let s = P.soil;
    // the post and crossbar
    const post = `M110,${by + 2} L110,74 L124,74 L124,${by + 2}Z`, bar = "M66,64 H154 Q157,64 157,67 V71 Q157,74 154,74 H66 Q63,74 63,71 V67 Q63,64 66,64Z";
    s += K.F(post, "#a7835a") + K.clip(post, K.F(`M110,60 H115 V${by + 4} H110Z`, "#bf9c70") + K.L(`M120,96 V126 M117,160 V190`, "#7f6040", 1, .8)) + K.outline(post, K.FW * .8);
    s += K.F(bar, "#a7835a") + K.clip(bar, K.F("M62,63 H158 V67 H62Z", "#bf9c70")) + K.outline(bar, K.FW * .8);
    // stems: one climbing the post, the rest arching over the bar and hanging
    s += cstem([[104, by], [100, 170], [104, 120], [110, 62]], 9.4);
    s += cstem([[112, 62], [116, 42], [110, 22]], 7);
    s += cstem([[108, 64], [80, 46], [52, 58], [42, 96], [44, 140]], 9.6) + cstem([[112, 64], [140, 48], [166, 62], [174, 96], [170, 124]], 9.4);
    s += cstem([[104, 66], [88, 70], [82, 100]], 7) + cstem([[115, 66], [136, 74], [146, 100], [146, 126]], 7.4);
    // the fruit: an egg of hot pink with big leafy scales, green at their tips
    const dfruit = (c, r, ang) => { let sc = "";
      // big flat scales hugging the fruit, rows from the stalk end down, each pink with a green tip curling out
      const scale = (p, a, l, w) => K.petal(p, a, l, w, "#9cbf5e", { shape: "lance", ow: K.FW * .6 }) + K.petal(p, a, l * .55, w * 1.02, "#d84f80", { shape: "petal", band: "#e8799f", bandK: .5, ow: K.FW * .5 });
      [[.18, [-.9, .5]], [.56, [-1.02, 1.02]], [.86, [.05]]].forEach(([v, xs]) => xs.forEach((x) => {
        const y = c[1] - r * 1.2 + v * r * 2.4, half = Math.sqrt(Math.max(0, 1 - ((v - .5) * 2) ** 2 * .9)), p = [c[0] + x * r * half * .82, y];
        sc += scale(p, 90 - x * 50 + ang, r * .98, r * .32); }));
      return stalk(K, [c[0], c[1] - r * 1.2 - 5], [c[0], c[1] - r * 1.1], 3, GC[0]) + fruit(K, c, r, r * 1.2, ang, "#d4467a", "#e46e95") + sc; };
    s += dfruit([44, 160], 15, 0) + dfruit([82, 120], 12, 4);
    // the big night flower at the end of the right stem: a long scaly green tube, a ring of narrow yellow-green outer
    // petals flung back, a cup of broad cream inner petals and a tuft of cream stamens round a starry style
    const night = (b, a) => { const c = go(b, a, 26); let o = K.stem([b, K.lerp(b, c, .5), c], 5, 8.4, "#8fb260", { band: "#a8c87a" });
      if (!K.mini) [.3, .55, .8].forEach((u, i) => { const q = K.lerp(b, c, u); o += K.petal(q, a + (i % 2 ? 150 : -150), 7, 2, "#b9c86a", { shape: "lance", ow: K.FW * .45 }); });
      // side view, back to front: the outer bracts swept back, the cream petals in a wide trumpet, stamens spilling out
      [-104, 104, -80, 80].forEach((d) => { o += K.petal(c, a + d, 22, 2.8, "#c3cc72", { shape: "lance", band: "#d9df94", bandW: .4, ow: K.FW * .5, bend: d > 0 ? .08 : -.08 }); });
      [-54, 54, -36, 36, -18, 18, 0].forEach((d) => { o += K.petal(c, a + d, 28 - Math.abs(d) * .08, 4.4, "#f3e8cc", { shape: "petal", band: "#f9f1de", bandW: .5, ow: K.FW * .5 }); });
      if (!K.mini) for (let i = -3; i <= 3; i++) { const e = go(c, a + i * 7, 20); o += K.L(`M${K.pt(go(c, a, 4))} Q${K.pt(go(c, a + i * 5, 14))} ${K.pt(e)}`, "#e2cf8a", .8, 1) + K.C(e[0], e[1], 1, "#d9b84a"); }
      return o; };
    s += night([168, 120], 50);
    return s + P.front;
  });

  // ---------------------------------------------------------------- Lemon tree
  // Citrus limon (redrawn 2026-12-30, batch 5): a young tree growing from the ground. A short grey-brown trunk splits
  // into three scaffold limbs; the twigs carry glossy dark elliptic leaves, each on a short WINGED stalk, and a sharp
  // little THORN at the joints. Ripe lemons hang below the leaves on their stalks (oval with a pointed nipple at the
  // tip and a round shoulder by the stalk), one still green, and the flowers come in little bunches: thick waxy cream
  // petals round a tuft of gold stamens, the buds blushed purple-pink. A fallen lemon in the grass.
  add("lemon", { name: "Lemon tree", zone: "under", size: "m",
    fact: "A lemon tree can carry flowers, green lemons and ripe yellow ones all at the same time. The blossoms smell sweeter than you would ever guess." },
  [210, 262], (K) => {
    const X = 105, by = 256, Gd = window.PLANTS.bed(K, X, by, 92, 12, { litter: [[28, 250, -20], [182, 251, 200, "#b99a5a"]] });
    const D = ["#3f7550", "#5f9967", "#2f5a3e"], M = ["#4b8a52", "#6fac6a", "#356a3e"], BK = ["#8e8270", "#a99d88", "#6a604f"], n = K.n;
    const LS = (t) => 1 + .24 * Math.exp(-(t * t) * 10) + .12 * Math.exp(-((t - Math.PI) ** 2) * 6) + .24 * Math.exp(-((t - Math.PI * 2) ** 2) * 10);
    const YEL = ["#ecc63c", "#f6df72", "#d4a82c"];
    let s = Gd.back;
    // a lemon: its stalk from the twig, the fruit hanging under it, a little green star of a calyx at the top
    const lemon = (from, c, ry, ang, col = YEL) => stalk(K, from, [c[0], c[1] - ry + 1], 1.6, "#6f7c3e") + fruit(K, c, ry * .74, ry, ang, col[0], col[1], { shape: LS, fleck: col[2], fleckStep: 3.2 })
      + K.C(c[0] + Math.sin(rad(-ang)) * ry * .96, c[1] - Math.cos(rad(-ang)) * ry * .96, 2, "#6f8a3e", 1);
    s += fruit(K, [160, by - 7], 6.8, 9, 78, YEL[0], YEL[1], { shape: LS, fleck: YEL[2] });   // a fallen one, lying on its side
    // the wood: trunk and three scaffold limbs, then the twigs out to the leaf sprays
    const T = [[X, by - 2], [X - 1, 214], [X + 1, 180]];
    const limbs = [[T, 13, 10], [[[X, 184], [88, 162], [70, 124]], 7.4, 4], [[[X + 1, 182], [122, 158], [142, 122]], 7.4, 4], [[[X, 182], [X + 2, 140], [X - 2, 88]], 7, 3.6],
      [[[74, 136], [60, 128], [48, 122]], 3.4, 1.8], [[[138, 132], [154, 126], [164, 118]], 3.4, 1.8], [[[X - 1, 118], [88, 100], [78, 78]], 3.2, 1.8], [[[X - 1, 110], [122, 96], [134, 74]], 3.2, 1.8]];
    s += wood(K, limbs, BK);
    // thorns at the twig joints: short sharp green spikes
    const thorn = (p, a) => { const t = go(p, a, 5.4), b0 = go(p, a + 90, 1.3), b1 = go(p, a - 90, 1.3), d = `M${K.pt(b0)} L${K.pt(t)} L${K.pt(b1)}Z`; return K.F(d, "#7f9a4e") + K.outline(d, K.FW * .45); };
    if (!K.mini) s += thorn([80, 150], -150) + thorn([130, 146], -30) + thorn([X - 1, 152], -160) + thorn([X + 1, 128], -20) + thorn([94, 108], -150);
    // the leaves: a winged stalk (a little leaf-shaped flap under the blade), then the glossy elliptic blade
    const lf = (p, ang, l, c, sd, g = .14) => { const w0 = go(p, ang, l * .2);
      return (K.mini ? "" : K.leaf([p, K.lerp(p, w0, .5), w0], 1.8, c[1], { shape: "obovate", veins: 0, rib: false, edge: false, ow: K.FW * .45 }))
        + leafAt(K, w0, ang, l, l * .27, c, { g, o: { shape: "elliptic", lightSide: sd, veins: 5, ow: K.FW * .6 } }); };
    // a spray: leaves alternating along a short twig, and one at its end
    const spray = (base, ang, len, c, nL = 4, ll = 22) => { const pts = arc(base, ang, len, 22, 4), R = K.along(pts, 24); let o = K.stem(pts, 1.8, .9, "#6f7c3e", { ow: K.FW * .5 });
      for (let i = 0; i < nL; i++) { const u = .2 + .7 * i / (nL - 1), q = R.at(u), sd = i % 2 ? 1 : -1; o += lf(q.p, q.ang + sd * 52, ll * (1 - .2 * u), c, sd); }
      const e = R.at(1); return o + lf(e.p, e.ang, ll * .8, c, 1, .1); };
    // the back sprays, darker
    [[70, 124, -125], [142, 122, -55], [X - 2, 88, -105], [78, 78, -130], [134, 74, -50], [X - 2, 88, -75]].forEach(([x, y, a]) => { s += spray([x, y], a, 28, D, 4, 23); });
    // flower bunches and buds
    const bloom = (x, y, r, rot) => K.ring(x, y, 5, r, r * .48, "#f4e6cc", { tilt: .86, rot, shape: "obovate", band: "#f9efdc", ow: K.FW * .6 }) + K.C(x, y, r * .34, "#e6c252") + (K.mini ? "" : K.C(x, y, r * .14, "#b8a03a"));
    const bud = (x, y, r) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * .7)}" ry="${n(r)}" fill="#e2b6c2" stroke="${K.INK}" stroke-width="${n(K.FW * .55)}"/>` + K.C(x - r * .2, y - r * .3, r * .3, "#f0d6dc");
    // the front sprays
    [[48, 122, 172], [48, 122, -150], [164, 118, 8], [164, 118, -30], [78, 78, -100], [134, 74, -80], [X - 2, 88, -90], [70, 124, 140], [142, 122, 40]].forEach(([x, y, a]) => { s += spray([x, y], a, 26, M, 4, 22); });
    // the lemons hanging below the crown (in front of it: fruit always shows)
    s += lemon([58, 128], [56, 152], 14, 8) + lemon([154, 126], [156, 152], 14.5, -8) + lemon([X + 8, 124], [X + 10, 148], 12, -4) + lemon([86, 102], [82, 120], 10, 10, ["#9fb24a", "#bccc6c", "#86983a"]);
    s += bloom(124, 84, K.mini ? 8.4 : 7.6, -80) + bloom(70, 92, K.mini ? 8 : 7, -100) + bloom(160, 100, 6.6, -90) + bud(133, 75, K.mini ? 3.6 : 3) + (K.mini ? "" : bud(61, 85, 2.8) + bud(166, 92, 2.6));
    return s + Gd.front(20, 5, X);
  });

  // ================================================================ BATCH 2: palms and tropical trees

  // a banana-type blade on its stalk (banana, traveller's palm): pts from the base, the blade over the outer part
  function paddle(K, pts, W, c, f = {}) {
    const R = K.along(pts, 40), q = [], u0 = f.u0 || .14; for (let i = 0; i <= 6; i++) q.push(R.at(u0 + (1 - u0) * i / 6).p);
    const tears = K.mini ? "" : (S) => (f.tears || [.42, .66, .8]).map((u, i) => { const a = S.R.at(u), sd = i % 2 ? 1 : -1, hw = sd > 0 ? S.hwA(u) : S.hwB(u);
      return K.L(`M${K.pt(off(a, sd, hw * 1.05))} L${K.pt(off(S.R.at(u - .015), sd, hw * .45))}`, K.INK, 1.3, 1); }).join("");
    return K.stem(pts.slice(0, Math.max(2, Math.round(pts.length * u0 * 1.6) + 1)).concat([q[0]]), f.pw || 4.4, (f.pw || 4.4) * .8, f.pc || "#7ba25a", { band: f.pb || "#98bd74" })
      + K.leaf(q, W, c[0], { shape: "oblong", light: c[1], lightSide: f.ls || 1, vein: c[2], veins: f.veins || 12, slant: .02, reach: .97, rib: f.rib || "#dcd59c", rw: 1.6, tex: false, inside: tears });
  }
  // a palm's round fan leaf: n pleated segments spread round the stalk's end, joined under one outline, the tips
  // split and drooping. c: the hastula (where the stalk meets the fan), ang: where the fan faces, spread in degrees
  function fanLeaf(K, c, ang, R, spread, cols, f = {}) {
    const n = Math.round((f.n || 17) * (K.mini ? .6 : 1)), parts = [], ribs = [];
    for (let i = 0; i < n; i++) { const t = i / (n - 1), a = ang - spread / 2 + spread * t, l = R * (1 - .16 * Math.abs(t - .5) * 2), dd = dirOf(a), g = (f.g || .22) * (.4 + Math.abs(Math.cos(rad(a))));
      const rib = [c, [c[0] + dd[0] * l * .55, c[1] + dd[1] * l * .55 + l * g * .1], [c[0] + dd[0] * l, c[1] + dd[1] * l + l * g]];
      const S = K.leafShape(rib, l * Math.PI * spread / 360 / n * 1.25, { shape: TB([[0, .06], [.3, .62], [.6, 1], [.82, .9], [.94, .5], [1, 0]]) });
      parts.push([S.d, i % 2 ? cols[0] : cols[1]]); ribs.push(K.midribD(S, .9)); }
    const d = parts.map((p) => p[0]).join(" ");
    return K.unite(parts, K.OW * .4) + K.clip(d, K.L(ribs.join(" "), cols[2], K.mini ? 1.2 : .9, .8)) + K.C(c[0], c[1], 2.6 * (K.mini ? 1.2 : 1), cols[2]);
  }

  // ---------------------------------------------------------------- Traveller's palm
  // Ravenala madagascariensis: not a true palm but a banana cousin; its long-stalked paddle leaves stand in ONE flat
  // fan on top of a ringed grey trunk, like a giant green peacock tail. In a big terracotta pot.
  add("travellerspalm", { name: "Traveller's palm", zone: "canopy", size: "l",
    fact: "Its giant fan tends to line up east to west, like a rough compass. Rainwater pools in the leaf bases, a handy drink for thirsty travellers." },
  [262, 320], (K) => {
    // (redrawn 2026-12-30, batch 6: out of the pot into the ground; the fan fuller and wind-torn, and its flowers:
    // a row of stiff green boat-shaped bracts poking out sideways from the leaf bases, cream flowers peeping from them)
    const Gd = ground(K, 131, 318, 112, 12, { litter: [[30, 313, -16, "#a88a4e"], [228, 314, 200, "#9a8a50"]] }), by = 309, C = ["#5f9a4e", "#82b768", "#457a3c"], CB = ["#4f8645", "#6ea25b", "#3c6a37"];
    const base = [131, 168];
    let s = Gd.back;
    s += wood(K, [[[[131, by + 1], [130.4, 220], [131, base[1] + 6]], 22, 18, "rings"]], BARK.grey, { ringStep: 8 });
    // the fan: outer leaves first, sagging more the flatter they lie
    const fan = [[-178, 1], [-2, 1], [-162, 0], [-18, 0], [-146, 1], [-34, 1], [-130, 0], [-50, 0], [-116, 1], [-64, 1], [-102, 0], [-78, 0], [-90, 1]];
    fan.forEach(([a, back]) => { const flat = Math.abs(Math.cos(rad(a))), L = 132 - flat * 18, pts = arc(base, a, L, 10 + flat * 30, 6);
      s += paddle(K, pts, 11.5, back ? CB : C, { u0: .5, ls: a < -90 ? 1 : -1, veins: 9, tears: back ? [.62, .8] : [.56, .64, .72, .8, .88], pw: 5.6, pc: "#7f9f62", pb: "#9cba7c" }); });
    // the flower heads: a short stalk each from the leaf bases, carrying stacked boat-shaped green bracts
    const boat = (p, dir) => { let t = K.stem([p, [p[0] + dir * 18, p[1] - 3], [p[0] + dir * 38, p[1] - 4]], 3.8, 3, "#7f9f62");
      [[10, -4], [21, -5], [32, -5.6]].forEach(([dx, dy], i) => { const b = [p[0] + dir * dx, p[1] + dy], ang = dir > 0 ? -36 : -144, L = 22 - i * 3;
        t += K.petal(b, ang, L, 4.8, "#86a868", { shape: "lance", band: "#a3c07e", bandW: .5 });
        const tip = [b[0] + Math.cos(rad(ang)) * L * .8, b[1] + Math.sin(rad(ang)) * L * .8];
        t += K.C(tip[0], tip[1] - 1.6, 1.7 * (K.mini ? 1.3 : 1), "#f1e6c6", 1); }); return t; };
    // the sheathing leaf bases, packed in a flat fan where they leave the trunk
    const sh = K.sm([[base[0] - 8, base[1] + 8], [base[0] - 11, base[1] - 8], [base[0] - 17, base[1] - 26], [base[0] - 8, base[1] - 30], [base[0], base[1] - 24], [base[0] + 8, base[1] - 30], [base[0] + 17, base[1] - 26], [base[0] + 11, base[1] - 8], [base[0] + 8, base[1] + 8]]);
    s += K.F(sh, "#8fa868") + K.clip(sh, K.F(`M${base[0] - 30},${base[1] - 40} H${base[0]} V${base[1] + 10} H${base[0] - 30}Z`, "#a7bf80") + K.L(`M${base[0] - 6},${base[1] + 4} Q${base[0] - 12},${base[1] - 16} ${base[0] - 6},${base[1] - 32} M${base[0] + 6},${base[1] + 4} Q${base[0] + 12},${base[1] - 16} ${base[0] + 6},${base[1] - 32} M${base[0]},${base[1] + 4} V${base[1] - 34}`, "#6a8550", K.mini ? 1.2 : 1, .85)) + K.outline(sh, K.FW * .85);
    s += boat([base[0] - 6, base[1] - 6], -1) + boat([base[0] + 6, base[1] - 12], 1);
    return s + Gd.front(26, 5, 131);
  });

  // ---------------------------------------------------------------- Fan palm
  // Livistona chinensis (Chinese fan palm): a ringed trunk and a crown of big round pleated fans on long stalks, the
  // segment tips split and drooping like a fringe. In a celadon pot.
    add("fanpalm", { name: "Chinese fan palm", zone: "canopy", size: "l",
    fact: "Each leaf folds out like a paper fan, and the tips droop like a fringe. People have used the leaves to make real fans and hats for centuries." },
  [250, 306], (K) => {
    // (redrawn 2026-12-30, batch 7) out of its pot and into the ground: a ringed trunk, a mat of brown fibre under the
    // crown, and big round fans on long stalks, each pleated fan joined for half its depth, then split into long
    // narrow segments whose tips hang down in a soft fringe (its other name is the fountain palm); a new leaf still
    // folded like a spear in the middle, and one old fan gone brown and hanging below the crown
    const Gd = ground(K, 125, 302, 104, 12, { litter: [[34, 298, -10], [212, 298, 190, "#8a6a3a"], [178, 294, 150, "#b08a4e"]] }), by = 292, crown = [125, 128];
    const C = ["#5d9a68", "#7fb486", "#3f7550"], CB = ["#4c855a", "#679d70", "#36603f"], DEAD = ["#b8945e", "#cfae78", "#8a6a3e"];
    // a fan: segments from the stalk's end (the hastula) joined into one pleated palm, then free, hanging tips
    const fan = (c, ang, R, spread, cols, f = {}) => {
      const nS = Math.round((f.n || 15) * (K.mini ? .6 : 1)), parts = [], ribs = [], g = f.g == null ? 1 : f.g;
      for (let i = 0; i < nS; i++) { const t = i / (nS - 1), a = ang - spread / 2 + spread * t, d = dirOf(a), l = R * (1 - .12 * Math.abs(t - .5) * 2), r1 = l * .52;
        const j = [c[0] + d[0] * r1, c[1] + d[1] * r1], hang = l * .6 * g * (.5 + .5 * Math.abs(d[0]));
        const rib = [c, [c[0] + d[0] * r1 * .5, c[1] + d[1] * r1 * .5], j, [j[0] + d[0] * l * .24, j[1] + d[1] * l * .24 + hang * .3], [j[0] + d[0] * l * .3, j[1] + d[1] * l * .3 + hang]];
        const wJ = r1 * Math.PI * spread / 360 / nS * 1.3;
        const S = K.leafShape(rib, wJ, { shape: TB([[0, .05], [.22, .5], [.42, 1], [.52, .62], [.72, .36], [.9, .2], [1, 0]]), N: K.mini ? 14 : 22 });
        parts.push([S.d, i % 2 ? cols[0] : cols[1]]); ribs.push(K.midribD(S, .95)); }
      const dd = parts.map((p) => p[0]).join(" ");
      return K.unite(parts, K.OW * .4) + K.clip(dd, K.L(ribs.join(" "), cols[2], K.mini ? 1.2 : .85, .8)) + K.C(c[0], c[1], 2.6 * (K.mini ? 1.2 : 1), cols[2]);
    };
    const pet = (e, col = "#86a06a", band = "#a2ba84") => K.stem([crown, K.lerp(crown, e, .5).map((v, i) => v - (i ? 6 : 0)), e], 3.6, 2.6, col, { band });
    let s = Gd.back;
    // the old brown fan, hanging down the trunk on the left (behind everything)
    s += K.stem([crown, [110, 140], [100, 160]], 3.2, 2.4, "#a8875e", { band: "#c2a37a" }) + fan([100, 162], 104, 34, 120, DEAD, { g: .6, n: 11 });
    const back = [[[82, 66], -114, 46], [[170, 64], -66, 46], [[126, 42], -90, 42]];
    back.forEach(([e, a, R]) => { s += pet(e) + fan(e, a, R, 176, CB); });
    // the spear: the new leaf, still folded, standing up from the middle
    s += K.leaf([[125, crown[1]], [126, 100], [128, 70]], 3.6, "#86b88a", { shape: "lance", light: "#a3cca2", vein: "#4f8a5a", veins: 0, parallel: 1, tex: false });
    s += wood(K, [[[[125, by + 1], [124, 210], [125.6, crown[1] + 6]], 18, 15, "rings"]], BARK.tan, { ringStep: 6 });
    // the fibre mat under the crown: brown woven threads round the top of the trunk
    const fib = K.sm([[115.6, 128], [134.4, 128], [135, 140], [132, 146], [129, 141], [126, 149], [122, 142], [118.6, 147], [115.2, 140]]);
    s += K.F(fib, "#8f6c48") + K.clip(fib, K.mini ? "" : K.L("M112,128 L138,146 M112,138 L126,150 M122,126 L140,138 M138,128 L112,146 M138,138 L124,150 M128,126 L112,136", "#b08a60", .8, .9)) + K.outline(fib, K.FW * .65);
    const front = [[[50, 104], -160, 48], [[200, 102], -20, 48], [[86, 120], 168, 36], [[164, 120], 12, 36]];
    front.forEach(([e, a, R]) => { s += pet(e) + fan(e, a, R, 166, C, { g: 1.1 }); });
    return s + Gd.front(26, 5);
  });

  // ---------------------------------------------------------------- Coconut palm
  // Cocos nucifera: a slim, gently leaning trunk ringed with old leaf scars, a crown of long feather fronds with
  // deeply cut leaflets arching over, and coconuts clustered under the crown, green and brown. In a sandy bed.
  add("coconut", { name: "Coconut palm", zone: "canopy", size: "l",
    fact: "Coconuts can float across whole oceans and still sprout on a new beach. Underneath the hairy husk, every one has three little eyes." },
  [264, 330], (K) => {
    const P = K.pot(124, 294, 100, 34, "ochre", { mound: 9, soil: "#dcbc84" }), by = P.soilY - 6, PC = ["#5e9450", "#80b46a", "#3f6c39"], PB = ["#4e8243", "#6c9e5a", "#376034"];
    const crown = [154, 98];
    let s = P.soil;
    const fr = (a, L, droop, c, ls) => K.frond2(arc(crown, a, L, droop, 8), { w: 15, n: Math.round(L / 7.4), depth: .78, lean: 1.05, ow: K.FW * .62, col: c[0], light: c[1], vein: c[2], lightSide: ls,
      prof: TB([[0, .35], [.15, .85], [.45, 1], [.75, .8], [1, .25]]) });
    [[-120, 100, 60, 1], [-60, 100, 60, -1], [-92, 80, 40, 1], [-150, 106, 90, 1], [-30, 106, 90, -1]].forEach(([a, L, d, ls]) => { s += fr(a, L, d, PB, ls); });
    s += wood(K, [[[[120, by + 2], [126, 240], [140, 160], [154, crown[1] + 4]], 23, 12, "rings"]], BARK.grey, { ringStep: 5 });
    [[-176, 104, 110, 1], [-4, 104, 110, -1], [-136, 96, 70, -1], [-44, 96, 70, 1], [170, 70, 70, 1], [10, 70, 70, -1]].forEach(([a, L, d, ls]) => { s += fr(a, L, d, PC, ls); });
    // coconuts clustered under the crown
    const nut = (c, r, col, lt, ang) => fruit(K, c, r * .9, r * 1.12, ang, col, lt, { shape: (t) => 1 + .1 * Math.cos(3 * t + .4) });
    s += K.stem([[150, 104], [142, 110], [134, 116]], 2.6, 1.8, "#b49a5a", { ow: K.FW * .5 }) + K.stem([[156, 104], [166, 110], [174, 116]], 2.6, 1.8, "#b49a5a", { ow: K.FW * .5 });
    s += nut([134, 122], 10.5, "#8fa848", "#aac262", 14) + nut([174, 122], 10.5, "#9a6a3c", "#b5845a", -14) + nut([150, 130], 11.5, "#86a044", "#a3bc5e", 0) + nut([162, 138], 9.5, "#97ad4c", "#b1c668", -8);
    return s + P.front;
  });

  // ---------------------------------------------------------------- Rubber tree
  // Ficus elastica (redrawn 2026-12-30): a young rubber tree growing straight from the forest floor, two thick upright
  // stems with a few aerial roots reaching down into the soil, and big THICK glossy oval leaves held out stiffly in a
  // spiral, very dark green with a pale pink-cream midrib; at each tip a new leaf unrolls from its bright red sheath,
  // the newest leaves a coppery bronze. A shed red sheath lies on the ground.
  add("rubbertree", { name: "Rubber tree", zone: "under", size: "l",
    fact: "Each new leaf arrives rolled up inside a bright red sheath, like a present. Its milky sap was once used to make rubber erasers." },
  [210, 300], (K) => {
    const X = 105, by = 292, Gd = ground(K, X, by, 94, 12, { litter: [[34, 286, -20, "#8a6a3a"], [178, 287, 200, "#a07a44"]] });
    const C = ["#2c5640", "#467a5c", "#1c3a2a"], CB = ["#244a36", "#3a684e", "#173324"], BZ = ["#8a5a3c", "#a87656", "#5e3a26"], MR = "#e0c4a8";
    const SK = ["#7d7a58", "#999672", "#5c5a3e"];
    // one thick glossy leaf on a short red-brown stalk: oval, pointed tip, fine close side veins, a gloss band
    const big = (p0, a, L, c, ls, g = .05) => { const p = go(p0, a, 6);
      return K.stem([p0, p], 2.8, 2.2, "#8a5e4a", { ow: K.FW * .6 }) + leafAt(K, p, a, L, L * .34, c, { g, o: { shape: "elliptic", lightSide: ls, veins: 7, slant: .05, reach: .86, vw: .75, rib: MR, rw: 1.5, tex: false, tipX: 3 } }); };
    // the red sheath wrapping the newest leaf: a slim pointed spike, with a lighter band
    const sheath = (p, a, L) => K.petal(p, a, L, L * .17, "#c0463f", { shape: "lance", band: "#dc6c5c", bandK: .62, bandW: .45 });
    let s = Gd.back;
    // the back leaves (darker) before the wood
    const stemA = [[X - 4, by - 2], [X - 6, 220], [X - 2, 140], [X - 4, 44]], stemB = [[X + 8, by - 2], [X + 14, 230], [X + 30, 170], [X + 40, 116]];
    const A = K.along(stemA, 40), B = K.along(stemB, 40);
    const back = [[A, .5, -150, 44], [A, .64, -32, 44], [A, .8, -146, 38], [B, .62, -6, 40], [B, .84, -50, 34]];
    back.forEach(([R, u, a, L], i) => { s += big(R.at(u).p, a, L, CB, i % 2 ? -1 : 1, .04); });
    // aerial roots: thin pale cords from the lower stem down into the soil
    const root = (pts) => K.stem(pts, 1.8, 1.4, "#a08a68", { ow: K.FW * .5 });
    s += root([[X - 6, 236], [X - 18, 256], [X - 22, by - 3]]) + root([[X + 14, 228], [X + 26, 252], [X + 30, by - 3]]) + root([[X - 5, 252], [X - 10, 272], [X - 9, by - 3]]);
    s += wood(K, [[stemA, 10, 5.6], [stemB, 7.4, 4.4]], SK, { bark: "rings", ringStep: 16 });
    // front leaves in a spiral up the main stem, the upper ones held higher, then the side stem's
    const front = [[A, .24, -170, 54, C], [A, .32, -8, 56, C], [A, .42, -160, 52, C], [A, .52, -22, 52, C], [A, .62, -128, 48, C], [A, .72, -56, 46, C], [A, .82, -118, 40, C], [A, .9, -66, 34, BZ],
      [B, .36, 14, 46, C], [B, .52, -30, 44, C], [B, .7, 20, 40, C], [B, .9, -72, 32, BZ]];
    front.forEach(([R, u, a, L, c], i) => { s += big(R.at(u).p, a, L, c, Math.cos(rad(a)) < 0 ? 1 : -1, Math.abs(Math.cos(rad(a))) > .85 ? .1 : .04); });
    s += sheath(A.at(1).p, -90, 26) + sheath(B.at(1).p, -64, 18);
    // a shed sheath lying on the ground, and the lip of soil over the stem bases
    s += Gd.front(28, 5, X + 2);
    if (!K.mini) s += K.petal([140, by - 3], -8, 16, 2.6, "#b0503f", { shape: "lance", edge: false, ow: K.FW * .55 });
    return s;
  });

  // ---------------------------------------------------------------- Fiddle-leaf fig
  // Ficus lyrata (redrawn 2026-12-30): a young tree growing from the forest floor, a slim pale-grey trunk that forks
  // once, and a crowded top-knot of HUGE violin-shaped leaves: broad and rounded at the tip, pinched at the waist,
  // narrow at the stalk, with a wavy edge and bold pale yellow-green veins. The leaves are held out and up, each at
  // its own angle, the back ones darker. A fallen leaf lies on the ground.
  add("fiddleleaf", { name: "Fiddle-leaf fig", zone: "under", size: "l",
    fact: "Its leaves are shaped like violins and can grow as long as your arm. It sulks and drops leaves if you move it to a new spot." },
  [220, 302], (K) => {
    const X = 110, by = 294, Gd = ground(K, X, by, 96, 12, { litter: [[30, 288, -20, "#a08a4e"], [192, 289, 200, "#8a7a44"]] });
    const C = ["#4c8a4c", "#72aa68", "#2f6236"], CB = ["#3c7440", "#5a9058", "#284f2c"], MR = "#d8dc98";
    const FID0 = TB([[0, .26], [.06, .46], [.18, .54], [.34, .5], [.5, .7], [.66, .96], [.74, 1], [.84, .92], [.92, .7], [.97, .4], [1, 0]]);
    const FID = (u) => FID0(u) * (1 + .028 * Math.sin(u * Math.PI * 6.5));
    const fid = (p, a, L, c, ls, g = .06) => { const q = go(p, a, 7);
      return K.stem([p, q], 3.4, 2.6, "#8f8a68", { ow: K.FW * .6 }) + leafAt(K, q, a, L * 1.06, L * .4, c, { g, o: { shape: FID, lightSide: ls, veins: 5, slant: .1, reach: .82, rib: MR, rw: 1.6, vw: 1.25, vein: MR, fleck: 6, N: K.mini ? 18 : 30 } }); };
    let s = Gd.back;
    const T0 = [[X, by - 2], [X - 1, 230], [X + 1, 170], [X - 2, 120]], TL = [[X - 2, 124], [X - 14, 96], [X - 26, 60]], TR = [[X - 1, 132], [X + 16, 104], [X + 30, 74]];
    const A = K.along(T0, 30), Lb = K.along(TL, 20), Rb = K.along(TR, 20);
    // the back leaves (a shade darker), then the trunk, then the front leaves
    [[Lb, .9, -120, 52, 1], [Rb, .9, -58, 52, -1], [A, .86, -174, 54, 1], [A, .8, -8, 56, -1], [Lb, .5, -168, 50, 1], [Rb, .5, -14, 50, -1]].forEach(([R, u, a, L, ls]) => { s += fid(R.at(u).p, a, L, CB, ls, .05); });
    s += wood(K, [[T0, 10, 6], [TL, 5.4, 3.4], [TR, 5.4, 3.4]], BARK.grey);
    [[A, .76, -168, 60, 1, .1], [A, .66, -20, 54, -1, .1], [Lb, .3, -150, 56, 1, .06], [Rb, .3, -34, 56, -1, .06], [Lb, .72, -96, 50, 1, .03], [Rb, .7, -80, 50, -1, .03],
      [Lb, 1, -112, 44, 1, .02], [Rb, 1, -66, 44, -1, .02], [A, 1, -88, 40, 1, .01]].forEach(([R, u, a, L, ls, g]) => { s += fid(R.at(Math.min(.99, u)).p, a, L, C, ls, g); });
    s += Gd.front(26, 5);
    // a fallen leaf, flat on the ground
    if (!K.mini) s += leafAt(K, [146, by - 4], -6, 30, 13, ["#b0a050", "#c8ba6c", "#86763a"], { o: { shape: FID, veins: 3, rib: "#e0d49a", tex: false, map: (q) => [q[0], by - 4 + (q[1] - (by - 4)) * .4] } });
    return s;
  });

  // ---------------------------------------------------------------- Strangler fig
  // Ficus (a strangler fig): it sprouts high on a host tree and sends roots down that wrap and fuse into a lattice
  // round the old trunk; here the host is a grey dead snag, the fig's crown of glossy leaves and little orange figs
  // on top. Standing in the forest floor.
  add("stranglerfig", { name: "Strangler fig", zone: "canopy", size: "l",
    fact: "A strangler fig starts life as a seed dropped high in another tree, then lets its roots down to the ground. Eventually it stands on its own, often hollow inside." },
  [240, 334], (K) => {
    // (redrawn 2026-12-30, batch 8) out of the bowl and onto the forest floor, and drawn so it can never be mistaken for
    // the Conservatory's great brown fig: the host is a dark grey dead tree whose broken, bare top still pokes out
    // above the fig's crown, and the fig is pale silver-tan: its roots pour down the host in a net, crossing and FUSING
    // where they touch (little swollen knots), flaring into the ground at the foot; thin new aerial roots dangle from
    // its branches, not yet reaching the soil; the crown is small glossy oval leaves with paired figs, orange and wine
    const X = 120, by = 326, Gd = ground(K, X, 332, 110, 12, { litter: [[18, 327, -20, "#8a6a3a"], [222, 328, 200, "#a07a44"], [190, 324, 160, "#b0874e"]] });
    const D = G.deep, Lf = G.leaf, HOST = ["#7f7a70", "#97928a", "#5f5b54"], RT = ["#b6ab92", "#cfc5ae", "#8a8068"];
    const so = (c, k = 1) => ({ n: 3, ll: 30 * k, lw: 10 * k, la: 58, g: .14, w: 2.2, tc: "#a69a80", c, o: { shape: "elliptic", veins: 0, ow: K.FW * .62 } });
    let s = Gd.back;
    // the host's broken top and one dead bare limb, behind the crown
    s += wood(K, [[[[X - 2, 120], [X - 6, 70], [X - 10, 24]], 22, 15], [[[X - 8, 64], [X - 34, 44], [X - 52, 22]], 6, 2.6], [[[X - 34, 44], [X - 40, 28]], 3, 1.6]], HOST, { bark: "plates" });
    s += K.F(`M${X - 18},${26} L${X - 14},${12} L${X - 9},${22} L${X - 5},${8} L${X - 1},${24}Z`, HOST[2]) + K.outline(`M${X - 18},${26} L${X - 14},${12} L${X - 9},${22} L${X - 5},${8} L${X - 1},${24}`, K.FW * .7);
    // the crown at the back (darker)
    const BK = [[86, 92], [158, 84]], FR = [[60, 118], [118, 92], [180, 112], [126, 128], [94, 126]];
    BK.forEach((c, i) => { s += sprig(K, c, -150, 38, so(D, i ? .9 : 1.05)) + sprig(K, c, -40, 32, so(D, i ? 1.05 : .85)) + sprig(K, c, -90, 28, so(D, .9)); });
    // the host trunk, dark grey, seen through the gaps in the net
    s += wood(K, [[[[X, by + 2], [119, 260], [121, 190], [X - 2, 120]], 34, 26]], HOST, { bark: "plates" });
    // the fig's roots, wrapping down round the host and fusing where they cross, flaring into the ground
    const roots = [
      [[[100, 136], [110, 164], [134, 190], [138, 222], [118, 256], [102, 290], [90, by + 2]], 7, 10], [[[146, 136], [130, 168], [106, 196], [104, 230], [126, 264], [146, by + 2]], 7, 10],
      [[[122, 132], [120, 176], [126, 214], [118, 262], [120, by + 2]], 5, 7], [[[104, 134], [92, 180], [96, 240], [78, by + 2]], 4.6, 8.6], [[[140, 134], [152, 190], [150, 250], [164, by + 2]], 4.6, 8.6],
      [[[98, 136], [122, 130], [146, 136]], 8, 8], [[[92, 210], [112, 222], [136, 214], [150, 224]], 3.4, 3.4], [[[94, 270], [118, 262], [146, 274]], 3.2, 3.2],
    ];
    s += wood(K, roots, RT);
    // the knots where the roots have fused (big only)
    if (!K.mini) [[127, 186], [109, 198], [134, 216], [114, 262], [144, 268]].forEach(([x, y]) => { s += `<ellipse cx="${x}" cy="${y}" rx="5.4" ry="2.6" fill="${RT[0]}" opacity=".95"/>` + K.L(`M${x - 4},${y + 1.4} Q${x},${y + 3} ${x + 4},${y + 1.4}`, RT[2], .8, .8); });
    // the branches out to the front of the crown
    s += wood(K, FR.map((c) => [[[X, 132], K.lerp([X, 132], c, .5).map((v, i) => v - (i ? 6 : 0)), c], 6, 2.6]), RT);
    // thin new aerial roots dangling from the branches, not yet down to the ground
    [[66, 120, 70], [178, 114, 86], [150, 122, 50], [88, 124, 40]].forEach(([x, y, L], i) => { s += K.stem([[x, y], [x + (i % 2 ? 3 : -3), y + L * .5], [x + (i % 2 ? 1 : -1), y + L]], 2.2, 1.2, RT[0], { ow: K.FW * .5 })
      + (K.mini ? "" : K.C(x + (i % 2 ? 1 : -1), y + L + 1, 1.3, "#d8c8a0")); });
    FR.forEach((c, i) => { const col = i % 2 ? Lf : ["#5c9858", "#80b674", "#3f6f40"]; s += sprig(K, c, c[0] < X ? -170 : c[0] > X + 20 ? -10 : -90, 30 + (i % 3) * 4, so(col, .9 + (i % 2) * .2)) + (i % 2 ? "" : sprig(K, c, c[0] < X ? -120 : -60, 30, so(col, 1.05))); });
    // little figs in pairs at the leaf joints
    [[70, 118], [124, 96], [172, 112], [100, 124], [150, 104]].forEach(([x, y], i) => { [0, 1].forEach((k) => { s += fruit(K, [x + 4 + k * 7, y + 5 + k * 2], 4.6, 5, 0, (i + k) % 2 ? "#8a3f5a" : "#d0703e", (i + k) % 2 ? "#a45a74" : "#e28a52", { ow: .75 }); }); });
    return s + Gd.front(40, 6, X);
  });

  // ---------------------------------------------------------------- Bamboo
  // Bambusoideae (redrawn 2026-12-30, batch 5): a clump growing from the forest floor. Tall jointed canes of different
  // heights and thicknesses, each NODE a swollen ridge with a pale powdery ring just below it; tan papery SHEATHS still
  // clasp the lowest nodes of the young canes. From the upper nodes, slim branches fan out holding sprays of narrow
  // pointed leaves that hang down like fingers. In front, a fat new SHOOT (a cone of overlapping brown husks) pushing
  // up out of the ground beside the canes: it grows into a cane in weeks.
  add("bamboo", { name: "Bamboo", zone: "canopy", size: "l",
    fact: "Bamboo is a giant grass, and some kinds grow almost a metre in a single day. You can nearly watch it happen." },
  [240, 340], (K) => {
    const X = 120, by = 334, n = K.n, Gd = window.PLANTS.bed(K, X, by, 104, 13, { litter: [[30, 328, -20], [204, 329, 200, "#b99a5a"], [184, 330, 160, "#c2a868"]] });
    const CU = ["#8fb35a", "#b0ce7c", "#5f7f36"], CU2 = ["#79a24c", "#97bd68", "#557632"], LV = ["#7fb259", "#a2cc7c", "#5a873a"], LB = ["#6a9c4a", "#88b866", "#4e7834"];
    const twig = (pts) => K.stem(pts, 1.8, .9, "#7d9a4c", { ow: K.FW * .5 });
    // a spray: a fine twig with narrow pointed leaves fanning from its tip and hanging down like fingers
    const spray = (p, a, nl, c, L = 32) => { const b = go(p, a, 14); return twig([p, K.lerp(p, b, .5).map((v, i) => v - (i ? 1.5 : 0)), b])
      + tuft(K, b, nl, L, 3.2, c, { shape: "lance", g: .8, a0: a - 40, a1: a + 40, veins: 0, ow: K.FW * .5 }); };
    // a cane: a straight tapering column; at each node a swollen ridge (a wider band, outlined), a pale ring under it
    const cane = (x, top, w, lean, c, sheaths) => { const pts = [[x, by - 3], [x + lean * .4, (by + top) / 2], [x + lean, top]], R = K.along(pts, 40);
      const d = K.taperD(pts, w, w * .7), seg = K.mini ? 42 : 30, Ln = by - top;
      let inside = K.F(K.taperD(pts.map((q) => [q[0] - w * .22, q[1]]), w * .34, w * .24), c[1]), nodes = "", nodeOut = [];
      for (let y = by - 22; y > top + 10; y -= seg * (1 - (by - y) / Ln * .25)) { const u = (by - y) / Ln, q = R.at(u), ww = (w + (w * .7 - w) * u) / 2;
        inside += K.F(`M${n(q.p[0] - ww - 1)},${n(y + 1.2)} H${n(q.p[0] + ww + 1)} V${n(y + 4.4)} H${n(q.p[0] - ww - 1)}Z`, "#c8d6a0", .8);
        nodeOut.push([q.p[0], y, ww]); }
      let o = K.F(d, c[0]) + K.clip(d, inside) + K.outline(d, K.OW * .55);
      nodeOut.forEach(([cx, y, ww]) => { const r = `M${n(cx - ww - 1.3)},${n(y - 1.4)} Q${n(cx)},${n(y - 2.6)} ${n(cx + ww + 1.3)},${n(y - 1.4)} L${n(cx + ww + 1.3)},${n(y + 1)} Q${n(cx)},${n(y + 2.2)} ${n(cx - ww - 1.3)},${n(y + 1)}Z`;
        o += K.F(r, c[2]) + K.outline(r, K.FW * .55); });
      // papery sheaths at the lowest nodes: a tan blade hugging the cane, its top tipped with a small pointed flap
      (sheaths || []).forEach((k) => { const q = nodeOut[k]; if (!q) return; const [cx, y, ww] = q, t = y - 26, sh = K.sm([[cx - ww - 1.6, y + 1], [cx - ww - .6, y - 12], [cx - 2, t], [cx + 2, t - 4], [cx + 3, t + 3], [cx + ww + .6, y - 12], [cx + ww + 1.6, y + 1]]);
        o += K.F(sh, "#cfae78") + K.clip(sh, K.F(`M${n(cx + 1)},${n(t - 8)} H${n(cx + ww + 4)} V${n(y + 4)} H${n(cx + 1)}Z`, "#b8935c", .8) + (K.mini ? "" : K.L(`M${n(cx - ww * .4)},${n(y)} L${n(cx - 1)},${n(t + 6)} M${n(cx + ww * .4)},${n(y)} L${n(cx + 1.4)},${n(t + 6)}`, "#a8844e", .8, .8))) + K.outline(sh, K.FW * .6); });
      return { s: o, R, nodes: nodeOut }; };
    let s = Gd.back, lv = "";
    // the back canes (darker), then the front ones: [x, top, width, lean, colours, sheathed nodes]
    const canes = [[98, 80, 13, -6, CU2], [150, 98, 12, 6, CU2], [124, 56, 15, 0, CU], [78, 130, 11, -10, CU, [0]], [170, 146, 11, 10, CU], [140, 190, 9, 4, CU, [0, 1]]];
    canes.forEach(([x, t, w, l, c, sh], i) => { const C = cane(x, t, w, l, c, sh); s += C.s;
      const e = C.R.at(1), tip = [e.p[0] + e.T[0] * 18 + l * .2, e.p[1] + e.T[1] * 18]; lv += twig([e.p, tip]) + spray(tip, -90 + l * 2, 4, i < 2 ? LB : LV, 28);
      // branches at the upper nodes, fanning outwards (left canes to the left, right ones to the right)
      C.nodes.slice(-4).forEach((q, j) => { const sd = (i + j) % 2 ? 1 : -1, out = x < X - 20 && sd > 0 ? -60 : x > X + 20 && sd < 0 ? -120 : sd > 0 ? -28 : -152;
        lv += spray([q[0] + sd * q[2] * .6, q[1]], out, j % 2 ? 4 : 5, i < 2 ? LB : LV); }); });
    // the new shoot: a fat cone of overlapping husks pushing out of the ground, the tips of the husks pointing up
    const shoot = (x, h, w) => { let o = ""; const rows = K.mini ? 4 : 6;
      for (let r = 0; r < rows; r++) { const t = r / rows, y0 = by - 2 - h * t, ww = w * (1 - t * .78), y1 = y0 - h / rows * 1.9;
        const sc = K.sm([[x - ww, y0 + 1], [x - ww * .7, y0 - (y0 - y1) * .5], [x - ww * .1, y1], [x + ww * .1, y1 - 1], [x + ww * .7, y0 - (y0 - y1) * .5], [x + ww, y0 + 1]]);
        o += K.F(sc, r === rows - 1 ? "#9aa552" : r % 2 ? "#9a7046" : "#86603c") + K.clip(sc, K.F(`M${n(x)},${n(y1 - 4)} H${n(x + ww + 2)} V${n(y0 + 3)} H${n(x)}Z`, "#6e4c30", .6) + (K.mini ? "" : K.L(`M${n(x - ww * .5)},${n(y0)} L${n(x - ww * .14)},${n(y1 + 3)}`, "#b08a5c", .8, .8))) + K.outline(sc, K.FW * .7); }
      return o + K.stem([[x, by - h - 2], [x + 1, by - h - 10]], 2.2, .8, "#9aa552", { ow: K.FW * .5 }); };
    return s + lv + shoot(50, 46, 14) + Gd.front(22, 5, 50) + Gd.front(70, 6, X + 4);
  });

  // ---------------------------------------------------------------- Cinnamon
  // Cinnamomum verum (redrawn 2026-12-30): a small bushy tree on warm cinnamon-brown bark that flakes in papery curls.
  // Its signature is in the leaves: thick, glossy and held in pairs, each marked by THREE long veins running from the
  // base to the tip; the new leaves come in limp, hanging FLUSHES of bright red at the branch ends. On the ground, two
  // rolled quills of the dried inner bark (the cinnamon sticks). Grown in the ground.
  add("cinnamon", { name: "Cinnamon tree", zone: "under", size: "m",
    fact: "Cinnamon sticks are curls of the tree's inner bark, rolled up as they dry in the sun. Ancient Egyptians prized it more than gold." },
  [224, 270], (K) => {
    const X = 112, by = 262, Gd = ground(K, X, by, 92, 12, { litter: [[196, 258, 200, "#b0563e"]] });
    const D = ["#2f6a45", "#4f8a5f", "#1f4c31"], LF = ["#3a7a4e", "#5c9a68", "#285a38"], RD = ["#c4574a", "#dc7d68", "#8f3a2e"], PK2 = ["#cf7a5c", "#e39a7e", "#9a4a36"];
    // one glossy leaf with its three veins from the base (and a short stalk)
    const leaf3 = (p, a, L, c, ls, g = .1, wk = .24) => { const st = go(p, a, 3);
      const three = (S) => { let v = ""; for (const sd of [1, -1]) { const q = []; for (let i = 0; i <= 12; i++) { const u = .05 + .85 * i / 12, A = S.R.at(u), hw = sd > 0 ? S.hwA : S.hwB; q.push(S.map(off(A, sd, hw(u) * (.62 - .25 * u)))); } v += K.sm(q, false) + " "; }
        return K.L(v, c[2], K.mini ? 1.2 : 1, .9) + (K.mini ? "" : `<g transform="translate(.9,.6)">${K.L(v, mix(c[1], "#fffdf8", .3), .7, .7)}</g>`); };
      return K.stem([p, st], 1.5, 1.2, "#8a5a44", { ow: K.FW * .45 }) + leafAt(K, st, a, L, L * wk, c, { g, o: { shape: "elliptic", lightSide: ls, veins: 0, inside: three, rw: 1.1, tex: false } }); };
    // a twig with leaves in opposite pairs, ending in either a green pair or a limp red flush
    const twig = (base, ang, len, c, flush, L = 30) => { const pts = arc(base, ang, len, 8, 4), R = K.along(pts, 24); let o = K.stem(pts, 2.4, 1.2, "#8a5a44", { ow: K.FW * .55 });
      [.35, .75].forEach((u, i) => { const A = R.at(u), sc = 1 - i * .12; o += leaf3(A.p, A.ang - 62, L * sc, c, -1, .12) + leaf3(A.p, A.ang + 62, L * sc, c, 1, .12); });
      const e = R.at(1).p;
      if (flush) { const f = flush === 2 ? PK2 : RD; const st = go(e, R.at(1).ang, 5); o += K.stem([e, st], 1.4, 1, "#b0563e", { ow: K.FW * .45 }); [[132, .8], [52, .8], [108, .92], [78, .9]].forEach(([a, k], i) => { o += leaf3(st, a, L * k, f, a > 90 ? 1 : -1, .02, .17); }); }
      else o += leaf3(e, R.at(1).ang - 24, L * .8, c, -1, .1) + leaf3(e, R.at(1).ang + 24, L * .8, c, 1, .1);
      return o; };
    let s = Gd.back;
    // back twigs
    s += twig([84, 120], -150, 40, D, 0) + twig([142, 112], -30, 40, D, 0) + twig([112, 70], -112, 30, D, 0);
    // the trunk, forking low into three limbs, cinnamon brown
    const BC = ["#a0603a", "#bb7a50", "#74402a"];
    s += wood(K, [[[[X, by - 2], [X - 1, 220], [X, 190]], 16, 12], [[[X - 2, 194], [96, 160], [84, 120], [72, 96]], 9, 4], [[[X + 2, 194], [130, 160], [142, 112], [152, 92]], 9, 4], [[[X, 192], [112, 140], [114, 64]], 9, 3.6],
      [[[90, 150], [66, 140], [48, 140]], 4, 2], [[[134, 146], [160, 136], [178, 140]], 4, 2]], BC, { bark: "plates" });
    // the front twigs: green pairs, with red flushes hanging at some tips
    s += twig([48, 140], 170, 16, LF, 1) + twig([178, 140], 10, 14, LF, 2) + twig([72, 96], -140, 30, LF, 0) + twig([152, 92], -40, 30, LF, 1);
    s += twig([114, 66], -90, 24, LF, 2, 26) + twig([84, 122], 170, 30, D, 0) + twig([142, 114], 10, 30, D, 0) + twig([112, 150], -150, 22, LF, 0, 26) + twig([112, 140], -30, 22, LF, 0, 26);
    // two cinnamon quills on the ground: rolled bark tubes with a scroll at the end
    const quill = (x, y, l, a) => { const e = go([x, y], a, l), d = K.taperD([[x, y], e], 5.4, 5.4);
      return K.F(d, "#a8643c") + K.clip(d, K.L(`M${K.pt(go([x, y - 1], a, 2))} L${K.pt(go([e[0], e[1] - 1], a, -2))}`, "#c78a5c", 1.4, .9)) + K.outline(d, K.FW * .55)
        + `<ellipse cx="${K.n(e[0])}" cy="${K.n(e[1])}" rx="2.4" ry="2.8" fill="#8a4e2c" stroke="${K.INK}" stroke-width="${K.n(K.FW * .5)}"/>` + (K.mini ? "" : K.L(`M${K.n(e[0] - 1.2)},${K.n(e[1])} q1.2,-1.6 1.8,.2`, "#c78a5c", .7, 1)); };
    s += Gd.front(30, 4) + quill(150, by - 4, 30, -4) + quill(156, by - 9, 26, -10);
    return s;
  });

  // ================================================================ BATCH 3: living fossils, conifers and dry-land trees

  // ---------------------------------------------------------------- Sago palm
  // Cycas revoluta: not a palm at all but a cycad, one of the oldest seed plants: a short shaggy trunk of old leaf
  // bases and a stiff rosette of glossy dark feather fronds, the newest standing upright in the middle. Indigo pot.
  add("sagopalm", { name: "Sago palm (cycad)", zone: "floor", size: "m",
    fact: "Cycads like this were already old when the dinosaurs were young. It grows one new ring of fronds a year, all at once, like opening an umbrella." },
  [240, 196], (K) => {
    // (redrawn 2026-12-30, batch 4) out of its pot and grown in the ground like an old garden cycad: a taller, stout,
    // shaggy trunk of diamond-shaped old leaf bases, a full crown of stiff glossy feather fronds (an older ring arching
    // down behind, the newer ring standing up and out in front), and in the middle of the crown a female plant's
    // golden felted seed head with its big orange seeds peeping out
    const Gd = window.PLANTS.bed(K, 120, 194, 112, 12, { litter: [[22, 189, -20], [216, 190, 200, "#b99a5a"], [186, 187, 160, "#8a6a3a"]] }), by = 186;
    const C = ["#3f7a50", "#5c9767", "#2c5a3a"], CB = ["#346a44", "#4f8559", "#244c31"];
    const top = [120, by - 50];
    const fr = (a, L, droop, c, ls) => K.frond2(arc(top, a, L, droop, 8), { w: 10, n: Math.round(L / 5.6), depth: .82, lean: .75, col: c[0], light: c[1], vein: c[2], lightSide: ls, ow: K.FW * .62,
      prof: TB([[0, .3], [.12, .8], [.5, 1], [.85, .7], [1, .2]]) });
    let s = Gd.back;
    // the older ring, behind and arching down
    [[-160, 92, 70, CB, 1], [-20, 92, 70, CB, -1], [-136, 86, 44, CB, 1], [-44, 86, 44, CB, -1], [-112, 80, 24, CB, 1], [-68, 80, 24, CB, -1]].forEach(([a, L, d, c, ls]) => { s += fr(a, L, d, c, ls); });
    // the shaggy trunk of old leaf bases, a little wider at the foot
    const tr = K.sm([[98, by + 2], [100, by - 16], [102, by - 36], [106, by - 52], [134, by - 52], [138, by - 36], [140, by - 16], [142, by + 2]]);
    let tin = K.F(`M92,${by - 60} H116 V${by + 4} H92Z`, "#8a6a48");
    for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) { const x = 100 + c * 8 + (r % 2 ? 4 : 0), y = by - 2 - r * 8; tin += K.L(`M${x - 4},${y} L${x},${y - 5} L${x + 4},${y}`, "#5f4630", K.mini ? 1.2 : 1, .85); }
    s += K.F(tr, "#7a5c40") + K.clip(tr, tin) + K.outline(tr, K.FW * .85);
    // the newer ring in front, standing up and out
    [[-176, 88, 66, C, 1], [-4, 88, 66, C, -1], [-148, 84, 36, C, -1], [-32, 84, 36, C, 1], [-122, 74, 14, C, 1], [-58, 74, 14, C, -1]].forEach(([a, L, d, c, ls]) => { s += fr(a, L, d, c, ls); });
    // the golden seed head: a felted dome of seed leaves, orange seeds tucked in round its rim
    const sh = K.sm([[98, top[1] + 4], [101, top[1] - 5], [109, top[1] - 11], [120, top[1] - 13], [131, top[1] - 11], [139, top[1] - 5], [142, top[1] + 4]]);
    s += K.F(sh, "#c9a15a") + K.clip(sh, K.F(`M120,${top[1] - 20} H144 V${top[1] + 6} H120Z`, "#b38a48") + (K.mini ? "" : K.L(`M106,${top[1] - 2} Q110,${top[1] - 12} 116,${top[1] - 15} M114,${top[1]} Q118,${top[1] - 10} 122,${top[1] - 16} M124,${top[1]} Q126,${top[1] - 10} 130,${top[1] - 14} M132,${top[1] - 1} Q134,${top[1] - 8} 136,${top[1] - 10}`, "#a07a3c", 1, .8))) + K.outline(sh, K.FW * .8);
    (K.mini ? [[106, top[1] + 2], [120, top[1] + 3], [134, top[1] + 2]] : [[103, top[1] + 2], [110, top[1] + 4], [117, top[1] + 3], [124, top[1] + 4], [131, top[1] + 3], [138, top[1] + 2]]).forEach(([x, y]) => { s += `<ellipse cx="${x}" cy="${y}" rx="${K.mini ? 3.4 : 2.8}" ry="${K.mini ? 2.6 : 2.2}" fill="#e07a3a" stroke="${K.INK}" stroke-width="${K.n(K.FW * .6)}"/>`; });
    return s + Gd.front(30, 6, 120);
  });

  // ---------------------------------------------------------------- Wollemi pine
  // Wollemia nobilis (redrawn 2026-12-30): a "living fossil" conifer known only from fossils until 1994. What makes it
  // a Wollemi and not a Norfolk pine: it grows SEVERAL trunks from one base (it coppices), its dark bark is covered in
  // knobbly bubbles ("coco pops" bark), and its branches do not branch: each is one long flat strap of ferny dark
  // blue-green leaves in two rows, arching out irregularly (no neat tiers). Green seed cones stand at the top, slim
  // brown pollen cones hang lower down. Grown in the ground among sandstone rocks, as in its canyon.
  add("wollemi", { name: "Wollemi pine", zone: "canopy", size: "l", rare: true,
    fact: "A living fossil: scientists knew it only from 90-million-year-old fossils until a park ranger found real ones growing in a hidden canyon in 1994." },
  [210, 320], (K) => {
    const by = 312, Gd = ground(K, 105, by, 92, 12, { litter: [[26, 308, -10, "#8a7a4e"]] });
    const C = ["#467a5e", "#699c7e", "#2f5a44"], CB = ["#37644e", "#527f68", "#264a39"], NU = ["#6f9c68", "#8fbb84", "#4f7a4a"];
    // one branch: a flat strap of two-ranked leaves, scarcely cut (so it reads as a ferny ribbon, not a bottlebrush)
    const strap = (p, a, L, droop, c, w = 7.6) => K.frond2(arc(p, a, L, droop, 7), { w, n: Math.round(L / 4.4), depth: .5, lean: .5, col: c[0], light: c[1], vein: c[2],
      lightSide: Math.cos(rad(a)) < 0 ? 1 : -1, ow: K.FW * .52, prof: TB([[0, .35], [.08, .85], [.3, 1], [.8, .95], [.94, .6], [1, .2]]) });
    let s = Gd.back;
    // sandstone rocks of the canyon floor
    const rock = (pts, c) => { const d = K.sm(pts); return K.F(d, c[0]) + K.clip(d, K.F(`M0,${Math.min(...pts.map((q) => q[1])) - 2} H${Math.max(...pts.map((q) => q[0]))} V${Math.min(...pts.map((q) => q[1])) + 4} H0Z`, c[1]) + K.L(K.sm(pts.slice(1, 4).map((q) => [q[0] + 3, q[1] + 4]), false), c[2], 1, .7)) + K.outline(d, K.FW * .75); };
    s += rock([[16, by - 2], [18, by - 12], [30, by - 18], [44, by - 14], [48, by - 2]], ["#c2a27a", "#d6ba92", "#9a7c58"]) + rock([[168, by - 2], [172, by - 10], [184, by - 14], [196, by - 8], [198, by - 2]], ["#b8987a", "#cdb092", "#957658"]);
    // straps at the back, darker
    [[[105, 70], -150, 50, 40], [[105, 88], -30, 54, 46], [[105, 132], -160, 58, 56], [[105, 150], -22, 60, 54], [[80, 150], -150, 46, 50], [[136, 176], -30, 44, 46], [[105, 200], -168, 52, 60], [[105, 214], -10, 50, 60]]
      .forEach(([p, a, L, d]) => { s += strap(p, a, L, d, CB); });
    // the trunks, several from one base, with their bubble bark
    const BC = ["#5e4232", "#77563f", "#43301f"];
    const trunks = [[[[104, by + 1], [104, 240], [106, 150], [105, 44]], 14, 4], [[[98, by + 1], [92, 260], [80, 200], [70, 140]], 9, 3.2], [[[112, by + 1], [120, 270], [134, 220], [142, 168]], 8.4, 3], [[[108, by + 1], [110, 290], [112, 272]], 5, 3]];
    const bub = (pts, w0, w1) => { const R = K.along(pts, 40); let o = ""; const nb = Math.round(R.len / (K.mini ? 8 : 5.2));
      for (let i = 0; i < nb; i++) { const u = (i + .5) / nb, a = R.at(u), w = (w0 + (w1 - w0) * u) / 2; for (let j = -1; j <= 1; j++) { if (K.mini && j) continue;
        const k = j * .55 + (hash(i * 3 + j + pts[0][0]) - .5) * .3, q = off(a, 1, k * w), r = Math.max(1, w * .3) * (.8 + .4 * hash(i + j * 7));
        o += `<circle cx="${K.n(q[0])}" cy="${K.n(q[1])}" r="${K.n(r)}" fill="${BC[1]}" stroke="${BC[2]}" stroke-width="${K.n(K.mini ? .9 : .6)}"/>`; } }
      return o; };
    s += K.unite(trunks.map(([pts, w0, w1]) => [K.taperD(pts, w0, w1), BC[0], bub(pts, w0, w1)]), K.OW * .42);
    // the front straps, arching out at uneven heights from all three trunks
    [[[70, 142], -130, 44, 30], [[70, 150], 170, 46, 46], [[80, 186], -168, 54, 56], [[142, 170], -50, 42, 30], [[142, 178], 8, 46, 48], [[136, 204], -4, 44, 52],
     [[105, 60], -120, 40, 26], [[105, 64], -58, 42, 30], [[105, 104], -170, 56, 52], [[105, 116], -6, 56, 50], [[90, 236], -172, 46, 60], [[114, 246], -6, 44, 60]]
      .forEach(([p, a, L, d]) => { s += strap(p, a, L, d, C); });
    // the pale new growth on the leader
    s += strap([105, 48], -90, 30, 4, NU, 5.2);
    // green seed cones standing on upper strap tips (scaly balls), slim brown pollen cones hanging lower down
    const seedCone = (c, r) => fruit(K, c, r * .9, r, 0, "#7f9a52", "#98b46a", { marks: K.mini ? "" : K.L(`M${K.n(c[0] - r)},${K.n(c[1] - r * .3)} L${K.n(c[0] + r)},${K.n(c[1] + r * .5)} M${K.n(c[0] - r)},${K.n(c[1] + r * .4)} L${K.n(c[0] + r)},${K.n(c[1] - r * .4)} M${K.n(c[0] - r * .2)},${K.n(c[1] - r)} L${K.n(c[0] + r * .4)},${K.n(c[1] + r)}`, "#5f7a3a", .8, .8) });
    const pollen = (p, a, l) => { const e = go(p, a, l); return K.stem([p, K.lerp(p, e, .5), e], 3.2, 2.8, "#8a5a3a", { band: "#a8744e", ow: K.FW * .55 }); };
    const tip = (p, a, L, d) => arc(p, a, L, d, 7).pop();
    const t1 = tip([105, 60], -120, 40, 26), t2 = tip([105, 64], -58, 42, 30), t3 = tip([70, 142], -130, 44, 30), t4 = tip([142, 170], -50, 42, 30);
    const t5 = tip([142, 178], 8, 46, 48);
    s += seedCone([t2[0] - 1, t2[1] - 6], 6.2) + seedCone([t5[0] + 2, t5[1] - 5], 5.4);
    s += pollen(t3, 96, 11) + pollen(t4, 84, 11);
    return s + Gd.front(26, 4, 106);
  });

  // ---------------------------------------------------------------- Dragon tree
  // Dracaena draco: a stout pale trunk that forks again and again, each fork ending in a dense tuft of stiff blue-green
  // sword leaves, together an umbrella. Cut, its sap bleeds red ("dragon's blood"). In a sandy bed.
  add("dragontree", { name: "Dragon tree", zone: "dry", size: "l",
    fact: "Scratch its bark and it bleeds a deep red resin called dragon's blood, once used as a dye and a violin varnish. It branches only after it flowers." },
  [250, 280], (K) => {
    // (redrawn 2026-12-30, batch 6: out of the bowl into a bed of desert sand, a taller stouter trunk that flares at the
    // foot, a skirt of dry old leaves under two of the tufts, a cluster of orange berries, and on the trunk a scratch
    // bleeding a bead of red resin, the dragon's blood)
    const Sd = window.PLANTS.bed(K, 125, 278, 104, 12, { col: "#dcbc84", light: "#ead1a0", fleck: "#c4a06a" }), by = 270, C = ["#6c9a86", "#8fb8a4", "#4b7563"], CB = ["#5d8a77", "#7ba792", "#40685a"];
    const rose = (c, cols, k = 1) => tuft(K, c, K.mini ? 10 : 13, 30 * k, 3.2 * k, cols, { shape: "lance", g: .12, a0: -200, a1: 20, veins: 0, ow: K.FW * .55 });
    const ends = [[50, 106], [84, 82], [124, 70], [166, 82], [202, 104], [104, 96], [146, 98]];
    let s = Sd.back;
    [[70, 84], [186, 86], [124, 58]].forEach((c) => { s += rose(c, CB, .9); });
    // the dry old leaves hanging down under two tufts
    [[50, 106], [202, 104]].forEach(([x, y], j) => { for (let i = 0; i < (K.mini ? 3 : 5); i++) { const a = 70 + (i - 2) * 16 + (j ? -6 : 6);
      s += leafAt(K, [x + (i - 2) * 2, y + 2], a, 22, 2.6, ["#b09868", "#c6b082", "#8a7448"], { o: { shape: "lance", veins: 0, ow: K.FW * .5, edge: false, tex: false } }); } });
    s += wood(K, [[[[125, by + 2], [124, 220], [125, 160]], 40, 24], [[[125, 162], [100, 140], [84, 82]], 13, 7], [[[125, 162], [150, 140], [166, 82]], 13, 7], [[[100, 138], [70, 124], [50, 106]], 9, 5],
      [[[150, 138], [182, 122], [202, 104]], 9, 5], [[[124, 160], [124, 110], [124, 70]], 12, 7], [[[118, 150], [108, 122], [104, 96]], 8, 5], [[[132, 150], [142, 124], [146, 98]], 8, 5]], ["#a8a294", "#c2bcae", "#7f796c"]);
    ends.forEach((c, i) => { s += rose(c, i % 2 ? CB : C); });
    // orange berries hanging in a loose cluster under one tuft
    s += K.stem([[150, 102], [154, 116], [156, 128]], 1.6, 1.2, "#8a7a4a", { ow: K.FW * .5 });
    [[152, 120, 3], [158, 124, 3.2], [154, 130, 3.2], [160, 132, 2.8], [148, 127, 2.8]].forEach(([x, y, r]) => { s += `<circle cx="${x}" cy="${y}" r="${K.n(r * (K.mini ? 1.2 : 1))}" fill="#e8893a" stroke="${K.INK}" stroke-width="${K.n(K.FW * .55)}"/>`; });
    // the scratch on the trunk with its bead of red resin
    const sc = K.sm([[117, 216], [121, 213.6], [124.4, 215.4], [122.6, 219.6], [119, 219.4]]);
    s += K.F(sc, "#8e2e2c") + K.outline(sc, K.FW * .5) + `<path d="M120.4,219.4 Q120,223.6 121.4,225.6 Q123,223.4 122,219.4Z" fill="#8e2e2c" stroke="${K.INK}" stroke-width="${K.n(K.FW * .45)}"/>`;
    s += Sd.front(40, 6, 125);
    if (!K.mini) s += [[40, 272, 4], [200, 273, 4.6], [182, 266, 2.6]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${K.n(r * .62)}" fill="#b9ab96" stroke="${K.INK}" stroke-width="${K.n(K.FW * .7)}"/>`).join("");
    return s;
  });

  // a forest-floor bed for trees grown in the ground (no pot): a low mound of dark earth with a few fallen leaves on it.
  // Returns { back (draw first), front(w, h) (a low lip over the stem bases so the plant grows OUT of the ground) }
  function ground(K, cx, by, rx, hh, f = {}) {
    const n = K.n, col = f.col || "#7a5a40", lt = f.light || "#93714f", x0 = cx - rx, x1 = cx + rx, top = by - hh;
    const d = `M${n(x0)},${n(by)} C${n(x0 + rx * .14)},${n(top + hh * .1)} ${n(cx - rx * .45)},${n(top)} ${n(cx)},${n(top)} C${n(cx + rx * .45)},${n(top)} ${n(x1 - rx * .14)},${n(top + hh * .1)} ${n(x1)},${n(by)}Z`;
    const litter = (f.litter || []).map(([x, y, a, c]) => { const e = [x + Math.cos(rad(a)) * 7, y + Math.sin(rad(a)) * 7]; return K.F(K.leafShape([[x, y], K.lerp([x, y], e, .5), e], 2.6, { shape: "elliptic", N: 8 }).d, c || "#a88a4e"); }).join("");
    const back = `<ellipse cx="${n(cx)}" cy="${n(by + .6)}" rx="${n(rx * .98)}" ry="2.4" fill="#5a3e2a" opacity=".16"/>` + K.F(d, col)
      + K.clip(d, K.F(`M${n(x0)},${n(top - 2)} H${n(cx + rx * .1)} V${n(top + hh * .45)} H${n(x0)}Z`, lt, .7) + (K.mini ? "" : K.speckle(x0, x1, top, by, 5.4, "#9a7a58", .7, .6)) + litter) + K.outline(d, K.OW * .8);
    const front = (w, h, c = cx) => { const t = `M${n(c - w)},${n(by)} C${n(c - w * .7)},${n(by - h)} ${n(c - w * .3)},${n(by - h * 1.08)} ${n(c)},${n(by - h * 1.08)} C${n(c + w * .3)},${n(by - h * 1.08)} ${n(c + w * .7)},${n(by - h)} ${n(c + w)},${n(by)}`;
      return K.F(t + "Z", col) + K.clip(t + "Z", K.mini ? "" : K.speckle(c - w, c + w, by - h * 1.1, by, 5.4, "#9a7a58", .7, .6)) + K.L(t, K.INK, K.FW * .6, .9); };
    return { back, front, top };
  }

  // ---------------------------------------------------------------- Kapok tree
  // Ceiba pentandra (redrawn 2026-12-30): the giant of the rainforest as a young tree growing straight from the forest
  // floor: the trunk flares into tall plank BUTTRESS roots, it is studded with fat conical prickles, the branches stand
  // out level in tiers, and every leaf is a hand (PALMATE): five to seven slim leaflets fanning from the end of a long
  // stalk, with gaps between them. On the ground, a split pod spilling its silky kapok fluff.
  add("kapok", { name: "Kapok tree (seedling)", zone: "under", size: "m",
    fact: "Grown up, a kapok can tower over the whole rainforest. The fluffy fibre in its pods is so light it was once used to stuff life jackets." },
  [214, 260], (K) => {
    const X = 107, by = 252, Gd = ground(K, X, by, 96, 12, { litter: [[30, 246, -20], [186, 247, 200, "#b99a5a"]] });
    const C = ["#5a9150", "#7db26a", "#3f6f3c"], CB = ["#4a7f45", "#679a5a", "#35613a"], BK = ["#9aa184", "#b6bb9c", "#737a5f"];
    // a palmate leaf: a long stalk from p, then n slim leaflets radiating from its end (fan spread sp degrees round ang)
    const hand = (p, ang, st, R, cols, n = 5, sp = 200) => { const c = go(p, ang, st); let o = K.stem([p, K.lerp(p, c, .5).map((v, i) => v - (i ? 2 : 0)), c], 1.6, 1.2, "#8a9a5a", { ow: K.FW * .45 });
      const L = []; for (let i = 0; i < n; i++) L.push(i); L.sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
      L.forEach((i) => { const t = i / (n - 1), a = ang - sp / 2 + sp * t, l = R * (1 - .34 * Math.abs(t - .5) * 2), b = go(c, a, 2.2);
        o += leafAt(K, b, a, l, l * .22, cols, { g: .1 + .16 * Math.abs(Math.cos(rad(a))), o: { shape: "elliptic", lightSide: t < .5 ? 1 : -1, veins: 3, ow: K.FW * .55, edge: !K.mini } }); });
      return o + K.C(c[0], c[1], 1.7 * (K.mini ? 1.2 : 1), cols[2]); };
    let s = Gd.back;
    // the hands at the back (darker), behind the wood
    s += hand([44, 150], -120, 10, 24, CB) + hand([172, 140], -60, 10, 24, CB) + hand([107, 56], -90, 8, 22, CB, 7, 200);
    // trunk, level branches in tiers, and the buttresses, ONE woody body
    const limbs = [[[[X, by - 3], [X, 180], [X + .6, 110], [X, 54]], 21, 5.4], [[[X, 162], [76, 158], [44, 150]], 5.4, 2.2], [[[X, 150], [142, 146], [172, 140]], 5.4, 2.2],
      [[[X, 118], [82, 112], [58, 104]], 4.4, 1.9], [[[X, 110], [134, 104], [156, 96]], 4.4, 1.9], [[[X, 80], [92, 74], [78, 66]], 3.4, 1.6], [[[X, 76], [122, 70], [136, 62]], 3.4, 1.6]];
    // buttresses: thin planks that flare from the trunk down into the soil, side ones in silhouette, one facing us
    const flank = (sd, h, out) => K.sm([[X + sd * 6, by - h], [X + sd * 8.5, by - h * .62], [X + sd * out * .55, by - h * .22], [X + sd * out, by - 1.5], [X + sd * out * .7, by - 1.5], [X + sd * 4, by - 1.5]]);
    const B1 = flank(-1, 66, 44), B2 = flank(1, 58, 40), BF = K.sm([[X - 4, by - 52], [X - 3, by - 30], [X - 9, by - 8], [X - 16, by - 1.5], [X + 2, by - 1.5], [X + 3, by - 24], [X + 2, by - 50]]);
    const prickle = (x, y, sd, k = 1) => { const b0 = [x, y - 2.4 * k], b1 = [x, y + 2.4 * k], tip = [x + sd * 5 * k, y - 1.8 * k], d = `M${K.pt(b0)} Q${K.pt([x + sd * 2.4 * k, y - 2.4 * k])} ${K.pt(tip)} Q${K.pt([x + sd * 2.6 * k, y + 1 * k])} ${K.pt(b1)}Z`;
      return K.F(d, "#a9ae92") + K.clip(d, K.F(`M${x - 6},${y - 6} H${x + 8} V${y - .6} H${x - 6}Z`, "#c2c6ab")) + K.outline(d, K.FW * .55); };
    // a prickle on the face of the trunk, seen end on: a fat cone pointing up and out
    const cone = (x, y, k = 1) => { const d = `M${x - 3 * k},${y + 2 * k} Q${x - 2.4 * k},${y - 1.6 * k} ${x + .6 * k},${y - 4.6 * k} Q${x + 2.6 * k},${y - 1.2 * k} ${x + 3 * k},${y + 2 * k} Q${x},${y + 3.2 * k} ${x - 3 * k},${y + 2 * k}Z`;
      return K.F(d, "#a9ae92") + K.clip(d, K.F(`M${x - 4 * k},${y - 6 * k} H${x + .4 * k} V${y + 4 * k} H${x - 4 * k}Z`, "#c4c8ad")) + K.outline(d, K.FW * .5); };
    s += K.F(B1, BK[2]) + K.outline(B1, K.FW * .8);
    s += wood(K, limbs, BK);
    s += K.F(B2, BK[0]) + K.clip(B2, K.F(K.sm([[X + 6, by - 58], [X + 8, by - 36], [X + 22, by - 10], [X + 26, by - 6], [X + 12, by - 30]]), BK[1], .8)) + K.outline(B2, K.FW * .8);
    s += K.F(B1, BK[0]) + K.clip(B1, K.F(K.sm([[X - 6, by - 64], [X - 9, by - 40], [X - 26, by - 12], [X - 30, by - 8], [X - 12, by - 34]]), BK[1], .8)) + K.outline(B1, K.FW * .8);
    // the buttress facing us: a lit plank edge with its shadow beside it, inked only where it meets the ground
    s += K.F(BF, BK[1]) + K.clip(BF, K.F(`M${X + 1},${by - 60} H${X + 12} V${by + 4} H${X + 1}Z`, BK[2], .7)) + K.L(`M${X - 3.5},${by - 50} Q${X - 3},${by - 30} ${X - 9},${by - 8} Q${X - 12},${by - 2} ${X - 16},${by + 1}`, K.INK, K.FW * .55, .9);
    // prickles: fat cones on the trunk edges and the face, staggered, thinning out up the trunk
    [[X - 8.2, 214, -1], [X + 7.8, 200, 1], [X - 7.6, 182, -1], [X + 7, 168, 1], [X - 6.6, 142, -1], [X + 6, 126, 1], [X - 5.4, 100, -1], [X + 4.8, 90, 1]].forEach(([x, y, sd], i) => { if (K.mini && i % 2) return; s += prickle(x, y, sd, 1 - (214 - y) / 300); });
    [[X - 1, 206], [X + 3, 186], [X - 2, 158], [X + 2, 134], [X - 1, 112], [X - 22, by - 22], [X + 24, by - 20]].forEach(([x, y], i) => { if (K.mini && i % 2) return; s += cone(x, y, i > 4 ? .8 : 1 - (210 - y) / 320); });
    // the split pod on the forest floor, its cream fluff spilling out
    // the pod: a long brown husk split open into two curled-back halves, a wispy tuft of fluff (many fine scallops) between
    const half = (sd) => K.sm([[150, by - 4], [162, by - 1 + sd * 1], [178, by - 1 + sd * 1], [192, by - 5], [180, by - 5 - sd * 3], [162, by - 6 - sd * 3]]);
    let fl = []; for (let i = 0; i <= 8; i++) { const t = i / 8, x = 152 + 40 * t, h = 6 + 9 * Math.sin(Math.PI * Math.min(1, t * 1.08)) + (i % 2 ? 1.4 : 0); fl.push([x, by - 6 - h]); }
    const fluff = K.sm([[150, by - 6]].concat(fl, [[192, by - 6]]));
    s += K.F(half(1), "#6b4e32") + K.outline(half(1), K.FW * .6) + K.F(fluff, "#efe6d2") + K.clip(fluff, K.F(`M150,${by - 40} H200 V${by - 15} H150Z`, "#f6efe0") + (K.mini ? "" : K.L(`M156,${by - 10} q6,-4 11,-1 M168,${by - 16} q6,-4 12,0 M180,${by - 11} q5,-3 9,0`, "#d2c6ae", .8, .9))) + K.outline(fluff, K.FW * .5);
    s += K.F(half(-1), "#8a6a46") + K.clip(half(-1), K.L(`M154,${by - 3} Q170,${by - 1} 188,${by - 4}`, "#a8855c", 1, .8)) + K.outline(half(-1), K.FW * .6);
    if (!K.mini) s += K.L(`M186,${by - 22} q4,-3 7,-1 M192,${by - 28} q3,-2 6,0`, "#d2c6ae", 1.1, .9);
    // the front hands, out at the branch ends and on top
    s += hand([58, 104], -150, 10, 23, C) + hand([156, 96], -30, 10, 23, C) + hand([78, 66], -128, 8, 20, C, 7, 210) + hand([136, 62], -52, 8, 20, C, 7, 210);
    s += hand([44, 150], 176, 8, 22, C) + hand([172, 140], 4, 8, 22, C) + hand([107, 54], -90, 12, 20, C, 7, 200);
    return s + Gd.front(50, 5);
  });

  // ---------------------------------------------------------------- Baobab (young)
  // Adansonia digitata: a fat bottle-shaped trunk (it stores water), short twisty branches at the top like roots in the
  // air, small hand-shaped leaves, and a velvety oval fruit hanging on a long stalk. In a terracotta pot of sand.
    add("baobab", { name: "Baobab", zone: "dry", size: "m",
    fact: "Baobabs store thousands of litres of water in their fat trunks, and some have lived for over 2,000 years. The legend says it was planted upside down." },
  [220, 232], (K) => {
    // (redrawn 2026-12-30, batch 7) out of its pot and into the dry house's sand: a fat bottle of a trunk (its water
    // tank) in smooth pinkish-grey bark folded in soft wrinkles, flaring into the sand; short stubby branches spread at
    // the top like roots in the air (the upside-down tree), little hands of five to seven leaflets at their tips; one
    // big cream flower hanging on a long stalk, its petals flung back over a pompom of stamens; and a velvety fruit
    const Gd = window.PLANTS.bed(K, 110, 228, 104, 14, { col: "#dcbc84", light: "#ead1a0", fleck: "#c4a06a" }), by = 220, C = ["#6a9a52", "#8bb96c", "#4b763a"], n = K.n;
    const BC = ["#a68a78", "#bfa492", "#7d6656"];
    let s = Gd.back;
    // hands of leaflets at the twig tips (behind the branches they grow from are drawn first where they sit back)
    const hand = (c, ang, R, nl = 6) => { let o = ""; for (let i = 0; i < nl; i++) { const a = ang - 70 + 140 * i / (nl - 1); o += leafAt(K, c, a, R * (1 - .28 * Math.abs(i - (nl - 1) / 2) / ((nl - 1) / 2)), R * .18, C, { g: .1, o: { veins: 3, ow: K.FW * .6, lightSide: i < nl / 2 ? 1 : -1 } }); } return o; };
    s += hand([86, 46], -110, 18) + hand([118, 40], -76, 18) + hand([52, 60], -140, 19);
    // the trunk: a fat bottle; a light half, soft wrinkle folds across it and long folds down it
    const T = K.sm([[62, by + 4], [56, by - 14], [56, 178], [62, 152], [74, 128], [88, 110], [97, 98], [103, 92], [117, 92], [123, 98], [132, 110], [146, 128], [158, 152], [164, 178], [164, by - 14], [158, by + 4]]);
    let tIn = K.F(`M40,${by + 6} H106 V80 H40Z`, BC[1]);
    let wr = ""; [[196, 46], [176, 48], [156, 40], [136, 28], [118, 16]].forEach(([y, hw], i) => { if (K.mini && i % 2) return; const x0 = 110 - hw * (i % 2 ? .7 : .9), x1 = x0 + hw * (i % 2 ? .8 : .6);
      wr += `M${n(x0)},${n(y)} Q${n((x0 + x1) / 2)},${n(y + 3)} ${n(x1)},${n(y)} `; if (!K.mini) wr += `M${n(x1 + 8)},${n(y + 5)} Q${n(x1 + 16)},${n(y + 7.5)} ${n(x1 + 24)},${n(y + 5)} `; });
    tIn += K.carve(wr, BC[2], "#cdb4a2", [0, -1], K.mini ? 1.2 : .95, .8);
    tIn += K.carve(`M80,${by + 2} Q72,170 98,112 M112,${by} Q106,150 110,100 M140,${by + 2} Q148,160 122,108 M96,${by - 6} Q88,180 102,140 M126,${by - 4} Q132,180 120,140`, BC[2], "#cdb4a2", [-1, 0], K.mini ? 1.2 : 1, .8);
    const br = (pts, w0, w1) => [K.taperD(pts, w0, w1), BC[0], K.F(K.taperD(pts.map((q) => [q[0] - 1.4, q[1] - .6]), w0 * .5, w1 * .4), BC[1])];
    s += K.unite([[T, BC[0], tIn], br([[102, 96], [80, 80], [64, 72], [52, 60]], 12, 4), br([[106, 94], [98, 70], [86, 46]], 11, 3.6), br([[114, 94], [120, 66], [118, 40]], 11, 3.6),
      br([[118, 96], [144, 80], [162, 72], [176, 60]], 12, 4), br([[92, 84], [80, 64], [72, 52]], 5, 2.4), br([[150, 78], [156, 60]], 4.4, 2.4),
      br([[64, by - 2], [52, by + 2], [40, by + 4]], 8, 3), br([[156, by - 2], [168, by + 2], [182, by + 3]], 8, 3)], K.OW * .42);
    // the front hands
    s += hand([176, 60], -44, 20) + hand([72, 52], -118, 15, 5) + hand([156, 60], -70, 15, 5) + hand([64, 72], 176, 14, 5);
    // the velvety fruit on its long stalk
    s += stalk(K, [62, 72], [58, 108], 1.6, "#7d6656") + fruit(K, [57, 120], 7, 13, 6, "#a9ac7c", "#c2c497", { fleck: "#8f9262", fleckStep: 3 });
    // the hanging flower: a long stalk, a green calyx, five cream petals flung back up over a pompom of stamens
    const fc = [160, 132];
    s += stalk(K, [160, 74], [fc[0] + 1, fc[1] - 12], 1.8, "#7d6656");
    s += K.petal([fc[0], fc[1] - 8], -90, 7, 4.6, "#7f9a52", { shape: "round", edge: false, ow: K.FW * .6 });
    [-150, -118, -62, -30, -90].forEach((a, i) => { s += K.petal([fc[0], fc[1] - 7], a + (i % 2 ? 6 : -6), 16, 6.2, "#f4e2c4", { shape: "round", band: "#f8ecd8", bandK: .6, veins: 3, vein: "#d8c4a0", ow: K.FW * .7 }); });
    let st = "", tips = ""; const ns = K.mini ? 14 : 30;
    for (let i = 0; i < ns; i++) { const a = rad(-10 + 200 * i / (ns - 1) + (i % 2) * 4), r = 15 * (i % 3 ? 1 : .8), p = [fc[0] + Math.cos(a) * r, fc[1] + 2 + Math.sin(a) * r];
      st += `M${n(fc[0])},${n(fc[1] - 2)} L${K.pt(p)} `; tips += K.C(p[0], p[1], K.mini ? 1.5 : 1.1, "#e3c770"); }
    s += K.L(st, K.INK, K.mini ? 2.4 : 1.8, 1) + K.L(st, "#f2e4c6", K.mini ? 1.2 : .9, 1) + tips + K.C(fc[0], fc[1] - 1, 3.2, "#e8d2a0");
    return s + Gd.front(40, 4, 110);
  });

  // ---------------------------------------------------------------- Bonsai juniper
  // Juniperus (a bonsai, redrawn 2026-12-30): a little old tree in a shallow tray on feet. The trunk twists in an S from
  // flaring surface roots, with a ribbon of bleached silver DEADWOOD spiralling up it (shari) and a dead, bleached
  // branch tip at the top (a jin). The foliage is cut into FLAT LAYERED PADS: each a low shelf with a scalloped top of
  // little scale-leaf sprays, a light upper layer and a shaded underside, the branch running in beneath it. Moss
  // cushions on the soil.
  add("bonsai", { name: "Bonsai juniper", zone: "floor", size: "s",
    fact: "Bonsai means 'planted in a tray'. With careful pruning a juniper like this can live for hundreds of years and still fit on a table." },
  [224, 176], (K) => {
    const C = ["#4f8a5a", "#76ab74", "#2f6040"], CB = ["#3f7550", "#5c9467", "#2a5238"];
    let s = "";
    // the tray: low, wide, unglazed brown clay with a lip and two little feet
    const tray = `M24,146 H200 Q203,146 202,149 L196,162 Q195,164 192,164 H32 Q29,164 28,162 L22,149 Q21,146 24,146Z`;
    const feet = `M40,164 H56 V169 Q56,170 55,170 H41 Q40,170 40,169Z M168,164 H184 V169 Q184,170 183,170 H169 Q168,170 168,169Z`;
    s += `<ellipse cx="112" cy="171" rx="86" ry="2.2" fill="#5a3e2a" opacity=".16"/>` + K.F(feet, "#6e4a36") + K.outline(feet, K.FW * .7);
    s += K.F("M28,147 Q112,128 196,147Z", "#6b4a34");
    // a foliage pad: a flat shelf whose top is scalloped into small spray bumps, light on top, shaded beneath
    const pad = (cx, cy, w, h, c, seed) => { const nb = Math.max(4, Math.round(w / (K.mini ? 12 : 9))), x0 = cx - w / 2;
      let d = `M${K.n(x0)},${K.n(cy + h * .3)} `;
      const tops = []; for (let i = 0; i < nb; i++) { const t = ((x0 + w * (i + .5) / nb) - cx) / (w / 2); tops.push(cy - h * (.5 + .5 * (1 - t * t)) * (.9 + .2 * hash(i + seed * 9))); }
      for (let i = 0; i < nb; i++) { const xa = x0 + w * i / nb, xb = x0 + w * (i + 1) / nb, yl = i === nb - 1 ? cy + h * .3 : Math.max(tops[i], tops[i + 1]) + h * .2;
        d += `C${K.n(xa + (xb - xa) * .05)},${K.n(tops[i] - h * .12)} ${K.n(xb - (xb - xa) * .05)},${K.n(tops[i] - h * .12)} ${K.n(xb)},${K.n(yl)} `; }
      d += `Q${K.n(cx + w * .3)},${K.n(cy + h * .62)} ${K.n(cx)},${K.n(cy + h * .58)} Q${K.n(cx - w * .3)},${K.n(cy + h * .62)} ${K.n(x0)},${K.n(cy + h * .3)}Z`;
      let tex = K.F(`M${K.n(x0 - 4)},${K.n(cy + h * .12)} Q${K.n(cx)},${K.n(cy - h * .02)} ${K.n(cx + w / 2 + 4)},${K.n(cy + h * .12)} V${K.n(cy + h)} H${K.n(x0 - 4)}Z`, c[2], .55);
      tex += K.F(`M${K.n(x0 - 4)},${K.n(cy - h * 1.4)} H${K.n(cx - w * .05)} Q${K.n(cx - w * .2)},${K.n(cy - h * .25)} ${K.n(x0 - 4)},${K.n(cy - h * .1)}Z`, c[1], .8);
      // little spray scallops in rows (light above, dark below)
      if (!K.mini) { let lt = "", dk = ""; for (let r = 0; r < 3; r++) for (let x = x0 + 3 + (r % 2) * 3.5; x < x0 + w - 4; x += 7) { const y = cy - h * .5 + r * h * .34 + (hash(x + r + seed) - .5) * 2;
          const sc = `M${K.n(x)},${K.n(y)} q2.4,-2.8 5,0 `; if (r < 2) lt += sc; else dk += sc; } tex += K.L(lt, mix(c[1], "#fffdf8", .3), .8, .85) + K.L(dk, c[2], .8, .85); }
      return K.F(d, c[0]) + K.clip(d, tex) + K.outline(d, K.FW * .7); };
    // back pads first
    s += pad(134, 60, 44, 15, CB, 7) + pad(84, 84, 38, 14, CB, 8);
    // the trunk and branches: a twisting S, the surface roots flaring into the soil
    const BC = ["#8a6a52", "#a6866a", "#634a38"], TP = [[112, 142], [98, 124], [118, 104], [102, 84], [114, 60], [118, 44]];
    s += wood(K, [[TP, 22, 6], [[[104, 122], [76, 112], [52, 104]], 7, 2.6], [[[112, 98], [140, 88], [166, 80]], 7, 2.6], [[[104, 84], [86, 72], [72, 66]], 5, 2.2], [[[114, 62], [124, 60], [132, 58]], 4, 2],
      [[[108, 139], [96, 141], [82, 144]], 7, 2.4], [[[116, 139], [130, 141], [144, 144]], 7, 2.4]], BC);
    // the silver deadwood: a ribbon spiralling up the trunk (clipped inside it), with grain lines, and a bleached jin
    const T = K.taperD(TP, 22, 6), SH = K.taperD([[116, 146], [104, 126], [112, 108], [106, 90], [112, 66]], 8, 3);
    s += K.clip(T, K.F(SH, "#d9d2c2") + K.L(K.sm([[116, 144], [104, 126], [112, 108], [106, 90], [112, 66]], false), "#b3ab9c", K.mini ? 1.2 : .9, .9) + K.outline(SH, K.FW * .5));
    s += K.stem([[106, 80], [96, 64], [86, 50], [84, 44]], 3.6, 1.2, "#ddd6c6", { ow: K.FW * .6 });
    // the pads, in layers, each sitting on its branch
    s += pad(50, 100, 56, 18, C, 1) + pad(168, 78, 58, 18, C, 2) + pad(74, 62, 44, 16, C, 3) + pad(118, 38, 50, 18, C, 4);
    // moss cushions on the soil, then the tray front
    const moss = (x, w, y = 147) => { const d = `M${x - w},${y} Q${x - w * .6},${y - 5 - w * .1} ${x},${y - 4.6 - w * .12} Q${x + w * .6},${y - 5 - w * .1} ${x + w},${y}Z`; return K.F(d, "#6f9a4a") + K.clip(d, K.mini ? "" : K.speckle(x - w, x + w, 138, 147, 3.4, "#92b866", .6, .9)) + K.outline(d, K.FW * .5); };
    s += moss(60, 16, 146) + moss(160, 18, 146) + moss(132, 9, 143) + moss(92, 8, 143);
    s += K.F(tray, "#8a5a40") + K.clip(tray, K.F("M18,146 H206 V150 H18Z", "#a8745a") + K.F("M156,146 H206 V166 H156Z", "#74482f")) + K.outline(tray, K.FW * .85);
    return s;
  });

  // ---------------------------------------------------------------- Norfolk Island pine
  // Araucaria heterophylla (redrawn 2026-12-30, batch 9, after Jaime: her mom grows two giant ones): a straight trunk
  // and level TIERS of branches, five to a whorl, spaced evenly up it with the trunk showing between them; each whorl
  // turned a fifth on from the one below. Each branch is a long arm held nearly level, in a gentle arch that sags a
  // little towards its tip, and along it MANY soft bottlebrush branchlets, the "fingers": needled ropes that HANG,
  // leaning out towards the tip and drooping with gravity, each curving further down at its end (Jaime: they droop,
  // they never float up). The tiers shorten to a straight top shoot. Back branches darker, the ones
  // reaching towards us brighter.
  add("norfolkpine", { name: "Norfolk Island pine", zone: "under", size: "l",
    fact: "Its branches grow in neat tiers, one tier a year, so you can roughly count its age. Many people use one as a living Christmas tree." },
  [220, 310], (K) => {
    const X = 110, by = 302, Gd = ground(K, X, 308, 98, 12, { litter: [[22, 303, -20, "#8a6a3a"], [196, 304, 200, "#a07a44"]] }), mini = K.mini;
    const C = ["#4f8f48", "#6faa5c", "#356b34"], CB = ["#3f7640", "#548c4f", "#2c5a2e"], CF = ["#5c9c52", "#80b868", "#3d7438"];
    // one finger: a soft needled rope from b heading a degrees, l long, w wide, its end curling by curl degrees. The
    // edge is a soft saw of needles leaning towards the tip. Returns { d, sp (its spine) }
    const finger = (b, a, l, w, curl) => { const sp = [b]; let p = b, an = a; for (let i = 0; i < 4; i++) { an += curl / 4; p = go(p, an, l / 4); sp.push(p); }
      const R = K.along(sp, 24), N = Math.max(3, Math.round(l / (mini ? 3.6 : 1.6))), A = [], B = [], tw = mini ? .25 : .32;
      const prof = (u) => u < .25 ? .62 + 1.5 * u : 1 - .55 * Math.pow((u - .25) / .75, 1.6);
      for (let i = 0; i <= N; i++) { const u = .02 + .93 * i / N, q = R.at(u), h = w / 2 * prof(u), t = (i % 2 ? tw : -tw * .3), lean = i % 2 ? .7 : 0;
        A.push([q.p[0] + q.nm[0] * (h + t) + q.T[0] * lean, q.p[1] + q.nm[1] * (h + t) + q.T[1] * lean]);
        B.push([q.p[0] - q.nm[0] * (h + (i % 2 ? -tw * .3 : tw)) + q.T[0] * (i % 2 ? 0 : .7), q.p[1] - q.nm[1] * (h + (i % 2 ? -tw * .3 : tw)) + q.T[1] * (i % 2 ? 0 : .7)]); }
      const e = R.at(1), tip = [e.p[0] + e.T[0] * w * .3, e.p[1] + e.T[1] * w * .3];
      return { d: K.sm(A.concat([tip], B.reverse())), sp: R }; };
    // one branch: from the trunk at y, sd (+1 right, -1 left), its true length L, seen at proj (how much of it lies
    // across the picture) and dep (towards us +, away -). An arm nearly level, sagging a touch at the tip, hanging fingers all along it
    // under ONE outline; a light streak down each upper finger
    // a bunch of fingers as ONE silhouette (silhouette first, as the ferns taught): one ink outline round the lot, then
    // each finger's fill in turn edged in a darker green, so the fingers show without a hairy scribble of ink
    const bunch = (fs, sd) => { const ow = K.FW * (mini ? .55 : .48);
      let o = fs.map((f) => `<path d="${f.d}" fill="${K.INK}" stroke="${K.INK}" stroke-width="${K.n(ow * 2)}" stroke-linejoin="round"/>`).join("");
      fs.forEach((f) => { o += K.F(f.d, f.col) + (mini ? "" : K.L(f.d, f.seam, .75, .9) + (f.sp ? K.L((() => { const P = [.1, .4, .72].map((u) => { const a = f.sp.at(u); return [a.p[0] - a.nm[0] * .7 * sd, a.p[1] - a.nm[1] * .7 * sd]; });
        return `M${K.pt(P[0])} Q${K.pt(P[1])} ${K.pt(P[2])}`; })(), f.hl, .85, .8) : "")); });
      return o; };
    const branch = (y, sd, L, proj, dep, c) => {
      const Lp = L * proj, sag = L * .11, pts = [];
      for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([X + sd * Lp * u, y + 2.2 * Math.sin(Math.PI * u * .9) * L / 70 + dep * 4 * u + sag * u * u]); }
      const R = K.along(pts, 40), hl = mix(c[1], "#fffdf8", .28), mid = mix(c[0], c[1], .55);
      const step = (mini ? 9 : 6.2) / Math.max(.6, proj) * (dep < -.2 ? 1.2 : 1), n = Math.max(4, Math.round(L / step)), Lf = Math.min(24, 12 + L * .15), W = mini ? 4.7 : 3.9, Lm = mini ? 1.18 : 1;
      const seed = y * 3 + sd * 7 + Math.round(dep * 10), back = [], front = [];
      // fingers all along the arm, all of them hanging: alternately the upper rank (behind, sunlit, leaving the arm
      // nearly level and bending down) and the lower rank (in front, hanging steeper), each drooping further at its end
      for (let i = 0; i < n; i++) { const u = .13 + .83 * (i + .5) / n, q = R.at(u), j = hash(seed + i * 1.7), k = Lm * (y > 240 ? .84 : 1) * (.5 + .72 * Math.sin(Math.PI * (.12 + .8 * u))) * (1 - .18 * u) * (.8 + .4 * j);
        if (i % 2) back.push(Object.assign(finger(q.p, q.ang + sd * (8 + 14 * j), Lf * k * .8, W * .92, sd * (26 + 16 * j)), { col: u < .32 ? mix(c[0], c[1], .45) : c[1], seam: c[0], hl }));
        else front.push(Object.assign(finger(q.p, q.ang + sd * (56 - 22 * u + 14 * j), Lf * k, W, sd * (14 + 16 * j)), { col: c[0], seam: c[2], hl: mid })); }
      const e = R.at(1), arm = { d: K.taperD(pts, mini ? 4 : 3.4, mini ? 2.4 : 2), col: c[0], seam: c[2] };
      const tip = Object.assign(finger(e.p, e.ang + sd * 8, Lf * .6, W, sd * 24), { col: c[1], seam: c[0], hl });
      return bunch(back.concat([arm], front.reverse(), [tip]), sd); };
    let s = Gd.back;
    // fallen branchlets, dry and brown, lying on the litter
    if (!mini) [[34, by - 3, -8, 20], [172, by - 2, 186, 18], [146, by - 4, -4, 12]].forEach(([x, y, a, l]) => { const f = finger([x, y], a, l, 3.4, 0); s += K.F(f.d, "#a07a4e") + K.outline(f.d, K.FW * .45); });
    // the tiers: [y, branch length]; each whorl of five turned 36 degrees from the one below
    const tiers = [[262, 94], [218, 82], [177, 69], [139, 56], [105, 43], [76, 30]];
    const whorl = (i) => [0, 1, 2, 3, 4].map((k) => { const th = rad(i * 36 + k * 72 + 8); return { sd: Math.cos(th) >= 0 ? 1 : -1, proj: Math.max(.5, Math.abs(Math.cos(th))), dep: Math.sin(th) }; });
    const all = tiers.map(([y, L], i) => whorl(i).map((b) => Object.assign({ y, L }, b)));
    const draw = (b, c) => branch(b.y, b.sd, b.L, b.proj, b.dep, c);
    // the back branches of every whorl, bottom tier first, behind the trunk
    all.forEach((w) => w.filter((b) => b.dep < -.3).sort((a, b) => a.dep - b.dep).forEach((b) => { s += draw(b, CB); }));
    s += wood(K, [[[[X, by + 1], [X, 180], [X, 58]], 12, 3.2]], BARK.brown);
    // the side branches, then the ones reaching towards us (brightest, lowest), tier by tier from the bottom
    all.forEach((w) => { w.filter((b) => b.dep >= -.3).sort((a, b) => a.dep - b.dep).forEach((b) => { s += draw(b, b.dep > .5 ? CF : C); }); });
    // the top shoot: a straight slim leader brush, a few short fingers standing out off it and drooping at their ends
    const lead = finger([X, 78], -90, 44, mini ? 4.4 : 3.1, 0), C2 = { col: C[1], seam: C[0], hl: mix(C[1], "#fffdf8", .28) };
    const side = (mini ? [[60, 152, 11], [56, 28, 11], [46, 158, 8], [42, 22, 8]] : [[62, 150, 11], [59, 30, 11], [53, 156, 9], [49, 24, 9], [44, 160, 7], [40, 20, 7], [36, 164, 5], [33, 16, 5]]).map(([y, a, l]) => Object.assign(finger([X, y], a, l, 2.6, a > 90 ? -24 : 24), C2));
    s += bunch(([]).concat(side, [Object.assign(lead, C2)]), 1);
    return s + Gd.front(24, 5, X);
  });

  // ---------------------------------------------------------------- Ginkgo
  // Ginkgo biloba (redrawn 2026-12-30): the last of its whole family, a living fossil from before the dinosaurs. A young
  // tree growing from the forest floor in its autumn moment: a straight grey leader with short branches standing out
  // in tiers (the young ginkgo's open, upright shape), and its leaves, unlike any other tree's: little two-lobed FANS
  // with a notch in the middle of the wavy outer edge and fine veins that fork as they fan out, in bunches on stubby
  // spur shoots. Most have turned butter gold, a few are still green; gold fans lie scattered on the ground.
  add("ginkgo", { name: "Ginkgo", zone: "canopy", size: "l",
    fact: "Ginkgos grew alongside the dinosaurs and have barely changed since. Six ginkgo trees survived the Hiroshima blast and are still alive today." },
  [220, 300], (K) => {
    const X = 110, by = 292, Gd = ground(K, X, by, 96, 12);
    const GO = ["#e6b93c", "#f3d474", "#b0862a"], GA = ["#d9a832", "#ebc45c", "#a67a24"], GN = ["#8fb04e", "#b0cc74", "#62803a"], GB = ["#c9962c", "#dcb04e", "#986e22"];
    // one fan leaf: a long thin stalk, then a wedge that opens out to a wavy outer edge cut by a central notch; inside,
    // the light half and veins that fork as they fan (dichotomous: the ginkgo signature)
    const fan = (b, ang, L, c, f = {}) => { const st = go(b, ang, L * .42), r = L * .62, sp = 62, pts = [st], map = f.map || ((q) => q);
      for (let i = 0; i <= 16; i++) { const t = i / 16, a = ang - sp + 2 * sp * t, notch = 1 - .28 * Math.max(0, 1 - Math.abs(t - .5) / .08), wav = 1 + .05 * Math.sin(t * Math.PI * 8);
        pts.push(go(st, a, r * notch * wav)); }
      const d = K.sm(pts.map(map)); let v = "";
      if (!K.mini) for (let i = 0; i < 5; i++) { const a = ang - sp * .78 + 2 * sp * .78 * (i + .5) / 5, m = go(st, a, r * .42);
        v += `M${K.pt(map(st))} L${K.pt(map(m))} L${K.pt(map(go(st, a - 6, r * .9)))} M${K.pt(map(m))} L${K.pt(map(go(st, a + 6, r * .9)))} `; }
      const half = `M${K.pt(map(st))} L${K.pt(map(go(st, ang - sp - 10, r * 1.3)))} L${K.pt(map(go(st, ang, r * 1.3)))}Z`;
      return K.stem([b, st].map(map), 1.3, 1, "#8a7a4a", { ow: K.FW * .45 }) + K.F(d, c[0]) + K.clip(d, K.F(half, c[1]) + (K.mini ? "" : K.L(v, c[2], .65, .7))
        + K.L(K.sm(pts.slice(2, -2).map((q) => map(K.lerp(st, q, .86))), false), K.mix(c[0], "#fffdf8", .35), K.mini ? 1 : .8, .8)) + K.outline(d, K.FW * .6); };
    // a spur shoot: a stubby knob on the branch, with a bunch of fans
    const spur = (p, a0, n, cols, L = 22) => { let o = K.C(p[0], p[1], K.mini ? 2.6 : 2.2, "#8a8274");
      for (let i = 0; i < n; i++) { const a = a0 - 56 + 112 * i / Math.max(1, n - 1) + (hash(p[0] * 3 + i) - .5) * 18; o += fan(p, a, L * (.86 + .28 * hash(p[1] + i * 5)), cols[i % cols.length]); }
      return o; };
    let s = Gd.back;
    // the tiers of branches off the leader, standing out and a little up, shorter towards the top
    const leader = [[X, by - 2], [X - 1, 220], [X + 1, 140], [X, 34]];
    const tiers = [[214, -1, 70], [204, 1, 66], [176, -1, 60], [166, 1, 58], [138, -1, 50], [130, 1, 48], [104, -1, 40], [96, 1, 38], [72, -1, 28], [66, 1, 26]];
    const limbs = [[leader, 12, 3.4]], tips = [];
    tiers.forEach(([y, sd, l]) => { const a = sd > 0 ? -22 : -158, e = go([X, y], a, l), m = go([X, y], a + sd * 6, l * .5);
      limbs.push([[[X, y], m, e], 5.2 * l / 70 + 1.6, 1.8]); tips.push([[X, y], a, l, sd]); });
    // fans behind the wood (the back of the crown)
    tips.forEach(([p, a, l, sd], i) => { if (i % 2) s += spur(go(p, a, l * .62), sd > 0 ? -60 : -120, 3, [GB, GA]); });
    s += wood(K, limbs, BARK.grey);
    // the spurs along each branch and at its tip, and a tuft at the top of the leader
    tips.forEach(([p, a, l, sd], i) => { const up = sd > 0 ? -50 : -130;
      s += spur(go(p, a, l * .36), up, 3, i < 2 ? [GN, GO] : [GO, GA]) + spur(go(p, a, l * .8), up, 4, i === 3 ? [GN, GA, GO] : [GO, GA, GO]) + spur(go(p, a, l), sd > 0 ? -20 : -160, 4, [GA, GO]); });
    s += spur([X, 36], -90, 5, [GO, GN, GO]) + spur([X, 56], -90, 3, [GA, GO]);
    // fallen gold fans on the ground, lying flat
    s += Gd.front(24, 5);
    [[40, by - 6, -30], [62, by - 9, 200], [150, by - 8, -150], [176, by - 5, 10], [126, by - 3, -80], [84, by - 3, 160]].forEach(([x, y, a], i) => {
      if (K.mini && i > 3) return; const sq = (q) => [q[0], y + (q[1] - y) * .45]; s += fan([x, y], a, 15, i % 2 ? GA : GO, { map: sq }); });
    return s;
  });

  // ---------------------------------------------------------------- Olive tree
  // Olea europaea (redrawn 2026-12-30, batch 5): an old tree on a stony bed of pale Mediterranean earth. The trunk is
  // short, fat and GNARLED: two twisting stems fused into one, swollen burls at the foot, deep fissures, and a HOLLOW
  // right through it. It opens into crooked limbs, then a light, airy crown of slim willow-like leaves on whippy
  // drooping twigs: grey-green on top, SILVER underneath (the twigs show both). Clusters of olives hang on short
  // stalks, ripening from green through purple to near-black.
  add("olive", { name: "Olive tree", zone: "dry", size: "l",
    fact: "Some olive trees in the Mediterranean are thought to be over 2,000 years old and still bear fruit. Olives start green and ripen to deep purple-black." },
  [250, 286], (K) => {
    const X = 122, by = 280, n = K.n, Gd = window.PLANTS.bed(K, X, by, 112, 13, { col: "#d8bd8a", light: "#e8d3a6", fleck: "#c2a06c" });
    const OL = ["#7f9a72", "#9fb894", "#5d7652"], SV = ["#b4bfa6", "#cdd5c0", "#8a9680"], BKC = ["#8f8a7e", "#aaa598", "#6a665c"];
    let s = Gd.back;
    const stone = (x, y, rx, ry, c = "#b9ab96") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${c}" stroke="${K.INK}" stroke-width="${n(K.FW * .7)}"/>`
      + (K.mini ? "" : `<path d="M${n(x - rx * .6)},${n(y - ry * .3)} Q${n(x - rx * .2)},${n(y - ry * .8)} ${n(x + rx * .3)},${n(y - ry * .6)}" fill="none" stroke="#d2c6b2" stroke-width="1.2" stroke-linecap="round"/>`);
    s += stone(30, by - 4, 9, 5) + stone(206, by - 5, 11, 6, "#a99c88") + stone(220, by - 3, 6, 3.6);
    // a drooping twig: slim lance leaves alternating along it, every other one turned to show its silver underside
    const twig = (b, a, l, k = 0) => { const pts = arc(b, a, l, 34, 4), R = K.along(pts, 28), nl = K.mini ? 5 : 8; let o = K.stem(pts, 1.8, .7, "#7d7462", { ow: K.FW * .45 });
      for (let i = 0; i < nl; i++) { const u = .16 + .8 * i / (nl - 1), q = R.at(u), sd = i % 2 ? 1 : -1, c = (i + k) % 3 === 0 ? SV : OL;
        o += leafAt(K, q.p, q.ang + sd * 36, 22 * (1 - .22 * u), 3.4, c, { g: .34, o: { shape: "lance", veins: 0, ow: K.FW * .45, edge: false, rw: .8, lightSide: sd } }); }
      const e = R.at(1); return { s: o + leafAt(K, e.p, e.ang, 18, 3, OL, { g: .2, o: { shape: "lance", veins: 0, ow: K.FW * .45, edge: false, rw: .8 } }), P: R }; };
    // olives: a little bunch on short stalks under a twig
    const PU = ["#4e3448", "#6c4a64"], PM = ["#7a4a6a", "#9a6a86"], GR = ["#8f9c4a", "#abb766"];
    const ol = (p, cols) => cols.map((c, i) => { const q = [p[0] + (i - (cols.length - 1) / 2) * 7, p[1] + 9 + (i % 2) * 4]; return stalk(K, p, [q[0], q[1] - 5.6], 1.1, "#7d7462")
      + fruit(K, q, 4.4, 6, (i - 1) * 12, c[0], c[1], { ow: .7 }); }).join("");
    // the twig ends of the five crooked limbs
    const E = [[64, 132], [98, 100], [148, 98], [182, 130], [122, 82]];
    // the back twigs (behind the wood)
    [[0, -150, 42, 1], [0, -115, 38, 2], [1, -130, 40, 0], [1, -95, 36, 1], [2, -85, 36, 2], [2, -50, 40, 0], [3, -65, 38, 1], [3, -30, 42, 2], [4, -100, 34, 0], [4, -75, 34, 1]].forEach(([e, a, l, k]) => { s += twig(E[e], a, l, k).s; });
    // the gnarled trunk: two twisting stems fused, crooked limbs (each with a kink) out of the top
    const T1 = [[X - 22, by + 1], [X - 16, 250], [X - 4, 226], [X - 14, 200], [X - 8, 180]], T2 = [[X + 22, by + 1], [X + 16, 252], [X + 4, 228], [X + 14, 202], [X + 10, 178]];
    s += wood(K, [[T1, 28, 15], [T2, 26, 14], [[[X - 8, 184], [94, 170], [88, 150], [72, 142], [64, 132]], 11, 4.4], [[[X - 6, 182], [104, 160], [110, 132], [98, 100]], 10, 4],
      [[[X + 10, 182], [138, 158], [134, 128], [148, 98]], 10, 4], [[[X + 10, 182], [150, 172], [160, 150], [176, 144], [182, 130]], 11, 4.4], [[[X, 186], [X + 4, 150], [116, 116], [122, 82]], 8, 3.4]], BKC, { bark: "plates" });
    // the roots flaring into the earth
    if (!K.mini) s += K.L(`M${X - 30},${by - 1} q4,-6 10,-8 M${X + 30},${by - 1} q-4,-6 -10,-8`, BKC[2], 1.2, .8);
    // the hollow through the trunk, where the two stems part: a dark opening with a lit inner lip
    const hol = K.sm([[X - 2, 218], [X + 6, 230], [X + 5, 248], [X - 1, 256], [X - 7, 246], [X - 7, 230]]);
    s += K.F(hol, "#4a3a2c") + K.clip(hol, K.F(K.sm([[X + 4, 218], [X + 10, 234], [X + 8, 256], [X + 3, 254], [X + 4, 234]]), "#7a705f")) + K.outline(hol, K.FW * .8);
    if (!K.mini) s += K.L(`M${X - 18},266 q-3,-16 4,-30 M${X + 16},262 q4,-18 -2,-32 M${X - 12},208 q-4,-12 2,-22 M${X + 10},212 q4,-14 -1,-24`, BKC[2], 1.1, .8);
    // the front twigs, with the olive bunches hanging from them
    const front = [[0, 170, 40, 0, [PU, PM, GR]], [0, -170, 36, 1], [0, -130, 34, 2], [1, -150, 38, 0, [GR, PU]], [1, -110, 34, 2], [1, -70, 30, 1], [2, -110, 32, 1], [2, -70, 34, 0],
      [2, -30, 38, 2, [PU, PU, PM]], [3, 10, 40, 0, [PM, PU]], [3, -10, 36, 1], [3, -50, 34, 2], [4, -60, 30, 0], [4, -125, 30, 1], [4, -90, 28, 2], [0, 140, 32, 2, [GR, GR]], [3, 40, 30, 0]];
    let fr = "";
    front.forEach(([e, a, l, k, cols]) => { const t = twig(E[e], a, l, k); s += t.s; if (cols) fr += ol(t.P.at(.42).p, cols); });
    return s + fr + Gd.front(42, 6, X);
  });
})();
