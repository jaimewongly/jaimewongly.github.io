/* Cross sums: every name, word and drawing that a theme would change lives here (placeholder art for now).
   Colours live in css/style.css under "theme colours". Flat fills, the house brown outline #7a4e32. */
window.ART = (function () {
  "use strict";
  const O = "#7a4e32";
  // a little clue tile: a split square with an across sum and a down sum
  const tile = (x, y, s, fill, a, d, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot} ${s / 2} ${s / 2})">` +
    `<rect x="0" y="0" width="${s}" height="${s}" rx="${s * 0.18}" fill="${fill}" stroke="${O}" stroke-width="${s * 0.07}" stroke-linejoin="round"/>` +
    `<path d="M${s * 0.12} ${s * 0.12}L${s * 0.88} ${s * 0.88}" stroke="${O}" stroke-width="${s * 0.05}" stroke-linecap="round"/>` +
    `<text x="${s * 0.7}" y="${s * 0.42}" font-family="Fredoka, sans-serif" font-weight="600" font-size="${s * 0.3}" fill="${O}" text-anchor="middle">${a}</text>` +
    `<text x="${s * 0.3}" y="${s * 0.86}" font-family="Fredoka, sans-serif" font-weight="600" font-size="${s * 0.3}" fill="${O}" text-anchor="middle">${d}</text></g>`;
  const cell = (x, y, s, fill, n) =>
    `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * 0.16}" fill="${fill}" stroke="${O}" stroke-width="${s * 0.07}"/>` +
    `<text x="${x + s / 2}" y="${y + s * 0.72}" font-family="Fredoka, sans-serif" font-weight="600" font-size="${s * 0.55}" fill="#3f6fb5" text-anchor="middle">${n}</text>`;
  return {
    name: "Cross Sums",              // the one display name (a working name until the theme is picked)
    tag: "a cozy number crossword",
    winTitle: "Every sum adds up!",
    winText: (time) => `Solved in ${time}.`,
    making: "Making a new puzzle…",
    ornament: `<svg viewBox="0 0 40 40" aria-hidden="true">${tile(4, 4, 32, "#f6dcb8", 16, 7)}</svg>`,
    winArt: `<svg viewBox="0 0 160 110" aria-hidden="true">` +
      `<g class="wa-t1">${tile(14, 30, 44, "#f6dcb8", 17, 9, -6)}</g>` +
      `<g class="wa-t2">${cell(60, 24, 40, "#fffaf3", 8)}</g>` +
      `<g class="wa-t3">${cell(104, 34, 40, "#fffaf3", 9)}</g>` +
      `<g class="wa-ck"><path d="M66 84l12 12 22-26" fill="none" stroke="${O}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M66 84l12 12 22-26" fill="none" stroke="#8fdc9a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
    favicon: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect x='3' y='3' width='34' height='34' rx='7' fill='%23f6dcb8' stroke='%237a4e32' stroke-width='2.6'/><path d='M7 7L33 33' stroke='%237a4e32' stroke-width='2'/><text x='27' y='18' font-family='sans-serif' font-weight='700' font-size='11' fill='%237a4e32' text-anchor='middle'>16</text><text x='13' y='33' font-family='sans-serif' font-weight='700' font-size='11' fill='%237a4e32' text-anchor='middle'>7</text></svg>`,
  };
})();
