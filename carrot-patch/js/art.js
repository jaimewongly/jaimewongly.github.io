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

  // The carrot's own leafy top (same leaves, a little bigger) with its orange shoulder peeking out of a soil mound:
  // what pops up from every dug square when the patch is harvested.
  const carrotTop = `
<svg viewBox="0 0 40 40" aria-hidden="true">
 <g stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
  <g transform="translate(20 23) scale(1.3) translate(-20 -14)">
   <path d="M20 12 C16 6 11 5 8 7 C11 10 15 12 19 14 Z M20 12 C20 6 22 3 25 2 C25 6 23 10 21 13 Z M21 13 C25 8 29 7 32 9 C29 12 25 13 21 15 Z" fill="${LEAF}" stroke-width="1.55"/>
  </g>
  <path d="M11.5 33 C11.5 23.5 28.5 23.5 28.5 33 Z" fill="${ORANGE}"/>
  <path d="M15.5 28.5 h3" stroke-width="1.6"/>
  <path d="M5 37 C8 31 32 31 35 37 Z" fill="${SOIL}"/>
 </g>
</svg>`;

  // What a dug square sometimes turns up: a little pulled carrot lying on the earth (art pass, 2026-12-24; it was a sprout).
  const sprout = `
<svg viewBox="0 0 40 40" aria-hidden="true">
 <g transform="rotate(38 20 20)" stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
  <path d="M20 13 C15 9 12 4 14 1.5 C18 3 20 8 20 13 Z M20 13 C20 8 22 3 26 1.5 C28 4 25 9 20 13 Z" fill="${LEAF}"/>
  <path d="M13.5 14.5 C16.5 11.8 23.5 11.8 26.5 14.5 C25.5 23 23 31 20.9 36.4 C20.4 37.6 19.6 37.6 19.1 36.4 C17 31 14.5 23 13.5 14.5 Z" fill="${ORANGE}"/>
  <path d="M16.6 20 h3.2 M18.4 26 h3.2" stroke-width="1.7"/>
 </g>
</svg>`;

  // A wooden "shh" sign = the flag: a big cream board with carrot-orange letters (bigger and bolder 2026-12-27,
  // so it pops against the grass; its square turns mustard in css).
  const sign = `
<svg viewBox="0 0 40 40" aria-hidden="true">
 <g stroke="${O}" stroke-width="2.2" stroke-linejoin="round">
  <path d="M11 37 C14 33.5 26 33.5 29 37 Z" fill="${SOIL}"/>
  <rect x="17.5" y="21" width="5" height="14" rx="1" fill="#a8743f"/>
  <rect x="3" y="3" width="34" height="19" rx="4.5" fill="#fffaf3"/>
 </g>
 <text x="20" y="17.2" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" font-size="13" font-weight="700" fill="#e9782f">shh</text>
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

  // The bunny mascot on the shared mascot body (js/mascots.js): waving (ta-da pose), holding a carrot.
  // The class hooks keep the bob, ear wiggle, wave and sad state in css/style.css working.
  const bunny = MASCOTS.build(MASCOTS.A.bunny, "tada", {
    vb: "2 -40 196 290", attrs: 'aria-hidden="true"',
    hooks: { root: "b-body", earL: ["b-ear-l", [76, 56]], earR: ["b-ear-r", [124, 56]], arm: ["b-arm", [72, 172]] },
  });

  const sound = (on) => `
<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>
${on ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'
     : '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;

  return { carrot, carrotTop, sprout, sign, mole, bunny, sound };
})();
