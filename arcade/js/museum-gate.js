/* Cozy Arcade Museum: who may see it.
 *
 * Everyone, on the website and in the app alike (Jaime, 2026-12-25: released on the website too; until then it was
 * app only). Kept as a file so museum.js and older links still find window.COZY_MUSEUM.
 * The same rule is written out in town-art.js (museumOn), which the Dress-Up Closet loads on its own: keep them in step.
 *
 * Sets window.COZY_MUSEUM = { on, q } (q is always "" now: no test switch is needed to get in). */
(function () {
  "use strict";
  window.COZY_MUSEUM = { on: true, q: "" };
})();
