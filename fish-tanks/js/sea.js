// The aquarium shop behind the game (glow-up 2, 2026-12-30: out of the pale palette, it comes alive). A warm
// butter-yellow wallpaper (other looks: ?wall=, below) printed with shells, starfish and weed sprigs (a half-drop repeat, tone on tone, no
// stripes), a walnut chair rail with panelled wainscot below it, and a long walnut shelf along the bottom with a bag
// of fish food, a goldfish bowl, a fern and a tank filter (its little green light breathes, its air line bubbles).
// Where there's room beside the board (iPad, desktop) a high shelf on each side holds a small tank of its own, and a
// jar of shells and a net. All of it sits behind everything; motion stops for reduced motion (see css/style.css).
(() => {
  const O = "#7a4e32";
  const fishPath = "M34 51 C26 38 16 32 6 34 C8 41 12 45 17 48 C11 50 9 54 10 58 C14 57 18 57 21 58 C15 63 11 69 8 76 C18 78 28 70 34 58 Z " +
    "M64 34 C62 23 53 16 42 15 C44 22 43 30 40 37 Z M30 54 C30 39 44 31 58 31 C72 31 82 41 82 54 C82 67 72 76 58 76 C44 76 30 69 30 54 Z";
  const fishG = (x, y, s, col, flip) => `<g class="sea-bob" style="animation-duration:${4 + s}s"><g transform="translate(${x} ${y}) scale(${(flip ? -1 : 1) * s * 0.3} ${s * 0.3})"><path d="${fishPath}" fill="${col}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><circle cx="66" cy="48" r="4.5" fill="${O}"/></g></g>`;
  const bubbles = (x, y, n, dx) => { let s = ""; for (let i = 0; i < n; i++) s += `<circle class="sea-rise" style="--d:-${(i * 0.9).toFixed(1)}s" cx="${x + (i % 2 ? dx : -dx)}" cy="${y}" r="${2.2 + (i % 3)}" fill="#e4f6f8" stroke="${O}" stroke-width="1.2"/>`; return s; };

  // ---- the wallpaper print, in a half-drop repeat so no line of motifs runs straight ----
  // Several looks (2026-12-30, after the brick red): ?wall=<name> picks one; the default is the first key of WALLS.
  // Each is a flat ground with three tones of print: INK (deeper), LITE (lighter), CRM (lightest, never white).
  const WALLS = {
    butter:     { WALL: "#f5cd5a", INK: "#d99a2e", LITE: "#f9df93", CRM: "#fcefc6", print: "beach", k: 0.7 },   // the default
    seaglass:   { WALL: "#9fd0b0", INK: "#6aa884", LITE: "#c6e6cf", CRM: "#e6f3e2", print: "glass" },
    periwinkle: { WALL: "#93a8ec", INK: "#6b80d4", LITE: "#c3cff7", CRM: "#e5eafc", print: "shop" },
    peach:      { WALL: "#f9b896", INK: "#e98d68", LITE: "#fdd0b8", CRM: "#fee6d8", print: "shop" },
    sand:       { WALL: "#e6c595", INK: "#c39a5f", LITE: "#f2dab2", CRM: "#f9ebd1", print: "beach" },
    terracotta: { WALL: "#d98660", INK: "#ab4a2e", LITE: "#f4bb94", CRM: "#f8dcbd", print: "shop" },   // glow-up 2's first wall
  };
  const pick = (() => { try { return new URLSearchParams(location.search).get("wall"); } catch (e) { return null; } })();
  const W = WALLS[pick] || WALLS[Object.keys(WALLS)[0]];
  const { WALL, INK, LITE, CRM } = W;
  const shell = (x, y, s, col) => {          // a fan shell, ribs in the wall colour
    const q = 11 * s;
    return `<path d="M${x - q} ${y} A${q} ${q} 0 0 1 ${x + q} ${y} Q${x} ${y + q * 0.5} ${x - q} ${y} Z" fill="${col}"/>` +
      `<path d="M${x} ${y + q * 0.2} V${y - q * 0.8} M${x} ${y + q * 0.2} L${x - q * 0.6} ${y - q * 0.55} M${x} ${y + q * 0.2} L${x + q * 0.6} ${y - q * 0.55}" stroke="${WALL}" stroke-width="${1.8 * s}" stroke-linecap="round" fill="none"/>` +
      `<path d="M${x - q * 0.3} ${y + q * 0.28} h${q * 0.6} l${-q * 0.12} ${q * 0.22} h${-q * 0.36} Z" fill="${col}"/>`;
  };
  const tinyFish = (x, y, s, col, flip) => `<g transform="translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s}) translate(-44 -50)"><path d="${fishPath}" fill="${col}"/><circle cx="66" cy="48" r="5" fill="${WALL}"/></g>`;
  const sprig = (x, y, s, col) => `<path d="M${x} ${y} C${x - 6 * s} ${y - 8 * s} ${x + 5 * s} ${y - 15 * s} ${x - 1 * s} ${y - 24 * s} M${x + 1 * s} ${y} C${x + 7 * s} ${y - 6 * s} ${x + 4 * s} ${y - 12 * s} ${x + 9 * s} ${y - 16 * s}" stroke="${col}" stroke-width="${3.4 * s}" stroke-linecap="round" fill="none"/>`;
  const ring = (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="1.8"/>`;
  const star = (x, y, r, col, rot) => {      // a plump five-armed starfish, a dot of wall colour in its middle
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = (rot + i * 36) * Math.PI / 180, rr = i % 2 ? r * 0.58 : r;
      d += (i ? "L" : "M") + (x + rr * Math.sin(a)).toFixed(1) + " " + (y - rr * Math.cos(a)).toFixed(1) + " ";
    }
    return `<path d="${d}Z" fill="${col}" stroke="${col}" stroke-width="${r * 0.42}" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${r * 0.16}" fill="${WALL}"/>`;
  };
  const pebble = (x, y, rx, ry, col, rot) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}" transform="rotate(${rot} ${x} ${y})"/>`;
  const shard = (x, y, s, col, rot) =>        // a worn piece of sea glass: an odd five-sided chip, corners rubbed round
    `<path d="M${x - 8 * s} ${y - 2 * s} L${x - 2 * s} ${y - 7 * s} L${x + 8 * s} ${y - 4 * s} L${x + 6 * s} ${y + 5 * s} L${x - 5 * s} ${y + 6 * s} Z" fill="${col}" stroke="${col}" stroke-width="${2.4 * s}" stroke-linejoin="round" transform="rotate(${rot} ${x} ${y})"/>`;
  // one 160 x 160 tile; the second copy is turned about (other motifs face the other way) so the print never reads as a dot grid
  const PRINTS = {
    shop: [   // fan shells, little fish and weed sprigs (the glow-up's own print)
      shell(38, 52, 1.7, CRM) + tinyFish(118, 34, 0.36, INK, false) + sprig(124, 140, 1.4, INK) + ring(76, 96, 4, LITE) + ring(84, 86, 2.4, LITE) +
      tinyFish(44, 128, 0.32, LITE, true),
      shell(112, 120, 1.45, INK) + tinyFish(46, 40, 0.34, CRM, true) + sprig(36, 150, 1.2, LITE) + ring(140, 58, 3.2, CRM) + ring(132, 48, 2, CRM) +
      tinyFish(110, 66, 0.28, INK, false)],
    beach: [  // a beachcomber's print: fan shells, starfish, a pebble and a weed sprig, no loose dots
      shell(42, 52, 1.6, CRM) + star(118, 40, 11, INK, 8) + pebble(84, 104, 6, 4, LITE, 20) + star(40, 126, 8, LITE, -14) + sprig(124, 146, 1.2, INK),
      shell(112, 116, 1.4, INK) + star(46, 44, 9, INK, 22) + tinyFish(112, 60, 0.3, LITE, false)],
    glass: [  // sea glass, shells and a little fish, the green of a bottle worn smooth
      shard(40, 50, 1.6, CRM, 15) + shell(118, 40, 1.3, INK) + shard(80, 100, 0.9, LITE, -30) + ring(92, 88, 2.4, LITE) +
      tinyFish(44, 128, 0.32, INK, true) + sprig(126, 148, 1.2, LITE),
      shell(112, 120, 1.45, CRM) + shard(46, 42, 1.1, INK, 40) + tinyFish(110, 66, 0.3, LITE, false) + ring(140, 58, 3.2, CRM) +
      shard(30, 146, 0.8, LITE, -10) + star(140, 150, 7, INK, 12)],
  };
  const [tileA, tileB] = PRINTS[W.print] || PRINTS.shop, K = W.k || 0.6;   // K: how big the print is drawn
  const wall = `<svg class="ps-wall" width="100%" height="100%" style="left:0;top:0">
    <defs><pattern id="ftWall" width="${320 * K}" height="${160 * K}" patternUnits="userSpaceOnUse">
      <rect width="${320 * K}" height="${160 * K}" fill="${WALL}"/><g transform="scale(${K})">${tileA}
      <g transform="translate(160 80)">${tileB}</g><g transform="translate(160 -80)">${tileB}</g></g>
    </pattern></defs><rect width="100%" height="100%" fill="url(#ftWall)"/></svg>`;

  // the long walnut shelf along the bottom, full width
  const shelf = `<svg class="ps-shelf" viewBox="0 0 1600 40" preserveAspectRatio="none" style="left:0;right:0;bottom:0;width:100%;height:40px">
    <rect x="-10" y="0" width="1620" height="14" fill="#9e6c48" stroke="${O}" stroke-width="2.5"/><rect x="-10" y="14" width="1620" height="30" fill="#74482d" stroke="${O}" stroke-width="2.5"/>
    <path d="M60 7 h90 M420 6 h70 M780 8 h110 M1160 6 h80 M1400 7 h90" stroke="#8a5a3a" stroke-width="2" stroke-linecap="round"/></svg>`;
  const left = `<svg class="ps-lo" viewBox="0 0 230 170" style="left:0;bottom:36px;width:230px;height:170px">
    <!-- a paper bag of fish food, folded over, a fish on its label -->
    <path d="M18 168 L22 70 L30 58 L96 58 L104 70 L108 168 Z" fill="#e9c48c" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M30 58 L36 46 L90 46 L96 58" fill="#d9ad6e" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 70 L104 70" stroke="${O}" stroke-width="2.5"/>
    <path d="M27 150 L101 150 L101.6 166 L26.4 166 Z" fill="#d9ad6e"/>
    <rect x="34" y="88" width="58" height="50" rx="10" fill="#fffaf3" stroke="${O}" stroke-width="2.5"/>
    <g transform="translate(40 96) scale(.42)"><path d="${fishPath}" fill="#ff8a70" stroke="${O}" stroke-width="6" stroke-linejoin="round"/><circle cx="66" cy="48" r="5" fill="${O}"/></g>
    <path d="M18 168 L22 70 L30 58 L96 58 L104 70 L108 168 Z" fill="none" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="116" cy="164" r="2.6" fill="#c48d58" stroke="${O}" stroke-width="1"/><circle cx="124" cy="166" r="2" fill="#e8a33a" stroke="${O}" stroke-width="1"/>
    <!-- a round goldfish bowl with a bit of gravel and a weed -->
    <path d="M140 168 C112 160 108 112 132 96 L132 86 L198 86 L198 96 C222 112 218 160 190 168 Z" fill="#d6eef0"/>
    <path d="M118 118 C118 152 140 166 165 166 C190 166 212 152 212 118 Z" fill="#4fb8cc"/><path d="M118 118 Q165 112 212 118" stroke="#1f7d8c" stroke-width="2.5" fill="none"/>
    <path d="M128 158 Q165 150 202 158 L196 166 L134 166 Z" fill="#f2d39c"/><circle cx="146" cy="158" r="3" fill="#e8806a"/><circle cx="176" cy="157" r="3" fill="#4fa8d0"/><circle cx="188" cy="160" r="2.5" fill="#9a80d8"/>
    <path class="sea-sway" style="--t:5s;--d:-1s;--a:6deg" d="M158 158 C150 140 166 132 158 116" stroke="#3f9a64" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${fishG(170, 126, 1, "#ffa21f", true)}
    <path d="M132 100 C122 112 120 130 123 144" stroke="#f4fbfb" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M140 168 C112 160 108 112 132 96 L132 86 L198 86 L198 96 C222 112 218 160 190 168 Z" fill="none" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="128" y="82" width="74" height="8" rx="4" fill="#d6eef0" stroke="${O}" stroke-width="2.6"/></svg>`;
  const right = `<svg class="ps-lo" viewBox="0 0 230 170" style="right:0;bottom:36px;width:230px;height:170px">
    <!-- a fern in a clay pot -->
    <g class="sea-sway" style="--t:7s;--d:-2s;--a:3deg"><path d="M50 126 C30 110 22 90 28 72 C40 84 48 104 50 126 Z M52 126 C56 100 68 84 86 78 C86 98 72 116 52 126 Z M50 124 C46 98 50 70 62 52 C70 74 62 102 50 124 Z" fill="#6e9a52" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M49 118 C44 100 36 88 31 80 M53 118 C62 104 72 94 82 84 M51 116 C51 96 54 78 60 62" stroke="#4f7a45" stroke-width="2" fill="none" stroke-linecap="round"/></g>
    <path d="M22 168 L28 130 L74 130 L80 168 Z" fill="#c9774f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><rect x="20" y="122" width="62" height="13" rx="4" fill="#dd9670" stroke="${O}" stroke-width="3"/>
    <path d="M31 150 h40" stroke="#a95f3c" stroke-width="2.4" stroke-linecap="round"/>
    <!-- the tank filter: a box with a little green light, its air line running up and off, bubbles rising -->
    <path d="M160 92 C160 60 180 40 214 30 L240 24" stroke="${O}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M160 92 C160 60 180 40 214 30 L240 24" stroke="#cfe6e9" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="112" y="92" width="96" height="76" rx="12" fill="#9fc8cf" stroke="${O}" stroke-width="3"/><rect x="124" y="106" width="44" height="10" rx="5" fill="#7aaab2"/><rect x="124" y="122" width="44" height="10" rx="5" fill="#7aaab2"/>
    <circle class="ps-led" cx="190" cy="112" r="6.5" fill="#5fd477" stroke="${O}" stroke-width="2"/>
    <circle cx="188" cy="146" r="9" fill="#e4eff0" stroke="${O}" stroke-width="2.5"/><path d="M188 140 V146 H193" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${bubbles(214, 26, 4, 3)}</svg>`;
  // the high shelves at the sides: a small tank of its own on the left, a jar of shells and a net on the right
  const hiL = `<svg class="ps-hi" viewBox="0 0 200 120" style="left:0;top:31vh;width:200px;height:120px">
    <rect x="-10" y="100" width="210" height="12" fill="#9e6c48" stroke="${O}" stroke-width="2.5"/><path d="M150 112 L150 122 L180 112" fill="#74482d" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="16" y="34" width="120" height="66" rx="6" fill="#d6eef0"/><rect x="18" y="50" width="116" height="48" fill="#4fb8cc"/><path d="M18 50 H134" stroke="#1f7d8c" stroke-width="2.5"/>
    <path d="M18 90 Q76 84 134 90 V98 H18 Z" fill="#f2d39c"/><path d="M36 92 C32 80 42 74 36 62" stroke="#3f9a64" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${fishG(50, 60, 1, "#b08ae6", false)}${fishG(92, 70, 0.8, "#6fd6a4", true)}
    <path d="M26 60 L40 46" stroke="#f4fbfb" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>
    <rect x="16" y="34" width="120" height="66" rx="6" fill="none" stroke="${O}" stroke-width="3"/>
    <rect x="12" y="28" width="128" height="9" rx="4" fill="#74482d" stroke="${O}" stroke-width="2.5"/></svg>`;
  const hiR = `<svg class="ps-hi" viewBox="0 0 200 120" style="right:0;top:31vh;width:200px;height:120px">
    <rect x="0" y="100" width="210" height="12" fill="#9e6c48" stroke="${O}" stroke-width="2.5"/><path d="M50 112 L50 122 L20 112" fill="#74482d" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <!-- a glass jar of shells -->
    <path d="M66 100 C60 100 58 96 58 90 L58 62 C58 56 62 54 66 54 L106 54 C110 54 114 56 114 62 L114 90 C114 96 112 100 106 100 Z" fill="#e4f1f0" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M61 96 Q86 80 111 96 L110 98 L62 98 Z" fill="#f6d6b4"/><path d="M68 93 A8 8 0 0 1 84 93 Z" fill="#ffb8a0" stroke="${O}" stroke-width="1.8"/><path d="M86 95 A7 7 0 0 1 100 95 Z" fill="#f2c14e" stroke="${O}" stroke-width="1.8"/><circle cx="94" cy="85" r="4" fill="#9a80d8" stroke="${O}" stroke-width="1.6"/>
    <path d="M66 62 V82" stroke="#f4fbfb" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>
    <rect x="62" y="44" width="48" height="12" rx="4" fill="#c9a050" stroke="${O}" stroke-width="2.6"/>
    <g transform="rotate(-18 150 60)"><rect x="146" y="40" width="6" height="58" rx="3" fill="#c48d58" stroke="${O}" stroke-width="2"/><path d="M134 22 Q149 50 164 22 Z" fill="#e4eff0" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M138 26 L160 26 M141 33 L157 33" stroke="#8fb4ba" stroke-width="1.6"/></g></svg>`;
  // the walnut wainscot under the chair rail: raised panels, not boards, so there are no stripes
  const wains = `<svg width="100%" height="100%" style="left:0;top:0">
    <defs><pattern id="ftPanel" width="180" height="400" patternUnits="userSpaceOnUse">
      <rect width="180" height="400" fill="#8a5a3a"/>
      <rect x="16" y="22" width="148" height="360" rx="10" fill="#9e6c48" stroke="#74482d" stroke-width="3"/>
      <rect x="30" y="36" width="120" height="332" rx="7" fill="none" stroke="#b07c55" stroke-width="2"/>
    </pattern></defs><rect width="100%" height="100%" fill="url(#ftPanel)"/></svg>`;

  const sea = document.createElement("div");
  sea.className = "sea-bg";
  sea.setAttribute("aria-hidden", "true");
  sea.innerHTML = wall + `<div class="ps-low">${wains}</div><div class="ps-rail"></div>` + hiL + hiR + left + right + shelf;
  document.body.prepend(sea);
})();
