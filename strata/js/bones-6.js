/* Strata skeletons, group 6 (see bones.js for the kit and the def format): fifteen more from the other eras.
 * Ice Age: American mastodon, cave bear, cave lion, giant beaver, Toxodon. Jurassic: Camarasaurus, Dilophosaurus,
 * Ceratosaurus, Megalosaurus, Rhamphorhynchus, Liopleurodon. Triassic: Herrerasaurus. Permian: Edaphosaurus,
 * Lystrosaurus, Gorgonops. It borrows the earlier groups' helpers (K.g1 ... K.g5). */
(() => {
  "use strict";
  const A = window.STRATA_ART, K = A.kit, D = A.DEFS;
  const { f, tube, bone, chain, neckRibs, ribs, leg, shape, hole, socket, suture, shadeLine, teeth, skullOf, digits, along, LW } = K;
  const { gastralia } = K.g1;
  const { spike, scute } = K.g2;
  const { chevrons, skin, sail, paddle } = K.g3;
  const { ivory, taper, back, scap, pelvis, hind, fore, pillar, crest } = K.g4;
  const { put, knob, dots, thero, arm } = K.g5;
  const fen = (k, d) => `<path d="${d}" fill="${k.hole}"/>`;
  const reuse = (id, name) => (k) => D[id].parts[name](k);
  const MAMMAL = (extra) => Object.assign({ skull: { parts: ["neck", "skull"] }, body: { parts: ["tail", "spine", "ribs", "scap", "pelvis"] },
    legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } }, extra || {});
  const MAMMAL_ORDER = ["legFar", "foreFar", "tail", "spine", "ribs", "scap", "pelvis", "legNear", "foreNear", "neck", "skull"];

  // ======================= American mastodon: lower and longer than a mammoth, a flat back, straighter tusks =======================
  const MAS_SPINE = [[56, 58], [90, 49], [124, 44], [150, 44]];
  const MASTO_SKULL = skullOf(
    (k) => shape(k, "M-1 -2L3 -13L9 -2Z") + shape(k, "M-1 -1L30 0C33 3 32 9 28 12C22 16 10 15 4 10C0 7 -2 3 -1 -1Z") +
      // the cheek teeth's rounded cones, the mastodon's mark
      [6, 11, 16, 21].map((x) => `<path d="M${x} 0.4Q${x + 1.2} -3.4 ${x + 2.4} 0.4Q${x + 3.6} -3.4 ${x + 4.8} 0.4Z" fill="${k.ghost ? k.bone : "#fffaf0"}" stroke="${k.O}" stroke-width="1.1" stroke-linejoin="round"/>`).join("") +
      shadeLine(k, "M3 8Q14 13 27 9", 2.2) + suture(k, "M8 12.6Q18 13.4 25 11"),
    (k) => shape(k, "M-7 -4C-11 -14 -9 -28 -1 -35C7 -41 19 -40 27 -34C33 -29 37 -22 40 -14C43 -8 45 -2 43 2C41 6 36 6 33 3L28 -2C20 -2 10 -1 4 -1C0 -1 -5 -1 -7 -4Z") +
      crest(k, "M-7 -20Q-5 -32 4 -37") + shadeLine(k, "M-3 -4Q10 -2 26 -4", 2.4) + shadeLine(k, "M30 -22Q38 -12 40 -2", 2.6) +
      suture(k, "M2 -35Q8 -30 7 -22M-6 -14Q0 -11 7 -13M24 -32Q28 -24 30 -16") +
      `<path d="M24 -30Q31 -28 34 -20" fill="none" stroke="${k.O}" stroke-width="1.2" stroke-linecap="round"/>` + hole(k, 29, -24, 3.6, 2, 56) +
      socket(k, 15, -14, 3.6, 4.4) + hole(k, 4, -8, 2, 1.3, 10) + hole(k, 39, 0, 2.6, 2, 20), 0, 0);
  A.add("mastodon", {
    box: [0, 0, 250, 130], toe: 125, order: ["legFar", "foreFar", "tuskFar", "tail", "ribs", "spine", "scap", "pelvis", "legNear", "foreNear", "neck", "skull", "tusk"],
    parts: {
      tail: (k) => chain(k, [[38, 90], [44, 76], [50, 66], [56, 58]], 8, 3, 6.4, 0.5),
      spine: (k) => back(k, MAS_SPINE, 8.6, 10.4, [4, 4.5, 5, 5, 5.5, 6, 6.5, 7.5, 9, 11, 12, 11], 0.34, 2.8),
      ribs: (k) => ribs(k, MAS_SPINE.map(([x, y]) => [x, y + 2]), [78, 86, 94, 102, 110, 118, 126, 134, 142], [28, 34, 38, 40, 41, 40, 38, 34, 28], 3.4) + tube(k, "M90 88Q114 94 140 82", 3),
      scap: (k) => scap(k, [126, 48], [150, 44], [146, 74], 12),
      pelvis: (k) => pelvis(k, { x: 62, y: 68, s: 0.95, a: -22 }),
      legFar: (k) => pillar(k, [72, 68], [74, 97], [72, 117], 12, 124, k.far),
      legNear: (k) => pillar(k, [62, 68], [64, 98], [62, 118], 12.5, 125, k.bone),
      foreFar: (k) => pillar(k, [156, 72], [154, 98], [156, 117], 12, 124, k.far),
      foreNear: (k) => pillar(k, [148, 72], [145, 98], [147, 118], 12.5, 125, k.bone) + tube(k, "M145 98L141 93", 6),
      neck: (k) => chain(k, [[150, 46], [158, 52], [165, 58]], 3, 11, 10.5, 0.4),
      skull: (k) => put(167, 70, 0, 1, MASTO_SKULL(k)),
      // the tusks: long, only gently curved, pointing forward and up
      tuskFar: (k) => taper(k, [[200, 64], [214, 74], [230, 72], [242, 60]], 7, 3, k.far),
      tusk: (k) => taper(k, [[205, 66], [220, 80], [238, 78], [250, 62]], 8.2, 3.2, k.bone, -1) +
        `<path d="M206 70.6Q210 72 213 70.4" fill="none" stroke="${k.bone2}" stroke-width="1.2" stroke-linecap="round"/>`,
    },
    pieces: MAMMAL({ tusks: { parts: ["tuskFar", "tusk"] } }),
  });

  // ======================= Cave bear: heavy and short-legged, the steep domed forehead =======================
  const CB_SPINE = [[60, 60], [92, 49], [122, 41], [148, 43]];
  const CAVEBEAR_SKULL = skullOf(
    (k) => shape(k, "M-1 0L3 -11L9 0Z") + teeth(k, 10, 0, 34, -0.6, 2, -1) + taper(k, [[34, 0], [35, -2.4], [35, -4.4], [34.4, -6.4]], 3.4, 2.4, ivory(k)) +
      shape(k, "M-1 0L38 -1C41 1.6 40 6 36 8L12 10C4 10 -1 7 -1 0Z") + shadeLine(k, "M3 7Q16 9.4 34 6", 1.8) + hole(k, 26, 4, 1.8, 1.1),
    (k) => teeth(k, 10, -1, 34, -1.4, 2.1, 1) + taper(k, [[36, -3], [37, 1.4], [37, 4.6], [36, 7.4]], 4, 2.8, ivory(k)) +
      shape(k, "M-6 -5C-8 -12 -5 -20 2 -24C8 -28 14 -30 18 -28C22 -26 24 -22 28 -18C32 -14 38 -12 42 -10C45 -8 45 -4 43 -2L30 -1C20 0 10 0 2 -1C-2 -2 -5 -3 -6 -5Z") +
      // the high domed forehead dropping steeply to the long muzzle: the cave bear's mark
      crest(k, "M-3 -19Q4 -29 15 -29.4") + shadeLine(k, "M19 -26Q24 -20 30 -16", 2) +
      hole(k, 9, -11, 9, 4.4, 4) + socket(k, 20, -15, 3, 3.4) + shadeLine(k, "M0 -3.6Q12 -1.6 26 -2.4", 2.2) +
      suture(k, "M24 -21Q26 -15 25 -9M-5 -9Q-3 -6 0 -5M32 -13Q33 -8 32 -4") + hole(k, 42.4, -6, 1.6, 2.2), 0, 0);
  A.add("cavebear", {
    box: [0, 0, 240, 130], toe: 125, order: MAMMAL_ORDER,
    parts: {
      tail: (k) => chain(k, [[50, 68], [56, 64], [60, 61]], 3, 3.4, 5.6, 0.4),
      spine: (k) => back(k, CB_SPINE, 9, 10.4, [5, 5.5, 6, 6, 6, 6.5, 8, 10, 12, 13, 11], 0.32),
      ribs: (k) => ribs(k, CB_SPINE, [90, 98, 106, 114, 122, 130, 138], [30, 37, 41, 43, 42, 38, 31], 3.4),
      scap: (k) => scap(k, [130, 40], [152, 40], [150, 64], 9.4),
      pelvis: (k) => pelvis(k, { x: 68, y: 68, s: 0.96, a: -22 }),
      legFar: (k) => hind(k, [75, 68], [86, 92], [80, 113], [93, 121], [[5, 4], [7, 4], [8, 3]], 11.4, true),
      legNear: (k) => hind(k, [68, 68], [79, 93], [72, 114], [85, 121], [[5, 4], [7, 4], [8, 3]], 11.4),
      foreFar: (k) => fore(k, [157, 64], [151, 90], [158, 114], [167, 121], [[5, 4], [7, 4], [8, 3]], 11.4, true),
      foreNear: (k) => fore(k, [151, 64], [145, 91], [151, 115], [160, 121], [[5, 4], [7, 4], [8, 3]], 11.4),
      neck: (k) => chain(k, [[148, 43], [157, 47], [165, 52]], 3, 11.4, 10.8, 0.4),
      skull: (k) => put(170, 58, 4, 1, CAVEBEAR_SKULL(k)),
    },
    pieces: MAMMAL(),
  });

  // ======================= Cave lion: a big cat on long legs, a rounded skull and a long tail =======================
  const LION_SPINE = [[62, 54], [90, 48], [118, 46], [146, 50]];
  const LION_SKULL = skullOf(
    (k) => shape(k, "M-2 0L2 -9L7 0Z") + teeth(k, 10, 0.4, 24, 0.4, 1.8, -1) + teeth(k, 26, 0.2, 29, 0, 1.2, -1) +
      shape(k, "M-1 0L30 0C32 3 31 8 27 10L12 10.6C4 10 -2 6 -1 0Z") + shadeLine(k, "M3 6.6Q14 9.6 27 8", 1.8) + hole(k, 22, 5, 1.8, 1.1),
    (k) => teeth(k, 10, -0.6, 21, -0.6, 1.8, 1) + teeth(k, 27, -1.4, 32, -2.2, 1.4, 1) +
      taper(k, [[24, -3], [25, 3], [25, 7], [23.6, 11]], 4.6, 3, ivory(k), -1) +
      shape(k, "M-8 -7C-9 -14 -6 -20 0 -23C7 -27 16 -27 22 -24C27 -21 30 -16 32 -11C33.6 -7 33 -3 31 -1L20 0C12 0 6 -1 2 -2C-3 -3 -7 -4 -8 -7Z") +
      hole(k, 10, -12, 10, 5, 6) + socket(k, 18, -13, 3.4, 3.8) + shadeLine(k, "M-1 -4Q10 -2 22 -2.6", 2.2) +
      crest(k, "M-6 -18Q4 -27 16 -26.4") + suture(k, "M23 -23Q27 -18 26 -11M-7 -11Q-5 -8 -2 -7") + hole(k, 31, -7, 1.6, 1.4), 0, 0);
  A.add("cavelion", {
    box: [0, 0, 240, 130], toe: 125, order: MAMMAL_ORDER,
    parts: {
      tail: (k) => chain(k, [[10, 104], [16, 88], [28, 74], [44, 63], [62, 55]], 15, 2.4, 6.2, 0.4),
      spine: (k) => back(k, LION_SPINE, 8, 9, [5, 5.5, 6, 6, 5.5, 6, 7.5, 10, 12, 11], 0.3),
      ribs: (k) => ribs(k, LION_SPINE, [98, 106, 114, 122, 130, 138], [24, 30, 33, 33, 30, 25], 3),
      scap: (k) => scap(k, [136, 48], [152, 46], [151, 68], 7.6),
      pelvis: (k) => pelvis(k, { x: 70, y: 60, s: 0.84, a: -14 }),
      legFar: (k) => hind(k, [76, 60], [90, 84], [76, 104], [81, 120], [[6, 5], [9, 5], [11, 4]], 8.6, true),
      legNear: (k) => hind(k, [70, 60], [84, 85], [70, 105], [75, 120], [[6, 5], [9, 5], [11, 4]], 8.6),
      foreFar: (k) => fore(k, [157, 68], [152, 90], [157, 112], [160, 120], [[5, 5], [8, 5], [10, 4]], 9, true),
      foreNear: (k) => fore(k, [151, 68], [146, 91], [151, 113], [154, 120], [[5, 5], [8, 5], [10, 4]], 9),
      neck: (k) => chain(k, [[146, 50], [158, 45], [169, 42]], 4, 9, 8, 0.4),
      skull: (k) => put(177, 50, 0, 1, LION_SKULL(k)),
    },
    pieces: MAMMAL(),
  });

  // ======================= Giant beaver: a hunched rodent as big as a bear, with huge curved orange front teeth =======================
  const BEAV_SPINE = [[56, 68], [84, 52], [116, 47], [148, 58]];
  const amber = (k) => (k.ghost ? k.bone : "#eab56e");
  const BEAVER_SKULL = skullOf(
    (k) => shape(k, "M-2 0L2 -10L8 0Z") + teeth(k, 6, 0.6, 20, 1, 1.8, -1) +
      taper(k, [[30, 6], [38, 6.4], [44, 2], [46, -4]], 6, 4, amber(k)) +
      shape(k, "M-2 0L32 1C36 3 36 8 32 10L10 12C2 12 -2 6 -2 0Z") + shadeLine(k, "M2 7Q14 10.6 30 8", 1.8) + hole(k, 24, 5, 1.8, 1.1),
    (k) => teeth(k, 6, -0.2, 20, 0, 1.8, 1) +
      taper(k, [[36, -8], [44, -5], [46, 2], [43, 8]], 7, 4.4, amber(k), -1) +
      shape(k, "M-8 -6C-9 -14 -4 -20 4 -22C12 -24 22 -23 30 -20C36 -18 40 -14 42 -10C43 -7 42 -4 39 -3L30 0C20 1 10 0 2 -1C-4 -2 -7 -3 -8 -6Z") +
      hole(k, 9, -9, 8, 4.4, 4) + socket(k, 18, -14, 3, 3.2) + shadeLine(k, "M-2 -3.6Q10 -1.6 26 -2.4", 2.2) +
      crest(k, "M-6 -15Q2 -22 14 -22.4") + suture(k, "M26 -21Q28 -15 27 -9M-6 -9Q-4 -6 -1 -5") + hole(k, 40, -10, 1.6, 2), 0, 0);
  A.add("castoroides", {
    box: [0, 0, 240, 130], toe: 125, order: MAMMAL_ORDER,
    parts: {
      // a thick tail resting on the ground
      tail: (k) => chain(k, [[36, 118], [42, 110], [48, 96], [56, 74]], 6, 10, 8.4, 0.2),
      spine: (k) => back(k, BEAV_SPINE, 8.6, 9.6, [4, 4.5, 5, 5.5, 5.5, 5.5, 6, 7, 8, 8.6, 8, 7], 0.3),
      ribs: (k) => ribs(k, BEAV_SPINE, [90, 98, 106, 114, 122, 130, 138], [30, 36, 40, 40, 38, 32, 25], 3.2),
      scap: (k) => scap(k, [132, 52], [150, 57], [148, 78], 7.6),
      pelvis: (k) => pelvis(k, { x: 64, y: 72, s: 0.92, a: -32 }),
      // short crouched legs, the hind feet big and flat for swimming
      legFar: (k) => hind(k, [70, 72], [88, 92], [74, 108], [86, 121], [[6, 3], [9, 3], [11, 2]], 9.6, true),
      legNear: (k) => hind(k, [64, 72], [82, 93], [68, 109], [80, 121], [[6, 3], [9, 3], [11, 2]], 9.6),
      foreFar: (k) => fore(k, [156, 78], [151, 97], [157, 113], [163, 121], [[4, 4], [6, 4], [7, 3]], 8, true),
      foreNear: (k) => fore(k, [150, 78], [144, 98], [150, 114], [156, 121], [[4, 4], [6, 4], [7, 3]], 8),
      neck: (k) => chain(k, [[148, 58], [156, 63], [163, 68]], 3, 9.6, 9.2, 0.3),
      skull: (k) => put(165, 76, 6, 1.05, BEAVER_SKULL(k)),
    },
    pieces: MAMMAL(),
  });

  // ======================= Toxodon: a rhino-sized barrel of a body, a big deep head, curved front teeth =======================
  const TOX_SPINE = [[58, 58], [90, 48], [122, 44], [148, 50]];
  const TOXO_SKULL = skullOf(
    (k) => shape(k, "M-1 2L3 -8L8 2Z") + teeth(k, 12, 2.6, 32, 3.6, 2, -1) +
      taper(k, [[40, 9], [47, 8.6], [52, 6.6], [55, 3.6]], 3.8, 2.6, ivory(k)) +
      shape(k, "M-1 2L42 4C46 6 46 10 42 12L14 14C4 14 -2 9 -1 2Z") + shadeLine(k, "M3 9Q18 13 40 10", 2) + hole(k, 30, 8, 2, 1.2),
    (k) => teeth(k, 10, 2.6, 30, 3.4, 2.1, 1) + taper(k, [[42, 1], [46, 5], [46.6, 9], [44.6, 12.6]], 4.6, 3, ivory(k), -1) +
      shape(k, "M-6 -4C-8 -12 -4 -20 4 -22C14 -24 26 -21 34 -17C40 -14 44 -9 46 -3C47 0 45 3 42 3L30 4C20 4 10 3 2 2C-3 1 -5 -1 -6 -4Z") +
      // the nose opening high on the front of the snout, the cheek arch, the heavy brow
      hole(k, 40, -9, 3.6, 2.6, 34) + hole(k, 6, -6, 6.4, 3, 4) + socket(k, 13, -12, 3.4, 3.8) +
      crest(k, "M-4 -15Q4 -23 16 -23") + shadeLine(k, "M0 0Q14 2 30 1.4", 2.2) + suture(k, "M22 -21Q25 -14 24 -6M32 -17Q34 -10 33 -4") + hole(k, 21, -1, 1.8, 1.1), 0, 0);
  A.add("toxodon", {
    box: [0, 0, 240, 130], toe: 125, order: MAMMAL_ORDER,
    parts: {
      tail: (k) => chain(k, [[42, 86], [48, 74], [58, 59]], 6, 3, 6.6, 0.5),
      spine: (k) => back(k, TOX_SPINE, 8.6, 10, [4.5, 5, 5, 5, 5.5, 6, 7, 9, 12, 14, 15, 13], 0.36),
      ribs: (k) => ribs(k, TOX_SPINE, [78, 86, 94, 102, 110, 118, 126, 134], [30, 36, 40, 43, 44, 43, 39, 33], 3.2),
      scap: (k) => scap(k, [128, 46], [150, 47], [150, 76], 8.6),
      pelvis: (k) => pelvis(k, { x: 64, y: 68, s: 1, a: -22 }),
      legFar: (k) => hind(k, [72, 68], [83, 93], [77, 110], [80, 120], [[5, 5], [8, 5], [10, 4]], 10.8, true),
      legNear: (k) => hind(k, [64, 68], [75, 94], [69, 111], [72, 120], [[5, 5], [8, 5], [10, 4]], 10.8),
      foreFar: (k) => fore(k, [157, 76], [152, 96], [156, 113], [158, 120], [[4, 5], [7, 5], [9, 4]], 10.6, true),
      foreNear: (k) => fore(k, [150, 76], [145, 97], [149, 114], [151, 120], [[4, 5], [7, 5], [9, 4]], 10.6),
      neck: (k) => chain(k, [[148, 51], [157, 56], [165, 61]], 3, 10.6, 10, 0.5),
      skull: (k) => put(167, 64, 10, 1, TOXO_SKULL(k)),
    },
    pieces: MAMMAL(),
  });

  // ======================= Camarasaurus: a shorter neck held up high, a short boxy head, long front legs =======================
  const CAM_TAIL = [[4, 104], [30, 96], [58, 84], [86, 70], [108, 60]], CAM_BACK = [[108, 60], [136, 52], [164, 50]];
  const CAM_NECK = [[164, 50], [176, 38], [187, 26], [196, 14], [204, 4], [210, -4]];
  A.add("camara", {
    box: [0, -24, 250, 154], toe: 125,
    order: ["legFar", "foreFar", "tail", "chevron", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, CAM_TAIL, 15, 1.8, 10.4, 0.5),
      chevron: (k) => chevrons(k, CAM_TAIL, 8, 4, 8, 0.36, 0.9, 2),
      spine: (k) => chain(k, CAM_BACK, 7, 11, 10.4, 1.4),
      ribs: (k) => ribs(k, CAM_BACK, [116, 124, 132, 140, 148, 156, 162], [28, 35, 39, 40, 38, 33, 26], 3.4),
      pelvis: (k) => shape(k, "M94 58C98 48 116 46 126 53C125 63 118 69 110 69C101 68 94 64 94 58Z") + shadeLine(k, "M98 62Q110 67 122 61", 2.2) + suture(k, "M109 50Q112 58 109 66"),
      legFar: (k) => leg(k, [118, 64], [122, 93], [118, 116], [130, 122], 11, true),
      legNear: (k) => leg(k, [110, 64], [114, 94], [109, 117], [121, 123], 11),
      foreFar: (k) => leg(k, [166, 58], [170, 89], [168, 116], [178, 122], 10.2, true),
      foreNear: (k) => leg(k, [158, 60], [161, 91], [158, 117], [168, 123], 10.2),
      neck: (k) => neckRibs(k, CAM_NECK, 10, 11, 7) + chain(k, CAM_NECK, 10, 11, 7, 0.6),
      // the short, deep, boxy head: the big nose openings high on top of the snout, the spoon-shaped teeth
      skull: (k) => put(210, -2, 24, 0.82, skullOf(
        (k2) => teeth(k2, 8, 0.4, 28, 0.2, 2.6, -1) + shape(k2, "M-1 0L30 0C32.6 2 31 5 27 6L4 7C0 7 -2 4 -1 0Z") + shadeLine(k2, "M3 4.4Q14 5.4 27 3.6", 1.4),
        (k2) => teeth(k2, 8, 0.6, 30, -0.6, 2.8, 1) +
          shape(k2, "M-6 -8C-6 -16 0 -21 7 -23C11 -28 18 -30 22 -27C26 -24 28 -19 30 -14L32 -8C34 -4 33 -1 30 0L2 1C-3 0 -6 -3 -6 -8Z") +
          shadeLine(k2, "M-2 -3Q12 -1 30 -3", 1.8) + suture(k2, "M-2 -14Q2 -19 8 -20M14 -18Q16 -11 14 -4") +
          socket(k2, 5, -13, 3, 3.4) + hole(k2, 19, -20, 4.4, 3.4, 20) + hole(k2, 12, -9, 2.4, 1.8) + hole(k2, 27, -9, 1.6, 1.2), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["skull"] }, neck: { parts: ["neck"] }, body: { parts: ["spine", "ribs", "pelvis"] },
      tail: { parts: ["tail", "chevron"] }, legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ======================= Dilophosaurus: slim, a kinked snout and two thin rounded crests on top of the head =======================
  const DILO_SKULL = skullOf(
    (k) => teeth(k, 6, 0, 46, -6, 1.8, -1) + shape(k, "M-1 0L49 -6.6C52.6 -6 52.6 -3.6 50 -2.6C38 1.4 18 4.4 5 4.6C0 4.6 -2 2.6 -1 0Z") +
      shadeLine(k, "M3 3Q24 1.6 48 -4", 1.4),
    (k) => teeth(k, 4, 0, 34, -6.4, 2.2, 1) + teeth(k, 41, -7.4, 51, -8, 2.2, 1) +
      // the two thin crests running along the top of the snout, the far one just showing behind
      shape(k, "M5 -20C11 -29 32 -32 46 -16C42 -15.6 40 -16 38 -17C30 -24 18 -24 9 -19Z", k.bone2) +
      shape(k, "M9 -18C15 -27 36 -29 50 -13C46 -12.4 44 -12.8 42 -14C34 -21 22 -21.4 13 -17Z") + shadeLine(k, "M17 -21Q28 -26 40 -19", 1.4) +
      shape(k, "M-6 -10C-5 -17 1 -21 9 -21L24 -19C36 -17.6 46 -15 52 -12C53 -10 52 -8 49 -7.4L41 -7L38 -9.4L35 -6.6L2 0.2C-3 -1 -6.6 -5 -6 -10Z") +
      shadeLine(k, "M-2 -4Q12 -2.4 30 -5", 1.8) + suture(k, "M-1 -16Q3 -19.6 9 -20M14 -19Q16 -12 13 -6") +
      socket(k, 3, -13, 3, 3.8) + fen(k, "M15 -12C16.6 -16 24 -16.6 29 -15C30 -12 27.4 -9.6 23 -9.4C18 -9.4 14.6 -10 15 -12Z") +
      hole(k, 47, -11, 1.8, 1.2, -6) + hole(k, -3, -7, 1.4, 2.2), 0, 0);
  A.add("dilopho", thero({
    box: [0, -4, 244, 134],
    tail: [[[2, 88], [40, 81], [76, 74], [104, 68]], 15, 2.4, 8.2, 0.9],
    back: [[[104, 68], [128, 65], [150, 66]], 6, 8.8, 8.2, 1.1],
    ribs: [[112, 119, 126, 133, 140, 146], [17, 22, 24, 23, 19, 14], 2.6],
    gast: [118, 142, 86, 82, 5], hip: [106, 72, 0.9],
    legFar: [[112, 73], [127, 95], [118, 113], [122, 123], [134, 125], 8],
    legNear: [[105, 73], [119, 96], [107, 114], [110, 124], [122, 125], 8],
    armFar: (k) => arm(k, [150, 73], [154, 85], [163, 90], [[6, 1], [5.6, 4], [3.6, 6]], 2.8, k.far, 1.2),
    arm: (k) => arm(k, [146, 74], [150, 88], [160, 94], [[7, 1.4], [6.6, 4.6], [4.4, 6.6]], 3.2, null, 1.4),
    neck: [[[150, 66], [160, 60], [167, 52], [175, 46], [183, 44]], 5, 8, 6.4, 0.7],
    skull: (k) => put(185, 50, 4, 1, DILO_SKULL(k)),
  }));

  // ======================= Ceratosaurus: a blade of a horn on its nose, big teeth, a row of bony bumps down its back =======================
  const CERATO_SKULL = skullOf(
    (k) => teeth(k, 7, 0, 42, -1.6, 2.6, -1) + shape(k, "M-1 0L42 -1.6C49 -0.8 51 2 48 5.4C38 10.4 18 11.4 6 10C0 9 -2.4 4 -1 0Z") +
      shadeLine(k, "M4 6.6Q22 9 44 3.6", 2) + hole(k, 24, 4.6, 5, 1.5),
    (k) => teeth(k, 5, 0.6, 50, -4.6, 4, 1) +
      shape(k, "M-8 -13C-7 -25 3 -31 15 -30.4C28 -29.8 42 -25 50 -18C54 -14.6 55 -10 53.4 -6C48 -3 38 -1.6 26 -1L2 0.6C-5 -1.6 -9 -6.4 -8 -13Z") +
      // the nose horn: a tall, narrow blade; and the little horn over each eye
      shape(k, "M32 -26C33 -34 35.6 -42 39.6 -45.4C42.4 -46 43.6 -42.6 43 -37C42.4 -32 41.4 -27 40 -23.4Z") + shadeLine(k, "M36 -28Q38 -37 40.6 -41.6", 1.3) +
      shape(k, "M4 -29C5 -34.6 9 -37 12.6 -35.6C14 -33 12.6 -30 10 -28.6Z") +
      shadeLine(k, "M-2 -4.4Q14 -2 30 -2.6L52 -7.6") + suture(k, "M-2 -21Q3 -27 10 -28M16 -27Q18 -19 15 -10M44 -21Q42 -15 45 -10") +
      socket(k, 3, -17, 3.8, 5.6) + fen(k, "M15 -16C17 -21 26 -23 32 -20C33.6 -15.6 30 -11 24 -10.6C18 -10.4 14 -12.6 15 -16Z") +
      hole(k, 50, -13, 1.8, 1.3, -10) + hole(k, -4, -8, 1.8, 3), 0, 0);
  // a row of small bony bumps along the backbone, from the neck down the tail
  const CER_BUMPS = [[58, 58.6], [70, 55], [82, 51.4], [94, 47.4], [106, 44.4], [118, 42.4], [130, 41.4], [142, 42], [154, 43], [164, 40], [172, 35]];
  A.add("cerato", thero({
    box: [0, 0, 244, 130],
    tail: [[[3, 90], [40, 80], [76, 68], [104, 60]], 13, 3, 10, 1.4],
    back: [[[104, 60], [130, 55], [154, 57]], 6, 10.4, 9.8, 1.2],
    ribs: [[113, 121, 129, 137, 145, 151], [22, 29, 32, 31, 26, 18], 3.2],
    gast: [120, 148, 88, 81, 6], hip: [110, 66, 1],
    legFar: [[116, 67], [128, 92], [124, 111], [128, 123], [140, 125], 10],
    legNear: [[108, 67], [117, 95], [106, 112], [107, 123], [119, 125], 10],
    armFar: (k) => arm(k, [156, 70], [159, 80], [166, 83], [[4.4, 0], [4.4, 2.4], [3.4, 4.2]], 3.4, k.far, 1.2),
    arm: (k) => arm(k, [151, 71], [154, 82], [162, 86], [[5, 0], [5, 2.8], [4, 4.8], [2.4, 6]], 3.8, null, 1.3),
    neck: [[[154, 57], [164, 50], [174, 45], [183, 43]], 4, 10, 8.6, 0.9],
    skull: (k) => put(184, 50, 6, 0.9, CERATO_SKULL(k)),
    extra: { bumps: (k) => CER_BUMPS.map(([x, y], i) => scute(k, x, y, 3.4 - (i < 2 ? 0.8 : 0), 2.2, -18 + i * 2.4)).join("") },
    order: ["legFar", "armFar", "tail", "spine", "ribs", "belly", "arm", "pelvis", "legNear", "neck", "bumps", "skull"],
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["armFar", "spine", "ribs", "belly", "arm", "bumps"] },
      tail: { parts: ["tail"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
  }));

  // ======================= Megalosaurus: a big, heavy meat-eater with a long head and strong three-fingered hands =======================
  const MEGALO_SKULL = skullOf(
    (k) => teeth(k, 7, 0, 48, -2, 3, -1) + shape(k, "M-1 0L45 -2C52 -1 54 2 51 5C40 10 18 11 6 9.6C0 8.6 -2 4 -1 0Z") +
      shadeLine(k, "M4 6.4Q24 8.6 47 3.4", 2) + hole(k, 28, 4.4, 5, 1.5),
    (k) => teeth(k, 5, 0.4, 56, -4, 3.2, 1) +
      shape(k, "M-7 -11C-6 -21 2 -26 12 -26C26 -26 42 -22 52 -16C57 -13 58.6 -9 57 -6C52 -3 42 -1.6 30 -1L2 0.4C-4 -1.4 -8 -5 -7 -11Z") +
      // the low ridge running along the top of the snout
      shape(k, "M14 -25.4C22 -27.4 34 -26 44 -21.6L42 -19.4C33 -23 22 -24 14 -23Z", k.bone2) +
      shadeLine(k, "M-2 -4Q14 -2 30 -2.6L55 -7") + suture(k, "M-2 -18Q3 -23 10 -24M15 -23Q17 -15 14 -8M42 -19Q41 -13 43 -9") +
      socket(k, 3, -15, 3.6, 5) + fen(k, "M15 -14C17 -19 27 -20 33 -17C34 -13 31 -9.6 25 -9.4C18 -9.4 14 -11 15 -14Z") +
      hole(k, 41, -12, 3, 1.8, -6) + hole(k, 54, -10, 1.8, 1.3, -10) + hole(k, -3.4, -7, 1.8, 3), 0, 0);
  A.add("megalo", thero({
    box: [0, 0, 248, 130],
    tail: [[[2, 58], [40, 60], [76, 58], [104, 60]], 13, 3.2, 10.2, 1],
    back: [[[104, 60], [130, 55], [154, 57]], 6, 11, 10.2, 1.2],
    ribs: [[113, 121, 129, 137, 145, 151], [23, 30, 33, 32, 27, 19], 3.3],
    gast: [120, 148, 89, 82, 6], hip: [110, 66, 1.04],
    legFar: [[116, 67], [128, 92], [124, 111], [128, 123], [140, 125], 10.4],
    legNear: [[108, 67], [117, 95], [106, 112], [107, 123], [119, 125], 10.4],
    armFar: (k) => arm(k, [156, 70], [160, 84], [170, 90], [[7, 1], [6.4, 4.4], [4.2, 6.4]], 4, k.far, 1.6),
    arm: (k) => arm(k, [151, 71], [156, 87], [167, 94], [[9, 1.4], [8.4, 5.4], [5.4, 8]], 4.6, null, 1.9),
    neck: [[[154, 57], [165, 57], [176, 59], [185, 62]], 4, 10.4, 9, 0.9],
    skull: (k) => put(188, 71, 8, 0.96, MEGALO_SKULL(k)),
  }));

  // ======================= Herrerasaurus: an early hunter, a long low head with a bendy jaw, big grasping hands =======================
  const HERRERA_SKULL = skullOf(
    (k) => teeth(k, 6, 0, 42, -4.6, 2.2, -1) + shape(k, "M-1 0L41 -4.6C46 -4 47 -1.6 44.6 -0.4C34 3.4 16 5.4 5 5C0 4.6 -2 2.4 -1 0Z") +
      shadeLine(k, "M3 3.6Q22 3.6 43 -1.6", 1.4) + suture(k, "M22 -1.6Q23.4 1 22.4 3.6"),
    (k) => teeth(k, 4, 0, 46, -5, 2.5, 1) +
      shape(k, "M-6 -9C-5 -17 1 -20 9 -20C22 -20 36 -16 46 -11C49.6 -9 49.6 -6 47 -5L28 -2L2 0.2C-3 -1.2 -6.6 -4 -6 -9Z") +
      shadeLine(k, "M-2 -3.4Q12 -1.6 28 -3.4L46 -6.4", 1.8) + suture(k, "M-1 -15Q3 -19 9 -19.4M13 -19Q15 -12 12 -5M34 -15Q33 -11 35 -7.4") +
      socket(k, 3, -12, 3.4, 4.4) + fen(k, "M14 -11C15.6 -14.6 22 -15.4 27 -13.6C28 -11 26 -8.6 21.4 -8.4C17 -8.4 13.4 -9 14 -11Z") +
      hole(k, 44, -9, 1.8, 1.2, -10) + hole(k, -3, -7, 1.4, 2.4), 0, 0);
  A.add("herrera", thero({
    box: [0, 0, 240, 130],
    tail: [[[2, 86], [40, 78], [76, 70], [104, 63]], 16, 2.2, 7.4, 1],
    back: [[[104, 63], [128, 59], [150, 60]], 6, 8, 7.4, 1.1],
    ribs: [[112, 119, 126, 133, 140, 146], [16, 21, 23, 22, 18, 13], 2.4],
    gast: [118, 144, 80, 76, 5], hip: [108, 66, 0.82],
    legFar: [[114, 67], [128, 92], [120, 113], [124, 123], [136, 125], 7.2],
    legNear: [[107, 67], [118, 94], [108, 114], [111, 124], [123, 125], 7.2],
    armFar: (k) => arm(k, [152, 69], [157, 83], [167, 89], [[7.4, 1.6], [7, 5], [4.6, 7]], 3, k.far, 1.4),
    arm: (k) => arm(k, [147, 70], [152, 86], [163, 93], [[10, 2], [9, 6], [6, 8.4]], 3.6, null, 1.7),
    neck: [[[150, 60], [160, 54], [170, 50], [180, 48]], 4, 7.4, 6.4, 0.8],
    skull: (k) => `<g transform="translate(182 54) rotate(4) scale(1.02 0.86)">${HERRERA_SKULL(k)}</g>`,
  }));

  // ======================= Rhamphorhynchus: long narrow wings, forward-pointing teeth, a long tail with a diamond vane =======================
  const rhWing = (k, S, E, W, J, c) => bone(k, S[0], S[1], E[0], E[1], 5.4, c) + bone(k, E[0], E[1], W[0], W[1], 4.4, c) +
    digits(k, W[0], W[1], [[5, 5], [6.6, 3], [7, 0.4]].map(([x, y]) => [x * Math.sign(J[0][0] - W[0]), y]), 1.5, c) +
    J.map((p, i) => { const q = i ? J[i - 1] : W; return i === J.length - 1 ? tube(k, `M${f(q[0])} ${f(q[1])}L${f(p[0])} ${f(p[1])}`, 2.4, c) : bone(k, q[0], q[1], p[0], p[1], 3.8 - i * 0.5, c, i > 0); }).join("") +
    knob(k, W[0], W[1], 3.4, c);
  // the wings spread wide and arched, elbows up and the long wing fingers sweeping out and down to their tips
  const RH_NEAR = [[134, 66], [146, 53], [162, 45], [[182, 40], [202, 41], [220, 47], [236, 56]]];
  const RH_FAR = [[128, 64], [116, 51], [100, 43], [[80, 38], [60, 39], [42, 45], [26, 54]]];
  const rhSkin = (k, S, E, W, J, back) => skin(k, `M${f(S[0])} ${f(S[1])}L${f(E[0])} ${f(E[1])}L${f(W[0])} ${f(W[1])}` + J.map(([x, y]) => `L${f(x)} ${f(y)}`).join("") +
    `Q${f(back[0])} ${f(back[1])} ${f(back[2])} ${f(back[3])}Z`);
  A.add("rhampho", {
    box: [-6, 0, 250, 124], pose: "fly",
    order: ["farSkin", "farWing", "nearSkin", "vane", "tail", "legFar", "spine", "ribs", "pelvis", "legNear", "nearWing", "neck", "skull"],
    parts: {
      farSkin: (k) => rhSkin(k, ...RH_FAR, [64, 66, 112, 72]),
      nearSkin: (k) => rhSkin(k, ...RH_NEAR, [196, 70, 118, 74]),
      farWing: (k) => rhWing(k, ...RH_FAR, k.far),
      nearWing: (k) => rhWing(k, ...RH_NEAR, k.bone),
      // the long stiff tail, its bones bound by thin rods, ending in the diamond-shaped vane
      tail: (k) => chain(k, [[16, 82], [58, 79], [104, 72]], 22, 1.6, 4.4, 0) + `<path d="M22 80L100 71.6M22 83.2L100 74.4" stroke="${k.bone2}" stroke-width=".9" stroke-linecap="round" fill="none"/>`,
      // the tall diamond-shaped vane at the tail's tip, with the tail's last bones running through it
      vane: (k) => { const d = "M21 82Q18 70 10 66Q3 72 -2 82Q3 93 10 98Q18 94 21 82Z";
        return skin(k, d) + (k.ghost ? "" : `<path d="${d}" fill="none" stroke="${k.O}" stroke-width="1.2" stroke-linejoin="round"/>`) + tube(k, "M1 82L18 82", 1.4); },
      spine: (k) => chain(k, [[104, 72], [120, 68], [138, 64]], 6, 6.4, 7.4, 0.6),
      ribs: (k) => ribs(k, [[104, 72], [120, 68], [138, 64]], [112, 118, 124, 130], [12, 15, 15, 12], 2.4),
      pelvis: (k) => shape(k, "M98 72C100 67 112 66 116 70C115 75 110 78 104 78C99 77 97 75 98 72Z") + hole(k, 107, 73.4, 1.8, 1.4),
      legFar: (k) => bone(k, 110, 75, 112, 87, 3.6, k.far) + bone(k, 112, 87, 108, 97, 3, k.far) + digits(k, 108, 97, [[-3, 5], [0, 5.6], [2.6, 5]], 1.3, k.far),
      legNear: (k) => bone(k, 106, 76, 104, 89, 3.8) + bone(k, 104, 89, 98, 99, 3.2) + digits(k, 98, 99, [[-4, 5], [-1, 6], [2, 5.4]], 1.4),
      neck: (k) => chain(k, [[138, 64], [150, 66], [162, 70]], 4, 6.4, 5.4, 0.4),
      // the long low head with a pointed, toothless tip, and long teeth that lean forward
      skull: (k) => put(164, 73, 8, 0.96, skullOf(
        (k2) => [8, 14, 20, 26, 32].map((x, i) => spike(k2, x, 0.6, -58 - i * 3, 5.4 - i * 0.3, 2, k2.ghost ? k2.bone : "#fffaf0", 0, false, 0.4)).join("") +
          shape(k2, "M-1 0L44 -0.4C47 0.6 46 2.4 43 2.6L4 4C0 4 -2 2 -1 0Z") + shadeLine(k2, "M3 2.6Q22 2.4 42 1.2", 1.2),
        (k2) => [6, 12, 18, 24, 30].map((x, i) => spike(k2, x, -0.4, 52 + i * 3, 6.4 - i * 0.4, 2.2, k2.ghost ? k2.bone : "#fffaf0", 0, false, 0.4)).join("") +
          shape(k2, "M-4 -5C-4 -10 0 -13 6 -13C14 -13 24 -10 34 -7L46 -3.6C48 -2.6 48 -1 46 -0.6L2 0.4C-2 0 -4 -2 -4 -5Z") +
          shape(k2, "M36 -6.4L45 -3.8C48.6 -2.6 48.6 -0.6 45.4 -0.4L36 -0.2Z", k2.bone2) +
          shadeLine(k2, "M-1 -2Q14 -0.6 34 -1.6", 1.3) + suture(k2, "M0 -10Q3 -12.4 7 -12.6M10 -12Q12 -7 10 -2.6") +
          socket(k2, 3, -7, 2.8, 3.2) + hole(k2, 16, -6, 4, 1.4, -4) + hole(k2, 30, -5, 1.6, 0.9, -8), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, wings: { parts: ["farSkin", "farWing", "nearSkin", "nearWing"] },
      body: { parts: ["legFar", "spine", "ribs", "pelvis", "legNear"] }, tail: { parts: ["vane", "tail"] } },
  });

  // ======================= Liopleurodon: a pliosaur: a huge long head on a short neck, four big flippers =======================
  const LIO_BACK = [[56, 76], [96, 68], [136, 70]], LIO_TAIL = [[6, 94], [24, 88], [42, 82], [56, 76]];
  A.add("liopleuro", {
    box: [0, 14, 252, 134], pose: "swim",
    order: ["hindFar", "foreFar", "tail", "spine", "ribs", "belly", "hindNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, LIO_TAIL, 9, 2.2, 8.6, 0.5) + chevrons(k, LIO_TAIL, 6, 2.4, 5, 0.2, 0.9, 1.5),
      spine: (k) => chain(k, LIO_BACK, 10, 9.4, 10, 0.6),
      ribs: (k) => ribs(k, LIO_BACK, [62, 70, 78, 86, 94, 102, 110, 118, 126, 132], [16, 21, 25, 27, 28, 28, 27, 25, 21, 16], 3),
      belly: (k) => [72, 80, 88, 96, 104, 112].map((x) => tube(k, `M${x - 3} 97Q${x} 101 ${x + 4} 98`, 2)).join("") +
        shape(k, "M52 90C56 84 68 84 72 90C71 98 64 102 58 101C52 100 50 95 52 90Z") + shadeLine(k, "M55 96Q61 99 68 95", 1.6) +
        shape(k, "M114 90C118 83 132 83 136 89C135 98 128 102 121 101C115 100 113 95 114 90Z") + shadeLine(k, "M117 96Q124 99 132 95", 1.6),
      hindFar: (k) => paddle(k, 68, 92, 164, 34, 3, 4.6, 10, k.far),
      hindNear: (k) => paddle(k, 62, 96, 152, 38, 3, 4.8, 10),
      foreFar: (k) => paddle(k, 130, 92, 128, 36, 3, 4.8, 10, k.far),
      foreNear: (k) => paddle(k, 124, 96, 118, 40, 3, 5, 10),
      neck: (k) => chain(k, [[136, 70], [146, 70], [154, 71]], 3, 10, 10, 0.5),
      skull: (k) => put(156, 75, 0, 1, skullOf(
        (k2) => teeth(k2, 8, 0.4, 66, 0.4, 3.2, -1) + teeth(k2, 68, 0.4, 80, 0.6, 3.6, -1) +
          shape(k2, "M-1 0L80 0C84 2 83 6 79 7L10 10C2 10 -2 6 -1 0Z") + shadeLine(k2, "M3 6Q40 6.6 78 4", 1.8) + hole(k2, 10, 4, 4, 1.4),
        (k2) => teeth(k2, 6, 1, 66, 0, 3.4, 1) + teeth(k2, 68, -0.2, 82, -0.6, 3.8, 1) +
          shape(k2, "M-6 -10C-6 -20 4 -26 18 -26C34 -26 52 -22 66 -16C76 -12 82 -8 84 -4C85 -1 83 1 80 1L4 2C-3 1 -6 -4 -6 -10Z") +
          shadeLine(k2, "M-2 -3Q36 -1 80 -2.6") + suture(k2, "M0 -20Q6 -24 14 -24.6M22 -24Q24 -17 22 -8M48 -21Q49 -15 47 -9") +
          socket(k2, 15, -15, 4, 4.6) + hole(k2, 2, -14, 3, 4) + hole(k2, 34, -13, 5, 1.8, 6) + hole(k2, 60, -12, 2, 1.2, 10), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["spine", "ribs", "belly"] },
      flippers: { parts: ["hindFar", "foreFar", "hindNear", "foreNear"] }, tail: { parts: ["tail"] } },
  });

  // ======================= Edaphosaurus: a sail with little crossbars on its spines, a barrel body and a tiny head =======================
  const DM = (n) => reuse("dimetro", n), EDA_BACK = [[80, 86], [116, 81], [152, 86]];
  const EDA_SAIL = [22, 36, 46, 52, 54, 52, 46, 36, 22];
  A.add("edapho", {
    toe: 125,
    order: ["legFar", "foreFar", "tail", "sail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: DM("tail"), pelvis: DM("pelvis"), legFar: DM("legFar"), legNear: DM("legNear"), foreFar: DM("foreFar"), foreNear: DM("foreNear"), neck: DM("neck"),
      // the sail, and on each spine a few little crossbars, like twigs
      // nine spines, spaced out, each crossed by little bars like a tree's twigs (the bars sit across the spine)
      sail: (k) => sail(k, EDA_BACK, EDA_SAIL, 2.8, 0.04, 5) + EDA_SAIL.map((h, i) => {
        const p = along(EDA_BACK, (i + 0.5) / EDA_SAIL.length);
        let out = "";
        for (let y = 15 + (i % 2) * 7; y < h - 8; y += 15) { const x = p.x - y * 0.04, w = 2.3 - (y / h) * 0.6; out += tube(k, `M${f(x - w)} ${f(p.y - y + 0.6)}L${f(x + w)} ${f(p.y - y - 0.6)}`, 1.4); }
        return out; }).join(""),
      spine: (k) => chain(k, EDA_BACK, 9, 8.6, 8.6, 0.3),
      // a wide barrel of a body for a plant-eater's long gut
      ribs: (k) => ribs(k, EDA_BACK, [90, 98, 106, 114, 122, 130, 138, 145], [16, 22, 26, 28, 28, 26, 22, 15], 3),
      skull: (k) => put(164, 92, 0, 1.15, skullOf(
        (k2) => teeth(k2, 5, 0.4, 16, -0.4, 1.3, -1) + shape(k2, "M-1 0L18 -1C20 1 19 3.4 16 4L3 5C0 5 -2 3 -1 0Z") + shadeLine(k2, "M2 3Q10 3.6 17 1.6", 1.2),
        (k2) => teeth(k2, 6, 0, 18, -1, 1.4, 1) +
          shape(k2, "M-6 -6C-6 -12 -1 -16 5 -16C11 -16 16 -13 19 -9C21 -6 21 -3 19 -1L2 0.4C-3 0 -6 -2 -6 -6Z") +
          shadeLine(k2, "M-2 -2Q8 -0.6 18 -2", 1.3) + suture(k2, "M-2 -11Q1 -14 5 -14.6") + socket(k2, 4, -9, 3, 3.4) + hole(k2, -3, -8, 1.6, 2.4) + hole(k2, 17, -7, 1.3, 1), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, sail: { parts: ["sail"] }, body: { parts: ["legFar", "foreFar", "spine", "ribs", "pelvis", "legNear", "foreNear"] },
      tail: { parts: ["tail"] } },
  });

  // ======================= Lystrosaurus: a stocky barrel, short sprawling legs, a downturned beak and two tusks =======================
  const LYS_BACK = [[66, 80], [102, 72], [138, 76]];
  A.add("lystro", {
    toe: 125,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[46, 98], [56, 90], [66, 81]], 5, 3, 8, 0.3),
      spine: (k) => chain(k, LYS_BACK, 8, 10, 10, 0.5),
      ribs: (k) => ribs(k, LYS_BACK, [76, 84, 92, 100, 108, 116, 124, 132], [18, 24, 28, 30, 30, 28, 24, 18], 3.2),
      pelvis: (k) => shape(k, "M66 82C68 75 82 74 88 79C87 87 81 91 75 91C68 90 65 87 66 82Z") + shadeLine(k, "M69 86Q76 89 84 84", 1.8),
      legFar: (k) => leg(k, [84, 86], [98, 96], [95, 117], [107, 122], 9.4, true),
      legNear: (k) => leg(k, [77, 88], [92, 99], [88, 119], [100, 124], 9.6),
      foreFar: (k) => leg(k, [140, 86], [128, 96], [131, 117], [141, 122], 9, true),
      foreNear: (k) => leg(k, [134, 88], [121, 99], [124, 119], [134, 124], 9.2) +
        shape(k, "M126 80C130 76 138 77 140 81L139 92C137 94 134 94 133 92Z") + shadeLine(k, "M131 81L136 90", 1.3),
      neck: (k) => chain(k, [[138, 76], [148, 78]], 2, 10, 10, 0.3),
      // a short head, the big eye high up, the snout turned steeply down into a beak, and a tusk from each side of it
      skull: (k) => put(150, 82, 4, 0.98, skullOf(
        (k2) => shape(k2, "M-1 0L22 4C25 6 25 10 22 12L8 10C2 9 -2 5 -1 0Z") + shape(k2, "M17 3.4L22 4C25 6 25 10 22 12L16 11Z", k2.bone2) + shadeLine(k2, "M2 4Q10 7 18 7", 1.4),
        (k2) => taper(k2, [[18, 2], [19, 8], [19, 14], [17.6, 19]], 5.4, 3.6, ivory(k2), -1) +
          shape(k2, "M-6 -6C-8 -14 -4 -22 4 -25C12 -28 20 -26 24 -20C27 -16 28 -10 30 -6C32 -2 32 4 30 10C28 14 24 15 22 12L20 6C14 4 6 2 0 1C-3 0 -5 -2 -6 -6Z") +
          shape(k2, "M26 -6C30 -2 31.4 4 30 10C28 14 24 15 22 12L21 4C24 2 26 -2 26 -6Z", k2.bone2) +
          shadeLine(k2, "M-2 -2Q8 1 18 3", 1.6) + suture(k2, "M2 -22Q8 -26 14 -25M20 -22Q22 -16 21 -10") +
          hole(k2, -1, -12, 3.6, 5) + socket(k2, 12, -15, 5, 5.4) + hole(k2, 26, -11, 2, 1.6, 30), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["tail", "spine", "ribs", "pelvis"] }, legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ======================= Gorgonops: a long low hunter, its legs more under it than Dimetrodon's, great sabre teeth =======================
  const GOR_BACK = [[70, 74], [104, 68], [140, 70]], GOR_TAIL = [[6, 106], [30, 101], [52, 89], [70, 75]];
  A.add("gorgonops", {
    toe: 125,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, GOR_TAIL, 13, 2.4, 8.4, 0.5),
      spine: (k) => chain(k, GOR_BACK, 8, 9, 9, 0.8),
      ribs: (k) => ribs(k, GOR_BACK, [80, 88, 96, 104, 112, 120, 128, 134], [17, 22, 25, 26, 26, 24, 20, 15], 2.8),
      pelvis: (k) => shape(k, "M72 74C74 67 88 66 94 71C93 79 87 83 81 83C74 82 71 79 72 74Z") + shadeLine(k, "M75 78Q82 81 90 76", 1.8),
      // half-sprawling: knees and elbows turned out, so the legs look short and bent from the side
      legFar: (k) => leg(k, [90, 77], [105, 90], [102, 117], [114, 122], 8.6, true),
      legNear: (k) => leg(k, [83, 79], [99, 93], [95, 119], [107, 124], 8.8),
      foreFar: (k) => leg(k, [141, 79], [127, 90], [130, 117], [140, 122], 8, true),
      foreNear: (k) => leg(k, [135, 81], [120, 93], [123, 119], [133, 124], 8.2) +
        shape(k, "M126 70C130 66 138 67 140 71L139 82C137 84 134 84 133 82Z") + shadeLine(k, "M131 71L136 80", 1.3),
      neck: (k) => chain(k, [[140, 70], [150, 70], [158, 72]], 3, 9, 8.6, 0.4),
      skull: (k) => put(161, 78, 4, 1, skullOf(
        (k2) => teeth(k2, 12, 0, 30, 0.6, 1.4, -1) + teeth(k2, 40, 0.4, 46, 0.4, 1.6, -1) +
          shape(k2, "M-1 -1L48 0C51 2 50 6 46 7L12 8C3 8 -2 4 -1 -1Z") + shadeLine(k2, "M3 4.4Q22 6.6 46 4.4", 1.6) + hole(k2, 34, 3.4, 1.8, 1.1),
        (k2) => teeth(k2, 12, 0.2, 30, 0.8, 1.4, 1) + teeth(k2, 44, 1, 51, 0, 1.6, 1) +
          taper(k2, [[36, -1], [37, 7], [37, 14], [35, 21]], 6, 3.6, ivory(k2), -1) +
          shape(k2, "M-8 -6C-9 -14 -4 -20 4 -22C14 -24 26 -22 36 -18C44 -15 50 -10 52 -4C53 0 51 2 48 2L30 1C20 1 10 0 2 -1C-4 -2 -7 -3 -8 -6Z") +
          shadeLine(k2, "M-2 -3Q14 -1 30 -1.6L48 -2.6", 1.8) + suture(k2, "M-4 -16Q2 -21 10 -21.6M20 -21Q22 -14 20 -6M38 -17Q40 -11 39 -5") +
          hole(k2, 1, -10, 4, 5.4) + socket(k2, 14, -14, 3.6, 4) + hole(k2, 49, -6, 1.6, 1.4), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["spine", "ribs", "pelvis"] }, tail: { parts: ["tail"] },
      legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });
})();
