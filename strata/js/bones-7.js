/* Strata skeletons, group 7 (see bones.js for the kit and the def format). It borrows the earlier groups' helpers (K.g1 ... K.g5). */
(() => {
  "use strict";
  const A = window.STRATA_ART, K = A.kit, D = A.DEFS;
  const { f, tube, bone, chain, neckRibs, ribs, leg, shape, hole, socket, suture, shadeLine, teeth, skullOf, digits, along, LW } = K;
  const { hip, tleg, gastralia, fan, plumes, raptorLeg } = K.g1;
  const { spike, scute, frill, plate, claw, foot, leg3, BOR_LEG } = K.g2;
  const { chevrons, skin, sail, foil, paddle, eyeRing } = K.g3;
  const { ivory, taper, back, scap, pelvis, hind, fore, pillar, pad, crest } = K.g4;
  const { put, knob, dots, thero, arm } = K.g5;
  const fen = (k, d) => `<path d="${d}" fill="${k.hole}"/>`;
  const reuse = (id, name) => (k) => D[id].parts[name](k);

})();
