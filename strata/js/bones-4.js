/* Strata skeletons, group 4 (see bones.js for the kit and the def format). The Ice Age mammals: mammoth, smilodon,
 * dire wolf, woolly rhino, giant ground sloth, glyptodont, short-faced bear and Irish elk. Mammal bones: a skull
 * with its jaw, a back of vertebrae with tall shoulder spines, ribs, a shoulder blade, a pelvis and sturdy legs. */
(() => {
  "use strict";
  const A = window.STRATA_ART, K = A.kit;
  const { f, tube, bone, chain, ribs, shape, hole, socket, suture, shadeLine, teeth, skullOf, digits, spines } = K;
  const P2 = (p) => f(p[0]) + " " + f(p[1]);
  const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const ivory = (k) => (k.ghost ? k.bone : "#fffaf0");
  // a drawing in its own frame: moved to (x, y) and turned a degrees
  const at = (x, y, a, svg) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})">${svg}</g>`;
  // a point / a path (absolute M L C Q Z only) from a small local frame into the skeleton: scale, turn, move
  const xp = (o, x, y) => { const t = ((o.a || 0) * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t), X = x * (o.s || 1), Y = y * (o.sy || o.s || 1);
    return [o.x + X * c - Y * s, o.y + X * s + Y * c]; };
  function xf(d, o) {
    let out = "", buf = [];
    for (const tok of d.match(/[MLCQZ]|-?\d*\.?\d+/g)) {
      if (/[MLCQZ]/.test(tok)) out += tok;
      else { buf.push(+tok); if (buf.length === 2) { out += P2(xp(o, buf[0], buf[1])) + " "; buf = []; } }
    }
    return out.trim();
  }
  const bez = (P, t) => { const u = 1 - t; return [0, 1].map((i) => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]); };
  // a tapering curved horn, tusk, tooth or claw along a cubic P (4 points), w0 wide at the root and w1 at the round tip
  function taper(k, P, w0, w1, fill, side = 1) {
    const N = 22, L = [], R = [], S = [];
    let last;
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = bez(P, t), a = bez(P, Math.max(0, t - 0.02)), b = bez(P, Math.min(1, t + 0.02)), u = unit(a, b), w = (w0 + (w1 - w0) * t) / 2;
      L.push([p[0] - u[1] * w, p[1] + u[0] * w]); R.push([p[0] + u[1] * w, p[1] - u[0] * w]);
      if (t > 0.1 && t < 0.82) S.push([p[0] - u[1] * w * 0.42 * side, p[1] + u[0] * w * 0.42 * side]);
      last = [u, w];
    }
    const [u, w] = last, c1 = [L[N][0] + u[0] * w * 1.35, L[N][1] + u[1] * w * 1.35], c2 = [R[N][0] + u[0] * w * 1.35, R[N][1] + u[1] * w * 1.35];
    const d = "M" + L.map(P2).join("L") + "C" + P2(c1) + " " + P2(c2) + " " + P2(R[N]) + "L" + R.slice().reverse().map(P2).join("L") + "Z";
    return shape(k, d, fill) + `<path d="M${S.map(P2).join("L")}" fill="none" stroke="${k.bone2}" stroke-width="${f(Math.max(1, (w0 + w1) * 0.14))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  // a mammal back: vertebrae along pts with a spine on each, hs[i] tall, leaning back
  const back = (k, pts, w0, w1, hs, lean = 0.3, sw = 2.6) => spines(k, pts, hs, sw, lean) + chain(k, pts, hs.length, w0, w1, 0);
  // a shoulder blade: its top edge from a (back) to b (front), narrowing down to the shoulder joint j
  function scap(k, a, b, j, w = 7, c) {
    const top = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 1.5];
    const d = `M${P2(a)}Q${P2(top)} ${P2(b)}Q${f(b[0] + 1)} ${f((b[1] + j[1]) / 2)} ${f(j[0] + w * 0.55)} ${f(j[1] - w * 0.2)}Q${f(j[0] + w * 0.2)} ${f(j[1] + w * 0.65)} ${f(j[0] - w * 0.5)} ${f(j[1] - w * 0.1)}Q${f(a[0] + 1)} ${f(j[1] - (j[1] - a[1]) * 0.3)} ${P2(a)}Z`;
    const m = [(a[0] * 0.4 + b[0] * 0.6), top[1] + 2];
    const fos = `M${f(a[0] + 2.4)} ${f(a[1] + 3)}L${f(m[0] - 1.6)} ${f(m[1] + 1.6)}L${f(j[0] - 1)} ${f(j[1] - w * 0.9)}Q${f(a[0] + 4)} ${f(j[1] - (j[1] - a[1]) * 0.34)} ${f(a[0] + 2.4)} ${f(a[1] + 3)}Z`;
    return shape(k, d, c) + `<path d="${fos}" fill="${k.bone2}"/>` + tube(k, `M${P2(m)}L${f(j[0] + 0.5)} ${f(j[1] - w * 0.7)}`, 1.6, c) + suture(k, `M${f(a[0] + 2)} ${f(a[1] + 2.5)}Q${P2([top[0], top[1] + 3.5])} ${f(b[0] - 2)} ${f(b[1] + 2.5)}`);
  }
  // a mammal pelvis, drawn round its hip socket (0, 0) facing right: the ilium blade up and forward, the ischium back,
  // the pubis below, the round obturator hole between them; o = { x, y, s, a } puts it in place
  const PEL = "M24 -15.4C26.4 -12.4 25.6 -8.4 22 -7.4L6.4 -2.6C5.4 1.6 3.6 5.6 0.4 7.8C-4.6 10 -11.6 9.4 -16 6.4C-19.4 4.2 -19.4 0 -16 -1.2L-6 -3.8C1 -5.6 9 -11 16.4 -15.8C19.4 -17.6 22.4 -17.4 24 -15.4Z";
  function pelvis(k, o) {
    const s = o.s || 1, h = xp(o, -7.6, 3), q = xp(o, 0, 0);
    return shape(k, xf(PEL, o)) + shadeLine(k, xf("M6 -5.4L20 -12.4", o), 2 * s) + suture(k, xf("M-14 0.6L-5 -1.6", o)) +
      hole(k, f(h[0]), f(h[1]), f(3.8 * s), f(2.1 * s), f((o.a || 0) + 14)) + `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(2.6 * s)}" fill="${k.bone2}" stroke="${k.O}" stroke-width="1.1"/>`;
  }
  // a hind leg: thigh, shin, the long foot bones from the heel (hock) to the ball of the foot, then the toes
  function hind(k, hip, knee, hock, ball, toes, w, far) {
    const c = far ? k.far : k.bone, u = unit(ball, hock), heel = [hock[0] + u[0] * w * 0.5 - w * 0.2, hock[1] + u[1] * w * 0.5];
    return tube(k, `M${P2(hock)}L${P2(heel)}`, w * 0.52, c) + bone(k, hip[0], hip[1], knee[0], knee[1], w, c) + bone(k, knee[0], knee[1], hock[0], hock[1], w * 0.78, c) +
      bone(k, hock[0], hock[1], ball[0], ball[1], w * 0.5, c, true) + digits(k, ball[0], ball[1], toes, w * 0.3, c);
  }
  // a front leg: upper arm from the shoulder, the forearm with its elbow knob, the hand bones, then the fingers
  function fore(k, sh, elbow, wrist, ball, toes, w, far) {
    const c = far ? k.far : k.bone, u = unit(wrist, elbow), ole = [elbow[0] + u[0] * w * 0.62, elbow[1] + u[1] * w * 0.62];
    return bone(k, sh[0], sh[1], elbow[0], elbow[1], w, c) + tube(k, `M${P2(elbow)}L${P2(ole)}`, w * 0.55, c) + bone(k, elbow[0], elbow[1], wrist[0], wrist[1], w * 0.74, c) +
      bone(k, wrist[0], wrist[1], ball[0], ball[1], w * 0.46, c, true) + digits(k, ball[0], ball[1], toes, w * 0.28, c);
  }
  // a round foot pad for the big columns (mammoth, glyptodont): its front toes as little bumps
  const pad = (k, x, g, w, c) => shape(k, `M${f(x - w * 0.7)} ${g}C${f(x - w * 0.66)} ${f(g - 6.5)} ${f(x + w * 0.62)} ${f(g - 7)} ${f(x + w * 0.9)} ${g}Z`, c) +
    [0.05, 0.38, 0.66].map((t) => `<circle cx="${f(x - w * 0.3 + w * t * 1.3)}" cy="${f(g - 1.2)}" r="${f(w * 0.13)}" fill="${k.bone2}"/>`).join("");
  // a pillar leg: two thick bones straight down and a pad
  const pillar = (k, top, mid, low, w, g, c) => bone(k, top[0], top[1], mid[0], mid[1], w, c) + bone(k, mid[0], mid[1], low[0], low[1], w * 0.84, c) + pad(k, low[0] + 1, g, w * 1.05, c);

  // the hunters' skulls, each round its jaw hinge (0, 0) facing right: the cranium with its crest, the big open
  // eye-and-cheek hollow above the cheek arch, the jaw with its tall back (coronoid) rising behind the arch
  const crest = (k, d) => `<path d="${d}" fill="none" stroke="${k.O}" stroke-width="1.4" stroke-linecap="round"/>`;
  const SMILO_SKULL = skullOf(
    (k) => shape(k, "M-2 0L2 -9L7 0Z") + teeth(k, 10, 0.6, 24, 0.4, 1.8, -1) +
      shape(k, "M-1 0L29 0C31 3 31 8 28 12C21 13 11 11 4 8C-1 6 -3 3 -1 0Z") + shadeLine(k, "M4 6Q14 10 26 9.4", 1.8) + hole(k, 21, 5.4, 1.8, 1.1),
    (k) => teeth(k, 27, -1.6, 34, -2.6, 1.6, 1) + teeth(k, 12, -0.6, 21, -0.6, 1.8, 1) +
      taper(k, [[23.6, -7], [25.8, 6], [24.8, 17], [21.4, 25.6]], 5.6, 3.6, ivory(k), -1) +
      shape(k, "M-9 -8C-10 -14 -8 -20 -3 -23C5 -27 15 -28 23 -25C29 -22 33 -17 35 -11C36 -7 35 -3 33 -1L21 0C13 0 7 -1 3 -2C-2 -3 -6 -5 -9 -8Z") +
      hole(k, 10.6, -12.6, 11.6, 5.4, 6) + socket(k, 18.4, -13, 3.6, 4) + shadeLine(k, "M-1 -4.4Q10 -2.4 22 -3", 2.4) +
      crest(k, "M-6 -21Q4 -28.4 18 -27.4") + suture(k, "M24 -24Q28 -18 27 -11M-7 -12Q-5 -9 -2 -8") + hole(k, 32.2, -9, 1.8, 1.4) +
      shadeLine(k, "M21 -2.2Q24 -4 27 -2", 1.6), 0, 0);
  const WOLF_SKULL = skullOf(
    (k) => shape(k, "M-1 0L2.58 -8.6L7.74 0Z") + teeth(k, 15.48, 0.34, 40.42, -0.69, 1.72, -1) +
      shape(k, "M-1 0L44.72 -1C46.44 1 45.58 3.44 42.14 4.3L18.92 6.02C10.32 6.88 3.44 6.02 0 4.3C-2.58 3.44 -2.58 1 -1 0Z") + shadeLine(k, "M3.44 3.96Q18.92 5.16 39.56 2.92", 1.38) + hole(k, 35.26, 2.24, 1.38, 1),
    (k) => teeth(k, 22.36, -0.34, 37.84, -1.03, 1.89, 1) + teeth(k, 42.14, -1.2, 46.44, -1.55, 1.2, 1) +
      shape(k, "M-6.02 -5.16C-6.88 -10.32 -4.3 -14.62 1 -16.34C8.6 -18.6 16.4 -18.6 20.6 -16C23.2 -14.2 24 -11.8 27 -10.8C29.6 -10 31.4 -9.8 34.4 -9.46C39.56 -8.6 44.72 -7.74 47.3 -6.02C48.16 -3.44 47.3 -1.72 44.72 -1L24.08 0C15.48 0 8.6 0 3.44 -1C-1.72 -1.72 -5.16 -2.58 -6.02 -5.16Z") +
      hole(k, 9.98, -8.77, 10.32, 3.96, 4.3) + socket(k, 17.2, -9.29, 2.75, 2.92) + shadeLine(k, "M1 -2.92Q10.32 -1.38 22.36 -2.06", 1.89) +
      crest(k, "M-4.3 -13.76Q2.58 -17.2 11.18 -17.2") + suture(k, "M24.08 -12.9Q25.8 -9.46 24.94 -6.02M32.68 -9.12Q34.4 -6.02 33.54 -3.44") + shadeLine(k, "M28.38 -8.26Q37.84 -6.88 45.58 -5.16", 1.2) + hole(k, 45.06, -4.3, 1.38, 1.12) +
      taper(k, [[39.2, -1.6], [39.8, 0.8], [39.8, 2.6], [39.2, 4.4]], 3, 2.2, ivory(k)), 0, 0);
  const BEAR_SKULL = skullOf(
    (k) => shape(k, "M-1 0L3 -12L9 0Z") + teeth(k, 9, 0.6, 23, 0, 2, -1) +
      shape(k, "M-1 0L28 -1C31 2 30.4 8 26.4 10.4L11 12.4C3 12.4 -1 8.4 -1 0Z") + shadeLine(k, "M3 8Q13 11.4 25 8", 1.8) + hole(k, 20, 5.6, 1.8, 1.1),
    (k) => teeth(k, 10, -0.4, 22, -0.8, 2.2, 1) + teeth(k, 25.6, -1.2, 28.4, -1.6, 1.3, 1) +
      taper(k, [[23.4, -3], [24.4, 1.4], [24.4, 4.6], [23.6, 7.6]], 4.2, 2.8, ivory(k)) +
      shape(k, "M-6 -5C-7 -12 -3 -19.4 4 -22C11 -24.4 19 -23.6 24 -19.6C27 -16.6 29 -12.6 29.6 -8.4C30 -4.4 29 -2 27 -1L16 0C9 0 4 0 1 -1C-2 -2 -5 -3 -6 -5Z") +
      hole(k, 8, -11, 9, 5, 4) + socket(k, 15, -12.4, 3.2, 3.6) + shadeLine(k, "M0 -3.6Q9 -1.6 19 -2.4", 2.4) +
      crest(k, "M-4 -17Q4 -24.4 14 -24") + suture(k, "M21 -20Q25.4 -15 24.4 -9M-5 -9Q-3 -6 0 -5") + hole(k, 27.6, -6.4, 1.6, 2.2), 0, 0);

  // ===================== Woolly mammoth =====================
  const MAM_SPINE = [[62, 58], [94, 44], [122, 34], [146, 31]];
  A.add("mammoth", {
    box: [0, 0, 240, 130], toe: 125,
    order: ["legFar", "foreFar", "tuskFar", "tail", "ribs", "spine", "scap", "pelvis", "legNear", "foreNear", "neck", "skull", "tusk"],
    parts: {
      tail: (k) => chain(k, [[44, 90], [50, 76], [56, 66], [62, 58]], 8, 3, 6.5, 0.5),
      spine: (k) => back(k, MAM_SPINE, 8.5, 10.5, [4, 4.5, 5, 5.5, 6, 7, 8.5, 11, 14, 17, 19, 18], 0.34, 2.8),
      ribs: (k) => ribs(k, MAM_SPINE.map(([x, y]) => [x, y + 2]), [84, 92, 100, 108, 116, 124, 132, 140], [30, 38, 44, 48, 50, 50, 47, 42], 3.4) + tube(k, "M98 88Q118 94 140 82", 3),
      scap: (k) => scap(k, [122, 40], [150, 33], [146, 72], 12),
      pelvis: (k) => pelvis(k, { x: 68, y: 72, s: 0.95, a: -30 }),
      legFar: (k) => pillar(k, [78, 70], [80, 98], [78, 117], 12, 124, k.far),
      legNear: (k) => pillar(k, [68, 70], [70, 99], [68, 118], 12.5, 125, k.bone),
      foreFar: (k) => pillar(k, [154, 70], [152, 96], [154, 117], 12, 124, k.far),
      foreNear: (k) => pillar(k, [146, 70], [143, 97], [145, 118], 12.5, 125, k.bone) + tube(k, "M143 97L139 92", 6),
      neck: (k) => chain(k, [[146, 32], [154, 37], [161, 42]], 3, 11, 10.5, 0.4),
      skull: skullOf(
        (k) => shape(k, "M159 62L160 47L167 51L167 58Z") + shape(k, "M162 56L183 58C186 62 185 68 181 71C176 75 167 73 163 68C160 64 159 58 162 56Z") +
          shape(k, "M166 57.6L182 58.4L181.6 62L166.4 61.4Z", ivory(k)) + `<path d="M169 58V61.4M172 58.2V61.6M175 58.4V61.8M178 58.6V62" stroke="${k.bone2}" stroke-width="1" stroke-linecap="round"/>` +
          shadeLine(k, "M165 66Q172 71 180 68", 2.2) + suture(k, "M170 70.6Q176 71 180 69"),
        (k) => shape(k, "M156 48C152 38 152.6 22 156.6 12C158.6 6 162.6 3 166.6 3.6C170.6 4.6 173 8.6 175.6 13.6C181 24 188 34 193 44C197 51 200.4 58 199.4 62.4C198.4 66.4 192.4 67.4 189 64.4C187 62.4 185 60 183 58C176 56.6 168 56 162 55C158.4 53 156.6 50.6 156 48Z") +
          shadeLine(k, "M160 51Q168 53.6 180 53", 2.4) + shadeLine(k, "M183 34Q191 46 195 60", 2.8) + suture(k, "M179 34Q184 44 187 55") +
          suture(k, "M158 22Q162 17 166.4 17M166 8Q168.4 14 167.4 20M160 31Q165 33.4 171 31.4") + crest(k, "M154.4 28Q155 12 163.4 5") +
          hole(k, 180.6, 24.6, 3.8, 2, 58) + `<path d="M176.6 20Q181.6 21 184.4 28" fill="none" stroke="${k.O}" stroke-width="1.2" stroke-linecap="round"/>` +
          socket(k, 170, 42, 3.6, 4.4) + shadeLine(k, "M164 46Q169 49 176 47.4", 1.6) + hole(k, 161, 49.6, 2, 1.3, 10) + hole(k, 194, 61.4, 2.8, 2.1, 20), 163, 57),
      tuskFar: (k) => taper(k, [[189, 60], [197, 90], [222, 98], [222, 64]], 7, 2.8, k.far),
      tusk: (k) => taper(k, [[193, 60], [205, 94], [238, 101], [232, 62]], 8.4, 3.2, k.bone, -1) +
        `<path d="M192 64.6Q196 66 199 64.4" fill="none" stroke="${k.bone2}" stroke-width="1.2" stroke-linecap="round"/>`,
    },
    pieces: { skull: { parts: ["neck", "skull"] }, tusks: { parts: ["tuskFar", "tusk"] }, body: { parts: ["tail", "spine", "ribs", "scap", "pelvis"] },
      legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ===================== Smilodon =====================
  const SMI_SPINE = [[64, 60], [90, 53], [118, 51], [146, 55]];
  A.add("smilodon", {
    box: [0, 0, 240, 130], toe: 125,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "scap", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[32, 86], [42, 76], [52, 67], [64, 60]], 8, 3.2, 6.6, 0.5),
      spine: (k) => back(k, SMI_SPINE, 8, 9, [5, 5.5, 6, 6, 5.5, 6, 7.5, 10, 12, 11], 0.3),
      ribs: (k) => ribs(k, SMI_SPINE, [98, 106, 114, 122, 130, 138], [24, 30, 33, 33, 30, 25], 3),
      scap: (k) => scap(k, [136, 52], [152, 50], [151, 72], 7.5),
      pelvis: (k) => pelvis(k, { x: 72, y: 66, s: 0.84, a: -14 }),
      legFar: (k) => hind(k, [78, 66], [92, 89], [77, 107], [82, 120], [[6, 5], [9, 5], [11, 4]], 8.6, true),
      legNear: (k) => hind(k, [72, 66], [86, 90], [70, 108], [75, 120], [[6, 5], [9, 5], [11, 4]], 8.6),
      foreFar: (k) => fore(k, [157, 72], [151, 92], [156, 113], [159, 120], [[5, 5], [8, 5], [10, 4]], 9.4, true),
      foreNear: (k) => fore(k, [151, 72], [145, 93], [150, 114], [153, 120], [[5, 5], [8, 5], [10, 4]], 9.4),
      neck: (k) => chain(k, [[146, 55], [158, 49], [170, 44]], 4, 9, 8, 0.4),
      skull: (k) => at(177, 52, 0, SMILO_SKULL(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["tail", "spine", "ribs", "scap", "pelvis"] }, legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ===================== Dire wolf =====================
  const WOLF_SPINE = [[62, 48], [90, 44], [118, 43], [146, 45]];
  A.add("direwolf", {
    box: [0, 0, 240, 130], toe: 125,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "scap", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[26, 90], [36, 78], [48, 62], [62, 49]], 10, 4, 7.2, 0.5),
      spine: (k) => back(k, WOLF_SPINE, 7.6, 8.6, [5, 5, 5.5, 5.5, 5, 5.5, 7, 9, 11, 10], 0.32),
      ribs: (k) => ribs(k, WOLF_SPINE, [98, 106, 114, 122, 130, 138], [26, 33, 38, 39, 36, 30], 3),
      scap: (k) => scap(k, [136, 44], [151, 42], [150, 63], 7.4),
      pelvis: (k) => pelvis(k, { x: 70, y: 55, s: 0.8, a: -14 }),
      legFar: (k) => hind(k, [76, 55], [90, 80], [77, 104], [82, 120], [[6, 5], [9, 5], [11, 4]], 7.4, true),
      legNear: (k) => hind(k, [70, 55], [84, 81], [70, 105], [75, 120], [[6, 5], [9, 5], [11, 4]], 7.4),
      foreFar: (k) => fore(k, [156, 63], [151, 87], [155, 111], [157, 120], [[5, 5], [8, 5], [10, 4]], 7.2, true),
      foreNear: (k) => fore(k, [150, 63], [145, 88], [149, 112], [151, 120], [[5, 5], [8, 5], [10, 4]], 7.2),
      neck: (k) => chain(k, [[146, 45], [155, 38], [164, 32]], 4, 9, 8.2, 0.4),
      skull: (k) => at(168, 37, -4, `<g transform="scale(0.9 1)">${WOLF_SKULL(k)}</g>`),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["tail", "spine", "ribs", "scap", "pelvis"] }, legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ===================== Woolly rhino =====================
  const RHI_SPINE = [[56, 60], [90, 53], [124, 45], [148, 50]];
  const RHINO_SKULL = skullOf(
    (k) => teeth(k, 10, 4.6, 28, 5, 1.8, -1) + shape(k, "M2 4L4 -5L9 4Z") +
      shape(k, "M3 4L31 5C34 6.4 34 10 30 12L13 14.4C5 14.6 0 10 3 4Z") + shadeLine(k, "M6 10.6Q16 13 28 10", 1.8) + hole(k, 25, 9.4, 1.8, 1.1),
    (k) => teeth(k, 10, 4.2, 28, 4.6, 1.8, 1) +
      shape(k, "M-1 -2C-1 -11 4 -15 10 -13C15 -11 19 -7 25 -7C31 -7 37 -10 44 -9C49 -7 50 -1 46 2L32 4.6C21 6 10 6 3 4C0 3 -2 1 -1 -2Z") +
      `<path d="M1 -8Q4 -14.4 10 -13.4" fill="none" stroke="${k.O}" stroke-width="1.4" stroke-linecap="round"/>` +
      shadeLine(k, "M2 1.6Q16 4.6 32 2.6", 2.2) + suture(k, "M6 -10Q11 -9 14 -6M28 -7.4Q30 -3 29 1M36 -8Q38 -5 37 -2") +
      socket(k, 18, -2, 3.6, 3.8) + hole(k, 39, -2.4, 4, 1.8, -6) + shadeLine(k, "M37 -4.6L44 -4", 1.2) + hole(k, 7, -1, 2, 1.4), 3, 4);
  A.add("woollyrhino", {
    box: [0, -10, 240, 140], toe: 125,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "scap", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[40, 88], [46, 76], [56, 61]], 6, 3, 6.6, 0.5),
      spine: (k) => back(k, RHI_SPINE, 8.6, 10, [4.5, 5, 5, 5, 5.5, 6, 7, 9, 12, 15, 16, 14], 0.36),
      ribs: (k) => ribs(k, RHI_SPINE, [80, 88, 96, 104, 112, 120, 128, 136], [28, 34, 38, 41, 42, 41, 37, 31], 3.2),
      scap: (k) => scap(k, [130, 46], [150, 47], [150, 76], 8.4),
      pelvis: (k) => pelvis(k, { x: 66, y: 70, s: 1, a: -22 }),
      legFar: (k) => hind(k, [74, 70], [86, 93], [78, 110], [81, 120], [[5, 5], [8, 5]], 10.4, true),
      legNear: (k) => hind(k, [66, 70], [78, 94], [70, 111], [73, 120], [[5, 5], [8, 5]], 10.4),
      foreFar: (k) => fore(k, [157, 76], [152, 96], [156, 113], [158, 120], [[4, 5], [7, 5]], 10.4, true),
      foreNear: (k) => fore(k, [150, 76], [145, 97], [149, 114], [151, 120], [[4, 5], [7, 5]], 10.4),
      neck: (k) => chain(k, [[148, 51], [157, 54], [165, 57]], 3, 10.6, 10, 0.5),
      skull: (k) => at(164, 57, 17,
        taper(k, [[37, -8.6], [44, -20], [50, -36], [52, -52]], 11.4, 5.2, k.plate) + taper(k, [[23.4, -6], [25.4, -13], [27, -19], [27.6, -26]], 9.4, 4.6, k.plate) +
        RHINO_SKULL(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["tail", "spine", "ribs", "scap", "pelvis"] }, legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ===================== Short-faced bear =====================
  const BEAR_SPINE = [[62, 55], [94, 43], [124, 33], [150, 33]];
  A.add("shortbear", {
    box: [0, 0, 240, 130], toe: 125,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "scap", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[52, 63], [58, 59], [62, 56]], 3, 3.4, 5.6, 0.4),
      spine: (k) => back(k, BEAR_SPINE, 8.6, 10, [5, 5.5, 6, 6, 6, 6.5, 8, 10.5, 13, 14, 12], 0.32),
      ribs: (k) => ribs(k, BEAR_SPINE, [92, 100, 108, 116, 124, 132, 140], [28, 35, 40, 42, 41, 37, 30], 3.4),
      scap: (k) => scap(k, [134, 32], [154, 31], [153, 56], 9),
      pelvis: (k) => pelvis(k, { x: 70, y: 63, s: 0.94, a: -24 }),
      legFar: (k) => hind(k, [77, 63], [88, 89], [80, 114], [94, 121], [[5, 4], [7, 4], [8, 3]], 10.6, true),
      legNear: (k) => hind(k, [70, 63], [81, 90], [73, 115], [87, 121], [[5, 4], [7, 4], [8, 3]], 10.6),
      foreFar: (k) => fore(k, [159, 56], [152, 85], [160, 114], [168, 121], [[5, 4], [7, 4], [8, 3]], 10.6, true),
      foreNear: (k) => fore(k, [153, 56], [145, 86], [153, 115], [161, 121], [[5, 4], [7, 4], [8, 3]], 10.6),
      neck: (k) => chain(k, [[150, 34], [158, 38], [165, 43]], 2, 11, 10.4, 0.4),
      skull: (k) => at(170, 49, 6, BEAR_SKULL(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["tail", "spine", "ribs", "scap", "pelvis"] }, legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ===================== Irish elk (Megaloceros) =====================
  const ELK_SPINE = [[62, 50], [94, 47], [122, 44], [146, 41]];
  const DEER_SKULL = skullOf(
    (k) => teeth(k, 9, 4.6, 22, 4.8, 1.6, -1) + teeth(k, 36, 5, 40, 4.6, 1.2, -1) + shape(k, "M2 4L4 -6L8 4Z") +
      shape(k, "M2 4L41 4C43 6 41 8.4 37 8.6L14 10.4C6 11 1 9 2 4Z") + shadeLine(k, "M5 8Q18 9.6 36 7.4", 1.6),
    (k) => teeth(k, 9, 4.2, 22, 4.4, 1.6, 1) +
      shape(k, "M0 -2C0 -8 5 -11 12 -10.6C18 -10 24 -7 32 -4.6C38 -2.6 43 0 42.6 2.4C41.6 4.2 37 4.4 33 4.4L22 4.8C12 5.8 4 5.6 1 3C-0.6 1.6 -0.6 -0.4 0 -2Z") +
      shadeLine(k, "M2 1.4Q14 3.6 30 2.6", 1.8) + suture(k, "M5 -7.4Q9 -6 12 -3.6M23 -6.4Q24 -2 23 1") +
      socket(k, 13, -3.2, 3.6, 3.6) + hole(k, 20.6, -1.6, 2, 1.1, -10) + hole(k, 39, 0, 2.4, 1.1, 14), 2, 4);
  // a palmate antler: a broad palm whose top edge rises into round-tipped tines (each a soft peak between two
  // valleys), a lower edge back to the beam, a brow tine forward, the beam to the skull and a burr at the root
  function antler(k, c, root, beamEnd, low, tips, vals, brow) {
    let d = `M${P2(low[0])}C${P2(low[1])} ${P2(low[2])} ${P2(vals[0])}`;
    tips.forEach((t, i) => { const v0 = vals[i], v1 = vals[i + 1], c1 = [t[0] + (v0[0] - v1[0]) * 0.2, t[1] + (v0[1] - v1[1]) * 0.2], c2 = [t[0] + (v1[0] - v0[0]) * 0.2, t[1] + (v1[1] - v0[1]) * 0.2];
      d += `C${P2(c1)} ${P2(c2)} ${P2(v1)}`; });
    const e = vals[vals.length - 1];
    d += `Q${f((e[0] + low[0][0]) / 2 + (low[0][0] > low[3] ? 2 : -2))} ${f((e[1] + low[0][1]) / 2)} ${P2(low[0])}Z`;
    const mid = (i) => [(vals[i][0] * 0.55 + low[2][0] * 0.45), (vals[i][1] * 0.55 + low[2][1] * 0.45)];
    const n = vals.length, sh = `M${P2(mid(1))}Q${P2(mid(Math.floor(n / 2)))} ${P2(mid(n - 2))}`;
    return taper(k, brow, 4.4, 2.4, c) + tube(k, `M${P2(root)}Q${f((root[0] + beamEnd[0]) / 2)} ${f(Math.min(root[1], beamEnd[1]) - 2)} ${P2(beamEnd)}`, 6, c) +
      shape(k, d, c) + shadeLine(k, sh, 2.4) + `<circle cx="${f(root[0])}" cy="${f(root[1])}" r="3.6" fill="${k.bone2}" stroke="${k.O}" stroke-width="1.4"/>`;
  }
  A.add("megaloceros", {
    box: [0, -50, 240, 180], toe: 125,
    order: ["legFar", "foreFar", "antlerFar", "tail", "spine", "ribs", "scap", "pelvis", "legNear", "foreNear", "neck", "skull", "antler"],
    parts: {
      tail: (k) => chain(k, [[48, 62], [55, 56], [62, 51]], 4, 3, 5.4, 0.4),
      spine: (k) => back(k, ELK_SPINE, 7.6, 9, [4.5, 5, 5, 5, 5.5, 6, 7, 9, 12, 15, 14], 0.36, 2.4),
      ribs: (k) => ribs(k, ELK_SPINE, [90, 98, 106, 114, 122, 130, 138], [22, 28, 32, 34, 33, 30, 25], 2.8),
      scap: (k) => scap(k, [132, 44], [152, 41], [151, 66], 8),
      pelvis: (k) => pelvis(k, { x: 68, y: 60, s: 0.86, a: -16 }),
      legFar: (k) => hind(k, [75, 60], [88, 82], [76, 100], [80, 120], [[4, 5], [6, 5]], 7.4, true),
      legNear: (k) => hind(k, [68, 60], [81, 83], [69, 101], [73, 120], [[4, 5], [6, 5]], 7.4),
      foreFar: (k) => fore(k, [153, 66], [149, 86], [152, 105], [153, 120], [[4, 5], [6, 5]], 7, true),
      foreNear: (k) => fore(k, [150, 66], [145, 86], [148, 106], [149, 120], [[4, 5], [6, 5]], 7),
      neck: (k) => chain(k, [[146, 41], [158, 31], [168, 22], [176, 16]], 5, 12, 9.6, 0.5),
      skull: (k) => at(174, 12, 42, DEER_SKULL(k)),
      // the far antler spreads forward and up; the near one back and up over the shoulders
      antlerFar: (k) => at(5, 4, 0, antler(k, k.far, [184, 4], [192, -4], [[190, -4], [202, -8], [218, -14], 0],
        [[236, -32], [231, -43], [222, -49], [212, -48], [203, -42], [196, -33]],
        [[230, -24], [228, -34], [221, -40], [212, -41], [204, -37], [198, -30], [192, -14]], [[186, 1], [193, -1], [199, -3], [205, -2]])),
      antler: (k) => at(6, 5, 0, antler(k, k.plate, [180, 4], [170, -4], [[174, -2], [158, -6], [136, -16], 999],
        [[106, -38], [113, -48], [124, -53], [137, -53], [149, -49], [159, -42], [167, -32]],
        [[114, -30], [116, -38], [123, -43], [134, -45], [145, -43], [154, -38], [162, -30], [172, -14]], [[180, 0], [186, -3], [191, -4], [196, -1]])),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, antlers: { parts: ["antlerFar", "antler"] }, body: { parts: ["tail", "spine", "ribs", "scap", "pelvis"] },
      legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ===================== Giant ground sloth (Megatherium), rearing up on its hind legs and tail =====================
  const SL = { x: 96, y: 84, a: -50 };   // the torso's frame: drawn level round the hip socket, then tipped up
  const SL_SPINE = [[-6, -13], [26, -16], [56, -16], [80, -13]];
  const slw = (x, y) => xp(SL, x, y);
  // a short deep skull with a blunt round snout end, the long cheek prong hanging down, and a deep lower jaw
  // that turns down at the front, its bottom edge dropping into the tall rounded flange of the ground sloths
  const SLOTH_SKULL = skullOf(
    (k) => shape(k, "M4 6L7 -6L13 6Z") + teeth(k, 15, 6.4, 32, 5.8, 2.3, -1) +
      shape(k, "M3 6L36 5.6C39 7 39.4 11 36.4 14C33.4 17 30 18 27.4 20C24 26 16 28.4 10 25.4C4 22 1 14 3 6Z") +
      shadeLine(k, "M8 16Q15 23.4 24 19.4", 2.2) + suture(k, "M12 11Q22 12 31 10.4") + hole(k, 33.4, 10.6, 1.8, 1.1),
    (k) => teeth(k, 15, 5.6, 32, 5, 2.3, 1) + taper(k, [[19, -2], [18.6, 4], [17.6, 9], [16.4, 13.4]], 6.6, 4.4, k.bone) +
      shape(k, "M0 -3C0 -11 7 -15 15 -15C23 -15 30 -13 35 -10C39.4 -7.6 42.4 -4.6 42.4 -0.6C42.4 3.4 39.4 5.2 35.4 5.2L28 5.8C18 6.6 10 6.6 4 5.6C1 4.8 -0.6 1 0 -3Z") +
      crest(k, "M2 -9.6Q7 -14.8 15 -15.2") + shadeLine(k, "M3 2Q18 4.4 34 3", 2.4) + shadeLine(k, "M28 -10Q36 -7.4 40 -3", 1.4) +
      suture(k, "M9 -12Q14 -11 16 -7.6M29 -11Q31 -6 29 -1.6") + socket(k, 21, -6, 4, 4.4) + hole(k, 39.4, -2.6, 2, 2.6), 4, 6);
  // a big sloth hand: three long curved claws, round at the tips
  const slothHand = (k, w, dir, c) => [[0, 10, 1], [4, 12, 0.92], [8, 10, 0.8]].map(([o, L, s]) => {
    const x = w[0] + o * dir[1] * -1 * 0.5 + o * dir[0] * 0.2, y = w[1] + o * 0.3;
    return taper(k, [[x, y], [x + dir[0] * L * 0.5 * s, y + dir[1] * L * 0.5 * s], [x + (dir[0] * L - dir[1] * 6) * s, y + (dir[1] * L + dir[0] * 6) * s], [x + (dir[0] * L * 0.9 - dir[1] * 10) * s, y + (dir[1] * L * 0.9 + dir[0] * 10) * s]], 5, 3.8, c);
  }).join("");
  const SH = slw(74, 16), NK = slw(92, -10);
  A.add("megatherium", {
    box: [0, -30, 240, 160], toe: 125,
    order: ["armFar", "legFar", "tail", "torso", "legNear", "neck", "skull", "armNear"],
    parts: {
      tail: (k) => chain(k, [[58, 121], [68, 114], [77, 104], [86, 92]], 6, 7.4, 14, 0.5),
      torso: (k) => at(SL.x, SL.y, SL.a, back(k, SL_SPINE, 10, 11.5, [6, 6, 6.5, 6.5, 7, 7, 7.5, 8.5, 10, 11, 11], 0.3, 3) +
        ribs(k, SL_SPINE, [12, 20, 28, 36, 44, 52, 60, 68], [30, 38, 43, 46, 46, 44, 40, 34], 3.6) +
        scap(k, [56, -14], [76, -16], [74, 16], 9.6) + pelvis(k, { x: 0, y: 0, s: 1.7, a: -2 })),
      legFar: (k) => hind(k, [103, 86], [119, 100], [117, 118], [129, 122], [[6, 3], [10, 3]], 12.6, true),
      legNear: (k) => hind(k, [96, 84], [106, 103], [94, 119], [106, 122], [[6, 3], [10, 3]], 13.6),
      neck: (k) => chain(k, [slw(80, -13), slw(87, -12), [NK[0] + 4, NK[1] + 2]], 3, 11, 10, 0.4),
      skull: (k) => at(NK[0] + 1, NK[1] - 1, -12, SLOTH_SKULL(k)),
      armNear: (k) => bone(k, SH[0], SH[1], SH[0] + 18, SH[1] - 12, 10) + tube(k, `M${f(SH[0] + 18)} ${f(SH[1] - 12)}L${f(SH[0] + 14)} ${f(SH[1] - 6)}`, 5.4) +
        bone(k, SH[0] + 18, SH[1] - 12, SH[0] + 38, SH[1] - 22, 7.4) + bone(k, SH[0] + 38, SH[1] - 22, SH[0] + 46, SH[1] - 22, 5, k.bone, true) +
        slothHand(k, [SH[0] + 45, SH[1] - 23], [0.8, 0.6], k.bone),
      armFar: (k) => bone(k, SH[0] + 4, SH[1] + 2, SH[0] + 18, SH[1] + 16, 9.4, k.far) + bone(k, SH[0] + 18, SH[1] + 16, SH[0] + 36, SH[1] + 18, 7, k.far) +
        bone(k, SH[0] + 36, SH[1] + 18, SH[0] + 43, SH[1] + 20, 4.6, k.far, true) + slothHand(k, [SH[0] + 42, SH[1] + 19], [0.5, 0.86], k.far),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, arms: { parts: ["armFar", "armNear"] }, body: { parts: ["tail", "torso"] }, legs: { parts: ["legFar", "legNear"] } },
  });

  // ===================== Glyptodont =====================
  // the carapace: a high dome of bony tiles set in rosettes, a rim of knobbly edge tiles, the legs standing under it
  function shell(k) {
    const d = "M46 95C44 52 74 24 112 24C150 24 180 52 178 95C150 88 74 88 46 95Z";
    let tiles = "";
    const hex = (x, y, r) => "M" + [0, 1, 2, 3, 4, 5].map((i) => { const t = ((60 * i + 30) * Math.PI) / 180; return f(x + Math.cos(t) * r) + " " + f(y + Math.sin(t) * r); }).join("L") + "Z";
    for (let row = 0; row < 9; row++) {
      const y = 83 - row * 8.4;
      for (let col = -9; col <= 9; col++) {
        const x = 112 + col * 9.6 + (row % 2 ? 4.8 : 0), ex = (x - 112) / 60, ey = (y - 95) / 66;
        if (ex * ex + ey * ey < 0.86 && y < 86) tiles += `<path d="${hex(x, y, 4.3)}" fill="${k.bone}"/><path d="${hex(x, y, 1.8)}" fill="${k.bone2}"/>`;
      }
    }
    const rim = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14, x = 48 + t * 128, y = 93.6 - Math.sin(t * Math.PI) * 5.6; rim.push(`<circle cx="${f(x)}" cy="${f(y)}" r="3" fill="${k.plate}" stroke="${k.O}" stroke-width="1.2"/>`); }
    return rim.join("") + shape(k, d, k.plate) + tiles + shadeLine(k, "M52 90Q112 80 172 90", 2.6) + `<path d="M60 48Q80 30 106 26.6" fill="none" stroke="${k.O}" stroke-width="1.4" stroke-linecap="round"/>`;
  }
  A.add("glyptodont", {
    box: [0, 0, 240, 130], toe: 125,
    order: ["legFar", "foreFar", "spine", "ribs", "pelvis", "tail", "shell", "legNear", "foreNear", "neck", "skull"],
    parts: {
      spine: (k) => back(k, [[60, 82], [90, 60], [130, 58], [168, 80]], 8, 8, [3, 3, 3, 3, 3, 3, 3, 3, 3, 3], 0.2, 2.2),
      ribs: (k) => ribs(k, [[90, 62], [112, 56], [134, 60]], [96, 106, 116, 126], [20, 24, 24, 20], 3),
      pelvis: (k) => pelvis(k, { x: 80, y: 80, s: 1, a: -30 }),
      legFar: (k) => pillar(k, [88, 82], [92, 104], [89, 117], 10.6, 124, k.far),
      legNear: (k) => pillar(k, [80, 89], [83, 106], [80, 118], 11, 125, k.bone),
      foreFar: (k) => pillar(k, [158, 84], [155, 104], [158, 117], 10, 124, k.far),
      foreNear: (k) => pillar(k, [150, 89], [146, 106], [149, 118], 10.4, 125, k.bone) + tube(k, "M146 106L142 101", 5),
      tail: (k) => {
        const pts = [[8, 104], [22, 101], [36, 96], [50, 88]];
        let out = chain(k, pts, 7, 3, 6, 0);
        for (let i = 0; i < 6; i++) {
          const p = K.along(pts, (i + 0.5) / 6), r = 4 + i * 1.3, a = (Math.atan2(p.dy, p.dx) * 180) / Math.PI;
          out += at(p.x, p.y, a, shape(k, `M${f(-r * 0.5)} ${f(-r)}Q${f(r * 0.7)} ${f(-r * 1.08)} ${f(r * 0.7)} 0Q${f(r * 0.7)} ${f(r * 1.08)} ${f(-r * 0.5)} ${f(r)}Q${f(-r * 0.2)} 0 ${f(-r * 0.5)} ${f(-r)}Z`, k.plate) +
            `<circle cx="${f(r * 0.2)}" cy="${f(-r * 0.5)}" r=".9" fill="${k.bone2}"/><circle cx="${f(r * 0.2)}" cy="${f(r * 0.5)}" r=".9" fill="${k.bone2}"/>`);
        }
        return out + `<circle cx="7" cy="104.4" r="3" fill="${k.plate}" stroke="${k.O}" stroke-width="1.4"/>`;
      },
      shell: (k) => shell(k),
      neck: (k) => chain(k, [[166, 86], [171, 88], [176, 89]], 2, 9, 9, 0.3),
      skull: (k) => at(-5, -1, 0, skullOf(
        (k) => teeth(k, 186, 93.6, 200, 93.4, 1.8, -1) + shape(k, "M178 93L203 93C205 97 203 101 199 102L189 107C182 109 178 104 177 99Z") + shadeLine(k, "M181 102Q189 105 198 100", 1.8),
        (k) => teeth(k, 186, 93, 200, 92.8, 1.8, 1) +
          shape(k, "M176 84C177 76 186 72 194 74C200 75.6 205 80 207 86C208 90 206 93 202 93L186 94C180 94 176 90 176 84Z") +
          shape(k, "M175 82C177 73 187 69 196 72C200 73.4 203 76 204 79C196 76 186 76 175 82Z", k.plate) +
          [[182, 77], [188, 74.6], [194, 74.4], [199, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="${k.bone2}"/>`).join("") +
          shadeLine(k, "M178 89Q190 92 204 90", 2) + socket(k, 190, 84, 3.4, 3.6) + hole(k, 205, 86, 1.4, 1.6) + tube(k, "M184 88L182.6 102", 3.4), 179, 93)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, shell: { parts: ["shell"] }, body: { parts: ["legFar", "foreFar", "legNear", "foreNear", "spine", "ribs", "pelvis"] }, tail: { parts: ["tail"] } },
  });
})();
