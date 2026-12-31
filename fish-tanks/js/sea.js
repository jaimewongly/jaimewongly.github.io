// The aquarium shop behind the game (glow-up 2, 2026-12-30; glow-up 3, 2026-12-31: a paler butter wall and a new low
// shelf). A pale butter wallpaper (other looks: ?wall=, below) printed with shells, starfish and weed sprigs (a half-drop
// repeat, tone on tone, no stripes), a walnut chair rail with panelled wainscot below it, and a low walnut shelf in the
// strip UNDER the buttons (so no button ever covers it) holding a fern basket, a net, a tin of fish flakes, a lit tank
// with a hood and its feeding hatch propped open, and the air pump whose line runs into the tank (the bubbles rise
// inside the water). Where there's no free strip (a short phone) the props step aside and only the shelf edge shows.
// Where there's room beside the board (wide desktop) a high shelf on each side holds a small tank of its own, and a
// jar of shells and a net. All of it sits behind everything; motion stops for reduced motion (see css/style.css).
(() => {
  const O = "#7a4e32";
  const fishPath = "M34 51 C26 38 16 32 6 34 C8 41 12 45 17 48 C11 50 9 54 10 58 C14 57 18 57 21 58 C15 63 11 69 8 76 C18 78 28 70 34 58 Z " +
    "M64 34 C62 23 53 16 42 15 C44 22 43 30 40 37 Z M30 54 C30 39 44 31 58 31 C72 31 82 41 82 54 C82 67 72 76 58 76 C44 76 30 69 30 54 Z";
  const fishG = (x, y, s, col, flip) => `<g class="sea-bob" style="animation-duration:${4 + s}s"><g transform="translate(${x} ${y}) scale(${(flip ? -1 : 1) * s * 0.3} ${s * 0.3})"><path d="${fishPath}" fill="${col}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><circle cx="66" cy="48" r="4.5" fill="${O}"/></g></g>`;

  // ---- the wallpaper print, in a half-drop repeat so no line of motifs runs straight ----
  // Several looks (2026-12-30, after the brick red): ?wall=<name> picks one; the default is the first key of WALLS.
  // Each is a flat ground with three tones of print: INK (deeper), LITE (lighter), CRM (lightest, never white).
  const WALLS = {
    pale:       { WALL: "#f8e29a", INK: "#e6b54e", LITE: "#fbedbf", CRM: "#fdf6dc", print: "beach", k: 0.7 },   // the default (glow-up 3)
    butter:     { WALL: "#f5cd5a", INK: "#d99a2e", LITE: "#f9df93", CRM: "#fcefc6", print: "beach", k: 0.7 },   // glow-up 2's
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

  // ---- glow-up 3 (2026-12-31): the low shelf only lives in the strip UNDER the buttons, so nothing is ever covered ----
  // The props are drawn in one 400 x 92 picture (ground at y = 90) and sized by place() below to fit the free strip;
  // where there is no strip (a short phone) they are put away and only the shelf edge shows.
  const SH = "#5a3e2a";   // the flat contact shadow
  const n = (v) => Math.round(v * 10) / 10;
  const shadow = (cx, rx) => `<ellipse cx="${cx}" cy="90.3" rx="${rx}" ry="2.4" fill="${SH}" opacity=".28"/>`;

  // a round tin of fish flakes: a knurled brass shaker lid, a cobalt body with a light and a shade side, a paper label
  // with a goldfish on it, and a few flakes spilled on the shelf
  const tin = (cx) => {
    const L = cx - 21, R = cx + 21, T = 42, B = 87;
    const body = `M${L} ${T} V${B} Q${cx} ${B + 4.5} ${R} ${B} V${T} Z`;
    let s = shadow(cx + 2, 26);
    s += `<path d="${body}" fill="#4f86c6"/>`;
    s += `<path d="M${L + 3} ${T + 2} V${B - 1} Q${L + 6} ${B + 1.4} ${L + 10} ${B + 2.2} V${T + 3} Z" fill="#7aa6dc"/>`;   // light side
    s += `<path d="M${R - 9} ${T + 3} V${B + 2.2} Q${R - 5} ${B + 1.4} ${R - 2.4} ${B} V${T + 2} Z" fill="#3a6aa6"/>`;    // shade side
    // the paper label, curving round the tin
    s += `<path d="M${L} 54 Q${cx} 58.5 ${R} 54 V78 Q${cx} 82.5 ${L} 78 Z" fill="#fdf0d8" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
    s += `<path d="M${R - 8} 56.6 V80.4" stroke="#ecd6b2" stroke-width="5" />`;   // the label's own shade side
    s += `<g transform="translate(${cx - 10} 57.4) scale(.22)"><path d="${fishPath}" fill="#ff8a70" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><circle cx="66" cy="48" r="4.5" fill="${O}"/></g>`;
    s += `<path d="M${cx - 9} 74.6 H${cx + 7}" stroke="#d9805e" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<path d="M${cx - 6} 77.8 H${cx + 4}" stroke="#e8b48a" stroke-width="1.3" stroke-linecap="round"/>`;
    s += `<path d="${body}" fill="none" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>`;
    s += `<path d="M${L} 46 Q${cx} 50 ${R} 46" stroke="#3a6aa6" stroke-width="1.4" fill="none"/>`;                    // a rolled seam under the lid
    // the brass lid: a knurled band and a top with shaker holes and a flip flap
    s += `<path d="M${L - 1.5} ${T} Q${cx} ${T + 5} ${R + 1.5} ${T} V${T - 8} Q${cx} ${T - 3} ${L - 1.5} ${T - 8} Z" fill="#c9a050" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
    for (let x = L + 2; x < R; x += 4.2) s += `<path d="M${n(x)} ${n(T - 5.6 + Math.abs(x - cx) * -0.09 + 2.4)} v4" stroke="${x > cx + 8 ? "#a8823a" : "#e0bd72"}" stroke-width="1.3" stroke-linecap="round"/>`;
    s += `<ellipse cx="${cx}" cy="${T - 8}" rx="${22.5}" ry="4.6" fill="#e0bd72" stroke="${O}" stroke-width="2"/>`;
    s += `<path d="M${cx - 15} ${T - 8.4} Q${cx - 6} ${T - 11.8} ${cx + 4} ${T - 11.6}" stroke="#f3d99a" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    s += [[-9, -7.4], [-5, -6.2], [-1, -7.8], [-5.4, -9.4]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${T + dy}" r="1.15" fill="${O}"/>`).join("");
    s += `<path d="M${cx + 4} ${T - 8.6} Q${cx + 10} ${T - 17} ${cx + 17} ${T - 9.6} Q${cx + 11} ${T - 6.6} ${cx + 4} ${T - 8.6} Z" fill="#c9a050" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`;  // the flap, flipped open
    // spilled flakes
    s += [[R + 6, 88.6, "#ff8a70", 20], [R + 12, 89.2, "#f2c14e", -30], [R + 3, 89.6, "#8fbf5a", 60], [R + 17, 88.8, "#ff8a70", -10]].map(([x, y, c, r]) =>
      `<path d="M${x - 2} ${y} l1.6 -1.6 l2.6 .4 l-.6 2 Z" fill="${c}" stroke="${O}" stroke-width=".9" stroke-linejoin="round" transform="rotate(${r} ${x} ${y})"/>`).join("");
    return s;
  };

  // a bubbling air stone and its column of bubbles, rising to the water's surface and no further
  const airBubbles = (x, y0, y1) => {
    let s = "";
    const rise = y0 - y1;
    for (let i = 0; i < 5; i++) {
      const r = [1.6, 2.2, 1.4, 2.6, 1.8][i];
      s += `<circle class="ps-air" style="--d:-${(i * 0.52).toFixed(2)}s;--rise:-${rise - 4}px" cx="${x - 6 + (i % 2 ? 1.4 : -1.2)}" cy="${y0 - 3}" r="${r}" fill="#e4f6f8" stroke="${O}" stroke-width=".9"/>`;
    }
    return s;
  };
  const airStone = (x, y) => `<rect x="${x - 5}" y="${y - 4}" width="10" height="6" rx="2.4" fill="#b8aea2" stroke="${O}" stroke-width="1.4"/>` +
    `<path d="M${x - 3} ${y - 2.6} h6" stroke="#d6cec2" stroke-width="1.2" stroke-linecap="round"/><circle cx="${x - 1.6}" cy="${y}" r=".7" fill="#8d8378"/><circle cx="${x + 2}" cy="${y - .4}" r=".7" fill="#8d8378"/>`;
  // the clear air line: a brown outline round a pale tube
  const tube = (d, inWater) => `<path d="${d}" stroke="${O}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${inWater ? "#a9e0e6" : "#e8f4f2"}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  // the check valve partway along the line (it stops water running back into the pump): a little red capsule
  const valve = (x, y, rot) => `<g transform="rotate(${rot} ${x} ${y})"><rect x="${x - 5.5}" y="${y - 3.2}" width="11" height="6.4" rx="3" fill="#d9574a" stroke="${O}" stroke-width="1.5"/>` +
    `<path d="M${x - 3.6} ${y - 1.4} h5" stroke="#ee8a7c" stroke-width="1.2" stroke-linecap="round"/><path d="M${x - 1} ${y + 1.2} l2 -1.4 l-2 -1.4" stroke="#fdf0d8" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;

  // the aquarium air pump: a moulded case with a lighter top face, a vent grille, a name plate, an airflow dial, a light,
  // rubber feet, a brass nozzle on top (the air line runs from it) and the power cord trailing off the back
  const pump = (x, cordRight) => {
    const W = 62, T = 63, B = 86;
    let s = shadow(x + W / 2, W / 2 + 4);
    // the cord first, so it tucks behind the case
    s += cordRight
      ? `<path d="M${x + W - 4} ${B - 6} C${x + W + 10} ${B - 6} ${x + W + 8} 89 ${x + W + 22} 89" stroke="${O}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${x + W - 4} ${B - 6} C${x + W + 10} ${B - 6} ${x + W + 8} 89 ${x + W + 22} 89" stroke="#4a4a48" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
      : `<path d="M${x + 4} ${B - 6} C${x - 10} ${B - 6} ${x - 8} 89 ${x - 22} 89" stroke="${O}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${x + 4} ${B - 6} C${x - 10} ${B - 6} ${x - 8} 89 ${x - 22} 89" stroke="#4a4a48" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    s += `<rect x="${x + 6}" y="${B - 1}" width="9" height="4.6" rx="2" fill="#4a4a48" stroke="${O}" stroke-width="1.4"/><rect x="${x + W - 15}" y="${B - 1}" width="9" height="4.6" rx="2" fill="#4a4a48" stroke="${O}" stroke-width="1.4"/>`;
    // the nozzle
    s += `<rect x="${x + W - 17}" y="${T - 8}" width="7" height="9" rx="1.6" fill="#c9a050" stroke="${O}" stroke-width="1.5"/><path d="M${x + W - 15.4} ${T - 6} v5" stroke="#e0bd72" stroke-width="1.2" stroke-linecap="round"/>`;
    s += `<rect x="${x}" y="${T}" width="${W}" height="${B - T}" rx="8" fill="#5fb3a8"/>`;
    s += `<path d="M${x + 3} ${T + 7.5} H${x + W - 3}" stroke="#4a968c" stroke-width="1.4"/>`;
    s += `<path d="M${x + 1.4} ${T + 7} V${T + 6} Q${x + 1.4} ${T + 1.2} ${x + 8} ${T + 1.2} H${x + W - 8} Q${x + W - 1.4} ${T + 1.2} ${x + W - 1.4} ${T + 6} V${T + 7} Z" fill="#8fd0c4"/>`;   // the top face, catching the light
    s += `<path d="M${x + W - 6} ${T + 9} V${B - 4}" stroke="#4a968c" stroke-width="3.4" stroke-linecap="round"/>`;                                  // shade side
    s += `<path d="M${x + 4} ${T + 10} V${B - 5}" stroke="#86ccc0" stroke-width="2.2" stroke-linecap="round"/>`;                                       // light edge
    // name plate and vent grille
    s += `<rect x="${x + 9}" y="${T + 10}" width="20" height="5.6" rx="2" fill="#e0bd72" stroke="${O}" stroke-width="1.2"/><path d="M${x + 12} ${T + 12.8} h7 M${x + 21} ${T + 12.8} h4" stroke="#a8823a" stroke-width="1" stroke-linecap="round"/>`;
    for (let i = 0; i < 3; i++) s += `<rect x="${x + 9}" y="${T + 18.4 + i * 3.6}" width="20" height="2" rx="1" fill="#3c7f77"/>`;
    // the airflow dial: ticks round a cream knob with a pointer
    const dx = x + W - 17, dy = T + 15.5;
    for (let a = -120; a <= 120; a += 40) { const r = a * Math.PI / 180; s += `<path d="M${n(dx + Math.sin(r) * 8.2)} ${n(dy - Math.cos(r) * 8.2)} L${n(dx + Math.sin(r) * 9.8)} ${n(dy - Math.cos(r) * 9.8)}" stroke="${O}" stroke-width="1" stroke-linecap="round"/>`; }
    s += `<circle cx="${dx}" cy="${dy}" r="6.2" fill="#fdf0d8" stroke="${O}" stroke-width="1.6"/><path d="M${dx + 2.6} ${dy + 3.6} A4.6 4.6 0 0 0 ${dx + 4.4} ${dy - .6}" stroke="#e2cfae" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M${dx} ${dy} L${dx + 3.4} ${dy - 3.4}" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<circle class="ps-led" cx="${x + 35}" cy="${T + 12.8}" r="2.3" fill="#7ee08f" stroke="${O}" stroke-width="1.1"/>`;
    s += `<rect x="${x}" y="${T}" width="${W}" height="${B - T}" rx="8" fill="none" stroke="${O}" stroke-width="2.3"/>`;
    return { s, nozzle: [x + W - 13.5, T - 8] };
  };

  // a little clay pot lying on its side in the gravel: a cave for a shy fish
  const potCave = (x, y, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">` +
    `<path d="M-9 -1 L7 -4 L8 4 L-8 3 Z" fill="#c9774f" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/><path d="M-6 -1.2 L5 -3" stroke="#dd9670" stroke-width="1.2" stroke-linecap="round"/>` +
    `<ellipse cx="7.6" cy="0" rx="2.4" ry="4.6" fill="#7a3f28" stroke="${O}" stroke-width="1.4"/><path d="M-9 -1 L-10.4 -1.4 L-9.8 3.4 L-8 3" fill="#a95f3c" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/></g>`;
  const weed = (x, y, h, lean, col, dur) => `<g class="sea-sway" style="--t:${dur}s;--d:-${dur / 3}s;--a:5deg">` +
    `<path d="M${x} ${y} C${x - 4} ${y - h * .35} ${x + 4 + lean} ${y - h * .6} ${x + lean} ${y - h}" stroke="${O}" stroke-width="4.4" fill="none" stroke-linecap="round"/>` +
    `<path d="M${x} ${y} C${x - 4} ${y - h * .35} ${x + 4 + lean} ${y - h * .6} ${x + lean} ${y - h}" stroke="${col}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
    `<path d="M${x - .6} ${y - h * .4} q-5 -2 -6 -7 q4 1 6 5 Z M${x + 1.6 + lean * .5} ${y - h * .62} q5 -2 6 -7 q-4 1 -6 5 Z" fill="${col}" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/></g>`;
  const pebbles = (x0, x1, y) => {
    let s = ""; const cols = ["#e8806a", "#4fa8d0", "#9a80d8", "#d9b47a", "#8fbf5a"];
    for (let i = 0, x = x0; x < x1; i++, x += 5.6) s += `<ellipse cx="${n(x)}" cy="${n(y + (i % 3) * .9)}" rx="1.7" ry="1.2" fill="${cols[i % 5]}"/>`;
    return s;
  };

  let clipN = 0;
  // the rectangular tank: a walnut stand rim, a hood with a strip light and a little feeding hatch propped open,
  // a pool of lamplight in the water, gravel, weed, a cave, two fish and the bubbling stone
  const tank = (x0, x1, lineFrom) => {
    const T = 30, B = 82, id = "ftTank" + (++clipN), mid = (x0 + x1) / 2;
    let s = shadow(mid, (x1 - x0) / 2 + 6);
    s += `<defs><clipPath id="${id}"><rect x="${x0}" y="${T}" width="${x1 - x0}" height="${B - T}"/></clipPath></defs>`;
    s += `<rect x="${x0}" y="${T}" width="${x1 - x0}" height="${B - T}" fill="#dcf0f2"/>`;
    s += `<g clip-path="url(#${id})">` +
      `<rect x="${x0}" y="${T + 6}" width="${x1 - x0}" height="60" fill="#4fb8cc"/>` +
      `<path d="M${x1 - 22} ${T + 6} L${x1} ${T + 6} V${B} H${x1 - 10} Z" fill="#3a9fb5"/>` +
      `<path d="M${x0 + 18} ${T + 9} H${x1 - 30} L${x1 - 42} ${B} H${x0 + 30} Z" fill="#6cc8d6"/>` +       // the lamp's pool of light
      `<path d="M${x0} ${T + 6} H${x1} V${T + 9.6} H${x0} Z" fill="#82d4df"/>` +
      `<path d="M${x0} ${B - 8} Q${mid} ${B - 13} ${x1} ${B - 7} V${B} H${x0} Z" fill="#f2d39c"/><path d="M${x0} ${B - 3.4} Q${mid} ${B - 7} ${x1} ${B - 3}" stroke="#d9b47a" stroke-width="1.4" fill="none"/>` +
      pebbles(x0 + 4, x1 - 4, B - 8.6) +
      weed(x0 + 10, B - 6, 38, 2, "#4f9a5e", 6) + weed(x0 + 17, B - 6, 26, -3, "#6db86f", 5) + weed(x1 - 30, B - 7, 30, 3, "#6db86f", 7) +
      potCave(mid - 12, B - 10, true) +
      airStone(x1 - 12, B - 5) + airBubbles(x1 - 12, B - 8, T + 8) +
      tube(`M${x1 - 12} ${B - 8} V${T + 2}`, true) +
      `</g>`;
    s += `<path d="M${x0} ${T + 6} H${x1}" stroke="#1f7d8c" stroke-width="1.5"/>`;
    s += fishG(x0 + 36, T + 10, 0.78, "#b08ae6", false) + fishG(x0 + 84, T + 14, 0.62, "#ff8a70", true);
    s += `<path d="M${x0 + 6} ${T + 18} L${x0 + 16} ${T + 9} M${x0 + 6} ${T + 26} L${x0 + 11} ${T + 21.6}" stroke="#f2fbfb" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`;
    s += `<rect x="${x0}" y="${T}" width="${x1 - x0}" height="${B - T}" fill="none" stroke="${O}" stroke-width="2.4"/>`;
    s += `<path d="M${x0 + 2} ${T + 2} V${B - 2} M${x1 - 2} ${T + 2} V${B - 2}" stroke="#b9dfe3" stroke-width="1.2"/>`;   // the glass edges, seen end-on
    // walnut base rim
    s += `<rect x="${x0 - 4}" y="${B}" width="${x1 - x0 + 8}" height="8" rx="1.6" fill="#74482d" stroke="${O}" stroke-width="2"/><path d="M${x0 - 1} ${B + 2.6} H${x1 + 1}" stroke="#9e6c48" stroke-width="1.4"/>`;
    // the hood: walnut, a cream strip light under its lip, and a hatch propped open on the left
    s += `<rect x="${x0 - 4}" y="${T - 9}" width="${x1 - x0 + 8}" height="10" rx="2" fill="#8a5a3a" stroke="${O}" stroke-width="2"/>`;
    s += `<path d="M${x0 + 26} ${T - 6.4} H${x1 - 3} " stroke="#9e6c48" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<rect x="${x0 + 4}" y="${T + 1}" width="${x1 - x0 - 8}" height="3" rx="1.4" fill="#ffe7a8" stroke="${O}" stroke-width="1"/>`;
    s += `<rect x="${x0 + 3}" y="${T - 9}" width="19" height="4.4" rx="1" fill="#3a2a26"/>`;
    s += `<path d="M${x0 + 2} ${T - 9} L${x0 - 1} ${T - 22} L${x0 + 20} ${T - 24} L${x0 + 23} ${T - 9}" fill="#9e6c48" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<circle cx="${x0 + 12}" cy="${T - 17}" r="1.6" fill="#c9a050" stroke="${O}" stroke-width=".9"/>`;   // the hatch and its knob
    s += `<path d="M${x0 + 3} ${T - 9} H${x0 + 22}" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`;
    // a hole in the back of the hood for the air line, the line coming in from the pump
    s += tube(`M${x1 - 12} ${T + 2} V${T - 12} C${x1 - 12} ${T - 20} ${x1 - 6} ${T - 24} ${x1 + 2} ${T - 24} ${lineFrom}`, false);
    return s;
  };

  // the fishing net, leaning
  const net = (x, y) => `<g transform="rotate(14 ${x} ${y})"><rect x="${x - 2}" y="${y - 58}" width="4.4" height="58" rx="2" fill="#c48d58" stroke="${O}" stroke-width="1.6"/>` +
    `<path d="M${x - .2} ${y - 52} V${y - 4}" stroke="#d8a874" stroke-width="1.1" stroke-linecap="round"/><rect x="${x - 2.6}" y="${y - 22}" width="5.6" height="5" rx="1" fill="#4a968c" stroke="${O}" stroke-width="1.2"/>` +
    `<path d="M${x - 12} ${y - 76} Q${x} ${y - 46} ${x + 12} ${y - 76} Z" fill="#e4eff0" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path d="M${x - 8} ${y - 70} L${x + 6} ${y - 62} M${x + 8} ${y - 70} L${x - 6} ${y - 62} M${x - 10} ${y - 74} L${x + 10} ${y - 74}" stroke="#8fb4ba" stroke-width="1.1" stroke-linecap="round"/>` +
    `<path d="M${x - 13} ${y - 76} H${x + 13}" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M${x - 12} ${y - 76} H${x + 12}" stroke="#c9a050" stroke-width="1.6" stroke-linecap="round"/></g>`;

  const lib = (name, o) => (window.HOUSE_PROPS ? window.HOUSE_PROPS.svg(name, o) : "");
  const p = pump(296, true);
  const [nx, ny] = p.nozzle;
  const props = lib("sword-fern", { x: 30, y: 90.5, size: 64, variant: 0 }) + net(68, 88) + tin(98) +
    tank(136, 268, `M270 6 C310 4 ${nx} 22 ${nx} ${ny}`) + p.s + valve(322, 17.4, 24);
  const propsSvg = `<svg class="ps-props" viewBox="0 0 400 92" preserveAspectRatio="xMidYMax meet">${props}</svg>`;
  const shelf = `<svg class="ps-shelf2" viewBox="0 0 1600 20" preserveAspectRatio="none">
    <rect x="-10" y="1.5" width="1620" height="6.5" fill="#b07c55" stroke="${O}" stroke-width="2.5"/><rect x="-10" y="8" width="1620" height="14" fill="#74482d" stroke="${O}" stroke-width="2.5"/>
    <path d="M60 14 h90 M420 13 h70 M780 15 h110 M1160 13 h80 M1400 14 h90" stroke="#8a5a3a" stroke-width="2" stroke-linecap="round"/></svg>`;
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
  sea.innerHTML = wall + `<div class="ps-low">${wains}</div><div class="ps-rail"></div>` + hiL + hiR + `<div class="ps-floor"></div>` + shelf + propsSvg;
  document.body.prepend(sea);

  // the "lighter squeeze" (2026-12-31): where the strip under the buttons has no room (the iPhone app, a small phone),
  // the fern stands on a little walnut ledge left of the Water/Air switch and the flake tin on one to its right, in the
  // gaps the switch leaves above Undo and Sound. Each is its own picture, cut from the same drawing (ground at 90.5).
  const SIDE = [
    { svg: lib("sword-fern", { x: 30, y: 90.5, size: 64, variant: 0 }), x0: 4, y0: 25.6, x1: 58.5 },
    { svg: tin(98), x0: 73.4, y0: 28.4, x1: 139 },
  ];
  const ledge = (lw) => `<rect x="1" y="1" width="${n(lw - 2)}" height="6" rx="2" fill="#b07c55" stroke="${O}" stroke-width="2"/>` +
    `<path d="M5 3.4 H${n(lw - 5)}" stroke="#c9976b" stroke-width="1.2" stroke-linecap="round"/><rect x="2" y="7" width="${n(lw - 4)}" height="2.4" fill="#000" opacity=".12"/>`;
  const sideEls = SIDE.map((p) => {
    const g = document.createElement("div"); g.className = "ps-side"; g.style.display = "none";
    g.innerHTML = `<svg class="ps-ledge"></svg><svg class="ps-sprop" viewBox="${p.x0} ${p.y0} ${n(p.x1 - p.x0)} ${n(93 - p.y0)}">${p.svg}</svg>`;
    sea.appendChild(g); return g;
  });
  const hideSide = () => sideEls.forEach((g) => { g.style.display = "none"; });
  const placeSide = (t) => {
    const mode = t.querySelector(".mode"), un = document.getElementById("undoBtn"), so = document.getElementById("soundBtn");
    if (!mode || !un || !so) return hideSide();
    const m = mode.getBoundingClientRect(), u = un.getBoundingClientRect(), s = so.getBoundingClientRect();
    if (u.top < m.bottom) return hideSide();                  // the switch shares a row with the buttons: no gaps
    const ledgeTop = u.top - 5 - 6, ph = Math.min(51, ledgeTop - (m.top - 4));
    const areas = [[u.left + 2, m.left - 8], [m.right + 8, s.right - 2]];
    if (ph < 34 || areas.some(([a, b]) => b - a < 40)) return hideSide();
    SIDE.forEach((p, i) => {
      const g = sideEls[i], [a0, a1] = areas[i], cx = (a0 + a1) / 2, bw = p.x1 - p.x0;
      let k = ph / (90.5 - p.y0); if (bw * k > a1 - a0 - 14) k = (a1 - a0 - 14) / bw;
      const w = bw * k, h = (93 - p.y0) * k, lw = Math.min(a1 - a0, w + 22);
      const [L, S] = g.children;
      L.setAttribute("viewBox", `0 0 ${n(lw)} 10`);
      L.innerHTML = ledge(lw);
      Object.assign(L.style, { left: n(cx - lw / 2) + "px", top: n(ledgeTop) + "px", width: n(lw) + "px", height: "10px" });
      Object.assign(S.style, { left: n(cx - w / 2) + "px", top: n(ledgeTop + 2 - (90.5 - p.y0) * k) + "px", width: n(w) + "px", height: n(h) + "px" });
      g.style.display = "";
    });
  };

  // fit the low shelf's props into the free strip under the buttons; none on a phone too short to have one
  // (the shelf and its props stand on the home bar's safe area, never under it: --sb, css/style.css)
  const P = sea.querySelector(".ps-props"), F = sea.querySelector(".ps-floor");
  const place = () => {
    const t = document.querySelector(".tools");
    if (!t || !t.getClientRects().length) return;          // (during a win the tools hide: keep the last fit)
    const sb = F.getBoundingClientRect().height || 0;
    const band = innerHeight - t.getBoundingClientRect().bottom - 4 - 15 - sb;
    let h = Math.min(130, band), w = h * 400 / 92;
    if (w > innerWidth - 8) { w = innerWidth - 8; h = w * 92 / 400; }
    if (h < 50) { P.style.display = "none"; placeSide(t); return; }
    hideSide();
    P.style.display = ""; P.style.height = h + "px"; P.style.width = w + "px";
  };
  addEventListener("resize", place); addEventListener("load", place); addEventListener("scroll", place, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(place).observe(document.documentElement);
  setTimeout(place, 0);
})();
