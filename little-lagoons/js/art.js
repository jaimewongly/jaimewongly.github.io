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


  // The island decorations (Mr. Picky, 2026-12-23; Jaime's picks). Same things in the same places and at the same small size
  // as before, now drawn in the house style: brown outline, flat fills. Each is plain markup in a 40 x 40 box; the ones
  // wrapped in a scale() group are shrunk about the middle so they sit as small on the sand as the old drawings did.
  const palm = `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><path d="M10.5,37 C13.5,33.8 26.5,33.8 29.5,37 Z" fill="#f7e3bb" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M17.2,35.4 C15.8,28 16.8,20 20.6,13.4 L24,14.8 C21,21 20.4,28 21.8,35.4 Z" fill="#c99560" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M17.4,30.4 l3.6,-0.4 M17.6,25 l3.4,0 M19,19.8 l3,0.8" fill="none" stroke="#7a4e32" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M23,13 C22,6.6 16.6,2.6 9.6,3.6 C14,6.6 17,10.6 18.6,15 Z" fill="#4fb36a" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M22.4,13 C23.6,6.6 29,3 35,4.4 C30.6,7 28,10.8 26.6,15 Z" fill="#4fb36a" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M22.8,12.4 C16,5.6 7.6,8 3.8,16.4 C10,13.8 16.6,14.6 22.8,16.2 Z" fill="#5fc27a" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M22.4,12.4 C29,5.6 35.6,8.6 38,16.8 C33,14 28,14.6 22.4,16.2 Z" fill="#5fc27a" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="20.8" cy="16.6" r="2.1" fill="#8a5a32" stroke="#7a4e32" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="24.4" cy="17" r="2.1" fill="#8a5a32" stroke="#7a4e32" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;

  const flower = (c) => `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><g transform="translate(20 20) scale(0.88) translate(-20 -20)"><path d="M20,36.4 V24" fill="none" stroke="#7a4e32" stroke-width="5.06" stroke-linecap="round" stroke-linejoin="round"/><path d="M20,36.4 V24" fill="none" stroke="#4fb36a" stroke-width="2.42" stroke-linecap="round" stroke-linejoin="round"/><path d="M20,34 C15,34 12,31 11.6,27.6 C16,27.6 19,30 20,34 Z" fill="#5fc27a" stroke="#7a4e32" stroke-width="1.76" stroke-linejoin="round" stroke-linecap="round"/><path d="M20,33 C25,33 28,30 28.4,26.6 C24,26.6 21,29 20,33 Z" fill="#5fc27a" stroke="#7a4e32" stroke-width="1.76" stroke-linejoin="round" stroke-linecap="round"/><g stroke="#7a4e32" stroke-width="4.4" stroke-linejoin="round" fill="#7a4e32"><circle cx="20" cy="9.9" r="5" transform="rotate(0 20 16.2)"/><circle cx="20" cy="9.9" r="5" transform="rotate(72 20 16.2)"/><circle cx="20" cy="9.9" r="5" transform="rotate(144 20 16.2)"/><circle cx="20" cy="9.9" r="5" transform="rotate(216 20 16.2)"/><circle cx="20" cy="9.9" r="5" transform="rotate(288 20 16.2)"/></g><g fill="${c}"><circle cx="20" cy="9.9" r="5" transform="rotate(0 20 16.2)"/><circle cx="20" cy="9.9" r="5" transform="rotate(72 20 16.2)"/><circle cx="20" cy="9.9" r="5" transform="rotate(144 20 16.2)"/><circle cx="20" cy="9.9" r="5" transform="rotate(216 20 16.2)"/><circle cx="20" cy="9.9" r="5" transform="rotate(288 20 16.2)"/></g><circle cx="20" cy="16.2" r="3.5" fill="#ffd45e" stroke="#7a4e32" stroke-width="1.76" stroke-linejoin="round" stroke-linecap="round"/></g></svg>`;

  const shell = `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><g transform="translate(20 20) scale(0.8) translate(-20 -20)"><path d="M15.4,31 H24.6 L22.8,35.4 H17.2 Z" fill="#f0879f" stroke="#7a4e32" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"/><path d="M20,32.6 C14,30.6 6.6,23.6 6,16.6 C6,14 8.6,12.6 10.6,13.8 C11,10.6 14.6,9 16.6,11 C17.6,8 22.4,8 23.4,11 C25.4,9 29,10.6 29.4,13.8 C31.4,12.6 34,14 34,16.6 C33.4,23.6 26,30.6 20,32.6 Z" fill="#ffb3c4" stroke="#7a4e32" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"/><path d="M20,30.6 L11.4,15.6 M20,30.6 L16.4,12.8 M20,30.6 L23.6,12.8 M20,30.6 L28.6,15.6" fill="none" stroke="#f0879f" stroke-width="1.61" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;

  // sea stars: coral, lilac, peach, and a soft purple many-armed sunstar. The board picks one at random for each spot.
  const stars = [
    `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><g transform="translate(20 20) scale(0.74) translate(-20 -20)"><path d="M17.9 3.3 Q22.2 2.7 22.7 8.8 Q23.2 14.8 28.6 12.0 Q34.0 9.3 35.8 13.2 Q37.7 17.2 32.1 19.5 Q26.5 21.9 30.8 26.1 Q35.1 30.4 31.9 33.4 Q28.7 36.3 24.8 31.7 Q20.8 27.2 18.1 32.6 Q15.3 38.0 11.5 35.9 Q7.7 33.8 10.9 28.6 Q14.0 23.4 8.0 22.5 Q2.0 21.5 2.9 17.3 Q3.7 13.0 9.6 14.4 Q15.5 15.8 14.5 9.8 Q13.5 3.8 17.9 3.3 Z" fill="#ff9f8a" stroke="#7a4e32" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="18.5" cy="8.1" r="1.25" fill="#ffd6c8"/><circle cx="18.9" cy="11.8" r="1" fill="#ffd6c8"/><circle cx="31.4" cy="15.3" r="1.25" fill="#ffd6c8"/><circle cx="28.1" cy="16.8" r="1" fill="#ffd6c8"/><circle cx="28.6" cy="29.8" r="1.25" fill="#ffd6c8"/><circle cx="26.1" cy="27.1" r="1" fill="#ffd6c8"/><circle cx="13.9" cy="31.6" r="1.25" fill="#ffd6c8"/><circle cx="15.7" cy="28.4" r="1" fill="#ffd6c8"/><circle cx="7.6" cy="18.2" r="1.25" fill="#ffd6c8"/><circle cx="11.3" cy="18.9" r="1" fill="#ffd6c8"/><circle cx="17.1" cy="19.6" r="1.35" fill="#7a4e32"/><circle cx="22.9" cy="19.6" r="1.35" fill="#7a4e32"/><ellipse cx="15" cy="22.2" rx="1.9" ry="1.2" fill="#ffb0c0"/><ellipse cx="25" cy="22.2" rx="1.9" ry="1.2" fill="#ffb0c0"/><path d="M18.5,21.8 q1.5,1.5 3,0" fill="none" stroke="#7a4e32" stroke-width="1.44" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
    `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><g transform="translate(20 20) scale(0.74) translate(-20 -20)"><path d="M17.9 3.3 Q22.2 2.7 22.7 8.8 Q23.2 14.8 28.6 12.0 Q34.0 9.3 35.8 13.2 Q37.7 17.2 32.1 19.5 Q26.5 21.9 30.8 26.1 Q35.1 30.4 31.9 33.4 Q28.7 36.3 24.8 31.7 Q20.8 27.2 18.1 32.6 Q15.3 38.0 11.5 35.9 Q7.7 33.8 10.9 28.6 Q14.0 23.4 8.0 22.5 Q2.0 21.5 2.9 17.3 Q3.7 13.0 9.6 14.4 Q15.5 15.8 14.5 9.8 Q13.5 3.8 17.9 3.3 Z" fill="#c9b0ee" stroke="#7a4e32" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="18.5" cy="8.1" r="1.25" fill="#ece2fb"/><circle cx="18.9" cy="11.8" r="1" fill="#ece2fb"/><circle cx="31.4" cy="15.3" r="1.25" fill="#ece2fb"/><circle cx="28.1" cy="16.8" r="1" fill="#ece2fb"/><circle cx="28.6" cy="29.8" r="1.25" fill="#ece2fb"/><circle cx="26.1" cy="27.1" r="1" fill="#ece2fb"/><circle cx="13.9" cy="31.6" r="1.25" fill="#ece2fb"/><circle cx="15.7" cy="28.4" r="1" fill="#ece2fb"/><circle cx="7.6" cy="18.2" r="1.25" fill="#ece2fb"/><circle cx="11.3" cy="18.9" r="1" fill="#ece2fb"/><circle cx="17.1" cy="19.6" r="1.35" fill="#7a4e32"/><circle cx="22.9" cy="19.6" r="1.35" fill="#7a4e32"/><ellipse cx="15" cy="22.2" rx="1.9" ry="1.2" fill="#ffb0c0"/><ellipse cx="25" cy="22.2" rx="1.9" ry="1.2" fill="#ffb0c0"/><path d="M18.5,21.8 q1.5,1.5 3,0" fill="none" stroke="#7a4e32" stroke-width="1.44" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
    `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><g transform="translate(20 20) scale(0.74) translate(-20 -20)"><path d="M17.9 3.3 Q22.2 2.7 22.7 8.8 Q23.2 14.8 28.6 12.0 Q34.0 9.3 35.8 13.2 Q37.7 17.2 32.1 19.5 Q26.5 21.9 30.8 26.1 Q35.1 30.4 31.9 33.4 Q28.7 36.3 24.8 31.7 Q20.8 27.2 18.1 32.6 Q15.3 38.0 11.5 35.9 Q7.7 33.8 10.9 28.6 Q14.0 23.4 8.0 22.5 Q2.0 21.5 2.9 17.3 Q3.7 13.0 9.6 14.4 Q15.5 15.8 14.5 9.8 Q13.5 3.8 17.9 3.3 Z" fill="#ffb066" stroke="#7a4e32" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="18.5" cy="8.1" r="1.25" fill="#ffe0b8"/><circle cx="18.9" cy="11.8" r="1" fill="#ffe0b8"/><circle cx="31.4" cy="15.3" r="1.25" fill="#ffe0b8"/><circle cx="28.1" cy="16.8" r="1" fill="#ffe0b8"/><circle cx="28.6" cy="29.8" r="1.25" fill="#ffe0b8"/><circle cx="26.1" cy="27.1" r="1" fill="#ffe0b8"/><circle cx="13.9" cy="31.6" r="1.25" fill="#ffe0b8"/><circle cx="15.7" cy="28.4" r="1" fill="#ffe0b8"/><circle cx="7.6" cy="18.2" r="1.25" fill="#ffe0b8"/><circle cx="11.3" cy="18.9" r="1" fill="#ffe0b8"/><circle cx="17.1" cy="19.6" r="1.35" fill="#7a4e32"/><circle cx="22.9" cy="19.6" r="1.35" fill="#7a4e32"/><ellipse cx="15" cy="22.2" rx="1.9" ry="1.2" fill="#ffb0c0"/><ellipse cx="25" cy="22.2" rx="1.9" ry="1.2" fill="#ffb0c0"/><path d="M18.5,21.8 q1.5,1.5 3,0" fill="none" stroke="#7a4e32" stroke-width="1.44" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
    `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><g transform="translate(20 20) scale(0.78) translate(-20 -20)"><path d="M20.0 1.9 Q21.8 1.9 22.2 6.7 Q22.6 11.6 25.6 7.7 Q28.5 3.9 30.0 4.8 Q31.5 5.8 29.2 10.1 Q27.0 14.4 31.5 12.7 Q36.1 11.1 36.8 12.7 Q37.6 14.3 33.3 16.7 Q29.1 19.1 33.8 20.2 Q38.6 21.3 38.3 23.0 Q38.1 24.8 33.2 24.5 Q28.4 24.2 31.8 27.7 Q35.2 31.2 34.0 32.5 Q32.8 33.9 28.9 31.0 Q25.0 28.1 26.0 32.9 Q26.9 37.7 25.2 38.2 Q23.5 38.7 21.8 34.1 Q20.0 29.6 18.2 34.1 Q16.5 38.7 14.8 38.2 Q13.1 37.7 14.0 32.9 Q15.0 28.1 11.1 31.0 Q7.2 33.9 6.0 32.5 Q4.8 31.2 8.2 27.7 Q11.6 24.2 6.8 24.5 Q1.9 24.8 1.7 23.0 Q1.4 21.3 6.2 20.2 Q10.9 19.1 6.7 16.7 Q2.4 14.3 3.2 12.7 Q3.9 11.1 8.5 12.7 Q13.0 14.4 10.8 10.1 Q8.5 5.8 10.0 4.8 Q11.5 3.9 14.4 7.7 Q17.4 11.6 17.8 6.7 Q18.2 1.9 20.0 1.9 Z" fill="#a585dc" stroke="#7a4e32" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="20" cy="6.2" r="0.95" fill="#ddcdf6"/><circle cx="27.7" cy="8.5" r="0.95" fill="#ddcdf6"/><circle cx="32.9" cy="14.5" r="0.95" fill="#ddcdf6"/><circle cx="34.1" cy="22.4" r="0.95" fill="#ddcdf6"/><circle cx="30.7" cy="29.7" r="0.95" fill="#ddcdf6"/><circle cx="24" cy="34" r="0.95" fill="#ddcdf6"/><circle cx="16" cy="34" r="0.95" fill="#ddcdf6"/><circle cx="9.3" cy="29.7" r="0.95" fill="#ddcdf6"/><circle cx="5.9" cy="22.4" r="0.95" fill="#ddcdf6"/><circle cx="7.1" cy="14.5" r="0.95" fill="#ddcdf6"/><circle cx="12.3" cy="8.5" r="0.95" fill="#ddcdf6"/><circle cx="17.1" cy="19.4" r="1.35" fill="#7a4e32"/><circle cx="22.9" cy="19.4" r="1.35" fill="#7a4e32"/><ellipse cx="15" cy="22" rx="1.9" ry="1.2" fill="#ffb0c0"/><ellipse cx="25" cy="22" rx="1.9" ry="1.2" fill="#ffb0c0"/><path d="M18.5,21.6 q1.5,1.5 3,0" fill="none" stroke="#7a4e32" stroke-width="1.44" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
  ];
  const star = stars[0];

  // the turtle swims toward you: tail at the top, head drawn over the shell at the bottom. The board turns each copy to
  // its own angle (it stays still).
  const turtle = `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><g transform="translate(20 20) scale(0.85) translate(-20 -20)"><g stroke="#7a4e32" stroke-width="4.4" stroke-linejoin="round" fill="#7a4e32"><ellipse cx="10.6" cy="10.6" rx="4.2" ry="2.8" transform="rotate(-38 10.6 10.6)"/><ellipse cx="29.4" cy="10.6" rx="4.2" ry="2.8" transform="rotate(38 29.4 10.6)"/><ellipse cx="9" cy="25" rx="5.4" ry="3.1" transform="rotate(34 9 25)"/><ellipse cx="31" cy="25" rx="5.4" ry="3.1" transform="rotate(-34 31 25)"/><path d="M18.4,8 L20,3 L21.6,8 Z"/></g><g fill="#a5e0a0"><ellipse cx="10.6" cy="10.6" rx="4.2" ry="2.8" transform="rotate(-38 10.6 10.6)"/><ellipse cx="29.4" cy="10.6" rx="4.2" ry="2.8" transform="rotate(38 29.4 10.6)"/><ellipse cx="9" cy="25" rx="5.4" ry="3.1" transform="rotate(34 9 25)"/><ellipse cx="31" cy="25" rx="5.4" ry="3.1" transform="rotate(-34 31 25)"/><path d="M18.4,8 L20,3 L21.6,8 Z"/></g><ellipse cx="20" cy="18.4" rx="10.6" ry="11.2" fill="#4fae7c" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M20,11.8 L24.8,14.8 L24.8,21.4 L20,24.4 L15.2,21.4 L15.2,14.8 Z" fill="#7fd09c" stroke="#7a4e32" stroke-width="1.54" stroke-linejoin="round" stroke-linecap="round"/><path d="M20,11.8 V7.6 M24.8,14.8 L29,12.2 M24.8,21.4 L29,24.2 M15.2,21.4 L11,24.2 M15.2,14.8 L11,12.2" fill="none" stroke="#7a4e32" stroke-width="1.54" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="31" r="6" fill="#a5e0a0" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="17.6" cy="30.4" r="1.15" fill="#7a4e32"/><circle cx="22.4" cy="30.4" r="1.15" fill="#7a4e32"/><ellipse cx="16" cy="32.9" rx="1.5" ry="0.95" fill="#ffb0c0"/><ellipse cx="24" cy="32.9" rx="1.5" ry="0.95" fill="#ffb0c0"/><path d="M18.9,32.5 q1.1,1.1 2.2,0" fill="none" stroke="#7a4e32" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;

  const hut = `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><g transform="translate(20 20) scale(0.9) translate(-20 -20)"><path d="M11.4,19 H28.6 V35 H11.4 Z" fill="#e8b874" stroke="#7a4e32" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/><path d="M17,35 V28 C17,24 23,24 23,28 V35 Z" fill="#8a5a2c" stroke="#7a4e32" stroke-width="1.68" stroke-linejoin="round" stroke-linecap="round"/><path d="M4.4,22 C10,16.4 16,10.4 20,5.4 C24,10.4 30,16.4 35.6,22 C30,20 25,19.4 20,19.4 C15,19.4 10,20 4.4,22 Z" fill="#c98b3e" stroke="#7a4e32" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/><path d="M12.4,17.6 l1.4,2 M16.4,13.8 l1,4.6 M20,10.4 V18.4 M23.6,13.8 l-1,4.6 M27.6,17.6 l-1.4,2" fill="none" stroke="#a96d2a" stroke-width="1.26" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;

  // ---------- the lagoon's shore (glow-up, 2026-12-25) ----------
  // A sandy rim round the board with foam along the water's edge, rocks, coral, a buoy, a gull on a rock and a
  // starfish. Drawn for the board's own pixel size (W x H, border included) with a margin M all round; R is the
  // game's seeded random, so each puzzle keeps its own shore. Pointer-free, behind the squares.
  function rim(W, H, R, M) {
    const r1 = (n) => +n.toFixed(1), TW = W + 2 * M, TH = H + 2 * M;
    const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TW} ${TH}" width="${TW}" height="${TH}" aria-hidden="true">`;
    // sand ring, darker wet sand next to the water, then the foam
    out += `<path d="${rr(1.5, 1.5, TW - 3, TH - 3, 30)} ${rr(M + 1, M + 1, W - 2, H - 2, 17)}" fill="#f4dcab" fill-rule="evenodd" stroke="${O}" stroke-width="2.6"/>`;
    out += `<path d="${rr(M - 4.5, M - 4.5, W + 9, H + 9, 22)}" fill="none" stroke="#e7c48a" stroke-width="5"/>`;
    // foam: a scalloped white edge where the lagoon laps the sand (bumps point out, toward the shore)
    const foam = (x, y, w, h, r, step, amp) => {
      const run = (len) => Math.max(1, Math.round(len / step));
      let d = `M${x + r} ${y}`;
      const edge = (n, dx, dy, ox, oy) => { for (let k = 0; k < n; k++) d += ` q${r1(dx / n / 2 + ox)} ${r1(dy / n / 2 + oy)} ${r1(dx / n)} ${r1(dy / n)}`; };
      edge(run(w - 2 * r), w - 2 * r, 0, 0, -amp); d += ` a${r} ${r} 0 0 1 ${r} ${r}`;
      edge(run(h - 2 * r), 0, h - 2 * r, amp, 0); d += ` a${r} ${r} 0 0 1 ${-r} ${r}`;
      edge(run(w - 2 * r), -(w - 2 * r), 0, 0, amp); d += ` a${r} ${r} 0 0 1 ${-r} ${-r}`;
      edge(run(h - 2 * r), 0, -(h - 2 * r), -amp, 0); d += ` a${r} ${r} 0 0 1 ${r} ${-r}Z`;
      return d;
    };
    out += `<path d="${foam(M - 2.5, M - 2.5, W + 5, H + 5, 20, 11, 2.6)}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round" opacity=".95"/>`;
    // a point on the ring's middle line, t in 0..1 round the outside (top, right, bottom, left)
    const mid = M / 2 + 0.5, PW = TW - 2 * mid, PH = TH - 2 * mid, per = 2 * (PW + PH);
    const at = (t) => { let d = ((t % 1) + 1) % 1 * per;
      if (d < PW) return [mid + d, mid, 0]; d -= PW;
      if (d < PH) return [TW - mid, mid + d, 1]; d -= PH;
      if (d < PW) return [TW - mid - d, TH - mid, 2]; d -= PW;
      return [mid, TH - mid - d, 3]; };
    const rock = (x, y, s) => {
      const n = 7, pts = [];
      for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, q = s * (0.78 + R() * 0.32); pts.push([x + Math.cos(a) * q * 1.2, y + Math.sin(a) * q * 0.9]); }
      const body = pts.map((p) => [p[0], p[1]]);
      // a smooth outline: curves through the midpoints of the jittered points
      const sm = (P) => { let d = ""; for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += (k ? ` Q${r1(a[0])} ${r1(a[1])} ` : `M${r1((P[n - 1][0] + a[0]) / 2)} ${r1((P[n - 1][1] + a[1]) / 2)} Q${r1(a[0])} ${r1(a[1])} `) + `${r1(m[0])} ${r1(m[1])}`; } return d + "Z"; };
      return `<path d="${sm(body)}" fill="#c4ae94" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<path d="M${r1(x - s * 0.8)} ${r1(y + s * 0.25)} Q${r1(x)} ${r1(y + s * 0.85)} ${r1(x + s * 0.85)} ${r1(y + s * 0.2)}" fill="none" stroke="#a48c72" stroke-width="${r1(s * 0.45)}" stroke-linecap="round" opacity=".8"/>` +
        `<path d="M${r1(x - s * 0.5)} ${r1(y - s * 0.35)} Q${r1(x - s * 0.1)} ${r1(y - s * 0.7)} ${r1(x + s * 0.35)} ${r1(y - s * 0.45)}" fill="none" stroke="#e8dccb" stroke-width="1.8" stroke-linecap="round"/>`;
    };
    const coral = (x, y, s, col, side) => {
      const fl = side === 2 ? -1 : 1;   // grow away from the board edge: up on top and the sides, down along the bottom
      const br = [[0, 0, -0.2, -1], [0, -0.45, -0.75, -0.95], [0, -0.55, 0.7, -1.05], [-0.42, -0.75, -0.62, -1.25], [0.38, -0.82, 0.55, -1.3]];
      const seg = br.map(([a, b, c, d]) => `M${r1(x + a * s)} ${r1(y + b * s * fl)} L${r1(x + c * s)} ${r1(y + d * s * fl)}`).join(" ");
      return `<path d="${seg}" stroke="${O}" stroke-width="5.6" stroke-linecap="round" fill="none"/><path d="${seg}" stroke="${col}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`;
    };
    const weed = (x, y, s) => `<path d="M${r1(x - 2)} ${r1(y + s * 0.4)} q-3 ${r1(-s * 0.5)} 1 ${r1(-s)} M${r1(x + 2)} ${r1(y + s * 0.4)} q4 ${r1(-s * 0.55)} 0 ${r1(-s * 1.1)}" stroke="${O}" stroke-width="4.6" stroke-linecap="round" fill="none"/>` +
      `<path d="M${r1(x - 2)} ${r1(y + s * 0.4)} q-3 ${r1(-s * 0.5)} 1 ${r1(-s)} M${r1(x + 2)} ${r1(y + s * 0.4)} q4 ${r1(-s * 0.55)} 0 ${r1(-s * 1.1)}" stroke="#7fc77f" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
    // the set pieces: gull on a rock (top left), buoy (right side), starfish (bottom right), shell (left side)
    const keep = [0.03, 0.31, 0.62, 0.86];   // their spots round the ring: leave them clear of rocks
    const free = (t) => keep.every((k) => Math.min(Math.abs(t - k), 1 - Math.abs(t - k)) > 0.05);
    const n = Math.max(10, Math.round(per / 46));
    let deco = "";
    for (let k = 0; k < n; k++) {
      const t = (k + 0.2 + R() * 0.6) / n; if (!free(t)) continue;
      const [x, y, side] = at(t), pick = R();
      if (pick < 0.46) deco += rock(x, y, 7 + R() * 4);
      else if (pick < 0.72) deco += coral(x, y + (side === 2 ? -2 : 3), 12 + R() * 4, R() < 0.5 ? "#ff8fab" : "#f47a55", side);
      else if (pick < 0.84) deco += weed(x, y, 12);
      else deco += rock(x - 5, y + 1, 6.5) + rock(x + 6, y - 1, 5);
    }
    // gull on a rock
    { const [x, y] = at(keep[0]);
      deco += rock(x, y + 2, 10.5) +
        `<g transform="translate(${r1(x)} ${r1(y - 13)}) scale(1.45)" stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">` +
        `<path d="M-2 6 L-2.5 10 M2 6 L2.5 10" stroke="#f0a040" stroke-width="1.8"/>` +
        `<path d="M-8 1 C-8 -5 -3 -8 2 -7 C6 -6 7 -2 6 2 C4 6 -4 7 -8 1 Z" fill="#ffffff"/>` +
        `<path d="M-9 0 C-6 -3 -1 -3 2 0 C-1 3 -6 3 -9 0 Z" fill="#c9d3da"/>` +
        `<circle cx="3" cy="-12" r="4.6" fill="#ffffff"/><path d="M7 -12.5 L11 -11.5 L7 -10.3 Z" fill="#f6a83c" stroke-width="1.4"/>` +
        `<circle cx="4.4" cy="-13" r=".9" fill="${O}" stroke="none"/></g>`; }
    // buoy, floating just off the board's edge
    { const [x, y] = at(keep[1]);
      deco += `<g transform="translate(${r1(x)} ${r1(y)}) scale(1.35)" stroke="${O}" stroke-width="1.8" stroke-linejoin="round">` +
        `<path d="M-1 -13 V-8" stroke-width="2.2"/><circle cx="-1" cy="-14.5" r="2.4" fill="#ffd45e"/>` +
        `<path d="M-7.5 1 A7 7 0 0 1 5.5 1 Z" fill="#ef5d6c"/><path d="M-7.5 1 H5.5 L4.6 4.2 H-6.6 Z" fill="#fffaf0"/>` +
        `<path d="M-6.6 4.2 H4.6 C3.2 8 -5.2 8 -6.6 4.2 Z" fill="#ef5d6c"/>` +
        `<path d="M-11 8 q3 -2.4 6 0 t6 0 t6 0" fill="none" stroke="#ffffff" stroke-width="2"/></g>`; }
    // starfish on the sand
    { const [x, y] = at(keep[2]); let d = "";
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 4.4 : 10.5; d += (k ? "L" : "M") + r1(x + Math.cos(a) * q) + " " + r1(y + Math.sin(a) * q) + " "; }
      deco += `<path d="${d}Z" fill="#f7a35c" stroke="${O}" stroke-width="2" stroke-linejoin="round" transform="rotate(14 ${r1(x)} ${r1(y)})"/>` +
        `<circle cx="${r1(x)}" cy="${r1(y)}" r="1.6" fill="#ffd8a8"/>`; }
    // a scallop shell
    { const [x, y] = at(keep[3]);
      deco += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(-12) scale(1.3)" stroke="${O}" stroke-width="1.7" stroke-linejoin="round">` +
        `<path d="M-7 3 C-8 -5 -3 -8 0 -8 C3 -8 8 -5 7 3 Z" fill="#ffd0dc"/><path d="M-3 3 L-1.5 -6 M0 3 V-7 M3 3 L1.5 -6" fill="none" stroke-width="1.2" stroke="#d77a93"/>` +
        `<path d="M-3 3 H3 L2 6 H-2 Z" fill="#ffb8c8"/></g>`; }
    return out + deco + "</svg>";
  }

  return { crab, palm, flower, shell, star, stars, turtle, hut, rim };
})();
