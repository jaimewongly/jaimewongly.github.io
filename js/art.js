// All art is drawn in code as small SVGs (original, no outside assets).
window.ART = (() => {
  const carrot = (extra = "") => `
<svg viewBox="0 0 40 40" ${extra} aria-hidden="true">
  <path d="M20 13 q-7 -9 -12 -6 q5 1 9 7z" fill="#7cc46a"/>
  <path d="M20 13 q1 -10 5 -11 q-1 6 -2 11z" fill="#5fae55"/>
  <path d="M20 13 q7 -7 12 -4 q-6 1 -9 6z" fill="#8fd27b"/>
  <path d="M12.5 15.5 Q20 11 27.5 15.5 Q24 28 20.5 37 Q19.4 37.8 18.8 36.4 Q15 27 12.5 15.5z" fill="#ff9a4d"/>
  <path d="M15 20 h4 M17 26 h4 M16.5 31 h3" stroke="#e9782f" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M15 17 q1.5 -1.5 4 -2" stroke="#ffc596" stroke-width="1.6" fill="none" stroke-linecap="round"/>
</svg>`;

  const sprout = `
<svg viewBox="0 0 40 40" aria-hidden="true">
  <ellipse cx="20" cy="30" rx="8" ry="3" fill="#e7c9a6"/>
  <path d="M20 30 q-1 -6 0 -10" stroke="#6bb35d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M20 21 q-7 -6 -10 -1 q5 3 10 1z" fill="#8fd27b"/>
  <path d="M20 21 q6 -8 10 -3 q-5 4 -10 3z" fill="#7cc46a"/>
  <path d="M17 30.5 q3 -3 6 0z" fill="#ff9a4d"/>
</svg>`;

  // A small wooden "shh" sign = the flag.
  const sign = `
<svg viewBox="0 0 40 40" aria-hidden="true">
  <ellipse cx="20" cy="35" rx="8" ry="2.6" fill="rgba(90,70,54,.18)"/>
  <rect x="18" y="16" width="4" height="19" rx="1.5" fill="#b98552"/>
  <rect x="6" y="7" width="28" height="15" rx="4" fill="#f9dfb0" stroke="#c99560" stroke-width="2"/>
  <text x="20" y="18.2" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" font-size="10" font-weight="600" fill="#8a5a33">shh</text>
</svg>`;

  // A round, velvety mole with a pink star nose and tiny pink paws.
  // Sleeping: closed-eye smile. Woken: puffed cheeks and a little pout (no teeth, no claws).
  const star = (cx, cy, R, r) => {
    let d = "";
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r : R;
      d += (k ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(2) + " " + (cy + rr * Math.sin(a)).toFixed(2);
    }
    return d + "Z";
  };
  const nose = star(20, 23.2, 4.4, 2.5);
  const mole = (awake) => `
<svg viewBox="0 0 40 40" aria-hidden="true">
  <ellipse cx="20" cy="36" rx="12" ry="2.6" fill="rgba(90,70,54,.16)"/>
  ${awake ? `<circle cx="8.6" cy="25" r="5.6" fill="#a58fa6"/><circle cx="31.4" cy="25" r="5.6" fill="#a58fa6"/>` : ""}
  <circle cx="20" cy="21" r="14.5" fill="#a58fa6"/>
  <ellipse cx="15" cy="14" rx="7" ry="4.5" fill="#bba7bb" opacity=".7"/>
  <ellipse cx="14" cy="12.6" rx="3" ry="1.6" fill="#fff" opacity=".35"/>
  <ellipse cx="20" cy="29" rx="9" ry="6.2" fill="#d6c6d4"/>
  ${awake
    ? `<circle cx="9.6" cy="25" r="3.4" fill="#ffb3c4"/><circle cx="30.4" cy="25" r="3.4" fill="#ffb3c4"/>
       <circle cx="14.6" cy="18.4" r="1.9" fill="#3d2e2a"/><circle cx="25.4" cy="18.4" r="1.9" fill="#3d2e2a"/>
       <circle cx="15.1" cy="17.8" r=".6" fill="#fff"/><circle cx="25.9" cy="17.8" r=".6" fill="#fff"/>
       <path d="M12 14.6 q2.6 .2 4.4 1.8 M28 14.6 q-2.6 .2 -4.4 1.8" stroke="#3d2e2a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
       <path d="M18.2 29.6 q1.8 -1.4 3.6 0" stroke="#3d2e2a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`
    : `<path d="M12.6 18.6 q2.2 2.2 4.4 0 M23 18.6 q2.2 2.2 4.4 0" stroke="#3d2e2a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
       <circle cx="11.6" cy="23" r="2.3" fill="#ffb3c4" opacity=".85"/><circle cx="28.4" cy="23" r="2.3" fill="#ffb3c4" opacity=".85"/>
       <path d="M17.8 28.4 q2.2 2 4.4 0" stroke="#3d2e2a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`}
  <path class="m-nose" d="${nose}" fill="#ff8fab" stroke="#ff8fab" stroke-width="1.6" stroke-linejoin="round"/>
  <circle cx="19" cy="22.2" r=".9" fill="#fff" opacity=".7"/>
  <ellipse cx="13" cy="34.2" rx="3.6" ry="2.3" fill="#ffc2cf"/>
  <ellipse cx="27" cy="34.2" rx="3.6" ry="2.3" fill="#ffc2cf"/>
  <path d="M11.6 33.4 v1.4 M13 33.2 v1.6 M14.4 33.4 v1.4 M25.6 33.4 v1.4 M27 33.2 v1.6 M28.4 33.4 v1.4" stroke="#f29bb0" stroke-width=".7" stroke-linecap="round"/>
</svg>`;

  // The bunny mascot, holding a carrot.
  const bunny = `
<svg viewBox="0 0 100 100" aria-hidden="true">
  <g class="b-body">
    <g class="b-ear-l"><ellipse cx="36" cy="26" rx="9" ry="22" fill="#fffaf3" stroke="#ead7c5" stroke-width="2"/><ellipse cx="36" cy="28" rx="4.5" ry="15" fill="#ffc8d3"/></g>
    <g class="b-ear-r"><ellipse cx="62" cy="26" rx="9" ry="22" fill="#fffaf3" stroke="#ead7c5" stroke-width="2"/><ellipse cx="62" cy="28" rx="4.5" ry="15" fill="#ffc8d3"/></g>
    <ellipse cx="49" cy="88" rx="24" ry="9" fill="#fffaf3" stroke="#ead7c5" stroke-width="2"/>
    <circle cx="49" cy="62" r="25" fill="#fffaf3" stroke="#ead7c5" stroke-width="2"/>
    <ellipse cx="38" cy="60" rx="3" ry="3.6" fill="#4a3630"/><ellipse cx="60" cy="60" rx="3" ry="3.6" fill="#4a3630"/>
    <circle cx="39" cy="58.6" r="1.1" fill="#fff"/><circle cx="61" cy="58.6" r="1.1" fill="#fff"/>
    <circle cx="32" cy="68" r="4.5" fill="#ffc2cf" opacity=".85"/><circle cx="66" cy="68" r="4.5" fill="#ffc2cf" opacity=".85"/>
    <path d="M46 66 h6 l-3 3z" fill="#ff8fab"/>
    <path class="b-mouth" d="M49 69 q-3 4 -6 1 M49 69 q3 4 6 1" stroke="#4a3630" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <g transform="translate(58 62) rotate(28) scale(.85)">${carrot().replace(/<\/?svg[^>]*>/g, "")}</g>
    <ellipse cx="62" cy="82" rx="6" ry="5" fill="#fffaf3" stroke="#ead7c5" stroke-width="2"/>
    <ellipse cx="40" cy="83" rx="6" ry="5" fill="#fffaf3" stroke="#ead7c5" stroke-width="2"/>
  </g>
</svg>`;

  const sound = (on) => `
<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>
${on ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'
     : '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;

  return { carrot, sprout, sign, mole, bunny, sound };
})();
