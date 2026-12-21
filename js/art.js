// Masyu art: EVERYTHING the game looks like lives here, so a theme (chunky beads, flower lei,
// blimp route...) can drop in later by swapping this one file (and the colours in css/style.css :root).
// Placeholder look: flat cream board, warm-brown #7a4e32 outlines, pastel fills. No gradients, gloss or blur.
(function () {
  "use strict";
  const O = "#7a4e32";

  const ART = {
    // the game's display name: the one place to change it (page title and title plate read it)
    NAME: "Masyu",
    TAG: "a bead loop logic puzzle",
    // words the game uses for its pieces, so a theme can rename them (e.g. "flowers", "beacons")
    words: { light: "white bead", dark: "black bead", lights: "white beads", darks: "black beads", beads: "beads", loop: "loop" },
    winTitle: "Loop complete!",
    loading: "Stringing new beads…",

    colors: {
      outline: O,
      board: "#fffaf3",
      gridLine: "#f0e2d0",
      dot: "#e3cdb4",
      lineCore: "#ff9fb2",       // the drawn loop: a pink tube with a brown outline
      lineWin: "#ffd45e",        // the loop turns gold when it's finished
      lightBead: "#fffaf3",
      darkBead: "#6f5b86",
      good: "#bfe8b4",           // a bead that is happy (its rule is met)
      bad: "#ffb0c0",            // a rule break, when "Show rule breaks" is on
      hint: "#ffd45e",
    },

    // the loop's drawing widths (board units: one cell is 40)
    lineOuter: 11.5,
    lineInner: 6.6,

    // one bead at (x, y), r = radius. type 1 light, 2 dark
    bead(type, x, y, r) {
      const c = ART.colors;
      if (type === 1) {
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.lightBead}" stroke="${O}" stroke-width="2.4"/>` +
          `<circle cx="${x}" cy="${y}" r="${(r * 0.3).toFixed(2)}" fill="none" stroke="${O}" stroke-width="1.5" opacity=".35"/>`;
      }
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.darkBead}" stroke="${O}" stroke-width="2.4"/>` +
        `<circle cx="${x}" cy="${y}" r="${(r * 0.3).toFixed(2)}" fill="${O}" opacity=".45"/>`;
    },

    // a "no line here" mark
    cross(x, y) {
      const k = 4.2;
      return `<path d="M${x - k} ${y - k}L${x + k} ${y + k}M${x + k} ${y - k}L${x - k} ${y + k}" stroke="${O}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`;
    },

    // the title plate's small ornament: a short swaying string of beads
    ornament() {
      return `<svg viewBox="0 0 40 40"><g class="orn-swing">
        <path d="M20 2 C 12 14, 10 22, 13 34" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="16.5" cy="12" r="5" fill="#ff9fb2" stroke="${O}" stroke-width="1.8"/>
        <circle cx="12.6" cy="22.5" r="5" fill="${ART.colors.lightBead}" stroke="${O}" stroke-width="1.8"/>
        <circle cx="13.4" cy="33" r="5" fill="${ART.colors.darkBead}" stroke="${O}" stroke-width="1.8"/></g></svg>`;
    },

    // a tiny favicon-style bead for the mode cards and the win card
    winArt() {
      return `<svg viewBox="0 0 80 50" aria-hidden="true">
        <path d="M8 40 C 20 8, 60 8, 72 40" fill="none" stroke="${O}" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M8 40 C 20 8, 60 8, 72 40" fill="none" stroke="${ART.colors.lineWin}" stroke-width="3" stroke-linecap="round"/>
        ${ART.bead(1, 18, 23, 7)}${ART.bead(2, 40, 14.5, 7)}${ART.bead(1, 62, 23, 7)}</svg>`;
    },
  };
  window.ART = ART;
})();
