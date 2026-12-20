// All the little pictures, drawn as SVG in code.
window.ART = (function () {
  // the crab mascot, in the house style: brown outline, dot eyes on stalks, pink cheeks
  const O = "#7a4e32", CH = "#ffb0c0";
  const crabLegs = (side) => {
    const m = (d) => side < 0 ? d : d.replace(/(-?\d+(\.\d+)?) (-?\d+(\.\d+)?)/g, (_, x, _a, y) => `${100 - x} ${y}`);
    return [m("M31 56 C23 57 17 61 13 68 C16 70 19 69 21 66 C24 62 28 61 32 61 Z"),
            m("M34 62 C28 66 24 70 22 76 C25 77 27 75 28 72 C30 68 33 67 37 66 Z")]
      .map(d => `<path d="${d}" fill="#f47a55" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`).join("");
  };
  const claw = (side) => {
    const m = (d) => side < 0 ? d : d.replace(/(-?\d+(\.\d+)?) (-?\d+(\.\d+)?)/g, (_, x, _a, y) => `${100 - x} ${y}`);
    return `<path d="${m("M30 46 C21 43 16 37 15 29 L21 28 C22 34 26 38 32 41 Z")}" fill="#f47a55" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="${m("M9 27 C5 17 10 8 18 8 C21 12 20 16 17 19 C21 17 25 15 27 19 C27 25 22 31 15 31 C12 31 10 29 9 27 Z")}" fill="#ff8a63" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>`;
  };
  const crab = (mood) => `
<svg viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg" class="crab">
  <g class="crab-legs">${crabLegs(-1)}${crabLegs(1)}</g>
  <g class="crab-claw-l">${claw(-1)}</g>
  <g class="crab-claw-r">${claw(1)}</g>
  <path d="M38.5 36 L38.5 24 L42.5 24 L42.5 36 Z M57.5 36 L57.5 24 L61.5 24 L61.5 36 Z" fill="#f47a55" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="40.5" cy="21" r="6" fill="#fffaf3" stroke="${O}" stroke-width="3"/><circle cx="59.5" cy="21" r="6" fill="#fffaf3" stroke="${O}" stroke-width="3"/>
  <circle cx="41.3" cy="21.6" r="3" fill="${O}"/><circle cx="60.3" cy="21.6" r="3" fill="${O}"/>
  <path d="M21 52 C21 38 34 32 50 32 C66 32 79 38 79 52 C79 63 66 69 50 69 C34 69 21 63 21 52 Z" fill="#f47a55" stroke="${O}" stroke-width="3.6" stroke-linejoin="round"/>
  <path d="M31 59 C40 65 60 65 69 59 C62 67 38 67 31 59 Z" fill="#ff9b76"/>
  <ellipse cx="35" cy="53" rx="5" ry="3.1" fill="${CH}"/><ellipse cx="65" cy="53" rx="5" ry="3.1" fill="${CH}"/>
  ${mood === "happy"
    ? `<path d="M44 50 Q47 54.5 50 50 Q53 54.5 56 50" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M46 51 Q50 54 54 51" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`}
</svg>`;


  const palm = `
<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="20" cy="35" rx="11" ry="3" fill="#000" opacity=".12"/>
  <path d="M19 35 Q17 24 22 13" stroke="#a8743f" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <path d="M19.6 30 l3 -.6 M19 25 l3 -.4 M20 20 l3 0" stroke="#8a5a2c" stroke-width="1.2"/>
  <g fill="#4fb36a">
    <path d="M22 13 q-9 -4 -15 3 q8 -1 15 -3z"/>
    <path d="M22 13 q9 -5 15 2 q-8 -2 -15 -2z"/>
    <path d="M22 13 q-4 -9 -12 -8 q7 3 12 8z"/>
    <path d="M22 13 q4 -9 12 -7 q-7 2 -12 7z"/>
  </g>
  <circle cx="21" cy="15" r="1.8" fill="#7a4b26"/><circle cx="23.5" cy="15.5" r="1.8" fill="#7a4b26"/>
</svg>`;

  const flower = (c) => `
<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
  <path d="M20 34 v-10" stroke="#4fb36a" stroke-width="2.4"/>
  <path d="M20 30 q-6 -1 -7 -6 q5 0 7 6z M20 29 q6 -1 7 -6 q-5 0 -7 6z" fill="#5fc27a"/>
  <g fill="${c}"><circle cx="20" cy="13" r="4.6"/><circle cx="26" cy="17.5" r="4.6"/><circle cx="24" cy="24" r="4.6"/><circle cx="16" cy="24" r="4.6"/><circle cx="14" cy="17.5" r="4.6"/></g>
  <circle cx="20" cy="19" r="3.6" fill="#ffd45e"/>
</svg>`;

  const shell = `
<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
  <path d="M20 31 L9 17 Q20 4 31 17 Z" fill="#ffb3c4"/>
  <path d="M20 31 L14 13 M20 31 L20 10 M20 31 L26 13" stroke="#f0879f" stroke-width="1.6"/>
  <path d="M16 31 h8 l-4 3z" fill="#f0879f"/>
</svg>`;

  const star = `
<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
  <path d="M20 7 L23.6 16 L33 16.6 L25.6 22.6 L28 32 L20 26.8 L12 32 L14.4 22.6 L7 16.6 L16.4 16 Z" fill="#ffa95e" stroke="#f08a3c" stroke-width="1.5" stroke-linejoin="round"/>
  <circle cx="20" cy="19" r="1.2" fill="#f08a3c"/><circle cx="17" cy="22" r="1" fill="#f08a3c"/><circle cx="23" cy="22" r="1" fill="#f08a3c"/>
</svg>`;

  const turtle = `
<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
  <g fill="#7cc98a"><ellipse cx="10" cy="15" rx="4" ry="2.6" transform="rotate(-30 10 15)"/><ellipse cx="30" cy="15" rx="4" ry="2.6" transform="rotate(30 30 15)"/>
  <ellipse cx="11" cy="28" rx="4" ry="2.6" transform="rotate(30 11 28)"/><ellipse cx="29" cy="28" rx="4" ry="2.6" transform="rotate(-30 29 28)"/>
  <circle cx="20" cy="8" r="4.2"/></g>
  <circle cx="18.4" cy="7.2" r=".9" fill="#2f3b3a"/><circle cx="21.6" cy="7.2" r=".9" fill="#2f3b3a"/>
  <ellipse cx="20" cy="21" rx="10" ry="11" fill="#3f9a6b"/>
  <path d="M20 13 l5 4 l-2 6 h-6 l-2 -6z" fill="#5fb983"/>
  <path d="M14 26 l3 -3 h6 l3 3" stroke="#5fb983" stroke-width="1.6" fill="none"/>
</svg>`;

  const hut = `
<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="20" cy="34" rx="12" ry="2.6" fill="#000" opacity=".12"/>
  <rect x="11" y="19" width="18" height="14" rx="2" fill="#e8b874"/>
  <rect x="17" y="24" width="6" height="9" rx="3" fill="#8a5a2c"/>
  <path d="M6 21 L20 8 L34 21 Q20 18 6 21z" fill="#c98b3e"/>
  <path d="M9 19 l3 3 M14 17 l2 4 M20 16 v4 M26 17 l-2 4 M31 19 l-3 3" stroke="#a96d2a" stroke-width="1.2"/>
</svg>`;

  return { crab, palm, flower, shell, star, turtle, hut };
})();
