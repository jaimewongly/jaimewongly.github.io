/* Trench Lights sea friends, group 4: the Sunlit Reef (14) and the Kelp Forest (8), the expansion to 100 sea friends
 * (Jaime, 2026-12-30). The drawings only: each one's name, fact, tier, zone and size are in creatures.js (LIST).
 * Read docs/playbooks/sea-creatures.md first. Each drawing is art(K) in the house sea style (Storybook naturalist,
 * house/js/sea-kit.js): its own natural box [w, h], nose to the left, K's helpers only.
 * Fish get calm woodblock scales; the soft and shelled ones (squids, octopus, slugs, urchin, crab, turtle) their own
 * storybook textures. Real true colours with one lovely accent. The three rays are seen from the side and a little
 * above, gliding left: the far wing up behind, the near wing down in front, so each reads by its wings and head.
 * (The museum's own Sea Turtle is a green sea turtle, so the reef's turtle here is a hawksbill, amber tortoiseshell.) */
(function () {
  "use strict";
  const DEEP = window.MUSEUM_DEEP; if (!DEEP) return;
  const r2 = (v) => +(+v).toFixed(2);
  // an ellipse as points (rot degrees)
  const ell = (x, y, rx, ry, rot = 0, nP = 18) => { const a = rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), P = [];
    for (let i = 0; i < nP; i++) { const t = i / nP * Math.PI * 2, px = Math.cos(t) * rx, py = Math.sin(t) * ry; P.push([x + px * c - py * s, y + px * s + py * c]); }
    return P; };
  // points turned rot degrees round (ox, oy)
  const turn = (pts, rot, ox, oy) => { const a = rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return pts.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]); };
  // a puffy closed outline: each edge bulges outward by amt (lumps, soft frills)
  const puffy = (pts, amt) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); const sg = a > 0 ? 1 : -1;
    let d = `M${r2(pts[0][0])},${r2(pts[0][1])}`;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      d += ` Q${r2(mx + sg * dy / l * amt)},${r2(my - sg * dx / l * amt)} ${r2(q[0])},${r2(q[1])}`; }
    return d + "Z"; };
  // a soft rim just inside an outline (a pale edge on a frill or a shell)
  const rim = (K, d, col, w, op) => K.clip(d, K.L(d, col, w * 2, op));
  // cross lines over a ribbon body (rings, bands): u from u0 to u1 every step, f0..f1 across (0 top, 1 belly)
  const across = (R, u0, u1, step, f0 = -.1, f1 = 1.1) => { let d = ""; for (let u = u0; u <= u1 + 1e-6; u += step) { const a = R.at(u); d += `M${K0(a.top, a.bot, f0)} L${K0(a.top, a.bot, f1)} `; } return d; };
  const K0 = (a, b, t) => `${r2(a[0] + (b[0] - a[0]) * t)},${r2(a[1] + (b[1] - a[1]) * t)}`;
  const dots = (K, pts, r, col, op) => pts.map(([x, y, rr]) => K.C(x, y, rr || r, col, op)).join("");

  // =============================== THE SUNLIT REEF ===============================

  // ---- the seahorse: upright, a tube snout and a little crown, a round belly, rings all down its body and a tail that
  // curls forward; a small fan of a back fin. Sunny yellow, deeper gold rings, cream freckles ----
  function seahorse(K) {
    const mini = K.mini, Y = "#f2b544", YD = "#d6912e", YL = "#f8d684", FIN = "#f7d27e", BAND = "#fbe6b4", FR = "#fff3d6";
    const B = K.sm([[5, 25.5], [18, 23.5], [28, 21.6], [34, 15.5], [39, 9.5], [44, 5.6], [50, 7.6], [55, 14], [56, 23], [61, 35], [63, 50], [61, 64], [56, 75], [46, 82], [34, 76], [27, 62], [28, 47], [33, 36], [30, 30.6], [19, 29.4], [5, 29.6]]);
    const T = K.ribbon([[51, 72], [54, 86], [51, 99], [43, 106.5], [34, 104], [31.5, 96], [36, 90.5], [41.5, 93]], K.table([[0, 9.5], [.2, 7], [.5, 4.6], [.8, 3.2], [1, 2]]), 60, .6);
    let rings = ""; for (let y = 34; y <= 78; y += mini ? 9 : 5.5) rings += `M18,${r2(y + 4)} Q40,${r2(y - 2)} 70,${r2(y + 2)} `;
    const fr = mini ? "" : dots(K, [[38, 14, .9], [46, 12, .8], [36, 44, 1], [34, 58, 1.1], [40, 70, .9], [48, 40, .8], [52, 56, .9]], 1, FR, .9);
    const inside = `${K.F("M0,20 C30,40 30,70 40,90 L0,90Z", YL)}${K.L(rings, YD, mini ? 1.8 : 1.4, .85)}${fr}`;
    return `${K.fin([61, 43], [60, 63], [[67, 41], [72.5, 47], [73, 55], [70, 62], [64, 67]], FIN, { band: BAND, dip: 0 })}
      ${K.unite([[T.d, Y, `${K.L(across(T, .1, .95, mini ? .17 : .09), YD, mini ? 1.6 : 1.3, .85)}`], [B, Y, inside]])}
      ${K.fin([53, 26], [53, 33], [[58.5, 24.5], [62, 28.5], [60, 34], [56, 36]], FIN, { band: BAND, open: 1, dip: 0 })}
      ${K.eye(40, 19.5, 3.3, "#c98d52")}${K.blush(45, 27, 2.6)}${K.mouth("M5.6,27.6 Q7.4,29 9.8,28.6")}`;
  }

  // ---- the leafy sea dragon: a golden body on a gentle S like a stretched-out seahorse, a long tube snout, big leafy
  // frills on short stalks all along it (forked, lobed like kelp: one silhouette with the body), thin lilac bands; the
  // tail curls down at the end ----
  function seadragon(K) {
    const mini = K.mini, G = "#e0ac4f", GD = "#bf8a3a", LIL = "#b99ad8", LF = "#c3c06c", LFD = "#93903e", LFL = "#e2df9c";
    const R = K.ribbon([[6, 42], [20, 41], [32, 38], [46, 41], [64, 49], [86, 55], [108, 53], [126, 56], [138, 66], [136, 80], [126, 85]],
      K.table([[0, 2.5], [.09, 2.9], [.12, 6.6], [.18, 8.6], [.32, 9.6], [.5, 7.8], [.68, 5.2], [.84, 3.4], [1, 1.8]]), 90, .8);
    // a leafy frill: a short stalk from the body that forks into two lobed blades
    const blade = (e, ang, len, wid) => { const d = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)], nx = -d[1], ny = d[0];
      const P = [[0, -.3], [.22, -.78], [.42, -.5], [.62, -.92], [.84, -.5], [1.06, 0], [.84, .5], [.62, .92], [.42, .5], [.22, .78], [0, .3]].map(([a, b]) => [e[0] + d[0] * a * len + nx * b * wid, e[1] + d[1] * a * len + ny * b * wid]);
      return [puffy(P, mini ? 2.2 : 1.8), `M${K.pt(e)} L${K.pt([e[0] + d[0] * len * .9, e[1] + d[1] * len * .9])}`]; };
    const frill = (u, side, len, ang, wid) => { const a = R.at(u), b = side < 0 ? a.top : a.bot, d = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)];
      const e = [b[0] + d[0] * len * .45, b[1] + d[1] * len * .45];
      const st = K.taperD([K.lerp(b, a.p, .4), e], mini ? 5.4 : 4.4, mini ? 4 : 3.2);
      const out = [[st, LF]];
      (mini ? [-24, 24] : [-28, 2, 30]).forEach((da) => { const [bd, vein] = blade(e, ang + da, len, wid); out.push([bd, LF, `${K.F(bd, LFL, .45)}${K.L(vein, LFD, 1.2 * K.m, .85)}`]); });
      return out; };
    const LV = mini ? [[.2, -1, 19, -96, 7.6], [.4, -1, 21, -68, 8], [.62, -1, 17, -40, 7], [.86, -1, 14, 10, 6.4], [.44, 1, 12, 130, 5.6]]
      : [[.15, -1, 15, -104, 5.4], [.27, -1, 20, -82, 6.4], [.4, -1, 21, -66, 6.6], [.54, -1, 18, -48, 6], [.68, -1, 15, -28, 5.4], [.86, -1, 13, 8, 5],
        [.42, 1, 13, 128, 4.8]];
    const parts = []; LV.forEach((v) => frill(...v).forEach((p) => parts.push(p)));
    const bands = K.L(across(R, .2, .86, mini ? .12 : .06, .05, .95), LIL, mini ? 1.8 : 1.4, .9);
    const eyeP = R.at(.17), ey = K.lerp(eyeP.top, eyeP.bot, .42);
    parts.push([R.d, G, `${K.F(K.sm([0, .2, .4, .6, .8, 1].map((u) => K.lerp(R.at(u).top, R.at(u).bot, .64)).concat([[150, 104], [0, 104]])), GD, .4)}${mini ? "" : K.scalesAlong(R, .22, .8, 2.1, GD, "#f2d48e", 2)}${bands}`]);
    return `${K.unite(parts)}
      ${K.eye(ey[0], ey[1], 2.7, "#c98a4a")}${K.blush(ey[0] + 5, ey[1] + 4.6, 2.3)}${K.mouth(`M${r2(R.at(0).p[0] - 1)},${r2(R.at(0).p[1] + .6)} q2,1.4 3.8,.4`)}`;
  }

  // ---- the hawksbill turtle: an amber tortoiseshell of scutes, each with dark flame blotches and a cream rim, a narrow
  // head with a gently pointed (rounded) beak and brown-edged head plates; one front flipper raised mid-stroke, the near
  // one swept back. Its own pose and colours: not the museum's green sea turtle ----
  function hawksbill(K) {
    const mini = K.mini, AM = "#d99a3e", AM2 = "#e2a74c", AML = "#f0c477", FL = "#7c472a", RIMC = "#f5deb0", SK = "#efd398", SKD = "#c08a44", SKL = "#f8e6bc", BEL = "#f3e2b8";
    const SH = K.sm([[40, 46], [46, 30], [62, 18], [86, 14], [110, 18], [128, 30], [138, 46], [128, 56], [104, 62], [74, 63], [52, 58]]);
    const head = K.sm([[8, 47], [12, 41], [22, 36.5], [34, 37], [44, 42], [48, 50], [42, 57], [30, 59], [18, 57], [11, 53]]);
    const fUp = K.taperD([[58, 34], [70, 18], [86, 7], [104, 3]], mini ? 17 : 15, mini ? 7 : 5.5), fDn = K.taperD([[60, 56], [72, 72], [90, 86], [114, 93]], mini ? 19 : 17, mini ? 8 : 6.4);
    const rear = K.taperD([[126, 54], [138, 62], [148, 66]], mini ? 12 : 10, mini ? 6 : 5), tail = K.taperD([[134, 48], [146, 50]], 7, 3);
    const sc = (pts, i) => { const d = K.sm(pts), c = pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]);
      const bl = mini ? K.F(K.blotD(c[0] + 1, c[1] + 1, 1.5, i * 40), FL, .8) : K.F(K.blotD(c[0] - 2, c[1] + 1, 1.25, i * 47), FL, .82) + K.F(K.blotD(c[0] + 4, c[1] - 2.5, .7, i * 31 + 90), FL, .75);
      return K.F(d, i % 2 ? AM : AM2) + K.clip(d, `${K.F(K.sm(pts.map((q) => K.lerp(c, q, .72))), AML, .55)}${bl}`) + K.L(d, RIMC, mini ? 2 : 1.6, .95); };
    const V = [[[58, 30], [70, 22], [82, 24], [80, 36], [64, 38]], [[82, 24], [96, 20], [106, 26], [102, 38], [80, 36]], [[106, 26], [120, 30], [128, 40], [116, 44], [102, 38]],
      [[52, 44], [64, 38], [80, 36], [80, 50], [62, 54]], [[80, 36], [102, 38], [102, 52], [80, 50]], [[102, 38], [116, 44], [126, 50], [110, 56], [102, 52]],
      [[62, 54], [80, 50], [80, 60], [64, 60]], [[80, 50], [102, 52], [100, 61], [80, 60]]];
    let marg = ""; for (let i = 0; i < 13; i++) { const t = i / 12, x = 44 + t * 92, y = 58 - Math.sin(t * Math.PI) * 4; marg += `M${r2(x)},${r2(y - 3)} L${r2(x + 1)},${r2(y + 4)} `; }
    const plates = mini ? K.L("M26,40 L28,46 L38,46", SKD, 1.6, .9) : K.L("M20,40 L24,44 L22,50 M24,44 L32,45 L36,39 M32,45 L34,52 L28,56 M36,39 L42,44 L40,51 L34,52 M14,44 L20,40 M40,51 L46,52", SKD, 1.25, .9);
    const flipP = (pts) => mini ? "" : K.L(pts, SKD, 1.3, .85);
    return `${K.unite([[fUp, SK, K.F("M50,0 L120,0 L60,30Z", SKL, .6) + flipP("M64,26 l7,3 M72,18 l6,4 M80,12 l5,4 M90,7 l4,4")], [rear, SK], [tail, SK]])}
      ${K.unite([[head, SK, `${K.F("M0,52 C16,60 34,62 50,54 V70 H0Z", BEL)}${plates}`], [SH, AM, `${V.map(sc).join("")}${K.F("M30,57 C60,66 110,66 140,52 V80 H30Z", "#c78638")}${K.L(marg, RIMC, 1.4, .9)}`]])}
      ${K.unite([[fDn, SK, `${K.F("M60,62 C78,78 98,88 120,92 L120,104 L60,104Z", SKD, .5)}${flipP("M66,64 l-6,5 M74,72 l-5,6 M84,80 l-4,6 M96,86 l-3,6 M107,90 l-2,5")}`]])}
      ${K.eye(25, 45, 3.2, "#c98f4e")}${K.mouth("M9,50.5 Q14,53.6 21,52.6")}${K.blush(29, 52, 2.6)}`;
  }

  // ---- the rays: seen from the side and a little above, gliding left. The far wing rises behind the body, the near
  // wing sweeps down in front; a thin tail; the body's pale belly shows along its lower edge ----
  function ray(K, o) {
    const mini = K.mini;
    const body = K.sm(o.body), far = K.sm(o.far), near = K.sm(o.near), tail = K.taperD(o.tail, mini ? 5 : 4, mini ? 2.6 : 1.4);
    const sc = (d) => K.clip(d, K.scales(o.sx0, o.sx1, o.sy0, o.sy1, o.r, o.sc, o.hi));
    return `${K.unite([[far, o.top, `${o.farIn || ""}${mini ? "" : sc(far)}`], [tail, o.top]].concat(o.extra || []))}
      ${K.unite([[body, o.top, `${K.F(o.belly, o.bel)}${mini ? "" : sc(body)}${o.bodyIn || ""}`]])}
      ${K.unite([[near, o.top, `${o.nearIn || ""}${mini ? "" : sc(near)}`]])}${o.face || ""}`;
  }
  // ---- the manta ray: seen from above, gliding left: wide pointed wings swept back, the two curled horn-fins either
  // side of its wide mouth, slate blue on top with the pale shoulder patches, a short thin tail ----
  function manta(K) {
    const mini = K.mini, TOP = "#52668b", TD = "#465878", TL = "#63789c", PATCH = "#eceadf", SC = "#475a7c", HI = "#7489ab";
    const up = [[18, 60], [30, 47], [46, 32], [62, 18], [78, 7], [87, 3], [91, 7], [89, 20], [89, 34], [94, 48], [103, 60], [111, 68]];
    const mir = (P) => P.map(([x, y]) => [x, 150 - y]);
    const B = K.sm([[13, 67]].concat(up, [[115, 75]], mir(up).reverse(), [[13, 83]]));
    const lobe = (s) => K.taperD(mir2([[19, 64], [9, 61], [2.5, 56], [3.5, 50.5]], s), mini ? 8 : 6.6, mini ? 5 : 4);
    const mir2 = (P, s) => s > 0 ? P : mir(P);
    const tail = K.taperD([[112, 75], [124, 75.4], [134, 74.4]], mini ? 5.4 : 4.4, mini ? 2.6 : 1.5);
    const patch = (s) => K.F(K.sm(mir2([[24, 61], [33, 50], [47, 38], [57, 40], [52, 50], [41, 58], [31, 64]], s)), PATCH, .96);
    const inside = `${K.F(K.sm([[16, 75], [30, 62], [60, 58], [92, 64], [112, 75], [92, 86], [60, 92], [30, 88]]), TL, .55)}${mini ? "" : K.scales(20, 116, 0, 150, 2.4, SC, HI)}
      ${K.F(K.sm([[89, 20], [90, 34], [96, 50], [106, 62], [114, 70], [120, 40], [100, 2]]), TD, .5)}${K.F(K.sm(mir([[89, 20], [90, 34], [96, 50], [106, 62], [114, 70], [120, 40], [100, 2]])), TD, .5)}${patch(1)}${patch(-1)}`;
    return `${K.unite([[lobe(1), TOP], [lobe(-1), TOP], [tail, TOP], [B, TOP, inside]])}
      ${K.F("M13.4,68 C11,72 11,78 13.4,82 L16,80 C15,77 15,73 16,70Z", "#3b3346")}${K.mouth("M13.4,68 C11,72 11,78 13.4,82")}
      ${K.eye(23, 65.5, 3.1, "#bcd2e8", { ring: PATCH })}${K.eye(23, 84.5, 3.1, "#bcd2e8", { ring: PATCH })}${K.blush(29, 70, 2.3)}${K.blush(29, 80, 2.3)}`;
  }
  function eagleray(K, mini) {
    const TOP = "#3f5d8e", BEL = "#eeeadf", SP = "#f4efe2", SC = "#36517e", HI = "#6683b0";
    const spots = (pts) => pts.map(([x, y, r]) => K.C(x, y, (r || 2.2) * (K.mini ? 1.35 : 1), SP) + (K.mini ? "" : K.C(x, y, (r || 2.2) * .45, TOP))).join("");
    const tl = mini ? [[118, 58], [136, 58], [150, 54], [162, 49]] : [[118, 58], [150, 58], [180, 53], [206, 46]];
    return ray(K, { top: TOP, bel: BEL, sc: SC, hi: HI, r: 2.3, sx0: 14, sx1: 130, sy0: 0, sy1: 112,
      body: [[4, 58.5], [8, 55], [18, 51.5], [40, 47.5], [70, 47.5], [100, 51], [118, 56], [120, 60], [104, 64], [72, 67], [40, 66], [16, 63], [7, 61.5]],
      belly: "M0,60.5 C30,64 80,64.5 130,58.5 V80 H0Z",
      far: [[38, 50], [50, 36], [66, 22], [86, 10], [106, 3], [110, 5], [102, 18], [97, 34], [104, 48], [112, 55]],
      near: [[40, 61], [54, 76], [72, 88], [94, 98], [116, 104], [118, 100], [108, 90], [100, 76], [104, 64], [112, 60]],
      tail: tl,
      farIn: spots(K.mini ? [[60, 34, 2.6], [80, 22, 2.4], [86, 38, 2.4]] : [[56, 40], [66, 31], [78, 24], [90, 16], [72, 40], [84, 32], [96, 24], [88, 42, 2], [100, 12, 1.8]]),
      bodyIn: spots(K.mini ? [[42, 54, 2.2], [70, 53, 2.2]] : [[30, 53.5, 1.8], [46, 52], [62, 51.5], [78, 52.5], [94, 54.5, 1.8]]),
      nearIn: spots(K.mini ? [[64, 76, 2.6], [86, 88, 2.4], [92, 72, 2.4]] : [[56, 72], [68, 80], [80, 88], [94, 94], [74, 70], [86, 78], [98, 86, 2], [92, 68, 2]]),
      face: `${K.eye(22, 53.6, 3, "#c4d6ea")}${K.blush(27, 59.6, 2.4)}${K.mouth("M7,60.6 Q11,62.8 16,62")}` });
  }
  // ---- the bat ray: seen from above, gliding left: broad round-tipped wings, its head a round dome poking out in front
  // with big eyes on top, olive brown with a soft paler rim, a long thin tail ----
  function batray(K) {
    const mini = K.mini, TOP = "#8d7a5f", TD = "#7a6850", TL = "#a8957a", HD = "#9a876b", SC = "#7a684f", HI = "#ae9b7e";
    const up = [[24, 52], [34, 40], [48, 26], [64, 14], [80, 7], [90, 7], [96, 14], [96, 28], [99, 42], [105, 52], [111, 60]];
    const mir = (P) => P.map(([x, y]) => [x, 132 - y]);
    const B = K.sm([[20, 58]].concat(up, [[115, 66]], mir(up).reverse(), [[20, 74]]));
    const head = K.sm([[6, 66], [9, 56], [18, 50], [30, 51], [38, 58], [40, 66], [38, 74], [30, 81], [18, 82], [9, 76]]);
    const tail = K.taperD([[112, 66], [130, 66], [150, 63.5]], mini ? 5 : 4, mini ? 2.4 : 1.3);
    const inside = `${K.F(K.sm([[30, 66], [50, 54], [80, 52], [106, 60], [112, 66], [106, 72], [80, 80], [50, 78]]), TL, .4)}${mini ? "" : K.scales(28, 116, 0, 132, 2.5, SC, HI)}
      ${K.F(K.sm([[96, 14], [96, 28], [100, 44], [110, 58], [120, 30], [104, 0]]), TD, .5)}${K.F(K.sm(mir([[96, 14], [96, 28], [100, 44], [110, 58], [120, 30], [104, 0]])), TD, .5)}`;
    return `${K.unite([[tail, TOP], [B, TOP, inside], [head, HD, `${K.F(K.sm([[10, 66], [16, 56], [28, 54], [36, 62], [34, 72], [24, 78], [14, 76]]), "#ab987b", .55)}${K.skin(12, 36, 56, 78, 4.4, TD, .5)}`]])}
      ${K.L("M30,51.6 C37,56 40,62 40,66 C40,70 37,76 30,80.4", TD, 1.6 * K.m, .8)}
      ${K.eye(23, 58.5, 3.4, "#dcc392", { ring: "#f1e6cc" })}${K.eye(23, 73.5, 3.4, "#dcc392", { ring: "#f1e6cc" })}${K.blush(15, 59, 2.2)}${K.blush(15, 73, 2.2)}${K.mouth("M8.4,61.5 C6.6,64 6.6,68 8.4,70.5")}`;
  }

  // ---- the Spanish dancer: a big red sea slug swimming, its wide frilly edges rippling up and down like a twirled
  // flamenco skirt with a cream rim, folds running out to the ruffles; two little horns at the front and a cream flower
  // of gills at the back. Soft dots, no scales ----
  function spanishdancer(K) {
    const mini = K.mini, R = "#e0474f", RD = "#b4323f", RL = "#f07670", RM = "#fff0e2", GI = "#fbd9c8";
    const top = [[13, 44], [18, 31], [28, 21], [40, 26], [52, 13], [66, 6], [80, 15], [94, 6], [108, 13], [118, 26], [123, 42]];
    const bot = [[120, 58], [112, 72], [98, 83], [84, 75], [70, 89], [54, 87], [42, 75], [28, 81], [18, 66], [12, 55]];
    const B = puffy(top.concat(bot), mini ? 4.4 : 4.6);
    const core = K.sm([[20, 47], [40, 40], [70, 38], [100, 42], [114, 48], [100, 55], [70, 58], [40, 56]]);
    const horn = (x, y, a) => K.taperD([[x, y], [x - 4, y - 8], [x - 5, y - 16]].map((p) => turn([p], a, x, y)[0]), mini ? 8 : 6, mini ? 5.6 : 4);
    const gill = K.sm(ell(106, 27, 9, 6, -30, 10).map((p, i) => i % 2 ? K.lerp([106, 27], p, .55) : p));
    const folds = top.slice(1, -1).map((p, i) => `M${K.pt(K.lerp([20 + i * 10, 46], p, .2))} Q${K.pt([p[0] - 3, (p[1] + 46) / 2])} ${K.pt(K.lerp([20 + i * 10, 46], p, .9))}`).concat(bot.slice(1, -1).map((p, i) => `M${K.pt(K.lerp([110 - i * 10, 52], p, .2))} Q${K.pt([p[0] + 3, (p[1] + 52) / 2])} ${K.pt(K.lerp([110 - i * 10, 52], p, .9))}`));
    return `${K.unite([[horn(21, 37, -18), RD, K.C(15.4, 22, 3, RM)], [horn(28, 35, 4), RD, K.C(24.6, 20, 3, RM)], [gill, GI, K.L("M106,27 L100,21 M106,27 L112,23 M106,27 L110,33", "#f3b3a6", 1.4 * K.m)], [B, R,
        `${K.F("M0,52 C30,58 90,60 126,50 V96 H0Z", RD, .45)}${K.F(core, RL, .75)}${mini ? "" : K.L(folds.join(" "), RD, 1.5, .7)}${rim(K, B, RM, mini ? 4.4 : 3.8, 1)}${K.skin(28, 116, 22, 74, 5, RD, .65)}`]])}
      ${K.eye(26, 46, 3, "#f6c5a8")}${K.blush(32, 53, 2.5)}${K.smile(20, 53, 4)}`;
  }

  // ---- the mandarinfish: a little round dragonet in true blue with wavy orange swirls, big rounded orange fins with a
  // blue rim, a tall first back fin ----
  function mandarinfish(K) {
    const mini = K.mini, BL = "#3f8fe0", BD = "#2f6fc0", OR = "#f39242", ORL = "#ffc36e", FIN = "#f39a4a", BAND = "#f8be74", EDGE = "#4a9ae8";
    const B = K.sm([[9, 43], [13, 31], [27, 22.5], [47, 21], [65, 25.5], [80, 33], [88, 39.5], [80, 47], [64, 55], [44, 60], [25, 58], [13, 52]]);
    const sw = mini ? ["M14,34 C24,30 30,40 40,36 C50,32 56,42 66,38 C74,35 80,40 86,40", "M14,48 C24,44 32,54 44,50 C54,47 60,54 72,48"]
      : ["M15,32 C22,28 28,36 36,32 C44,28 48,36 56,32 C64,29 70,34 78,34", "M12,42 C20,38 26,46 34,42 C42,38 46,47 56,42 C64,38 70,45 84,41", "M18,52 C26,48 32,56 42,52 C50,49 56,56 66,51 C72,48 76,50 80,48", "M30,24 C34,28 40,26 46,24", "M52,58 C56,55 62,56 66,54"];
    return `${K.fin([86, 37], [86, 43], [[93, 26], [101, 25], [105, 34], [105, 46], [101, 55], [93, 54]], FIN, { band: BAND, edge: EDGE, tail: 1, dip: 0 })}
      ${K.fin([31, 23.5], [44, 21.5], [[30, 13], [34, 6], [40, 4], [45, 9], [46, 17]], FIN, { band: BAND, edge: EDGE, dip: 0 })}
      ${K.fin([52, 22.5], [80, 33], [[54, 12], [62, 11], [72, 15], [80, 22], [85, 30]], FIN, { band: BAND, edge: EDGE, dip: 0 })}
      ${K.fin([46, 59], [80, 47], [[48, 68], [58, 71], [70, 67], [80, 60], [86, 52]], FIN, { band: BAND, edge: EDGE, dip: 0 })}
      ${K.body(B, BL, `${K.F("M0,0 H96 V30 C70,26 40,24 0,30Z", BD, .5)}${K.clip("M24,0 H96 V70 H24Z", K.scales(26, 88, 20, 60, 2.6, BD, "#6aa6ec"))}${sw.map((d) => K.L(d, "#2a5fae", mini ? 6.4 : 5.2) + K.L(d, OR, mini ? 4 : 3.2)).join("")}`)}
      ${K.fin([38, 43], [38, 48], [[44, 41], [52, 42], [55, 46], [52, 50.5], [44, 51.5]], FIN, { band: BAND, edge: EDGE, open: 1, dip: 0 })}
      ${K.eye(23, 34, 3.6, "#f2a54a", { ring: "#bfe0ff" })}${K.mouth("M9.6,45 Q13.4,48 18,46.2")}${K.blush(24, 45, 2.6)}`;
  }

  // ---- the parrotfish: a stout turquoise reef fish with big woodblock scales, its neat beak of fused teeth, pink
  // markings round the face and pink-rimmed fins, a crescent tail ----
  function parrotfish(K) {
    const mini = K.mini, TQ = "#3fc2b2", TD = "#2fa194", TL = "#86dccb", SC = "#2a948a", HI = "#8fe6d6", PK = "#f38aa8", FIN = "#46b6aa", BAND = "#86d8cb";
    const B = K.sm([[9, 46], [12, 34], [24, 25], [44, 20.5], [70, 20], [96, 26], [114, 36], [121, 44], [114, 52], [96, 60], [70, 66], [44, 66], [24, 62], [12, 56]]);
    return `${K.fin([116, 39], [116, 49], [[124, 26], [131, 18], [135, 22], [128, 36], [126, 44], [128, 52], [135, 66], [131, 70], [124, 62]], FIN, { band: BAND, edge: PK, tail: 1, dip: 0 })}
      ${K.ridge([[30, 23], [48, 20.5], [66, 20.2], [84, 22.6], [102, 29.4]], [[30, 15], [48, 11], [66, 10.5], [84, 13], [104, 22]], FIN, { band: BAND })}
      ${K.fin([62, 66], [96, 59.5], [[64, 74], [74, 77], [86, 74], [96, 68], [102, 61]], FIN, { band: BAND, edge: PK, dip: 0 })}
      ${K.body(B, TQ, `${K.F("M0,0 H130 V34 C96,28 50,26 0,32Z", TD, .7)}${K.F("M0,54 C40,64 90,62 130,50 V90 H0Z", TL)}${K.clip("M34,0 H130 V90 H38 C44,70 44,40 34,0Z", K.scales(36, 118, 16, 68, 3.8, SC, HI))}
        ${K.L("M14,38 C20,34 28,34 34,38 M13,52 C20,56 28,56 34,52", PK, mini ? 3.4 : 2.6)}${K.lateral([[40, 36], [70, 33], [100, 37], [114, 42]], "#c8f2ea")}`)}
      ${K.outline("M34,28 C40,38 40,52 35,62", 1.8 * K.m)}
      ${K.fin([46, 43], [46, 49], [[53, 39], [62, 40], [66, 45], [62, 51], [53, 53]], "#6fd0c2", { band: "#a6e6dc", edge: PK, open: 1, dip: 0 })}
      ${K.P("M6.5,44.4 Q9.6,40.6 15,42 L15,45.6 Q10,46.4 6.5,45.6Z", "#e9f4ef", 1.3 * K.m)}${K.P("M7,46.4 Q10.6,46.8 15,46.2 L15,49 Q10,50.8 7,47.8Z", "#e9f4ef", 1.3 * K.m)}
      ${K.eye(25, 37, 3.6, "#f2c46a")}${K.blush(27, 48, 2.8)}`;
  }

  // ---- the Moorish idol: a tall disc of cream, gold and soft black bands, a little snout with an orange saddle, and one
  // long cream streamer flowing back from its back fin ----
  function moorishidol(K) {
    const mini = K.mini, CR = "#f6eedb", BK = "#3d3a4c", YL = "#f4c642", OR = "#f2914c", SC = "#d9ccb0", HI = "#fffdf8";
    const B = K.sm([[3, 57], [10, 53.5], [20, 46], [32, 34], [48, 26], [66, 24], [80, 31], [87, 44], [88, 58], [84, 70], [74, 79], [56, 85], [38, 81], [22, 70], [10, 61.5]]);
    const fil = K.taperD(mini ? [[60, 22], [70, 10], [84, 6], [98, 10]] : [[60, 22], [70, 8], [88, 2], [110, 4], [128, 12]], mini ? 6 : 4.6, mini ? 3.4 : 2);
    const dors = "M44,28 C46,16 54,8 62,6 C66,12 72,18 80,30Z", anal = "M54,84 C56,94 62,102 70,104 C74,96 78,88 80,76Z";
    const tail = K.sm([[86, 52], [96, 44], [104, 44], [102, 58], [104, 72], [96, 72], [86, 64]]);
    const bands = `${K.F("M24,0 C30,30 32,60 26,100 L44,100 C50,60 48,30 42,0Z", BK)}${K.F("M62,0 C70,30 72,60 64,100 L76,100 C84,60 82,30 74,0Z", BK)}${K.F("M76,0 H110 V100 H76 C84,60 84,30 76,0Z", YL)}${K.F("M0,40 H18 C20,50 20,62 18,72 H0Z", YL)}`;
    return `${K.unite([[fil, CR], [dors, CR, K.F("M58,0 C66,10 72,20 80,32 L84,32 L70,0Z", BK)], [anal, BK, K.F("M50,84 C60,92 66,98 72,104 L80,104 L80,84Z", YL, .9)], [tail, BK, rim(K, tail, CR, 1.6, .95)],
        [B, CR, `${K.clip("M44,0 H64 V100 H44Z", K.scales(44, 64, 22, 88, 2.6, SC, HI))}${bands}${K.F("M0,50 C6,49 12,50 16,52 L16,60 C10,58 4,58 0,58Z", OR)}`]])}
      ${K.eye(30, 49, 3.2, "#e8d6a8", { ring: CR })}${K.mouth("M3.6,57.6 Q5.6,58.8 8,58.2")}${K.blush(22, 62, 2.6)}`;
  }

  // ---- the lionfish: cream with soft coral-red stripes, and big soft fan fins: the striped pectoral fans spread like a
  // mane, a tall back fin of long soft rays with rounded tips (no spikes), little soft flaps over the eye ----
  function lionfish(K) {
    const mini = K.mini, CR = "#fbe8d8", RD = "#df625a", RDD = "#c24d48", FIN = "#f6c2b4", FB = "#e8786c", SC = "#e9c2ae", HI = "#fffdf8";
    const B = K.sm([[12, 58], [18, 47], [32, 39], [54, 37], [78, 41], [98, 49], [108, 56], [98, 62], [78, 68], [54, 72], [32, 70], [18, 66]]);
    // the fan: base at (50,60), its rays fanned out down and back, the edge round and smooth; red bands cross the rays
    const fanE = [[42, 74], [44, 88], [54, 100], [70, 108], [88, 110], [104, 104], [112, 92]];
    const fanBand = (s) => { const P = fanE.map((e) => K.lerp([52, 62], e, s)); return K.sm(P, false); };
    const fan = `${K.fin([46, 60], [58, 64], fanE, FIN, { band: "#fadad0", rib: RDD, dip: 0 })}${K.clip(`M46,60 ${K.sm(fanE, false).replace(/^M/, "L")} L58,64Z`, [.42, .62, .82].map((s) => K.L(fanBand(s), FB, mini ? 4 : 3.2, .8)).join(""))}`;
    // the back fin: long soft rays with a membrane between, rounded tips
    const db = [[28, 41], [40, 38], [52, 37], [64, 38], [76, 41], [88, 45], [98, 49]], dt = [[30, 22], [38, 10], [50, 5], [62, 7], [75, 13], [88, 23], [100, 36]];
    const dorsal = `${K.ridge(db, dt, FIN, { band: "#fadad0", rib: RDD })}${K.L(db.map((b, i) => `M${K.pt(K.lerp(b, dt[i], .35))} L${K.pt(K.lerp(b, dt[i], .5))} M${K.pt(K.lerp(b, dt[i], .7))} L${K.pt(K.lerp(b, dt[i], .82))}`).join(" "), FB, mini ? 3.4 : 2.6, .85)}${dt.slice(1, -1).map(([x, y]) => K.Co(x, y, mini ? 2.2 : 1.7, FIN, 1.2 * K.m)).join("")}`;
    const stripes = (mini ? [24, 40, 56, 72, 88] : [22, 32, 42, 52, 62, 72, 82, 92, 100]).map((x) => `M${x},30 C${x + 4},48 ${x + 4},62 ${x - 2},80`);
    return `${dorsal}
      ${K.fin([104, 52], [104, 60], [[112, 44], [122, 44], [128, 52], [128, 60], [122, 68], [112, 68]], FIN, { band: "#fadad0", rib: RDD, tail: 1, dip: 0 })}
      ${K.fin([76, 68], [92, 62], [[78, 78], [86, 82], [94, 78], [98, 68]], FIN, { band: "#fadad0", rib: RDD, dip: 0 })}
      ${K.body(B, CR, `${K.clip("M36,0 H112 V90 H36Z", K.scales(38, 106, 34, 72, 2.7, SC, HI))}${K.L(stripes.join(" "), "#b23c42", mini ? 5.4 : 4.2, .95)}${K.F("M0,60 C30,72 70,74 110,58 V90 H0Z", "#fdf1e6", .6)}`)}
      ${fan}
      ${K.P("M27,40 C26,34 29,30 32,31 C33,34 32,38 30,41Z", FIN, K.FW * .8)}
      ${K.eye(27, 49, 3.4, "#e9a46e")}${K.mouth("M12.6,58.6 Q17,61.6 22.6,60")}${K.blush(28, 59, 2.8)}`;
  }

  // ---- the cuttlefish: an oval mantle with a thin rippling fin skirt all round its edge (a sea-glass green rim), zebra
  // bands down its back, a big eye, and its arms in a neat bundle in front ----
  function cuttlefish(K) {
    const mini = K.mini, M = "#c99868", MD = "#8e6443", ML = "#e8c79c", SK = "#e9cfa6", SKR = "#8fd6c8", ARM = "#cf9f70";
    const mantle = K.sm([[38, 30], [60, 22], [90, 20], [114, 25], [128, 34], [132, 43], [128, 52], [114, 60], [90, 65], [60, 64], [38, 58]]);
    const skirt = (s) => { const P = []; for (let i = 0; i <= 16; i++) { const t = i / 16, x = 44 + t * 86, y = s < 0 ? 22 - Math.sin(t * Math.PI) * 3.4 - (t > .85 ? (t - .85) * -40 : 0) : 64 + Math.sin(t * Math.PI) * 3.4 - (t > .85 ? (t - .85) * 40 : 0); P.push([x, y + s * (3.5 + Math.sin(t * 18) * 1.4)]); } return P; };
    const sT = skirt(-1), sB = skirt(1);
    const head = K.sm([[18, 44], [22, 34], [32, 29], [44, 30], [48, 44], [44, 57], [32, 59], [22, 54]]);
    const arms = [[[22, 38], [12, 36], [3, 38]], [[21, 42], [10, 42], [2, 45]], [[21, 46], [11, 48], [3, 52]], [[22, 50], [13, 54], [6, 60]], [[24, 53], [17, 59], [12, 64]]];
    const zebra = (mini ? [56, 76, 96, 114] : [52, 62, 72, 82, 92, 102, 112, 120]).map((x) => `M${x},20 C${x - 5},30 ${x + 5},38 ${x - 2},46`).join(" ");
    return `${K.ridge(sT.map(([x, y]) => [x, y + 5]), sT, SK, { band: "#f2dfc0", rib: "#b9a07e", soft: 1 })}${K.ridge(sB.map(([x, y]) => [x, y - 5]), sB, SK, { band: "#f2dfc0", rib: "#b9a07e", soft: 1 })}
      ${K.L(K.sm(sT, false), SKR, mini ? 2.6 : 2, .95)}${K.L(K.sm(sB, false), SKR, mini ? 2.6 : 2, .95)}
      ${K.unite(arms.map((a, i) => [K.taperD(a, mini ? 7.4 : 6, mini ? 4 : 3), ARM, ""]).concat([[head, M, K.F("M0,50 C20,58 40,58 52,52 V70 H0Z", ML)],
        [mantle, M, `${K.F("M30,48 C60,58 100,58 136,46 V70 H30Z", ML)}${K.L(zebra, MD, mini ? 4.2 : 3, .75)}${K.skin(46, 126, 26, 60, 5, "#f0d6b0", .8)}`]]))}
      ${K.L("M44,31 C47,40 47,50 44,57", MD, 1.6 * K.m, .7)}
      ${K.eye(33, 39, 4, "#e6c47c")}${K.blush(38, 48, 2.6)}${K.smile(25, 47, 3.4)}`;
  }

  // ---- the bobtail squid: face on, a round little mantle with two round ear fins, big eyes, short curled arms below;
  // rosy with little chromatophore spots ----
  function bobtail(K) {
    const mini = K.mini, R = "#eba27e", RD = "#c9694e", RL = "#f8cdb2", SP = "#c8604a";
    const mantle = K.sm([[48, 6], [64, 9], [72, 22], [72, 40], [64, 50], [48, 53], [32, 50], [24, 40], [24, 22], [32, 9]]);
    const ear = (s) => K.sm([[48 + s * 22, 22], [48 + s * 34, 14], [48 + s * 42, 20], [48 + s * 42, 32], [48 + s * 34, 38], [48 + s * 22, 36]]);
    const earIn = (s) => K.F(K.sm([[48 + s * 26, 25], [48 + s * 34, 19], [48 + s * 39, 24], [48 + s * 38, 31], [48 + s * 26, 33]]), RL);
    const head = K.sm([[26, 50], [34, 44], [48, 43], [62, 44], [70, 50], [66, 60], [48, 64], [30, 60]]);
    const tips = [[18, 76], [28, 84], [40, 88], [56, 88], [68, 84], [78, 76]], roots = [[34, 60], [39, 62], [45, 63], [51, 63], [57, 62], [62, 60]];
    const arms = tips.map((t, i) => { const r = roots[i], s = t[0] < 48 ? -1 : 1; return K.taperD([r, K.lerp(r, t, .6), t, [t[0] - s * 3, t[1] - 3]], mini ? 7.4 : 6.2, mini ? 3.6 : 2.8); });
    const spots = mini ? [[40, 18, 2], [56, 18, 2], [48, 32, 2]] : [[38, 16, 1.6], [50, 13, 1.4], [60, 20, 1.5], [44, 26, 1.3], [56, 32, 1.6], [36, 34, 1.4], [64, 40, 1.3], [26, 52, 1.1], [68, 54, 1.1]];
    return `${K.unite(arms.map((d) => [d, R, ""]).concat([[ear(-1), R, earIn(-1)], [ear(1), R, earIn(1)],
        [mantle, R, `${K.F("M20,40 C36,50 60,50 76,40 V60 H20Z", RL)}${dots(K, spots, 1.4, SP, .8)}${K.skin(30, 66, 10, 46, 4.4, RD, .45)}`], [head, R, K.F("M20,56 C36,64 60,64 76,56 V70 H20Z", RL)]]))}
      ${K.eye(39, 52, 4.2, "#9cc9d8", { ring: "#fde9dc" })}${K.eye(57, 52, 4.2, "#9cc9d8", { ring: "#fde9dc" })}${K.blush(31, 59, 2.6)}${K.blush(65, 59, 2.6)}${K.smile(48, 59, 4)}`;
  }

  // ---- the frogfish: a round lumpy orange fish with a wide closed smile, a little lure on a rod on its forehead, and
  // its fins like hands, standing on the reef ----
  function frogfish(K) {
    const mini = K.mini, O = "#f4a346", OD = "#dc8434", OL = "#fad08c", FIN = "#f5b25a", BAND = "#fbd08e", SC = "#d98a38";
    const B = puffy([[13, 50], [16, 36], [26, 25], [40, 18], [56, 15], [72, 18], [86, 28], [93, 42], [90, 56], [80, 66], [62, 72], [42, 72], [26, 66], [17, 58]], mini ? 2 : 1.6);
    const armF = K.taperD([[40, 66], [36, 76], [30, 82]], mini ? 10 : 9, mini ? 7 : 6), armB = K.taperD([[60, 70], [62, 79], [66, 84]], mini ? 9 : 8, mini ? 6 : 5);
    const hand = (x, y, s) => K.fin([x - 4 * s, y], [x + 4 * s, y], [[x - 7 * s, y + 4], [x - 4 * s, y + 7.5], [x, y + 8.5], [x + 4 * s, y + 7.5], [x + 7 * s, y + 4]], FIN, { band: BAND, dip: 0 });
    const warts = mini ? [[50, 30, 2.6], [70, 44, 2.4], [40, 56, 2.4]] : [[44, 26, 2], [60, 24, 1.8], [74, 32, 2.2], [52, 40, 1.6], [70, 50, 2], [84, 44, 1.6], [36, 50, 1.8], [56, 58, 1.6], [76, 60, 1.4]];
    return `${K.fin([88, 46], [88, 56], [[95, 42], [101, 44], [103, 51], [101, 58], [95, 60]], FIN, { band: BAND, tail: 1, dip: 0 })}
      ${K.fin([56, 16], [82, 24], [[60, 9], [68, 7], [77, 10], [84, 17]], FIN, { band: BAND, dip: 0 })}
      ${K.L("M30,22 C27,14 22,8 15,6", K.INK, 2 * K.m + 2.2)}${K.L("M30,22 C27,14 22,8 15,6", "#f3b25e", 2 * K.m)}${K.P(K.sm(ell(13.5, 5.5, 3.4, 2.6, -20, 8)), "#f49ab0", 1.3 * K.m)}
      ${hand(66, 84, 1)}${K.unite([[armB, O], [armF, O], [B, O, `${K.F("M0,56 C30,70 70,72 100,58 V90 H0Z", OL)}${K.clip("M30,0 H104 V90 H30Z", K.scales(32, 94, 14, 74, 2.8, SC, "#fbc278"))}${dots(K, warts, 2, OD, .55)}`]])}
      ${hand(30, 82, -1)}
      ${K.eye(28, 37, 3.6, "#e6c07a")}${K.L("M13.6,47 C18,53 26,55 34,52", K.INK, 2.2 * K.m)}${K.L("M15,49.2 C20,52.6 26,53.4 31,52", "#f08a6e", 1.2 * K.m, .8)}${K.blush(36, 47, 2.8)}`;
  }

  // ---- the garden eel: one splendid garden eel standing up out of its burrow in the sand, orange with cream rings,
  // swaying in an S, looking left ----
  function gardeneel(K) {
    const mini = K.mini, O = "#f2964c", CR = "#fbeedd", OD = "#d97a36", SA = "#f1d89c", SAD = "#e0c07e";
    const R = K.ribbon([[18, 15], [29, 18], [38, 30], [41, 48], [35, 66], [40, 84], [42, 104]], K.table([[0, 5], [.04, 7], [.1, 7.8], [1, 7.2]]), 70, 1.8);
    let rings = ""; const st = mini ? .15 : .09; for (let u = .12; u < .98; u += st) { const a = R.at(u), b = R.at(u + st * .45); rings += `M${K.pt(K.lerp(a.top, a.p, -.3))} L${K.pt(K.lerp(a.bot, a.p, -.3))} L${K.pt(K.lerp(b.bot, b.p, -.3))} L${K.pt(K.lerp(b.top, b.p, -.3))}Z `; }
    const hd = R.at(.035), ey = K.lerp(hd.top, hd.bot, .42);
    const sand = "M0,112 C4,104 14,99 28,98.5 C34,97 38,97 44,97.5 C56,98 66,103 70,112Z";
    return `${K.body(R.d, O, `${K.F(rings, CR)}${mini ? "" : K.scalesAlong(R, .14, .95, 2.1, OD, "#f8b880", 2)}`)}
      ${K.body(sand, SA, `${K.L("M8,106 q5,-2.6 10,0 M48,104 q5,-2.6 10,0 M26,108 q5,-2.4 10,0", SAD, 1.6 * K.m, .9)}`)}${K.F("M32,98.6 C36,96.4 47,96.4 50,98.6 C47,100.6 36,100.6 32,98.6Z", "#c9a868")}
      ${K.eye(ey[0] + 1.4, ey[1], 3, "#e2b06a")}${K.blush(ey[0] + 6.4, ey[1] + 5, 2.3)}${K.mouth(`M${r2(R.at(0).p[0] - 1.4)},${r2(R.at(0).p[1] + 2)} q2.4,1.8 5.2,.8`)}`;
  }

  // =============================== THE KELP FOREST ===============================

  // ---- the garibaldi: a deep-bodied damselfish in pure bright orange, big calm scales, soft rounded fins with a gold
  // inner band, a gently forked tail ----
  function garibaldi(K) {
    const O = "#f27a30", OD = "#e0621f", OL = "#f8a35a", SC = "#cf5a1c", HI = "#fba864", FIN = "#f5893c", BAND = "#fbbf6a";
    const B = K.sm([[8, 44], [12, 32], [24, 22], [44, 17], [64, 18], [82, 24], [94, 34], [98, 42], [94, 50], [82, 58], [64, 64], [44, 66], [24, 62], [12, 54]]);
    return `${K.fin([94, 37], [94, 48], [[101, 28], [108, 22], [109, 32], [104, 42.5], [109, 53], [108, 63], [101, 57]], FIN, { band: BAND, tail: 1, dip: 0 })}
      ${K.ridge([[30, 21], [44, 17.6], [58, 17.4], [72, 19.6], [86, 26.6]], [[30, 13], [44, 8.6], [58, 8], [72, 10], [90, 18]], FIN, { band: BAND })}
      ${K.fin([60, 64], [84, 57], [[62, 72], [70, 75], [80, 72], [88, 64], [90, 58]], FIN, { band: BAND, dip: 0 })}
      ${K.body(B, O, `${K.F("M0,0 H104 V30 C76,24 40,22 0,30Z", OD, .6)}${K.F("M0,52 C30,62 70,62 104,48 V80 H0Z", OL)}${K.clip("M30,0 H104 V80 H33 C38,62 38,36 30,0Z", K.scales(32, 96, 14, 68, 3.5, SC, HI))}${K.lateral([[34, 32], [58, 28], [80, 31], [92, 38]], "#ffd29a")}`)}
      ${K.outline("M30,25 C35,34 35,50 31,59", 1.8 * K.m)}
      ${K.fin([42, 42], [42, 48], [[49, 38], [58, 39], [62, 44.5], [58, 50], [49, 52]], "#f9a050", { band: "#fcc884", open: 1, dip: 0 })}
      ${K.eye(21, 36, 3.6, "#c98a4e")}${K.mouth("M8.6,45 Q12.6,48 17.6,46.4")}${K.blush(23, 46, 2.8)}`;
  }

  // ---- the giant Pacific octopus: a big red-orange octopus, its baggy mantle behind its head, eight arms curling out
  // with cream suckers showing on the curls; wrinkly soft skin with dots ----
  function pacificoctopus(K) {
    const mini = K.mini, R = "#d9623f", RD = "#b34a33", RL = "#ee8a64", SU = "#f7d8c4", SP = "#f3a07c";
    const mantle = K.sm([[56, 36], [64, 20], [80, 8], [102, 4], [124, 10], [136, 24], [134, 40], [120, 50], [96, 54], [74, 54], [60, 50]]);
    const head = K.sm([[40, 52], [46, 40], [60, 34], [76, 38], [82, 50], [78, 62], [60, 66], [46, 62]]);
    // the arms: [points], root width; the near ones last. Each curls at the tip
    const A = mini ? [[[48, 60], [30, 64], [14, 70], [8, 80], [16, 84], [20, 78]], [[56, 64], [46, 80], [40, 96], [48, 106], [56, 100]], [[66, 64], [70, 82], [80, 98], [94, 104], [98, 96]], [[74, 60], [92, 72], [110, 86], [126, 90], [128, 82]]]
      : [[[78, 58], [100, 66], [118, 78], [134, 84], [144, 80], [140, 74]], [[46, 58], [30, 58], [16, 62], [8, 70], [12, 76], [18, 72]], [[50, 62], [34, 72], [22, 86], [22, 98], [30, 100], [32, 92]], [[58, 64], [50, 80], [46, 96], [52, 108], [60, 106]],
        [[66, 64], [68, 82], [76, 98], [88, 106], [94, 100]], [[72, 62], [86, 76], [102, 92], [118, 100], [122, 92]]];
    const suck = (pts) => { if (mini) return ""; const P = K.resample(K.cr(pts.slice(-4), 6), 6); return P.slice(1, 6).map((p, i) => K.Co(p[0], p[1], 1.5 - i * .1, SU, .9)).join(""); };
    const arms = A.map((a) => [K.taperD(a, mini ? 13 : 11, mini ? 4 : 3), R, ""]);
    return `${K.unite(arms.concat([[mantle, R, `${K.F("M60,40 C80,52 110,52 140,36 V60 H60Z", RD, .5)}${K.bands(["M80,12 C86,24 86,38 82,50", "M102,6 C108,20 108,36 104,52", "M122,12 C126,24 124,36 120,48"], RL, 2, .55)}${K.skin(64, 132, 10, 50, 5.2, SP, .9)}`],
        [head, R, `${K.F("M30,58 C50,68 70,68 90,58 V80 H30Z", RD, .4)}${K.skin(46, 78, 40, 62, 4.6, SP, .9)}`]]))}
      ${A.map(suck).join("")}
      ${K.eye(56, 46, 3.6, "#e6b46a")}${K.eye(70, 44, 3.4, "#e6b46a")}${K.blush(50, 55, 2.8)}${K.blush(76, 53, 2.8)}${K.smile(63, 55, 4.4)}`;
  }

  // ---- the California sheephead: a grown-up boy: a soft black head with a round bump, a rose-red middle, a black tail
  // end, a cream chin and two neat front teeth ----
  function sheephead(K) {
    const mini = K.mini, RD = "#df6b65", RDD = "#c4524d", BK = "#4b4559", BKL = "#6a6478", CH = "#f3e8da", FIN = "#4f4a5e", BAND = "#76708a";
    const B = K.sm([[8, 46], [10, 34], [18, 22], [32, 14], [50, 14], [72, 20], [98, 29], [118, 38], [124, 45], [118, 52], [98, 60], [74, 66], [52, 70], [32, 68], [17, 62], [10, 55]]);
    const head = "M0,0 H40 C46,20 46,50 38,80 H0Z", tailP = "M96,0 C102,20 102,50 96,80 H140 V0Z";
    return `${K.fin([120, 41], [120, 49], [[128, 30], [135, 26], [137, 36], [133, 45], [137, 54], [135, 64], [128, 60]], FIN, { band: BAND, tail: 1, dip: 0 })}
      ${K.ridge([[36, 15], [56, 15.2], [76, 20.4], [96, 27.8], [112, 34.6]], [[36, 7], [56, 6.6], [76, 11], [96, 18.6], [116, 27]], FIN, { band: BAND })}
      ${K.fin([70, 66], [104, 58], [[72, 74], [82, 77], [94, 74], [104, 68], [110, 60]], FIN, { band: BAND, dip: 0 })}
      ${K.body(B, RD, `${K.clip("M38,0 H100 V80 H38Z", K.scales(40, 100, 12, 72, 3.4, RDD, "#f0938c"))}${K.F(head, BK)}${K.F(tailP, BK)}${K.clip(tailP, K.scales(98, 124, 20, 64, 3.2, "#3d384a", BKL))}
        ${K.F("M6,51 C14,54 22,58 30,62 C22,66 12,63 6,57Z", CH)}${K.lateral([[42, 32], [70, 30], [96, 35], [116, 42]], "#f5b2aa")}`)}
      ${K.fin([46, 44], [46, 50], [[53, 40], [62, 41], [66, 46.5], [62, 52], [53, 54]], "#e57f78", { band: "#f2a49c", open: 1, dip: 0 })}
      ${K.teeth([[8.4, 46.6], [12, 47.4], [16, 48.4]], 2, 4.2, 3.6, .05, .75, [12, 52])}${K.mouth("M8.4,46.6 Q14,49.4 20,48")}
      ${K.eye(24, 33, 3.6, "#e9b87a", { ring: "#efe3d2" })}${K.blush(28, 44, 2.6)}`;
  }

  // ---- the purple sea urchin: a round purple pincushion of short soft spines with round tips, little pink tube feet
  // below, and a sweet face. Not sharp: thick rounded spines ----
  function urchin(K) {
    const mini = K.mini, PU = "#7d50ae", PUD = "#62408e", PUL = "#a37ad0", SPN = "#9466c6", SPT = "#c3a2e6", TF = "#f4b6d4";
    const dome = K.sm([[10, 56], [12, 40], [24, 26], [45, 20], [66, 26], [78, 40], [80, 56], [66, 62], [45, 64], [24, 62]]);
    const spine = (a, len, w) => { const r = a * Math.PI / 180, c = [45 + Math.cos(r) * 30, 46 + Math.sin(r) * 24], e = [45 + Math.cos(r) * (30 + len), 46 + Math.sin(r) * (24 + len)];
      return [K.taperD([K.lerp([45, 46], c, .8), e], w, w * .62), e]; };
    const back = [], front = []; for (let a = -186; a <= 6; a += mini ? 18 : 11) { back.push(spine(a + (mini ? 9 : 5.5), mini ? 9 : 9, mini ? 6.4 : 5)); front.push(spine(a, mini ? 12 : 12.5, mini ? 7 : 5.4)); }
    const tips = (L, col) => L.map(([, e]) => K.C(e[0], e[1], mini ? 2.2 : 1.6, col)).join("");
    const feet = mini ? "" : [16, 26, 36, 54, 64, 74].map((x, i) => K.taper([[x, 62], [x + (i < 3 ? -2 : 2), 68]], 3, 2.4, TF, 1.2)).join("");
    return `${K.unite(back.map(([d]) => [d, PUD]))}${tips(back, PUL)}${feet}
      ${K.unite(front.map(([d]) => [d, SPN]).concat([[dome, PU, `${K.F("M0,52 C20,66 70,66 90,52 V70 H0Z", PUD, .6)}${K.bands(["M45,20 C40,34 40,48 45,64", "M26,25 C24,38 24,50 28,62", "M64,25 C66,38 66,50 62,62"], PUL, 2, .45)}${mini ? "" : dots(K, [[45, 26, 1.4], [45, 32, 1.4], [38, 30, 1.2], [52, 30, 1.2]], 1.3, SPT, .9)}`]]))}
      ${tips(front, SPT)}
      ${K.eye(36, 47, 3.6, "#c9a8e6", { ring: "#efe4f8" })}${K.eye(54, 47, 3.6, "#c9a8e6", { ring: "#efe4f8" })}${K.blush(29, 55, 2.8)}${K.blush(61, 55, 2.8)}${K.smile(45, 55, 4.4)}`;
  }

  // ---- the decorator crab: a rounded tan crab seen from the side, its shell dressed with red seaweed, a yellow sponge,
  // a pink anemone and a green tuft; two big front claws on strong arms, three short thick bent legs ----
  function decoratorcrab(K) {
    const mini = K.mini, SH = "#cf8a5c", SHD = "#b06b44", SHL = "#e7ae82", CL = "#e29a6a", CLD = "#c4734a";
    const shell = K.sm([[30, 50], [34, 38], [48, 30], [68, 28], [88, 32], [100, 42], [102, 54], [90, 62], [64, 64], [40, 62]]);
    const leg = (pts) => K.taper(pts, mini ? 9 : 8, mini ? 6.6 : 5.6, SH);
    // a claw: an arm from inside the shell out to the wrist, then the pincer (an upper and a lower finger)
    const claw = (arm, k, fill, fd) => { const [x, y] = arm[arm.length - 1];
      return `${K.taper(arm, mini ? 10 : 8.6, mini ? 8.6 : 7.4, fill)}${K.P(K.sm([[x + 3, y - 4.6], [x - 6 * k, y - 8.4], [x - 13 * k, y - 6.4], [x - 14.5 * k, y - 2.4], [x - 4 * k, y - .4]]), fill)}${K.P(K.sm([[x + 3, y + 3.4], [x - 5 * k, y + 6.4], [x - 11 * k, y + 5], [x - 12.4 * k, y + 1.8], [x - 3 * k, y + .8]]), fd)}`; };
    const weed = [K.taperD([[50, 34], [46, 20], [50, 10], [45, 1]], mini ? 8 : 6.6, mini ? 4.6 : 3.4), K.taperD([[50, 30], [58, 20], [62, 10]], mini ? 6.6 : 5.4, mini ? 4.2 : 3), K.taperD([[48, 24], [38, 16], [35, 6]], mini ? 6 : 5, mini ? 4 : 2.8)];
    const sponge = puffy([[66, 32], [66, 16], [74, 8], [86, 8], [94, 16], [96, 32]], mini ? 3 : 2.6);
    const anem = K.sm([[90, 34], [92, 26], [100, 24], [104, 30], [100, 38]]);
    const tuft = [K.taperD([[38, 36], [32, 28], [26, 24]], 4.4, 2.6), K.taperD([[40, 34], [38, 24], [40, 16]], 4.4, 2.6)];
    return `${leg([[86, 60], [94, 68], [96, 78]])}${claw([[42, 44], [32, 42], [24, 44]], .9, CLD, CLD)}
      ${K.unite(weed.map((d) => [d, "#d9566a"]).concat([[sponge, "#f2c64a", dots(K, [[74, 20, 2], [84, 16, 1.8], [80, 26, 1.9], [88, 25, 1.6]], 1.8, "#d9a62e")], [shell, SH, `${K.F("M20,56 C50,66 90,66 110,52 V70 H20Z", SHD, .6)}${K.F("M40,36 C56,30 80,30 96,38 C80,36 56,36 40,40Z", SHL)}${K.skin(36, 98, 36, 60, 4.6, SHD, .7)}`]]))}
      ${leg([[50, 61], [46, 69], [48, 78]])}${leg([[66, 63], [66, 71], [70, 79]])}${claw([[44, 56], [34, 60], [22, 61]], 1, CL, CLD)}
      ${K.taper([[36, 42], [33, 34]], 3.4, 3, SH, 1.4 * K.m)}${K.taper([[42, 40], [41, 31]], 3.4, 3, SH, 1.4 * K.m)}
      ${K.eye(33, 33, 2.6, "#e2b67a")}${K.eye(41, 30, 2.6, "#e2b67a")}${K.blush(44, 49, 2.6)}${K.smile(37, 50, 3.6)}`;
  }

  // ---- the giant kelpfish: long, slim and golden like a kelp blade, a soft back fin all along it, two pale stripes,
  // fine calm scales and a little pointed (rounded) snout ----
  function kelpfish(K, mini) {
    const G = "#bda54c", GD = "#9a853c", GL = "#e3d28c", FIN = "#c8b055", BAND = "#e0cc80", RIB = "#8e7a34";
    const L = mini ? 104 : 150;
    const R = mini ? K.ribbon([[6, 34], [30, 30], [60, 34], [88, 40], [100, 38]], K.table([[0, 2], [.06, 7.4], [.18, 13.4], [.48, 14], [.76, 9.6], [.92, 4.4], [1, 3]]), 70, 1.4)
      : K.ribbon([[6, 32], [40, 28.5], [80, 30], [118, 34], [140, 32]], K.table([[0, 2], [.05, 7.4], [.17, 13.2], [.48, 14], [.78, 9.6], [.92, 4.4], [1, 3]]), 90, 1.4);
    const fb = [], ft = [], ab = [], at = []; const NF = mini ? 10 : 18;
    for (let i = 0; i <= NF; i++) { const u = .14 + .78 * i / NF, a = R.at(u), h = 6.4 - 1.6 * i / NF; fb.push(K.lerp(a.top, a.p, .25)); ft.push([a.top[0] - a.nm[0] * h, a.top[1] - a.nm[1] * h]); }
    for (let i = 0; i <= NF / 2; i++) { const u = .5 + .42 * i / (NF / 2), a = R.at(u), h = 5; ab.push(K.lerp(a.bot, a.p, .25)); at.push([a.bot[0] + a.nm[0] * h, a.bot[1] + a.nm[1] * h]); }
    const e = R.at(1), tl = [e.p[0] - e.T[0] * 2, e.p[1]], hd = R.at(.07), ey = K.lerp(hd.top, hd.bot, .38);
    const stripe = (f) => K.sm([.12, .3, .5, .7, .9].map((u) => K.lerp(R.at(u).top, R.at(u).bot, f)), false);
    return `${K.ridge(fb, ft, FIN, { band: BAND, rib: RIB })}${K.ridge(ab, at, FIN, { band: BAND, rib: RIB })}
      ${K.fin([tl[0], tl[1] - 3], [tl[0], tl[1] + 3], [[tl[0] + 5, tl[1] - 8], [tl[0] + 9.5, tl[1] - 5], [tl[0] + 10.5, tl[1]], [tl[0] + 9.5, tl[1] + 5], [tl[0] + 5, tl[1] + 8]], FIN, { band: BAND, rib: RIB, tail: 1, dip: 0 })}
      ${K.body(R.d, G, `${K.F(K.sm([.0, .25, .5, .75, 1].map((u) => K.lerp(R.at(u).top, R.at(u).bot, .3)).concat([[L, 0], [0, 0]])), GD, .55)}${K.scalesAlong(R, .16, .94, 2.3, GD, "#e8d79a", 2)}${K.L(stripe(.48), GL, mini ? 2.6 : 2.2, .95)}${K.L(stripe(.74), GL, mini ? 2 : 1.6, .8)}`)}
      ${K.fin(K.lerp(R.at(.22).p, R.at(.22).bot, .3), K.lerp(R.at(.25).p, R.at(.25).bot, .3), [K.lerp(R.at(.25).p, R.at(.25).bot, 1.5), K.lerp(R.at(.3).p, R.at(.3).bot, 1.7), K.lerp(R.at(.33).p, R.at(.33).bot, 1.1)], "#d6c06a", { band: BAND, rib: RIB, open: 1, dip: 0 })}
      ${K.eye(ey[0] + 1, ey[1], 2.8, "#d9b45a")}${K.blush(ey[0] + 5.6, ey[1] + 4.6, 2.2)}${K.mouth(`M${r2(R.at(0).p[0] - 1.6)},${r2(R.at(0).p[1] + .6)} q2.6,1.6 5.6,1`)}`;
  }

  // ---- the sea hare: a big soft sea slug in rosy mauve with pale rings of spots, two rolled feelers standing up like a
  // hare's ears, little feelers at the front, and frilly flaps folded up over its back ----
  function seahare(K) {
    const mini = K.mini, M = "#b8727e", MD = "#93566a", ML = "#d79aa2", SP = "#f5e0d2";
    const B = K.sm([[10, 54], [14, 42], [24, 34], [40, 30], [60, 24], [80, 23], [94, 32], [101, 48], [96, 61], [80, 68], [56, 70], [32, 68], [16, 64]]);
    const flap = K.sm([[48, 30], [54, 18], [66, 12], [80, 13], [92, 22], [94, 34], [82, 30], [68, 28], [56, 32]]);
    const ear = (x, y, x2, y2) => K.taperD([[x, y], [(x + x2) / 2 - 1, (y + y2) / 2], [x2, y2]], mini ? 6.6 : 5.4, mini ? 5 : 4.2);
    const feel = K.taperD([[14, 56], [7, 60], [3, 66]], mini ? 5 : 4, mini ? 3.4 : 2.6);
    const spots = mini ? [[40, 50, 2.4], [62, 52, 2.4], [80, 48, 2.2]] : [[34, 48, 1.8], [46, 54, 1.6], [58, 48, 1.8], [70, 56, 1.6], [82, 50, 1.8], [90, 58, 1.4], [26, 58, 1.4], [62, 62, 1.4]];
    return `${K.unite([[ear(24, 36, 16, 16), M, K.L("M22,32 L17,20", ML, 1.6 * K.m, .8)], [ear(32, 33, 30, 13), M, K.L("M31,29 L30,17", ML, 1.6 * K.m, .8)], [feel, M], [B, M,
        `${K.F("M0,60 C30,72 80,72 104,56 V80 H0Z", MD, .5)}${spots.map(([x, y, r]) => K.C(x, y, r * 1.8, SP, .5) + K.C(x, y, r, SP)).join("")}${K.skin(20, 96, 34, 66, 4.6, MD, .55)}`],
        [flap, ML, `${K.L("M56,30 C60,22 66,18 74,17 M66,29 C70,22 76,19 84,19 M78,29 C82,25 86,24 90,26", M, 1.6 * K.m, .7)}${rim(K, flap, "#f0c6c8", 1.6, .9)}`]])}
      ${K.eye(27, 43, 3.2, "#e9c0a4")}${K.blush(32, 51, 2.6)}${K.smile(18, 50, 3.6)}`;
  }

  DEEP.add({
    seahorse: { box: [76, 112], art: (K) => seahorse(K) },
    seadragon: { box: [162, 104], art: (K) => seadragon(K) },
    hawksbill: { box: [152, 100], art: (K) => hawksbill(K) },
    manta: { box: [136, 150], art: (K) => manta(K) },
    eagleray: { box: [210, 110], art: (K) => eagleray(K, false), mini: { box: [166, 110], art: (K) => eagleray(K, true) } },
    spanishdancer: { box: [126, 90], art: (K) => spanishdancer(K) },
    mandarinfish: { box: [108, 74], art: (K) => mandarinfish(K) },
    parrotfish: { box: [138, 82], art: (K) => parrotfish(K) },
    moorishidol: { box: [130, 108], art: (K) => moorishidol(K) },
    lionfish: { box: [132, 114], art: (K) => lionfish(K) },
    cuttlefish: { box: [136, 76], art: (K) => cuttlefish(K) },
    bobtail: { box: [96, 92], art: (K) => bobtail(K) },
    frogfish: { box: [106, 94], art: (K) => frogfish(K) },
    gardeneel: { box: [70, 112], art: (K) => gardeneel(K) },
    garibaldi: { box: [112, 80], art: (K) => garibaldi(K) },
    pacificoctopus: { box: [148, 112], art: (K) => pacificoctopus(K) },
    sheephead: { box: [140, 82], art: (K) => sheephead(K) },
    urchin: { box: [90, 72], art: (K) => urchin(K) },
    decoratorcrab: { box: [108, 82], art: (K) => decoratorcrab(K) },
    batray: { box: [152, 132], art: (K) => batray(K) },
    kelpfish: { box: [154, 62], art: (K) => kelpfish(K, false), mini: { box: [108, 62], art: (K) => kelpfish(K, true) } },
    seahare: { box: [104, 74], art: (K) => seahare(K) },
  });
})();
