/* Strata skeletons: the six dinosaurs that came over from Hoodoo Digs (retired 2027-01-01): T. rex, Triceratops,
 * Ankylosaurus, Brachiosaurus, Stegosaurus and Parasaurolophus. They keep Hoodoo Digs' own drawings (dino-art.js,
 * window.FOSSIL_ART.DINO) and piece ids ("trex-skull", "stego-body" ...), so a fossil found in the old game is still
 * found. Needs dino-art.js and bones.js loaded first. */
(() => {
  "use strict";
  const A = window.STRATA_ART, F = window.FOSSIL_ART;
  if (!A || !F || !F.DINO) return;
  // the other finds (ammonite, amber, gems, geodes, Western and lost finds): Hoodoo Digs' drawings, drawn through the same
  // find()/box() as the creatures' pieces (STRATA_FINDS, creatures.js, is loaded after this file, so it is looked up late)
  const isItem = (id) => { const S = window.STRATA_FINDS; return !!(S && S.SPOT && (S.ITEM[id] || S.SPOT[id])); };
  const find0 = A.find, box0 = A.box;
  A.find = (id, o) => (isItem(id) ? F.find(id, o) : find0(id, o));
  A.box = (id, o) => (isItem(id) ? F.box(id, o) : box0(id, o));
  ["trex", "trike", "ankylo", "brachio", "stego", "para"].forEach((id) => {
    const D = F.DINO[id]; if (!D) return;
    A.add(id, { box: F.skelBox(id), toe: 126, order: F.ORDER, parts: D.parts, pieces: D.pieces });
  });
})();
