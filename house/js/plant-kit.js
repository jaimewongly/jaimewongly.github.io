/* The house PLANT style: Storybook naturalist for plants (2026-12-30), the same hand as the sea creatures
 * (house/js/sea-kit.js, docs/playbooks/sea-creatures.md) so a plant and a coelacanth sit on one field-guide page.
 * The look: real plants in real proportions (a monstera is a monstera, a fern frond has paired leaflets on a rib),
 * one warm-brown outline #7a4e32, flat fills, no gradients, gloss or blur, never pure white (cream #fffdf8), and a
 * gentle woodblock texture the way fish get scales: leaf veins, a lighter half on each leaf, rib bands, speckles.
 * The playbook: docs/playbooks/plants.md. The study: house/js/plant-study.js, house/plant-sheet.html.
 *
 * window.PLANT_KIT = { hand({ mini, k }), PROF, G (house greens) }
 *   hand() returns SEA_KIT.hand(...) (P, F, L, C, Co, clip, outline, body, unite, taper, sm, cr, lerp...) plus:
 *     along(pts)                       a smooth curve you can walk: at(u) -> { p, T (along), nm (normal), ang }
 *     leafShape(rib, W, f)             a leaf's outline along a midrib (points base -> tip), W = its half width.
 *                                      f.shape: a PROF name (ovate, lance, elliptic, oblong, strap, paddle, obovate,
 *                                      petal, round, heart), f.turn (-1..1: one half narrower, the leaf turning),
 *                                      f.map (a point function, e.g. a 3/4 squash). Returns { d, R, A, B, hwA, hwB }
 *     leaf(rib, W, col, f)             a whole leaf: fill, f.light half (two-tone), pinnate veins (f.veins count,
 *                                      f.vein colour) or f.parallel lines (strap leaves), the midrib (f.rib),
 *                                      f.inside extra markings, outline (f.ow)
 *     frond(rachis, f)                 a fern frond: paired leaflets along an arching rib, ALL joined under ONE outer
 *                                      outline (no outline between leaflets); f: n (pairs), len(u), wk (leaflet width
 *                                      / length), ang (degrees off the rib), col, light, vein, rib, curl (a tip curl)
 *     fiddlehead(base, top, r, col, f) a crozier: a stalk that rolls up into a tight coil, with the coil groove
 *     petal(base, ang, len, w, col, f) one petal (a leafShape with f.band: a lighter inner band, f.veins: fine lines)
 *     ring(cx, cy, n, len, w, col, f)  n petals in radial symmetry (f.rot, f.tilt: the 3/4 squash, f.band, f.shape)
 *     tubeD(pts, w0, w1)               a tube outline with a domed end (cactus columns and arms)
 *     stem(pts, w0, w1, col, f)        a tapered stem or vine, outlined (f.ow); f.band: a lighter stripe down it
 *     pot(cx, y, w, h, kind)           { soil, front }: draw soil, then the plant, then front (the pot covers the
 *                                      stem bases, so the plant GROWS from the soil). kind: terracotta, celadon, cream,
 *                                      indigo, ochre, stone, basket (woven),
 *                                      bowl (a shallow terracotta bed); f.mound: a sand
 *                                      mound that heaps above the rim (f.moundIn: markings on it)
 *     speckle(x0, x1, y0, y1, step, col, r)   a calm scatter of dots (clip it inside a shape); fewer in the mini
 *     ribs(paths, col, w)              soft lines (cactus ribs, pitcher ridges, pad veins)
 *   Plus K.mini (the 70 px miniature: bolder strokes, fewer leaflets and veins) and K.m (stroke multiplier). */
