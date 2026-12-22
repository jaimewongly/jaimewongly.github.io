// Balloon Heights art: every picture in the game is drawn here, so a new theme drops in by replacing
// this one file (and the colour variables at the top of css/style.css).
// PLACEHOLDER ART: flat fills, the house brown outline, pastel balloons, simple shapes.
window.ART = (() => {
  "use strict";
  const NAME = "Balloon Heights";                 // the game's display name, used everywhere (working name)
  const TAG = "a sky-high logic puzzle";
  const O = "#7a4e32";
  // one colour per height, so heights read by colour as well as by how high they fly
  const ENV = ["", "#ffc79e", "#ffe38a", "#bde8a8", "#9fded3", "#a9d2f5", "#ff9f8a", "#ffcf5c"];
  const STRIPE = ["", "#fff1e2", "#fff6d2", "#e8f7df", "#e0f6f2", "#e3f0fd", "#ffe0d8", "#fff0c4"];
  const BASKET = "#d9a46a";

  // One balloon, envelope top at y = ty, in a 40-unit box. sw: outline width.
  function balloonShape(ty, h, label, sw = 1.6) {
    const R = 10, cy = ty + R, by = ty + 2 * R + 2.6;       // envelope centre and bottom tip
    const env = `M20 ${by} C13.2 ${by - 4} ${20 - R} ${cy + 4.2} ${20 - R} ${cy} A${R} ${R} 0 1 1 ${20 + R} ${cy} C${20 + R} ${cy + 4.2} 26.8 ${by - 4} 20 ${by} Z`;
    const stripe = `M20 ${ty} C15.6 ${ty + 4} 15.6 ${by - 5} 20 ${by} C24.4 ${by - 5} 24.4 ${ty + 4} 20 ${ty} Z`;
    return `<path d="${env}" fill="${ENV[h]}"/>
      <path d="${stripe}" fill="${STRIPE[h]}"/>
      <path d="${env}" fill="none" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M17 ${by - 1.4} L18.2 ${by + 2.6} M23 ${by - 1.4} L21.8 ${by + 2.6}" stroke="${O}" stroke-width="${(sw * 0.75).toFixed(2)}" stroke-linecap="round"/>
      <rect x="17.2" y="${by + 2.4}" width="5.6" height="4.2" rx="1.2" fill="${BASKET}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${label ? `<text x="20" y="${cy + 0.8}" text-anchor="middle" dominant-baseline="central" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="600" font-size="12.5" fill="${O}">${label}</text>` : ""}`;
  }

  // A balloon at height h out of n: higher heights fly higher in the square.
  function balloon(h, n) {
    const low = 6.6, high = 0.4;                            // envelope top for height 1 and for height n
    const ty = n > 1 ? low - (h - 1) * (low - high) / (n - 1) : high;
    // a soft shadow on the ground: smaller the higher it flies
    const rx = n > 1 ? 6.5 - (h - 1) * 4 / (n - 1) : 4;
    return `<svg class="pc" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="38.2" rx="${rx.toFixed(2)}" ry="1.3" fill="#000" opacity=".08"/><g class="bl">${balloonShape(ty, h, h)}</g></svg>`;
  }

  // a small balloon for the number keys: always in the middle
  function key(h) { return `<svg class="pc" viewBox="6 -1 28 37" aria-hidden="true">${balloonShape(1, h, "")}</svg>`; }

  // An arrow between two squares, pointing at the higher balloon. dir: "up" | "down" | "left" | "right".
  // state: "" | "bad" (the two balloons there break it) | "ok" (both filled and right)
  function arrow(dir, state) {
    const rot = { up: 0, right: 90, down: 180, left: 270 }[dir];
    const fill = state === "bad" ? "#ffb8b0" : "#fffaf3";
    return `<svg viewBox="0 0 20 20" aria-hidden="true"><g transform="rotate(${rot} 10 10)">
      <path d="M10 3.2 L16 11.2 H12.4 V16.6 H7.6 V11.2 H4 Z" fill="${fill}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    </g></svg>`;
  }

  // The little balloon on the title plate (it bobs).
  function mascot() {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><g class="m-bal">${balloonShape(1, 6, "", 2.2)}</g></svg>`;
  }

  // the win card: three balloons in a row
  function win() {
    return `<svg viewBox="0 0 72 40" aria-hidden="true">
      <g transform="translate(-4 7) scale(.8)">${balloonShape(2, 2, "", 2)}</g>
      <g transform="translate(16 0) scale(.9)">${balloonShape(1, 6, "", 2)}</g>
      <g transform="translate(40 8) scale(.8)">${balloonShape(1, 5, "", 2)}</g>
    </svg>`;
  }

  // a flat cloud for the sky behind
  function cloud(w) {
    return `<svg viewBox="0 0 60 26" width="${w}" aria-hidden="true"><path d="M8 22a7 7 0 0 1 2-13.6A10 10 0 0 1 28 5a9 9 0 0 1 15 4 7 7 0 0 1 9 13Z" fill="#ffffff" stroke="#d6e8f2" stroke-width="2" stroke-linejoin="round"/></svg>`;
  }

  return { NAME, TAG, ENV, balloon, key, arrow, mascot, win, cloud };
})();
