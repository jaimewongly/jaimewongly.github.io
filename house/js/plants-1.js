/* The Conservatory's plants, group 1 (2026-12-30): the eight study plants (house/js/plant-study.js, reused as they are)
 * and seventeen more: ferns, mosses, the big leaves of the understory and the plants that live up in the canopy.
 * Each: PLANTS.add(id, { name, fact, zone, size, box, group: 1, hang? }, art(K)). Rules: docs/playbooks/plants.md.
 * Load after sea-kit.js, plant-kit.js, plant-study.js and plants.js. */
(function () {
  "use strict";
  const PL = window.PLANTS, S = window.PLANT_STUDY, PK = window.PLANT_KIT;
  if (!PL || !PK) return;
  const add = (id, d, art) => PL.add(id, Object.assign({ group: 1 }, d), art);

  // ---------------- the eight study plants, as they are ----------------
  const STUDY = {
    bostonfern: { zone: "floor", size: "m", fact: "A fountain of feathery fronds. In Victorian times every parlour had one, and it still loves a steamy bathroom." },
    monstera: { zone: "under", size: "l", fact: "Its leaves grow holes and splits as they get older, so wind and rain slip through. Its fruit tastes of pineapple and banana." },
    orchid: { zone: "canopy", size: "m", fact: "In the wild it clings to tree branches, not soil. Its silvery roots drink rain straight from the air." },
    pitcher: { zone: "floor", size: "m", fact: "Each leaf ends in a little jug with a lid. Insects slip on the waxy rim and fall in, and the plant has them for dinner." },
    flytrap: { zone: "floor", size: "s", fact: "Snaps shut in a tenth of a second, but only if a fly touches two of its trigger hairs, so raindrops can't fool it." },
    waterlily: { zone: "pond", size: "l", fact: "Its pads grow wider than a grown-up is tall, and strong enough to hold a small child. The flower opens white and turns pink." },
    strelitzia: { zone: "under", size: "l", fact: "Its flower looks like a bright bird's head. Sunbirds land on the blue petal, and it dusts their feet with pollen." },
    saguaro: { zone: "dry", size: "l", fact: "Grows slower than slow: its first arm can take seventy years. A big one can drink a whole bathtub of water after one storm." },
  };
  if (S) S.list.forEach((e) => { const d = STUDY[e.id]; if (d) add(e.id, Object.assign({ name: e.name, box: S.box(e.id) }, d), S.art(e.id)); });

  // ---------------- the seventeen new plants ----------------
  const rad = (a) => a * Math.PI / 180;
  const G = PK.G;
  // a drooping arc (as in the study): from base at ang0 degrees (-90 straight up), L long, bending droop degrees down
  function arc(base, ang0, L, droop, k = 6) {
    const pts = [base]; let a = ang0, p = base; const sg = Math.cos(rad(ang0)) >= 0 ? 1 : -1;
    for (let i = 0; i < k; i++) { a += sg * droop / k; p = [p[0] + Math.cos(rad(a)) * L / k, p[1] + Math.sin(rad(a)) * L / k]; pts.push(p); }
    return pts;
  }
  // leaf templates: the right half, [v along (0 the stalk's join, 1 the tip), x across (fraction of W)], sinus to tip
  const TPL = {
    heart: [[.07, 0], [-.05, .2], [-.1, .48], [-.04, .78], [.12, .97], [.32, 1], [.54, .88], [.74, .62], [.9, .3], [1, 0]],
    arrow: [[.05, 0], [-.16, .16], [-.36, .4], [-.34, .58], [-.16, .64], [.12, .62], [.42, .52], [.7, .34], [.88, .15], [1, 0]],
    spathe: [[.04, 0], [-.08, .3], [-.06, .66], [.1, .92], [.32, 1], [.56, .86], [.78, .56], [.92, .26], [1, 0]],
  };
  // a blade from a template: fill, the light half, carved side veins, basal veins into the lobes, the midrib, the inked
  // edge band, the outline. f: col, light, vein, veins, slant, rib, lightSide, wr / wl (each half's width), inside(P, hw)
  function blade(K, base, ang, L, W, tpl, f = {}) {
    const a = rad(ang), d = [Math.cos(a), Math.sin(a)], nm = [-d[1], d[0]], wr = f.wr || 1, wl = f.wl || 1;
    const P = (v, x) => [base[0] + d[0] * v * L + nm[0] * x * W, base[1] + d[1] * v * L + nm[1] * x * W];
    const R = tpl.map(([v, x]) => P(v, x * wr)), Lt = tpl.slice().reverse().map(([v, x]) => P(v, -x * wl));
    const loop = R.concat(Lt.slice(1, -1)), D = K.sm(loop);
    const fw = tpl.filter(([v]) => v >= .1).sort((p, q) => p[0] - q[0]), mx = Math.max(...tpl.map((q) => q[1]));
    const hw = (v) => { const t = [[.1, mx]].concat(fw); for (let i = 1; i < t.length; i++) if (v <= t[i][0]) { const [v0, x0] = t[i - 1], [v1, x1] = t[i]; return x0 + (x1 - x0) * (v - v0) / ((v1 - v0) || 1); } return 0; };
    const col = f.col || G.leaf[0], light = f.light || G.leaf[1], vein = f.vein || G.leaf[2], ls = f.lightSide || 1;
    let inside = K.F("M" + [P(-.6, 0), P(1.2, 0), P(1.2, 2 * ls), P(-.6, 2 * ls)].map(K.pt).join(" L") + "Z", light);
    if (f.inside) inside += f.inside(P, hw);
    const nv0 = f.veins == null ? 5 : f.veins, nv = K.mini ? Math.ceil(nv0 * .6) : nv0, sl = f.slant != null ? f.slant : .14;
    let vd = "";
    for (let i = 0; i < nv; i++) { const v = .1 + .74 * (i + .5) / nv; for (const s of [1, -1]) { const w2 = s > 0 ? wr : wl, v2 = Math.min(.97, v + sl);
      vd += `M${K.pt(P(v, 0))} Q${K.pt(P(v + sl * .35, s * hw(v) * w2 * .42))} ${K.pt(P(v2, s * hw(v2) * w2 * .84))} `; } }
    if (f.basal !== false) { const lb = tpl.reduce((m, q) => (q[0] < m[0] ? q : m), [9, 0]);
      if (lb[0] < -.02) for (const s of [1, -1]) { const w2 = s > 0 ? wr : wl; vd += `M${K.pt(P(.03, 0))} Q${K.pt(P(lb[0] * .2, s * lb[1] * w2 * .35))} ${K.pt(P(lb[0] * .8, s * lb[1] * w2 * .85))} `; } }
    const hi = f.hi || K.mix(col, light, .75);
    if (vd) inside += K.carve(vd, f.vc || vein, hi, [d[0] * 1.1, d[1] * 1.1], (K.mini ? 1.2 : 1.05) * (f.vw || 1), .85);
    inside += K.L(`M${K.pt(P(.02, 0))} Q${K.pt(P(.5, .02))} ${K.pt(P(.95, 0))}`, f.rib || f.vc || vein, (K.mini ? 1.6 : 1.3) * (f.rw || 1), .95);
    if (f.edge !== false) { const c = P(.45, 0); inside += K.L(K.sm(loop.map((q) => K.lerp(c, q, K.mini ? .8 : .87))), f.edgeCol || K.mix(col, light, .55), K.mini ? 1.1 : .9, .8); }
    return K.F(D, col) + K.clip(D, inside) + K.outline(D, f.ow || K.FW * .85);
  }
  // a wire hanger: from the hook at (cx, 0) down to each point (the room hangs its chain from the hook)
  const hanger = (K, cx, pts) => pts.map((p) => K.L(`M${cx},2 L${K.pt(p)}`, K.INK, K.mini ? 1.7 : 1.2, 1)).join("") + `<circle cx="${cx}" cy="3" r="${K.mini ? 3.4 : 2.6}" fill="#c9a24a" stroke="${K.INK}" stroke-width="${K.n(K.FW * .7)}"/>`;
  const pebble = (K, x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${K.n(r * .64)}" fill="#a9a194" stroke="${K.INK}" stroke-width="${K.n(K.FW * .7)}"/>`;

  // ---------------------------------------------------------------- maidenhair fern
  // Adiantum: fine black wiry stalks that fork and arch, carrying little fan-shaped leaflets with scalloped outer
  // edges, all together a soft green cloud. A woven basket.
  add("maidenhair", { name: "Maidenhair fern", zone: "floor", size: "s", box: [200, 150], fact: "Its leaves shed water like a duck's back, so it always looks dry, even in the rain. The stems are as thin and dark as a hair." }, (K) => {
    // round 3: a fuller dome of fewer, larger fan leaflets, one shade darker, on near-black wiry arching stems
    const P = K.pot(100, 116, 56, 34, "basket"), by = P.soilY, WIRE = "#2f211c", FAN = ["#86b85a", "#a3cb78", "#5e8f3e"], FANB = ["#72a44c", "#8eba66", "#4f7f34"];
    const fan = (p, ang, r, c) => { const sp = 108, n = K.mini ? 4 : 6, pts = [p];
      for (let i = 0; i <= n; i++) { const a = rad(ang - sp / 2 + sp * i / n), rr = r * (i % 2 ? .84 : 1) * (i === 0 || i === n ? .86 : 1); pts.push([p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr]); }
      const d = K.sm(pts); let v = "";
      if (!K.mini) [-.32, 0, .32].forEach((t) => { const a = rad(ang + t * sp); v += `M${K.pt(p)} L${K.n(p[0] + Math.cos(a) * r * .72)},${K.n(p[1] + Math.sin(a) * r * .72)} `; });
      return K.F(d, c[0]) + K.clip(d, K.F(`M${K.pt(p)} L${K.n(p[0] + Math.cos(rad(ang - 70)) * r * 2)},${K.n(p[1] + Math.sin(rad(ang - 70)) * r * 2)} L${K.n(p[0] + Math.cos(rad(ang)) * r * 2)},${K.n(p[1] + Math.sin(rad(ang)) * r * 2)}Z`, c[1]) + (v ? K.L(v, c[2], .6, .7) : "")) + K.outline(d, K.FW * .6); };
    const frond = (bx, a, L, droop, c) => { const R = K.along(arc([100 + bx, by], a, L, droop, 6), 40); let s = K.L(R.d, WIRE, K.mini ? 1.8 : 1.3, 1), f = "";
      const nf = K.mini ? 3 : 4, r = K.mini ? 13 : 10;
      for (let i = 0; i < nf; i++) { const u = .36 + .56 * i / nf, q = R.at(u), sd = i % 2 ? 1 : -1, ba = q.ang + sd * 62, bl = K.mini ? 8 : 7;
        const e = [q.p[0] + Math.cos(rad(ba)) * bl, q.p[1] + Math.sin(rad(ba)) * bl];
        s += K.L(`M${K.pt(q.p)} L${K.pt(e)}`, WIRE, K.mini ? 1.3 : .9, 1); f += fan(e, ba, r * (1 - u * .18), c); }
      const t = R.at(1); f += fan(t.p, t.ang, r * .92, c);
      return s + f; };
    let s = P.soil;
    [[-4, -126, 80, 50], [4, -54, 80, 50], [0, -92, 78, 22]].forEach(([bx, a, L, d]) => { s += frond(bx, a, L, d, FANB); });
    [[-6, -148, 78, 66], [6, -32, 78, 66], [-2, -110, 74, 38], [2, -72, 74, 38]].forEach(([bx, a, L, d]) => { s += frond(bx, a, L, d, FAN); });
    s += P.front;
    s += frond(-12, -170, 62, 44, FAN) + frond(12, -10, 62, 44, FAN);
    return s;
  });

  // ---------------------------------------------------------------- staghorn fern
  // Platycerium (redrawn 2026-12-30, batch 3: it read as a plaque on a board): mounted the way it grows, on a slab of
  // rough cork bark hung from a wire. Round shield fronds clasp the bark (an old one gone papery tan behind, a young green
  // one in front), and the long antler fronds arch OUT and then hang DOWN, forking and forking again, felted silvery green.
  add("staghorn", { name: "Staghorn fern", zone: "canopy", size: "m", hang: true, box: [260, 176], fact: "It grows on tree trunks, not in soil. Its round shield leaves catch falling leaves and rain to feed it, and its long ones fork like a stag's antlers." }, (K) => {
    const cx = 130, n = K.n;
    let s = hanger(K, cx, [[cx - 22, 16], [cx + 20, 14]]);
    // the cork-bark slab: an uneven outline, deep wavy fissures, a lighter side
    const bark = K.sm([[cx - 30, 18], [cx - 8, 11], [cx + 24, 14], [cx + 36, 34], [cx + 31, 68], [cx + 38, 96], [cx + 29, 124], [cx + 4, 132], [cx - 26, 127], [cx - 37, 100], [cx - 31, 70], [cx - 38, 44]]);
    const fis = [-24, -12, 0, 12, 24].map((o, i) => `M${n(cx + o)},${18 + (i % 2) * 4} C${n(cx + o + 5)},50 ${n(cx + o - 5)},84 ${n(cx + o + 3)},134`).join(" ");
    s += K.F(bark, "#8a6a4a") + K.clip(bark, K.F(K.sm([[cx - 40, 10], [cx - 14, 8], [cx - 20, 40], [cx - 12, 80], [cx - 22, 140], [cx - 44, 140]]), "#a3825e", .8) + K.L(fis, "#5e4430", K.mini ? 2 : 1.8, .9) + (K.mini ? "" : K.L(fis, "#b8946a", .8, .6).replace("<path", `<path transform="translate(1.6,0)"`))
      + (K.mini ? "" : K.L([-18, -6, 6, 18].map((o, i) => `M${n(cx + o)},${30 + i * 9} l3,7 M${n(cx + o + 2)},${80 + i * 7} l-3,8`).join(" "), "#c49c6c", 1.1, .8))) + K.outline(bark, K.FW * .9);
    // a shield frond: a broad plate, its top edge in big uneven wavy lobes, a few branching veins rising from a spread base
    const shield = (x, y, rx, ry, c, l, v, amp) => { const pts = []; for (let i = 0; i < 26; i++) { const t = Math.PI * 2 * i / 26, up = Math.sin(t) < -.1, w = 1 + (up ? amp * Math.sin(i * 1.7) * Math.sin(i * 1.7) : 0); pts.push([x + Math.cos(t) * rx * w, y + Math.sin(t) * ry * w]); }
      const d = K.sm(pts); let vv = ""; [-.5, -.15, .2, .55].forEach((k, i) => { const bx = x + k * rx, tx = x + k * rx * 1.3; vv += `M${n(bx)},${n(y + ry * .7)} C${n(bx + 3)},${n(y)} ${n(tx - 3)},${n(y - ry * .4)} ${n(tx)},${n(y - ry * .85)} `;
        if (!K.mini) vv += `M${n(bx + 1)},${n(y + ry * .1)} l${i % 2 ? 8 : -8},-9 M${n(tx - 1)},${n(y - ry * .45)} l${i % 2 ? -7 : 7},-7 `; });
      return K.F(d, c) + K.clip(d, K.F(`M${x - rx * 2},${y - ry * 2} H${x - rx * .1} V${y + ry * 2} H${x - rx * 2}Z`, l) + K.L(vv, v, K.mini ? 1.2 : .9, .8)) + K.outline(d, K.FW * .85); };
    s += shield(cx - 2, 68, 50, 40, "#c9a56e", "#dcc08c", "#a8844e", .28);
    // an antler: tapered straps, each child starting just inside its parent's end, all under one outline, felted
    const bend = (a, b) => { const m = K.lerp(a, b, .5), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, sg = dx > 0 ? -1 : 1; return [m[0] - dy / l * l * .12 * sg, m[1] + dx / l * l * .12 * sg]; };
    const antler = (segs, c) => { const parts = segs.map(([a, b, w0, w1]) => [K.taperD([a, bend(a, b), b], w0 * (K.mini ? 1.12 : 1), w1 * .8 * (K.mini ? 1.12 : 1)), c[0]]);
      let o = K.unite(parts, K.FW * .5); o += K.L(segs.map(([a, b]) => `M${K.pt(K.lerp(a, b, .05))} L${K.pt(K.lerp(a, b, .88))}`).join(" "), c[2], K.mini ? 1.3 : 1, .8);
      if (!K.mini) o += K.L(segs.map(([a, b, w0]) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), o2 = w0 * .22; return `M${n(a[0] + dy / l * o2)},${n(a[1] - dx / l * o2)} L${n(K.lerp(a, b, .7)[0] + dy / l * o2 * .7)},${n(K.lerp(a, b, .7)[1] - dx / l * o2 * .7)}`; }).join(" "), c[1], 2.4, .8);
      return o; };
    const SA = ["#5b8a5a", "#82b07a", "#3a6442"], SB = ["#4c7a4e", "#6e9e68", "#30573a"], SC = ["#55845a", "#78a872", "#355f3e"];
    // [start, end, w0, w1]: out from the bark, then arching over and hanging down, forking twice
    const L = (sd, dy = 0) => { const X = (x) => cx + sd * x, Y = (y) => y + dy;
      return [[[X(8), Y(98)], [X(56), Y(108)], 28, 21], [[X(52), Y(106)], [X(88), Y(100)], 18, 13], [[X(52), Y(108)], [X(80), Y(134)], 18, 13],
        [[X(85), Y(100)], [X(122), Y(104)], 12, 5], [[X(85), Y(101)], [X(110), Y(128)], 12, 5], [[X(78), Y(132)], [X(98), Y(160)], 12, 5], [[X(78), Y(133)], [X(68), Y(166)], 12, 5]]; };
    s += antler(L(-1), SB) + antler(L(1, 2).map(([a, b, w0, w1]) => [a, [b[0], b[1] - 2], w0, w1]), SA);
    // one hanging straight down the middle, in front
    s += antler([[[cx + 2, 104], [cx + 4, 136], 22, 16], [[cx + 3, 134], [cx - 10, 168], 13, 5], [[cx + 4, 134], [cx + 20, 166], 13, 5]], SC);
    s += shield(cx, 106, 26, 16, "#7fa456", "#9cc06c", "#5a8040", .08);
    return s;
  });
  // ---------------------------------------------------------------- tree fern
  // Dicksonia: a tall shaggy trunk of old frond bases and brown fibre, a crown of huge arching fronds, fiddleheads
  // unrolling in the middle. Growing straight from the forest floor.
  add("treefern", { name: "Tree fern", zone: "under", size: "l", box: [243, 261], fact: "A fern as tall as a tree. Its trunk is a thick coat of roots, and some tree ferns are hundreds of years old. Dinosaurs walked past ferns like this." }, (K) => {
    // (redrawn 2026-12-30, batch 8) planted in the forest floor, not on a stone island, and taller so it fills its box:
    // a shaggy fibrous trunk that swells at the foot into a mat of dark roots, with a skirt of old brown fronds
    // hanging under the crown; a wide umbrella of long lacy fronds, the upper ones rising and the lower ones arching
    // down at the tips; five fiddleheads in the crown furred with ginger hairs, as Dicksonia's are; and on the moss at
    // its foot, two baby ferns sprouting from its spores
    const cx = 121, top = 92, bot = 252, Gd = PL.bed(K, cx, 259, 112, 13, { litter: [[16, 254, -20], [224, 255, 200, "#b99a5a"], [196, 251, 160, "#8a6a3a"]] });
    const FL = ["#7cb060", "#a2cf82", "#548846"], FB = ["#679c50", "#8ac070", "#4a7a3c"];
    const fr = (a, L, droop, back, ls, w) => K.frond2(arc([cx + Math.cos(rad(a)) * 5, top + 2], a, L, droop, 8), { w, n: Math.round(L / 6.2), depth: .54, lean: .62, ow: K.FW * .62,
      col: back ? FB[0] : FL[0], light: back ? FB[1] : FL[1], vein: back ? FB[2] : FL[2], lightSide: ls });
    let s = Gd.back;
    // the back fronds (a shade darker), rising behind the crown
    [[-150, 104, 40, 1, 12], [-30, 104, 40, -1, 12], [-124, 100, 28, 1, 12], [-56, 100, 28, -1, 12], [-100, 86, 16, 1, 11.5], [-80, 86, 16, -1, 11.5]].forEach(([a, L, d, ls, w]) => { s += fr(a, L, d, 1, ls, w); });
    // the trunk: rough fibrous tufts down both edges, long wavy fibres inside, flaring at the foot into a root mat
    const A = [], B = []; for (let i = 0; i <= 18; i++) { const t = i / 18, y = bot + 4 - (bot + 4 - top - 4) * t, w = 13 + 4 * (1 - t) + 14 * Math.pow(Math.max(0, .16 - t) / .16, 2), j = i % 2 ? 2.6 : 0, k = (i + 1) % 2 ? 2.2 : 0; A.push([cx - w - j, y]); B.push([cx + w + k, y - 3]); }
    const tr = K.sm(A.concat(B.reverse()));
    let fib = ""; [-12, -7, -2, 3, 8, 12].forEach((x, i) => { let d = `M${cx + x * (1.3)},${bot}`; for (let y = bot; y > top + 8; y -= 14) { const xx = cx + x; d += ` Q${xx + (i % 2 ? 2.6 : -2.6)},${y - 7} ${xx},${y - 14}`; } fib += d + " "; });
    // old frond stubs: short dark stumps poking out of the fibre, pointing up and out (big only)
    let stubs = ""; if (!K.mini) [[-9, 200, -1], [8, 176, 1], [-6, 150, -1], [9, 128, 1], [-1, 214, 1], [2, 162, -1]].forEach(([dx, y, sd]) => { stubs += K.F(`M${cx + dx - 2.6},${y + 3} L${cx + dx + sd * 4},${y - 4} L${cx + dx + 2.6},${y + 3.4}Z`, "#4a2f20", .9); });
    s += K.F(tr, "#6e4c34") + K.clip(tr, K.F(`M${cx + 3},${top} H${cx + 40} V${bot + 10} H${cx + 3}Z`, "#5c3e2a", .7) + K.L(fib, "#4a2f20", K.mini ? 1.5 : 1.1, .85) + stubs
      + K.F(`M${cx - 40},${bot - 18} Q${cx},${bot - 30} ${cx + 40},${bot - 18} V${bot + 8} H${cx - 40}Z`, "#4f3424", .55)) + K.outline(tr, K.OW * .78);
    // roots: a few dark roots spreading from the foot into the moss
    s += [[-1, 30, 6], [1, 34, 5], [-1, 18, 8], [1, 20, 7]].map(([sd, l, dy]) => K.stem([[cx + sd * 14, bot - 6], [cx + sd * (14 + l * .5), bot - 2 + dy * .2], [cx + sd * (14 + l), bot + 1]], 3.4, 1.6, "#4f3424", { ow: K.FW * .55 })).join("");
    // the skirt: old fronds, dry and brown, hanging down round the top of the trunk
    [[100, 58, -14], [80, 54, 14], [112, 48, -22], [68, 48, 22], [92, 44, -6]].forEach(([a, L, d], i) => { s += K.frond2(arc([cx + (a > 90 ? -6 : 6), top + 6], a, L, d, 6), { w: 7, n: Math.round(L / 6.4), depth: .5, lean: .6, ow: K.FW * .6, col: i % 2 ? "#9a7650" : "#8a6644", light: "#b08a5e", vein: "#6a4a30", lightSide: 1 }); });
    // the baby ferns on the moss at its foot: little fans of three small fronds each
    const baby = (x, k) => [[-130, 1], [-90, -1], [-52, -1]].map(([a, ls]) => K.frond2(arc([x, 254], a, 20 * k, a < -90 ? 18 : -18, 4), { w: 4.2 * k, n: 5, depth: .5, lean: .6, ow: K.FW * .55, col: FL[0], light: FL[1], vein: FL[2], lightSide: ls })).join("");
    s += baby(40, 1) + baby(202, .86);
    // the front fronds: the low ones arching out and down at the tips, the upper ones rising
    [[-176, 112, 70, -1, 13], [-4, 112, 70, 1, 13], [-156, 114, 50, -1, 13.4], [-24, 114, 50, 1, 13.4], [-132, 108, 34, -1, 13], [-48, 108, 34, 1, 13], [-110, 94, 18, -1, 12], [-70, 94, 18, 1, 12]].forEach(([a, L, d, ls, w]) => { s += fr(a, L, d, 0, ls, w); });
    // fiddleheads: young fronds unrolling, furred with ginger hairs
    const FH = "#b39a5a", fh = (b, t, r, dir) => K.fiddlehead(b, t, r, FH, { dir, groove: "#7f6a3a", light: "#cdb878" })
      + (K.mini ? "" : K.L(`M${t[0] - r},${t[1] - r * .3} l-1.8,-1.4 M${t[0] + r * .6},${t[1] - r * 1.1} l1.2,-2 M${t[0] - r * .2},${t[1] - r * 1.4} l-.4,-2.2`, "#a0603a", .9, .9));
    s += fh([cx - 5, top + 2], [cx - 22, top - 26], 9, -1) + fh([cx + 5, top + 2], [cx + 22, top - 22], 8, 1) + fh([cx, top + 2], [cx + 3, top - 40], 7.4, 1)
      + fh([cx - 3, top + 2], [cx - 10, top - 14], 5.6, -1) + fh([cx + 3, top + 2], [cx + 12, top - 10], 5, 1);
    return s + Gd.front(26, 4, cx);
  });

  // ---------------------------------------------------------------- moss and liverwort
  // (redrawn 2026-12-30, batch 5) A grey stone on the forest floor, wrapped in moss: a lumpy cushion of THREE soft
  // domes, each textured with tiny star-shaped leaf tips, a fringe of feathery fern-moss spilling down its side, and
  // spore stalks (thin red setae) standing up from it, each carrying a nodding capsule with a little pointed cap.
  // On the ground in front lies a liverwort: a flat, glossy, lighter green ribbon that FORKS as it grows, with tiny
  // splash cups full of green "eggs" (gemmae, which raindrops splash away to make new plants) and two little
  // umbrellas on stalks, their tops cut into fingers like a tiny palm tree.
  add("moss", { name: "Moss and liverwort", zone: "floor", size: "s", box: [184, 112], fact: "Mosses and liverworts were among the very first plants on land. They have no roots or flowers, and drink through their leaves like a sponge." }, (K) => {
    const by = 108, n = K.n, Gd = PL.bed(K, 92, by, 90, 9, { litter: [[16, 103, -20], [170, 104, 200, "#b99a5a"]] });
    let s = Gd.back;
    // the stone
    const rock = `M24,${by - 4} C20,${by - 22} 34,${by - 40} 58,${by - 46} C78,${by - 52} 104,${by - 54} 128,${by - 48} C150,${by - 42} 166,${by - 26} 164,${by - 4}Z`;
    s += K.F(rock, "#a9a194") + K.clip(rock, K.F(`M128,20 C160,30 176,70 170,${by} H124Z`, "#8f877b", .8) + (K.mini ? "" : K.speckle(26, 164, by - 50, by, 6, "#bcb4a6", .7, .8))) + K.outline(rock, K.OW * .8);
    const MO = ["#6f9a48", "#8db45e", "#4f7a35"], MB = ["#5f8a3e", "#7aa452", "#44692e"];
    // the spore stalks (behind the cushion's front): thin red setae, each with a nodding capsule
    let st = "", caps = "";
    [[46, 66, 24, 3], [64, 56, 28, -3], [84, 50, 34, 3], [102, 48, 30, -2], [120, 52, 30, 3], [140, 60, 24, -3]].forEach(([x, b, h, lean], i) => { if (K.mini && i % 2) return; const e = [x + lean, b - h];
      st += `M${x},${n(b)} Q${n(x + lean * .2)},${n(b - h * .6)} ${K.pt(e)} `;
      const sd = lean >= 0 ? 1 : -1, cap = K.leafShape([[e[0] - sd * .4, e[1] - .6], [e[0] + sd * 3.4, e[1] + .4], [e[0] + sd * 7.6, e[1] + 3.6]], K.mini ? 4 : 3.3, { shape: "ovate" });
      caps += K.F(cap.d, "#b8823e") + K.clip(cap.d, K.F(`M${n(e[0] - 6)},${n(e[1] + 1.2)} H${n(e[0] + 10)} V${n(e[1] + 8)} H${n(e[0] - 6)}Z`, "#9a6a32", .7)) + K.outline(cap.d, K.FW * .6); });
    s += K.L(st, K.INK, K.mini ? 2.6 : 1.9, 1) + K.L(st, "#b5623f", K.mini ? 1.3 : .9, 1) + caps;
    // the cushion: three soft domes over the stone, each with its own light top and a field of tiny star-shaped tips
    const dome = (cx, cy, rx, ry, c) => { const pts = []; for (let i = 0; i <= 24; i++) { const t = Math.PI * i / 24, k = 1 + (i % 2 ? .035 : 0); pts.push([cx - Math.cos(t) * rx * k, cy - Math.sin(t) * ry * k]); }
      pts.push([cx + rx * .9, cy + ry * .22], [cx, cy + ry * .3], [cx - rx * .9, cy + ry * .22]);
      const d = K.sm(pts); let tips = "";
      if (!K.mini) for (let x = cx - rx; x < cx + rx; x += 3.8) for (let y = cy - ry; y < cy + ry * .3; y += 3.8) { const j = ((Math.round(x * 13 + y * 7)) % 3) - 1; tips += `M${n(x + j)},${n(y)} l-1.1,-1.5 M${n(x + j)},${n(y)} l1.1,-1.5 M${n(x + j)},${n(y)} l0,1.4 `; }
      return K.F(d, c[0]) + K.clip(d, K.F(K.sm(pts.slice(0, 25).map(([x, y]) => [x - rx * .06, y + ry * .4]).concat([[cx + rx * 1.05, cy - ry * 1.1], [cx - rx * 1.05, cy - ry * 1.1]])), c[1], .9) + (tips ? K.L(tips, c[2], .6, .55) : "")) + K.outline(d, K.FW * .8); };
    s += dome(124, by - 30, 34, 20, MB) + dome(62, by - 30, 36, 22, MB) + dome(94, by - 36, 38, 26, MO);
    // feathery fern-moss spilling down the stone's right side
    s += K.frond2([[150, by - 34], [160, by - 26], [164, by - 16], [162, by - 8]], { w: 3.6, n: 8, depth: .5, col: MO[0], light: MO[1], vein: MO[2], ow: K.FW * .5 })
      + K.frond2([[142, by - 30], [146, by - 20], [144, by - 10]], { w: 3, n: 6, depth: .5, col: MB[0], light: MB[1], vein: MB[2], ow: K.FW * .5 });
    // the liverwort on the ground in front: one flat ribbon forking twice, under one outline
    const LV = ["#9cc86a", "#b8dc8c", "#6a9440"], thal = (b, ang, L, W) => { const a = rad(ang), d = [Math.cos(a), Math.sin(a)], nm = [-d[1], d[0]], P = (v, x) => [b[0] + d[0] * v * L + nm[0] * x * W, b[1] + d[1] * v * L * .5 + nm[1] * x * W * .5];
      return K.sm([P(0, .5), P(.4, .9), P(.78, 1.08), P(1, .7), P(1.04, .14), P(.94, 0), P(1.04, -.14), P(1, -.7), P(.78, -1.08), P(.4, -.9), P(0, -.5)]); };
    const TH = [[[44, by - 6], 196, 30, 8], [[44, by - 6], 160, 26, 7.4], [[48, by - 6], -14, 30, 8], [[74, by - 4], 10, 20, 6.6]];
    s += K.unite(TH.map(([b, a, L, W]) => [thal(b, a, L, W * (K.mini ? 1.15 : 1)), LV[0], K.mini ? "" : K.speckle(b[0] - 34, b[0] + 34, b[1] - 10, b[1] + 6, 3.2, LV[1], .5, .9)]), K.FW * .5);
    s += TH.map(([b, a, L]) => K.L(`M${K.pt(b)} L${n(b[0] + Math.cos(rad(a)) * L * .86)},${n(b[1] + Math.sin(rad(a)) * L * .43)}`, LV[2], K.mini ? 1.3 : 1, .8)).join("");
    // two splash cups (one big, one small, never a pair of eyes) with their green eggs inside
    const cupL = (x, y, r) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * .62)}" fill="#5f8a3a" stroke="${K.INK}" stroke-width="${n(K.FW * .55)}"/><path d="M${n(x - r)},${n(y)} Q${n(x)},${n(y + r * 1.1)} ${n(x + r)},${n(y)}" fill="#a8cf7c" stroke="${K.INK}" stroke-width="${n(K.FW * .5)}"/>`
      + (K.mini ? "" : K.C(x - r * .35, y - .6, r * .2, "#a8cf7c") + K.C(x + r * .3, y - .5, r * .2, "#a8cf7c") + K.C(x, y - 1.2, r * .2, "#a8cf7c"));
    s += cupL(28, by - 7, 4.4) + cupL(90, by - 5, 3);
    // two little umbrellas on stalks: a domed top cut into drooping fingers
    const umb = (x, y, h, r) => { const t = [x, y - h]; let o = K.stem([[x, y], [x + .6, y - h * .5], t], 1.5, 1.2, "#8aa860", { ow: K.FW * .5 });
      const pts = []; const nf = 7; for (let i = 0; i <= nf * 2; i++) { const a = Math.PI + Math.PI * i / (nf * 2), rr = i % 2 ? r : r * .62; pts.push([t[0] + Math.cos(a) * rr, t[1] + Math.sin(a) * rr * .5 + (i % 2 ? r * .55 : r * .1)]); }
      const d = K.sm(pts.concat([[t[0] + r * .5, t[1] - r * .3], [t[0], t[1] - r * .55], [t[0] - r * .5, t[1] - r * .3]]));
      return o + K.F(d, "#8fbc5e") + K.clip(d, K.F(`M${n(x - r * 2)},${n(t[1] - r)} H${n(x + r * .1)} V${n(t[1] + r)} H${n(x - r * 2)}Z`, "#a8cf7c", .9)) + K.outline(d, K.FW * .6); };
    s += umb(60, by - 8, 18, 7 * (K.mini ? 1.2 : 1)) + umb(16, by - 8, 13, 5.4 * (K.mini ? 1.2 : 1));
    return s;
  });

  // ---------------------------------------------------------------- peace lily
  // Spathiphyllum: dark glossy lance leaves on long stalks, and on taller stalks the "flowers": a cream hood (the
  // spathe, greening at its tip) round a pale bumpy spike (the spadix). An indigo pot.
  add("peacelily", { name: "Peace lily", zone: "floor", size: "m", box: [196, 214], fact: "Its white 'flower' is really a leaf wrapped round a spike of tiny flowers. When it's thirsty it droops, then perks right up after a drink." }, (K) => {
    // (redrawn 2026-12-30, batch 4) out of its pot and into the rainforest floor where it grows wild: a full, arching
    // fountain of dark glossy lance leaves (each on a long stalk, the back ones a shade darker), and above them four
    // "flowers" at different heights: the cream hood (spathe) round a pale bumpy spike (spadix), one young one still
    // green, one older one turning green at its tip
    const Gd = PL.bed(K, 98, 212, 90, 12, { litter: [[18, 207, -20], [176, 208, 200, "#b99a5a"], [150, 205, 160, "#8a6a3a"]] }), by = 204, D = G.deep, B = G.fernBack;
    const lf = (x0, a, L, droop, W, ls, c = D) => { const r = arc([98 + x0, by], a, L, droop, 6), j = Math.round(r.length * .42);
      return K.stem(r.slice(0, j + 1), 3.2, 2.5, "#5e8a5a") + K.leaf(r.slice(j), W, c[0], { shape: "lance", light: c[1], lightSide: ls, vein: c[2], veins: 6 }); };
    let s = Gd.back;
    // the flower stalks (behind the near leaves)
    const fl = [[-8, [64, 40], -100, "#f1e6cc", "#f8f0dc"], [2, [104, 22], -86, "#f1e6cc", "#f8f0dc"], [8, [146, 54], -70, "#f1e6cc", "#f8f0dc"], [-2, [80, 86], -96, "#d3dfae", "#e2ebc0"]];
    fl.forEach(([x0, t]) => { s += K.stem([[98 + x0, by], [98 + x0 + (t[0] - 98 - x0) * .2, (by + t[1]) / 2], t], 2.8, 2.1, "#6e9a5e"); });
    // the back leaves, darker
    [[-6, -122, 120, 38, 14, 1, B], [6, -58, 120, 38, 14, -1, B], [-2, -104, 120, 24, 13, -1, B], [2, -76, 120, 24, 13, 1, B]].forEach((q) => { s += lf(...q); });
    // a spathe: the hood standing up from the stalk tip, its tip greening, the spadix in front of its lower half
    const spathe = (b, ang, L, W, col, light) => { const r0 = rad(ang), dd = [Math.cos(r0), Math.sin(r0)], rib = [b, [b[0] + dd[0] * L * .5, b[1] + dd[1] * L * .5], [b[0] + dd[0] * L, b[1] + dd[1] * L]];
      const S = K.leaf(rib, W, col, { shape: "ovate", light, lightSide: -1, vein: "#d3c6a0", veins: 3, tex: false, rib: "#d6c9a4",
        inside: (Q) => { const t = Q.R.at(.8); return K.F(`M${K.n(t.p[0] - 30)},${K.n(t.p[1] + dd[1] * -2)} L${K.n(t.p[0] + 30)},${K.n(t.p[1] + dd[1] * -2)} L${K.n(b[0] + dd[0] * L * 1.3)},${K.n(b[1] + dd[1] * L * 1.3)}Z`, "#cbd89e", .9); } });
      const sp = K.taperD([[b[0] + dd[0] * L * .08, b[1] + dd[1] * L * .08], [b[0] + dd[0] * L * .3, b[1] + dd[1] * L * .3], [b[0] + dd[0] * L * .5, b[1] + dd[1] * L * .5]], 6.6, 4.8);
      return S + K.F(sp, "#eadfa8") + K.clip(sp, K.speckle(b[0] - 20, b[0] + 20, b[1] - L, b[1] + 4, 2.4, "#cfc07a", .55, .9)) + K.outline(sp, K.FW * .7); };
    fl.forEach(([, t, a, col, light], i) => { s += spathe(t, a, i === 3 ? 30 : 42, i === 3 ? 9 : 12, col, light); });
    // the near leaves: a full fountain, arching out to both sides and over the ground
    [[-10, -152, 96, 56, 14, 1, D], [10, -28, 96, 56, 14, -1, D], [-6, -134, 106, 46, 14.5, -1, D], [6, -46, 106, 46, 14.5, 1, D],
      [-2, -112, 104, 30, 13.5, 1, D], [2, -68, 104, 30, 13.5, -1, D], [0, -92, 96, 10, 13, 1, D]].forEach((q) => { s += lf(...q); });
    return s + Gd.front(24, 6, 98);
  });

  // ---------------------------------------------------------------- calathea
  // Calathea / prayer plant: oval leaves held up on slim stalks, painted with a dark feathered pattern along the
  // midrib over a lighter band, dark at the edge; two leaves turned to show their plum undersides. A stone pot.
  add("calathea", { name: "Calathea (prayer plant)", zone: "under", size: "m", box: [196, 206], fact: "Every evening it folds its leaves up like hands at prayer, and opens them again at sunrise. You can almost hear it rustle." }, (K) => {
    // (redrawn 2026-12-30, batch 6: out of the pot into the forest floor, a fuller clump: each leaf on a slim stalk with
    // the little swollen joint (the pulvinus) it folds with, painted with dark feathers over a pale band; three leaves
    // turned to show their plum undersides, and one young leaf already folded up for the night)
    const Gd = PL.bed(K, 98, 204, 84, 11, { litter: [[22, 199, -18, "#a88a4e"], [172, 200, 196, "#9a8a50"]] }), by = 196;
    const feather = (S) => { let o = ""; const n = K.mini ? 4 : 7;
      // the light band, then the dark feathers along the midrib
      const band = K.leafShape(S.R.P.filter((_, i) => i % 8 === 0).concat([S.tip]), 1, { shape: (u) => S.hwA(u) * .78, N: 20 });
      o += K.F(band.d, "#a8c98c");
      for (let i = 0; i < n; i++) { const u = .12 + .76 * (i + .5) / n; for (const sd of [1, -1]) { const a = S.R.at(u), b = S.R.at(Math.min(.97, u + .07)), hw = sd > 0 ? S.hwA(u) : S.hwB(u);
          const e = [b.p[0] + b.nm[0] * sd * hw * (.5 + (i % 2) * .12), b.p[1] + b.nm[1] * sd * hw * (.5 + (i % 2) * .12)];
          o += K.F(K.sm([a.p, [a.p[0] + a.nm[0] * sd * hw * .2 - a.T[0] * 2.4, a.p[1] + a.nm[1] * sd * hw * .2 - a.T[1] * 2.4], e, [a.p[0] + a.nm[0] * sd * hw * .2 + a.T[0] * 2.6, a.p[1] + a.nm[1] * sd * hw * .2 + a.T[1] * 2.6]]), "#3f6b43"); } }
      // the dark rim just inside the edge
      if (!K.mini) o += K.edgeBand(S, "#2f5638", null, { edgeHi: "#2f5638", edgeK: .9, ew: 1.4 });
      return o; };
    const CL = ["#3d6a45", "#4c7b52", "#2f5638"];
    const lf = (x0, end, a, L, W, ls, under) => { const st = [[98 + x0, by], [98 + x0 + (end[0] - 98 - x0) * .25, by - (by - end[1]) * .55], end];
      const rib = [end, [end[0] + Math.cos(rad(a)) * L * .5, end[1] + Math.sin(rad(a)) * L * .5], [end[0] + Math.cos(rad(a)) * L, end[1] + Math.sin(rad(a)) * L]];
      // the stalk, then its joint: a short swollen collar just below the leaf
      const j0 = K.lerp(st[1], end, .82);
      return K.stem(st, 3, 2.5, under ? "#8a5070" : "#6f8f58") + K.stem([j0, end], 3.6, 3.2, under ? "#9a6080" : "#86a666", { ow: K.FW * .6 })
        + (under ? K.leaf(rib, W, "#7d3f5c", { shape: "elliptic", light: "#94506f", lightSide: ls, vein: "#5e2c45", veins: 6, tex: false })
        : K.leaf(rib, W, CL[0], { shape: "elliptic", light: CL[1], lightSide: ls, vein: CL[2], veins: 0, tex: false, edgeHi: "#6f9a6c", inside: feather })); };
    // the folded leaf: two halves pressed together, standing up, the plum underside showing on one side
    const folded = (x0, end, L) => { const st = [[98 + x0, by], [98 + x0 + (end[0] - 98 - x0) * .3, by - (by - end[1]) * .5], end], tip = [end[0] + 4, end[1] - L];
      const S = K.leafShape([end, [end[0] + 3, end[1] - L * .5], tip], 6, { shape: "lance" });
      return K.stem(st, 2.4, 2, "#6f8f58") + K.F(S.d, "#7d3f5c") + K.clip(S.d, K.F(K.halfD(S, 1), "#3d6a45") + K.L(K.midribD(S), "#2f5638", K.mini ? 1.4 : 1.1, .9)) + K.outline(S.d, K.FW * .85); };
    let s = Gd.back;
    s += lf(-4, [68, 74], -118, 52, 17, 1, true) + lf(4, [130, 78], -62, 52, 17, -1, true);
    s += lf(-2, [86, 58], -100, 60, 19, 1) + lf(2, [114, 62], -76, 58, 18.5, -1);
    s += lf(-6, [54, 108], -150, 52, 17, 1) + lf(6, [144, 110], -30, 52, 17, -1);
    s += lf(-8, [52, 150], -170, 44, 15, 1, true) + lf(8, [146, 150], -12, 41, 15, -1);
    s += lf(-3, [80, 128], -128, 46, 15.5, 1) + lf(3, [118, 126], -54, 46, 15.5, -1);
    s += folded(1, [99, 102], 52);
    return s + Gd.front(24, 5, 98);
  });

  // ---------------------------------------------------------------- begonia rex
  // Begonia rex: lopsided heart-shaped leaves (one half bigger than the other), painted plum at the heart, a band of
  // silver, a dark edge, on red, softly hairy stalks. A shallow terracotta bowl.
  add("begonia", { name: "Begonia rex", zone: "under", size: "s", box: [196, 150], fact: "No two leaves are painted quite alike: silver, plum, green and rose. One half of each leaf is always bigger than the other." }, (K) => {
    // (redrawn 2026-12-30, batch 4: it read like a pair of wings in the room) a low, crowded clump on the forest floor,
    // the way it grows in the wild: a creeping rhizome sends up seven lopsided ear-shaped leaves at all heights and
    // angles, each a little different (one silver-washed, one deep plum, the rest green with silver splashes), never a
    // mirrored pair; red hairy stalks; and a small spray of pale pink flowers held up above the leaves
    const Gd = PL.bed(K, 98, 148, 92, 12, { litter: [[16, 143, -20], [178, 144, 200, "#b99a5a"], [150, 141, 160, "#8a6a3a"]] }), by = 140;
    const V = {
      green: { col: "#3f5c45", light: "#4e6c52", splash: "#c4d2be" },
      silver: { col: "#7f9488", light: "#93a89a", splash: "#d3dccd" },
      plum: { col: "#5a3448", light: "#6c4258", splash: "#b9a0b0" },
    };
    const paint = (v) => (Pf, hw) => { let o = "";
      [[.2, .5, 1], [.38, .55, -1], [.5, .48, 1], [.62, .5, -1], [.72, .42, 1], [.3, .5, 1], [.56, .52, -1]].forEach(([u, k, sd], i) => { if (K.mini && i > 4) return;
        const c = Pf(u, sd * hw(u) * k), a = Pf(u - .07, sd * hw(u) * (k - .14)), b = Pf(u + .08, sd * hw(u) * (k + .1)), m1 = Pf(u, sd * hw(u) * (k + .2)), m2 = Pf(u + .02, sd * hw(u) * (k - .2));
        o += K.F(K.sm([a, m1, b, m2]), V[v].splash); if (!K.mini) o += K.C(c[0], c[1], .9, "#e2e8da"); });
      o += K.L(K.sm([.08, .3, .5, .7, .88].map((u) => Pf(u, hw(u) * .93)).concat([Pf(1, 0)], [.88, .7, .5, .3, .08].map((u) => Pf(u, -hw(u) * .93))), false), v === "plum" ? "#8a4a62" : "#6e3a50", K.mini ? 3 : 2.6, .9);
      const o0 = Pf(.1, 0); let sp = ""; for (let i = 0; i <= 18; i++) { const t = i / 18, a = t * Math.PI * 3.2, r = (K.mini ? 6 : 5) * t; sp += (i ? " L" : "M") + K.n(o0[0] + Math.cos(a) * r) + "," + K.n(o0[1] + Math.sin(a) * r); }
      return o + K.L(sp, "#5a2a40", K.mini ? 1.6 : 1.2, .95); };
    const rexT = [[.06, 0], [-.1, .24], [-.18, .56], [-.1, .86], [.1, 1], [.34, .92], [.56, .7], [.74, .46], [.88, .22], [1, 0]];
    const lf = (x0, end, a, L, W, ls, v) => { const b = [98 + x0, by], st = [b, [b[0] + (end[0] - b[0]) * .35, by - (by - end[1]) * .75], end];
      let hairs = ""; if (!K.mini) { const R = K.along(st, 20); for (let i = 2; i < 19; i += 3) { const q = R.at(i / 20); hairs += `M${K.pt(q.p)} l${K.n(q.nm[0] * 3)},${K.n(q.nm[1] * 3)} M${K.pt(q.p)} l${K.n(-q.nm[0] * 3)},${K.n(-q.nm[1] * 3)} `; } }
      return (hairs ? K.L(hairs, "#c76456", .7, .9) : "") + K.stem(st, 3, 2.6, "#b2453f", { band: "#cf6a5c" })
        + blade(K, end, a, L, W, rexT, { col: V[v].col, light: V[v].light, vein: "#5a2a40", vc: "#5a2a40", veins: 4, wr: ls > 0 ? 1.25 : .62, wl: ls > 0 ? .62 : 1.25, lightSide: ls, inside: paint(v), edge: false, rib: "#5a2a40" }); };
    let s = Gd.back;
    // the flower spray, behind: a red stalk up to a loose head of small pink four-tepalled flowers
    const fx = 168, fy = 24;
    s += K.stem([[108, by], [150, 90], [fx, fy + 8]], 2.2, 1.6, "#b2453f", { band: "#cf6a5c" });
    const fls = K.mini ? [[-9, 3, 8.4], [6, -3, 9], [12, 11, 7.6]] : [[-12, 4, 7.6], [0, -5, 8.4], [12, 0, 7.8], [-5, 12, 6.8], [15, 13, 6.4], [5, 19, 5.6]];
    fls.forEach(([dx, dy, r], i) => { const c = [fx + dx, fy + dy];
      s += K.L(`M${fx},${fy + 8} L${K.pt(c)}`, "#b2453f", (K.mini ? 1.4 : 1) * K.m, 1);
      [[-90, 1], [90, 1], [0, .62], [180, .62]].forEach(([a, k]) => { s += K.petal(c, a + i * 17, r * k, r * .7 * k, "#efb3bb", { shape: "round", band: "#f6d2d4", bandK: .55, edge: false, ow: K.FW * .55 }); });
      s += K.C(c[0], c[1], r * .24, "#f0c84a"); });
    // back leaves (tallest), then the sides at different heights, then the front ones lying out over the ground
    s += lf(-4, [76, 70], -116, 54, 26, -1, "green") + lf(8, [120, 60], -76, 48, 23, 1, "silver");
    s += lf(-10, [48, 104], -160, 46, 23, -1, "plum") + lf(12, [148, 90], -24, 48, 24, 1, "green");
    s += lf(2, [102, 92], -94, 44, 22, 1, "green");
    s += lf(-8, [66, 118], 172, 40, 20, -1, "silver") + lf(10, [136, 118], 14, 36, 18, 1, "plum");
    return s + Gd.front(26, 5, 98);
  });

  // ---------------------------------------------------------------- anthurium
  // Anthurium: deep green heart leaves hanging tip-down from their stalks, and the bloom: a glossy red heart (the
  // spathe, held flat and puckered with veins) with a short yellow spike (the spadix) standing up from its middle.
    add("anthurium", { name: "Anthurium", zone: "under", size: "m", box: [190, 214], fact: "Its shiny red heart looks like plastic, but it is a real leaf. The little yellow spike holds hundreds of tiny flowers." }, (K) => {
    // (redrawn 2026-12-30, batch 7) out of its pot and onto the forest floor: a short stem wrapped in papery brown
    // scales, thick pale aerial roots arching from it into the leaf litter, deep green heart leaves hanging tip-down
    // from long stalks (each with its little knee where the stalk meets the leaf), and the blooms held up above: red
    // hearts (the spathes) puckered with veins, each with its cream-yellow spike (the spadix), and one young bloom still
    // rolled up on its stalk
    const X = 95, Gd = PL.bed(K, X, 212, 88, 12, { litter: [[18, 207, -20], [170, 208, 200, "#8a6a3a"], [138, 203, 150, "#b08a4e"]] }), by = 190, D = G.deep;
    const kneed = (b, end) => { const m = [b[0] + (end[0] - b[0]) * .3, by - (by - end[1]) * .7]; return K.stem([b, m, end], 2.8, 2.2, "#5e8a5a") + K.C(end[0], end[1], K.mini ? 2.6 : 2.2, "#7aa66a"); };
    const leafAt = (x0, end, a, L, W, ls, back) => kneed([X + x0, by], end)
      + blade(K, end, a, L, W, TPL.heart, { col: back ? "#36684a" : D[0], light: back ? "#4c845c" : D[1], vein: D[2], veins: 5, lightSide: ls });
    const bloom = (x0, end, a, L, W) => { const r = rad(a), d = [Math.cos(r), Math.sin(r)];
      let o = K.stem([[X + x0, by], [X + x0 + (end[0] - X - x0) * .2, (by + end[1]) / 2], end], 2.4, 2, "#6f9a5e");
      o += blade(K, end, a, L, W, TPL.heart, { col: "#cc4038", light: "#dd5e50", vein: "#9e2f2c", vc: "#9e2f2c", veins: 6, slant: .1, lightSide: -1, rib: "#a8332f" });
      // the spadix: from the heart's join, standing up and curving a little out, cream-yellow with fine dots
      const sp = K.tubeD([[end[0] + d[0] * 2, end[1] + d[1] * 2], [end[0] + d[0] * 6 + 1, end[1] - 10], [end[0] + d[0] * 11 + 4, end[1] - 21]], 5.6, 3.8);
      return o + K.F(sp, "#eec65a") + K.clip(sp, K.F(K.tubeD([[end[0] + d[0] * 2 - 1.6, end[1] + d[1] * 2], [end[0] + d[0] * 6 - .6, end[1] - 10], [end[0] + d[0] * 11 + 2.4, end[1] - 21]], 2.6, 1.8), "#f4d98a")
        + K.speckle(end[0] - 12, end[0] + 22, end[1] - 26, end[1] + 4, 2.2, "#c9a03c", .5, .9)) + K.outline(sp, K.FW * .7); };
    let s = Gd.back;
    // the back leaves (a shade deeper), then the blooms held up on long stalks, and the young one still rolled
    s += leafAt(-4, [72, 84], 138, 48, 22, 1, 1) + leafAt(4, [122, 80], 44, 48, 21, -1, 1) + leafAt(0, [96, 68], 94, 42, 18, 1, 1);
    s += bloom(-2, [60, 44], 112, 32, 21) + bloom(4, [136, 54], 68, 30, 19);
    s += K.stem([[X + 1, by], [100, 120], [104, 38]], 2.2, 1.8, "#6f9a5e");
    const yb = K.leafShape([[104, 40], [106, 28], [104, 14]], 4.6, { shape: "lance" });
    s += K.F(yb.d, "#b84a3e") + K.clip(yb.d, K.F(K.halfD(yb, 1), "#8aa060") + K.L(K.midribD(yb), "#7a3a30", K.mini ? 1.3 : 1, .9)) + K.outline(yb.d, K.FW * .8);
    // the side leaves, then the front ones hanging over the litter
    s += leafAt(-6, [62, 108], 154, 42, 21, 1) + leafAt(6, [130, 104], 26, 42, 21, -1);
    s += leafAt(-2, [80, 120], 112, 48, 21, 1) + leafAt(2, [114, 126], 68, 46, 20, -1);
    s += leafAt(-8, [52, 156], 168, 32, 15, 1) + leafAt(8, [140, 156], 12, 31, 14, -1);
    // two thick pale aerial roots arching from the stem's foot into the litter
    s += K.stem([[90, by + 4], [80, by + 8], [74, 207]], 3, 2.4, "#c2ab84", { band: "#d6c4a0", ow: K.FW * .7 }) + K.stem([[100, by + 6], [110, by + 10], [116, 207]], 3, 2.4, "#c2ab84", { band: "#d6c4a0", ow: K.FW * .7 });
    return s + Gd.front(34, 6, X);
  });

  // ---------------------------------------------------------------- alocasia
  // Alocasia (elephant ear, 'Polly' type): huge arrow-shaped leaves, dark green with bold pale veins and a wavy
  // scalloped edge, held out on long stalks from a stout stem; a young leaf still rolled. On the forest floor.
  add("alocasia", { name: "Alocasia (elephant ear)", zone: "under", size: "l", box: [300, 260], fact: "Its leaves are shaped like an elephant's ears, and in the jungle some grow as big as a door. Rain runs off the tips in little streams." }, (K) => {
    // (redrawn 2026-12-30, batch 8) out of its pot and planted in the jungle floor, and fuller: six big arrowhead
    // leaves with scalloped edges where each bold cream vein meets the rim, held up and out on long pale stalks (the
    // back pair a shade darker), from a stout ringed stem at the foot; a new leaf still rolled tight like a cigar, a
    // pup coming up beside the mother, and its little hooded cream flower (a spathe round a spike) low by the stem.
    // The whole plant now fits inside its own box.
    const cx = 150, by = 250, Gd = PL.bed(K, cx, 258, 136, 13, { litter: [[22, 253, -20], [276, 254, 200, "#b99a5a"], [246, 250, 160, "#8a6a3a"]] });
    const C = ["#2f5a42", "#3d6c50", "#dccfa0"], CB = ["#284f3a", "#335f46", "#cdbf8e"];
    // the 'Polly' blade: an arrowhead whose rim dips in a little scallop between the vein ends
    const ARW = [[.05, 0], [-.16, .16], [-.36, .4], [-.34, .58], [-.16, .64], [.02, .66], [.11, .58], [.2, .64], [.29, .54], [.38, .58], [.47, .47], [.56, .5], [.64, .38], [.72, .4], [.79, .26], [.86, .26], [.93, .12], [1, 0]];
    const lf = (end, a, L, W, ls, back, st) => { const c = back ? CB : C, sb = [cx + st, by - 6];
      return K.stem([sb, [sb[0] + (end[0] - sb[0]) * .22, sb[1] - (sb[1] - end[1]) * .6], end], 5.4, 3.6, back ? "#6f8a54" : "#7c9a5c", { band: back ? "#8aa46c" : "#9cb87a" })
        + blade(K, end, a, L, W, ARW, { col: c[0], light: c[1], vein: c[2], vc: c[2], hi: back ? "#8aa47a" : "#9fb98c", veins: 5, slant: .08, lightSide: ls, rib: c[2], vw: K.mini ? 1.5 : 1.6, rw: 1.3, edgeCol: back ? "#93ad80" : "#a9c194" }); };
    let s = Gd.back;
    // the back pair, rising highest
    s += lf([126, 104], -114, 94, 42, 1, 1, -4) + lf([176, 100], -66, 94, 42, -1, 1, 4);
    // the rolled young leaf: a tight green cigar on its stalk, the furled edge spiralling up it
    const yl = K.tubeD([[cx + 2, by - 6], [cx + 4, by - 80], [cx + 1, by - 150], [cx - 3, by - 176]], 6.4, 3.4);
    s += K.F(yl, "#5d8a52") + K.clip(yl, K.L(`M${cx + 6},${by - 20} Q${cx + 2},${by - 90} ${cx - 2},${by - 170}`, "#7aa86a", 2, .9) + (K.mini ? "" : K.L(`M${cx - 3},${by - 120} Q${cx + 4},${by - 132} ${cx + 3},${by - 150} M${cx - 2},${by - 146} Q${cx + 3},${by - 156} ${cx},${by - 170}`, "#41703f", 1, .9))) + K.outline(yl, K.FW * .8);
    // the middle pair, held out wide
    s += lf([92, 136], -150, 88, 40, 1, 0, -6) + lf([210, 132], -30, 88, 40, -1, 0, 6);
    // the pup beside the mother: one small leaf on a short stalk
    s += K.stem([[244, by - 2], [246, by - 30], [242, by - 52]], 3.4, 2.6, "#7c9a5c", { band: "#9cb87a" }) + blade(K, [242, by - 52], -72, 40, 19, ARW, { col: C[0], light: C[1], vein: C[2], vc: C[2], veins: 3, slant: .08, lightSide: -1, rib: C[2], vw: 1.3, edgeCol: "#a9c194" });
    // the stout stem: ringed with old leaf scars, swelling into the ground
    const sd = K.sm([[cx - 16, by + 4], [cx - 13, by - 12], [cx - 9, by - 30], [cx + 9, by - 30], [cx + 13, by - 12], [cx + 16, by + 4]]);
    s += K.F(sd, "#8a8a5a") + K.clip(sd, K.F(`M${cx + 2},${by - 40} H${cx + 20} V${by + 8} H${cx + 2}Z`, "#76764c", .8) + K.L(`M${cx - 13},${by - 6} Q${cx},${by - 1} ${cx + 13},${by - 6} M${cx - 11},${by - 18} Q${cx},${by - 13} ${cx + 11},${by - 18}`, "#5f6040", K.mini ? 1.4 : 1, .85)) + K.outline(sd, K.FW * .85);
    // the flower: a cream-green hood (spathe) round a pale spike, on a short stalk by the stem
    const fb = [cx - 26, by - 14], ft = [cx - 34, by - 52];
    s += K.stem([[cx - 12, by - 4], fb, K.lerp(fb, ft, .3)], 2.6, 2.2, "#7c9a5c", { ow: K.FW * .6 });
    s += K.stem([K.lerp(fb, ft, .3), ft], 3.4, 2.4, "#efe2b0", { ow: K.FW * .6 }) + K.petal(K.lerp(fb, ft, .2), -104, 34, 8, "#c8cf92", { shape: "lance", band: "#dcdeaa", bandK: .7, bandW: .55, turn: .3 });
    // the low front pair, spreading out over the ground
    s += lf([96, 186], -174, 74, 34, 1, 0, -10) + lf([206, 184], -8, 74, 34, -1, 0, 10);
    return s + Gd.front(30, 6, cx);
  });

  // ---------------------------------------------------------------- caladium
  // Caladium: thin, papery heart-arrow leaves held up on stalks, painted in different varieties: a cream one with green
  // veins and edge, a green one with a red heart and speckles, one rosy red with a green rim. A celadon pot.
  add("caladium", { name: "Caladium", zone: "floor", size: "m", box: [214, 188], fact: "Its leaves are so thin that sunlight shines right through them, like a stained-glass window." }, (K) => {
    // (redrawn 2026-12-30, batch 4) out of its pot and onto the forest floor, and much fuller: eight thin, papery
    // arrowhead leaves on slim stalks springing from one tuber, held at every angle (the way they nod and turn to the
    // light), in three paintings: cream with a green rim and red veins, green with a crimson heart, and a rose-red one
    // with a green rim; the back leaves a shade darker
    const Gd = PL.bed(K, 107, 186, 98, 12, { litter: [[20, 181, -20], [192, 182, 200, "#b99a5a"], [164, 179, 160, "#8a6a3a"]] }), by = 178;
    const zone = (Pf, hw, k) => K.sm([Pf(-.06, 0)].concat([.08, .3, .5, .7, .86].map((v) => Pf(v, hw(v) * k)), [Pf(.95, 0)], [.86, .7, .5, .3, .08].map((v) => Pf(v, -hw(v) * k))));
    const V = {
      cream: { col: "#5f9a55", light: "#74ab66", vein: "#b04a40", vc: "#b04a40", rib: "#b04a40", inside: (Pf, hw) => K.F(zone(Pf, hw, .8), "#efe4c4") },
      red: { col: "#4f8a4c", light: "#63a060", vein: "#a8443e", vc: "#a8443e", rib: "#a8443e", inside: (Pf, hw) => K.F(K.sm([Pf(-.02, 0), Pf(.3, .2), Pf(.7, .12), Pf(.92, 0), Pf(.7, -.12), Pf(.3, -.2)]), "#b9483f") },
      rose: { col: "#5f9a55", light: "#74ab66", vein: "#8a2e38", vc: "#8a2e38", rib: "#8a2e38", inside: (Pf, hw) => K.F(zone(Pf, hw, .78), "#cf6a6a") + K.F(zone(Pf, hw, .5), "#d97a76") },
      back: { col: "#457a44", light: "#579056", vein: "#93403a", vc: "#93403a", rib: "#93403a", inside: (Pf, hw) => K.F(zone(Pf, hw, .76), "#ddd0ae") },
    };
    const lf = (x0, end, a, L, W, ls, v) => K.stem([[107 + x0, by], [107 + x0 + (end[0] - 107 - x0) * .3, by - (by - end[1]) * .62], end], 2.4, 2, v === "cream" || v === "back" ? "#8aa86a" : "#9a6a4e")
      + blade(K, end, a, L, W, TPL.arrow, Object.assign({ veins: 4, slant: .1, lightSide: ls, edgeCol: "#8cbf7a" }, V[v]));
    let s = Gd.back;
    // the back leaves
    s += lf(-4, [80, 66], -114, 50, 27, 1, "back") + lf(6, [140, 62], -64, 52, 28, -1, "back");
    // the tallest, in the middle, and the sides
    s += lf(0, [110, 52], -92, 54, 30, 1, "cream");
    s += lf(-8, [50, 104], -156, 52, 28, 1, "red") + lf(8, [168, 100], -24, 52, 28, -1, "rose");
    s += lf(-4, [82, 96], -128, 48, 26, -1, "rose") + lf(4, [134, 92], -50, 48, 26, 1, "red");
    // a front leaf nodding out over the ground
    s += lf(2, [116, 132], 30, 40, 22, -1, "cream") + lf(-2, [84, 136], 150, 38, 21, 1, "red");
    return s + Gd.front(22, 5, 107);
  });

  // ---------------------------------------------------------------- philodendron
  // Heartleaf philodendron: a vine of glossy heart-shaped leaves with pointed tips, climbing a moss pole, with two
  // runners spilling over the pot. An ochre pot.
  add("philodendron", { name: "Heartleaf philodendron", zone: "under", size: "m", box: [176, 290], fact: "A climber: in the rainforest it scrambles up tree trunks toward the light. Its leaves grow bigger the higher it climbs." }, (K) => {
    // (redrawn 2026-12-30, batch 4: no pot, no moss pole, and nothing hanging in the air) as in the rainforest: rooted
    // in the forest floor at the foot of an old mossy tree stump, the vine winds up the bark holding on with little
    // roots, its glossy pointed heart leaves growing BIGGER the higher it climbs (the fact), and two runners creep away
    // over the ground with small leaves lying on the litter
    const Gd = PL.bed(K, 88, 288, 84, 14, { litter: [[14, 283, -20], [166, 284, 200, "#b99a5a"], [140, 280, 160, "#8a6a3a"]] }), by = 280, C = ["#3f7a48", "#4d8a55", "#2f5c38"], CB = ["#356a3e", "#447a4a", "#28502f"];
    let s = Gd.back;
    // the stump: a broad trunk flaring at the foot, its top broken off in a jagged edge, bark grooves and moss patches
    const tr = K.sm([[60, by + 4], [66, by - 14], [72, 200], [72, 120], [74, 62], [72, 44], [80, 50], [86, 36], [94, 46], [100, 38], [104, 56], [104, 120], [104, 200], [110, by - 14], [116, by + 4]]);
    const bark = K.F("M90,20 H130 V300 H90Z", "#6f5236", .55) + K.L("M78,70 C80,120 76,170 79,250 M88,58 C90,110 87,180 89,262 M97,64 C95,120 99,190 96,258", "#5a4028", K.mini ? 1.6 : 1.1, .7)
      + K.F("M72,150 C78,140 88,146 92,156 C86,166 76,164 72,150Z", "#6f9a4e") + K.F("M96,96 C100,86 106,90 106,102 C100,108 96,104 96,96Z", "#6f9a4e") + K.F("M66,250 C74,236 90,240 96,252 C86,262 70,262 66,250Z", "#7d9a4c")
      + K.F("M74,48 L80,52 L86,40 L94,50 L100,42 L104,58 L104,64 L72,64Z", "#a07e58");
    s += K.F(tr, "#86684a") + K.clip(tr, bark) + K.outline(tr, K.FW * .9);
    // the rings on the broken top
    if (!K.mini) s += K.L("M80,54 Q88,50 98,54", "#6f5236", .9, .8);
    const ptd = [[.07, 0], [-.04, .22], [-.07, .52], [.02, .8], [.16, .95], [.34, .92], [.54, .74], [.74, .48], [.9, .2], [1, 0]];
    const leafAt = (p, a, L, W, ls, c = C) => blade(K, p, a, L, W, ptd, { col: c[0], light: c[1], vein: c[2], veins: 3, lightSide: ls, edgeCol: "#5e9a64" });
    // the climbing vine: winding up the stump from the ground, crossing from side to side
    const vine = []; for (let i = 0; i <= 11; i++) { const y = by - 2 - i * 20; vine.push([88 + Math.sin(i * 1.25) * 14, y]); }
    s += K.stem(vine, 3.4, 2.2, "#6f9a4e", { band: "#86b064" });
    // little clinging roots
    if (!K.mini) vine.forEach((p, i) => { if (i % 2) s += K.L(`M${K.pt(p)} l-3,4 M${K.pt(p)} l3,5`, "#7d6446", .9, .9); });
    // leaves along it: small near the ground, big near the top; the leaves on the far side of the stump a shade darker
    vine.forEach((p, i) => { if (i < 1) return; const sd = i % 2 ? 1 : -1, L = 18 + i * 2.4, end = [p[0] + sd * 8, p[1] - 3], back = Math.cos(i * 1.25) < -.3;
      s += K.stem([p, [p[0] + sd * 5, p[1] - 6], end], 2, 1.6, "#6f9a4e") + leafAt(end, sd > 0 ? 34 - (i % 3) * 12 : 146 + (i % 3) * 12, L, L * .58, -sd, back ? CB : C); });
    // the runners, lying along the ground either side of the stump
    const run = (pts, ls, n) => { let o = K.stem(pts, 2.6, 1.6, "#6f9a4e"); const R = K.along(pts, 20);
      for (let j = 1; j <= n; j++) { const q = R.at(j / (n + .4)); o += leafAt(q.p, (ls > 0 ? 180 : 0) + (j % 2 ? -34 : -62) * (ls > 0 ? -1 : 1), 20 - j * 1.4, 11 - j * .7, ls); } return o; };
    s += Gd.front(32, 7, 88);
    s += run([[70, by + 1], [50, by + 3], [32, by + 5], [14, by + 7]], 1, 3) + run([[106, by + 1], [126, by + 3], [146, by + 5], [164, by + 7]], -1, 3);
    return s;
  });

  // ---------------------------------------------------------------- golden pothos
  // Epipremnum aureum (redrawn 2026-12-30, batch 5): a hanging basket overflowing with it. Glossy pointed HEART leaves,
  // each splashed and streaked with gold along its veins (no two the same), spill over the rim in a full mound, and
  // long VINES trail far below, the leaves alternating left and right along them, each on its own short stalk, the
  // leaves getting smaller towards the growing tip. At each joint, a little brown AERIAL ROOT nub (what it climbs with).
  add("pothos", { name: "Golden pothos", zone: "canopy", size: "m", hang: true, box: [204, 292], fact: "Its vines can trail longer than a bus if you let them. Every leaf is splashed with gold, and no two splashes match." }, (K) => {
    const cx = 102, P = K.pot(cx, 70, 70, 40, "basket"), by = P.soilY, C = ["#4c8a4c", "#68a664", "#33663c"], CB = ["#3f7843", "#5a9458", "#2c5a36"], GOLD = "#e6d266";
    const ptd = [[.07, 0], [-.04, .22], [-.06, .5], [.02, .78], [.16, .93], [.34, .9], [.54, .72], [.74, .46], [.9, .2], [1, 0]];
    // gold streaks running out along the veins, and a patch; varied by a seed so no two leaves match
    const gold = (k) => (Pf, hw) => { const st = (v0, v1, sd, w) => `M${K.pt(Pf(v0, sd * hw(v0) * .1))} Q${K.pt(Pf((v0 + v1) / 2, sd * hw(v0) * w * .6))} ${K.pt(Pf(v1, sd * hw(v1) * w))}`;
      const L = [[.12, .4, 1, .8], [.3, .62, -1, .7], [.5, .8, 1, .6], [.2, .5, -1, .5], [.62, .86, -1, .5]].filter((_, i) => (i + k) % 3 !== 0);
      return K.L(L.map((q) => st(...q)).join(" "), GOLD, K.mini ? 3 : 2.2, .95) + (k % 2 ? K.F(K.sm([Pf(.18, -.05), Pf(.3, -hw(.3) * .5), Pf(.44, -hw(.44) * .3), Pf(.32, -.05)]), GOLD) : K.F(K.sm([Pf(.5, .05), Pf(.6, hw(.6) * .45), Pf(.72, hw(.72) * .2), Pf(.62, .05)]), GOLD)); };
    let seed = 0;
    const leaf = (p, a, L, ls, c = C) => blade(K, p, a, L, L * .58, ptd, { col: c[0], light: c[1], vein: c[2], veins: 3, lightSide: ls, inside: gold(seed++) });
    const nub = (p, a) => K.mini ? "" : K.stem([p, [p[0] + Math.cos(rad(a)) * 4, p[1] + Math.sin(rad(a)) * 4]], 1.6, 1.1, "#8a6448", { ow: K.FW * .45 });
    let s = hanger(K, cx, [[cx - 33, 70], [cx + 33, 70], [cx + 6, 68]]) + P.soil;
    // the mound of leaves over the rim: back ones darker
    [[-16, -150, 36, 1, CB], [16, -30, 36, -1, CB], [-6, -112, 38, 1, C], [8, -72, 38, -1, C], [-26, -176, 32, 1, C], [26, -4, 32, -1, C], [0, -92, 30, 1, CB]].forEach(([dx, a, L, ls, c]) => {
      const b = [cx + dx * .5, by], e = [cx + dx + Math.cos(rad(a)) * 9, by + Math.sin(rad(a)) * 9];
      s += K.stem([b, e], 2.2, 1.8, "#6f9a4e") + leaf(e, a, L, ls, c); });
    s += P.front;
    // a trailing vine: leaves alternating along it on short stalks, smaller towards the tip, a root nub at each joint
    const trail = (pts, nL, L0, c = C) => { let o = K.stem(pts, 2.6, 1.4, "#6f9a4e"); const R = K.along(pts, 40);
      const nn = K.mini ? Math.ceil(nL * .7) : nL;
      for (let j = 0; j < nn; j++) { const u = .1 + .86 * j / Math.max(1, nn - 1), q = R.at(u), sd = j % 2 ? 1 : -1, L = L0 * (1 - u * .42), st = [q.p[0] + Math.cos(rad(q.ang + sd * 64)) * 6, q.p[1] + Math.sin(rad(q.ang + sd * 64)) * 6];
        o += nub(q.p, q.ang - sd * 70) + K.stem([q.p, st], 1.7, 1.4, "#6f9a4e", { ow: K.FW * .5 }) + leaf(st, q.ang + sd * 64, L, -sd, c); }
      const e = R.at(1); return o + leaf(e.p, e.ang, L0 * .45, 1, ["#6aa25a", "#8cc078", "#46763e"]); };
    s += trail([[cx - 30, by + 2], [cx - 48, by + 24], [cx - 58, by + 90], [cx - 60, by + 160], [cx - 70, by + 206]], 7, 32, CB)
      + trail([[cx + 30, by + 2], [cx + 50, by + 26], [cx + 58, by + 80], [cx + 56, by + 130]], 5, 32)
      + trail([[cx + 8, by + 1], [cx + 14, by + 30], [cx + 20, by + 90], [cx + 18, by + 150], [cx + 26, by + 186]], 6, 30)
      + trail([[cx - 12, by + 1], [cx - 16, by + 30], [cx - 20, by + 70], [cx - 14, by + 110]], 3, 30);
    return s;
  });

  // ---------------------------------------------------------------- bromeliad
  // Guzmania: a rosette of glossy strap leaves arching from a cup in the middle, and rising from it a tall spike of
  // flame-red bracts flaring into a star, orange at the top, with tiny cream flowers peeping out. A terracotta pot.
  add("bromeliad", { name: "Bromeliad (guzmania)", zone: "canopy", size: "m", box: [210, 196], fact: "Its leaves make a little cup that holds rainwater. In the rainforest, tiny tree frogs raise their tadpoles in those cups." }, (K) => {
    // (redrawn 2026-12-30, batch 6: out of the pot; a guzmania lives up on branches, so it sits in a cushion of moss.
    // A wide rosette of glossy strap leaves arching and drooping from a central cup that holds rain, and rising from it
    // a short stalk sheathed in red bracts that opens into a flaring star of scarlet bracts, with the small cream-yellow
    // true flowers peeping from the middle)
    const Bd = PL.bed(K, 105, 194, 88, 12, Object.assign({ litter: [[30, 189, -12, "#a8925a"]] }, PL.bed.MOSS)), by = 183, cx = 105;
    const C = ["#4f8a55", "#74ab6c", "#36663f"], CB = G.deep;
    const strap = (a, L, droop, ls, W = 8, c = C) => K.leaf(arc([cx + Math.cos(rad(a)) * 4, by - 6], a, L, droop, 6), W, c[0], { shape: "lance", light: c[1], lightSide: ls, vein: c[2], veins: 0, parallel: 2, tex: false });
    let s = Bd.back;
    // the back leaves, a shade darker
    [[-136, 98, 46, 1], [-44, 98, 46, -1], [-118, 100, 30, -1], [-62, 100, 30, 1], [-102, 90, 18, 1], [-78, 90, 18, -1]].forEach(([a, L, d, ls]) => { s += strap(a, L, d, ls, 8, CB); });
    // the stalk, sheathed in overlapping red bracts that point up
    const top = 86;
    for (let i = 0; i < 5; i++) { const y = by - 14 - i * (by - 14 - top - 8) / 5, col = K.mix("#b8423a", "#d2402f", i / 5);
      s += K.petal([cx - 1.5, y], -100, 20, 4.6, col, { shape: "lance", band: "#d9604a", bandW: .5 }) + K.petal([cx + 1.5, y - 5], -80, 20, 4.6, col, { shape: "lance", band: "#d9604a", bandW: .5 }); }
    // the star: an outer ring of long spreading scarlet bracts, an inner ring more upright and orange, seen from a little above
    s += K.ring(cx, top, 12, 44, 7, "#d2382c", { tilt: .46, rot: -75, shape: "lance", band: "#e4604a", bandW: .5, bandK: .6 });
    s += K.ring(cx, top - 5, 9, 30, 6, "#e0542e", { tilt: .5, rot: -90, shape: "lance", band: "#ee7d4c", bandW: .5 });
    s += K.ring(cx, top - 9, 7, 18, 4.6, "#ea7a34", { tilt: .58, rot: -60, shape: "lance", band: "#f39c58", edge: false });
    // the true flowers: small cream tubes with yellow lips, peeping from the middle
    [[-6, -2], [0, -5], [6, -2], [-2.6, 1], [3, .6]].forEach(([dx, dy]) => { const b = [cx + dx, top - 11 + dy], e = [b[0] + dx * .4, b[1] - 7];
      s += K.stem([b, e], 2.6, 2.2, "#f1e2b0", { ow: K.FW * .55 }) + K.C(e[0], e[1], 1.5 * (K.mini ? 1.3 : 1), "#ecc64a", 1); });
    // the front leaves over the cup's rim, drooping low
    [[-172, 92, 24, 1], [-8, 92, 24, -1], [-154, 96, 40, 1], [-26, 96, 40, -1], [-132, 84, 40, -1], [-48, 84, 40, 1], [-112, 70, 26, 1], [-68, 70, 26, -1]].forEach(([a, L, d, ls]) => { s += strap(a, L, d, ls, 8.8); });
    // the central cup's rim: two short leaf bases curling round the stalk's foot
    s += K.leaf([[cx - 4, by - 2], [cx - 12, by - 12], [cx - 16, by - 22]], 7, C[0], { shape: "lance", light: C[1], lightSide: 1, vein: C[2], veins: 0, parallel: 1, tex: false })
      + K.leaf([[cx + 4, by - 2], [cx + 12, by - 12], [cx + 16, by - 22]], 7, C[0], { shape: "lance", light: C[1], lightSide: -1, vein: C[2], veins: 0, parallel: 1, tex: false });
    return s + Bd.front(30, 5, cx);
  });

  // ---------------------------------------------------------------- tillandsia
  // (redrawn 2026-12-30) Air plants need no soil: here three of them sit on a piece of silvery driftwood that hangs on
  // two wires from the hook. In the middle a big king air plant (Tillandsia xerographica): wide silver leaves that
  // taper and CURL outward and down into ringlets, dusted with tiny silver scales. On each side a little sky plant
  // (T. ionantha): a tight spiky tuft that blushes red in the middle when it blooms, with violet tube flowers and
  // yellow stamens poking out.
  add("tillandsia", { name: "Air plant (tillandsia)", zone: "canopy", size: "s", hang: true, box: [170, 150], fact: "It needs no soil at all. It sips water and food from the air through tiny silver scales on its leaves." }, (K) => {
    const cx = 85, base = [cx, 112];
    let s = hanger(K, cx, [[20, 118], [150, 114]]);
    const SL = ["#a8bca2", "#cddcc6", "#7a9274"], SLB = ["#93a88e", "#b6c8ae", "#6a8064"];
    // a curling leaf: a broad lance from the base that bends steadily, then rolls into a little ringlet at the tip
    const lf = (b, ang, L, curl, W, c, f = {}) => { const pts = [b]; let a = ang, p = b; for (let i = 0; i < 7; i++) { a += curl * (i < 4 ? .7 : 1.6) / 7; p = [p[0] + Math.cos(rad(a)) * L / 7, p[1] + Math.sin(rad(a)) * L / 7]; pts.push(p); }
      const S = K.leafShape(pts, W, { shape: "lance" }); let ins = K.F(K.halfD(S, f.ls || 1), c[1]);
      if (f.blush) ins += K.F(K.leafShape(pts.slice(0, 3), W * 1.3, { shape: "strap" }).d, f.blush, .85);
      if (!K.mini) ins += K.speckle(Math.min(...pts.map((q) => q[0])) - W, Math.max(...pts.map((q) => q[0])) + W, Math.min(...pts.map((q) => q[1])) - W, Math.max(...pts.map((q) => q[1])) + W, 3.4, "#e2ead8", .45, .8);
      return K.F(S.d, c[0]) + K.clip(S.d, ins + K.L(K.midribD(S, .85), c[2], K.mini ? 1.2 : .8, .7)) + K.outline(S.d, K.FW * .72); };
    // the driftwood: a knobbly silvery branch with its grain, a knot and a broken-off twig
    const dw = K.tubeD([[12, 122], [46, 114], [86, 122], [124, 114], [158, 108]], 15, 9);
    const wood = K.F(dw, "#b2a28a") + K.clip(dw, K.F("M0,124 H180 V140 H0Z", "#9c8c74", .8) + K.L("M20,118 C46,112 70,120 96,120 C120,119 136,112 154,108 M26,126 C60,122 92,128 130,120", "#8a7a62", K.mini ? 1.4 : 1, .85)) + K.outline(dw, K.FW * .9)
      + (K.mini ? "" : `<ellipse cx="112" cy="119" rx="3.4" ry="2.2" fill="none" stroke="#8a7a62" stroke-width="1"/>`) + K.stem([[38, 120], [30, 134], [28, 144]], 6, 3.4, "#b2a28a");
    // the big xerographica: back leaves (darker) behind the wood, then the wood, then the front leaves curling over it
    [[-140, 66, -80, 6.4], [-40, 66, 80, 6.4], [-112, 62, -70, 6], [-68, 62, 70, 6], [-90, 58, 40, 5.6]].forEach(([a, L, c, W], i) => { s += lf(base, a, L, c, W, SLB, { ls: i % 2 ? -1 : 1 }); });
    s += wood;
    [[-182, 58, -90, 6.8], [2, 58, 90, 6.8], [-160, 60, -84, 6.6], [-20, 60, 84, 6.6], [-130, 52, -70, 6.2], [-50, 52, 70, 6.2], [-100, 44, -50, 5.8], [-80, 44, 50, 5.8]].forEach(([a, L, c, W], i) => { s += lf(base, a, L, c, W, SL, { ls: Math.cos(rad(a)) < 0 ? 1 : -1 }); });
    // a sky plant: a tight upright tuft of narrow leaves, red at the heart, and two violet tube flowers
    const sky = (b, k, lean) => { let o = "";
      [-150, -30, -128, -52, -112, -68, -96, -84].forEach((a, i) => { o += lf(b, a + lean, 26 * k * (i > 5 ? 1.1 : 1), (a < -90 ? -1 : 1) * 30, 3.6 * k, i > 3 ? ["#b0c49e", "#ccdcbc", "#7a9270"] : ["#a3b894", "#c0d2b0", "#6f8866"], { blush: i > 1 ? "#cf5a5a" : null, ls: a < -90 ? 1 : -1 }); });
      [[-100, 1], [-80, -1]].forEach(([a, sd]) => { const e = go2(b, a + lean, 30 * k), m = go2(b, a + lean, 16 * k);
        o += K.stem([m, e], 2.8 * k, 3.6 * k, "#8a4fb0", { ow: K.FW * .6 }) + (K.mini ? "" : K.L(`M${K.pt(e)} l${K.n(sd * 1.6)},-3.6 M${K.pt(e)} l${K.n(-sd * .6)},-4`, "#e8c44a", 1, 1)); });
      return o; };
    const go2 = (p, a, l) => [p[0] + Math.cos(rad(a)) * l, p[1] + Math.sin(rad(a)) * l];
    s += sky([32, 116], .92, -6) + sky([140, 110], .84, 8);
    return s;
  });

  // ---------------------------------------------------------------- Spanish moss
  // Tillandsia usneoides (redrawn 2026-12-30): long silvery grey-green FESTOONS draped over a short branch, which hangs
  // on two wires. Silhouette first: each festoon is one soft tapering drape (a ribbon of tangled curly strands), its
  // edge crinkled into little curls; some swing in loops from one point of the branch to another with more drapes
  // hanging from the loop. A few loose strands beside. Back drapes a shade darker.
  add("spanishmoss", { name: "Spanish moss", zone: "canopy", size: "m", hang: true, box: [210, 190], fact: "Not a moss at all, but a cousin of the pineapple. It drapes over tree branches like a soft grey shawl and drinks from fog and rain." }, (K) => {
    let s = hanger(K, 105, [[48, 34], [162, 30]]);
    const FR = ["#a9b7a2", "#c6d0bd", "#7c8b76"], BK = ["#8f9e88", "#a9b6a2", "#6c7a66"];
    const hsh = (i) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); }, mix = PK.mix, off = (a, s, h) => [a.p[0] + a.nm[0] * s * h, a.p[1] + a.nm[1] * s * h];
    // a drape along pts, w wide at the top (w1 at the end), its edges crinkled into small curls
    const drape = (pts, w, w1, c, seed) => { const R = K.along(pts, 60), N = Math.max(16, Math.round(R.len / (K.mini ? 3.4 : 2.2))), A = [], B = [], fr = K.mini ? 4.6 : 3.2;
      for (let i = 0; i <= N; i++) { const u = i / N, a = R.at(u), hw = (w + (w1 - w) * Math.pow(u, .55)) / 2, ph = u * R.len / fr;
        A.push(off(a, 1, hw + Math.abs(Math.sin(ph + seed)) * (K.mini ? 1.8 : 1.6))); B.push(off(a, -1, hw + Math.abs(Math.sin(ph * 1.13 + seed * 2)) * (K.mini ? 1.8 : 1.6))); }
      const e = R.at(1), tip = [e.p[0] + e.T[0] * 2, e.p[1] + e.T[1] * 2], d = K.sm(A.concat([tip], B.reverse()));
      let inside = K.F("M" + R.P.map(K.pt).join(" L") + " L" + R.P.slice().reverse().map((q, i) => K.pt(off(R.at(1 - i / R.N), 1, w * 2))).join(" L") + "Z", c[1], .9);
      // tangled curly strands inside: little loops in the dark and light tones running down the drape
      if (!K.mini) { let dk = "", lt = ""; const n = Math.round(R.len / 5);
        for (let i = 1; i < n; i++) { const u = i / n, a = R.at(u), hw = (w + (w1 - w) * Math.pow(u, .55)) / 2, k = (hsh(i + seed * 7) - .5) * 1.4, q = off(a, 1, k * hw), r = 1.4 + hsh(i * 3 + seed) * .8;
          const arc1 = `M${K.n(q[0] - r)},${K.n(q[1])} q${K.n(r)},${K.n(r * 1.4)} ${K.n(r * 2)},0 q${K.n(-r * .4)},${K.n(-r)} ${K.n(-r)},${K.n(-r * .2)} `; if (i % 2) dk += arc1; else lt += arc1; }
        inside += K.L(dk, c[2], .8, .85) + K.L(lt, mix(c[1], "#fffdf8", .35), .8, .85); }
      return K.F(d, c[0]) + K.clip(d, inside) + K.outline(d, K.FW * (K.mini ? .6 : .5)); };
    const strand = (pts, c) => { const d = K.sm(pts, false); return K.L(d, K.INK, K.mini ? 2.6 : 1.9, 1) + K.L(d, c[0], K.mini ? 1.3 : .9, 1); };
    const hang = (x, y, L, sway, w, c, seed) => { const e = [x + sway * .4, y + L - 3]; return drape([[x, y], [x + sway * .5, y + L * .35], [x - sway * .3, y + L * .72], [x + sway * .4, y + L]], w, 1.4, c, seed); };
    const loop = (x0, x1, y, sag, w, c, seed) => drape([[x0, y], [x0 + (x1 - x0) * .22, y + sag * .8], [(x0 + x1) / 2, y + sag], [x1 - (x1 - x0) * .22, y + sag * .8], [x1, y - 2]], w, w * .8, c, seed);
    const br = K.tubeD([[30, 38], [70, 32], [110, 36], [160, 30], [182, 28]], 11, 7.4);
    // behind the branch: darker drapes
    s += hang(62, 36, 112, 8, 20, BK, 1) + hang(136, 33, 124, -8, 22, BK, 2) + hang(170, 30, 74, 6, 14, BK, 3) + hang(88, 38, 70, -5, 16, BK, 4);
    s += K.F(br, "#8a6446") + K.clip(br, K.F("M20,36 H200 V52 H20Z", "#76523a", .8) + K.L("M38,35 q10,-2 18,0 M64,32 l6,1 M96,35 q12,-3 24,0 M132,32 q10,-2 18,-2 M156,30 l6,-1", "#5e3e28", K.mini ? 1.4 : 1.1, .9) + (K.mini ? "" : `<ellipse cx="88" cy="34" rx="3" ry="1.8" fill="none" stroke="#5e3e28" stroke-width="1"/>`)) + K.outline(br, K.FW * .9);
    s += K.stem([[70, 32], [78, 20], [84, 16]], 4, 3, "#8a6446");
    // the moss draped over the top of the branch, so it hangs FROM it
    [[34, 32, 18], [92, 31, 22], [148, 27, 22]].forEach(([x, y, w], i) => { s += drape([[x, y + 3], [x + w * .5, y - 1], [x + w, y + 4]], 6, 5, FR, 9 + i); });
    // in front: drapes of different lengths and two loops with drapes hanging from them, plus a few loose strands
    s += loop(42, 96, 42, 26, 8, FR, 5) + loop(104, 150, 40, 34, 8, FR, 6);
    s += hang(69, 66, 74, -6, 12, FR, 7) + hang(127, 72, 80, 7, 13, FR, 8);
    [[40, 40, 128, 6, 18], [100, 40, 138, -7, 22], [156, 36, 110, 6, 18], [180, 32, 60, -4, 12]].forEach(([x, y, L, sw, w], i) => { s += hang(x, y, L, sw, w, FR, 11 + i); });
    if (!K.mini) s += strand([[112, 40], [116, 70], [110, 100], [114, 120]], FR) + strand([[30, 40], [26, 62], [30, 84]], FR);
    return s;
  });

  // ---------------------------------------------------------------- string of pearls
  // Senecio rowleyanus: a hanging terracotta pot spilling long strings of round green beads (each with its little
  // window line), and a few tiny cream brush flowers. Hung on three wires.
    add("pearls", { name: "String of pearls", zone: "canopy", size: "m", hang: true, box: [168, 262], fact: "Each little pearl is a leaf full of water, with a tiny see-through window that lets the sunlight in." }, (K) => {
    // (redrawn 2026-12-30, batch 7) in a moss-lined wire basket on three wires (a hanging plant keeps its basket): a
    // mat of strings curling over the moss, and long strings spilling over the rim and hanging in a curtain of round
    // green beads, each bead with its little point and the dark see-through window down its side; the strings swing a
    // little and curl at their ends. Three small brush flowers, cream with plum stamens, stand up out of the mat.
    const cx = 84, top = 66, Wb = 31, Hb = 30, n = K.n;
    let s = hanger(K, cx, [[cx - Wb + 2, top], [cx + Wb - 2, top], [cx + 4, top - 2]]);
    const bead = (x, y, rr, ang) => { const a = rad(ang), tip = [x + Math.cos(a) * rr * 1.5, y + Math.sin(a) * rr * 1.5], b1 = [x + Math.cos(a + 1.2) * rr, y + Math.sin(a + 1.2) * rr], b2 = [x + Math.cos(a - 1.2) * rr, y + Math.sin(a - 1.2) * rr];
      return `<path d="M${K.pt(b1)} L${K.pt(tip)} L${K.pt(b2)}Z" fill="#7fae56" stroke="${K.INK}" stroke-width="${n(K.FW * .5)}" stroke-linejoin="round"/>`
        + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="#7fae56" stroke="${K.INK}" stroke-width="${n(K.FW * .6)}"/>`
        + K.L(`M${n(x - rr * .55)},${n(y - rr * .05)} q${n(rr * .5)},${n(-rr * .55)} ${n(rr * 1.05)},${n(-.1)}`, "#a8cf7e", K.mini ? 1.3 : 1, .95)
        + (K.mini ? "" : K.L(`M${n(x - rr * .2)},${n(y + rr * .35)} q${n(rr * .4)},${n(rr * .15)} ${n(rr * .7)},${n(-rr * .05)}`, "#3f6a2e", .8, .9)); };
    const str = (pts) => { const R = K.along(pts, 60); let o = K.L(R.d, "#6f8f4a", K.mini ? 1.6 : 1.1, 1); const nb = Math.round(R.len / (K.mini ? 8.5 : 6.2));
      for (let i = 1; i <= nb; i++) { const q = R.at(i / nb), side = i % 2 ? 1 : -1; o += bead(q.p[0] + q.nm[0] * side * 1.8, q.p[1] + q.nm[1] * side * 1.8, (K.mini ? 3.5 : 2.9) * (1 - .25 * (i === nb)), q.ang + side * 70); } return o; };
    // the mat on top of the moss (behind the rim)
    s += str([[cx - 20, top - 1], [cx - 10, top - 9], [cx + 2, top - 6]]) + str([[cx + 4, top - 2], [cx + 14, top - 10], [cx + 26, top - 4]]) + (K.mini ? "" : str([[cx - 6, top - 3], [cx + 2, top - 13], [cx + 12, top - 8]]));
    // the brush flowers
    const flower = (x, y) => { let o = K.stem([[x, top - 4], [x + 1, (top + y) / 2], [x + 2, y]], 1.4, 1.1, "#7f9a52"); let th = "", tp = "";
      for (let i = 0; i < 12; i++) { const a = rad(i * 30 + (i % 2) * 8), e = [x + 2 + Math.cos(a) * 4.4, y + Math.sin(a) * 4.4]; th += `M${n(x + 2)},${n(y)} L${K.pt(e)} `; tp += K.C(e[0], e[1], K.mini ? 1.1 : .8, "#a8506a"); }
      return o + K.L(th, K.INK, K.mini ? 2.6 : 2, 1) + K.L(th, "#efe2c0", K.mini ? 1.3 : 1, 1) + tp + K.C(x + 2, y, 1.9, "#d9c48a"); };
    s += flower(cx - 12, top - 30) + flower(cx + 8, top - 24) + (K.mini ? "" : flower(cx + 22, top - 18));
    // the basket: coir fibre in a round wire frame, a lip of moss along the rim
    const bowl = `M${n(cx - Wb)},${n(top)} C${n(cx - Wb)},${n(top + Hb * .8)} ${n(cx - Wb * .45)},${n(top + Hb)} ${n(cx)},${n(top + Hb)} C${n(cx + Wb * .45)},${n(top + Hb)} ${n(cx + Wb)},${n(top + Hb * .8)} ${n(cx + Wb)},${n(top)}Z`;
    let fib = K.F(`M${n(cx + Wb * .3)},${n(top)} H${n(cx + Wb + 2)} V${n(top + Hb + 2)} H${n(cx + Wb * .3)}Z`, "#86603c", .6);
    if (!K.mini) for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) { const x = cx - Wb + 4 + c * 7 + (r % 2) * 3.5, y = top + 4 + r * 4.6; fib += K.L(`M${n(x)},${n(y)} l${n(4)},${n(1.4 * ((c + r) % 2 ? 1 : -1))}`, (c + r) % 3 ? "#b48c5a" : "#7d5a36", .8, .8); }
    const wires = `M${n(cx - Wb * .55)},${n(top)} Q${n(cx - Wb * .5)},${n(top + Hb * .9)} ${n(cx)},${n(top + Hb)} M${n(cx + Wb * .55)},${n(top)} Q${n(cx + Wb * .5)},${n(top + Hb * .9)} ${n(cx)},${n(top + Hb)} M${n(cx)},${n(top + 2)} V${n(top + Hb)} M${n(cx - Wb * .95)},${n(top + Hb * .45)} Q${n(cx)},${n(top + Hb * .62)} ${n(cx + Wb * .95)},${n(top + Hb * .45)}`;
    s += K.F(bowl, "#9a7448") + K.clip(bowl, fib + K.L(wires, "#5e4c3c", K.mini ? 1.8 : 1.3, 1)) + K.outline(bowl, K.OW * .75);
    const rim = K.sm([[cx - Wb - 2, top + 2], [cx - Wb + 2, top - 3], [cx - 18, top - 2], [cx - 8, top - 4], [cx + 6, top - 2], [cx + 18, top - 4], [cx + Wb - 2, top - 3], [cx + Wb + 2, top + 2], [cx + 14, top + 4.4], [cx - 14, top + 4.4]]);
    s += K.F(rim, "#7d9a4c") + K.clip(rim, K.mini ? "" : K.speckle(cx - Wb, cx + Wb, top - 5, top + 5, 3.6, "#a9c270", .8, .9)) + K.outline(rim, K.FW * .7);
    // the long strings over the rim, each swinging a little and curling at its end
    const hangS = (x0, dx, L, sw) => { const p = [[x0, top + 1], [x0 + dx * .6, top + 8], [x0 + dx, top + 22]]; for (let k = 1; k <= 4; k++) p.push([x0 + dx + Math.sin(k * 1.3 + sw) * 5, top + 22 + L * k / 4]);
      const e = p[p.length - 1]; p.push([e[0] + 4 * Math.sign(dx || 1), e[1] + 5], [e[0] + 7 * Math.sign(dx || 1), e[1] + 1]); return str(p); };
    [[cx - 28, -12, 146, 0], [cx - 18, -6, 110, 1.4], [cx - 6, -2, 158, 2.2], [cx + 6, 2, 130, 3.1], [cx + 18, 7, 152, .6], [cx + 28, 13, 112, 2.6], [cx - 24, -10, 70, 4], [cx + 24, 10, 64, 5]]
      .filter((_, i) => !K.mini || i < 6).forEach(([x, dx, L, sw]) => { s += hangS(x, dx, L, sw); });
    return s;
  });

  // ---------------------------------------------------------------- sensitive plant
  // Mimosa pudica: a low, sprawling bush of fern-like leaves (each leaf four slender pinnae of tiny paired leaflets),
  // some leaves folded shut where they were touched, and fluffy pink pom-pom flowers of fine threads.
  add("mimosa", { name: "Sensitive plant (mimosa)", zone: "floor", size: "s", box: [204, 170], fact: "Touch a leaf and it folds shut in a second, then slowly opens again. Scientists think it does it to look less tasty." }, (K) => {
    // (redrawn 2026-12-30, batch 8) out of the cream pot and onto the forest floor, the way it grows wild along paths:
    // a fuller, sprawling bush of reddish prickly stems, a dozen feathery leaves (each stalk splitting into four
    // pinnae of small paired leaflets, gaps between the pairs), three of them folded shut and drooping where they
    // were touched, round fluffy pink pom-poms on their own stalks, a bud, and a little bunch of its bristly seed pods
    const Gd = PL.bed(K, 102, 168, 96, 12, { litter: [[16, 163, -20], [188, 164, 200, "#b99a5a"], [160, 161, 160, "#8a6a3a"]] }), by = 160;
    const C = ["#7cab58", "#9fc97a", "#557f3a"], CB = ["#6a9a4c", "#86b466", "#4a7234"], RS = "#a05a4a";
    // a pinna: a thin rib with separate small oval leaflets in pairs, clear gaps between the pairs
    const pinna = (pts, folded, c) => { const R = K.along(pts, 40), np = K.mini ? 4 : 7, parts = [];
      for (let i = 0; i < np; i++) { const u = .16 + .8 * i / (np - 1), a = R.at(u), l = (folded ? 4.8 : 7.6) * (1 - u * .25) * (K.mini ? 1.3 : 1), w = l * (folded ? .24 : .28), an = rad(folded ? 12 : 64);
        for (const sd of [1, -1]) { const dir = [a.T[0] * Math.cos(an) + a.nm[0] * sd * Math.sin(an), a.T[1] * Math.cos(an) + a.nm[1] * sd * Math.sin(an)], e = [a.p[0] + dir[0] * l, a.p[1] + dir[1] * l];
          parts.push([K.leafShape([a.p, K.lerp(a.p, e, .5), e], w, { shape: "ovate" }).d, sd > 0 ? c[1] : c[0]]); } }
      return K.L(K.sm(pts, false), RS, K.mini ? 1.6 : 1.2, 1) + K.unite(parts, K.FW * .45); };
    // a leaf: a stalk from b, then four pinnae fanned at its end (folded: the stalk drops and the pinnae close together)
    const leafAt = (b, a, L, folded, back) => { const aa = folded ? a + (Math.cos(rad(a)) > 0 ? 50 : -50) : a, e = [b[0] + Math.cos(rad(aa)) * L, b[1] + Math.sin(rad(aa)) * L];
      let o = K.stem([b, e], 1.5, 1.1, RS); const fan = (folded ? [-6, 6] : [-44, -15, 15, 44]).map((x) => aa + x);
      fan.forEach((fa) => { o += pinna(arc(e, fa, folded ? 24 : 31, folded ? 6 : 12, 5), folded, back ? CB : C); }); return o; };
    // prickles: small backward hooks along the stems (big only)
    const prick = (pts) => { if (K.mini) return ""; const R = K.along(pts, 30); let d = ""; for (let i = 1; i < 7; i++) { const q = R.at(i / 7.4), sd = i % 2 ? 1 : -1, b = [q.p[0] + q.nm[0] * sd * 1.2, q.p[1] + q.nm[1] * sd * 1.2];
        d += `M${K.pt(b)} l${K.n(q.nm[0] * sd * 2.4 - q.T[0] * 1.4)},${K.n(q.nm[1] * sd * 2.4 - q.T[1] * 1.4)} `; } return K.L(d, "#c08070", .9, 1); };
    // the stems: a crown that sprawls out both ways and up
    const ST = [[[100, by], [88, by - 24], [70, by - 46], [52, by - 60]], [[104, by], [118, by - 22], [140, by - 42], [156, by - 56]], [[101, by], [98, by - 40], [92, by - 74], [84, by - 100]],
      [[103, by], [110, by - 42], [118, by - 70], [126, by - 90]], [[100, by], [82, by - 8], [62, by - 14], [44, by - 16]], [[104, by], [124, by - 6], [146, by - 12], [162, by - 12]]];
    let s = Gd.back;
    // the back leaves (a shade darker), behind the stems
    s += leafAt([84, by - 86], -128, 12, 0, 1) + leafAt([122, by - 80], -52, 12, 0, 1) + leafAt([60, by - 46], -112, 14, 0, 1) + leafAt([150, by - 40], -70, 14, 0, 1);
    ST.forEach((p, i) => { s += K.stem(p, i < 4 ? 2.2 : 1.7, 1.2, RS) + prick(p); });
    // the seed pods: a little bunch of flat segmented pods with bristly edges, low on the right
    const podB = [150, by - 14];
    if (!K.mini) s += K.stem([[144, by - 11], podB], 1.1, 1, RS);
    [-60, -30, 0].forEach((da, i) => { const a = -60 + da, e = [podB[0] + Math.cos(rad(a)) * 13, podB[1] + Math.sin(rad(a)) * 13], S = K.leafShape([podB, K.lerp(podB, e, .5), e], 2.6 * (K.mini ? 1.2 : 1), { shape: "oblong" });
      s += K.F(S.d, i === 1 ? "#a8a060" : "#9a9256") + (K.mini ? "" : K.clip(S.d, K.L([.3, .52, .74].map((u) => { const q = S.R.at(u); return `M${K.pt([q.p[0] + q.nm[0] * 3, q.p[1] + q.nm[1] * 3])} L${K.pt([q.p[0] - q.nm[0] * 3, q.p[1] - q.nm[1] * 3])}`; }).join(" "), "#7a7440", .8, .9))) + K.outline(S.d, K.FW * .55)
        + (K.mini ? "" : K.L([.2, .4, .6, .8].map((u) => { const q = S.R.at(u); return [1, -1].map((sd) => `M${K.pt([q.p[0] + q.nm[0] * sd * 2.6, q.p[1] + q.nm[1] * sd * 2.6])} l${K.n(q.nm[0] * sd * 1.6)},${K.n(q.nm[1] * sd * 1.6)}`).join(" "); }).join(" "), "#c9b87a", .7, 1)); });
    // the front leaves: open ones out along every stem, three folded shut and drooping
    s += leafAt([52, by - 60], -146, 12, 0) + leafAt([70, by - 46], -100, 12, 0) + leafAt([156, by - 56], -34, 12, 0) + leafAt([140, by - 42], -84, 10, 0)
      + leafAt([84, by - 100], -100, 10, 0) + leafAt([126, by - 90], -76, 10, 0) + leafAt([44, by - 16], -160, 8, 0) + leafAt([162, by - 12], -20, 8, 0)
      + leafAt([92, by - 74], -160, 12, 1) + leafAt([118, by - 70], -20, 12, 1) + leafAt([54, by - 12], -120, 10, 1);
    // round fluffy pom-poms: a soft pink core, many fine threads with pale tips
    const pom = (x, y, r) => { let o = "", tips = ""; const n = K.mini ? 16 : 32; for (let i = 0; i < n; i++) { const a = rad(360 * i / n + (i % 2) * 6), rr = r * (i % 3 ? 1 : .84);
        o += `M${K.n(x + Math.cos(a) * r * .3)},${K.n(y + Math.sin(a) * r * .3)} L${K.n(x + Math.cos(a) * rr)},${K.n(y + Math.sin(a) * rr)} `; tips += K.C(x + Math.cos(a) * rr, y + Math.sin(a) * rr, K.mini ? 1.5 : 1.1, "#f4d2e6"); }
      return K.L(o, K.INK, K.mini ? 2.6 : 2, 1) + K.L(o, "#d690c8", K.mini ? 1.4 : 1, 1) + tips + `<circle cx="${x}" cy="${y}" r="${K.n(r * .42)}" fill="#c97cba" stroke="${K.INK}" stroke-width="${K.n(K.FW * .5)}"/>`; };
    const pk = K.mini ? 1.2 : 1;
    s += K.stem([[92, by - 74], [96, by - 96], [102, by - 118]], 1.3, 1.1, RS) + pom(102, by - 124, 13 * pk);
    s += K.stem([[70, by - 46], [60, by - 70], [56, by - 84]], 1.3, 1.1, RS) + pom(55, by - 89, 12 * pk);
    s += K.stem([[140, by - 42], [146, by - 64], [146, by - 76]], 1.3, 1.1, RS) + pom(146, by - 81, 12 * pk);
    s += K.stem([[118, by - 70], [130, by - 96]], 1.1, 1, RS) + `<circle cx="131" cy="${by - 99}" r="${K.n(4.2 * pk)}" fill="#d690c8" stroke="${K.INK}" stroke-width="${K.n(K.FW * .6)}"/>` + (K.mini ? "" : K.speckle(127, 135, by - 103, by - 95, 2.2, "#f4d2e6", .6, 1));
    return s + Gd.front(18, 4, 102);
  });

})();
