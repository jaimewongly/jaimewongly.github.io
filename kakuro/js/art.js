/* Dim Sums: every name, word and drawing that a theme would change lives here.
   Colours live in css/style.css under "theme colours". Flat fills, the house brown outline #7a4e32.
   Leelee (js/leelee.js) is the host; the dim sum come from js/dimsum.js. */
window.ART = (function () {
  "use strict";
  const D = window.DIMSUM, L = window.LEELEE;
  const KINDS = D.kinds;
  return {
    name: "Dim Sums",                 // the one display name
    tag: "little sums, freshly steamed",
    host: "Leelee",
    winTitle: "Every sum adds up!",
    winText: (time) => `Solved in ${time}.`,
    making: "Steaming a new puzzle…",
    // the title plate corner: a little bundle of dim sum (Leelee hosts elsewhere)
    ornament: () => `<svg viewBox="0 0 76 62" aria-hidden="true">` +
      `<svg x="0" y="17" width="44" height="44" viewBox="0 0 60 60">${D.inner("bao")}</svg>` +
      `<svg x="32" y="14" width="44" height="44" viewBox="0 0 60 60">${D.inner("siumai")}</svg>` +
      `<svg x="15" y="0" width="46" height="46" viewBox="0 0 60 60">${D.inner("hargow")}</svg></svg>`,
    // the win card: three dim sum, fresh from the steamer, each hopping in turn (friends stay off the win cards: Jaime, 2026-12-27)
    winArt: () => `<svg class="dims" viewBox="0 6 172 56" aria-hidden="true">` +
      [["hargow", 0], ["siumai", 56], ["bao", 112]].map(([k, x], i) => `<g transform="translate(${x} 0)"><g class="wa-t${i + 1}">${D.inner(k)}</g></g>`).join("") + `</svg>`,
    // how to play: Leelee says hello
    howArt: () => L.svg("a", "idle", { vb: "0 20 210 230" }),
    // one dim sum for a blank square; picked by square so the board stays the same each time
    blankFood: (i) => { const h = (Math.imul(i + 1, 2654435761) ^ (Math.imul(i + 1, 2654435761) >>> 15)) >>> 0; return D.svg(KINDS[h % KINDS.length], { face: false }); },
    food: (k, face = true) => D.svg(k, { face }),
    kinds: KINDS,
    steamer: () => D.svg("steamer"),
    favicon: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">${D.inner("hargow", { face: true })}</svg>`),
  };
})();
