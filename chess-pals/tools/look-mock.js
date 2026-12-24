/* Mockup only: try a piece direction, board and background inside the real game.
   Load on the game page, then LOOK.set({ pieces: 'classic', board: 'wood', flourish: true }). */
(function () {
  const BOARDS = {
    wood: { last: 'rgba(255, 214, 102, 0.5)', light: '#f6e3c3', dark: '#d9aa79', bg: '#fbf1e4', bg2: '#f6e6d2' },
    sage: { last: 'rgba(255, 246, 190, 0.85)', light: '#fbf6e9', dark: '#b9d3a8', bg: '#f6f4e8', bg2: '#ebefdc' },
    sky: { last: 'rgba(255, 238, 180, 0.85)', light: '#fbf3e6', dark: '#b3d0ea', bg: '#f7f3ec', bg2: '#e9eef4' },
  };
  const orig = Art.piece;
  // the soft flourish: tiny sprigs, four-point sparkles and dots on a big faint checker, all at low contrast
  const O = '#c9a98c';
  const tile = (bg2) => `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192">` +
    `<path d="M0 0H96V96H0Z M96 96H192V192H96Z" fill="${bg2}"/>` +
    // sparkle
    `<path d="M48 30 C49 40 52 43 62 44 C52 45 49 48 48 58 C47 48 44 45 34 44 C44 43 47 40 48 30 Z" fill="#fff" fill-opacity=".75" stroke="${O}" stroke-opacity=".45" stroke-width="1.4" stroke-linejoin="round"/>` +
    // sprig
    `<g transform="translate(142 44) rotate(-20)" stroke="${O}" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round" fill="#cfe3c2" fill-opacity=".8">` +
    `<path d="M0 14 C0 4 0 -4 0 -14" fill="none"/><path d="M0 2 C-8 0 -10 -6 -9 -9 C-4 -8 -1 -5 0 2 Z"/><path d="M0 -4 C8 -6 10 -12 9 -15 C4 -14 1 -11 0 -4 Z"/><path d="M0 8 C7 7 9 2 8 -1 C3 0 1 3 0 8 Z"/></g>` +
    // a little heart-free flower
    `<g transform="translate(144 140)"><g fill="#fff" fill-opacity=".8" stroke="${O}" stroke-opacity=".45" stroke-width="1.3">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-5" rx="3.4" ry="5" transform="rotate(${a})"/>`).join('')}</g><circle r="2.6" fill="#ffe08a" stroke="${O}" stroke-opacity=".45" stroke-width="1.2"/></g>` +
    `<g fill="${O}" fill-opacity=".35"><circle cx="40" cy="146" r="2.2"/><circle cx="56" cy="136" r="1.6"/><circle cx="96" cy="96" r="1.8"/><circle cx="12" cy="104" r="1.4"/><circle cx="182" cy="8" r="1.6"/></g></svg>`;
  window.LOOK = {
    set({ pieces, board, flourish }) {
      Art.piece = pieces && Directions[pieces] ? (t, s) => Directions[pieces].piece(t, s) : orig;
      const b = BOARDS[board], R = document.documentElement.style;
      if (b) { R.setProperty('--light', b.light); R.setProperty('--dark', b.dark); R.setProperty('--bg', b.bg); R.setProperty('--bg2', b.bg2); R.setProperty('--last', b.last); }
      document.body.style.backgroundImage = flourish && b ? `url("data:image/svg+xml,${encodeURIComponent(tile(b.bg2))}")` : '';
      document.body.style.backgroundSize = flourish ? '192px 192px' : '';
      window.dispatchEvent(new Event('resize'));
      return [pieces, board, flourish].join(' / ');
    },
  };
})();