(function () {
  "use strict";
  const SK = window.SEA_KIT;
  const { n, pt, lerp, cr, sm, resample, plen, table } = SK;

  // half-width profiles along a leaf (0 = base, 1 = tip), as a fraction of W
  const PROF = {
    ovate: table([[0, 0], [.05, .42], [.18, .82], [.36, 1], [.55, .92], [.75, .66], [.9, .34], [1, 0]]),
    lance: table([[0, 0], [.05, .34], [.2, .82], [.36, 1], [.6, .78], [.82, .42], [.95, .12], [1, 0]]),
    elliptic: table([[0, 0], [.06, .5], [.22, .88], [.45, 1], [.68, .92], [.86, .6], [.96, .24], [1, 0]]),
    oblong: table([[0, .5], [.12, .9], [.4, 1], [.7, .9], [.88, .6], [.97, .26], [1, 0]]),
    strap: table([[0, .62], [.15, .9], [.5, 1], [.8, .9], [.92, .7], [.98, .34], [1, 0]]),
    paddle: table([[0, 0], [.03, .3], [.14, .74], [.34, .96], [.55, 1], [.76, .88], [.9, .58], [.97, .24], [1, 0]]),
    obovate: table([[0, .26], [.3, .5], [.6, .86], [.8, 1], [.92, .82], [.98, .44], [1, 0]]),
    petal: table([[0, .16], [.18, .56], [.45, .9], [.68, 1], [.86, .84], [.96, .5], [1, 0]]),
    round: table([[0, .2], [.15, .66], [.4, .96], [.6, 1], [.8, .86], [.94, .52], [1, 0]]),
    heart: table([[0, .3], [.08, .9], [.22, 1], [.45, .9], [.7, .6], [.9, .26], [1, 0]]),
  };
  // the house greens: [fill, light half, vein / rib] — mid-tone true greens, never neon
  const G = {
    fern: ["#5b8e4c", "#80b064", "#3f6a3a"], fernBack: ["#4a7a41", "#679a52", "#36603a"],
    leaf: ["#4f8a55", "#74ab6c", "#36663f"], deep: ["#3f7550", "#5f9967", "#2f5a3e"],
    sage: ["#6a9478", "#90b89a", "#4b725a"], lime: ["#8fb855", "#b2d27a", "#62893b"],
  };

  // mix two #rrggbb colours (t = 0 a .. 1 b): for the woodblock highlight tones
  function mix(a, b, t) { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b);
    return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); }

  function hand(o = {}) {
    const K = Object.assign({}, SK.hand(o));
    K.bare = o.bare || "";   // the Conservatory room's picture: no pot, no water dish, no loose prop (see pot())
    const mini = K.mini, m = K.m, INK = K.INK, LW = K.FW * .82;
    const { F, L, clip, outline } = K;

    // a smooth curve through pts that can be walked by u (0..1)
    function along(pts, N = 64) {
      const P = resample(cr(pts, 14), N);
      const at = (u) => { const f = Math.max(0, Math.min(N, u * N)), i = Math.min(N - 1, Math.floor(f)), t = f - i, p = lerp(P[i], P[i + 1], t),
        a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 2)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, T = [tx / l, ty / l];
        return { p, T, nm: [-T[1], T[0]], ang: Math.atan2(T[1], T[0]) * 180 / Math.PI }; };
      return { P, at, N, len: plen(P), d: sm(pts, false) };
    }
    const off = (a, s, h) => [a.p[0] + a.nm[0] * s * h, a.p[1] + a.nm[1] * s * h];

    // ---------- leaves ----------
    function leafShape(rib, W, f = {}) {
      const R = along(rib, 48), prof = typeof f.shape === "function" ? f.shape : PROF[f.shape || "ovate"], tu = f.turn || 0;
      const hwA = (u) => W * prof(u) * (1 + tu), hwB = (u) => W * prof(u) * (1 - tu), N = f.N || (mini ? 16 : 26), A = [], B = [];
      for (let i = 1; i < N; i++) { const u = i / N, a = R.at(u); A.push(off(a, 1, hwA(u))); B.push(off(a, -1, hwB(u))); }
      const a0 = R.at(0), e = R.at(1), tip = [e.p[0] + e.T[0] * (f.tipX || 0), e.p[1] + e.T[1] * (f.tipX || 0)];
      let loop = prof(0) > .02 ? [off(a0, 1, hwA(0))].concat(A, [tip], B.slice().reverse(), [off(a0, -1, hwB(0))]) : [a0.p].concat(A, [tip], B.slice().reverse());
      if (f.map) loop = loop.map(f.map);
      return { d: sm(loop), R, A, B, hwA, hwB, tip, map: f.map || ((q) => q) };
    }
    // the lighter half (side +1 = the A side), a polygon pushed outside the edge (the leaf clips it)
    function halfD(S, side = 1) {
      const pts = [], N = 30;
      for (let i = 0; i <= N; i++) { const u = i / N; pts.push(S.R.at(u).p); }
      pts.push(S.tip);
      for (let i = N; i >= 0; i--) { const u = i / N, a = S.R.at(u); pts.push(off(a, side, (side > 0 ? S.hwA(u) : S.hwB(u)) * 1.4 + 2)); }
      return "M" + pts.map((q) => pt(S.map(q))).join(" L") + "Z";
    }
    // pinnate side veins: from the midrib out towards the edge, leaning to the tip
    function veinD(S, nv, f = {}) {
      let d = ""; const slant = f.slant != null ? f.slant : .13, reach = f.reach || .84, u0 = f.v0 != null ? f.v0 : .1, u1 = f.v1 || .86;
      for (let i = 0; i < nv; i++) { const u = u0 + (u1 - u0) * (i + .5) / nv;
        for (const s of [1, -1]) { if (f.side && f.side !== s) continue; const a = S.R.at(u), u2 = Math.min(.97, u + slant), b = S.R.at(u2), hw = s > 0 ? S.hwA : S.hwB;
          const end = off(b, s, hw(u2) * reach), c = lerp(off(a, s, hw(u) * .55), a.p, .1);
          d += `M${pt(S.map(a.p))} Q${pt(S.map(c))} ${pt(S.map(end))} `; } }
      return d;
    }
    // parallel veins (strap leaves: orchids, lilies, grasses): n lines each side running with the midrib
    function parallelD(S, nv) { let d = ""; for (let i = 1; i <= nv; i++) for (const sd of [1, -1]) { const q = [];
        for (let j = 0; j <= 14; j++) { const u = .04 + .88 * j / 14, a = S.R.at(u); q.push(S.map(off(a, sd, (sd > 0 ? S.hwA(u) : S.hwB(u)) * i / (nv + 1)))); }
        d += sm(q, false) + " "; } return d; }
    function midribD(S, to = .93) { const q = []; for (let i = 0; i <= 20; i++) q.push(S.map(S.R.at(to * i / 20).p)); return sm(q, false); }
    function leaf(rib, W, col, f = {}) {
      const S = leafShape(rib, W, f); let inside = "";
      if (f.light) inside += F(halfD(S, f.lightSide || 1), f.light);
      if (f.inside) inside += typeof f.inside === "function" ? f.inside(S) : f.inside;
      if (f.parallel) inside += L(parallelD(S, mini ? Math.ceil(f.parallel * .5) : f.parallel), f.vein || INK, (mini ? 1.1 : .8) * (f.vw || 1), .7);
      const nv = f.veins == null ? 5 : f.veins, nvm = mini ? Math.ceil(nv * .55) : nv;
      if (nvm) { const a = S.R.at(.5), tq = S.map([a.p[0] + a.T[0] * 1.15, a.p[1] + a.T[1] * 1.15]), t0 = S.map(a.p);
        inside += carve(veinD(S, nvm, f), f.vein || INK, mix(col, f.light || "#fffdf8", .8), [tq[0] - t0[0], tq[1] - t0[1]], (mini ? 1.25 : 1.05) * (f.vw || 1), .85); }
      // woodblock texture (big only): fine in-between veins, and a calm fleck field in the light tone
      if (!mini && nv && f.tex !== false) inside += L(veinD(S, nv, Object.assign({}, f, { v0: (f.v0 != null ? f.v0 : .1) + (.76 / nv) * .5, reach: (f.reach || .84) * .62 })), f.vein || INK, .6, .45);
      if (!mini && f.tex !== false && f.light) { const xs = S.A.concat(S.B).map((q) => S.map(q)), x0 = Math.min(...xs.map((q) => q[0])), x1 = Math.max(...xs.map((q) => q[0])), y0 = Math.min(...xs.map((q) => q[1])), y1 = Math.max(...xs.map((q) => q[1]));
        inside += speckle(x0, x1, y0, y1, f.fleck || 5.2, f.light, .62, .55); }
      if (f.rib !== false) inside += L(midribD(S), f.rib || f.vein || INK, (mini ? 1.6 : 1.25) * (f.rw || 1), .95);
      if (f.edge !== false) inside += edgeBand(S, col, f.light, f);
      return F(S.d, col) + clip(S.d, inside) + outline(S.d, (f.ow || LW));
    }

    // ---------- the woodblock layer (the plant answer to the fish's scale arcs) ----------
    // carve(d, col, hi, T): a carved line: the dark groove (col) with a light ridge (hi) beside it, shifted by T
    // ([dx, dy], about 1 unit), like the light arc inside each fish scale. The ridge is left out in the miniature.
    const carve = (d, col, hi, T, w = .95, op = .85) => (mini ? "" : `<path d="${d}" fill="none" stroke="${hi}" stroke-width="${n(w * .8)}" stroke-linecap="round" opacity="${n(op * .9)}" transform="translate(${n(T[0])},${n(T[1])})"/>`) + L(d, col, w * (mini ? 1.3 : 1), op);
    // the inked edge band: a lighter line just inside the leaf's edge (both halves, stopping short of base and tip)
    function edgeBand(S, col, light, f = {}) {
      const k = f.edgeK || (mini ? .74 : .83), a = [], b = [];
      for (let i = 0; i <= 22; i++) { const u = .08 + .82 * i / 22, q = S.R.at(u); a.push(S.map(off(q, 1, S.hwA(u) * k))); b.push(S.map(off(q, -1, S.hwB(u) * k))); }
      const ls = f.lightSide || 1, hiDark = f.edgeHi || mix(col, light || "#fffdf8", .62), hiLight = mix(light || col, "#fffdf8", .38);
      const w = (mini ? 1.15 : .95) * (f.ew || 1);
      return L(sm(a, false), ls > 0 && light ? hiLight : hiDark, w, .85) + L(sm(b, false), ls < 0 && light ? hiLight : hiDark, w, .85);
    }
    // the inked band inside any closed outline given as points: the points pulled k of the way from c
    const insetLine = (pts, c, k, col, w = .95, op = .85) => L(sm(pts.map((q) => lerp(c, q, k)), false), col, w * (mini ? 1.2 : 1), op);

    // a fern frond, SILHOUETTE FIRST (round 2): one tapering feather ribbon whose edge is cut into leaflet lobes
    // (alternate, leaning to the tip, never a row of legs), one outline; inside, a carved vein to each lobe tip, the
    // light half, the rib. f: w (half width), n (lobes a side), depth (how deep the cuts go), lean, prof, col, light, vein
    function frond2(rachis, f = {}) {
      const R = along(rachis, 90), nL = Math.max(4, Math.round((f.n || 14) * (mini ? .5 : 1))), dep = (f.depth || .52) * (mini ? .55 : 1);
      const prof = f.prof || table([[0, .3], [.12, .78], [.35, 1], [.62, .9], [.84, .55], [1, 0]]), W = (f.w || 8) * (mini ? 1.18 : 1), lean = f.lean != null ? f.lean : .55;
      const col = f.col || G.fern[0], light = f.light || G.fern[1], vein = f.vein || G.fern[2], u0 = .04;
      const side = (s) => { const pts = [], tips = []; const sh = s > 0 ? 0 : .5;
        for (let i = 0; i < nL; i++) { const un = u0 + (.97 - u0) * (i + sh) / (nL + .5), ut = u0 + (.97 - u0) * (i + sh + .62) / (nL + .5);
          const an = R.at(un), at = R.at(Math.min(.985, ut)), hn = W * prof(un) * (1 - dep), ht = W * prof(Math.min(1, ut));
          const tip = [at.p[0] + at.nm[0] * s * ht + at.T[0] * ht * lean, at.p[1] + at.nm[1] * s * ht + at.T[1] * ht * lean];
          pts.push(off(an, s, hn)); pts.push(lerp(off(an, s, hn), tip, .55).map((v, j) => v + at.nm[j] * s * ht * .12)); pts.push(tip); tips.push([at, tip]); }
        return { pts, tips }; };
      const A = side(1), B = side(-1), e = R.at(1), tip = [e.p[0] + e.T[0] * 2, e.p[1] + e.T[1] * 2];
      const d = sm([R.at(0).p].concat(A.pts, [tip], B.pts.slice().reverse()));
      let inside = "";
      const ls = f.lightSide || 1, hp = [];
      for (let i = 0; i <= 30; i++) hp.push(R.at(i / 30).p); for (let i = 30; i >= 0; i--) { const a = R.at(i / 30); hp.push(off(a, ls, W * 1.6 + 2)); }
      inside += F("M" + hp.map(pt).join(" L") + "Z", light);
      // carved leaflet veins: from the rib out to each lobe tip (a groove and a light ridge)
      const vd = (T) => T.map(([a, t]) => `M${pt(a.p)} Q${pt(lerp(a.p, t, .5).map((v, j) => v - a.T[j] * 1.2))} ${pt(lerp(a.p, t, .82))}`).join(" ");
      const hiTone = mix(col, light, .75), hiL = mix(light, "#fffdf8", .4), Tsh = [R.at(.5).T[0] * 1, R.at(.5).T[1] * 1];
      if (!mini) { inside += carve(vd(ls > 0 ? B.tips : A.tips), vein, hiTone, Tsh, .85, .8) + carve(vd(ls > 0 ? A.tips : B.tips), vein, hiL, Tsh, .85, .7); }
      inside += L(sm(R.P.filter((_, i) => i % 6 === 0 && i <= R.N * .95), false), vein, mini ? 1.5 : 1.3, .95);
      return F(d, col) + clip(d, inside) + outline(d, f.ow || LW * .9);
    }

    // ---------- ferns ----------
    // a frond: leaflets (pinnae) in pairs along the rachis, one outer outline round the lot. The FERN LESSON: an
    // outline round every leaflet, or hundreds of thin spikes, turns a fern into a hairy scribble; few, broad,
    // slightly overlapping leaflets under one outline read as a fern big and tiny.
    function frond(rachis, f = {}) {
      const R = along(rachis, 80), np = Math.max(5, Math.round((f.n || 18) * (mini ? .55 : 1))), u0 = f.u0 != null ? f.u0 : .06;
      const lenF = f.len || ((u) => 9 * table([[0, .5], [.2, .9], [.5, 1], [.8, .7], [1, .25]])(u)), wk = (f.wk || .34) * (mini ? 1.12 : 1), ang = (f.ang || 70) * Math.PI / 180;
      const parts = [], ribs = []; const col = f.col || G.fern[0], light = f.light || G.fern[1], vein = f.vein || G.fern[2];
      for (let i = 0; i < np; i++) {
        const u = u0 + (.985 - u0) * i / (np - 1);
        for (const s of [1, -1]) { const a = R.at(u + (s < 0 ? (f.stagger || .012) : 0)), l = lenF(u) * (mini ? 1.15 : 1);
          if (l < .6) continue;
          const ca = Math.cos(ang), sa = Math.sin(ang), dir = [a.T[0] * ca + a.nm[0] * s * sa, a.T[1] * ca + a.nm[1] * s * sa];
          const e = [a.p[0] + dir[0] * l + a.T[0] * l * .12, a.p[1] + dir[1] * l + a.T[1] * l * .12], mid = [a.p[0] + dir[0] * l * .5 + a.T[0] * l * .02, a.p[1] + dir[1] * l * .5 + a.T[1] * l * .02];
          const S = leafShape([a.p, mid, e], l * wk, { shape: f.pinna || "oblong", N: mini ? 8 : 12 });
          parts.push([S.d, s === (f.lightSide || 1) ? light : col]);
          if (!mini && l > 4) ribs.push(midribD(S, .8)); } }
      // the rib itself, a thin taper, joined into the same silhouette
      const rw = (f.rw || 2.2) * (mini ? 1.25 : 1), rp = R.P.filter((_, i) => i % 4 === 0 && i <= R.N * .94);
      parts.unshift([K.taperD(rp, rw, rw * .35), f.ribFill || col]);
      let s = K.unite(parts, (f.ow || LW) * .5);
      if (ribs.length) s += L(ribs.join(" "), vein, .8, .55);
      s += L(sm(rp, false), vein, (mini ? 1.5 : 1.15), .9);
      return s;
    }
    // a fiddlehead: a stalk from base to top that rolls into a tight coil (r = the coil's radius). f.dir: 1 coils
    // clockwise (towards +x), -1 the other way
    function fiddlehead(base, top, r, col, f = {}) {
      const dir = f.dir || 1, pts = [base, lerp(base, top, .5).map((v, i) => v + (i ? 0 : dir * r * .25)), top];
      const T = Math.atan2(top[1] - lerp(base, top, .5)[1], top[0] - lerp(base, top, .5)[0]);
      // the coil: from the top of the stalk, curl over towards dir and spiral inwards
      const c = [top[0] + dir * r * Math.cos(T + Math.PI / 2) * -1, top[1] + dir * r * Math.sin(T + Math.PI / 2) * -1];
      let a0 = Math.atan2(top[1] - c[1], top[0] - c[0]); const coil = [];
      for (let i = 1; i <= 24; i++) { const t = i / 24, a = a0 - dir * t * Math.PI * 1.55, rr = r * (1 - t * .7); coil.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]); }
      const w0 = (f.w || r * .55) * (mini ? 1.15 : 1);
      const d = K.taperD(pts.concat(coil), w0, w0 * .42);
      const groove = L(sm(coil.slice(3).map((q) => lerp(q, c, .3)), false), f.groove || G.fern[2], mini ? 1.3 : 1, .8);
      return F(d, col) + clip(d, groove + (f.light ? L(sm(pts, false), f.light, w0 * .35, .8) : "")) + outline(d, LW);
    }

    // ---------- flowers ----------
    function petal(base, ang, len, w, col, f = {}) {
      const a = ang * Math.PI / 180, dir = [Math.cos(a), Math.sin(a)], bend = f.bend || 0, nm = [-dir[1], dir[0]];
      const rib = [base, [base[0] + dir[0] * len * .5 + nm[0] * bend * len, base[1] + dir[1] * len * .5 + nm[1] * bend * len], [base[0] + dir[0] * len, base[1] + dir[1] * len]];
      const S = leafShape(rib, w, { shape: f.shape || "petal", map: f.map, turn: f.turn });
      let inside = "";
      if (f.band) { const B = leafShape(rib.map((q) => lerp(base, q, f.bandK || .62)), w * (f.bandW || .7), { shape: f.shape || "petal", map: f.map }); inside += F(B.d, f.band); }
      if (f.inside) inside += typeof f.inside === "function" ? f.inside(S) : f.inside;
      const nv = f.veins == null ? 0 : (mini ? Math.ceil(f.veins / 2) : f.veins);
      if (nv) { let v = ""; for (let i = 0; i < nv; i++) { const s = (i + .5) / nv * 2 - 1, pts = []; for (let j = 0; j <= 8; j++) { const u = .08 + .72 * j / 8, q = S.R.at(u); pts.push(S.map(off(q, 1, s * S.hwA(u) * .62))); } v += sm(pts, false) + " "; }
        inside += L(v, f.vein || INK, mini ? 1.1 : .8, .6); }
      // the woodblock edge band on petals too (big only: a small petal stays clean)
      if (!mini && f.edge !== false && len > 9) inside += edgeBand(S, col, null, { edgeHi: f.edgeHi || mix(col, "#fffdf8", .5), edgeK: .8, ew: .85 });
      return F(S.d, col) + clip(S.d, inside) + outline(S.d, f.ow || LW * .9);
    }
    // n petals round a centre; f.tilt squashes the flower to a 3/4 view (petals drawn back to front)
    function ring(cx, cy, nP, len, w, col, f = {}) {
      const tilt = f.tilt || 1, rot = f.rot || -90, map = (q) => [q[0], cy + (q[1] - cy) * tilt];
      const list = []; for (let i = 0; i < nP; i++) { const a = rot + 360 * i / nP; list.push(a); }
      list.sort((a, b) => Math.sin(a * Math.PI / 180) - Math.sin(b * Math.PI / 180));
      return list.map((a) => petal([cx, cy], a, len, w, col, Object.assign({}, f, { map }))).join("");
    }

    // ---------- stems, pots, textures ----------
    const stem = (pts, w0, w1, col, f = {}) => { const d = K.taperD(pts, w0 * (mini ? 1.15 : 1), w1 * (mini ? 1.15 : 1));
      return F(d, col) + (f.band ? clip(d, L(sm(pts, false).replace(/^M/, "M"), f.band, Math.max(.8, w1 * .45), .85)) : "") + outline(d, f.ow || LW * .85); };
    // a tube with a round, domed end (cactus columns and arms, buds): like taperD, but the tip is a half circle
    function tubeD(pts, w0, w1) {
      const d = cr(pts, 4), A = [], B = [];
      d.forEach((p, i) => { const a = d[Math.max(0, i - 1)], b = d[Math.min(d.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / (d.length - 1)) / 2;
        A.push([p[0] - dy / l * w, p[1] + dx / l * w]); B.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
      const e = d[d.length - 1], g = d[d.length - 2], l = Math.hypot(e[0] - g[0], e[1] - g[1]) || 1, T = [(e[0] - g[0]) / l, (e[1] - g[1]) / l], nm = [-T[1], T[0]], r = w1 / 2, cap = [];
      for (let k = 1; k < 8; k++) { const a = Math.PI * k / 8; cap.push([e[0] + nm[0] * r * Math.cos(a) + T[0] * r * Math.sin(a), e[1] + nm[1] * r * Math.cos(a) + T[1] * r * Math.sin(a)]); }
      return sm(A.concat(cap, B.reverse()));
    }
    const speckle = (x0, x1, y0, y1, step, col, r = .9, op = .7) => { let s = "", row = 0; step *= mini ? 1.6 : 1;
      for (let y = y0; y <= y1; y += step * .87, row++) for (let x = x0 + (row % 2 ? step / 2 : 0); x <= x1; x += step) { const j = ((Math.round(x * 7 + y * 13) % 5) - 2) * step * .12; s += K.C(x + j, y - j * .6, r * (mini ? 1.3 : 1), col, op); }
      return s; };
    const ribs = (ds, col, w = 1.2, op = .75) => ds.map((d) => L(d, col, w * (mini ? 1.3 : 1), op)).join("");

    const POTS = {
      terracotta: { body: "#c4734c", shade: "#a85e3b", light: "#d99069", rim: "#d1835a", dot: "#a85e3b" },
      celadon: { body: "#7fa89a", shade: "#668f82", light: "#a3c4b8", rim: "#8db5a8", dot: "#5f877a" },
      cream: { body: "#eadfc6", shade: "#d3c4a3", light: "#f6efdf", rim: "#f0e6cf", dot: "#c9b48c" },
      indigo: { body: "#4f6a92", shade: "#40597c", light: "#7690b6", rim: "#5d79a2", dot: "#3a5172" },
      ochre: { body: "#d2a456", shade: "#b5873f", light: "#e3c27e", rim: "#dbb067", dot: "#b5873f" },
      stone: { body: "#a9a194", shade: "#8f877b", light: "#c4bdb0", rim: "#b8b0a3", dot: "#857d70" },
      basket: { body: "#c9a26a", shade: "#a8823a", light: "#e0c48e", rim: "#b8904f", dot: "#a8823a" },
      bowl: { body: "#c4734c", shade: "#a85e3b", light: "#d99069", rim: "#d1835a", dot: "#a85e3b" },
    };
    // basket weave: rows of short arcs offset by half a stake (a woven texture, never stripes)
    function weave(cx, t, y0, y1, c) { let d = "", h = ""; const rs = mini ? 6 : 4.2; let r = 0;
      for (let y = y0 + rs * .6; y < y1 - 1; y += rs, r++) for (let x = cx - t + (r % 2 ? rs : 0); x < cx + t; x += rs * 2) { d += `M${n(x)},${n(y)} q${n(rs)},${n(-rs * .55)} ${n(rs * 2)},0 `; h += `M${n(x + rs * .4)},${n(y - rs * .12)} q${n(rs * .6)},${n(-rs * .34)} ${n(rs * 1.2)},0 `; }
      return L(h, c.light, mini ? 1.2 : .9, .8) + L(d, c.shade, mini ? 1.3 : 1, .9); }
    // a pot: top of the rim at y, w wide, h tall from the rim top to the foot. Returns { soil, front, top }:
    // soil (draw first), then the plant (stems start in the soil), then front (covers the stem bases)
    function pot(cx, y, w, h, kind = "terracotta", f = {}) {
      // BARE (the Conservatory room, hand({ bare: "loam" | "sand" })): no pot. The plant grows from a low heap of the bed's
      // own earth at the rim line (it blends into the room's ground), and a marker tells the room where the soil is.
      // A hanging plant keeps its pot or basket: that is where it really lives, on its chain.
      if (o.bare && !o.hangs) {
        const sand = o.bare === "sand" || !!f.mound, t = w / 2 * (sand ? 1.16 : 1.1), yt = y + 1.2 - (f.mound ? Math.min(f.mound * .45, 7) : 0), yb = y + 6.5;
        const md = `M${n(cx - t)},${n(yb)} C${n(cx - t * .7)},${n(yt + 2.6)} ${n(cx - t * .35)},${n(yt)} ${n(cx)},${n(yt)} C${n(cx + t * .35)},${n(yt)} ${n(cx + t * .7)},${n(yt + 2.6)} ${n(cx + t)},${n(yb)}Z`;
        const moss = o.bare === "moss", col = sand ? "#dcbc84" : moss ? "#6f9a4e" : "#6b4a34", top = sand ? "#ead1a0" : moss ? "#8fb565" : "#86ac5c";
        const lip = sand ? F(`M${n(cx - t * .62)},${n(yt + 1.6)} C${n(cx - t * .3)},${n(yt - .2)} ${n(cx + t * .3)},${n(yt - .2)} ${n(cx + t * .62)},${n(yt + 1.6)} C${n(cx + t * .3)},${n(yt + 1)} ${n(cx - t * .3)},${n(yt + 1)} ${n(cx - t * .62)},${n(yt + 1.6)}Z`, top)
          : F(`M${n(cx - t * .86)},${n(yt + 3.2)} C${n(cx - t * .5)},${n(yt - .4)} ${n(cx + t * .5)},${n(yt - .4)} ${n(cx + t * .86)},${n(yt + 3.2)} C${n(cx + t * .5)},${n(yt + 2.2)} ${n(cx - t * .5)},${n(yt + 2.2)} ${n(cx - t * .86)},${n(yt + 3.2)}Z`, top);
        const front = F(md, col) + lip + `<path d="M${n(cx - t)},${n(yb)} C${n(cx - t * .7)},${n(yt + 2.6)} ${n(cx - t * .35)},${n(yt)} ${n(cx)},${n(yt)} C${n(cx + t * .35)},${n(yt)} ${n(cx + t * .7)},${n(yt + 2.6)} ${n(cx + t)},${n(yb)}" fill="none" stroke="${INK}" stroke-width="${n(K.OW * .62)}" stroke-linecap="round"/>`
          + `<g class="soil" data-y="${n(yb - 1)}" data-x0="${n(cx - t)}" data-x1="${n(cx + t)}"></g>`;
        return { soil: "", front, top: y, soilY: y + 2.2 };
      }
      const c = POTS[kind] || POTS.terracotta, rh = kind === "bowl" ? h * .3 : Math.min(11, h * .2), t = w / 2, b = kind === "bowl" ? t * .72 : t * .76;
      const sy = y + 2.2, soilD = `M${n(cx - t + 2.4)},${n(sy)} Q${n(cx)},${n(sy - 4.6)} ${n(cx + t - 2.4)},${n(sy)} Q${n(cx)},${n(sy + 3.4)} ${n(cx - t + 2.4)},${n(sy)}Z`;
      if (f.mound) { const md = `M${n(cx - t + 2)},${n(y + 2)} C${n(cx - t * .55)},${n(y - f.mound)} ${n(cx + t * .55)},${n(y - f.mound)} ${n(cx + t - 2)},${n(y + 2)}Z`;
        return pot(cx, y, w, h, kind, Object.assign({}, f, { mound: 0, _soil: F(md, f.soil || "#d9b77e") + outline(md, K.OW * .7) + (f.moundIn ? clip(md, f.moundIn) : "") })); }
      const soil = f._soil || F(soilD, f.soil || "#6b4a34") + (mini ? "" : K.C(cx - t * .4, sy - .6, 1, "#8a6448") + K.C(cx + t * .3, sy - 1.2, .9, "#8a6448") + K.C(cx + t * .05, sy + .4, .8, "#8a6448"));
      const yb = y + h, body = kind === "bowl" ? `M${n(cx - t + 1)},${n(y + rh)} C${n(cx - t + 1)},${n(yb - 2)} ${n(cx - b)},${n(yb)} ${n(cx - b + 4)},${n(yb)} H${n(cx + b - 4)} C${n(cx + b)},${n(yb)} ${n(cx + t - 1)},${n(yb - 2)} ${n(cx + t - 1)},${n(y + rh)}Z`
        : `M${n(cx - t + 1.4)},${n(y + rh)} L${n(cx - b)},${n(yb - 1.5)} Q${n(cx - b)},${n(yb)} ${n(cx - b + 2)},${n(yb)} H${n(cx + b - 2)} Q${n(cx + b)},${n(yb)} ${n(cx + b)},${n(yb - 1.5)} L${n(cx + t - 1.4)},${n(y + rh)}Z`;
      const rim = `M${n(cx - t)},${n(y + 1.4)} Q${n(cx - t)},${n(y)} ${n(cx - t + 1.4)},${n(y)} H${n(cx + t - 1.4)} Q${n(cx + t)},${n(y)} ${n(cx + t)},${n(y + 1.4)} V${n(y + rh - 1.2)} Q${n(cx + t)},${n(y + rh)} ${n(cx + t - 1.4)},${n(y + rh)} H${n(cx - t + 1.4)} Q${n(cx - t)},${n(y + rh)} ${n(cx - t)},${n(y + rh - 1.2)}Z`;
      const inner = F(`M${n(cx + t * .42)},${n(y + rh)} L${n(cx + b * .5)},${n(yb)} H${n(cx + b)} L${n(cx + t - 1.4)},${n(y + rh)}Z`, c.shade)
        + (f.band !== false ? L(`M${n(cx - t)},${n(y + rh + (h - rh) * .42)} Q${n(cx)},${n(y + rh + (h - rh) * .48)} ${n(cx + t)},${n(y + rh + (h - rh) * .42)}`, c.shade, 1.3 * (mini ? 1.2 : 1), .8) : "")
        + (kind === "basket" ? weave(cx, t, y + rh, yb, c) : mini ? "" : speckle(cx - t, cx + t, y + rh + 2, yb - 2, 6.5, c.dot, .7, .5));
      const front = `<ellipse cx="${n(cx)}" cy="${n(yb + .6)}" rx="${n(b + 5)}" ry="2.2" fill="#5a3e2a" opacity=".16"/>` + F(body, c.body) + clip(body, inner) + outline(body, K.OW * .72)
        + F(rim, c.rim) + clip(rim, L(`M${n(cx - t + 3)},${n(y + rh * .4)} H${n(cx + t * .2)}`, c.light, 1.4, .9) + F(`M${n(cx + t * .55)},${n(y)} H${n(cx + t)} V${n(y + rh)} H${n(cx + t * .55)}Z`, c.shade, .7)) + outline(rim, K.OW * .72);
      return { soil, front, top: y, soilY: sy };
    }

    return Object.assign(K, { mix, carve, edgeBand, insetLine, frond2, tubeD, along, leafShape, halfD, veinD, parallelD, midribD, leaf, frond, fiddlehead, petal, ring, stem, speckle, ribs, pot, PROF, G, POTS });
  }

  window.PLANT_KIT = { hand, PROF, G, mix };
})();
