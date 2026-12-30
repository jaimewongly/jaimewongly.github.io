/* Trench Lights deep-sea friends, group 1: sharks and big fish, in the house sea style (Storybook naturalist: see
 * docs/playbooks/sea-creatures.md and house/js/sea-kit.js). The drawings only: each one's name, fact, tier, zone and size
 * are in creatures.js (LIST). Each drawing is art(K), K = SEA_KIT.hand({ mini }): its own natural box [w, h], nose to the
 * left. Every fish wears woodblock scales (sharks a finer version); fins are banded with smooth edges; one warm-brown
 * outline. A creature not drawn yet is simply not shown anywhere. */
(function () {
  "use strict";
  const DEEP = window.MUSEUM_DEEP; if (!DEEP) return;

  // ---- this group's own helpers ----
  // shark gill slits: short soft arcs, x positions xs, from y0 to y1
  const slits = (K, xs, y0, y1, col, w = 1.5) => K.L(xs.map((x) => `M${K.n(x)},${K.n(y0)} C${K.n(x + 2)},${K.n(y0 + (y1 - y0) * .35)} ${K.n(x + 2)},${K.n(y0 + (y1 - y0) * .7)} ${K.n(x - .6)},${K.n(y1)}`).join(" "), col, w * (K.mini ? 1.3 : 1), .8);
  // a banded fin with fine rays and a SMOOTH edge (one curve through the edge points, no facets or scallops): base b1..b2,
  // its edge through ctrl (from near b1 round to near b2). f: band, edge (a rim colour), rib (ray colour), open (no
  // outline along the base: a fin lying over the body), tail (the aquarium wags it)
  function fin(K, b1, b2, ctrl, col, f = {}) {
    const rest = (pts) => K.sm(pts, false).replace(/^M[^C]+/, "");
    const path = (pts) => `M${K.pt(b1)} L${K.pt(pts[0])} ${rest(pts)} L${K.pt(b2)}`, full = path(ctrl) + "Z", nC = ctrl.length;
    const base = ctrl.map((_, i) => K.lerp(b1, b2, i / Math.max(1, nC - 1)));
    const E = K.cr(ctrl, 10), N = Math.max(3, Math.round(K.plen(E) / (6 * (K.mini ? 1.8 : 1)))), T = K.resample(E, N);
    let rays = ""; T.forEach((t, i) => { if (!i || i === N) return; const b = K.lerp(b1, b2, i / N); rays += `M${K.pt(K.lerp(b, t, .06))} L${K.pt(K.lerp(b, t, .88))} `; });
    let s = K.F(full, col);
    if (f.band) s += K.F(path(ctrl.map((q, i) => K.lerp(base[i], q, .52))) + "Z", f.band);
    if (f.edge) s += K.clip(full, K.L(`M${K.pt(ctrl[0])} ${rest(ctrl)}`, f.edge, 3.2 * (K.mini ? 1.3 : 1)));
    s += K.L(rays, f.rib || K.INK, 1.15 * (K.mini ? 1.3 : 1), f.rib ? .9 : .7) + K.outline(f.open ? path(ctrl) : full, K.FW);
    if (!f.tail) return s;
    const mid = K.lerp(b1, b2, .5); return K.wag(s, mid[0], mid[1]);
  }

  // ---- the frilled shark: a long, eel-like shark with a wide mouth right at the tip (three tiny teeth), six coral
  // frilly gill collars, the first one running right round under the throat as a bold ruffle, little fins far back,
  // a long low tail ----
  function frilledshark(K, mini) {
    const p = { bk: "#6e5560", md: "#93777f", bl: "#e0cfcc", fr: "#ef8a84", fr2: "#fbc4bc", fin: "#82676f", band: "#a88d94", iris: "#cfe6a4", sc: "#866a73", hi: "#a1878e", in: "#4a2f3a" };
    const R = mini ? K.ribbon([[12, 50], [34, 45], [62, 52], [90, 68], [114, 70], [136, 58], [146, 49]], K.table([[0, 12.6], [.02, 16.6], [.06, 18], [.1, 18], [.18, 19], [.4, 18.4], [.6, 14.6], [.76, 10], [.88, 6], [1, 1.6]]))
      : K.ribbon([[14, 48], [60, 44], [110, 45], [160, 52], [210, 54], [258, 49], [284, 45]], K.table([[0, 13.4], [.012, 17.4], [.035, 19.4], [.06, 19.4], [.1, 20], [.16, 21], [.3, 21], [.45, 19.4], [.6, 16], [.74, 11.4], [.86, 6.8], [1, 1.6]]));
    const on = (u, side, b1, b2, ctrl, o = {}) => { const a = R.at(u), q = side < 0 ? a.top : a.bot;
      return `<g transform="translate(${K.pt(q)}) rotate(${K.n(a.ang)})">${fin(K, b1, b2, ctrl, p.fin, Object.assign({ band: p.band, rib: p.sc }, o))}</g>`; };
    const tail = (side, u0, hmax, peak) => { const base = [], out = []; for (let i = 0; i <= 16; i++) { const u = u0 + (1 - u0) * i / 16, a = R.at(Math.min(.999, u)), q = side < 0 ? a.top : a.bot,
        k = u < peak ? (u - u0) / (peak - u0) : 1 - (u - peak) / (1 - peak) * .75, hh = hmax * Math.sin(Math.min(1, k) * Math.PI / 2);
        base.push([q[0] - a.nm[0] * side * .8, q[1] - a.nm[1] * side * .8]); out.push([q[0] + a.nm[0] * side * hh, q[1] + a.nm[1] * side * hh]); }
      const tip = R.at(1); return fin(K, base[0], [tip.p[0] + tip.T[0] * 2, tip.p[1] + tip.T[1] * 2], out.slice(1).filter((_, i) => i % 2 === 0), p.fin, { band: p.band, rib: p.sc }); };
    // six frilly gill collars: a slit, then a coral ruffled band behind it (three soft frills each)
    const U0 = mini ? .1 : .075, DU = mini ? .024 : .0165, gills = [];
    for (let k = 5; k >= 0; k--) { const a = R.at(U0 + k * DU), top = K.lerp(a.p, a.top, .84), bt = [a.p[0] + a.nm[0] * (a.h + 3), a.p[1] + a.nm[1] * (a.h + 3)];
      const mid = [(top[0] + bt[0]) / 2 - a.T[0] * 1.6, (top[1] + bt[1]) / 2 - a.T[1] * 1.6], slit = [top, mid, bt], wv = mini ? 3.8 : 3.8;
      const ruf = K.cr(slit, 3).map((q, i) => { const s = (i % 2 ? 1 : .45) * wv; return [q[0] + a.T[0] * s, q[1] + a.T[1] * s]; });
      gills.push(`${K.P(K.sm(K.cr(slit, 3).concat(ruf.slice().reverse()), true), p.fr, .8 * K.m)}${K.mini ? "" : K.L(K.sm(ruf, false), p.fr2, 1, .9)}${K.L(K.sm(slit, false), K.INK, 1.4 * K.m)}`); }
    // the throat frill: the first collar meets under the chin and frills out below the throat, part of the one outline
    const ua = U0 - (mini ? .022 : .018), ub = U0 + 5 * DU + (mini ? .014 : .01), NR = mini ? 4 : 6, ruff = [];
    for (let i = 0; i <= NR * 2; i++) { const f = i / (NR * 2), a = R.at(ua + (ub - ua) * f), dip = (mini ? 4.8 : 6) * Math.pow(Math.sin(f * Math.PI), .6) * (i % 2 ? 1 : .8);
      ruff.push([a.bot[0] + a.nm[0] * dip, a.bot[1] + a.nm[1] * dip]); }
    const ruffD = K.sm([R.at(ua).p].concat(ruff, [R.at(ub).p]));
    // the wide mouth at the very tip, a little open: the dark gape reaches the snout (no outline across its front),
    // three tiny round teeth on the upper jaw, the corner turning up in a smile under the eye
    const nose = R.at(0), cA = R.at(mini ? .095 : .074);
    const m0 = [nose.p[0] - nose.T[0] * 2.9 + nose.nm[0] * 1.8, nose.p[1] - nose.T[1] * 2.9 + nose.nm[1] * 1.8], m0b = [m0[0] + nose.nm[0] * 5.4 + nose.T[0] * 1.4, m0[1] + nose.nm[1] * 5.4 + nose.T[1] * 1.4];
    const m1 = K.lerp(cA.p, cA.bot, .22), ctl = (q, k) => [q[0] + nose.nm[0] * k, q[1] + nose.nm[1] * k];
    const upJ = K.bez(m0, ctl(K.lerp(m0, m1, .35), 1.4), ctl(K.lerp(m0, m1, .7), 1.8), m1, 18), loJ = K.bez(m0b, ctl(K.lerp(m0b, m1, .35), 2.4), ctl(K.lerp(m0b, m1, .75), 2), m1, 18);
    const gape = `M${K.pt(m0)} ${K.sm(upJ, false).replace(/^M[^C]+/, "")} ${K.sm(loJ.slice().reverse(), false).replace(/^M[^C]+/, "")}Z`;
    const corner = `q${K.n(cA.T[0] * 1.6 - cA.nm[0] * 1.8)},${K.n(cA.T[1] * 1.6 - cA.nm[1] * 1.8)} ${K.n(cA.T[0] * 2.4 - cA.nm[0] * 3)},${K.n(cA.T[1] * 2.4 - cA.nm[1] * 3)}`;
    const hd = R.at(mini ? .035 : .028);
    const back = (f0, f1) => { const A = [], Bb = []; for (let i = 0; i <= 30; i++) { const a = R.at(i / 30 * 1.02 - .01); A.push(K.lerp(a.top, a.bot, f0)); Bb.push(K.lerp(a.top, a.bot, f1)); } return K.sm(A.concat(Bb.reverse())); };
    const llPts = [.18, .35, .5, .65, .8].map((u) => { const a = R.at(u); return K.lerp(a.top, a.bot, .45); });
    const inside = `${K.F(back(-.3, .36), p.bk)}${K.F(back(.7, 1.3), p.bl)}${K.scalesAlong(R, mini ? .17 : .13, .97, 2.2, p.sc, p.hi)}${K.lateral(llPts, "#e9d9d6")}${gills.join("")}`;
    return `${tail(1, .83, mini ? 7.6 : 9.4, .93)}${tail(-1, .88, mini ? 3.8 : 4.6, .95)}
      ${on(.58, 1, [-9, 0], [11, 0], [[-7, 7], [1, 13], [13, 12], [16, 6], [13, 1]])}
      ${on(.7, -1, [-7, 0], [9, 0], [[-5, -6], [2, -10], [11, -9], [12, -4], [10, -.5]])}
      ${on(.78, 1, [-8, 0], [10, 0], [[-6, 6], [2, 10.5], [13, 9], [14, 4], [12, .5]])}
      ${K.unite([[ruffD, p.fr], [R.d, p.md, inside]])}${K.mini ? "" : K.L(K.sm(ruff.filter((_, i) => i % 2), false), p.fr2, 1.2, .9)}
      ${on(mini ? .2 : .17, 1, [-2, 0], [8, 0], [[-1, 6], [3, 11], [11, 12], [13, 6], [10, 1]], { open: 1 })}
      ${K.F(gape, p.in)}${K.teeth(upJ, 3, mini ? 2.4 : 2.6, mini ? 2 : 2.1, .1, .5, [m0b[0] + 6, m0b[1] + 2])}
      ${K.mouth(`M${K.pt(m0)} ${K.sm(upJ, false).replace(/^M[^C]+/, "")} ${corner}`)}${K.mouth(K.sm(loJ, false))}
      ${K.eye(hd.p[0] - hd.nm[0] * hd.h * .3, hd.p[1] - hd.nm[1] * hd.h * .3, mini ? 3.2 : 3.5, p.iris)}
      ${K.blush(hd.p[0] + hd.T[0] * 5 + hd.nm[0] * 2, hd.p[1] + hd.T[1] * 5 + hd.nm[1] * 2, 2.8)}`;
  }

  // ---- the goblin shark: pink, with a long flat spade of a snout over its jaws, small soft eyes, blue-edged fins and
  // a long low tail ----
  function goblinshark(K) {
    const p = { bk: "#cd968e", md: "#dfaca2", bl: "#f4dbd0", fin: "#d29c96", band: "#ebc3b9", edge: "#97b0d4", sc: "#d29e95", hi: "#ecc4b9", iris: "#d4e2f0", sn: "#f0cbc0" };
    const B = K.sm([[2.4, 30.6], [4.4, 28], [10, 26.8], [24, 25], [40, 23.2], [56, 19.6], [80, 19.4], [104, 23.6], [126, 29.6], [142, 34], [152, 37.2], [154.5, 40.6], [152, 44.4], [142, 46.2], [124, 51.6], [100, 56.6], [80, 58.8], [68, 57.6], [56, 55], [46, 51], [38, 46], [33, 40], [30, 35.4], [22, 34.2], [12, 33.6], [5, 32.6]]);
    const soft = { band: p.band, edge: p.edge, rib: p.sc, dip: .012 };
    const up = K.bez([29.6, 35], [34, 39], [42, 43], [54, 44.2], 16);
    return `${fin(K, [150, 36.8], [150, 44.8], [[158, 34.4], [172, 31.2], [186, 28.6], [195.6, 30.4], [194, 34.2], [188.4, 35.2], [189.6, 38.4], [178, 42.6], [164, 47.4], [156, 48.4]], p.fin, Object.assign({ tail: 1 }, soft))}
      ${fin(K, [90, 21.2], [106, 24.6], [[92, 13.6], [98, 9.6], [105, 10.6], [109, 17.6], [109, 23.6]], p.fin, soft)}
      ${fin(K, [116, 27.6], [128, 31], [[118, 21.4], [123, 18.8], [128, 20.4], [131, 27.4]], p.fin, soft)}
      ${fin(K, [100, 55.8], [112, 53.4], [[101, 62.4], [107, 66], [114, 62.4], [114.5, 55.4]], p.fin, soft)}
      ${fin(K, [122, 51], [134, 47.4], [[123, 57.4], [130, 59], [137, 53]], p.fin, soft)}
      ${K.body(B, p.md, `${K.F(K.sm([[-10, 24], [30, 22.6], [70, 23.4], [110, 28.6], [160, 39], [170, -20], [-10, -20]]), p.bk)}${K.F(K.sm([[30, 37], [60, 50], [100, 51], [150, 43], [170, 90], [20, 90]]), p.bl)}
        ${K.F(K.sm([[0, 30.6], [16, 28.6], [34, 27], [50, 25], [48, 30], [30, 32.4], [12, 33.6]]), p.sn, .8)}
        ${K.clip(K.sm([[64, 0], [170, 0], [170, 90], [70, 90], [76, 50], [74, 22]]), K.scales(66, 156, 14, 62, 2.2, p.sc, p.hi))}
        ${slits(K, [64, 67, 70, 73, 76], 31, 48, "#c97880")}${K.lateral([[60, 33], [96, 34], [130, 38], [150, 40.6]], "#f8dcd7")}`)}
      ${fin(K, [64, 51], [73, 51.6], [[66, 59], [72, 65.6], [80, 66.4], [81, 59], [77, 53.4]], p.fin, Object.assign({ open: 1 }, soft))}
      ${K.teeth(up, 3, 1.9, 1.7, .36, .84, [44, 52])}
      ${K.mouth(`M${K.pt(up[0])} ${K.sm(up, false).replace(/^M[^C]+/, "")} q2.4,-.6 3.4,-3`)}
      ${K.eye(51, 29.6, 2.8, p.iris)}${K.blush(58, 38, 3)}`;
  }

  // ---- the megamouth: a big gentle shark with a broad round head and a huge smile, its upper lip lined in silver ----
  function megamouth(K) {
    const p = { bk: "#6b6176", md: "#867b8d", bl: "#dcd4da", fin: "#7a6f82", band: "#a398aa", lip: "#eef2f7", sc: "#7a6f83", hi: "#988da1", iris: "#d9e1ea" };
    const B = K.sm([[6, 50], [9, 38], [22, 26], [42, 19], [70, 17.4], [100, 22], [126, 31], [146, 39], [156, 42.6], [159, 47.6], [156, 52.6], [146, 55.6], [126, 62], [100, 69.6], [72, 74], [46, 73.4], [26, 68.6], [14, 61.4]]);
    const soft = { band: p.band, rib: p.sc, dip: .012 };
    const lipD = K.sm([[6.6, 47.4], [20, 54.4], [36, 56.6], [52.4, 53.2], [53, 58.2], [36, 62.2], [20, 60.6], [8.6, 53.4]]);
    return `${fin(K, [153, 42], [153, 53.4], [[162, 36], [174, 22], [186, 9], [190, 13], [184, 30], [176, 46], [181, 60], [179, 70], [170, 64], [162, 57]], p.fin, Object.assign({ tail: 1 }, soft))}
      ${fin(K, [86, 19.6], [108, 24], [[89, 8.6], [96, 3], [104, 4], [109.6, 12], [110.4, 22]], p.fin, soft)}
      ${fin(K, [138, 36.4], [150, 40.6], [[141, 30.4], [146, 28], [151, 31], [152, 39]], p.fin, soft)}
      ${fin(K, [110, 66.4], [124, 62.6], [[112, 74], [118, 78], [126, 74], [126.6, 64.6]], p.fin, soft)}
      ${fin(K, [134, 59.6], [146, 55.6], [[136, 65], [143, 67], [148.6, 61]], p.fin, soft)}
      ${K.body(B, p.md, `${K.F(K.sm([[-10, 38], [40, 32], [100, 31], [160, 44], [170, -20], [-10, -20]]), p.bk)}${K.F(K.sm([[16, 64], [50, 66], [100, 64], [150, 52], [170, 100], [10, 100]]), p.bl)}
        ${K.clip(K.sm([[64, 0], [170, 0], [170, 100], [70, 100], [80, 60], [76, 26]]), K.scales(66, 160, 12, 78, 2.4, p.sc, p.hi))}
        ${slits(K, [60, 64, 68, 72, 76], 30, 58, "#5f5569")}${K.lateral([[80, 37], [110, 38], [140, 44], [156, 47.6]], "#c8c0cf")}
        ${K.F(lipD, p.lip)}${K.L("M7.6,50.4 C20,57 36,59.6 52.6,56.4", p.bk, 1.4 * K.m, .5)}`)}
      ${fin(K, [52, 60], [62, 60.6], [[55, 70], [62, 81], [71, 87], [75, 81], [70, 67]], p.fin, Object.assign({ open: 1 }, soft))}
      ${K.mouth("M8.6,53.4 C20,60.6 36,62.2 53,58.2 q2.6,-.8 3.6,-3.4")}
      ${K.eye(28, 37.4, 3.2, p.iris)}${K.blush(40, 50, 3.4)}`;
  }

  // ---- the velvet belly lanternshark: a little brown shark, a velvety black tummy with rows of blue lights, a big
  // green eye ----
  function lanternshark(K) {
    const p = { bk: "#6c5040", md: "#8b6a56", bl: "#4c3a40", fin: "#7a5b49", band: "#a5826a", sc: "#7d5f4d", hi: "#9c7b66", iris: "#c4e88e", gl: "#8fe4ff" };
    const B = K.sm([[4, 30], [8, 24], [18, 19.4], [34, 17.4], [56, 18], [78, 22], [94, 26], [101, 28.2], [102.6, 30.6], [101, 33.2], [94, 35.4], [78, 38.4], [56, 41.4], [34, 41.6], [18, 39.4], [8, 35.4]]);
    const soft = { band: p.band, rib: p.sc, dip: .012 };
    const lights = (K.mini ? [[40, 38.4], [58, 38.8], [76, 36], [92, 33]] : [[30, 37.6], [38, 38.6], [46, 39], [54, 39], [62, 38.4], [70, 37.2], [78, 35.8], [86, 34.4], [94, 32.8], [42, 35.8], [58, 36.4], [74, 34]]).map(([x, y]) => K.glow(x, y, K.mini ? 1.6 : 1, p.gl, "#eaffff")).join("");
    return `${fin(K, [99.4, 27.6], [99.4, 33.6], [[106, 22.6], [116, 15.2], [126, 10.6], [127.4, 15], [119, 27.6], [114, 33], [118, 39.4], [112, 42.6], [105, 37.6]], p.fin, Object.assign({ tail: 1 }, soft))}
      ${fin(K, [43, 18.4], [56, 18.6], [[45, 12.4], [49, 8.6], [54, 8.6], [57.6, 14]], p.fin, soft)}
      ${fin(K, [75, 21.6], [89, 24.8], [[77, 14], [82, 9.4], [87.4, 10], [90.6, 17.6], [90.4, 23.6]], p.fin, soft)}
      ${fin(K, [70, 38.6], [79, 37], [[72, 44], [78, 46], [81.6, 41]], p.fin, soft)}
      ${K.body(B, p.md, `${K.F(K.sm([[-10, 24], [40, 22], [80, 24.6], [110, 28], [110, -20], [-10, -20]]), p.bk)}${K.F(K.sm([[10, 34.6], [40, 33.2], [70, 32], [104, 29.4], [110, 60], [0, 60]]), p.bl)}
        ${K.clip(K.sm([[30, 0], [110, 0], [110, 33], [70, 33.6], [36, 34.4], [34, 18]]), K.scales(32, 104, 14, 40, 2, p.sc, p.hi))}
        ${slits(K, [26, 28.6, 31.2, 33.8, 36.4], 24, 33.4, "#5a4236", 1.2)}${lights}`)}
      ${fin(K, [25, 33.6], [32, 34], [[27, 40], [33, 46], [39.6, 46.4], [38.6, 39]], p.fin, Object.assign({ open: 1 }, soft))}
      ${K.mouth("M5.2,32.4 Q10.6,36.4 17.6,34.6 q1.4,-.4 2,-1.8")}
      ${K.eye(16.4, 25.6, 3.3, p.iris, { ring: "#e8f3c4" })}${K.blush(22, 31, 2.6)}`;
  }

  // ---- the bluntnose sixgill: a heavy brown-grey shark, a broad round snout, SIX gill slits, one dorsal fin far back,
  // bright green eyes ----
  function sixgill(K) {
    const p = { bk: "#776a5f", md: "#978a7e", bl: "#ddd2c5", fin: "#7f756d", band: "#aba198", sc: "#83796f", hi: "#a0968d", iris: "#9fe384" };
    const B = K.sm([[5, 44], [8, 36], [20, 28], [40, 24], [66, 23.6], [96, 26.6], [124, 31.6], [142, 35.8], [153, 39.2], [156.4, 43.6], [153, 47.8], [144, 50], [126, 56], [100, 62], [72, 64.2], [46, 62.4], [24, 57.4], [12, 51.4]]);
    const soft = { band: p.band, rib: p.sc, dip: .012 };
    return `${fin(K, [151, 38.6], [151, 48.6], [[160, 34], [175, 26.4], [192, 21.4], [194, 27.4], [182, 40], [172, 48.6], [177, 56], [170, 61], [160, 55]], p.fin, Object.assign({ tail: 1 }, soft))}
      ${fin(K, [114, 30], [132, 34.4], [[117, 20], [123, 14.6], [131, 15.6], [136, 25], [135.4, 33]], p.fin, soft)}
      ${fin(K, [104, 61.4], [116, 58.4], [[106, 68.4], [112, 72.4], [119.6, 68], [119.6, 60]], p.fin, soft)}
      ${fin(K, [131, 53.4], [142, 50.2], [[133, 59.6], [140, 61.4], [145, 55]], p.fin, soft)}
      ${K.body(B, p.md, `${K.F(K.sm([[-10, 36], [40, 34], [100, 34.6], [160, 42], [170, -20], [-10, -20]]), p.bk)}${K.F(K.sm([[10, 52], [50, 56], [100, 55], [160, 46], [170, 90], [0, 90]]), p.bl)}
        ${K.clip(K.sm([[62, 0], [170, 0], [170, 90], [66, 90], [70, 50], [66, 26]]), K.scales(62, 158, 18, 66, 2.4, p.sc, p.hi))}
        ${slits(K, [40, 43.4, 46.8, 50.2, 53.6, 57], 31, 56, "#4f463f", 1.8)}${K.lateral([[64, 38], [100, 39], [134, 42], [154, 44]], "#e3dcd2")}`)}
      ${fin(K, [48, 56], [58, 56.6], [[52, 66], [60, 76], [68.6, 77.4], [70.4, 70], [64.6, 60]], p.fin, Object.assign({ open: 1 }, soft))}
      ${K.mouth("M7,47.6 Q20,55.4 34,51.4 q2,-.6 3,-2.6")}
      ${K.eye(24, 37.6, 3.5, p.iris)}${K.blush(33, 46, 3.2)}`;
  }

  // ---- the spotted ratfish: a shark cousin with a rabbit-like snout and two little buck teeth, big green eyes, wide
  // wing fins, a tall spined first dorsal and a long thin whip of a tail, bronze with cream spots ----
  function ratfish(K) {
    const p = { bk: "#8c7464", md: "#b39b86", bl: "#ece2d4", sp: "#fbf3e6", fin: "#a08876", band: "#c9b5a1", sc: "#a6907c", hi: "#c4b09c", iris: "#aee392", sheen: "#9fcac8", ll: "#7d6656" };
    const B = K.sm([[6, 40], [9, 31.4], [18, 24.6], [32, 21], [48, 22], [64, 26], [80, 32], [98, 38], [118, 42], [138, 44.6], [156, 45.4], [138, 45.9], [118, 48.4], [98, 51], [80, 55], [62, 58], [44, 58.4], [28, 56], [16, 51.6], [9, 46.6]]);
    const spots = (K.mini ? [[56, 34, 1.4], [74, 44, 1.2], [92, 42, 1.1]] : [[52, 30, .9], [64, 38, .7], [74, 34, .8], [84, 44, .7], [96, 42, .6], [108, 45, .55], [60, 48, .6], [44, 40, .5], [120, 45.6, .45]]).map(([x, y, s], i) => K.F(K.blotD(x, y, s, i * 40), p.sp, .95)).join("");
    const lip = K.bez([8.4, 42.8], [11, 45.4], [15, 46.2], [19.4, 45], 10);
    return `${fin(K, [48, 23], [64, 27], [[49, 12], [51.4, 4.4], [56, 2.4], [60, 8], [64, 18], [66, 25.4]], p.fin, { band: p.band })}
      ${fin(K, [72, 31.6], [134, 45.4], [[76, 25.6], [90, 27.4], [110, 34.6], [128, 39.6], [136, 43.4]], p.fin, { band: p.band, rib: p.sc })}
      ${fin(K, [110, 49.6], [138, 46.8], [[114, 54.4], [126, 54.4], [137, 49.6]], p.fin, { band: p.band })}
      ${fin(K, [68, 56.6], [78, 55.4], [[70, 63], [76, 65.4], [81, 59]], p.fin, { band: p.band })}
      ${fin(K, [40, 52], [54, 54.6], [[44, 60], [56, 69], [74, 77.4], [82, 74.6], [72, 63], [60, 56]], p.fin, { band: p.band, rib: p.sc })}
      ${K.body(B, p.md, `${K.F(K.sm([[-10, 32], [30, 30], [80, 36], [140, 43.6], [170, 44], [170, -20], [-10, -20]]), p.bk)}${K.F(K.sm([[10, 50], [40, 52.6], [90, 50.4], [140, 46.6], [170, 46], [170, 90], [0, 90]]), p.bl)}
        ${K.F("M30,40 C60,40 100,43 150,45 L150,46 C100,45.6 60,43.6 30,42.6Z", p.sheen, .55)}
        ${K.clip(K.sm([[40, 0], [170, 0], [170, 90], [44, 90], [48, 50], [44, 28]]), K.scales(42, 130, 18, 60, 2.6, p.sc, p.hi))}${spots}
        ${K.lateral([[22, 34], [30, 38], [40, 36], [52, 40], [70, 40], [96, 44], [124, 45.4]], p.ll)}`)}
      ${K.teeth(lip, 2, 2.4, 2.4, .2, .7, [13, 54])}
      ${K.mouth(`M${K.pt(lip[0])} ${K.sm(lip, false).replace(/^M[^C]+/, "")} q1.4,-.4 2,-1.8`)}
      ${K.eye(28.6, 33.4, 4.9, p.iris)}${K.blush(38, 44, 3)}`;
  }

  // ---- the ocean sunfish: a tall round disc, two tall fins far back, the frilly clavus for a tail, soft woodblock scales
  // behind the gill, and a happy little smile ----
  function sunfish(K) {
    const p = { bk: "#7b93b3", md: "#a2b6cf", bl: "#dfe7f0", sp: "#d0dceb", fin: "#8ea4c2", band: "#b5c6dc", cl: "#9fb3cd", iris: "#f1e4b8", sc: "#90a5c2", hi: "#b8c8dc", sc2: "#6a82a5" };
    const B = K.sm([[8.5, 76], [11, 64], [21, 48], [39, 37], [62, 32], [82, 35.5], [96, 44], [103, 58], [105, 75], [103, 92], [96, 106], [82, 114.5], [62, 118], [39, 113], [21, 102], [11, 87]]);
    const spots = (K.mini ? [[58, 92, 1.2], [84, 90, 1]] : [[70, 48, .8], [88, 66, .75], [62, 84, .8], [84, 96, .7]]).map(([x, y, s], i) => K.F(K.blotD(x, y, s * 1.2, i * 47), p.sp, .9)).join("");
    return `${fin(K, [99, 48], [99, 102], [[105, 45], [112, 52], [117, 62], [119, 75], [117, 88], [112, 98], [105, 105]], p.cl, { band: p.band, dip: .2, tail: 1 })}
      ${fin(K, [79, 36.5], [98, 46], [[84, 22], [93, 10], [103, 3], [106.5, 12], [105.5, 26], [102, 40]], p.fin, { band: p.band })}
      ${fin(K, [79, 113.5], [98, 104], [[84, 128], [93, 140], [103, 147], [106.5, 138], [105.5, 124], [102, 110]], p.fin, { band: p.band })}
      ${K.body(B, p.md, `${K.F("M0,0 H120 V58 C80,48 40,48 0,58Z", p.bk)}${K.F("M0,96 C30,108 80,110 120,96 V150 H0Z", p.bl)}
        ${K.clip("M44,0 H130 V150 H44 C52,120 54,86 50,60 C48,46 46,30 44,0Z", K.scales(46, 106, 30, 120, 3.2, p.sc, p.hi))}${spots}
        ${K.mini ? "" : K.L("M34,42 C38,47 40,52 40,56 M30,46 C33,52 33,58 30,63", p.sc2, 1.15, .45)}`)}
      ${K.outline("M42,44 C49,56 50,80 44,104", 1.1 * 1.9 * K.m)}
      ${K.C(40, 74, 1.5 * K.m, K.INK)}
      ${fin(K, [45, 70], [45, 79], [[52, 65.5], [60, 68], [62.5, 74.5], [59, 80.5], [51, 82]], p.fin, { band: p.band, open: 1 })}
      ${K.eye(25, 64.5, 3.7, p.iris)}
      ${K.mouth("M10.4,76.6 Q16,85.4 25,80.2 q1.6,-1 2.2,-2.8")}${K.blush(29, 75.6, 3.8)}`;
  }

  // ---- the opah: a big round moonfish, steel blue on the back fading to rose, cream spots, crimson fins (a tall sickle
  // dorsal, long sickle pectorals and a forked tail) and a gold eye ----
  function opah(K) {
    const p = { bk: "#7482ae", md: "#b9939b", bl: "#f0b2a2", sp: "#fdf3ec", fin: "#e0534e", band: "#f2897a", rib: "#b13a38", sc: "#a57f88", hi: "#cfaeb2", iris: "#f6dc8a", gold: "#efbd4c" };
    const B = K.sm([[8, 58], [12, 46], [22, 32], [38, 21], [58, 15], [78, 16.4], [96, 25.6], [108, 37.6], [114.6, 48.6], [117.6, 52.4], [117.6, 59.6], [113, 64.6], [101, 79.4], [82, 91.4], [60, 97.6], [38, 94], [22, 82.6], [12, 70.6]]);
    const G = { band: p.band, rib: p.rib };
    const spots = (K.mini ? [[60, 42, 1.4], [84, 52, 1.3], [70, 74, 1.3], [94, 70, 1.1]] : [[54, 34, .8], [70, 30, .7], [86, 40, .8], [62, 50, .7], [96, 54, .7], [78, 62, .8], [58, 70, .65], [88, 76, .7], [70, 86, .6], [104, 64, .5], [46, 52, .55], [100, 40, .5]]).map(([x, y, s], i) => K.F(K.blotD(x, y, s * 1.15, i * 53), p.sp)).join("");
    return `${fin(K, [113.6, 49.6], [113.6, 62.6], [[120, 42], [127, 31], [135.6, 25], [135, 36], [127, 55.8], [135, 75], [135.6, 87], [127, 81], [120, 70]], p.fin, Object.assign({ tail: 1 }, G))}
      ${fin(K, [46, 18.6], [100, 30.6], [[47, 8], [51, 2.4], [57, 2], [62, 6.6], [72, 12.6], [86, 18.6], [100, 26.6]], p.fin, G)}
      ${fin(K, [64, 97], [106, 74.6], [[68, 104.6], [80, 103.4], [94, 95], [107, 81]], p.fin, G)}
      ${fin(K, [48, 94.4], [58, 97], [[50, 104], [55, 110.4], [62, 108], [62, 100]], p.fin, G)}
      ${K.body(B, p.md, `${K.F(K.sm([[-10, 44], [30, 36], [70, 34], [110, 44], [130, 50], [130, -20], [-10, -20]]), p.bk)}${K.F(K.sm([[0, 70], [40, 76], [80, 76], [120, 58], [130, 120], [-10, 120]]), p.bl)}
        ${K.clip("M40,0 H140 V120 H40 C48,96 50,70 47,46 C46,30 44,16 40,0Z", K.scales(42, 118, 12, 100, 3.6, p.sc, p.hi))}${spots}`)}
      ${K.outline("M38,26 C46,40 48,66 40,88", 1.1 * 1.9 * K.m)}
      ${fin(K, [50, 55], [50, 63.6], [[60, 51], [74, 49.6], [92, 53.4], [80, 60.6], [64, 65.4]], p.fin, Object.assign({ open: 1 }, G))}
      ${K.eye(25, 49.4, 4.4, p.iris, { ring: p.gold })}
      ${K.mouth("M8.6,60 Q14,64.6 20.6,62 q1.2,-.6 1.6,-2")}${K.blush(30, 62, 3.4)}`;
  }

  // ---- the wolf eel: a long grey-olive fish with a big, blunt, kind face and heavy cheeks, soft ringed spots over
  // woodblock scales, and one low fin running all the way down its back and round the pointed tail ----
  function wolfeel(K, mini) {
    const p = { bk: "#7f7e70", md: "#a09d8c", bl: "#ddd8c4", fin: "#8f8c7c", band: "#b0ad9c", sp: "#6b685e", spr: "#d0cbb8", sc: "#8a8778", hi: "#bcb9a8", iris: "#ecc977", in: "#5a4a40" };
    const R = mini ? K.ribbon([[14, 50], [40, 47], [66, 51], [92, 58], [116, 60], [130, 56]], K.table([[0, 17], [.03, 25], [.08, 28.4], [.14, 26], [.24, 20], [.5, 13.6], [.75, 8.4], [.9, 4.4], [1, 1]]), 80, 3)
      : K.ribbon([[14, 54], [50, 50], [90, 54], [130, 62], [170, 62], [210, 52], [244, 48], [262, 50]], K.table([[0, 16], [.015, 23.4], [.045, 27.4], [.08, 26], [.13, 21.4], [.22, 17], [.4, 15], [.6, 12], [.8, 7.6], [.93, 3.6], [1, .8]]), 120, 3);
    // the one long fin: rising a little behind the head, low all the way back, wrapping the tail tip
    const ridge = (side, u0, hf) => { const b = [], o = [], N = mini ? 22 : 56; for (let i = 0; i <= N; i++) { const u = u0 + (1 - u0) * i / N, a = R.at(Math.min(.999, u)), q = side < 0 ? a.top : a.bot, hh = hf(u);
        b.push([q[0] - a.nm[0] * side * 1.6, q[1] - a.nm[1] * side * 1.6]); o.push([q[0] + a.nm[0] * side * hh, q[1] + a.nm[1] * side * hh]); }
      return K.ridge(b, o, p.fin, { band: p.band, rib: "#7a776a", every: mini ? 3 : 5 }); };
    const k = mini ? .9 : 1;
    const top = (u) => k * (u < .17 ? 3 + (u - .1) / .07 * 8.6 : u < .3 ? 11.6 - (u - .17) / .13 * 4 : u < .9 ? 7.6 - (u - .3) * 4.5 : 4.9 * (1 - (u - .9) / .1 * .7));
    const bot = (u) => k * (u < .52 ? (u - .46) / .06 * 5.6 : u < .9 ? 5.6 - (u - .52) * 2 : 4.8 * (1 - (u - .9) / .1 * .7));
    const back = (f0, f1) => { const A = [], Bb = []; for (let i = 0; i <= 40; i++) { const a = R.at(i / 40 * 1.02 - .01); A.push(K.lerp(a.top, a.bot, f0)); Bb.push(K.lerp(a.top, a.bot, f1)); } return K.sm(A.concat(Bb.reverse())); };
    // soft dark spots, each in a pale ring (a wolf eel's markings), over the scales
    let spots = ""; const SP = mini ? [[.24, .32, 1.4], [.36, .62, 1.3], [.5, .32, 1.2], [.63, .6, 1], [.76, .38, .8]] : [[.16, .32, 1.2], [.22, .64, 1.1], [.29, .34, 1.1], [.36, .62, 1], [.43, .3, 1], [.5, .6, .95], [.57, .34, .9], [.64, .62, .85], [.71, .36, .8], [.78, .6, .7], [.85, .4, .6]];
    SP.forEach(([u, f, s], i) => { const a = R.at(u), q = K.lerp(a.top, a.bot, f); spots += K.F(K.blotD(q[0], q[1], s * 1.25, i * 61), p.spr, .9) + K.F(K.blotD(q[0], q[1], s * .8, i * 61), p.sp, .9); });
    // the face: a big rounded head, heavy cheeks, a wide gentle mouth with two round front teeth
    const nose = R.at(0), hd = R.at(mini ? .05 : .034), cA = R.at(mini ? .11 : .075);
    const m0 = [nose.p[0] - nose.T[0] * 2.6 + nose.nm[0] * 4.4, nose.p[1] - nose.T[1] * 2.6 + nose.nm[1] * 4.4], m1 = K.lerp(cA.p, cA.bot, .3);
    const jaw = K.bez(m0, [m0[0] + 6, m0[1] + 4.4], [m1[0] - 9, m1[1] + 4], m1, 18);
    const eyeP = K.lerp(hd.top, hd.bot, .3), cheekA = R.at(mini ? .15 : .105), gc = (f) => K.lerp(cheekA.top, cheekA.bot, f);
    const pa = R.at(mini ? .2 : .145), pb = K.lerp(pa.top, pa.bot, .62), pc = K.lerp(pa.top, pa.bot, .96), pm = K.lerp(pb, pc, .5), pr = Math.hypot(pc[0] - pb[0], pc[1] - pb[1]) / 2 + 2.6;
    const pec = fin(K, pb, pc, [-40, 0, 35, 70, 100].map((d) => { const t = d * Math.PI / 180; return [pm[0] + Math.cos(t) * (mini ? 10 : 12), pm[1] + Math.sin(t) * (pr + 3)]; }), p.band, { band: "#d2cfbe", rib: p.sc });
    return `${ridge(-1, .1, top)}${ridge(1, .46, bot)}${pec}
      ${K.body(R.d, p.md, `${K.F(back(-.4, .34), p.bk)}${K.F(back(.74, 1.4), p.bl)}${K.scalesAlong(R, mini ? .17 : .13, .97, 2.8, p.sc, p.hi)}${spots}`)}
      ${K.outline(`M${K.pt(gc(.14))} Q${K.pt(K.lerp(gc(.5), R.at(mini ? .16 : .115).p, .5))} ${K.pt(gc(.86))}`, 1.1 * 1.9 * K.m)}
      ${K.teeth(jaw, 2, mini ? 2.6 : 2.8, mini ? 2.4 : 2.5, .08, .3, [m0[0] + 4, m0[1] + 9])}
      ${K.mouth(`M${K.pt(m0)} ${K.sm(jaw, false).replace(/^M[^C]+/, "")} q1.6,-.6 2.4,-2.6`)}
      ${K.eye(eyeP[0], eyeP[1], mini ? 3.3 : 3.6, p.iris)}${K.blush(eyeP[0] + 7, eyeP[1] + 9.6, 3.6)}`;
  }

  // ---- the spiny lumpsucker: a grape-sized green ball of a fish covered in soft round bumps, a little fan of a tail,
  // a big eye and the pale sucker disc under its tummy ----
  function lumpsucker(K) {
    const p = { bk: "#79a64f", md: "#98c269", bl: "#dbe8b0", bump: "#86b25a", bh: "#c3de92", fin: "#8ab95e", band: "#bfdb92", sc: "#8bb75f", hi: "#b2d385", iris: "#f4e2a2", disc: "#f3e7c4" };
    const pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, rx = 27, ry = 25; pts.push([39 + Math.cos(a) * rx, 37 + Math.sin(a) * ry]); }
    const body = K.sm(pts);
    // the round bumps along the back join the body as one outline
    const BUMPS = K.mini ? [[200, 3], [232, 3.2], [264, 3.3], [296, 3.2], [328, 3]] : [[188, 2.3], [210, 2.6], [232, 2.7], [254, 2.8], [276, 2.8], [298, 2.7], [320, 2.6], [342, 2.3]];
    const parts = [[body, p.md]].concat(BUMPS.map(([deg, r]) => { const a = deg * Math.PI / 180; return [K.sm([0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const t = k / 8 * Math.PI * 2; return [39 + Math.cos(a) * 26.4 + Math.cos(t) * r, 37 + Math.sin(a) * 24.4 + Math.sin(t) * r]; })), p.md]; }));
    const inside = `${K.F("M0,0 H90 V30 C60,22 30,22 0,30Z", p.bk)}${K.F("M0,50 C30,58 60,58 90,48 V80 H0Z", p.bl)}
      ${K.clip("M30,0 H90 V80 H30 C36,60 38,40 34,0Z", K.scales(32, 68, 14, 58, 2.6, p.sc, p.hi))}
      ${(K.mini ? [[44, 22], [58, 30], [52, 46]] : [[40, 20], [52, 22], [62, 30], [46, 32], [58, 42], [44, 46], [30, 18]]).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${K.mini ? 2.3 : 1.7}" fill="${p.bump}" stroke="${p.bk}" stroke-width="${K.n(K.m)}"/>${K.C(x - .5, y - .7, K.mini ? 1 : .8, p.bh)}`).join("")}`;
    return `      ${fin(K, [63, 30], [63, 44], [[70, 26], [77, 27], [80.4, 35], [79, 44], [71, 48.6]], p.fin, { band: p.band, tail: 1 })}
      <ellipse cx="38" cy="60.4" rx="10" ry="3.6" fill="${p.disc}" stroke="${K.INK}" stroke-width="${K.n(K.FW * .8)}"/>
      ${K.unite(parts)}${K.clip(body, inside)}${K.outline("M30.6,15.6 C35.6,26 36.4,44 31.6,57", 1.1 * 1.9 * K.m)}
      ${fin(K, [41, 37.6], [41, 46.4], [[47, 34.4], [52.4, 34.6], [56, 38], [56.8, 42.2], [55, 46.4], [50.4, 49], [45.6, 48.8]], p.band, { band: "#dcedb8", rib: p.bk, open: 1 })}
      ${K.eye(23, 31.4, 4.2, p.iris)}${K.mouth("M12.8,42.4 Q16.6,46.4 21.6,44.4")}${K.blush(27.4, 41.4, 3.2)}`;
  }

  // ---- the pancake batfish: a flat, low fish, almost all round head-disc with a short tail, walking the sea floor on
  // stubby elbowed arm fins; sandy orange with soft brown spots and little rosy lips ----
  function batfish(K) {
    const p = { bk: "#c0874f", md: "#dba167", bl: "#f3dcb8", sp: "#ae7442", fin: "#d39058", band: "#edc28e", edge: "#e98a6c", sc: "#cc935c", hi: "#e7b884", iris: "#f2e0a8", lip: "#ec7d84" };
    const B = K.sm([[4.6, 35.6], [5, 30.4], [8, 27.2], [18, 25.4], [32, 24.4], [44, 24.8], [54, 27], [64, 30.6], [73.6, 33.4], [73.6, 37], [66, 38.4], [56, 40.2], [42, 42.6], [26, 43], [12, 41.6], [6.2, 39.6]]);
    const G = { band: p.band, edge: p.edge, rib: p.sc };
    const spots = (K.mini ? [[36, 27, 1.3], [54, 32, 1.1]] : [[34, 29, .8], [46, 30, .75], [56, 33, .6], [38, 37, .6], [26, 33, .55], [64, 34.4, .45]]).map(([x, y, s], i) => K.F(K.blotD(x, y, s, i * 50), p.sp, .75)).join("");
    // an arm fin: a short thick limb bent once, ending in a little fan foot on the floor (drawn behind the body: it
    // grows out of the belly)
    const arm = (pts, w0, w1, b1, b2, foot) => `${K.taper(pts, w0, w1, p.fin)}${fin(K, b1, b2, foot, p.fin, G)}`;
    return `${fin(K, [71, 32.6], [71, 38], [[76.6, 30], [83, 28.6], [88.4, 31.6], [89.4, 35.4], [88.2, 39], [83, 42], [76.6, 40.6]], p.fin, Object.assign({ tail: 1 }, G))}
      ${fin(K, [54, 26.4], [62, 29.6], [[55.6, 22.6], [59.6, 21.6], [63.6, 25], [64, 29.4]], p.fin, G)}
      ${arm([[24, 38], [22, 46], [19, 50.6]], 7, 5.4, [14.6, 50.6], [23.4, 51.6], [[14.6, 55], [18, 57.4], [23, 57.2], [26, 54.6]])}
      ${arm([[44, 38], [49, 46.4], [56, 50.6]], 8.4, 6.2, [52.6, 49.6], [61, 52.8], [[53, 56], [57, 58.6], [62.6, 58.4], [65, 55]])}
      ${K.body(B, p.md, `${K.F(K.sm([[-10, 29], [30, 28.6], [60, 30.6], [80, 34], [90, -20], [-10, -20]]), p.bk)}${K.F(K.sm([[0, 39], [30, 40.4], [60, 38.4], [80, 36], [90, 60], [0, 60]]), p.bl)}
        ${K.clip(K.sm([[30, 0], [90, 0], [90, 60], [32, 60], [35, 38], [31, 20]]), K.scales(31, 76, 14, 46, 2.8, p.sc, p.hi))}${spots}
        ${K.lateral([[32, 31], [48, 32], [62, 34.4], [70, 35.4]], "#f7e3c6")}`)}
      ${K.outline("M29.4,25.4 C33,30 33.6,36 30.6,42.2", 1.1 * 1.9 * K.m)}
      ${K.P("M6,35.4 Q10.4,39.6 16.6,38 Q11,42.4 6.6,38.6Z", p.lip, 1.1 * K.m)}
      ${K.eye(19.6, 29.4, 3.1, p.iris)}${K.mouth("M6,35.4 Q10.4,39.6 16.6,38 q1.2,-.4 1.6,-1.6")}${K.blush(18, 35, 2.6)}`;
  }

  // ---- the tripod fish: a slim grey-lilac fish standing on three long, gently curved stilts that grow out of its
  // pelvic fins and its tail, its feeler fins laid back along its shoulders ----
  function tripodfish(K, mini) {
    const p = { bk: "#71675f", md: "#8a7f76", bl: "#d3cabf", fin: "#7b7068", band: "#a89d93", st: "#eadbc0", st2: "#d6c6aa", sc: "#7f746c", hi: "#a2978e", iris: "#dde2ee" };
    const B = K.sm([[7, 34], [10, 27.6], [22, 23], [42, 21.6], [64, 23.4], [86, 27.4], [101, 30.6], [104.6, 33.6], [101, 36.8], [86, 39.6], [64, 42.6], [42, 43.6], [22, 42], [11, 39.4]]);
    const G = { band: p.band, rib: p.sc }, H = mini ? 62 : 82;
    // a stilt: thick at its root in the fin, tapering, a soft curve, a small rounded foot
    const stilt = (x0, y0, x1, bend, col) => { const pts = [[x0, y0], [x0 + (x1 - x0) * .3 + bend, y0 + (H - y0) * .35], [x0 + (x1 - x0) * .7 + bend * .6, y0 + (H - y0) * .72], [x1, H]];
      return K.taper(pts, mini ? 5 : 4.4, mini ? 2.6 : 2, col, 1.5 * K.m); };
    return `${stilt(44, 52, 46, 2, p.st2)}
      ${fin(K, [101, 30.4], [101, 36.6], [[108, 26.6], [116, 22.6], [122.6, 25.6], [124.4, 31], [121, 37], [115, 41.6], [109.6, 44.4]], p.fin, Object.assign({ tail: 1 }, G))}
      ${stilt(108.6, 42.4, mini ? 116 : 120, 1.4, p.st)}
      ${fin(K, [40, 22.6], [55, 22.6], [[42, 13.6], [46, 9.6], [52, 10.6], [56.6, 18.4]], p.fin, G)}
      ${fin(K, [62, 41.4], [97, 38], [[64, 47.6], [78, 48.4], [92, 44.6], [99, 39.6]], p.fin, G)}
      ${fin(K, [33, 41.6], [48, 42.6], [[34, 46], [37.6, 51.6], [41.4, 56], [45, 51.6], [48.6, 46]], p.fin, G)}
      ${stilt(40.4, 53, mini ? 33 : 30, -1.6, p.st)}
      ${K.body(B, p.md, `${K.F(K.sm([[-10, 29], [40, 27.6], [80, 29.6], [110, 33], [110, -20], [-10, -20]]), p.bk)}${K.F(K.sm([[0, 38.6], [40, 39.6], [80, 37.6], [110, 35], [110, 60], [0, 60]]), p.bl)}
        ${K.clip(K.sm([[30, 0], [110, 0], [110, 60], [32, 60], [36, 40], [32, 20]]), K.scales(32, 104, 18, 46, 2.6, p.sc, p.hi))}
        ${K.lateral([[32, 32.6], [60, 33], [84, 33.6], [100, 33.6]], "#e2dbd2")}`)}
      ${K.outline("M29,25.6 C33.4,30 33.6,36.4 30,41", 1.1 * 1.9 * K.m)}
      ${fin(K, [33, 29.6], [33, 35.6], [[38, 24.6], [48, 20.4], [62, 19.6], [70, 21.4], [60, 25.6], [46, 31.6], [38, 36]], p.fin, Object.assign({ open: 1 }, G))}
      ${K.eye(19, 30, 2.7, p.iris)}${K.mouth("M8.4,36.4 Q13.4,40.2 20,38.6 q1.2,-.4 1.6,-1.6")}${K.blush(23, 35.6, 2.6)}`;
  }

  // ---- the grenadier (rattail): a big head with a big silver-blue eye, a rounded snout over a small smile and a tiny
  // chin whisker, a tall first dorsal, then a body tapering to a long thin tail edged by two long low fins ----
  function grenadier(K) {
    const p = { bk: "#7f746c", md: "#a1958a", bl: "#ddd4ca", fin: "#8f8379", band: "#bbb0a5", sv: "#c3d0e0", sc: "#94887e", hi: "#b6aba0", iris: "#cfdcf2" };
    const B = K.sm([[6, 32], [9.6, 24], [20, 18], [36, 15], [50, 15.6], [64, 19.6], [84, 26], [108, 31], [132, 34], [152, 36], [132, 37.6], [108, 39.6], [84, 42.2], [64, 46], [48, 48], [32, 47], [18, 43], [10, 38.4]]);
    const G = { band: p.band, rib: p.sc };
    return `${fin(K, [44, 16.6], [56, 17.6], [[45, 7], [48, 1.6], [53, 2], [56.4, 9.6], [58, 16.6]], p.fin, G)}
      ${fin(K, [62, 21.4], [148, 36.4], [[66, 15.6], [90, 21], [120, 28.4], [140, 32.6], [150, 35]], p.fin, G)}
      ${fin(K, [60, 45.4], [148, 37], [[64, 51], [90, 49], [120, 43.4], [140, 40], [150, 37.6]], p.fin, G)}
      ${fin(K, [32, 46.4], [40, 47.4], [[33, 52.6], [37, 55.4], [43, 51]], p.fin, G)}
      ${K.taper([[19.4, 40], [20, 46], [21.6, 51.4]], 2.4, 1.5, p.bl, 1.1 * K.m)}
      ${K.body(B, p.md, `${K.F(K.sm([[-10, 24], [40, 22], [90, 28.6], [150, 35.4], [160, 36], [160, -20], [-10, -20]]), p.bk)}${K.F(K.sm([[0, 40], [40, 43], [90, 40.6], [150, 37], [160, 37], [160, 60], [0, 60]]), p.bl)}
        ${K.F(K.sm([[12, 26], [24, 22], [34, 24], [38, 34], [34, 44], [20, 42], [12, 36]]), p.sv, .7)}
        ${K.clip(K.sm([[38, 0], [160, 0], [160, 60], [40, 60], [42, 40], [38, 20]]), K.scales(38, 130, 12, 50, 3.4, p.sc, p.hi))}
        ${K.lateral([[40, 28], [70, 29], [100, 33], [128, 35.4]], "#e8e1d8")}`)}
      ${K.outline("M36,20 C41,27 42,37 37,45", 1.1 * 1.9 * K.m)}
      ${fin(K, [42, 33], [42, 38], [[50, 31], [57, 32.4], [60, 36], [56.6, 40], [49, 41]], p.band, Object.assign({}, G, { band: "#d6cdc4", open: 1 }))}
      ${K.eye(22, 26.4, 4.4, p.iris)}${K.mouth("M11.6,40 Q17.6,44.4 25.6,42 q1.2,-.4 1.6,-1.8")}${K.blush(30, 37.6, 3)}`;
  }

  DEEP.add({
    frilledshark: { box: [292, 96], art: (K) => frilledshark(K, false), mini: { box: [154, 100], art: (K) => frilledshark(K, true) } },
    goblinshark: { box: [198, 72], art: goblinshark },
    megamouth: { box: [192, 90], art: megamouth },
    lanternshark: { box: [130, 50], art: lanternshark },
    sixgill: { box: [196, 80], art: sixgill },
    ratfish: { box: [158, 80], art: ratfish },
    sunfish: { box: [124, 150], art: sunfish },
    opah: { box: [138, 112], art: opah },
    wolfeel: { box: [266, 100], art: (K) => wolfeel(K, false), mini: { box: [134, 100], art: (K) => wolfeel(K, true) } },
    lumpsucker: { box: [82, 70], art: lumpsucker },
    batfish: { box: [96, 62], art: batfish },
    tripodfish: { box: [128, 86], art: (K) => tripodfish(K, false), mini: { box: [128, 66], art: (K) => tripodfish(K, true) } },
    grenadier: { box: [154, 60], art: grenadier },
  });
})();
