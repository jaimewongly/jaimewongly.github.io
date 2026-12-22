// Lofty art: every picture in the game is drawn here, so a new theme drops in by replacing
// this one file (and the colour variables at the top of css/style.css).
// Look: "Mint Meadow" (Jaime's pick, 2026-12-21). Sash balloons drawn in the Blue Sky style, with the height
// on the cream sash, recoloured in the Mint Meadow palette. The basket hangs from the balloon's mouth on two
// ropes. Wind-gust signs point to the higher balloon. Luigi is the host, riding a balloon just like the board's.
window.ART = (() => {
  "use strict";
  const NAME = "Lofty";                           // the game's display name, used everywhere (working name)
  const TAG = "a sky-high logic puzzle";
  const O = "#7a4e32";
  const CREAM = "#fffaf3";
  // one colour per height (top of the balloon, and the deeper shade below the sash)
  const ENV  = ["", "#ffb98a", "#ffe07a", "#b6e3a0", "#8fd6cb", "#9fc8f2", "#ff9f8a", "#f2c992"];
  const ENV2 = ["", "#f39a66", "#f4c94e", "#91cf78", "#66c0b3", "#76aee6", "#ef7f69", "#dca866"];
  const BASKET = "#d9a46a", RIM = "#b98a52";
  const HOST = { pic: "img/luigi.png", h: 4 };    // Luigi (tuxedo cat), and the colour of his balloon
  let uid = 0;

  // One balloon's envelope, centred on cx, top at ty, radius R. Everything scales with R, so the host's big
  // balloon has exactly the same shape, sash thickness and seams as the little ones on the board.
  function envelope(cx, ty, R, h, sw, slim) {
    const cy = ty + R, my = ty + 2 * R + R * 0.18, mx = R * 0.25;          // the mouth: y and half-width
    const d = `M${cx - mx} ${my} C${cx - R * 0.58} ${my - R * 0.3} ${cx - R} ${cy + R * 0.42} ${cx - R} ${cy} A${R} ${R} 0 1 1 ${cx + R} ${cy} C${cx + R} ${cy + R * 0.42} ${cx + R * 0.58} ${my - R * 0.3} ${cx + mx} ${my} Z`;
    const bt = cy - R * (slim ? 0.16 : 0.38), bb = cy + R * (slim ? 0.18 : 0.42), id = "lf" + (uid++);
    const seams = `M${cx} ${ty - 1} C${cx - R * 0.38} ${ty + R * 0.42} ${cx - R * 0.38} ${bt} ${cx - R * 0.33} ${bt} M${cx} ${ty - 1} C${cx + R * 0.38} ${ty + R * 0.42} ${cx + R * 0.38} ${bt} ${cx + R * 0.33} ${bt}`;
    const svg = `<clipPath id="${id}"><path d="${d}"/></clipPath>
      <path d="${d}" fill="${ENV[h]}"/>
      <g clip-path="url(#${id})"><rect x="${cx - R - 2}" y="${bb}" width="${2 * R + 4}" height="${R * 2}" fill="${ENV2[h]}"/>
        <rect x="${cx - R - 2}" y="${bt}" width="${2 * R + 4}" height="${bb - bt}" fill="${CREAM}"/>
        <path d="${seams}" fill="none" stroke="${O}" stroke-width="${(sw * 0.5).toFixed(2)}" opacity=".35"/></g>
      <path d="${d}" fill="none" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    return { svg, cy, my, mx };
  }

  // A small balloon in a 40-unit box, envelope top at ty, with its basket on two ropes and an optional number.
  function balloonShape(ty, h, label, sw = 1.6, slim) {
    const cx = 20, e = envelope(cx, ty, 12, h, sw, slim);
    return `${e.svg}
      <path d="M${cx - e.mx} ${e.my} L${cx - 2.8} ${e.my + 3.2} M${cx + e.mx} ${e.my} L${cx + 2.8} ${e.my + 3.2}" stroke="${O}" stroke-width="${(sw * 0.8).toFixed(2)}" stroke-linecap="round"/>
      <rect x="${cx - 3.2}" y="${e.my + 3}" width="6.4" height="4.6" rx="1.3" fill="${BASKET}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${label ? `<text x="${cx}" y="${e.cy + 0.5}" text-anchor="middle" dominant-baseline="central" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="600" font-size="10" fill="${O}">${label}</text>` : ""}`;
  }

  // A balloon at height h out of n: higher heights fly higher in the square, and their shadow shrinks.
  function balloon(h, n) {
    const low = 3.6, high = 0.2;
    const ty = n > 1 ? low - (h - 1) * (low - high) / (n - 1) : high;
    const rx = n > 1 ? 6.5 - (h - 1) * 4 / (n - 1) : 4;
    return `<svg class="pc" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="38.5" rx="${rx.toFixed(2)}" ry="1.2" fill="#000" opacity=".08"/><g class="bl">${balloonShape(ty, h, h)}</g></svg>`;
  }

  // a small balloon for the number keys (the digit sits underneath)
  function key(h) { return `<svg class="pc" viewBox="6 0 28 38" aria-hidden="true">${balloonShape(1, h, "", 1.9)}</svg>`; }

  // A wind gust between two squares, blowing toward the higher balloon. dir: "up" | "down" | "left" | "right".
  // One continuous shape: the curly tail runs straight into the stem and the head, drawn as a single
  // brown-edged tube so no line cuts across where the parts meet.
  // state: "" | "bad" (the two balloons there break it)
  function arrow(dir, state) {
    const rot = { up: 0, right: 90, down: 180, left: 270 }[dir];
    const core = state === "bad" ? "#ffc4bc" : "#ffffff";
    const d = "M13.8 16.6 C14 19.6 10 19.9 10 16.8 L10 4.6 M6.1 8.4 L10 4.6 L13.9 8.4";
    return `<svg viewBox="0 0 20 20" aria-hidden="true"><g transform="rotate(${rot} 10 10)">
      <path d="${d}" fill="none" stroke="${O}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="${core}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g></svg>`;
  }

  // The host: Luigi in a basket under his own balloon (the same balloon as the board's, just bigger).
  function host() {
    const e = envelope(50, 4, 25, HOST.h, 3), id = "hf" + (uid++);
    return `<svg class="host-svg" viewBox="0 0 100 146" aria-hidden="true">
      <clipPath id="${id}"><rect x="0" y="0" width="100" height="108"/></clipPath>
      <g class="h-bal">${e.svg}
        <rect x="${50 - e.mx - 2}" y="${e.my - 2}" width="${2 * e.mx + 4}" height="5" rx="2" fill="${ENV2[HOST.h]}" stroke="${O}" stroke-width="2.4"/></g>
      <path d="M${50 - e.mx} ${e.my + 3} L25 104 M${50 + e.mx} ${e.my + 3} L75 104" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
      <image href="${HOST.pic}" x="23" y="60" width="54" height="65" clip-path="url(#${id})"/>
      <rect x="23" y="108" width="54" height="30" rx="6" fill="${BASKET}" stroke="${O}" stroke-width="3"/>
      <path d="M23 118 H77 M23 128 H77" stroke="${O}" stroke-width="1.5" opacity=".3"/>
      <rect x="20" y="104" width="60" height="8" rx="4" fill="${RIM}" stroke="${O}" stroke-width="3"/>
    </svg>`;
  }

  // The little balloon on the title plate (it bobs).
  function mascot() { return `<svg viewBox="6 0 28 38" aria-hidden="true"><g class="m-bal">${balloonShape(1, 5, "", 2.2)}</g></svg>`; }

  // the win card: Luigi waving from his balloon
  function win() { return host(); }

  // a flat cloud for the sky behind
  function cloud(w) {
    return `<svg viewBox="0 0 60 26" width="${w}" aria-hidden="true"><path d="M8 22a7 7 0 0 1 2-13.6A10 10 0 0 1 28 5a9 9 0 0 1 15 4 7 7 0 0 1 9 13Z" fill="#ffffff" stroke="${O}" stroke-opacity=".18" stroke-width="2" stroke-linejoin="round"/></svg>`;
  }
  // a far-away balloon drifting in the sky
  function far(h) { return `<svg viewBox="6 0 28 38" aria-hidden="true">${balloonShape(1, h, "", 2, true)}</svg>`; }
  // the meadow along the bottom of the screen: two rolling hills
  function meadow() {
    return `<svg viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 40 C75 8 140 16 205 40 C270 64 330 26 400 20 V90 H0Z" fill="#c4e6c2" stroke="${O}" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
      <path d="M0 74 C95 54 180 62 255 80 C320 94 362 76 400 68 V90 H0Z" fill="#a9d9a8" stroke="${O}" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
    </svg>`;
  }

  return { NAME, TAG, ENV, balloon, key, arrow, host, mascot, win, cloud, far, meadow };
})();
