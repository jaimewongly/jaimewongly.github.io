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
    // (redrawn 2026-12-30, batch 6: a young offset barrel budding at the mother's foot on the right, a dry old flower
    // fallen on the sand, more pebbles; the mother's spines a touch longer and denser, as on an old plant)
    let s = S.back;
    s += globe(K, 125, 106, 15, 13.5, { n: 9, tilt: .55, scal: .02, col: "#5f8f4a", light: "#7aa95e", groove: "#3f6a38", ridge: "#8fbb6e", sp: .34, gap: 5, crown: "#ecd27c", crownL: "#f6e6b0", crownW: .3, bottom: Math.PI * .7,
      spine: (p, dir, fs) => areole(K, p, dir + .25, 3.6 * fs, { n: 3, nm: 2, spread: .6, col: "#e8bd44", w: .95, r: .7, wcol: "#f3dc8e" }) });
    s += globe(K, cx, cy, rx, ry, { n: 16, tilt: .5, scal: .016, col: "#5f8f4a", light: "#7aa95e", groove: "#3f6a38", ridge: "#8fbb6e", sp: .2, jit: .12, gap: 7, crown: "#ecd27c", crownL: "#f6e6b0", crownW: .26, bottom: Math.PI * .78,
      spine: (p, dir, fs) => areole(K, p, dir + .25, 6.4 * fs, { n: 5, nm: 2, spread: .8, col: "#e8bd44", w: 1.05, r: .8, wcol: "#f3dc8e" }) });
    // flower cups in a loose ring on the crown (odd number, never a pair)
    const c0 = [cx, cy - ry * Math.cos(.5) + 2];
    s += cup(K, c0[0] - 15, c0[1] + 3, .92, -40, { pet: "#f2cd4c", inner: "#e9bb38", line: "#d6a72e", mouth: "#e39a2e" }) + cup(K, c0[0] + 15, c0[1] + 3.4, .92, 40, { pet: "#f2cd4c", inner: "#e9bb38", line: "#d6a72e", mouth: "#e39a2e" })
      + cup(K, c0[0] - 2, c0[1] - 1, 1.02, -6, { pet: "#f2cd4c", inner: "#e9bb38", line: "#d6a72e", mouth: "#e39a2e" });
    s += S.front(58, 9) + S.front(16, 4, 125) + S.pebbles([[14, 120, 3.6], [108, 122, 3.4], [140, 123, 2.6], [26, 114, 2.2]]);
    // a dry old flower on the sand
    if (!K.mini) s += cup(K, 36, 121, .7, -78, { pet: "#d9b45c", inner: "#c99e48", line: "#b8903a", mouth: "#b88a3a", base: "#a09060", baseL: "#b4a470" });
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
    // (redrawn 2026-12-30, batch 7) a proper sprawling clump in the dry house's sand: an old woody base pad, pads on
    // pads in three tiers leaning every way (never a mirrored pair), a few back pads in a deeper green, tidy areoles
    // with a longer spine here and there, a young pad budding with its little cone leaves, a row of plum-red fruits
    // (tunas) along the top edges, two butter-yellow flowers, and a fallen pad rooting in the sand
    const S = sand(K, 100, 192, 94, 16), T = opTuft(K), OPB = ["#5f8a47", "#7aa45c", "#446a34"], OPY = ["#8cb862", "#a8cf7e", "#6a9448"];
    const T2 = (p, a) => { const d = a - Math.PI * .5 + .35; return T(p, a) + (K.mini ? "" : K.L(`M${K.pt(p)} l${K.n(Math.cos(d) * 6.4)},${K.n(Math.sin(d) * 6.4)}`, "#efe3bf", .7, 1)); };
    const P = (b, a, L, W, ls, bend, c = OP, tf = T) => pad(K, b, a, L, W, c, { ls, bend, tuft: tf, step: 10 });
    let s = S.back;
    // back pads (deeper green), then the leaning side pad, then the old base pad, woody at its foot
    s += P([122, 186], -64, 52, 18, -1, -.02, OPB) + P([68, 184], -116, 46, 16, 1, .02, OPB);
    s += P([78, 186], -150, 42, 15, 1, .03);
    s += P([98, 186], -88, 66, 24, 1, 0, OP, T2);
    // the old base pad turns corky at its foot: a soft tan wash and two bark cracks, clipped low inside the pad
    s += K.F("M84,188 C84,182 90,179 96,180 C102,178 108,181 112,177 L113,188Z", "#b39a6e", .55) + (K.mini ? "" : K.L("M92,186 q2,-3 1,-6 M104,186 q-1,-3 1,-5", "#8a7450", .8, .8));
    // the second tier, from the top edge of the base pad
    s += P([86, 128], -128, 56, 20, 1, .03, OP, T2) + P([110, 124], -56, 58, 21, -1, -.03, OP, T2);
    // the third tier
    s += P([46, 96], -162, 36, 13, 1, .02) + P([56, 90], -100, 42, 15, 1, 0) + P([138, 82], -78, 44, 15, -1, 0) + P([150, 88], -22, 34, 12, -1, .02);
    // a young pad budding on top, brighter, with tiny cone leaves along its edges
    s += P([50, 52], -78, 20, 7.5, -1, 0, OPY, () => "");
    [[-.9, 6], [.9, 10], [-.9, 14], [.9, 17]].forEach(([sd, u]) => { const a = rad(-78), p = [50 + Math.cos(a) * u - Math.sin(a) * sd * 5.6 * (u > 15 ? .6 : 1), 52 + Math.sin(a) * u + Math.cos(a) * sd * 5.6 * (u > 15 ? .6 : 1)];
      s += K.petal(p, -78 + sd * 70, 3.6, 1.2, "#b4d27c", { shape: "lance", edge: false, ow: K.FW * .5 }); });
    // fruit (tunas) along the top edges, and two flower cups
    s += tuna(K, 140, 44, -112, .95) + tuna(K, 152, 42, -70) + tuna(K, 158, 52, -36, .9) + tuna(K, 180, 74, -28, .85) + tuna(K, 74, 108, -112, .85);
    const Y = { pet: "#f2cf4e", inner: "#e9bd3a", line: "#d7a930", mouth: "#c8c45a", base: "#6f9c50", baseL: "#8fb86a" };
    s += cup(K, 20, 84, 1.1, -50, Y) + cup(K, 62, 50, 1.05, 10, Y);
    // a fallen pad lying on the sand, putting down roots
    if (!K.mini) s += K.L("M146,190 q-1,3 -3,5 M154,190 q0,3 1,5 M162,189 q1,3 3,4", "#8a6a44", .9, .9);
    s += P([142, 186], -8, 34, 11, -1, -.04, OPB);
    s += S.front(30, 7, 98) + S.pebbles([[24, 188, 4], [184, 189, 3.6], [132, 190, 2.4], [40, 191, 2.2]]);
    return s;
  });

  // ================================================================== 3. Bunny-ear cactus
  // Opuntia microdasys: small soft-green pads in pairs like a rabbit's ears, dotted with tidy tufts of golden glochids
  // (tufts, not a polka-dot sheet). In a small terracotta pot.
  add("bunnyear", { name: "Bunny-ear cactus", zone: "dry", size: "s", box: [124, 134],
    fact: "It has no long spines at all, only tiny golden tufts. They still stick to fingers like glitter, so it is a look-only bunny." },
  (K) => {
    // (redrawn 2026-12-30, batch 3: out of the little pot into the sand, a proper clump: pads on pads, ears in pairs,
    // a new pad budding and two butter-yellow flowers)
    const S = sand(K, 62, 131, 56, 9), by = 126, C = ["#82b05c", "#a2c97a", "#5e8a40"], CB = ["#739f50", "#90b86a", "#557e3a"];
    const T = (p, a) => { const l = 1.5 * (K.mini ? 1.3 : 1); return K.L(`M${K.n(p[0] - l)},${K.n(p[1] - l * .3)} L${K.n(p[0] + l)},${K.n(p[1] + l * .3)} M${K.n(p[0] - l * .3)},${K.n(p[1] - l)} L${K.n(p[0] + l * .3)},${K.n(p[1] + l)}`, "#e2c25a", K.mini ? 1.1 : .9, 1) + K.C(p[0], p[1], .7 * (K.mini ? 1.3 : 1), "#f0d98a"); };
    const P = (b, a, L, W, ls, c = C) => pad(K, b, a, L, W, c, { ls, tuft: T, step: 7 });
    let s = S.back;
    // the back pads and their ears
    s += P([84, by], -76, 50, 18, -1, CB) + P([98, 80], -66, 30, 11, -1, CB) + P([86, 78], -100, 32, 11.5, 1, CB);
    // the front mother pad with its pair of ears, a little new pad budding low on the right
    s += P([46, by + 1], -96, 60, 21, 1) + P([38, 70], -110, 38, 13.5, 1) + P([52, 68], -72, 40, 13.5, -1);
    s += P([66, by], -40, 20, 9, -1);
    // two flowers: yellow cups on the ear tops
    const Y = { pet: "#f2d264", inner: "#e8bf48", line: "#c9a03a", mouth: "#c8d06a", base: "#86b05c", baseL: "#a2c97a" };
    s += cup(K, 28, 36, 1.4, -12, Y) + cup(K, 104, 55, 1.2, 14, Y);
    return s + S.front(22, 3, 46);
  });

  // ================================================================== 4. Moon cactus
  // Gymnocalycium mihanovichii 'Hibotan': a bright orange-red ball with no green of its own, grafted on top of a green
  // three-angled stem (Hylocereus) that feeds it. In a little celadon pot.
  add("mooncactus", { name: "Moon cactus", zone: "dry", size: "s", box: [84, 138],
    fact: "The colourful top has no green to make food, so it rides on a green cactus that cooks for both of them." },
  (K) => {
    // (redrawn 2026-12-30, batch 4) out of the little pot and into the dry house's sand: a taller green three-angled
    // stock (Hylocereus) with wavy edges and woolly areoles, and on top the grafted ball, bigger and bolder, with a
    // little pup budding from its side and a pink cup flower opening on its crown, as they do in early summer
    const S = sand(K, 42, 136, 38, 9), by = 130;
    let s = S.back;
    // the green stock: a three-angled column with wavy edges, the near angle down its middle
    const stk = K.sm([[32.5, by + 1], [33.4, 116], [31.8, 104], [33.4, 92], [32, 80], [33.2, 70], [50.8, 70], [52, 80], [50.6, 92], [52.2, 104], [50.6, 116], [51.5, by + 1]]);
    s += K.F(stk, "#6d9a4f") + K.clip(stk, K.F("M42,50 L42,140 L28,140 L28,50Z", "#86b266") + K.L("M42.2,72 L42.6,128", "#4f7a3c", 1.2 * K.m, .9)) + K.outline(stk, K.FW * .85);
    [80, 92, 104, 116].forEach((y, i) => { s += areole(K, [i % 2 ? 51.6 : 32.6, y], i % 2 ? -.3 : Math.PI + .3, 2.4, { n: 2, nm: 1, spread: .4, col: "#e6d49a", wool: false }); });
    const ball = (cx, cy, rx, ry, n) => globe(K, cx, cy, rx, ry, { n, tilt: .42, col: "#e0623e", light: "#f08a5e", groove: "#9c3c2a", ridge: "#f6a77c", sp: .34, scal: .04, crown: "#f2b28a", crownL: "#f8d2b4", crownW: .16,
      spine: (p, dir, fs) => areole(K, p, dir + .3, 3 * fs, { n: 3, nm: 2, spread: .6, col: "#e9cfa0", w: .9, wool: false }) });
    // the ball, then a little pup budding low on its front
    s += ball(42, 46, 25, 22, 8) + ball(58, 60, 7, 6.2, 6);
    // the graft collar where the ball sits on the stock
    s += K.P("M33.2,71.4 Q42,75.4 50.8,71.4 L50.4,68.4 Q42,71.6 33.6,68.4Z", "#5f8a44", K.FW * .7);
    // a pink cup flower opening from the crown
    s += cup(K, 46, 26, 1.3, 10, { pet: "#f2a2b2", inner: "#ea8aa0", line: "#c86a82", mouth: "#f0d06a", base: "#e0623e", baseL: "#f08a5e" });
    return s + S.front(14, 3, 42);
  });

  // ================================================================== 5. Christmas cactus
  // Schlumbergera (redrawn 2026-12-30): a jungle cactus with no spines. Its stems are chains of FLAT green segments,
  // each an oblong pad with two rounded scallops down each side and a blunt end, joined end to end at a narrow waist.
  // The chains rise from the pot and arch out and over, hanging down past the rim, and each tip carries a hanging
  // cerise-red flower: a slim tube, an outer tier of petals swept right back, an inner tier flaring forward, and a
  // tuft of cream stamens with the pink style reaching out. In a terracotta pot.
  // a segment's half-width along it: narrow waist, two rounded scallops, a broad blunt end
  let XSt = null; const XS = (u) => (XSt || (XSt = window.SEA_KIT.table([[0, .26], [.1, .5], [.24, .82], [.36, .64], [.52, .9], [.64, .74], [.8, 1], [.92, .86], [.98, .5], [1, 0]])))(u);   // lazy: some games load this file before sea-kit
  function xmasFlower(K, p, ang) {
    const a = rad(ang), T = [Math.cos(a), Math.sin(a)], W = (u, v) => [p[0] + T[0] * u - T[1] * v, p[1] + T[1] * u + T[0] * v];
    const RED = "#d6455c", BAND = "#ee8a96", DEEP = "#b4344a";
    // the outer tier, swept back past the tube
    let s = K.petal(W(14, 0), ang - 152, 13, 3.8, DEEP, { shape: "lance", band: RED, bandW: .5, bend: .14 }) + K.petal(W(14, 0), ang + 152, 13, 3.8, DEEP, { shape: "lance", band: RED, bandW: .5, bend: -.14 });
    // the calyx at the joint and the slim tube
    s += K.stem([p, W(7, 0), W(15, 0)], 2.4, 4.6, RED, { band: BAND });
    s += K.petal(W(15, 0), ang - 122, 10, 3.2, RED, { shape: "lance", band: BAND, bandW: .45, bend: .1 }) + K.petal(W(15, 0), ang + 122, 10, 3.2, RED, { shape: "lance", band: BAND, bandW: .45, bend: -.1 });
    // the inner tier flaring forward, then the stamens and style
    s += K.petal(W(15, 0), ang - 30, 12, 4, RED, { shape: "elliptic", band: BAND, bandW: .5 }) + K.petal(W(15, 0), ang + 30, 12, 4, RED, { shape: "elliptic", band: BAND, bandW: .5 }) + K.petal(W(15, 0), ang, 11, 3.6, BAND, { shape: "elliptic", band: "#f4aab0", bandW: .5 });
    if (!K.mini) s += K.L(`M${K.pt(W(18, 0))} Q${K.pt(W(23, -1.2))} ${K.pt(W(27, -2))} M${K.pt(W(18, 0))} Q${K.pt(W(23, 1.2))} ${K.pt(W(27, 2))}`, "#efe0b8", .9, 1);
    s += K.L(`M${K.pt(W(16, 0))} Q${K.pt(W(23, .5))} ${K.pt(W(30, .3))}`, "#c43a62", 1.1 * K.m, 1) + K.C(...W(30, .3), 1.3 * (K.mini ? 1.3 : 1), "#e46a8a");
    return s;
  }
  add("christmascactus", { name: "Christmas cactus", zone: "under", size: "m", box: [196, 150],
    fact: "It is a cactus from the rainforest, where it perches in tree branches. It flowers when the nights get long, just in time for winter." },
  (K) => {
    const P0 = K.pot(98, 108, 56, 40, "terracotta"), by = P0.soilY, C = ["#5f9450", "#80b46a", "#3f6c3a"], CB = ["#4f8344", "#6ea25c", "#365f33"];
    const seg = (b, ang, L, c) => { const a = rad(ang), e = [b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L];
      return { s: K.leaf([b, K.lerp(b, e, .5), e], L * .34, c[0], { shape: XS, light: c[1], vein: c[2], veins: 0, tex: false, rw: .7, ew: .8, N: K.mini ? 14 : 30 }), e: K.lerp(b, e, .96) }; };
    // a chain: up and out from the soil, then each segment turns a little more towards the ground (sd: which way)
    const chain = (b, a0, turn, ns, L, c, fl, sd) => { let p = b, a = a0, out = ""; for (let i = 0; i < ns; i++) { const g = seg(p, a, L * (1 - i * .04), c); out += g.s; p = g.e; a += sd * turn * (1 + i * .25); }
      return out + (fl ? xmasFlower(K, p, a - sd * turn * .5) : ""); };
    let s = P0.soil;
    // back chains, a shade darker
    [[-104, 16, 5, 17, 1, -1], [-76, 16, 5, 17, 1, 1], [-92, 8, 4, 16, 0, -1]].forEach(([a, t, ns, L, fl, sd], i) => { s += chain([92 + i * 6, by], a, t, ns, L, CB, fl, sd); });
    s += P0.front;
    // front chains spilling out over the rim on both sides and hanging down
    [[-132, 17, 6, 17, 1, -1], [-48, 17, 6, 17, 1, 1], [-112, 13, 5, 17, 1, -1], [-68, 13, 5, 17, 1, 1], [-88, 10, 4, 16, 1, 1]].forEach(([a, t, ns, L, fl, sd], i) => { s += chain([86 + i * 6, by - 1], a, t, ns, L, C, fl, sd); });
    return s;
  });

  // ================================================================== 6. Aloe vera
  // Aloe vera: a rosette of thick, upright grey-green leaves that taper to a point, with soft pale flecks and little
  // pale nubs along the edges, and a tall spike of hanging yellow tube flowers. In a terracotta pot.
  add("aloevera", { name: "Aloe vera", zone: "dry", size: "m", box: [150, 214],
    fact: "Its leaves are full of a cool, clear gel. People have kept a pot by the kitchen window for burns for thousands of years." },
  (K) => {
    // (redrawn 2026-12-30, batch 4) out of the pot and into the dry house's sand: a bigger, fuller rosette of thick,
    // upright grey-green leaves that taper to a point, soft pale flecks and little pale teeth along the edges, two
    // young pups budding up beside it (the way aloes spread), and a tall spike of hanging yellow tube flowers
    const S = sand(K, 75, 212, 72, 10, {}), by = 204, C = ["#77997f", "#a2c0a2", "#57785f"], CB = ["#688a70", "#8fae90", "#4c6c54"];
    const lf = (x, a, L, droop, W, ls, c = C) => { const rib = arc([x + Math.cos(rad(a)) * 3, by], a, L, droop, 5);
      return K.leaf(rib, W, c[0], { shape: "lance", light: c[1], lightSide: ls, vein: c[2], veins: 0, rib: false, tex: false, edgeK: .78,
        inside: (Sh) => { if (K.mini) return ""; let t = ""; for (let i = 0; i < 6; i++) { const u = .18 + i * .11, A = Sh.R.at(u), v = (i % 2 ? .35 : -.3) * W * PK.PROF.lance(u);
          t += `<ellipse cx="${K.n(A.p[0] + A.nm[0] * v)}" cy="${K.n(A.p[1] + A.nm[1] * v)}" rx="1.4" ry=".75" transform="rotate(${K.n(A.ang)} ${K.n(A.p[0] + A.nm[0] * v)} ${K.n(A.p[1] + A.nm[1] * v)})" fill="#e3ead0" opacity=".85"/>`; }
          for (let i = 0; i < 7; i++) { const u = .2 + i * .1, A = Sh.R.at(u); for (const sd of [1, -1]) { const hw = (sd > 0 ? Sh.hwA(u) : Sh.hwB(u)) * .94; t += K.C(A.p[0] + A.nm[0] * sd * hw, A.p[1] + A.nm[1] * sd * hw, .8, "#d9e2b8", .95); } }
          return t; } }); };
    let s = S.back;
    // the flower spike from the heart of the rosette, behind the leaves
    s += K.stem([[76, by], [77, 140], [80, 70], [83, 26]], 3.2, 2.2, "#7f9a5c", { band: "#9cb576" });
    const tube = (x, y, a, k, col, band) => { const e = [x + Math.cos(rad(a)) * 10 * k, y + Math.sin(rad(a)) * 10 * k];
      return K.stem([[x, y], K.lerp([x, y], e, .5), e], 1.8 * k, 3.6 * k, col, { band, ow: K.FW * .6 }) + K.C(e[0], e[1], 1.2 * k, "#d8d68a"); };
    s += tube(83.4, 24, -86, .7, "#d98a4a", "#eaa66a") + tube(83, 30, -110, .7, "#d98a4a", "#eaa66a");
    const fl = K.mini ? [[0, -1], [2, 1], [4, -1], [6, 1]] : [[0, -1], [1, 1], [2, -1], [3, 1], [4, -1], [5, 1], [6, -1], [7, 1]];
    fl.forEach(([i, sd]) => { const x = 83 - i * .3, y = 32 + i * 7.4, e = [x + sd * 7, y + 1.5];
      s += K.L(`M${x},${y} Q${K.n(x + sd * 4)},${K.n(y - 1.5)} ${K.n(e[0])},${K.n(e[1])}`, "#7f9a5c", 1.2 * K.m, 1) + tube(e[0], e[1], 90 + sd * 12, 1.15, i < 2 ? "#e39a44" : "#efb43e", "#f6d47a"); });
    // the back leaves, a shade darker, then the front ring
    s += lf(75, -104, 104, 14, 13.5, 1, CB) + lf(75, -76, 108, -14, 13.5, -1, CB) + lf(75, -128, 90, 30, 13.5, 1, CB) + lf(75, -52, 92, -30, 13.5, -1, CB);
    s += lf(75, -152, 70, 40, 13, 1) + lf(75, -28, 72, -40, 13, -1) + lf(75, -96, 80, 6, 14.5, 1) + lf(75, -84, 76, -8, 14.5, -1) + lf(75, -120, 70, 16, 14, -1) + lf(75, -60, 70, -16, 14, 1);
    // the pups: two small rosettes budding up from the sand beside the mother
    const pup = (x, k, sd) => lf(x, -120, 34 * k, 18, 8 * k, 1) + lf(x, -60, 34 * k, -18, 8 * k, -1) + lf(x, -90 + sd * 6, 40 * k, 0, 8.6 * k, sd);
    s += pup(20, 1, 1) + pup(130, .9, -1);
    return s + S.front(24, 4, 75) + S.front(12, 3, 20) + S.front(11, 3, 130);
  });

  // ================================================================== 7. Agave
  // Agave americana (century plant): a wide rosette of stiff, broad blue-grey leaves, each ending in one dark tip
  // spine, with the pale ghost print of its neighbour's edge pressed into it from the bud. In a sand bed.
  add("agave", { name: "Agave", zone: "dry", size: "l", box: [224, 150],
    fact: "It is called the century plant, but it flowers after about twenty years: one enormous spike, taller than a house." },
  (K) => {
    // (redrawn 2026-12-30, batch 8) a bolder rosette with agave's real armour: a row of small hooked brown teeth down
    // both edges of every leaf, the long dark tip spine, the pale ghost prints, a few outer leaves arching over and
    // curling back at the tips, the tight cone of young leaves in the heart, and two pups coming up from the sand on
    // runners beside the mother
    const S = sand(K, 112, 146, 106, 18), C = ["#6f9396", "#a9c8c4", "#4f7476"], CB = ["#5f8285", "#93b4b0", "#45686a"], by = 134;
    const lf = (a, L, droop, W, ls, tu, cx = 112, c = C) => { const rib = arc([cx + Math.cos(rad(a)) * 4, by], a, L, droop, 5), e = rib[rib.length - 1], e0 = rib[rib.length - 2], l = Math.hypot(e[0] - e0[0], e[1] - e0[1]);
      const tip = [e[0] + (e[0] - e0[0]) / l * 8, e[1] + (e[1] - e0[1]) / l * 8], Sh = K.leafShape(rib, W, { shape: "lance", turn: tu || 0 });
      // the teeth: small hooked thorns along both edges, pointing up the leaf, drawn behind it so only the hooks show
      let teeth = ""; const nt = K.mini ? 3 : Math.round(L / 11);
      for (let i = 0; i < nt; i++) { const u = .2 + .66 * i / nt; for (const sd of [1, -1]) { const q = Sh.R.at(u), hw = (sd > 0 ? Sh.hwA(u) : Sh.hwB(u)), b0 = off(q, sd, hw - .6), tp = [b0[0] + q.nm[0] * sd * 3 + q.T[0] * 2.4, b0[1] + q.nm[1] * sd * 3 + q.T[1] * 2.4];
        const b1 = [b0[0] + q.T[0] * 2.6, b0[1] + q.T[1] * 2.6], b2 = [b0[0] - q.T[0] * 1.6, b0[1] - q.T[1] * 1.6];
        teeth += `<path d="M${K.pt(b2)} L${K.pt(tp)} L${K.pt(b1)}Z" fill="#6b4a34" stroke="${K.INK}" stroke-width="${K.n(K.FW * .4)}" stroke-linejoin="round"/>`; } }
      return K.stem([K.lerp(e0, e, .7), tip], 2.6, .8, "#6b4a34", { ow: K.FW * .55 }) + teeth + K.leaf(rib, W, c[0], { shape: "lance", light: c[1], lightSide: ls, vein: c[2], veins: 0, rib: false, tex: false, turn: tu || 0,
        inside: (Sh2) => { if (K.mini) return ""; const q = []; for (let i = 0; i <= 12; i++) { const u = .3 + .55 * i / 12, A = Sh2.R.at(u); q.push([A.p[0] + A.nm[0] * -ls * Sh2.hwB(u) * .45, A.p[1] + A.nm[1] * -ls * Sh2.hwB(u) * .45]); }
          const q2 = q.map((p, i) => { const A = Sh2.R.at(.3 + .55 * i / 12); return [p[0] + A.nm[0] * -ls * 2.6, p[1] + A.nm[1] * -ls * 2.6]; });
          // the teeth's own prints, pressed in along the ghost line
          let pr = ""; for (let i = 2; i < 12; i += 2) pr += K.C(q[i][0], q[i][1], .9, "#5d8284", .8);
          return K.L(K.sm(q, false), "#9dbdba", 1.4, .95) + K.L(K.sm(q2, false), "#5d8284", 1, .8) + pr; } }); };
    const off = (a, s2, h) => [a.p[0] + a.nm[0] * s2 * h, a.p[1] + a.nm[1] * s2 * h];
    let s = S.back;
    // the runners to the pups, just under the sand's skin
    if (!K.mini) s += K.L("M90,140 Q60,144 30,141 M136,140 Q166,143 194,140", "#c4a06a", 1.6, .9);
    // the pups: little rosettes of their own
    const pup = (x, k) => lf(-120, 26 * k, 14, 6.4 * k, 1, 0, x, CB) + lf(-60, 26 * k, -14, 6.4 * k, -1, 0, x, CB) + lf(-90, 30 * k, 0, 7 * k, 1, 0, x);
    s += pup(28, 1) + pup(198, .86);
    // the back leaves (a shade darker), then the outer ring arching over, then the front and the heart
    s += lf(-100, 94, 4, 13, 1, 0, 112, CB) + lf(-78, 94, -6, 13, -1, 0, 112, CB) + lf(-124, 90, 16, 13, 1, 0, 112, CB) + lf(-56, 92, -16, 13, -1, 0, 112, CB);
    s += lf(-150, 92, 32, 13.5, 1) + lf(-30, 94, -32, 13.5, -1) + lf(-168, 82, 22, 13, 1, .1) + lf(-12, 84, -22, 13, -1, -.1);
    s += lf(-136, 64, 22, 12.5, 1) + lf(-44, 66, -22, 12.5, -1);
    // the heart: a tight cone of young leaves still pressed together
    s += lf(-98, 52, 0, 10, 1) + lf(-82, 54, 0, 10, -1) + lf(-90, 62, 0, 9, 1);
    s += S.front(64, 8) + S.pebbles([[52, 144, 3.6], [176, 143, 4], [160, 140, 2.4]]);
    return s;
  });

  // ================================================================== 8. Echeveria
  // (redrawn 2026-12-30, batch 5: out of its bowl onto a sand bed) A tight rosette of fat spoon leaves, powdery
  // blue-green (the "farina" bloom), each with a tiny pointed blush tip, the inner rings cupped up. Two little PUPS
  // (offsets) huddle beside it, and a fallen leaf on the sand has grown its own baby rosette and pink roots (the fact).
  // From between the leaves arches a slim flower stalk with coral bell flowers, yellow inside, nodding along it.
  add("echeveria", { name: "Echeveria", zone: "dry", size: "s", box: [164, 110],
    fact: "Every leaf it drops can grow a whole new rosette, so one plant quietly turns into a crowd." },
  (K) => {
    const by = 106, n = K.n, Sd = sand(K, 80, by, 78, 10);
    let s = Sd.back;
    const tip = (S) => { const a = S.R.at(.94); return `<ellipse cx="${n(a.p[0])}" cy="${n(a.p[1])}" rx="2.4" ry="1.8" fill="#cf8f86" opacity=".9"/>`; };
    // a rosette: rings of fat spoon leaves, back to front; each inner ring tilts up more and lifts its tips
    const rosette = (cx, cy, k, rings) => rings.map(([nl, len, w, col, band, tilt, lift, rot, y0]) => { const c = [cx, cy - y0 * k], map = (q) => { const dx = q[0] - c[0], dy = q[1] - c[1]; return [c[0] + dx, c[1] + dy * tilt - Math.hypot(dx, dy) * lift]; };
      const as = []; for (let i = 0; i < nl; i++) as.push(rot + 360 * i / nl); as.sort((a, b) => Math.sin(rad(a)) - Math.sin(rad(b)));
      return as.map((a) => K.petal(c, a, len * k, w * k, col, { shape: "obovate", map, band, bandK: .66, bandW: .5, inside: tip, ow: K.FW * .8, tipX: 1.6 * k })).join(""); }).join("");
    const R4 = [[9, 50, 15, "#6f9fa6", "#9cc4c6", .44, .05, -90, 0], [8, 38, 13, "#7aa9ad", "#a6cccd", .5, .22, -68, 5], [6, 25, 10, "#88b4b5", "#b2d5d3", .58, .44, -100, 10], [3, 12, 6.2, "#99c1bf", "#c0ddda", .7, .7, -30, 13]];
    // the flower stalk (behind the rosette): it arches up and over, coral bells nodding from it, buds at the tip
    const stk = [[86, by - 22], [94, 54], [110, 26], [128, 18], [140, 28]], SR = K.along(stk, 30);
    s += K.stem(stk, 2.8, 1.8, "#c08a7a", { band: "#d6a696", ow: K.FW * .6 });
    const bell = (p, a, k = 1) => { const d = [Math.cos(rad(a)), Math.sin(rad(a))], nm = [-d[1], d[0]], P = (v, x) => [p[0] + d[0] * v * 9 * k + nm[0] * x * k, p[1] + d[1] * v * 9 * k + nm[1] * x * k];
      const bd = K.sm([P(0, 1.6), P(.5, 3.4), P(.96, 4), P(1.06, 2), P(1, 0), P(1.06, -2), P(.96, -4), P(.5, -3.4), P(0, -1.6)]);
      return K.F(bd, "#e07a52") + K.clip(bd, K.F(K.sm([P(.6, 4.4), P(1.2, 4.4), P(1.2, -4.4), P(.6, -4.4)]), "#ecb04c") + K.F(K.sm([P(-.1, 4.4), P(.6, 4.4), P(.6, 0), P(-.1, 0)]), "#ea9a6a", .8)) + K.outline(bd, K.FW * .6); };
    [[.34, 1], [.52, 1], [.68, .95], [.82, .85]].forEach(([u, k], i) => { const q = SR.at(u); s += bell([q.p[0], q.p[1] + 1], 90 + (i % 2 ? 10 : -10), k * (K.mini ? 1.25 : 1)); });
    s += [.92, .99].map((u) => { const q = SR.at(u); return `<ellipse cx="${n(q.p[0])}" cy="${n(q.p[1] + 3)}" rx="2.2" ry="3" fill="#e08a62" stroke="${K.INK}" stroke-width="${n(K.FW * .5)}"/>`; }).join("");
    // the pups: small rosettes snug against the big one
    s += rosette(132, by - 8, .42, R4.slice(0, 3)) + rosette(30, by - 7, .36, R4.slice(0, 3));
    // the big rosette
    s += rosette(78, by - 27, 1, R4);
    // the fallen leaf with its baby rosette and pink roots
    const fl = K.leafShape([[110, by - 4], [118, by - 5], [127, by - 3]], 4.4, { shape: "obovate" });
    s += (K.mini ? "" : K.L(`M114,${by - 3} q-2,3 -5,4 M116,${by - 3} q0,3 -2,5`, "#d49a92", 1, .9)) + K.F(fl.d, "#7aa9ad") + K.outline(fl.d, K.FW * .7) + K.petal([113, by - 6], -120, 5, 2.2, "#88b4b5", { shape: "obovate", ow: K.FW * .45 }) + K.petal([113, by - 6], -60, 5, 2.2, "#88b4b5", { shape: "obovate", ow: K.FW * .45 }) + K.petal([113, by - 6], -90, 6, 2.4, "#99c1bf", { shape: "obovate", ow: K.FW * .45 });
    return s + Sd.front(30, 4, 78);
  });

  // ================================================================== 9. String of hearts
  // Ceropegia woodii: a hanging pot on three cords from a hook, and long thin purple strands spilling down, with pairs
  // of small heart leaves, dark green marbled silver, along them. The top of the box is the hook.
  add("stringofhearts", { name: "String of hearts", zone: "under", size: "m", hang: true, box: [128, 216],
    fact: "Its strands can trail down for metres. Tiny pink lantern flowers appear along them, looking like little balloons." },
  (K) => {
    const P0 = K.pot(64, 50, 54, 30, "celadon"), by = P0.soilY, n = K.n;
    const cords = `M64,6 L39,${n(51)} M64,6 L89,${n(51)} M64,6 L64,${n(49)}`;
    let s = K.L(cords, K.INK, 1.9 * K.m, 1) + K.L(cords, "#c9a26a", .9 * K.m, 1) + `<circle cx="64" cy="5" r="${n(3.4)}" fill="none" stroke="${K.INK}" stroke-width="${n(1.8 * K.m)}"/>`;
    s += P0.soil + P0.front;
    // a heart leaf: notch at the strand, two round lobes, the point hanging down and out; silver marbling inside
    const heart = (p, ang, r) => { const a = rad(ang), R = (x, y) => K.pt([p[0] + x * Math.cos(a) - y * Math.sin(a), p[1] + x * Math.sin(a) + y * Math.cos(a)]);
      const d = `M${R(0, .12 * r)} C${R(-.5 * r, -.75 * r)} ${R(-1.55 * r, -.2 * r)} ${R(-.9 * r, .7 * r)} C${R(-.6 * r, 1.1 * r)} ${R(-.2 * r, 1.4 * r)} ${R(0, 1.7 * r)} C${R(.2 * r, 1.4 * r)} ${R(.6 * r, 1.1 * r)} ${R(.9 * r, .7 * r)} C${R(1.55 * r, -.2 * r)} ${R(.5 * r, -.75 * r)} ${R(0, .12 * r)}Z`;
      const m = `M${R(0, .35 * r)} C${R(-.35 * r, .1 * r)} ${R(-.75 * r, .6 * r)} ${R(0, 1.2 * r)} C${R(.75 * r, .6 * r)} ${R(.35 * r, .1 * r)} ${R(0, .35 * r)}Z`;
      return K.F(d, "#4f8058") + K.clip(d, K.F(m, "#a9c6a8", .95) + K.F(`M${R(0, -1 * r)} L${R(2 * r, -1 * r)} L${R(2 * r, 2 * r)} L${R(0, 2 * r)}Z`, "#3f6c4a", .45)) + K.outline(d, K.FW * .62); };
    const strand = (pts, every) => { const R = K.along(pts, 80); let st = K.L(K.sm(pts, false), K.INK, 2.2 * K.m, 1) + K.L(K.sm(pts, false), "#9a6a82", 1 * K.m, 1);
      const nL = Math.floor(R.len / (every * (K.mini ? 1.6 : 1)));
      for (let i = 1; i <= nL; i++) { const a = R.at(Math.min(.99, i / nL)), r = (6.6 - i / nL * 1.8) * (K.mini ? 1.2 : 1), down = a.ang - 90; st += heart(a.p, down + 38, r) + heart(a.p, down - 38, r); }
      return st; };
    // (redrawn 2026-12-30) five strands of different lengths, the back ones first, a few pink lantern flowers (a
    // swollen pale base, a slim tube, and a dark purple cage of joined petal tips) and a little round tuber on a strand
    const lanternF = (p, ang) => { const a = rad(ang), d = [Math.cos(a), Math.sin(a)], q = (t, w) => [p[0] + d[0] * t - d[1] * w, p[1] + d[1] * t + d[0] * w];
      const tube = K.sm([q(0, 1.2), q(2, 3.4), q(5, 3.2), q(7, 1.6), q(13, 1.8), q(15, 3), q(18, 2.6), q(20, 0), q(18, -2.6), q(15, -3), q(13, -1.8), q(7, -1.6), q(5, -3.2), q(2, -3.4), q(0, -1.2)]);
      const cage = K.sm([q(13, 1.8), q(15, 3), q(18, 2.6), q(20, 0), q(18, -2.6), q(15, -3), q(13, -1.8)]);
      return K.F(tube, "#e8c8d0") + K.clip(tube, K.F(K.sm([q(0, 1.2), q(2, 3.4), q(5, 3.2), q(7, 0), q(5, -3.2), q(2, -3.4), q(0, -1.2)]), "#d8a0b4")) + K.outline(tube, K.FW * .55)
        + K.F(cage, "#5e3456") + (K.mini ? "" : K.L(`M${K.pt(q(14, 0))} L${K.pt(q(19.6, 0))}`, "#8a5a82", .8, 1)) + K.outline(cage, K.FW * .55); };
    const flower = (pts, u, sd) => { const R = K.along(pts, 60), a = R.at(u); const st = [a.p[0] + sd * 5, a.p[1] + 2];
      return K.L(`M${K.pt(a.p)} L${K.pt(st)}`, "#9a6a82", 1.1 * K.m, 1) + lanternF(st, sd > 0 ? -60 : -120); };
    const S1 = [[50, by], [40, by - 2], [28, 62], [20, 100], [30, 132], [22, 170]], S2 = [[78, by], [90, by - 2], [100, 64], [108, 104], [98, 150], [106, 206]];
    const S3 = [[64, by], [64, 64], [56, 100], [64, 136], [58, 182]], S4 = [[58, by], [50, 62], [44, 84], [48, 104]], S5 = [[70, by], [80, 64], [84, 92], [80, 116]];
    s += strand(S4, 17) + strand(S5, 17);
    s += strand(S1, 16) + strand(S2, 17) + strand(S3, 18);
    s += flower(S1, .5, 1) + flower(S2, .38, -1) + flower(S3, .7, 1);
    if (!K.mini) s += flower(S2, .78, -1) + K.Co(60, 150, 3.4, "#a88a6a") + K.C(59, 149, 1.2, "#c8ac8a");
    return s;
  });

  // ================================================================== 10. Living stones
  // Lithops: little fat pairs of leaves that look like pebbles, sunk in grit to their flat tops. Each top has a
  // patterned window; the split between the two leaves runs front to back (a seam, never a mouth). One yellow daisy
  // comes up out of a split.
  function lithop(K, cx, gy, rx, c, seed) {
    // (redrawn 2026-12-30) seen from a little above: one short plump body sunk in the grit, its FLAT TOP an oval split
    // front to back into two leaves by a fissure; each leaf top carries a darker see-through window marbled with paler
    // islands and fine lines, round a paler rim. The fissure is a seam running away from us, never a mouth.
    const n = K.n, ry = rx * .58, hs = rx * .42, ty = gy - hs;
    const body = `M${n(cx - rx)},${n(ty)} A${n(rx)},${n(ry)} 0 0 1 ${n(cx + rx)},${n(ty)} L${n(cx + rx * .97)},${n(gy + 2)} L${n(cx - rx * .97)},${n(gy + 2)}Z`;
    const top = `M${n(cx - rx)},${n(ty)} A${n(rx)},${n(ry)} 0 0 1 ${n(cx + rx)},${n(ty)} A${n(rx)},${n(ry)} 0 0 1 ${n(cx - rx)},${n(ty)}Z`;
    const hs2 = (i) => { const x = Math.sin((i + seed * 13) * 78.233) * 43758.5; return x - Math.floor(x); };
    // a window on each half: the half-oval pulled in towards its own middle, its inner edge following the fissure
    const win = (sd) => { const q = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (sd > 0 ? -.5 + i / 16 : .5 + i / 16); q.push([cx + Math.cos(a) * rx * .76 + sd * rx * .06, ty + Math.sin(a) * ry * .7]); }
      return K.sm(q.map(([x, y], i) => [x + (hs2(i + sd) - .5) * rx * .08, y])); };
    let inner = K.F(`M${n(cx - rx - 2)},${n(ty - ry - 2)} H${n(cx)} V${n(gy + 4)} H${n(cx - rx - 2)}Z`, c.sideL);
    inner += K.F(top, c.rim) + K.F(win(-1), c.win2) + K.F(win(1), c.win);
    if (!K.mini) { let isl = "", ln = "";
      for (let i = 0; i < 7; i++) { const sd = i % 2 ? 1 : -1, x = cx + sd * rx * (.2 + .5 * hs2(i)), y = ty + (hs2(i + 9) - .5) * ry * .9; isl += K.C(x, y, .7 + hs2(i + 4) * .9, c.rim, .95); }
      for (const sd of [-1, 1]) { const x = cx + sd * rx * .45; ln += `M${n(x - sd * rx * .2)},${n(ty + ry * .25)} L${n(x)},${n(ty)} L${n(x + sd * rx * .16)},${n(ty - ry * .3)} M${n(x)},${n(ty)} L${n(x + sd * rx * .18)},${n(ty + ry * .2)} `; }
      inner += isl + K.L(ln, c.line, .75, .8); }
    // the fissure: a dark seam across the top from back to front, and on down the front of the body
    inner += K.L(`M${n(cx)},${n(ty - ry)} Q${n(cx + rx * .04)},${n(ty)} ${n(cx)},${n(ty + ry)} L${n(cx)},${n(gy + 2)}`, K.INK, 1.5 * K.m, 1);
    return K.F(body, c.side) + K.clip(body, inner) + K.outline(body, K.FW * .8) + K.outline(top, K.FW * .55);
  }
  add("lithops", { name: "Living stones", zone: "dry", size: "s", box: [176, 100],
    fact: "They hide in plain sight by looking exactly like pebbles. Each year a new pair of leaves grows up from inside the old pair." },
  (K) => {
    const S = sand(K, 88, 96, 84, 14, { col: "#d8bf92" });
    let s = S.back;
    // warm, varied stones: side, lit side, rim round the windows, the windows (two tones), their marbling lines
    const C1 = { side: "#b08a6c", sideL: "#c6a284", rim: "#d6b994", win: "#8a6650", win2: "#96725a", line: "#6a4a36" };
    const C2 = { side: "#8f9068", sideL: "#a6a67e", rim: "#c2c196", win: "#6c6c46", win2: "#7a7a52", line: "#4f5034" };
    const C3 = { side: "#a8807c", sideL: "#bf9890", rim: "#d4b2a8", win: "#7a5650", win2: "#86625a", line: "#5e3e3a" };
    const C4 = { side: "#bc9a68", sideL: "#d0b282", rim: "#e0c79a", win: "#8a6c42", win2: "#987a4c", line: "#6a5030" };
    // one tight clump, back row first, then the front row lower and nearer
    [[52, 70, 17, C2, 1], [89, 68, 18, C3, 2], [126, 71, 16, C4, 3]].forEach(([x, g, r, c, sd]) => { s += lithop(K, x, g, r, c, sd); });
    // the yellow daisy rising from the fissure of the middle pair
    s += K.stem([[89, 60], [89, 50], [89.4, 42]], 2.6, 2.2, "#a3a06a");
    s += K.ring(89.4, 40, 13, 16, 3.4, "#f0c84a", { tilt: .45, rot: -90, shape: "lance", band: "#f6dd84", bandW: .45, ow: K.FW * .55 }) + `<ellipse cx="89.4" cy="39.6" rx="5.2" ry="2.5" fill="#e09a3a" stroke="${K.INK}" stroke-width="${K.n(.8 * K.m)}"/>`;
    [[30, 84, 15, C4, 4], [66, 86, 19, C1, 5], [108, 86, 18, C2, 6], [146, 84, 15, C1, 7]].forEach(([x, g, r, c, sd]) => { s += lithop(K, x, g, r, c, sd); });
    s += S.front(84, 6) + S.pebbles([[10, 94, 3.4, "#c4b6a0"], [166, 94, 3.8, "#b9ab96"], [156, 90, 2.4, "#c4b6a0"], [22, 90, 2.4, "#b9ab96"], [120, 95, 2.2, "#c4b6a0"]]);
    return s;
  });

  // ================================================================== 11. Zebra haworthia
  // Haworthiopsis attenuata: a tight rosette of narrow, pointed, dark green leaves curving in at the tips, ridged on
  // the outside with rows of raised cream bumps that line up into bands (the bands are the plant). In an indigo pot.
  add("haworthia", { name: "Zebra haworthia", zone: "dry", size: "s", box: [150, 150],
    fact: "Its cream stripes are little raised bumps you can feel. It is happy in a shady corner, which is rare for a succulent." },
  (K) => {
    // (redrawn 2026-12-30, batch 6: out of the pot into the sand, as a clump: the mother rosette and two pups at her
    // feet. The cream bands are drawn as what they are: rows of tiny raised bumps across the leaf's back)
    const S = sand(K, 75, 148, 70, 11), by = 140, C = ["#3f6e4c", "#5a8a64", "#2c5238"], CB = ["#355f41", "#4c7a56", "#244630"];
    const bands = (S0) => { let d = "", dots = ""; const nb = K.mini ? 5 : 9;
      for (let i = 0; i < nb; i++) { const u = .12 + .74 * i / nb, A = S0.R.at(u), ha = S0.hwA(u) * .9, hb = S0.hwB(u) * .9;
        const p0 = [A.p[0] + A.nm[0] * ha, A.p[1] + A.nm[1] * ha], p1 = [A.p[0] - A.nm[0] * hb, A.p[1] - A.nm[1] * hb], m = [A.p[0] + A.T[0] * 1.4, A.p[1] + A.T[1] * 1.4];
        d += `M${K.pt(p0)} Q${K.pt(m)} ${K.pt(p1)} `; if (K.mini) continue;
        const nd = Math.max(2, Math.round((ha + hb) / 2.8));
        for (let j = 0; j <= nd; j++) { const t = j / nd, q = [(1 - t) * (1 - t) * p0[0] + 2 * t * (1 - t) * m[0] + t * t * p1[0], (1 - t) * (1 - t) * p0[1] + 2 * t * (1 - t) * m[1] + t * t * p1[1]];
          dots += K.C(q[0], q[1], Math.min(1.15, (ha + hb) * .09) * (1 - Math.abs(t - .5) * .4), "#e8dab0", 1); } }
      return K.L(d, "#dccb9c", K.mini ? 1.9 : 1.1, K.mini ? .95 : .75) + dots; };
    const ros = (cx, k, c = C) => { const lf = (a, L, droop, W, ls) => K.leaf(arc([cx + Math.cos(rad(a)) * 3 * k, by], a, L * k, droop, 5), W * k * 1.08, c[0], { shape: "lance", light: c[1], lightSide: ls, vein: c[2], veins: 0, rib: false, tex: false, edge: false, inside: bands });
      return lf(-150, 30, -28, 5.6, 1) + lf(-30, 30, 28, 5.6, -1) + lf(-124, 38, -22, 5.8, 1) + lf(-56, 38, 22, 5.8, -1) + lf(-102, 44, -12, 6, 1) + lf(-78, 44, 12, 6, -1)
        + lf(-134, 26, -18, 5.8, 1) + lf(-46, 26, 18, 5.8, -1) + lf(-90, 32, -4, 6.2, 1); };
    let s = S.back;
    s += ros(30, .78, CB) + ros(124, .66, CB);
    s += ros(74, 1.62);
    return s + S.front(40, 5, 74) + S.front(16, 3.4, 30) + S.front(14, 3, 124) + S.pebbles([[10, 145, 2.8], [104, 145, 3.2], [140, 146, 2.2]]);
  });

  // ================================================================== 12. Ponytail palm
  // Beaucarnea recurvata (not a palm at all): a swollen bottle-shaped base that stores water, wrinkled like an elephant's
  // foot, a slim trunk, and a fountain of long thin leaves that curl down all round. In a stone bowl.
      add("ponytailpalm", { name: "Ponytail palm", zone: "dry", size: "m", box: [214, 214],
    fact: "It is not a palm. It is a cousin of the agave that keeps a water tank in its fat round foot." },
  (K) => {
    // (redrawn 2026-12-30, batch 7) out of its bowl and onto the dry house's sand: an old plant with a swollen onion of
    // a foot (its water tank) in cracked grey-brown bark like an elephant's foot, a slim trunk that has branched into
    // three heads, and on each head a ponytail: long thin ribbon leaves that arch up and out, then hang straight down
    const S = sand(K, 107, 210, 100, 13), by = 204, n = K.n;
    const BK = ["#a58868", "#bda080", "#7e644a"];
    const heads = [[106, 54, 1], [68, 86, .74], [146, 94, .7]];
    // a ponytail: [angle, length, droop]; back leaves first (deeper), front later
    const fount = (h, back) => { const [hx, hy, k] = h; let t = "";
      const L = back ? [[-120, 96, 150], [-60, 96, 150], [-100, 84, 160], [-80, 84, 160], [-145, 80, 130], [-35, 80, 130]]
        : [[-150, 96, 128], [-30, 96, 128], [-128, 108, 146], [-52, 108, 146], [-110, 112, 160], [-70, 112, 160], [-168, 82, 110], [-12, 82, 110], [-94, 100, 168], [-86, 104, 166], [-138, 92, 140], [-42, 92, 140]];
      L.filter((_, i) => !K.mini || i % 3 !== 2).forEach(([a, Lg, dr], i) => { const pts = arc([hx + Math.cos(rad(a)) * 2.5, hy + 1], a, Lg * k * .92, dr, 12);
        const c = back ? ["#5c8656", "#749e68", "#46703f"] : i % 2 ? ["#6c975c", "#8cb576", "#4f7a44"] : ["#78a364", "#96be7c", "#57824a"];
        // each is a LOCK of many thin leaves (silhouette first, as the fern lesson): one strap whose fine parallel
        // lines are the separate leaves, its tip splitting into two or three points
        t += K.leaf(pts, (K.mini ? 4.2 : 3.5) * Math.sqrt(k), c[0], { shape: (u) => u >= 1 ? 0 : .55 + .45 * Math.sin(Math.PI * Math.min(1, .2 + u * .9)) * (u > .86 ? (1 - u) / .14 : 1), light: c[1], lightSide: i % 2 ? 1 : -1,
          vein: c[2], veins: 0, parallel: 2, vw: .9, rib: false, tex: false, edge: false, ow: K.FW * .62, N: K.mini ? 18 : 30 }); });
      return t; };
    let s = S.back;
    heads.forEach((h) => { s += fount(h, true); });
    // the foot: an onion, widest a third of the way up, tucking in to a short flare where it meets the sand
    const foot = K.sm([[60, by + 3], [56, by - 6], [58, by - 22], [68, by - 38], [84, by - 50], [96, by - 62], [100, by - 80], [114, by - 80], [118, by - 62], [130, by - 50], [146, by - 38], [156, by - 22], [158, by - 6], [154, by + 3]]);
    const tr = (pts, w0, w1) => [K.taperD(pts, w0, w1), BK[0], K.F(K.taperD(pts.map((q) => [q[0] - w0 * .22, q[1]]), w0 * .5, w1 * .5), BK[1])
      + (K.mini ? "" : K.L(pts.slice(1).map((q, i) => { const m = K.lerp(pts[i], q, .5); return `M${n(m[0] - 2)},${n(m[1])} q2,1.2 4,0`; }).join(" "), BK[2], .8, .7))];
    let fIn = K.F(K.sm([[50, by + 3], [50, by - 8], [54, by - 24], [66, by - 40], [84, by - 52], [98, by - 66], [102, by - 90], [106, by - 90], [106, by + 3]]), BK[1]);
    // the cracked bark: wavy bands round the foot, broken into uneven plates by short slanting cracks
    const rows = [[by - 8, 48, 0], [by - 21, 47, 4], [by - 34, 38, 9], [by - 46, 24, 2], [by - 58, 13, 6]];
    let cr = ""; const H = (i) => { const x = Math.sin(i * 91.7 + 3.1) * 4375.5; return x - Math.floor(x); };
    rows.forEach(([y, hw, ph], r) => { if (K.mini && r % 2) return; cr += `M${n(107 - hw)},${n(y + 3)} C${n(107 - hw * .5)},${n(y - 2 + H(r) * 3)} ${n(107 + hw * .4)},${n(y - 1 - H(r + 9) * 3)} ${n(107 + hw)},${n(y + 3)} `;
      let x = 107 - hw + 6 + ph; let i = 0; while (x < 107 + hw - 5) { const sl = (H(r * 13 + i) - .5) * 5; cr += `M${n(x)},${n(y + 1)} l${n(sl)},${n(-8 - H(i + r) * 4)} `; x += (K.mini ? 18 : 9) + H(r * 7 + i) * 8; i++; } });
    fIn += K.carve(cr, BK[2], "#cdb498", [-.8, -.6], K.mini ? 1.2 : .9, .85);
    s += K.unite([[foot, BK[0], fIn], tr([[107, by - 76], [107, 100], [106, 57]], 15, 10), tr([[104, 118], [86, 102], [68, 89]], 10, 7.5), tr([[111, 126], [132, 112], [146, 97]], 9, 7)], K.OW * .42);
    heads.forEach((h) => { s += fount(h, false); });
    s += S.front(52, 5, 107) + S.pebbles([[20, 207, 3.6], [196, 207, 4], [178, 203, 2.4]]);
    return s;
  });

  // ================================================================== 13. Snake plant
  // Dracaena trifasciata 'Laurentii': stiff upright sword leaves standing straight out of the soil, dark green crossed
  // with wavy grey-green bands (the plant's own markings) and edged in butter yellow. In a stone pot.
  add("snakeplant", { name: "Snake plant", zone: "dry", size: "m", box: [116, 220],
    fact: "It is almost impossible to upset. It can go weeks without water and does not mind a dim corner." },
  (K) => {
    // (redrawn 2026-12-30, batch 8) out of the stone pot and into the dry house's sand, the way it spreads in the
    // wild: a clump of stiff sword leaves, dark green with pale zigzag bands and golden edges, twisting a little as
    // they rise (the back ones a shade darker), a young pup of two leaves coming up on its own from the creeping root,
    // and a slim spike of its fragrant cream tube flowers, which it sends up only now and then
    const Sd = sand(K, 58, 218, 56, 10), by = 210;
    const sword = (x, a, L, W, droop, ls, tu = 0, back) => K.leaf(arc([x, by + 1], a, L, droop, 4), W, back ? "#365f3f" : "#3e6b47", { shape: (u) => u >= 1 ? 0 : .5 + .5 * Math.sin(Math.PI * Math.min(1, .25 + u * .8)), light: back ? "#46704d" : "#4f7d56", lightSide: ls, vein: "#2c4f35", veins: 0, rib: false, tex: false, edge: false, turn: tu,
      inside: (S) => { let d = ""; const nb = Math.round(L / (K.mini ? 14 : 8)); for (let i = 0; i < nb; i++) { const u = .06 + .84 * i / nb, A = S.R.at(u), hw = Math.max(S.hwA(u), S.hwB(u)) * 1.1, q = [];
          for (let j = 0; j <= 6; j++) { const v = -1 + 2 * j / 6; q.push([A.p[0] + A.nm[0] * v * hw + A.T[0] * (j % 2 ? 2.2 : -.6), A.p[1] + A.nm[1] * v * hw + A.T[1] * (j % 2 ? 2.2 : -.6)]); }
          d += K.sm(q, false) + " "; }
        const ed = (sd) => { const q = []; for (let j = 0; j <= 24; j++) { const u = .02 + .9 * j / 24, A = S.R.at(u), hw = (sd > 0 ? S.hwA(u) : S.hwB(u)); q.push([A.p[0] + A.nm[0] * sd * hw, A.p[1] + A.nm[1] * sd * hw]); } return K.sm(q, false); };
        return K.L(d, back ? "#7f9f7a" : "#8fb08a", K.mini ? 1.6 : 1.5, .85) + K.L(ed(1) + " " + ed(-1), back ? "#cdb556" : "#dcc45e", K.mini ? 3.2 : 3, 1); } });
    let s = Sd.back;
    // the back leaves
    s += sword(50, -100, 148, 9, 4, 1, .1, 1) + sword(66, -80, 136, 8.6, -6, -1, -.1, 1) + sword(58, -92, 176, 9.4, -2, 1, 0, 1);
    // the flower spike, between the back and front leaves: a slim stalk with tubes in little bunches up it
    const fx = 92;
    s += K.stem([[70, by], [80, 160], [fx - 2, 120], [fx, 86]], 2.6, 1.8, "#8a9a5a", { band: "#a3b276" });
    const tube = (b, a, k = 1) => { const e = [b[0] + Math.cos(rad(a)) * 9 * k, b[1] + Math.sin(rad(a)) * 9 * k];
      return K.stem([b, K.lerp(b, e, .5), e], 1.6 * k, 2.4 * k, "#f0e4c4", { ow: K.FW * .5 }) + (K.mini ? "" : K.L(`M${K.pt(e)} l${K.n(Math.cos(rad(a + 40)) * 2.6)},${K.n(Math.sin(rad(a + 40)) * 2.6)} M${K.pt(e)} l${K.n(Math.cos(rad(a - 40)) * 2.6)},${K.n(Math.sin(rad(a - 40)) * 2.6)}`, "#e6d8b0", 1, 1)); };
    (K.mini ? [[92, 1.4], [110, 1.4]] : [[90, 1.1], [98, 1.1], [106, 1.1], [114, 1.1], [122, 1.1]]).forEach(([y, k], i) => { const x = fx - (y - 86) * .06; [-70, -110, -40, -140].forEach((a, j) => { if (K.mini && j > 1) return; s += tube([x, y + j], a + (i % 2 ? 8 : -8), k); }); });
    // the front leaves
    s += sword(42, -112, 110, 8.6, 6, 1, .15) + sword(78, -70, 104, 8.6, -8, -1, -.15) + sword(56, -86, 130, 9.6, -2, -1, -.05) + sword(48, -98, 86, 8.4, 2, 1);
    // the pup, on its own from the creeping root, low on the left
    s += sword(12, -98, 50, 6.4, 4, 1, .1) + sword(17, -82, 38, 6, -6, -1);
    return s + Sd.front(30, 4, 58) + Sd.front(10, 3, 14);
  });

  // ================================================================== 14. ZZ plant
  // Zamioculcas zamiifolia (redrawn 2026-12-30, batch 5: out of its pot onto the forest floor): what look like stems
  // are single huge leaves. Each rises from a fat, SWOLLEN base and tapers up into a long stalk, with stiff, very glossy,
  // dark leaflets in near-opposite pairs along it, pointing up and out, smaller towards the tip. At their feet the
  // potato-like RHIZOMES (its water store, the fact) bulge out of the earth, and a new leaf pushes up as a pale spear.
  add("zzplant", { name: "ZZ plant", zone: "floor", size: "m", box: [170, 190],
    fact: "It stores water in potato-like roots under the soil, so it forgives anyone who forgets to water it for a month." },
  (K) => {
    const X = 85, by = 184, n = K.n, Gd = window.PLANTS.bed(K, X, by, 80, 12, { litter: [[18, 178, -20], [156, 179, 200, "#b99a5a"]] });
    const C = ["#356f45", "#56935f", "#244d33"], CB = ["#2d613c", "#467f50", "#1f4430"];
    // a leaf: the swollen base and long stalk, leaflets in near-opposite pairs (the inner tone shows their gloss)
    const stalk = (x, a, L, droop, c, nP = 6) => { const pts = arc([x, by - 4], a, L, droop, 6), R = K.along(pts, 60);
      let st = K.stem(pts, 12, 2.6, "#6c8f48", { band: "#86a85c" }), lv = "";
      const np = K.mini ? Math.ceil(nP * .7) : nP;
      for (let i = 0; i < np; i++) { const u = .3 + .62 * i / np, Ll = 27 - i * 2.4;
        for (const sd of [1, -1]) { const A = R.at(Math.min(1, u + (sd > 0 ? 0 : .03))), ang = A.ang + sd * 38, b = A.p;
          const e = [b[0] + Math.cos(rad(ang)) * Ll, b[1] + Math.sin(rad(ang)) * Ll];
          lv += K.leaf([b, K.lerp(b, e, .5).map((v, j) => v + (j ? -1 : 0)), e], Ll * .34, c[0], { shape: "elliptic", light: c[1], lightSide: sd, vein: c[2], veins: 3, slant: .2, tex: false, ow: K.FW * .75 }); } }
      const tip = R.at(1), e = [tip.p[0] + tip.T[0] * 20, tip.p[1] + tip.T[1] * 20];
      lv += K.leaf([tip.p, K.lerp(tip.p, e, .5), e], 6.6, c[0], { shape: "elliptic", light: c[1], vein: c[2], veins: 2, tex: false, ow: K.FW * .75 });
      return st + lv; };
    let s = Gd.back;
    // the rhizomes bulging out of the earth: fat brown potatoes with a few root hairs and eyes
    const tuber = (x, y, rx, ry, rot) => { const d = K.sm(Array.from({ length: 18 }, (_, i) => { const t = Math.PI * 2 * i / 18, k = 1 + .06 * Math.sin(t * 3 + x); return [x + Math.cos(t) * rx * k * Math.cos(rad(rot)) - Math.sin(t) * ry * k * Math.sin(rad(rot)), y + Math.cos(t) * rx * k * Math.sin(rad(rot)) + Math.sin(t) * ry * k * Math.cos(rad(rot))]; }));
      return K.F(d, "#9a7452") + K.clip(d, K.F(`M${n(x - rx * 1.2)},${n(y - ry * 1.4)} H${n(x + rx * .2)} V${n(y - ry * .1)} H${n(x - rx * 1.2)}Z`, "#b48e68", .9) + (K.mini ? "" : K.C(x + rx * .3, y + ry * .1, .9, "#6e4c34") + K.C(x - rx * .4, y + ry * .3, .8, "#6e4c34"))) + K.outline(d, K.FW * .8); };
    // the back leaves, then the front ones
    s += stalk(X - 8, -112, 118, 8, CB, 5) + stalk(X + 8, -68, 114, -8, CB, 5);
    s += stalk(X - 4, -98, 140, 3, C, 6) + stalk(X + 4, -82, 132, -3, C, 6) + stalk(X - 14, -126, 82, 14, C, 4) + stalk(X + 14, -54, 80, -14, C, 4);
    s += tuber(X - 40, by - 8, 13, 7.6, -10) + tuber(X + 40, by - 7, 12, 7, 14);
    // a new leaf pushing up: a pale green spear, its leaflets still folded tight against it
    const sp = K.sm([[X + 1, by - 6], [X - 2.6, by - 30], [X - 1.4, by - 50], [X + 1, by - 60], [X + 3.2, by - 50], [X + 4.4, by - 30]]);
    s += K.F(sp, "#9cbf6e") + K.clip(sp, K.F(`M${X + 1},${by - 64} H${X + 8} V${by} H${X + 1}Z`, "#7fa458") + (K.mini ? "" : K.L(`M${X + 1},${by - 12} L${X - 1},${by - 26} M${X + 1},${by - 24} L${X + 3},${by - 38} M${X + 1},${by - 36} L${X - .6},${by - 48}`, "#6a8a46", .8, .9))) + K.outline(sp, K.FW * .7);
    return s + Gd.front(30, 6, X);
  });

  // ================================================================== 15. Welwitschia (rare)
  // Welwitschia mirabilis (redrawn 2026-12-30, batch 3: it read flat and thin): a living fossil from the Namib desert
  // with only ever two leaves, which grow from a low woody crown for its whole life. Each leaf leaves the crown as one
  // broad leathery strap, then splits into a heap of long wavy ribbons that twist over each other across the sand, going
  // dry and frayed, curling at the ends. Salmon-red cones cluster on short stalks round the crown's rim.
  add("welwitschia", { name: "Welwitschia", zone: "dry", size: "l", rare: true, box: [256, 128],
    fact: "It grows just two leaves in its whole life, which can be over a thousand years. They simply keep growing, fraying at the ends." },
  (K) => {
    const S = sand(K, 128, 124, 124, 18, { col: "#ddc08c" }), n = K.n, cx = 128, cy = 88;
    let s = S.back;
    const LC = ["#7f8f4a", "#9aa962", "#5f6e36"], BK = ["#6a7a3e", "#86964f", "#4f5c2c"], DRY = "#b8946a", DRYD = "#9a7650";
    // a ribbon: a wavy strap, green near the crown, dry and brown over its outer stretch, its tip curling over
    const ribbon = (pts, W, col, dry = .62) => K.leaf(pts, W, col[0], { shape: "strap", light: col[1], vein: col[2], veins: 0, rib: false, tex: false, parallel: K.mini ? 1 : 2, vw: .9,
      inside: (Sh) => { const q = []; for (let i = 0; i <= 12; i++) { const u = dry + (1 - dry) * i / 12, A = Sh.R.at(u); q.push([A.p[0] + A.nm[0] * W * 2.4, A.p[1] + A.nm[1] * W * 2.4]); }
        for (let i = 12; i >= 0; i--) { const u = dry + (1 - dry) * i / 12, A = Sh.R.at(u); q.push([A.p[0] - A.nm[0] * W * 2.4, A.p[1] - A.nm[1] * W * 2.4]); }
        const e = Sh.R.at(dry); return K.F("M" + q.map(K.pt).join(" L") + "Z", DRY) + K.L(`M${K.pt([e.p[0] + e.nm[0] * W * 1.4, e.p[1] + e.nm[1] * W * 1.4])} L${K.pt([e.p[0] - e.nm[0] * W * 1.4, e.p[1] - e.nm[1] * W * 1.4])}`, DRYD, 1.2, .7); } });
    // wavy ribbon path: from the split point out to len, waving amp, ending in a curl that turns cw (sd) or back
    const wavy = (b, ang, len, amp, ph, curl) => { const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6, a = rad(ang), d = [Math.cos(a), Math.sin(a)], nm = [-d[1], d[0]], w = Math.sin(t * Math.PI * 1.6 + ph) * amp * t;
        pts.push([b[0] + d[0] * len * t + nm[0] * w, b[1] + d[1] * len * t + nm[1] * w]); }
      if (curl) { const e = pts[6], g = pts[5], l = Math.hypot(e[0] - g[0], e[1] - g[1]), T = [(e[0] - g[0]) / l, (e[1] - g[1]) / l], N = [-T[1] * curl, T[0] * curl];
        pts.push([e[0] + T[0] * 6 + N[0] * 3, e[1] + T[1] * 6 + N[1] * 3], [e[0] + T[0] * 6 + N[0] * 9, e[1] + T[1] * 6 + N[1] * 9]); }
      return pts; };
    [-1, 1].forEach((sd) => { const X = (dx) => cx + sd * dx, A = (a) => sd > 0 ? a : 180 - a;
      // the broad strap leaving the crown
      const base = [X(50), cy + 12];
      // the back ribbons (darker, further away), then the front ones lying over them
      [[A(-12), 54, 5, 0, -1, 4.6], [A(-2), 52, 6, 1.6, 1, 4.8], [A(-24), 46, 4, 2.4, 1, 4]].forEach(([a, L, amp, ph, cu, W]) => { s += ribbon(wavy([base[0], base[1] - 4], a, L, amp, ph, sd * cu), W, BK, .66); });
      s += K.leaf([[X(18), cy - 2], [X(36), cy + 5], [X(58), cy + 13]], 14, LC[0], { shape: (u) => u >= 1 ? 0 : .8 + .2 * Math.sin(Math.PI * u) - Math.pow(u, 5) * .7, light: LC[1], lightSide: -sd, vein: LC[2], veins: 0, rib: false, tex: false, parallel: 4, vw: .9 });
      [[A(4), 52, 6, .6, -1, 5.4], [A(10), 42, 5, 2, 1, 5], [A(-6), 54, 7, 3, 1, 5.2], [A(16), 32, 4, 1, -1, 4.6]].forEach(([a, L, amp, ph, cu, W]) => { s += ribbon(wavy(base, a, L, amp, ph, sd * cu), W, LC, .7); }); });
    // the woody crown: a low, wide, cracked stump standing out of the sand, its top a shallow dished rim of bark
    const crown = K.sm([[cx - 34, cy + 20], [cx - 37, cy + 10], [cx - 31, cy + 3], [cx - 12, cy], [cx + 12, cy], [cx + 31, cy + 3], [cx + 37, cy + 10], [cx + 34, cy + 20], [cx, cy + 23]]);
    const dish = K.sm([[cx - 29, cy + 6], [cx - 14, cy + 2.6], [cx + 14, cy + 2.6], [cx + 29, cy + 6], [cx + 14, cy + 11], [cx - 14, cy + 11]]);
    s += K.F(crown, "#8a6a4a") + K.clip(crown, K.F(`M${cx - 40},${cy - 4} H${cx - 8} V${cy + 28} H${cx - 40}Z`, "#a3825e", .8)
      + K.L(`M${cx - 26},${cy + 12} L${cx - 22},${cy + 21} M${cx - 12},${cy + 13} L${cx - 13},${cy + 22} M${cx + 4},${cy + 13} L${cx + 6},${cy + 22} M${cx + 20},${cy + 12} L${cx + 18},${cy + 21}`, "#6f523a", K.mini ? 1.4 : 1.1, .85)) + K.outline(crown, K.OW * .8);
    s += K.F(dish, "#6f523a") + K.clip(dish, K.L(`M${cx - 20},${cy + 7} q10,-2.4 20,-.4 M${cx + 2},${cy + 8.4} q9,-2 18,0`, "#5a4030", 1.1, .8)) + K.outline(dish, K.FW * .6);
    // salmon cones nestled along the crown's rim on short stalks: a loose cluster
    const cone = (x, y, h, tl) => { const d = `M${n(x)},${n(y - h)} C${n(x + h * .42)},${n(y - h * .9)} ${n(x + h * .4)},${n(y - h * .1)} ${n(x)},${n(y)} C${n(x - h * .4)},${n(y - h * .1)} ${n(x - h * .42)},${n(y - h * .9)} ${n(x)},${n(y - h)}Z`;
      let sc = ""; for (let i = 1; i < (K.mini ? 3 : 5); i++) { const yy = y - h * i / (K.mini ? 3 : 5); sc += `M${n(x - h * .3)},${n(yy - 1)} Q${n(x)},${n(yy + 1.6)} ${n(x + h * .3)},${n(yy - 1)} `; }
      return `<g transform="rotate(${tl} ${x} ${y})">` + K.L(`M${n(x)},${n(y)} v5`, "#8a7a4a", 2 * K.m, 1) + K.F(d, "#c0664a") + K.clip(d, K.F(`M${n(x)},${n(y - h - 1)} H${n(x - h)} V${n(y + 1)} H${n(x)}Z`, "#d68c68") + K.L(sc, "#8a4a36", K.mini ? 1.2 : .9, .85)) + K.outline(d, K.FW * .8) + `</g>`; };
    [[-27, 4, 10, -42], [-19, 2, 12, -24], [-10, 1, 12.5, -8], [25, 4, 10, 38], [16, 2, 12, 20], [6, 1, 11, 4]].forEach(([dx, dy, h, tl]) => { s += cone(cx + dx, cy + dy, h, tl); });
    s += S.pebbles([[10, 120, 3.4], [246, 120, 3.8], [210, 117, 2.4]]);
    return s;
  });
  // ================================================================== 16. Desert rose
  // Adenium obesum: a fat, pale, swollen trunk with its roots flaring out over the soil, thick stubby branches, glossy
  // leaves bunched at the branch tips, and deep rose trumpet flowers with pale throats. In a shallow indigo dish.
  function adFlower(K, c, R, tilt, rot) {
    return K.ring(c[0], c[1], 5, R, R * .52, "#cc4a62", { tilt, rot, shape: "obovate", band: "#e07f8a", bandK: .55, bandW: .6, veins: 2, vein: "#a83a50", edgeHi: "#e89aa2" })
      + `<ellipse cx="${K.n(c[0])}" cy="${K.n(c[1])}" rx="${K.n(R * .34)}" ry="${K.n(R * .34 * tilt)}" fill="#f3dcc6" stroke="${K.INK}" stroke-width="${K.n(.8 * K.m)}"/>` + K.C(c[0], c[1], R * .12, "#c9a24a");
  }
  add("desertrose", { name: "Desert rose", zone: "dry", size: "m", box: [176, 186],
    fact: "Its swollen trunk is a water tank, so it can flower happily through a drought. Gardeners grow it like a tiny fat bonsai." },
  (K) => {
    // (redrawn 2026-12-30, batch 6: out of the dish into the sand, where its fat trunk and the roots flaring over the
    // ground show best; the flowers are true adenium trumpets now, five petals overlapping in a pinwheel, rose at the
    // rim fading to a pale throat lined in deep pink; and a pair of slim seed pods like horns on one branch)
    const S = sand(K, 88, 184, 82, 12), dy = 14, by = 160, C = ["#4f8a55", "#74ab6c", "#36663f"];
    const fl = (c, R, tilt, rot) => K.ring(c[0], c[1], 5, R, R * .56, "#d24a64", { tilt, rot, shape: "obovate", turn: .32, band: "#f2d2cc", bandK: .5, bandW: .66, veins: 3, vein: "#b8405a", edgeHi: "#e8899a" })
      + `<ellipse cx="${K.n(c[0])}" cy="${K.n(c[1])}" rx="${K.n(R * .17)}" ry="${K.n(R * .17 * tilt)}" fill="#b8405a" stroke="${K.INK}" stroke-width="${K.n(.7 * K.m)}"/>`;
    let s = S.back + `<g transform="translate(0,${dy})">`;
    // branches (behind the trunk's top), then the trunk with its flared roots
    const br = (pts, w0, w1) => K.stem(pts, w0, w1, "#a3a88a", { band: "#bcc0a2" });
    s += br([[80, 112], [64, 86], [50, 62]], 11, 6) + br([[96, 110], [112, 84], [128, 64]], 11, 6) + br([[88, 104], [90, 76], [86, 46]], 10, 5.5);
    const tr = K.sm([[36, by + 2], [44, by - 3], [52, by - 2], [58, by - 12], [60, by - 22], [64, 120], [74, 100], [80, 90], [96, 90], [104, 100], [114, 120], [118, by - 22], [122, by - 10], [128, by - 3], [138, by - 4], [144, by + 2]]);
    s += K.F(tr, "#a3a88a") + K.clip(tr, K.F(K.sm([[40, by + 4], [56, by - 8], [62, by - 24], [66, 114], [76, 100], [86, 100], [86, by + 4]]), "#bcc0a2")
      + K.L(`M58,${by - 4} Q66,${by - 10} 70,${by + 2} M118,${by - 4} Q110,${by - 10} 106,${by + 2}`, "#7f8468", K.mini ? 1.3 : 1, .8)
      + K.carve(`M70,122 Q65,134 64,${by - 12} M106,120 Q111,132 113,${by - 12} M84,104 Q81,118 83,132 M94,108 Q97,122 95,138`, "#868a6c", "#c6c9ac", [-.9, 0], K.mini ? 1.1 : .9, .75)) + K.outline(tr, K.OW * .8);
    // leaf bunches at the tips
    const bunch = (c, k) => { let t = ""; [[-140, 1], [-112, 1], [-68, -1], [-40, -1], [-90, 1]].forEach(([a, ls], i) => { const L = (i === 4 ? 26 : 22) * k, e = [c[0] + Math.cos(rad(a)) * L, c[1] + Math.sin(rad(a)) * L];
      t += K.leaf([c, K.lerp(c, e, .5), e], L * .26, C[0], { shape: "obovate", light: C[1], lightSide: ls, vein: C[2], veins: 3 }); }); return t; };
    s += bunch([50, 62], .9) + bunch([128, 64], .9) + bunch([86, 46], 1);
    // the seed pods: two slim horns in a V from one branch tip
    s += K.stem([[128, 66], [140, 50], [146, 30]], 3.6, 1.6, "#8f8a5e", { band: "#aaa476" }) + K.stem([[128, 66], [148, 60], [164, 48]], 3.6, 1.6, "#8f8a5e", { band: "#aaa476" });
    s += fl([58, 58], 17, .82, -80) + fl([112, 46], 17.5, .76, -100) + fl([88, 22], 15.5, .72, -90) + fl([36, 76], 12, .7, -60);
    s += "</g>";
    return s + S.front(54, 5, 88) + S.pebbles([[12, 180, 3.2], [164, 181, 3.6], [150, 176, 2.2]]);
  });

  // ================================================================== 17. Bird's nest fern
  // Asplenium nidus (redrawn 2026-12-30, batch 3: out of the basket, onto a tree, the way it grows): a big vase of broad,
  // glossy apple-green fronds, undivided, with gently rippled edges and a dark midrib, rising from a furry brown nest
  // where a new frond unrolls. The nest sits on a fallen mossy log, its cut end showing the rings.
  add("birdsnestfern", { name: "Bird's nest fern", zone: "under", size: "m", box: [210, 168],
    fact: "In the forest it grows up in the trees, and its leafy cup catches falling leaves and rain to feed itself." },
  (K) => {
    const n = K.n, by = 138, cx = 100;
    // the log: a long round trunk lying across, bark furrows, moss along its top, the sawn end on the right
    const log = K.sm([[12, 142], [20, 134], [60, 131], [120, 130], [176, 132], [190, 138], [192, 154], [184, 165], [120, 166], [56, 166], [16, 164], [8, 154]]);
    const furrows = `M24,146 C60,143 100,146 150,144 M18,156 C60,154 110,158 170,155 M40,138 q10,-1 20,1 M110,160 q14,2 28,0`;
    let s = `<ellipse cx="102" cy="166.6" rx="94" ry="2" fill="#5a3e2a" opacity=".16"/>` + K.F(log, "#8a6a4a") + K.clip(log, K.F("M8,150 H194 V167 H8Z", "#76583c", .7) + K.L(furrows, "#5e4430", K.mini ? 1.6 : 1.3, .85)) + K.outline(log, K.OW * .8);
    const end = "M170,149 a14,17 0 1,0 28,0 a14,17 0 1,0 -28,0Z";
    s += K.F(end, "#d2ae7a") + K.clip(end, K.L(`M${n(184 - 9)},149 a9,11 0 1,0 18,0 a9,11 0 1,0 -18,0 M${n(184 - 4.5)},149 a4.5,5.5 0 1,0 9,0 a4.5,5.5 0 1,0 -9,0`, "#b08a5a", K.mini ? 1.3 : 1, .9)) + K.outline(end, K.FW * .85);
    // moss along the log's top, in soft cushions
    const moss = K.sm([[14, 140], [22, 131], [40, 128], [58, 130], [70, 126], [92, 127], [124, 126], [146, 129], [170, 128], [184, 133], [178, 137], [150, 136], [110, 137], [70, 137], [40, 139]]);
    s += K.F(moss, "#7d9a4c") + K.clip(moss, K.F("M14,120 H186 V131 H14Z", "#98b464", .8) + (K.mini ? "" : K.speckle(14, 184, 124, 138, 4.6, "#b2c97a", .8, .7))) + K.outline(moss, K.FW * .7);
    const RIP = (u) => u >= 1 ? 0 : (.4 + .6 * Math.pow(Math.sin(Math.PI * Math.min(1, .12 + u * .9)), .7)) * (1 + .05 * Math.sin(u * 46));
    const fr = (a, L, droop, W, ls, back) => { const c = back ? ["#5f9444", "#7cb058", "#3f6a32"] : ["#7cb454", "#a0cf72", "#3f6a32"];
      return K.leaf(arc([cx + Math.cos(rad(a)) * 5, by - 2], a, L, droop, 6), W, c[0], { shape: RIP, light: c[1], lightSide: ls, vein: back ? "#4f7e3a" : "#5f9444", veins: 11, slant: .06, reach: .9, rib: "#4a3a2a", rw: 1.4 }); };
    // the back fronds, the furry nest with a fiddlehead, then the front fronds arching out over the log
    s += fr(-120, 94, 14, 15, 1, 1) + fr(-60, 94, -14, 15, -1, 1) + fr(-104, 116, 6, 15.5, 1, 1) + fr(-76, 116, -6, 15.5, -1, 1) + fr(-90, 122, 2, 15, 1, 1);
    const nest = K.sm([[cx - 22, by + 2], [cx - 20, by - 12], [cx, by - 18], [cx + 20, by - 12], [cx + 22, by + 2]]);
    s += K.F(nest, "#5e412a") + K.clip(nest, K.L([-14, -8, -2, 4, 10, 16].map((o) => `M${cx + o},${by + 1} l${o > 0 ? -1.4 : 1.4},-8`).join(" "), "#8a6448", 1.1 * K.m, .9)) + K.outline(nest, K.FW * .7);
    s += K.fiddlehead([cx + 1, by - 10], [cx + 3, by - 30], 5.4, "#9cc66a", { dir: -1, groove: "#5f8e44" });
    s += fr(-136, 74, 26, 14, 1) + fr(-44, 74, -26, 14, -1) + fr(-118, 98, 14, 15, 1) + fr(-62, 98, -14, 15, -1) + fr(-96, 92, 4, 14.5, -1);
    return s;
  });
  // ================================================================== 18. Resurrection plant
  // Selaginella lepidophylla (redrawn 2026-12-30): its whole story in two plants side by side. On the left, a dry one
  // curled up into a tight brown ball of rolled-in fronds, waiting on the sand; on the right, one that has had a drink,
  // opened flat into a green rosette of lacy, branching fronds in a shallow dish of water.
  add("resurrection", { name: "Resurrection plant", zone: "dry", size: "s", box: [176, 100],
    fact: "When it dries out it curls into a brown ball and waits, for years if it has to. Add water and it opens green in a few hours." },
  (K) => {
    const n = K.n, S = sand(K, 88, 97, 86, 8);
    let s = S.back;
    // the shallow dish of water on the right
    const dx = 112, dish = `M${dx - 54},80 C${dx - 52},94 ${dx - 32},97 ${dx},97 C${dx + 32},97 ${dx + 52},94 ${dx + 54},80 Z`, rim = `M${dx - 54},80 C${dx - 54},73 ${dx - 30},70 ${dx},70 C${dx + 30},70 ${dx + 54},73 ${dx + 54},80 C${dx + 54},86 ${dx + 30},89 ${dx},89 C${dx - 30},89 ${dx - 54},86 ${dx - 54},80Z`;
    s += K.F(dish, "#a9a194") + K.clip(dish, K.F(`M${dx + 24},70 H${dx + 60} V100 H${dx + 24}Z`, "#8f877b")) + K.outline(dish, K.OW * .75);
    s += K.F(rim, "#7fb0b4") + K.clip(rim, K.mini ? "" : K.L(`M${dx - 40},81 q6,-2 12,0 M${dx + 26},84 q6,-2 12,0`, "#a3cccd", 1, .9)) + K.outline(rim, K.FW * .85);
    // the open rosette: lacy fronds lying flat (squashed for the view from above), each with two side branches
    const cx = dx, cy = 76, sq = .46;
    const lace = (pts, w, c) => K.frond2(pts.map(([x, y]) => [x, cy + (y - cy) * sq]), { w, n: Math.max(4, Math.round(K.along(pts, 20).len / 5)), depth: .58, lean: .55, col: c[0], light: c[1], vein: c[2], ow: K.FW * .4 });
    const GR = [["#52864a", "#78ac62", "#36603a"], ["#64984f", "#8cbc6c", "#3f6a3a"]];
    const frond = (a, L, c) => { const p = (u, aa, l) => [cx + Math.cos(rad(a)) * L * u + Math.cos(rad(aa)) * l, cy + Math.sin(rad(a)) * L * u + Math.sin(rad(aa)) * l];
      let o = lace([p(.45, a, 0), p(.45, a + 38, L * .2), p(.45, a + 46, L * .36)], 5.4, c) + lace([p(.45, a, 0), p(.45, a - 38, L * .2), p(.45, a - 46, L * .36)], 5.4, c);
      return o + lace([p(.08, a, 0), p(.5, a, 0), p(1, a + 6, 0)], 7, c); };
    const list = [-168, -124, -80, -36, 8, 52, 96, 140].map((a, i) => [a, i % 2 ? 48 : 44, GR[i % 2]]);
    list.sort((p, q) => Math.sin(rad(p[0])) - Math.sin(rad(q[0])));
    list.forEach(([a, L, c]) => { s += frond(a, L, c); });
    // the tight green middle, still a little curled
    [-150, -90, -30, 30, 90, 150].forEach((a, i) => { s += lace([[cx, cy], [cx + Math.cos(rad(a)) * 9, cy + Math.sin(rad(a)) * 9], [cx + Math.cos(rad(a + 10)) * 17, cy + Math.sin(rad(a + 10)) * 17]], 5, ["#6a9e56", "#8fbe70", "#46733e"]); });
    // the dry one on the left: a tight ball of fronds rolled inwards (a "rose of Jericho"): rings of curled frond
    // backs, brown and dry, each with a scalloped edge, the innermost rolled tightest
    const bx = 30, byy = 80, r = 19, TN = ["#a8844f", "#c4a26c", "#7f6136"], TL = ["#b8945e", "#d0b07a", "#8a6a3e"];
    const lobe = (a, l, w, c) => { const base = [bx, byy + 2]; return K.petal(base, a, l, w, c[0], { shape: "round", band: c[1], bandK: .7, bandW: .62, ow: K.FW * .6, veins: K.mini ? 0 : 3, vein: c[2] }); };
    s += `<ellipse cx="${bx}" cy="${byy + r * .82}" rx="${r}" ry="2" fill="#5a3e2a" opacity=".16"/>`;
    const ring = (nP, l, w, rot, c) => { const L = []; for (let i = 0; i < nP; i++) L.push(rot + 360 * i / nP); L.sort((p, q) => Math.sin(rad(p)) - Math.sin(rad(q))); return L.map((a) => lobe(a, l, w, c)).join(""); };
    s += ring(8, r, r * .62, -90, TN) + ring(6, r * .72, r * .5, -60, TL) + ring(4, r * .44, r * .36, -45, TN);
    s += S.front(40, 4, 30);
    return s;
  });

  // ================================================================== 19. Carrion flower (starfish flower)
  // Stapelia: a clump of soft, upright four-angled green stems with no spines, and at their feet a big flat five-pointed
  // star flower, cream and ochre crossed by fine wavy maroon lines, its edges fringed with soft pale hairs; a round
  // balloon bud beside it.
    add("stapelia", { name: "Starfish flower", zone: "dry", size: "m", box: [176, 140],
    fact: "Its big starry flowers smell of old meat on purpose, to invite flies to carry its pollen. Luckily, the drawing has no smell." },
  (K) => {
    // (redrawn 2026-12-30, batch 7) a fuller clump in the dry house's sand: soft upright four-angled stems with blunt
    // little bumps along their angles (no spines), flushed plum at the tips where the sun catches them; at their feet
    // the big flat five-pointed star flower, tilted up to us: pale butter-cream crossed with fine wavy maroon wrinkles,
    // a soft fringe of pale hairs on its edges and a little deep-red star in the middle; a second flower seen side on,
    // and a plump five-sided balloon bud
    const S = sand(K, 88, 136, 82, 14), n = K.n;
    let s = S.back;
    // a stem: a soft column whose two outer angles carry blunt bumps; inside, the near angle, the light side and a
    // little bump mark at each knob; a plum flush at the tip
    const col = (pts, w, back) => { const R = K.along(pts, 48), A = [], B = [], st = K.mini ? 9 : 7.5;
      for (let i = 0; i <= 48; i++) { const a = R.at(i / 48), ph = (i / 48) * R.len / st, bump = Math.pow(Math.abs(Math.sin(ph * Math.PI)), 2) * w * .07, hw = w * .5 * (1 - .12 * i / 48) + bump;
        A.push([a.p[0] + a.nm[0] * hw, a.p[1] + a.nm[1] * hw]); B.push([a.p[0] - a.nm[0] * hw, a.p[1] - a.nm[1] * hw]); }
      const e = R.at(1), cap = []; for (let k = 1; k < 7; k++) { const t = Math.PI * k / 7, r = w * .44; cap.push([e.p[0] + e.nm[0] * r * Math.cos(t) + e.T[0] * r * Math.sin(t) * .9, e.p[1] + e.nm[1] * r * Math.cos(t) + e.T[1] * r * Math.sin(t) * .9]); }
      const d = K.sm(A.concat(cap, B.slice().reverse())), C0 = back ? "#6d9060" : "#7a9c66", C1 = back ? "#86a876" : "#93b27a", C2 = "#557546";
      let inside = K.F("M" + R.P.map(K.pt).concat(R.P.slice().reverse().map((q, i) => { const a = R.at(1 - i / R.N); return K.pt([q[0] + a.nm[0] * w, q[1] + a.nm[1] * w]); })).join(" L") + "Z", C1);
      inside += K.F(K.sm([e.p, [e.p[0] + e.nm[0] * w, e.p[1] + e.nm[1] * w + w * 1.6], R.at(.84).p, [e.p[0] - e.nm[0] * w, e.p[1] - e.nm[1] * w + w * 1.6]].map((q) => q)), "#9a6a6a", .45);
      inside += K.carve(K.sm(R.P.filter((_, i) => i % 4 === 0), false), C2, "#a9c690", [-.9, 0], K.mini ? 1.4 : 1.1, .85);
      if (!K.mini) for (let i = 1; i < R.len / st; i++) { const a = R.at(Math.min(.95, i * st / R.len)); for (const sd of [1, -1]) inside += K.L(`M${K.pt([a.p[0] + a.nm[0] * sd * w * .32, a.p[1] + a.nm[1] * sd * w * .32])} l${n(a.nm[0] * sd * 2)},${n(a.nm[1] * sd * 2 - .6)}`, C2, .8, .7); }
      return K.F(d, C0) + K.clip(d, inside) + K.outline(d, K.FW * .9); };
    s += col([[56, 130], [52, 104], [46, 78]], 10.5, true) + col([[118, 130], [122, 106], [128, 84]], 10.5, true) + col([[96, 130], [98, 100], [104, 60]], 11, true);
    s += col([[82, 130], [80, 96], [84, 44]], 12.5) + col([[66, 132], [64, 110], [60, 88]], 10.5) + col([[106, 132], [108, 112], [112, 92]], 10.5) + col([[74, 132], [74, 120], [72, 106]], 9.5);
    // the balloon bud: a plump five-sided balloon on its own stalk from the foot of a stem
    s += K.stem([[110, 130], [122, 126], [128, 118]], 2.4, 2.2, "#8a9a5a");
    const bc = [130, 108], bp = []; for (let i = 0; i < 10; i++) { const a = rad(-90 + 36 * i), r = i % 2 ? 9.6 : 10.4; bp.push([bc[0] + Math.cos(a) * r * .9, bc[1] + Math.sin(a) * r]); }
    const bud = K.sm(bp);
    let bl = ""; for (let i = 0; i < 5; i++) { const a = rad(-90 + 72 * i + 36); if (Math.sin(a) < -.2) continue; bl += `M${n(bc[0])},${n(bc[1] - 10)} Q${n(bc[0] + Math.cos(a) * 9)},${n(bc[1] + Math.sin(a) * 4)} ${n(bc[0] + Math.cos(a) * 1)},${n(bc[1] + 10)} `; }
    s += K.F(bud, "#c9c890") + K.clip(bud, K.F(`M${bc[0] - 14},${bc[1] - 14} H${bc[0] - 2} V${bc[1] + 14} H${bc[0] - 14}Z`, "#d8d6a4") + K.L(bl, "#9a8a5a", K.mini ? 1.2 : .9, .85) + (K.mini ? "" : K.speckle(bc[0] - 9, bc[0] + 9, bc[1] - 8, bc[1] + 9, 3.4, "#b0645a", .45, .6))) + K.outline(bud, K.FW * .85);
    s += S.front(54, 6);
    // a star flower: lobes pointed and a little wavy, fringe of pale hairs, maroon wrinkle bands, a deep-red star middle
    const star = (fc, FR, tl, rot, f = {}) => { const P = []; let o = "";
      for (let i = 0; i < 10; i++) { const a = rad(rot + 36 * i), r = i % 2 ? FR * .46 : FR; P.push([fc[0] + Math.cos(a) * r, fc[1] + Math.sin(a) * r * tl]); }
      // round the inner corners a little (a soft star, not a spiky one)
      const pts = []; P.forEach((q, i) => { if (i % 2) { const a = P[i - 1], b = P[(i + 1) % 10]; pts.push(K.lerp(q, a, .12), q, K.lerp(q, b, .12)); } else pts.push(q); });
      const sd = K.sm(pts);
      let fringe = ""; if (!f.side) for (let i = 0; i < 10; i += 2) { const tip = P[i]; for (const j of [i - 1, i + 1]) { const v = P[(j + 10) % 10]; for (let k = 1; k < (K.mini ? 2 : 6); k++) { const p = K.lerp(tip, v, k / (K.mini ? 2.6 : 6.6)), oo = [p[0] - fc[0], p[1] - fc[1]], l = Math.hypot(...oo);
        fringe += `M${K.pt(p)} l${n(oo[0] / l * 2.8)},${n(oo[1] / l * 2.8)} `; } } }
      o += K.L(fringe, "#efe2c8", K.mini ? 1.3 : .9, .95);
      let lines = ""; const nb = K.mini ? 2 : 6;
      for (let i = 0; i < 5; i++) { const a = rad(rot + 72 * i); for (let j = 1; j <= nb; j++) { const t = .22 + j / (nb + 1) * .7, r = FR * t, w = FR * (.27 - .2 * t), c = [fc[0] + Math.cos(a) * r, fc[1] + Math.sin(a) * r * tl], nm = [-Math.sin(a), Math.cos(a) * tl];
        lines += `M${n(c[0] - nm[0] * w)},${n(c[1] - nm[1] * w)} Q${n(c[0] + Math.cos(a) * 1.6)},${n(c[1] + Math.sin(a) * tl * 1.6)} ${n(c[0] + nm[0] * w)},${n(c[1] + nm[1] * w)} `; } }
      let inside = K.F(K.sm(pts.map((q) => K.lerp(fc, q, .55))), "#d9a46e") + K.L(lines, "#8e3a36", K.mini ? 1.6 : 1.2, .95);
      if (!K.mini) inside += K.L(K.sm(pts.map((q) => K.lerp(fc, q, .88)), true), "#f4e4bc", .9, .85);
      o += K.F(sd, "#ecd6a4") + K.clip(sd, inside) + K.outline(sd, K.FW * .9);
      const cor = []; for (let i = 0; i < 10; i++) { const a = rad(rot + 36 + 36 * i), r = i % 2 ? FR * .1 : FR * .24; cor.push([fc[0] + Math.cos(a) * r, fc[1] + Math.sin(a) * r * tl]); }
      return o + K.F(K.sm(cor), "#9a3c3a") + K.outline(K.sm(cor), K.FW * .55); };
    // the side flower first (behind), on its stalk, then the big one
    s += K.stem([[112, 132], [138, 128], [152, 116], [156, 104]], 2.8, 2.4, "#7a9c66", { band: "#93b27a" }) + star([156, 98], 17, .62, -72);
    s += K.stem([[70, 132], [58, 120], [46, 102], [41, 86]], 3.4, 2.8, "#7a9c66", { band: "#93b27a" }) + star([40, 80], 31, .7, -90);
    s += S.pebbles([[12, 132, 3.4], [168, 133, 3.2]]);
    return s;
  });

  // ================================================================== 20. Money tree
  // Pachira aquatica: three slim trunks braided together, opening at the top into long stalks each holding a hand of
  // five to seven glossy leaflets spread like fingers. In a celadon pot.
  function palmate(K, b, ang, nl, L, C) { let s = ""; const sp = 150 / (nl - 1);
    for (let i = 0; i < nl; i++) { const a = ang - 75 + sp * i, Ll = L * (1 - Math.abs(i - (nl - 1) / 2) / nl * .7), e = [b[0] + Math.cos(rad(a)) * Ll, b[1] + Math.sin(rad(a)) * Ll];
      s += K.leaf([b, K.lerp(b, e, .5), e], Ll * .2, C[0], { shape: "elliptic", light: C[1], lightSide: i < nl / 2 ? 1 : -1, vein: C[2], veins: 5 }); }
    return s; }
  add("moneytree", { name: "Money tree", zone: "under", size: "l", box: [200, 236],
    fact: "Its trunks are braided by growers while they are young and bendy. It has never once grown any money." },
  (K) => {
    // (redrawn 2026-12-30, batch 8) out of the pot and planted in the ground (in the wild it grows along rivers in
    // swampy forest): the three braided trunks swell together into one fat foot as they enter the soil, open at the
    // top into long stalks each holding a hand of five to seven glossy leaflets (the back hands a shade darker), and
    // it is in flower: one great shaving brush of long cream stamens tipped red, its narrow petals curled right back,
    // and a long bud beside it
    const Gd = window.PLANTS.bed(K, 100, 234, 92, 12, { litter: [[18, 229, -20], [182, 230, 200, "#b99a5a"], [154, 227, 160, "#8a6a3a"]] }), by = 226, C = PK.G.leaf, CB = ["#41774a", "#5f965e", "#2f5a38"];
    let s = Gd.back;
    // the branches and leaf stalks first, behind the leaves
    const ends = [[[96, 92], [74, 64], [48, 54]], [[100, 90], [98, 66], [100, 48]], [[104, 94], [126, 70], [152, 60]], [[98, 104], [80, 98], [54, 106]], [[102, 112], [122, 108], [144, 120]], [[100, 98], [88, 76], [72, 38]]];
    ends.forEach(([b, m, e]) => { s += K.stem([b, m, e], 3.6, 2.2, "#7f8f52", { band: "#9aaa6a" }); });
    // the back hands, darker
    s += palmate(K, ends[5][2], -100, 5, 32, CB) + palmate(K, [128, 84], -40, 5, 28, CB);
    // the braid: three trunks crossing over each other, in short alternating pieces, swelling into one foot
    const yb = by - 18, yt = 92, nb = K.mini ? 5 : 9;
    const foot = K.sm([[78, by + 4], [84, by - 6], [90, by - 20], [93, yb - 6], [107, yb - 6], [110, by - 20], [116, by - 6], [122, by + 4]]);
    s += K.F(foot, "#9a8058") + K.clip(foot, K.F(`M100,${yb - 10} H126 V${by + 8} H100Z`, "#8a7050", .8) + K.L(`M86,${by - 4} Q94,${by - 16} 96,${yb - 4} M114,${by - 4} Q106,${by - 16} 104,${yb - 4}`, "#7a6044", K.mini ? 1.4 : 1, .8)) + K.outline(foot, K.FW * .9);
    for (let i = 0; i < nb; i++) { const y0 = yb - (yb - yt) * i / nb, y1 = yb - (yb - yt) * (i + 1) / nb, s0 = i % 2 ? 1 : -1;
      [[-s0, "#8f7650"], [s0, "#a3895e"]].forEach(([d, c]) => { s += K.stem([[100 + d * 6, y0], [100, (y0 + y1) / 2], [100 - d * 6, y1 - 1]], 6.4, 6, c, { band: "#b89c70" }); }); }
    s += K.stem([[100, yt + 4], [100, yt - 6]], 8, 6, "#a3895e");
    // the front hands
    ends.slice(0, 5).forEach(([, , e], i) => { s += palmate(K, e, Math.atan2(e[1] - ends[i][1][1], e[0] - ends[i][1][0]) * 180 / Math.PI, i === 1 ? 7 : 5, i > 2 ? 34 : 40, i % 2 ? PK.G.deep : C); });
    // the flower: on a short stalk from a branch, five narrow cream-green petals curled back, a brush of long stamens
    const fb = [150, 118], fc = [168, 104];
    s += K.stem([[144, 120], fb, fc], 2.6, 2.2, "#7f8f52", { ow: K.FW * .6 });
    [150, 190, 230, 110, 70].forEach((a, i) => { s += K.petal(fc, a, 22, 3.6, "#e6dcb0", { shape: "lance", bend: i % 2 ? .18 : -.18, band: "#efe8c8", bandK: .7, bandW: .5 }); });
    const ns = K.mini ? 9 : 20; let st = "", tips = "";
    for (let i = 0; i < ns; i++) { const a = rad(-80 + 110 * i / (ns - 1) + (i % 2 ? 3 : -3)), L = 30 + (i % 3) * 4, e = [fc[0] + Math.cos(a) * L, fc[1] + Math.sin(a) * L * .9 - 4], m = [fc[0] + Math.cos(a) * L * .5, fc[1] + Math.sin(a) * L * .45 - 6];
      st += `M${K.pt(fc)} Q${K.pt(m)} ${K.pt(e)} `; tips += K.Co(e[0], e[1], K.mini ? 2 : 1.5, "#c8463e", .4); }
    s += K.L(st, K.INK, K.mini ? 2.4 : 1.8, 1) + K.L(st, "#f2e8cc", K.mini ? 1.2 : .9, 1) + tips + K.C(fc[0], fc[1], 3.4, "#d8cf98");
    // a long bud, ribbed, beside it
    s += K.stem([[140, 116], [134, 130], [132, 150]], 2.2, 2, "#7f8f52", { ow: K.FW * .6 }) + K.petal([132, 148], 96, 24, 4.2, "#8a9a52", { shape: "lance", band: "#a3b06a", bandK: .8, bandW: .4 });
    return s + Gd.front(26, 5, 100);
  });

  // ================================================================== 21. Jade plant
  // Crassula ovata: a little tree of succulence: a thick woody trunk and stubby branches, with plump oval leaves in
  // pairs at the tips, jade green with a red edge in the sun. In a terracotta bowl.
  add("jadeplant", { name: "Jade plant", zone: "dry", size: "m", box: [176, 160],
    fact: "It can live for a hundred years and is often handed down in families. A broken-off leaf will root and start a new one." },
  (K) => {
    // (redrawn 2026-12-30, batch 4) out of the bowl and planted in the dry house's sand like the old shrubs of the South
    // African hills: a thick, swollen, wrinkled trunk with knobbly forking branches, plump jade pads in crossed pairs at
    // every tip (red-edged where the sun hits), and its winter flowers: little domes of pale pink stars
    const S = sand(K, 88, 158, 84, 10, {}), by = 152, C = ["#5f9a5a", "#86bc76", "#447a44"], CB = ["#4f8a4e", "#72a866", "#3a6a3c"];
    let s = S.back;
    const TR = "#8a7a52", TRL = "#a3946a";
    const br = (pts, w0, w1) => K.stem(pts, w0, w1, TR, { band: TRL });
    // the trunk: swollen at the foot, with wrinkle rings
    const tr = K.sm([[70, by + 2], [74, 134], [76, 116], [80, 100], [96, 100], [100, 116], [102, 134], [106, by + 2]]);
    s += K.F(tr, TR) + K.clip(tr, K.F("M92,90 H110 V160 H92Z", "#7a6a46") + K.L("M76,140 Q88,136 100,140 M78,124 Q88,121 98,124 M80,110 Q88,108 96,110", "#6f5f3e", K.mini ? 1.4 : 1, .8)) + K.outline(tr, K.FW * .9);
    const BR = [[[84, 104], [64, 90], [44, 80]], [[92, 102], [114, 86], [134, 76]], [[88, 102], [92, 76], [90, 54]], [[70, 94], [58, 70], [60, 50]], [[116, 86], [128, 64], [126, 46]], [[64, 90], [50, 84], [26, 84]], [[118, 84], [140, 82], [158, 84]]];
    BR.forEach((p, i) => { s += br(p, i < 3 ? 11 : 7, i < 3 ? 6.4 : 4); });
    const pair = (c, a, L, Cc) => { let t = ""; for (const sd of [1, -1]) { const aa = a + sd * 58, e = [c[0] + Math.cos(rad(aa)) * L, c[1] + Math.sin(rad(aa)) * L];
      t += K.leaf([c, K.lerp(c, e, .5), e], L * .34, Cc[0], { shape: "elliptic", light: Cc[1], lightSide: sd, vein: Cc[2], veins: 0, rib: false, tex: false, edgeHi: "#c86a5a", ew: 1.5, edgeK: .9 }); } return t; };
    const tip = (c, a, Cc) => { const B = (d) => [c[0] + Math.cos(rad(a)) * d, c[1] + Math.sin(rad(a)) * d]; return pair(B(-9), a, 21, Cc) + pair(B(-3), a + 90, 18, Cc) + pair(B(3), a, 14, Cc); };
    // back tips darker, front tips brighter
    s += tip([44, 80], -150, CB) + tip([134, 76], -30, CB) + tip([26, 84], 180, CB) + tip([158, 84], 0, CB);
    s += tip([90, 54], -90, C) + tip([60, 50], -112, C) + tip([126, 46], -68, C) + tip([74, 90], -170, C) + tip([106, 86], -10, C);
    // the flower domes: pale pink five-pointed stars on short stalks above the tips
    const star = (c, r) => K.ring(c[0], c[1], 5, r, r * .42, "#f4cfd2", { tilt: .9, rot: -90, shape: "lance", band: "#f9e4e2", bandK: .6, edge: false, ow: K.FW * .4 }) + K.C(c[0], c[1], r * .24, "#d47884");
    const dome = (c) => { let o = K.stem([[c[0], c[1] + 9], [c[0], c[1] + 3]], 1.8, 1.4, "#8a7a52", { ow: K.FW * .5 });
      (K.mini ? [[0, -2, 6], [-7, 3, 5.4], [7, 3, 5.4]] : [[-8, 2, 5], [0, -2, 5.2], [8, 2, 5], [-4, 6, 4.6], [4, 6, 4.6]]).forEach(([dx, dy, r]) => { o += star([c[0] + dx, c[1] + dy], r); });
      return o; };
    s += dome([90, 30]) + dome([60, 28]) + dome([126, 24]) + dome([30, 64]) + dome([154, 66]);
    return s + S.front(20, 4, 88);
  });

  // ================================================================== 22. Shamrock oxalis
  // Oxalis triangularis, the purple shamrock (redrawn 2026-12-30, batch 9: out of its pot onto a cushion of moss on the
  // forest floor): a loose dome of clover leaves on long slim stalks, each of three broad TRIANGULAR leaflets (the point at
  // the stalk, the outer edge wide with a soft notch), deep plum with a rosy-violet blaze in the middle. One leaf has
  // already folded its leaflets down for the night like a shut umbrella. Above them, little sprays of pale pink cup
  // flowers, and a bud.
  add("oxalis", { name: "Shamrock oxalis", zone: "floor", size: "s", box: [120, 110],
    fact: "Every evening it folds its leaves down like little umbrellas, and every morning it opens them again." },
  (K) => {
    const X = 60, by = 106, n = K.n, Gd = window.PLANTS.bed(K, X, by, 56, 9, window.PLANTS.bed.MOSS), c0 = [X, by - 8];
    const LC = ["#6a3a68", "#7e4b7c"], BLZ = "#b47aa6", VN = "#4e2a4e", STK = "#8f6276";
    let s = Gd.back;
    // a leaflet: a broad triangle from its point at the stalk out to a wide, softly notched outer edge
    const leaflet = (p, a, r, col) => { const R = (x, y) => K.pt([p[0] + x * Math.cos(rad(a)) - y * Math.sin(rad(a)), p[1] + x * Math.sin(rad(a)) + y * Math.cos(rad(a))]);
      const d = `M${R(0, 0)} C${R(.5 * r, -.32 * r)} ${R(1.1 * r, -.9 * r)} ${R(1.42 * r, -.78 * r)} C${R(1.62 * r, -.62 * r)} ${R(1.5 * r, -.16 * r)} ${R(1.3 * r, 0)} C${R(1.5 * r, .16 * r)} ${R(1.62 * r, .62 * r)} ${R(1.42 * r, .78 * r)} C${R(1.1 * r, .9 * r)} ${R(.5 * r, .32 * r)} ${R(0, 0)}Z`;
      const blaze = `M${R(.12 * r, 0)} C${R(.5 * r, -.2 * r)} ${R(.9 * r, -.42 * r)} ${R(1.04 * r, -.3 * r)} L${R(.96 * r, 0)} L${R(1.04 * r, .3 * r)} C${R(.9 * r, .42 * r)} ${R(.5 * r, .2 * r)} ${R(.12 * r, 0)}Z`;
      return K.F(d, col) + K.clip(d, K.F(blaze, BLZ, .9) + K.L(`M${R(.1 * r, 0)} L${R(1.24 * r, 0)}`, VN, .9 * K.m, .75)) + K.outline(d, K.FW * .7); };
    const clover = (top, k, rot = 0) => [0, 1, 2].map((i) => leaflet(top, -90 + rot + (i - 1) * 120, 9.6 * k * (K.mini ? 1.08 : 1), LC[i % 2])).join("");
    const stalk = (a, b, w = 1.25) => { const d = `M${c0[0] + a},${c0[1]} Q${n((c0[0] + a + b[0]) / 2)},${n(b[1] + 18)} ${n(b[0])},${n(b[1])}`; return K.L(d, K.INK, (w + 1.5) * K.m, 1) + K.L(d, STK, w * K.m, 1); };
    // the leaves: [stalk foot offset, leaf centre, size, turn]
    const LV = [[-4, [24, 62], 1, 8], [4, [98, 60], 1, -8], [-2, [40, 42], 1.06, 4], [2, [82, 44], 1.04, -6], [0, [61, 36], 1.08, 0], [-3, [36, 78], .9, 14], [3, [86, 80], .9, -12]];
    // the flower stalks (behind the leaves) and the folded leaf
    const FL = K.mini ? [[68, 2, 1.15, 10], [46, 8, 1.05, -16]] : [[62, 0, 1, 2], [78, 6, .95, 22], [44, 6, .95, -18]];
    FL.forEach(([x, y, k], i) => { s += stalk(i % 2 ? -1 : 1, [x, y + 14 * k], 1.05); });
    LV.forEach(([a, c]) => { s += stalk(a, c); });
    // the folded leaf: its three leaflets hanging down from the stalk's tip, closed for the night
    const fp = [108, 72]; s += stalk(5, fp);
    [-14, 0, 14].forEach((dx, i) => { const t = [fp[0] + dx * .4, fp[1] + 15], q = K.sm([fp, [fp[0] + dx * .5 - 4, fp[1] + 8], t, [fp[0] + dx * .5 + 4, fp[1] + 8]]);
      s += K.F(q, LC[i % 2]) + K.clip(q, K.F(`M${fp[0] - 1},${fp[1]} L${t[0]},${t[1]} L${fp[0] + 1},${fp[1]}Z`, BLZ, .7)) + K.outline(q, K.FW * .65); });
    LV.forEach(([, c, k, rot]) => { s += clover(c, k, rot); });
    // the flowers on top: pale pink cups with rosy veins and a yellow throat, and one closed bud
    const FC = { pet: "#f3d3df", inner: "#e9bcd0", line: "#c98aab", mouth: "#eecf6a", base: "#8f6276", baseL: "#a87a8e" };
    FL.forEach(([x, y, k, t]) => { s += cup(K, x, y + 14 * k, k, t, FC); });
    if (!K.mini) s += stalk(2, [96, 22], 1) + K.petal([96, 23], -64, 9, 2.6, "#e2a8c2", { shape: "lance", ow: K.FW * .6 });
    return s + Gd.front(20, 4, X);
  });

  // ================================================================== 23. African violet
  // Saintpaulia (redrawn 2026-12-30, batch 5: out of its pot onto a cushion of moss, as on the shady mossy rocks
  // where it grows wild in Tanzania): a flat ROSETTE of soft round leaves in layers on long stalks, quilted by sunken veins and
  // velvety with fine pale HAIRS round their edges. From the middle rises a posy of violet flowers on slim stalks, each
  // with two small upper petals and three bigger lower ones, a bright yellow pair of pollen sacs at the heart, and a
  // couple of round buds.
  function violet(K, c, r, rot) {
    const P = "#8457b4", B = "#a37fd2";
    let s = "";
    [[-122, .74], [-58, .74], [12, 1], [90, 1.06], [168, 1]].forEach(([a, k]) => { s += K.petal(c, a + rot, r * k, r * .5 * k, P, { shape: "round", band: B, bandK: .6, bandW: .55, ow: K.FW * .7 }); });
    // the two yellow pollen sacs side by side make ONE small bar (never two dots)
    return s + `<ellipse cx="${K.n(c[0])}" cy="${K.n(c[1])}" rx="${K.n(r * .34)}" ry="${K.n(r * .2)}" fill="#f0c43c" stroke="${K.INK}" stroke-width="${K.n(.7 * K.m)}"/>`
      + (K.mini ? "" : K.L(`M${K.n(c[0])},${K.n(c[1] - r * .18)} L${K.n(c[0])},${K.n(c[1] + r * .18)}`, "#c99a2a", .7, .9));
  }
  add("africanviolet", { name: "African violet", zone: "floor", size: "s", box: [140, 104],
    fact: "Its leaves are soft and furry like velvet. It dislikes cold water on them so much that it gets spots." },
  (K) => {
    const X = 70, by = 100, n = K.n, Gd = window.PLANTS.bed(K, X, by, 66, 9, window.PLANTS.bed.MOSS), C = ["#4c7a4c", "#6d9a62", "#36603a"], CB = ["#406b42", "#5e8a56", "#2f5534"];
    let s = Gd.back;
    const hairs = (S) => { if (K.mini) return ""; let d = ""; for (let i = 0; i < 18; i++) { const u = .12 + .82 * i / 17; for (const sd of [1, -1]) { const q = S.R.at(u), hw = (sd > 0 ? S.hwA(u) : S.hwB(u)) * .9, p = [q.p[0] + q.nm[0] * sd * hw, q.p[1] + q.nm[1] * sd * hw];
      d += `M${n(p[0])},${n(p[1])} l${n(q.nm[0] * sd * -1.6 + q.T[0] * .6)},${n(q.nm[1] * sd * -1.6 + q.T[1] * .6)} `; } } return K.L(d, "#a8c890", .6, .7); };
    const by0 = by - 20; let ST = "";
    const lf = (a, L, W, ls, k, c = C) => { const b = [X, by0], e = [X + Math.cos(rad(a)) * L, by0 + Math.sin(rad(a)) * L * k];
      ST += K.stem([b, K.lerp(b, e, .45)], 2.6, 2.2, "#7a9a5a"); return K.leaf([K.lerp(b, e, .35), K.lerp(b, e, .7), e], W, c[0], { shape: "round", light: c[1], lightSide: ls, vein: c[2], veins: 4, fleck: 3.2, inside: hairs }); };
    // back ring, then the front ring spilling down over the rock's lip
    const backL = lf(-150, 50, 12.5, 1, .5, CB) + lf(-30, 50, 12.5, -1, .5, CB) + lf(-118, 42, 12, 1, .7, CB) + lf(-62, 42, 12, -1, .7, CB) + lf(-90, 36, 11.5, 1, .8, CB);
    s += ST + backL; ST = "";
    // the posy: flower stalks rising from the middle, buds on two of them
    const fl = K.mini ? [[50, 28, 9.4, 6], [72, 20, 9.8, -12], [92, 30, 9, 18]] : [[46, 32, 8.6, 6], [60, 20, 9, -12], [80, 16, 9.2, 10], [96, 28, 8.4, 22], [70, 34, 8.8, -4], [86, 38, 8, 14]];
    const stk = (x, y) => `M${X},${by0 - 4} Q${(X + x) / 2},${y + 10} ${x},${y}`;
    fl.forEach(([x, y]) => { s += K.L(stk(x, y), K.INK, 2.4 * K.m, 1) + K.L(stk(x, y), "#8a9a5a", 1.1 * K.m, 1); });
    if (!K.mini) s += K.L(stk(56, 10), K.INK, 2.2, 1) + K.L(stk(56, 10), "#8a9a5a", 1, 1) + K.L(stk(104, 16), K.INK, 2.2, 1) + K.L(stk(104, 16), "#8a9a5a", 1, 1)
      + `<ellipse cx="56" cy="9" rx="3" ry="3.6" fill="#7a54a4" stroke="${K.INK}" stroke-width="${n(K.FW * .6)}"/><ellipse cx="104.6" cy="15" rx="2.6" ry="3.2" fill="#7a54a4" stroke="${K.INK}" stroke-width="${n(K.FW * .6)}"/>`;
    const frontL = lf(176, 56, 13.5, 1, .4) + lf(4, 56, 13.5, -1, .4) + lf(148, 50, 13, 1, .5) + lf(32, 50, 13, -1, .5) + lf(112, 40, 12.5, 1, .55) + lf(68, 40, 12.5, -1, .55) + lf(96, 30, 12.5, 1, .62) + lf(84, 30, 12.5, -1, .62);
    s += ST + frontL;
    // the young leaves at the heart of the rosette, small and paler, hiding where the stalks meet
    const YL = ["#5f9058", "#80b070", "#40703f"];
    s += [[-130, 16], [-50, 16], [-90, 14], [120, 13], [60, 13]].map(([a, L], i) => { const b = [X + Math.cos(rad(a)) * 2, by0 + 1], e = [X + Math.cos(rad(a)) * L, by0 + Math.sin(rad(a)) * L * .6 + 1];
      return K.leaf([b, K.lerp(b, e, .5), e], L * .42, YL[0], { shape: "round", light: YL[1], lightSide: i % 2 ? -1 : 1, vein: YL[2], veins: 2, tex: false, ow: K.FW * .7 }); }).join("");
    fl.forEach(([x, y, r, rot]) => { s += violet(K, [x, y], r, rot); });
    return s + Gd.front(18, 4, X);
  });

  // ================================================================== 24. Kalanchoe
  // Kalanchoe blossfeldiana: thick, glossy, dark green leaves with scalloped edges in pairs, and flat-topped heads of
  // many tiny four-petalled orange flowers held above them. In an indigo pot.
  add("kalanchoe", { name: "Kalanchoe", zone: "dry", size: "s", box: [140, 128],
    fact: "One plant can hold hundreds of tiny flowers at once, and they last for weeks. It is a succulent dressed up for a party." },
  (K) => {
    // (redrawn 2026-12-30, batch 4) out of the pot and into the dry house's sand, and fuller: a low mound of thick,
    // glossy, scallop-edged leaves in crossed pairs (the back ones darker), and five flat-topped domes of tiny
    // four-petalled flowers held up on stalks, the buds at their edges still closed
    const S = sand(K, 70, 126, 66, 9, {}), by = 120, C = ["#3f7550", "#5f9967", "#2f5a3e"], CB = ["#346644", "#4f8558", "#264c34"];
    const SC = (u) => u >= 1 ? 0 : (.3 + .7 * Math.pow(Math.sin(Math.PI * Math.min(1, .15 + u * .88)), .6)) * (1 - .07 * Math.abs(Math.sin(u * Math.PI * 5)));
    let s = S.back;
    const heads = [[34, 50], [56, 34], [82, 30], [106, 44], [70, 52]];
    heads.forEach(([x, y]) => { s += K.stem([[70 + (x - 70) * .2, by - 4], [(70 + x) / 2, by - 34], [x, y + 5]], 3, 2.2, "#6f9a58"); });
    const lf = (x, a, L, ls, droop, c = C) => K.leaf(arc([x + Math.cos(rad(a)) * 2, by], a, L, droop, 4), L * .36, c[0], { shape: SC, light: c[1], lightSide: ls, vein: c[2], veins: 4 });
    s += lf(70, -116, 36, 1, 8, CB) + lf(70, -64, 36, -1, -8, CB) + lf(56, -140, 34, 1, 14, CB) + lf(84, -40, 34, -1, -14, CB);
    const flower = (x, y, r, col) => K.ring(x, y, 4, r, r * .66, col, { tilt: .8, rot: -45, shape: "obovate", band: "#f8b276", bandW: .5, ow: K.FW * .5 }) + K.C(x, y, r * .2, "#f0cc56");
    const bud = (x, y, r) => `<ellipse cx="${K.n(x)}" cy="${K.n(y)}" rx="${K.n(r * .5)}" ry="${K.n(r * .7)}" fill="#e0703e" stroke="${K.INK}" stroke-width="${K.n(K.FW * .5)}"/>`;
    heads.forEach(([x, y], h) => { const pts = K.mini ? [[-6, 0], [6, 0], [0, -3], [-3, 4], [4, 4]] : [[-11, 1], [-6, -3], [0, -5], [6, -3], [11, 1], [-8, 5], [-2, 2], [4, 3], [9, 6], [-4, 8], [2, 8]];
      if (!K.mini) [[-15, 4], [15, 5], [-10, -6], [10, -6]].forEach(([dx, dy]) => { s += bud(x + dx, y + dy, 4); });
      pts.forEach(([dx, dy], i) => { s += flower(x + dx, y + dy, K.mini ? 5.6 : 4.6, i < (K.mini ? 3 : 5) ? (h % 2 ? "#e2683a" : "#e8743a") : "#f08a44"); }); });
    // the front leaves over the stalk bases
    s += lf(70, -150, 34, 1, 16) + lf(70, -30, 34, -1, -16) + lf(64, -104, 30, 1, 4) + lf(76, -78, 30, -1, -4) + lf(50, -170, 28, 1, 14) + lf(90, -10, 28, -1, -14) + lf(70, -90, 24, 1, 0);
    return s + S.front(18, 3, 70);
  });

  // ================================================================== 25. Wax plant
  // Hoya carnosa: a hanging basket of twining stems with thick, waxy oval leaves flecked with silver, and round balls of
  // star-shaped flowers, each a blush-cream star with a small red star in its heart, like sugar decorations.
  add("hoya", { name: "Wax plant", zone: "under", size: "m", hang: true, box: [160, 210],
    fact: "Its flowers look like they are made of wax or sugar, and they make sweet drops of nectar. It flowers from the same spurs every year." },
  (K) => {
    const P0 = K.pot(80, 52, 70, 34, "basket", { soil: "#6e4a30" }), by = P0.soilY, n = K.n, C = PK.G.deep;
    const cords = `M80,6 L50,${n(53)} M80,6 L110,${n(53)} M80,6 L80,${n(51)}`;
    let s = K.L(cords, K.INK, 1.9 * K.m, 1) + K.L(cords, "#c9a26a", .9 * K.m, 1) + `<circle cx="80" cy="5" r="3.4" fill="none" stroke="${K.INK}" stroke-width="${n(1.8 * K.m)}"/>`;
    s += P0.soil + P0.front;
    const leaf = (p, a, L) => { const e = [p[0] + Math.cos(rad(a)) * L, p[1] + Math.sin(rad(a)) * L];
      return K.leaf([p, K.lerp(p, e, .5), e], L * .3, C[0], { shape: "elliptic", light: C[1], vein: C[2], veins: 0, tex: false, inside: (S) => K.mini ? "" : [.35, .55, .72].map((u, i) => { const A = S.R.at(u); return K.C(A.p[0] + A.nm[0] * (i - 1) * 2.2, A.p[1] + A.nm[1] * (i - 1) * 2.2, .9, "#c9dcc4", .9); }).join("") }); };
    const vine = (pts, every) => { const R = K.along(pts, 60); let t = K.stem(pts, 3.2, 2.4, "#7a7a4a"); const nL = Math.floor(R.len / (every * (K.mini ? 1.5 : 1)));
      for (let i = 1; i <= nL; i++) { const a = R.at(i / (nL + .3)); t += leaf(a.p, a.ang + (i % 2 ? 58 : -58), Math.max(12, 21 - i * .7)); } return t; };
    // (redrawn 2026-12-30, batch 3: fuller: more trailing stems, bigger waxy leaves, three big flower balls)
    s += vine([[64, by], [44, by - 2], [26, 70], [18, 112], [26, 150], [20, 196]], 11) + vine([[96, by], [116, by - 2], [134, 72], [142, 116], [134, 160], [138, 190]], 11)
      + vine([[56, by], [44, 64], [46, 100], [58, 140]], 11) + vine([[104, by], [116, 66], [112, 104], [100, 140]], 11);
    // the flower balls: a dome of little stars on short stalks from one spur
    const star = (x, y, r) => { const pts = []; for (let i = 0; i < 10; i++) { const a = rad(-90 + 36 * i), rr = i % 2 ? r * .45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
      const d = K.sm(pts), c = []; for (let i = 0; i < 10; i++) { const a = rad(-90 + 36 * i), rr = (i % 2 ? r * .45 : r) * .42; c.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
      return K.F(d, "#f0ccd0") + K.clip(d, K.F(K.sm(pts.map((q) => K.lerp([x, y], q, .7))), "#f8e4e2")) + K.outline(d, K.FW * (K.mini ? .4 : .55)) + K.F(K.sm(c), "#b2404a") + K.C(x, y, r * .12, "#f2dcd2"); };
    const umbel = (c, k) => { let t = ""; const pts = K.mini ? [[0, 0], [-7, 3], [7, 3], [0, 8], [-4, -5], [5, -5]] : [[0, 0], [-8, 2], [8, 2], [-4, 8], [4, 8], [-12, 8], [12, 8], [-5, -6], [5, -6], [0, 13], [-9, -2], [9, -2]];
      pts.sort((a, b) => a[1] - b[1]).forEach(([dx, dy]) => { t += K.L(`M${c[0]},${c[1] - 14 * k} L${n(c[0] + dx * k)},${n(c[1] + dy * k)}`, "#9a8a5a", .8 * K.m, .9); });
      pts.forEach(([dx, dy]) => { t += star(c[0] + dx * k, c[1] + dy * k, 5.4 * k * (K.mini ? 1.25 : 1)); }); return t; };
    s += umbel([33, 128], 1.36) + umbel([130, 108], 1.32) + umbel([100, 158], 1.3);
    return s;
  });
})();
