/* (glow-up, Mr. Picky round 2: "chunky stars on a flat purple card... no moon, no hills, no telescope, no stargazer")
   The stargazing hill round the puzzle, in the house style (one warm brown outline, flat colour blocks):
   - the Milky Way: a soft band of tiny stars sweeping across the night behind everything (the board's sky is a
     little see-through now, so it carries on faintly behind the puzzle);
   - at the bottom, a hill against the sky: a big rising moon, a telescope on its tripod pointing up, a blanket with
     a picnic lantern, and Lion sitting on it from behind, looking up at the stars; fireflies blinking in the grass.
   Gentle twinkles and blinks only; all still with reduced motion. */
(function () {
  'use strict';
  const O = '#7a4e32';
  let seed = 20261226;
  const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  // the Milky Way: a soft wide band (three layers of pale haze) dusted with tiny stars, corner to corner
  function milky() {
    let dots = '';
    for (let k = 0; k < 140; k++) {
      const t = r(), off = (r() + r() + r() - 1.5) * 150, x = -100 + t * 600 + off * 0.45, y = 900 - t * 900 + off * 0.9, s = 0.6 + r() * 1.6;
      dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(2)}" fill="${r() < 0.7 ? '#fff6d8' : r() < 0.5 ? '#ffd3e0' : '#d8e4ff'}" opacity="${(0.35 + r() * 0.5).toFixed(2)}"${r() < 0.25 ? ` class="lc-tw" style="animation-delay:-${(r() * 4).toFixed(1)}s"` : ''}/>`;
    }
    return `<svg class="lc-milky" viewBox="0 0 400 900" preserveAspectRatio="xMidYMid slice">
      <path d="M-160 980 C 40 700 200 420 560 -80 L 620 -20 C 300 460 120 760 -60 1040 Z" fill="#8f86c8" opacity=".16"/>
      <path d="M-110 960 C 60 690 210 430 540 -60 L 580 -30 C 280 450 110 740 -60 1000 Z" fill="#b6acdf" opacity=".16"/>
      <path d="M-60 930 C 80 690 220 450 510 -40 L 530 -26 C 260 440 110 720 -30 950 Z" fill="#e6dcf6" opacity=".14"/>
      ${dots}</svg>`;
  }

  // Lion from behind, sitting: round mane, ears, back, tail with a tuft (house body size: about a head and a half)
  const lion = `<g transform="translate(206 222)">
    <path d="M30 18 Q52 20 54 6 Q56 -4 48 -6" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
    <path d="M30 18 Q52 20 54 6 Q56 -4 48 -6" fill="none" stroke="#f0b45e" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M44 -10 Q52 -14 54 -4 Q50 0 44 -2 Q40 -6 44 -10 Z" fill="#c4743a" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <ellipse cx="0" cy="8" rx="30" ry="22" fill="#f0b45e" stroke="${O}" stroke-width="2.6"/>
    <path d="M-22 4 Q-8 -2 6 4" stroke="#e09a48" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M0 -50 C-10 -52 -14 -44 -22 -46 C-30 -40 -28 -32 -36 -28 C-40 -18 -32 -12 -36 -4 C-30 4 -20 0 -14 8 C-6 10 6 10 14 8 C20 0 30 4 36 -4 C32 -12 40 -18 36 -28 C28 -32 30 -40 22 -46 C14 -44 10 -52 0 -50 Z" fill="#c4743a" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-14 -36 Q-20 -24 -16 -12 M0 -40 Q-2 -26 2 -12 M14 -36 Q20 -24 16 -12" stroke="#a85f2c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="-20" cy="-44" r="7" fill="#f0b45e" stroke="${O}" stroke-width="2.4"/><circle cx="20" cy="-44" r="7" fill="#f0b45e" stroke="${O}" stroke-width="2.4"/>
    <circle cx="-20" cy="-44" r="3" fill="#e09a48"/><circle cx="20" cy="-44" r="3" fill="#e09a48"/>
    <ellipse cx="-24" cy="26" rx="10" ry="6" fill="#f0b45e" stroke="${O}" stroke-width="2.4"/><ellipse cx="24" cy="26" rx="10" ry="6" fill="#f0b45e" stroke="${O}" stroke-width="2.4"/></g>`;
  // the telescope on its tripod, pointing up at the sky
  const scope = `<g transform="translate(276 232)">
    <path d="M0 -30 L-16 14 M0 -30 L16 14 M0 -30 L2 16" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
    <path d="M0 -30 L-16 14 M0 -30 L16 14 M0 -30 L2 16" stroke="#c98f5a" stroke-width="2.6" stroke-linecap="round"/>
    <g transform="rotate(-38 0 -32)"><rect x="-26" y="-40" width="58" height="15" rx="5" fill="#6f8fd8" stroke="${O}" stroke-width="2.6"/>
      <rect x="30" y="-43" width="12" height="21" rx="4" fill="#ffd95a" stroke="${O}" stroke-width="2.4"/><rect x="-34" y="-37" width="10" height="9" rx="3" fill="#ffd95a" stroke="${O}" stroke-width="2.2"/>
      <path d="M-16 -36 L22 -36" stroke="#9fb6ee" stroke-width="2.4" stroke-linecap="round"/></g>
    <circle cx="0" cy="-31" r="4.5" fill="#ffd95a" stroke="${O}" stroke-width="2.2"/></g>`;
  // the blanket (plain, with a stitched border and little stars on it: no gingham) and a picnic lantern
  const blanket = `<path d="M150 238 L262 234 L280 262 L136 268 Z" fill="#e87a86" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M156 243 L258 239 L272 258 L146 263 Z" fill="none" stroke="#ffd2d6" stroke-width="1.8" stroke-dasharray="4 4"/>
    <path d="M176 252 l2 -4 2 4 -4 -2.5 h4 z M232 248 l2 -4 2 4 -4 -2.5 h4 z" fill="#ffe3a3"/>
    <g transform="translate(150 240)"><circle cx="0" cy="-14" r="14" fill="#ffe08a" opacity=".25" class="lc-lamp"/>
      <path d="M-6 -4 L6 -4 L5 -20 L-5 -20 Z" fill="#fff3c2" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-7" y="-24" width="14" height="5" rx="2" fill="#c98f5a" stroke="${O}" stroke-width="2"/><rect x="-7" y="-6" width="14" height="4" rx="2" fill="#c98f5a" stroke="${O}" stroke-width="2"/>
      <path d="M-4 -24 Q0 -32 4 -24" fill="none" stroke="${O}" stroke-width="2"/><circle cx="0" cy="-12" r="2.6" fill="#ffb347"/></g>`;
  // the rising moon: a big round moon in house yellow-cream, craters, a soft glow, its lower part behind the hill
  const moon = `<g transform="translate(70 186)"><circle r="54" fill="#fff3c2" opacity=".14"/><circle r="40" fill="#fff3c2" opacity=".18"/>
    <circle r="30" fill="#fff0c4" stroke="${O}" stroke-width="2.6"/><circle cx="-9" cy="-8" r="6" fill="#f3e0a8"/><circle cx="10" cy="4" r="4.4" fill="#f3e0a8"/><circle cx="-2" cy="14" r="3.4" fill="#f3e0a8"/>
    <path d="M-20 -14 Q-12 -24 0 -26" stroke="#fffbe6" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
  const tuft = (x, y, s) => `<path d="M${x - 6 * s} ${y} Q${x - 5 * s} ${y - 8 * s} ${x - 2 * s} ${y - 10 * s} Q${x - 1 * s} ${y - 4 * s} ${x} ${y - 12 * s} Q${x + 2 * s} ${y - 5 * s} ${x + 5 * s} ${y - 9 * s} Q${x + 5 * s} ${y - 3 * s} ${x + 6 * s} ${y}" fill="#3f6a63" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
  const fly = (x, y, d) => `<g class="lc-fly" style="animation-delay:-${d}s"><circle cx="${x}" cy="${y}" r="6" fill="#f4ff9a" opacity=".3"/><circle cx="${x}" cy="${y}" r="2.2" fill="#fbffc8"/></g>`;
  const hill = `
    <path d="M-1200 214 L-40 214 Q60 196 160 206 Q260 214 330 200 Q380 192 440 204 L1600 204 L1600 300 L-1200 300 Z" fill="#35586a"/>
    <path d="M-1200 236 L0 236 Q80 214 180 222 Q300 232 400 226 L1600 226 L1600 300 L-1200 300 Z" fill="#3d6b66" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-1200 268 L0 268 Q120 258 240 266 Q330 272 400 262 L1600 262 L1600 300 L-1200 300 Z" fill="#35605b"/>
    ${tuft(30, 237, 1.6)}${tuft(120, 227, 1.3)}${tuft(340, 233, 1.4)}${tuft(380, 231, 1.7)}${tuft(64, 274, 1.5)}${tuft(300, 278, 1.4)}
    <g fill="#ffd3e0" stroke="${O}" stroke-width="1.6"><circle cx="96" cy="246" r="3"/><circle cx="352" cy="252" r="3"/></g><g fill="#fff6d8" stroke="${O}" stroke-width="1.6"><circle cx="104" cy="250" r="2.6"/><circle cx="318" cy="258" r="2.6"/></g>
    <g class="lc-picnic">${blanket}${scope}${lion}</g>
    ${fly(40, 214, 0.3)}${fly(112, 200, 1.4)}${fly(348, 206, 2.2)}${fly(386, 182, 0.9)}${fly(10, 190, 2.8)}`;

  const layer = document.createElement('div');
  layer.className = 'lc-scene';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = milky() + `<svg class="lc-hill" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet">${moon}${hill}</svg>`;
  const sky = document.getElementById('page-sky');
  if (sky) sky.after(layer); else document.body.prepend(layer);
  // on wide screens the buttons sit in the middle, so the hill's picnic moves to the left corner, clear of them
  const hillSvg = layer.querySelector('.lc-hill');
  const place = () => hillSvg.setAttribute('preserveAspectRatio', innerWidth >= 700 ? 'xMinYMax meet' : 'xMidYMax meet');
  place(); addEventListener('resize', place);
})();
