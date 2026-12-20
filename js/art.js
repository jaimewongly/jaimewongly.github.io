/* Flat retro chibi art for the arcade, drawn in code.
 * House style: flat fills, one warm-brown outline (#7a4e32), dot eyes, pink blush, no gradients. */
window.ARCADE_ART = (function () {
  const O = "#7a4e32";
  const line = `stroke="${O}" stroke-linejoin="round" stroke-linecap="round"`;
  const face = (x, y, s = 1) => `
    <circle cx="${x - 9 * s}" cy="${y}" r="${2.6 * s}" fill="${O}"/>
    <circle cx="${x + 9 * s}" cy="${y}" r="${2.6 * s}" fill="${O}"/>
    <ellipse cx="${x - 15 * s}" cy="${y + 6 * s}" rx="${4 * s}" ry="${2.6 * s}" fill="#ffb0c0"/>
    <ellipse cx="${x + 15 * s}" cy="${y + 6 * s}" rx="${4 * s}" ry="${2.6 * s}" fill="#ffb0c0"/>
    <path d="M${x - 4 * s} ${y + 4 * s} q${2 * s} ${3 * s} ${4 * s} 0 q${2 * s} ${3 * s} ${4 * s} 0" fill="none" ${line} stroke-width="${1.8 * s}"/>`;

  // The arcade's mascot: a little cabinet with a happy face on its screen.
  const cabinet = `
  <svg viewBox="0 0 120 140" class="cabinet" aria-hidden="true">
    <ellipse cx="60" cy="134" rx="40" ry="5" fill="#000" opacity=".08"/>
    <g class="cab-body">
      <path d="M26 30 Q26 14 42 14 H78 Q94 14 94 30 V126 Q94 131 89 131 H31 Q26 131 26 126 Z" fill="#ffb8c8" ${line} stroke-width="2.8"/>
      <path d="M32 20 H88 Q90 20 90 22 V34 H30 V22 Q30 20 32 20 Z" fill="#ffe08a" ${line} stroke-width="2.2"/>
      <path d="M60 22.5 l2.2 4.4 4.8 .7 -3.5 3.4 .8 4.8 -4.3 -2.3 -4.3 2.3 .8 -4.8 -3.5 -3.4 4.8 -.7 Z" fill="#ff9a4d" ${line} stroke-width="1.4" transform="translate(0 -2) scale(1) "/>
      <rect x="34" y="40" width="52" height="42" rx="9" fill="#bfe7e4" ${line} stroke-width="2.4"/>
      <g class="cab-face">${face(60, 59, 1)}</g>
      <path d="M28 92 H92 L96 106 H24 Z" fill="#f9dfb0" ${line} stroke-width="2.4"/>
      <line x1="44" y1="98" x2="44" y2="90" ${line} stroke-width="2.4"/>
      <circle class="cab-stick" cx="44" cy="88" r="4.5" fill="#ff7f9c" ${line} stroke-width="2"/>
      <circle cx="66" cy="99" r="3.6" fill="#7cc46a" ${line} stroke-width="1.8"/>
      <circle cx="77" cy="97" r="3.6" fill="#ffd24d" ${line} stroke-width="1.8"/>
      <rect x="52" y="112" width="16" height="10" rx="2.5" fill="#fff6e8" ${line} stroke-width="2"/>
      <line x1="60" y1="114.5" x2="60" y2="119.5" ${line} stroke-width="1.8"/>
    </g>
  </svg>`;

  // Coming-soon tile pictures (no spoilers, just a cute hint of the game).
  const sunmoon = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#fff1c9"/>
    <rect x="100" width="100" height="120" fill="#d9d6f5"/>
    <g transform="translate(58 62)">
      ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -38 L6 -28 H-6 Z" fill="#ffb84d" ${line} stroke-width="2" transform="rotate(${a})"/>`).join("")}
      <circle r="26" fill="#ffd24d" ${line} stroke-width="2.6"/>
      ${face(0, -2, 0.85)}
    </g>
    <g transform="translate(142 62)">
      <path d="M8 -28 A28 28 0 1 0 8 28 A22 22 0 0 1 8 -28 Z" fill="#fffdf8" ${line} stroke-width="2.6"/>
      <circle cx="-14" cy="-3" r="2.2" fill="${O}"/>
      <ellipse cx="-17" cy="5" rx="3.4" ry="2.2" fill="#ffb0c0"/>
      <path d="M-11 5 q2 2.6 4 0" fill="none" ${line} stroke-width="1.6"/>
      <circle cx="26" cy="-30" r="3" fill="#fffdf8" ${line} stroke-width="1.6"/>
      <circle cx="34" cy="20" r="2.2" fill="#fffdf8" ${line} stroke-width="1.4"/>
    </g>
  </svg>`;

  const fish = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#e3f4fb"/>
    <rect x="30" y="18" width="140" height="90" rx="10" fill="#fffdf8" ${line} stroke-width="2.6"/>
    <path d="M32.5 52 Q66 46 100 52 T167.5 52 V98 Q167.5 105.5 160 105.5 H40 Q32.5 105.5 32.5 98 Z" fill="#a8dcf0"/>
    <path d="M32.5 52 Q66 46 100 52 T167.5 52" fill="none" ${line} stroke-width="2"/>
    <rect x="30" y="18" width="140" height="90" rx="10" fill="none" ${line} stroke-width="2.6"/>
    <g transform="translate(96 78)">
      <path d="M22 0 L36 -10 V10 Z" fill="#ff9a4d" ${line} stroke-width="2.2"/>
      <ellipse rx="24" ry="17" fill="#ffb366" ${line} stroke-width="2.4"/>
      <circle cx="-10" cy="-3" r="2.4" fill="${O}"/>
      <ellipse cx="-12" cy="5" rx="3.4" ry="2.2" fill="#ffb0c0"/>
    </g>
    <circle cx="62" cy="68" r="4" fill="#fffdf8" ${line} stroke-width="1.6"/>
    <circle cx="70" cy="58" r="2.6" fill="#fffdf8" ${line} stroke-width="1.4"/>
    <path d="M140 104 q-4 -14 2 -24 M150 104 q4 -12 -1 -20" fill="none" stroke="#7cc46a" stroke-width="3.4" stroke-linecap="round"/>
  </svg>`;

  const hashi = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#cdeefa"/>
    <path d="M10 30 q8 -4 16 0 M160 96 q8 -4 16 0 M120 18 q8 -4 16 0" fill="none" stroke="#fffdf8" stroke-width="3" stroke-linecap="round"/>
    <line x1="56" y1="56" x2="146" y2="56" stroke="#c99560" stroke-width="7" stroke-linecap="round"/>
    <line x1="56" y1="56" x2="146" y2="56" ${line} stroke-width="2" stroke-dasharray="0 9"/>
    <line x1="146" y1="56" x2="146" y2="98" stroke="#c99560" stroke-width="7" stroke-linecap="round"/>
    ${[[52, 56, 3], [148, 54, 2], [146, 96, 1]].map(([x, y, n]) => `
      <g transform="translate(${x} ${y})">
        <circle r="17" fill="#b6e29c" ${line} stroke-width="2.4"/>
        <text y="6.5" text-anchor="middle" font-size="19" font-weight="800" fill="${O}" font-family="ui-rounded, system-ui, sans-serif">${n}</text>
      </g>`).join("")}
  </svg>`;

  return { cabinet, sunmoon, fish, hashi };
})();
