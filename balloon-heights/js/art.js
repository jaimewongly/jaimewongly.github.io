// Lofty art: every picture in the game is drawn here, so a new theme drops in by replacing
// this one file (and the colour variables at the top of css/style.css).
// Look: "Mint Meadow" (Jaime's pick, 2026-12-21). Sash balloons drawn in the Blue Sky style, with the height
// on the cream sash, recoloured in the Mint Meadow palette. The basket hangs from the balloon's mouth on two
// ropes. Wind-gust signs point to the higher balloon. Snowball the white pig is the host, riding a balloon just like the board's.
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
  const HOST = { h: 2 };    // the colour of the host's balloon: sunny yellow (Jaime, 2026-12-22; it was teal)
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
        <path d="${seams}" fill="none" stroke="${ENV2[h]}" stroke-width="${(sw * 0.6).toFixed(2)}" stroke-linecap="round"/></g>
      <path d="${d}" fill="none" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    return { svg, cy, my, mx };
  }

  // A small balloon in a 40-unit box, envelope top at ty, with its basket on two ropes and an optional number.
  function balloonShape(ty, h, label, sw = 1.6, slim) {
    const cx = 20, e = envelope(cx, ty, 12, h, sw, slim);
    return `${e.svg}
      <path d="M${cx - e.mx} ${e.my} L${cx - 2.8} ${e.my + 3.2} M${cx + e.mx} ${e.my} L${cx + 2.8} ${e.my + 3.2}" stroke="${O}" stroke-width="${(sw * 0.8).toFixed(2)}" stroke-linecap="round"/>
      <rect x="${cx - 3.2}" y="${e.my + 3}" width="6.4" height="4.6" rx="1.3" fill="${BASKET}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${label ? `<text x="${cx}" y="${e.cy + 0.5}" text-anchor="middle" dominant-baseline="central" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="600" font-size="11" fill="${O}">${label}</text>` : ""}`;
  }

  // A balloon at height h out of n: higher heights fly higher in the square, and their shadow shrinks.
  function balloon(h, n) {
    const low = 3.6, high = 0.2;
    const ty = n > 1 ? low - (h - 1) * (low - high) / (n - 1) : high;
    const rx = n > 1 ? 6.5 - (h - 1) * 4 / (n - 1) : 4;
    return `<svg class="pc" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="38.5" rx="${rx.toFixed(2)}" ry="1.2" fill="var(--bshadow)"/><g class="bl">${balloonShape(ty, h, h)}</g></svg>`;
  }

  // a small balloon for the number keys (the digit sits underneath)
  function key(h) { return `<svg class="pc" viewBox="6 0 28 38" aria-hidden="true">${balloonShape(1, h, "", 1.9)}</svg>`; }

  // A wind gust between two squares, blowing toward the higher balloon. dir: "up" | "down" | "left" | "right".
  // One continuous shape: the curly tail runs straight into the stem and the head, drawn as a single
  // brown-edged tube so no line cuts across where the parts meet.
  // state: "" | "bad" (the two balloons there break it)
  function arrow(dir, state) {
    const rot = { up: 0, right: 90, down: 180, left: 270 }[dir];
    const core = state === "bad" ? "#ffc4bc" : CREAM;
    const d = "M13.8 16.6 C14 19.6 10 19.9 10 16.8 L10 4.6 M6.1 8.4 L10 4.6 L13.9 8.4";
    return `<svg viewBox="0 0 20 20" aria-hidden="true"><g transform="rotate(${rot} 10 10)">
      <path d="${d}" fill="none" stroke="${O}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="${core}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g></svg>`;
  }

  // SNOWBALL, Lofty's host (Jaime, 2026-12-24, taking over from Daisy, who keeps Carrot Patch): the white pig exactly
  // as the Dress-Up Closet draws him (200-unit cast box: his own round head, ears with the tips tilted forward and
  // peach insides, a peach snout, no lashes). Here only his head and ears poke up out of the basket. Ears and head
  // are one outlined silhouette (outline drawn first at double width, then the fill). His happy eyes show when the
  // host cheers (CSS swaps .d-eyes / .d-happy).
  const PIG = { fur: "#fcf5e9", peach: "#f5c9b1", brow: "#e9dcc8", cheek: "#ffb0c0" };
  function snowpig() {
    const mirror = d => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(1)},${y}`);
    const EAR = "M35,90 C17,76 11,56 22,41 C29,32 42,27 54,30 C51,35 51,40 55,44 C66,51 76,61 78,72 Z";
    const HEAD = "M100,52 C150,52 177,78 177,115 C177,153 147,171 100,171 C53,171 23,153 23,115 C23,78 50,52 100,52 Z";
    const ears = [EAR, mirror(EAR)].map(d => `<path d="${d}"/>`).join(""), head = `<path d="${HEAD}"/>`;
    const eye = x => `<ellipse cx="${x}" cy="107" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${x}" cy="107" rx="5.33" ry="10.4" fill="${O}"/><circle cx="${x + 1.82}" cy="102.3" r="1.71" fill="#fffaf2"/>`;
    return `<g stroke="${O}" stroke-width="10" stroke-linejoin="round" fill="${O}">${ears}${head}</g><g fill="${PIG.fur}">${ears}</g>
      <g fill="${PIG.peach}"><path d="${EAR}" transform="translate(45 64) scale(.56) translate(-45 -64)"/><path d="${mirror(EAR)}" transform="translate(155 64) scale(.56) translate(-155 -64)"/></g>
      <g fill="${PIG.fur}">${head}</g>
      <ellipse cx="75" cy="84" rx="6.5" ry="3.6" fill="${PIG.brow}"/><ellipse cx="125" cy="84" rx="6.5" ry="3.6" fill="${PIG.brow}"/>
      <g class="d-eyes">${eye(75)}${eye(125)}</g>
      <path class="d-happy" d="M67,109 Q75,99 83,109 M117,109 Q125,99 133,109" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="53" cy="135" rx="11" ry="6.5" fill="${PIG.cheek}"/><ellipse cx="147" cy="135" rx="11" ry="6.5" fill="${PIG.cheek}"/>
      <path d="M100,119 C113,119 121,125 121,133 C121,142 112,147 100,147 C88,147 79,142 79,133 C79,125 87,119 100,119 Z" fill="${PIG.peach}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="92.5" cy="132" rx="2.9" ry="4.4" fill="${O}"/><ellipse cx="107.5" cy="132" rx="2.9" ry="4.4" fill="${O}"/>
      <path d="M92,153 Q100,159 108,153" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>`;
  }
  // his paper pinwheel, standing in the basket's corner (the hub at 0,0; the stick runs down into the basket)
  const pinwheel = () => `<path d="M0,0 L9,25" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/><path d="M0,0 L9,25" stroke="#c99a66" stroke-width="1.2" stroke-linecap="round"/>` +
    `<g transform="rotate(12)" stroke="${O}" stroke-width="1.5" stroke-linejoin="round">` +
    [["#ebb54a", 0], ["#8fd3bd", 90], ["#7fb6e8", 180], ["#ff7a6b", 270]].map(([c, a]) => `<path d="M0,0 L0,-10.5 C5,-10.5 8.3,-7.2 6.6,-2.8 Z" fill="${c}" transform="rotate(${a})"/>`).join("") +
    `<circle r="1.8" fill="#fffaf2" stroke-width="1.3"/></g>`;

  // The host: Snowball in a balloon drawn by the same envelope() as the board's (same sash, same seams), just bigger.
  // His ears reach up between the ropes; his chin hides behind the basket's rim. The balloon is about three times
  // taller than it used to be (Jaime, 2026-12-22: it was far too small for the basket); it rises above the
  // basket's old box, so the viewBox reaches up and out to fit it.
  function host() {
    const R = 75, my = 64, e = envelope(50, my - R * 2.18, R, HOST.h, 3.4), k = 0.3;
    return `<svg class="host-svg" viewBox="-28 -100 156 270" aria-hidden="true">
      <g class="h-bal">${e.svg}
        <rect x="${50 - e.mx - 2}" y="${e.my - 2}" width="${2 * e.mx + 4}" height="6" rx="2.5" fill="${ENV2[HOST.h]}" stroke="${O}" stroke-width="2.6"/></g>
      <path d="M${50 - e.mx + 2} ${e.my + 4} L21 132 M${50 + e.mx - 2} ${e.my + 4} L79 132" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
      <g transform="translate(9 112)">${pinwheel()}</g>
      <g class="pig" transform="translate(${50 - 100 * k} 84) scale(${k})">${snowpig()}</g>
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

  // The little balloon on the title plate (it bobs), in the host's colour (Jaime, 2026-12-22: tidier when they match).
  function mascot() { return `<svg viewBox="6 0 28 38" aria-hidden="true"><g class="m-bal">${balloonShape(1, HOST.h, "", 2.2)}</g></svg>`; }

  // the win card: three balloons of the puzzle's own colours, the yellow one flying highest (friends stay off the win cards: Jaime, 2026-12-27)
  function win() {
    return `<svg viewBox="4 0 64 52" aria-hidden="true"><g transform="translate(0 11)">${balloonShape(2, 5, "")}</g>` +
      `<g transform="translate(32 13)">${balloonShape(2, 4, "")}</g><g transform="translate(16 0)">${balloonShape(2, HOST.h, "")}</g></svg>`;
  }

  // a flat cloud for the sky behind: Wobble Rock's house cloud (one bumpy shape, a flat bottom), cream with the one outline
  function cloud(w) {
    return `<svg viewBox="-33 -30 66 32" width="${w}" aria-hidden="true"><path d="M-30 0Q-30 -14 -14 -13Q-6 -28 10 -20Q30 -20 30 0Z" fill="${CREAM}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-22 -4.5H18" stroke="#e3f1ee" stroke-width="3" stroke-linecap="round"/></svg>`;
  }
  // a far-away festival balloon drifting in the sky: one of the storm's patterned balloons (drawn by fancy, untouched)
  function far(seed) { return fancy(seed); }

  // ---------- glow-up A (2026-12-31): a sunrise sky, built far balloons, flat clouds, a wicker basket rim ----------
  const r1 = (n) => Math.round(n * 10) / 10;
  // the sky behind, W x H: flat bands (cool up high, warm at the horizon), a rising sun low on the right and two
  // layers of far blue hills just behind the meadow's top. ft, fh: the board's top and height; hz: the horizon.
  function sunrise(W, H, ft, fh, hz) {
    let g = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">`;
    const bands = [[0, "#c8e7ea"], [ft + 40, "#d4eee9"], [ft + fh * .62, "#e6f1df"], [hz - 120, "#f8ecd2"], [hz - 64, "#fbe0bd"]];
    for (let i = 1; i < bands.length; i++) bands[i][0] = Math.min(hz - 64 - (bands.length - 1 - i) * 18, Math.max(bands[i][0], bands[i - 1][0] + 18));
    bands.forEach(([y, c], i) => { const y1 = i + 1 < bands.length ? bands[i + 1][0] : H; if (y1 > y) g += `<rect y="${r1(y)}" width="${W}" height="${r1(y1 - y)}" fill="${c}"/>`; });
    const sx = W * .72, sy = hz - 6;
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * .14);
      g += `<path d="M${r1(sx + Math.cos(a) * 40)} ${r1(sy + Math.sin(a) * 40)} L${r1(sx + Math.cos(a) * 50)} ${r1(sy + Math.sin(a) * 50)}" stroke="#f6c66a" stroke-width="3.4"/>`; }
    g += `<circle cx="${r1(sx)}" cy="${r1(sy)}" r="33" fill="#ffd77a" stroke="#f0b85a" stroke-width="2"/><circle cx="${r1(sx)}" cy="${r1(sy)}" r="24" fill="#ffe4a0"/>`;
    const hills = (base, amp, len, ph, c) => { let d = `M-4 ${H} L-4 ${r1(base)}`; for (let x = 0; x <= W + 8; x += 8) d += ` L${x} ${r1(base + Math.sin(x / len + ph) * amp)}`; return `<path d="${d} L${W + 4} ${H}Z" fill="${c}"/>`; };
    g += hills(hz - 30, 12, 60, 1.2, "#bcd8d2") + hills(hz - 14, 9, 44, 3.1, "#a9cfbf");
    return g + `</svg>`;
  }
  // a long flat cloud: a flat base w px long, a soft lit top, no outline; drawn 1:1 (about w + 30 px wide, 27 tall)
  function cloudFlat(w) {
    const x0 = Math.min(0, w - 78), vw = w + 9 - x0;
    return `<svg viewBox="${x0} -25 ${vw} 27" width="${vw}" height="27" aria-hidden="true"><path d="M0 0 H${w} q8 0 6 -6 q-3 -7 -14 -5 q-4 -9 -16 -7 q-7 -10 -20 -5 q-9 -6 -18 2 q-12 -2 -14 6 q-2 5 6 5z" fill="#fbf7ee" stroke="#e5e7dc" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
  }
  // a far balloon, built properly: gores, a load band, ropes and a woven basket (drawn 40 wide, 46 tall)
  const FAR = [["#f2b6a6", "#e8917c"], ["#bfe0d8", "#8fc6b8"], ["#f6d98a", "#ecc05e"]];
  function farBuilt(i) {
    const [c1, c2] = FAR[i % FAR.length];
    return `<svg viewBox="-20 -28 40 48" aria-hidden="true" stroke="${O}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">` +
      `<path d="M0 -26 C14 -26 18 -12 12 -2 L5 6 H-5 L-12 -2 C-18 -12 -14 -26 0 -26Z" fill="${c1}"/>` +
      `<path d="M0 -26 C6 -18 6 -6 3 6 M0 -26 C-6 -18 -6 -6 -3 6" fill="none" stroke="${c2}" stroke-width="3"/>` +
      `<path d="M0 -26 C14 -26 18 -12 12 -2 L5 6 H-5 L-12 -2 C-18 -12 -14 -26 0 -26Z" fill="none"/>` +
      `<path d="M-10 -4 H10" stroke="#fffaf3" stroke-width="2"/>` +
      `<path d="M-5 6 L-3.4 12 M5 6 L3.4 12" fill="none"/><rect x="-4" y="12" width="8" height="6" rx="1.4" fill="#c99560"/>` +
      `<path d="M-2 13 v4 M1 13 v4" stroke="#a87445" stroke-width="1"/></svg>`;
  }
  // the board's rim, fw x fh (the frame's border box): a woven wicker basket with a padded leather top rim, a twisted
  // rope round the outside and two canvas sandbags hung on ropes. The sky inside is the board's own colour.
  function rim(fw, fh) {
    const B = 16, rr = 24;
    let t = `<svg width="${r1(fw + 8)}" height="${r1(fh + 30)}" viewBox="-4 -4 ${r1(fw + 8)} ${r1(fh + 30)}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">`;
    t += `<defs><pattern id="lofty-wk" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#cf9a5f"/>` +
      `<rect x=".6" y=".6" width="6.8" height="3" rx="1.4" fill="#e7b97c"/><rect x=".6" y="4.2" width="6.8" height="3" rx="1.4" fill="#ddaa6c"/>` +
      `<rect x="8.6" y=".6" width="3" height="6.8" rx="1.4" fill="#e2b276"/><rect x="12.2" y=".6" width="3" height="6.8" rx="1.4" fill="#d8a466"/>` +
      `<rect x=".6" y="8.6" width="3" height="6.8" rx="1.4" fill="#e2b276"/><rect x="4.2" y="8.6" width="3" height="6.8" rx="1.4" fill="#d8a466"/>` +
      `<rect x="8.6" y="8.6" width="6.8" height="3" rx="1.4" fill="#e7b97c"/><rect x="8.6" y="12.2" width="6.8" height="3" rx="1.4" fill="#ddaa6c"/></pattern></defs>`;
    t += `<rect x="4" y="8" width="${r1(fw)}" height="${r1(fh)}" rx="${rr}" fill="#b98a52"/>`;
    t += `<rect x="0" y="0" width="${r1(fw)}" height="${r1(fh)}" rx="${rr}" fill="url(#lofty-wk)" stroke="${O}" stroke-width="3"/>`;
    t += `<path d="M${r1(fw - 5)} ${rr} V${r1(fh - rr)} Q${r1(fw - 5)} ${r1(fh - 5)} ${r1(fw - rr)} ${r1(fh - 5)} H${rr}" fill="none" stroke="#a87445" stroke-opacity=".55" stroke-width="5"/>`;
    const top = `M2 ${rr + 2} Q2 2 ${rr + 2} 2 H${r1(fw - rr - 2)} Q${r1(fw - 2)} 2 ${r1(fw - 2)} ${rr + 2}`;
    t += `<path d="${top}" fill="none" stroke="${O}" stroke-width="10"/><path d="${top}" fill="none" stroke="#a8693f" stroke-width="6"/>` +
      `<path d="M${rr} 1 H${r1(fw - rr)}" stroke="#c98a5a" stroke-width="1.6" stroke-dasharray="4 4"/>`;
    t += `<rect x="${B}" y="${B}" width="${r1(fw - 2 * B)}" height="${r1(fh - 2 * B)}" rx="12" fill="#bfe2e3" stroke="${O}" stroke-width="2.5"/>`;
    t += `<path d="M${B + 6} ${B + 4} H${r1(fw - B - 30)}" stroke="#d4eeee" stroke-width="3"/>`;
    // the twisted rope: a cord round the outside with a slanted twist every 9px along the straight edges
    t += `<rect x="-1" y="-1" width="${r1(fw + 2)}" height="${r1(fh + 2)}" rx="${rr + 1}" fill="none" stroke="${O}" stroke-width="6"/>` +
      `<rect x="-1" y="-1" width="${r1(fw + 2)}" height="${r1(fh + 2)}" rx="${rr + 1}" fill="none" stroke="#e8cf9a" stroke-width="3"/>`;
    const ptAt = (d) => {
      if (d < fw - 2 * rr) return [rr + d, -1, 0];
      d -= fw - 2 * rr; if (d < fh - 2 * rr) return [fw + 1, rr + d, 1];
      d -= fh - 2 * rr; if (d < fw - 2 * rr) return [fw - rr - d, fh + 1, 0];
      d -= fw - 2 * rr; return [-1, fh - rr - d, 1]; };
    const total = 2 * (fw - 2 * rr) + 2 * (fh - 2 * rr);
    let tw = "";
    for (let d = 4; d < total; d += 9) { const [x, y, v] = ptAt(d); tw += v ? `M${r1(x - 1.6)} ${r1(y - 2)} L${r1(x + 1.6)} ${r1(y + 2)}` : `M${r1(x - 2)} ${r1(y + 1.6)} L${r1(x + 2)} ${r1(y - 1.6)}`; }
    t += `<path d="${tw}" stroke="#b99358" stroke-width="1.3"/>`;
    // two canvas sandbags on short ropes from rings on the rim, a stitched seam and a patch
    const bag = (x, y, s) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s} 1.25)">` +
      `<circle cx="0" cy="-15" r="3" fill="none" stroke="${O}" stroke-width="2"/><path d="M0 -12 V-6" stroke="#b99358" stroke-width="2.4"/>` +
      `<path d="M-3 -6 h6 l1 3 q8 4 7 14 q-1 7 -11 7 q-10 0 -11 -7 q-1 -10 7 -14z" fill="#e2cfa2" stroke="${O}" stroke-width="1.8"/>` +
      `<path d="M-4 -3.4 h8" stroke="#b99358" stroke-width="2.6"/><path d="M5 0 q4 6 2 14" fill="none" stroke="#c9b07c" stroke-width="3"/>` +
      `<path d="M-6 4 q0 6 2 10" fill="none" stroke="#c8b386" stroke-width="1.2" stroke-dasharray="2 2"/>` +
      `<rect x="-3" y="5" width="6" height="5" rx="1" fill="#d9c79e" stroke="#b99358" stroke-width="1"/></g>`;
    t += bag(5, fh * .3, 1.25) + bag(fw - 5, fh * .62, -1.25);
    return t + `</svg>`;
  }
  // a little festival pennant on a pole, for the board's top corners (side: -1 flies left, 1 flies right)
  function pennant(side, c) {
    const f = side < 0 ? "M10 3 L-6 7.5 L10 12 Z" : "M10 3 L26 7.5 L10 12 Z";
    return `<svg viewBox="-8 0 36 30" aria-hidden="true"><path d="M10 2 V29" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M10 2 V29" stroke="#c99a66" stroke-width="1.4" stroke-linecap="round"/>
      <path d="${f}" fill="${c}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><circle cx="10" cy="2.2" r="2.4" fill="#f4c94e" stroke="${O}" stroke-width="1.6"/></svg>`;
  }

  // The countryside along the bottom of the screen, drawn to the real size (w x h px) so nothing stretches:
  // far hills with patchwork fields and hedgerows, little trees (house trees.js), a near hill with a string of
  // festival pennants between two posts, and a balloon resting on the launch field, tied to its peg.
  function meadow(w, h) {
    w = Math.max(200, Math.round(w)); h = Math.max(30, Math.round(h));
    const id = "lfm" + (uid++), T = window.HOUSE_TREES;
    const wave = (base, amp, len, ph) => { let d = `M-4 ${h + 4} L-4 ${(base + Math.sin(ph) * amp).toFixed(1)}`;
      for (let x = 0; x <= w + 8; x += 8) d += ` L${x} ${(base + Math.sin(x / len + ph) * amp + Math.sin(x / (len * 0.43) + ph * 2) * amp * 0.3).toFixed(1)}`;
      return d + ` L${w + 4} ${h + 4} Z`; };
    const yAt = (base, amp, len, ph, x) => base + Math.sin(x / len + ph) * amp + Math.sin(x / (len * 0.43) + ph * 2) * amp * 0.3;
    const B = [h * 0.3, h * 0.1, 70, 0.6], F = [h * 0.66, h * 0.08, 95, 2.2];
    const back = wave(...B), front = wave(...F);
    // patchwork fields on the far hills: slanted strips between hedgerows, in four flat field colours
    const FIELDS = ["#cfe7a6", "#e8dea0", "#b8ddaa", "#d9ecb5"];
    let fields = "", hedges = "";
    const step = Math.max(46, w / 9);
    for (let i = 0, x = -20; x < w + 40; i++, x += step) {
      const x2 = x + step, sl = 18;
      fields += `<path d="M${x.toFixed(1)} 0 L${x2.toFixed(1)} 0 L${(x2 + sl).toFixed(1)} ${h} L${(x + sl).toFixed(1)} ${h} Z" fill="${FIELDS[i % 4]}"/>`;
      hedges += `<path d="M${x2.toFixed(1)} 0 L${(x2 + sl).toFixed(1)} ${h}" stroke="#8cc47f" stroke-width="3.2" stroke-linecap="round"/>`;
    }
    const mid = h * 0.47;   // a hedgerow running across the fields
    hedges += `<path d="M-4 ${mid.toFixed(1)} ${Array.from({ length: Math.ceil(w / 20) + 2 }, (_, k) => `L${k * 20} ${(mid + Math.sin(k * 0.9) * 2).toFixed(1)}`).join(" ")}" fill="none" stroke="#8cc47f" stroke-width="3.2" stroke-linecap="round"/>`;
    const tree = (kind, x, base, s, look, simple) => T ? T.svg(kind, x, (yAt(...base, x) + 2).toFixed(1), s, look, simple ? { simple: true, line: 2.4 } : undefined) : "";
    let farTrees = "", nearTrees = "";
    const kinds = ["oak", "poplar", "pine", "apple", "oak", "birch", "blossom"];
    const fs = h / 150;
    for (let i = 0, x = w * 0.06; x < w; i++, x += Math.max(70, w / 6.5)) farTrees += tree(kinds[i % kinds.length], Math.min(w - 22, x + (i % 2) * 14), B, 0.5 * Math.max(0.8, fs * 1.3), (i * 0.37) % 1, true);
    // where things stand, by layout: a phone; an upright iPad (the sky in the middle); an iPad on its side (the sky on
    // the left, so the pennants and the resting balloon go right, where the meadow shows)
    const L = w < 600 ? { t: [0.86], p: [0.42, 0.72], g: 0.6 } : w < 1000 ? { t: [0.05, 0.3, 0.7, 0.95], p: [0.38, 0.6], g: 0.84 }
      : { t: [0.03, 0.57, 0.83, 0.97], p: [0.62, 0.78], g: 0.9 };
    const nt = L.t;
    nt.forEach((f, i) => { nearTrees += tree(["apple", "oak", "pine", "blossom"][i % 4], w * f, F, Math.max(0.75, fs * 1.25), (i * 0.61) % 1); });
    // the pennant string between two posts on the near hill
    const px1 = w * L.p[0], px2 = w * L.p[1], py1 = yAt(...F, px1), py2 = yAt(...F, px2), pole = Math.min(30, h * 0.24);
    const ax = px1, ay = py1 - pole, bx = px2, by = py2 - pole, sag = 9;
    let flags = "";
    const nf = Math.max(5, Math.round((bx - ax) / 16)), cols = ENV.slice(1);
    for (let k = 1; k < nf; k++) {
      const t = k / nf, x = ax + (bx - ax) * t, y = ay + (by - ay) * t + sag * 4 * t * (1 - t);
      flags += `<path d="M${(x - 4.5).toFixed(1)} ${(y - 0.6).toFixed(1)} L${(x + 4.5).toFixed(1)} ${(y + 0.6).toFixed(1)} L${x.toFixed(1)} ${(y + 9).toFixed(1)} Z" fill="${cols[k % cols.length]}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`;
    }
    const post = (x, y) => `<path d="M${x} ${(y + 2).toFixed(1)} V${(y - pole).toFixed(1)}" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M${x} ${(y + 1).toFixed(1)} V${(y - pole + 1).toFixed(1)}" stroke="#c99a66" stroke-width="1.6" stroke-linecap="round"/>`;
    const string = `<path d="M${ax} ${ay.toFixed(1)} Q${((ax + bx) / 2).toFixed(1)} ${((ay + by) / 2 + sag * 2).toFixed(1)} ${bx} ${by.toFixed(1)}" fill="none" stroke="${O}" stroke-width="1.6"/>`;
    // a balloon resting on the launch field, tied to a peg
    const gx = w * L.g, gy = yAt(...F, gx), gs = Math.min(1.5, h / 90);
    const ground = `<g transform="translate(${(gx - 20 * gs).toFixed(1)} ${(gy - 37 * gs).toFixed(1)}) scale(${gs.toFixed(2)})">${balloonShape(1, 6, "", 1.7)}</g>` +
      `<path d="M${(gx + 2 * gs).toFixed(1)} ${(gy - 3 * gs).toFixed(1)} Q${(gx + 10 * gs).toFixed(1)} ${(gy - 1).toFixed(1)} ${(gx + 14 * gs).toFixed(1)} ${(gy + 1).toFixed(1)}" fill="none" stroke="${O}" stroke-width="1.4"/>` +
      `<rect x="${(gx + 12.5 * gs).toFixed(1)}" y="${(gy - 2).toFixed(1)}" width="3" height="6" rx="1" fill="#c99a66" stroke="${O}" stroke-width="1.3"/>`;
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
      <clipPath id="${id}"><path d="${back}"/></clipPath>
      <path d="${back}" fill="${FIELDS[0]}"/><g clip-path="url(#${id})">${fields}${hedges}</g>
      <path d="${back}" fill="none" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
      ${h >= 60 ? farTrees : ""}
      <path d="${front}" fill="#a6d79c" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
      ${h >= 60 ? post(ax, py1) + post(bx, py2) + string + flags + ground + nearTrees : ""}
    </svg>`;
  }

  return { NAME, TAG, ENV, balloon, key, arrow, host, mascot, win, fancy, cloud, far, meadow, pennant, sunrise, cloudFlat, farBuilt, rim };
})();
