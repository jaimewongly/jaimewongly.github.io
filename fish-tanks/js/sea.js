// The pet-shop wall behind the game (glow-up 2026-12-25, Mr. Picky round 2): a painted wall with a chair rail, a long
// wooden shelf along the bottom with a bag of fish food, a goldfish bowl, a potted plant and a tank filter (its little
// green light glows, its air line bubbles), and a high shelf at each side with a small tank and plants. All behind
// everything, low contrast, no stripes. Motion stops for players who ask for reduced motion (see css/style.css).
(() => {
  const O = "#7a4e32";
  const fishPath = "M34 51 C26 38 16 32 6 34 C8 41 12 45 17 48 C11 50 9 54 10 58 C14 57 18 57 21 58 C15 63 11 69 8 76 C18 78 28 70 34 58 Z " +
    "M64 34 C62 23 53 16 42 15 C44 22 43 30 40 37 Z M30 54 C30 39 44 31 58 31 C72 31 82 41 82 54 C82 67 72 76 58 76 C44 76 30 69 30 54 Z";
  const fishG = (x, y, s, col, flip) => `<g class="sea-bob" style="animation-duration:${4 + s}s"><g transform="translate(${x} ${y}) scale(${(flip ? -1 : 1) * s * 0.3} ${s * 0.3})"><path d="${fishPath}" fill="${col}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><circle cx="66" cy="48" r="4.5" fill="${O}"/></g></g>`;
  const bubbles = (x, y, n, dx) => { let s = ""; for (let i = 0; i < n; i++) s += `<circle class="sea-rise" style="--d:-${(i * 0.9).toFixed(1)}s" cx="${x + (i % 2 ? dx : -dx)}" cy="${y}" r="${2.2 + (i % 3)}" fill="#effbfd" stroke="#8fcbd4" stroke-width="1.2"/>`; return s; };

  // the long shelf along the bottom, full width, and what stands on it at the two ends
  const shelf = `<svg class="ps-shelf" viewBox="0 0 1600 40" preserveAspectRatio="none" style="left:0;right:0;bottom:0;width:100%;height:40px">
    <rect x="-10" y="0" width="1620" height="14" fill="#dba873" stroke="${O}" stroke-width="2.5"/><rect x="-10" y="14" width="1620" height="30" fill="#c48d58" stroke="${O}" stroke-width="2.5"/>
    <path d="M60 7 h90 M420 6 h70 M780 8 h110 M1160 6 h80 M1400 7 h90" stroke="#c48d58" stroke-width="2" stroke-linecap="round"/></svg>`;
  const left = `<svg class="ps-lo" viewBox="0 0 230 170" style="left:0;bottom:36px;width:230px;height:170px">
    <!-- a paper bag of fish food, folded over, a fish on its label -->
    <path d="M18 168 L22 70 L30 58 L96 58 L104 70 L108 168 Z" fill="#f3dcb2" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M22 70 L104 70" stroke="${O}" stroke-width="2.5"/><path d="M30 58 L36 46 L90 46 L96 58" fill="#e8c993" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="34" y="92" width="58" height="46" rx="10" fill="#fffaf3" stroke="${O}" stroke-width="2.5"/>
    <g transform="translate(40 98) scale(.42)"><path d="${fishPath}" fill="#ff9f8a" stroke="${O}" stroke-width="6" stroke-linejoin="round"/><circle cx="66" cy="48" r="5" fill="${O}"/></g>
    <circle cx="44" cy="152" r="3" fill="#c48d58"/><circle cx="54" cy="158" r="2.4" fill="#c48d58"/><circle cx="116" cy="164" r="2.6" fill="#c48d58"/>
    <!-- a round goldfish bowl with a bit of gravel and a weed -->
    <path d="M140 168 C112 160 108 112 132 96 L132 86 L198 86 L198 96 C222 112 218 160 190 168 Z" fill="#e6f6f8" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M118 118 C118 152 140 166 165 166 C190 166 212 152 212 118 Z" fill="#9fdfe8"/><path d="M118 118 Q165 112 212 118" stroke="#3fa9ba" stroke-width="2.5" fill="none"/>
    <path d="M128 158 Q165 150 202 158 L196 166 L134 166 Z" fill="#f2d39c"/><circle cx="146" cy="158" r="3" fill="#e8a08a"/><circle cx="176" cy="157" r="3" fill="#7fc3d6"/><circle cx="188" cy="160" r="2.5" fill="#b9a3e2"/>
    <path class="sea-sway" style="--t:5s;--d:-1s;--a:6deg" d="M158 158 C150 140 166 132 158 116" stroke="#5fbb8c" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${fishG(170, 126, 1, "#ffb03b", true)}
    <path d="M132 96 C120 110 118 130 122 146" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M140 168 C112 160 108 112 132 96 L132 86 L198 86 L198 96 C222 112 218 160 190 168 Z" fill="none" stroke="${O}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  const right = `<svg class="ps-lo" viewBox="0 0 230 170" style="right:0;bottom:36px;width:230px;height:170px">
    <!-- a potted plant -->
    <path d="M22 168 L28 130 L74 130 L80 168 Z" fill="#e59a74" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><rect x="22" y="124" width="58" height="12" rx="4" fill="#eeab85" stroke="${O}" stroke-width="3"/>
    <g class="sea-sway" style="--t:7s;--d:-2s;--a:3deg"><path d="M50 126 C30 110 22 90 28 72 C40 84 48 104 50 126 Z M52 126 C56 100 68 84 86 78 C86 98 72 116 52 126 Z M50 124 C46 98 50 70 62 52 C70 74 62 102 50 124 Z" fill="#7fd0a4" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/></g>
    <!-- the tank filter: a box with a little green light, its air line running up and off, bubbles rising -->
    <rect x="112" y="92" width="96" height="76" rx="12" fill="#cfe3e6" stroke="${O}" stroke-width="3"/><rect x="124" y="106" width="44" height="10" rx="5" fill="#a9c6cb"/><rect x="124" y="122" width="44" height="10" rx="5" fill="#a9c6cb"/>
    <circle class="ps-led" cx="190" cy="112" r="6.5" fill="#7ee08f" stroke="${O}" stroke-width="2"/>
    <circle cx="188" cy="146" r="9" fill="#e7f1f2" stroke="${O}" stroke-width="2.5"/><path d="M188 140 V146 H193" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M160 92 C160 60 180 40 214 30 L240 24" stroke="#bfe3e8" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M160 92 C160 60 180 40 214 30 L240 24" stroke="${O}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".55"/>
    ${bubbles(214, 26, 4, 3)}</svg>`;
  // the high shelves at the sides: a small tank of its own on the left, plants and a net on the right
  const hiL = `<svg class="ps-hi" viewBox="0 0 200 120" style="left:0;top:31vh;width:200px;height:120px">
    <rect x="-10" y="100" width="210" height="12" fill="#dba873" stroke="${O}" stroke-width="2.5"/><path d="M150 112 L150 120 L180 112" fill="#c48d58" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="16" y="34" width="120" height="66" rx="6" fill="#e6f6f8" stroke="${O}" stroke-width="3"/><rect x="19" y="50" width="114" height="47" fill="#9fdfe8"/><path d="M19 50 H133" stroke="#3fa9ba" stroke-width="2.5"/>
    <path d="M19 90 Q76 84 133 90 V97 H19 Z" fill="#f2d39c"/><rect x="12" y="28" width="128" height="9" rx="4" fill="#8fc6cf" stroke="${O}" stroke-width="2.5"/>
    ${fishG(50, 60, 1, "#c9b0ee", false)}${fishG(92, 70, 0.8, "#9fe0c0", true)}
    <path d="M26 56 L40 42" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/></svg>`;
  const hiR = `<svg class="ps-hi" viewBox="0 0 200 120" style="right:0;top:31vh;width:200px;height:120px">
    <rect x="0" y="100" width="210" height="12" fill="#dba873" stroke="${O}" stroke-width="2.5"/><path d="M50 112 L50 120 L20 112" fill="#c48d58" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M70 100 L74 70 L110 70 L114 100 Z" fill="#9fd0df" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M92 70 C80 56 78 40 84 30 C92 40 94 56 92 70 Z M92 70 C98 52 110 44 122 44 C118 58 106 66 92 70 Z" fill="#5fbb8c" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <g transform="rotate(-18 150 60)"><rect x="146" y="40" width="6" height="58" rx="3" fill="#c48d58" stroke="${O}" stroke-width="2"/><path d="M134 22 Q149 50 164 22 Z" fill="#e6f6f8" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M138 26 L160 26 M141 33 L157 33" stroke="#8fcbd4" stroke-width="1.6"/></g></svg>`;

  const sea = document.createElement("div");
  sea.className = "sea-bg";
  sea.setAttribute("aria-hidden", "true");
  sea.innerHTML = `<div class="ps-rail"></div>` + hiL + hiR + left + right + shelf;
  document.body.prepend(sea);
})();
