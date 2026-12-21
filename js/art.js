// All the look-and-words that a theme will replace, in one place.
// Placeholder art: flat pastel shapes, the house brown outline, no gradients or gloss.
// The working name lives here once: change THEME.name (and the <title>/og tags in index.html) when the theme is picked.
window.THEME = (() => {
  "use strict";
  const O = "#7a4e32";
  const st = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  return {
    name: "Slitherlink",
    tag: "a loop logic puzzle",
    words: {
      line: "line", lines: "lines", loop: "loop",
      winTitle: "Loop closed!",
      winSubs: ["Every number is happy.", "One neat loop, all the way round.", "Round and round, just right.", "A perfect little loop."],
      startTip: "Tap between two dots to lay a line. Drag along the dots to draw several.",
    },

    // the little friend on the title plate: a round placeholder buddy sitting in a ring of track
    ornament() {
      return `<svg viewBox="0 0 44 34" aria-hidden="true">
        <path d="M3 30.5H41" stroke="${O}" stroke-width="6.4" stroke-linecap="round"/>
        <path d="M3 30.5H41" stroke="#9fd8cf" stroke-width="3.2" stroke-linecap="round"/>
        <g class="buddy">${this.buddy(22, 17.5, 11)}</g>
      </svg>`;
    },

    // the placeholder runner that goes round the finished loop (the toy train, the sheep, ... later)
    buddy(cx, cy, r) {
      return `<path d="M${cx - r} ${cy + r * .45}c0-${r * .95} ${r * .45}-${r * 1.45} ${r}-${r * 1.45}s${r} ${r * .5} ${r} ${r * 1.45}c0 ${r * .5}-${r * .4} ${r * .7}-${r} ${r * .7}s-${r}-${r * .2}-${r}-${r * .7}Z" fill="#ffd9a8" ${st(r * 0.16)}/>
        <circle cx="${cx - r * .38}" cy="${cy + r * .02}" r="${r * .12}" fill="${O}"/>
        <circle cx="${cx + r * .38}" cy="${cy + r * .02}" r="${r * .12}" fill="${O}"/>
        <ellipse cx="${cx - r * .62}" cy="${cy + r * .3}" rx="${r * .16}" ry="${r * .1}" fill="#ffb0c0"/>
        <ellipse cx="${cx + r * .62}" cy="${cy + r * .3}" rx="${r * .16}" ry="${r * .1}" fill="#ffb0c0"/>
        <path d="M${cx - r * .14} ${cy + r * .26}q${r * .14} ${r * .16} ${r * .28} 0" fill="none" ${st(r * 0.08)}/>`;
    },

    // the win ribbon picture
    ribbonArt() {
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="5" y="9" width="38" height="32" rx="12" fill="#ffe7a8" ${st(2.4)}/>
        ${this.buddy(24, 23, 10)}
      </svg>`;
    },

    favicon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect x='6' y='6' width='28' height='28' rx='9' fill='none' stroke='%237a4e32' stroke-width='7'/%3E%3Crect x='6' y='6' width='28' height='28' rx='9' fill='none' stroke='%239fd8cf' stroke-width='3.4'/%3E%3C/svg%3E",
  };
})();
