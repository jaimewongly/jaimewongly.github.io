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
    winText: (time) => `Solved in ${time}. Leelee saved you a har gow.`,
    making: "Steaming a new puzzle…",
    // the title plate corner: Leelee peeking in, head and bow
    ornament: () => L.svg("a", "idle", { vb: "22 28 156 168", noItem: true }),
    // the win card: Leelee cheering with her chopsticks
    winArt: () => L.svg("a", "tada", { vb: "0 20 210 230" }),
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
