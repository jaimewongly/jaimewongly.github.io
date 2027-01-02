// Tartlet: Camel, the game's buddy (the drawings of the tart itself are in js/tart-art.js).
// He's the closet's Camel exactly: the house mascot kit (js/mascots.js) with his spec (js/camel.js), bare, as the cast
// draws him (the old postal cap and satchel went with the post office, 2027-01-02).
// pose: "idle" | "wave" | "cheer" | "think" (the kit raises one arm: wave and cheer both use it)
(() => {
  "use strict";
  const O = "#7a4e32";
  function camel(pose = "idle", opt = {}) {
    const up = pose === "wave" || pose === "cheer";
    return window.MASCOTS.build(window.CAMELS.a, up ? "tada" : "idle", { vb: "0 0 200 250", mood: pose === "cheer" || opt.happy ? "happy" : "idle" });
  }
  window.ART = { O, camel };
})();
