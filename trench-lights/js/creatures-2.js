/* Trench Lights deep-sea friends, group 2: glowing and strange small fish. The drawings only: each one's name, fact, tier, zone and size are
 * in creatures.js (LIST). Read docs/playbooks/sea-creatures.md first. Each drawing is art(K) in the house sea style,
 * Storybook naturalist (K = SEA_KIT.hand({ mini }), house/js/sea-kit.js): its own natural box [w, h], nose to the left.
 * Every fish here wears the woodblock scales; glows are flat photophores (K.glow); teeth are few, round and ON the jaw. */
(function () {
  "use strict";
  const DEEP = window.MUSEUM_DEEP; if (!DEEP) return;

  // ---- this group's little helpers ----
  // photophores at points [x, y, k]
  const lights = (K, pts, r, col, core) => pts.map(([x, y, k]) => K.glow(x, y, r * (k || 1), col, core)).join("");
  // y on a polyline at x (for rows of lights along a belly)
  const yAt = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return pts[pts.length - 1][1]; };
  const row = (pts, x0, x1, step, dy, k) => { const o = []; for (let x = x0; x <= x1 + .01; x += step) o.push([x, yAt(pts, x) + dy, k]); return o; };
  // a point near a ribbon's spine: dx along it, dy across it (towards the belly)
  const loc = (a, dx, dy) => [a.p[0] + a.T[0] * dx + a.nm[0] * dy, a.p[1] + a.T[1] * dx + a.nm[1] * dy];
  // a long fin along a ribbon's back (side -1) or belly (1), from u0 to u1, hf(t) tall: drawn behind the body
  function along(K, R, side, u0, u1, hf, col, f) {
    const base = [], out = [], N = Math.max(6, Math.round((u1 - u0) * (K.mini ? 30 : 60)));
    for (let i = 0; i <= N; i++) { const u = u0 + (u1 - u0) * i / N, a = R.at(Math.min(.999, u)), e = side < 0 ? a.top : a.bot, h = hf(i / N);
      base.push([e[0] - a.nm[0] * side * 1.6, e[1] - a.nm[1] * side * 1.6]); out.push([e[0] + a.nm[0] * side * h, e[1] + a.nm[1] * side * h]); }
    return K.ridge(base, out, col, f);
  }
  // a ribbon's markings: the band between fractions f0..f1 across it (0 = back, 1 = belly), the whole length
  const strip = (K, R, f0, f1) => { const A = [], B = []; for (let i = 0; i <= 40; i++) { const a = R.at(i / 40 * 1.04 - .02); A.push(K.lerp(a.top, a.bot, f0)); B.push(K.lerp(a.top, a.bot, f1)); } return K.sm(A.concat(B.reverse())); };
  const hump = (lo, hi, p = 1) => (t) => lo + (hi - lo) * Math.pow(Math.sin(Math.PI * Math.min(.98, .04 + t * .94)), p);

  // ---- the hatchetfish: thin as a coin, a deep silver blade of a belly tapering to a narrow tail, a big eye looking
  // up, a little upturned mouth, and its row of lights all along the keel ----
  const hatchetfish = { box: [112, 92], art(K) {
    const SV = "#bccbe2", BK = "#5f78a8", LT = "#e6edf6", VI = "#a99be0", FIN = "#a9b4de", BAND = "#cdd5ef", RIB = "#6670a8", SC = "#9aabcd", HI = "#dbe3f1";
    const B = K.sm([[10, 28], [16, 18], [30, 13], [48, 14], [64, 19], [78, 28], [90, 35], [96, 37], [96, 45], [88, 47], [79, 50.5], [67, 60], [53, 72], [39, 81], [27, 82], [18, 75], [12, 60], [9.5, 43]]);
    const keel = [[13, 62], [18, 72.5], [26, 78.5], [36, 78.5], [47, 72], [58, 64], [69, 56], [80, 49], [90, 45]];
    const L = K.mini ? row(keel, 18, 78, 12, -.5) : row(keel, 16, 84, 6.2, -.2);
    const ff = { band: BAND, rib: RIB };
    return `${K.fin([95, 37], [95, 45], [[100, 30], [106, 24.5], [111, 27], [108, 35.5], [105, 41], [108, 46.5], [111, 55], [106, 57.5], [100, 52]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([50, 14.6], [64, 19.4], [[51, 8], [55, 4], [61, 4.6], [66, 9], [68, 16]], FIN, ff)}
      ${K.P("M80,30 C81,25 85,24 87,26 C86,28.5 85.5,31 85.5,33Z", FIN, K.FW)}
      ${K.fin([70, 56], [84, 48.6], [[70, 63], [75, 66], [83, 63.5], [88, 57.5], [89, 51]], FIN, ff)}
      ${K.body(B, SV, `${K.F("M0,0 H110 V33 C84,25 50,22 0,25Z", BK)}${K.F("M0,52 C34,52 66,46 104,40 V100 H0Z", LT)}${K.F("M30,36 C54,35 76,36 96,40 L96,42.5 C76,39 54,38.5 30,39.5Z", VI, .55)}
        ${K.clip("M33,0 H112 V100 H33Z", K.scales(34, 96, 12, 84, 2.9, SC, HI))}${K.lateral([[34, 30], [58, 30], [80, 34], [94, 40]], LT)}`)}
      ${K.outline("M30,19 C36,34 36,56 29,73", 1.9 * K.m)}
      ${K.fin([38, 45], [38, 49], [[44, 43], [51, 45], [54, 49], [50, 53], [44, 54]], "#c9d1ee", { band: "#e0e5f5", rib: RIB, open: 1 })}
      ${lights(K, L, K.mini ? 2.8 : 1.9, "#8ff3ff", "#f6ffff")}
      ${K.eye(23.5, 28, 5, "#d6e4f4")}${K.mouth("M9.8,34 Q11.6,39 16.4,40.5")}${K.blush(26, 42, 3.2)}`;
  } };

  // ---- the viperfish: a long steel-blue fish whose lower teeth are too long to fit inside, so they stand up outside
  // its mouth (a few, round and neat), a lit fishing ray over its head, and lights along its tummy ----
  const viperfish = { box: [152, 68], art(K) {
    const BL = "#4d88ad", BK = "#35658e", LT = "#a9d2e4", TQ = "#62d2c8", FIN = "#76aed0", BAND = "#a2cde6", RIB = "#30628a", SC = "#3b6f96", HI = "#79acd0";
    const B = "M8,31 C10,23 18,19 30,19 C52,19 84,26 112,31 C122,33 130,34 136,34.5 L136,41.5 C126,42 116,43 106,44 C80,47 54,51 34,51 C20,51 10,48 4,42 C14,41 24,39.5 30,37 C24,35 15,33 8,31Z";
    const MO = "M8,31 C15,33 24,35 30,37 C24,39.5 14,41 4,42 C3.6,37 5,33.4 8,31Z";
    const up = K.bez([8, 31], [15, 33], [24, 35], [30, 37]), lo = K.bez([4, 42], [14, 41], [24, 39.5], [30, 37]);
    const belly = [[34, 51], [54, 51], [80, 47], [106, 44], [134, 41.5]];
    const L = K.mini ? row(belly, 44, 116, 18, -3.4) : row(belly, 40, 126, 7, -3);
    const ff = { band: BAND, rib: RIB };
    return `${K.L("M46,20 C44,12 36,7 25,7.4", K.INK, (2.6 + 2) * (K.mini ? 1.3 : 1))}${K.L("M46,20 C44,12 36,7 25,7.4", "#a2cde6", 2.6 * (K.mini ? 1.3 : 1))}${K.glow(22.5, 7.4, 2.1, "#9ff0ff", "#f2fdff")}
      ${K.fin([134, 34.5], [134, 41.5], [[139, 28], [145, 22], [150, 24], [146, 33], [143, 38], [146, 43], [150, 52], [145, 54], [139, 48]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([42, 19.6], [54, 20.6], [[43, 13], [47, 10.5], [53, 11.5], [57, 16]], FIN, ff)}
      ${K.P("M110,30.6 C111,26 116,25 118,27.5 C117,29.4 116.6,31 116.6,32.4Z", FIN, K.FW)}
      ${K.fin([102, 44.4], [118, 42.4], [[102, 51], [108, 54], [116, 52.4], [122, 46.6]], FIN, ff)}
      ${K.F(MO, "#2e2a44")}${K.clip(MO, K.F("M0,40 C10,38 22,38 32,37 V50 H0Z", "#e08aa0"))}
      ${K.body(B, BL, `${K.F("M0,0 H150 V33 C110,29 60,24 0,25Z", BK)}${K.F("M0,45 C40,49 90,44 150,39 V70 H0Z", LT)}${K.F("M34,38 C70,40 110,38 140,37 L140,39.4 C110,40.6 70,42.6 34,41Z", TQ, .55)}
        ${K.clip("M40,0 H152 V70 H40Z", K.scales(41, 136, 17, 53, 2.8, SC, HI))}${K.lateral([[40, 32], [80, 33], [112, 35], [134, 37.6]], "#cfe6f1")}`)}
      ${K.outline("M37,22.5 C42,31 42,42 36,49", 1.9 * K.m)}
      ${K.teeth(lo, 2, 9.5, 6, .06, .5, [12, 24])}${K.teeth(up, 2, 3.8, 3, .14, .6, [14, 46])}
      ${K.fin([42, 43], [42, 47], [[48, 42], [55, 44], [58, 48], [54, 51], [48, 51]], "#9fcbe4", { band: "#c4e1f0", rib: RIB, open: 1 })}
      ${lights(K, L, K.mini ? 2 : 1.3, "#9ff0ff", "#f2fdff")}${K.glow(30.5, 29.5, 1.6, "#9ff0ff", "#f2fdff")}
      ${K.eye(20, 26.4, 3.9, "#cfe6f4")}${K.blush(29, 33, 2.6)}`;
  } };

  // ---- the black dragonfish: a long graceful S of a fish (a deep plum, so it shows in the dark), a glowing whisker on
  // its chin with a pink light, a red light behind its eye, fins far back, and lights along its side ----
  function dragonfish(K, mini) {
    const BD = "#706bb0", DK = "#575298", LT = "#9e98d4", FIN = "#807abe", BAND = "#a6a0da", RIB = "#47417e", SC = "#5c579c", HI = "#9690cc";
    const R = mini ? K.ribbon([[14, 36], [36, 26], [62, 34], [84, 58], [108, 70], [132, 60]], K.table([[0, 9.4], [.03, 13], [.08, 14], [.3, 12.6], [.6, 10], [.82, 6.8], [.94, 4], [1, 2.4]]), 80, 3)
      : K.ribbon([[14, 34], [50, 24], [92, 34], [136, 52], [180, 56], [216, 42]], K.table([[0, 8.6], [.015, 12], [.05, 13.6], [.25, 13], [.55, 11], [.8, 7.4], [.93, 4.4], [1, 2.4]]), 100, 3);
    const tip = R.at(1), tb = R.at(.975);
    const tail = K.fin(tb.top, tb.bot, [loc(tip, 6, -11), loc(tip, 15, -15), loc(tip, 17, -8), loc(tip, 8, 0), loc(tip, 17, 8), loc(tip, 15, 15), loc(tip, 6, 11)], FIN, { band: BAND, rib: RIB, tail: 1 });
    const L = []; for (let u = .12; u < .86; u += mini ? .09 : .045) { const a = R.at(u); L.push(K.lerp(a.top, a.bot, .78)); }
    const L2 = mini ? [] : []; for (let u = .16; !mini && u < .7; u += .09) { const a = R.at(u); L2.push(K.lerp(a.top, a.bot, .55)); }
    const hd = R.at(mini ? .04 : .03), n0 = R.at(0), mc = R.at(mini ? .085 : .065);
    const eyeP = K.lerp(hd.top, hd.bot, .36), m0 = loc(n0, -2.2, 2.4), m1 = K.lerp(mc.p, mc.bot, .32), jaw = K.bez(m0, K.lerp(m0, m1, .33).map((v, i) => v + (i ? 1.6 : 0)), K.lerp(m0, m1, .7).map((v, i) => v + (i ? 1.2 : 0)), m1);
    const ch = R.at(mini ? .07 : .05).bot, bar = [ch, [ch[0] - 1, ch[1] + 9], [ch[0] - 5, ch[1] + 17], [ch[0] + 1, ch[1] + 24]], bt = bar[3];
    const po = K.lerp(R.at(mini ? .12 : .085).top, R.at(mini ? .12 : .085).bot, .5);
    return `${along(K, R, -1, .82, .96, hump(1.2, mini ? 6 : 6.4), FIN, { band: BAND, rib: RIB, soft: 1 })}${along(K, R, 1, .8, .96, hump(1.2, mini ? 6 : 6.4), FIN, { band: BAND, rib: RIB, soft: 1 })}${tail}
      ${K.taper(bar, mini ? 4 : 3, mini ? 3 : 2, "#b6aee0")}${K.glow(bt[0] + 1.2, bt[1] + 2.4, mini ? 3.4 : 2.8, "#ff9ad0", "#ffe6f4")}
      ${K.body(R.d, BD, `${K.F(strip(K, R, -.4, .3), DK)}${K.F(strip(K, R, .74, 1.4), LT)}${K.scalesAlong(R, .1, .96, mini ? 2.4 : 2.3, SC, HI)}
        ${K.lateral([.14, .3, .5, .7, .9].map((u) => { const a = R.at(u); return K.lerp(a.top, a.bot, .44); }), "#b2a8de")}`)}
      ${lights(K, L.concat(L2), mini ? 1.7 : 1.2, "#a8e8ff", "#f4fcff")}
      ${K.glow(po[0], po[1], mini ? 2.4 : 2.1, "#ff8a9a", "#ffd9de")}
      ${K.teeth(jaw, 2, 3.6, 2.8, .3, .8, K.lerp(m0, m1, .5).map((v, i) => v + (i ? 8 : 0)))}${K.mouth(K.sm(jaw, false))}
      ${K.eye(eyeP[0], eyeP[1], mini ? 3.8 : 3.6, "#e2dcf6")}${K.blush(eyeP[0] + 7, eyeP[1] + 6.5, 2.8)}`;
  }

  // ---- the stoplight loosejaw: a slim plum fish whose long lower jaw is a hoop with no floor (open in front), a big red
  // "stoplight" under its eye and a little green one behind, fins far back ----
  const loosejaw = { box: [144, 66], art(K) {
    const BR = "#946c8c", BK = "#74506e", LT = "#bc9cb4", FIN = "#a482aa", BAND = "#c6a8c8", RIB = "#5e4260", SC = "#7a5878", HI = "#b494b0";
    const B = "M14,29 C16,22 26,18 38,18 C62,19 92,25 120,30 L128,31 L128,38 C116,39 98,41 80,43 C64,45 52,47.5 44,48 L7,48.4 C3,48.4 2.4,44.2 5.4,43.6 L38,41 C30,38 21,35.4 14,33.4 C12.4,32.4 12.4,30 14,29Z";
    const MO = "M14,33.4 C21,35.4 30,38 38,41 L5.4,43.6 C8,39 11,35.6 14,33.4Z";
    const lo = [[5.4, 43.6], [38, 41]], up = K.bez([14, 33.4], [21, 35.4], [30, 38], [38, 41]);
    const belly = [[46, 48], [64, 45], [80, 43], [98, 41], [126, 38]];
    const L = K.mini ? row(belly, 56, 116, 20, -3) : row(belly, 52, 120, 8.5, -3);
    const ff = { band: BAND, rib: RIB };
    return `${K.fin([127, 31], [127, 38], [[132, 24], [138, 19], [142, 22], [138, 30.5], [135, 34.5], [138, 39], [142, 47], [138, 50], [132, 45]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([100, 26.4], [114, 28.6], [[101, 18], [106, 15], [113, 16.5], [118, 23]], FIN, ff)}
      ${K.fin([98, 41.4], [114, 39.4], [[99, 49], [105, 52], [113, 49.5], [119, 43.4]], FIN, ff)}
      ${K.F(MO, "#33263c")}
      ${K.body(B, BR, `${K.F("M0,0 H140 V31 C100,26 60,22 0,26Z", BK)}${K.F("M40,44 C70,46 100,42 140,36 V70 H40Z", LT)}
        ${K.clip("M48,0 H144 V70 H48Z", K.scales(49, 128, 16, 50, 2.8, SC, HI))}${K.lateral([[50, 32], [80, 33], [104, 34], [126, 34.6]], "#c7aec2")}`)}
      ${K.outline("M45,21.6 C50,29 50,37 46.5,44", 1.9 * K.m)}
      ${K.teeth(lo, 2, 4.2, 3.4, .14, .7, [20, 30])}${K.teeth(up, 2, 3.4, 2.8, .2, .8, [22, 44])}
      ${K.fin([54, 38], [54, 42], [[60, 37], [67, 39], [70, 43], [66, 46], [60, 46]], "#b394b8", { band: "#cfb6d2", rib: RIB, open: 1 })}
      ${lights(K, L, K.mini ? 1.8 : 1.2, "#bdeaff", "#f4fcff")}
      ${K.glow(37.5, 31, K.mini ? 3.6 : 3.4, "#ff7a66", "#ff5a48")}${K.C(36.6, 29.8, K.mini ? 1.3 : 1.1, "#ffd8d0")}${K.glow(46.5, 25.6, K.mini ? 1.8 : 1.4, "#9ff7c0", "#efffef")}
      ${K.eye(26, 25, 3.6, "#e6d4ea")}${K.blush(23, 32.6, 2.4)}`;
  } };

  // ---- the fangtooth: a short deep fish, a big bony head and a big mouth, with a few of the biggest teeth for its size
  // in the sea: round and tidy, standing on the jaws ----
  const fangtooth = { box: [124, 88], art(K) {
    const BR = "#a06c66", BK = "#7e5050", LT = "#cc9e96", FIN = "#ae7c76", BAND = "#d4aaa2", RIB = "#663e42", SC = "#82585a", HI = "#bc9088", ED = "#ec9a7c";
    const B = "M14,38 C14,24 28,14 46,14 C64,14 78,24 90,38 L102,42 L102,52 L92,54 C80,64 64,74 46,76 C30,77 16,70 10,58 C16,58 26,56 38,50 C30,46 20,42 14,38Z";
    const MO = "M14,38 C20,42 30,46 38,50 C26,56 16,58 10,58 C9.4,50 11,43 14,38Z";
    const up = K.bez([14, 38], [20, 42], [30, 46], [38, 50]), lo = K.bez([10, 58], [16, 58], [26, 56], [38, 50]);
    const ff = { band: BAND, rib: RIB, edge: ED };
    return `${K.fin([100, 42], [100, 52], [[106, 34], [113, 32], [118, 40], [118.5, 47], [118, 54], [113, 62], [106, 60]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([52, 15], [86, 34], [[54, 7], [62, 4], [72, 7], [82, 14], [90, 25]], FIN, ff)}
      ${K.fin([70, 68], [88, 58], [[70, 76], [78, 79], [86, 74], [92, 64]], FIN, { band: BAND, rib: RIB })}
      ${K.F(MO, "#3e2630")}${K.clip(MO, K.F("M0,56 C14,54 28,52 40,50 V70 H0Z", "#e08aa0"))}
      ${K.body(B, BR, `${K.F("M0,0 H120 V36 C90,28 50,24 0,30Z", BK)}${K.F("M30,66 C56,70 82,62 120,48 V90 H30Z", LT)}
        ${K.clip("M50,0 H124 V90 H50Z", K.scales(51, 102, 12, 78, 3.1, SC, HI))}${K.lateral([[52, 32], [72, 34], [88, 40], [100, 45]], "#dcbcc0")}
        ${K.mini ? "" : K.L("M22,28 C28,21 36,18 44,18.4 M27,35 C32,30 38,28 44,28.6", HI, 1.2, .7) + K.C(30, 41, .9, HI) + K.C(36, 44, .9, HI)}`)}
      ${K.outline("M49,20 C56,34 56,54 49,68", 1.9 * K.m)}
      ${K.teeth(lo, 2, 10, 7.5, .08, .58, [20, 38])}${K.teeth(up, 2, 4.4, 3.6, .14, .8, [18, 58])}
      ${K.fin([56, 50], [56, 55], [[63, 49], [71, 51], [75, 56], [71, 60], [63, 60]], "#b5868c", { band: "#d3acb0", rib: RIB, open: 1 })}
      ${K.eye(40, 31, 3.6, "#f0d69a")}${K.blush(46, 42, 3)}`;
  } };

  // ---- the gulper (pelican) eel: a little head with a huge stretchy pouch of a mouth, open a crack, and a long whip of
  // a tail with low fins and a pink light on the very end. One joined body ----
  function gulper(K, mini) {
    const BD = "#6a6a9e", DK = "#52528a", PO = "#8e8cc0", PL = "#a9a7d4", FIN = "#7a78ae", BAND = "#a3a0cf", RIB = "#4a4878", SC = "#575790", HI = "#8f8dc2";
    const H = "M6,33 C12,26 30,23 52,25 C66,27 76,31 86,35 L86,47 C82,56 72,68 56,73 C40,78 24,74 15,64 C10,58 8,54 8,49 C24,47 44,45 64,43 C44,41.6 24,38.6 6,35Z";
    const MO = "M6,35 C24,38.6 44,41.6 64,43 C44,45 24,47 8,49 C5.6,44 5,39 6,35Z";
    const R = mini ? K.ribbon([[74, 40], [98, 44], [118, 58], [128, 76], [138, 94]], K.table([[0, 10], [.12, 7], [.35, 4.6], [.7, 2.8], [1, 1.3]]), 60, 0)
      : K.ribbon([[74, 40], [108, 44], [140, 58], [172, 64], [202, 54], [228, 46]], K.table([[0, 10], [.1, 7], [.3, 4.6], [.6, 3], [.9, 1.6], [1, 1.2]]), 90, 0);
    const tip = R.at(1), te = loc(tip, 2.5, 0);
    const organ = `<ellipse cx="${K.n(te[0])}" cy="${K.n(te[1])}" rx="${mini ? 4.4 : 4}" ry="${mini ? 3 : 2.6}" fill="#ff8fb4" stroke="${K.INK}" stroke-width="${K.n(1.3 * K.m)}" transform="rotate(${K.n(tip.ang)} ${K.n(te[0])} ${K.n(te[1])})"/>`;
    const folds = K.bands(["M18,52 C21,61 28,68 38,71", "M32,50 C35,58 42,64 52,67", "M48,48 C51,54 57,59 66,61"], PL, 1.6, .8);
    return `${along(K, R, -1, .06, .8, (t) => (mini ? 5 : 5.5) * (1 - t) + 1.4, FIN, { band: BAND, rib: RIB, soft: 1 })}${along(K, R, 1, .1, .8, (t) => (mini ? 4.5 : 5) * (1 - t) + 1.4, FIN, { band: BAND, rib: RIB, soft: 1 })}
      ${K.F(MO, "#3a3760")}
      ${K.unite([[R.d, BD, `${K.F(strip(K, R, -.4, .3), DK)}${K.scalesAlong(R, .02, .9, 2, SC, HI, 2)}`],
        [H, BD, `${K.F("M0,46 C30,47 60,45 92,44 V100 H0Z", PO)}${K.F("M0,0 H92 V31 C70,27 40,25 0,30Z", DK)}${folds}${K.clip("M26,0 H92 V44 H26Z", K.scales(27, 88, 22, 44, 2.2, SC, HI))}`]])}
      ${K.L("M86,36 C82,40 82,44 86,47", BD, 3.6)}
      ${organ}${K.glow(te[0], te[1], mini ? 2.2 : 1.8, "#ff8fb4", "#ffe6ee")}
      ${K.eye(18.4, 30.6, 3.5, "#e0def6")}${K.blush(27.6, 38.6, 3)}`;
  }

  // ---- the footballfish: a round anglerfish in a coat of little bony studs, a big upturned smile with a few neat teeth,
  // and a fat light bulb of a lure (its one glowing thing) with three short fronds ----
  const footballfish = { box: [126, 108], art(K) {
    const BR = "#a67e60", BK = "#82604a", LT = "#d0b090", FIN = "#b28a6a", BAND = "#d8b694", RIB = "#664632", SC = "#88664c", HI = "#c6a282", ST = "#e0c29e";
    const B = "M19,46 C24,30 42,18 64,18 C88,18 106,36 106,58 C106,82 88,98 64,98 C42,98 22,86 12,60 C22,64 36,64 48,54 C40,50 28,48 19,46Z";
    const MO = "M19,46 C28,48 40,50 48,54 C36,64 22,64 12,60 C13,54 15,50 19,46Z";
    const up = K.bez([19, 46], [28, 48], [40, 50], [48, 54]), lo = K.bez([12, 60], [22, 64], [36, 64], [48, 54]);
    const studs = K.mini ? [[70, 26], [88, 36], [96, 56], [84, 82], [66, 90]] : [[58, 22.5], [72, 23.5], [86, 30], [96, 42], [101, 57], [98, 72], [88, 84], [74, 91.5], [60, 92.5], [80, 44], [88, 62], [74, 76], [64, 36]];
    const frond = (a) => { const r = a * Math.PI / 180, b = [30 + Math.cos(r) * 4.6, 9 + Math.sin(r) * 4.2], e = [30 + Math.cos(r) * 11, 9 + Math.sin(r) * 10]; return K.taper([b, K.lerp(b, e, .5).map((v, i) => v + (i ? 0 : 1)), e], 2.4, 1.6, "#b8eec0", 1.2 * K.m); };
    return `${K.fin([104, 51], [104, 65], [[110, 43], [117, 44], [122, 52], [122.5, 60], [121, 68], [116, 75], [110, 74]], FIN, { band: BAND, rib: RIB, tail: 1 })}
      ${K.fin([86, 25], [99, 37], [[88, 17], [95, 15], [101, 20], [105, 29]], FIN, { band: BAND, rib: RIB })}
      ${K.fin([86, 90], [99, 80], [[87, 98], [94, 101], [101, 95], [104, 86]], FIN, { band: BAND, rib: RIB })}
      ${K.F(MO, "#3a2530")}${K.clip(MO, K.F("M0,58 C16,62 34,60 50,54 V70 H0Z", "#e08aa0"))}
      ${K.body(B, BR, `${K.F("M0,0 H120 V40 C90,30 50,28 0,34Z", BK)}${K.F("M20,78 C40,92 80,94 116,70 V110 H0Z", LT)}
        ${K.clip("M54,0 H126 V110 H58 C64,86 66,62 62,44 C60,30 57,14 54,0Z", K.scales(56, 106, 16, 98, 3.3, SC, HI))}
        ${studs.map(([x, y]) => K.Co(x, y, K.mini ? 2.2 : 1.7, ST, .9 * K.m)).join("")}`)}
      ${K.L("M55,26 C58,40 60,54 58,70", SC, 1.3 * K.m, .5)}
      ${K.teeth(up, 4, 4.6, 3.4, .08, .86, [28, 62])}${K.teeth(lo, 3, 4.2, 3, .14, .8, [28, 50])}
      ${K.fin([70, 60], [70, 68], [[77, 56], [84, 58], [87, 64], [84, 70], [77, 72]], "#b2928a", { band: "#d0b2a8", rib: RIB, open: 1 })}
      ${K.L("M48,20 C46,12 40,8 33,8.6", K.INK, (3 + 2) * (K.mini ? 1.3 : 1))}${K.L("M48,20 C46,12 40,8 33,8.6", "#c6a282", 3 * (K.mini ? 1.3 : 1))}
      ${K.mini ? "" : frond(-150) + frond(-95) + frond(-40)}
      ${K.glow(30, 9, 4.2, "#d4ffc4", "#c8f5b0")}${K.Co(30, 9, 4.4, "#c8f5b0", 1.4 * K.m)}${K.C(28.6, 7.4, 1.4, K.CREAM)}
      ${K.eye(37, 36, 3.2, "#ead8cc")}${K.blush(44, 46, 3)}`;
  } };

  // ---- the blobfish, as it really looks at home in the deep: a big soft head, a tadpole body tapering to a little
  // tail, and a gentle soft droop of a nose over its smile ----
  const blobfish = { box: [126, 78], art(K) {
    const PK = "#e8b3b3", DK = "#d89aa2", LT = "#f7dcd6", FIN = "#eeb0aa", BAND = "#f8d2ca", RIB = "#c98282", SC = "#cf979c", HI = "#f6d0cc", ED = "#f0907e";
    const B = K.sm([[9, 33], [16, 19], [30, 10.5], [48, 10], [62, 16], [74, 27], [90, 35], [104, 39], [110, 40.5], [110, 47.5], [104, 49], [90, 53], [74, 59], [60, 67], [44, 71], [29, 70], [19, 64], [13, 60], [6, 56], [2.6, 48], [4, 39]]);
    const ff = { band: BAND, rib: RIB, edge: ED };
    return `${K.fin([108, 40.5], [108, 47.5], [[113, 35], [119, 35.6], [123, 41], [123.5, 44], [123, 47], [119, 52.4], [113, 53]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([64, 19], [84, 32], [[66, 11], [73, 9], [81, 13], [88, 23]], FIN, ff)}
      ${K.fin([76, 58], [94, 52], [[77, 65], [85, 67], [92, 62], [97, 55]], FIN, ff)}
      ${K.body(B, PK, `${K.F("M0,0 H120 V28 C80,22 50,20 0,26Z", DK)}${K.F("M0,58 C34,68 74,64 116,46 V80 H0Z", LT)}
        ${K.clip("M54,0 H126 V80 H54Z", K.scales(55, 110, 8, 72, 2.7, SC, HI))}${K.skin(18, 50, 16, 50, 4.4, "#d08f98", .7)}
        ${K.F("M0,38 C8,36 14,42 15,50 C15.6,56 13,60 9,62 H0Z", "#dfa4aa", .85)}${K.lateral([[56, 33], [76, 38], [96, 42], [108, 44]], "#f8e2de")}`)}
      ${K.L("M5,40 C11,42 14.6,48 13.4,56", "#c98a92", 1.4 * K.m, .75)}
      ${K.fin([48, 46], [48, 51], [[56, 44], [64, 47], [67, 53], [63, 59], [55, 59]], "#f4c2ba", { band: "#fadad2", rib: RIB, open: 1 })}
      ${K.eye(27, 32, 4, "#e3cfe0")}${K.mouth("M11,60.6 Q21,66.4 32,61.6")}${K.blush(36, 50, 3.4)}`;
  } };

  // ---- the Mariana snailfish: a big soft round head and a long tapering see-through body, edged all round by one
  // long soft fin: a lilac back, a pink middle, a cream tummy and peach fins (not all one pink) ----
  const snailfish = { box: [144, 72], art(K) {
    const PK = "#efb3c0", LI = "#c9a5cc", LT = "#fbe2e0", FIN = "#f6cbc2", BAND = "#fde4dc", RIB = "#dd96a4", SC = "#e0a0b2", HI = "#f8d0d8", ED = "#e88aa0";
    const B = K.sm([[10, 40], [13, 27], [24, 18], [38, 16], [52, 20], [66, 27], [84, 32.4], [104, 35.6], [122, 37.6], [129, 39], [129, 42], [122, 43.4], [104, 45.6], [84, 48.6], [66, 53.4], [52, 59], [38, 63], [24, 61], [14, 54]]);
    const top = [[50, 19.6], [60, 23.6], [70, 28.2], [80, 31.4], [90, 33.4], [100, 35], [110, 36.4], [120, 37.4], [128, 38.6]];
    const bot = [[56, 58], [64, 54.2], [74, 51], [84, 48.6], [94, 47], [104, 45.6], [114, 44.6], [122, 43.6], [128, 42.6]];
    const fr = (pts, side, hmax) => K.ridge(pts.map(([x, y]) => [x, y - side * 1.6]), pts.map(([x, y], i) => [x, y + side * hump(2, hmax)(i / (pts.length - 1))]), FIN, { band: BAND, rib: RIB, soft: 1 });
    return `${fr(top, -1, K.mini ? 6 : 6.4)}${fr(bot, 1, K.mini ? 6 : 6.4)}
      ${K.fin([127, 38.8], [127, 42.4], [[132, 33], [138, 34], [141, 39], [141, 42], [138, 47], [132, 48]], FIN, { band: BAND, rib: RIB, edge: ED, tail: 1 })}
      ${K.body(B, PK, `${K.F("M0,0 H140 V35 C100,32 60,27 0,30Z", LI)}${K.F("M0,50 C34,62 80,54 140,41 V80 H0Z", LT)}
        ${K.clip("M46,0 H140 V80 H46Z", K.scales(47, 129, 14, 66, 2.9, SC, HI))}
        ${K.lateral([[46, 38], [70, 39], [96, 40], [124, 40.6]], "#fbe4ea")}`)}
      ${K.L("M18,26 C24,20.6 31,19 37,19.6", K.CREAM, 2.2 * K.m, .75)}
      ${K.fin([36, 47], [38, 52], [[46, 48], [53, 53], [55, 59], [50, 64], [43, 63]], "#f9d6cc", { band: "#fdeae2", rib: RIB, edge: ED, open: 1 })}
      ${K.eye(24, 34, 3.3, "#d4cdee")}${K.mouth("M11.6,45 Q15.6,48.6 21,47.6")}${K.blush(28, 44, 3)}`;
  } };

  // ---- the bristlemouth: a small slim fish, a long gentle mouth that reaches back past its eye (no toothy grin), two
  // neat rows of lights along its tummy ----
  const bristlemouth = { box: [112, 50], art(K) {
    const BL = "#9a8a7c", BK = "#6e5e54", LT = "#e6dccf", FIN = "#ad9d90", BAND = "#d2c6ba", RIB = "#5e4e46", SC = "#7c6c60", HI = "#c4b4a6";
    const B = K.sm([[8, 26], [12, 20], [24, 16.6], [42, 16.6], [62, 18.4], [80, 21.6], [92, 24], [96, 24.5], [96, 29.5], [92, 30], [80, 32.4], [62, 35.4], [42, 37], [24, 36.4], [13, 33]]);
    const belly = [[13, 33], [24, 36.4], [42, 37], [62, 35.4], [80, 32.4], [92, 30]];
    const L = K.mini ? row(belly, 20, 84, 16, -2.6) : row(belly, 15, 89, 6.2, -2.4).concat(row(belly, 34, 74, 8, -7, .8));
    const ff = { band: BAND, rib: RIB };
    return `${K.fin([95, 24.5], [95, 29.5], [[100, 18], [106, 13], [110, 16], [105, 24], [103, 27], [105, 30], [110, 38], [106, 41], [100, 36]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([48, 15.4], [60, 16.4], [[49, 9.4], [53, 6.4], [59, 7], [63, 12]], FIN, ff)}
      ${K.fin([56, 37.6], [82, 32.4], [[56, 44], [64, 46], [74, 43], [85, 36.4]], FIN, Object.assign({ dip: 0 }, ff))}
      ${K.body(B, BL, `${K.F("M0,0 H110 V22 C70,20 40,19.4 0,21Z", BK)}${K.F("M0,31.6 C30,36.6 70,32.6 110,26.6 V50 H0Z", LT)}
        ${K.clip("M30,0 H112 V50 H30Z", K.scales(31, 96, 12, 40, 2.9, SC, HI))}${K.lateral([[34, 25], [56, 25.4], [80, 26], [94, 27]], LT)}`)}
      ${K.outline("M28.6,18 C32,23 32,30 28.4,35", 1.7 * K.m)}
      ${K.fin([36, 28.6], [36, 31.4], [[41, 27.6], [46, 29], [47.4, 31.4], [42, 33.2]], "#c8bcb0", { band: "#e0d6cc", rib: RIB, open: 1 })}
      ${lights(K, L, K.mini ? 1.8 : 1.15, "#ffe6a0", "#fffbe6")}
      ${K.eye(18.4, 23, 3.1, "#e6dccc")}${K.mouth("M8.6,27.4 Q18,32 31,29.2")}${K.blush(23, 33, 2.4)}`;
  } };

  // ---- the brownsnout spookfish: a slim pale fish with a brown snout, its eye up on a tall silver tube (part of its
  // head) that looks straight up, a little mirror cup under the eye that looks down, and long trailing fins ----
  const spookfish = { box: [120, 76], art(K) {
    const PL = "#ecd6c2", BK = "#d2b49e", LT = "#f6ebde", SN = "#9a6a4c", TB = "#d4e4e6", FIN = "#f1d0c4", BAND = "#f8e4da", RIB = "#c98c80", SC = "#c9ab96", HI = "#f6e8dc", SP = "#a8765a";
    const B = "M8,47 C8,43 12,40 18,39 C19.6,38.6 20.4,36 20.6,33 C20.6,27.4 23,24.4 29,24.4 C35,24.4 37.4,27.4 37.4,33 C37.6,37.4 42,40 48,40 C66,40 88,42 102,45 L102,51 C88,54 66,58 46,58 C30,58 16,56 10,52 C8.6,51 8,49 8,47Z";
    const spots = K.mini ? [[54, 50], [70, 48], [86, 47.6]] : [[50, 50.6], [60, 49.6], [70, 48.8], [80, 48.4], [90, 48.2], [56, 44.6], [76, 44.4]];
    const ff = { band: BAND, rib: RIB };
    return `${K.fin([101, 45], [101, 51], [[106, 38], [112, 34.6], [115, 38], [110, 46], [108, 48], [110, 50], [115, 58], [112, 61.6], [106, 58]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([78, 41], [90, 42.6], [[79, 34], [84, 31.6], [90, 33.6], [93, 38]], FIN, ff)}
      ${K.fin([80, 55.4], [92, 53.6], [[81, 62], [87, 64], [94, 59]], FIN, ff)}
      ${K.fin([58, 57.2], [68, 56.2], [[59, 63], [64, 66.4], [71, 65], [74, 59.4]], FIN, ff)}
      ${K.body(B, PL, `${K.F("M0,0 H120 V44 C80,41 56,40.6 38,40 L38,0Z", BK)}${K.F("M0,53 C34,60 74,56 120,48 V80 H0Z", LT)}${K.F("M19,0 H39 V37 H19Z", TB)}
        ${K.F("M0,0 H19 C17,30 16.6,46 18.6,80 H0Z", SN)}${K.clip("M44,0 H120 V80 H44Z", K.scales(45, 102, 36, 60, 2.6, SC, HI))}
        ${spots.map(([x, y]) => K.C(x, y, K.mini ? 1.6 : 1.2, SP, .9)).join("")}${K.lateral([[46, 46.6], [70, 46.4], [94, 47.4]], "#e2c6b0")}
        ${K.L("M23.4,34 V31 C23.4,29 24.6,27.4 26.6,27", K.CREAM, 1.8 * K.m, .8)}`)}
      ${K.P("M23.4,34 C24,39.6 34,39.6 34.6,34 C32,36.6 26,36.6 23.4,34Z", "#a6d8d2", 1.1 * K.m)}${K.mini ? "" : K.L("M25.4,36.6 C28,37.8 30,37.8 32.6,36.6", K.CREAM, .9, .9)}
      ${K.fin([40, 52], [40, 56], [[44, 57.6], [52, 62], [62, 65], [68, 64], [64, 58.6], [56, 53.4], [48, 50.6]], "#f6dcd0", { band: "#fbece4", rib: RIB, open: 1 })}
      ${K.eye(29, 30, 3.6, "#cfe6ee")}${K.mouth("M8.6,49.4 Q11.4,52.4 15.6,51.6")}${K.blush(20.6, 49, 2.6)}`;
  } };

  // ---- the telescope fish: a silver fish whose big eyes sit at the front of tubes pointing straight ahead like
  // binoculars (the tube is part of its head), a wide gentle mouth, lilac fins and a long lower tail lobe ----
  const telescopefish = { box: [140, 70], art(K) {
    const SV = "#b7c9dc", BK = "#7f8fbc", LT = "#e5edf5", TB = "#aec0d4", FIN = "#b8b0e6", BAND = "#d6d0f2", RIB = "#7a74b6", SC = "#8ea3c2", HI = "#dde7f2";
    const B = "M11,12.6 C18,10.6 28,11 36,13.6 C48,16.6 72,22 100,28 C108,29.6 112,30.4 116,30.8 L116,38 C108,39 98,41 86,43 C66,47 46,50 32,50 C20,50 14,46.4 12.4,41 C11.6,37.6 13,33.6 16,30.4 L11,30.4 C7,30.4 4.6,26 4.6,21.6 C4.6,17 7,13.6 11,12.6Z";
    const ff = { band: BAND, rib: RIB };
    return `${K.fin([114, 30.8], [114, 38], [[119, 25], [125, 20], [128.6, 23], [122, 32], [124, 38], [130, 47], [133, 57], [126.6, 56.6], [120, 46]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([86, 24.6], [98, 27], [[87, 17], [92, 14.6], [98, 17], [102, 23]], FIN, ff)}
      ${K.fin([84, 43.4], [98, 40.6], [[85, 51], [91, 53.6], [98, 50], [103, 43.6]], FIN, ff)}
      ${K.body(B, SV, `${K.F("M36,0 H140 V30 C100,24 70,20 36,16Z", BK)}${K.F("M0,40 C34,50 72,44 140,36 V70 H0Z", LT)}${K.F("M0,0 H33 C34.4,18 34,23 32,26.6 C28,29.6 22,30.8 16,30.4 L0,30.4Z", TB)}
        ${K.clip("M40,0 H140 V70 H40Z", K.scales(41, 116, 12, 52, 2.8, SC, HI))}${K.lateral([[42, 30], [70, 31], [96, 33], [114, 34.4]], LT)}
        ${K.L("M12,15.6 C20,14.4 26,15 31,16.6", K.CREAM, 1.8 * K.m, .85)}`)}
      ${K.outline("M16,30.4 C22,30.8 28,29.6 32,26.6 C34,23 34.4,18 33,14", 1.9 * K.m)}${K.outline("M38,20 C43,28 43,38 38,46", 1.8 * K.m)}
      ${K.fin([42, 30], [42, 34], [[48, 28], [55, 29.6], [58, 33], [54, 36.6], [48, 37]], "#cfcaf2", { band: "#e4e0f8", rib: RIB, open: 1 })}
      <g transform="translate(9.4 21.6) scale(.72 1) translate(-9.4 -21.6)">${K.eye(9.4, 21.6, 4.6, "#d9eaa8")}</g>
      ${K.mouth("M13.4,40 Q22,45.4 34,42.6")}${K.blush(24, 36.6, 2.8)}`;
  } };

  // ---- the deep-sea cusk eel: a long pale tapering fish in a gentle S, one soft peach fin all round its tail, and two
  // little feeler fins under its chin ----
  function cuskeel(K, mini) {
    const TN = "#e3b494", BK = "#c48e6c", LT = "#f6e0c8", FIN = "#f0a888", BAND = "#f8cbb2", RIB = "#c46e52", SC = "#c79474", HI = "#f6d6be";
    const R = mini ? K.ribbon([[12, 34], [36, 28], [62, 38], [86, 52], [108, 52]], K.table([[0, 8], [.04, 11], [.12, 12], [.3, 10.6], [.55, 8], [.8, 4.8], [.94, 2.6], [1, 1.4]]), 70, 3)
      : K.ribbon([[12, 32], [50, 26], [90, 32], [130, 40], [164, 34]], K.table([[0, 8], [.025, 11], [.08, 12], [.25, 11], [.5, 8.4], [.75, 5.4], [.92, 3], [1, 1.4]]), 90, 3);
    const tip = R.at(1), tb = R.at(.97);
    const tail = K.fin(tb.top, tb.bot, [loc(tip, -1, -5.6), loc(tip, 5, -4.6), loc(tip, 9, 0), loc(tip, 5, 4.6), loc(tip, -1, 5.6)], FIN, { band: BAND, rib: RIB, tail: 1 });
    const hd = R.at(mini ? .045 : .032), n0 = R.at(0), mc = R.at(mini ? .09 : .065), eyeP = K.lerp(hd.top, hd.bot, .36);
    const m0 = loc(n0, -2.4, 3), m1 = K.lerp(mc.p, mc.bot, .35);
    const ch = R.at(mini ? .1 : .075).bot, feel = (dx, dy) => K.taper([ch, [ch[0] - 1 + dx * .2, ch[1] + 6], [ch[0] - 3 + dx, ch[1] + 9 + dy]], mini ? 3.4 : 3, mini ? 2.2 : 1.8, "#f6c4a6", 1.2 * K.m);
    const gl = R.at(mini ? .14 : .1);
    return `${along(K, R, -1, .2, .975, hump(1.6, mini ? 6 : 6.6, .6), FIN, { band: BAND, rib: RIB })}${along(K, R, 1, .36, .975, hump(1.6, mini ? 6 : 6.6, .6), FIN, { band: BAND, rib: RIB })}${tail}
      ${feel(3, -1)}${feel(-1, 1)}
      ${K.body(R.d, TN, `${K.F(strip(K, R, -.4, .32), BK)}${K.F(strip(K, R, .7, 1.4), LT)}${K.scalesAlong(R, .12, .96, mini ? 2.3 : 2.2, SC, HI)}
        ${K.lateral([.14, .3, .5, .7, .88].map((u) => { const a = R.at(u); return K.lerp(a.top, a.bot, .45); }), "#f8e4d2")}`)}
      ${K.outline(`M${K.pt(K.lerp(gl.top, gl.bot, .14))} Q${K.pt(loc(gl, 3, 0))} ${K.pt(K.lerp(gl.top, gl.bot, .86))}`, 1.7 * K.m)}
      ${K.eye(eyeP[0], eyeP[1], mini ? 3 : 3.1, "#e8dcc0")}${K.mouth(`M${K.pt(m0)} Q${K.pt(K.lerp(m0, m1, .5).map((v, i) => v + (i ? 2 : 0)))} ${K.pt(m1)}`)}${K.blush(eyeP[0] + 7, eyeP[1] + 6, 2.8)}`;
  }

  DEEP.add({
    hatchetfish, viperfish,
    dragonfish: { box: [232, 84], art: (K) => dragonfish(K, false), mini: { box: [148, 100], art: (K) => dragonfish(K, true) } },
    loosejaw, fangtooth,
    gulper: { box: [238, 96], art: (K) => gulper(K, false), mini: { box: [148, 104], art: (K) => gulper(K, true) } },
    footballfish, blobfish, snailfish, bristlemouth, spookfish, telescopefish,
    cuskeel: { box: [176, 66], art: (K) => cuskeel(K, false), mini: { box: [122, 76], art: (K) => cuskeel(K, true) } },
  });
})();
