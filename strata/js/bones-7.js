/* Strata skeletons, group 7 (see bones.js for the kit and the def format): the last sixteen for the Ice Age,
 * Cretaceous and Jurassic. Ice Age: Macrauchenia, Diprotodon, terror bird (Titanis), giant moa, Elasmotherium.
 * Cretaceous: Oviraptor, Psittacosaurus, Euoplocephalus, Archelon, Troodon, Kosmoceratops, Amargasaurus, Hesperornis.
 * Jurassic: Brontosaurus, Mamenchisaurus, Cryolophosaurus. It borrows the earlier groups' helpers (K.g1 ... K.g5). */
(() => {
  "use strict";
  const A = window.STRATA_ART, K = A.kit, D = A.DEFS;
  const { f, tube, bone, chain, neckRibs, ribs, leg, shape, hole, socket, suture, shadeLine, teeth, skullOf, digits, along, spines, LW } = K;
  const { hip, tleg, gastralia, fan, raptorLeg } = K.g1;
  const { spike, scute, frill, BOR_LEG } = K.g2;
  const { chevrons, skin, paddle } = K.g3;
  const { ivory, taper, back, scap, pelvis, hind, fore, crest } = K.g4;
  const { put, knob, dots, thero, arm } = K.g5;
  const fen = (k, d) => `<path d="${d}" fill="${k.hole}"/>`;
  const reuse = (id, name) => (k) => D[id].parts[name](k);
  const MAMMAL = (extra) => Object.assign({ skull: { parts: ["neck", "skull"] }, body: { parts: ["tail", "spine", "ribs", "scap", "pelvis"] },
    legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } }, extra || {});
  const MAMMAL_ORDER = ["legFar", "foreFar", "tail", "spine", "ribs", "scap", "pelvis", "legNear", "foreNear", "neck", "skull"];
  // a bird's leg: the short thigh forward, the long drumstick bone back down to the ankle, the long foot bone down and
  // forward, three toes forward and a little one back, each toe ending in a round nub
  const bleg = (k, hp, kn, an, ft, toe, w, far) => {
    const c = far ? k.far : k.bone, T = [[toe, 1.6], [toe * 0.78, 2.2], [-toe * 0.36, 1.4]];
    return bone(k, hp[0], hp[1], kn[0], kn[1], w, c) + bone(k, kn[0], kn[1], an[0], an[1], w * 0.8, c) + bone(k, an[0], an[1], ft[0], ft[1], w * 0.6, c, true) +
      digits(k, ft[0], ft[1], T, w * 0.3, c) + T.map(([x, y]) => knob(k, ft[0] + x, ft[1] + y, w * 0.2, c)).join("");
  };
  // a plant-eating dinosaur's hip (bird-hipped): the long ilium blade, a thin pubis forward, the ischium sweeping back
  const orniHip = (k, x, y, s = 1) => {
    const P = (dx, dy) => `${f(x + dx * s)} ${f(y + dy * s)}`;
    return tube(k, `M${P(-2, 3)}L${P(-16, 20)}`, 2.8 * s) + tube(k, `M${P(4, 3)}L${P(14, 10)}`, 2.4 * s) +
      shape(k, `M${P(-18, -2)}C${P(-14, -9)} ${P(4, -11)} ${P(17, -6)}C${P(17, 0)} ${P(8, 4)} ${P(-2, 4)}C${P(-12, 4)} ${P(-18, 2)} ${P(-18, -2)}Z`) +
      shadeLine(k, `M${P(-14, 0)}Q${P(0, 2.6)} ${P(14, -3)}`, 1.6 * s) + `<circle cx="${f(x)}" cy="${f(y + 1)}" r="${f(2.2 * s)}" fill="${k.bone2}" stroke="${k.O}" stroke-width="1"/>`;
  };
  // a bird's pelvis: the long ilium blade over the hips (its top edge notched where it fuses to the backbone), the hip
  // socket, and the ischium and pubis as two thin rods running back and down. x0..x1 the blade, y its middle, (ax, ay) the socket
  const birdPelvis = (k, x0, x1, y, ax, ay, rl) => {
    const blade = `M${x0} ${y + 1}C${x0 + 3} ${y - 5} ${x0 + 12} ${y - 7} ${(x0 + x1) / 2} ${y - 7}C${x1 - 8} ${y - 7} ${x1 - 1} ${y - 5} ${x1} ${y - 1}C${x1 + 0.6} ${y + 2.4} ${x1 - 4} ${y + 4} ${ax + 5} ${y + 4.4}L${ax - 4} ${y + 5}C${x0 + 9} ${y + 5.6} ${x0 + 1} ${y + 5} ${x0} ${y + 1}Z`;
    const notch = Array.from({ length: 5 }, (_, i) => { const x = x0 + 6 + i * ((x1 - x0 - 12) / 4); return `M${f(x)} ${f(y - 6.4)}L${f(x)} ${f(y - 3.6)}`; }).join("");
    return tube(k, `M${f(ax - 2)} ${f(ay + 1.4)}L${f(ax - rl)} ${f(ay + rl * 0.3)}`, 2.6) + tube(k, `M${f(ax + 1)} ${f(ay + 2.6)}L${f(ax - rl * 1.05)} ${f(ay + rl * 0.52)}`, 1.9) +
      shape(k, blade) + shadeLine(k, `M${x0 + 4} ${y + 1.6}Q${(x0 + x1) / 2} ${y + 3.4} ${x1 - 4} ${y}`, 1.6) + suture(k, notch) +
      `<circle cx="${ax}" cy="${ay}" r="2.8" fill="${k.hole}" stroke="${k.O}" stroke-width="1.1"/>`;
  };
  // a sauropod's neck with big cervical ribs hanging down under each bone (Brontosaurus's deep, heavy neck)
  const deepNeck = (k, pts, n, w0, w1, drop) => {
    let out = "";
    for (let i = 0; i < n; i++) {
      const m = along(pts, (i + 0.55) / n), w = w0 + (w1 - w0) * (i / (n - 1));
      let nx = -m.dy, ny = m.dx; if (ny < 0) { nx = -nx; ny = -ny; }
      const d = drop * (1 - i / (n * 1.6));
      out += tube(k, `M${f(m.x + nx * w * 0.2)} ${f(m.y + ny * w * 0.2)}Q${f(m.x + nx * (w * 0.5 + d * 0.7))} ${f(m.y + ny * (w * 0.5 + d * 0.7))} ${f(m.x + nx * (w * 0.5 + d) - m.dx * 8)} ${f(m.y + ny * (w * 0.5 + d) - m.dy * 8)}`, Math.max(2.8, w * 0.36));
    }
    return out;
  };

  // ======================= Macrauchenia: a camel's long neck on long legs, three-toed feet, the nose opening high on the head =======================
  const MAC_SPINE = [[62, 60], [92, 53], [120, 51], [146, 52]];
  const MACRA_SKULL = skullOf(
    (k) => shape(k, "M-1 0L3 -9L8 0Z") + teeth(k, 7, 0.4, 31, 0.6, 1.7, -1) +
      shape(k, "M-1 0L33 0.6C36 2.6 35 6 31 7L10 8.4C3 8.4 -2 5 -1 0Z") + shadeLine(k, "M3 5.4Q16 7.6 31 5.6", 1.6) + hole(k, 24, 4, 1.6, 1),
    (k) => teeth(k, 7, -0.4, 33, -0.4, 1.8, 1) +
      shape(k, "M-6 -6C-7 -12 -4 -17 2 -18.6C8 -20 14 -19 18 -16C24 -13 31 -10 35 -7C38 -5 38 -1 36 0L2 0.6C-3 0 -6 -2 -6 -6Z") +
      // the nose opening, set far back and high on top of the head, between the eyes: a sign of a short trunk
      socket(k, 11, -17, 6.4, 2.8) + hole(k, -1, -8.4, 5.4, 2.6, 4) + socket(k, 6, -9.6, 2.8, 3) +
      shadeLine(k, "M-2 -3Q12 -1.4 30 -2.6", 2) + suture(k, "M15 -15Q17 -9 16 -3M-5 -10Q-3 -7 0 -6M24 -12Q26 -7 25 -2") + hole(k, 34, -3.6, 1.4, 1.2), 0, 0);
  const macToes = [[4, 3.6], [6.4, 3.6], [8, 2.8]];
  A.add("macrauchenia", {
    box: [0, -8, 240, 138], toe: 125,
    order: MAMMAL_ORDER,
    parts: {
      tail: (k) => chain(k, [[46, 84], [52, 72], [62, 61]], 5, 2.6, 5.4, 0.4),
      spine: (k) => back(k, MAC_SPINE, 7.6, 8.6, [4, 4.5, 5, 5, 5.5, 6, 7, 9, 11, 10], 0.3),
      ribs: (k) => ribs(k, MAC_SPINE, [96, 104, 112, 120, 128, 136], [24, 29, 32, 32, 29, 23], 2.8),
      scap: (k) => scap(k, [132, 50], [149, 49], [150, 72], 7.6),
      pelvis: (k) => pelvis(k, { x: 68, y: 63, s: 0.84, a: -16 }),
      // long legs, each foot with three short toes
      legFar: (k) => hind(k, [75, 63], [88, 86], [76, 106], [80, 121], macToes, 8, true),
      legNear: (k) => hind(k, [68, 63], [81, 87], [69, 107], [73, 121], macToes, 8),
      foreFar: (k) => fore(k, [157, 72], [152, 95], [157, 114], [159, 121], macToes, 8, true),
      foreNear: (k) => fore(k, [151, 72], [146, 96], [150, 115], [152, 121], macToes, 8),
      // the long camel-like neck, held up
      neck: (k) => chain(k, [[146, 52], [156, 42], [163, 30], [170, 19], [178, 11]], 7, 8.4, 6.4, 0.4),
      skull: (k) => put(180, 15, 24, 0.86, MACRA_SKULL(k)),
    },
    pieces: { skull: { parts: ["skull"] }, neck: { parts: ["neck"] }, body: { parts: ["tail", "spine", "ribs", "scap", "pelvis"] },
      legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ======================= Diprotodon: a hippo-sized wombat: a huge deep head, big front teeth jutting forward =======================
  const DPR_SPINE = [[58, 60], [90, 50], [122, 47], [148, 53]];
  const DIPRO_SKULL = skullOf(
    (k) => shape(k, "M-2 0L2 -12L8 0Z") + teeth(k, 11, 0.4, 28, 0.4, 2, -1) +
      // the lower front teeth: long, jutting forward and up like a wombat's
      taper(k, [[31, 5], [39, 4], [46, 1], [52, -3]], 6.6, 4.2, ivory(k)) +
      shape(k, "M-2 0L33 0.4C38 2 38 7 33 9L12 11C3 11 -2 6 -2 0Z") + shadeLine(k, "M3 7Q16 10.6 32 7", 2) + hole(k, 25, 5, 1.8, 1.1),
    (k) => teeth(k, 11, -0.6, 30, -0.6, 2.1, 1) + taper(k, [[38, -7], [44, -4], [47, 0], [47.4, 4]], 6.4, 4, ivory(k), -1) +
      shape(k, "M-8 -6C-10 -14 -6 -22 2 -26C10 -29 20 -29 28 -25C34 -22 39 -17 42 -11C44 -7 44 -3 41 -1L30 0C20 0 10 0 2 -1C-3 -2 -7 -3 -8 -6Z") +
      // the deep cheek arch, the small eye, the wide nose opening at the front
      hole(k, 10, -9, 11, 5.6, 4) + shadeLine(k, "M-2 -3.4Q10 -0.4 24 -4", 2.6) + socket(k, 21, -17, 3, 3.4) + hole(k, 38, -14, 2.8, 3.6, 20) +
      crest(k, "M-5 -16Q4 -27 18 -27") + shadeLine(k, "M-2 -3.6Q12 -1.6 28 -2.4", 2.2) +
      suture(k, "M26 -25Q29 -18 28 -9M-7 -10Q-5 -7 -2 -6"), 0, 0);
  const dprToes = [[5, 4], [7, 4], [8, 3]];
  A.add("diprotodon", {
    box: [0, 0, 240, 130], toe: 125, order: MAMMAL_ORDER,
    parts: {
      tail: (k) => chain(k, [[44, 76], [50, 68], [58, 61]], 4, 3, 6, 0.4),
      spine: (k) => back(k, DPR_SPINE, 8.6, 9.8, [4, 4.5, 5, 5, 5.5, 6, 6.5, 8, 10, 11, 10], 0.3),
      ribs: (k) => ribs(k, DPR_SPINE, [84, 92, 100, 108, 116, 124, 132, 140], [28, 34, 38, 40, 40, 38, 33, 26], 3.2),
      scap: (k) => scap(k, [130, 47], [151, 49], [152, 74], 8.8),
      pelvis: (k) => pelvis(k, { x: 64, y: 66, s: 0.96, a: -20 }),
      // short, heavy legs on flat feet
      legFar: (k) => hind(k, [72, 66], [77, 92], [74, 112], [84, 121], dprToes, 10.6, true),
      legNear: (k) => hind(k, [64, 66], [69, 93], [66, 113], [76, 121], dprToes, 10.6),
      foreFar: (k) => fore(k, [159, 72], [153, 94], [159, 114], [167, 121], dprToes, 10.6, true),
      foreNear: (k) => fore(k, [152, 72], [146, 95], [152, 115], [160, 121], dprToes, 10.6),
      neck: (k) => chain(k, [[148, 53], [158, 54], [167, 56]], 3, 10.4, 9.6, 0.4),
      skull: (k) => put(170, 58, -4, 0.8, DIPRO_SKULL(k)),
    },
    pieces: MAMMAL(),
  });

  // ======================= Titanis: a tall terror bird: a huge, deep, hooked beak, tiny wings, long running legs =======================
  const TITAN_SKULL = skullOf(
    (k) => shape(k, "M-2 1.6L54 2.4C57 3.4 56.6 6.6 52 7.6L8 10C2 10 -3 6.6 -2 1.6Z", k.bone2) + shadeLine(k, "M3 6.6Q28 8.4 52 5", 1.6) + hole(k, 14, 5, 4, 1.4),
    // a long, flat-topped head: a small cranium behind, then the great deep slab-sided upper beak, ending in a strong
    // rounded hook that drops down past the lower jaw
    (k) => shape(k, "M-6 -10C-7 -18 -3 -23 3 -24L26 -25C38 -26 50 -26 57 -23C65 -19 68.6 -8 67 2C66 8 64 13 60.6 15.6C58.4 17 56.4 15.6 57 13L57.4 6.4C57.4 3.6 55.6 2 52 2L4 2.4C-2 1.4 -5 -3 -6 -10Z") +
      // the beak's flat side, its ridge along the top, and the hook in shade
      shadeLine(k, "M22 -21.4Q42 -23 56 -20", 1.8) + shadeLine(k, "M60 -17Q66 -6 62 10", 2) +
      shadeLine(k, "M2 -2Q28 -0.6 52 -1.4", 2) + suture(k, "M10 -24Q12 -16 10 -8M24 -25Q22 -16 24 -4") +
      // the small eye set far back, the little window and the slit nostril on the beak
      socket(k, 3, -13, 2.8, 3.4) + fen(k, "M13 -12C14 -16 20 -17 23 -15C24 -12 22 -9.4 18 -9.4C15 -9.4 12.6 -10 13 -12Z") + hole(k, 46, -15, 4, 1.6, 6), 0, 0);
  A.add("titanis", {
    box: [0, -6, 240, 136], toe: 125,
    order: ["legFar", "tail", "spine", "ribs", "pelvis", "wing", "legNear", "neck", "skull"],
    parts: {
      // the short tail, ending in the little fused tail bone, joined right on to the back of the hips
      tail: (k) => shape(k, "M58 58C57 53 62 51 66 53L68 58C65 61 60 61 58 58Z") + chain(k, [[64, 56], [72, 56], [80, 55]], 3, 3.4, 5.4, 0.5),
      spine: (k) => chain(k, [[80, 55], [104, 51], [128, 49]], 6, 7.6, 7.2, 0.8),
      ribs: (k) => ribs(k, [[80, 55], [104, 51], [128, 49]], [94, 102, 110, 118, 125], [24, 30, 32, 29, 22], 2.6),
      pelvis: (k) => birdPelvis(k, 66, 104, 56, 92, 59, 22),
      // the tiny wing, folded tight at the shoulder
      wing: (k) => bone(k, 124, 57, 121, 65, 2.6) + bone(k, 121, 65, 127, 69, 2) + knob(k, 128, 69.4, 1.4),
      // long, slim running legs
      legFar: (k) => bleg(k, [95, 60], [108, 78], [96, 101], [106, 122], 10.4, 7.4, true),
      legNear: (k) => bleg(k, [90, 60], [103, 80], [89, 102], [97, 123], 10.4, 7.4),
      neck: (k) => chain(k, [[128, 49], [138, 44], [144, 34], [146, 24], [152, 15], [160, 11]], 8, 8.6, 7, 0.5),
      skull: (k) => put(162, 19, 2, 0.74, TITAN_SKULL(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["tail", "spine", "ribs", "pelvis", "wing"] }, legs: { parts: ["legFar", "legNear"] } },
  });

  // ======================= Giant moa: no wing bones at all, huge legs, a long neck up high, a small flat head =======================
  const MOA_SKULL = skullOf(
    (k) => shape(k, "M-1 0L24 0.4C26.6 1.6 26 4 23 4.4L5 5.6C0 5.6 -2 3 -1 0Z") + shadeLine(k, "M2 3.4Q12 4.4 23 2.6", 1.3),
    (k) => shape(k, "M-5 -5C-6 -10 -2 -13 4 -13.4C10 -13.6 14 -11.6 18 -9L25 -4C27.4 -2.6 27 0 24.4 0.4L2 0.6C-2 0.4 -5 -2 -5 -5Z") +
      shape(k, "M17 -8.4L25 -4C27.4 -2.6 27 0 24.4 0.4L17 0.4Z", k.bone2) +
      shadeLine(k, "M-1 -2Q8 -0.6 18 -1.4", 1.4) + suture(k, "M-1 -10Q3 -12.6 8 -12.4M11 -11Q12 -6 11 -1.6") +
      socket(k, 3, -7, 3, 3.2) + hole(k, 20, -4.4, 2.6, 1.1, 20), 0, 0);
  const MOA_NECK = [[128, 58], [140, 54], [148, 44], [149, 32], [151, 20], [157, 10], [166, 4]];
  A.add("moa", {
    box: [0, -12, 240, 142], toe: 125,
    order: ["legFar", "tail", "spine", "ribs", "pelvis", "legNear", "neck", "skull"],
    parts: {
      tail: (k) => shape(k, "M58 61C57 56 62 54 66 56L68 61C65 64 60 64 58 61Z") + chain(k, [[64, 59], [72, 59], [80, 60]], 3, 3.4, 5.6, 0.4),
      spine: (k) => chain(k, [[80, 60], [104, 55], [128, 58]], 6, 8, 7.8, 0.8),
      // a deep, round body, for a bird that ate leaves and twigs
      ribs: (k) => ribs(k, [[80, 60], [104, 55], [128, 58]], [92, 100, 108, 116, 124], [26, 31, 33, 31, 25], 2.8),
      pelvis: (k) => birdPelvis(k, 66, 106, 58, 94, 62, 24),
      // the great legs: the long drumstick bone is longer than the whole body is deep
      legFar: (k) => bleg(k, [98, 63], [110, 80], [96, 104], [102, 122], 12, 9.6, true),
      legNear: (k) => bleg(k, [92, 63], [104, 81], [88, 105], [93, 123], 12, 9.6),
      neck: (k) => neckRibs(k, MOA_NECK, 11, 7, 5.4) + chain(k, MOA_NECK, 11, 7.6, 5.6, 0.4),
      skull: (k) => put(168, 8, 8, 0.96, MOA_SKULL(k)),
    },
    pieces: { skull: { parts: ["skull"] }, neck: { parts: ["neck"] }, body: { parts: ["tail", "spine", "ribs", "pelvis"] }, legs: { parts: ["legFar", "legNear"] } },
  });

  // ======================= Elasmotherium: a long rhino with a great dome of bone on its forehead and a tall shoulder hump =======================
  const ELA_SPINE = [[58, 62], [90, 54], [122, 46], [150, 51]];
  const ELA_SKULL = skullOf(
    (k) => shape(k, "M-2 0L2 -12L8 0Z") + teeth(k, 12, 0.4, 44, 0.4, 2, -1) +
      shape(k, "M-2 0L70 0.4C74 1.6 74 6 70 7.4L12 9.6C3 9.6 -2 6 -2 0Z") + shadeLine(k, "M3 6.6Q30 9 68 5.4", 2) + hole(k, 40, 4, 1.8, 1.1),
    // a long low rhino skull; over the eyes, one tall smooth rounded dome of bone rising up from the forehead (the base
    // of the great horn, which was not bone and is long gone); in front of it a shorter blunt rhino muzzle
    (k) => teeth(k, 12, -0.6, 46, -0.6, 2.1, 1) +
      shape(k, "M-8 -6C-10 -12 -8 -19 -2 -21C6 -21.6 13 -21.4 19 -22.4C18.6 -37 26 -48.6 37 -49C48 -49.4 55.6 -38 55 -25.6C57.6 -20 62 -17.4 67 -16.2L70 -14.4C75 -12.4 77.4 -8 76.6 -3.8C76 -0.8 73.6 0.4 70.6 0.2L44 0C28 0 14 0 2 -1C-3 -2 -7 -3 -8 -6Z") +
      // the dome's rounded shading on its back side, a soft highlight edge, and a few pits in its rough top
      shadeLine(k, "M23 -25Q23 -39 32 -45", 2.6) + shadeLine(k, "M22 -21.6Q38 -24.4 54 -22", 1.6) +
      hole(k, 40, -43, 1.3, 1) + hole(k, 47, -35, 1.1, 0.9) + hole(k, 35, -35, 1, 0.8) +
      hole(k, 2, -8, 7, 3, 4) + socket(k, 34, -11, 3, 3.4) +
      // the big nose notch under the nasal bone, and the blunt rounded tip
      fen(k, "M58 -10C61 -12 66 -11 68 -8C68 -5 65.6 -3.6 61 -3.6C57.6 -3.6 56 -7 58 -10Z") + shadeLine(k, "M62 -14.4Q71 -12.8 74.6 -8.6", 1.8) +
      shadeLine(k, "M-2 -3.6Q24 -1.6 54 -2.4", 2.2) + suture(k, "M-6 -12Q-3 -8 0 -7M14 -19Q16 -10 15 -4M54 -15Q56 -9 55 -4"), 0, 0);
  const elaToes = [[5, 4], [8, 4], [10, 3]];
  A.add("elasmothere", {
    box: [0, -4, 240, 134], toe: 125, order: MAMMAL_ORDER,
    parts: {
      tail: (k) => chain(k, [[40, 88], [46, 76], [52, 68], [58, 62]], 6, 2.6, 6, 0.4),
      // the hump: very tall spines over the shoulders, for the great neck muscles
      spine: (k) => back(k, ELA_SPINE, 8.4, 9.6, [4, 4.5, 5, 5, 5.5, 6, 8, 12, 17, 22, 24, 19], 0.34, 2.8),
      ribs: (k) => ribs(k, ELA_SPINE, [82, 90, 98, 106, 114, 122, 130, 138], [28, 33, 36, 38, 38, 36, 32, 26], 3),
      scap: (k) => scap(k, [127, 46], [149, 47], [150, 74], 8.6),
      pelvis: (k) => pelvis(k, { x: 64, y: 68, s: 0.94, a: -20 }),
      legFar: (k) => hind(k, [71, 68], [83, 91], [76, 110], [80, 121], elaToes, 9.6, true),
      legNear: (k) => hind(k, [64, 68], [76, 92], [69, 111], [73, 121], elaToes, 9.6),
      foreFar: (k) => fore(k, [157, 74], [152, 96], [157, 114], [160, 121], elaToes, 9.6, true),
      foreNear: (k) => fore(k, [151, 74], [146, 97], [150, 115], [153, 121], elaToes, 9.6),
      neck: (k) => chain(k, [[150, 51], [158, 57], [166, 63]], 3, 10, 9.4, 0.4),
      // the long head held low, for grazing
      skull: (k) => put(166, 74, 17, 0.8, ELA_SKULL(k)),
    },
    pieces: MAMMAL(),
  });

  // ======================= Oviraptor: a short, deep, toothless beak with a rounded crest; long arms, three clawed fingers =======================
  const OVI_SKULL = skullOf(
    (k) => shape(k, "M-2 0L30 0.6C33 0.6 34.6 -1.4 35.6 -3.4C37 0.4 35.4 4.4 31 6.4C24 9 12 10.4 4 8.6C0 7.6 -3 4 -2 0Z") +
      shape(k, "M28 0.6C31 0.6 34.6 -1.4 35.6 -3.4C37 0.4 35.4 4.4 31 6.4L27 7Z", k.bone2) + hole(k, 12, 4, 4.4, 1.8) + shadeLine(k, "M3 6.4Q14 8.4 26 5", 1.4),
    // a short, deep, toothless head; the rounded crest stands up over the snout at the front, the beak hooks down
    (k) => shape(k, "M-6 -8C-7 -15 -3 -19 3 -20L16 -20C18 -28 24 -34 31 -33C37 -32 39 -26 37 -19C39 -14 39 -7 37 -2C36 0 34 1 32 1L2 0C-3 -1 -6 -4 -6 -8Z") +
      shape(k, "M34 -13C38 -11 39.4 -5 38.4 -1C37.6 1.6 35 2.6 32.6 1.6L31.6 -6Z", k.bone2) +
      shadeLine(k, "M20 -22Q24 -30 30 -31", 1.6) + suture(k, "M16 -20Q26 -19 36 -20") +
      shadeLine(k, "M-2 -3Q12 -1.4 30 -2.4", 1.6) +
      socket(k, 4, -11, 4.2, 4.8) + fen(k, "M14 -12C15 -15 20 -16 23 -14C24 -11 22 -8.4 19 -8.4C16 -8.4 14 -10 14 -12Z") + hole(k, 29, -15, 2.4, 1.6, -30), 0, 0);
  A.add("ovirap", thero({
    box: [0, 0, 240, 130],
    tail: [[[4, 86], [40, 80], [76, 72], [104, 66]], 14, 2.2, 7.8, 0.8],
    back: [[[104, 66], [128, 62], [150, 62]], 6, 8.2, 7.8, 1],
    ribs: [[112, 119, 126, 133, 140, 146], [17, 22, 24, 23, 19, 14], 2.6],
    gast: [118, 142, 85, 80, 5], hip: [106, 70, 0.86],
    legFar: [[112, 71], [126, 93], [118, 112], [122, 123], [134, 125], 7.6],
    legNear: [[105, 71], [118, 94], [107, 113], [110, 124], [122, 125], 7.6],
    // long arms, three long fingers each ending in a big curved (blunt) claw
    armFar: (k) => arm(k, [151, 70], [156, 85], [166, 92], [[8, 2.4], [7.4, 5.8], [4.8, 8]], 3, k.far, 1.4),
    arm: (k) => arm(k, [146, 71], [151, 88], [162, 96], [[10, 2.6], [9.4, 6.8], [6, 9.6]], 3.4, null, 1.7),
    neck: [[[150, 62], [158, 54], [165, 47], [172, 42]], 4, 7.8, 6.4, 0.6],
    skull: (k) => put(175, 47, 4, 0.84, OVI_SKULL(k)),
  }));

  // ======================= Psittacosaurus: on two legs, a parrot's beak, a little horn on each cheek, bristles on its tail =======================
  const PSI_SKULL = skullOf(
    (k) => shape(k, "M-2 1L27 1.6C30 3.6 29.6 7 26 8L6 9C1 9 -3 6 -2 1Z") + shape(k, "M23 1.8L29 2C31.6 4 31 8 27 9L23.6 8.4Z", k.bone2) + shadeLine(k, "M3 6Q14 7.4 24 5.6", 1.4) +
      teeth(k, 8, 1.4, 20, 1.6, 1.4, -1),
    (k) => teeth(k, 7, 0.6, 21, 0.8, 1.4, 1) +
      shape(k, "M-6 -6C-7 -14 -3 -20 4 -22C12 -24 20 -22 26 -18C30 -15 33 -10 33 -4C33 0 31 2 29 2L2 1.4C-3 0.6 -6 -2 -6 -6Z") +
      // the parrot beak, hooked down at the front
      shape(k, "M27 -15C34 -13 37.6 -6 36.6 2.4C36 6 33.6 7 32 5.4L30 -1Z", k.bone2) +
      shadeLine(k, "M-2 -3Q10 -1 26 -1.6", 1.6) + suture(k, "M0 -18Q5 -21 11 -21.4M16 -21Q18 -15 16 -8") +
      socket(k, 7, -12.6, 4.4, 4.8) + hole(k, 25, -11, 2.2, 1.8, -20) + hole(k, -3, -9, 1.6, 2.6) +
      // the cheek horn, sticking out and down under the eye
      spike(k, 6, -6, 160, 9, 6, k.bone2, -1.2), 0, 0);
  A.add("psittaco", thero({
    box: [0, 0, 240, 130],
    tail: [[[6, 86], [40, 80], [76, 72], [104, 66]], 14, 2.2, 7.6, 0.6],
    back: [[[104, 66], [128, 63], [150, 64]], 6, 8, 7.6, 0.9],
    ribs: [[112, 119, 126, 133, 140, 146], [17, 22, 24, 23, 19, 14], 2.6],
    gast: [118, 142, 85, 81, 0], hip: [106, 70, 0.86],
    legFar: [[111, 71], [124, 93], [116, 112], [120, 123], [132, 125], 7.6],
    legNear: [[104, 71], [117, 94], [106, 113], [109, 124], [121, 125], 7.6],
    armFar: (k) => arm(k, [151, 71], [154, 83], [162, 89], [[5, 1], [5, 3.4], [3.6, 5]], 2.8, k.far, 1.2),
    arm: (k) => arm(k, [147, 72], [150, 86], [159, 92], [[6, 1], [6, 4], [4.4, 6], [2.6, 6.6]], 3.2, null, 1.3),
    neck: [[[150, 64], [158, 58], [165, 52], [171, 49]], 4, 7.6, 6.6, 0.5],
    skull: (k) => put(174, 55, 2, 1.04, PSI_SKULL(k)),
    extra: {
      pelvis: (k) => orniHip(k, 106, 70, 0.86),
      belly: () => "",
      // the long quill-like bristles along the top of the tail, pressed into the stone
      bristles: (k) => (k.ghost ? "" : Array.from({ length: 11 }, (_, i) => { const p = along([[40, 80], [76, 72], [102, 66]], (i + 0.5) / 11); const L = 10 + Math.sin((i / 10) * Math.PI) * 9;
        return `<path d="M${f(p.x)} ${f(p.y - 1)}q${f(-L * 0.3)} ${f(-L * 0.5)} ${f(-L * 0.42)} ${f(-L)}" fill="none" stroke="#c9ab7c" stroke-width="2.2" stroke-linecap="round"/>`; }).join("")),
    },
    order: ["bristles", "legFar", "armFar", "tail", "spine", "ribs", "arm", "pelvis", "legNear", "neck", "skull"],
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["armFar", "spine", "ribs", "arm"] },
      tail: { parts: ["bristles", "tail"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
  }));

  // ======================= Euoplocephalus: low and wide under bands of armour, horns on the head, a big round tail club =======================
  const BR = (n) => reuse("borealo", n);
  const EUO_SKULL = skullOf(
    (k) => teeth(k, 192, 99.4, 210, 98.6, 1.5, -1) + shape(k, "M186 99L216 97.8C218 100 215.6 103 211 103.6L192 105.4C187 105.4 184 102 186 99Z") + shadeLine(k, "M190 102.6Q200 103.6 209 101.4", 1.5),
    (k) => teeth(k, 193, 98.6, 211, 97.8, 1.5, 1) +
      // the horns at the back corners of the head: one up and back, one down
      spike(k, 180, 86, -150, 9, 6, k.plate, 0, false) + spike(k, 181, 96, 160, 8, 5.4, k.plate, 0, false) +
      shape(k, "M178 90C178 84 186 81 196 81.4C206 82 214 85 219 90C221.6 92.6 220 96.4 216 97L190 99.4C182 99.4 178 96 178 90Z") +
      // the armour tiles over the head, and the bony plate over the eye (its eyelid)
      [[186, 84.4], [194, 83], [202, 83.6], [209, 86]].map(([x, y]) => `<path d="M${x} ${y - 2.2}L${x + 2.8} ${y}L${x} ${y + 2.2}L${x - 2.8} ${y}Z" fill="${k.plate}" stroke="${k.O}" stroke-width="1.1" stroke-linejoin="round"/>`).join("") +
      shadeLine(k, "M182 95Q198 97 217 94.6") + socket(k, 192, 91, 3, 3.4) + shape(k, "M188 88.6Q192 86 196 88.6Q192 89.6 188 88.6Z", k.plate, 1.1) + hole(k, 216, 91.4, 1.8, 1.4), 187, 99);
  // the armour: rows of keeled plates over the back in bands, the biggest along the top with tall keels
  const EUO_TOP = [[90, 81], [102, 75], [115, 71], [128, 70], [141, 71.4], [153, 75], [163, 80]];
  A.add("euoplo", {
    box: [-8, 0, 248, 130], toe: 124,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull", "armour", "neckArmour", "club"],
    parts: {
      spine: BR("spine"), ribs: BR("ribs"), pelvis: BR("pelvis"), legFar: BR("legFar"), legNear: BR("legNear"), foreFar: BR("foreFar"), foreNear: BR("foreNear"), neck: BR("neck"),
      // the stiff tail, its end braced by long bony rods, held straight out
      tail: (k) => chain(k, [[16, 92], [40, 92], [66, 91], [90, 88]], 11, 5.6, 8.4, 0.3) +
        `<path d="M18 89.4L60 88.6M18 94.4L60 93.6" stroke="${k.bone2}" stroke-width="1.1" stroke-linecap="round" fill="none"/>`,
      // the club: two big rounded knobs of bone at the end, a smaller pair before them
      club: (k) => `<g transform="translate(14 91) scale(.9) translate(-14 -91)">` + shape(k, "M22 88C24 84 30 84 32 88C33 92 33 96 31 98C28 100 24 99 22 96Z", k.plate) +
        shape(k, "M4 86C4 80 10 77 16 78C23 79 26 83 26 88L24 92L4 92Z", k.plate) +
        shape(k, "M4 96C4 102 10 105 16 104C23 103 26 99 26 94L24 90L4 90Z", k.plate) +
        shape(k, "M0 91C0 86 4 83 8 84L10 98C5 99 0 96 0 91Z", k.plate) +
        shadeLine(k, "M8 83.4Q16 81.4 22 85M8 100Q16 102.4 22 98.6", 1.6) + shadeLine(k, "M6 91L26 91", 1.2) + "</g>",
      armour: (k) => {
        const shell = shape(k, "M78 96C79 76 100 66 126 66C150 66 168 74 172 93C150 89 100 89 78 96Z", k.plate) + shadeLine(k, "M82 92.8Q126 85.6 168 90.6", 2.6);
        // bands across the back: a row of tall keeled cones along the top, rows of small keeled plates below
        const bands = [96, 108, 121, 134, 147, 158].map((x) => `<path d="M${x} ${f(72 + Math.pow((x - 127) / 46, 2) * 16)}L${x - 3} 92" stroke="${k.bone2}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`).join("");
        const mid = [[88, 88, 3.4, 2.4, -24], [99, 83.6, 3.8, 2.6, -16], [111, 80.4, 4, 2.8, -8], [124, 79, 4.2, 2.8, 0], [137, 79.2, 4.2, 2.8, 6], [149, 81.6, 4, 2.7, 14], [160, 86.4, 3.6, 2.5, 24]];
        const low = [[104, 89, 2.8, 2, -6], [117, 87.4, 3, 2.1, -2], [130, 87, 3, 2.1, 2], [143, 88, 3, 2.1, 6], [155, 90, 2.8, 2, 12]];
        const top = EUO_TOP.map(([x, y], i) => spike(k, x, y + 2, -90 - (x - 127) * 0.5, 7 + (i % 2 ? 0 : 2), 7, k.plate, 0, false, 0.4)).join("");
        return shell + bands + [...low, ...mid].map((o) => scute(k, ...o)).join("") + top;
      },
      neckArmour: (k) => [[171, 83, 9], [180, 83.6, 8]].map(([x, y, w]) => shape(k, `M${x - w * 0.62} ${y + 4}Q${x - w * 0.7} ${y - 5} ${x} ${y - 6}Q${x + w * 0.7} ${y - 5} ${x + w * 0.62} ${y + 4}Q${x} ${y} ${x - w * 0.62} ${y + 4}Z`, k.plate) +
        spike(k, x, y - 4, -96, 6, 5, k.plate, 0, false, 0.4)).join(""),
      skull: (k) => `<g transform="translate(4 -6)">${EUO_SKULL(k)}</g>`,
    },
    pieces: { skull: { parts: ["neck", "skull"] }, armour: { parts: ["armour", "neckArmour"] },
      body: { parts: ["legFar", "foreFar", "spine", "ribs", "pelvis", "legNear", "foreNear"] }, club: { parts: ["tail", "club"] } },
  });

  // ======================= Archelon: a giant sea turtle: an open frame of a shell, a hooked beak, huge front flippers =======================
  const ARC_TOP = [[52, 74], [70, 52], [96, 40], [124, 38], [150, 46], [170, 64]];
  const ARCH_SKULL = skullOf(
    (k) => shape(k, "M-2 1L37 1.6C40.6 3 39.6 6.4 35 7.4L8 9.4C2 9.4 -3 6 -2 1Z") + shadeLine(k, "M3 6Q18 7.6 35 4.6", 1.5),
    (k) => shape(k, "M-6 -6C-8 -14 -4 -22 4 -24C14 -26 26 -24 34 -20C40 -17 44 -12 45 -6C46 -1 45 4 42 9C40 9.4 39 6 38 3L37 1.4L2 1.6C-3 0.6 -6 -3 -6 -6Z") +
      // the hooked beak, hanging down over the lower jaw
      shape(k, "M38 -10C43 -8 45.6 -3 45 2C44.4 6 43 9 42 9C40 9.4 39 6 38 3Z", k.bone2) +
      // the cut-away back of the skull, the big eye socket, the nose
      fen(k, "M-4 -12C-1 -16 6 -17 9 -14C8 -10 2 -8 -3 -9Z") + socket(k, 24, -12, 5.4, 6) + hole(k, 40, -14, 1.8, 1.4) +
      shadeLine(k, "M0 -2Q16 -0.4 34 -1.2", 1.8) + suture(k, "M12 -24Q14 -16 12 -6M32 -21Q34 -16 33 -10"), 0, 0);
  A.add("archelon", {
    box: [0, 22, 250, 118], pose: "swim",
    order: ["foreFar", "hindFar", "shell", "spine", "plastron", "tail", "hindNear", "foreNear", "neck", "skull"],
    parts: {
      // the shell: one low arched carapace, a thin flat plate of bone, with the ribs as short curved struts across it
      // (Archelon's shell was mostly open frame, filled in by a leathery skin: the plate is drawn pale)
      shell: (k) => {
        const plate = shape(k, "M46 80C52 60 78 46 110 44C140 43 164 54 174 70C176 75 173 78 168 78.4L62 84.4C50 85.4 44.6 84 46 80Z", k.ghost ? k.bone2 : "#ead8b0");
        // the ribs: short curved struts fanning out from under the backbone toward the shell's edge
        const S = [[64, 66, 58, 79], [78, 58, 74, 80], [93, 53, 91, 81], [109, 51, 109, 81], [125, 51, 127, 80], [141, 54, 144, 79], [155, 60, 160, 76]];
        const struts = S.map(([x0, y0, x1, y1]) => { const ex = x0 + (x1 - x0) * 0.7 + (x0 < 110 ? -4 : 4), ey = y0 + (y1 - y0) * 0.62, b = x0 < 110 ? -3 : 3;
          return taper(k, [[x0, y0 + 1], [x0 + b * 0.2, y0 + 6], [ex - b * 0.6, ey - 3], [ex, ey]], 4.4, 2.6, k.bone); }).join("");
        // the edge of the shell, a thin bony rim drawn as one shaded line inside the outline
        return plate + shadeLine(k, "M52 79Q60 82 70 82.6L166 76", 2.2) + struts;
      },
      spine: (k) => chain(k, [[54, 72], [80, 56], [110, 50], [140, 52], [164, 62]], 11, 5, 6, 0),
      // the belly shell: one flat plate beneath, its bony bridges marked across it
      plastron: (k) => shape(k, "M66 86C66 84 68 83 72 83L154 79C159 79 161 80.6 160 83C159 85 156 86 152 86.2L72 89.4C68 89.4 66 88 66 86Z", k.bone2) +
        suture(k, "M88 82.4L88.6 88.6M110 81.4L110.4 87.8M132 80.4L132.4 86.8") + shadeLine(k, "M72 87.4L152 84.2", 1.2),
      tail: (k) => chain(k, [[32, 86], [40, 84], [49, 81]], 4, 2.4, 4.6, 0),
      // the back flippers, rooted right at the hip inside the back of the shell
      hindFar: (k) => paddle(k, 66, 80, 168, 22, 3, 3.6, 7, k.far),
      hindNear: (k) => paddle(k, 62, 82, 156, 26, 3, 3.8, 7),
      foreFar: (k) => paddle(k, 164, 76, 162, 44, 4, 4, 11, k.far),
      // the long front flippers did the swimming
      foreNear: (k) => paddle(k, 158, 80, 150, 52, 4, 4.4, 12),
      // a short neck reaching out of the front of the shell
      neck: (k) => chain(k, [[166, 68], [176, 67], [186, 68], [194, 70]], 4, 7.4, 6.4, 0.3),
      skull: (k) => put(196, 72, 4, 0.84, ARCH_SKULL(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, shell: { parts: ["shell"] }, body: { parts: ["spine", "plastron", "tail"] },
      flippers: { parts: ["foreFar", "hindFar", "hindNear", "foreNear"] } },
  });

  // ======================= Troodon: slim and long-legged, the big round eye, a raised toe claw =======================
  const TROO_SKULL = skullOf(
    (k) => teeth(k, 6, -0.2, 38, -2, 1.5, -1) + shape(k, "M-1 0L40 -2C44 -1.4 44.4 0.8 42 2C30 5 14 6 5 5.4C0 5 -2 3 -1 0Z") + shadeLine(k, "M3 3.6Q20 4.6 40 0.6", 1.3),
    (k) => teeth(k, 6, 0.2, 40, -2.2, 1.5, 1) +
      shape(k, "M-6 -9C-6 -17 0 -21 8 -21C16 -21 24 -17 31 -12L42 -5.4C44.4 -4 44 -2 41 -1.8L2 0.4C-3 -1 -6.4 -4 -6 -9Z") +
      shadeLine(k, "M-2 -3Q16 -1.6 38 -3", 1.6) + suture(k, "M12 -20Q14 -13 12 -5M24 -15Q25 -11 24 -6") +
      // the big round eye socket: Troodon had very large eyes
      socket(k, 5, -11.4, 5.4, 5.6) + fen(k, "M17 -10C18 -13 23 -13.6 26 -12C26.6 -9.4 24.6 -7.6 21.4 -7.6C18.4 -7.6 16.6 -8.4 17 -10Z") + hole(k, 39, -5.6, 1.6, 1, -14), 0, 0);
  A.add("troodon", thero({
    box: [0, 0, 240, 130],
    tail: [[[4, 80], [40, 76], [76, 70], [104, 65]], 15, 2, 7, 0.8],
    back: [[[104, 65], [126, 61], [148, 61]], 6, 7.6, 7, 1],
    ribs: [[111, 118, 125, 132, 139, 144], [15, 20, 22, 21, 17, 12], 2.4],
    gast: [116, 140, 82, 77, 5], hip: [106, 69, 0.8],
    legFn: raptorLeg,
    legFar: [[112, 70], [128, 88], [126, 107], [134, 121], 7.2],
    legNear: [[105, 70], [111, 94], [96, 108], [98, 122], 7.2],
    armFar: (k) => bone(k, 151, 69, 147, 81, 2.8, k.far) + bone(k, 147, 81, 158, 87, 2.4, k.far) + digits(k, 158, 87, [[6, 1.4], [5.4, 3.6]], 1.3, k.far),
    arm: (k) => bone(k, 146, 70, 141, 84, 3.2) + bone(k, 141, 84, 154, 91, 2.6) + digits(k, 154, 91, [[7, 1.4], [6.6, 4], [4.4, 5.6]], 1.4),
    neck: [[[148, 61], [156, 54], [162, 47], [170, 43]], 4, 7, 5.8, 0.6],
    skull: (k) => put(172, 49, 6, 1, TROO_SKULL(k)),
  }));

  // ======================= Kosmoceratops: a ring of hooks curling down over the top of its frill, horns out to the sides =======================
  const STY = (n) => reuse("styraco", n);
  const KOS_SKULL = skullOf(
    (k) => teeth(k, 202, 66.6, 216, 66.2, 2, -1) + shape(k, "M195 66L229 65C232 67 231 70 227 71L203 74C197 74 193 70 195 66Z") + shadeLine(k, "M201 71.4Q213 72 225 69.4", 2),
    (k) => shape(k, "M178 50C182 40 196 38 208 42C220 46 230 54 234 61C235 64 232 66 228 66L200 66.4C186 66 176 61 178 50Z") +
      shape(k, "M228 58C233 59 236 62 235 66L229 67Z", k.bone2) +
      // a short blade of a nose horn; the brow horns sweeping out sideways and up; a little horn on the cheek
      spike(k, 220, 49, -70, 11, 7, k.bone, 0, false) +
      // short rounded brow horns over the eye, the far one peeking out behind
      spike(k, 196, 45, -112, 8, 6.4, k.bone2, 0, false, 0.48) + spike(k, 200, 44.6, -84, 8.4, 6.6, k.bone, 0, false, 0.48) +
      spike(k, 193, 63, 150, 8, 5, k.bone, 0, false) +
      shadeLine(k, "M184 61Q198 64 214 63.4L230 62.6") + suture(k, "M186 46Q192 42 200 43M212 46Q216 54 214 60") +
      socket(k, 199.6, 51, 4.4, 5.4) + hole(k, 226, 57, 2, 1.6) + hole(k, 211, 55, 3, 2.2, -10), 197, 67);
  A.add("kosmo", {
    box: [0, -14, 244, 144], toe: 124,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "frill", "skull"],
    parts: {
      tail: STY("tail"), spine: STY("spine"), ribs: STY("ribs"), pelvis: STY("pelvis"), legFar: STY("legFar"), legNear: STY("legNear"),
      foreFar: STY("foreFar"), foreNear: STY("foreNear"), neck: STY("neck"),
      // the frill: one broad flat shield of bone leaning back behind the skull (like Protoceratops' or Chasmosaurus'),
      // a thick rim round a thinner middle with two small windows, and along its top edge a row of eight separate little
      // hooks, each curling forward and down over the plate
      frill: (k) => {
        // the top edge, front corner to back corner (a gentle curve), for placing the hooks
        const E0 = [194, 25], E1 = [174, 4], E2 = [148, 14];
        const top = (t) => { const u = 1 - t; return [u * u * E0[0] + 2 * u * t * E1[0] + t * t * E2[0], u * u * E0[1] + 2 * u * t * E1[1] + t * t * E2[1]]; };
        const plate = "M189 58C194 48 197 36 196.6 29C196.4 25 194 22.6 190 20Q174 4 152 12C148 13.4 146 16.4 146 20C145.6 28 146.6 35 150 42C155 51 164 57 172 60Z";
        const hooks = Array.from({ length: 8 }, (_, i) => {
          const t = 0.05 + (i / 7) * 0.9, [px, py] = top(t), [qx, qy] = top(t + 0.01);
          let tx = px - qx, ty = py - qy; const l = Math.hypot(tx, ty); tx /= l; ty /= l;   // forward along the edge, toward the face
          const nx = ty, ny = -tx;                                                            // out of the plate (up)
          const P = (a, b) => `${f(px + nx * a + tx * b)} ${f(py + ny * a + ty * b)}`;
          return tube(k, `M${P(-1, -0.6)}L${P(3.6, -0.8)}C${P(7.4, -0.8)} ${P(7.8, 4.4)} ${P(3, 4.6)}`, 2.1);
        }).join("");
        return shape(k, plate) +
          `<g transform="translate(170 35) scale(.74) translate(-170 -35)">${shape(k, plate, k.bone2, 1.4)}</g>` +
          shadeLine(k, "M154 38Q160 50 172 55", 2.2) +
          hole(k, 160, 36, 2.4, 4.2, -30) + hole(k, 171, 26, 2.2, 3.8, -30) + hooks;
      },
      skull: KOS_SKULL,
    },
    pieces: { skull: { parts: ["neck", "frill", "skull"] }, body: { parts: ["foreFar", "spine", "ribs", "foreNear"] },
      tail: { parts: ["legFar", "tail", "pelvis", "legNear"] } },
  });

  // ======================= Amargasaurus: a smaller long-neck with two rows of tall spines down its neck =======================
  const AMA_TAIL = [[4, 100], [30, 94], [58, 84], [86, 70], [108, 62]], AMA_BACK = [[108, 62], [134, 56], [160, 58]];
  const AMA_NECK = [[160, 58], [172, 47], [183, 37], [194, 28], [205, 22], [216, 19]];
  const AMA_SP = [10, 17, 24, 30, 31, 26, 17, 9];
  A.add("amarga", {
    box: [0, -20, 250, 150], toe: 125,
    order: ["legFar", "foreFar", "spinesFar", "tail", "chevron", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "spinesNear", "skull"],
    parts: {
      tail: (k) => chain(k, AMA_TAIL, 16, 1.8, 9, 0.6),
      chevron: (k) => chevrons(k, AMA_TAIL, 8, 3.6, 7.4, 0.36, 0.9, 1.8),
      spine: (k) => chain(k, AMA_BACK, 7, 9.6, 9, 1.8),
      ribs: (k) => ribs(k, AMA_BACK, [116, 124, 132, 140, 148, 154], [24, 30, 33, 33, 30, 24], 3),
      pelvis: (k) => shape(k, "M94 60C98 50 116 48 125 55C124 65 117 71 109 71C100 70 94 66 94 60Z") + shadeLine(k, "M98 64Q109 69 121 63", 2) + suture(k, "M108 52Q111 60 108 68"),
      legFar: (k) => leg(k, [118, 66], [122, 94], [118, 116], [130, 122], 9.6, true),
      legNear: (k) => leg(k, [110, 66], [114, 95], [109, 117], [121, 123], 9.6),
      foreFar: (k) => leg(k, [162, 64], [166, 91], [164, 116], [174, 122], 8.8, true),
      foreNear: (k) => leg(k, [154, 66], [157, 92], [154, 117], [164, 123], 8.8),
      neck: (k) => neckRibs(k, AMA_NECK, 9, 9.4, 6) + chain(k, AMA_NECK, 9, 9.6, 6.4, 0.3),
      // the paired spines: a far row behind, a near row in front, leaning back, tallest in the middle of the neck
      spinesFar: (k) => `<g transform="translate(-4 0.6)">${spines(k, AMA_NECK, AMA_SP, 2.2, 0.7, k.far)}</g>`,
      spinesNear: (k) => spines(k, AMA_NECK, AMA_SP, 2.4, 0.48) +
        AMA_SP.map((h, i) => { const p = along(AMA_NECK, (i + 0.5) / AMA_SP.length); return h > 14 ? knob(k, p.x - h * 0.48, p.y - h, 1.7) : ""; }).join(""),
      skull: (k) => `<g transform="translate(-60 -17)">${D.diplo.parts.skull(k)}</g>`,
    },
    pieces: { skull: { parts: ["skull"] }, neck: { parts: ["neck", "spinesFar", "spinesNear"] }, body: { parts: ["spine", "ribs", "pelvis"] },
      tail: { parts: ["tail", "chevron"] }, legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ======================= Hesperornis: a diving bird with a long toothed beak, a tiny stub of a wing, big feet kicking behind =======================
  const HESP_SKULL = skullOf(
    (k) => teeth(k, 10, -0.4, 38, -1.4, 1.9, -1) + shape(k, "M-1 0L46 -1.6C49 -0.6 48.4 1.4 45 2L6 4.4C1 4.4 -2 2.4 -1 0Z") + shadeLine(k, "M3 2.6Q22 3 44 0.4", 1.2),
    (k) => teeth(k, 10, 0.2, 40, -1.6, 1.9, 1) +
      shape(k, "M-5 -7C-5 -13 0 -16 6 -16C12 -16 18 -13 24 -10L48 -3.4C50.4 -2.4 50 -0.4 47.6 -0.2L2 0.4C-2 0 -5 -3 -5 -7Z") +
      shape(k, "M40 -5.6L48 -3.4C50.4 -2.4 50 -0.4 47.6 -0.2L40 0Z", k.bone2) +
      shadeLine(k, "M-1 -2Q20 -0.6 40 -1.4", 1.4) + suture(k, "M0 -13Q4 -15.6 9 -15.4M12 -14Q14 -9 12 -2.6") +
      socket(k, 4, -8.6, 3.6, 4) + hole(k, 22, -7.4, 4, 1.3, 10), 0, 0);
  // the leg kicked out behind: thigh, the long drumstick and foot bones, and the toes with their lobes of skin
  // (a short stout thigh, a longer shin, the foot bone, then three toes, each edged with round lobes of skin like a grebe's)
  const hLeg = (k, hp, kn, an, ft, far) => {
    const c = far ? k.far : k.bone, toes = [[-12, -9], [-14, 0], [-12, 9]];
    const lobes = toes.map(([x, y]) => [0.36, 0.74].map((t) => { const cx = f(ft[0] + x * t), cy = f(ft[1] + y * t), a = f((Math.atan2(y, x) * 180) / Math.PI), ry = 5 - t * 1.6;
      return `<ellipse cx="${cx}" cy="${cy}" rx="4" ry="${f(ry)}" transform="rotate(${a} ${cx} ${cy})" ` +
        (k.ghost ? `fill="none"/>` : `fill="${far ? "#d6b47e" : "#e4c38c"}" stroke="${k.O}" stroke-width="1.2"/>`); }).join("")).join("");
    return bone(k, hp[0], hp[1], kn[0], kn[1], 4.2, c) + bone(k, kn[0], kn[1], an[0], an[1], 3.6, c) + bone(k, an[0], an[1], ft[0], ft[1], 3, c, true) +
      lobes + digits(k, ft[0], ft[1], toes, 1.3, c) + toes.map(([x, y]) => knob(k, ft[0] + x, ft[1] + y, 1.3, c)).join("");
  };
  A.add("hesper", {
    box: [4, 34, 234, 78], pose: "swim",
    order: ["legFar", "tail", "spine", "ribs", "pelvis", "wing", "legNear", "neck", "skull"],
    parts: {
      tail: (k) => shape(k, "M44 64C43 59 48 57 52 59L54 64C51 67 46 67 44 64Z") + chain(k, [[50, 63], [58, 63], [66, 64]], 3, 3, 5.4, 0.5),
      spine: (k) => chain(k, [[66, 64], [98, 60], [130, 61]], 8, 6.6, 7.2, 0.6),
      ribs: (k) => ribs(k, [[66, 64], [98, 60], [130, 61]], [88, 96, 104, 112, 120, 126], [16, 20, 22, 21, 18, 13], 2.4),
      // the long narrow hips of a diver, the thigh joint set far back
      pelvis: (k) => birdPelvis(k, 52, 92, 62, 76, 66, 18),
      // all that was left of the wing: one little bone
      wing: (k) => bone(k, 126, 64, 113, 72.4, 3.4) + knob(k, 111.6, 73.2, 2),
      legFar: (k) => hLeg(k, [78, 66], [73, 73], [59, 72], [47, 69], true),
      legNear: (k) => hLeg(k, [74, 67], [68, 77], [54, 84], [42, 88]),
      neck: (k) => chain(k, [[130, 61], [146, 58], [160, 56], [174, 55], [186, 56]], 8, 6.4, 5, 0.4),
      skull: (k) => put(189, 60, 3, 1, HESP_SKULL(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["tail", "spine", "ribs", "pelvis", "wing"] }, legs: { parts: ["legFar", "legNear"] } },
  });

  // ======================= Brontosaurus: a heavy long-neck: a deep, thick neck with big ribs hanging under it, a whip tail =======================
  const BR_TAIL = [[2, 104], [30, 96], [62, 84], [94, 66], [120, 56]], BR_BACK = [[120, 56], [148, 52], [174, 60]];
  const BR_NECK = [[174, 60], [188, 48], [202, 38], [218, 30], [234, 25], [248, 24]];
  A.add("bronto", {
    box: [0, -4, 290, 134], toe: 125,
    order: ["legFar", "foreFar", "tail", "chevron", "spine", "ribs", "pelvis", "legNear", "foreNear", "neckRibs", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, BR_TAIL, 22, 1.4, 10.4, 0.5),
      chevron: (k) => chevrons(k, BR_TAIL, 9, 4, 9, 0.42, 0.92, 2),
      spine: (k) => chain(k, BR_BACK, 7, 11, 10.6, 1.3),
      ribs: (k) => ribs(k, BR_BACK, [128, 136, 144, 152, 160, 168], [28, 35, 39, 39, 35, 28], 3.4),
      pelvis: reuse("diplo", "pelvis"),
      legFar: (k) => leg(k, [128, 62], [132, 92], [128, 116], [140, 122], 11, true),
      legNear: (k) => leg(k, [120, 62], [124, 93], [119, 117], [131, 123], 11),
      foreFar: (k) => leg(k, [176, 66], [178, 95], [176, 117], [185, 122], 9.6, true),
      foreNear: (k) => leg(k, [168, 68], [170, 96], [167, 118], [177, 123], 9.6),
      neckRibs: (k) => deepNeck(k, BR_NECK, 12, 15, 9, 9),
      neck: (k) => chain(k, BR_NECK, 13, 15, 9, 0.6),
      skull: (k) => `<g transform="translate(-28 -12)">${D.diplo.parts.skull(k)}</g>`,
    },
    pieces: { skull: { parts: ["skull"] }, neck: { parts: ["neckRibs", "neck"] }, body: { parts: ["spine", "ribs", "pelvis"] },
      tail: { parts: ["tail", "chevron"] }, legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ======================= Mamenchisaurus: a neck about half its whole length, reaching far out in front =======================
  const MAM_TAIL = [[4, 106], [30, 100], [58, 90], [86, 76], [106, 67]], MAM_BACK = [[106, 67], [132, 61], [156, 64]];
  const MAM_NECK = [[156, 64], [176, 54], [198, 42], [220, 28], [242, 14], [264, 4], [286, 0]];
  A.add("mamenchi", {
    box: [0, -22, 326, 152], toe: 125,
    order: ["legFar", "foreFar", "tail", "chevron", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, MAM_TAIL, 17, 1.6, 9.6, 0.5),
      chevron: (k) => chevrons(k, MAM_TAIL, 8, 3.6, 8, 0.4, 0.92, 1.9),
      spine: (k) => chain(k, MAM_BACK, 7, 10.4, 10, 1.2),
      ribs: (k) => ribs(k, MAM_BACK, [114, 122, 130, 138, 146, 152], [26, 32, 35, 35, 31, 25], 3.2),
      pelvis: (k) => shape(k, "M92 66C96 56 114 54 123 61C122 71 115 77 107 77C98 76 92 72 92 66Z") + shadeLine(k, "M96 70Q107 75 119 69", 2) + suture(k, "M106 58Q109 66 106 74"),
      legFar: (k) => leg(k, [116, 72], [120, 98], [116, 118], [128, 123], 10, true),
      legNear: (k) => leg(k, [108, 72], [112, 99], [107, 119], [119, 124], 10),
      foreFar: (k) => leg(k, [158, 70], [161, 96], [159, 118], [169, 123], 9.2, true),
      foreNear: (k) => leg(k, [150, 72], [153, 97], [150, 119], [160, 124], 9.2),
      // nineteen long neck bones, with very long thin neck ribs overlapping underneath
      neck: (k) => neckRibs(k, MAM_NECK, 19, 10.6, 5.6) + chain(k, MAM_NECK, 19, 11.4, 5.8, 0.45),
      skull: (k) => put(288, 4, 18, 0.86, skullOf(
        (k2) => teeth(k2, 8, 0.4, 28, 0.2, 2.4, -1) + shape(k2, "M-1 0L30 0C32.6 2 31 5 27 6L4 7C0 7 -2 4 -1 0Z") + shadeLine(k2, "M3 4.4Q14 5.4 27 3.6", 1.4),
        (k2) => teeth(k2, 8, 0.6, 30, -0.6, 2.6, 1) +
          shape(k2, "M-6 -8C-6 -15 0 -19 7 -20C12 -23 18 -23 22 -20C26 -17 28 -13 30 -10L32 -6C34 -3 33 -1 30 0L2 1C-3 0 -6 -3 -6 -8Z") +
          shadeLine(k2, "M-2 -3Q12 -1 30 -3", 1.8) + suture(k2, "M-2 -13Q2 -17 8 -18M14 -18Q16 -11 14 -4") +
          socket(k2, 5, -11, 3, 3.4) + hole(k2, 19, -15, 4, 3, 20) + hole(k2, 13, -7, 2.4, 1.6) + hole(k2, 27, -7, 1.6, 1.2), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["skull"] }, neck: { parts: ["neck"] }, body: { parts: ["spine", "ribs", "pelvis"] },
      tail: { parts: ["tail", "chevron"] }, legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ======================= Cryolophosaurus: a tall furrowed crest running across the top of its head, over the eyes =======================
  const CRYO_SKULL = skullOf(
    (k) => teeth(k, 7, 0, 44, -2, 2.6, -1) + shape(k, "M-1 0L43 -2C50 -1 52 2 49 5C38 10 18 11 6 9.6C0 8.6 -2 4 -1 0Z") +
      shadeLine(k, "M4 6.4Q22 8.6 45 3.4", 2) + hole(k, 26, 4.4, 4.6, 1.4),
    (k) => teeth(k, 5, 0.4, 52, -4, 2.9, 1) +
      // the crest: a narrow upright comb standing right over the eye, its top edge in rounded scallops, furrowed up and down
      shape(k, "M-1.4 -23C-2 -28 -1.4 -32.4 0.4 -35C1.4 -36.8 3 -36.6 3.6 -35.4C4.6 -37.4 6.8 -37.4 7.6 -35.4C8.6 -37 10.8 -36.6 11.2 -34.6C12.4 -31 12.4 -27 11.6 -23Z") +
      shadeLine(k, "M2.2 -25L2.2 -33.4M5.6 -25.4L5.6 -34.4M9 -25.2L9.2 -33.2", 1.5) +
      shape(k, "M-7 -11C-6 -21 2 -26 12 -26C26 -26 40 -22 50 -16C55 -13 56.6 -9 55 -6C50 -3 40 -1.6 28 -1L2 0.4C-4 -1.4 -8 -5 -7 -11Z") +
      shadeLine(k, "M-2 -4Q14 -2 30 -2.6L53 -7") + suture(k, "M-2 -18Q2 -23 8 -24M32 -22Q34 -15 31 -8") +
      socket(k, 5, -15, 3.6, 5) + fen(k, "M15 -14C17 -19 26 -20 32 -17C33 -13 30 -9.6 24 -9.4C18 -9.4 14 -11 15 -14Z") +
      hole(k, 46, -12, 2, 1.4, -10) + hole(k, -3.4, -7, 1.8, 3), 0, 0);
  A.add("cryolo", thero({
    box: [0, 0, 244, 130],
    tail: [[[2, 90], [40, 82], [76, 72], [104, 64]], 14, 2.8, 9, 1],
    back: [[[104, 64], [130, 60], [152, 61]], 6, 9.6, 9, 1.2],
    ribs: [[112, 120, 128, 136, 144, 150], [20, 26, 29, 28, 23, 16], 2.8],
    gast: [120, 146, 87, 81, 6], hip: [110, 68, 0.95],
    legFar: [[116, 69], [129, 93], [124, 112], [128, 123], [140, 125], 9],
    legNear: [[108, 69], [118, 95], [108, 113], [110, 124], [122, 125], 9],
    armFar: (k) => arm(k, [154, 70], [158, 82], [166, 88], [[5.6, 0.6], [5.2, 3.4], [3.4, 5.2]], 3.2, k.far, 1.3),
    arm: (k) => arm(k, [149, 71], [153, 85], [162, 91], [[6.4, 1], [6, 4], [4, 6]], 3.6, null, 1.5),
    neck: [[[152, 61], [162, 54], [172, 49], [181, 47]], 4, 9, 7.6, 0.8],
    skull: (k) => put(183, 55, 4, 0.94, CRYO_SKULL(k)),
  }));
})();
