/* The Conservatory plant collection, group 4: the dry house and oddballs (cacti, succulents and a few houseplants).
 * Drawn in the house plant style (house/js/plant-kit.js, docs/playbooks/plants.md), at the one shared scale, each in its
 * own box (0..w, 0..h) standing on the box's bottom. Registered with PLANTS.add (house/js/plants.js); the review sheet is
 * house/plant-sheet-4.html. Spines stay soft and tidy (short strokes in staggered rows, never a polka-dot grid).
 * Swaps (see the plants brief): dragon blood tree -> desert rose (group 3 has the dragon tree); Venus' hair -> jade
 * plant (group 1 has the maidenhair fern). */
(function () {
  "use strict";
  const PK = window.PLANT_KIT, rad = (a) => a * Math.PI / 180;
  const add = (id, data, art) => window.PLANTS.add(id, Object.assign({ group: 4 }, data), art);

  // ------------------------------------------------------------------ shared helpers (this file only)
  // a drooping arc (as plant-study.js): from base at ang0 degrees (-90 = up), L long, bending droop degrees to the ground
  function arc(base, ang0, L, droop, k = 6) {
    const pts = [base]; let a = ang0, p = base; const sg = Math.cos(rad(ang0)) >= 0 ? 1 : -1;
    for (let i = 0; i < k; i++) { a += sg * droop / k; p = [p[0] + Math.cos(rad(a)) * L / k, p[1] + Math.sin(rad(a)) * L / k]; pts.push(p); }
    return pts;
  }
  const SAND = "#dcbc84", SANDL = "#c9a56c", SANDD = "#c4a06a";
  // a desert sand bed (the dry house): back = the mound (draw first), front(w, h) = a low lip of sand drawn over the
  // plant's base so it grows out of the sand; pebbles [[x, y, r]]
  function sand(K, cx, by, rx, hh, f = {}) {
    const n = K.n, col = f.col || SAND, x0 = cx - rx, x1 = cx + rx, top = by - hh;
    const d = `M${n(x0)},${n(by)} C${n(x0 + rx * .12)},${n(top + hh * .05)} ${n(cx - rx * .45)},${n(top)} ${n(cx)},${n(top)} C${n(cx + rx * .45)},${n(top)} ${n(x1 - rx * .12)},${n(top + hh * .05)} ${n(x1)},${n(by)}Z`;
    const lines = `M${n(cx - rx * .8)},${n(by - hh * .35)} Q${n(cx - rx * .4)},${n(by - hh * .62)} ${n(cx - rx * .02)},${n(by - hh * .6)} M${n(cx + rx * .18)},${n(by - hh * .4)} Q${n(cx + rx * .5)},${n(by - hh * .45)} ${n(cx + rx * .78)},${n(by - hh * .22)}`;
    const back = `<ellipse cx="${n(cx)}" cy="${n(by + .6)}" rx="${n(rx * .98)}" ry="2.4" fill="#5a3e2a" opacity=".16"/>` + K.F(d, col)
      + K.clip(d, K.L(lines, SANDL, 1.4, .8) + (K.mini ? "" : K.speckle(x0, x1, top, by, 6, SANDD, .7, .7))) + K.outline(d, K.OW * .8);
    const front = (w, h, c = cx) => { const t = `M${n(c - w)},${n(by)} C${n(c - w * .7)},${n(by - h)} ${n(c - w * .3)},${n(by - h * 1.08)} ${n(c)},${n(by - h * 1.08)} C${n(c + w * .3)},${n(by - h * 1.08)} ${n(c + w * .7)},${n(by - h)} ${n(c + w)},${n(by)}`;
      return K.F(t + "Z", col) + K.clip(t + "Z", K.mini ? "" : K.speckle(c - w, c + w, by - h * 1.1, by, 6, SANDD, .7, .7)) + K.L(t, K.INK, K.FW * .6, .9); };
    const pebbles = (list) => list.map(([x, y, r, c]) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * .62)}" fill="${c || "#b9ab96"}" stroke="${K.INK}" stroke-width="${n(K.FW * .7)}"/>`).join("");
    return { back, front, pebbles, top };
  }
  // a cactus flower as a side-view cup (the saguaro's rule: cups, never discs). at x,y (its base), k size, tl tilt
  function cup(K, x, y, k = 1, tl = 0, c = {}) {
    const r = tl * Math.PI / 180, R = (q) => [x + (q[0] * Math.cos(r) - q[1] * Math.sin(r)) * k, y + (q[0] * Math.sin(r) + q[1] * Math.cos(r)) * k];
    const PET = c.pet || "#f4e8cc", IN = c.inner || "#ebdcb8", LN = c.line || "#d9c49a", MO = c.mouth || "#e8c04a", BA = c.base || "#7f9e4e", BL = c.baseL || "#93b25e";
    const base = K.sm([[-2.6, 0], [-3, -3], [-2.2, -6], [2.2, -6], [3, -3], [2.6, 0], [0, 1.4]].map(R));
    const cupD = K.sm([[-2.4, -5.6], [-4.6, -9], [-6.8, -12.6], [-4.8, -13.4], [-2.4, -12.4], [0, -13.8], [2.4, -12.4], [4.8, -13.4], [6.8, -12.6], [4.6, -9], [2.4, -5.6]].map(R));
    const mouth = K.sm([[-5.2, -12.6], [0, -14.6], [5.2, -12.6], [0, -11.4]].map(R));
    return K.F(cupD, PET) + K.clip(cupD, K.F(K.sm([[-1.6, -5.6], [-3.4, -9.4], [-2, -13], [2, -13], [3.4, -9.4], [1.6, -5.6]].map(R)), IN)
        + (K.mini ? "" : K.L(K.sm([[-1, -6.4], [-2.2, -11]].map(R), false) + " " + K.sm([[1, -6.4], [2.2, -11]].map(R), false), LN, .7, .9))) + K.outline(cupD, K.FW * .7)
      + K.F(mouth, MO) + K.outline(mouth, K.FW * .5)
      + (c.noBase ? "" : K.F(base, BA) + K.clip(base, K.F(K.sm([[-2.6, 0], [-3, -3], [-2.2, -6], [0, -6], [0, 1]].map(R)), BL)) + K.outline(base, K.FW * .7));
  }
  // a soft areole: a little wool dot and a few short spines fanned round dir (radians). Tidy, never a polka dot alone.
  function areole(K, p, dir, len, f = {}) {
    const ns = K.mini ? (f.nm || 2) : (f.n || 3), sp = f.spread || .55; let d = "";
    for (let i = 0; i < ns; i++) { const a = dir + (ns === 1 ? 0 : (i / (ns - 1) - .5) * 2 * sp), l = len * (i === (ns >> 1) ? 1.15 : .85) * (K.mini ? 1.25 : 1);
      d += `M${K.pt(p)} l${K.n(Math.cos(a) * l)},${K.n(Math.sin(a) * l)} `; }
    return K.L(d, f.col || "#e9cf86", (K.mini ? 1.05 : .75) * (f.w || 1), 1) + (f.wool === false ? "" : K.C(p[0], p[1], (f.r || .95) * (K.mini ? 1.2 : 1), f.wcol || "#f2e6c4", 1));
  }
  // a ribbed globe cactus seen a little from above. f: n ribs, tilt (radians, crown towards us), col, light, groove,
  // ridge, spine(p, dirRad, len) -> svg, sp (areole step), crown (wool colour), bottom (polar angle where the sand hides it)
  function globe(K, cx, cy, rx, ry, f = {}) {
    const n = K.n, N = f.n || 14, T = f.tilt || .45, nS = 72, col = f.col, light = f.light, gr = f.groove, ridge = f.ridge || K.mix(col, light, .7);
    const outl = []; for (let i = 0; i < nS; i++) { const t = Math.PI * 2 * i / nS, s = 1 - (f.scal || .03) * (.5 - .5 * Math.cos(N * .5 * t * 2 / 2 * 2));
      outl.push([cx + Math.cos(t) * rx * s, cy + Math.sin(t) * ry * s]); }
    const d = K.sm(outl);
    const P = (phi, lam) => { const X = Math.sin(phi) * Math.cos(lam), Y = Math.cos(phi), Z = Math.sin(phi) * Math.sin(lam);
      return { p: [cx + rx * X, cy - ry * (Y * Math.cos(T) - Z * Math.sin(T))], z: Z * Math.cos(T) + Y * Math.sin(T), X, Y: Y * Math.cos(T) - Z * Math.sin(T) }; };
    const phiEnd = f.bottom || Math.PI * .92, lo = f.lo || .13;
    let inside = K.F(d, light) + `<ellipse cx="${n(cx + rx * .3)}" cy="${n(cy + ry * .14)}" rx="${n(rx * 1.02)}" ry="${n(ry * 1.08)}" fill="${col}"/>`;
    let grooves = "", hi = "";
    for (let i = 0; i < N; i++) { const lam = Math.PI * 2 * i / N + (f.rot || 0), q = [];
      for (let j = 0; j <= 28; j++) { const phi = lo + (phiEnd - lo) * j / 28, a = P(phi, lam); if (a.z > -.02) q.push(a.p); }
      if (q.length > 2) { grooves += K.sm(q, false) + " "; hi += K.sm(q.map((p) => [p[0] - 1.1, p[1] - .2]), false) + " "; } }
    if (!K.mini) inside += K.L(hi, ridge, .9, .8);
    inside += K.L(grooves, gr, K.mini ? 1.4 : 1.15, .9);
    // the spines along each rib crest, staggered, fewer and bolder in the miniature
    let sp = ""; const st = (f.sp || .2) * (K.mini ? 1.6 : 1);
    if (f.spine) for (let i = 0; i < N; i++) { const lam = Math.PI * 2 * (i + .5) / N + (f.rot || 0);
      for (let phi = lo + .08 + (i % 2) * st * .5, j = 0; phi < phiEnd - .05; phi += st * (1 + ((i * 7 + j * 3) % 5 - 2) * (f.jit || 0)), j++) { const a = P(phi, lam); if (a.z < .12) continue;
        if (f.gap && (i * 5 + j * 3) % f.gap === 0) continue;
        const dir = Math.atan2(-a.Y, a.X), fs = Math.max(.4, Math.sqrt(Math.max(0, 1 - a.z * a.z)));
        sp += f.spine(a.p, dir, fs); } }
    let crown = "";
    if (f.crown) { const c = P(0, 0).p, w = rx * (f.crownW || .22), h = w * .5 * Math.max(.4, Math.sin(T) + .2), wd = [];
      for (let i = 0; i < 16; i++) { const t = Math.PI * 2 * i / 16, s = i % 2 ? .86 : 1; wd.push([c[0] + Math.cos(t) * w * s, c[1] + Math.sin(t) * h * s]); }
      const wool = K.sm(wd); crown = K.F(wool, f.crown) + K.clip(wool, K.F(K.sm(wd.map((q) => K.lerp(c, q, .55).map((v, j) => v + (j ? -h * .15 : 0)))), f.crownL || "#f6e6b0")) + K.outline(wool, K.FW * .6); }
    return K.F(d, col) + K.clip(d, inside + sp) + K.outline(d, K.OW * .85) + crown;
  }
  // a fleshy pad (prickly pear, bunny ears): an obovate paddle with its light half, edge band and soft areoles
  const PADP = (u) => u >= 1 ? 0 : .18 + .82 * Math.pow(Math.sin(Math.PI * Math.pow(u, .72)), .62) * (1 - .1 * u);
  function pad(K, base, ang, len, W, c, f = {}) {
    const a = rad(ang), dir = [Math.cos(a), Math.sin(a)], nm = [-dir[1], dir[0]], bend = f.bend || 0;
    const rib = [base, [base[0] + dir[0] * len * .5 + nm[0] * bend * len, base[1] + dir[1] * len * .5 + nm[1] * bend * len], [base[0] + dir[0] * len, base[1] + dir[1] * len]];
    return K.leaf(rib, W, c[0], { shape: PADP, light: c[1], lightSide: f.ls || 1, vein: c[2], veins: 0, rib: false, tex: false, edgeK: .8, inside: (S) => {
      let s = ""; const rows = Math.max(3, Math.round(len / (f.step || 9) * (K.mini ? .6 : 1)));
      for (let r = 0; r < rows; r++) { const u = .14 + .76 * r / Math.max(1, rows - 1), A = S.R.at(u), hw = W * PADP(u), cols = [-.62, 0, .62].concat(f.dense ? [-.31, .31] : []);
        cols.forEach((v, ci) => { if ((r + ci) % 2 && !f.dense) return; if (f.dense && (r % 2) !== (Math.abs(Math.round(v * 3.3)) % 2)) return;
          const p = [A.p[0] + A.nm[0] * v * hw, A.p[1] + A.nm[1] * v * hw]; s += f.tuft(p, A.ang * Math.PI / 180); }); }
      return s; } });
  }

  // ================================================================== 1. Golden barrel cactus
  // Echinocactus grusonii: a big ribbed green ball, flattened a little, with straight golden spines in tidy rows along
  // every rib and a pale yellow woolly crown; a ring of small yellow flower cups round the crown in summer.
  add("goldenbarrel", { name: "Golden barrel cactus", zone: "dry", size: "m", box: [150, 128],
    fact: "In the wild it is rare, but in gardens it is everywhere. Its nickname is mother-in-law's cushion, which nobody should test." },
  (K) => {
    const S = sand(K, 75, 124, 70, 20), cx = 75, cy = 72, rx = 50, ry = 44;  // scal: the rib bumps on the silhouette
    let s = S.back;
    s += globe(K, cx, cy, rx, ry, { n: 16, tilt: .5, scal: .016, col: "#5f8f4a", light: "#7aa95e", groove: "#3f6a38", ridge: "#8fbb6e", sp: .2, jit: .12, gap: 7, crown: "#ecd27c", crownL: "#f6e6b0", crownW: .26, bottom: Math.PI * .78,
      spine: (p, dir, fs) => areole(K, p, dir + .25, 5.6 * fs, { n: 4, nm: 2, spread: .7, col: "#e8bd44", w: 1.05, r: .8, wcol: "#f3dc8e" }) });
    // flower cups in a loose ring on the crown (odd number, never a pair)
    const c0 = [cx, cy - ry * Math.cos(.5) + 2];
    s += cup(K, c0[0] - 15, c0[1] + 3, .92, -40, { pet: "#f2cd4c", inner: "#e9bb38", line: "#d6a72e", mouth: "#e39a2e" }) + cup(K, c0[0] + 15, c0[1] + 3.4, .92, 40, { pet: "#f2cd4c", inner: "#e9bb38", line: "#d6a72e", mouth: "#e39a2e" })
      + cup(K, c0[0] - 2, c0[1] - 1, 1.02, -6, { pet: "#f2cd4c", inner: "#e9bb38", line: "#d6a72e", mouth: "#e39a2e" });
    s += S.front(58, 9) + S.pebbles([[14, 120, 3.6], [132, 121, 4.2], [122, 116, 2.4]]);
    return s;
  });

  // ================================================================== 2. Prickly pear
  // Opuntia: flat green paddle pads joined end to end (each new pad grows from the edge of the last), spaced areoles
  // with little tufts, a yellow flower cup and plum-red fruits (tunas) on the top edges. In a sand bed.
  const OP = ["#6f9c50", "#8fb86a", "#4f7a3c"];
  const opTuft = (K) => (p, a) => areole(K, p, a - Math.PI * .5 + .4, 3.4, { n: 3, nm: 1, spread: .5, col: "#e6d49a", r: 1, wcol: "#efe0b4" });
  function tuna(K, x, y, ang, k = 1) {
    const S = K.leafShape([[x, y], [x + Math.cos(rad(ang)) * 7 * k, y + Math.sin(rad(ang)) * 7 * k], [x + Math.cos(rad(ang)) * 14 * k, y + Math.sin(rad(ang)) * 14 * k]], 5.2 * k, { shape: "obovate" });
    const top = S.R.at(1).p;
    return K.F(S.d, "#a33a3e") + K.clip(S.d, K.F(K.halfD(S, 1), "#bf5a52") + (K.mini ? "" : [.45, .7].map((u) => { const a = S.R.at(u); return K.C(a.p[0] + a.nm[0] * 2, a.p[1] + a.nm[1] * 2, .7, "#e2a0a8") + K.C(a.p[0] - a.nm[0] * 2.4, a.p[1] - a.nm[1] * 2.4, .7, "#e2a0a8"); }).join(""))) + K.outline(S.d, K.FW * .8)
      + K.L(`M${K.pt([top[0] - 2 * k, top[1]])} Q${K.pt([top[0], top[1] - 1.4 * k])} ${K.pt([top[0] + 2 * k, top[1]])}`, "#7c2a3c", 1 * K.m, .9);
  }
  add("pricklypear", { name: "Prickly pear", zone: "dry", size: "l", box: [200, 196],
    fact: "Its fruits are sweet enough to make into jam, once someone has very patiently taken the prickles off." },
  (K) => {
    const S = sand(K, 100, 192, 92, 22), T = opTuft(K);
    let s = S.back;
    const P = (b, a, L, W, ls, bend) => pad(K, b, a, L, W, OP, { ls, bend, tuft: T, step: 10 });
    s += P([100, 186], -90, 72, 24, 1, 0);                                       // the old base pad
    s += P([86, 120], -122, 58, 20, 1, .03) + P([114, 118], -58, 62, 21, -1, -.03);
    s += P([60, 76], -150, 44, 16, 1, .02) + P([72, 74], -96, 46, 16, 1, 0) + P([136, 70], -40, 48, 17, -1, 0) + P([122, 66], -86, 40, 14, -1, 0);
    // fruit on the top edges, and one flower cup
    s += tuna(K, 60, 34, -120) + tuna(K, 82, 36, -58, .9) + tuna(K, 160, 42, -30, .95);
    s += cup(K, 124, 27, 1.1, 4, { pet: "#f2cf4e", inner: "#e9bd3a", line: "#d7a930", mouth: "#d98e2c", base: "#6f9c50", baseL: "#8fb86a" });
    s += S.front(32, 8, 100) + S.pebbles([[26, 188, 4], [170, 189, 3.6], [150, 183, 2.4]]);
    return s;
  });

  // ================================================================== 3. Bunny-ear cactus
  // Opuntia microdasys: small soft-green pads in pairs like a rabbit's ears, dotted with tidy tufts of golden glochids
  // (tufts, not a polka-dot sheet). In a small terracotta pot.
  add("bunnyear", { name: "Bunny-ear cactus", zone: "dry", size: "s", box: [124, 134],
    fact: "It has no long spines at all, only tiny golden tufts. They still stick to fingers like glitter, so it is a look-only bunny." },
  (K) => {
    const P0 = K.pot(62, 98, 60, 34, "terracotta"), by = P0.soilY, C = ["#82b05c", "#a2c97a", "#5e8a40"];
    const T = (p, a) => { const l = 1.5 * (K.mini ? 1.3 : 1); return K.L(`M${K.n(p[0] - l)},${K.n(p[1] - l * .3)} L${K.n(p[0] + l)},${K.n(p[1] + l * .3)} M${K.n(p[0] - l * .3)},${K.n(p[1] - l)} L${K.n(p[0] + l * .3)},${K.n(p[1] + l)}`, "#e2c25a", K.mini ? 1.1 : .9, 1) + K.C(p[0], p[1], .7 * (K.mini ? 1.3 : 1), "#f0d98a"); };
    const P = (b, a, L, W, ls) => pad(K, b, a, L, W, C, { ls, tuft: T, step: 7 });
    let s = P0.soil;
    s += P([62, by + 2], -90, 54, 22, 1);
    s += P([52, 50], -114, 40, 14, 1) + P([72, 50], -66, 40, 14, -1);
    s += P0.front;
    return s;
  });

  // ================================================================== 4. Moon cactus
  // Gymnocalycium mihanovichii 'Hibotan': a bright orange-red ball with no green of its own, grafted on top of a green
  // three-angled stem (Hylocereus) that feeds it. In a little celadon pot.
  add("mooncactus", { name: "Moon cactus", zone: "dry", size: "s", box: [84, 138],
    fact: "The colourful top has no green to make food, so it rides on a green cactus that cooks for both of them." },
  (K) => {
    const P0 = K.pot(42, 106, 46, 32, "celadon"), by = P0.soilY;
    let s = P0.soil;
    // the green stock: a three-angled column with wavy edges and soft areoles on the angles
    const stk = K.sm([[33.5, by + 1], [34, 86], [32.6, 76], [34, 66], [33, 56], [51, 56], [52, 66], [50.6, 76], [52, 86], [50.5, by + 1]]);
    s += K.F(stk, "#6d9a4f") + K.clip(stk, K.F("M42,40 L42,110 L30,110 L30,40Z", "#86b266") + K.L("M42.2,58 L42.6,104", "#4f7a3c", 1.2 * K.m, .9) + "") + K.outline(stk, K.FW * .85);
    [66, 78, 90].forEach((y, i) => { s += areole(K, [i % 2 ? 51.6 : 33.4, y], i % 2 ? -.3 : Math.PI + .3, 2.4, { n: 2, nm: 1, spread: .4, col: "#e6d49a", wool: false }); });
    // the grafted ball
    s += globe(K, 42, 38, 22, 19, { n: 8, tilt: .42, col: "#e0623e", light: "#f08a5e", groove: "#9c3c2a", ridge: "#f6a77c", sp: .34, scal: .04, crown: "#f2b28a", crownL: "#f8d2b4", crownW: .16,
      spine: (p, dir, fs) => areole(K, p, dir + .3, 3 * fs, { n: 3, nm: 2, spread: .6, col: "#e9cfa0", w: .9, wool: false }) });
    // the graft collar where the ball sits on the stock
    s += K.P("M33.6,57.4 Q42,61.4 50.4,57.4 L50,54.6 Q42,57.6 34,54.6Z", "#5f8a44", K.FW * .7);
    return s + P0.front;
  });

  // ================================================================== 5. Christmas cactus
  // Schlumbergera: a jungle cactus with no spines: chains of flat green segments with soft scalloped edges arch out and
  // down over the pot, and each chain ends in a hanging coral-red flower: a slim tube, two tiers of petals flared back,
  // and the stamens reaching out. In a cream pot.
  // a smooth flat segment (phylloclade): oblong, broadest near the top, a soft rounded shoulder, no teeth
  const XS = (u) => u >= 1 ? 0 : .34 + .66 * Math.pow(Math.sin(Math.PI * Math.min(1, .2 + u * .86)), .55);
  // the flower hangs from the tip: a slim tube, two petals swept back, a short skirt of petals forward, the stamens
  function xmasFlower(K, p, ang) {
    const a = rad(ang), T = [Math.cos(a), Math.sin(a)], W = (u, v) => [p[0] + T[0] * u - T[1] * v, p[1] + T[1] * u + T[0] * v];
    const RED = "#d4524a", BAND = "#ec8a72", DEEP = "#bb4040";
    let s = K.petal(W(13, 0), ang - 150, 12, 3.6, DEEP, { shape: "lance", band: RED, bandW: .45, bend: .12 }) + K.petal(W(13, 0), ang + 150, 12, 3.6, DEEP, { shape: "lance", band: RED, bandW: .45, bend: -.12 });
    s += K.stem([p, W(7, 0), W(14, 0)], 2.6, 4.6, RED, { band: BAND });
    s += K.petal(W(13, 0), ang - 28, 10, 4.2, RED, { shape: "elliptic", band: BAND, bandW: .5 }) + K.petal(W(13, 0), ang + 28, 10, 4.2, RED, { shape: "elliptic", band: BAND, bandW: .5 });
    s += K.L(`M${K.pt(W(15, 0))} Q${K.pt(W(20, .6))} ${K.pt(W(24, .4))}`, "#b84a62", 1 * K.m, 1) + K.C(...W(24, .4), 1.2 * (K.mini ? 1.3 : 1), "#f2dcae");
    return s;
  }
  add("christmascactus", { name: "Christmas cactus", zone: "under", size: "m", box: [196, 150],
    fact: "It is a cactus from the rainforest, where it perches in tree branches. It flowers when the nights get long, just in time for winter." },
  (K) => {
    const P0 = K.pot(98, 108, 56, 40, "terracotta"), by = P0.soilY, C = ["#5f9450", "#80b46a", "#3f6c3a"];
    const seg = (b, ang, L) => { const a = rad(ang), e = [b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L];
      return { s: K.leaf([b, K.lerp(b, e, .5), e], L * .32, C[0], { shape: XS, light: C[1], vein: C[2], veins: 0, tex: false, rw: .8, ew: .8 }), e: K.lerp(b, e, .94) }; };
    const chain = (b, a0, turn, ns, L, fl) => { let p = b, a = a0, out = ""; for (let i = 0; i < ns; i++) { const g = seg(p, a, L * (1 - i * .05)); out += g.s; p = g.e; a += turn; } return out + (fl ? xmasFlower(K, p, a) : ""); };
    let s = P0.soil;
    // a few long arching stems (never many short legs): [start angle, turn per segment, segments, length, flower]
    [[-118, -12, 4, 19, 1], [-64, 12, 4, 19, 1], [-92, 6, 3, 19, 0], [-142, -16, 3, 18, 0]].forEach(([a, t, ns, L, fl], i) => { s += chain([94 + i * 3, by], a, t, ns, L, fl); });
    [[-100, -10, 4, 19, 1], [-78, 14, 3, 19, 1], [-36, 18, 3, 18, 1]].forEach(([a, t, ns, L, fl], i) => { s += chain([94 + i * 4, by], a, t, ns, L, fl); });
    return s + P0.front;
  });

  // ================================================================== 6. Aloe vera
  // Aloe vera: a rosette of thick, upright grey-green leaves that taper to a point, with soft pale flecks and little
  // pale nubs along the edges, and a tall spike of hanging yellow tube flowers. In a terracotta pot.
  add("aloevera", { name: "Aloe vera", zone: "dry", size: "m", box: [150, 214],
    fact: "Its leaves are full of a cool, clear gel. People have kept a pot by the kitchen window for burns for thousands of years." },
  (K) => {
    const P0 = K.pot(75, 166, 64, 44, "terracotta"), by = P0.soilY, C = ["#77997f", "#a2c0a2", "#57785f"];
    const lf = (a, L, droop, W, ls) => { const rib = arc([75 + Math.cos(rad(a)) * 3, by], a, L, droop, 5);
      return K.leaf(rib, W, C[0], { shape: "lance", light: C[1], lightSide: ls, vein: C[2], veins: 0, rib: false, tex: false, edgeK: .78,
        inside: (S) => { if (K.mini) return ""; let t = ""; for (let i = 0; i < 6; i++) { const u = .18 + i * .11, A = S.R.at(u), v = (i % 2 ? .35 : -.3) * W * PK.PROF.lance(u);
          t += `<ellipse cx="${K.n(A.p[0] + A.nm[0] * v)}" cy="${K.n(A.p[1] + A.nm[1] * v)}" rx="1.4" ry=".75" transform="rotate(${K.n(A.ang)} ${K.n(A.p[0] + A.nm[0] * v)} ${K.n(A.p[1] + A.nm[1] * v)})" fill="#e3ead0" opacity=".85"/>`; }
          // the soft pale nubs on the edges
          for (let i = 0; i < 7; i++) { const u = .2 + i * .1, A = S.R.at(u); for (const sd of [1, -1]) { const hw = (sd > 0 ? S.hwA(u) : S.hwB(u)) * .94; t += K.C(A.p[0] + A.nm[0] * sd * hw, A.p[1] + A.nm[1] * sd * hw, .8, "#d9e2b8", .95); } }
          return t; } }); };
    let s = P0.soil;
    // the flower spike from the heart of the rosette, behind the leaves
    s += K.stem([[76, by], [77, 110], [80, 52], [82, 22]], 3, 2.2, "#7f9a5c", { band: "#9cb576" });
    // the raceme: buds at the top (green-tipped, pointing up), open yellow tubes hanging below
    const tube = (x, y, a, k, col, band) => { const e = [x + Math.cos(rad(a)) * 10 * k, y + Math.sin(rad(a)) * 10 * k];
      return K.stem([[x, y], K.lerp([x, y], e, .5), e], 1.8 * k, 3.6 * k, col, { band, ow: K.FW * .6 }) + K.C(e[0], e[1], 1.2 * k, "#d8d68a"); };
    // alternate flowers, each on its own little stalk off the spike, hanging as a slim bell (no wheat-ear packing)
    s += tube(82.6, 20, -86, .7, "#d98a4a", "#eaa66a");
    const fl = K.mini ? [[0, -1], [2, 1], [4, -1]] : [[0, -1], [1, 1], [2, -1], [3, 1], [4, -1], [5, 1]];
    fl.forEach(([i, sd]) => { const x = 82.4 - i * .3, y = 26 + i * 8, e = [x + sd * 7, y + 1.5];
      s += K.L(`M${x},${y} Q${K.n(x + sd * 4)},${K.n(y - 1.5)} ${K.n(e[0])},${K.n(e[1])}`, "#7f9a5c", 1.2 * K.m, 1) + tube(e[0], e[1], 90 + sd * 12, 1.15, i < 1 ? "#e39a44" : "#efb43e", "#f6d47a"); });
    s += lf(-104, 92, 14, 12.5, 1) + lf(-78, 96, -14, 12.5, -1) + lf(-128, 78, 30, 12.5, 1) + lf(-52, 80, -30, 12.5, -1);
    s += lf(-150, 62, 40, 12, 1) + lf(-30, 64, -40, 12, -1) + lf(-96, 70, 6, 13.5, 1) + lf(-84, 66, -8, 13.5, -1);
    return s + P0.front;
  });

  // ================================================================== 7. Agave
  // Agave americana (century plant): a wide rosette of stiff, broad blue-grey leaves, each ending in one dark tip
  // spine, with the pale ghost print of its neighbour's edge pressed into it from the bud. In a sand bed.
  add("agave", { name: "Agave", zone: "dry", size: "l", box: [224, 150],
    fact: "It is called the century plant, but it flowers after about twenty years: one enormous spike, taller than a house." },
  (K) => {
    const S = sand(K, 112, 146, 104, 18), C = ["#6f9396", "#a9c8c4", "#4f7476"], by = 134;
    const lf = (a, L, droop, W, ls, tu) => { const rib = arc([112 + Math.cos(rad(a)) * 4, by], a, L, droop, 5), e = rib[rib.length - 1], e0 = rib[rib.length - 2], l = Math.hypot(e[0] - e0[0], e[1] - e0[1]);
      const tip = [e[0] + (e[0] - e0[0]) / l * 7, e[1] + (e[1] - e0[1]) / l * 7];
      return K.stem([K.lerp(e0, e, .7), tip], 2.4, .8, "#6b4a34", { ow: K.FW * .55 }) + K.leaf(rib, W, C[0], { shape: "lance", light: C[1], lightSide: ls, vein: C[2], veins: 0, rib: false, tex: false, turn: tu || 0,
        inside: (Sh) => { if (K.mini) return ""; const q = []; for (let i = 0; i <= 12; i++) { const u = .3 + .55 * i / 12, A = Sh.R.at(u); q.push([A.p[0] + A.nm[0] * -ls * Sh.hwB(u) * .45, A.p[1] + A.nm[1] * -ls * Sh.hwB(u) * .45]); }
          const q2 = q.map((p, i) => { const A = Sh.R.at(.3 + .55 * i / 12); return [p[0] + A.nm[0] * -ls * 2.6, p[1] + A.nm[1] * -ls * 2.6]; });
          return K.L(K.sm(q, false), "#9dbdba", 1.4, .95) + K.L(K.sm(q2, false), "#5d8284", 1, .8); } }); };
    let s = S.back;
    s += lf(-100, 92, 4, 13, 1) + lf(-78, 92, -6, 13, -1) + lf(-124, 88, 16, 13, 1) + lf(-56, 90, -16, 13, -1);
    s += lf(-150, 92, 34, 13.5, 1) + lf(-30, 94, -34, 13.5, -1) + lf(-172, 88, 30, 13, 1, .1) + lf(-8, 90, -30, 13, -1, -.1);
    s += lf(-90, 56, 0, 12, 1);
    s += lf(-136, 62, 22, 12.5, 1) + lf(-44, 64, -22, 12.5, -1);
    s += S.front(64, 8) + S.pebbles([[20, 142, 3.6], [204, 141, 4], [188, 138, 2.4]]);
    return s;
  });

  // ================================================================== 8. Echeveria
  // Echeveria: a neat rosette of fat spoon-shaped leaves in rings, seen a little from above: powdery blue-green with
  // blush tips, the young leaves closed tight in the middle. In a shallow stone bowl of grit.
  add("echeveria", { name: "Echeveria", zone: "dry", size: "s", box: [164, 110],
    fact: "Every leaf it drops can grow a whole new rosette, so one plant quietly turns into a crowd." },
  (K) => {
    const P0 = K.pot(82, 80, 96, 28, "terracotta", { soil: "#a89478" }), cx = 82, cy = 70;
    let s = P0.soil;
    const tip = (S) => { const a = S.R.at(.92); return `<ellipse cx="${K.n(a.p[0])}" cy="${K.n(a.p[1])}" rx="2.4" ry="1.8" fill="#cf8f86" opacity=".9"/>`; };
    // rings of fat spoon leaves, back to front; each inner ring tilts up more and lifts its tips (a cupped rosette)
    const ring = (n, len, w, col, band, tilt, lift, rot, y0) => { const c = [cx, cy - y0], map = (q) => { const dx = q[0] - c[0], dy = q[1] - c[1]; return [c[0] + dx, c[1] + dy * tilt - Math.hypot(dx, dy) * lift]; };
      const as = []; for (let i = 0; i < n; i++) as.push(rot + 360 * i / n); as.sort((a, b) => Math.sin(rad(a)) - Math.sin(rad(b)));
      return as.map((a) => K.petal(c, a, len, w, col, { shape: "obovate", map, band, bandK: .66, bandW: .5, inside: tip, ow: K.FW * .8 })).join(""); };
    s += ring(9, 58, 16, "#6f9fa6", "#9cc4c6", .44, .05, -90, 0);
    s += ring(8, 44, 14, "#7aa9ad", "#a6cccd", .5, .22, -68, 5);
    s += ring(6, 28, 10.5, "#88b4b5", "#b2d5d3", .58, .44, -100, 10);
    s += ring(3, 13, 6.5, "#99c1bf", "#c0ddda", .7, .7, -30, 13);
    return s + P0.front;
  });
})();
