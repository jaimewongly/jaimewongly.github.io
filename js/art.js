// All the look-and-words of the theme, in one place: one-eyed blob monsters (Jaime's pick, theme C).
// House style: flat fills, the warm brown outline, dot pupils and pink cheeks; no gradients or gloss.
// The game's name lives here once (also update <title> and the og tags in index.html if it changes).
window.THEME = (() => {
  "use strict";
  const O = "#7a4e32";

  // each monster colour: its fill once finished, a light tint while it's being painted, and a deeper shade for the win textures
  const colours = [
    { fill: "#c5e8a6", light: "#d9efc4", deep: "#a2d47d" },   // green
    { fill: "#dccff0", light: "#e6dcf5", deep: "#bea9e4" },   // lavender
    { fill: "#ffd2a8", light: "#ffdcbc", deep: "#f6b37c" },   // peach
    { fill: "#b5e5da", light: "#cbede4", deep: "#8bcfbe" },   // mint
    { fill: "#fbe7a0", light: "#fcedb4", deep: "#efcf66" },   // lemon
    { fill: "#ffc9d6", light: "#ffd6e0", deep: "#f6a2b7" },   // pink
  ];

  // the win textures (Jaime's picks: no spots or freckles), drawn as repeating flat patterns in the deeper shade (board units: one square is 10)
  const textures = [
    (c) => `<pattern id="ID" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="${c.fill}"/><rect width="2.3" height="6" fill="${c.deep}"/></pattern>`,   // stripes
    (c) => `<pattern id="ID" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="5" fill="${c.fill}"/><path d="M0 5a3 3 0 0 1 6 0M-3 2.5a3 3 0 0 1 6 0M3 2.5a3 3 0 0 1 6 0" fill="none" stroke="${c.deep}" stroke-width=".6"/></pattern>`,   // scales
    (c) => `<pattern id="ID" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${c.fill}"/><path d="M.9 3.4l.8-1.5.8 1.5M3.9 6.2l.8-1.5.8 1.5" fill="none" stroke="${c.deep}" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round"/></pattern>`,   // fur tufts
    (c) => `<pattern id="ID" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="${c.fill}"/><path d="M2.4 2.8c-.6-.9-2-.4-1.8.6.2.8 1.8 1.8 1.8 1.8s1.6-1 1.8-1.8c.2-1-1.2-1.5-1.8-.6ZM6.9 7.3c-.6-.9-2-.4-1.8.6.2.8 1.8 1.8 1.8 1.8s1.6-1 1.8-1.8c.2-1-1.2-1.5-1.8-.6Z" fill="${c.deep}"/></pattern>`,   // hearts
    (c) => `<pattern id="ID" width="8" height="7" patternUnits="userSpaceOnUse"><rect width="8" height="7" fill="${c.fill}"/><path d="M0 2.2l2 2 2-2 2 2 2-2v2.3l-2 2-2-2-2 2-2-2Z" fill="${c.deep}"/></pattern>`,   // zigzag stripes
    (c) => `<pattern id="ID" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c.fill}"/><path d="M1.5.6q1.3 1.6 0 3.4M5.5 4.6q1.3 1.6 0 3.4M3.4 1.8q1.1 1.4 0 2.9M7.4 5.8q1.1 1.4 0 2.9" fill="none" stroke="${c.deep}" stroke-width=".7" stroke-linecap="round"/></pattern>`,   // shaggy fur
    (c) => `<pattern id="ID" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="${c.fill}"/><path d="M-.2 3.4l1.3-1.3 1.4 1.3 1.3-1.3 1.4 1.3" fill="none" stroke="${c.deep}" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/></pattern>`,   // zigzag lines
    (c) => `<pattern id="ID" width="6" height="4" patternUnits="userSpaceOnUse"><rect width="6" height="4" fill="${c.fill}"/><path d="M0 1a1.5 1.5 0 0 0 3 0 1.5 1.5 0 0 0 3 0" fill="none" stroke="${c.deep}" stroke-width=".65"/></pattern>`,   // scallops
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
      winSubs: ["Every monster is in one piece.", "A whole gang of happy monsters.", "Fur, scales and stripes all round.", "Not a square left over."],
      startTip: "Tap a monster's eye to choose it, then tap or drag over empty squares to make it bigger.",
    },

    // Horns and wings for some finished monsters (Jaime, polish pass). Drawn round the eye at (0, 0), one square = 10.
    // `needs`: points (relative to the eye) that must all lie inside the monster's own squares, so an extra only
    // appears where it fits: never over a wall, a neighbour or the eye. Wings take the monster's darker shade.
    extras: [
      { name: "horns", needs: [[-5.6, -10.2], [5.6, -10.2], [-1, -10.2], [1, -10.2], [-5.6, -4], [5.6, -4]],
        svg: () => [1, -1].map(s => `<path transform="scale(${s} 1)" d="M-1.3-4.6Q-1.7-7.6-4.8-8.8Q-3.9-6.4-3.9-4.3Q-2.6-3.9-1.3-4.6Z" fill="#fff3dc" stroke="${O}" stroke-width=".45" stroke-linejoin="round"/>`).join("") },
      { name: "bat", needs: [[-10.8, -4.6], [10.8, -4.6], [-10.8, 2.6], [10.8, 2.6], [-4.5, -4.6], [4.5, -4.6]],
        svg: (c) => [1, -1].map(s => `<path transform="scale(${1.3 * s} 1.3)" d="M-3.1-.5q-1.3-2.2-4.1-2 .6 1.1.3 2.2 1-.4 1.5.4.7-.6 1.5.1.4-.7 1 .3Z" fill="${c.deep}" stroke="${O}" stroke-width=".35" stroke-linejoin="round"/>`).join("") },
      { name: "dragon", needs: [[-11, -5.8], [11, -5.8], [-11, 3.4], [11, 3.4], [-4.5, -5.8], [4.5, -5.8]],
        svg: (c) => [1, -1].map(s => `<g transform="scale(${1.2 * s} 1.2)"><path d="M-3.1-.3-7.6-3.6-6.8-.9-7.9.4-5.8.5-5.7 1.9-3.3 1Z" fill="${c.deep}" stroke="${O}" stroke-width=".38" stroke-linejoin="round"/><path d="M-3.4.1-6.9-2.9M-3.5.4-6.6.4" stroke="${O}" stroke-width=".26" stroke-linecap="round"/></g>`).join("") },
    ],

    // title plate ornament: a little blob monster that bobs and blinks
    ornament() { return `<svg viewBox="0 0 44 36" aria-hidden="true"><g class="bob">${blob(colours[0].fill)}</g></svg>`; },
    ribbonArt() { return `<svg viewBox="0 0 44 36" aria-hidden="true"><g class="bob">${blob(colours[1].fill)}</g></svg>`; },

    favicon: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 36">${blob(colours[0].fill)}</svg>`),
  };
})();
