/* Strata skeletons, group 8 (see bones.js for the kit and the def format): the last sixteen.
 * Jurassic: Guanlong, Heterodontosaurus, Dimorphodon, Pterodactylus. Triassic: Postosuchus, Eoraptor, Shonisaurus,
 * Tanystropheus, Desmatosuchus, Eudimorphodon, Placodus. Permian: Diplocaulus, Scutosaurus, Moschops, Eryops, Mesosaurus.
 * It borrows the earlier groups' helpers (K.g1 ... K.g5). */
(() => {
  "use strict";
  const A = window.STRATA_ART, K = A.kit;
  const { f, tube, bone, chain, neckRibs, ribs, leg, shape, hole, socket, suture, shadeLine, teeth, skullOf, digits, along } = K;
  const { BOR_LEG, spike, scute } = K.g2;
  const { chevrons, skin, paddle, eyeRing } = K.g3;
  const { ivory, taper, back, scap, pelvis } = K.g4;
  const { put, knob, dots, thero, arm } = K.g5;
  const fen = (k, d) => `<path d="${d}" fill="${k.hole}"/>`;
  const PIECES4 = { skull: { parts: ["neck", "skull"] }, body: { parts: ["armFar", "spine", "ribs", "belly", "arm"] },
    tail: { parts: ["tail"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } };
  // a plant-eater's (bird-hipped) pelvis round its hip socket (x, y): a low ilium blade, the pubis and ischium both
  // sweeping back and down side by side, and the little prepubis poking forward
  const birdHip = (k, x, y, s = 1) => {
    const P = (dx, dy) => `${f(x + dx * s)} ${f(y + dy * s)}`;
    return tube(k, `M${P(-2, 3)}L${P(-16, 20)}`, 2.6 * s) + tube(k, `M${P(2, 4)}L${P(-12, 22)}`, 2.2 * s) + tube(k, `M${P(4, 3)}L${P(12, 8)}`, 2.2 * s) +
      shape(k, `M${P(-18, -2)}C${P(-14, -9)} ${P(4, -11)} ${P(16, -6)}C${P(16, 0)} ${P(8, 4)} ${P(-2, 4)}C${P(-12, 4)} ${P(-18, 2)} ${P(-18, -2)}Z`) +
      shadeLine(k, `M${P(-14, 0)}Q${P(0, 2.6)} ${P(13, -3)}`, 1.6 * s) + `<circle cx="${f(x)}" cy="${f(y + 1)}" r="${f(2.2 * s)}" fill="${k.bone2}" stroke="${k.O}" stroke-width="1"/>`;
  };
  // a sprawling leg seen from the side: thigh out, shin down, a flat foot with spread toes on the ground
  const sprawl = (k, hp, kn, an, gy, len, w, far) => {
    const c = far ? k.far : k.bone;
    return bone(k, hp[0], hp[1], kn[0], kn[1], w, c) + bone(k, kn[0], kn[1], an[0], an[1], w * 0.82, c) +
      digits(k, an[0], an[1], [[len, gy - an[1]], [len * 0.8, gy - an[1] + 0.6], [len * 0.55, gy - an[1] + 0.4], [-len * 0.25, gy - an[1]]], w * 0.34, c);
  };

  // ======================= Guanlong: a slim early tyrannosaur with a tall, thin, hollow crest along its snout =======================
  const GUAN_SKULL = skullOf(
    (k) => teeth(k, 6, 0, 40, -2, 2, -1) + shape(k, "M-1 0L40 -2C45 -1.4 46 1 44 2.6C34 6 16 7 5 6.4C0 6 -2 3 -1 0Z") +
      shadeLine(k, "M4 4.4Q22 5.4 41 1", 1.6) + hole(k, 18, 3, 4, 1.1),
    (k) => teeth(k, 4, 0.4, 44, -3.6, 2.3, 1) +
      // the crest: a thin plate of bone standing up along the middle of the snout, with windows in it
      shape(k, "M44 -11C38 -16 28 -24 16 -31C10 -34.6 4 -37 -3 -38.6C-6.6 -39 -7.4 -36.6 -4.6 -34.6C-2 -32.6 0 -29 1 -24L2 -17Z", k.bone2) +
      `<path d="M44 -11C38 -16 28 -24 16 -31C10 -34.6 4 -37 -3 -38.6C-6.6 -39 -7.4 -36.6 -4.6 -34.6C-2 -32.6 0 -29 1 -24" fill="none" stroke="${k.O}" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M42 -12.4C36 -17 27 -23.6 16 -29.6C10 -33 4 -35.4 -2.6 -36.8" fill="none" stroke="${k.bone}" stroke-width="1.6" stroke-linecap="round"/>` +
      hole(k, 8, -25, 3.6, 4, 20) + hole(k, 18, -22, 3.6, 2.6, 30) + hole(k, 28, -17, 3.2, 2, 34) +
      shape(k, "M-7 -9C-6 -17 1 -20 9 -20C22 -20 36 -16 46 -11C49.6 -9 49.6 -6 47 -5L28 -2L2 0.2C-3 -1.2 -7.6 -4 -7 -9Z") +
      shadeLine(k, "M-2 -3.4Q12 -1.6 28 -3.4L46 -6.4", 1.8) + suture(k, "M-1 -15Q3 -19 9 -19.4M13 -19Q15 -12 12 -5") +
      socket(k, 3, -12, 3.4, 4.4) + fen(k, "M14 -11C15.6 -14.6 24 -15.4 29 -13.6C30 -11 28 -8.6 23 -8.4C18 -8.4 13.4 -9 14 -11Z") +
      hole(k, 44, -9, 1.8, 1.2, -10) + hole(k, -3.4, -7, 1.4, 2.4), 0, 0);
  A.add("guanlong", thero({
    box: [0, -4, 240, 134],
    tail: [[[2, 90], [40, 82], [76, 74], [104, 68]], 15, 2.2, 7.4, 1],
    back: [[[104, 68], [126, 65], [148, 66]], 6, 8, 7.4, 1.1],
    ribs: [[112, 118, 125, 132, 139, 145], [15, 20, 22, 21, 17, 13], 2.4],
    gast: [118, 142, 85, 81, 5], hip: [106, 72, 0.8],
    legFar: [[112, 73], [127, 95], [118, 113], [122, 123], [134, 125], 7],
    legNear: [[105, 73], [119, 96], [107, 114], [110, 124], [122, 125], 7],
    // long arms with three long fingers
    armFar: (k) => arm(k, [151, 73], [155, 85], [163, 91], [[7, 1.4], [6.6, 4.4], [4.4, 6.4]], 2.8, k.far, 1.3),
    arm: (k) => arm(k, [147, 74], [151, 88], [160, 95], [[9, 1.6], [8.4, 5.4], [5.6, 7.6]], 3.2, null, 1.5),
    neck: [[[148, 66], [158, 60], [166, 53], [175, 48], [183, 46]], 5, 7.4, 6, 0.7],
    skull: (k) => put(184, 52, 4, 0.9, GUAN_SKULL(k)),
    pieces: PIECES4,
  }));

  // ======================= Heterodontosaurus: small and quick, big grasping hands, and a little tusk in each jaw =======================
  const HET_SKULL = skullOf(
    (k) => taper(k, [[17, 0], [17.6, -2], [17.8, -3.8], [17.4, -5.4]], 2.4, 1.7, ivory(k)) + teeth(k, 4, -0.2, 14, -0.4, 1.5, -1) + teeth(k, 20, -0.6, 27, -0.9, 1.3, -1) +
      shape(k, "M-1 0L30 -1.2C33.4 -0.4 33.6 2 31 3.2L4 5.6C0 5.6 -2 3 -1 0Z") + shape(k, "M28 -1C32 -0.6 33.6 1.6 31 3.2L27 3.6Z", k.bone2) +
      shadeLine(k, "M3 3.8Q16 4.4 29 2", 1.3),
    (k) => teeth(k, 4, -0.4, 14, -0.6, 1.6, 1) + teeth(k, 20, -0.8, 27, -1.2, 1.4, 1) + taper(k, [[16, -2], [16.4, 0.6], [16.4, 2.6], [15.8, 4.4]], 2.6, 1.8, ivory(k), -1) +
      shape(k, "M-6 -8C-6 -14 -1 -18 6 -18C14 -18 22 -15 28 -11L34 -6C35.6 -3.6 35 -1.6 32 -1.4L2 0.4C-3 0 -6 -3 -6 -8Z") +
      // the toothless beak at the very tip of the snout
      shape(k, "M29 -10.4L34 -6C35.6 -3.6 35 -1.6 32 -1.4L28.6 -1.4C30 -4 30.2 -7.6 29 -10.4Z", k.bone2) +
      shadeLine(k, "M-2 -3Q12 -1.6 28 -2.4", 1.4) + suture(k, "M-2 -13Q2 -17 7 -17.4M11 -17Q13 -11 11 -5") +
      socket(k, 4, -10, 3.4, 3.8) + hole(k, 16, -8, 3, 1.6, -8) + hole(k, 29, -7.6, 1.3, 1) + hole(k, -3.6, -6, 1.2, 2), 0, 0);
  // a five-fingered grasping hand: long fingers with round claw nubs
  const hetHand = (k, s, e, w, c, sz = 1) => arm(k, s, e, w, [[6 * sz, 1.6 * sz], [6.8 * sz, 4.6 * sz], [5.6 * sz, 7 * sz], [3.4 * sz, 7.6 * sz]], 2.6 * sz, c, 1.2 * sz);
  const HET_TAIL = [[2, 78], [40, 75], [78, 71], [106, 68]];
  A.add("hetero", thero({
    box: [0, 0, 220, 130],
    tail: [HET_TAIL, 16, 3, 7.6, 0.7],
    back: [[[106, 68], [126, 66], [146, 68]], 6, 6.8, 6.4, 1],
    ribs: [[113, 119, 125, 131, 137, 142], [13, 17, 18, 17, 14, 11], 2.1],
    gast: [0, 1, 0, 0, 2], hip: [106, 72, 0.8],
    legFar: [[112, 73], [125, 94], [117, 112], [121, 123], [132, 125], 6.2],
    legNear: [[105, 73], [117, 96], [106, 114], [109, 124], [120, 125], 6.2],
    armFar: (k) => hetHand(k, [149, 73], [152, 84], [159, 89], k.far, 0.86),
    arm: (k) => hetHand(k, [145, 74], [148, 87], [156, 93], null),
    neck: [[[146, 68], [154, 63], [161, 58], [168, 55]], 4, 6.4, 5.4, 0.6],
    skull: (k) => put(169, 60, 6, 0.92, HET_SKULL(k)),
    extra: {
      belly: () => "",
      pelvis: (k) => birdHip(k, 106, 72, 0.9),
      // the stiff tail, held straight by bony tendons along it
      tail: (k) => chain(k, HET_TAIL, 16, 3, 7.6, 0.7) + `<path d="M30 74.6L96 67M30 77.2L96 71.2" stroke="${k.bone2}" stroke-width=".8" stroke-linecap="round" fill="none"/>`,
    },
    pieces: PIECES4,
  }));

  // ======================= Postosuchus: a crocodile cousin up on its back legs, a huge deep head, a row of bony scutes =======================
  const POSTO_SKULL = skullOf(
    (k) => teeth(k, 7, 0, 58, -1.8, 2.6, -1) + shape(k, "M-1 0L58 -2C63 -1.4 64.6 1.6 62 4.4C50 9 22 11 6 9.6C0 9 -2 4.4 -1 0Z") +
      shadeLine(k, "M4 6.6Q30 8.4 60 2.6", 1.8) + hole(k, 22, 4.6, 5, 1.4),
    (k) => teeth(k, 5, 0.6, 62, -2.6, 3, 1) +
      // a long, deep, narrow snout: tall at the back, its straight top running down to a slightly bulging nose
      shape(k, "M-8 -12C-8 -24 0 -30 12 -30C24 -30 34 -27 44 -22L60 -13C65 -10.6 66 -6.6 64 -3.6L52 -1.6L26 0L2 1C-5 -1 -9 -6 -8 -12Z") +
      shadeLine(k, "M-2 -4Q16 -1.6 34 -2.4L62 -5") + suture(k, "M-1 -22Q4 -27 11 -28M16 -28Q19 -20 16 -11M42 -21Q40 -15 43 -9") +
      socket(k, 3, -18, 3.4, 4.8) + fen(k, "M16 -16C18 -21 28 -22 36 -18.4C37 -14 33 -10.4 27 -10C20 -9.8 15 -12 16 -16Z") +
      hole(k, 58, -10.6, 2.2, 1.4, -26) + hole(k, -5, -9, 1.8, 3), 0, 0);
  // a crocodile-line leg: thigh, shin, a short foot bone, then four toes splayed flat on the ground
  const crocLeg = (k, hp, kn, an, ft, toe, w, far) => {
    const c = far ? k.far : k.bone, dx = toe[0] - ft[0], dy = toe[1] - ft[1];
    return bone(k, hp[0], hp[1], kn[0], kn[1], w, c) + bone(k, kn[0], kn[1], an[0], an[1], w * 0.8, c) + bone(k, an[0], an[1], ft[0], ft[1], w * 0.5, c, true) +
      digits(k, ft[0], ft[1], [[dx, dy], [dx - 3, dy + 0.6], [dx - 6, dy + 0.4], [-4, dy]], w * 0.32, c);
  };
  // the paired row of bony plates down the middle of the back, from the neck to half way down the tail: each pair a
  // far plate (a little up and back) and a near one, small rounded ovals lying along the line of the spine
  const POS_LINE = [[180, 59], [166, 60.6], [154, 65], [130, 63], [104, 67.6], [76, 76], [44, 85]];
  const posPlates = (k, t0, t1, n) => Array.from({ length: n }, (_, i) => {
    const t = t0 + ((t1 - t0) * (i + 0.5)) / n, p = along(POS_LINE, t), a = (Math.atan2(-p.dy, -p.dx) * 180) / Math.PI;
    const sc = 1 - Math.max(0, t - 0.55) * 0.9, rx = 3.3 * sc, ry = 2.3 * sc, nx = -p.dy, ny = p.dx;   // the up side of the line
    const oval = (x, y, c) => `<g transform="rotate(${f(a)} ${f(x)} ${f(y)})"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" stroke="${k.O}" stroke-width="1.2"/>` +
      `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx * 0.32)}" ry="${f(ry * 0.32)}" fill="${k.ghost ? c : "#d6b479"}"/></g>`;
    const x = p.x + nx * 4.4 * sc, y = p.y + ny * 4.4 * sc;
    return oval(x - 1.6 + nx * 2, y + ny * 2 - 0.6, k.ghost ? k.plate : "#e2c088") + oval(x + 1.2, y + 0.4, k.plate);
  }).join("");
  A.add("posto", thero({
    box: [0, 0, 250, 130],
    tail: [[[2, 94], [40, 86], [76, 76], [104, 68]], 14, 2.6, 8.8, 0.3],
    back: [[[104, 68], [130, 64], [154, 66]], 6, 9.4, 8.8, 0.25],
    ribs: [[112, 120, 128, 136, 144, 150], [20, 26, 29, 28, 24, 17], 2.8],
    gast: [120, 146, 92, 85, 6], hip: [110, 72, 0.92],
    legFn: crocLeg,
    legFar: [[116, 73], [126, 97], [119, 116], [123, 122], [136, 125], 9],
    legNear: [[108, 73], [117, 98], [108, 117], [112, 123], [125, 125], 9],
    armFar: (k) => arm(k, [156, 74], [162, 90], [168, 105], [[4.4, 2.4], [4.6, 4.8], [3.2, 6]], 3.4, k.far, 1.3),
    arm: (k) => arm(k, [151, 75], [158, 93], [164, 109], [[5, 2.6], [5.2, 5.2], [3.6, 6.6]], 3.8, null, 1.5),
    neck: [[[154, 66], [164, 62], [174, 60], [182, 60]], 4, 9.2, 8.2, 0.25],
    skull: (k) => put(184, 67, 8, 0.86, POSTO_SKULL(k)),
    extra: { scutes: (k) => posPlates(k, 0, 0.5, 11), tailScutes: (k) => posPlates(k, 0.5, 1, 9) },
    order: ["legFar", "armFar", "tail", "tailScutes", "spine", "ribs", "belly", "arm", "pelvis", "legNear", "neck", "scutes", "skull"],
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["armFar", "spine", "ribs", "belly", "arm", "scutes"] },
      tail: { parts: ["tail", "tailScutes"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
  }));

  // ======================= Eoraptor: one of the very first dinosaurs, small and slim, a light head with leaf-shaped teeth =======================
  const EO_SKULL = skullOf(
    (k) => teeth(k, 6, 0, 30, -2.4, 1.8, -1) + shape(k, "M-1 0L31 -2.6C35 -2 35.6 0 33.6 1.4C25 4.4 12 5.6 4 5C0 4.6 -2 2.4 -1 0Z") +
      shadeLine(k, "M3 3.4Q17 4 32 0", 1.3),
    (k) => teeth(k, 4, 0, 34, -3, 2, 1) +
      shape(k, "M-6 -8C-5 -15 1 -18 8 -18C18 -18 28 -15 35 -10C38 -8 38 -5 35.6 -4.4L2 0.2C-3 -1 -6.4 -4 -6 -8Z") +
      shadeLine(k, "M-2 -3Q12 -1.4 33 -4.6", 1.5) + suture(k, "M-1 -14Q3 -17 8 -17.4M12 -17Q14 -11 12 -5") +
      socket(k, 3, -11, 3.6, 4.2) + fen(k, "M14 -10C15.6 -13.4 21 -14 25 -12.4C26 -10 24 -8 20 -7.8C16 -7.8 13.4 -8.4 14 -10Z") +
      hole(k, 33, -7.6, 1.8, 1.2, -10) + hole(k, -3, -6.4, 1.2, 2), 0, 0);
  A.add("eoraptor", thero({
    box: [0, 0, 220, 130],
    tail: [[[2, 84], [40, 80], [76, 76], [102, 72]], 17, 1.6, 5.6, 0.9],
    back: [[[102, 72], [122, 71], [140, 73]], 6, 6, 5.6, 1.1],
    ribs: [[109, 115, 121, 127, 133, 137], [11, 14, 15, 14, 12, 9], 1.8],
    gast: [112, 132, 88, 86, 5], hip: [103, 75, 0.7],
    legFar: [[108, 76], [122, 96], [113, 113], [117, 123], [128, 125], 5.2],
    legNear: [[101, 76], [114, 97], [102, 114], [105, 124], [116, 125], 5.2],
    armFar: (k) => arm(k, [142, 78], [145, 88], [151, 92], [[4.6, 1.6], [4.4, 3.6], [3, 5]], 2.2, k.far, 1),
    arm: (k) => arm(k, [138, 79], [141, 91], [148, 96], [[6, 1.6], [5.6, 4], [3.8, 5.6]], 2.6, null, 1.2),
    neck: [[[140, 73], [149, 68], [156, 62], [163, 58], [170, 56]], 5, 5.6, 4.4, 0.6],
    skull: (k) => put(171, 60, 6, 0.84, EO_SKULL(k)),
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["legFar", "armFar", "spine", "ribs", "belly", "arm", "pelvis", "legNear"] }, tail: { parts: ["tail"] } },
  }));

  // ---------- flying reptiles: one wing (arm bones, the little fingers, the long wing finger in four bones) ----------
  const ptWing = (k, S, E, W, J, w, c) => bone(k, S[0], S[1], E[0], E[1], 5.2 * w, c) + bone(k, E[0], E[1], W[0], W[1], 4.2 * w, c) +
    digits(k, W[0], W[1], [[4.6, 4.6], [6, 2.6], [6.4, 0.4]].map(([x, y]) => [x * w * Math.sign(J[0][0] - W[0]), y * w]), 1.4 * w, c) +
    J.map((p, i) => { const q = i ? J[i - 1] : W; return i === J.length - 1 ? tube(k, `M${f(q[0])} ${f(q[1])}L${f(p[0])} ${f(p[1])}`, 2.4 * w, c) : bone(k, q[0], q[1], p[0], p[1], (3.8 - i * 0.5) * w, c, i > 0); }).join("") +
    knob(k, W[0], W[1], 3.2 * w, c);
  const ptSkin = (k, S, E, W, J, bk) => skin(k, `M${f(S[0])} ${f(S[1])}L${f(E[0])} ${f(E[1])}L${f(W[0])} ${f(W[1])}` + J.map(([x, y]) => `L${f(x)} ${f(y)}`).join("") +
    `Q${f(bk[0])} ${f(bk[1])} ${f(bk[2])} ${f(bk[3])}Z`);
  const vane = (k, d) => skin(k, d) + (k.ghost ? "" : `<path d="${d}" fill="none" stroke="${k.O}" stroke-width="1.2" stroke-linejoin="round"/>`);
  // the hind legs tucked back under the tail in a glide (as the bar's Pteranodon holds them); s scales them
  const ptLegs = (x, y, far, s = 1) => (k) => far
    ? bone(k, x + 4, y, x + 4 - 15 * s, y + 7 * s, 3.6 * s, k.far) + bone(k, x + 4 - 15 * s, y + 7 * s, x + 4 - 31 * s, y + 9 * s, 3 * s, k.far) +
      digits(k, x + 4 - 31 * s, y + 9 * s, [[-6 * s, 0], [-6 * s, 2.2 * s], [-5 * s, 4.2 * s]], 1.3 * s, k.far)
    : bone(k, x, y + 1, x - 15 * s, y + 10 * s, 3.8 * s) + bone(k, x - 15 * s, y + 10 * s, x - 32 * s, y + 13 * s, 3.2 * s) +
      digits(k, x - 32 * s, y + 13 * s, [[-7 * s, 0], [-7 * s, 2.6 * s], [-6 * s, 5 * s]], 1.4 * s);

  // ======================= Dimorphodon: a big deep head like a puffin's, with huge windows, and a long stiff tail =======================
  const DIM_NEAR = [[130, 62], [144, 52], [160, 46], [[177, 42], [194, 43], [209, 47], [221, 53]]];
  const DIM_FAR = [[124, 60], [110, 51], [94, 45], [[76, 42], [58, 43], [42, 47], [28, 53]]];
  const DIMO_SKULL = skullOf(
    (k) => teeth(k, 6, -0.2, 22, -1.2, 1.5, -1) + teeth(k, 26, -1.6, 38, -2.6, 2.6, -1) +
      shape(k, "M-1 0L38 -3C42 -2.6 42.6 -0.4 40 1.2L4 6C0 6 -2 3 -1 0Z") + shadeLine(k, "M3 3.6Q20 2.6 39 -0.6", 1.3),
    (k) => teeth(k, 5, 0, 22, -0.8, 1.5, 1) + teeth(k, 25, -1, 38, -2.8, 3, 1) +
      // the deep, tall head that narrows to a blunt beak, its sides mostly open windows between thin struts
      shape(k, "M-5 -6C-7 -15 -2 -24 8 -27C20 -30 32 -24 40 -12C43 -7 43.6 -4 42 -2.6L2 0.6C-2 0 -4.4 -3 -5 -6Z") +
      fen(k, "M15 -19C19 -24.6 27 -22.4 33 -14C34.6 -11 33 -8 30 -7.6L19 -7C15 -7.4 13.4 -12 15 -19Z") +
      fen(k, "M30.6 -17.4C33 -18 36.6 -14.6 38 -10.4C38 -8.6 36 -8 34.6 -8.6Z") +
      shadeLine(k, "M-1 -2.4Q14 -1.4 34 -3.6", 1.4) + suture(k, "M-2 -16Q2 -22 9 -24M12 -24Q10 -16 12 -8") +
      socket(k, 4, -15, 4.2, 5) + hole(k, -3, -8, 1.2, 2.2), 0, 0);
  A.add("dimorpho", {
    box: [-6, 0, 236, 124], pose: "fly",
    order: ["farSkin", "farWing", "nearSkin", "tail", "legFar", "spine", "ribs", "pelvis", "legNear", "nearWing", "neck", "skull"],
    parts: {
      farSkin: (k) => ptSkin(k, ...DIM_FAR, [62, 64, 104, 72]),
      nearSkin: (k) => ptSkin(k, ...DIM_NEAR, [190, 64, 116, 74]),
      farWing: (k) => ptWing(k, ...DIM_FAR, 1, k.far),
      nearWing: (k) => ptWing(k, ...DIM_NEAR, 1, k.bone),
      // the long tail, stiffened by thin bony rods, with a little vane at the tip
      tail: (k) => vane(k, "M14 82Q8 75.6 3.6 76Q0.6 80 2.6 85.4Q8 86.4 14 82Z") +
        chain(k, [[12, 82], [54, 78], [98, 72]], 20, 1.6, 4.6, 0) + `<path d="M18 80.4L94 71.2M18 83.4L94 74" stroke="${k.bone2}" stroke-width=".9" stroke-linecap="round" fill="none"/>`,
      // a sturdier body than the other small fliers
      spine: (k) => chain(k, [[98, 72], [114, 67], [132, 62]], 6, 7, 8.4, 0.6),
      ribs: (k) => ribs(k, [[98, 72], [114, 67], [132, 62]], [106, 112, 118, 124, 129], [12, 16, 18, 17, 13], 2.6),
      pelvis: (k) => shape(k, "M90 72C92 66 106 65 111 69C110 75 104 79 97 79C92 78 89 76 90 72Z") + hole(k, 100, 73.4, 2, 1.6),
      legFar: ptLegs(101, 75, true), legNear: ptLegs(101, 75),
      // the neck held up in an S, the big head carried forward level with the body
      neck: (k) => chain(k, [[132, 62], [140, 66], [148, 68], [155, 66]], 4, 7, 6, 0.4),
      skull: (k) => put(158, 74, -8, 0.88, DIMO_SKULL(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, wings: { parts: ["farSkin", "farWing", "nearSkin", "nearWing"] },
      body: { parts: ["legFar", "spine", "ribs", "pelvis", "legNear"] }, tail: { parts: ["tail"] } },
  });

  // ======================= Pterodactylus: small, a long neck, long thin jaws with little teeth at the front, a stub of a tail =======================
  const PTD_NEAR = [[124, 60], [138, 50], [156, 44], [[176, 40], [196, 41], [212, 45], [226, 51]]];
  const PTD_FAR = [[118, 58], [104, 49], [86, 43], [[66, 40], [46, 41], [30, 45], [16, 51]]];
  const PTD_SKULL = skullOf(
    (k) => teeth(k, 30, -0.8, 51, -1.4, 2.2, -1) + shape(k, "M-1 0L52 -1.6C55 -1 55 0.8 52.6 1.6L4 4.6C0 4.6 -2 2.4 -1 0Z") + shadeLine(k, "M3 2.6Q28 1.6 51 0", 1.1),
    (k) => teeth(k, 28, -0.6, 53, -1.8, 2.3, 1) +
      shape(k, "M-4 -5C-5 -10 -1 -13 5 -13.4C11 -13.6 16 -11 20 -8L53 -2.6C55.6 -2 55.4 0 53 0.2L2 0.6C-1.6 0.2 -3.6 -2 -4 -5Z") +
      // the little rounded crest of bone at the back of the head
      shape(k, "M-2 -11C-5 -15 -4 -19 0 -19.4C3 -19.4 5 -16 5 -13Z", k.bone2) +
      fen(k, "M12 -7.4C14 -9.6 22 -8.6 30 -5.2C30 -3.6 27 -3 22 -3.2C16 -3.4 11.6 -5 12 -7.4Z") +
      shadeLine(k, "M-1 -2Q20 -1.2 50 -1.6", 1.2) + suture(k, "M0 -11Q3 -13 7 -13M9 -12.6Q11 -8 9 -3") + socket(k, 3, -7.6, 2.8, 3.2), 0, 0);
  A.add("pterodact", {
    box: [4, 4, 232, 116], pose: "fly",
    order: ["farSkin", "farWing", "nearSkin", "tail", "legFar", "spine", "ribs", "pelvis", "legNear", "nearWing", "neck", "skull"],
    parts: {
      farSkin: (k) => ptSkin(k, ...PTD_FAR, [54, 62, 98, 68]),
      nearSkin: (k) => ptSkin(k, ...PTD_NEAR, [196, 62, 110, 70]),
      farWing: (k) => ptWing(k, ...PTD_FAR, 0.92, k.far),
      nearWing: (k) => ptWing(k, ...PTD_NEAR, 0.92, k.bone),
      tail: (k) => chain(k, [[86, 71], [96, 69]], 3, 2, 3.2, 0),
      spine: (k) => chain(k, [[96, 69], [110, 64], [126, 60]], 6, 5.6, 6.6, 0.6),
      ribs: (k) => ribs(k, [[96, 69], [110, 64], [126, 60]], [104, 110, 116, 121], [10, 13, 13, 10], 2),
      pelvis: (k) => shape(k, "M90 69C92 64.6 103 64 106 67.6C105 72 100 74.6 95 74.4C91 74 89 72 90 69Z") + hole(k, 98, 70, 1.6, 1.2),
      legFar: ptLegs(97, 72, true), legNear: ptLegs(97, 72),
      // the long neck held up in an S, the head carried forward level with the body
      neck: (k) => chain(k, [[126, 60], [135, 63], [144, 66], [152, 67], [158, 66]], 6, 5.6, 4.6, 0.3),
      skull: (k) => put(160, 71, -5, 1, PTD_SKULL(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, wings: { parts: ["farSkin", "farWing", "nearSkin", "nearWing"] },
      body: { parts: ["tail", "legFar", "spine", "ribs", "pelvis", "legNear"] } },
  });

  // ======================= Eudimorphodon: one of the first flying reptiles, a short head packed with tiny teeth, a long tail with a vane =======================
  const EUD_NEAR = [[132, 62], [142, 50], [154, 40], [[168, 32], [184, 26], [199, 23], [212, 23]]];
  const EUD_FAR = [[126, 60], [116, 48], [104, 38], [[90, 30], [74, 24], [59, 21], [46, 21]]];
  const tooth = (k) => (k.ghost ? k.bone : "#fffaf0");
  const EUD_SKULL = skullOf(
    (k) => teeth(k, 6, -0.4, 30, -1.6, 1.1, -1) + spike(k, 31.6, -1.8, -100, 4.4, 2.2, tooth(k), 0, false, 0.4) +
      shape(k, "M-1 0L33 -2.4C36 -1.8 36 0.2 33.6 1.4L4 5C0 5 -2 2.6 -1 0Z") + shadeLine(k, "M3 3Q18 2.4 33 -0.4", 1.2),
    (k) => teeth(k, 6, -0.6, 28, -1.8, 1.1, 1) + spike(k, 31.4, -2.6, 96, 5.4, 2.6, tooth(k), 0, false, 0.4) + spike(k, 26, -2, 94, 4, 2.2, tooth(k), 0, false, 0.4) +
      shape(k, "M-5 -6C-6 -12 -1 -16 6 -16.4C14 -16.6 22 -13 30 -8L35 -4C36.6 -2.6 36 -1.4 34 -1.4L2 0.4C-2 0 -4.4 -3 -5 -6Z") +
      fen(k, "M13 -11C15 -13.6 21 -12.6 25 -9C25 -7 22 -6 18.6 -6C14.6 -6.2 12.4 -8.4 13 -11Z") +
      shadeLine(k, "M-1 -2.4Q14 -1.6 32 -2.6", 1.2) + suture(k, "M-1 -12Q2 -15 6 -15.4M9 -15Q11 -10 9 -4") + socket(k, 3, -9, 3.6, 4) + hole(k, 29.6, -6.4, 1.3, 1), 0, 0);
  A.add("eudimorpho", {
    box: [-6, 2, 232, 116], pose: "fly",
    order: ["farSkin", "farWing", "nearSkin", "tail", "legFar", "spine", "ribs", "pelvis", "legNear", "nearWing", "neck", "skull"],
    parts: {
      farSkin: (k) => ptSkin(k, ...EUD_FAR, [70, 56, 110, 72]),
      nearSkin: (k) => ptSkin(k, ...EUD_NEAR, [186, 56, 120, 74]),
      farWing: (k) => ptWing(k, ...EUD_FAR, 0.94, k.far),
      nearWing: (k) => ptWing(k, ...EUD_NEAR, 0.94, k.bone),
      tail: (k) => vane(k, "M15 80Q11 74.4 6 75.4Q1 77.6 1.4 81Q3 85.4 8.6 85.2Q13.4 84 15 80Z") +
        chain(k, [[14, 80], [56, 78], [102, 72]], 21, 1.4, 4, 0) + `<path d="M20 78.4L98 71M20 81.4L98 74" stroke="${k.bone2}" stroke-width=".9" stroke-linecap="round" fill="none"/>`,
      spine: (k) => chain(k, [[102, 72], [118, 67], [134, 62]], 6, 6, 7, 0.6),
      ribs: (k) => ribs(k, [[102, 72], [118, 67], [134, 62]], [110, 116, 122, 128], [11, 14, 14, 11], 2.2),
      pelvis: (k) => shape(k, "M96 72C98 67 110 66 114 70C113 75 108 78 102 78C97 77 95 75 96 72Z") + hole(k, 105, 73.4, 1.8, 1.4),
      legFar: ptLegs(104, 75, true), legNear: ptLegs(104, 75),
      neck: (k) => chain(k, [[134, 62], [144, 66], [153, 70]], 4, 6, 5.2, 0.4),
      skull: (k) => put(156, 74, 6, 0.82, EUD_SKULL(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, wings: { parts: ["farSkin", "farWing", "nearSkin", "nearWing"] },
      body: { parts: ["legFar", "spine", "ribs", "pelvis", "legNear"] }, tail: { parts: ["tail"] } },
  });

  // ======================= Shonisaurus: a giant ichthyosaur, a deep body, long narrow flippers, a long thin toothless snout =======================
  // the skin print is detailed like the bones: a darker belly band, soft skin folds and a few speckles (the print is flat pale stone, so without these the body and fluke read as a bare outline)
  const shoSkin = (k, d, extra) => skin(k, d) + (k.ghost ? "" : `<g fill="none" stroke="#d2b582" stroke-linecap="round" stroke-linejoin="round">${extra}</g>`);
  const SHO_BACK = [[58, 64], [108, 54], [158, 60]], SHO_TAIL = [[6, 98], [20, 88], [38, 74], [58, 64]];
  A.add("shoni", {
    box: [0, 12, 244, 116], pose: "swim",
    order: ["bodyPrint", "fluke", "hindFar", "foreFar", "tail", "spine", "ribs", "hindNear", "foreNear", "skull"],
    parts: {
      bodyPrint: (k) => shoSkin(k, "M164 56C140 48 100 46 70 52C56 56 46 62 40 70L44 80C70 98 112 104 140 96C156 90 166 80 168 68Z",
        `<path d="M50 79C74 95 112 100 140 93C154 88 163 80 166 70" stroke-width="3.6" opacity=".55"/>` +
        `<path d="M60 70C86 73 118 75 152 73M56 75C84 82 120 86 156 82M66 64C92 66 124 66 158 65" stroke-width="1"/>` +
        `<path d="M52 66C48 67 45 69 42 71M148 60C156 60 162 62 166 64" stroke-width="1"/>` +
        `<g fill="#d2b582" stroke="none"><circle cx="80" cy="86" r="1.1"/><circle cx="100" cy="92" r="1.2"/><circle cx="122" cy="94" r="1"/><circle cx="142" cy="88" r="1.2"/><circle cx="70" cy="80" r=".9"/><circle cx="154" cy="76" r="1"/><circle cx="64" cy="62" r=".9"/><circle cx="112" cy="58" r="1"/><circle cx="138" cy="60" r=".9"/></g>`),
      fluke: (k) => shoSkin(k, "M40 72C30 64 20 56 10 48C7 48 6 51 7 54C10 64 14 74 18 84C13 93 9 101 5 108C15 102 27 92 38 82Z",
        `<path d="M38 76L11 51M38 77L13 62M38 78L16 74M38 79L17 86M38 80L13 98M38 81L8 106" stroke-width="1"/>` +
        `<path d="M9 50C9 58 13 70 17 82C13 92 9 100 6 106" stroke-width="2.6" opacity=".55"/>` +
        `<g fill="#d2b582" stroke="none"><circle cx="24" cy="70" r="1"/><circle cx="27" cy="80" r="1.1"/><circle cx="21" cy="90" r="1"/><circle cx="30" cy="62" r=".9"/></g>`),
      tail: (k) => chain(k, SHO_TAIL, 12, 2.4, 9.4, 0.4) + chevrons(k, SHO_TAIL, 8, 2.4, 5.4, 0.2, 0.9, 1.5),
      spine: (k) => chain(k, SHO_BACK, 12, 9.4, 10, 0.5),
      // a deep, rounded ribcage
      ribs: (k) => ribs(k, SHO_BACK, [66, 74, 82, 90, 98, 106, 114, 122, 130, 138, 146, 152], [20, 28, 34, 39, 42, 44, 44, 42, 38, 33, 26, 18], 2.6),
      // the four flippers, long and narrow, the back pair as long as the front
      hindFar: (k) => paddle(k, 100, 92, 132, 38, 3, 3.2, 6, k.far),
      hindNear: (k) => paddle(k, 94, 96, 122, 40, 3, 3.4, 6),
      foreFar: (k) => paddle(k, 152, 86, 132, 38, 3, 3.2, 6, k.far),
      foreNear: (k) => paddle(k, 146, 90, 122, 40, 3, 3.4, 6),
      skull: (k) => put(166, 66, 2, 0.86, skullOf(
        (k2) => shape(k2, "M-1 0L82 -1.6C86 -0.8 85.4 1.4 81.6 2.2L10 6.4C2 6.6 -2 3.4 -1 0Z") + shadeLine(k2, "M4 4Q40 3.6 80 0.6", 1.4) + hole(k2, 10, 3.4, 3, 1.1),
        (k2) => shape(k2, "M-8 -9C-9 -19 -1 -25 9 -25C18 -25 24 -20 28 -14L82 -5.2C86.6 -4.4 86.6 -1.8 82.4 -1.4L4 0.6C-3 0.6 -7 -3.6 -8 -9Z") +
          shadeLine(k2, "M-3 -3Q40 -2 80 -3.4", 1.4) + suture(k2, "M14 -24Q19 -18 18 -8M34 -12Q35 -8 34 -4") +
          hole(k2, 7, -13, 5, 4.8) + eyeRing(k2, 7, -13, 3.4, 10) + `<ellipse cx="7" cy="-13" rx="1.8" ry="1.7" fill="${k2.ghost ? k2.hole : "#94664a"}"/>` +
          hole(k2, 31, -10.6, 3, 1.2, 8) + hole(k2, -5, -11, 1.4, 2.4), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["skull"] }, body: { parts: ["bodyPrint", "spine", "ribs"] },
      flippers: { parts: ["hindFar", "foreFar", "hindNear", "foreNear"] }, tail: { parts: ["fluke", "tail"] } },
  });

  // ======================= Tanystropheus: a little lizard-like body on a very long, stiff neck of 13 long bones =======================
  const TAN_BACK = [[56, 93], [88, 87], [122, 90]], TAN_TAIL = [[2, 121], [22, 115], [40, 105], [56, 93]];
  const TAN_NECK = [[122, 90], [152, 84], [182, 78], [212, 72]];
  A.add("tanystro", {
    box: [0, 30, 252, 100], toe: 125,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, TAN_TAIL, 15, 1.8, 6.4, 0.5) + chevrons(k, TAN_TAIL, 7, 2, 4, 0.3, 0.9, 1.3),
      spine: (k) => chain(k, TAN_BACK, 8, 7.4, 7, 0.7),
      // a small lizard's ribcage: short curved ribs hanging under the backbone, and the shoulder blade in front
      ribs: (k) => ribs(k, TAN_BACK, [68, 76, 84, 92, 100, 108], [12, 15, 17, 17, 15, 12], 2.6) +
        shape(k, "M115 89C117 86 123 86 124 89L120.6 101C119.6 103 116.4 103 116.4 101Z") + shadeLine(k, "M118.8 91L118.4 99", 1.1),
      pelvis: (k) => shape(k, "M50 93C52 87 63 86 67 91C66 97 62 100 57 100C52 99 49 97 50 93Z") + shadeLine(k, "M52.6 96Q58 98.6 64 95", 1.3),
      // four short legs sprawled out to the sides, knees and elbows bent, the feet flat on the ground with spread toes
      legFar: (k) => sprawl(k, [65, 94], [79, 105], [77, 119], 123, 10, 6.2, true),
      legNear: (k) => sprawl(k, [58, 96], [71, 108], [66, 121], 125, 11, 6.8),
      foreFar: (k) => sprawl(k, [124, 95], [116, 106], [121, 119], 123, 8, 5.2, true),
      foreNear: (k) => sprawl(k, [117, 97], [107, 109], [112, 121], 125, 9, 5.8),
      // thirteen long neck bones, each with a thin rod of a neck rib running along under it
      neck: (k) => neckRibs(k, TAN_NECK, 13, 5.6, 4.2) + chain(k, TAN_NECK, 13, 6, 4.4, 0.18),
      skull: (k) => put(214, 75, 4, 0.9, skullOf(
        (k2) => teeth(k2, 6, 0, 20, -1, 1.6, -1) + shape(k2, "M-1 0L22 -1.2C25 -0.4 25 1.6 22.4 2.6L4 5C0 5 -2 2.6 -1 0Z") + shadeLine(k2, "M3 3Q12 3.2 22 1", 1.2),
        (k2) => teeth(k2, 5, 0, 22, -1.4, 2, 1) +
          shape(k2, "M-5 -6C-5 -11 0 -13.6 6 -13.6C12 -13.4 18 -10 23 -6L25 -3C26 -1.6 25 -0.6 23 -0.6L2 0.4C-2 0 -4.6 -2.6 -5 -6Z") +
          shadeLine(k2, "M-1 -2.4Q10 -1.2 22 -2", 1.2) + suture(k2, "M-1 -10Q2 -12.6 6 -12.8") +
          socket(k2, 4, -8, 3.2, 3.6) + hole(k2, 15, -7.4, 2.2, 1.2, 10) + hole(k2, 22, -4.6, 1.2, 0.9), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["skull"] }, neck: { parts: ["neck"] }, body: { parts: ["legFar", "foreFar", "spine", "ribs", "pelvis", "legNear", "foreNear"] },
      tail: { parts: ["tail"] } },
  });

  // ======================= Desmatosuchus: a low, plant-eating crocodile cousin in a shell of bony plates, long shoulder spikes =======================
  const DES_BACK = [[74, 88], [110, 82], [146, 86]], DES_TAIL = [[4, 106], [28, 103], [52, 96], [74, 88]];
  // a square armour plate with a pitted middle, turned rot degrees
  const tile = (k, x, y, w, h, rot) => `<g transform="rotate(${f(rot)} ${f(x)} ${f(y)})"><rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(Math.min(w, h) * 0.3)}" fill="${k.plate}" stroke="${k.O}" stroke-width="1.2"/>` +
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.min(w, h) * 0.18)}" fill="${k.ghost ? k.plate : "#d6b479"}"/></g>`;
  A.add("desmato", {
    box: [0, 0, 240, 130], toe: 124,
    order: ["legFar", "foreFar", "spikeFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull", "tailArmour", "armour"],
    parts: {
      tail: (k) => chain(k, DES_TAIL, 12, 2.6, 8, 0.3),
      tailArmour: (k) => [[14, 102.4], [25, 100.4], [36, 98], [47, 95.4], [58, 92.4], [68, 89.4]].map(([x, y], i) => tile(k, x, y - 3, 7 + i * 0.5, 4.4 + i * 0.3, -10 - i * 1.6)).join(""),
      spine: (k) => chain(k, DES_BACK, 7, 8.4, 8.4, 0.3),
      ribs: (k) => ribs(k, DES_BACK, [84, 93, 102, 111, 120, 129, 138], [12, 15, 17, 17, 16, 14, 11], 2.6),
      pelvis: (k) => shape(k, "M76 88C79 81 94 80 99 85C98 92 92 96 86 96C79 95 75 92 76 88Z"),
      legFar: (k) => BOR_LEG(k, [96, 90], [100, 106], [96, 119], 123, 8.6, k.far),
      legNear: (k) => BOR_LEG(k, [88, 91], [92, 107], [88, 120], 124, 8.8, k.bone),
      foreFar: (k) => BOR_LEG(k, [146, 90], [143, 106], [146, 119], 123, 7.6, k.far),
      foreNear: (k) => BOR_LEG(k, [140, 91], [137, 107], [140, 120], 124, 7.8, k.bone),
      neck: (k) => chain(k, [[146, 86], [158, 88], [168, 91]], 3, 7.6, 7, 0.3),
      // a small head, the snout ending in a flat, upturned shovel tip
      skull: (k) => put(170, 97, 4, 1, skullOf(
        (k2) => teeth(k2, 8, 0, 22, -0.6, 1.4, -1) + shape(k2, "M-1 0L26 -1C29 0 28 3 25 4L4 5.4C0 5.4 -2 3 -1 0Z") + shadeLine(k2, "M3 3.4Q14 4 25 2", 1.2),
        (k2) => teeth(k2, 8, 0, 22, -0.8, 1.4, 1) +
          shape(k2, "M-6 -6C-6 -12 0 -15 7 -15C14 -15 20 -12 25 -9C28 -10 31 -10 32 -8C32.6 -5 30 -2 26 -1L2 0.4C-3 0 -6 -2.4 -6 -6Z") +
          shape(k2, "M25 -9C28 -10 31 -10 32 -8C32.6 -5 30 -2 26 -1Z", k2.bone2) +
          shadeLine(k2, "M-2 -2.4Q10 -1 24 -2", 1.3) + suture(k2, "M-1 -11Q3 -14 8 -14.2M11 -14Q13 -9 11 -3") +
          socket(k2, 4, -8.6, 3, 3.4) + hole(k2, 15, -8, 2.4, 1.4) + hole(k2, 29, -6.6, 1.2, 1), 0, 0)(k)),
      // the shell: rows of square plates over the back, edge plates along the sides, and the spikes at the shoulders
      armour: (k) => {
        const shell = shape(k, "M70 92C72 78 92 70 112 70C132 70 150 76 156 90C134 86 92 86 70 92Z", k.plate) + shadeLine(k, "M74 89Q112 83 152 88", 2.2);
        const rows = [[78, 82.6, -26], [88, 78, -18], [99, 74.6, -10], [110, 73, -3], [121, 73, 3], [132, 74.8, 10], [142, 78.4, 18], [150, 83, 26]];
        const low = [[80, 88.8, -10], [91, 86, -6], [102, 84.6, -2], [113, 84.2, 0], [124, 84.6, 2], [135, 86, 6], [145, 88.4, 10]];
        return shell + low.map(([x, y, r]) => tile(k, x, y, 9, 5, r)).join("") + rows.map(([x, y, r]) => tile(k, x, y, 9.4, 6, r)).join("") +
          spike(k, 140, 77, -150, 16, 5.6, k.plate, -2, true, 0.5) + spike(k, 150, 81, -158, 30, 7.4, k.plate, -4, true, 0.5) + spike(k, 159, 86, -166, 18, 5.8, k.plate, -2.4, true, 0.5) +
          [[160, 86], [167, 87.6]].map(([x, y]) => tile(k, x, y - 3, 7, 4.4, 6)).join("");
      },
      spikeFar: (k) => spike(k, 146, 77, -140, 24, 6.2, k.ghost ? k.plate : "#ead19f", -3, true, 0.5),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, armour: { parts: ["armour", "spikeFar"] },
      body: { parts: ["legFar", "foreFar", "spine", "ribs", "pelvis", "legNear", "foreNear"] }, tail: { parts: ["tail", "tailArmour"] } },
  });

  // ======================= Placodus: a stocky shellfish-cruncher, flat paving-stone teeth, a row of bony knobs down its back =======================
  // a rounded paddle foot pointing back from the ankle (x, y): a soft oval of webbing, four short stubby toes in it
  const plaFoot = (k, x, y, s, c) => `<g transform="rotate(14 ${f(x)} ${f(y)})">${skin(k, `M${f(x + 1)} ${f(y)}C${f(x)} ${f(y - 6.4 * s)} ${f(x - 12 * s)} ${f(y - 7 * s)} ${f(x - 14.6 * s)} ${f(y - 1 * s)}C${f(x - 16 * s)} ${f(y + 4 * s)} ${f(x - 9 * s)} ${f(y + 8 * s)} ${f(x - 2 * s)} ${f(y + 5 * s)}C${f(x + 1)} ${f(y + 3.4 * s)} ${f(x + 1.4)} ${f(y + 1.6 * s)} ${f(x + 1)} ${f(y)}Z`)}` +
    digits(k, x, y, [[-9.6 * s, -3 * s], [-10.6 * s, 0], [-9.6 * s, 2.8 * s], [-7.4 * s, 5 * s]], 2.6 * s, c) + `</g>`;
  const PLA_BACK = [[72, 70], [110, 62], [148, 68]], PLA_TAIL = [[6, 90], [28, 86], [50, 79], [72, 70]];
  A.add("placodus", {
    box: [0, 22, 240, 102], pose: "swim",
    order: ["hindFar", "foreFar", "tail", "spine", "ribs", "belly", "hindNear", "foreNear", "neck", "knobs", "skull"],
    parts: {
      tail: (k) => chain(k, PLA_TAIL, 12, 2.4, 8, 0.6) + chevrons(k, PLA_TAIL, 8, 3, 6.4, 0.2, 0.9, 1.6),
      spine: (k) => chain(k, PLA_BACK, 9, 8.6, 8.6, 0.3),
      ribs: (k) => ribs(k, PLA_BACK, [80, 88, 96, 104, 112, 120, 128, 136, 142], [18, 23, 26, 28, 28, 27, 24, 20, 15], 3.2),
      // the thick basket of belly ribs and the broad flat hip and shoulder plates
      belly: (k) => [86, 94, 102, 110, 118, 126].map((x) => tube(k, `M${x - 4} 93Q${x} 97 ${x + 4} 94`, 2.4)).join("") +
        shape(k, "M66 82C70 76 82 76 86 82C85 90 78 94 72 93C66 92 64 87 66 82Z") + shadeLine(k, "M69 88Q75 91 82 87", 1.6) +
        shape(k, "M132 84C136 78 148 78 152 84C151 92 144 95 138 94C132 93 130 89 132 84Z") + shadeLine(k, "M135 90Q141 92 148 88", 1.6),
      // short legs, each ending in a rounded paddle of a foot with short stubby toes, held back along the body as it swims
      hindFar: (k) => bone(k, 80, 86, 68, 98, 6, k.far) + bone(k, 68, 98, 57, 103, 5, k.far) + plaFoot(k, 57, 103, 0.9, k.far),
      hindNear: (k) => bone(k, 76, 88, 66, 101, 6.4) + bone(k, 66, 101, 55, 107, 5.2) + plaFoot(k, 55, 107, 1),
      foreFar: (k) => bone(k, 146, 86, 140, 98, 5.4, k.far) + bone(k, 140, 98, 131, 103, 4.4, k.far) + plaFoot(k, 131, 103, 0.76, k.far),
      foreNear: (k) => bone(k, 142, 88, 136, 101, 5.8) + bone(k, 136, 101, 127, 107, 4.8) + plaFoot(k, 127, 107, 0.84),
      neck: (k) => chain(k, [[148, 68], [160, 68], [170, 70]], 3, 8.6, 8, 0.4),
      knobs: (k) => [82, 92, 102, 112, 122, 132, 142, 154, 164].map((x, i) => { const p = along([[72, 70], [110, 62], [148, 68], [170, 70]], (x - 72) / 98); return knob(k, p.x, p.y - 6, 2.8 - Math.abs(i - 4) * 0.12, k.plate); }).join(""),
      // a short, blunt head: the front teeth stick out forward for plucking, the rest are flat round paving stones
      skull: (k) => put(172, 78, 4, 1, skullOf(
        (k2) => [6, 12, 18].map((x) => `<ellipse cx="${x}" cy="-0.6" rx="2.6" ry="1.4" fill="${ivory(k2)}" stroke="${k2.O}" stroke-width="1.1"/>`).join("") +
          taper(k2, [[23, -0.4], [25.6, -0.8], [28.2, -1.4], [30.4, -2]], 3.6, 2.8, ivory(k2)) +
          shape(k2, "M-1 0L25 -0.4C28 1 27 4.6 23 5.6L5 7C0 7 -2 3.6 -1 0Z") + shadeLine(k2, "M3 4.4Q13 5.6 23 3.4", 1.3),
        (k2) => [5, 11, 17].map((x) => `<ellipse cx="${x}" cy="0.2" rx="2.8" ry="1.6" fill="${ivory(k2)}" stroke="${k2.O}" stroke-width="1.1"/>`).join("") +
          [[24, -2.4], [25, -5.6]].map(([x, y]) => taper(k2, [[x, y], [x + 2.6, y + 0.3], [x + 5.2, y + 0.6], [x + 7.6, y + 1]], 4, 3, ivory(k2))).join("") +
          shape(k2, "M-6 -6C-7 -12 0 -16 9 -16C17 -16 23 -14.6 26.6 -11C29.6 -8 29.8 -3.6 27 -1L2 0.6C-3 0 -5.6 -2.6 -6 -6Z") +
          shadeLine(k2, "M-2 -2.6Q10 -1 24 -2.4", 1.4) + suture(k2, "M-1 -12Q4 -15.4 10 -15.6M14 -15.4Q16 -10 14 -4") +
          socket(k2, 6, -9.6, 3.4, 3.2) + hole(k2, -3, -8, 1.6, 2.4) + hole(k2, 23, -8.6, 1.6, 1.3, 20), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["spine", "ribs", "belly", "knobs"] },
      legs: { parts: ["hindFar", "foreFar", "hindNear", "foreNear"] }, tail: { parts: ["tail"] } },
  });

  // ======================= Diplocaulus: a flat salamander-like amphibian with a boomerang-shaped head =======================
  const DIP_BACK = [[60, 104], [92, 100], [122, 102]], DIP_TAIL = [[4, 104], [22, 105], [42, 105], [60, 104]];
  A.add("diplocaulus", {
    box: [0, 30, 240, 100], toe: 125,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      // the tail: a plain row of vertebrae tapering to the tip, little spines on top and short chevrons below
      tail: (k) => chevrons(k, DIP_TAIL, 7, 2.4, 4.4, 0.2, 0.9, 1.3) + chain(k, DIP_TAIL, 13, 2.4, 7.4, 0.5),
      spine: (k) => chain(k, DIP_BACK, 7, 7.8, 7.8, 0.5),
      ribs: (k) => ribs(k, DIP_BACK, [68, 76, 84, 92, 100, 108, 115], [9, 11, 13, 13, 13, 11, 9], 2.6),
      pelvis: (k) => shape(k, "M58 104C60 99 70 98 74 102C73 107 68 110 64 110C59 109 57 107 58 104Z"),
      // little, weak legs out to the sides
      legFar: (k) => sprawl(k, [72, 105], [83, 111], [82, 121], 123, 8, 5.4, true),
      legNear: (k) => sprawl(k, [66, 106], [78, 113], [77, 122], 125, 9, 5.6),
      foreFar: (k) => sprawl(k, [118, 105], [110, 112], [113, 121], 123, 7, 5, true),
      foreNear: (k) => sprawl(k, [114, 106], [105, 114], [108, 122], 125, 8, 5.2),
      neck: (k) => chain(k, [[121, 102], [133, 99], [146, 96]], 3, 7.6, 7, 0.4),
      // the head tipped a little toward us, so its top shows: one flat, solid crescent of bone, a boomerang with the neck
      // in its notch, the round snout at the front and the two horns swept back evenly to rounded tips
      skull: (k) => put(152, 95, 0, 0.94, skullOf(
        (k2) => teeth(k2, 10, 5, 25, 3.8, 1.1, -1) + shape(k2, "M8 5L26 3.4C29.4 4 29 7.4 25.6 8L10 10C7 10 6 7 8 5Z") + shadeLine(k2, "M11 7.6Q18 7.8 25 6", 1.1),
        (k2) => shape(k2, "M-31 -21C-34 -19.6 -33.6 -15.4 -30.4 -14.6C-22 -11 -16 -6 -13 0C-16 6 -22 11 -30.4 14.6C-33.6 15.4 -34 19.6 -31 21" +
            "C-18 21.4 -2 18 12 13.4C24 9.4 31 5.6 31 0C31 -5.6 24 -9.4 12 -13.4C-2 -18 -18 -21.4 -31 -21Z") +
          // a soft shade along the crescent's front and lower edge, kept to the rim, and a few pits in the bone
          shadeLine(k2, "M-27 18.2Q0 15.6 18 9Q27 5 28.2 0.6", 1.8) +
          hole(k2, -18, -13, 0.9, 0.8) + hole(k2, -19, 13.4, 0.9, 0.8) + hole(k2, 0, 8, 0.8, 0.7) +
          socket(k2, 8, -2.6, 3.6, 3.6) + hole(k2, 25, -2.4, 1.1, 0.9) + hole(k2, 25, 2.4, 1.1, 0.9), 8, 6)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["legFar", "foreFar", "spine", "ribs", "pelvis", "legNear", "foreNear"] }, tail: { parts: ["tail"] } },
  });

  // ======================= Scutosaurus: a heavy, cow-sized plant-eater, knobbly cheeks, studs of armour over the back =======================
  const SCU_BACK = [[66, 72], [104, 62], [142, 68]];
  A.add("scuto", {
    box: [0, 0, 240, 130], toe: 125,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull", "armour"],
    parts: {
      tail: (k) => chain(k, [[38, 96], [48, 86], [58, 78], [66, 73]], 6, 3, 8, 0.3),
      spine: (k) => chain(k, SCU_BACK, 9, 9.6, 9.6, 0.4),
      ribs: (k) => ribs(k, SCU_BACK, [74, 82, 90, 98, 106, 114, 122, 130, 136], [24, 30, 34, 36, 36, 35, 32, 27, 21], 3),
      pelvis: (k) => shape(k, "M62 74C64 66 80 65 86 70C85 79 79 83 72 83C65 82 61 79 62 74Z") + shadeLine(k, "M65 78Q72 81 81 76", 1.8),
      // short, strong, half-sprawling legs
      legFar: (k) => leg(k, [82, 78], [98, 92], [94, 116], [107, 121], 9.6, true),
      legNear: (k) => leg(k, [74, 80], [90, 95], [86, 118], [99, 123], 10),
      foreFar: (k) => leg(k, [142, 78], [128, 92], [132, 116], [143, 121], 9.2, true),
      foreNear: (k) => leg(k, [136, 80], [121, 95], [125, 118], [136, 123], 9.6) +
        shape(k, "M126 66C130 62 139 63 141 67L140 80C138 82 135 82 134 80Z") + shadeLine(k, "M131 67L136 78", 1.3),
      neck: (k) => chain(k, [[142, 68], [152, 70], [160, 73]], 3, 9.6, 9, 0.3),
      // studs of bone over the back: rows of round bosses, each with a raised middle
      armour: (k) => [[72, 66, 3.4], [82, 61.6, 3.8], [92, 58.6, 4], [102, 57, 4], [112, 57, 4], [122, 58.2, 4], [132, 60.4, 3.8], [141, 63.4, 3.4],
        [77, 71.6, 3], [87, 67.4, 3.2], [97, 65, 3.4], [107, 64.2, 3.4], [117, 64.4, 3.4], [127, 65.8, 3.2], [137, 68.4, 3]]
        .map(([x, y, r]) => knob(k, x, y, r, k.plate) + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.38)}" fill="${k.ghost ? k.plate : "#d6b479"}"/>`).join(""),
      // a broad, deep head, its cheeks flaring down into bony flanges studded with knobs and blunt little spikes
      skull: (k) => put(162, 84, 4, 1, skullOf(
        (k2) => teeth(k2, 10, 0, 26, -0.4, 1.6, -1) + shape(k2, "M-1 0L28 -0.6C31 1 30 4.6 26 5.6L6 7C1 7 -2 3.6 -1 0Z") + shadeLine(k2, "M3 4.4Q14 5.6 26 3.6", 1.3),
        (k2) => teeth(k2, 9, -0.4, 27, -0.8, 1.7, 1) +
          spike(k2, -8.6, 2, 196, 6, 5, k2.bone, 0, false, 0.5) + spike(k2, -8, 9, 164, 6, 5, k2.bone, 0, false, 0.5) + spike(k2, -2, 12.4, 140, 5, 4.4, k2.bone, 0, false, 0.5) +
          shape(k2, "M-8 -6C-9 -16 -2 -24 8 -25C18 -26 26 -22 30 -15L32 -6C33 -2 31 0 28 0L12 0.4C10 6 6 11 0 12.6C-5 13 -9 10 -9.4 5C-9.6 0 -9 -3 -8 -6Z") +
          shadeLine(k2, "M-6 4Q0 8 8 4", 1.6) + suture(k2, "M-2 -21Q4 -25 11 -25M16 -24Q18 -17 16 -8") +
          socket(k2, 8, -13, 4, 4.4) + hole(k2, 27, -11, 1.8, 1.4) +
          [[-4, -14, 2.2], [-6, -4, 2.4], [0, 4, 2.2], [20, -20, 1.8], [26, -15, 1.6]].map(([x, y, r]) => knob(k2, x, y, r, k2.bone2)).join(""), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, armour: { parts: ["armour"] }, body: { parts: ["tail", "spine", "ribs", "pelvis"] },
      legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ======================= Moschops: a heavy plant-eater, high at the shoulders, a short tail, a very thick rounded skull =======================
  const MOS_BACK = [[58, 70], [92, 56], [128, 48]];
  A.add("moschops", {
    box: [0, 0, 236, 130], toe: 125,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "scap", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[40, 88], [48, 80], [58, 71]], 4, 3, 7.4, 0.3),
      spine: (k) => back(k, MOS_BACK, 9, 10, [4, 4.5, 5, 5.5, 6, 7, 8, 9.4, 10.4, 10], 0.3),
      // a deep barrel of a chest
      ribs: (k) => ribs(k, MOS_BACK, [70, 78, 86, 94, 102, 110, 118, 124], [26, 32, 37, 40, 42, 42, 39, 33], 3.1),
      scap: (k) => scap(k, [114, 46], [132, 46], [132, 72], 8.6),
      pelvis: (k) => pelvis(k, { x: 64, y: 74, s: 0.9, a: -22 }),
      legFar: (k) => leg(k, [70, 75], [84, 96], [80, 117], [92, 122], 9.6, true),
      legNear: (k) => leg(k, [64, 76], [77, 99], [72, 119], [84, 124], 10),
      // the front legs: elbows bowed out, so they look short and bent, with broad feet
      foreFar: (k) => leg(k, [138, 72], [148, 92], [140, 116], [152, 121], 9.6, true),
      foreNear: (k) => leg(k, [132, 74], [143, 95], [134, 118], [146, 123], 10),
      neck: (k) => chain(k, [[128, 48], [138, 50], [146, 55]], 3, 10, 9.4, 0.3),
      // the short head: a thick, flat-topped plate of a skull roof (only gently domed), and a deep, square-fronted
      // muzzle tipped down, with peg-like front teeth
      skull: (k) => put(149, 62, 16, 0.85, skullOf(
        (k2) => teeth(k2, 8, 0, 24, -0.6, 1.9, -1) + shape(k2, "M-1 0L26 -1C29 1 29.4 6.4 26 8.4L5 9.4C0 9.4 -2 4 -1 0Z") + shadeLine(k2, "M3 5Q14 6.6 25 4.6", 1.4),
        (k2) => teeth(k2, 8, -0.4, 26, -1, 2.4, 1) +
          shape(k2, "M-9 -7C-10.6 -14 -9.6 -20 -6 -23C2 -26 16 -26 25 -23.6C28.6 -22 30 -19 30 -15L30.6 -4C30.6 -1.6 28.6 -0.8 26 -0.8L2 0.4C-4 0 -8 -3 -9 -7Z") +
          // the roof: a thick plate of bone lying on top of the head, overhanging a little at the back
          shape(k2, "M-9.4 -19C-7 -28 4 -31.4 15 -31.4C22 -31.4 27.6 -28.6 29.6 -24.4C30.4 -22 29.6 -20 27.6 -19.6C20 -22 4 -22.6 -5 -17.6C-8 -16 -10 -16.6 -9.4 -19Z") +
          shadeLine(k2, "M-5 -19.4Q10 -24 27 -21.4", 1.8) + suture(k2, "M2 -27Q4 -24 3 -21M14 -30Q15 -26 14 -22.6") +
          shadeLine(k2, "M-2 -3Q12 -1.6 27 -2.6", 1.6) + suture(k2, "M17 -21Q19 -12 17 -5") +
          socket(k2, 8, -13.6, 4, 4.2) + hole(k2, -5, -10, 2, 3.2) + hole(k2, 27, -11.6, 1.7, 2.2), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["tail", "spine", "ribs", "scap", "pelvis"] },
      legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ======================= Eryops: a big early amphibian, low and sprawling, a wide flat head like a crocodile's =======================
  const ERY_BACK = [[64, 92], [100, 88], [134, 90]], ERY_TAIL = [[4, 108], [24, 106], [44, 100], [64, 92]];
  A.add("eryops", {
    box: [0, 20, 240, 110], toe: 125,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, ERY_TAIL, 12, 2.4, 7.6, 0.6) + chevrons(k, ERY_TAIL, 7, 2.4, 4.6, 0.2, 0.9, 1.4),
      spine: (k) => back(k, ERY_BACK, 8, 8.4, [5, 5.4, 5.6, 5.8, 5.8, 5.6, 5.4, 5, 4.6], 0.2, 2.2),
      // short, nearly straight ribs, as amphibians have
      ribs: (k) => [70, 78, 86, 94, 102, 110, 118, 126].map((x, i) => { const p = along(ERY_BACK, (x - 64) / 70), L = [9, 11, 12, 12, 12, 12, 11, 9][i];
        return tube(k, `M${f(p.x)} ${f(p.y + 2)}Q${f(p.x + 2)} ${f(p.y + L * 0.6)} ${f(p.x - 1)} ${f(p.y + L)}`, 2.6); }).join(""),
      pelvis: (k) => shape(k, "M60 92C62 86 74 85 78 90C77 96 72 99 67 99C61 98 59 96 60 92Z") + shadeLine(k, "M62.6 95Q68 97 75 93", 1.4),
      legFar: (k) => sprawl(k, [76, 94], [90, 102], [88, 120], 123, 10, 7.2, true),
      legNear: (k) => sprawl(k, [70, 96], [84, 105], [81, 122], 125, 11, 7.4),
      foreFar: (k) => sprawl(k, [134, 94], [122, 102], [125, 120], 123, 9, 6.8, true),
      foreNear: (k) => sprawl(k, [130, 96], [117, 105], [120, 122], 125, 10, 7),
      neck: (k) => chain(k, [[134, 90], [144, 92]], 2, 8, 7.6, 0.3),
      // a long, wide, flat head; its eyes on top, its bone pitted all over, small teeth and a few bigger fangs
      skull: (k) => put(146, 99, 2, 1, skullOf(
        (k2) => teeth(k2, 8, 0, 50, -1.4, 1.6, -1) + shape(k2, "M-1 0L52 -1.6C55 -0.6 55 2 52 3L6 6C1 6 -2 3 -1 0Z") + shadeLine(k2, "M3 3.6Q28 4 52 0.6", 1.3),
        (k2) => teeth(k2, 8, -0.2, 50, -1.4, 1.6, 1) + spike(k2, 14, -0.6, 92, 4.4, 2.4, ivory(k2), 0, false, 0.42) + spike(k2, 40, -1.2, 92, 4, 2.2, ivory(k2), 0, false, 0.42) +
          shape(k2, "M-6 -6C-6 -12 2 -15 12 -15L42 -11C50 -9.4 55 -6 56 -3.4C56.6 -1.6 55 -0.6 52 -0.6L2 0.4C-3 0 -6 -2.6 -6 -6Z") +
          shadeLine(k2, "M-2 -2.4Q26 -1.4 52 -2.4", 1.3) + suture(k2, "M2 -13Q6 -8 4 -3M30 -12Q31 -7 30 -2.6") +
          dots(k2, [[0, -10], [6, -7], [22, -9], [28, -6], [36, -8], [44, -6], [48, -4]], 0.9) +
          socket(k2, 14, -11, 3.4, 3) + hole(k2, 52, -4, 1.4, 1), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["spine", "ribs", "pelvis"] }, tail: { parts: ["tail"] },
      legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ======================= Mesosaurus: a slim swimmer, long thin jaws full of fine teeth, thick ribs, a long paddle of a tail =======================
  const MES_BACK = [[66, 68], [98, 64], [130, 66]], MES_TAIL = [[2, 78], [22, 77], [44, 73], [66, 68]];
  A.add("meso", {
    box: [-2, 34, 244, 72], pose: "swim",
    order: ["tailPrint", "hindFar", "foreFar", "tail", "spine", "ribs", "pelvis", "hindNear", "foreNear", "neck", "skull"],
    parts: {
      tailPrint: (k) => skin(k, "M66 64C46 60 22 64 2 70C-1 74 -1 81 2 84C22 88 46 86 66 76Z"),
      tail: (k) => K.spines(k, MES_TAIL, [3, 4, 5, 6, 6.4, 6.4, 6, 5.4, 4.6, 3.6], 1.4, 0.3) + chevrons(k, MES_TAIL, 9, 3.6, 7, 0.06, 0.9, 1.3) +
        chain(k, MES_TAIL, 16, 1.8, 5.4, 0),
      spine: (k) => chain(k, MES_BACK, 8, 5.8, 5.8, 0.5),
      // thick, heavy ribs, which helped it stay down in the water
      ribs: (k) => ribs(k, MES_BACK, [72, 79, 86, 93, 100, 107, 114, 121, 127], [9, 11, 12, 13, 13, 13, 12, 11, 9], 3.2),
      pelvis: (k) => shape(k, "M62 68C64 64 74 63 77 67C76 71 72 73 68 73C63 72 61 71 62 68Z"),
      // the back feet big and webbed for paddling, the front ones small
      hindFar: (k) => bone(k, 72, 70, 64, 80, 3.8, k.far) + bone(k, 64, 80, 54, 84, 3.2, k.far) + digits(k, 54, 84, [[-9, -3], [-10, 0], [-9.4, 3], [-7.6, 5.4]], 1.4, k.far),
      hindNear: (k) => skin(k, "M52 85L42 83L40 87L42 91L46 93L52 89Z") + bone(k, 70, 71, 62, 82, 4) + bone(k, 62, 82, 52, 87, 3.4) + digits(k, 52, 87, [[-10, -3.6], [-11, 0], [-10, 3.6], [-8, 6]], 1.5),
      foreFar: (k) => bone(k, 128, 70, 124, 78, 3, k.far) + bone(k, 124, 78, 118, 81, 2.6, k.far) + digits(k, 118, 81, [[-5, -1], [-5.6, 1.4], [-4.6, 3.6]], 1.1, k.far),
      foreNear: (k) => bone(k, 125, 71, 121, 80, 3.2) + bone(k, 121, 80, 114, 84, 2.8) + digits(k, 114, 84, [[-6, -1], [-6.4, 1.6], [-5.4, 4]], 1.2),
      neck: (k) => chain(k, [[130, 66], [142, 65], [154, 66]], 4, 5.6, 5, 0.4),
      skull: (k) => put(156, 70, 0, 1, skullOf(
        (k2) => Array.from({ length: 18 }, (_, i) => { const t = (i + 0.5) / 18, x = 6 + (66 - 6) * t, y = 0 + (-1.4 - 0) * t; return tube(k2, `M${f(x)} ${f(y)}l0.5 -2.6`, 1.1, ivory(k2)); }).join("") + shape(k2, "M-1 0L70 -1.6C73 -1 73 0.8 70.6 1.6L4 4.6C0 4.6 -2 2.4 -1 0Z") + shadeLine(k2, "M3 2.6Q36 1.8 69 0", 1.1),
        (k2) => Array.from({ length: 18 }, (_, i) => { const t = (i + 0.5) / 18, x = 6 + (68 - 6) * t, y = 0 + (-1.6 - 0) * t; return tube(k2, `M${f(x)} ${f(y)}l0.5 2.8`, 1.1, ivory(k2)); }).join("") +
          shape(k2, "M-5 -5C-6 -10 -2 -13 4 -13.4C10 -13.6 15 -11 19 -8L70 -3C73.4 -2.4 73.4 -0.4 70.6 -0.2L2 0.6C-2 0.2 -4.4 -2 -5 -5Z") +
          shadeLine(k2, "M-1 -2Q30 -1.2 68 -1.8", 1.1) + suture(k2, "M-1 -11Q2 -13 6 -13M9 -12.6Q11 -8 9 -3") + socket(k2, 4, -7.6, 3, 3.2) + hole(k2, 24, -5, 2, 1, -4), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["hindFar", "foreFar", "spine", "ribs", "pelvis", "hindNear", "foreNear"] }, tail: { parts: ["tailPrint", "tail"] } },
  });
})();
