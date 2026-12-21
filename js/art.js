// All the look-and-words of the theme, in one place: one-eyed blob monsters (Jaime's pick, theme C).
// House style: flat fills, the warm brown outline, dot pupils and pink cheeks; no gradients or gloss.
// The game's name lives here once (also update <title> and the og tags in index.html if it changes).
window.THEME = (() => {
  "use strict";
  const O = "#7a4e32";

  // each monster colour: its fill once finished, a light tint while it's being painted, and a deeper shade for fur, stripes and spots
  const colours = [
    { fill: "#c5e8a6", light: "#d9efc4", deep: "#a2d47d" },   // green
    { fill: "#dccff0", light: "#e6dcf5", deep: "#bea9e4" },   // lavender
    { fill: "#ffd2a8", light: "#ffdcbc", deep: "#f6b37c" },   // peach
    { fill: "#b5e5da", light: "#cbede4", deep: "#8bcfbe" },   // mint
    { fill: "#fbe7a0", light: "#fcedb4", deep: "#efcf66" },   // lemon
    { fill: "#ffc9d6", light: "#ffd6e0", deep: "#f6a2b7" },   // pink
  ];

  // the win textures, drawn as repeating flat patterns in the deeper shade (board units: one square is 10)
  const textures = [
    (c) => `<pattern id="ID" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${c.fill}"/><circle cx="2.6" cy="2.8" r="1.35" fill="${c.deep}"/><circle cx="7.6" cy="7.4" r="1.7" fill="${c.deep}"/><circle cx="7.9" cy="1.9" r=".7" fill="${c.deep}"/></pattern>`,   // spots
    (c) => `<pattern id="ID" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="${c.fill}"/><rect width="2.3" height="6" fill="${c.deep}"/></pattern>`,   // stripes
    (c) => `<pattern id="ID" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${c.fill}"/><path d="M.9 3.4l.8-1.5.8 1.5M3.9 6.2l.8-1.5.8 1.5" fill="none" stroke="${c.deep}" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round"/></pattern>`,   // fur tufts
    (c) => `<pattern id="ID" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="${c.fill}"/><path d="M-.2 3.4l1.3-1.3 1.4 1.3 1.3-1.3 1.4 1.3" fill="none" stroke="${c.deep}" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/></pattern>`,   // zigzags
    (c) => `<pattern id="ID" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c.fill}"/><path d="M2 2.6c-.5-.7-1.6-.3-1.4.5.1.6 1.4 1.4 1.4 1.4s1.3-.8 1.4-1.4c.2-.8-.9-1.2-1.4-.5Z" fill="${c.deep}"/><circle cx="6" cy="6.3" r=".6" fill="${c.deep}"/></pattern>`,   // little hearts
  ];

  // a blob monster with a wobbly bottom, for the plate and the ribbon (fits a 44 x 36 box)
  const blob = (col) =>
    `<path d="M9 33V18.5a13 13 0 0 1 26 0V33c-2.2 1.6-4.3 1.6-6.5 0s-4.3-1.6-6.5 0-4.3 1.6-6.5 0-4.3-1.6-6.5 0Z" fill="${col}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<g class="eye-blink"><circle cx="22" cy="17.5" r="5.6" fill="#fffdf8" stroke="${O}" stroke-width="1.8"/><circle cx="22.6" cy="18" r="2.6" fill="${O}"/></g>` +
    `<ellipse cx="14.6" cy="24.6" rx="2" ry="1.2" fill="#ffb0c0"/><ellipse cx="29.4" cy="24.6" rx="2" ry="1.2" fill="#ffb0c0"/>` +
    `<path d="M19.8 26.4q1.1 1.3 2.2 0 1.1 1.3 2.2 0" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;

  return {
    name: "Monster Mix-Up",
    tag: "a spin-symmetry puzzle",
    colours,
    textures,
    outline: O,
    words: {
      winTitle: "Monsters made!",
      winSubs: ["Every monster is in one piece.", "A whole gang of happy monsters.", "Fur, stripes and spots all round.", "Not a square left over."],
      startTip: "Tap a monster's eye to choose it, then tap or drag over empty squares to make it bigger.",
    },

    // title plate ornament: a little blob monster that bobs and blinks
    ornament() { return `<svg viewBox="0 0 44 36" aria-hidden="true"><g class="bob">${blob(colours[0].fill)}</g></svg>`; },
    ribbonArt() { return `<svg viewBox="0 0 44 36" aria-hidden="true"><g class="bob">${blob(colours[1].fill)}</g></svg>`; },

    favicon: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 36">${blob(colours[0].fill)}</svg>`),
  };
})();
