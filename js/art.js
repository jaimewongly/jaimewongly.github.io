// All the little pictures, drawn as SVG in code.
window.ART = (function () {
  const crab = (mood) => `
<svg viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg" class="crab">
  <g class="crab-legs" stroke="#e0603f" stroke-width="5" stroke-linecap="round" fill="none">
    <path d="M28 52 l-14 8 l-4 8"/><path d="M30 58 l-12 10 l-2 7"/>
    <path d="M72 52 l14 8 l4 8"/><path d="M70 58 l12 10 l2 7"/>
  </g>
  <g class="crab-claw-l">
    <path d="M26 44 Q14 36 14 24" stroke="#e0603f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M14 26 q-12 -4 -10 -16 q8 2 10 8 q2 -8 10 -8 q2 12 -10 16z" fill="#f47a55"/>
  </g>
  <g class="crab-claw-r">
    <path d="M74 44 Q86 36 86 24" stroke="#e0603f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M86 26 q12 -4 10 -16 q-8 2 -10 8 q-2 -8 -10 -8 q-2 12 10 16z" fill="#f47a55"/>
  </g>
  <path d="M40 34 v-12 M60 34 v-12" stroke="#e0603f" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="50" cy="50" rx="28" ry="19" fill="#f47a55"/>
  <ellipse cx="50" cy="44" rx="20" ry="8" fill="#ff9b76" opacity=".7"/>
  <circle cx="40" cy="19" r="7" fill="#fff"/><circle cx="60" cy="19" r="7" fill="#fff"/>
  <circle class="pupil" cx="41" cy="20" r="3.6" fill="#3b2f45"/><circle class="pupil" cx="61" cy="20" r="3.6" fill="#3b2f45"/>
  <circle cx="42.3" cy="18.6" r="1.2" fill="#fff"/><circle cx="62.3" cy="18.6" r="1.2" fill="#fff"/>
  <ellipse cx="35" cy="54" rx="5" ry="3" fill="#ff7aa0" opacity=".55"/>
  <ellipse cx="65" cy="54" rx="5" ry="3" fill="#ff7aa0" opacity=".55"/>
  ${mood === "happy"
    ? '<path d="M42 52 q8 9 16 0" stroke="#3b2f45" stroke-width="3" fill="#b8434e" stroke-linecap="round"/>'
    : '<path d="M44 53 q6 5 12 0" stroke="#3b2f45" stroke-width="3" fill="none" stroke-linecap="round"/>'}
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
