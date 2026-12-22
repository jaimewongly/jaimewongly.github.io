// Plain Crossword (working name): PLACEHOLDER art, all in one place so the chosen theme drops in later.
// house style: flat fills, one outline colour #7a4e32, dot eyes, flat pink cheeks, no gradients.
// ART.host(pose): the placeholder host, a little smiling letter tile (pose: idle, think, tada)
// ART.tile(letter, size): a small letter tile, used in the win burst
// ART.ornament(): the title plate's one small ornament, a pencil
(function () {
  "use strict";
  const OL = "#7a4e32";
  const NAME = "Plain Crossword";           // the display name lives here: one constant
  const TAG = "everyday words, no trivia";

  function host(pose) {
    pose = pose || "idle";
    const eyes = pose === "tada"
      ? `<path d="M40 54 q5 -6 10 0 M70 54 q5 -6 10 0" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`
      : pose === "think"
        ? `<g class="host-eyes"><circle cx="47" cy="50" r="4.6" fill="${OL}"/><circle cx="75" cy="50" r="4.6" fill="${OL}"/></g>`
        : `<g class="host-eyes"><circle cx="45" cy="54" r="4.6" fill="${OL}"/><circle cx="75" cy="54" r="4.6" fill="${OL}"/></g>`;
    const mouth = pose === "think"
      ? `<path d="M56 70 h9" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/>`
      : `<path d="M53 66 q7 7 14 0" fill="none" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/>`;
    const extra = pose === "think"
      ? `<circle cx="100" cy="20" r="4" fill="#fffaf3" stroke="${OL}" stroke-width="2.5"/><circle cx="110" cy="8" r="6" fill="#fffaf3" stroke="${OL}" stroke-width="2.5"/>`
      : pose === "tada"
        ? `<path d="M10 22 l6 6 M8 38 h8 M110 22 l-6 6 M112 38 h-8" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`
        : "";
    return `<svg class="host host-${pose}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="112" rx="34" ry="5" fill="rgba(0,0,0,0.08)"/>
      <rect x="18" y="22" width="84" height="84" rx="16" fill="#fffaf3" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M18 40 V38 a16 16 0 0 1 16 -16 h18 v18 z" fill="#a9cfb0" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
      <text x="25" y="37" font-family="Nunito, sans-serif" font-weight="800" font-size="13" fill="${OL}">1</text>
      ${eyes}
      <ellipse cx="36" cy="68" rx="7" ry="4.5" fill="#ffb0c0"/><ellipse cx="84" cy="68" rx="7" ry="4.5" fill="#ffb0c0"/>
      ${mouth}${extra}
    </svg>`;
  }

  const tile = (ch, size) => `<svg viewBox="0 0 40 40" width="${size || 30}" height="${size || 30}" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="34" height="34" rx="7" fill="#fffaf3" stroke="${OL}" stroke-width="2.5"/>
    <text x="20" y="28" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="21" fill="${OL}">${ch}</text></svg>`;

  const ornament = () => `<svg viewBox="0 0 40 40" aria-hidden="true">
    <g transform="rotate(-35 20 20)">
      <rect x="15" y="4" width="10" height="24" rx="2" fill="#ffe08a" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="15" y="4" width="10" height="6" rx="2" fill="#a9cfb0" stroke="${OL}" stroke-width="2.4"/>
      <path d="M15 28 L20 37 L25 28 Z" fill="#f4dfc4" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M18.6 34.6 L20 37 L21.4 34.6 Z" fill="${OL}"/>
    </g></svg>`;

  window.ART = { NAME, TAG, host, tile, ornament };
})();
