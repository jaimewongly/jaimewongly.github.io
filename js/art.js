// Cake Stacks art: every picture in the game is drawn here, so a new theme drops in by replacing
// this one file (and the colour variables at the top of css/style.css).
// PLACEHOLDER ART: flat cream, the house brown outline, pastel fills, simple shapes.
window.ART = (() => {
  "use strict";
  const NAME = "Cake Stacks";                     // the game's display name, used everywhere
  const TAG = "a cake-stacking logic puzzle";
  const O = "#7a4e32";
  // one frosting colour per cake height, so heights read by colour as well as size
  const FROST = ["", "#ffd6e0", "#ffe7a8", "#c9ecd2", "#cfe3ff", "#e5d4ff", "#ffd2b0", "#f6c9e8"];
  const SPONGE = "#f9e3c4";

  // A cake `h` tiers tall out of `n`, standing on a plate, in a 40 x 40 box.
  function cake(h, n) {
    const plateY = 35, top = 6, room = plateY - top, th = room / n;   // every tier is the same height
    let s = `<ellipse cx="20" cy="${plateY + 0.6}" rx="16" ry="2.6" fill="#fffaf3" stroke="${O}" stroke-width="1.6"/>`;
    for (let t = 0; t < h; t++) {
      const w = 28 - t * (16 / Math.max(1, n - 1)) * 0.9;            // each tier a little narrower
      const y = plateY - (t + 1) * th, x = 20 - w / 2;
      s += `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${th.toFixed(2)}" rx="${Math.min(2.4, th / 3).toFixed(2)}" fill="${SPONGE}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>`;
      // a frosting band along the top of each tier
      const fh = Math.max(1.4, th * 0.38);
      s += `<rect x="${(x + 0.75).toFixed(2)}" y="${(y + 0.75).toFixed(2)}" width="${(w - 1.5).toFixed(2)}" height="${fh.toFixed(2)}" rx="${Math.min(1.8, fh / 2).toFixed(2)}" fill="${FROST[h]}"/>`;
    }
    // a cherry on the very top
    const ty = plateY - h * th;
    s += `<circle cx="20" cy="${(ty - 2.2).toFixed(2)}" r="2.4" fill="#ff8a9a" stroke="${O}" stroke-width="1.3"/>`;
    return `<svg class="pc" viewBox="0 0 40 40" aria-hidden="true">${s}</svg>`;
  }

  // The house mascot for the header: a small smiling cake.
  function mascot() {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><g class="m-cake">
      <ellipse cx="20" cy="35.4" rx="15" ry="2.6" fill="#fffaf3" stroke="${O}" stroke-width="1.8"/>
      <rect x="7" y="20" width="26" height="15" rx="3" fill="${SPONGE}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M7.8 21.6c0-.9.6-1.6 1.6-1.6h21.2c1 0 1.6.7 1.6 1.6v3.2c-1.4 1.6-2.8 1.6-4.2 0-1.4 1.6-2.8 1.6-4.2 0-1.4 1.6-2.8 1.6-4.2 0-1.4 1.6-2.8 1.6-4.2 0-1.4 1.6-2.8 1.6-4.2 0Z" fill="${FROST[1]}"/>
      <rect x="11" y="10" width="18" height="10" rx="2.6" fill="${SPONGE}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="11.8" y="10.8" width="16.4" height="3.6" rx="1.6" fill="${FROST[3]}"/>
      <circle cx="20" cy="7.4" r="2.8" fill="#ff8a9a" stroke="${O}" stroke-width="1.6"/>
      <circle cx="15.4" cy="28" r="1.3" fill="${O}"/><circle cx="24.6" cy="28" r="1.3" fill="${O}"/>
      <path d="M18.4 30.2q1.6 1.4 3.2 0" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>
      <ellipse cx="12.6" cy="30.6" rx="1.8" ry="1.1" fill="#ffb0c0"/><ellipse cx="27.4" cy="30.6" rx="1.8" ry="1.1" fill="#ffb0c0"/>
    </g></svg>`;
  }

  // A customer's order bubble round the edge: the number of cakes they can see.
  // side 0 top, 1 right, 2 bottom, 3 left: the bubble's little tail points at the grid.
  // mood: "" waiting, "happy" their line is right, "worried" their line is full but wrong.
  function clue(num, side, mood) {
    const fill = mood === "happy" ? "#c9ecd2" : mood === "worried" ? "#ffd6da" : "#fffaf3";
    const tails = [
      "M16 30l4 6 4-6", "M10 16l-6 4 6 4", "M16 10l4-6 4 6", "M30 16l6 4-6 4"
    ];
    return `<svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="${tails[side]}" fill="${fill}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="6" y="6" width="28" height="28" rx="11" fill="${fill}" stroke="${O}" stroke-width="2"/>
      <text x="20" y="21" text-anchor="middle" dominant-baseline="central" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="600" font-size="19" fill="${O}">${num}</text>
    </svg>`;
  }

  // the little drawings in How to play: a row seen from the left
  function ruleRow(heights, n) { return heights.map(h => `<span class="mini">${cake(h, n)}</span>`).join(""); }

  return { NAME, TAG, FROST, cake, mascot, clue, ruleRow };
})();
