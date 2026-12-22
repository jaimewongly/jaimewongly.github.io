// Lofty art: every picture in the game is drawn here, so a new theme drops in by replacing
// this one file (and the colour variables at the top of css/style.css).
// Look: "Mint Meadow" (Jaime's pick, 2026-12-21). Sash balloons drawn in the Blue Sky style, with the height
// on the cream sash, recoloured in the Mint Meadow palette. The basket hangs from the balloon's mouth on two
// ropes. Wind-gust signs point to the higher balloon. Daisy the bunny is the host, riding a balloon just like the board's.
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
  const HOST = { h: 2 };    // the colour of Daisy's balloon: sunny yellow (Jaime, 2026-12-22; it was teal)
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

  // DAISY, Lofty's buddy (Jaime's pick, 2026-12-21, replacing Luigi): the house bunny exactly as Chess Pals draws her
  // (200-unit cast box: tall rounded ears with pink insides, pink triangle nose, three whiskers a side, peachy cream),
  // here only her head and ears poke up out of the basket. Ears and head are one outlined silhouette (outline drawn
  // first at double width, then the fill). Her happy eyes show when the host cheers (CSS swaps .d-eyes / .d-happy).
  const DAISY = { fur: "#f8e5d8", inner: "#ffc2d0", cheek: "#ffb0c0" };
  function daisy() {
    const mirror = d => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(1)},${y}`);
    const EAR = "M66,66 C58,40 56,6 62,-16 C66,-30 82,-30 86,-16 C90,6 90,40 86,62 Z";
    const HEAD = "M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z";
    const parts = [EAR, mirror(EAR), HEAD].map(d => `<path d="${d}"/>`).join("");
    const eye = x => `<ellipse cx="${x}" cy="115" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${x}" cy="115" rx="5.33" ry="10.4" fill="${O}"/><circle cx="${x + 1.82}" cy="110.3" r="1.71" fill="#fff"/>`;
    return `<g stroke="${O}" stroke-width="10" stroke-linejoin="round" fill="${O}">${parts}</g><g fill="${DAISY.fur}">${parts}</g>
      <path d="M70,56 C66,34 64,10 68,-8 C70,-16 78,-16 79,-8 C82,10 82,34 80,54 Z" fill="${DAISY.inner}"/>
      <path d="M130,56 C134,34 136,10 132,-8 C130,-16 122,-16 121,-8 C118,10 118,34 120,54 Z" fill="${DAISY.inner}"/>
      <ellipse cx="78" cy="89" rx="6.5" ry="3.6" fill="#fffaf2"/><ellipse cx="122" cy="89" rx="6.5" ry="3.6" fill="#fffaf2"/>
      <g class="d-eyes"><path d="M74.02,109.19 L66.09,106.14 M125.98,109.19 L133.91,106.14" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>${eye(78)}${eye(122)}</g>
      <path class="d-happy" d="M70,117 Q78,107 86,117 M114,117 Q122,107 130,117" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="60" cy="134" rx="11" ry="6.5" fill="${DAISY.cheek}"/><ellipse cx="140" cy="134" rx="11" ry="6.5" fill="${DAISY.cheek}"/>
      <path d="M45,127 L23,122 M44,133 L20,133 M45,139 L23,144 M155,127 L177,122 M156,133 L180,133 M155,139 L177,144" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M95,124 L105,124 L100,129 Z" fill="#ff8fb0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M91,133 Q95.5,138 100,133 Q104.5,138 109,133" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // The host: Daisy in a balloon drawn by the same envelope() as the board's (same sash, same seams), just bigger.
  // Her ears reach up between the ropes; her chin hides behind the basket's rim. The balloon is about three times
  // taller than it used to be (Jaime, 2026-12-22: it was far too small for the basket); it rises above the
  // basket's old box, so the viewBox reaches up and out to fit it.
  function host() {
    const R = 75, my = 64, e = envelope(50, my - R * 2.18, R, HOST.h, 3.4), k = 0.3;
    return `<svg class="host-svg" viewBox="-28 -100 156 270" aria-hidden="true">
      <g class="h-bal">${e.svg}
        <rect x="${50 - e.mx - 2}" y="${e.my - 2}" width="${2 * e.mx + 4}" height="6" rx="2.5" fill="${ENV2[HOST.h]}" stroke="${O}" stroke-width="2.6"/></g>
      <path d="M${50 - e.mx + 2} ${e.my + 4} L21 132 M${50 + e.mx - 2} ${e.my + 4} L79 132" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
      <g class="daisy" transform="translate(${50 - 100 * k} 84) scale(${k})">${daisy()}</g>
      <rect x="23" y="136" width="54" height="30" rx="6" fill="${BASKET}" stroke="${O}" stroke-width="3"/>
      <path d="M23 146 H77 M23 156 H77" stroke="${O}" stroke-width="1.5" opacity=".3"/>
      <rect x="20" y="132" width="60" height="8" rx="4" fill="${RIM}" stroke="${O}" stroke-width="3"/>
    </svg>`;
  }

  // Storm balloons for the win: no numbers, lots of looks (solid, gores, polka dots, zigzag band, bands),
  // all in the Mint Meadow palette, same envelope outline and basket as everyone else.
  const LOOKS = ["solid", "gores", "dots", "zigzag", "bands"];
  function fancy(seed) {
    const r = k => { const x = Math.sin(seed * 97.13 + k * 13.7) * 43758.5453; return x - Math.floor(x); };
    const a = 1 + Math.floor(r(1) * 7), b = 1 + ((a + 1 + Math.floor(r(2) * 5)) % 7), look = LOOKS[Math.floor(r(3) * LOOKS.length)];
    const cx = 20, ty = 1, R = 12, cy = ty + R, my = ty + 2 * R + R * 0.18, mx = R * 0.25, id = "fz" + (uid++);
    const d = `M${cx - mx} ${my} C${cx - R * 0.58} ${my - R * 0.3} ${cx - R} ${cy + R * 0.42} ${cx - R} ${cy} A${R} ${R} 0 1 1 ${cx + R} ${cy} C${cx + R} ${cy + R * 0.42} ${cx + R * 0.58} ${my - R * 0.3} ${cx + mx} ${my} Z`;
    let pat = "";
    if (look === "gores") for (let g = -3; g <= 3; g += 2) pat += `<path d="M${cx + g * 3.4} -2 Q${cx + g * 4.6} ${cy} ${cx + g * 1.2} ${my + 2} L${cx + (g + 1) * 1.2} ${my + 2} Q${cx + (g + 1) * 4.6} ${cy} ${cx + (g + 1) * 3.4} -2Z" fill="${ENV[b]}"/>`;
    if (look === "dots") [[14, 8], [24, 7], [19, 14], [11, 17], [28, 16], [15, 22], [24, 22]].forEach(([x, y]) => pat += `<circle cx="${x}" cy="${y}" r="2" fill="${CREAM}"/>`);
    if (look === "zigzag") pat += `<path d="M6 ${cy - 3} L10 ${cy - 7} L14 ${cy - 3} L18 ${cy - 7} L22 ${cy - 3} L26 ${cy - 7} L30 ${cy - 3} L34 ${cy - 7} V${cy + 3} L30 ${cy + 7} L26 ${cy + 3} L22 ${cy + 7} L18 ${cy + 3} L14 ${cy + 7} L10 ${cy + 3} L6 ${cy + 7}Z" fill="${ENV[b]}" stroke="${O}" stroke-width=".8" stroke-opacity=".5"/>`;
    if (look === "bands") pat += `<rect x="6" y="${ty + 5}" width="28" height="4" fill="${ENV[b]}"/><rect x="6" y="${cy - 2}" width="28" height="4" fill="${CREAM}"/><rect x="6" y="${cy + 5}" width="28" height="4" fill="${ENV[b]}"/>`;
    if (look === "solid") pat += `<rect x="6" y="${cy + 6}" width="28" height="12" fill="${ENV2[a]}"/>`;
    return `<svg viewBox="6 0 28 38" aria-hidden="true"><clipPath id="${id}"><path d="${d}"/></clipPath>
      <path d="${d}" fill="${ENV[a]}"/><g clip-path="url(#${id})">${pat}</g>
      <path d="${d}" fill="none" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M${cx - mx} ${my} L${cx - 2.8} ${my + 3.2} M${cx + mx} ${my} L${cx + 2.8} ${my + 3.2}" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>
      <rect x="${cx - 3.2}" y="${my + 3}" width="6.4" height="4.6" rx="1.3" fill="${BASKET}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  }

  // The little balloon on the title plate (it bobs), in Daisy's colour (Jaime, 2026-12-22: tidier when they match).
  function mascot() { return `<svg viewBox="6 0 28 38" aria-hidden="true"><g class="m-bal">${balloonShape(1, HOST.h, "", 2.2)}</g></svg>`; }

  // the win card: Daisy in her balloon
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

  return { NAME, TAG, ENV, balloon, key, arrow, host, mascot, win, fancy, cloud, far, meadow };
})();
