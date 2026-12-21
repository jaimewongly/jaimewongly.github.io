// All the look-and-words of the theme, in one place: Choo-Choo Circuit, a wooden toy train track.
// House style: flat fills, the warm brown outline, dot eyes and pink cheeks; no gradients or gloss.
// The game's name lives here once (also update <title> and the og tags in index.html if it changes).
window.THEME = (() => {
  "use strict";
  const O = "#7a4e32";

  // the little engine from the theme sheet: red cab with a window, teal face, dark wheels and chimney.
  // (x, y) is the sheet's anchor; it is about 23.5*s wide and 18.3*s tall, facing right.
  const engine = (x, y, s, col = "#ff7a6b") =>
    `<rect x="${x - 11 * s}" y="${y - 10 * s}" width="${9 * s}" height="${13 * s}" rx="${1.6 * s}" fill="${col}" stroke="${O}" stroke-width="${0.7 * s}"/>` +
    `<rect x="${x - 9 * s}" y="${y - 8 * s}" width="${5 * s}" height="${4.4 * s}" rx="${1 * s}" fill="#fffaf0"/>` +
    `<path d="M${x - 12.5 * s},${y - 10.5 * s} H${x - 0.5 * s}" stroke="${O}" stroke-width="${2.4 * s}" stroke-linecap="round"/>` +
    `<rect x="${x + 4 * s}" y="${y - 10 * s}" width="${4 * s}" height="${6 * s}" rx="${1 * s}" fill="#4f4466" stroke="${O}" stroke-width="${0.6 * s}"/>` +
    `<rect x="${x - 3 * s}" y="${y - 5 * s}" width="${14 * s}" height="${8.5 * s}" rx="${4 * s}" fill="#8fd0c8" stroke="${O}" stroke-width="${0.7 * s}"/>` +
    `<ellipse cx="${x + 4 * s}" cy="${y - 1.6 * s}" rx="${0.8 * s}" ry="${1.2 * s}" fill="${O}"/>` +
    `<ellipse cx="${x + 8 * s}" cy="${y - 1.6 * s}" rx="${0.8 * s}" ry="${1.2 * s}" fill="${O}"/>` +
    `<ellipse cx="${x + 2.8 * s}" cy="${y + 0.8 * s}" rx="${1.3 * s}" ry="${0.8 * s}" fill="#ffb0c0"/>` +
    `<circle cx="${x - 6.5 * s}" cy="${y + 4.5 * s}" r="${3.3 * s}" fill="#4f4466" stroke="${O}" stroke-width="${0.6 * s}"/>` +
    `<circle cx="${x + 5.5 * s}" cy="${y + 4.5 * s}" r="${3.3 * s}" fill="#4f4466" stroke="${O}" stroke-width="${0.6 * s}"/>`;

  // the conductor bear (house mascot kit), as an svg string
  const bear = (pose, attrs = "") => window.MASCOTS ? MASCOTS.build(MASCOTS.A.conductor, pose, { attrs }) : "";
  // the engine with an open cab and the bear leaning out of it, waving
  const engineBear = (x, y, s, col = "#ff7a6b") => {
    const b = bear("tada").replace(/viewBox="[^"]*"/, 'viewBox="0 14 200 196"')
      .replace("<svg ", `<svg x="${x - 13 * s}" y="${y - 15.6 * s}" width="${12.5 * s}" height="${12.25 * s}" `);
    return `<rect x="${x - 11 * s}" y="${y - 16.5 * s}" width="${1.4 * s}" height="${14 * s}" fill="${col}" stroke="${O}" stroke-width="${0.5 * s}"/>` +
      `<rect x="${x - 3.4 * s}" y="${y - 16.5 * s}" width="${1.4 * s}" height="${14 * s}" fill="${col}" stroke="${O}" stroke-width="${0.5 * s}"/>` +
      b +
      `<rect x="${x - 11 * s}" y="${y - 4.4 * s}" width="${9 * s}" height="${7.4 * s}" rx="${1.6 * s}" fill="${col}" stroke="${O}" stroke-width="${0.7 * s}"/>` +
      `<path d="M${x - 12.5 * s},${y - 17 * s} H${x - 0.5 * s}" stroke="${O}" stroke-width="${2.4 * s}" stroke-linecap="round"/>` +
      `<path d="M${x - 12.5 * s},${y - 17 * s} H${x - 0.5 * s}" stroke="${col}" stroke-width="${1.2 * s}" stroke-linecap="round"/>` +
      `<rect x="${x + 4 * s}" y="${y - 10 * s}" width="${4 * s}" height="${6 * s}" rx="${1 * s}" fill="#4f4466" stroke="${O}" stroke-width="${0.6 * s}"/>` +
      `<rect x="${x - 3 * s}" y="${y - 5 * s}" width="${14 * s}" height="${8.5 * s}" rx="${4 * s}" fill="#8fd0c8" stroke="${O}" stroke-width="${0.7 * s}"/>` +
      `<ellipse cx="${x + 4 * s}" cy="${y - 1.6 * s}" rx="${0.8 * s}" ry="${1.2 * s}" fill="${O}"/>` +
      `<ellipse cx="${x + 8 * s}" cy="${y - 1.6 * s}" rx="${0.8 * s}" ry="${1.2 * s}" fill="${O}"/>` +
      `<ellipse cx="${x + 2.8 * s}" cy="${y + 0.8 * s}" rx="${1.3 * s}" ry="${0.8 * s}" fill="#ffb0c0"/>` +
      `<circle cx="${x - 6.5 * s}" cy="${y + 4.5 * s}" r="${3.3 * s}" fill="#4f4466" stroke="${O}" stroke-width="${0.6 * s}"/>` +
      `<circle cx="${x + 5.5 * s}" cy="${y + 4.5 * s}" r="${3.3 * s}" fill="#4f4466" stroke="${O}" stroke-width="${0.6 * s}"/>`;
  };

  return {
    name: "Choo-Choo Circuit",
    tag: "a loop logic puzzle",
    words: {
      winTitle: "All aboard!",
      winSubs: ["The loop is closed and the engine is off.", "One neat circuit, all the way round.", "Every number is happy.", "Choo choo, right on time."],
      startTip: "Tap between two pegs to lay a piece of track. Drag along the pegs to lay several.",
    },

    // the engine with its wheels on the line at (0, 0), facing right; size 1 is about 9.4 board units wide
    engine(size = 1) { const k = 0.4 * size; return engine(0.75 * k, 1 - 7.8 * k, k); },
    // the win ride: the bear leans out of the cab and waves
    engineBear(size = 1) { const k = 0.4 * size; return engineBear(0.75 * k, 1 - 7.8 * k, k); },

    // title plate ornament: the engine on a little piece of track
    ornament() {
      // the conductor bear waving from the plate's corner
      return `<span class="bear-wave">${bear("tada", 'aria-hidden="true"').replace(/viewBox="[^"]*"/, 'viewBox="0 10 200 240"')}</span>`;
    },

    // the win ribbon picture
    ribbonArt() {
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M2 45H46" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/>
        <path d="M2 45H46" stroke="#e2b47c" stroke-width="3" stroke-linecap="round"/>
        <g class="chug">${engineBear(25, 33, 1.6)}</g>
      </svg>`;
    },

    favicon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect x='6' y='6' width='28' height='28' rx='9' fill='none' stroke='%237a4e32' stroke-width='7.5'/%3E%3Crect x='6' y='6' width='28' height='28' rx='9' fill='none' stroke='%23e2b47c' stroke-width='4'/%3E%3Ccircle cx='20' cy='20' r='5' fill='%23ff7a6b' stroke='%237a4e32' stroke-width='2.4'/%3E%3C/svg%3E",
  };
})();
