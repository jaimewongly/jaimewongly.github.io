// All art is drawn in code as small SVGs (original, no outside assets).
// House style: flat retro chibi. Flat fills, one thick warm-brown outline (#7a4e32),
// big heads, dot eyes, tiny limbs, no gradients. See house-style.md in the notes folder.
window.ART = (() => {
  const O = "#7a4e32";          // the one outline colour
  const CREAM = "#fffdf8";      // bunny fur
  const PINK = "#ffb8c8";       // inner ears, paws
  const BLUSH = "#ffb0c0";
  const NOSE = "#ff7f9c";
  const ORANGE = "#ff9a4d";
  const LEAF = "#7cc46a";
  const MOLE = "#b6a1b8";       // soft mauve fur
  const MUZZLE = "#e6dae6";
  const SOIL = "#d9b48c";

  const carrot = (extra = "") => `
<svg viewBox="0 0 40 40" ${extra} aria-hidden="true">
 <g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
  <path d="M20 12 C16 6 11 5 8 7 C11 10 15 12 19 14 Z M20 12 C20 6 22 3 25 2 C25 6 23 10 21 13 Z M21 13 C25 8 29 7 32 9 C29 12 25 13 21 15 Z" fill="${LEAF}"/>
  <path d="M12.5 15.5 C16 12 24 12 27.5 15.5 C26 24 23 31 20.8 36.5 C20.2 37.8 19.2 37.8 18.7 36.5 C16 30 13.5 23 12.5 15.5 Z" fill="${ORANGE}"/>
  <path d="M15.5 21 h3.5 M17.5 27 h3.5" stroke-width="1.8"/>
 </g>
</svg>`;

  const sprout = `
<svg viewBox="0 0 40 40" aria-hidden="true">
 <g stroke="${O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
  <path d="M12 31 C14 27 26 27 28 31 Z" fill="${SOIL}"/>
  <path d="M20 29 C20 26 20 23 20 21" fill="none"/>
  <path d="M20 22 C16 16 11 17 10 20 C13 23 17 23 20 22 Z" fill="#9bd583"/>
  <path d="M20 21 C23 14 28 14 30 17 C27 21 23 22 20 21 Z" fill="${LEAF}"/>
 </g>
</svg>`;

  // A little wooden "shh" sign = the flag.
  const sign = `
<svg viewBox="0 0 40 40" aria-hidden="true">
 <g stroke="${O}" stroke-width="2.2" stroke-linejoin="round">
  <path d="M13 36 C15 33 25 33 27 36 Z" fill="${SOIL}"/>
  <rect x="18" y="18" width="4" height="16" rx="1" fill="#c99560"/>
  <rect x="5.5" y="6.5" width="29" height="15" rx="4" fill="#f9dfb0"/>
 </g>
 <text x="20" y="17.6" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" font-size="10" font-weight="600" fill="${O}">shh</text>
</svg>`;

  // A round chibi mole peeking out of its hole: big head, star nose, tiny pink paws.
  // Sleeping: closed-eye smile. Woken: puffed cheeks and a little pout (no teeth, no claws).
  const star = (cx, cy, R, r) => {
    let d = "";
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r : R;
      d += (k ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(2) + " " + (cy + rr * Math.sin(a)).toFixed(2);
    }
    return d + "Z";
  };
  const nose = star(20, 21.4, 3.9, 2.1);
  const MOLE_SLEEP = "M5.5 34 C4.5 20 10.5 8.5 20 8.5 C29.5 8.5 35.5 20 34.5 34 Z";
  const MOLE_PUFF = "M5.5 34 C2 31 1.8 23.5 6.6 21 C8.6 13 13.6 8.5 20 8.5 C26.4 8.5 31.4 13 33.4 21 C38.2 23.5 38 31 34.5 34 Z";
  const mole = (awake) => `
<svg viewBox="0 0 40 40" aria-hidden="true">
 <g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
  <path d="${awake ? MOLE_PUFF : MOLE_SLEEP}" fill="${MOLE}"/>
  <path d="M12 34 C11.5 27 15 23.5 20 23.5 C25 23.5 28.5 27 28 34 Z" fill="${MUZZLE}" stroke="none"/>
  <path d="M2.5 35.5 C6 31.5 34 31.5 37.5 35.5 C37.5 38.2 2.5 38.2 2.5 35.5 Z" fill="${SOIL}"/>
  <path d="M9.5 33.6 C9.5 30.6 15 30.6 15 33.6 C15 35 9.5 35 9.5 33.6 Z M25 33.6 C25 30.6 30.5 30.6 30.5 33.6 C30.5 35 25 35 25 33.6 Z" fill="${PINK}" stroke-width="1.8"/>
 </g>
 ${awake
   ? `<ellipse cx="9" cy="25.5" rx="3.6" ry="2.6" fill="${BLUSH}"/><ellipse cx="31" cy="25.5" rx="3.6" ry="2.6" fill="${BLUSH}"/>
      <circle cx="14.6" cy="18" r="1.9" fill="${O}"/><circle cx="25.4" cy="18" r="1.9" fill="${O}"/>
      <path d="M11.8 13.6 L16.2 15.2 M28.2 13.6 L23.8 15.2" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M17.8 29.8 C18.8 28.4 21.2 28.4 22.2 29.8" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`
   : `<ellipse cx="11" cy="23" rx="2.8" ry="1.9" fill="${BLUSH}"/><ellipse cx="29" cy="23" rx="2.8" ry="1.9" fill="${BLUSH}"/>
      <path d="M12.4 17.6 C13.6 19.6 16 19.6 17.2 17.6 M22.8 17.6 C24 19.6 26.4 19.6 27.6 17.6" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M17.8 28.4 C19 30 21 30 22.2 28.4" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>`}
 <path class="m-nose" d="${nose}" fill="${NOSE}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>
</svg>`;

  // The bunny mascot: standing, waving, holding a carrot.
  const bunny = `
<svg viewBox="12 6 176 250" aria-hidden="true">
 <g class="b-body" stroke="${O}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="100" cy="246" rx="44" ry="6" fill="#000" opacity=".08" stroke="none"/>
  <g class="b-ear-l"><path d="M64 102 C56 70 52 40 60 24 C68 12 82 18 84 34 C86 54 86 76 88 96 Z" fill="${CREAM}"/>
   <path d="M67 90 C62 68 62 46 67 34 C72 28 77 36 77 50 C77 64 77 78 77 90 Z" fill="${PINK}" stroke="none"/></g>
  <g class="b-ear-r"><path d="M136 102 C144 70 148 40 140 24 C132 12 118 18 116 34 C114 54 114 76 112 96 Z" fill="${CREAM}"/>
   <path d="M133 90 C138 68 138 46 133 34 C128 28 123 36 123 50 C123 64 123 78 123 90 Z" fill="${PINK}" stroke="none"/></g>
  <path d="M72 180 C66 200 64 220 70 234 C72 246 92 246 95 238 C97 234 103 234 105 238 C108 246 128 246 130 234 C136 220 134 200 128 180 Z" fill="${CREAM}"/>
  <path d="M86 198 C84 214 88 228 100 228 C112 228 116 214 114 198" fill="#fff1e2" stroke="none"/>
  <path d="M52 170 C38 150 42 112 62 96 C76 86 124 86 138 96 C158 112 162 150 148 170 C134 190 66 190 52 170 Z" fill="${CREAM}"/>
  <path d="M78 183 C68 190 68 204 78 210 C84 212 88 208 86 202 C83 198 82 193 84 187 Z" fill="${CREAM}"/>
  <path d="M97 199 C100 189 107 183 115 181 C112 190 106 196 99 203 Z M95 199 C92 190 93 182 98 176 C100 185 99 192 98 200 Z" fill="${LEAF}" stroke-width="3.5"/>
  <path d="M66 234 C72 222 82 208 90 199 C95 194 102 199 99 205 C92 216 80 228 66 234 Z" fill="${ORANGE}" stroke-width="3.5"/>
  <path d="M80 216 l5 3 M73 225 l4 2.5" stroke-width="2.6"/>
  <path d="M80 202 C86 198 94 202 92 210 C90 216 82 216 79 211 Z" fill="${CREAM}" stroke-width="4"/>
  <path class="b-arm" d="M124 186 C134 178 140 168 144 158 C147 150 158 152 156 162 C152 174 142 188 130 196 Z" fill="${CREAM}"/>
  <path class="b-wave" d="M163 140 q6 4 6 12 M171 134 q8 6 8 18" fill="none" stroke-width="3.5"/>
  <ellipse cx="68" cy="156" rx="9" ry="5.5" fill="${BLUSH}" stroke="none"/><ellipse cx="132" cy="156" rx="9" ry="5.5" fill="${BLUSH}" stroke="none"/>
  <circle class="b-eye" cx="81" cy="141" r="5.4" fill="${O}" stroke="none"/><circle class="b-eye" cx="119" cy="141" r="5.4" fill="${O}" stroke="none"/>
  <path class="b-sad" d="M71 131 L87 125 M113 125 L129 131" fill="none" stroke-width="3.4"/>
  <path d="M95 150 h10 l-5 5.5 Z" fill="${NOSE}" stroke="${NOSE}" stroke-width="2"/>
  <path d="M91 158 q4.5 5 9 0 q4.5 5 9 0" fill="none" stroke-width="3"/>
 </g>
</svg>`;

  const sound = (on) => `
<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>
${on ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'
     : '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;

  return { carrot, sprout, sign, mole, bunny, sound };
})();
