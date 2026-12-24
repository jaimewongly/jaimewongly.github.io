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
      <path d="M26 30 Q26 14 42 14 H78 Q94 14 94 30 V126 Q94 131 89 131 H31 Q26 131 26 126 Z" fill="#a8d4f2" ${line} stroke-width="2.8"/>
      <path d="M32 20 H88 Q90 20 90 22 V34 H30 V22 Q30 20 32 20 Z" fill="#ffe08a" ${line} stroke-width="2.2"/>
      <path d="M60 22.5 l2.2 4.4 4.8 .7 -3.5 3.4 .8 4.8 -4.3 -2.3 -4.3 2.3 .8 -4.8 -3.5 -3.4 4.8 -.7 Z" fill="#ff9a4d" ${line} stroke-width="1.4" transform="translate(0 -2) scale(1) "/>
      <rect x="34" y="40" width="52" height="42" rx="9" fill="#e3f6f2" ${line} stroke-width="2.4"/>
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

  // Star Bridges (Hashi, constellation theme): stars joined by glowing lines on a night sky.
  const stars = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#3d4a7a"/>
    ${[[18, 20], [180, 16], [128, 108], [24, 98], [92, 14], [170, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fffdf8"/>`).join("")}
    <path d="M52 48 L120 36 L150 88 M120 36 L84 92" fill="none" stroke="#ffe9a8" stroke-width="7" stroke-linecap="round" opacity=".35"/>
    <path d="M52 48 L120 36 L150 88 M120 36 L84 92" fill="none" stroke="#ffe9a8" stroke-width="2.4" stroke-linecap="round"/>
    ${[[52, 48, 1], [120, 36, 3], [150, 88, 1], [84, 92, 1]].map(([x, y, n]) => `
      <g transform="translate(${x} ${y})">
        <path d="M0 -16 L4.6 -6 L15.4 -5 L7.2 2.4 L9.6 13 L0 7.6 L-9.6 13 L-7.2 2.4 L-15.4 -5 L-4.6 -6 Z" fill="#ffd24d" ${line} stroke-width="2.2"/>
        <text y="5.2" text-anchor="middle" font-size="11" font-weight="800" fill="${O}" font-family="ui-rounded, system-ui, sans-serif">${n}</text>
      </g>`).join("")}
  </svg>`;

  // Lantern Festival (Light Up / Akari): a paper lantern lighting up its row and column.
  const lantern = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#ffe9c9"/>
    <g transform="translate(40 8)">
      ${[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => {
        const lit = r === 2 || c === 3, wall = (r === 0 && c === 1) || (r === 4 && c === 5) || (r === 1 && c === 5);
        return `<rect x="${c * 17}" y="${r * 21}" width="17" height="21" fill="${wall ? "#9a6e50" : lit ? "#fff3a6" : "#fffdf8"}" stroke="${O}" stroke-width="1.2"/>`;
      }).join("")).join("")}
      <rect x="0" y="0" width="119" height="105" rx="3" fill="none" ${line} stroke-width="2.6"/>
    </g>
    <g transform="translate(100 52)">
      <line x1="0" y1="-20" x2="0" y2="-14" ${line} stroke-width="2"/>
      <rect x="-9" y="-15" width="18" height="4" rx="1.5" fill="#c99560" ${line} stroke-width="1.6"/>
      <ellipse rx="13" ry="12" fill="#ff8a7a" ${line} stroke-width="2.2"/>
      <rect x="-9" y="10" width="18" height="4" rx="1.5" fill="#c99560" ${line} stroke-width="1.6"/>
      <circle cx="-4.5" cy="-1" r="1.6" fill="${O}"/><circle cx="4.5" cy="-1" r="1.6" fill="${O}"/>
      <ellipse cx="-8" cy="3.5" rx="2.4" ry="1.5" fill="#ffd0d8"/><ellipse cx="8" cy="3.5" rx="2.4" ry="1.5" fill="#ffd0d8"/>
      <path d="M-2 3 q1 1.8 2 0 q1 1.8 2 0" fill="none" ${line} stroke-width="1.3"/>
    </g>
  </svg>`;

  // Tents: a little tent pitched next to a round tree.
  const tents = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#c8ebf7"/>
    <path d="M0 84 Q50 74 100 82 T200 80 V120 H0 Z" fill="#b6e29c"/>
    <path d="M0 84 Q50 74 100 82 T200 80" fill="none" ${line} stroke-width="2"/>
    <g transform="translate(62 80)">
      <rect x="-5" y="-14" width="10" height="20" rx="2" fill="#c99560" ${line} stroke-width="2.2"/>
      <circle cy="-36" r="24" fill="#7cc46a" ${line} stroke-width="2.4"/>
      <circle cx="-9" cy="-38" r="2.2" fill="${O}"/><circle cx="9" cy="-38" r="2.2" fill="${O}"/>
      <ellipse cx="-14" cy="-31" rx="3.4" ry="2.2" fill="#ffb0c0"/><ellipse cx="14" cy="-31" rx="3.4" ry="2.2" fill="#ffb0c0"/>
      <path d="M-3 -33 q1.5 2.4 3 0 q1.5 2.4 3 0" fill="none" ${line} stroke-width="1.6"/>
    </g>
    <g transform="translate(138 92)">
      <path d="M-34 8 L0 -36 L34 8 Z" fill="#ff9a4d" ${line} stroke-width="2.6"/>
      <path d="M0 -36 L-11 8 H11 Z" fill="#ffe08a" ${line} stroke-width="2.2"/>
      <line x1="0" y1="-36" x2="0" y2="-44" ${line} stroke-width="2.2"/>
      <path d="M0 -44 l9 3 -9 3 Z" fill="#ff7f9c" ${line} stroke-width="1.6"/>
    </g>
  </svg>`;

  // Star Battle: a grid of soft regions with a few sleepy stars.
  const starbattle = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#ece4fb"/>
    <g transform="translate(48 6)">
      ${(() => {
        const reg = ["aabbbc", "aabdcc", "eeddcc", "efddgg", "fffhgg"], col = { a: "#ffd0dc", b: "#ffe9a8", c: "#c8ebf7", d: "#d9f0c4", e: "#e8d9fb", f: "#ffdcc4", g: "#c4ece4", h: "#fff6c8" };
        let out = "";
        reg.forEach((row, r) => [...row].forEach((k, c) => { out += `<rect x="${c * 18}" y="${r * 21.6}" width="18" height="21.6" fill="${col[k]}" stroke="${O}" stroke-width=".8" stroke-opacity=".5"/>`; }));
        return out;
      })()}
      <rect width="108" height="108" rx="3" fill="none" ${line} stroke-width="2.6"/>
      ${[[1, 0], [4, 1], [2, 3], [5, 4]].map(([c, r]) => `
        <path transform="translate(${c * 18 + 9} ${r * 21.6 + 11})" d="M0 -8.5 L2.5 -3.2 L8.2 -2.6 L3.9 1.3 L5.1 7 L0 4 L-5.1 7 L-3.9 1.3 L-8.2 -2.6 L-2.5 -3.2 Z" fill="#ffd24d" ${line} stroke-width="1.6"/>`).join("")}
    </g>
  </svg>`;

  // Dress-up: a frilly party dress on a hanger with sparkles.
  const dressup = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#ffe3ee"/>
    <line x1="30" y1="14" x2="170" y2="14" ${line} stroke-width="3"/>
    <g transform="translate(100 14)">
      <path d="M0 0 q-5 -1 -5 4 q0 4 5 6 L-26 22 H26 L0 10" fill="none" ${line} stroke-width="2.2"/>
      <path d="M-13 22 L-17 36 Q-12 42 -11 48 L-34 92 Q0 102 34 92 L11 48 Q12 42 17 36 L13 22 Q0 30 -13 22 Z" fill="#c8a8f0" ${line} stroke-width="2.4"/>
      <path d="M-11 48 H11" ${line} stroke-width="2"/>
      <path d="M-34 92 q6 6 11 0 q6 6 11 0 q6 6 12 0 q6 6 11 0 q6 6 11 0 q6 6 11 0" fill="#fffdf8" ${line} stroke-width="2"/>
      <path d="M0 44 l-6 -4 v8 Z M0 44 l6 -4 v8 Z" fill="#ff7f9c" ${line} stroke-width="1.6"/>
      <circle cx="-12" cy="66" r="2" fill="#fffdf8"/><circle cx="8" cy="74" r="2" fill="#fffdf8"/><circle cx="-2" cy="58" r="1.6" fill="#fffdf8"/>
    </g>
    ${[[48, 54, 1], [152, 44, .8], [156, 90, 1.1], [42, 96, .7]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10 Z" fill="#ffe08a" ${line} stroke-width="1.6"/>`).join("")}
  </svg>`;

  // Cozy Kitchen: a happy frying pan with a sunny-side egg.
  const kitchen = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#ffe9d6"/>
    <rect y="88" width="200" height="32" fill="#f9dfb0"/>
    <line x1="0" y1="88" x2="200" y2="88" ${line} stroke-width="2"/>
    <g transform="translate(92 70)">
      <rect x="40" y="-6" width="52" height="12" rx="6" fill="#c99560" ${line} stroke-width="2.4"/>
      <ellipse rx="46" ry="26" fill="#8fa3c0" ${line} stroke-width="2.6"/>
      <ellipse cy="-2" rx="38" ry="19" fill="#b4c4dc"/>
      <path d="M-26 -4 q-6 -14 10 -16 q8 -12 24 -4 q16 -4 18 10 q10 8 -4 16 q-8 10 -24 6 q-20 4 -24 -12 Z" fill="#fffdf8" ${line} stroke-width="2.2"/>
      <circle cx="0" cy="-4" r="11" fill="#ffc94d" ${line} stroke-width="2.2"/>
      <circle cx="-4" cy="-6" r="1.6" fill="${O}"/><circle cx="4" cy="-6" r="1.6" fill="${O}"/>
      <ellipse cx="-7" cy="-1.5" rx="2.4" ry="1.5" fill="#ff9fb0"/><ellipse cx="7" cy="-1.5" rx="2.4" ry="1.5" fill="#ff9fb0"/>
      <path d="M-2 -2 q1 1.8 2 0 q1 1.8 2 0" fill="none" ${line} stroke-width="1.3"/>
    </g>
    <path d="M70 30 q-6 -8 0 -14 q6 -6 0 -14 M92 28 q-6 -8 0 -14 q6 -6 0 -14 M114 30 q-6 -8 0 -14 q6 -6 0 -14" fill="none" stroke="#fffdf8" stroke-width="3.4" stroke-linecap="round"/>
  </svg>`;

  // Chess: a chibi pawn on a soft board, with the three opponents waiting (horse, alligator, lion).
  const pal = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
      <circle cx="-3.4" cy="0" r="1.5" fill="${O}"/><circle cx="3.4" cy="0" r="1.5" fill="${O}"/>
      <ellipse cx="-6" cy="3.6" rx="2.2" ry="1.4" fill="#ff9fb0"/><ellipse cx="6" cy="3.6" rx="2.2" ry="1.4" fill="#ff9fb0"/>
      <path d="M-1.6 2.6 q1.6 1.8 3.2 0" fill="none" ${line} stroke-width="1.2"/></g>`;
  const chess = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#e8f1dd"/>
    <g transform="translate(28 66)">
      ${[0, 1, 2, 3, 4, 5].map((c) => [0, 1].map((r) => `<rect x="${c * 24}" y="${r * 24}" width="24" height="24" fill="${(c + r) % 2 ? "#c99560" : "#f9dfb0"}"/>`).join("")).join("")}
      <rect width="144" height="48" fill="none" ${line} stroke-width="2.4"/>
    </g>
    <g transform="translate(96 78)">
      <path d="M-17 0 Q-17 -6 -11 -7 L-7 -20 Q-14 -24 -12 -31 Q-6 -36 0 -36 Q6 -36 12 -31 Q14 -24 7 -20 L11 -7 Q17 -6 17 0 Z" fill="#fffdf8" ${line} stroke-width="2.4"/>
      <circle cy="-44" r="12" fill="#fffdf8" ${line} stroke-width="2.4"/>
      ${pal(0, -44, 0.95)}
    </g>
    <g transform="translate(136 50) scale(.82)">
      <ellipse cx="0" cy="0" rx="12" ry="13" fill="#d9a774" ${line} stroke-width="2.2"/>
      <path d="M-7 -12 l-3 -8 l7 5 M7 -12 l3 -8 l-7 5" fill="#d9a774" ${line} stroke-width="2"/>
      <path d="M-3 -13 q3 -6 6 0" fill="#8a5a3a" ${line} stroke-width="1.6"/>
      ${pal(0, 1, 0.85)}
    </g>
    <g transform="translate(160 50) scale(.82)">
      <rect x="-13" y="-10" width="26" height="22" rx="10" fill="#8fd08a" ${line} stroke-width="2.2"/>
      <circle cx="-6" cy="-11" r="4.5" fill="#8fd08a" ${line} stroke-width="2"/><circle cx="6" cy="-11" r="4.5" fill="#8fd08a" ${line} stroke-width="2"/>
      <circle cx="-6" cy="-11" r="1.5" fill="${O}"/><circle cx="6" cy="-11" r="1.5" fill="${O}"/>
      <ellipse cx="-7" cy="3" rx="2.2" ry="1.4" fill="#ff9fb0"/><ellipse cx="7" cy="3" rx="2.2" ry="1.4" fill="#ff9fb0"/>
      <path d="M-5 5 q5 3 10 0" fill="none" ${line} stroke-width="1.3"/>
    </g>
    <g transform="translate(184 50) scale(.82)">
      ${[...Array(10)].map((_, i) => { const a = i * Math.PI / 5; return `<circle cx="${(13 * Math.cos(a)).toFixed(1)}" cy="${(13 * Math.sin(a)).toFixed(1)}" r="5.5" fill="#f0a04a" ${line} stroke-width="1.8"/>`; }).join("")}
      <circle r="11" fill="#ffd36b" ${line} stroke-width="2.2"/>
      ${pal(0, 0, 0.85)}
    </g>
  </svg>`;

  // Tile Garden (mahjong solitaire): a little stack of cream tiles with garden pictures, one pair glowing.
  const tile = (x, y, sym, glow) => `<g transform="translate(${x} ${y})">
      <rect x="2.5" y="3" width="24" height="31" rx="4" fill="#c99560" ${line} stroke-width="2"/>
      <rect width="24" height="31" rx="4" fill="${glow ? "#fff3b8" : "#fffdf8"}" ${line} stroke-width="2.2"/>${sym}</g>`;
  const SYM = {
    flower: `${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="12" cy="9.5" rx="3" ry="4.4" transform="rotate(${a} 12 15.5)" fill="#ff9fb0"/>`).join("")}<circle cx="12" cy="15.5" r="2.6" fill="#ffd24d"/>`,
    leaf: `<path d="M6 24 Q6 9 19 7 Q19 21 6 24 Z" fill="#8fd08a" ${line} stroke-width="1.4"/><path d="M8 22 L16 11" ${line} stroke-width="1.2"/>`,
    dots: `<circle cx="8" cy="9" r="2.8" fill="#7fb8e6"/><circle cx="16" cy="15.5" r="2.8" fill="#ff7f9c"/><circle cx="8" cy="22" r="2.8" fill="#7fb8e6"/>`,
    sun: `<circle cx="12" cy="15.5" r="5" fill="#ffc94d" ${line} stroke-width="1.4"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M12 6.5 V8.5" transform="rotate(${a} 12 15.5)" ${line} stroke-width="1.4"/>`).join("")}`,
  };
  const tiles = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#fde9d9"/>
    ${[[52, 62, "leaf"], [78, 62, "dots"], [104, 62, "sun"], [130, 62, "leaf"]].map(([x, y, k]) => tile(x, y, SYM[k])).join("")}
    ${[[65, 34, "sun"], [91, 34, "flower", 1], [117, 34, "dots"]].map(([x, y, k, g]) => tile(x, y, SYM[k], g)).join("")}
    ${tile(156, 64, SYM.flower, 1)}
    ${[[150, 22, .8], [40, 34, .6], [186, 50, .6]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10 Z" fill="#ffe08a" ${line} stroke-width="1.6"/>`).join("")}
  </svg>`;

  // Sparkle Swap (match-3): a little board of gems, two of them swapping, a row of three sparkling.
  const GEM = {
    ruby: ["#ff7f9c", "M0 -9 L8 -3 L5 8 L-5 8 L-8 -3 Z"],
    sky: ["#7fc4ee", "M0 -9 L9 0 L0 9 L-9 0 Z"],
    lime: ["#9ad97a", "M-7 -7 H7 V7 H-7 Z"],
    sun: ["#ffd24d", "M0 -9 L2.6 -3 L8.6 -2.8 L4 1.6 L5.4 8 L0 4.6 L-5.4 8 L-4 1.6 L-8.6 -2.8 L-2.6 -3 Z"],
    plum: ["#c8a8f0", "M0 -9 A9 9 0 1 1 -0.1 -9 Z"],
  };
  const gem = (x, y, k) => `<g transform="translate(${x} ${y})"><path d="${GEM[k][1]}" fill="${GEM[k][0]}" ${line} stroke-width="2"/><path d="M-3 -4 L-1 -6" stroke="#fffdf8" stroke-width="2" stroke-linecap="round"/></g>`;
  const gems = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#efe4fb"/>
    <g transform="translate(16 8) scale(.94)">
    <rect x="38" y="14" width="124" height="94" rx="10" fill="#fffdf8" ${line} stroke-width="2.4"/>
    <rect x="44" y="74" width="72" height="26" rx="8" fill="#fff3b8"/>
    ${[["sky", "lime", "ruby", "plum", "sky"], ["plum", "ruby", "sun", "lime", "ruby"], ["sun", "sun", "sun", "sky", "plum"]]
      .map((row, r) => row.map((k, c) => gem(56 + c * 22, 32 + r * 26, k)).join("")).join("")}
    <path d="M89 45 q11 -12 22 0" fill="none" ${line} stroke-width="2"/><path d="M107 41 l4 4 l-5 2" fill="none" ${line} stroke-width="2"/>
    </g>
    ${[[24, 70, .8], [188, 14, .6], [190, 100, .8]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10 Z" fill="#ffe08a" ${line} stroke-width="1.6"/>`).join("")}
  </svg>`;

  // Spider Solitaire: a fan of cute cards (King down to Ace) and a little smiling spider on its thread.
  const SUIT = {
    spade: "M0 -7 C-3 -3 -7 -1 -7 2.5 C-7 5.5 -3 6.5 -1 4 L-2 8 H2 L1 4 C3 6.5 7 5.5 7 2.5 C7 -1 3 -3 0 -7 Z",
    heart: "M0 7 C-4 3.5 -7 1 -7 -2 C-7 -5 -4 -7 -2 -6 C-1 -5.6 -0.4 -4.8 0 -4 C0.4 -4.8 1 -5.6 2 -6 C4 -7 7 -5 7 -2 C7 1 4 3.5 0 7 Z",
  };
  const card = (rot, rank, suit, col) => `<g transform="rotate(${rot} 110 128)">
      <rect x="92" y="34" width="36" height="52" rx="5" fill="#fffdf8" ${line} stroke-width="2.2"/>
      <text x="97" y="47" font-family="ui-rounded, 'Nunito', sans-serif" font-weight="800" font-size="11" fill="${col}">${rank}</text>
      <path transform="translate(110 64) scale(1.15)" d="${SUIT[suit]}" fill="${col}"/></g>`;
  const cards = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#e3ecf8"/>
    <rect y="96" width="200" height="24" fill="#bfd9c2"/>
    <line x1="0" y1="96" x2="200" y2="96" ${line} stroke-width="2"/>
    ${card(-24, "K", "spade", "#7a6bc4")}${card(-8, "Q", "heart", "#ff7f9c")}${card(8, "J", "spade", "#7a6bc4")}${card(24, "A", "heart", "#ff7f9c")}
    <path d="M172 0 V40" ${line} stroke-width="1.2"/>
    <g transform="translate(172 48)">
      <path d="M-8 -4 l-6 -4 M-8 0 h-8 M-8 4 l-6 4 M8 -4 l6 -4 M8 0 h8 M8 4 l6 4" ${line} stroke-width="1.8" fill="none"/>
      <circle r="9" fill="#8b7bd6" ${line} stroke-width="2.2"/>
      <circle cx="-3" cy="-1" r="1.5" fill="#fffdf8"/><circle cx="3" cy="-1" r="1.5" fill="#fffdf8"/>
      <ellipse cx="-5.4" cy="3" rx="1.8" ry="1.1" fill="#ffb8c8"/><ellipse cx="5.4" cy="3" rx="1.8" ry="1.1" fill="#ffb8c8"/>
      <path d="M-1.4 2.6 q1.4 1.6 2.8 0" fill="none" stroke="#fffdf8" stroke-width="1.2" stroke-linecap="round"/>
    </g>
  </svg>`;

  // Cryptic Crossword: a little grid (no real puzzle text), a few answers pencilled in as soft colour, and a smiling pencil.
  const XW = ["..#..", ".#.#.", ".....", ".#.#.", "..#.."];
  const XFILL = { "2,0": 1, "2,1": 1, "2,2": 1, "2,3": 1, "2,4": 1, "0,4": 2, "1,4": 2, "3,4": 2 };
  const crossword = `
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect width="200" height="120" fill="#fff1dc"/>
    <g transform="translate(66 20) scale(.8) rotate(-4 46 46)">
      <rect x="3" y="4" width="92" height="92" rx="6" fill="#c99560" ${line} stroke-width="2"/>
      <rect width="92" height="92" rx="6" fill="#fffdf8" ${line} stroke-width="2.4"/>
      ${XW.map((row, r) => [...row].map((ch, c) => `<rect x="${4 + c * 16.8}" y="${4 + r * 16.8}" width="16.8" height="16.8" fill="${ch === "#" ? "#7a4e32" : XFILL[r + "," + c] === 1 ? "#ffd0dc" : XFILL[r + "," + c] === 2 ? "#cde9f7" : "#fffdf8"}" stroke="#c9a88a" stroke-width="1"/>`).join("")).join("")}
      <rect x="4" y="4" width="84" height="84" fill="none" ${line} stroke-width="2"/>
      ${[[0, 0], [3, 0], [0, 2], [4, 0]].map(([c, r]) => `<circle cx="${7.5 + c * 16.8}" cy="${7.5 + r * 16.8}" r="1.6" fill="#c9a88a"/>`).join("")}
    </g>
    <g transform="translate(154 66) rotate(32) scale(.9)">
      <path d="M-6 -40 H6 V22 L0 34 L-6 22 Z" fill="#ffd24d" ${line} stroke-width="2.2"/>
      <path d="M-6 22 L0 34 L6 22 Z" fill="#f9dfb0" ${line} stroke-width="2"/>
      <path d="M-2 30 L0 34 L2 30 Z" fill="${O}"/>
      <rect x="-6" y="-52" width="12" height="9" rx="3" fill="#ff9fb0" ${line} stroke-width="2"/>
      <rect x="-6" y="-44" width="12" height="5" fill="#c9c3d6" ${line} stroke-width="1.6"/>
      <circle cx="-2.4" cy="-14" r="1.4" fill="${O}"/><circle cx="2.4" cy="-14" r="1.4" fill="${O}"/>
      <path d="M-1.6 -10.5 q1.6 1.6 3.2 0" fill="none" ${line} stroke-width="1.2"/>
    </g>
    ${[[42, 78, .8], [186, 16, .6]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10 Z" fill="#ffe08a" ${line} stroke-width="1.6"/>`).join("")}
  </svg>`;

  return { cabinet, sunmoon, fish, stars, lantern, tents, starbattle, dressup, kitchen, chess, tiles, gems, cards, crossword };
})();
