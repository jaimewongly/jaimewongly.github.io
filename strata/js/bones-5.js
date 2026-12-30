/* Strata skeletons, group 5 (see bones.js for the kit and the def format): fifteen more from the Cretaceous.
 * Daspletosaurus, Giganotosaurus, Baryonyx, Deinonychus, Ornithomimus, Chasmosaurus, Centrosaurus, Pachyrhinosaurus,
 * Corythosaurus, Maiasaura, Ouranosaurus, Patagotitan, Quetzalcoatlus, Elasmosaurus, Deinosuchus.
 * It borrows the earlier groups' helpers (K.g1 ... K.g4) and, where the real bones are the same, a few of their parts. */
(() => {
  "use strict";
  const A = window.STRATA_ART, K = A.kit, D = A.DEFS;
  const { f, tube, bone, chain, neckRibs, ribs, leg, shape, hole, socket, suture, shadeLine, teeth, skullOf, digits, LW } = K;
  const { hip, tleg, gastralia, fan, raptorLeg } = K.g1;
  const { spike, scute, frill, claw } = K.g2;
  const { chevrons, skin, sail, paddle } = K.g3;
  const { xp, xf, taper } = K.g4;
  // a drawing in its own frame: moved to (x, y), turned a degrees, scaled s
  const put = (x, y, a, s, svg) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})${s && s !== 1 ? ` scale(${s})` : ""}">${svg}</g>`;
  const fen = (k, d) => `<path d="${d}" fill="${k.hole}"/>`;
  const knob = (k, x, y, r, c) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c || k.bone}" stroke="${k.O}" stroke-width="1.2"/>`;
  const dots = (k, list, r = 1.2) => list.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${k.bone2}"/>`).join("");
  const reuse = (id, name) => (k) => D[id].parts[name](k);

  // ---------- a two-legged meat-eater's body, from a few numbers (the layout of Albertosaurus and Allosaurus) ----------
  // o: tail [pts, n, w0, w1, spike], back [pts, n, w0, w1, spike], ribs [xs, lens, w], gast [x0, x1, y0, y1, n],
  //    hip [x, y, s], legFar / legNear [hip, knee, ankle, foot, toe, w], arm / armFar (k) => svg,
  //    neck [pts, n, w0, w1, spike], skull (k) => svg, extra: { name: fn } drawn where order puts it
  function thero(o) {
    const parts = {
      tail: (k) => chain(k, ...o.tail),
      spine: (k) => chain(k, ...o.back),
      ribs: (k) => ribs(k, o.back[0], ...o.ribs),
      belly: (k) => gastralia(k, ...o.gast),
      armFar: o.armFar, arm: o.arm,
      pelvis: (k) => hip(k, ...o.hip),
      legFar: (k) => (o.legFn || tleg)(k, ...o.legFar, true),
      legNear: (k) => (o.legFn || tleg)(k, ...o.legNear),
      neck: (k) => chain(k, ...o.neck),
      skull: o.skull,
    };
    Object.assign(parts, o.extra || {});
    return {
      toe: 125, box: o.box,
      order: o.order || ["legFar", "armFar", "tail", "spine", "ribs", "belly", "arm", "pelvis", "legNear", "neck", "skull"],
      parts,
      pieces: o.pieces || { skull: { parts: ["neck", "skull"] }, body: { parts: ["armFar", "spine", "ribs", "belly", "arm"] },
        tail: { parts: ["tail"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
    };
  }
  // an arm: upper arm, forearm, the hand's fingers (tips [[dx, dy]...]) each ending in a round claw nub
  const arm = (k, s, e, w, tips, bw, c, nub = 1.7) => bone(k, s[0], s[1], e[0], e[1], bw, c) + bone(k, e[0], e[1], w[0], w[1], bw * 0.8, c) +
    digits(k, w[0], w[1], tips, bw * 0.48, c) + tips.map(([x, y]) => knob(k, w[0] + x, w[1] + y, nub, c)).join("");

  // ======================= Daspletosaurus: a heavy tyrannosaur, a deep bumpy head, tiny two-fingered arms =======================
  const DASPLE_SKULL = skullOf(
    (k) => teeth(k, 7, 0, 42, -1.4, 3.4, -1) + shape(k, "M-1 0L41 -1.4C49 -0.6 51 3 48 7C37 14 17 15 6 12C0 10 -2.4 4 -1 0Z") +
      shadeLine(k, "M5 8Q22 11 43 5", 2.2) + hole(k, 26, 5, 5, 1.8),
    (k) => teeth(k, 5, 1, 53, -5, 3.6, 1) +
      shape(k, "M-9 -14C-9 -29 3 -36 19 -35.4C34 -34.8 46 -30 52 -23.4C55 -20 56 -14 55.2 -6C50.6 -2.4 40 -0.8 26 -0.4L2 1.2C-6 -1 -9.4 -7 -9 -14Z") +
      // the rough bumps along the top of the snout, the horn-like bump in front of the eye and the boss behind it
      dots(k, [[24, -33.6], [29, -32.6], [34, -31.2], [39, -29.4], [44, -27]], 1.4) +
      shape(k, "M5 -33C7 -39.4 12.6 -41.6 16.6 -39.6C18 -37 16.6 -34.4 14 -33.4Z", k.bone2) +
      shape(k, "M-5 -26C-4 -31.4 0 -33.4 3.4 -32C4.4 -29.4 2.6 -26.6 -0.4 -25.4Z", k.bone2) +
      shadeLine(k, "M-2 -5.4Q14 -2.6 28 -3.6L53 -8") + suture(k, "M0 -28Q6 -33 13 -33.4M18 -33Q21 -24 18 -15M36 -30Q34 -24 37 -19M24 -33.6Q38 -31 52 -22") +
      socket(k, 5, -19, 5.2, 7.2) + fen(k, "M17 -18C19 -23.4 28 -25.4 35 -22.6C36.4 -17.4 33 -12.6 27 -12C20.6 -11.6 16.4 -14 17 -18Z") +
      hole(k, 51, -17, 2.6, 1.7, -10) + hole(k, -4, -9, 2, 3.4), 0, 0);
  A.add("dasple", thero({
    box: [0, 0, 244, 130],
    tail: [[[4, 92], [40, 80], [76, 66], [106, 56]], 13, 3.4, 11.2, 1],
    back: [[[106, 56], [132, 51], [158, 51]], 6, 12, 11, 1.5],
    ribs: [[115, 123, 131, 139, 147, 155], [23, 31, 35, 34, 29, 20], 3.4],
    gast: [122, 151, 88, 80, 6], hip: [112, 62, 1.1],
    legFar: [[117, 62], [119, 93], [106, 111], [103, 123], [115, 125], 11],
    legNear: [[110, 62], [128, 88], [128, 109], [134, 123], [147, 125], 11],
    armFar: (k) => bone(k, 162, 67, 164, 73, 3.2, k.far, true) + bone(k, 164, 73, 168, 75, 2.4, k.far, true) + digits(k, 168, 75, [[3, -0.6], [2.6, 1.6]], 1.4, k.far),
    arm: (k) => bone(k, 157, 67, 159.6, 74, 3.6, null, true) + bone(k, 159.6, 74, 164.6, 76.6, 2.8, null, true) + digits(k, 164.6, 76.6, [[3.6, -0.8], [3.2, 1.8]], 1.6),
    neck: [[[158, 51], [168, 44], [178, 39]], 3, 11.6, 10.6, 1],
    skull: (k) => put(181, 47, 2, 0.84, DASPLE_SKULL(k)),
  }));

  // ======================= Giganotosaurus: huge and long, a long low head with a bumpy ridge, small three-fingered arms =======================
  const GIGA_SKULL = skullOf(
    (k) => teeth(k, 7, 0, 52, -2, 2.8, -1) + shape(k, "M-1 0L50 -1.8C58 -1 60 2 57 5C44 10 20 11.6 6 10C0 9 -2 4 -1 0Z") +
      shadeLine(k, "M5 7Q26 9.6 53 3.6", 2) + hole(k, 30, 5, 6, 1.6),
    (k) => teeth(k, 5, 0.4, 61, -5, 3, 1) +
      shape(k, "M-8 -12C-7 -22 2 -27 14 -27L30 -25C44 -23 56 -19 62 -13L63 -7C58 -3 46 -1.6 34 -1.2L2 0.4C-5 -1.6 -9 -6 -8 -12Z") +
      // the low bumpy ridge along the snout and the little brow horn
      shape(k, "M18 -25.4C20 -29 24 -29 26 -26.2C28 -29.6 32 -29.6 34 -25.8C36 -29 40 -28.6 42 -24.6C44 -27.4 48 -26.8 50 -23Z", k.bone2) +
      shape(k, "M5 -26C6 -31.4 10.6 -33.4 14 -32C15 -29.4 13.4 -27 11 -26Z", k.bone2) +
      shadeLine(k, "M-2 -4.6Q14 -2 30 -2.6L60 -7") + suture(k, "M-2 -20Q4 -25 11 -25.6M16 -25Q19 -17 16 -10M40 -22Q38 -16 41 -11") +
      socket(k, 4, -16, 3.8, 5.4) + fen(k, "M18 -15C20 -20 30 -22 38 -19.6C40 -15 37 -10 30 -9.6C22 -9.4 17 -11.6 18 -15Z") +
      hole(k, 47, -13, 3, 1.6, -6) + hole(k, 59.6, -12, 2, 1.4, -10) + hole(k, -4, -7, 1.8, 3), 0, 0);
  A.add("giga", thero({
    box: [0, 0, 262, 130],
    tail: [[[2, 92], [40, 82], [76, 70], [104, 62]], 14, 3, 10, 1.1],
    back: [[[104, 62], [130, 56], [154, 58]], 6, 10.6, 9.8, 1.8],
    ribs: [[113, 121, 129, 137, 145, 151], [22, 29, 32, 31, 26, 19], 3.2],
    gast: [120, 148, 90, 82, 6], hip: [110, 68, 1.05],
    legFar: [[116, 69], [132, 93], [132, 111], [138, 123], [150, 125], 10],
    legNear: [[108, 69], [110, 98], [97, 113], [95, 123], [107, 125], 10],
    armFar: (k) => arm(k, [157, 71], [161, 82], [169, 86], [[5, 0.4], [4.6, 3], [3, 4.6]], 3.6, k.far, 1.4),
    arm: (k) => arm(k, [151, 72], [155, 85], [164, 90], [[6, 0.6], [5.6, 3.6], [3.6, 5.6]], 4.2, null, 1.6),
    neck: [[[154, 58], [165, 52], [176, 48], [184, 47]], 4, 10, 8.6, 0.9],
    skull: (k) => `<g transform="translate(185 53) rotate(3) scale(1.2 0.92)">${GIGA_SKULL(k)}</g>`,
  }));

  // ======================= Baryonyx: a long crocodile snout with a rosette at the tip, and the great thumb claw =======================
  const BARY_SKULL = skullOf(
    (k) => teeth(k, 8, 0, 50, -2, 2, -1) + teeth(k, 58, -3.2, 71, -3, 2.2, -1) +
      shape(k, "M-1 0L50 -2Q58 -2.8 64 -3.6L71 -3.4C75 -2.4 74.6 1 70 2L8 6C2 6 -2 3 -1 0Z") + shadeLine(k, "M5 3.6Q36 2.6 70 -0.4", 1.6) + hole(k, 9, 2.6, 3, 1),
    (k) => teeth(k, 6, 0, 50, -2.6, 2, 1) + teeth(k, 61, -4.6, 72, -4.8, 2.4, 1) +
      shape(k, "M-6 -9C-6 -17 2 -22 10 -22C16 -22 20 -19 26 -16L56 -13L60 -14.4C66 -16 72 -15 74 -11C75.6 -7.6 73 -4.4 68 -4.6L62 -5Q56 -3 50 -2.6L4 0C-2 0 -6 -4 -6 -9Z") +
      // the little crest on the snout
      shape(k, "M28 -15.6C30 -20.6 36.6 -21.4 40 -18C39 -15.8 35.6 -14.8 32 -14.8Z", k.bone2) +
      shadeLine(k, "M-1 -4.4Q24 -2.6 50 -4L70 -7") + suture(k, "M0 -17Q5 -21 11 -20.6M16 -19Q19 -13 17 -6M52 -12.6Q53 -9 51 -6") +
      socket(k, 7, -13, 3.6, 4.2) + hole(k, 21, -10, 3.6, 1.8, -6) + hole(k, 40, -10, 4, 1.2, 4) + hole(k, 70, -10, 1.4, 1), 0, 0);
  // the big arm: thick bones and the huge hooked thumb claw (rounded at the tip), two small fingers
  const baryArm = (k, s, c, sz = 1) => {
    const [x, y] = s;
    return bone(k, x, y, x + 5 * sz, y + 16 * sz, 5.4 * sz, c) + tube(k, `M${f(x + 5 * sz)} ${f(y + 16 * sz)}L${f(x + 2 * sz)} ${f(y + 13 * sz)}`, 3 * sz, c) +
      bone(k, x + 5 * sz, y + 16 * sz, x + 15 * sz, y + 22 * sz, 4.4 * sz, c) + digits(k, x + 15 * sz, y + 22 * sz, [[6 * sz, 3 * sz], [4 * sz, 6 * sz]], 2.2 * sz, c) +
      tube(k, `M${f(x + 15 * sz)} ${f(y + 22 * sz)}L${f(x + 19 * sz)} ${f(y + 19 * sz)}`, 3.6 * sz, c) +
      claw(k, x + 19 * sz, y + 19 * sz, 16 * sz, 12 * sz, 8.4 * sz, 4.4 * sz, c);
  };
  A.add("baryonyx", thero({
    box: [0, 0, 272, 130],
    tail: [[[2, 90], [40, 82], [76, 72], [106, 64]], 14, 3, 9.8, 1],
    back: [[[106, 64], [134, 60], [160, 62]], 7, 10.4, 9.8, 1.4],
    ribs: [[114, 122, 130, 138, 146, 154], [21, 28, 31, 31, 27, 19], 3],
    gast: [122, 152, 90, 84, 6], hip: [112, 68, 1],
    legFar: [[118, 69], [130, 94], [124, 112], [128, 123], [140, 125], 9.8],
    legNear: [[110, 69], [120, 96], [110, 113], [112, 124], [124, 125], 9.8],
    armFar: (k) => baryArm(k, [164, 72], k.far, 0.86),
    arm: (k) => baryArm(k, [157, 74], null),
    neck: [[[160, 62], [172, 58], [184, 56], [194, 56]], 4, 9.4, 8.4, 0.6],
    skull: (k) => put(197, 62, 4, 1, BARY_SKULL(k)),
  }));

  // ======================= Deinonychus: a big raptor, a deep straight head, long clawed hands, the "terrible claw" =======================
  const DEINO_SKULL = skullOf(
    (k) => teeth(k, 6, 0, 41, -3.4, 2.2, -1) + shape(k, "M-1 0L40 -3.6C45.6 -3 46.4 -0.6 44 1C33 5 16 7 5 6.4C0 6 -2 3 -1 0Z") +
      shadeLine(k, "M4 4.4Q22 5.4 42 0", 1.8) + hole(k, 18, 3, 4.4, 1.2),
    (k) => teeth(k, 5, 0, 44, -4, 2.5, 1) +
      shape(k, "M-7 -10C-6 -18 1 -22 10 -22C20 -22 30 -19 40 -16C46 -14 49 -11 48 -8C46 -5.4 40 -4 32 -3.4L2 0C-3 -1 -7.6 -4.4 -7 -10Z") +
      shadeLine(k, "M-2 -3.6Q14 -1.4 30 -3L46 -6") + suture(k, "M-2 -16Q3 -20.4 10 -20.6M14 -20Q16 -13 13.6 -5.6M34 -16.6Q33 -12 35 -8") +
      socket(k, 4, -13, 4.4, 5) + fen(k, "M16 -12C17.6 -16 25 -17 30 -15C31 -12 28.6 -9 24 -8.8C19 -8.6 15.4 -9.6 16 -12Z") +
      hole(k, 43.4, -10, 2.2, 1.3, -6) + hole(k, -3.4, -7, 1.6, 2.6), 0, 0);
  // a long hand folded like a wing, with three big hooked claws (round-tipped)
  const deinoArm = (k, s, e, w, c) =>
    bone(k, s[0], s[1], e[0], e[1], 4.4, c) + bone(k, e[0], e[1], w[0], w[1], 3.6, c) +
    [[9, 1, 7, 9], [8, 4.6, 5.4, 9], [5, 7, 3, 8]].map(([dx, dy, cx, cy]) => tube(k, `M${f(w[0])} ${f(w[1])}L${f(w[0] + dx)} ${f(w[1] + dy)}`, 2, c) +
      claw(k, w[0] + dx, w[1] + dy, cx, cy, 3.6, -1.6, c)).join("");
  A.add("deinony", thero({
    box: [-4, 0, 244, 130],
    // the raptor leg, with the big curved second-toe claw drawn large and raised (its tip rounded)
    legFn: (k, hp, kn, an, ft, toe, w, far) => raptorLeg(k, hp, kn, an, ft, w, far) + claw(k, ft[0] + 6, ft[1] - 12, 15, 10, 6.8, 4.4, far ? k.far : k.bone),
    tail: [[[2, 74], [52, 69], [102, 63]], 15, 2.8, 9.4, 0.5],
    back: [[[102, 63], [128, 60], [152, 61]], 6, 10, 9.4, 1.2],
    ribs: [[111, 119, 127, 135, 143, 149], [20, 26, 29, 28, 24, 17], 3],
    gast: [118, 146, 89, 82, 6], hip: [108, 68, 1],
    legFar: [[115, 69], [127, 93], [120, 110], [124, 121], 0, 9.6],
    legNear: [[107, 69], [118, 94], [110, 111], [114, 122], 0, 9.6],
    armFar: (k) => deinoArm(k, [153, 70], [146, 86], [160, 92], k.far, true),
    arm: (k) => deinoArm(k, [148, 71], [140, 88], [156, 96], null),
    neck: [[[152, 61], [160, 54], [168, 48], [177, 45]], 4, 9, 7.6, 0.7],
    skull: (k) => put(181, 51, 2, 1, DEINO_SKULL(k)),
    extra: { tailRods: (k) => `<path d="M8 72.6L96 62.4M10 75.6L94 65.4" stroke="${k.bone2}" stroke-width="1" stroke-linecap="round" fill="none"/>` },
    order: ["legFar", "armFar", "tail", "tailRods", "spine", "ribs", "belly", "arm", "pelvis", "legNear", "neck", "skull"],
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["armFar", "spine", "ribs", "belly", "arm"] },
      tail: { parts: ["tail", "tailRods"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
  }));

  // ======================= Ornithomimus: built like an ostrich: long legs and neck, a small toothless beaked head =======================
  const ORNI_SKULL = skullOf(
    (k) => shape(k, "M-1 0L34 -0.6C36 0.6 35 2.2 32 2.6L4 4.4C0 4.4 -2 2.4 -1 0Z") + shape(k, "M22 -0.4L34 -0.6C36 0.6 35 2.2 32 2.6L22 3.4Z", k.bone2) +
      shadeLine(k, "M3 2.6Q14 2.8 24 1.6", 1.2),
    (k) => shape(k, "M-5 -6C-5 -13 0 -16 7 -16C13 -16 18 -13 22 -10L36 -4.6C38 -3.4 37.6 -1.6 35 -1.2L2 0.4C-2.6 0 -5 -2.6 -5 -6Z") +
      shape(k, "M23 -9.4L36 -4.6C38 -3.4 37.6 -1.6 35 -1.2L21 -0.6C23.4 -3.6 24 -6.6 23 -9.4Z", k.bone2) +
      shadeLine(k, "M-2 -2.4Q10 -0.4 22 -1.4", 1.6) + suture(k, "M-2 -11Q2 -14.6 7 -15M12 -14.4Q14 -9 12 -3") +
      socket(k, 4, -8, 4.4, 4.6) + hole(k, 16, -6, 2.4, 1.4, -10) + hole(k, 27, -5.4, 1.6, 0.9, 14), 0, 0);
  const orniArm = (k, s, e, w, c, prints) => (prints ? fan(k, [e, w], 6, 146, 166, 10, 15) : "") + arm(k, s, e, w, [[10, 2.4], [10.6, 5.4], [8.4, 8]], 3.2, c, 1.3);
  A.add("ornitho", thero({
    box: [0, 0, 240, 130],
    tail: [[[2, 80], [40, 77], [76, 73], [102, 70]], 16, 2, 7.2, 0.8],
    back: [[[102, 70], [124, 68], [144, 70]], 6, 7.8, 7.2, 1],
    ribs: [[110, 117, 124, 131, 138], [15, 19, 21, 19, 15], 2.4],
    gast: [114, 136, 88, 86, 5], hip: [104, 73, 0.86],
    legFar: [[109, 74], [124, 92], [114, 113], [121, 123], [134, 125], 7.6],
    legNear: [[102, 74], [116, 94], [104, 114], [109, 124], [122, 125], 7.6],
    armFar: (k) => orniArm(k, [145, 75], [150, 89], [161, 96], k.far, false),
    arm: (k) => orniArm(k, [141, 76], [145, 91], [156, 99], null, true),
    neck: [[[144, 70], [152, 62], [158, 52], [162, 42], [168, 34], [176, 30]], 7, 8.4, 6.2, 0.5],
    skull: (k) => put(180, 35, 6, 1, ORNI_SKULL(k)),
  }));

  // ---------- the horned dinosaurs share Styracosaurus's walking body; their heads and frills are their own ----------
  const STY = (n) => reuse("styraco", n);
  const ceraBody = (skull, frillFn, extraOrder) => ({
    box: [0, -14, 244, 144], toe: 124,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "frill", "skull"],
    parts: { tail: STY("tail"), spine: STY("spine"), ribs: STY("ribs"), pelvis: STY("pelvis"), legFar: STY("legFar"), legNear: STY("legNear"),
      foreFar: STY("foreFar"), foreNear: STY("foreNear"), neck: STY("neck"), frill: frillFn, skull },
    pieces: { skull: { parts: ["neck", "frill", "skull"] }, body: { parts: ["foreFar", "spine", "ribs", "foreNear"] },
      tail: { parts: ["legFar", "tail", "pelvis", "legNear"] } },
  });
  const ceraJaw = (k, dx = 0) => teeth(k, 202, 66.6, 216 + dx, 66.2, 2, -1) + shape(k, `M195 66L${229 + dx} 65C${232 + dx} 67 ${231 + dx} 70 ${227 + dx} 71L203 74C197 74 193 70 195 66Z`) +
    shadeLine(k, `M201 71.4Q213 72 ${225 + dx} 69.4`, 2);

  // ======================= Chasmosaurus: a long, wide frill with two big windows, short brow horns =======================
  A.add("chasmo", ceraBody(
    skullOf((k) => ceraJaw(k, 4),
      (k) => shape(k, "M176 50C180 41 194 39 206 42C220 45.6 232 52 238 59C239.4 62.4 236 65 231 65L200 66.4C186 66 174 61 176 50Z") +
        shape(k, "M231 57C237 58 240.6 62 239.4 66.4L232 66.6Z", k.bone2) +
        spike(k, 222, 48.6, -76, 9, 7, k.bone, 0, false) + spike(k, 198.6, 42.4, -84, 11, 5.6, k.bone, -0.6) +
        shadeLine(k, "M182 61Q198 64 214 63.4L232 62.6") + suture(k, "M184 46Q190 42 198 43M212 46Q216 54 214 60") +
        socket(k, 197.6, 51, 4.4, 5.4) + hole(k, 230, 57, 2, 1.6) + hole(k, 213, 55, 3.4, 2.2, -10), 197, 67),
    // the frill: a long shield sweeping up and back from the skull, two big windows, a knobbly back edge
    (k) => {
      const o = { x: 186, y: 50, a: -158 };
      const rim = [[48, -15.6], [51.6, -8.6], [53, -1.4], [53, 6], [52, 12.4]].map(([x, y]) => { const p = xp(o, x, y); return knob(k, p[0], p[1], 2.6, k.bone2); }).join("");
      const w1 = xp(o, 29, -6.2), w2 = xp(o, 29, 6.4);
      return rim + shape(k, xf("M-2 -12C14 -14 32 -16 46 -17C51 -17.4 54 -14 54 -10L53.6 -1L54.6 9C55 14 52 16.6 47 16L-2 11Z", o), k.bone2) +
        `<path d="${xf("M6 -10C20 -12 32 -13.4 44 -14M48.6 -9L48 -1L49 8M8 8.6C22 10 34 11.6 44 12.6", o)}" fill="none" stroke="${k.ghost ? k.bone : "#d8bb8a"}" stroke-width="2.6" stroke-linecap="round"/>` +
        hole(k, f(w1[0]), f(w1[1]), 13, 4.2, -158) + hole(k, f(w2[0]), f(w2[1]), 13, 4, -158);
    }));

  // ======================= Centrosaurus: one long nose horn curving forward, two hooks over a short frill =======================
  A.add("centro", ceraBody(
    skullOf((k) => ceraJaw(k),
      (k) => shape(k, "M178 50C182 40 196 38 208 42C220 46 230 54 234 61C235 64 232 66 228 66L200 66.4C186 66 176 61 178 50Z") +
        shape(k, "M228 58C233 59 236 62 235 66L229 67Z", k.bone2) +
        spike(k, 219, 48, -64, 32, 9, k.bone, 5) + spike(k, 200, 42.4, -76, 6, 5, k.bone, 0, false) +
        shadeLine(k, "M184 61Q198 64 214 63.4L230 62.6") + suture(k, "M186 46Q192 42 200 43M212 46Q216 54 214 60") +
        socket(k, 199.6, 51, 4.4, 5.4) + hole(k, 226, 57, 2, 1.6) + hole(k, 211, 55, 3, 2.2, -10), 197, 67),
    // a short round frill; two hooks on its top edge curl forward and down over it
    (k) => spike(k, 167, 25.4, 22, 15, 5, k.bone2, -4.4) + spike(k, 176.4, 22.6, 32, 13, 4.6, k.bone2, -4) +
      frill(k, 180, 43, 19, 20, 88, 330, 8, 186, 51) + hole(k, 173, 37, 4.4, 3.2, -30)));

  // ======================= Pachyrhinosaurus: a great flat bony boss on the nose instead of a horn, spikes on the frill =======================
  A.add("pachyrhino", ceraBody(
    skullOf((k) => ceraJaw(k),
      (k) => shape(k, "M178 50C182 40 196 38 208 42C220 46 230 54 234 61C235 64 232 66 228 66L200 66.4C186 66 176 61 178 50Z") +
        shape(k, "M228 58C233 59 236 62 235 66L229 67Z", k.bone2) +
        // the thick rough boss over the nose and the smaller one over the eyes
        shape(k, "M205 46C207 40.4 218 38.6 226 42.4C230 44.4 231.6 48 229.6 51.4L209 51C204.6 50.4 203.6 48.2 205 46Z", k.plate) +
        dots(k, [[211, 44], [217, 42.6], [223, 44], [214, 47.6], [220, 47.2], [226, 48]], 1.3) + shadeLine(k, "M207 49Q218 50.2 228 49.6", 1.4) +
        shape(k, "M190 42.6C191 38.4 197 36.6 201 39.4C202 41.6 200.4 43.4 197.6 44Z", k.plate) +
        shadeLine(k, "M184 61Q198 64 214 63.4L230 62.6") + suture(k, "M212 52Q215 56 214 60") +
        socket(k, 197.6, 51, 4.4, 5.4) + hole(k, 226, 56.6, 2, 1.6) + hole(k, 211, 56, 3, 2.2, -10), 197, 67),
    // the frill, with two long spikes curving up and back from its top and a short one at the back
    (k) => spike(k, 172, 25, -78, 22, 6.4, k.bone2, 4) + spike(k, 164, 29.6, -116, 18, 6, k.bone2, 3) + spike(k, 160.6, 39, -168, 10, 5, k.bone2, 1) +
      frill(k, 180, 42, 20, 21, 88, 330, 8, 186, 50) + hole(k, 172, 36, 4.6, 3.4, -30)));

  // ---------- the duckbills share Edmontosaurus's body ----------
  const ED = (n) => reuse("edmonto", n);
  const duckParts = (skull, more) => Object.assign({ tail: ED("tail"), spine: ED("spine"), ribs: ED("ribs"), pelvis: ED("pelvis"), legFar: ED("legFar"), legNear: ED("legNear"),
    foreFar: ED("foreFar"), foreNear: ED("foreNear"), neck: ED("neck"), skull }, more || {});
  const duckJaw = (k) => teeth(k, 194, 59.4, 218, 58.6, 1.3, -1) + shape(k, "M186 59L226 58C230 59.6 229 63 224 64L196 66.6C189 67 184 63.6 186 59Z") + shadeLine(k, "M191 63.4Q206 65 222 61.6", 1.8);

  // ======================= Corythosaurus: the tall, thin, rounded crest of hollow bone =======================
  A.add("corytho", {
    box: [0, 0, 258, 130], toe: 124,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: duckParts(skullOf((k) => duckJaw(k),
      (k) => teeth(k, 195, 58.6, 218, 57.8, 1.3, 1) +
        // the crest: a tall, thin, rounded half-dish of hollow bone (like a cassowary's), rising from the top of the snout
        // and leaning back over the eyes; the nose passages loop up through it, and its rim is thicker bone
        // the crest: a tall, thin, rounded half-disc of hollow bone (like a cassowary's) standing on top of the skull,
        // its front edge sweeping up from the snout; the eye and jaw sit below it and the duckbill reaches out in front.
        // The nose passages loop up through it.
        shape(k, "M199 44C196 31 200 17 211 11.6C221 7 230 13 232 23C233.4 31 236 38 241 46Z") +
        `<path d="M201.4 38C200.4 29 204 19.4 211.6 15.4" fill="none" stroke="${k.bone2}" stroke-width="2.2" stroke-linecap="round"/>` +
        `<path d="M236 46Q229.6 38 228 28Q225.6 18.6 217 19Q209.6 21 210.6 30Q211.6 38 218 43" fill="none" stroke="${k.hole}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
        shape(k, "M182 50C182 43.4 189 40.4 198 40.6L214 42.6C222 44 228 46 234 48L242 47.6C249 47.6 252 51 252 55.4C252 60 248 62.4 243 62L224 60.4L198 61C188 61.4 182 57 182 50Z") +
        shape(k, "M234 48L242 47.6C249 47.6 252 51 252 55.4C252 60 248 62.4 243 62L234 61.2C238 57 238 52 234 48Z", k.bone2) +
        shadeLine(k, "M187 55.4Q204 58.4 222 56.8") + suture(k, "M206 44Q208 49 205 54") +
        socket(k, 197, 48, 3.8, 4.2) + hole(k, 230, 52, 2.4, 1.3, 8) + hole(k, 186, 49, 2, 3), 188, 59)),
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["spine", "ribs"] }, tail: { parts: ["tail"] },
      legs: { parts: ["legFar", "foreFar", "pelvis", "legNear", "foreNear"] } },
  });

  // ======================= Maiasaura: a broad flat bill, a little bony bump over the eyes, and its nest of eggs =======================
  A.add("maia", {
    box: [0, 0, 258, 130], toe: 124,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull", "nest"],
    parts: duckParts(skullOf((k) => duckJaw(k),
      (k) => teeth(k, 195, 58.6, 218, 57.8, 1.3, 1) +
        shape(k, "M182 50C182 42 189 38.4 198 38.6L212 41C222 42.6 230 45 236 46.4L242 46C249 46.4 252 50 252 55C252 60 247.6 62.4 242 62L224 60.4L198 61C188 61.4 182 57 182 50Z") +
        shape(k, "M236 46.4L242 46C249 46.4 252 50 252 55C252 60 247.6 62.4 242 62L235 61.4C239 57 239 51 236 46.4Z", k.bone2) +
        // the solid little crest between the eyes
        shape(k, "M195 40C196 33.6 201 30.4 206 32C207.6 35 205.4 38.6 202 40.6Z", k.bone2) +
        shadeLine(k, "M187 55.4Q204 58.4 222 56.8") + suture(k, "M188 43Q194 39.4 201 40M206 41Q208 47 205 54") +
        socket(k, 196, 47, 3.8, 4.2) + hole(k, 234, 50.6, 4, 1.5, 8) + hole(k, 186, 48, 2.2, 3.2), 188, 59), {
      // the nest: a low mound of earth round a clutch of eggs, by its front feet
      nest: (k) => shape(k, "M188 125C190 118 198 114.6 214 114.6C230 114.6 238 118 240 125Z", k.plate) +
        [[200, 114.6], [208.6, 112.2], [217.4, 111.6], [226.2, 113]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.2" ry="5.8" fill="${k.ghost ? k.bone : "#f6ead2"}" stroke="${k.O}" stroke-width="1.3"/>` +
          (k.ghost ? "" : `<path d="M${x - 1.8} ${y - 2.6}Q${x - 1} ${y - 4} ${x + 0.4} ${y - 4.4}" stroke="#fffaf0" stroke-width="1.2" fill="none" stroke-linecap="round"/>`)).join("") +
        shape(k, "M186 125C190 119.6 200 118.4 214 118.4C228 118.4 238 119.6 242 125Z", k.plate) + shadeLine(k, "M194 122Q214 119.4 234 122", 1.6),
    }),
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["spine", "ribs"] }, legs: { parts: ["tail", "legFar", "foreFar", "pelvis", "legNear", "foreNear"] },
      nest: { parts: ["nest"] } },
  });

  // ======================= Ouranosaurus: an Iguanodon cousin with a tall sail along its back =======================
  const IG = (n) => reuse("iguano", n);
  const OUR_SAIL = [[56, 78], [80, 68], [104, 58], [132, 52], [162, 60]];
  A.add("ourano", {
    box: [0, -2, 254, 132], toe: 124,
    order: ["legFar", "foreFar", "sail", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: { tail: IG("tail"), spine: IG("spine"), ribs: IG("ribs"), pelvis: IG("pelvis"), legFar: IG("legFar"), legNear: IG("legNear"), foreFar: (k) => `<g transform="translate(7 0)">${IG("foreFar")(k)}</g>`, foreNear: (k) => `<g transform="translate(7 0)">${IG("foreNear")(k)}</g>`, neck: IG("neck"),
      sail: (k) => sail(k, OUR_SAIL, [8, 12, 17, 22, 27, 32, 36, 39, 40, 40, 38, 35, 31, 26, 20, 13], 3.2, 0.06, 1.6),
      skull: skullOf((k) => teeth(k, 197, 60.4, 220, 59.2, 1.8, -1) + shape(k, "M188 60L236 57.6C239.4 59.4 237.6 62.8 233 63.8L202 67.4C193 67.8 186 64.6 188 60Z") + shadeLine(k, "M193 64Q210 65 230 61.6", 1.8) +
          shape(k, "M226 58.2L238 57.6C239 60 237 62.6 233.4 63.4L226 63.6Z", k.bone2),
        (k) => teeth(k, 198, 59.6, 220, 58.4, 1.8, 1) +
          shape(k, "M179 50C178 42 184 37 194 36.4L214 38C226 39.6 238 42.6 246 46.4C250.6 48.6 251.4 53 248 55.4L232 58L200 61C188 61 179 57.6 179 50Z") +
          // the long flat snout ends in a broad duck-like bill; two little bumps sit in front of the eyes
          shape(k, "M233 42.4C241 41.4 250 42.6 253 46.4C256 50.4 254.4 55.4 249 56.6L234 57.6C238 53.4 238 47.4 233 42.4Z", k.bone2) +
          shape(k, "M205 37.6C206 32.4 211 30.6 214.4 33C215 35.6 212.8 37.6 210 38.4Z", k.bone2) +
          shadeLine(k, "M185 55.4Q204 58.4 222 57.4L236 55.4") + suture(k, "M186 41Q192 37.4 200 37.8M204 37.4Q207 45 204 53M220 39.4Q223 46 220 53") +
          socket(k, 196.6, 46.4, 4, 4.6) + hole(k, 212, 48.6, 2.6, 1.6, -8) + hole(k, 234, 48.6, 4.4, 1.8, 14) + hole(k, 186, 47.6, 2.4, 3.2), 190, 60),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, sail: { parts: ["sail"] }, body: { parts: ["spine", "ribs"] }, tail: { parts: ["tail"] },
      legs: { parts: ["legFar", "foreFar", "pelvis", "legNear", "foreNear"] } },
  });

  // ======================= Patagotitan: a giant titanosaur, a deep chest, the long neck held up, a short broad head =======================
  const PAT_TAIL = [[4, 104], [30, 98], [58, 87], [90, 72], [116, 61]], PAT_BACK = [[116, 61], [146, 52], [178, 56]];
  const PAT_NECK = [[178, 56], [196, 44], [214, 33], [232, 24], [250, 17], [266, 13], [278, 12]];
  A.add("patago", {
    box: [0, -4, 314, 134], toe: 125,
    order: ["legFar", "foreFar", "tail", "chevron", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, PAT_TAIL, 18, 1.8, 11, 0.5),
      chevron: (k) => chevrons(k, PAT_TAIL, 8, 4, 9, 0.4, 0.92, 2.2),
      spine: (k) => chain(k, PAT_BACK, 7, 14, 13, 1.3),
      ribs: (k) => ribs(k, PAT_BACK, [122, 130, 138, 146, 154, 162, 170], [36, 45, 50, 51, 48, 41, 31], 4),
      pelvis: (k) => shape(k, "M102 62C106 51 126 49 136 57C135 68 127 75 118 75C108 74 101 69 102 62Z") + shadeLine(k, "M106 67Q118 72 131 66", 2.4) + suture(k, "M117 53Q120 62 117 71"),
      legFar: (k) => leg(k, [128, 68], [133, 97], [129, 117], [141, 122], 15, true),
      legNear: (k) => leg(k, [117, 68], [121, 98], [116, 118], [128, 123], 15),
      foreFar: (k) => leg(k, [180, 64], [183, 94], [181, 117], [190, 122], 13.6, true),
      foreNear: (k) => leg(k, [170, 66], [172, 96], [169, 118], [179, 123], 13.6),
      neck: (k) => neckRibs(k, PAT_NECK, 14, 17, 8.4) + chain(k, PAT_NECK, 14, 17, 8.4, 0.55),
      skull: (k) => put(282, 16, 12, 1, skullOf(
        (k2) => teeth(k2, 14, -0.6, 27, -1.6, 1.8, -1) + shape(k2, "M-1 0L28 -2C30.6 -0.6 29 2 25 2.6L4 4C0 4 -2 2 -1 0Z") + shadeLine(k2, "M3 2.4Q14 3 26 0.6", 1.3),
        (k2) => teeth(k2, 14, -1.6, 28, -2.6, 1.9, 1) +
          shape(k2, "M-6 -8C-6 -15 0 -19.4 7 -19C12 -18.6 16 -15.6 20 -12.4L28 -8.4C31.4 -6.4 31.2 -3.2 28 -2.4L2 0.4C-3 0 -6 -3 -6 -8Z") +
          shadeLine(k2, "M-2 -3Q12 -1 28 -4.6", 1.6) + suture(k2, "M-2 -14Q2 -18 7 -18.4M10 -17Q12 -11 10 -5") +
          socket(k2, 3, -10.4, 2.8, 3.2) + hole(k2, 15, -13, 3.2, 1.6, 30) + hole(k2, 22, -8, 2.4, 1.1, 20), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["skull"] }, neck: { parts: ["neck"] }, body: { parts: ["spine", "ribs", "pelvis"] },
      tail: { parts: ["tail", "chevron"] }, legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ======================= Quetzalcoatlus: standing on all fours like a giraffe, wings folded, a giant beak =======================
  // a folded front limb: the upper arm, the long forearm, the very long hand bone down to the little fingers on the ground,
  // and the great wing finger folded back up from the knuckle, its tip high over the back
  const quetzArm = (k, s, e, w, kn, tip, c) => {
    const m1 = [kn[0] + (tip[0] - kn[0]) * 0.3, kn[1] + (tip[1] - kn[1]) * 0.3 - 1], m2 = [kn[0] + (tip[0] - kn[0]) * 0.62, kn[1] + (tip[1] - kn[1]) * 0.62 - 2];
    return bone(k, kn[0], kn[1], m1[0], m1[1], 5.6, c) + bone(k, m1[0], m1[1], m2[0], m2[1], 4.6, c) + bone(k, m2[0], m2[1], tip[0], tip[1], 3.6, c, true) +
      bone(k, s[0], s[1], e[0], e[1], 7.6, c) + bone(k, e[0], e[1], w[0], w[1], 6, c) + bone(k, w[0], w[1], kn[0], kn[1], 4.4, c) +
      digits(k, kn[0], kn[1], [[5, 5.6], [7.6, 5.4], [9.4, 4.4]], 1.8, c) + knob(k, kn[0], kn[1], 3.6, c);
  };
  A.add("quetzal", {
    box: [0, -18, 250, 148], toe: 125,
    order: ["fold", "armFar", "legFar", "tail", "spine", "ribs", "pelvis", "legNear", "neck", "armNear", "skull"],
    parts: {
      tail: (k) => chain(k, [[78, 72], [90, 69]], 3, 2.4, 3.6, 0),
      spine: (k) => chain(k, [[90, 69], [108, 64], [128, 58]], 7, 6.6, 8.4, 0.8),
      ribs: (k) => ribs(k, [[90, 69], [108, 64], [128, 58]], [100, 107, 114, 121], [13, 17, 18, 15], 2.6) +
        shape(k, "M112 80C118 77 132 76 138 79C137 83 133 86.4 128 88C124 89.4 120 89.6 118 88.4C116.4 86 114 84 112 82.4Z") + shadeLine(k, "M116 82Q126 83 135 80", 1.4),
      pelvis: (k) => shape(k, "M84 68C86 62 100 61 106 65C105 71 99 75 92 75C86 74 83 72 84 68Z") + shadeLine(k, "M87 71Q94 73.6 102 69", 1.4) + hole(k, 95, 70.4, 2, 1.6),
      legFar: (k) => tleg(k, [97, 71], [104, 92], [96, 113], [99, 123], [110, 125], 6, true),
      legNear: (k) => tleg(k, [93, 72], [98, 94], [88, 114], [90, 124], [101, 125], 6.2),
      armFar: (k) => bone(k, 130, 60, 122, 76, 7.2, k.far) + bone(k, 122, 76, 146, 92, 5.6, k.far) + bone(k, 146, 92, 150, 117, 4.2, k.far) + digits(k, 150, 117, [[5, 5.6], [7.6, 5.4]], 1.8, k.far),
      armNear: (k) => quetzArm(k, [127, 63], [117, 79], [138, 96], [141, 118], [100, 66], k.bone),
      // the folded wing's skin, pressed in the stone between the folded finger and the arm
      fold: (k) => skin(k, "M141 118L120 92L100 66Q112 64 122 66L127 63L117 79L138 96Z"),
      // the long stiff neck, held up high
      neck: (k) => chain(k, [[128, 58], [140, 44], [152, 30], [162, 16], [170, 4]], 7, 8.6, 7, 0.3),
      // the huge head: a long, straight, pointed toothless beak and a low crest at the back
      skull: (k) => put(171, 4, 24, 1, skullOf(
        (k2) => shape(k2, "M-1 0L56 -1.4C60 -1.4 61 0.6 58 1.8L6 5.4C1 5.4 -2 3 -1 0Z") + shadeLine(k2, "M4 3Q30 2.4 56 0.4", 1.4),
        (k2) => shape(k2, "M-4 -6C-6 -11 -4 -17 2 -19C8 -21 14 -18 18 -14L57 -3C61 -3 62.6 -0.6 59 0L2 0.6C-1 0.4 -3 -2 -4 -6Z") +
          // the crest, a low rounded blade on the back of the head
          shape(k2, "M-3 -14C-8 -20 -8 -27 -3 -29C2 -30 7 -25 9 -18Z", k2.bone2) +
          shadeLine(k2, "M0 -2.6Q30 -2 56 -1.4", 1.4) + suture(k2, "M2 -16Q6 -18 10 -16.4M14 -14Q16 -9 14 -4") +
          socket(k2, 3, -10, 3, 3.6) + hole(k2, 22, -7.4, 8, 1.8, 14), 0, 0)(k)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, wings: { parts: ["fold", "armFar", "armNear"] },
      body: { parts: ["legFar", "tail", "spine", "ribs", "pelvis", "legNear"] } },
  });

  // ======================= Elasmosaurus: the longest neck of any sea reptile, on a plesiosaur's body =======================
  const PL = (n) => reuse("plesio", n);
  const ELA_NECK = [[124, 70], [150, 60], [176, 50], [202, 42], [228, 36], [254, 32], [280, 30], [300, 30]];
  A.add("elasmo", {
    box: [0, 2, 336, 134], pose: "swim",
    order: ["hindFar", "foreFar", "tail", "spine", "ribs", "belly", "hindNear", "foreNear", "neck", "skull"],
    parts: {
      tail: PL("tail"), spine: PL("spine"), ribs: PL("ribs"), belly: PL("belly"), hindFar: PL("hindFar"), hindNear: PL("hindNear"), foreFar: PL("foreFar"), foreNear: PL("foreNear"),
      neck: (k) => neckRibs(k, ELA_NECK, 30, 10, 4.6) + chain(k, ELA_NECK, 30, 10, 4.6, 0.4),
      skull: (k) => `<g transform="translate(69 -6)">${D.plesio.parts.skull(k)}</g>`,
    },
    pieces: { skull: { parts: ["skull"] }, neck: { parts: ["neck"] }, body: { parts: ["spine", "ribs", "belly", "tail"] },
      flippers: { parts: ["hindFar", "foreFar", "hindNear", "foreNear"] } },
  });

  // ======================= Deinosuchus: a giant alligator cousin: low and sprawling, bony back armour, a broad toothy head =======================
  const DEI_BACK = [[86, 96], [124, 91], [160, 94]], DEI_TAIL = [[2, 114], [26, 112], [56, 106], [86, 96]];
  A.add("deinosuchus", {
    box: [0, 20, 250, 110], toe: 125,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull", "armour"],
    parts: {
      tail: (k) => chain(k, DEI_TAIL, 16, 2.4, 9.4, 0.5) + chevrons(k, DEI_TAIL, 10, 3, 7, 0.3, 0.92, 1.6),
      spine: (k) => chain(k, DEI_BACK, 9, 9.6, 9.4, 0.4),
      ribs: (k) => ribs(k, DEI_BACK, [94, 102, 110, 118, 126, 134, 142, 150], [11, 15, 17, 18, 18, 17, 15, 11], 2.8) + gastralia(k, 104, 146, 115, 114, 7),
      pelvis: (k) => shape(k, "M84 98C86 92 98 91 104 95C103 102 98 106 92 106C86 105 83 102 84 98Z") + shadeLine(k, "M87 101Q94 104 101 99", 1.8),
      // sprawling legs: knees and elbows out to the side, so from the side they look short, the feet flat
      legFar: (k) => leg(k, [100, 99], [114, 106], [112, 119], [124, 123], 8, true),
      legNear: (k) => leg(k, [93, 100], [108, 108], [105, 120], [118, 124], 8.4),
      foreFar: (k) => leg(k, [158, 100], [146, 106], [149, 119], [158, 123], 7, true),
      foreNear: (k) => leg(k, [152, 101], [139, 108], [142, 120], [152, 124], 7.4),
      neck: (k) => chain(k, [[160, 94], [168, 94]], 2, 9.4, 9.2, 0.4),
      // rows of keeled bony plates along the back and tail
      armour: (k) => [[30, 106.4], [44, 103.4], [58, 99.6], [72, 95], [86, 90], [98, 87.4], [110, 85.6], [122, 85], [134, 85.4], [146, 87], [158, 88.6]].map(([x, y], i) =>
        scute(k, x, y, 4.4 + Math.min(i, 5) * 0.3, 2.8, -6 + i * 1.2)).join(""),
      skull: skullOf((k) => teeth(k, 178, 101.4, 232, 101, 2.8, -1) + shape(k, "M168 101L234 100.6C239 101.6 239 105 235 106.4L182 109.4C172 110 166 106 168 101Z") +
          shadeLine(k, "M172 105Q200 106.6 232 104", 1.8) + hole(k, 178, 104.4, 4, 1.2),
        (k) => teeth(k, 176, 100.6, 234, 99.6, 3, 1) +
          shape(k, "M165 95C164 88 170 84 178 84C186 84 192 86 198 88L226 90.4C232 90 238 91 241 94C243 97 241.6 99.8 238 100.4L176 101.4C169 101.4 165.6 99 165 95Z") +
          // the bulb at the tip of the snout, the bony brow
          shape(k, "M226 90.4C232 89.6 238 90.6 241 94C243 97 241.6 99.8 238 100.4L228 100.6C231 97.4 230 93 226 90.4Z", k.bone2) +
          dots(k, [[184, 90], [192, 90.4], [200, 91.4], [208, 92.4], [216, 92.6]], 1.1) +
          shadeLine(k, "M169 98Q200 99.6 236 98") + suture(k, "M172 87Q176 85 182 85.4M188 86Q190 92 188 98M210 90Q211 94 210 98") +
          socket(k, 179, 89.4, 3.4, 3.2) + hole(k, 236, 93.4, 1.8, 1.4) + hole(k, 170, 92, 2, 1.6), 168, 101),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, armour: { parts: ["armour"] }, body: { parts: ["legFar", "foreFar", "spine", "ribs", "pelvis", "legNear", "foreNear"] },
      tail: { parts: ["tail"] } },
  });
  // shared with group 6
  K.g5 = { put, knob, dots, thero, arm };
})();
