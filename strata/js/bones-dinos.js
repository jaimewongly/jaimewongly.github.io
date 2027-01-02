/* Strata skeletons: the six dinosaurs that came over from Hoodoo Digs (retired 2027-01-01): T. rex, Triceratops,
 * Ankylosaurus, Brachiosaurus, Stegosaurus and Parasaurolophus. They keep Hoodoo Digs' own drawings (dino-art.js,
 * window.FOSSIL_ART.DINO) and piece ids ("trex-skull", "stego-body" ...), so a fossil found in the old game is still
 * found. Needs dino-art.js and bones.js loaded first. */
(() => {
  "use strict";
  const A = window.STRATA_ART, F = window.FOSSIL_ART;
  if (!A || !F || !F.DINO) return;
  ["trex", "trike", "ankylo", "brachio", "stego", "para"].forEach((id) => {
    const D = F.DINO[id]; if (!D) return;
    A.add(id, { box: F.skelBox(id), toe: 126, order: F.ORDER, parts: D.parts, pieces: D.pieces });
  });
})();
