/* Cozy Arcade town: the drawings (Jaime approved building the town for real, 2026-12-23).
 * The building and scenery art is ported from the approved town mock-up (round 5, the hub notes' arcade-world-src
 * art.js to art5.js, in that order: later drawings replace earlier ones of the same name). Flat fills, one 2px
 * warm-brown outline. The building registry, signs and map composition at the end are the arcade's own.
 * Shared with the Dress-Up Closet (its Town tab loads this file from the arcade), so keep it free of page logic.
 * Exposes window.TOWN_ART. */
(function () {
  "use strict";
// Town art for the "Arcade is a little world" mock. Flat fills, one warm-brown outline, no gradients.
const INK = "#7a4e32", SOFT = "#9a6e50", CREAM = "#fffdf8", WALL = "#fff1dc", CORAL = "#f08a7a", TEAL = "#7cc9c0",
  MINT = "#bfe7e4", YEL = "#ffe08a", WOOD = "#c99560", WOODL = "#f9dfb0", GRASS = "#c5e6a6", GRASS2 = "#a9d98c",
  SEA = "#a8dcf0", SEA2 = "#8fcfe8", STONE = "#efe6d8", PINK = "#ffb8c8", BLUE = "#9cc7ea";
// the clock tower's belfry: a deep brown arch under the roof, so the yellow bell inside it shows (town chime, 2026-12-27)
const B_BELFRY = "#9a6e50";
const S = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const S15 = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
const g = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
// a boat afloat: placed at (x, y), then a slow drift to and fro and a gentle bob (town.css .mv-ferry / .mv-bob)
const afloat = (x, y, k, inner, delay = 0) => `<g transform="translate(${x} ${y})"><g class="mv-ferry"${delay ? ` style="animation-delay:${delay}s"` : ""}><g class="mv-bob"${delay ? ` style="animation-delay:${delay / 3}s"` : ""}>${g(0, 0, k, inner)}</g></g></g>`;
// the town's seasons (js/town-season.js, 2026-12-27): while draw() runs, o.season can swap the scenery trees for the
// season's own (tree) and mark each building's group (data-b) so the season layer can find it; null otherwise
let SEASON_HOOK = null;

function star(x, y, r, fill = YEL) {
  const k = r * 0.38;
  return `<path d="M${x},${y - r} Q${x + k * .5},${y - k * .5} ${x + r},${y} Q${x + k * .5},${y + k * .5} ${x},${y + r} Q${x - k * .5},${y + k * .5} ${x - r},${y} Q${x - k * .5},${y - k * .5} ${x},${y - r}Z" fill="${fill}" ${S15}/>`;
}
function heart(x, y, s, fill = "#ff7f9c", sw = 1.5) {
  return `<path transform="translate(${x} ${y}) scale(${s})" d="M0,4 C-7,-1 -5,-7 0,-3 C5,-7 7,-1 0,4Z" fill="${fill}" stroke="${INK}" stroke-width="${sw / s}" stroke-linejoin="round"/>`;
}
function flag(x, y, fill = YEL, h = 12) {
  return `<path d="M${x},${y} V${y - h}" ${S}/><path d="M${x},${y - h} L${x + 9},${y - h + 3} L${x},${y - h + 6.5}Z" fill="${fill}" ${S15}/>`;
}
function tree(x, y, s = 1, fill = "#8fcf8a") {
  return g(x, y, s, `<rect x="-2.5" y="-9" width="5" height="9" fill="${WOOD}" ${S15}/><circle cx="0" cy="-17" r="10.5" fill="${fill}" ${S}/><path d="M-4,-19 q2,-3 5,-3" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>`);
}
function pine(x, y, s = 1) {
  return g(x, y, s, `<rect x="-2" y="-6" width="4" height="6" fill="${WOOD}" ${S15}/><path d="M0,-30 L10,-6 H-10Z" fill="#7fc79a" ${S}/>`);
}
function bush(x, y, s = 1, fill = "#9ad58f") {
  return g(x, y, s, `<path d="M-10,0 Q-10,-10 0,-10 Q10,-10 10,0Z" fill="${fill}" ${S15}/>`);
}
function flowers(x, y, c = "#fffdf8") {
  return `<circle cx="${x}" cy="${y}" r="2" fill="${c}" stroke="${INK}" stroke-width="1"/><circle cx="${x + 7}" cy="${y + 3}" r="2" fill="${YEL}" stroke="${INK}" stroke-width="1"/><circle cx="${x - 5}" cy="${y + 5}" r="2" fill="${PINK}" stroke="${INK}" stroke-width="1"/>`;
}
function cloud(x, y, s = 1) { // one soft lozenge with a flat bottom, not stacked circles
  return g(x, y, s, `<path d="M-22,6 Q-28,6 -27,0 Q-26,-6 -17,-5 Q-12,-14 0,-11 Q10,-16 16,-6 Q27,-7 27,1 Q27,6 21,6Z" fill="${CREAM}" ${S15}/>`);
}

function castle() {
  const cren = (x, y, w) => { let o = ""; const n = Math.round(w / 7.4); const cw = w / (n * 2 - 1); for (let i = 0; i < n; i++) o += `<rect x="${x + i * cw * 2}" y="${y - 6}" width="${cw}" height="7" fill="${STONE}" ${S15}/>`; return o; };
  return `
  <ellipse cx="0" cy="5" rx="64" ry="16" fill="${SEA}" ${S}/>
  <path d="M-40,12 q4,-3 8,0 M30,13 q4,-3 8,0 M-52,4 q3,-2 6,0" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>
  <ellipse cx="0" cy="0" rx="50" ry="9" fill="${GRASS2}" ${S}/>
  <rect x="-10" y="-76" width="20" height="34" fill="${STONE}" ${S}/>${cren(-12, -76, 24)}
  ${flag(0, -82, CORAL, 14)}
  <rect x="-3" y="-66" width="6" height="10" rx="3" fill="${SOFT}" ${S15}/>
  <rect x="-24" y="-46" width="48" height="46" fill="${STONE}" ${S}/>${cren(-26, -46, 52)}
  <rect x="-46" y="-54" width="20" height="54" fill="#e6dccb" ${S}/>
  <path d="M-50,-54 L-36,-80 L-22,-54Z" fill="${TEAL}" ${S}/>${flag(-36, -80, YEL, 10)}
  <rect x="26" y="-54" width="20" height="54" fill="#e6dccb" ${S}/>
  <path d="M22,-54 L36,-80 L50,-54Z" fill="${TEAL}" ${S}/>${flag(36, -80, YEL, 10)}
  <rect x="-39" y="-42" width="6" height="10" rx="3" fill="${SOFT}" ${S15}/><rect x="33" y="-42" width="6" height="10" rx="3" fill="${SOFT}" ${S15}/>
  <path d="M-16,-30 h8 M10,-36 h8 M-18,-12 h7 M12,-14 h7" stroke="#d2c6b2" stroke-width="2" stroke-linecap="round"/>
  <path d="M-10,0 V-17 A10,10 0 0 1 10,-17 V0Z" fill="#8a5c40" ${S}/>
  <path d="M-10,0 H10 L13,17 H-13Z" fill="${WOOD}" ${S}/>
  <path d="M-10.800,5.5 H10.8 M-11.800,11 H11.8" stroke="${INK}" stroke-width="1.3"/>
  <path d="M-10,-14 L-13,15 M10,-14 L13,15" fill="none" stroke="${INK}" stroke-width="1.2" stroke-dasharray="2 2"/>`;
}
function windmill() {
  const blade = (a) => `<g transform="rotate(${a})"><path d="M0,0 V-38" ${S}/><rect x="1" y="-38" width="11" height="25" fill="${CREAM}" ${S15}/><path d="M1,-30 h11 M1,-22 h11 M6.5,-38 v25" stroke="${INK}" stroke-width="1"/></g>`;
  return `
  <path d="M-17,0 L-11,-50 H11 L17,0Z" fill="${WALL}" ${S}/>
  <path d="M-13,-50 Q0,-74 13,-50Z" fill="${CORAL}" ${S}/>
  <path d="M-6,0 V-12 A6,6 0 0 1 6,-12 V0Z" fill="${WOOD}" ${S}/>
  <circle cx="0" cy="-30" r="4.500" fill="${SEA}" ${S15}/>
  <g transform="translate(0 -54) rotate(24)">${blade(0)}${blade(90)}${blade(180)}${blade(270)}<circle r="4.500" fill="${YEL}" ${S}/></g>
  <g transform="translate(26 0)"><path d="M0,0 q-1,-8 -4,-10 M0,0 q1,-9 4,-11 M0,0 v-12" fill="none" stroke="#5aa86a" stroke-width="2" stroke-linecap="round"/><path d="M-3,0 h6 l-3,7Z" fill="#f6a05c" ${S15}/></g>
  <g transform="translate(38 3)"><path d="M0,0 q-1,-8 -4,-10 M0,0 q1,-9 4,-11 M0,0 v-12" fill="none" stroke="#5aa86a" stroke-width="2" stroke-linecap="round"/><path d="M-3,0 h6 l-3,7Z" fill="#f6a05c" ${S15}/></g>
  <g transform="translate(-30 2)"><circle cx="0" cy="-5" r="5" fill="${CREAM}" ${S15}/><circle cx="0" cy="-5" r="1.8" fill="${YEL}"/><path d="M0,0 v6" ${S15}/></g>`;
}
function observatory() {
  return `
  <rect x="-23" y="-26" width="46" height="26" fill="${WALL}" ${S}/>
  <path d="M-25,-26 A25,25 0 0 1 25,-26Z" fill="${MINT}" ${S}/>
  <path d="M-3,-50 Q2,-40 4,-26 H12 Q11,-42 5,-50Z" fill="#5f6f9e" ${S15}/>
  <g transform="translate(9 -40) rotate(-38)"><rect x="-4" y="-5" width="30" height="10" rx="2" fill="${YEL}" ${S}/><rect x="22" y="-7" width="7" height="14" rx="2" fill="${CORAL}" ${S}/></g>
  <rect x="-27" y="-28" width="54" height="5" rx="2.5" fill="${TEAL}" ${S15}/>
  <path d="M-6,0 V-12 A6,6 0 0 1 6,-12 V0Z" fill="${WOOD}" ${S}/>
  <circle cx="-14" cy="-13" r="3.500" fill="${SEA}" ${S15}/><circle cx="14" cy="-13" r="3.500" fill="${SEA}" ${S15}/>
  ${star(-30, -52, 6)}${star(-14, -66, 4, CREAM)}${star(38, -22, 4.5, CREAM)}`;
}
function booknook() {
  const books = (x, y, cols) => cols.map((c, i) => `<rect x="${x + i * 4.6}" y="${y - (i % 3 === 1 ? 9 : 10.500)}" width="4.600" height="${i % 3 === 1 ? 9 : 10.500}" fill="${c}" stroke="${INK}" stroke-width="1"/>`).join("");
  return `
  <rect x="-36" y="-42" width="72" height="42" fill="${WOODL}" ${S}/>
  <path d="M-42,-42 L-31,-64 H31 L42,-42Z" fill="${TEAL}" ${S}/>
  <rect x="-30" y="-35" width="34" height="27" rx="2" fill="${CREAM}" ${S}/>
  ${books(-27, -22.500, [CORAL, YEL, "#8fcf8a", BLUE, CORAL, PINK])}<path d="M-30,-22 h34" stroke="${INK}" stroke-width="1.5"/>
  ${books(-27, -9.500, [BLUE, "#8fcf8a", YEL, CORAL, TEAL, YEL])}
  <path d="M12,0 V-26 H28 V0Z" fill="${WOOD}" ${S}/><circle cx="24" cy="-12" r="1.500" fill="${INK}"/>
  <g transform="translate(0 -66)"><rect x="-15" y="-13" width="30" height="16" rx="3" fill="${CREAM}" ${S}/>
    <path d="M0,-8 Q-5,-11 -10,-9 V-1 Q-5,-3 0,0 Q5,-3 10,-1 V-9 Q5,-11 0,-8Z" fill="${YEL}" ${S15}/><path d="M0,-8 V0" stroke="${INK}" stroke-width="1.2"/></g>
  <g transform="translate(34 -4)"><path d="M-6,-6 h11 q0,7 -5.500,7 q-5.500,0 -5.500,-7Z" fill="${CREAM}" ${S15}/><path d="M5,-5 q4,0 3,3 q-1,2 -4,1.500" fill="none" ${S15}/><path d="M-2,-9 q-2,-3 0,-5 M2,-9 q-2,-3 0,-5" fill="none" stroke="${SOFT}" stroke-width="1.2" stroke-linecap="round"/></g>`;
}
function bakery() {
  let sc = ""; for (let i = 0; i < 6; i++) sc += `<path d="M${-36 + i * 12},-27 a6,6 0 0 0 12,0Z" fill="${i % 2 ? CREAM : YEL}" ${S15}/>`;
  return `
  <rect x="18" y="-70" width="10" height="16" fill="${CORAL}" ${S}/>
  <path d="M23,-74 q-5,-4 -1,-8 q-2,-6 5,-6 q7,0 5,6 q5,3 0,8Z" fill="${CREAM}" ${S15}/>
  <rect x="-34" y="-40" width="68" height="40" fill="${WALL}" ${S}/>
  <path d="M-40,-40 L-30,-60 H30 L40,-40Z" fill="#e8a06a" ${S}/>
  <path d="M-36,-40 H36 V-27 H-36Z" fill="${YEL}" ${S}/>${sc}
  <rect x="-28" y="-20" width="30" height="15" rx="2" fill="${SEA}" ${S}/>
  <path d="M-24,-5 v-5 q0,-5 5,-5 q5,0 5,5 v5Z" fill="#e8ad74" ${S15}/>
  <g transform="translate(-6 -5)"><path d="M-4,0 l-1,-5 h10 l-1,5Z" fill="${PINK}" ${S15}/><path d="M-5.500,-5 q0,-6 5.500,-6 q5.500,0 5.500,6Z" fill="${CREAM}" ${S15}/><circle cx="0" cy="-12" r="1.700" fill="${CORAL}" stroke="${INK}" stroke-width="1"/></g>
  <path d="M10,0 V-22 H26 V0Z" fill="${WOOD}" ${S}/><rect x="13" y="-19" width="10" height="8" rx="1" fill="${SEA}" ${S15}/>
  <g transform="translate(-6 -62)"><circle r="11" fill="${CREAM}" ${S}/><path d="M-5,6 l-1.500,-7 h13 l-1.500,7Z" fill="${PINK}" ${S15}/><path d="M-7,-1 q0,-8 7,-8 q7,0 7,8Z" fill="#b98a66" ${S15}/></g>`;
}
function clocktower() {
  return `
  <rect x="-22" y="-7" width="44" height="7" rx="2" fill="${STONE}" ${S}/>
  <rect x="-13" y="-72" width="26" height="65" fill="${WALL}" ${S}/>
  <rect x="-16" y="-76" width="32" height="6" rx="2" fill="${TEAL}" ${S15}/>
  <path d="M-17,-76 L0,-104 L17,-76Z" fill="${CORAL}" ${S}/>
  <path d="M-6.5,-76 V-85.5 A6.5,6.5 0 0 1 6.5,-85.5 V-76Z" fill="${B_BELFRY}" ${S15}/>
  <g class="mv-bell" data-pivot="0 -89.5"><g><path d="M0,-89.5 V-87.5" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M-3.4,-80.5 Q-3.6,-87.6 0,-87.6 Q3.6,-87.6 3.4,-80.5 L5,-78.6 H-5Z" fill="${YEL}" ${S15}/><circle cx="0" cy="-77.6" r="1.3" fill="${WOOD}" stroke="${INK}" stroke-width="1"/></g></g>
  <circle cx="0" cy="-108" r="3.500" fill="${YEL}" ${S15}/>
  <circle cx="0" cy="-54" r="10.500" fill="${CREAM}" ${S}/>
  <path d="M0,-61.500 v1.500 M0,-48 v1.500 M-7.500,-54 h1.500 M6,-54 h1.500" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M0,-54 V-60 M0,-54 L4.500,-51" stroke="${INK}" stroke-width="1.800" stroke-linecap="round"/><circle cx="0" cy="-54" r="1.300" fill="${CORAL}"/>
  <path d="M-5,-30 a5,5 0 0 1 10,0 v6 h-10Z" fill="${YEL}" ${S15}/><path d="M0,-34 v10" stroke="${INK}" stroke-width="1"/>
  <path d="M-5,-7 V-15 A5,5 0 0 1 5,-15 V-7Z" fill="${WOOD}" ${S15}/>`;
}
function cottage() {
  return `
  <rect x="12" y="-62" width="9" height="16" fill="${CORAL}" ${S}/>
  <rect x="-28" y="-32" width="56" height="32" fill="${WALL}" ${S}/>
  <path d="M-36,-30 Q-30,-66 0,-68 Q30,-66 36,-30Z" fill="#ffd98a" ${S}/>
  <path d="M-22,-38 q3,3 6,0 M-4,-52 q3,3 6,0 M14,-40 q3,3 6,0 M-12,-45 q3,3 6,0" fill="none" stroke="#d9a94e" stroke-width="1.500" stroke-linecap="round"/>
  <path d="M-8,0 V-13 A8,8 0 0 1 8,-13 V0Z" fill="${TEAL}" ${S}/><circle cx="4" cy="-9" r="1.400" fill="${INK}"/>
  <rect x="-23" y="-23" width="11" height="11" rx="2" fill="${SEA}" ${S15}/><path d="M-17.500,-23 v11 M-23,-17.500 h11" stroke="${INK}" stroke-width="1"/>
  ${heart(18, -18, 1.1)}
  <g transform="translate(38 0)"><path d="M0,0 V-30 M26,0 V-30" ${S}/><path d="M0,-28 Q13,-22 26,-28" fill="none" ${S15}/>
    <path d="M5,-25.500 v9 h6 v-3 h-2.500 v-5.500Z" fill="${PINK}" ${S15}/><path d="M15,-24.500 v9 h6 v-3 h-2.500 v-6Z" fill="${MINT}" ${S15}/></g>
  <g transform="translate(-36 -1)"><circle cx="0" cy="-7" r="7" fill="${CORAL}" ${S15}/><path d="M-5,-9 q5,-4 10,1 M-6,-5 q6,-3 11,2" fill="none" stroke="${INK}" stroke-width="1"/></g>`;
}
function fair() {
  let sc = ""; for (let i = 0; i < 6; i++) sc += `<path d="M${-36 + i * 12},-36 a6,6 0 0 0 12,0Z" fill="${i % 2 ? MINT : CREAM}" ${S15}/>`;
  const horse = (x, y, c) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="7" ry="4.500" fill="${c}" ${S15}/><path d="M4,-2 q2,-8 7,-7 q3,1 1,4 l-4,3Z" fill="${c}" ${S15}/><path d="M-4,4 v4 M4,4 v4" ${S15}/></g>`;
  return `
  <g transform="translate(-50 0)"><path d="M-17,0 L-13,-22 L0,-38 L13,-22 L17,0Z" fill="${CORAL}" ${S}/><path d="M-13,-22 Q0,-17 13,-22" fill="none" ${S15}/><path d="M0,0 L-5,-16 h10Z" fill="${CREAM}" ${S15}/>${flag(0, -38, YEL, 10)}</g>
  <rect x="-33" y="-6" width="66" height="6" rx="2" fill="${CORAL}" ${S}/>
  <path d="M-24,-6 V-36 M0,-6 V-36 M24,-6 V-36" stroke="${INK}" stroke-width="2"/>
  ${horse(-13, -17, CREAM)}${horse(13, -21, PINK)}
  <path d="M-36,-36 L0,-64 L36,-36Z" fill="${YEL}" ${S}/>
  <path d="M-36,-36 H36" ${S}/>${sc}
  ${flag(0, -64, CORAL, 11)}
  <g transform="translate(48 0)"><path d="M-2,0 Q-6,-20 -6,-34 M2,0 Q7,-16 6,-26" fill="none" stroke="${INK}" stroke-width="1.2"/><ellipse cx="-6" cy="-42" rx="7" ry="8.500" fill="${TEAL}" ${S15}/><ellipse cx="7" cy="-33" rx="6.500" ry="8" fill="${CORAL}" ${S15}/></g>`;
}
function station() {
  return `
  <rect x="-40" y="-5" width="80" height="5" rx="2" fill="${STONE}" ${S}/>
  <rect x="-30" y="-34" width="60" height="29" fill="${WALL}" ${S}/>
  <path d="M-38,-32 L-30,-48 H30 L38,-32Z" fill="${BLUE}" ${S}/>
  <path d="M-12,-48 V-58 H12 V-48" fill="${CREAM}" ${S}/><path d="M-14,-58 L0,-68 L14,-58Z" fill="${CORAL}" ${S}/>
  <circle cx="0" cy="-52" r="3.500" fill="${YEL}" ${S15}/>
  <path d="M-7,-5 V-20 A7,7 0 0 1 7,-20 V-5Z" fill="${WOOD}" ${S}/>
  <rect x="-25" y="-26" width="11" height="12" rx="2" fill="${SEA}" ${S15}/><rect x="14" y="-26" width="11" height="12" rx="2" fill="${SEA}" ${S15}/>
  <g transform="translate(-34 -5)"><path d="M0,0 V-18" ${S}/><rect x="-7" y="-27" width="14" height="10" rx="2" fill="${YEL}" ${S15}/><path d="M-3.500,-22 h7" stroke="${INK}" stroke-width="1.500" stroke-linecap="round"/></g>`;
}
function train() { // engine faces right; origin at the rail under the engine's back wheel
  const wheel = (x, r = 4.5) => `<circle cx="${x}" cy="${-r}" r="${r}" fill="${CREAM}" ${S15}/><circle cx="${x}" cy="${-r}" r="1.200" fill="${INK}"/>`;
  const wagon = (x, c, load) => `<g transform="translate(${x} 0)"><rect x="-13" y="-17" width="26" height="12" rx="2" fill="${c}" ${S}/>${load}${wheel(-7, 4)}${wheel(7, 4)}<path d="M13,-8 h5" ${S15}/></g>`;
  return `
  ${wagon(-66, YEL, `<path d="M-9,-17 q2,-7 6,-3 q3,-6 7,0 q4,-3 5,3Z" fill="${PINK}" ${S15}/>`)}
  ${wagon(-33, MINT, `<rect x="-8" y="-24" width="8" height="7" fill="${WOODL}" ${S15}/><rect x="1" y="-22" width="7" height="5" fill="${CORAL}" ${S15}/>`)}
  <rect x="-14" y="-30" width="16" height="25" rx="2" fill="${CORAL}" ${S}/><rect x="-10" y="-26" width="8" height="8" rx="1.500" fill="${SEA}" ${S15}/>
  <rect x="-17" y="-33" width="22" height="4" rx="2" fill="${INK}"/>
  <rect x="2" y="-21" width="22" height="16" rx="3" fill="${TEAL}" ${S}/>
  <rect x="13" y="-30" width="6" height="9" fill="${INK}"/><rect x="11" y="-33" width="10" height="4" rx="1.500" fill="${INK}"/>
  <g transform="translate(16 -37)"><g class="mv-puff"><path d="M0,0 q-5,-3 -2,-7 q-1,-5 5,-5 q6,0 5,5 q4,3 0,7Z" fill="${CREAM}" ${S15}/></g></g>
  <g transform="translate(20 -50) scale(.62)"><g class="mv-puff" style="animation-delay:-3s"><path d="M0,0 q-5,-3 -2,-7 q-1,-5 5,-5 q6,0 5,5 q4,3 0,7Z" fill="${CREAM}" ${S15}/></g></g>
  <circle cx="8" cy="-25" r="3" fill="${YEL}" ${S15}/>
  <path d="M24,-5 l5,0 l-5,-6Z" fill="${YEL}" ${S15}/>
  ${wheel(-7, 5)}${wheel(8)}${wheel(18)}`;
}
function lighthouse() {
  return `
  <path d="M-20,2 Q-18,-9 -6,-8 Q2,-14 12,-8 Q22,-8 22,2Z" fill="#d9cdbb" ${S}/>
  <path d="M-10,-7 L-7,-48 H7 L10,-7Z" fill="${CREAM}" ${S}/>
  <path d="M-8.800,-24 L-7.900,-36 H7.900 L8.800,-24Z" fill="${CORAL}" ${S15}/>
  <rect x="-10" y="-52" width="20" height="5" rx="2" fill="${TEAL}" ${S15}/>
  <rect x="-6" y="-62" width="12" height="10" fill="${YEL}" ${S}/><path d="M0,-62 v10" stroke="${INK}" stroke-width="1"/>
  <path d="M-9,-62 L0,-72 L9,-62Z" fill="${CORAL}" ${S}/>
  <path d="M-3,-7 V-14 A3,3 0 0 1 3,-14 V-7Z" fill="${WOOD}" ${S15}/>`;
}
function boat(sail = CREAM) {
  return `
  <path d="M0,-8 V-44" ${S}/>
  <path d="M2,-42 L22,-12 H2Z" fill="${sail}" ${S}/><path d="M-2,-36 L-16,-12 H-2Z" fill="${YEL}" ${S}/>
  <path d="M0,-44 l8,-3 l-8,-3Z" fill="${CORAL}" ${S15}/>
  <path d="M-24,-8 H26 L19,4 H-17Z" fill="${CORAL}" ${S}/><path d="M-21,-3 H23" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>
  <path d="M-30,6 q5,-4 10,0 q5,4 10,0 M12,7 q5,-4 10,0 q5,4 10,0" fill="none" stroke="${CREAM}" stroke-width="1.800" stroke-linecap="round"/>`;
}
function island(noHut) {
  const leaf = (a) => `<path transform="rotate(${a})" d="M0,0 Q10,-10 22,-2 Q10,-2 0,0Z" fill="#7fc79a" ${S15}/>`;
  return `
  <ellipse cx="0" cy="0" rx="34" ry="9" fill="#f6e3b4" ${S}/>
  <path d="M-10,-2 Q-14,-18 -8,-32" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-10,-2 Q-14,-18 -8,-32" fill="none" stroke="${WOOD}" stroke-width="3" stroke-linecap="round"/>
  <g transform="translate(-8 -33)">${leaf(-10)}${leaf(-55)}${leaf(-125)}${leaf(-170)}${leaf(40)}</g>
  ${noHut ? "" : `<g transform="translate(12 -2)"><rect x="-8" y="-12" width="16" height="12" fill="${WOODL}" ${S15}/><path d="M-12,-11 L0,-24 L12,-11Z" fill="#d9a94e" ${S15}/><rect x="-2.500" y="-7" width="5" height="7" fill="${INK}"/></g>`}`;
}
function harbourIcon() { // standalone harbour for small uses
  return `<ellipse cx="0" cy="0" rx="50" ry="11" fill="${SEA}" ${S}/>${g(-24, -2, .95, lighthouse())}${g(20, -4, .8, boat())}`;
}
function blimp() {
  return `
  <path d="M-30,-2 L-40,-12 V10Z" fill="${CORAL}" ${S}/>
  <ellipse cx="0" cy="0" rx="32" ry="14" fill="${MINT}" ${S}/>
  <path d="M-30,0 Q0,7 30,0" fill="none" stroke="${TEAL}" stroke-width="3"/>
  ${star(2, -5, 5, YEL)}
  <path d="M-8,13 v4 M8,13 v4" ${S15}/><rect x="-11" y="16" width="22" height="8" rx="3" fill="${YEL}" ${S}/>
  <circle cx="-5" cy="20" r="1.500" fill="${INK}"/><circle cx="0" cy="20" r="1.500" fill="${INK}"/><circle cx="5" cy="20" r="1.500" fill="${INK}"/>`;
}
function fountain() {
  return `<ellipse cx="0" cy="0" rx="13" ry="5" fill="${SEA}" ${S15}/><path d="M0,-1 V-9" ${S15}/><path d="M0,-9 q-6,-3 -7,4 M0,-9 q6,-3 7,4" fill="none" stroke="${CREAM}" stroke-width="1.800" stroke-linecap="round"/>`;
}

const ART = { castle, windmill, observatory, booknook, bakery, clock: clocktower, cottage, fair, station, harbour: harbourIcon };
// icon(place, px): a standalone svg of one building, for sheets, jump strips and section headers
function icon(id, px, extra = "") {
  const box = { castle: [-68, -98, 136, 124], windmill: [-48, -100, 96, 110], observatory: [-46, -78, 96, 84], booknook: [-46, -84, 96, 90],
    bakery: [-44, -92, 88, 98], clock: [-30, -116, 60, 120], cottage: [-46, -74, 116, 80], fair: [-70, -80, 132, 86], station: [-46, -74, 92, 80], harbour: [-54, -74, 108, 90] }[id];
  return `<svg viewBox="${box.join(" ")}" width="${px}" height="${px * box[3] / box[2]}" style="display:block;${extra}">${ART[id]()}</svg>`;
}

// Round 2: fixed art and alternate building styles. Loaded after art.js.
const puff = (x, y, s = 1) => g(x, y, s, `<path d="M0,0 q-5,-4 -1,-8 q-2,-6 5,-6 q7,0 5,6 q5,3 0,8Z" fill="${CREAM}" ${S15}/>`);
// mv(cls, x, y, inner): a part that moves in the town (town.css: mv-sway, mv-swing, mv-drip, mv-spin, mv-ferris), turning
// round its own point (x, y). The class does nothing outside the town map, so sheets and tiles stay still.
const mv = (cls, x, y, inner, delay) => `<g class="${cls}" style="transform-origin:${x}px ${y}px${delay ? `;animation-delay:${delay}` : ""}">${inner}</g>`;
const puffs = (x, y) => puff(x, y, 1) + puff(x + 5, y - 17, .7);

function castleV(v = 0, noflag) {
  const c = [
    { stone: STONE, tower: "#e6dccb", roof: TEAL, flag: YEL, top: CORAL, brick: "#d2c6b2", isle: GRASS2 },
    { stone: "#f8e6b8", tower: "#f1d89c", roof: null, flag: CORAL, top: TEAL, brick: "#dcc07c", isle: "#f6e3b4" },
    { stone: "#fff6e6", tower: "#fdebd0", roof: CORAL, flag: MINT, top: YEL, brick: "#ecd6b6", isle: GRASS2 },
  ][v];
  const cren = (x, y, w, f) => { let o = ""; const n = Math.round(w / 7.4); const cw = w / (n * 2 - 1); for (let i = 0; i < n; i++) o += `<rect x="${x + i * cw * 2}" y="${y - 6}" width="${cw}" height="7" fill="${f}" ${S15}/>`; return o; };
  const towerTop = (x) => c.roof
    ? `<path d="M${x - 14},-54 L${x},${v === 2 ? -88 : -80} L${x + 14},-54Z" fill="${c.roof}" ${S}/>${flag(x, v === 2 ? -88 : -80, c.flag, 10)}`
    : `${cren(x - 12, -54, 24, c.tower)}${flag(x, -60, c.flag, 13)}`;
  return `
  <ellipse cx="0" cy="5" rx="64" ry="16" fill="${SEA}" ${S}/>
  <path d="M-40,12 q4,-3 8,0 M30,13 q4,-3 8,0 M-52,4 q3,-2 6,0" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>
  <ellipse cx="0" cy="0" rx="50" ry="9" fill="${c.isle}" ${S}/>
  <rect x="-10" y="-76" width="20" height="34" fill="${c.stone}" ${S}/>
  ${v === 2 ? `<path d="M-13,-76 L0,-98 L13,-76Z" fill="${c.roof}" ${S}/>${flag(0, -98, c.top, 10)}` : `${cren(-12, -76, 24, c.stone)}${noflag ? "" : flag(0, -82, c.top, 14)}`}
  <rect x="-3" y="-66" width="6" height="10" rx="3" fill="${SOFT}" ${S15}/>
  <rect x="-24" y="-46" width="48" height="46" fill="${c.stone}" ${S}/>${cren(-26, -46, 52, c.stone)}
  <rect x="-46" y="-54" width="20" height="54" fill="${c.tower}" ${S}/>${towerTop(-36)}
  <rect x="26" y="-54" width="20" height="54" fill="${c.tower}" ${S}/>${towerTop(36)}
  <rect x="-39" y="-42" width="6" height="10" rx="3" fill="${SOFT}" ${S15}/><rect x="33" y="-42" width="6" height="10" rx="3" fill="${SOFT}" ${S15}/>
  <path d="M-16,-30 h8 M10,-36 h8 M-18,-12 h7 M12,-14 h7" stroke="${c.brick}" stroke-width="2" stroke-linecap="round"/>
  ${v === 1 ? star(-15, -22, 5, CORAL) + `<path d="M11,-22 q5,-8 10,0 q-5,4 -10,0Z" fill="${CREAM}" ${S15}/><path d="M16,-26 v6 M13.5,-24 l1.5,4 M18.5,-24 l-1.5,4" fill="none" stroke="${INK}" stroke-width="1"/>` : ""}
  ${v === 2 ? heart(0, -34, 1.3) : ""}
  <path d="M-10,0 V-17 A10,10 0 0 1 10,-17 V0Z" fill="#8a5c40" ${S}/>
  <path d="M-10,0 H10 L13,17 H-13Z" fill="${WOOD}" ${S}/>
  <path d="M-10.8,5.5 H10.8 M-11.8,11 H11.8" stroke="${INK}" stroke-width="1.3"/>
  <path d="M-10,-14 L-13,15 M10,-14 L13,15" fill="none" stroke="${INK}" stroke-width="1.2" stroke-dasharray="2 2"/>`;
}

function bakeryV(v = 0) {
  if (v === 0) return bakery();
  if (v === 1) { // dim sum house
    const lantern = (x) => `<path d="M${x},-36 v4" ${S15}/><ellipse cx="${x}" cy="-26" rx="4.5" ry="6" fill="${CORAL}" ${S15}/><path d="M${x - 2.5},-32 h5 M${x - 2.5},-20 h5" stroke="${YEL}" stroke-width="2" stroke-linecap="round"/>`;
    return `
    <rect x="-34" y="-40" width="68" height="40" fill="${WALL}" ${S}/>
    <path d="M-46,-38 Q-36,-42 -29,-60 H29 Q36,-42 46,-38 L40,-34 H-40Z" fill="#74c3a0" ${S}/>
    <path d="M-26,-50 H26" stroke="#5aa888" stroke-width="2" stroke-linecap="round"/>
    ${lantern(-28)}${lantern(28)}
    <rect x="-22" y="-24" width="24" height="18" rx="2" fill="${SEA}" ${S}/>
    <path d="M-20,-6 h20 v-5 h-20Z" fill="#e3c48d" ${S15}/><path d="M-18,-11 q4,-8 8,0Z M-9,-11 q4,-8 8,0Z" fill="${CREAM}" ${S15}/>
    <path d="M8,0 V-24 H24 V0Z" fill="${CORAL}" ${S}/><circle cx="12" cy="-12" r="1.5" fill="${YEL}" stroke="${INK}" stroke-width="1"/>
    <g transform="translate(0 -64)"><ellipse cx="0" cy="0" rx="15" ry="9" fill="#e3c48d" ${S}/><path d="M-15,0 q15,7 30,0" fill="none" ${S15}/>
      <path d="M-10,-1 q4,-9 8,0Z M-2,0 q4,-9 8,0Z M5,-2 q3,-7 6,0Z" fill="${CREAM}" ${S15}/></g>
    ${puff(-4, -76, .7)}`;
  }
  let ice = ""; for (let i = 0; i < 7; i++) ice += `<path d="M${-42 + i * 12},-40 a6,${i % 2 ? 9 : 6} 0 0 0 12,0Z" fill="${CREAM}" ${S15}/>`;
  const gum = (x, y, c) => `<path d="M${x - 3.5},${y} a3.5,4 0 0 1 7,0Z" fill="${c}" ${S15}/>`;
  return `
  <rect x="16" y="-74" width="10" height="18" fill="#c98d5a" ${S}/><path d="M14,-74 h14 v4 h-14Z" fill="${CREAM}" ${S15}/>${puffs(17, -78)}
  <rect x="-34" y="-40" width="68" height="40" fill="#d39a66" ${S}/>
  <path d="M-42,-40 L0,-72 L42,-40Z" fill="#c98d5a" ${S}/>
  <path d="M-34,-42 L0,-67 L34,-42" fill="none" stroke="${CREAM}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  ${ice}
  <circle cx="0" cy="-51" r="5.5" fill="${SEA}" ${S15}/>
  <rect x="-27" y="-24" width="14" height="14" rx="3" fill="${SEA}" ${S15}/><path d="M-20,-24 v14 M-27,-17 h14" stroke="${CREAM}" stroke-width="1.6"/>
  <path d="M-7,0 V-17 A7,7 0 0 1 7,-17 V0Z" fill="${CORAL}" ${S}/><circle cx="3.5" cy="-11" r="1.5" fill="${YEL}" stroke="${INK}" stroke-width="1"/>
  ${heart(20, -16, 1.1, CREAM)}
  ${gum(-30, 0, TEAL)}${gum(-20, 0, YEL)}${gum(16, 0, CORAL)}${gum(26, 0, "#8fcf8a")}`;
}

function cottageExtras() { // the clothesline (the yarn ball is gone)
  return `<g transform="translate(38 0)"><path d="M0,0 V-30 M26,0 V-30" ${S}/><path d="M0,-28 Q13,-22 26,-28" fill="none" ${S15}/>
    <path d="M5,-25.5 v9 h6 v-3 h-2.5 v-5.5Z" fill="${PINK}" ${S15}/><path d="M15,-24.5 v9 h6 v-3 h-2.5 v-6Z" fill="${MINT}" ${S15}/></g>`;
}
function cottageV(v = 0) {
  if (v === 0) return `
    <rect x="12" y="-76" width="10" height="26" fill="${CORAL}" ${S}/><path d="M10,-76 h14 v4 h-14Z" fill="${STONE}" ${S15}/>${puffs(13, -80)}
    <rect x="-28" y="-32" width="56" height="32" fill="${WALL}" ${S}/>
    <path d="M-36,-30 Q-30,-66 0,-68 Q30,-66 36,-30Z" fill="#ffd98a" ${S}/>
    <path d="M-22,-38 q3,3 6,0 M-4,-52 q3,3 6,0 M14,-40 q3,3 6,0 M-12,-45 q3,3 6,0" fill="none" stroke="#d9a94e" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M-8,0 V-13 A8,8 0 0 1 8,-13 V0Z" fill="${TEAL}" ${S}/><circle cx="4" cy="-9" r="1.4" fill="${INK}"/>
    <rect x="-23" y="-23" width="11" height="11" rx="2" fill="${SEA}" ${S15}/><path d="M-17.5,-23 v11 M-23,-17.5 h11" stroke="${INK}" stroke-width="1"/>
    ${heart(18, -18, 1.1)}${cottageExtras()}`;
  if (v === 1) return `
    <rect x="14" y="-76" width="8" height="18" fill="${STONE}" ${S}/>${puffs(14, -80)}
    <path d="M-22,0 Q-26,-30 -18,-36 H18 Q26,-30 22,0Z" fill="${WALL}" ${S}/>
    <path d="M-40,-30 Q-38,-70 0,-70 Q38,-70 40,-30 Q0,-22 -40,-30Z" fill="${CORAL}" ${S}/>
    <circle cx="-20" cy="-46" r="6" fill="${CREAM}" ${S15}/><circle cx="2" cy="-58" r="5" fill="${CREAM}" ${S15}/><circle cx="22" cy="-42" r="5.5" fill="${CREAM}" ${S15}/><circle cx="-2" cy="-38" r="3.5" fill="${CREAM}" ${S15}/>
    <path d="M-7,0 V-12 A7,7 0 0 1 7,-12 V0Z" fill="${WOOD}" ${S}/><circle cx="3.5" cy="-8" r="1.4" fill="${INK}"/>
    <circle cx="-14" cy="-16" r="4.5" fill="${YEL}" ${S15}/><circle cx="14" cy="-16" r="4.5" fill="${YEL}" ${S15}/>${cottageExtras()}`;
  return `
    <rect x="12" y="-70" width="11" height="26" fill="${STONE}" ${S}/>${puffs(13, -74)}
    <rect x="-28" y="-32" width="56" height="32" fill="#d9a871" ${S}/>
    <path d="M-28,-24 h56 M-28,-16 h56 M-28,-8 h56" stroke="${INK}" stroke-width="1.2"/>
    <path d="M-36,-30 L0,-64 L36,-30Z" fill="${TEAL}" ${S}/><path d="M-22,-38 L0,-58 L22,-38" fill="none" stroke="${CREAM}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-7,0 V-18 H7 V0Z" fill="${CORAL}" ${S}/><circle cx="3.5" cy="-9" r="1.4" fill="${INK}"/>
    <rect x="-23" y="-23" width="11" height="11" rx="2" fill="${YEL}" ${S15}/><path d="M-17.5,-23 v11 M-23,-17.5 h11" stroke="${INK}" stroke-width="1"/>
    <rect x="12" y="-23" width="11" height="11" rx="2" fill="${YEL}" ${S15}/><path d="M17.5,-23 v11 M12,-17.5 h11" stroke="${INK}" stroke-width="1"/>${cottageExtras()}`;
}

function booknook2() { return booknook().replace(/<g transform="translate\(34 -4\)">[\s\S]*$/, ""); }

function windmill2() {
  const blade = (a) => `<g transform="rotate(${a})"><path d="M0,0 V-38" ${S}/><rect x="1" y="-38" width="11" height="25" fill="${CREAM}" ${S15}/><path d="M1,-30 h11 M1,-22 h11 M6.5,-38 v25" stroke="${INK}" stroke-width="1"/></g>`;
  const carrot = (x) => `<g class="tw-carrot" transform="translate(${x} -3)"><path d="M0,-2 q-2,-7 -5,-8 M0,-2 q2,-8 5,-9 M0,-2 v-10" fill="none" stroke="#5aa86a" stroke-width="2" stroke-linecap="round"/><path d="M-3.5,0 a3.5,3.5 0 0 1 7,0Z" fill="#f6a05c" ${S15}/></g>`;
  return `
  <path d="M19,4 Q19,-4 27,-4 H47 Q55,-4 55,4Z" fill="#b98a66" ${S}/>
  ${carrot(27)}${carrot(37)}${carrot(47)}
  <path d="M-17,0 L-11,-50 H11 L17,0Z" fill="${WALL}" ${S}/>
  <path d="M-13,-50 Q0,-74 13,-50Z" fill="${CORAL}" ${S}/>
  <path d="M-6,0 V-12 A6,6 0 0 1 6,-12 V0Z" fill="${WOOD}" ${S}/>
  <circle cx="0" cy="-30" r="4.5" fill="${SEA}" ${S15}/>
  <g transform="translate(0 -54) rotate(24)">${blade(0)}${blade(90)}${blade(180)}${blade(270)}<circle r="4.5" fill="${YEL}" ${S}/></g>`;
}

function fair2() {
  let sc = ""; for (let i = 0; i < 6; i++) sc += `<path d="M${-36 + i * 12},-36 a6,6 0 0 0 12,0Z" fill="${i % 2 ? MINT : CREAM}" ${S15}/>`;
  const horse = (x, y, c, sad) => `<path d="M${x},-36 V-6" stroke="${INK}" stroke-width="2"/><g transform="translate(${x} ${y})">
    <path d="M-7,-2 q-6,1 -5,7 q3,-3 6,-3Z" fill="${sad}" ${S15}/>
    <path d="M-4,3 l-3,6 M4,3 l4,5" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="8" ry="5" fill="${c}" ${S15}/>
    <path d="M3,-3 L6,-11 Q7,-14.5 10.5,-13.5 L14.5,-10.5 Q15.5,-8.5 13.5,-7.5 L10,-7.5 L8.5,-1Z" fill="${c}" ${S15}/>
    <path d="M7.5,-13.5 l.5,-3.5 l2.5,2.5Z" fill="${c}" ${S15}/>
    <path d="M4.5,-8 L6.5,-12.5" stroke="${sad}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="10.8" cy="-10.8" r=".9" fill="${INK}"/>
    <path d="M-3.5,-4.6 q3.5,-2 7,0 v4 q-3.5,1.5 -7,0Z" fill="${sad}" ${S15}/>
    <path d="M0,-5 V-9" stroke="${INK}" stroke-width="2"/></g>`;
  return `
  <g transform="translate(-54 0)"><path d="M-17,0 L-13,-22 L0,-38 L13,-22 L17,0Z" fill="${CORAL}" ${S}/><path d="M-13,-22 Q0,-17 13,-22" fill="none" ${S15}/><path d="M0,0 L-5,-16 h10Z" fill="${CREAM}" ${S15}/>${flag(0, -38, YEL, 10)}</g>
  <rect x="-35" y="-6" width="70" height="6" rx="2" fill="${CORAL}" ${S}/>
  <rect x="-3" y="-36" width="6" height="30" fill="${CREAM}" ${S15}/>
  ${horse(-21, -17, CREAM, TEAL)}${horse(17, -22, WOODL, CORAL)}
  <path d="M-36,-36 L0,-64 L36,-36Z" fill="${YEL}" ${S}/>
  <path d="M-36,-36 H36" ${S}/>${sc}
  ${flag(0, -64, CORAL, 11)}
  <g transform="translate(50 0)"><path d="M-2,0 Q-6,-20 -6,-34 M2,0 Q7,-16 6,-26" fill="none" stroke="${INK}" stroke-width="1.2"/><ellipse cx="-6" cy="-42" rx="7" ry="8.5" fill="${TEAL}" ${S15}/><ellipse cx="7" cy="-33" rx="6.5" ry="8" fill="${CORAL}" ${S15}/></g>`;
}

function island2() {
  if (SEASON_HOOK) return `<g data-b="island" data-v="palm">${island2Art()}</g>`;
  return island2Art();
}
function island2Art() {
  const leaf = (a) => `<path transform="rotate(${a})" d="M0,0 Q10,-10 22,-2 Q10,-2 0,0Z" fill="#7fc79a" ${S15}/>`;
  return `
  <ellipse cx="0" cy="0" rx="34" ry="9" fill="#f6e3b4" ${S}/>
  <path d="M-10,-2 Q-14,-18 -8,-32" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-10,-2 Q-14,-18 -8,-32" fill="none" stroke="${WOOD}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="-12.5" cy="-26.5" r="3.3" fill="#8a5c40" ${S15}/><circle cx="-5.5" cy="-27" r="3.3" fill="#8a5c40" ${S15}/>
  <g transform="translate(-8 -33)">${leaf(-10)}${leaf(-55)}${leaf(-125)}${leaf(-170)}${leaf(40)}</g>
  <circle cx="-22" cy="0" r="3" fill="#8a5c40" ${S15}/>`;
}

function photoboard() {
  const pol = (x, y, r, c) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-4.5" y="-5.5" width="9" height="11" rx="1" fill="${CREAM}" ${S15}/><rect x="-3" y="-4" width="6" height="5.5" fill="${c}"/></g>`;
  return `<path d="M-13,0 V-22 M13,0 V-22" ${S}/><rect x="-17" y="-28" width="34" height="20" rx="3" fill="${WOODL}" ${S}/>
    ${pol(-9, -18, -8, MINT)}${pol(1, -18, 5, PINK)}${pol(10.5, -18, -4, YEL)}`;
}
function crossbuck() {
  return `<path d="M0,0 V-16" ${S}/><g transform="translate(0 -17)"><rect x="-8" y="-1.8" width="16" height="3.6" rx="1.5" fill="${CREAM}" ${S15} transform="rotate(35)"/><rect x="-8" y="-1.8" width="16" height="3.6" rx="1.5" fill="${CREAM}" ${S15} transform="rotate(-35)"/></g>`;
}
function balloonRide() {
  return `<path d="M-9,-8 L-5,6 M9,-8 L5,6" stroke="${INK}" stroke-width="1.2"/><path d="M0,-44 Q-20,-44 -20,-24 Q-20,-12 -6,-6 H6 Q20,-12 20,-24 Q20,-44 0,-44Z" fill="${CORAL}" ${S}/>
    <path d="M-20,-25 Q0,-18 20,-25" fill="none" stroke="${YEL}" stroke-width="4"/><rect x="-6" y="6" width="12" height="9" rx="2" fill="${WOODL}" ${S}/>`;
}

const BOX = { castle: [-68, -102, 136, 128], bakery: [-48, -94, 96, 100], cottage: [-40, -100, 110, 106], windmill: [-44, -100, 104, 110], observatory: [-46, -78, 96, 84], booknook: [-46, -84, 92, 90],
  clock: [-30, -116, 60, 120], fair: [-74, -80, 136, 86], station: [-46, -74, 92, 80], harbour: [-54, -74, 108, 90] };
const ART2 = { castle: castleV, bakery: bakeryV, cottage: cottageV, windmill: windmill2, observatory, booknook: booknook2, clock: clocktower, fair: fair2, station, harbour: harbourIcon };
function icon2(id, px, v = 0, maxH) {
  const b = BOX[id]; let w = px, h = px * b[3] / b[2];
  if (maxH && h > maxH) { h = maxH; w = maxH * b[2] / b[3]; }
  return `<svg viewBox="${b.join(" ")}" width="${w}" height="${h}" style="display:block">${ART2[id](v)}</svg>`;
}

// ---- truly different swaps ----
function sandcastle() {
  const SAND = "#f8e6b8", SAND2 = "#f1d89c";
  const cren = (x, y, w, f) => { let o = ""; const n = Math.round(w / 7.4); const cw = w / (n * 2 - 1); for (let i = 0; i < n; i++) o += `<rect x="${x + i * cw * 2}" y="${y - 6}" width="${cw}" height="7" fill="${f}" ${S15}/>`; return o; };
  const bucket = (x, h, w) => `<path d="M${x - w - 3},0 L${x - w},${-h} H${x + w} L${x + w + 3},0Z" fill="${SAND2}" ${S}/>${cren(x - w - 1, -h, w * 2 + 2, SAND2)}<path d="M${x - w + 1},${-h + 10} H${x + w - 1}" stroke="#dcc07c" stroke-width="2" stroke-linecap="round"/>`;
  return `
  <ellipse cx="0" cy="5" rx="64" ry="16" fill="${SEA}" ${S}/>
  <path d="M-40,12 q4,-3 8,0 M30,13 q4,-3 8,0" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>
  <ellipse cx="0" cy="0" rx="52" ry="10" fill="#f6e3b4" ${S}/>
  ${bucket(0, 66, 9)}${flag(0, -72, CORAL, 13)}
  <rect x="-24" y="-36" width="48" height="36" fill="${SAND}" ${S}/>${cren(-26, -36, 52, SAND)}
  ${bucket(-34, 48, 9)}${flag(-34, -54, TEAL, 11)}${bucket(34, 48, 9)}${flag(34, -54, YEL, 11)}
  <path d="M-8,0 V-13 A8,8 0 0 1 8,-13 V0Z" fill="#c9a665" ${S}/>
  ${star(-15, -24, 5, CORAL)}<path d="M10,-22 q5,-8 10,0 q-5,4 -10,0Z" fill="${CREAM}" ${S15}/>
  <g transform="translate(50 2) rotate(18)"><path d="M0,0 V-20" ${S}/><path d="M-4,-20 h8 v-7 q-4,-4 -8,0Z" fill="${CORAL}" ${S15}/></g>
  <path d="M-52,2 a5,4 0 0 1 10,0Z" fill="${SAND2}" ${S15}/>`;
}
function talltower() {
  return `
  <ellipse cx="0" cy="5" rx="60" ry="15" fill="${SEA}" ${S}/>
  <path d="M-38,12 q4,-3 8,0 M28,13 q4,-3 8,0" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>
  <ellipse cx="0" cy="0" rx="46" ry="9" fill="${GRASS2}" ${S}/>
  <path d="M-30,0 Q-28,-14 -14,-12 Q0,-20 14,-12 Q28,-14 30,0Z" fill="#d9cdbb" ${S}/>
  <rect x="14" y="-50" width="14" height="42" fill="#e6dccb" ${S}/><path d="M11,-50 L21,-68 L31,-50Z" fill="${CORAL}" ${S}/><rect x="18.5" y="-42" width="5" height="8" rx="2.5" fill="${SOFT}" ${S15}/>
  <rect x="-13" y="-84" width="26" height="76" fill="${STONE}" ${S}/>
  <path d="M-13,-28 L13,-40 M-13,-50 L13,-62" stroke="#d2c6b2" stroke-width="2.5" stroke-linecap="round"/>
  <rect x="-4" y="-76" width="8" height="12" rx="4" fill="${YEL}" ${S15}/><rect x="-9" y="-46" width="6" height="9" rx="3" fill="${SOFT}" ${S15}/>
  <rect x="-18" y="-90" width="36" height="7" rx="2" fill="${TEAL}" ${S}/>
  <rect x="-15" y="-108" width="30" height="18" fill="${STONE}" ${S}/><rect x="-4" y="-104" width="8" height="10" rx="4" fill="${YEL}" ${S15}/>
  <path d="M-20,-108 L0,-138 L20,-108Z" fill="${TEAL}" ${S}/>${flag(0, -138, CORAL, 11)}
  <path d="M-7,-8 V-20 A7,7 0 0 1 7,-20 V-8Z" fill="#8a5c40" ${S}/>
  <path d="M-7,-8 H7 L10,14 H-10Z" fill="${WOOD}" ${S}/><path d="M-8,-1 H8 M-9,6 H9" stroke="${INK}" stroke-width="1.3"/>`;
}
function cupcakeShop() {
  const spr = (x, y, a, c) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-2.5,0 h5" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`;
  return `
  <path d="M-30,0 L-37,-34 H37 L30,0Z" fill="${YEL}" ${S}/>
  <path d="M-37,-34 l6,5 l6,-5 l6,5 l6,-5 l6,5 l7,-5 l7,5 l6,-5 l6,5 l6,-5 l6,5 l6,-5" fill="none" ${S15}/>
  <path d="M-8,0 V-15 A8,8 0 0 1 8,-15 V0Z" fill="${CORAL}" ${S}/><circle cx="4" cy="-10" r="1.5" fill="${YEL}" stroke="${INK}" stroke-width="1"/>
  <circle cx="-20" cy="-14" r="5.5" fill="${SEA}" ${S15}/><circle cx="20" cy="-14" r="5.5" fill="${SEA}" ${S15}/>
  <path d="M-41,-34 Q-46,-50 -29,-52 Q-32,-66 -13,-66 Q-14,-79 0,-81 Q14,-79 13,-66 Q32,-66 29,-52 Q46,-50 41,-34Z" fill="${CREAM}" ${S}/>
  <path d="M-29,-52 Q0,-44 29,-52 M-13,-66 Q0,-60 13,-66" fill="none" stroke="#ecd9bd" stroke-width="2.2" stroke-linecap="round"/>
  ${spr(-26, -42, 30, CORAL)}${spr(-8, -40, -20, TEAL)}${spr(12, -42, 40, "#8fcf8a")}${spr(28, -40, -30, CORAL)}${spr(-14, -56, 10, YEL)}${spr(6, -56, -40, CORAL)}${spr(18, -58, 20, TEAL)}${spr(-2, -70, 30, "#8fcf8a")}
  <path d="M0,-86 q2,-8 8,-9" fill="none" ${S15}/><circle cx="0" cy="-85" r="5.5" fill="${CORAL}" ${S}/>`;
}
ART2.castle = (v = 0, nf) => v === 1 ? sandcastle() : v === 2 ? talltower() : castleV(0, nf);
ART2.bakery = (v = 0) => v === 2 ? cupcakeShop() : bakeryV(v);
BOX.castle = [-68, -152, 136, 178]; BOX.bakery = [-50, -98, 100, 104];

// Round 3: stones, wavy grass edge and shade, chocolate shop, A-frame cabin, fountain, shorter tall tower with a perch.
function stone(x, y, s = 1) {
  return g(x, y, s, `<path d="M-9,0 Q-10,-8 -2,-9 Q7,-9 8,0Z" fill="#e6ddcf" ${S15}/><path d="M5,0 Q5,-5 10,-5 Q15,-5 14,0Z" fill="#d9cdbb" ${S15}/>`);
}
function scallop(X0, X1, y) { // lighter grass meeting the hills with a soft wavy edge, no hard line
  let d = `M${X0},${y}`; for (let x = X0; x < X1; x += 28) d += ` q14,-9 28,0`;
  return `<path d="${d} V${y + 12} H${X0}Z" fill="${GRASS}"/>`;
}
function patch(x, y, s = 1) { // grass shade: a soft wavy blob, always drawn first so it sits under everything
  return g(x, y, s, `<path d="M-26,7 Q-33,6 -31,0 Q-30,-6 -20,-5 Q-14,-12 -2,-9 Q8,-13 15,-6 Q26,-8 30,-1 Q33,6 24,7 Q14,11 4,8 Q-8,12 -26,7Z" fill="#b7df98"/>`);
}
// ---------- the lawn's depth (glow-up 2026-12-25, Mr. Picky round 2: "the ground they stand on is wallpaper") ----------
// Scenery trees come from the house tree set (../house/js/trees.js: oaks, apple, blossom, birch and poplar trees and
// layered pines) with a soft shadow on the grass; without that file (the Dress-Up Closet's town tab, or offline before
// it's cached) the old round trees are drawn instead. Building accessories keep their own little trees (tree / pine).
const lookAt = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };
function sTree(x, y, s = 1, fill) {
  const T = window.HOUSE_TREES;
  if (!T) return tree(x, y, s, fill);
  const r = lookAt(x, y), kind = r < .46 ? "oak" : r < .6 ? "apple" : r < .74 ? "blossom" : r < .87 ? "birch" : "poplar";
  const k = +(s * .72).toFixed(3), opts = { simple: true, line: +(2 / (s * .72)).toFixed(2) };
  const own = SEASON_HOOK && SEASON_HOOK.tree ? SEASON_HOOK.tree(kind, x, y, k, lookAt(y, x), opts) : "";
  return `<ellipse cx="${x}" cy="${y}" rx="${(11 * s).toFixed(1)}" ry="${(3 * s).toFixed(1)}" fill="${GRASS2}"/>${own || T.svg(kind, x, y, k, lookAt(y, x), opts)}`;
}
function sPine(x, y, s = 1) {
  const T = window.HOUSE_TREES;
  if (!T) return pine(x, y, s);
  const k = +(s * .7).toFixed(3), opts = { simple: true, line: +(2 / (s * .7)).toFixed(2) };
  const own = SEASON_HOOK && SEASON_HOOK.tree ? SEASON_HOOK.tree("pine", x, y, k, lookAt(y, x), opts) : "";
  return `<ellipse cx="${x}" cy="${y}" rx="${(8 * s).toFixed(1)}" ry="${(2.4 * s).toFixed(1)}" fill="${GRASS2}"/>${own || T.svg("pine", x, y, k, lookAt(y, x), opts)}`;
}
// grass tufts (soft blade shapes, never dots) scattered from a seed over the lawn, with a lighter blade on the
// sunny side; drawn right after the grass so roads, the beach and every building sit on top of them
// (simpler pass, 2026-12-25: Jaime found the town "too detailed next to the buildings": `keep` is the share of spots
// that get a tuft, and `clear` lists [x, y, w, h] boxes (every place and its sign) where no tuft may sit)
function lawn(X0, X1, Y0, Y1, step = 30, seed = 5, keep = .7, clear = []) {
  let q = seed, dark = "", lite = "";
  const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  for (let y = Y0; y < Y1; y += step * .72) for (let x = X0; x < X1; x += step) {
    const tx = x + rnd() * step, ty = y + rnd() * step * .6, k = 1.2 + rnd() * .5;
    if (rnd() > keep || clear.some(([cx, cy, cw, ch]) => tx > cx && tx < cx + cw && ty > cy - 8 && ty < cy + ch)) continue;
    const a = tx.toFixed(1), b = ty.toFixed(1), m = (n) => (n * k).toFixed(1);
    dark += `M${a},${b} m${m(-4)},0 q${m(-1)},${m(-3.4)} ${m(-3)},${m(-5.2)} q${m(3.4)},${m(1.6)} ${m(4.6)},${m(5.2)}Z M${a},${b} m${m(-.8)},0 q0,${m(-4.4)} ${m(1.6)},${m(-7.4)} q${m(.8)},${m(4)} ${m(.4)},${m(7.4)}Z `;
    lite += `M${a},${b} m${m(3)},0 q${m(1.4)},${m(-3)} ${m(4)},${m(-4.4)} q${m(-1.4)},${m(2.4)} ${m(-2)},${m(4.4)}Z `;
  }
  return `<path d="${dark}" fill="#97c97b"/><path d="${lite}" fill="#b9e3a0"/>`;
}
// a curved flower bed edged with stones, for the open lawn between places: leafy plants with five-petal flowers
// (.tw-bloom: the plants; .tw-snow: empty, for town-season.js to snow the bed over in winter)
// the boxes kept clear of tufts: each place (its anchor is the bottom middle) with its sign, plus any extra boxes
function clearOf(pos, sign, K, extra = []) {
  const out = Object.values(pos).map(([x, y]) => [x - 66 * K, y - 84 * K, 132 * K, 140 * K]);
  Object.values(sign).forEach(([x, y]) => out.push([x - 56 * K, y - 6, 112 * K, 34 * K]));
  return out.concat(extra);
}
function bloom(x, y, c, r = 1.7) {
  let o = "";
  for (let k = 0; k < 5; k++) { const a = (k * 72 - 90) * Math.PI / 180; o += `<circle cx="${(x + Math.cos(a) * r * 1.25).toFixed(1)}" cy="${(y + Math.sin(a) * r * 1.25).toFixed(1)}" r="${r}" fill="${c}"/>`; }
  return `<g stroke="${INK}" stroke-width=".8">${o}</g><circle cx="${x}" cy="${y}" r="${(r * .75).toFixed(2)}" fill="${YEL}"/>`;
}
function bed(x, y, s = 1) {
  const leaves = [[-14, -4], [-5, -6], [5, -6], [14, -4], [-9, -1], [9, -1], [0, -2]];
  const fl = [[-14, -9, PINK], [-5, -12, CREAM], [5, -12, "#c9b6ff"], [14, -9, PINK], [0, -6, YEL], [-9, -5, CREAM], [9, -5, PINK]];
  return g(x, y, s, `<path d="M-22,2 Q-23,-7 0,-8 Q23,-7 22,2 Q0,6.5 -22,2Z" fill="#b98a5e" ${S15}/><g class="tw-bloom">
    ${leaves.map(([lx, ly]) => `<path d="M${lx - 5},${ly + 3} Q${lx - 5},${ly - 4} ${lx},${ly - 5} Q${lx + 5},${ly - 4} ${lx + 5},${ly + 3}Z" fill="#7cc06a" ${S15}/>`).join("")}
    ${fl.map(([fx, fy, c]) => bloom(fx, fy, c)).join("")}</g><g class="tw-snow"></g>
    <path d="M-22,2.4 Q0,7 22,2.4" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/><path d="M-22,2.4 Q0,7 22,2.4" fill="none" stroke="${STONE}" stroke-width="2.8" stroke-linecap="round"/>`);
}
function chocolateShop() {
  const CH = "#8a5c40", MILK = "#b07a52";
  let sc = ""; for (let i = 0; i < 6; i++) sc += `<path d="M${-36 + i * 12},-27 a6,6 0 0 0 12,0Z" fill="${CREAM}" ${S15}/>`;
  return `
  <rect x="-34" y="-40" width="68" height="40" fill="${MILK}" ${S}/>
  <path d="M-40,-40 L-32,-62 H32 L40,-40Z" fill="${CH}" ${S}/>
  <path d="M-34,-51 H34 M-17,-60 L-19,-42 M0,-60 V-42 M17,-60 L19,-42" stroke="${MILK}" stroke-width="2" stroke-linecap="round"/>
  <path d="M-36,-40 H36 V-27 H-36Z" fill="${CREAM}" ${S}/>${sc}
  <rect x="-28" y="-20" width="30" height="15" rx="2" fill="${CREAM}" ${S}/>
  <circle cx="-21" cy="-10" r="3.6" fill="${CH}" ${S15}/><circle cx="-13" cy="-10" r="3.6" fill="${CORAL}" ${S15}/><circle cx="-5" cy="-10" r="3.6" fill="#e3c48d" ${S15}/>
  <path d="M10,0 V-22 H26 V0Z" fill="${CREAM}" ${S}/>${heart(18, -13, .9, CORAL)}
  <g transform="translate(0 -66)"><rect x="-14" y="-10" width="28" height="18" rx="3" fill="${CORAL}" ${S}/><path d="M0,-10 V8 M-14,-1 H14" stroke="${YEL}" stroke-width="2.5"/>
    <path d="M0,-10 q-7,-8 -9,-2 q0,3 9,2 q9,1 9,-2 q-2,-6 -9,2Z" fill="${YEL}" ${S15}/></g>`;
}
function aframe() {
  const ROOF = "#a9683e";
  return `
  <rect x="14" y="-66" width="11" height="34" fill="${STONE}" ${S}/>${puffs(15, -70)}
  <path d="M-38,0 L0,-70 L38,0Z" fill="${ROOF}" ${S}/>
  <path d="M-27,0 L0,-50 L27,0Z" fill="#edc891" ${S}/>
  <path d="M-21,-11 h42 M-15,-22 h30 M-9,-33 h18" stroke="#c99560" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M-33,-8 l5,-1 M-27,-20 l5,-1 M-20,-32 l5,-1 M33,-8 l-5,-1 M27,-20 l-5,-1 M20,-32 l-5,-1" stroke="#8a5230" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M-7,0 V-13 A7,7 0 0 1 7,-13 V0Z" fill="${CORAL}" ${S}/><circle cx="3.5" cy="-8" r="1.4" fill="${INK}"/>
  <circle cx="0" cy="-32" r="5.5" fill="${YEL}" ${S15}/><path d="M0,-37.5 v11 M-5.5,-32 h11" stroke="${INK}" stroke-width="1"/>
  ${cottageExtras()}`;
}
function fountainBig() {
  return `
  <ellipse cx="0" cy="-1" rx="27" ry="7" fill="${STONE}" ${S}/>
  <path d="M-24,-14 H24 L21,-2 Q0,4 -21,-2Z" fill="${STONE}" ${S}/>
  <ellipse cx="0" cy="-14" rx="24" ry="5.5" fill="${SEA}" ${S}/>
  <rect x="-3.5" y="-36" width="7" height="22" fill="${STONE}" ${S}/>
  <path d="M-13,-39 H13 Q10,-31 0,-31 Q-10,-31 -13,-39Z" fill="${STONE}" ${S}/>
  <ellipse cx="0" cy="-39" rx="13" ry="3.2" fill="${SEA}" ${S15}/>
  <path d="M0,-40 V-49" ${S15}/><circle cx="0" cy="-51" r="3" fill="${YEL}" ${S15}/>
  <path d="M-3,-46 Q-16,-46 -17,-20 M3,-46 Q16,-46 17,-20" fill="none" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M-14,-14 q3,-2 6,0 M8,-13 q3,-2 6,0" fill="none" stroke="${CREAM}" stroke-width="1.5" stroke-linecap="round"/>`;
}
function talltower() { // the flat side turret is the friend's perch
  const cren = (x, y, w, f) => { let o = ""; const n = Math.round(w / 7.4); const cw = w / (n * 2 - 1); for (let i = 0; i < n; i++) o += `<rect x="${x + i * cw * 2}" y="${y - 6}" width="${cw}" height="7" fill="${f}" ${S15}/>`; return o; };
  return `
  <ellipse cx="0" cy="5" rx="60" ry="15" fill="${SEA}" ${S}/>
  <path d="M-38,12 q4,-3 8,0 M28,13 q4,-3 8,0" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>
  <ellipse cx="0" cy="0" rx="48" ry="9" fill="${GRASS2}" ${S}/>
  <rect x="16" y="-46" width="22" height="46" fill="#e6dccb" ${S}/>${cren(14, -46, 26, "#e6dccb")}<rect x="24" y="-34" width="6" height="10" rx="3" fill="${SOFT}" ${S15}/>
  <rect x="-14" y="-72" width="28" height="72" fill="${STONE}" ${S}/>
  <path d="M-14,-22 L14,-34 M-14,-44 L14,-56" stroke="#d2c6b2" stroke-width="2.5" stroke-linecap="round"/>
  <rect x="-9" y="-40" width="6" height="9" rx="3" fill="${SOFT}" ${S15}/><rect x="3" y="-62" width="6" height="9" rx="3" fill="${SOFT}" ${S15}/>
  <rect x="-19" y="-78" width="38" height="7" rx="2" fill="${TEAL}" ${S}/>
  <rect x="-15" y="-94" width="30" height="16" fill="${STONE}" ${S}/><rect x="-4" y="-91" width="8" height="10" rx="4" fill="${YEL}" ${S15}/>
  <path d="M-20,-94 L0,-120 L20,-94Z" fill="${TEAL}" ${S}/>${flag(0, -120, CORAL, 10)}
  <path d="M-7,0 V-15 A7,7 0 0 1 7,-15 V0Z" fill="#8a5c40" ${S}/>
  <path d="M-7,0 H7 L10,17 H-10Z" fill="${WOOD}" ${S}/><path d="M-8,6 H8 M-9,11 H9" stroke="${INK}" stroke-width="1.3"/>`;
}
function sandcastleNF(nf) { const s = sandcastle(); return nf ? s.replace(flag(0, -72, CORAL, 13), "") : s; }
ART2.castle = (v = 0, nf) => v === 1 ? sandcastleNF(nf) : v === 2 ? talltower() : castleV(0, nf);
ART2.bakery = (v = 0) => v === 3 ? chocolateShop() : v === 2 ? cupcakeShop() : bakeryV(v);
ART2.cottage = (v = 0) => v === 2 ? aframe() : cottageV(v);
ART2.clock = (v = 0) => v === 1 ? fountainBig() : clocktower();

// Round 4: bread sign and no awning band, cottage accessories, tall tower with a clear perch, lifted carousel canopy.
function scallops(y, a, b) { let sc = ""; for (let i = 0; i < 6; i++) sc += `<path d="M${-36 + i * 12},${y} a6,6 0 0 0 12,0Z" fill="${i % 2 ? a : b}" ${S15}/>`; return sc; }
function bakeryBread() {
  return `
  <rect x="18" y="-70" width="10" height="16" fill="${CORAL}" ${S}/>${puff(19, -74)}
  <rect x="-34" y="-40" width="68" height="40" fill="${WALL}" ${S}/>
  ${scallops(-40, CREAM, YEL)}
  <path d="M-40,-40 L-30,-60 H30 L40,-40Z" fill="#e8a06a" ${S}/>
  <rect x="-28" y="-24" width="30" height="18" rx="2" fill="${SEA}" ${S}/>
  <path d="M-24,-6 v-6 q0,-5 5,-5 q5,0 5,5 v6Z" fill="#e8ad74" ${S15}/>
  <g transform="translate(-6 -6)"><path d="M-4,0 l-1,-5 h10 l-1,5Z" fill="${PINK}" ${S15}/><path d="M-5.5,-5 q0,-6 5.5,-6 q5.5,0 5.5,6Z" fill="${CREAM}" ${S15}/></g>
  <path d="M10,0 V-24 H26 V0Z" fill="${WOOD}" ${S}/><rect x="13" y="-21" width="10" height="8" rx="1" fill="${SEA}" ${S15}/>
  <g transform="translate(-6 -62)"><circle r="11.5" fill="${CREAM}" ${S}/>
    <path d="M-8,3 Q-9,-3 -4,-4 Q-2,-7 2,-5 Q8,-6 8,0 Q8,5 3,5 H-5 Q-8,5 -8,3Z" fill="#e8ad74" ${S15}/>
    <path d="M-3,-3 l2,4 M1,-4 l2,4" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/></g>`;
}
function chocolateShop4() {
  const CH = "#8a5c40", MILK = "#b07a52";
  return `
  <rect x="-34" y="-40" width="68" height="40" fill="${MILK}" ${S}/>
  ${scallops(-40, CREAM, CREAM)}
  <path d="M-40,-40 L-32,-62 H32 L40,-40Z" fill="${CH}" ${S}/>
  <path d="M-34,-51 H34 M-17,-60 L-19,-42 M0,-60 V-42 M17,-60 L19,-42" stroke="${MILK}" stroke-width="2" stroke-linecap="round"/>
  <rect x="-28" y="-24" width="30" height="17" rx="2" fill="${CREAM}" ${S}/>
  <circle cx="-21" cy="-13" r="3.8" fill="${CH}" ${S15}/><circle cx="-13" cy="-13" r="3.8" fill="${CORAL}" ${S15}/><circle cx="-5" cy="-13" r="3.8" fill="#e3c48d" ${S15}/>
  <path d="M10,0 V-24 H26 V0Z" fill="${CREAM}" ${S}/>${heart(18, -14, .9, CORAL)}
  <g transform="translate(0 -66)"><rect x="-14" y="-10" width="28" height="18" rx="3" fill="${CORAL}" ${S}/><path d="M0,-10 V8 M-14,-1 H14" stroke="${YEL}" stroke-width="2.5"/>
    <path d="M0,-10 q-7,-8 -9,-2 q0,3 9,2 q9,1 9,-2 q-2,-6 -9,2Z" fill="${YEL}" ${S15}/></g>`;
}
var XK = 0; // 0 mailbox (thatched cottage), 1 clothesline (mushroom house), 2 woodpile (A-frame cabin)
function cottageExtras() {
  if (XK === 0) return `<g transform="translate(50 0)"><path d="M0,0 V-18" ${S}/><path d="M-9,-18 V-25 Q-9,-30 -3,-30 H9 V-18Z" fill="${BLUE}" ${S}/><path d="M9,-28 h5 v5 h-5" fill="${CORAL}" ${S15}/><path d="M-5,-24 h7" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/></g>`;
  if (XK === 2) { const log = (x, y) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#edc891" ${S15}/><circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#c99560" stroke-width="1.3"/>`;
    return `<g transform="translate(47 0)">${log(-5.5, -5.5)}${log(5.5, -5.5)}${log(0, -15)}</g>`; }
  return `<g transform="translate(34 0)"><path d="M0,0 V-30 M26,0 V-30" ${S}/><path d="M0,-28 Q13,-22 26,-28" fill="none" ${S15}/>
    <path d="M5,-25.5 v9 h6 v-3 h-2.5 v-5.5Z" fill="${PINK}" ${S15}/><path d="M15,-24.5 v9 h6 v-3 h-2.5 v-6Z" fill="${MINT}" ${S15}/></g>`;
}
function talltower() { // wide, low side turret: the friend's platform
  const cren = (x, y, w, f) => { let o = ""; const n = Math.round(w / 7.4); const cw = w / (n * 2 - 1); for (let i = 0; i < n; i++) o += `<rect x="${x + i * cw * 2}" y="${y - 6}" width="${cw}" height="7" fill="${f}" ${S15}/>`; return o; };
  return `
  <ellipse cx="4" cy="5" rx="64" ry="15" fill="${SEA}" ${S}/>
  <path d="M-38,12 q4,-3 8,0 M34,13 q4,-3 8,0" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>
  <ellipse cx="4" cy="0" rx="52" ry="9" fill="${GRASS2}" ${S}/>
  <rect x="14" y="-40" width="32" height="40" fill="#e6dccb" ${S}/>${cren(12, -40, 36, "#e6dccb")}<rect x="27" y="-28" width="6" height="10" rx="3" fill="${SOFT}" ${S15}/>
  <rect x="-14" y="-72" width="28" height="72" fill="${STONE}" ${S}/>
  <path d="M-14,-22 L14,-34 M-14,-44 L14,-56" stroke="#d2c6b2" stroke-width="2.5" stroke-linecap="round"/>
  <rect x="-9" y="-40" width="6" height="9" rx="3" fill="${SOFT}" ${S15}/><rect x="3" y="-62" width="6" height="9" rx="3" fill="${SOFT}" ${S15}/>
  <rect x="-19" y="-78" width="38" height="7" rx="2" fill="${TEAL}" ${S}/>
  <rect x="-15" y="-94" width="30" height="16" fill="${STONE}" ${S}/><rect x="-4" y="-91" width="8" height="10" rx="4" fill="${YEL}" ${S15}/>
  <path d="M-20,-94 L0,-120 L20,-94Z" fill="${TEAL}" ${S}/>${flag(0, -120, CORAL, 10)}
  <path d="M-7,0 V-15 A7,7 0 0 1 7,-15 V0Z" fill="#8a5c40" ${S}/>
  <path d="M-7,0 H7 L10,17 H-10Z" fill="${WOOD}" ${S}/><path d="M-8,6 H8 M-9,11 H9" stroke="${INK}" stroke-width="1.3"/>`;
}
function fair3() { // canopy eaves lifted and horses a touch lower, so both horses show whole
  const E = -41;
  let sc = ""; for (let i = 0; i < 6; i++) sc += `<path d="M${-36 + i * 12},${E} a6,6 0 0 0 12,0Z" fill="${i % 2 ? MINT : CREAM}" ${S15}/>`;
  const horse = (x, y, c, sad) => `<path d="M${x},${E} V-6" stroke="${INK}" stroke-width="2"/><g transform="translate(${x} ${y})">
    <path d="M-7,-2 q-6,1 -5,7 q3,-3 6,-3Z" fill="${sad}" ${S15}/>
    <path d="M-4,3 l-3,6 M4,3 l4,5" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="8" ry="5" fill="${c}" ${S15}/>
    <path d="M3,-3 L6,-11 Q7,-14.5 10.5,-13.5 L14.5,-10.5 Q15.5,-8.5 13.5,-7.5 L10,-7.5 L8.5,-1Z" fill="${c}" ${S15}/>
    <path d="M7.5,-13.5 l.5,-3.5 l2.5,2.5Z" fill="${c}" ${S15}/>
    <path d="M4.5,-8 L6.5,-12.5" stroke="${sad}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="10.8" cy="-10.8" r=".9" fill="${INK}"/>
    <path d="M-3.5,-4.6 q3.5,-2 7,0 v4 q-3.5,1.5 -7,0Z" fill="${sad}" ${S15}/>
    <path d="M0,-5 V-9" stroke="${INK}" stroke-width="2"/></g>`;
  return `
  <g transform="translate(-54 0)"><path d="M-17,0 L-13,-22 L0,-38 L13,-22 L17,0Z" fill="${CORAL}" ${S}/><path d="M-13,-22 Q0,-17 13,-22" fill="none" ${S15}/><path d="M0,0 L-5,-16 h10Z" fill="${CREAM}" ${S15}/>${flag(0, -38, YEL, 10)}</g>
  <rect x="-35" y="-6" width="70" height="6" rx="2" fill="${CORAL}" ${S}/>
  <rect x="-3" y="${E}" width="6" height="${-6 - E}" fill="${CREAM}" ${S15}/>
  ${horse(-21, -13, CREAM, TEAL)}${horse(17, -16, WOODL, CORAL)}
  <path d="M-36,${E} L0,-67 L36,${E}Z" fill="${YEL}" ${S}/>
  <path d="M-36,${E} H36" ${S}/>${sc}
  ${flag(0, -67, CORAL, 11)}
  <g transform="translate(50 0)"><path d="M-2,0 Q-6,-20 -6,-34 M2,0 Q7,-16 6,-26" fill="none" stroke="${INK}" stroke-width="1.2"/><ellipse cx="-6" cy="-42" rx="7" ry="8.5" fill="${TEAL}" ${S15}/><ellipse cx="7" cy="-33" rx="6.5" ry="8" fill="${CORAL}" ${S15}/></g>`;
}
ART2.fair = fair3;
ART2.castle = (v = 0, nf) => v === 1 ? sandcastleNF(nf) : v === 2 ? talltower() : castleV(0, nf);
ART2.bakery = (v = 0) => v === 3 ? chocolateShop4() : v === 2 ? cupcakeShop() : v === 1 ? bakeryV(1) : bakeryBread();
ART2.cottage = (v = 0) => { XK = v; const s = v === 2 ? aframe() : cottageV(v); XK = 0; return s; };

// Round 5: mailbox flag on top, two cottage windows, A-frame chimney on the roof.
function cottageExtras() {
  if (XK === 0) return `<g transform="translate(50 0)"><path d="M0,0 V-18" ${S}/><path d="M-9,-18 V-25 Q-9,-30 -3,-30 H9 V-18Z" fill="${BLUE}" ${S}/>
    <path d="M3,-30 V-40" ${S15}/><path d="M3,-40 h7 v5 h-7Z" fill="${CORAL}" ${S15}/><path d="M-5,-24 h7" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/></g>`;
  if (XK === 2) { const log = (x, y) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#edc891" ${S15}/><circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#c99560" stroke-width="1.3"/>`;
    return `<g transform="translate(47 0)">${log(-5.5, -5.5)}${log(5.5, -5.5)}${log(0, -15)}</g>`; }
  return `<g transform="translate(34 0)"><path d="M0,0 V-30 M26,0 V-30" ${S}/><path d="M0,-28 Q13,-22 26,-28" fill="none" ${S15}/>
    <path d="M5,-25.5 v9 h6 v-3 h-2.5 v-5.5Z" fill="${PINK}" ${S15}/><path d="M15,-24.5 v9 h6 v-3 h-2.5 v-6Z" fill="${MINT}" ${S15}/></g>`;
}
const WIN2 = `<rect x="12" y="-23" width="11" height="11" rx="2" fill="${SEA}" ${S15}/><path d="M17.5,-23 v11 M12,-17.5 h11" stroke="${INK}" stroke-width="1"/>`;
function swapOnce(s, a, b) { if (!s.includes(a)) console.warn("town art: a swap missed", a); return s.replace(a, b); }
ART2.cottage = (v = 0) => {
  XK = v; let s;
  if (v === 2) s = swapOnce(swapOnce(aframe(), `<rect x="14" y="-66" width="11"`, `<rect x="8" y="-66" width="11"`), puffs(15, -70), puffs(9, -70));
  else if (v === 0) s = swapOnce(cottageV(0), heart(18, -18, 1.1), WIN2);
  else s = cottageV(v);
  XK = 0; return s;
};

  // =====================================================================================================
  // Everything below is the arcade's own (not from the mock): the building registry, the signs and the map.
  // =====================================================================================================
  // Swapping a building never changes its place's games, sign or spot. Saves keep the version's id, never its
  // position in the list, so new versions can go anywhere. The first version is each place's default.
  // Entry: { id, name, draw(o), box: [minX, minY, w, h] for the option tile, perch (castle only), icon(o) optional }.
// ===== swaps-A.js (artist A's approved building versions, round 3 final, 2026-12-23) =====
// Town closet, artist A: alternate versions of the Castle, Observatory, Windmill Garden, Book Nook and Bakery.
// Load after art.js, art2.js, art3.js, art4.js (and art5.js). Same interface as the town buildings: each draw()
// returns an SVG string with the anchor at (0,0) = middle of the ground line, y going up as negative numbers.
// Flat fills, one warm-brown outline, no gradients. Everything stays inside the place's own box (see BOX below).
// Castle versions carry perch: [x, y], the spot where the top friend's feet go. The friend is drawn BEFORE the
// castle (as in the town), so nothing is drawn in the space above a perch.
const SWAPS_A = (() => {
  // the town's own drawings, kept by reference so the town can later point its names at this list
  const obs0 = observatory, mill0 = windmill2, nook0 = booknook2;
  const DK = "#8a5c40", GRN = "#8fcf8a", LEAF = "#5aa86a", NAVY = "#5f6f9e", BUN = "#e8ad74", TAN = "#e3c48d", ORG = "#f6a05c",
    TERRA = "#e8a06a", ICE = "#f3fafd", GLASS = "#e3f4f1", COOKIE = "#d9a871", ROOFG = "#74c3a0";
  const p = (d, f = "none", s = S) => `<path d="${d}" fill="${f}" ${s}/>`;
  const r = (x, y, w, h, f, rx = 0, s = S) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${s}/>`;
  const c = (x, y, rad, f, s = S15) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" ${s}/>`;
  const e = (x, y, rx, ry, f, s = S) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${s}/>`;
  const ln = (d, col = INK, w = 1.5) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (x, y, rad, f = INK) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}"/>`;
  const at = (x, y, rot, inner) => `<g transform="translate(${x} ${y}) rotate(${rot})">${inner}</g>`;
  const door = (x, w, h, f = WOOD, s = S) => p(`M${x - w / 2},0 V${-h + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w / 2},${-h + w / 2} V0Z`, f, s);
  const knob = (x, y) => dot(x, y, 1.4);
  const win = (x, y, w = 11, h = 11, f = SEA) => r(x, y, w, h, f, 2, S15) + ln(`M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}`, INK, 1);
  const rwin = (x, y, rad, f = SEA) => c(x, y, rad, f) + ln(`M${x},${y - rad} v${rad * 2} M${x - rad},${y} h${rad * 2}`, INK, 1);
  const cren = (x, y, w, f) => { let o = ""; const n = Math.round(w / 7.4); const cw = w / (n * 2 - 1); for (let i = 0; i < n; i++) o += `<rect x="${x + i * cw * 2}" y="${y - 6}" width="${cw}" height="7" fill="${f}" ${S15}/>`; return o; };
  const scal = (x0, x1, y, n, a, b, ry = 6) => { let o = ""; const w = (x1 - x0) / n; for (let i = 0; i < n; i++) o += `<path d="M${x0 + i * w},${y} a${w / 2},${ry} 0 0 0 ${w},0Z" fill="${i % 2 ? a : b}" ${S15}/>`; return o; };
  const bookRow = (x, y, cols, w = 4.6) => cols.map((col, i) => { const h = i % 3 === 1 ? 9 : 10.5; return `<rect x="${x + i * w}" y="${y - h}" width="${w}" height="${h}" fill="${col}" stroke="${INK}" stroke-width="1"/>`; }).join("");
  const openBook = (x, y, s = 1, f = YEL) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0,-4 Q-5,-7 -10,-5 V3 Q-5,1 0,4 Q5,1 10,3 V-5 Q5,-7 0,-4Z" fill="${f}" ${S15}/><path d="M0,-4 V4" stroke="${INK}" stroke-width="1.2"/></g>`;
  const moat = (isle = GRASS2, sea = SEA, rip = CREAM) => e(0, 5, 64, 16, sea) + ln(`M-40,12 q4,-3 8,0 M30,13 q4,-3 8,0 M-52,4 q3,-2 6,0`, rip, 1.6) + e(0, 0, 50, 9, isle);
  const bridge = (w = 10, f = WOOD, df = DK) => p(`M${-w},0 V-17 A${w},${w} 0 0 1 ${w},-17 V0Z`, df) + p(`M${-w},0 H${w} L${w + 3},17 H${-w - 3}Z`, f) + ln(`M${-w - .8},5.5 H${w + .8} M${-w - 1.8},11 H${w + 1.8}`, INK, 1.3);
  const cookie = (x, y, rad) => c(x, y, rad, COOKIE) + dot(x - rad * .35, y - rad * .25, rad * .17, DK) + dot(x + rad * .3, y - rad * .1, rad * .17, DK) + dot(x - rad * .05, y + rad * .4, rad * .17, DK);
  const carrot = (x) => `<g class="tw-carrot" transform="translate(${x} -3)"><path d="M0,-2 q-2,-7 -5,-8 M0,-2 q2,-8 5,-9 M0,-2 v-10" fill="none" stroke="${LEAF}" stroke-width="2" stroke-linecap="round"/><path d="M-3.5,0 a3.5,3.5 0 0 1 7,0Z" fill="${ORG}" ${S15}/></g>`;
  const blades = (y, fill = CREAM, hub = YEL, rot = 24) => { const b = (a) => `<g transform="rotate(${a})"><path d="M0,0 V-38" ${S}/><rect x="1" y="-38" width="11" height="25" fill="${fill}" ${S15}/><path d="M1,-30 h11 M1,-22 h11 M6.5,-38 v25" stroke="${INK}" stroke-width="1"/></g>`;
    return `<g transform="translate(0 ${y}) rotate(${rot})">${b(0)}${b(90)}${b(180)}${b(270)}<circle r="4.5" fill="${hub}" ${S}/></g>`; };
  const planter = (x0 = 19) => p(`M${x0},4 Q${x0},-4 ${x0 + 8},-4 H${x0 + 28} Q${x0 + 36},-4 ${x0 + 36},4Z`, "#b98a66");
  const scope = (x, y, rot, body = YEL, tip = CORAL, len = 30) => at(x, y, rot, r(-4, -5, len, 10, body, 2) + r(len - 8, -7, 7, 14, tip, 2));
  const wheel = (x, y, R) => `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="3 ${(2 * Math.PI * R / 9 - 3).toFixed(2)}"/>`
    + [0, 45, 90, 135].map(a => `<g transform="rotate(${a} ${x} ${y})">${ln(`M${x - R + 3},${y} H${x + R - 3}`, INK, 4.4)}${ln(`M${x - R + 3},${y} H${x + R - 3}`, WOODL, 1.6)}</g>`).join("")
    + `<circle cx="${x}" cy="${y}" r="${R - 3}" fill="none" stroke="${INK}" stroke-width="7.5"/><circle cx="${x}" cy="${y}" r="${R - 3}" fill="none" stroke="${WOOD}" stroke-width="3.8"/>` + c(x, y, 3.4, YEL);
  const stream = () => e(34, 3, 20, 4.5, SEA, S15) + ln("M22,4 q3,-2 6,0 M40,4.5 q3,-2 6,0", CREAM, 1.5);
  // a sun or moon that lights up at dusk and night (town-season.js lightMoons): the first shape inside is the body,
  // anything after it (craters) goes a warmer yellow; cx, cy is where its flat halo rings grow from
  const moonG = (cx, cy, inner) => `<g class="tw-moon" data-cx="${cx}" data-cy="${cy}">${inner}</g>`;
  const crescent = (x, y, s = 1, f = YEL) => `<path transform="translate(${x} ${y}) scale(${s})" d="M2,-8 A8,8 0 1 0 8,3 A6.5,6.5 0 0 1 2,-8Z" fill="${f}" stroke="${INK}" stroke-width="${1.5 / s}" stroke-linejoin="round"/>`;

  // ------------------------------------------------------------------ CASTLE
  function kit(o) {
    const st = o.stone || STONE, tw = o.tower || "#e6dccb", wf = o.win || SOFT;
    return (o.base || moat(o.isle, o.sea, o.rip)) + (o.under || "")
      + r(-10, -76, 20, 34, st) + cren(-12, -76, 24, st) + r(-3, -66, 6, 10, wf, 3, S15)
      + r(-24, -46, 48, 46, st) + cren(-26, -46, 52, st)
      + [-36, 36].map((x, i) => r(x - 10, -54, 20, 54, tw) + o.top(x, i) + (o.twin ? o.twin(x, i) : r(x - 3, -42, 6, 10, wf, 3, S15))).join("")
      + ln("M-16,-30 h8 M10,-36 h8 M-18,-12 h7 M12,-14 h7", o.brick || "#d2c6b2", 2)
      + (o.deco || "") + bridge(10, o.plank, o.door);
  }
  function frostyCastle() {
    return kit({ stone: ICE, tower: "#dceff8", brick: "#c5e2f0", isle: CREAM, sea: "#cfeaf6", win: "#7fa8c9",
      top: (x) => p(`M${x - 14},-54 L${x},-80 L${x + 14},-54Z`, BLUE) + p(`M${x - 5.4},-70 L${x},-80 L${x + 5.4},-70 q-2.7,3 -5.4,0 q-2.7,3 -5.4,0Z`, CREAM, S15),
      deco: star(-15, -24, 5, CREAM) + star(15, -26, 4, CREAM) + c(-52, 3, 5, CREAM) + c(-52, -5, 3.6, CREAM) + dot(-50.5, -5, 1, CORAL) });
  }
  function gemPalace() {
    const gem = (x, f) => p(`M${x - 10},-54 V-66 L${x},-80 L${x + 10},-66 V-54Z`, f) + ln(`M${x - 10},-66 L${x},-61 L${x + 10},-66 M${x},-61 V-54`, INK, 1.2) + ln(`M${x - 6},-64 L${x - 2},-72`, CREAM, 1.6);
    return kit({ stone: "#fff6e6", tower: "#fdebd0", brick: "#ecd6b6",
      top: (x, i) => gem(x, i ? TEAL : CORAL),
      deco: p("M-6.5,-37 L-3.5,-42 H3.5 L6.5,-37 L0,-30Z", YEL, S15) + ln("M-6.5,-37 H6.5", INK, 1) + star(-58, -44, 4, CREAM) + star(58, -34, 3.5, CREAM) });
  }
  function starKeep() {
    return kit({ tower: CREAM, sea: NAVY, rip: YEL, isle: "#e6ddcf",
      under: dot(-30, 3, 3, "#d2c6b2") + dot(34, 2, 2.4, "#d2c6b2") + dot(-18, 6, 1.8, "#d2c6b2"),
      top: (x) => p(`M${x - 10},-18 L${x - 17},0 H${x - 10}Z`, YEL) + p(`M${x + 10},-18 L${x + 17},0 H${x + 10}Z`, YEL) + p(`M${x - 10},-54 Q${x - 9},-70 ${x},-80 Q${x + 9},-70 ${x + 10},-54Z`, CORAL) + r(x - 10, -27, 20, 4, TEAL, 0, S15),
      twin: (x) => c(x, -40, 4.5, SEA),
      deco: star(-15, -24, 5, YEL) + c(14, -25, 4.2, CORAL) + ln("M7,-23.5 Q14,-26 21,-26.5", INK, 1.2) });
  }
  function blockCastle() {
    return moat()
      + r(-42, -24, 24, 24, CORAL, 2) + c(-30, -12, 5, CREAM) + r(-39, -46, 18, 22, CREAM, 1) + r(-33, -40, 6, 9, SOFT, 3, S15) + p("M-43,-46 L-30,-66 L-17,-46Z", TEAL)
      + r(18, -24, 24, 24, TEAL, 2) + c(30, -12, 5, YEL) + r(21, -46, 18, 22, CREAM, 1) + r(27, -40, 6, 9, SOFT, 3, S15) + p("M17,-46 L30,-66 L43,-46Z", CORAL)
      + p("M-9,0 V-13 A9,9 0 0 1 9,-13 V0Z", DK) + p("M-18,0 V-30 H18 V0 H9 V-13 A9,9 0 0 0 -9,-13 V0Z", YEL)
      + r(-13, -54, 26, 24, BLUE, 2) + star(0, -42, 6.5, YEL) + r(-18, -60, 36, 6, WOODL, 2)
      + p("M-9,0 H9 L12,17 H-12Z", WOODL) + ln("M-9.8,5.5 H9.8 M-10.8,11 H10.8", INK, 1.3);
  }
  function rookCastle() {
    const pawn = (x, f) => r(x - 10, -6, 20, 6, f, 2) + p(`M${x - 7},-6 Q${x - 3},-16 ${x - 4},-27 H${x + 4} Q${x + 3},-16 ${x + 7},-6Z`, f) + e(x, -28, 8, 3, f, S15) + c(x, -38, 8.5, f, S);
    const ST = "#fff6e6";
    return moat("#f1d89c") + p("M-34,-3 h9 l-1,5 h-9Z M-14,3 h9 l-1,5 h-9Z M22,-3 h9 l1,5 h-9Z M8,3 h9 l1,5 h-9Z", "#dcc07c", "")
      + pawn(-40, "#b07a52") + pawn(40, ST)
      + r(-22, -7, 44, 7, ST, 2) + p("M-16,-7 L-11,-50 H11 L16,-7Z", ST) + r(-15, -57, 30, 7, ST, 2) + r(-17, -72, 34, 15, ST) + cren(-18, -72, 36, ST)
      + r(-3, -46, 6, 10, SOFT, 3, S15) + ln("M-13,-64 h6 M7,-64 h6", "#ecd6b6", 2) + bridge(7);
  }
  function cardCastle() {
    const card = (x1, y1, x2, y2, f) => ln(`M${x1},${y1} L${x2},${y2}`, INK, 7) + ln(`M${x1},${y1} L${x2},${y2}`, f, 4);
    const A = (x, y0, a, b) => card(x - 13, y0, x - 1.5, y0 - 27, a) + card(x + 13, y0, x + 1.5, y0 - 27, b);
    return moat()
      + A(-30, -1, CORAL, CREAM) + A(0, -1, TEAL, CREAM) + A(30, -1, CREAM, CORAL)
      + card(-33, -32, 33, -32, CREAM)
      + A(-15, -36, CREAM, TEAL) + A(15, -36, CORAL, CREAM)
      + card(-19, -67, 19, -67, CREAM)
      + at(-50, 4, -12, r(-6, -17, 12, 17, CREAM, 2, S15) + heart(0, -9, .8, CORAL)) + at(50, 4, 12, r(-6, -17, 12, 17, CREAM, 2, S15) + p("M0,-13 l3.5,4.5 l-3.5,4.5 l-3.5,-4.5Z", CORAL, S15))
      + p("M-9,2 H9 L12,17 H-12Z", CREAM) + heart(0, 9, 1.2, CORAL);
  }
  function clockKeep() {
    return moat()
      + [-36, 36].map(x => r(x - 10, -44, 20, 44, "#e6dccb") + p(`M${x - 14},-44 L${x},-66 L${x + 14},-44Z`, TEAL) + flag(x, -66, YEL, 9) + r(x - 3, -34, 6, 10, SOFT, 3, S15)).join("")
      + r(-26, -30, 52, 30, STONE) + cren(-27, -30, 54, STONE)
      + r(-16, -70, 32, 70, STONE) + cren(-18, -70, 36, STONE)
      + c(0, -48, 11.5, CREAM, S) + ln("M0,-57 v2 M0,-41 v2 M-9,-48 h2 M7,-48 h2", INK, 1.3) + ln("M0,-48 V-55 M0,-48 L5,-45", INK, 1.8) + dot(0, -48, 1.4, CORAL)
      + r(-24, -22, 5, 9, SOFT, 2.5, S15) + r(19, -22, 5, 9, SOFT, 2.5, S15) + bridge(8);
  }
  function treeFort() {
    return moat()
      + p("M-11,0 Q-8,-22 -12,-40 H12 Q8,-22 11,0Z", WOOD)
      + at(31, -62, 15, ln("M0,0 V-15", INK, 2) + p("M0,-15 L9,-12 L0,-8.5Z", CORAL, S15))
      + p("M-40,-36 Q-50,-52 -34,-62 Q-28,-76 -8,-72 Q0,-78 10,-72 Q30,-76 34,-62 Q50,-50 40,-36 Q20,-28 0,-32 Q-20,-28 -40,-36Z", GRN)
      + ln("M-30,-58 q4,-7 12,-8", CREAM, 1.8)
      + rwin(-22, -48, 5.5, YEL) + rwin(22, -48, 5.5, YEL)
      + ln("M-13,-70 L-8,-63 M13,-70 L8,-63", INK, 2)
      + ln("M-19,-75 V-85 M-6.5,-75 V-85 M6.5,-75 V-85 M19,-75 V-85 M-20,-85 H20", INK, 2)
      + r(-22, -76, 44, 6, WOODL, 2)
      + bridge(6.5);
  }
  function pagodaPalace() {
    const roof = (cx, y, hw, f) => p(`M${cx - hw - 8},${y + 2} Q${cx - hw},${y - 2} ${cx - hw + 5},${y - 12} H${cx + hw - 5} Q${cx + hw},${y - 2} ${cx + hw + 8},${y + 2} L${cx + hw + 3},${y + 5} H${cx - hw - 3}Z`, f);
    return e(4, 5, 64, 15, SEA) + ln("M-38,12 q4,-3 8,0 M34,13 q4,-3 8,0", CREAM, 1.6) + e(4, 0, 54, 9, GRASS2)
      + r(-18, -30, 36, 30, WALL) + r(-13, -58, 26, 16, WALL) + r(-8, -84, 16, 14, WALL)
      + r(-9, -54, 6, 8, YEL, 1, S15) + r(3, -54, 6, 8, YEL, 1, S15) + r(-3, -81, 6, 8, YEL, 1, S15)
      + roof(0, -30, 20, CORAL) + roof(0, -58, 13, CORAL) + roof(0, -84, 9, CORAL)
      + ln("M0,-96 V-102", INK, 2) + c(0, -105, 3.2, YEL)
      + r(18, -40, 32, 40, "#e6dccb") + cren(16, -40, 36, "#e6dccb") + c(34, -20, 7, SEA)
      + bridge(7, WOOD, DK);
  }
  function cloudCastle() {
    return kit({ stone: "#fff6e6", tower: "#fdebd0", brick: "#ecd6b6", plank: CREAM,
      base: p("M-52,19 Q-67,19 -66,8 Q-65,-3 -51,-2 Q-46,-9 -36,-6 H36 Q46,-9 51,-2 Q65,-3 66,8 Q67,19 52,19Z", CREAM) + ln("M-44,11 q5,-4 10,0 M32,12 q5,-4 10,0", "#e6dccb", 1.8),
      top: (x) => p(`M${x - 14},-54 L${x},-80 L${x + 14},-54Z`, YEL) + flag(x, -80, CORAL, 10),
      deco: heart(0, -35, 1.4) + star(-59, -34, 4, YEL) + star(59, -46, 3.5, YEL) });
  }
  // five plain, classic castles
  function gatehouseCastle() {
    const TW = "#e6dccb";
    const gt = (x) => r(x - 9, -52, 18, 52, TW) + r(x - 11, -59, 22, 8, TW, 1) + cren(x - 11.5, -59, 23, TW) + r(x - 2.5, -42, 5, 9, SOFT, 2.5, S15) + r(x - 2.5, -24, 5, 9, SOFT, 2.5, S15);
    return moat()
      + r(-46, -28, 92, 28, STONE) + cren(-47, -28, 94, STONE)
      + r(-13, -76, 26, 40, STONE) + cren(-15, -76, 30, STONE) + r(-3, -66, 6, 10, SOFT, 3, S15)
      + r(-12, -40, 24, 40, STONE) + cren(-13, -40, 26, STONE)
      + gt(-20) + gt(20)
      + ln("M-40,-16 h7 M33,-12 h7", "#d2c6b2", 2)
      + p("M-5,-36 h10 v6 q0,5 -5,7 q-5,-2 -5,-7Z", YEL, S15)
      + bridge(8) + ln("M-3.5,-24 V-1 M3.5,-24 V-1 M-7.5,-9 H7.5 M-7.5,-17 H7.5", "#b98a66", 1.3);
  }
  function oldKeep() {
    const TW = "#e6dccb";
    const bart = (x) => p(`M${x - 7},-30 L${x},-21 L${x + 7},-30Z`, TW) + r(x - 7, -52, 14, 22, TW) + p(`M${x - 10},-52 L${x},-71 L${x + 10},-52Z`, TEAL) + r(x - 2.2, -46, 4.4, 8, SOFT, 2.2, S15);
    return moat()
      + r(-17, -64, 34, 64, STONE) + r(-20, -72, 40, 9, STONE, 1) + cren(-20.5, -72, 41, STONE)
      + r(-3, -54, 6, 10, SOFT, 3, S15) + ln("M-12,-42 h7 M6,-50 h7 M-13,-30 h6", "#d2c6b2", 2)
      + bart(-24) + bart(24)
      + r(-42, -22, 84, 22, TW) + cren(-43, -22, 86, TW)
      + ln("M-34,-10 h7 M26,-13 h7", "#cfc2ad", 2)
      + bridge(8);
  }
  function storybookCastle() {
    const ST = "#fff6e6", TW = "#fdebd0";
    return moat()
      + r(-12, -72, 24, 30, ST) + cren(-14, -72, 28, ST) + r(-3, -63, 6, 10, SOFT, 3, S15)
      + r(-26, -44, 54, 44, ST) + cren(-27, -44, 56, ST)
      + r(-45, -70, 18, 70, TW) + p("M-49,-70 L-36,-98 L-23,-70Z", CORAL) + flag(-36, -98, YEL, 10) + r(-39, -58, 6, 10, SOFT, 3, S15) + r(-39, -34, 6, 10, SOFT, 3, S15)
      + r(27, -48, 18, 48, TW) + p("M23,-48 L36,-72 L49,-48Z", CORAL) + flag(36, -72, YEL, 10) + r(33, -36, 6, 10, SOFT, 3, S15)
      + ln("M-16,-30 h8 M10,-34 h8 M12,-12 h7", "#ecd6b6", 2)
      + rwin(0, -34, 5, SEA)
      + bridge(9);
  }
  function hilltopCastle() {
    const TW = "#e6dccb";
    return moat()
      + p("M-45,0 Q-42,-22 -24,-25 H24 Q42,-22 45,0Z", "#b9dd9c")
      + ln("M0,0 q-9,-6 0,-12 q8,-6 1,-12", INK, 7.5) + ln("M0,0 q-9,-6 0,-12 q8,-6 1,-12", "#f6e7c6", 4.5)
      + `<g transform="translate(0 -24)">`
      + r(-9, -52, 18, 24, STONE) + cren(-11, -52, 22, STONE) + r(-2.5, -45, 5, 8, SOFT, 2.5, S15)
      + r(-20, -30, 40, 30, STONE) + cren(-21, -30, 42, STONE)
      + [-27, 27].map(x => r(x - 8, -36, 16, 36, TW) + p(`M${x - 11},-36 L${x},-56 L${x + 11},-36Z`, TEAL) + flag(x, -56, YEL, 9) + r(x - 2.5, -27, 5, 8, SOFT, 2.5, S15)).join("")
      + p("M-6.5,0 V-11 A6.5,6.5 0 0 1 6.5,-11 V0Z", DK)
      + `</g>`
      + p("M-8,2 H8 L11,17 H-11Z", WOOD) + ln("M-8.8,7 H8.8 M-9.8,12 H9.8", INK, 1.3);
  }
  function bannerFort() {
    const ST = "#eaeef0", TW = "#dbe2e5";
    const ban = (x, y, f) => p(`M${x - 5},${y} h10 v15 l-5,-4 l-5,4Z`, f, S15) + dot(x, y + 5.5, 1.7, YEL);
    return moat()
      + r(-13, -74, 26, 36, ST) + cren(-15, -74, 30, ST)
      + r(-26, -42, 52, 42, ST) + cren(-27, -42, 54, ST)
      + [-36, 36].map(x => r(x - 11, -58, 22, 58, TW) + cren(x - 12, -58, 24, TW) + flag(x, -64, CORAL, 12) + ban(x, -46, CORAL) + r(x - 2.5, -22, 5, 9, SOFT, 2.5, S15)).join("")
      + ban(0, -66, TEAL)
      + ln("M-20,-30 h7 M13,-34 h7 M-21,-12 h6 M14,-14 h6", "#c6d0d4", 2)
      + bridge(9) + ln("M-4,-25 V-1 M4,-25 V-1 M-8.5,-9 H8.5 M-8.5,-17 H8.5", "#b98a66", 1.3);
  }

  // ------------------------------------------------------------- OBSERVATORY
  function rocketPad() {
    return r(-36, -4, 72, 4, STONE, 2)
      + r(-31, -46, 7, 42, STONE, 0, S15) + ln("M-31,-4 l7,-8 l-7,-8 l7,-8 l-7,-8 l7,-8", INK, 1.2) + r(-24, -41, 14, 4, YEL, 0, S15)
      + p("M-8,-26 L-19,-4 H-8Z", CORAL) + p("M12,-26 L23,-4 H12Z", CORAL)
      + r(-4, -8, 12, 4, SOFT, 1, S15)
      + p("M-9,-8 Q-12,-40 2,-70 Q16,-40 13,-8Z", CREAM) + p("M-4.87,-51.82 Q-2.2,-61 2,-70 Q6.2,-61 8.87,-51.82Z", CORAL)
      + c(2, -34, 5.5, SEA, S)
      + r(22, -18, 22, 14, WALL) + r(20, -22, 26, 5, TEAL, 2, S15) + r(29, -13, 7, 9, WOOD, 0, S15) + ln("M38,-22 v-7", INK, 1.5) + c(38, -31, 2.2, YEL)
      + star(-37, -62, 5) + star(30, -54, 4, CREAM) + star(-16, -72, 3.5, CREAM);
  }
  function moonDome() {
    return scope(12, -58, -38, TEAL, CORAL, 26)
      + moonG(0, -40, c(0, -40, 26, "#fff1c4", S) + dot(-10, -48, 5, "#ecd9a0") + dot(9, -36, 4, "#ecd9a0") + dot(5, -55, 3, "#ecd9a0") + dot(-15, -31, 2.5, "#ecd9a0"))
      + r(-22, -15, 44, 15, WALL) + r(-26, -18, 52, 5, TEAL, 2.5, S15)
      + door(0, 11, 11, WOOD) + c(-13, -6, 2.8, SEA) + c(13, -6, 2.8, SEA)
      + star(-36, -62, 5) + star(40, -28, 4, CREAM) + star(-38, -34, 3.2, CREAM);
  }
  function planetarium() {
    return p("M-36,-18 A36,32 0 0 1 36,-18Z", BLUE)
      + dot(-18, -32, 1.8, CREAM) + dot(-4, -42, 1.8, CREAM) + dot(12, -36, 1.8, CREAM) + dot(23, -26, 1.5, CREAM) + dot(-27, -24, 1.5, CREAM) + dot(2, -28, 1.4, YEL)
      + r(-40, -20, 80, 20, WALL) + r(-42, -23, 84, 5, STONE, 2, S15)
      + [-31, -18, 13, 26].map(x => r(x, -18, 5, 18, CREAM, 0, S15)).join("") + door(0, 12, 14, WOOD)
      + ln("M0,-50 V-57", INK, 2) + c(0, -64, 7.5, YEL, S)
      + `<ellipse cx="0" cy="-64" rx="13.5" ry="3.6" transform="rotate(-18 0 -64)" fill="none" stroke="${INK}" stroke-width="4.4"/><ellipse cx="0" cy="-64" rx="13.5" ry="3.6" transform="rotate(-18 0 -64)" fill="none" stroke="${CORAL}" stroke-width="1.8"/>`
      + star(-38, -50, 4.5, CREAM) + star(40, -46, 5);
  }
  function starTower() {
    return r(14, -16, 24, 16, WALL) + p("M12,-16 A14,12 0 0 1 40,-16Z", MINT) + c(26, -8, 3, SEA)
      + p("M-14,0 L-10,-44 H10 L14,0Z", WALL) + r(-3, -36, 6, 9, SEA, 3, S15)
      + scope(4, -55, -30, YEL, CORAL, 22)
      + p("M-11,-49 A11,11 0 0 1 11,-49Z", MINT) + r(-15, -49, 30, 5, TEAL, 2, S15)
      + ln("M0,-60 V-63", INK, 2) + star(0, -70, 8, YEL)
      + door(0, 10, 13, WOOD)
      + star(-30, -50, 5, CREAM) + star(-24, -68, 3.5) + star(40, -38, 4, CREAM);
  }
  function radioDish() {
    return r(-24, -22, 48, 22, WALL) + r(-28, -26, 56, 6, TEAL, 3, S15)
      + door(-11, 10, 14, WOOD) + r(3, -17, 15, 9, SEA, 2, S15) + ln("M5,-12 h3 l2,-3 l2,5 l2,-2 h2", INK, 1)
      + p("M-5,-26 L0,-42 L5,-26Z", STONE)
      + at(0, -45, 32, p("M-24,0 A24,14 0 0 0 24,0Z", CREAM) + e(0, 0, 24, 4.5, MINT, S15) + ln("M0,0 V-15", INK, 1.8) + c(0, -17, 3, CORAL))
      + ln("M22,-68 q6,3 6,9 M27,-74 q10,4 10,15", CORAL, 2)
      + star(-34, -52, 5) + star(-18, -68, 3.5, CREAM) + star(40, -30, 4, CREAM);
  }
  function midnightDome() {
    return r(-23, -26, 46, 26, WALL) + p("M-25,-26 A25,25 0 0 1 25,-26Z", NAVY)
      + dot(-15, -35, 1.7, YEL) + dot(-8, -45, 1.5, CREAM) + dot(-19, -29, 1.3, CREAM) + dot(18, -33, 1.6, CREAM)
      + p("M-3,-50 Q2,-40 4,-26 H12 Q11,-42 5,-50Z", YEL, S15)
      + scope(9, -40, -38, CREAM, TEAL)
      + r(-27, -28, 54, 5, YEL, 2.5, S15) + door(0, 12, 18, WOOD)
      + c(-14, -13, 3.5, YEL) + c(14, -13, 3.5, YEL)
      + crescent(-36, -56, 1) + star(38, -22, 4.5, CREAM) + star(-14, -68, 3.5, CREAM);
  }
  function saucer() {
    return ln("M-18,-14 L-26,0 M18,-14 L26,0", INK, 2) + ln("M-30,0 h8 M22,0 h8", INK, 2.6)
      + p("M-17,-26 A17,17 0 0 1 17,-26Z", SEA) + ln("M-9,-33 q3,-5 8,-6", CREAM, 1.6)
      + ln("M0,-43 V-51", INK, 1.8) + c(0, -54, 3, CORAL)
      + e(0, -21, 40, 10, TEAL)
      + c(-25, -19, 2.8, YEL) + c(-9, -15.5, 2.8, YEL) + c(9, -15.5, 2.8, YEL) + c(25, -19, 2.8, YEL)
      + p("M-6,-12 H6 L9,0 H-9Z", CREAM) + ln("M-7,-8 H7 M-8,-4 H8", INK, 1)
      + star(-36, -52, 5) + star(36, -50, 4, CREAM) + star(-20, -68, 3.5, CREAM);
  }
  function sunMoonHouse() {
    return ln("M-28,-40 h-6 M-25.5,-52 l-5,-3.5 M-25.5,-28 l-5,3.5 M-17,-61 l-3.5,-5 M-6,-66.5 l-1,-6", CORAL, 2.4)
      + moonG(0, -40, p("M0,-64 A24,24 0 0 0 0,-16Z", YEL)) + p("M0,-64 A24,24 0 0 1 0,-16Z", NAVY)
      + moonG(9, -48, crescent(10, -47, .8, CREAM)) + dot(7, -56, 1.3, CREAM) + dot(19, -38, 1.3, CREAM)
      + r(-26, -28, 52, 28, WALL) + r(-30, -32, 60, 6, TEAL, 3, S15)
      + door(0, 12, 17, WOOD) + c(-15, -13, 4.2, YEL) + c(15, -13, 4.2, NAVY)
      + star(38, -58, 4.5, CREAM) + star(42, -36, 3.2);
  }
  function igloo() {
    return scope(6, -30, -40, YEL, CORAL, 30)
      + e(0, 0, 42, 4.5, CREAM, S15)
      + p("M-30,0 A30,30 0 0 1 30,0Z", ICE)
      + ln("M-28.3,-10 H28.3 M-22.4,-20 H22.4 M-14,-10 v-10 M14,-10 v-10 M0,-20 v-10 M-21,0 v-10 M21,0 v-10", "#b9d9ea", 1.5)
      + p("M-11,0 V-11 A11,11 0 0 1 11,-11 V0Z", "#dceff8") + door(0, 13, 14, DK, S15)
      + star(-32, -44, 6) + star(-12, -58, 4, CREAM) + star(40, -24, 4, CREAM);
  }
  function stargazerDeck() {
    return r(-24, -30, 5, 30, WOOD, 0, S15) + r(19, -30, 5, 30, WOOD, 0, S15)
      + r(-15, -25, 30, 25, WALL) + door(0, 11, 15, WOOD) + ln("M-15,-25 H15", INK, 1.5)
      + ln("M-8,-34 L1,-50 L10,-34 M1,-50 V-36", INK, 1.8)
      + at(1, -52, -35, r(-12, -5, 32, 10, YEL, 2) + r(16, -7, 7, 14, CORAL, 2) + r(-15, -3.5, 4, 7, TEAL, 1, S15))
      + ln("M-26,-34 V-46 M26,-34 V-46 M-26,-46 H26 M-13,-34 V-46 M13,-34 V-46", INK, 2) + p("M-26,-46 V-57 L-17,-54 L-26,-50.5", TEAL, S15)
      + r(-29, -35, 58, 6, WOODL, 2)
      + star(-38, -64, 5) + star(-12, -72, 3.5, CREAM) + star(42, -34, 4.5, CREAM);
  }
  function crescentCabin() {
    return r(-13, -4, 26, 4, STONE, 2)
      + moonG(-4, -36, p("M-0.4,-70 A34,34 0 1 0 33.1,-28.1 A28,28 0 1 1 -0.4,-70Z", YEL))
      + scope(15, -40, -42, TEAL, CORAL, 20)
      + r(0, -34, 20, 16.5, WALL) + p("M-4,-33 L10,-46 L24,-33Z", CORAL)
      + r(3.5, -28, 6, 10.5, WOOD, 0, S15) + c(14.5, -26, 2.8, SEA)
      + star(-38, -64, 5, CREAM) + star(40, -66, 4) + star(42, -12, 3.5, CREAM);
  }

  // --------------------------------------------------------- WINDMILL GARDEN
  function tulipMill() {
    const tulip = (x, f) => `<g transform="translate(${x} -3)">${ln("M0,0 V-9 M0,-3 q4,-1 5,-5", LEAF, 2)}${p("M-3.5,-9 v-6 l2,2.5 l1.5,-3.5 l1.5,3.5 l2,-2.5 v6 q-3.5,4 -7,0Z", f, S15)}</g>`;
    return planter() + tulip(27, CORAL) + tulip(37, YEL) + tulip(47, CREAM)
      + p("M-17,0 L-11,-50 H11 L17,0Z", MINT) + r(-15.5, -27, 31, 4.5, CREAM, 2, S15)
      + p("M-13,-50 Q0,-74 13,-50Z", TEAL) + door(0, 12, 14, CORAL) + c(0, -37, 4.2, CREAM)
      + blades(-54, YEL, CORAL);
  }
  function greenhouse() {
    return r(-30, -7, 60, 7, TERRA, 1)
      + p("M-28,-7 V-36 L1,-62 L30,-36 V-7Z", MINT)
      + p("M-24,-7 q0,-14 6.5,-14 q6.5,0 6.5,14Z", GRN, S15) + p("M13,-7 q0,-17 7,-17 q7,0 7,17Z", GRN, S15) + dot(-18, -17, 2.2, CORAL) + dot(17, -19, 2.2, YEL) + dot(23, -14, 2.2, CORAL)
      + ln("M-28,-36 H30 M-13.5,-7 V-49 M15.5,-7 V-49 M1,-62 V-36", INK, 1.6)
      + r(-6, -24, 14, 24, CREAM, 1) + r(-3, -21, 8, 9, SEA, 1, S15) + knob(5, -8)
      + c(1, -65, 3, YEL)
      + mv("mv-sway", 43, -9, p("M43,-9 q-8,-7 -4.5,-16 q4.5,5 4.5,16 q0,-12 5.5,-15 q3.5,8 -5.5,15Z", GRN, S15)) + p("M37,0 l-1.5,-9 h14 l-1.5,9Z", TERRA, S15);
  }
  function waterMill() { // thatched cottage
    return stream()
      + r(-23, -62, 8, 18, STONE) + puff(-22, -66, .8)
      + r(-26, -28, 40, 28, WALL)
      + p("M-32,-26 Q-28,-56 -6,-58 Q16,-56 20,-26Z", "#ffd98a") + ln("M-20,-34 q3,3 6,0 M-7,-47 q3,3 6,0 M5,-36 q3,3 6,0", "#d9a94e", 1.5)
      + door(-15, 11, 16, TEAL) + knob(-12, -7)
      + win(-3, -22, 10, 10) + r(-4.5, -12, 13, 3.6, WOOD, 1, S15) + dot(-1.5, -13.5, 1.7, CORAL) + dot(2, -14, 1.7, YEL) + dot(5.5, -13.5, 1.7, CORAL)
      + wheel(35, -16, 16);
  }
  function stoneMill() {
    return stream()
      + p("M-22,0 L-18,-44 H14 L18,0Z", STONE) + ln("M-13,-12 h7 M3,-22 h7 M-11,-38 h6 M6,-8 h6", "#d2c6b2", 2)
      + p("M-24,-43 L-2,-72 L20,-43Z", TEAL) + flag(-2, -72, CORAL, 9)
      + door(-4, 12, 17, WOOD) + knob(-1, -8) + rwin(-2, -31, 4.6)
      + wheel(34, -17, 17);
  }
  function timberMill() {
    return stream()
      + r(-24, -40, 38, 40, WALL)
      + ln("M-24,-21 H14 M-24,-39 L-15,-21 M14,-39 L5,-21", WOOD, 2.6)
      + p("M-30,-38 L-5,-72 L20,-38Z", CORAL) + c(-5, -50, 4, YEL)
      + door(-13, 11, 16, WOOD) + knob(-10, -7) + win(-1, -17, 10, 10)
      + wheel(36, -18, 17);
  }
  function lanternPavilion() {
    const lant = (x) => mv("mv-swing", x, -34, ln(`M${x},-34 v4`, INK, 1.5) + e(x, -24.5, 4.2, 5.6, CORAL, S15) + ln(`M${x - 2.4},-30 h4.8 M${x - 2.4},-19 h4.8`, YEL, 2), x > 0 ? "-1.8s" : "");
    const roof = (y, hw, f) => p(`M${-hw - 10},${y + 2} Q${-hw},${y - 2} ${-hw + 6},${y - 16} H${hw - 6} Q${hw},${y - 2} ${hw + 10},${y + 2} L${hw + 4},${y + 6} H${-hw - 4}Z`, f);
    return `<g transform="translate(4 0)">` + r(-26, -5, 52, 5, STONE, 2)
      + ln("M-17,-15 H17 M-9,-15 V-5 M9,-15 V-5", INK, 1.5)
      + r(-21, -38, 5, 33, CORAL, 0, S15) + r(16, -38, 5, 33, CORAL, 0, S15)
      + ln("M0,-38 V-33", INK, 1.5) + e(0, -24, 8, 9.5, YEL, S) + ln("M-4.5,-33.5 h9 M-4.5,-14.5 h9", CORAL, 2.6) + ln("M0,-31 V-17", "#e9c25e", 1.2)
      + r(-8, -66, 16, 12, WALL, 0, S15) + roof(-38, 22, ROOFG) + roof(-62, 9, ROOFG)
      + ln("M0,-78 V-81", INK, 2) + c(0, -83, 3.2, YEL)
      + lant(-28) + lant(28) + `</g>`;
  }
  function carrotHouse() {
    return mv("mv-sway", 0, -55, p("M0,-55 Q-18,-70 -13,-92 Q-2,-78 0,-55Z", "#7fc79a") + p("M0,-55 Q18,-70 13,-92 Q2,-78 0,-55Z", "#7fc79a") + p("M0,-55 Q-7,-80 0,-98 Q7,-80 0,-55Z", GRN))
      + p("M-22,0 Q-27,-42 -16,-54 Q0,-64 16,-54 Q27,-42 22,0Z", ORG)
      + ln("M-22,-38 h9 M12,-28 h10 M-21,-14 h7 M10,-48 h8", "#d9813f", 1.8)
      + door(0, 13, 18, WOOD) + knob(3.5, -8) + rwin(0, -35, 5.5)
      + p("M27,4 Q27,-4 34,-4 H47 Q54,-4 54,4Z", "#b98a66") + carrot(35) + carrot(46);
  }
  function moonGate() {
    const stalk = (x, h) => ln(`M${x},0 V${-h}`, INK, 5.5) + ln(`M${x},0 V${-h}`, GRN, 2.8) + ln(`M${x - 2.6},${-h * .33} h5.2 M${x - 2.6},${-h * .66} h5.2`, INK, 1.1);
    const tile = (x) => r(x - 4, -31, 8, 11, CREAM, 2, S15) + dot(x, -27.5, 1.8, CORAL) + ln(`M${x - 1.8},-23.5 h3.6`, LEAF, 1.8);
    return `<g transform="translate(2 0)">` + mv("mv-sway", 41, 0, stalk(38, 58) + stalk(45, 44) + p("M38,-58 q7,-7 12,-1 q-6,3 -12,1Z", GRN, S15) + p("M45,-44 q4,-7 5,-11 q-7,3 -5,11Z", GRN, S15))
      + r(-28, -42, 56, 42, CREAM)
      + p("M-35,-41 Q-30,-44 -28,-53 H28 Q30,-44 35,-41 L32,-37 H-32Z", TEAL)
      + c(0, -18, 15, "#dff0fb", S) + p("M-13.9,-12.5 A15,15 0 0 0 13.9,-12.5 Q0,-17 -13.9,-12.5Z", GRASS2, S15)
      + r(-1.3, -15, 2.6, 6, WOOD, 0, S15) + c(0, -20, 5.2, GRN)
      + tile(-21.5) + tile(21.5) + `</g>`;
  }
  function wateringCan() {
    const fl = (x, y, f) => ln(`M${x},-42 V${y}`, LEAF, 2) + c(x, y, 4.8, f) + dot(x, y, 1.9, f === YEL ? DK : YEL);
    const drop = (x, y) => p(`M${x},${y} q-3,5 0,6.5 q3,-1.5 0,-6.5Z`, SEA, S15);
    return fl(-8, -60, CREAM) + fl(3, -70, YEL) + fl(13, -58, CORAL)
      + ln("M-18,-34 Q-38,-34 -36,-18 Q-34,-6 -18,-8", INK, 7) + ln("M-18,-34 Q-38,-34 -36,-18 Q-34,-6 -18,-8", TEAL, 3.4)
      + p("M21,-16 L41,-39 L47,-33 L21,-3Z", TEAL) + at(44.5, -36.5, 45, e(0, 0, 8.5, 3.4, YEL, S15))
      + mv("mv-drip", 50, -27, drop(50, -27)) + mv("mv-drip", 51, -15, drop(51, -15), "-1.3s")
      + r(-18, -42, 40, 42, TEAL, 5) + r(-20, -45, 44, 6, MINT, 3, S15)
      + door(2, 13, 18, WOOD) + knob(5.5, -8) + c(2, -29, 5, CREAM);
  }
  function flowerPot() {
    let pet = ""; for (let i = 0; i < 10; i++) pet += `<ellipse cx="0" cy="-12" rx="4" ry="6" transform="translate(0 -76) rotate(${i * 36})" fill="${YEL}" ${S15}/>`;
    return mv("mv-sway", 0, -38, ln("M0,-38 V-66", INK, 5.5) + ln("M0,-38 V-66", LEAF, 2.8)
      + p("M0,-46 q-12,-9 -17,1 q9,5 17,-1Z", GRN, S15) + p("M0,-52 q12,-9 17,1 q-9,5 -17,-1Z", GRN, S15)
      + pet + c(0, -76, 7.5, DK))
      + ln("M-19,-39 q-1,-6 -5,-8 M-19,-39 q1,-6 5,-8 M19,-39 q-1,-6 -5,-8 M19,-39 q1,-6 5,-8", LEAF, 2)
      + p("M-22,0 L-26,-30 H26 L22,0Z", TERRA) + r(-29, -39, 58, 10, TERRA, 3)
      + door(0, 13, 18, TEAL) + knob(3.5, -8) + c(-14, -17, 4, SEA) + c(14, -17, 4, SEA);
  }
  function pumpkinCottage() {
    return p("M-1,-45 Q-2,-56 6,-59 L10,-54 Q5,-52 7,-45Z", "#7fc79a")
      + mv("mv-sway", 7, -56, ln("M7,-56 q11,-5 14,3 q1,6 -5,4", LEAF, 2) + p("M17,-50 q9,-8 15,0 q-7,6 -15,0Z", GRN, S15))
      + e(3, -24, 31, 24, ORG)
      + ln("M-8,-46 Q-21,-24 -8,-2 M14,-46 Q27,-24 14,-2", "#d9813f", 1.8)
      + door(3, 14, 19, WOOD) + knob(7, -8) + rwin(-14, -25, 5, YEL) + rwin(20, -25, 5, YEL);
  }
  function hillsideHollow() {
    const fl = (x, h, f) => mv("mv-sway", x, -3, ln(`M${x},-3 V${-h}`, LEAF, 2) + c(x, -h - 2, 4, f) + dot(x, -h - 2, 1.6, f === YEL ? DK : YEL), x > 44 ? "-2s" : "");
    return r(15, -52, 8, 16, STONE) + puff(16, -56, .7)
      + p("M-29,0 Q-30,-41 3,-41 Q36,-41 35,0Z", GRN)
      + ln("M-18,-26 q3,-3 6,0 M20,-28 q3,-3 6,0", "#6fb86c", 1.6) + dot(-22, -7, 2, CREAM) + dot(27, -12, 2, YEL) + dot(-9, -34, 1.8, YEL)
      + c(3, -13, 12.5, WOOD, S) + ln("M-2,-24.5 V-1.5 M8,-24.5 V-1.5", INK, 1.1) + dot(10.5, -12, 1.6)
      + rwin(-17, -17, 4.8)
      + p("M33,4 Q33,-4 39,-4 H48 Q54,-4 54,4Z", "#b98a66") + fl(39.5, 10, CORAL) + fl(48, 13, CREAM);
  }

  // --------------------------------------------------------------- BOOK NOOK
  function bookStack() {
    const sp = (x, y, w, h, f) => r(x, y, w, h, f, 3) + ln(`M${x + 7},${y + 1} V${y + h - 1} M${x + w - 7},${y + 1} V${y + h - 1}`, INK, 1.2);
    return sp(-38, -26, 76, 26, CORAL) + sp(-34, -46, 62, 20, TEAL) + sp(-24, -62, 54, 16, YEL)
      + door(0, 13, 19, WOOD) + knob(3.5, -8)
      + r(-27, -20, 14, 12, CREAM, 2, S15) + ln("M-24,-16 h8 M-24,-12 h6", SOFT, 1.3) + r(13, -20, 14, 12, CREAM, 2, S15) + ln("M16,-16 h8 M16,-12 h6", SOFT, 1.3)
      + e(-3, -36, 12, 5.5, CREAM, S15) + ln("M-9,-36 h12", SOFT, 1.3)
      + p("M16,-62 v13 l3,-3 l3,3 v-13Z", CORAL, S15)
      + p("M-12,-62 L2,-75 L16,-62Z", CREAM) + ln("M-13,-61.5 L2,-76 L17,-61.5", INK, 6) + ln("M-13,-61.5 L2,-76 L17,-61.5", TEAL, 3);
  }
  function openBookRoof() {
    return r(-32, -36, 64, 36, WOODL)
      + r(-27, -28, 29, 21, CREAM, 2) + bookRow(-25, -8, [CORAL, YEL, GRN, BLUE, CORAL])
      + p("M8,0 V-26 H24 V0Z", TEAL) + knob(12, -12)
      + p("M-42,-32 L0,-64 L42,-32Z", CREAM)
      + ln("M-29,-35.5 L-5,-54 M-19,-35.5 L-5,-46.5 M29,-35.5 L5,-54 M19,-35.5 L5,-46.5", "#d2c6b2", 1.6)
      + ln("M-44,-31 L0,-65 L44,-31", INK, 7.5) + ln("M-44,-31 L0,-65 L44,-31", CORAL, 3.8)
      + p("M-3.5,-61 v18 l3.5,-3.5 l3.5,3.5 v-18Z", YEL, S15);
  }
  function library() {
    return r(-40, -4, 80, 4, STONE, 1) + r(-36, -8, 72, 4, STONE, 1)
      + r(-32, -40, 64, 32, CREAM)
      + `<g transform="translate(0 -8)">${door(0, 14, 22, WOOD)}</g>` + knob(4, -17)
      + [-29, -17, 11, 23].map(x => r(x, -39, 6, 31, STONE, 1, S15)).join("")
      + r(-36, -45, 72, 6, STONE, 1)
      + p("M-40,-45 L0,-67 L40,-45Z", STONE) + openBook(0, -52, .85) + c(0, -70, 3, YEL);
  }
  function crosswordCottage() {
    let grid = ""; const dark = { "1,0": 1, "3,1": 1, "0,2": 1 };
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) grid += `<rect x="${-28 + i * 8}" y="${-31 + j * 8}" width="8" height="8" fill="${dark[i + "," + j] ? DK : CREAM}" stroke="${INK}" stroke-width="1.2"/>`;
    return at(41, 0, -10, r(-3.5, -34, 7, 28, YEL, 0, S15) + p("M-3.5,-34 L0,-42 L3.5,-34Z", WOODL, S15) + p("M-1.4,-38.8 L0,-42 L1.4,-38.8Z", INK, "") + r(-3.5, -6, 7, 6, PINK, 1.5, S15))
      + r(-32, -38, 64, 38, WALL) + grid
      + p("M9,0 V-26 H25 V0Z", CORAL) + knob(13, -12)
      + p("M-40,-38 L-30,-60 H30 L40,-38Z", TEAL) + r(-36, -41, 72, 5, CREAM, 2, S15)
      + r(-11, -77, 22, 20, CREAM, 3) + `<rect x="-7" y="-73" width="7" height="6" fill="${CREAM}" stroke="${INK}" stroke-width="1.2"/><rect x="0" y="-73" width="7" height="6" fill="${DK}" stroke="${INK}" stroke-width="1.2"/><rect x="-7" y="-67" width="7" height="6" fill="${CREAM}" stroke="${INK}" stroke-width="1.2"/><rect x="0" y="-67" width="7" height="6" fill="${CREAM}" stroke="${INK}" stroke-width="1.2"/>`;
  }
  function bookmobile() {
    const wheel = (x) => c(x, -6, 7, DK, S) + c(x, -6, 2.8, CREAM);
    return p("M-36,-41 L-39,-49 H17 L14,-41Z", CORAL)
      + p("M-40,-7 V-38 Q-40,-44 -34,-44 H16 Q24,-44 28,-37 L38,-22 Q40,-19 40,-15 V-7Z", YEL)
      + r(-40, -13, 80, 5, CORAL, 0, S15)
      + p("M19,-38 H22 Q24,-38 26,-35 L33,-23 H19Z", SEA, S15)
      + r(-34, -40, 46, 25, CREAM, 2) + bookRow(-31.5, -27.5, [CORAL, TEAL, YEL, BLUE, GRN, CORAL, YEL, TEAL, CORAL]) + ln("M-34,-27.5 h46", INK, 1.5)
      + bookRow(-31.5, -15.5, [BLUE, GRN, CORAL, YEL, TEAL, PINK, BLUE, CORAL, GRN])
      + c(38, -15, 2.2, CREAM) + wheel(-22) + wheel(22)
      + openBook(-10, -55, .9) + ln("M-10,-51 V-49", INK, 1.5);
  }
  function treeLibrary() {
    return r(-38, -5, 14, 5, CORAL, 1, S15) + r(-36, -10, 12, 5, YEL, 1, S15)
      + p("M-20,0 Q-15,-18 -17,-40 H17 Q15,-18 20,0Z", WOOD)
      + ln("M27,-38 V-30", INK, 1.5)
      + p("M-38,-40 Q-47,-58 -31,-68 Q-22,-84 0,-80 Q22,-84 31,-68 Q47,-58 38,-40 Q20,-32 0,-36 Q-20,-32 -38,-40Z", GRN)
      + ln("M-25,-66 q5,-7 13,-8", CREAM, 1.8)
      + r(-15, -64, 30, 18, CREAM, 3) + bookRow(-11.5, -47.5, [CORAL, YEL, BLUE, CORAL, TEAL])
      + r(20, -31, 14, 11, CREAM, 2, S15) + openBook(27, -25.5, .5)
      + door(0, 15, 20, CORAL) + knob(4, -9);
  }
  function letterBlocks() {
    const blk = (x, y, s, f, ch) => r(x, y, s, s, f, 3) + r(x + 3.5, y + 3.5, s - 7, s - 7, CREAM, 2, S15) + `<text x="${x + s / 2}" y="${y + s / 2 + 5}" text-anchor="middle" font-family="Nunito,sans-serif" font-size="14" font-weight="900" fill="${INK}">${ch}</text>`;
    return blk(-37, -25, 25, CORAL, "B") + blk(12, -25, 25, TEAL, "C")
      + r(-12, -25, 24, 25, YEL, 3) + door(0, 13, 19, WOOD) + knob(3.5, -8)
      + blk(-12.5, -50, 25, BLUE, "A")
      + p("M-15,-50 L0,-66 L15,-50Z", CORAL)
      + c(-25, -31.5, 6, YEL, S) + r(18, -38, 13, 13, WOODL, 2);
  }
  function storyKiosk() {
    return p("M-40,0 L-35,-18 L-30,0Z", CREAM) + ln("M-37,-8 h4 M-38,-4 h6", INK, 1)
      + r(27, -22, 14, 22, WOODL, 1) + r(29, -19, 4.5, 7, CORAL, 0, S15) + r(34.5, -19, 4.5, 7, YEL, 0, S15) + r(29, -10, 4.5, 7, MINT, 0, S15) + r(34.5, -10, 4.5, 7, CORAL, 0, S15)
      + `<path fill-rule="evenodd" d="M-22,-34 H22 V0 H-22Z M-17,-30 H17 V-13 H-17Z" fill="${TEAL}" ${S}/>` // the hatch is a real opening
      + bookRow(-13.8, -14.5, [CORAL, YEL, GRN, BLUE, CORAL, PINK])
      + r(-21, -14.5, 42, 4.5, WOODL, 1, S15) + openBook(0, -5, .55, CREAM)
      + p("M-30,-34 Q-27,-54 0,-58 Q27,-54 30,-34Z", CORAL) + scal(-30, 30, -34, 6, CREAM, YEL, 5)
      + ln("M0,-58 V-62", INK, 2) + c(0, -65, 3.5, YEL);
  }
  function pencilPost() {
    return r(-42, -7, 26, 7, CORAL, 2, S15) + r(-40, -14, 22, 7, TEAL, 2, S15) + r(-41, -20, 24, 6, YEL, 2, S15)
      + r(10, -26, 32, 26, WOODL) + p("M7,-26 L12,-38 H40 L45,-26Z", TEAL) + r(17, -20, 20, 13, CREAM, 2, S15) + bookRow(19.8, -8, [CORAL, YEL, BLUE])
      + r(-13, -54, 26, 30, YEL) + ln("M-4.5,-53 V-31 M4.5,-53 V-31", "#e9c25e", 1.6)
      + p("M-13,-54 L0,-80 L13,-54Z", WOODL) + p("M-4.5,-71 L0,-80 L4.5,-71Z", DK, S15)
      + r(-13, -25, 26, 25, PINK) + r(-14.5, -31, 29, 7, STONE, 1, S15)
      + door(0, 13, 18, WOOD) + knob(3.5, -8) + c(0, -43, 4.5, SEA);
  }
  function schoolhouse() {
    return ln("M38,0 V-30", INK, 2) + p("M38,-30 L47,-27 L38,-23.5Z", YEL, S15)
      + r(-7, -70, 14, 16, CREAM) + p("M-4,-59 q0,-7 4,-7 q4,0 4,7Z", YEL, S15) + dot(0, -58, 1.4) + p("M-11,-70 L0,-80 L11,-70Z", DK)
      + r(-28, -36, 56, 36, CORAL)
      + p("M-35,-34 L0,-58 L35,-34Z", "#b07a52")
      + c(0, -43, 6, CREAM) + ln("M0,-43 V-47 M0,-43 l3,1.5", INK, 1.3)
      + r(-8, -22, 16, 22, CREAM, 1) + ln("M0,-22 V0", INK, 1.3) + knob(-2.5, -10) + knob(2.5, -10)
      + win(-23, -24, 11, 12) + win(12, -24, 11, 12);
  }
  function teacupNook() {
    return ln("M-8,-47 q-4,-5 0,-10 q4,-5 0,-10 M8,-47 q-4,-5 0,-10 q4,-5 0,-10", SOFT, 2)
      + ln("M28,-34 Q44,-36 42,-22 Q40,-10 24,-12", INK, 7) + ln("M28,-34 Q44,-36 42,-22 Q40,-10 24,-12", CREAM, 3.4)
      + p("M-38,-4 H38 Q36,2 26,2 H-26 Q-36,2 -38,-4Z", CREAM)
      + p("M-30,-42 H30 Q30,-4 12,-4 H-12 Q-30,-4 -30,-42Z", CREAM)
      + ln("M-29,-34 H29", CORAL, 2.6)
      + `<g transform="translate(0 -4)">${door(0, 12, 16, TEAL)}</g>` + knob(3, -11)
      + c(-16, -22, 4, SEA) + c(16, -22, 4, SEA)
      + ln("M-20,-42 q-7,6 -5,13", INK, 1.2) + r(-29, -29, 8, 9, YEL, 1, S15);
  }

  // ------------------------------------------------------------------ BAKERY
  function cookieJar() {
    return p("M-28,0 V-42 Q-28,-54 -16,-56 H16 Q28,-54 28,-42 V0Z", GLASS)
      + cookie(-15, -40, 8) + cookie(4, -44, 8) + cookie(17, -32, 8) + cookie(-2, -29, 7.5) + cookie(-18, -24, 7)
      + ln("M-23,-44 V-14", CREAM, 2.6)
      + r(-22, -66, 44, 10, CORAL, 4) + c(0, -70, 5, CORAL, S)
      + door(0, 14, 19, WOOD) + knob(4, -8);
  }
  function cakeStack() {
    const tier = (x, y, w, h, f, drip, n) => { let d = `M${x},${y} h${w} v5`; for (let i = 0; i < n; i++) d += ` a${w / n / 2},4.5 0 0 1 ${-w / n},0`; return r(x, y, w, h, f, 2) + p(d + "Z", drip, S15); };
    return tier(-35, -28, 70, 28, WOODL, CREAM, 7) + tier(-26, -50, 52, 22, "#b07a52", PINK, 5) + tier(-17, -68, 34, 18, MINT, CREAM, 4)
      + ln("M0,-73 q2,-7 7,-8", INK, 1.5) + c(0, -73, 5.5, CORAL, S)
      + door(0, 13, 17, CORAL) + knob(3.5, -8)
      + c(-12, -34, 3.6, YEL) + c(12, -34, 3.6, YEL)
      + dot(-25, -8, 2, CORAL) + dot(-17, -13, 2, TEAL) + dot(25, -8, 2, CORAL) + dot(17, -13, 2, TEAL);
  }
  function pizzaParlour() {
    return r(22, -68, 11, 26, TERRA) + puff(23, -72)
      + r(-34, -40, 68, 40, WALL)
      + scal(-36, 36, -40, 6, CREAM, CORAL)
      + p("M-40,-40 L-32,-56 H32 L40,-40Z", GRN)
      + r(-28, -25, 30, 19, SEA, 2) + c(-13, -15.5, 7.5, BUN) + dot(-13, -15.5, 5.6, YEL) + dot(-15.5, -17, 1.5, CORAL) + dot(-10.5, -16, 1.5, CORAL) + dot(-13.5, -12.5, 1.5, CORAL)
      + p("M10,0 V-24 H26 V0Z", CORAL) + r(13, -21, 10, 8, SEA, 1, S15)
      + p("M-15,-83 H15 L0,-52Z", YEL) + r(-17.5, -89, 35, 8, BUN, 4)
      + c(-5, -75, 3.2, CORAL) + c(5.5, -73, 3, CORAL) + c(0, -64, 2.8, CORAL);
  }
  function teaHouse() {
    return puff(43, -50, .7)
      + p("M28,-24 Q39,-24 40,-45 L47,-44 Q49,-12 29,-8Z", MINT)
      + ln("M-28,-38 Q-48,-40 -46,-23 Q-44,-8 -28,-11", INK, 7) + ln("M-28,-38 Q-48,-40 -46,-23 Q-44,-8 -28,-11", MINT, 3.4)
      + p("M-30,0 Q-38,-28 -24,-44 Q0,-54 24,-44 Q38,-28 30,0Z", MINT)
      + p("M-15,-47 Q0,-62 15,-47Z", TEAL) + c(0, -58, 4, CORAL, S)
      + door(0, 14, 19, WOOD) + knob(4, -8) + c(-18, -27, 4.5, YEL) + c(18, -27, 4.5, YEL);
  }
  function donutShop() {
    return r(-32, -34, 64, 34, WALL) + scal(-36, 36, -33, 6, CREAM, YEL)
      + c(0, -63, 22, BUN, S) + c(0, -63, 17.5, MINT) + c(0, -63, 6.5, CREAM)
      + ln("M-11,-71 l3,-2", CORAL, 2.6) + ln("M8,-75 l3,2", YEL, 2.6) + ln("M12,-58 l2,3", CREAM, 2.6) + ln("M-11,-55 l-2,3", YEL, 2.6) + ln("M-2,-51 h3.5", CORAL, 2.6) + ln("M-14,-63 v-3.5", CREAM, 2.6)
      + r(-37, -41, 74, 8, CORAL, 3)
      + r(-27, -24, 28, 18, SEA, 2) + c(-20, -11, 4, BUN) + dot(-20, -11, 1.3, SEA) + c(-9, -11, 4, MINT) + dot(-9, -11, 1.3, SEA)
      + p("M8,0 V-24 H24 V0Z", TEAL) + r(11, -21, 10, 8, SEA, 1, S15);
  }
  function bobaStand() {
    const pearl = (x, y) => c(x, y, 4, DK);
    return `<g transform="rotate(12 8 -60)">${r(5, -96, 7, 40, CORAL, 2)}</g>`
      + p("M-27,-56 Q-27,-72 0,-72 Q27,-72 27,-56Z", GLASS)
      + p("M-26,-56 H26 L19,0 H-19Z", "#f1d9b5")
      + r(-29, -60, 58, 6, CREAM, 3)
      + pearl(-14, -6) + pearl(14, -6) + pearl(-16, -16) + pearl(16, -16) + pearl(-9, -24) + pearl(9, -24) + pearl(0, -21)
      + door(0, 12, 15, CREAM) + knob(3, -6)
      + heart(0, -42, 1.7, CORAL);
  }
  function iceCreamParlour() {
    return r(-34, -38, 68, 38, MINT) + scal(-36, 36, -37, 6, CREAM, CORAL)
      + r(-38, -45, 76, 8, CREAM, 3)
      + r(-28, -25, 30, 19, SEA, 2) + r(-25, -12, 24, 6, CREAM, 0, S15) + p("M-24.5,-12 a4,4.5 0 0 1 8,0Z", PINK, S15) + p("M-17,-12 a4,4.5 0 0 1 8,0Z", CREAM, S15) + p("M-9.5,-12 a4,4.5 0 0 1 8,0Z", "#b07a52", S15)
      + p("M10,0 V-24 H26 V0Z", CORAL) + r(13, -21, 10, 8, SEA, 1, S15)
      + p("M-10,-64 L0,-42 L10,-64Z", BUN) + ln("M-5.5,-64 L2.2,-47 M5.5,-64 L-2.2,-47", "#c98d5a", 1.2)
      + p("M-9,-78 Q-9,-91 0,-91 Q9,-91 9,-78Z", PINK)
      + p("M-12,-64 Q-13,-80 0,-80 Q13,-80 12,-64 q-3,3 -6,0 q-3,3 -6,0 q-3,3 -6,0 q-3,3 -6,0Z", CREAM)
      + c(0, -93, 3.5, CORAL);
  }
  function candyShop() {
    const jar = (x, a, b) => r(x - 4, -18, 8, 11, CREAM, 2, S15) + r(x - 3, -21, 6, 3, CORAL, 1, S15) + dot(x - 1.5, -10, 1.5, a) + dot(x + 1.5, -13, 1.5, b);
    return r(-34, -40, 68, 40, WALL) + scal(-36, 36, -40, 6, CREAM, YEL)
      + p("M-40,-40 L-32,-58 H32 L40,-40Z", TEAL)
      + r(-28, -26, 30, 20, SEA, 2) + jar(-21, CORAL, TEAL) + jar(-13, YEL, CORAL) + jar(-5, TEAL, YEL)
      + p("M10,0 V-24 H26 V0Z", CORAL) + heart(18, -14, .9, CREAM)
      + p("M-10,-70 L-22,-79 V-61Z", YEL) + p("M10,-70 L22,-79 V-61Z", YEL) + c(0, -70, 11, CORAL, S) + ln("M-5,-74 q5,-4 9,1 q2,5 -3,7", CREAM, 2);
  }
  function steamerTower() {
    const st = (x, y, w, h) => r(x, y, w, h, TAN, 3) + ln(`M${x + 1.5},${y + 4.5} H${x + w - 1.5} M${x + 1.5},${y + h - 4.5} H${x + w - 1.5}`, "#c9a665", 1.6);
    const bao = (x) => p(`M${x - 8},-58 q0,-11 8,-11 q8,0 8,11Z`, CREAM, S15) + ln(`M${x - 2},-66 q2,-3 4,0`, INK, 1);
    return puff(-2, -73, .8) + puff(5, -86, .6) + puff(1, -94, .42) + bao(-15) + bao(15) + bao(0)
      + st(-34, -20, 68, 20) + st(-30, -40, 60, 20) + st(-26, -58, 52, 18)
      + door(0, 13, 16, CORAL) + knob(3.5, -7) + c(-15, -30, 4, SEA) + c(15, -30, 4, SEA);
  }
  function honeyPot() {
    const HON = "#f6c35a";
    return ln("M8,-54 L21,-78", INK, 5) + ln("M8,-54 L21,-78", WOOD, 2.4) + at(22.5, -81, 28, e(0, 0, 5, 7, WOOD, S15) + ln("M-4.6,-2.5 h9.2 M-4.6,2 h9.2", INK, 1.1))
      + p("M-24,0 Q-36,-26 -22,-46 H22 Q36,-26 24,0Z", TAN)
      + p("M22,-46 v5 q0,6 -4,6 q-4,0 -4,-6 q0,-3 -4,-3 q-4,0 -4,3 q0,13 -4.5,13 q-4.5,0 -4.5,-13 q0,-3 -4,-3 q-4,0 -4,3 q0,7 -4,7 q-4,0 -4,-7 q0,-3 -3,-3 V-46Z", HON, S15)
      + r(-25, -55, 50, 10, TAN, 4)
      + door(0, 14, 18, WOOD) + knob(4, -8) + c(-17, -16, 3.6, CREAM) + c(17, -16, 3.6, CREAM);
  }

  // ------------------------------------------------------------------ the lists
  // BOX is each place's footprint in its own units, [x, y, w, h], the same as the town's BOX.
  // Windmill Garden: new versions stay between x = -30 and x = 55, so they clear the friend who stands on the
  // left and the right edge of a phone. Nothing is drawn below y = 5 (the sign spot), except the castle's moat.
  // To use in the town: ART2.castle = (v, nf) => SWAPS_A.castle[v].draw(nf); PERCH[v] = [195 + perch[0] * .88, 120 + perch[1] * .88];
  // ART2.bakery = v => SWAPS_A.bakery[v].draw(); and the same for observatory, windmill and booknook.
  const BOX = { castle: [-68, -134, 136, 160], observatory: [-46, -78, 96, 84], windmill: [-44, -100, 104, 110], booknook: [-46, -84, 92, 90], bakery: [-50, -98, 100, 104] };
  const SCALE = { castle: .88, observatory: .9, windmill: .92, booknook: .95, bakery: .95 }; // size in the town
  const L = {
    castle: [
      { id: "castle", name: "Castle", old: true, perch: [0, -76], draw: (nf = true) => castleV(0, nf) },
      { id: "sandcastle", name: "Sandcastle", old: true, perch: [0, -66], draw: (nf = true) => sandcastleNF(nf) },
      { id: "talltower", name: "Tall tower", old: true, perch: [30, -40], draw: () => talltower() },
      { id: "frosty", name: "Frosty castle", perch: [0, -76], draw: frostyCastle },
      { id: "gem", name: "Gem palace", tie: "Sparkle Swap", perch: [0, -76], draw: gemPalace },
      { id: "starkeep", name: "Star keep", tie: "Many Monsters", perch: [0, -76], draw: starKeep },
      { id: "blocks", name: "Toy block castle", perch: [0, -60], draw: blockCastle },
      { id: "rook", name: "Rook and pawns", tie: "Chess Pals", perch: [0, -72], draw: rookCastle },
      { id: "cards", name: "House of cards", tie: "Spider Solitaire", perch: [0, -69], draw: cardCastle },
      { id: "clockkeep", name: "Clock keep", perch: [0, -70], draw: clockKeep },
      { id: "treefort", name: "Treehouse fort", perch: [0, -75], draw: treeFort },
      { id: "pagoda", name: "Pagoda palace", perch: [34, -40], draw: pagodaPalace },
      { id: "cloud", name: "Cloud castle", perch: [0, -76], draw: cloudCastle },
      { id: "gatehouse", name: "Gatehouse castle", perch: [0, -76], draw: gatehouseCastle },
      { id: "oldkeep", name: "Old keep", perch: [0, -72], draw: oldKeep },
      { id: "storybook", name: "Storybook castle", perch: [0, -72], draw: storybookCastle },
      { id: "hilltop", name: "Hilltop castle", perch: [0, -76], draw: hilltopCastle },
      { id: "bannerfort", name: "Banner fort", perch: [0, -74], draw: bannerFort },
    ],
    observatory: [
      { id: "dome", name: "Observatory", old: true, draw: () => obs0() },
      { id: "rocket", name: "Rocket pad", draw: rocketPad },
      { id: "moon", name: "Moon dome", draw: moonDome },
      { id: "planetarium", name: "Planetarium", draw: planetarium },
      { id: "startower", name: "Star tower", draw: starTower },
      { id: "dish", name: "Radio dish", draw: radioDish },
      { id: "midnight", name: "Midnight dome", draw: midnightDome },
      { id: "saucer", name: "Friendly saucer", draw: saucer },
      { id: "sunmoon", name: "Sun and moon house", tie: "Noon & Moon", draw: sunMoonHouse },
      { id: "igloo", name: "Snowy igloo", tie: "Snowfall Stars", draw: igloo },
      { id: "deck", name: "Stargazer deck", draw: stargazerDeck },
      { id: "crescent", name: "Crescent cabin", tie: "Noon & Moon", draw: crescentCabin },
    ],
    windmill: [
      { id: "windmill", name: "Windmill", old: true, tie: "Carrot Patch", draw: () => mill0() },
      { id: "tulip", name: "Tulip mill", draw: tulipMill },
      { id: "greenhouse", name: "Greenhouse", draw: greenhouse },
      { id: "watermill", name: "Water mill", draw: waterMill },
      { id: "stonemill", name: "Stone mill", draw: stoneMill },
      { id: "timbermill", name: "Timber mill", draw: timberMill },
      { id: "lantern", name: "Lantern pavilion", tie: "Lantern Festival", draw: lanternPavilion },
      { id: "carrot", name: "Carrot house", tie: "Carrot Patch", draw: carrotHouse },
      { id: "moongate", name: "Moon gate", tie: "Tile Garden", draw: moonGate },
      { id: "can", name: "Watering can", draw: wateringCan },
      { id: "pot", name: "Sunflower pot", draw: flowerPot },
      { id: "pumpkin", name: "Pumpkin cottage", draw: pumpkinCottage },
      { id: "hollow", name: "Hillside hollow", draw: hillsideHollow },
    ],
    booknook: [
      { id: "booknook", name: "Book Nook", old: true, draw: () => nook0() },
      { id: "stack", name: "Book stack", draw: bookStack },
      { id: "openbook", name: "Open-book roof", draw: openBookRoof },
      { id: "library", name: "Little library", draw: library },
      { id: "crossword", name: "Crossword cottage", tie: "Comfy Clues", draw: crosswordCottage },
      { id: "bookmobile", name: "Book bus", draw: bookmobile },
      { id: "tree", name: "Tree library", draw: treeLibrary },
      { id: "blocks", name: "Letter blocks", tie: "Sunny Stacks", draw: letterBlocks },
      { id: "kiosk", name: "Story kiosk", draw: storyKiosk },
      { id: "pencil", name: "Pencil post", draw: pencilPost },
      { id: "school", name: "Schoolhouse", tie: "Teatime Sums", draw: schoolhouse },
      { id: "teacup", name: "Teacup nook", tie: "Teacup Cryptics", draw: teacupNook },
    ],
    bakery: [
      { id: "bread", name: "Cottage bakery", old: true, draw: () => bakeryBread() },
      { id: "dimsum", name: "Dim sum house", old: true, tie: "Dim Sums", draw: () => bakeryV(1) },
      { id: "cupcake", name: "Cupcake shop", old: true, tie: "Two by Two", draw: () => cupcakeShop() },
      { id: "chocolate", name: "Chocolate shop", old: true, tie: "Sweet Sleuth", draw: () => chocolateShop4() },
      { id: "cookiejar", name: "Cookie jar", tie: "Cookie Box", draw: cookieJar },
      { id: "cake", name: "Cake stack", tie: "Cake Stacks", draw: cakeStack },
      { id: "pizza", name: "Pizza parlour", tie: "Sunny Slice", draw: pizzaParlour },
      { id: "tea", name: "Tea house", tie: "Teatime Sums", draw: teaHouse },
      { id: "donut", name: "Donut shop", draw: donutShop },
      { id: "boba", name: "Bubble tea stand", draw: bobaStand },
      { id: "icecream", name: "Ice cream parlour", draw: iceCreamParlour },
      { id: "gingerbread", name: "Gingerbread house", draw: () => bakeryV(2).replace(puffs(17, -78), puff(17, -78)) },
      { id: "candy", name: "Candy shop", tie: "Sweet Sleuth", draw: candyShop },
      { id: "steamer", name: "Steamer tower", tie: "Dim Sums", draw: steamerTower },
      { id: "honey", name: "Honey pot", draw: honeyPot },
    ],
  };
  return { ...L, BOX, SCALE, places: ["castle", "observatory", "windmill", "booknook", "bakery"] };
})();
// ===== end of swaps-A.js =====

// ===== swaps-B.js (artist B's approved building versions, round 4, 2026-12-23) =====
// swaps-B.js: alternate building versions for the town closet (artist B).
// Places: Cozy Cottage, Fairground, Station, Harbour, Town Square centrepiece.
// Load after art.js, art2.js, art3.js, art4.js and art5.js. Mock only.
//
// Same interface as the existing buildings: every draw() returns SVG markup with the anchor at (0,0) = bottom centre
// of the building, y going up as negative, sized to fit the place's BOX. Nothing is drawn below y = +4 (the sign spot).
//   SWAPS_B.cottage[v].draw()   ART2.cottage(v)      BOX.cottage  [-70,-100,110,106]  (round 3: accessory on the left)
//   SWAPS_B.fair[v].draw()      ART2.fair(v)         BOX.fair     [-74,-80,136,86]
//   SWAPS_B.station[v].draw()   ART2.station(v)      BOX.station  [-46,-74,92,80]
//   SWAPS_B.clock[v].draw()     ART2.clock(v)        BOX.clock    [-30,-116,60,120]
//   SWAPS_B.harbour[v]          has two pieces, because the town places them apart:
//        .mark()  the landmark (same footprint as lighthouse(): 44 wide, up to 72 tall)
//        .boat()  the vessel   (same footprint as boat(): 62 wide, up to 50 tall, waves under it)
//        .draw()  both together on a patch of sea, for closet tiles (ART2.harbour(v), BOX.harbour)

const B_NAVY = "#5f6f9e", B_BRN = "#8a5c40", B_MILK = "#b07a52", B_LOG = "#d9a871", B_LEAF = "#8fcf8a", B_LEAF2 = "#7fc79a",
  B_ORANGE = "#f6a05c", B_JADE = "#74c3a0", B_BRICK = "#e89a7c", B_HONEY = "#f6c35c", B_ROCK = "#d9cdbb", B_SAND = "#f1d89c";
const B_acc = (x, inner) => `<g transform="translate(${-x} 0) scale(-1 1)">${inner}</g>`; // a cottage accessory: on the LEFT of the house, mirrored
const B_at = (x, inner, y = 0) => `<g transform="translate(${x} ${y})">${inner}</g>`;
const B_tube = (d, w, fill) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const B_win = (x, y, w = 11, h = 11, f = SEA) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${f}" ${S15}/><path d="M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}" stroke="${INK}" stroke-width="1"/>`;
const B_round = (x, y, r = 4.5, f = YEL) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S15}/>`;
const B_door = (x, w, h, f, y0 = 0, knob = true) => `<path d="M${x - w},${y0} V${y0 - h + w} A${w},${w} 0 0 1 ${x + w},${y0 - h + w} V${y0}Z" fill="${f}" ${S}/>${knob ? `<circle cx="${x + w * .5}" cy="${y0 - h * .45}" r="1.4" fill="${INK}"/>` : ""}`;
function B_clock(x, y, r, o = {}) { // a plain clock face: four ticks and two hands
  const ink = o.ink || INK, t = r - 2.6, big = r >= 8;
  let s = o.rim ? `<circle cx="${x}" cy="${y}" r="${r + o.rimW}" fill="${o.rim}" ${S}/>` : "";
  s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.fill || CREAM}" ${big ? S : S15}/>`;
  if (big) s += `<path d="M${x},${y - t} v1.5 M${x},${y + t - 1.5} v1.5 M${x - t},${y} h1.5 M${x + t - 1.5},${y} h1.5" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>`;
  s += `<path d="M${x},${y} V${y - r * .62} M${x},${y} L${x + r * .42},${y + r * .27}" stroke="${ink}" stroke-width="${big ? 1.8 : 1.4}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${big ? 1.3 : 1}" fill="${o.dot || CORAL}"/>`;
  return s;
}
const B_moon = (x, y, r, f = YEL) => `<path transform="rotate(-25 ${x} ${y})" d="M${x},${y - r} A${r},${r} 0 1 0 ${x},${y + r} A${r * 1.7},${r * 1.7} 0 0 1 ${x},${y - r}Z" fill="${f}" ${S15}/>`;
const B_ring = (x, y, r = 4.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${CREAM}" ${S15}/><circle cx="${x}" cy="${y}" r="${r * .42}" fill="${SEA}" stroke="${INK}" stroke-width="1"/><path d="M${x},${y - r} v${r * .58} M${x},${y + r} v${-r * .58} M${x - r},${y} h${r * .58} M${x + r},${y} h${-r * .58}" stroke="${CORAL}" stroke-width="2"/>`;
const B_lantern = (x, y) => `<path d="M${x},${y} v4" ${S15}/><ellipse cx="${x}" cy="${y + 10}" rx="4.5" ry="6" fill="${CORAL}" ${S15}/><path d="M${x - 2.5},${y + 4} h5 M${x - 2.5},${y + 16} h5" stroke="${YEL}" stroke-width="2" stroke-linecap="round"/>`;
// the snowman's twig arms are the house snowman's (house/js/props.js; Jaime 2026-12-27: he had none); none if it isn't loaded
const B_snowArms = () => (window.HOUSE_PROPS && window.HOUSE_PROPS.snowmanArms ? window.HOUSE_PROPS.snowmanArms(0, -7.6, 7.5, { line: 1.5, lift: [38, 26], reach: [1.15, 0.9], root: 12 }) : "");
const B_snowman = () => `${B_snowArms()}<circle cx="0" cy="-7" r="7.5" fill="${CREAM}" ${S15}/><circle cx="0" cy="-18" r="5.5" fill="${CREAM}" ${S15}/><path d="M-5,-13.5 h10" stroke="${CORAL}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M-4.5,-23 h9 M-3,-23 v-5 h6 v5" fill="${TEAL}" ${S15}/><circle cx="-1.8" cy="-19" r=".8" fill="${INK}"/><circle cx="2" cy="-19" r=".8" fill="${INK}"/><path d="M0,-17.5 l4.5,1 l-4.5,1Z" fill="${B_ORANGE}" stroke="${INK}" stroke-width=".8"/>`;
const B_scarecrow = () => `<path d="M0,0 V-20" ${S}/>${B_tube("M-11,-17 H11", 2, WOOD)}
  <path d="M-10,-19.5 l-4.5,2.5 l4.5,2.5Z M10,-19.5 l4.5,2.5 l-4.5,2.5Z" fill="${YEL}" ${S15}/>
  <path d="M-6,-21 H6 L7.5,-8 H-7.5Z" fill="${CORAL}" ${S15}/><rect x="-1" y="-14.5" width="4.5" height="4.5" fill="${YEL}" stroke="${INK}" stroke-width="1"/>
  <circle cx="0" cy="-26.5" r="6" fill="#f8e6b8" ${S15}/><circle cx="-2.2" cy="-27" r=".9" fill="${INK}"/><circle cx="2.2" cy="-27" r=".9" fill="${INK}"/><path d="M-2.2,-24.6 q2.2,2 4.4,0" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>
  <path d="M-4.5,-31 L-3,-37.5 H3 L4.5,-31Z" fill="${B_MILK}" ${S15}/><path d="M-8.5,-31 H8.5" ${S}/>`;
const B_birdhouse = () => `<path d="M0,0 V-18" ${S}/><path d="M-5,0 q1,-5 3,-1 M5,0 q-1,-5 -3,-1" fill="none" stroke="#5aa86a" stroke-width="1.8" stroke-linecap="round"/>
  <rect x="-7" y="-31" width="14" height="14" rx="1.5" fill="${CREAM}" ${S15}/><circle cx="0" cy="-25" r="2.6" fill="${B_BRN}"/><path d="M-2.5,-20.5 h5" ${S15}/>
  <path d="M-9.5,-30 L0,-38.5 L9.5,-30Z" fill="${CORAL}" ${S15}/>
  <g transform="translate(4 -37)"><path d="M-3,-3 l-4,-2 l1,3.5Z" fill="${BLUE}" ${S15}/><ellipse cx="0" cy="-3.5" rx="4" ry="3.3" fill="${BLUE}" ${S15}/><path d="M3.6,-4.5 l3,.8 l-3,1Z" fill="${B_ORANGE}" stroke="${INK}" stroke-width=".8"/><circle cx="1.6" cy="-4.6" r=".8" fill="${INK}"/></g>`;
const B_berries = () => { const b = (x, y, f, r = 3.8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S15}/>`, BL = "#8f9fd6";
  return `<path d="M-10,-8 q-4,0 -3,4 M10,-8 q4,0 3,4" fill="none" ${S15}/>
  ${b(-6, -12.5, BL)}${b(6, -12.5, CORAL)}${b(0, -13.5, CORAL)}${b(-3, -18, CORAL, 3.6)}${b(3.5, -18, BL, 3.6)}${b(0, -22, BL, 3.2)}
  <path d="M2,-24.5 q4,-5 7,-1 q-3,3 -7,1Z" fill="${B_LEAF}" ${S15}/>
  <path d="M-10,-10 H10 L7.5,0 H-7.5Z" fill="${WOODL}" ${S15}/><path d="M-9,-5 H9 M-4,-9 L-3,0 M4,-9 L3,0" stroke="${WOOD}" stroke-width="1.3"/><rect x="-11" y="-11.5" width="22" height="3.2" rx="1.6" fill="${WOOD}" ${S15}/>`; };
const B_honey = () => `<path d="M-8,0 Q-12,-8 -7,-14 H7 Q12,-8 8,0Z" fill="${B_HONEY}" ${S15}/><path d="M-7,-14 q2,6 4.5,0 q2,8 4.5,0 q2,5 5,0Z" fill="${YEL}" ${S15}/><rect x="-8.5" y="-17.5" width="17" height="4" rx="2" fill="${CREAM}" ${S15}/>
  <path d="M3,-17 L8,-27" ${S15}/><ellipse cx="8.8" cy="-28.5" rx="2.8" ry="3.6" fill="${WOOD}" ${S15}/>`;

// ============================================================ COZY COTTAGE ============================================================
// House body stays inside x -38..38; the accessory sits on the LEFT at x -62..-38 (B_acc).
function B_teapot() {
  return `
  ${puff(-38, -45, .6)}
  <path d="M-23,-18 Q-33,-20 -32,-37 L-36,-40 L-29,-43.5 Q-27,-30 -21,-31Z" fill="${MINT}" ${S}/>
  ${B_tube("M25,-38 Q37,-39 37,-26 Q37,-13 24,-13", 3.6, MINT)}
  <path d="M-18,0 Q-28,-6 -28,-26 Q-28,-48 0,-48 Q28,-48 28,-26 Q28,-6 18,0Z" fill="${MINT}" ${S}/>
  <path d="M-27.5,-31 Q0,-25 27.5,-31" fill="none" stroke="${TEAL}" stroke-width="3"/>
  <path d="M-16,-46 Q-14,-58 0,-58 Q14,-58 16,-46 Q0,-42 -16,-46Z" fill="${CORAL}" ${S}/><circle cx="0" cy="-61.5" r="4.2" fill="${YEL}" ${S}/>
  ${B_door(0, 7, 21, CORAL)}${B_round(-17, -17, 4.6)}${B_round(17, -17, 4.6)}
  ${B_at(49, `<ellipse cx="0" cy="-2" rx="11" ry="2.6" fill="${CREAM}" ${S15}/><path d="M-8,-15 h16 q0,12.5 -8,12.5 q-8,0 -8,-12.5Z" fill="${CREAM}" ${S15}/><path d="M8,-13 q5,0 4,4 q-1,3 -5,2.5" fill="none" ${S15}/>
    <path d="M-7.5,-10.5 h15" stroke="${CORAL}" stroke-width="2"/><path d="M0,-15 v-8" stroke="#5aa86a" stroke-width="2" stroke-linecap="round"/><circle cx="0" cy="-26" r="4.5" fill="${PINK}" ${S15}/><circle cx="0" cy="-26" r="1.6" fill="${YEL}"/>`)}`;
}
function B_bearden() {
  return `
  <rect x="11" y="-58" width="10" height="20" fill="${STONE}" ${S}/>${puffs(12, -62)}
  <circle cx="-22" cy="-39" r="7.5" fill="${GRASS2}" ${S}/><circle cx="22" cy="-39" r="7.5" fill="${GRASS2}" ${S}/><circle cx="-22" cy="-39" r="3.4" fill="${GRASS}"/><circle cx="22" cy="-39" r="3.4" fill="${GRASS}"/>
  <path d="M-38,0 Q-37,-44 0,-46 Q37,-44 38,0Z" fill="${GRASS2}" ${S}/>
  <path d="M-28,-22 q2,-4 4,0 M24,-26 q2,-4 4,0 M-6,-38 q2,-4 4,0" fill="none" stroke="#7fbf6a" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M-14,0 V-17 A9,9 0 0 1 4,-17 V0Z" fill="${WOOD}" ${S}/>
  <ellipse cx="-5" cy="-12" rx="3.6" ry="2.9" fill="${B_BRN}"/><circle cx="-9" cy="-17" r="1.5" fill="${B_BRN}"/><circle cx="-5" cy="-18.5" r="1.5" fill="${B_BRN}"/><circle cx="-1" cy="-17" r="1.5" fill="${B_BRN}"/>
  ${B_round(21, -14, 5.5)}<path d="M21,-19.5 v11 M15.5,-14 h11" stroke="${INK}" stroke-width="1"/>
  ${B_acc(49, B_berries())}`;
}
function B_pumpkin() {
  return `
  <path d="M-4,-48 Q-6,-60 2,-65 L8,-60 Q4,-56 5,-48Z" fill="${B_LEAF2}" ${S}/>
  <path d="M6,-56 Q16,-64 22,-54 Q14,-50 6,-56Z" fill="${B_LEAF}" ${S15}/>
  <path d="M-26,0 Q-38,-8 -37,-28 Q-35,-50 0,-50 Q35,-50 37,-28 Q38,-8 26,0Z" fill="${B_ORANGE}" ${S}/>
  <path d="M-13,-48 Q-24,-26 -15,-1 M13,-48 Q24,-26 15,-1" fill="none" stroke="#d9813f" stroke-width="1.8" stroke-linecap="round"/>
  ${B_door(0, 7, 20, B_BRN)}${B_win(-28, -30, 10, 10, YEL)}${B_win(18, -30, 10, 10, YEL)}
  ${B_acc(49, B_scarecrow())}`;
}
function B_treehouse() { // a proper wooden treehouse: plank walls, patched roof, rope ladder
  return `
  ${B_tube("M6,-34 Q30,-42 50,-38", 3.4, WOOD)}
  <path d="M46,-38 V-17" ${S15}/><circle cx="46" cy="-11" r="5" fill="none" stroke="${INK}" stroke-width="5.5"/><circle cx="46" cy="-11" r="5" fill="none" stroke="${B_BRN}" stroke-width="2.5"/>
  <path d="M-36,-54 Q-41,-74 -23,-80 Q-15,-96 4,-92 Q24,-97 30,-79 Q42,-71 36,-54 Q30,-42 14,-44 Q0,-38 -14,-44 Q-30,-42 -36,-54Z" fill="${B_LEAF}" ${S}/>
  <path d="M-9,0 Q-6,-20 -8,-40 H8 Q6,-20 9,0Z" fill="${WOOD}" ${S}/>
  <path d="M-7.5,-24 L-21,-40 M7.5,-24 L21,-40" ${S}/>
  <path d="M-25,-40 L-27,0 M-16,-40 L-18,0" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>${B_tube("M-25.5,-31 h9.5 M-26,-21 h9.5 M-26.5,-11 h9.5", 1.2, WOODL)}
  <rect x="-17" y="-66" width="34" height="24" fill="${B_LOG}" ${S}/>
  <path d="M-17,-58 h34 M-17,-50 h34" stroke="${INK}" stroke-width="1.2"/>
  <path d="M-24,-64 L0,-85 L24,-64Z" fill="${B_MILK}" ${S}/>
  <path d="M-14,-72.5 h28" stroke="${B_BRN}" stroke-width="1.6" stroke-linecap="round"/>
  <g transform="translate(-8 -70) rotate(-12)"><rect x="-4.5" y="-3.5" width="9" height="7" fill="${WOODL}" ${S15}/><circle cx="-2.5" cy="-1.5" r=".8" fill="${INK}"/><circle cx="2.5" cy="1.5" r=".8" fill="${INK}"/></g>
  <rect x="-12" y="-58" width="10" height="16" fill="${B_MILK}" ${S15}/><path d="M-7,-58 v16" stroke="${INK}" stroke-width="1"/><circle cx="-4" cy="-50" r="1.1" fill="${INK}"/>
  ${B_win(3, -59, 10, 10, YEL)}
  <rect x="-25" y="-44" width="50" height="5" rx="2" fill="${WOODL}" ${S}/>`;
}
function B_cuckoo() {
  const cone = (x, y) => `<path d="M${x},-30 V${y - 5}" ${S15}/><ellipse cx="${x}" cy="${y}" rx="3.6" ry="5.5" fill="${B_MILK}" ${S15}/><path d="M${x - 3},${y - 1.5} h6 M${x - 3},${y + 1.5} h6" stroke="${INK}" stroke-width=".9"/>`;
  return `
  ${cone(-32, -13)}${cone(32, -9)}
  <rect x="-26" y="-34" width="52" height="34" fill="${B_LOG}" ${S}/>
  <path d="M-38,-29 L0,-67 L38,-29Z" fill="${B_BRN}" ${S}/>
  <path d="M-30,-31 L0,-60 L30,-31" fill="none" stroke="${CREAM}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-3.5,-46 v-5 a3.5,3.5 0 0 1 7,0 v5Z" fill="${YEL}" ${S15}/>
  ${B_clock(0, -32, 10)}
  ${B_door(0, 5.5, 15, TEAL)}${B_win(-22, -21, 9, 10, YEL)}${B_win(13, -21, 9, 10, YEL)}
  ${pine(50, 0, 1.05)}${pine(60, 1, .68)}`;
}
function B_snowy() {
  return `
  <rect x="13" y="-70" width="10" height="24" fill="${STONE}" ${S}/><path d="M11,-70 q7,-6 14,0 v3 h-14Z" fill="${CREAM}" ${S15}/>${puffs(14, -76)}
  <rect x="-28" y="-32" width="56" height="32" fill="${BLUE}" ${S}/>
  <path d="M-37,-28 L0,-65 L37,-28Z" fill="${CORAL}" ${S}/>
  <path d="M-29,-37 L0,-66 L29,-37 Q25,-31 20,-37 Q15,-30 9,-37 Q4,-31 0,-37 Q-5,-30 -10,-37 Q-15,-31 -20,-37 Q-25,-31 -29,-37Z" fill="${CREAM}" ${S}/>
  ${B_door(0, 7, 20, CORAL, 0, false)}<circle cx="0" cy="-12" r="3.3" fill="none" stroke="#5aa86a" stroke-width="2.2"/>
  ${B_win(-23, -23, 11, 11, YEL)}${B_win(12, -23, 11, 11, YEL)}
  <path d="M-30,0 q5,-5 10,0Z M20,0 q5,-5 10,0Z" fill="${CREAM}" ${S15}/>
  ${B_acc(49, B_snowman())}`;
}
function B_caravan() {
  const wheel = (x) => `<circle cx="${x}" cy="-8" r="8" fill="${CREAM}" ${S}/><path d="M${x - 8},-8 h16 M${x},-16 v16" stroke="${INK}" stroke-width="1.2"/><circle cx="${x}" cy="-8" r="2.2" fill="${YEL}" ${S15}/>`;
  return `
  <rect x="15" y="-72" width="5" height="14" fill="${STONE}" ${S15}/>${puff(15, -75, .7)}
  <path d="M-34,-40 Q-34,-63 0,-63 Q34,-63 34,-40Z" fill="${YEL}" ${S}/>
  <rect x="-30" y="-42" width="60" height="29" fill="${TEAL}" ${S}/>
  <path d="M-30,-36 H30" stroke="${CREAM}" stroke-width="2"/>
  <path d="M-6,-13 V-31 A6,6 0 0 1 6,-31 V-13Z" fill="${CREAM}" ${S}/>${heart(0, -26, .8, CORAL)}
  ${B_win(-25, -32, 10, 10, YEL)}${B_win(15, -32, 10, 10, YEL)}
  ${wheel(-19)}${wheel(19)}
  <path d="M-5,-13 L-7,0 M5,-13 L7,0 M-6,-6.5 H6" fill="none" ${S15}/>
  ${B_acc(49, `<path d="M-9,-1 L9,-5 M9,-1 L-9,-5" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/><path d="M-9,-1 L9,-5 M9,-1 L-9,-5" stroke="${B_MILK}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M0,-4 Q-9,-10 -3,-19 Q-2,-14 2,-24 Q10,-12 0,-4Z" fill="${B_ORANGE}" ${S15}/><path d="M0,-6 Q-4,-10 0,-15 Q4,-10 0,-6Z" fill="${YEL}"/>`)}`;
}
function B_flowerpot() {
  const leaf = (sx) => `<path transform="scale(${sx} 1)" d="M0,-52 Q-13,-62 -21,-51 Q-11,-45 0,-52Z" fill="${B_LEAF}" ${S15}/>`;
  return `
  <path d="M0,-42 V-68 M-4,-42 Q-8,-56 -18,-62 M4,-42 Q9,-54 19,-58" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M0,-42 V-68 M-4,-42 Q-8,-56 -18,-62 M4,-42 Q9,-54 19,-58" fill="none" stroke="#5aa86a" stroke-width="2" stroke-linecap="round"/>
  ${leaf(1)}${leaf(-1)}
  <path d="M-23,-60 q-2,-9 4,-11 q6,2 4,11 q-4,3 -8,0Z" fill="${CORAL}" ${S15}/><path d="M15,-56 q-2,-9 4,-11 q6,2 4,11 q-4,3 -8,0Z" fill="${PINK}" ${S15}/>
  <circle cx="0" cy="-78" r="11.5" fill="${YEL}" ${S}/><circle cx="0" cy="-78" r="5" fill="${B_MILK}" ${S15}/>
  <path d="M-25,0 L-30,-34 H30 L25,0Z" fill="${B_BRICK}" ${S}/>
  <rect x="-34" y="-43" width="68" height="10" rx="3" fill="#f0b08e" ${S}/>
  ${B_door(0, 7, 20, CREAM)}${B_round(-17, -17, 4.6, SEA)}${B_round(17, -17, 4.6, SEA)}
  ${B_acc(48, `<path d="M-7,-11 Q-14,-12 -12,-5" fill="none" ${S}/><path d="M5,-5 L13,-14" ${S}/><path d="M10,-16.5 l5,4" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><rect x="-7" y="-14" width="13" height="14" rx="2" fill="${TEAL}" ${S15}/><path d="M-7,-9 h13" stroke="${CREAM}" stroke-width="1.6"/>`)}`;
}
function B_logcabin() {
  return `
  <rect x="12" y="-70" width="11" height="26" fill="${STONE}" ${S}/>${puffs(13, -74)}
  <rect x="-28" y="-32" width="56" height="32" fill="${B_LOG}" ${S}/>
  <path d="M-28,-24 h56 M-28,-16 h56 M-28,-8 h56" stroke="${INK}" stroke-width="1.2"/>
  <path d="M-36,-30 L0,-64 L36,-30Z" fill="${TEAL}" ${S}/><path d="M-22,-38 L0,-58 L22,-38" fill="none" stroke="${CREAM}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-7,0 V-18 H7 V0Z" fill="${CORAL}" ${S}/><circle cx="3.5" cy="-9" r="1.4" fill="${INK}"/>
  ${B_win(-23, -23, 11, 11, YEL)}${B_win(12, -23, 11, 11, YEL)}
  ${B_acc(49, `<path d="M-7,-12 V-27 M7,-12 V-27" ${S}/><path d="M0,-25 V-17" ${S15}/><rect x="-2.5" y="-18" width="5" height="5" rx="1" fill="${WOODL}" ${S15}/>
    <path d="M-12,-25 L0,-35 L12,-25Z" fill="${CORAL}" ${S}/><rect x="-9" y="-13" width="18" height="13" rx="2" fill="${STONE}" ${S}/><path d="M-5,-8.5 h5 M1,-4.5 h5" stroke="${B_ROCK}" stroke-width="1.8" stroke-linecap="round"/>`)}`;
}
function B_acorn() {
  return `
  <path d="M-2.5,-62 Q-4,-72 3,-75 L7,-71 Q3,-68 3.5,-62Z" fill="${B_BRN}" ${S}/>
  <path d="M-22,0 Q-31,-10 -31,-36 H31 Q31,-10 22,0Z" fill="#edc891" ${S}/>
  <path d="M-37,-33 Q-37,-62 0,-64 Q37,-62 37,-33 Q0,-27 -37,-33Z" fill="${B_MILK}" ${S}/>
  <path d="M-25,-40 q3,3 6,0 M-9,-39 q3,3 6,0 M7,-39 q3,3 6,0 M21,-41 q3,3 6,0 M-17,-49 q3,3 6,0 M-1,-49 q3,3 6,0 M14,-50 q3,3 6,0 M-8,-58 q3,3 6,0 M6,-58 q3,3 6,0" fill="none" stroke="${B_BRN}" stroke-width="1.5" stroke-linecap="round"/>
  ${B_door(0, 7, 19, TEAL)}${B_round(-17, -17, 4.6)}${B_round(17, -17, 4.6)}
  ${B_acc(49, `<path d="M0,-12 V-22" stroke="#5aa86a" stroke-width="2.2" stroke-linecap="round"/><path d="M0,-20 Q-9,-27 -11,-19 Q-5,-15 0,-20Z M0,-22 Q8,-31 12,-23 Q6,-18 0,-22Z" fill="${B_LEAF}" ${S15}/>
    <path d="M-9,0 Q-8,-6 -8,-12 H8 Q8,-6 9,0Z" fill="${B_MILK}" ${S15}/><ellipse cx="0" cy="-12" rx="8" ry="3" fill="#edc891" ${S15}/><ellipse cx="0" cy="-12" rx="3.4" ry="1.2" fill="none" stroke="${WOOD}" stroke-width="1"/>`)}`;
}
const B_bao = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9,0 Q-10,-11 0,-13 Q10,-11 9,0Z" fill="${CREAM}" ${S15}/><path d="M0,-13 v4 M-3.5,-11.5 l1.5,3.5 M3.5,-11.5 l-1.5,3.5" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/></g>`;
const B_steamer = (y, w, h) => `<rect x="${-w}" y="${y - h}" width="${w * 2}" height="${h}" rx="2.5" fill="#edc891" ${S}/><path d="M${-w},${y - h + 4.5} h${w * 2} M${-w},${y - 4.5} h${w * 2}" stroke="${B_LOG}" stroke-width="2.6"/>`;
function B_steamerHouse() {
  return `
  ${puffs(-4, -79)}
  ${B_steamer(0, 30, 27)}${B_steamer(-27, 28, 23)}
  <path d="M-31,-49 Q-28,-66 0,-66 Q28,-66 31,-49Z" fill="${B_LOG}" ${S}/>
  <path d="M-18,-54 q3,3 6,0 M-3,-58 q3,3 6,0 M12,-54 q3,3 6,0" fill="none" stroke="${B_MILK}" stroke-width="1.5" stroke-linecap="round"/>
  ${B_bao(0, -64, 1)}
  ${B_door(0, 7, 20, CORAL)}${B_round(-17, -38.5, 4.6)}${B_round(17, -38.5, 4.6)}
  ${B_acc(49, `${B_steamer(0, 10, 11)}${B_bao(0, -10, .95)}`)}`;
}
function B_boot() {
  return `
  <rect x="-20" y="-84" width="8" height="14" fill="${STONE}" ${S}/>${puff(-20, -87, .7)}
  <path d="M-29,-60 L-7,-79 L15,-60Z" fill="${CORAL}" ${S}/>
  <path d="M-23,-3 V-60 H9 V-30 Q27,-30 33,-15 Q36,-7 33,-3Z" fill="${TEAL}" ${S}/>
  <rect x="-26" y="-63" width="38" height="8" rx="3" fill="${CREAM}" ${S}/>
  <path d="M-25,-5 H34 Q36,-5 36,-2.5 Q36,0 34,0 H-25Z" fill="${B_BRN}" ${S}/>
  <path d="M3,-48 h9 M3,-41 h9 M3,-34 h9" ${S15}/>
  ${B_door(-8, 6.5, 19, WOODL, -5)}${B_round(-8, -41, 5)}<path d="M-8,-46 v10 M-13,-41 h10" stroke="${INK}" stroke-width="1"/>${B_round(20, -16, 4)}
  ${B_acc(50, B_birdhouse())}`;
}
// Round 4: plain, classic cottages.
function B_fairytale() {
  return `
  <path d="M15,-40 L14,-70 H24 L24,-30Z" fill="${STONE}" ${S}/><path d="M12,-70 h14 v4 h-14Z" fill="${STONE}" ${S15}/>${puffs(15, -74)}
  <rect x="-27" y="-32" width="54" height="32" fill="${CREAM}" ${S}/>
  <path d="M-27,-18 H27 M-16,-32 V-18 M16,-32 V-18" stroke="${B_MILK}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M-39,-27 Q-21,-34 -9,-60 Q-4,-72 0,-79 Q4,-72 9,-60 Q21,-34 39,-27 Q0,-21 -39,-27Z" fill="${B_MILK}" ${S}/>
  <path d="M-22,-34 q3,3 6,0 M-6,-36 q3,3 6,0 M10,-35 q3,3 6,0 M-12,-45 q3,3 6,0 M4,-46 q3,3 6,0 M-4,-57 q3,3 6,0" fill="none" stroke="${B_BRN}" stroke-width="1.5" stroke-linecap="round"/>
  ${B_round(0, -66, 3.4, YEL)}
  ${B_door(0, 7.5, 21, CORAL)}${heart(0, -14, .7, CREAM, 1.2)}
  ${B_win(-23, -15, 10, 10)}${B_win(13, -15, 10, 10)}
  ${B_acc(49, `<path d="M0,0 V-24" ${S}/><path d="M-6,0 q1,-5 3,-1 M6,0 q-1,-5 -3,-1" fill="none" stroke="#5aa86a" stroke-width="1.8" stroke-linecap="round"/><path d="M0,-24 Q0,-30 6,-30" fill="none" ${S}/><path d="M6,-30 v2" ${S15}/>
    <rect x="2" y="-28" width="8" height="10" rx="2" fill="${YEL}" ${S15}/><path d="M1,-28 h10" ${S}/>`)}`;
}
function B_stoneCottage() {
  return `
  <rect x="12" y="-70" width="11" height="26" fill="${STONE}" ${S}/><path d="M10,-70 h15 v4 h-15Z" fill="${B_ROCK}" ${S15}/>${puffs(13, -74)}
  <rect x="-28" y="-32" width="56" height="32" fill="${STONE}" ${S}/>
  <path d="M-23,-26 h7 M-9,-27 h6 M18,-27 h6 M-24,-6 h6 M20,-5 h5 M-12,-10 h4 M9,-9 h5 M5,-27 h6" stroke="${B_ROCK}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M-36,-30 L0,-63 L36,-30Z" fill="#9fb0c8" ${S}/><path d="M-23,-38 h46 M-13,-47 h26" stroke="#8496b0" stroke-width="1.6" stroke-linecap="round"/>
  ${B_door(0, 7, 20, WOOD)}
  ${B_win(-23, -23, 11, 11)}${B_win(12, -23, 11, 11)}
  <rect x="-24.5" y="-12" width="14" height="4" rx="1.5" fill="${CORAL}" ${S15}/><rect x="10.5" y="-12" width="14" height="4" rx="1.5" fill="${CORAL}" ${S15}/>
  ${B_acc(49, `<circle cx="0" cy="-18" r="9.5" fill="${B_LEAF}" ${S}/><path d="M-4,-21 q2,-3 5,-3" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="-4" cy="-15" r="1.8" fill="${PINK}" stroke="${INK}" stroke-width="1"/><circle cx="4.5" cy="-19" r="1.8" fill="${CREAM}" stroke="${INK}" stroke-width="1"/><circle cx="2" cy="-12.5" r="1.8" fill="${YEL}" stroke="${INK}" stroke-width="1"/>
    <path d="M-6,0 L-7.5,-9 H7.5 L6,0Z" fill="${B_BRICK}" ${S15}/><rect x="-8.5" y="-11" width="17" height="3.5" rx="1.5" fill="#f0b08e" ${S15}/>`)}`;
}
function B_whiteCottage() {
  return `
  <rect x="13" y="-66" width="10" height="20" fill="${CREAM}" ${S}/><path d="M11,-66 h14 v4 h-14Z" fill="${CORAL}" ${S15}/>${puffs(14, -70)}
  <rect x="-28" y="-32" width="56" height="32" fill="${CREAM}" ${S}/>
  <path d="M-37,-30 L-24,-57 H24 L37,-30Z" fill="${CORAL}" ${S}/><path d="M-27,-39 h54 M-23,-48 h46" stroke="#d9705f" stroke-width="1.6" stroke-linecap="round"/>
  ${B_door(0, 6, 20, TEAL)}
  <path d="M-24.5,-23 h3.5 v11 h-3.5Z M-11,-23 h3.5 v11 h-3.5Z M7.5,-23 h3.5 v11 h-3.5Z M21,-23 h3.5 v11 h-3.5Z" fill="${CORAL}" ${S15}/>
  ${B_win(-21, -23, 10, 11)}${B_win(11, -23, 10, 11)}
  ${B_acc(49, `${tree(0, 0, 1)}<circle cx="-4" cy="-14" r="2" fill="${CORAL}" stroke="${INK}" stroke-width="1"/><circle cx="4" cy="-18" r="2" fill="${CORAL}" stroke="${INK}" stroke-width="1"/><circle cx="1" cy="-11" r="2" fill="${CORAL}" stroke="${INK}" stroke-width="1"/>`)}`;
}

// ============================================================ FAIRGROUND ============================================================
// One carousel, re-dressed. Canopy eave at y -41, so both mounts and their poles always show whole.
function B_horse(x, y, c, sad, E = -41) {
  return `<path d="M${x},${E} V-6" stroke="${INK}" stroke-width="2"/><g transform="translate(${x} ${y})">
    <path d="M-7,-2 q-6,1 -5,7 q3,-3 6,-3Z" fill="${sad}" ${S15}/>
    <path d="M-4,3 l-3,6 M4,3 l4,5" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="8" ry="5" fill="${c}" ${S15}/>
    <path d="M3,-3 L6,-11 Q7,-14.5 10.5,-13.5 L14.5,-10.5 Q15.5,-8.5 13.5,-7.5 L10,-7.5 L8.5,-1Z" fill="${c}" ${S15}/>
    <path d="M7.5,-13.5 l.500,-3.5 l2.5,2.5Z" fill="${c}" ${S15}/>
    <path d="M4.5,-8 L6.5,-12.5" stroke="${sad}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="10.8" cy="-10.8" r=".9" fill="${INK}"/>
    <path d="M-3.5,-4.6 q3.5,-2 7,0 v4 q-3.5,1.5 -7,0Z" fill="${sad}" ${S15}/>
    <path d="M0,-5 V-9" stroke="${INK}" stroke-width="2"/></g>`;
}
function B_bearMount(x, y, c, sad, E = -41) {
  return `<path d="M${x},${E} V-6" stroke="${INK}" stroke-width="2"/><g transform="translate(${x} ${y + 1})">
    ${B_tube("M-5,3 v4.5 M5,3 v4.5", 2.4, c)}
    <circle cx="-8.5" cy="-1.5" r="2" fill="${c}" ${S15}/>
    <ellipse cx="0" cy="0" rx="8.5" ry="5.8" fill="${c}" ${S15}/>
    <circle cx="4.3" cy="-12" r="2.3" fill="${c}" ${S15}/><circle cx="11.7" cy="-12" r="2.3" fill="${c}" ${S15}/>
    <circle cx="8" cy="-7.5" r="5.8" fill="${c}" ${S15}/>
    <ellipse cx="9.5" cy="-5.8" rx="2.7" ry="2.1" fill="${CREAM}" stroke="${INK}" stroke-width=".9"/>
    <circle cx="9.8" cy="-6.6" r=".85" fill="${INK}"/><circle cx="6.2" cy="-8.6" r=".85" fill="${INK}"/><circle cx="11.3" cy="-8.9" r=".85" fill="${INK}"/>
    <path d="M-4.5,-5 q3,-2 6,0 v4 q-3,1.5 -6,0Z" fill="${sad}" ${S15}/></g>`;
}
function B_blimpMount(x, y, c, sad, E = -41) {
  return `<path d="M${x},${E} V-6" stroke="${INK}" stroke-width="2"/><g transform="translate(${x} ${y - 2})">
    <path d="M-8,0 L-14,-5.5 V5.5Z" fill="${sad}" ${S15}/><rect x="-4.5" y="4.5" width="9" height="4.5" rx="1.8" fill="${YEL}" ${S15}/>
    <ellipse cx="0" cy="0" rx="10" ry="6" fill="${c}" ${S15}/><path d="M-9.5,.5 Q0,3.5 9.5,.5" fill="none" stroke="${sad}" stroke-width="2"/></g>`;
}
const B_tent = (c1 = CORAL, c2 = CREAM, fl = YEL) => `<path d="M-17,0 L-13,-22 L0,-38 L13,-22 L17,0Z" fill="${c1}" ${S}/><path d="M-13,-22 Q0,-17 13,-22" fill="none" ${S15}/><path d="M0,0 L-5,-16 h10Z" fill="${c2}" ${S15}/>${flag(0, -38, fl, 10)}`;
const B_balloons = (a = TEAL, b = CORAL) => `<path d="M-2,0 Q-6,-20 -6,-34 M2,0 Q7,-16 6,-26" fill="none" stroke="${INK}" stroke-width="1.2"/><ellipse cx="-6" cy="-42" rx="7" ry="8.5" fill="${a}" ${S15}/><ellipse cx="7" cy="-33" rx="6.5" ry="8" fill="${b}" ${S15}/>`;
function B_ferris() {
  let cabs = ""; const cols = [CORAL, YEL, TEAL, PINK, MINT, B_ORANGE];
  for (let i = 0; i < 6; i++) { const a = (i * 60 + 30) * Math.PI / 180; cabs += `<circle cx="${(14.5 * Math.cos(a)).toFixed(1)}" cy="${(-22 + 14.5 * Math.sin(a)).toFixed(1)}" r="3.4" fill="${cols[i]}" ${S15}/>`; }
  return `<path d="M-10,0 L0,-22 L10,0" fill="none" ${S}/>${mv("mv-ferris", 0, -22, `<circle cx="0" cy="-22" r="14.5" fill="none" ${S}/>
    <path d="M-12.6,-29.2 L12.6,-14.8 M12.6,-29.2 L-12.6,-14.8 M0,-36.5 V-7.5" stroke="${INK}" stroke-width="1.2"/>${cabs}`)}<circle cx="0" cy="-22" r="3.2" fill="${CREAM}" ${S15}/>`;
}
const B_cartBase = (c = CREAM) => `<path d="M9,-14 h6 M7,-6 V0" ${S}/><rect x="-12" y="-18" width="21" height="12" rx="2" fill="${c}" ${S}/><circle cx="-5" cy="-5" r="5" fill="${WOODL}" ${S15}/><circle cx="-5" cy="-5" r="1.3" fill="${INK}"/>`;
const B_iceCart = () => `<path d="M-9,-38 H7 L-1,-17Z" fill="#e8ad74" ${S}/><path d="M-10,-37 Q-11,-50 -1,-50 Q9,-50 8,-37 Q4,-34 -1,-37 Q-6,-34 -10,-37Z" fill="${MINT}" ${S}/><circle cx="-1" cy="-52" r="2.8" fill="${CORAL}" ${S15}/>${B_cartBase(CREAM)}<path d="M-9,-12 h15" stroke="${CORAL}" stroke-width="2.2" stroke-linecap="round"/>`;
const B_flossCart = () => `<path d="M-1,-18 V-30" ${S}/><path d="M-12,-34 Q-14,-41 -8,-43 Q-6,-51 2,-49 Q9,-52 11,-44 Q15,-38 10,-33 Q5,-28 -1,-30 Q-9,-28 -12,-34Z" fill="${PINK}" ${S}/>${B_cartBase(YEL)}<path d="M-9,-12 h15" stroke="${CREAM}" stroke-width="2.2" stroke-linecap="round"/>`;
const B_rocket = () => `<rect x="-12" y="-4" width="24" height="4" rx="2" fill="${STONE}" ${S15}/><path d="M-7,-18 L-14,-4 H-6Z M7,-18 L14,-4 H6Z" fill="${CORAL}" ${S}/>
  <path d="M-7.5,-5 Q-9,-28 0,-44 Q9,-28 7.5,-5Z" fill="${CREAM}" ${S}/><path d="M-5.6,-33 Q-3,-39 0,-44 Q3,-39 5.6,-33Z" fill="${CORAL}" ${S15}/><circle cx="0" cy="-22" r="3.6" fill="${SEA}" ${S15}/>`;
const B_booth = (roof = TEAL) => `<rect x="-11" y="-27" width="22" height="27" fill="${CREAM}" ${S}/><rect x="-7" y="-22" width="14" height="10" rx="2" fill="${SEA}" ${S15}/><path d="M-11,-9 H11" ${S15}/><rect x="-5" y="-6.5" width="10" height="4" rx="1" fill="${YEL}" stroke="${INK}" stroke-width="1"/>
  <path d="M-15,-26 L0,-41 L15,-26Z" fill="${roof}" ${S}/>${flag(0, -41, YEL, 9)}`;
const B_toadstool = (s = 1) => `<g transform="scale(${s})"><path d="M-5,0 Q-6,-12 -4,-16 H4 Q6,-12 5,0Z" fill="${CREAM}" ${S15}/><path d="M-15,-14 Q-13,-32 0,-32 Q13,-32 15,-14 Q0,-10 -15,-14Z" fill="${CORAL}" ${S}/><circle cx="-6" cy="-21" r="2.6" fill="${CREAM}"/><circle cx="5" cy="-25" r="2.2" fill="${CREAM}"/><circle cx="7" cy="-17" r="1.8" fill="${CREAM}"/></g>`;
const B_gramophone = () => `<path d="M2,-12 Q0,-24 -14,-34 L8,-41 Q5,-25 8,-12Z" fill="${YEL}" ${S}/><path d="M-14,-34 Q-4,-33 8,-41" fill="none" ${S15}/><rect x="-11" y="-13" width="22" height="13" rx="2" fill="${WOODL}" ${S}/><circle cx="0" cy="-6.5" r="3" fill="${CORAL}" ${S15}/>`;
const B_gear = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r + .8}" fill="none" stroke="${INK}" stroke-width="4.6" stroke-dasharray="${((r + .8) * Math.PI / 8).toFixed(2)}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S15}/><circle cx="${x}" cy="${y}" r="${r * .32}" fill="${CREAM}" stroke="${INK}" stroke-width="1.2"/>`;
const B_gears = () => `<path d="M-2,0 V-14" ${S}/><rect x="-9" y="-3" width="14" height="3" rx="1.5" fill="${STONE}" ${S15}/>${B_gear(-2, -17, 9.5, YEL)}${B_gear(8.5, -33, 6, TEAL)}`;
const B_pinwheel = () => { let b = ""; for (let i = 0; i < 4; i++) b += `<path transform="rotate(${i * 90})" d="M0,0 L0,-12 Q8,-10 6.5,-3Z" fill="${i % 2 ? YEL : TEAL}" ${S15}/>`;
  return `<path d="M0,0 V-30" ${S}/><g transform="translate(0 -32)">${mv("mv-spin", 0, 0, b)}<circle r="2" fill="${CORAL}" ${S15}/></g>`; };
const B_lolly = () => `<path d="M0,0 V-24" ${S}/><circle cx="0" cy="-33" r="10" fill="${CREAM}" ${S}/><path d="M0,-33 q3,-3 0,-5 q-6,-1 -6,5 q1,7 8,6 q6,-2 4,-9" fill="none" stroke="${CORAL}" stroke-width="2.4" stroke-linecap="round"/>`;
const B_starBalloons = () => `<path d="M-2,0 Q-6,-18 -6,-33 M2,0 Q5,-14 4.5,-23" fill="none" stroke="${INK}" stroke-width="1.2"/>${star(-6, -41, 8, YEL)}${star(4.5, -29.5, 6.5, CREAM)}`;
const B_bearBalloon = () => `<path d="M-2,0 Q-6,-18 -5,-32 M2,0 Q8,-12 8,-22" fill="none" stroke="${INK}" stroke-width="1.2"/><circle cx="-10.5" cy="-47" r="3" fill="${B_LOG}" ${S15}/><circle cx="0" cy="-47" r="3" fill="${B_LOG}" ${S15}/><circle cx="-5.2" cy="-41" r="7.8" fill="${B_LOG}" ${S15}/>
  <ellipse cx="-5.2" cy="-38.8" rx="3" ry="2.3" fill="${CREAM}" stroke="${INK}" stroke-width=".8"/><circle cx="-8" cy="-42.5" r=".8" fill="${INK}"/><circle cx="-2.4" cy="-42.5" r=".8" fill="${INK}"/><ellipse cx="8" cy="-29" rx="6" ry="7.3" fill="${CORAL}" ${S15}/>`;
const B_pennants = () => `<path d="M6,0 V-44" ${S}/><circle cx="6" cy="-46" r="2.5" fill="${YEL}" ${S15}/><path d="M6,-42 Q-4,-36 -12,-40" fill="none" ${S15}/><path d="M3,-40.3 l-1.5,7 l-4,-5Z" fill="${CORAL}" ${S15}/><path d="M-4,-38.5 l-1,7 l-4.5,-5.5Z" fill="${TEAL}" ${S15}/>
  <path d="M6,-27 l-9,3 l9,3.5Z" fill="${YEL}" ${S15}/>`;
const B_crank = () => `${B_tube("M-15,-3 H-5 V-15", 2.2, STONE)}<circle cx="-5" cy="-18" r="3.6" fill="${CORAL}" ${S15}/>
  <path d="M2,-34 v-11 l7,-2 v10" fill="none" ${S15}/><ellipse cx="-.3" cy="-34" rx="2.8" ry="2.2" fill="${INK}"/><ellipse cx="6.7" cy="-37" rx="2.8" ry="2.2" fill="${INK}"/>
  <path d="M-2,-52 v-9" ${S15}/><ellipse cx="-4.3" cy="-52" rx="2.6" ry="2" fill="${INK}"/><path d="M-2,-61 q4,1 4,5" fill="none" ${S15}/>`;
const B_postClock = () => `<rect x="-5" y="-3" width="10" height="3" rx="1.5" fill="${STONE}" ${S15}/><path d="M0,-3 V-28" ${S}/>${B_clock(0, -36, 8.5, { rim: TEAL, rimW: 2 })}`;
const B_pineStar = () => `<rect x="-2" y="-6" width="4" height="6" fill="${WOOD}" ${S15}/><path d="M0,-36 L11,-6 H-11Z" fill="${B_LEAF2}" ${S}/><path d="M-6,-19 q3,-3 5,0 q3,-3 6,0 M-8,-10 q4,-4 7,0 q4,-4 8,0" fill="none" stroke="${CREAM}" stroke-width="2.2" stroke-linecap="round"/>${star(0, -38, 5, YEL)}`;

function B_carousel(o) {
  const E = -41;
  const shapes = { cone: `M-36,${E} L0,-67 L36,${E}Z`, dome: `M-36,${E} Q-35,-67 0,-68 Q35,-67 36,${E}Z`, bell: `M-36,${E} Q-12,-46 0,-68 Q12,-46 36,${E}Z`,
    onion: `M-36,${E} Q-37,-56 -15,-59 Q-4,-61 0,-71 Q4,-61 15,-59 Q37,-56 36,${E}Z`, drum: `M-36,${E} L-28,-57 H28 L36,${E}Z` };
  let sc = ""; for (let i = 0; i < 6; i++) sc += o.leafy
    ? `<path d="M${-36 + i * 12},${E} q1,6 6,8 q5,-2 6,-8Z" fill="${o.sc[i % 2]}" ${S15}/>`
    : `<path d="M${-36 + i * 12},${E} a6,6 0 0 0 12,0Z" fill="${o.sc[i % 2]}" ${S15}/>`;
  const m = o.mount || B_horse;
  return `${o.left ? B_at(-54, o.left) : ""}
  <rect x="-35" y="-6" width="70" height="6" rx="2" fill="${o.base}" ${S}/>${o.baseDeco || ""}
  <rect x="-3" y="${E}" width="6" height="${-6 - E}" fill="${o.pole || CREAM}" ${S15}/>
  ${m(-21, -13, o.m1[0], o.m1[1])}${m(17, -16, o.m2[0], o.m2[1])}
  <path d="${shapes[o.shape]}" fill="${o.roof}" ${S}/>${o.deco || ""}
  <path d="M-36,${E} H36" ${S}/>${sc}
  ${o.finial || ""}${o.right ? B_at(o.rx || 49, o.right) : ""}`;
}
const B_fair = {
  seaside: () => B_carousel({ shape: "bell", roof: MINT, sc: [CREAM, CORAL], base: TEAL, m1: [CREAM, CORAL], m2: [WOODL, TEAL], finial: flag(0, -68, YEL, 10),
    deco: `<path d="M-19,-48 Q0,-42 19,-48" fill="none" stroke="${TEAL}" stroke-width="2.5" stroke-linecap="round"/>`, left: B_iceCart(), right: B_pinwheel(), rx: 50 }),
  bigtop: () => B_carousel({ shape: "cone", roof: CORAL, sc: [CREAM, YEL], base: YEL, m1: [CREAM, TEAL], m2: [WOODL, CORAL], finial: flag(0, -67, YEL, 11),
    deco: star(0, -51, 5.5, CREAM), left: B_ferris(), right: B_balloons(YEL, CREAM), rx: 48 }),
  starlight: () => B_carousel({ shape: "dome", roof: B_NAVY, sc: [YEL, CREAM], base: B_NAVY, m1: [CREAM, BLUE], m2: [WOODL, YEL], finial: B_moon(1, -73.5, 6.5),
    deco: star(-15, -53, 4, YEL) + star(6, -59, 3.2, CREAM) + star(19, -50, 3.2, YEL), left: B_rocket(), right: B_starBalloons() }),
  teddy: () => B_carousel({ shape: "dome", roof: B_HONEY, sc: [CREAM, CORAL], base: CORAL, mount: B_bearMount, m1: [B_LOG, TEAL], m2: [CREAM, CORAL], finial: `<circle cx="0" cy="-71" r="3.6" fill="${CORAL}" ${S}/>`,
    deco: `<path d="M-30,-52 Q0,-46 30,-52" fill="none" stroke="${CREAM}" stroke-width="2.5" stroke-linecap="round"/>`, left: B_tent(TEAL, CREAM, CORAL), right: B_bearBalloon(), rx: 48 }),
  musicbox: () => B_carousel({ shape: "onion", roof: CREAM, sc: [PINK, MINT], base: MINT, m1: [CREAM, PINK], m2: [WOODL, TEAL], finial: `<circle cx="0" cy="-74" r="3.6" fill="${CORAL}" ${S}/>`,
    deco: `<path d="M-33,-50 Q0,-45 33,-50" fill="none" stroke="${PINK}" stroke-width="2.5" stroke-linecap="round"/>`, baseDeco: heart(0, -2.5, .6, CORAL, 1.2),
    left: B_gramophone(), right: B_crank() }),
  sweet: () => { const spr = (x, y, a, c) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-2.5,0 h5" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`;
    return B_carousel({ shape: "dome", roof: CREAM, sc: [CORAL, YEL], base: YEL, m1: [CREAM, CORAL], m2: [WOODL, TEAL], finial: `<path d="M0,-72 q2,-6 7,-7" fill="none" ${S15}/><circle cx="0" cy="-71" r="4.5" fill="${CORAL}" ${S}/>`,
      deco: spr(-22, -49, 30, CORAL) + spr(-8, -57, -20, TEAL) + spr(8, -50, 40, B_LEAF) + spr(22, -52, -30, CORAL) + spr(-2, -47, 10, YEL) + spr(12, -61, -40, TEAL), left: B_flossCart(), right: B_lolly() }); },
  royal: () => B_carousel({ shape: "onion", roof: TEAL, sc: [YEL, CREAM], base: CORAL, pole: YEL, m1: [CREAM, CORAL], m2: [WOODL, B_NAVY], finial: `${flag(0, -72, CORAL, 9)}<circle cx="0" cy="-72" r="3" fill="${YEL}" ${S15}/>`,
    deco: `<path d="M-34,-51 Q0,-46 34,-51" fill="none" stroke="${YEL}" stroke-width="3" stroke-linecap="round"/>`, left: B_booth(CORAL), right: B_pennants() }),
  woodland: () => B_carousel({ shape: "cone", roof: B_LEAF, sc: ["#a5d99a", B_LEAF2], leafy: true, base: WOOD, pole: WOODL, m1: [WOODL, B_LEAF2], m2: [CREAM, CORAL],
    finial: `<path d="M-4,-70 q4,5 8,0Z" fill="#edc891" ${S15}/><path d="M-5,-70 q0,-6 5,-6 q5,0 5,6Z" fill="${B_MILK}" ${S15}/><path d="M0,-76 v-3" ${S15}/>`,
    deco: `<path d="M-14,-50 q3,-5 8,-3 q-2,5 -8,3Z M9,-48 q3,-5 8,-3 q-2,5 -8,3Z" fill="#a5d99a" ${S15}/>`, left: B_toadstool(1) + B_at(13, B_toadstool(.6)), right: pine(-3, 0, 1.2) + pine(6, 1, .72) }),
  winter: () => B_carousel({ shape: "bell", roof: BLUE, sc: [CREAM, CREAM], base: TEAL, m1: [CREAM, CORAL], m2: [WOODL, BLUE], finial: star(0, -73, 6, YEL),
    deco: `<path d="M-14,-50.5 Q-5,-57 0,-69 Q5,-57 14,-50.5 Q11,-45.5 7.5,-50 Q4,-45 0,-50 Q-4,-45 -7.5,-50 Q-11,-45.5 -14,-50.5Z" fill="${CREAM}" ${S15}/>`,
    left: `<g transform="scale(1.350)">${B_snowman()}</g>`, right: B_pineStar() }),
  sky: () => B_carousel({ shape: "dome", roof: SEA, sc: [CREAM, YEL], base: BLUE, mount: B_blimpMount, m1: [MINT, CORAL], m2: [CREAM, TEAL], finial: star(0, -73, 6, YEL),
    deco: cloud(-12, -52, .32) + cloud(13, -56, .26), left: `<g transform="translate(0 -11) scale(.74)">${balloonRide()}</g>`,
    right: `<path d="M-2,-25 Q5,-14 0,0" fill="none" stroke="${INK}" stroke-width="1.2"/><path d="M-3,-48 L6,-36 L-3,-24 L-12,-36Z" fill="${CORAL}" ${S15}/><path d="M-3,-48 V-24 M-12,-36 H6" stroke="${INK}" stroke-width="1"/><path d="M-1,-12 l5,-2 l-1,5Z" fill="${YEL}" ${S15}/>`, rx: 52 }),
  clockwork: () => B_carousel({ shape: "drum", roof: TEAL, sc: [YEL, CREAM], base: B_MILK, pole: YEL, m1: [CREAM, CORAL], m2: [WOODL, TEAL], finial: B_clock(0, -63, 9.5, { rim: YEL, rimW: 2.5 }),
    baseDeco: `<circle cx="-22" cy="-3" r="1.3" fill="${YEL}"/><circle cx="0" cy="-3" r="1.3" fill="${YEL}"/><circle cx="22" cy="-3" r="1.3" fill="${YEL}"/>`, left: B_gears(), right: B_postClock(), rx: 51 }),
};

// ============================================================ STATION ============================================================
// Platform is 80 wide at y -5..0. Nothing reaches below y 0, so the toy train and its track stay clear.
const B_platform = (f = STONE) => `<rect x="-40" y="-5" width="80" height="5" rx="2" fill="${f}" ${S}/>`;
const B_signpost = (x, f = YEL) => B_at(x, `<path d="M0,0 V-18" ${S}/><rect x="-7" y="-27" width="14" height="10" rx="2" fill="${f}" ${S15}/><path d="M-3.5,-22 h7" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`, -5);
function B_stClock() {
  return `${B_platform()}
  <rect x="-30" y="-34" width="60" height="29" fill="${WALL}" ${S}/>
  <path d="M-38,-32 L-30,-47 H30 L38,-32Z" fill="${CORAL}" ${S}/>
  <rect x="-11" y="-62" width="22" height="57" fill="${CREAM}" ${S}/>
  <path d="M-14,-61 L0,-73 L14,-61Z" fill="${TEAL}" ${S}/>
  ${B_clock(0, -49, 8)}
  ${B_door(0, 6, 20, WOOD, -5)}
  <rect x="-26" y="-26" width="10" height="12" rx="2" fill="${SEA}" ${S15}/><rect x="16" y="-26" width="10" height="12" rx="2" fill="${SEA}" ${S15}/>
  ${B_at(-36, `<path d="M0,0 V-20" ${S}/><rect x="-3.5" y="-29" width="7" height="9" rx="1.5" fill="${YEL}" ${S15}/><path d="M-5,-29 h10" ${S}/>`, -5)}`;
}
function B_stDepot() {
  return `${B_platform()}
  <path d="M-36,-5 L-33,-30 M-20,-5 L-23,-30 M-35,-14 L-22,-24 M-21,-14 L-34,-24" fill="none" ${S15}/>
  <rect x="-38" y="-52" width="20" height="22" rx="2" fill="${WOOD}" ${S}/><path d="M-38,-45 h20 M-38,-37 h20" stroke="${INK}" stroke-width="1.2"/>
  <path d="M-41,-51 L-28,-63 L-15,-51Z" fill="${TEAL}" ${S}/>
  ${B_tube("M-18,-34 L-10,-30", 2, STONE)}
  <rect x="20" y="-56" width="8" height="14" fill="${STONE}" ${S}/>${puff(20, -59, .7)}
  <rect x="-10" y="-33" width="44" height="28" fill="${B_BRICK}" ${S}/>
  <path d="M-5,-27 h6 M22,-28 h6 M-6,-12 h6 M24,-10 h6 M8,-29 h5" stroke="#c97a5e" stroke-width="2" stroke-linecap="round"/>
  <path d="M-15,-31 L-8,-45 H32 L39,-31Z" fill="${B_BRN}" ${S}/>
  ${B_door(4, 6, 19, CREAM, -5)}<rect x="17" y="-25" width="11" height="12" rx="2" fill="${SEA}" ${S15}/>`;
}
function B_stSignal() {
  return `${B_platform()}
  <path d="M-32,-5 V-64" ${S}/><path d="M-33,-62 L-44,-55 L-42,-51 L-31,-58Z" fill="${CORAL}" ${S15}/><circle cx="-32" cy="-49" r="2.6" fill="${YEL}" ${S15}/><circle cx="-32" cy="-42" r="2.6" fill="${TEAL}" ${S15}/>
  <path d="M22,-30 L35,-5 M28,-30 L41,-5 M26,-22 h6 M30,-14 h6" fill="none" ${S15}/>
  <rect x="-18" y="-30" width="36" height="25" fill="${B_BRICK}" ${S}/>
  <path d="M-13,-22 h6 M7,-12 h6 M-14,-10 h5" stroke="#c97a5e" stroke-width="2" stroke-linecap="round"/>
  <rect x="-23" y="-52" width="46" height="23" fill="${CREAM}" ${S}/>
  <rect x="-19" y="-47" width="38" height="12" rx="2" fill="${SEA}" ${S15}/><path d="M-6.5,-47 v12 M6.5,-47 v12" stroke="${INK}" stroke-width="1.2"/>
  <path d="M-28,-51 L-20,-64 H20 L28,-51Z" fill="${TEAL}" ${S}/><circle cx="0" cy="-66" r="2.8" fill="${YEL}" ${S15}/>
  ${B_door(0, 5.5, 17, WOOD, -5)}`;
}
function B_stShed() {
  return `${B_platform()}
  <rect x="18" y="-62" width="8" height="16" fill="${STONE}" ${S}/>${puff(18, -65, .7)}
  <path d="M-34,-5 V-38 L0,-66 L34,-38 V-5Z" fill="${B_BRICK}" ${S}/>
  <path d="M-38,-36 L0,-68 L38,-36" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-38,-36 L0,-68 L38,-36" fill="none" stroke="${TEAL}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
  ${B_clock(0, -52, 5.5)}
  <path d="M-16,-5 V-27 A16,16 0 0 1 16,-27 V-5Z" fill="#6b4630" ${S}/>
  <rect x="-3" y="-38" width="6" height="8" fill="${INK}"/>
  <circle cx="0" cy="-19" r="11" fill="${TEAL}" ${S}/><circle cx="0" cy="-19" r="4" fill="${CREAM}" ${S15}/><circle cx="0" cy="-33" r="3" fill="${YEL}" ${S15}/>
  <rect x="-14" y="-10" width="28" height="5" rx="1.5" fill="${CORAL}" ${S15}/><circle cx="-9" cy="-7.5" r="2.2" fill="${CREAM}" ${S15}/><circle cx="9" cy="-7.5" r="2.2" fill="${CREAM}" ${S15}/>`;
}
function B_stAlpine() {
  return `${B_platform()}
  ${pine(-36, -5, 1.1)}
  <rect x="-27" y="-31" width="54" height="26" fill="${B_LOG}" ${S}/>
  <path d="M-27,-22 h54 M-27,-13 h54" stroke="${INK}" stroke-width="1.2"/>
  <path d="M-40,-28 L0,-57 L40,-28Z" fill="${B_BRN}" ${S}/>
  <path d="M-25,-39 L0,-58 L25,-39 Q21,-34 17,-39 Q12,-33 8,-39 Q4,-34 0,-39 Q-4,-34 -8,-39 Q-12,-33 -17,-39 Q-21,-34 -25,-39Z" fill="${CREAM}" ${S}/>
  ${B_door(0, 6, 19, TEAL, -5)}
  <rect x="-22" y="-25" width="10" height="10" rx="2" fill="${YEL}" ${S15}/><rect x="12" y="-25" width="10" height="10" rx="2" fill="${YEL}" ${S15}/>
  <rect x="-24" y="-15" width="14" height="4" rx="1.5" fill="${CORAL}" ${S15}/><rect x="10" y="-15" width="14" height="4" rx="1.5" fill="${CORAL}" ${S15}/>
  <path d="M33,-30 V-25" ${S15}/><path d="M29,-18 Q29,-25 33,-25 Q37,-25 37,-18Z" fill="${YEL}" ${S15}/><circle cx="33" cy="-17" r="1.3" fill="${INK}"/>`;
}
function B_stSeaside() {
  let sc = ""; for (let i = 0; i < 6; i++) sc += `<path d="M${-33 + i * 11},-33 a5.5,5.5 0 0 0 11,0Z" fill="${i % 2 ? CORAL : CREAM}" ${S15}/>`;
  return `${B_platform(B_SAND)}
  <rect x="-30" y="-34" width="60" height="29" fill="${MINT}" ${S}/>
  <path d="M-30,-19 h60" stroke="${TEAL}" stroke-width="1.5"/>
  ${sc}
  <path d="M-37,-33 L-29,-47 H29 L37,-33Z" fill="${CORAL}" ${S}/>
  ${flag(0, -47, YEL, 11)}
  ${B_door(-4, 6, 19, CREAM, -5, false)}<circle cx="-4" cy="-16" r="2.4" fill="${SEA}" ${S15}/>
  <circle cx="-20" cy="-18" r="4.5" fill="${SEA}" ${S15}/>${B_ring(17, -17, 6)}
  <rect x="27" y="-14" width="11" height="9" rx="1.5" fill="${CORAL}" ${S15}/><rect x="29" y="-21" width="8" height="7" rx="1.5" fill="${YEL}" ${S15}/><path d="M27,-10 h11" stroke="${INK}" stroke-width="1"/>`;
}
function B_stGrand() {
  const tower = (x) => `<rect x="${x - 6}" y="-44" width="12" height="39" fill="${CREAM}" ${S}/><path d="M${x - 8},-43 L${x},-56 L${x + 8},-43Z" fill="${CORAL}" ${S}/><rect x="${x - 2.5}" y="-36" width="5" height="8" rx="2.5" fill="${SOFT}" ${S15}/>`;
  const door = (x) => `<path d="M${x - 4.5},-5 V-15 A4.5,4.5 0 0 1 ${x + 4.5},-15 V-5Z" fill="${WOOD}" ${S15}/>`;
  return `${B_platform()}
  <path d="M-30,-24 Q-30,-62 0,-62 Q30,-62 30,-24Z" fill="${TEAL}" ${S}/>
  <path d="M-22,-25 Q-22,-53 0,-53 Q22,-53 22,-25Z" fill="${SEA}" ${S15}/>
  <path d="M0,-53 V-25 M-15,-46 L-9,-25 M15,-46 L9,-25" stroke="${INK}" stroke-width="1.2"/>
  <rect x="-30" y="-26" width="60" height="21" fill="${STONE}" ${S}/>
  ${door(-13)}${door(0)}${door(13)}
  ${tower(-34)}${tower(34)}
  ${B_clock(0, -62, 6.5)}`;
}
function B_stBlimp() {
  return `${B_platform()}
  <path d="M24,-5 L28,-52 L32,-5 M25.3,-20 H30.7 M26.5,-35 H29.5" fill="none" ${S15}/>
  <path d="M-17,-59 L-25,-66 V-51Z" fill="${CORAL}" ${S15}/>
  <ellipse cx="4" cy="-59" rx="23" ry="9.5" fill="${MINT}" ${S}/>
  <path d="M-18,-58 Q4,-52 26,-58" fill="none" stroke="${TEAL}" stroke-width="2.5"/>
  <rect x="-3" y="-50.5" width="13" height="5" rx="2" fill="${YEL}" ${S15}/>
  <rect x="-32" y="-30" width="48" height="25" fill="${WALL}" ${S}/>
  <path d="M-38,-28 L-31,-41 H15 L22,-28Z" fill="${CORAL}" ${S}/>
  ${B_door(-8, 6, 18, WOOD, -5)}
  <rect x="-28" y="-23" width="10" height="11" rx="2" fill="${SEA}" ${S15}/><rect x="3" y="-23" width="10" height="11" rx="2" fill="${SEA}" ${S15}/>`;
}
function B_stPagoda() {
  return `${B_platform()}
  ${B_lantern(-35, -27)}${B_lantern(35, -27)}
  <rect x="-27" y="-30" width="54" height="25" fill="${CREAM}" ${S}/>
  <rect x="-24" y="-30" width="5" height="25" fill="${CORAL}" ${S15}/><rect x="19" y="-30" width="5" height="25" fill="${CORAL}" ${S15}/>
  <rect x="-14" y="-52" width="28" height="12" fill="${CREAM}" ${S}/><rect x="-4" y="-49" width="8" height="6" rx="1.5" fill="${YEL}" ${S15}/>
  <path d="M-43,-27 Q-34,-31 -28,-42 H28 Q34,-31 43,-27 L38,-24 H-38Z" fill="${B_JADE}" ${S}/>
  <path d="M-25,-50 Q-18,-53 -14,-62 H14 Q18,-53 25,-50 L21,-47 H-21Z" fill="${B_JADE}" ${S}/>
  <circle cx="0" cy="-65" r="3" fill="${YEL}" ${S15}/>
  <circle cx="0" cy="-15" r="9.5" fill="${CORAL}" ${S}/><path d="M0,-24.5 V-5.5" stroke="${INK}" stroke-width="1.2"/><circle cx="-2.5" cy="-15" r="1.2" fill="${YEL}"/><circle cx="2.5" cy="-15" r="1.2" fill="${YEL}"/>`;
}
function B_stParcel() {
  const box = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${f}" ${S15}/><path d="M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}" stroke="${CORAL}" stroke-width="1.5"/>`;
  return `${B_platform()}
  <rect x="-30" y="-34" width="56" height="29" fill="#ffe9a8" ${S}/>
  <path d="M-36,-32 L-29,-46 H25 L32,-32Z" fill="${TEAL}" ${S}/>
  <g transform="translate(-2 -47)"><rect x="-11" y="-14" width="22" height="14" rx="2" fill="${CREAM}" ${S}/><path d="M-11,-13 L0,-5.5 L11,-13" fill="none" ${S15}/>${heart(0, -4.5, .55, CORAL, 1)}</g>
  <rect x="-25" y="-26" width="20" height="21" rx="2" fill="${WOOD}" ${S}/><path d="M-25,-19 h20 M-25,-12 h20" stroke="${INK}" stroke-width="1.2"/>
  ${B_door(11, 6, 19, CORAL, -5)}
  ${box(25, -15, 11, 10, WOODL)}${box(31, -23, 9, 8, CREAM)}${box(-39, -13, 9, 8, WOODL)}`;
}
function B_stWhistle() {
  return `${B_platform(WOODL)}
  <rect x="-26" y="-31" width="40" height="26" fill="${WOODL}" ${S}/><path d="M-26,-22 h40 M-26,-13 h40" stroke="${WOOD}" stroke-width="1.5"/>
  <path d="M-33,-30 L-28,-42 H18 L23,-30Z" fill="${TEAL}" ${S}/>
  <rect x="-13" y="-52" width="16" height="9" rx="2" fill="${YEL}" ${S15}/><path d="M-9,-47.5 h8" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M-17,-11 V-5 M3,-11 V-5" ${S}/><rect x="-20" y="-15" width="26" height="4.5" rx="2" fill="${CORAL}" ${S}/>
  <path d="M29,-5 V-42" ${S}/>${B_clock(29, -51, 8, { rim: CORAL, rimW: 2.4 })}
  <rect x="-38" y="-14" width="10" height="9" rx="1.5" fill="${CORAL}" ${S15}/><path d="M-35,-14 v-2.5 h4 v2.5" fill="none" ${S15}/>`;
}
function B_stCanopy() { // round 4: a second station with a train in it, side-on under a platform canopy
  const wheel = (x) => `<circle cx="${x}" cy="-4" r="4" fill="${CREAM}" ${S15}/><circle cx="${x}" cy="-4" r="1.1" fill="${INK}"/>`;
  return `${B_platform()}
  <rect x="-39" y="-30" width="21" height="25" fill="${WALL}" ${S}/><path d="M-42,-29 L-28.5,-41 L-15,-29Z" fill="${CORAL}" ${S}/>
  <rect x="-33" y="-23" width="9" height="9" rx="2" fill="${SEA}" ${S15}/>
  <path d="M-13,-5 V-40 M40,-5 V-40" ${S}/>
  <g transform="translate(13 -5)">${puff(6, -26, .6)}
    <rect x="-16" y="-26" width="13" height="20" rx="1.5" fill="${YEL}" ${S}/><rect x="-13" y="-22" width="7" height="7" rx="1.5" fill="${SEA}" ${S15}/><rect x="-18" y="-29" width="17" height="4" rx="2" fill="${B_BRN}" ${S15}/>
    <rect x="-3" y="-19" width="18" height="13" rx="3" fill="${BLUE}" ${S}/><rect x="6" y="-26" width="5" height="7" fill="${INK}"/><rect x="4.5" y="-28" width="8" height="3.5" rx="1.5" fill="${INK}"/>
    <circle cx="1.5" cy="-21" r="2.6" fill="${CORAL}" ${S15}/><path d="M15,-6 h5 l-5,-6Z" fill="${CORAL}" ${S15}/>
    ${wheel(-10)}${wheel(1)}${wheel(11)}</g>
  <path d="M-19,-39 Q13,-62 45,-39Z" fill="${TEAL}" ${S}/>
  <path d="M-19,-39 a4,3.5 0 0 0 8,0 a4,3.5 0 0 0 8,0 a4,3.5 0 0 0 8,0 a4,3.5 0 0 0 8,0 a4,3.5 0 0 0 8,0 a4,3.5 0 0 0 8,0 a4,3.5 0 0 0 8,0 a4,3.5 0 0 0 8,0Z" fill="${CREAM}" ${S15}/>
  ${B_clock(13, -52, 5)}`;
}

// ============================================================ HARBOUR ============================================================
// mark(): the landmark, on its rock, at most 72 tall (the lighthouse's size), so its tip stays under the track.
// boat(): the vessel, on its own waves.
const B_rock = () => `<path d="M-20,2 Q-18,-9 -6,-8 Q2,-14 12,-8 Q22,-8 22,2Z" fill="${B_ROCK}" ${S}/>`;
const B_waves = () => `<path d="M-30,6 q5,-4 10,0 q5,4 10,0 M12,7 q5,-4 10,0 q5,4 10,0" fill="none" stroke="${CREAM}" stroke-width="1.8" stroke-linecap="round"/>`;
const B_hb = {
  clockMark: () => `${B_rock()}
    <path d="M-6,-52 V-61 M6,-52 V-61" ${S}/><path d="M-3.5,-53 Q-3.5,-59 0,-59 Q3.5,-59 3.5,-53Z" fill="${YEL}" ${S15}/>
    <path d="M-11,-60 L0,-70 L11,-60Z" fill="${CORAL}" ${S}/>
    <rect x="-10" y="-51" width="20" height="44" fill="${CREAM}" ${S}/><rect x="-12" y="-54" width="24" height="5" rx="2" fill="${TEAL}" ${S15}/>
    ${B_clock(0, -35, 6.5, { rim: YEL, rimW: 2.2 })}
    <path d="M-10,-21 H10" stroke="${BLUE}" stroke-width="3"/>
    <path d="M-3.5,-7 V-14 A3.5,3.5 0 0 1 3.5,-14 V-7Z" fill="${WOOD}" ${S15}/>`,
  tug: () => `
    <rect x="-4" y="-40" width="8" height="15" fill="${YEL}" ${S}/><rect x="-4" y="-40" width="8" height="4.5" fill="${INK}"/>${puff(-3, -43, .7)}
    <rect x="-11" y="-26" width="22" height="16" rx="2" fill="${CREAM}" ${S}/><rect x="-13" y="-28" width="26" height="4.5" rx="2" fill="${TEAL}" ${S15}/>
    <circle cx="-4.5" cy="-17" r="3" fill="${SEA}" ${S15}/><circle cx="4.5" cy="-17" r="3" fill="${SEA}" ${S15}/>
    <path d="M-27,-11 H24 Q29,-11 27,-5 L22,4 H-17 Q-25,2 -27,-11Z" fill="${CORAL}" ${S}/><path d="M-24,-5.5 H25" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="-10" cy="-2" r="2.6" fill="none" stroke="${INK}" stroke-width="2.2"/><circle cx="8" cy="-2" r="2.6" fill="none" stroke="${INK}" stroke-width="2.2"/>
    ${B_waves()}`,
  boathouse: () => `
    <path d="M-14,2 V-11 M0,2 V-11 M14,2 V-11" ${S}/>
    ${flag(0, -51, YEL, 11)}
    <rect x="-16" y="-35" width="32" height="24" fill="${TEAL}" ${S}/>
    <path d="M-21,-34 L0,-51 L21,-34Z" fill="${CORAL}" ${S}/>
    <path d="M-9,-11 V-21 A9,9 0 0 1 9,-21 V-11Z" fill="${WOODL}" ${S}/><path d="M0,-30 V-11" stroke="${INK}" stroke-width="1.2"/>
    ${B_ring(0, -38.5, 4.2)}
    <rect x="-20" y="-13" width="40" height="4.5" rx="2" fill="${WOOD}" ${S}/>`,
  rowboat: () => `
    <path d="M-13,-6 V-24 M13,-6 V-24" ${S}/>
    <path d="M-18,-23 Q0,-37 18,-23Z" fill="${MINT}" ${S}/><path d="M-18,-23 a4.5,4 0 0 0 9,0 a4.5,4 0 0 0 9,0 a4.5,4 0 0 0 9,0 a4.5,4 0 0 0 9,0Z" fill="${CREAM}" ${S15}/>
    <path d="M-25,-8 Q-22,5 -13,5 H13 Q22,5 25,-8Z" fill="${WOODL}" ${S}/><path d="M-22,-2.5 H22" stroke="${WOOD}" stroke-width="2" stroke-linecap="round"/>
    <path d="M2,-9 L-17,6" ${S}/><path d="M-15,3 l-6,5 l4,2.5 l5,-5Z" fill="${CORAL}" ${S15}/>
    <path d="M14,7 q5,-4 10,0 q5,4 10,0" fill="none" stroke="${CREAM}" stroke-width="1.8" stroke-linecap="round"/>`,
  lanternTower: () => `${B_rock()}
    <rect x="-9" y="-23" width="18" height="16" fill="${CREAM}" ${S}/><path d="M-3,-7 V-14 A3,3 0 0 1 3,-14 V-7Z" fill="${CORAL}" ${S15}/>
    <rect x="-7" y="-41" width="14" height="13" fill="${CREAM}" ${S}/><circle cx="0" cy="-34" r="2.6" fill="${CORAL}" ${S15}/>
    <rect x="-5.5" y="-58" width="11" height="11" fill="${YEL}" ${S}/><path d="M0,-58 v11" stroke="${INK}" stroke-width="1"/>
    <path d="M-18,-20 Q-12,-23 -9,-30 H9 Q12,-23 18,-20 L14.5,-17.5 H-14.5Z" fill="${B_JADE}" ${S}/>
    <path d="M-15,-39 Q-10,-42 -7,-48 H7 Q10,-42 15,-39 L12,-36.5 H-12Z" fill="${B_JADE}" ${S}/>
    <path d="M-12,-56 Q-6,-58 0,-70 Q6,-58 12,-56 L9.5,-53.5 H-9.5Z" fill="${B_JADE}" ${S}/>`,
  junk: () => `
    <path d="M4,-10 V-48 M-13,-10 V-38" ${S}/>
    <path d="M5,-46 Q20,-44 22,-28 Q22,-17 18,-11 H5Z" fill="${CORAL}" ${S}/><path d="M5,-37 H19 M5,-28 H22 M5,-19 H21" stroke="${INK}" stroke-width="1.2"/>
    <path d="M-12,-36 Q-1,-34 0,-23 L-2,-11 H-12Z" fill="${YEL}" ${S}/><path d="M-12,-28 H-1 M-12,-19 H-1" stroke="${INK}" stroke-width="1.2"/>
    <path d="M4,-48 l-8,-2.5 l8,-3Z" fill="${TEAL}" ${S15}/>
    <path d="M-27,-14 L-20,-9 H19 L29,-17 Q27,-2 17,4 H-17 Q-24,-2 -27,-14Z" fill="${B_MILK}" ${S}/><path d="M-21,-3 H21" stroke="${WOODL}" stroke-width="2" stroke-linecap="round"/>
    ${B_waves()}`,
  kiosk: () => `${B_rock()}
    ${flag(0, -47, YEL, 12)}
    <rect x="-12" y="-31" width="24" height="24" fill="${CREAM}" ${S}/>
    <path d="M-16,-30 Q-15,-47 0,-47 Q15,-47 16,-30Z" fill="${CORAL}" ${S}/>
    <rect x="-8" y="-27" width="16" height="9" rx="2" fill="${SEA}" ${S15}/><path d="M-12,-16 H12" ${S15}/>
    ${B_ring(0, -11, 4)}
    ${B_at(16, `<path d="M0,-5 V-25" ${S}/><path d="M-1,-25 h5 l2.5,3 l-2.5,3 h-5Z" fill="${YEL}" ${S15}/>`)}`,
  steamer: () => `
    <circle cx="-24" cy="-3" r="8.5" fill="${TEAL}" ${S}/><path d="M-32.5,-3 h17 M-24,-11.5 v17 M-30,-9 l12,12 M-18,-9 l-12,12" stroke="${INK}" stroke-width="1.2"/>
    <rect x="-9" y="-40" width="6" height="14" fill="${CORAL}" ${S}/><rect x="1" y="-40" width="6" height="14" fill="${CORAL}" ${S}/><path d="M-9,-38 h6 M1,-38 h6" stroke="${INK}" stroke-width="3"/>${puff(-8, -43, .6)}${puff(2, -45, .7)}
    <rect x="-13" y="-27" width="24" height="9" rx="1.5" fill="${CREAM}" ${S}/>
    <rect x="-19" y="-19" width="40" height="11" rx="1.5" fill="${WALL}" ${S}/>
    <rect x="-14" y="-16" width="5" height="5" rx="1" fill="${SEA}" ${S15}/><rect x="-5" y="-16" width="5" height="5" rx="1" fill="${SEA}" ${S15}/><rect x="4" y="-16" width="5" height="5" rx="1" fill="${SEA}" ${S15}/><rect x="13" y="-16" width="5" height="5" rx="1" fill="${SEA}" ${S15}/>
    <path d="M-22,-9 H30 L24,4 H-18Z" fill="${CREAM}" ${S}/><path d="M-20,-1 H26" stroke="${CORAL}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M12,7 q5,-4 10,0 q5,4 10,0" fill="none" stroke="${CREAM}" stroke-width="1.8" stroke-linecap="round"/>`,
  lookout: () => `${B_rock()}
    <path d="M-11,-6 L-8,-42 M11,-6 L8,-42 M-10.5,-12 L9,-30 M10.5,-12 L-9,-30" fill="none" ${S}/>
    ${flag(0, -64, CORAL, 8)}
    <path d="M-9,-44 V-55 M9,-44 V-55" ${S}/><path d="M-14,-54 L0,-65 L14,-54Z" fill="${TEAL}" ${S}/>
    <path d="M-11,-44 V-50 H11 V-44Z" fill="${WOODL}" ${S}/>
    <rect x="-14" y="-45" width="28" height="4.5" rx="2" fill="${WOOD}" ${S}/>
    <rect x="9" y="-13" width="11" height="6" rx="1" fill="${WOOD}" ${S15}/><path d="M9,-13 Q9,-19 14.5,-19 Q20,-19 20,-13Z" fill="${YEL}" ${S15}/>`,
  pirate: () => `
    <path d="M0,-10 V-50" ${S}/>
    <path d="M-15,-41 Q0,-45 15,-41 Q11,-29 15,-17 Q0,-21 -15,-17 Q-11,-29 -15,-41Z" fill="${CREAM}" ${S}/>${heart(0, -28, 1.5, CORAL)}
    <path d="M0,-50 l9,-3 l-9,-3.5Z" fill="${B_NAVY}" ${S15}/>
    <path d="M-27,-18 L-22,-11 H16 L27,-20 Q28,-4 18,4 H-15 Q-25,0 -27,-18Z" fill="${B_BRN}" ${S}/>
    <path d="M-23,-7 H24" stroke="${YEL}" stroke-width="2" stroke-linecap="round"/><circle cx="-9" cy="-1.5" r="2.2" fill="${SEA}" ${S15}/><circle cx="5" cy="-1.5" r="2.2" fill="${SEA}" ${S15}/>
    ${B_waves()}`,
  crane: () => `
    <rect x="-13" y="-7" width="26" height="9" rx="2" fill="${STONE}" ${S}/>
    <path d="M-5,-7 V-49 M5,-7 V-49 M-5,-9 L5,-19 L-5,-29 L5,-39 L-5,-49" fill="none" ${S15}/>
    <path d="M17,-58 V-40" ${S15}/><rect x="12.5" y="-41" width="9" height="8" rx="1" fill="${WOODL}" ${S15}/>
    <rect x="-20" y="-63" width="42" height="5" rx="2" fill="${CORAL}" ${S}/><rect x="-20" y="-59" width="9" height="8" rx="1.5" fill="${SOFT}" ${S15}/>
    <rect x="-7" y="-59" width="14" height="12" rx="2" fill="${YEL}" ${S}/><rect x="-3.5" y="-56" width="7" height="5" rx="1" fill="${SEA}" ${S15}/>
    <circle cx="0" cy="-66" r="2.6" fill="${CORAL}" ${S15}/>`,
  cargo: () => { const c = (x, y, f) => `<rect x="${x}" y="${y}" width="9" height="7.5" rx="1" fill="${f}" ${S15}/>`;
    return `
    <rect x="18" y="-37" width="6" height="10" fill="${CORAL}" ${S}/><path d="M18,-35 h6" stroke="${INK}" stroke-width="3"/>
    <rect x="13" y="-28" width="15" height="18" rx="1.5" fill="${CREAM}" ${S}/><rect x="16" y="-24" width="9" height="5" rx="1" fill="${SEA}" ${S15}/>
    ${c(-24, -18, YEL)}${c(-15, -18, CORAL)}${c(-6, -18, MINT)}${c(3, -18, WOODL)}${c(-19.5, -25.5, TEAL)}${c(-10.5, -25.5, CREAM)}${c(-1.5, -25.5, CORAL)}
    <path d="M-31,-11 H31 L26,4 H-23 Q-29,0 -31,-11Z" fill="${BLUE}" ${S}/><path d="M-27,-1.5 H28" stroke="${CORAL}" stroke-width="2.5" stroke-linecap="round"/>
    ${B_waves()}`; },
  buoy: () => `
    <path d="M-10,-14 L-4,-45 H4 L10,-14 M-8.5,-22 L7,-32 M8.5,-22 L-7,-32" fill="none" ${S}/>
    <path d="M-4,-21 Q-4,-28 0,-28 Q4,-28 4,-21Z" fill="${YEL}" ${S15}/><circle cx="0" cy="-20" r="1.3" fill="${INK}"/>
    <rect x="-5" y="-55" width="10" height="10" rx="2" fill="${YEL}" ${S}/><path d="M-7,-54 Q0,-62 7,-54Z" fill="${TEAL}" ${S15}/>
    <g transform="translate(1 -60)"><path d="M-6,-3 q-5,-1 -7,-4 q5,-1 8,1Z" fill="${STONE}" ${S15}/><ellipse cx="0" cy="-3" rx="6.5" ry="4.5" fill="${CREAM}" ${S15}/><circle cx="5" cy="-7.5" r="3.6" fill="${CREAM}" ${S15}/><path d="M8,-8 l4.5,1 l-4.5,1.5Z" fill="${B_ORANGE}" stroke="${INK}" stroke-width=".8"/><circle cx="5.8" cy="-8.2" r=".8" fill="${INK}"/></g>
    <path d="M-15,0 Q-17,-13 -10,-15 H10 Q17,-13 15,0Z" fill="${CORAL}" ${S}/><path d="M-15.5,-7 H15.5" stroke="${CREAM}" stroke-width="3"/>
    <path d="M-24,3 q5,-4 10,0 q5,4 10,0 q5,-4 10,0 q5,4 10,0" fill="none" stroke="${CREAM}" stroke-width="1.8" stroke-linecap="round"/>`,
  sub: () => `
    ${B_tube("M3,-24 V-39 H10", 2.2, YEL)}
    <rect x="-7" y="-28" width="16" height="14" rx="4" fill="${YEL}" ${S}/>
    <path d="M-24,-7 L-32,-15 V1Z" fill="${CORAL}" ${S}/>
    <ellipse cx="1" cy="-7" rx="27" ry="11.5" fill="${YEL}" ${S}/>
    <circle cx="-11" cy="-8" r="3.6" fill="${SEA}" ${S15}/><circle cx="1" cy="-8" r="3.6" fill="${SEA}" ${S15}/><circle cx="13" cy="-8" r="3.6" fill="${SEA}" ${S15}/>
    <path d="M-22,-13 Q1,-20 24,-13" fill="none" stroke="${CORAL}" stroke-width="2"/>
    <path d="M-30,5 q5,-4 10,0 q5,4 10,0 q5,-4 10,0 q5,4 10,0 q5,-4 10,0 q5,4 10,0" fill="none" stroke="${CREAM}" stroke-width="1.8" stroke-linecap="round"/>`,
  bandstand: () => `${B_rock()}
    ${flag(0, -55, CORAL, 11)}
    <path d="M-15,-11 V-37 M-5,-11 V-37 M5,-11 V-37 M15,-11 V-37" ${S15}/>
    <rect x="-17" y="-20" width="34" height="10" fill="${CREAM}" ${S}/><path d="M-17,-15 H17" stroke="${INK}" stroke-width="1"/>
    <path d="M-22,-35 Q-10,-39 0,-56 Q10,-39 22,-35Z" fill="${MINT}" ${S}/>
    <path d="M-22,-35 a5.5,4.5 0 0 0 11,0 a5.5,4.5 0 0 0 11,0 a5.5,4.5 0 0 0 11,0 a5.5,4.5 0 0 0 11,0Z" fill="${CREAM}" ${S15}/>
    <rect x="-19" y="-11" width="38" height="4.5" rx="2" fill="${STONE}" ${S}/>`,
  swan: () => `
    <path d="M-24,-10 l-6,-7 l9,2Z" fill="${CREAM}" ${S}/>
    ${B_tube("M17,-8 Q29,-20 20,-31 Q16,-36 11,-33", 5.5, CREAM)}
    <path d="M8,-34.5 l-7,2.5 l7,2Z" fill="${B_ORANGE}" ${S15}/><circle cx="13" cy="-34" r="1" fill="${INK}"/>
    <path d="M9,-39 l1.5,-5 l3,3.5 l3,-3.5 l1,5.5Z" fill="${YEL}" ${S15}/>
    <path d="M-25,-9 Q-26,4 -12,4 H12 Q25,4 25,-6 Q25,-13 16,-13 H-16 Q-23,-13 -25,-9Z" fill="${CREAM}" ${S}/>
    <path d="M-17,-7 Q-9,-23 7,-12 Q0,-3 -17,-7Z" fill="${CREAM}" ${S15}/><path d="M-10,-9 q5,-5 11,-2" fill="none" stroke="${B_ROCK}" stroke-width="1.5" stroke-linecap="round"/>
    ${B_waves()}`,
  shack: () => `${B_rock()}
    <g transform="translate(0 -44)"><rect x="-11" y="-13" width="22" height="12" rx="2" fill="${CREAM}" ${S}/><ellipse cx="-1.5" cy="-7" rx="5" ry="3" fill="${CORAL}" ${S15}/><path d="M3,-7 l4.5,-3 v6Z" fill="${CORAL}" ${S15}/></g>
    <rect x="-14" y="-33" width="28" height="26" fill="${BLUE}" ${S}/><path d="M-14,-15 H14" stroke="${SEA}" stroke-width="1.5"/>
    <path d="M-19,-32 L-15,-44 H15 L19,-32Z" fill="${SOFT}" ${S}/>
    <rect x="-9" y="-27" width="12" height="9" rx="1.5" fill="${WALL}" ${S15}/><path d="M-11,-28 h16 l1.5,5 h-19Z" fill="${CORAL}" ${S15}/>
    <path d="M9,-28 V-22" ${S15}/><circle cx="9" cy="-19.5" r="2.8" fill="${CORAL}" ${S15}/><circle cx="9" cy="-13" r="2.8" fill="${YEL}" ${S15}/>`,
  trawler: () => `
    <path d="M8,-12 V-46 M8,-42 L27,-24" ${S}/><path d="M27,-24 L21,-11 L30,-13Z" fill="${WOODL}" ${S15}/><path d="M24,-18 l4,4 M22,-14 l3,2" stroke="${INK}" stroke-width=".9"/>
    <path d="M8,-46 l-8,-2.5 l8,-3Z" fill="${YEL}" ${S15}/>
    <rect x="-17" y="-28" width="16" height="16" rx="1.5" fill="${CREAM}" ${S}/><rect x="-19" y="-31" width="20" height="4.5" rx="2" fill="${CORAL}" ${S15}/><rect x="-13" y="-23" width="8" height="6" rx="1" fill="${SEA}" ${S15}/>
    <path d="M-27,-13 H30 L20,4 H-17 Q-25,2 -27,-13Z" fill="${TEAL}" ${S}/><path d="M-24,-6 H25" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>
    ${B_waves()}`,
  hut: () => `<path d="M-20,2 Q-18,-9 -6,-8 Q2,-14 12,-8 Q22,-8 22,2Z" fill="#f6e3b4" ${S}/>
    <path d="M-10,-6 V-14 M10,-6 V-14" ${S}/>
    ${flag(0, -52, CORAL, 11)}
    <rect x="-13" y="-39" width="26" height="26" fill="#ffe9a8" ${S}/>
    <path d="M-18,-38 L0,-53 L18,-38Z" fill="${TEAL}" ${S}/>
    <path d="M-5,-13 V-27 A5,5 0 0 1 5,-27 V-13Z" fill="${CORAL}" ${S}/><circle cx="0" cy="-25" r="2" fill="${SEA}" stroke="${INK}" stroke-width="1"/>
    <rect x="-16" y="-15" width="32" height="4.5" rx="2" fill="${WOOD}" ${S}/>`,
  duck: () => `
    <path d="M-24,-13 Q-27,5 -7,5 H9 Q26,5 26,-9 Q26,-16 18,-17 H4 Q-8,-17 -14,-13 Q-19,-19 -24,-13Z" fill="${YEL}" ${S}/>
    <path d="M20,-28 l10,2.5 l-9,4.5Z" fill="${B_ORANGE}" ${S15}/>
    <circle cx="11" cy="-27" r="11.5" fill="${YEL}" ${S}/><circle cx="15" cy="-30" r="1.5" fill="${INK}"/>
    <path d="M-12,-8 Q-3,-17 8,-8 Q0,-1 -12,-8Z" fill="${YEL}" ${S15}/>
    ${B_waves()}`,
  snug: () => `${B_rock()}
    <rect x="7" y="-21" width="15" height="14" fill="${WALL}" ${S}/><path d="M4,-20 L14.5,-30 L25,-20Z" fill="${CORAL}" ${S}/><rect x="12" y="-16" width="6" height="6" rx="1" fill="${YEL}" ${S15}/>
    <path d="M-15,-7 L-11,-38 H11 L15,-7Z" fill="${CREAM}" ${S}/>
    <path d="M-13.2,-21 L-12,-30 H12 L13.2,-21Z" fill="${TEAL}" ${S15}/>
    <rect x="-14" y="-42" width="28" height="5" rx="2" fill="${CORAL}" ${S15}/>
    <rect x="-8" y="-54" width="16" height="12" fill="${YEL}" ${S}/><path d="M-2.7,-54 v12 M2.7,-54 v12" stroke="${INK}" stroke-width="1"/>
    <path d="M-11,-54 Q-10,-65 0,-65 Q10,-65 11,-54Z" fill="${TEAL}" ${S}/><circle cx="0" cy="-67.5" r="2.6" fill="${YEL}" ${S15}/>
    <path d="M-4,-7 V-15 A4,4 0 0 1 4,-15 V-7Z" fill="${CORAL}" ${S15}/>`,
  bottle: () => `
    <rect x="27" y="-15" width="7" height="9" rx="1.5" fill="${WOOD}" ${S15}/>
    <path d="M-27,-19 Q-29,-10 -27,-2 Q-26,3 -20,3 H12 Q18,3 20,-3 L28,-5.5 V-15.5 L20,-18 Q18,-24 12,-24 H-20 Q-26,-24 -27,-19Z" fill="${MINT}" ${S}/>
    <path d="M-4,-7 V-21" ${S15}/><path d="M-3,-20 L6,-8 H-3Z" fill="${CREAM}" ${S15}/><path d="M-5,-18 L-12,-8 H-5Z" fill="${YEL}" ${S15}/>
    <path d="M-15,-7 H8 L5,-1.5 H-12Z" fill="${CORAL}" ${S15}/>
    <path d="M-22,-17 q1,-3 5,-3.5" fill="none" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>
    ${B_waves()}`,
};

// ============================================================ TOWN SQUARE ============================================================
// Base stays inside x -27..27 (the fountain's width) so the friend beside it has room; up to 112 tall.
function B_grandfather() {
  return `
  <path d="M-16,-91 Q-14,-104 -3,-100 Q0,-99 3,-100 Q14,-104 16,-91Z" fill="${B_MILK}" ${S}/><circle cx="0" cy="-104" r="3.5" fill="${YEL}" ${S15}/>
  <rect x="-10" y="-64" width="20" height="54" fill="${WOOD}" ${S}/>
  <rect x="-5.5" y="-56" width="11" height="38" rx="5.5" fill="${CREAM}" ${S15}/>
  <path d="M0,-55 V-30" ${S15}/><circle cx="0" cy="-27" r="4" fill="${YEL}" ${S15}/>
  <rect x="-14" y="-92" width="28" height="29" rx="2" fill="${B_MILK}" ${S}/>
  ${B_clock(0, -77.5, 10.5)}
  <rect x="-15" y="-13" width="30" height="13" rx="2" fill="${B_MILK}" ${S}/><path d="M-9,-6.5 h18" stroke="${WOOD}" stroke-width="2" stroke-linecap="round"/>`;
}
function B_bigben() {
  return `
  ${puff(-28, -55, .55)}
  <path d="M-12,-27 Q-22,-28 -21,-45 L-25,-48 L-18,-51 Q-16,-38 -12,-39Z" fill="${B_SAND}" ${S}/>
  ${B_tube("M13,-52 Q25,-53 25,-40 Q25,-27 13,-27", 3.4, B_SAND)}
  <rect x="-19" y="-7" width="38" height="7" rx="2" fill="${STONE}" ${S}/>
  <rect x="-12" y="-68" width="24" height="61" fill="${B_SAND}" ${S}/>
  <path d="M-12,-60 H12 M-12,-17 H12" stroke="${TEAL}" stroke-width="2.5"/>
  <path d="M-6.5,-23 v-8 a2.5,2.5 0 0 1 5,0 v8Z M1.5,-23 v-8 a2.5,2.5 0 0 1 5,0 v8Z M-6.5,-43 v-8 a2.5,2.5 0 0 1 5,0 v8Z M1.5,-43 v-8 a2.5,2.5 0 0 1 5,0 v8Z" fill="${CREAM}" ${S15}/>
  <rect x="-15" y="-94" width="30" height="27" rx="2" fill="#f8e6b8" ${S}/>
  ${B_clock(0, -80.5, 10.5)}
  <path d="M-15,-93 Q-12,-105 0,-105 Q12,-105 15,-93Z" fill="${TEAL}" ${S}/>
  <path d="M0,-105 V-109" ${S}/><circle cx="0" cy="-110.5" r="3.2" fill="${CORAL}" ${S}/>`;
}
function B_shipclock() {
  return `
  <rect x="-17" y="-6" width="34" height="6" rx="2" fill="${STONE}" ${S}/><rect x="-11" y="-11" width="22" height="6" rx="2" fill="${STONE}" ${S}/>
  <rect x="-3" y="-66" width="6" height="56" fill="${WOOD}" ${S}/>
  <path d="M-11,-48 V-44" ${S15}/><path d="M-16,-35 Q-16,-44 -11,-44 Q-6,-44 -6,-35Z" fill="${YEL}" ${S15}/><circle cx="-11" cy="-34" r="1.4" fill="${INK}"/>
  <path d="M11,-48 V-43" ${S15}/>${B_ring(11, -38, 5)}
  <rect x="-16" y="-52" width="32" height="5" rx="2.5" fill="${WOOD}" ${S}/>
  ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a} 0 -82)">${B_tube("M0,-97 V-103.5", 2.6, WOOD)}</g>`).join("")}
  ${B_clock(0, -82, 12, { rim: WOOD, rimW: 4.5 })}`;
}
function B_cuckooTower() {
  const cone = (x, y) => `<path d="M${x},-38 V${y - 5}" ${S15}/><ellipse cx="${x}" cy="${y}" rx="3.6" ry="5.5" fill="${B_MILK}" ${S15}/><path d="M${x - 3},${y - 1.5} h6 M${x - 3},${y + 1.5} h6" stroke="${INK}" stroke-width=".9"/>`;
  return `
  <rect x="-20" y="-6" width="40" height="6" rx="2" fill="${STONE}" ${S}/>
  <rect x="-3" y="-40" width="6" height="34" fill="${WOOD}" ${S}/>
  ${cone(-11, -22)}${cone(11, -15)}
  <rect x="-18" y="-76" width="36" height="38" fill="${B_LOG}" ${S}/>
  <path d="M-18,-44 q4,-7 9,0 q4.5,-7 9,0 q4.5,-7 9,0 q5,-7 9,0 v6 h-36Z" fill="${B_LEAF}" ${S15}/>
  ${B_clock(0, -57, 10.5)}
  <path d="M-26,-73 L0,-100 L26,-73Z" fill="${B_BRN}" ${S}/>
  <path d="M-19,-75 L0,-94 L19,-75" fill="none" stroke="${CREAM}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-4,-74 v-6 a4,4 0 0 1 8,0 v6Z" fill="${YEL}" ${S15}/>
  <circle cx="1" cy="-78" r="2.6" fill="${CORAL}" ${S15}/><path d="M3.3,-78.5 l3.5,.8 l-3.5,1Z" fill="${B_ORANGE}" stroke="${INK}" stroke-width=".8"/>`;
}
function B_alarm() {
  const bell = (sx) => `<g transform="scale(${sx} 1)"><path d="M-12,-69 l-4,-7" ${S}/><path d="M-23,-70 Q-24,-82 -13,-83 Q-8,-80 -6,-75Z" fill="${YEL}" ${S}/></g>`;
  return `
  <rect x="-21" y="-6" width="42" height="6" rx="2" fill="${STONE}" ${S}/>
  <rect x="-9" y="-24" width="18" height="19" fill="${STONE}" ${S}/><path d="M-12,-24 H12" ${S}/>
  ${B_tube("M-12,-32 L-15,-25 M12,-32 L15,-25", 2.4, CORAL)}
  ${bell(1)}${bell(-1)}
  <path d="M0,-72 V-82" ${S}/><circle cx="0" cy="-84" r="2.8" fill="${CORAL}" ${S15}/>
  ${B_clock(0, -50, 17, { rim: CORAL, rimW: 4.5 })}`;
}
function B_starry() {
  return `
  <rect x="-22" y="-7" width="44" height="7" rx="2" fill="${STONE}" ${S}/>
  <rect x="-13" y="-72" width="26" height="65" fill="${WALL}" ${S}/>
  <path d="M-16,-74 Q-18,-90 -6,-93 Q-1,-95 0,-103 Q1,-95 6,-93 Q18,-90 16,-74Z" fill="${B_NAVY}" ${S}/>
  ${star(0, -106, 5.5, YEL)}
  <rect x="-16" y="-77" width="32" height="6" rx="2" fill="${YEL}" ${S15}/>
  ${B_clock(0, -54, 10.5, { fill: B_NAVY, ink: CREAM, dot: YEL })}
  <path d="M-6,-22 v-10 a6,6 0 0 1 12,0 v10Z" fill="${B_NAVY}" ${S15}/><path d="M1.5,-34 a4.5,4.5 0 1 0 3,7.5 a3.6,3.6 0 1 1 -3,-7.5Z" fill="${YEL}"/>
  ${star(-8, -84, 2.6, YEL)}${star(8, -82, 2.2, CREAM)}
  <path d="M-4.5,-7 V-14 A4.5,4.5 0 0 1 4.5,-14 V-7Z" fill="${WOOD}" ${S15}/>`;
}
function B_street() {
  const basket = (sx) => `<g transform="scale(${sx} 1)"><path d="M2,-56 Q14,-62 17,-52" fill="none" ${S}/><path d="M17,-52 V-48" ${S15}/>
    <path d="M10,-45 q2,-6 5,-2 q2,-5 5,0 q3,-3 4,2Z" fill="${B_LEAF}" ${S15}/><path d="M10,-45 h14 q0,9 -7,9 q-7,0 -7,-9Z" fill="${WOOD}" ${S15}/>
    <circle cx="13" cy="-48" r="2" fill="${CORAL}" stroke="${INK}" stroke-width="1"/><circle cx="21" cy="-48" r="2" fill="${YEL}" stroke="${INK}" stroke-width="1"/><circle cx="17" cy="-50.5" r="2" fill="${CREAM}" stroke="${INK}" stroke-width="1"/></g>`;
  return `
  <path d="M-11,0 Q-10,-8 -4,-9 H4 Q10,-8 11,0Z" fill="${TEAL}" ${S}/>
  ${basket(1)}${basket(-1)}
  <rect x="-3" y="-72" width="6" height="64" fill="${TEAL}" ${S}/>
  <rect x="-5" y="-22" width="10" height="4" rx="2" fill="${YEL}" ${S15}/><rect x="-5" y="-62" width="10" height="4" rx="2" fill="${YEL}" ${S15}/>
  <path d="M-4,-101 L0,-109 L4,-101Z" fill="${TEAL}" ${S15}/>
  ${B_clock(0, -86, 11.5, { rim: TEAL, rimW: 4 })}`;
}
function B_bearClock() {
  const F = "#d9b38a";
  return `
  <rect x="-21" y="-6" width="42" height="6" rx="2" fill="${STONE}" ${S}/>
  <rect x="-16" y="-26" width="32" height="21" fill="${STONE}" ${S}/><path d="M-19,-26 H19" ${S}/>${heart(0, -14, 1.2, CORAL)}
  <ellipse cx="-11" cy="-29" rx="6" ry="4" fill="${F}" ${S15}/><ellipse cx="11" cy="-29" rx="6" ry="4" fill="${F}" ${S15}/>
  <path d="M-16,-28 Q-20,-58 0,-58 Q20,-58 16,-28Z" fill="${F}" ${S}/>
  <circle cx="-11" cy="-79" r="4.8" fill="${F}" ${S}/><circle cx="11" cy="-79" r="4.8" fill="${F}" ${S}/>
  <ellipse cx="0" cy="-67" rx="15" ry="13" fill="${F}" ${S}/>
  <ellipse cx="0" cy="-63" rx="5.5" ry="4" fill="${CREAM}" ${S15}/><ellipse cx="0" cy="-64.5" rx="1.8" ry="1.3" fill="${INK}"/>
  <circle cx="-6" cy="-69" r="1.4" fill="${INK}"/><circle cx="6" cy="-69" r="1.4" fill="${INK}"/>
  ${B_clock(0, -41, 9, { rim: YEL, rimW: 2.5 })}
  <ellipse cx="-12.5" cy="-42" rx="3.6" ry="5" fill="${F}" ${S15}/><ellipse cx="12.5" cy="-42" rx="3.6" ry="5" fill="${F}" ${S15}/>`;
}
function B_flowerClock() {
  let pet = ""; const cols = [CORAL, YEL, CREAM, PINK];
  for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180; pet += `<circle cx="${(19 * Math.sin(a)).toFixed(1)}" cy="${(-62 - 19 * Math.cos(a)).toFixed(1)}" r="5.6" fill="${cols[i % 2 ? 1 : 0]}" ${S15}/>`; }
  return `
  <path d="M0,-12 V-42" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M0,-12 V-42" fill="none" stroke="#5aa86a" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M0,-18 Q-16,-34 -24,-20 Q-12,-10 0,-18Z M0,-24 Q16,-40 24,-26 Q12,-16 0,-24Z" fill="${B_LEAF}" ${S}/>
  <path d="M-25,0 Q-23,-13 0,-13 Q23,-13 25,0Z" fill="${GRASS2}" ${S}/>
  <circle cx="-13" cy="-5" r="2" fill="${CREAM}" stroke="${INK}" stroke-width="1"/><circle cx="12" cy="-6" r="2" fill="${PINK}" stroke="${INK}" stroke-width="1"/>
  ${pet}
  ${B_clock(0, -62, 15.5, { fill: CREAM })}`;
}
function B_pocketwatch() {
  return `
  <rect x="-20" y="-6" width="40" height="6" rx="2" fill="${STONE}" ${S}/>
  <path d="M-7,-6 Q-5,-18 -3,-26 H3 Q5,-18 7,-6Z" fill="${STONE}" ${S}/>
  <path d="M5,-88 Q25,-84 23,-48 Q21,-22 14,-8" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-dasharray=".1 4.6"/>
  <circle cx="0" cy="-88" r="4.6" fill="none" stroke="${INK}" stroke-width="5.4"/><circle cx="0" cy="-88" r="4.6" fill="none" stroke="${YEL}" stroke-width="2.2"/>
  <rect x="-3.5" y="-82" width="7" height="9" rx="1.5" fill="${YEL}" ${S}/>
  ${B_clock(0, -52, 15.5, { rim: YEL, rimW: 5 })}
  <circle cx="0" cy="-44.5" r="3" fill="none" stroke="${INK}" stroke-width="1"/>`;
}
function B_bandClock() {
  return `
  <rect x="-25" y="-6" width="50" height="6" rx="2" fill="${STONE}" ${S}/>
  <path d="M-20,-6 V-42 M-7,-6 V-42 M7,-6 V-42 M20,-6 V-42" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-20,-6 V-42 M-7,-6 V-42 M7,-6 V-42 M20,-6 V-42" stroke="${CREAM}" stroke-width="2"/>
  <rect x="-22" y="-19" width="44" height="13" fill="${CREAM}" ${S}/><path d="M-22,-12.5 H22" stroke="${INK}" stroke-width="1"/>
  ${B_lantern(0, -40)}
  <rect x="-9" y="-80" width="18" height="24" fill="${CREAM}" ${S}/>
  <path d="M-12,-79 L0,-93 L12,-79Z" fill="${TEAL}" ${S}/>${flag(0, -93, YEL, 10)}
  ${B_clock(0, -69, 6.5)}
  <path d="M-27,-40 Q-12,-44 0,-63 Q12,-44 27,-40Z" fill="${CORAL}" ${S}/>
  <path d="M-27,-40 a4.5,4.5 0 0 0 9,0 a4.5,4.5 0 0 0 9,0 a4.5,4.5 0 0 0 9,0 a4.5,4.5 0 0 0 9,0 a4.5,4.5 0 0 0 9,0 a4.5,4.5 0 0 0 9,0Z" fill="${CREAM}" ${S15}/>`;
}
function B_steamerClock() {
  return `
  ${puff(-4, -99, .8)}
  <rect x="-21" y="-6" width="42" height="6" rx="2" fill="${STONE}" ${S}/>
  ${B_steamer(-6, 17, 23)}${B_steamer(-29, 17, 23)}${B_steamer(-52, 17, 23)}
  <path d="M-19,-74 Q-17,-88 0,-88 Q17,-88 19,-74Z" fill="${B_LOG}" ${S}/>
  ${B_bao(0, -86, .95)}
  ${B_clock(0, -40.5, 10)}
  <path d="M-4.5,-6 V-15 A4.5,4.5 0 0 1 4.5,-15 V-6Z" fill="${CORAL}" ${S15}/>`;
}
function B_hourglass() {
  return `
  <rect x="-21" y="-6" width="42" height="6" rx="2" fill="${STONE}" ${S}/>
  ${B_tube("M-13,-12 V-86 M13,-12 V-86", 2.4, WOOD)}
  <path d="M-10,-86 H10 Q10,-64 2.5,-50 Q10,-36 10,-12 H-10 Q-10,-36 -2.5,-50 Q-10,-64 -10,-86Z" fill="${MINT}" ${S}/>
  <path d="M-7.5,-70 H7.5 Q5.5,-59 1.6,-52 H-1.6 Q-5.5,-59 -7.5,-70Z" fill="${YEL}" ${S15}/>
  <path d="M0,-52 V-28" stroke="${YEL}" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M-8.8,-13 Q-8,-24 0,-29 Q8,-24 8.8,-13Z" fill="${YEL}" ${S15}/>
  <rect x="-17" y="-13" width="34" height="7" rx="2.5" fill="${WOOD}" ${S}/><rect x="-17" y="-92" width="34" height="7" rx="2.5" fill="${WOOD}" ${S}/>
  <circle cx="0" cy="-96" r="3.5" fill="${YEL}" ${S15}/>`;
}
// Round 4: two more fountains, as alternatives to the clock tower.
function B_fountainTiered() {
  const bowl = (y, w, f = STONE) => `<path d="M${-w},${y} H${w} Q${w * .8},${y + w * .55} 0,${y + w * .55} Q${-w * .8},${y + w * .55} ${-w},${y}Z" fill="${f}" ${S}/><ellipse cx="0" cy="${y}" rx="${w}" ry="${w * .22}" fill="${SEA}" ${S15}/>`;
  return `
  <ellipse cx="0" cy="-1" rx="27" ry="6" fill="${STONE}" ${S}/>
  <path d="M-25,-13 H25 L22,-2 Q0,3 -22,-2Z" fill="${STONE}" ${S}/><ellipse cx="0" cy="-13" rx="25" ry="5.5" fill="${SEA}" ${S}/>
  <rect x="-4" y="-36" width="8" height="23" fill="${STONE}" ${S}/>${bowl(-39, 16)}
  <rect x="-3" y="-56" width="6" height="17" fill="${STONE}" ${S}/>${bowl(-58, 10)}
  <path d="M0,-59 V-66" ${S15}/><circle cx="0" cy="-68" r="3" fill="${YEL}" ${S15}/>
  <path d="M-8,-57 Q-13,-54 -13,-41 M8,-57 Q13,-54 13,-41 M-14,-38 Q-21,-34 -21,-15 M14,-38 Q21,-34 21,-15" fill="none" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M-12,-13 q3,-2 6,0 M7,-12 q3,-2 6,0" fill="none" stroke="${CREAM}" stroke-width="1.5" stroke-linecap="round"/>`;
}
function B_fountainGarden() {
  const fl = (x, y, c) => `<circle cx="${x}" cy="${y}" r="2.3" fill="${c}" stroke="${INK}" stroke-width="1"/>`;
  return `
  <path d="M-26,-12 V-4 Q0,5 26,-4 V-12Z" fill="${STONE}" ${S}/>
  <ellipse cx="0" cy="-12" rx="26" ry="7" fill="${SEA}" ${S}/>
  <ellipse cx="-13" cy="-11" rx="5" ry="2.2" fill="${B_LEAF}" ${S15}/><circle cx="-13" cy="-12" r="1.6" fill="${PINK}" stroke="${INK}" stroke-width=".8"/>
  <ellipse cx="14" cy="-13" rx="4.5" ry="2" fill="${B_LEAF}" ${S15}/>
  <path d="M-4,-11 Q-4,-16 0,-16 Q4,-16 4,-11Z" fill="${STONE}" ${S15}/><path d="M0,-16 V-27" ${S15}/>
  <path d="M0,-27 Q-9,-31 -11,-15 M0,-27 Q9,-31 11,-15 M0,-27 Q-3,-37 -5.5,-20 M0,-27 Q3,-37 5.5,-20" fill="none" stroke="${CREAM}" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M-23,-5 q3,2.5 6,0 M17,-5 q3,2.5 6,0" fill="none" stroke="${B_ROCK}" stroke-width="1.8" stroke-linecap="round"/>
  ${bush(-21, 2, .7)}${bush(21, 2, .7)}${fl(-24, -3, CORAL)}${fl(-18.5, -4.5, YEL)}${fl(19, -4.5, PINK)}${fl(24.5, -3, CREAM)}`;
}

// ============================================================ REGISTRY ============================================================
// Round 3: every cottage accessory sits on the cottage's LEFT, away from the fair (B_acc). Chimneys stay on the right,
// away from the friend, who now stands up-left of the cottage. Teapot, treehouse and cuckoo chalet are mirrored whole (B_flip).
// The three round-5 cottages keep their house as drawn and only the accessory moves across.
BOX.cottage = [-70, -100, 110, 106];
const B_flip = (f) => () => `<g transform="scale(-1 1)">${f()}</g>`;
function B_oldCottage(v) {
  const from = ["translate(50 0)", "translate(34 0)", "translate(47 0)"][v], to = ["translate(-50 0)", "translate(-60 0)", "translate(-47 0)"][v];
  const s = B_base.cottage(v); if (!s.includes(from)) document.title = "ART SWAP MISSED"; return s.replace(from, to);
}
const B_base = { cottage: ART2.cottage, clock: ART2.clock, fair: fair3, station: station, mark: lighthouse, boat: boat };
function B_harbourIcon(mark, bt) { // both pieces on a patch of sea, for closet tiles and sheets
  return `<ellipse cx="0" cy="2" rx="51" ry="11" fill="${SEA}" ${S}/>${g(-30, -2, .86, mark)}${g(22, -1, .7, bt)}`;
}
const B_h = (name, mark, bt, markName, boatName) => ({ name, markName, boatName, mark, boat: bt, draw: () => B_harbourIcon(mark(), bt()) });
const SWAPS_B = {
  cottage: [
    { name: "Thatched cottage", extra: "mailbox", old: true, draw: () => B_oldCottage(0) },
    { name: "Mushroom house", extra: "clothesline", old: true, draw: () => B_oldCottage(1) },
    { name: "A-frame cabin", extra: "woodpile", old: true, draw: () => B_oldCottage(2) },
    { name: "Teapot cottage", extra: "teacup planter", draw: B_flip(B_teapot) },
    { name: "Bear den", r3: "fixed", extra: "basket of berries", draw: B_bearden },
    { name: "Pumpkin house", r3: "fixed", extra: "scarecrow", draw: B_pumpkin },
    { name: "Treehouse", r3: "fixed", extra: "tyre swing", draw: B_flip(B_treehouse) },
    { name: "Cuckoo chalet", extra: "two pines", draw: B_flip(B_cuckoo) },
    { name: "Snowy cottage", extra: "snowman", draw: B_snowy },
    { name: "Caravan", extra: "campfire", draw: B_caravan },
    { name: "Flowerpot house", extra: "watering can", draw: B_flowerpot },
    { name: "Log cabin", extra: "wishing well", draw: B_logcabin },
    { name: "Acorn house", extra: "stump with a sprout", draw: B_acorn },
    { name: "Steamer-basket house", extra: "little steamer and bun", draw: B_steamerHouse },
    { name: "Boot house", r3: "fixed", extra: "birdhouse", draw: B_boot },
    { id: "cottage-fairytale", name: "Fairy-tale cottage", r4: 1, extra: "lantern post", draw: B_fairytale },
    { id: "cottage-stone", name: "Stone cottage", r4: 1, extra: "potted shrub", draw: B_stoneCottage },
    { id: "cottage-white", name: "White cottage", r4: 1, extra: "apple tree", draw: B_whiteCottage },
  ],
  fair: [
    { name: "Sunny carousel", extra: "tent, balloons", old: true, draw: () => B_base.fair() },
    { name: "Seaside carousel", extra: "ice-cream cart, pinwheel", draw: B_fair.seaside },
    { name: "Big top carousel", extra: "Ferris wheel, balloons", draw: B_fair.bigtop },
    { name: "Starlight carousel", extra: "rocket, star balloons", draw: B_fair.starlight },
    { name: "Teddy-go-round", extra: "bears to ride, bear balloon", draw: B_fair.teddy },
    { name: "Music-box carousel", extra: "gramophone, crank", draw: B_fair.musicbox },
    { name: "Sprinkle carousel", extra: "candy floss, lollipop", draw: B_fair.sweet },
    { name: "Royal carousel", extra: "ticket booth, pennants", draw: B_fair.royal },
    { name: "Woodland carousel", extra: "toadstools, pines", draw: B_fair.woodland },
    { name: "Winter carousel", extra: "snowman, star tree", draw: B_fair.winter },
    { name: "Clockwork carousel", extra: "gears, post clock", draw: B_fair.clockwork },
    { name: "Sky carousel", extra: "blimps to ride, balloon, kite", draw: B_fair.sky },
  ],
  station: [
    { name: "Blue-roof station", extra: "signpost", old: true, draw: () => B_base.station() },
    { name: "Clock station", extra: "lamp", draw: B_stClock },
    { name: "Brick depot", extra: "water tower", draw: B_stDepot },
    { name: "Signal box", extra: "signal arm", draw: B_stSignal },
    { name: "Engine shed", extra: "engine peeking out", draw: B_stShed },
    { name: "Alpine halt", extra: "pine, bell", draw: B_stAlpine },
    { name: "Seaside halt", extra: "suitcases", draw: B_stSeaside },
    { name: "Grand terminus", extra: "glass arch, clock", draw: B_stGrand },
    { name: "Blimp dock", extra: "moored blimp", draw: B_stBlimp },
    { name: "Pagoda station", extra: "lanterns", draw: B_stPagoda },
    { name: "Parcel depot", extra: "parcels", draw: B_stParcel },
    { name: "Whistle stop", extra: "bench, big clock", draw: B_stWhistle },
    { id: "station-canopy", name: "Canopy station", r4: 1, extra: "engine waiting under the canopy", draw: B_stCanopy },
  ],
  harbour: [
    Object.assign(B_h("Lighthouse harbour", () => B_base.mark(), () => B_base.boat(), "lighthouse", "sailboat"), { old: true }),
    B_h("Harbour clock", B_hb.clockMark, B_hb.tug, "ship's-clock tower", "tugboat"),
    B_h("Boathouse", B_hb.boathouse, B_hb.rowboat, "boathouse", "canopy rowboat"),
    B_h("Lantern pier", B_hb.lanternTower, B_hb.junk, "lantern tower", "junk boat"),
    Object.assign(B_h("Ferry landing", B_hb.kiosk, B_hb.steamer, "ticket kiosk", "paddle steamer"), {}),
    Object.assign(B_h("Pirate cove", B_hb.lookout, B_hb.pirate, "lookout", "pirate ship"), {}),
    B_h("Cargo dock", B_hb.crane, B_hb.cargo, "crane", "cargo ship"),
    B_h("Submarine bay", B_hb.buoy, B_hb.sub, "bell buoy", "yellow submarine"),
    Object.assign(B_h("Swan lake", B_hb.bandstand, B_hb.swan, "bandstand", "swan boat"), {}),
    B_h("Fishing wharf", B_hb.shack, B_hb.trawler, "fish shack", "trawler"),
    B_h("Snug harbour", B_hb.snug, B_hb.bottle, "stout lighthouse", "ship in a bottle"),
    Object.assign(B_h("Duck beach", B_hb.hut, B_hb.duck, "beach hut", "rubber duck"), {}),
  ],
  clock: [
    { name: "Clock tower", old: true, draw: () => B_base.clock(0) },
    { name: "Fountain", old: true, draw: () => B_base.clock(1) },
    { name: "Grandfather clock", r3: "fixed", draw: B_grandfather },
    { name: "Big Ben teapot", draw: B_bigben },
    { name: "Ship's clock", draw: B_shipclock },
    { name: "Cuckoo clock", draw: B_cuckooTower },
    { name: "Alarm clock", draw: B_alarm },
    { name: "Starry clock tower", draw: B_starry },
    { name: "Street clock", draw: B_street },
    { name: "Bear with a clock", draw: B_bearClock },
    { name: "Flower clock", draw: B_flowerClock },
    { name: "Pocket watch", draw: B_pocketwatch },
    { name: "Bandstand clock", draw: B_bandClock },
    { name: "Steamer-basket clock", draw: B_steamerClock },
    { name: "Hourglass", draw: B_hourglass },
    { id: "fountain-tiered", name: "Tiered fountain", r4: 1, draw: B_fountainTiered },
    { id: "fountain-garden", name: "Garden fountain", r4: 1, draw: B_fountainGarden },
  ],
};
const B_pick = (id) => (v = 0) => (SWAPS_B[id][v] || SWAPS_B[id][0]).draw();
ART2.cottage = B_pick("cottage"); ART2.fair = B_pick("fair"); ART2.station = B_pick("station"); ART2.harbour = B_pick("harbour"); ART2.clock = B_pick("clock");
// ===== end of swaps-B.js =====

  // draw(o): o.perched = a friend stands on top (the castle leaves its top flag off).
  const BUILDINGS = {
    castle: [
      { id: "castle", name: "Castle", draw: (o = {}) => ART2.castle(0, !!o.perched), icon: () => ART2.castle(0), box: [-68, -102, 136, 128], perch: [0, -76] },
      { id: "sandcastle", name: "Sandcastle", draw: (o = {}) => ART2.castle(1, !!o.perched), icon: () => ART2.castle(1), box: [-68, -92, 136, 118], perch: [0, -66] },
      { id: "tall-tower", name: "Tall tower", draw: () => ART2.castle(2), box: [-62, -134, 132, 160], perch: [29.5, -40] },
    ],
    bakery: [
      { id: "cottage-bakery", name: "Cottage bakery", draw: () => ART2.bakery(0), box: [-50, -98, 100, 104] },
      { id: "dim-sum-house", name: "Dim sum house", draw: () => ART2.bakery(1), box: [-50, -98, 100, 104] },
      { id: "cupcake-shop", name: "Cupcake shop", draw: () => ART2.bakery(2), box: [-50, -98, 100, 104] },
      { id: "chocolate-shop", name: "Chocolate shop", draw: () => ART2.bakery(3), box: [-50, -98, 100, 104] },
    ],
    cottage: [
      { id: "thatched-cottage", name: "Thatched cottage", draw: () => ART2.cottage(0), box: [-40, -114, 110, 120] },
      { id: "mushroom-house", name: "Mushroom house", draw: () => ART2.cottage(1), box: [-40, -114, 110, 120] },
      { id: "a-frame-cabin", name: "A-frame cabin", draw: () => ART2.cottage(2), box: [-40, -114, 110, 120] },
    ],
    clock: [
      { id: "clock-tower", name: "Clock tower", draw: () => clocktower(), box: [-30, -116, 60, 120] },
      { id: "fountain", name: "Fountain", draw: () => fountainBig(), box: [-32, -58, 64, 68] },
    ],
    observatory: [{ id: "observatory", name: "Observatory", draw: () => observatory(), box: [-46, -78, 96, 84] }],
    windmill: [{ id: "windmill", name: "Windmill", draw: () => windmill2(), box: [-44, -100, 104, 110] }],
    booknook: [{ id: "book-nook", name: "Book nook", draw: () => booknook2(), box: [-46, -84, 92, 90] }],
    fair: [{ id: "carousel", name: "Carousel", draw: () => fair3(), box: [-74, -80, 136, 86] }],
    station: [{ id: "station", name: "Station", draw: () => station(), box: [-46, -74, 92, 80] }],
    harbour: [{ id: "lighthouse", name: "Lighthouse", draw: () => lighthouse(), icon: () => harbourIcon(), box: [-54, -74, 108, 90] }],
  };
  // a new version from the swap artists: TOWN_ART.add("bakery", { id, name, draw, box })
  function add(place, entry) {
    if (!BUILDINGS[place] || !entry || !entry.id || typeof entry.draw !== "function" || !Array.isArray(entry.box)) { console.warn("town: bad building", place, entry); return false; }
    const list = BUILDINGS[place], i = list.findIndex((e) => e.id === entry.id);
    if (i >= 0) list[i] = entry; else list.push(entry);
    return true;
  }
  // Artist A's versions (Jaime approved all 70, 2026-12-23), in the artist's order. The town's own versions keep the
  // ids already saved in cozy.town; ALIAS lets the artist's ids for them work too. Choices are saved by id, never by
  // place in the list, so the list can grow or be reordered freely.
  const ALIAS = { castle: { talltower: "tall-tower" }, observatory: { dome: "observatory" }, booknook: { booknook: "book-nook" },
    bakery: { bread: "cottage-bakery", dimsum: "dim-sum-house", cupcake: "cupcake-shop", chocolate: "chocolate-shop" } };
  if (typeof SWAPS_A === "object" && SWAPS_A) {
    SWAPS_A.places.forEach((place) => {
      const al = ALIAS[place] || {}, mine = BUILDINGS[place] || [], out = [];
      (SWAPS_A[place] || []).forEach((e) => {
        const id = al[e.id] || e.id, have = mine.find((m) => m.id === id);
        if (have) { out.push(Object.assign(have, { tie: e.tie })); return; }
        const castle = place === "castle";
        out.push({ id, name: e.name, tie: e.tie, perch: e.perch, box: SWAPS_A.BOX[place],
          draw: castle ? (o = {}) => e.draw(!!o.perched) : () => e.draw(), icon: castle ? () => e.draw(false) : undefined });
      });
      mine.forEach((m) => { if (!out.includes(m)) out.push(m); });
      BUILDINGS[place] = out;
    });
  }
  // Artist B's versions (cottage, fairground, station, harbour, town square). Most carry no ids, so each gets a
  // fixed one here from its name (the round-4 additions bring their own) (never from its place in the list). The town's own versions keep their saved ids.
  // Cottages are all artist B's drawings now: since round 3 every cottage has its little extra on the LEFT.
  const slug = (n) => n.toLowerCase().replace(/['\u2019]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const B_OLD = { cottage: { "Thatched cottage": "thatched-cottage", "Mushroom house": "mushroom-house", "A-frame cabin": "a-frame-cabin" },
    fair: { "Sunny carousel": "carousel" }, station: { "Blue-roof station": "station" }, harbour: { "Lighthouse harbour": "lighthouse" },
    clock: { "Clock tower": "clock-tower", "Fountain": "fountain" } };
  const B_BOX = { cottage: [-70, -100, 110, 106], fair: [-74, -80, 136, 86], station: [-46, -74, 92, 80], clock: [-30, -116, 60, 120] };
  if (typeof SWAPS_B === "object" && SWAPS_B) {
    ["cottage", "fair", "station", "harbour", "clock"].forEach((place) => {
      const mine = BUILDINGS[place] || [], out = [];
      (SWAPS_B[place] || []).forEach((e) => {
        if (!e || !e.name || typeof e.draw !== "function") return;
        const id = (B_OLD[place] || {})[e.name] || e.id || slug(e.name), have = mine.find((m) => m.id === id);
        if (place === "harbour") {   // a landmark on the shore and a boat on the water, placed apart in the town
          out.push({ id, name: e.name, draw: () => e.mark(), boat: () => e.boat(), icon: () => e.draw(), box: [-54, -74, 108, 90], iconBox: [-54, -74, 108, 90] });
        } else if (have && place !== "cottage") out.push(have);
        else out.push({ id, name: e.name, draw: () => e.draw(), box: B_BOX[place] });
      });
      mine.forEach((m) => { if (!out.some((o) => o.id === m.id)) out.push(m); });
      BUILDINGS[place] = out;
    });
  }
  const unalias = (place, id) => ((ALIAS[place] || {})[id]) || id;
  // "museum" is not one of the places (it has no games, and the closet never lists it): its looks live in MUSEUM_LOOKS
  const version = (place, id) => { const l = place === "museum" ? MUSEUM_LOOKS : place === "speedway" ? SPEED_LOOKS : BUILDINGS[place] || [], k = unalias(place, id); return l.find((e) => e.id === k) || l[0]; };

  // option tile picture for one version
  function icon(place, id, px, maxH) {
    const e = version(place, id); if (!e) return "";
    const b = e.box; let w = px, h = px * b[3] / b[2];
    if (maxH && h > maxH) { h = maxH; w = maxH * b[2] / b[3]; }
    return `<svg viewBox="${b.join(" ")}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" aria-hidden="true" focusable="false" style="display:block;overflow:visible">${(e.icon || e.draw)({})}</svg>`;
  }

  // ---------- the museum (on the website and in the app alike since 2026-12-25; it was app only before) ----------
  // Not a place with games: a building of its own on the seafront that opens museum.html. museumOn() is always true now
  // (Jaime, 2026-12-25: released on the website too); it stays a function so callers and tests (o.museum) keep working.
  // The same rule is written out in museum-gate.js (for museum.html): keep them in step.
  function museumOn() { return true; }
  // no test switch to carry along any more
  const museumQ = () => "";
  const MUSEUM = { name: "Museum", sub: "your collections", get looks() { return MUSEUM_LOOKS; } };
  // a little stone museum: steps, four columns, an ochre beam, a pediment with a star, a flag. Its door is at 0,0.
  // Six looks, picked in Edit town like any other building: v is the place in MUSEUM_LOOKS.
  function museumArt(v = 0) {
    const steps = (w = 38) => `<path d="M${-w},-8 H${w} V-4 H${-w}Z" fill="${STONE}" ${S}/><path d="M${-w - 4},-4 H${w + 4} V1 H${-w - 4}Z" fill="${STONE}" ${S}/>`;
    const door = (x = 0, w = 7, top = -22, fill = "#8a5c40") => `<path d="M${x - w},-8 V${top} C${x - w},${top - w - 2} ${x + w},${top - w - 2} ${x + w},${top} V-8Z" fill="${fill}" ${S}/><circle cx="${x + w * .5}" cy="-17" r="1.2" fill="${YEL}"/>`;
    const archWin = (x, y = -12, w = 4, h = 9) => `<path d="M${x - w},${y} V${y - h} a${w},${w} 0 0 1 ${w * 2},0 V${y}Z" fill="${SEA}" ${S15}/>`;
    const col = (x, top = -37, bot = -8) => `<rect x="${x - 3.5}" y="${top}" width="7" height="${bot - top}" fill="${CREAM}" ${S15}/><path d="M${x - 5},${top} h10 M${x - 5},${bot} h10" ${S}/>`;
    if (v === 1) {   // the glass dome: a conservatory museum
      return `
      <path d="M-30,-33 C-30,-74 30,-74 30,-33 Z" fill="${MINT}" ${S}/>
      <path d="M0,-63 V-33 M-15,-33 C-15,-52 -9,-60 0,-63 M15,-33 C15,-52 9,-60 0,-63 M-27,-46 Q0,-53 27,-46" fill="none" ${S15}/>
      <path d="M-36,-30 H36 V-8 H-36Z" fill="${WALL}" ${S}/>
      ${archWin(-26)}${archWin(-15)}${archWin(15)}${archWin(26)}${door(0, 6, -19)}
      <path d="M-39,-35 H39 V-29 H-39Z" fill="#e0b04a" ${S}/>
      <circle cx="0" cy="-65" r="3.4" fill="${YEL}" ${S15}/>
      ${steps()}${flag(0, -68, CORAL, 5)}`;
    }
    if (v === 2) {   // the clock gallery: brick, with a clock tower
      const BR = "#e89a7c", BR2 = "#d07e60";
      return `
      <path d="M-20,-36 H38 V-8 H-20Z" fill="${BR}" ${S}/>
      <path d="M-12,-29 h6 M0,-14 h6 M26,-30 h6 M30,-13 h5 M-14,-13 h5 M14,-31 h5" stroke="${BR2}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M-24,-36 L9,-54 L42,-36Z" fill="${TEAL}" ${S}/>${star(9, -43.5, 4)}
      <path d="M-23,-39 H41 V-35 H-23Z" fill="#e0b04a" ${S}/>
      ${door(9, 6.5, -20)}
      <rect x="-13" y="-27" width="10" height="11" rx="1.5" fill="${SEA}" ${S15}/><rect x="22" y="-27" width="10" height="11" rx="1.5" fill="${SEA}" ${S15}/>
      <path d="M-40,-55 H-20 V-8 H-40Z" fill="${BR}" ${S}/><path d="M-36,-30 h5 M-29,-24 h5 M-36,-16 h5" stroke="${BR2}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M-43,-55 L-30,-70 L-17,-55Z" fill="${TEAL}" ${S}/><path d="M-42,-57 H-18 V-53 H-42Z" fill="${STONE}" ${S15}/><circle cx="-30" cy="-71" r="2.2" fill="${YEL}" ${S15}/>
      <circle cx="-30" cy="-42" r="7.5" fill="${CREAM}" ${S}/><path d="M-30,-42 V-47 M-30,-42 l3.5,2" fill="none" ${S15}/><circle cx="-30" cy="-42" r="1" fill="${INK}"/>
      ${archWin(-30, -12, 3.5, 7)}
      ${steps(38)}`;
    }
    if (v === 3) {   // the boathouse: seaside timber, on its own little pier
      return `
      <path d="M60,1 V9 M74,1 V9" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M40,-4 H78 V2 H40Z" fill="${WOOD}" ${S}/><path d="M50,-4 V2 M59,-4 V2 M68,-4 V2" ${S15}/>
      <path d="M-32,-38 H32 V-4 H-32Z" fill="${WOODL}" ${S}/>
      <path d="M-31,-30 H31 M-31,-22 H31 M-31,-14 H31" stroke="#e3c48c" stroke-width="1.6"/>
      <path d="M-39,-36 L-25,-60 H25 L39,-36Z" fill="${BLUE}" ${S}/><path d="M-32,-48 H32" ${S15}/>
      <path d="M-12,-4 V-22 C-12,-33 12,-33 12,-22 V-4Z" fill="${CORAL}" ${S}/><path d="M0,-30.5 V-4" ${S15}/><circle cx="-3" cy="-15" r="1.1" fill="${YEL}"/><circle cx="3" cy="-15" r="1.1" fill="${YEL}"/>
      <circle cx="-22" cy="-21" r="5" fill="${SEA}" ${S15}/><circle cx="22" cy="-21" r="5" fill="${SEA}" ${S15}/>
      <circle cx="0" cy="-42" r="6.5" fill="${CREAM}" ${S}/><circle cx="0" cy="-42" r="2.6" fill="${BLUE}" ${S15}/><path d="M0,-48.5 v3.9 M0,-39.4 v3.9 M-6.5,-42 h3.9 M2.600,-42 h3.9" stroke="${CORAL}" stroke-width="2.4"/>
      <path d="M-44,-4 H44 V1 H-44Z" fill="${WOOD}" ${S}/><path d="M-22,-4 V1 M0,-4 V1 M22,-4 V1" ${S15}/>
      <path d="M-34,-39 H34 V-35 H-34Z" fill="#e0b04a" ${S15}/>
      ${flag(0, -60, YEL, 8)}`;
    }
    if (v === 4) {   // the rotunda: a round hall under a dome, with a tiny garden
      return `
      <circle cx="-34" cy="-9" r="8" fill="${GRASS2}" ${S}/><circle cx="34" cy="-9" r="8" fill="${GRASS2}" ${S}/>
      <circle cx="-37" cy="-12" r="1.8" fill="${CORAL}"/><circle cx="-31" cy="-8" r="1.8" fill="${YEL}"/><circle cx="32" cy="-12" r="1.8" fill="${YEL}"/><circle cx="37" cy="-7" r="1.8" fill="${CORAL}"/>
      <path d="M-24,-44 C-24,-70 24,-70 24,-44 Z" fill="#e0b04a" ${S}/><path d="M-12,-45 C-12,-58 -6,-63 0,-64 M12,-45 C12,-58 6,-63 0,-64" fill="none" ${S15}/>
      <rect x="-5" y="-69" width="10" height="7" fill="${CREAM}" ${S15}/><path d="M-7,-69 C-7,-76 7,-76 7,-69Z" fill="${TEAL}" ${S15}/>
      <path d="M-25,-40 H25 V-8 H-25Z" fill="${WALL}" ${S}/>
      ${door(0, 6, -20)}${col(-19, -39)}${col(-10, -39)}${col(10, -39)}${col(19, -39)}
      <path d="M-28,-45 H28 V-39 H-28Z" fill="${STONE}" ${S}/>
      ${steps(30)}`;
    }
    if (v === 5) {   // the whale hall: a great blue whale rests on the roof
      return `
      <path d="M-34,-36 H34 V-8 H-34Z" fill="#dcebf7" ${S}/>
      ${door(0, 7, -21)}
      <circle cx="-21" cy="-21" r="6" fill="${SEA}" ${S15}/><circle cx="21" cy="-21" r="6" fill="${SEA}" ${S15}/><path d="M-25,-20 q2,-2 4,0 t4,0 M17,-20 q2,-2 4,0 t4,0" fill="none" stroke="${CREAM}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M-38,-42 H38 V-35 H-38Z" fill="#e0b04a" ${S}/><path d="M-36,-35 q6,7 12,0 q6,7 12,0 q6,7 12,0 q6,7 12,0 q6,7 12,0 q6,7 12,0" fill="${TEAL}" ${S15}/>
      <g transform="translate(-1 10.500) scale(1.22)">
      <path d="M-24,-46 C-24,-62 2,-66 14,-54 C18,-51 21,-55 23,-61 C29,-58 30,-50 24,-45 C12,-41 -16,-41 -24,-46 Z" fill="${BLUE}" ${S}/>
      <path d="M-22,-47 C-12,-43 8,-43 20,-46 C10,-41 -14,-41 -22,-47 Z" fill="${CREAM}"/><ellipse cx="-15" cy="-52" rx="1.3" ry="1.9" fill="${INK}"/><ellipse cx="-11.500" cy="-48.500" rx="2.2" ry="1.3" fill="${PINK}"/>
      <path d="M-4,-63 c-2,-7 -8,-7 -9,-2 M-2,-63 c2,-7 8,-7 9,-2" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M-4,-63 c-2,-7 -8,-7 -9,-2 M-2,-63 c2,-7 8,-7 9,-2" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/></g>
      ${steps()}`.replace(/(\d\.\d)00/g, "$1");
    }
    return `
    <path d="M-34,-40 H34 V-6 H-34Z" fill="${WALL}" ${S}/>
    <path d="M-7,-8 V-22 C-7,-31 7,-31 7,-22 V-8Z" fill="#8a5c40" ${S}/><circle cx="3.5" cy="-17" r="1.2" fill="${YEL}"/>
    ${col(-26)}${col(-14)}${col(14)}${col(26)}
    <path d="M-36,-44 H36 V-37 H-36Z" fill="#e0b04a" ${S}/>
    <path d="M-39,-44 L0,-66 L39,-44Z" fill="${STONE}" ${S}/>${star(0, -52.5, 5)}
    ${steps()}
    ${flag(0, -66, CORAL, 6)}`;
  }
  const MUSEUM_BOX = [-48, -90, 96, 100];
  const MUSEUM_LOOKS = [["museum-hall", "Stone hall"], ["glass-dome", "Glass dome"], ["clock-gallery", "Clock gallery"], ["boathouse", "Boathouse"], ["rotunda", "Rotunda garden"], ["whale-hall", "Whale hall"]]
    .map(([id, name], i) => ({ id, name, draw: () => museumArt(i), box: id === "boathouse" ? [-50, -100, 132, 114] : MUSEUM_BOX }));
  // the sand it stands on: a little headland that flows out of the beach behind it. t is where the shore's edge is
  // (in the museum's own units); the fill runs up over that edge so the two join with no line between them.
  const museumSand = (t = -35) => { const d = `M-92,${t - 4} C-72,${t - 4} -62,${t + 6} -58,${t + 22} C-56,${t + 36} -52,6 -40,9 Q0,16 40,9 C52,6 56,${t + 36} 58,${t + 22} C62,${t + 8} 70,${t} 90,${t}`;
    return `<path d="${d} V${t - 10} H-92Z" fill="#f6e3b4"/><path d="${d}" fill="none" ${S}/>
    <path d="M-40,8 q4,-3 8,0 M24,9 q4,-3 8,0 M-66,${t + 9} q4,-3 8,0 M60,${t + 10} q4,-3 8,0" fill="none" stroke="#dcc79c" stroke-width="2" stroke-linecap="round"/>`; };

  // ---------- the Speedway (Jaime, 2026-12-25): the town's home for Toot Toot Rally (../racer/) ----------
  // Not a place with games, like the museum: a building of its own that opens the racer. A grandstand with a clock in
  // its gable (Jaime loves clocks) and a little gold trophy on top, a checkered flag, pennants strung to two poles, a
  // tiny looping track with red and white kerbs (purposeful stripes) and a kart lapping it, and a start arch saying
  // "Toot Toot Rally". Six looks in Edit town, each with its own touches, not just new paint (round 2, Jaime: "I think
  // we can do better"; no friend in a kart here: they'd be drawn far smaller than the town's other friends).
  // Website only at first: the App Store app gets it in its first update, so speedwayOn() is false there (the app's
  // build marks <html> with "app"; Capacitor says so too). Since 2026-12-28 the racer is on the games list, and every
  // game on the list is bundled into the app, so the Speedway is open everywhere once it is listed (and not hidden).
  function speedwayOn() {
    try { const G = window.ARCADE_GAMES || [], H = window.ARCADE_HIDDEN || []; if (G.some((g) => g.id === "racer" && !g.soon) && !H.includes("racer")) return true; } catch (e) { /* no list */ }
    try { if (document.documentElement.classList.contains("app")) return false; } catch (e) { /* no page */ }
    try { if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) return false; } catch (e) { /* the website */ }
    return true;
  }
  const SPEED_BAND = 100;   // how much taller the phone town is for the Speedway's band
  const SPEEDWAY = { name: "Speedway", sub: "kart racing", game: "Toot Toot Rally", url: "../racer/", get looks() { return SPEED_LOOKS; } };
  // the little kart that laps the oval, seen from above, pointing along +x
  const zoomKart = (body = "#ffc800", helm = CORAL) => `<rect x="-5.5" y="-4.4" width="3" height="2" rx=".8" fill="${INK}"/><rect x="2.5" y="-4.4" width="3" height="2" rx=".8" fill="${INK}"/>
    <rect x="-5.5" y="2.4" width="3" height="2" rx=".8" fill="${INK}"/><rect x="2.5" y="2.4" width="3" height="2" rx=".8" fill="${INK}"/>
    <path d="M-6,-2.6 H3 Q7,-2.6 7,0 Q7,2.6 3,2.6 H-6Z" fill="${body}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="-1.5" cy="0" r="1.9" fill="${helm}" stroke="${INK}" stroke-width="1"/>`;
  // its lap: round the middle of the track (centre 0,-16), left to right along the front
  const LAP = { cx: 0, cy: -16, rx: 50, ry: 11.5 };
  const lapAt = (t) => [LAP.cx + LAP.rx * Math.cos(t), LAP.cy + LAP.ry * Math.sin(t), Math.atan2(-LAP.ry * Math.cos(t), LAP.rx * Math.sin(t)) * 180 / Math.PI];
  function lapFrames() {
    const N = 48, f = [];
    for (let i = 0; i <= N; i++) { const [x, y, a] = lapAt(Math.PI / 2 - (2 * Math.PI * i) / N); f.push(`${(100 * i / N).toFixed(2)}%{transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${a.toFixed(1)}deg)}`); }
    return `@keyframes tw-lap{${f.join("")}}`;
  }
  // a checkered flag on a pole, the pole's foot at x,y
  function checker(x, y, h = 16, s = 3.2) {
    let c = ""; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) c += `<rect x="${x + k * s}" y="${y - h + r * s}" width="${s}" height="${s}" fill="${(r + k) % 2 ? INK : CREAM}"/>`;
    return `<path d="M${x},${y} V${y - h}" ${S}/>${c}<rect x="${x}" y="${y - h}" width="${4 * s}" height="${3 * s}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
  }
  // pennants on a soft string from (x0,y0) to (x1,y1): triangles, hearts, stars or round flags, in turn
  function pennants(x0, y0, x1, y1, cols, shape = "tri", sag = 6, n = 4) {
    const mx = (x0 + x1) / 2, my = Math.max(y0, y1) + sag; let t = "";
    for (let i = 1; i <= n; i++) {
      const u = i / (n + 1), x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1, c = cols[(i - 1) % cols.length];
      if (shape === "heart") t += heart(x, y + 3, .62, c, 1.1);
      else if (shape === "star") t += star(x, y + 3.4, 3.4, c);
      else if (shape === "round") t += `<path d="M${(x - 3).toFixed(1)},${y.toFixed(1)} h6 v2.6 a3,3 0 0 1 -6,0Z" fill="${c}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`;
      else t += `<path d="M${(x - 3).toFixed(1)},${y.toFixed(1)} L${(x + 3).toFixed(1)},${y.toFixed(1)} L${x.toFixed(1)},${(y + 5.5).toFixed(1)}Z" fill="${c}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`;
    }
    return `<path d="M${x0},${y0} Q${mx},${my} ${x1},${y1}" fill="none" stroke="${INK}" stroke-width="1.2"/>${t}`;
  }
  const bulb = (x, y, r = 1.7) => `<circle cx="${x}" cy="${y}" r="${r + 1.3}" fill="#fff3b0" opacity=".75"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffe36b" stroke="${INK}" stroke-width=".9"/>`;
  const trophy = (x, y, s = 1) => g(x, y, s, `<path d="M-3.6,-1 H3.6 V1.6 H-3.6Z" fill="#c99560" ${S15}/><path d="M-1.2,-1 V-3.6 H1.2 V-1Z" fill="#f2c14e" ${S15}/>
    <path d="M-4.6,-9.6 H4.6 Q4.6,-3.6 0,-3.6 Q-4.6,-3.6 -4.6,-9.6Z" fill="#f2c14e" ${S15}/><path d="M-4.4,-8.4 q-3,0 -2.4,2.4 q.4,1.4 2.8,1.2 M4.4,-8.4 q3,0 2.4,2.4 q-.4,1.4 -2.8,1.2" fill="none" ${S15}/>
    <path d="M-2,-8.4 q.4,2.4 1.6,3" fill="none" stroke="${CREAM}" stroke-width="1.1" stroke-linecap="round"/>`);
  // a round clock face, the hands at ten past ten
  const clockFace = (x, y, r, rim = CREAM, face = CREAM) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${rim}" ${S}/>${rim !== face ? `<circle cx="${x}" cy="${y}" r="${(r * .72).toFixed(2)}" fill="${face}" ${S15}/>` : ""}
    <path d="M${x},${y} L${(x - r * .38).toFixed(2)},${(y - r * .28).toFixed(2)} M${x},${y} L${(x + r * .3).toFixed(2)},${(y - r * .52).toFixed(2)}" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r=".9" fill="${INK}"/>
    <path d="M${x},${(y - r * .62).toFixed(2)} v1 M${x},${(y + r * .62).toFixed(2)} v-1 M${(x - r * .62).toFixed(2)},${y} h1 M${(x + r * .62).toFixed(2)},${y} h-1" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>`;

  // The whole Speedway, its track's front edge on 0,0. L: a look (SPEED_LOOKS below). o.move: the kart laps (the map;
  // pictures keep it still on the front straight)
  function speedwayArt(L, o = {}) {
    const R = L.roof, P = L.pole || CREAM;
    let scal = ""; for (let i = 0; i < 8; i++) scal += `<path d="M${-44 + i * 11},-56 a5.5,4.6 0 0 0 11,0Z" fill="${L.scallop ? L.scallop[i % L.scallop.length] : CREAM}" ${S15}/>`;
    let seats = ""; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) seats += `<rect x="${-34.4 + i * 7.6}" y="${-50.5 + r * 6.2}" width="5" height="3.4" rx="1.2" fill="${L.seats[r % L.seats.length]}"/>`;
    const t0 = Math.PI / 2 - .26, [sx, sy, sa] = lapAt(t0), still = `transform:translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) rotate(${sa.toFixed(1)}deg)`;
    const kart = zoomKart(L.kart, L.helm), ex = L.extra || {};
    return `
    <path d="M-62,-24 V-62 M62,-24 V-62" ${S}/>${L.poleTop ? L.poleTop(-62, -64) + L.poleTop(62, -64) : `<circle cx="-62" cy="-64" r="2.3" fill="${L.flags[0]}" ${S15}/><circle cx="62" cy="-64" r="2.3" fill="${L.flags[0]}" ${S15}/>`}
    ${pennants(-62, -61, -45, -59, L.flags, L.pen, 5, 3)}${pennants(45, -59, 62, -61, L.flags.slice().reverse(), L.pen, 5, 3)}
    ${ex.behind || ""}
    <path d="M-36,-30 V-58 M36,-30 V-58" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M-36,-31 V-57 M36,-31 V-57" stroke="${P}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M-38,-30 H38 V-53 H-38Z" fill="${L.wall || WALL}" ${S}/>${seats}
    <path d="M-38,-33.6 H38" stroke="${INK}" stroke-width="1.3"/>
    ${ex.front || ""}
    <path d="M-45,-56 L-38,-67 H38 L45,-56Z" fill="${R}" ${S}/>${scal}
    ${L.stripes ? `<path d="M-30,-67 L-34,-56 M-15,-67 L-17,-56 M0,-67 V-56 M15,-67 L17,-56 M30,-67 L34,-56" stroke="${L.stripes}" stroke-width="3.4"/><path d="M-45,-56 L-38,-67 H38 L45,-56Z" fill="none" ${S}/>` : ""}
    ${ex.roof || ""}
    ${L.rays ? `<g>${Array.from({ length: 10 }, (_, i) => { const a = Math.PI + (i + .5) * Math.PI / 10; return `<path d="M${(9.5 * Math.cos(a)).toFixed(1)},${(-72 + 9.5 * Math.sin(a)).toFixed(1)} L${(15 * Math.cos(a)).toFixed(1)},${(-72 + 15 * Math.sin(a)).toFixed(1)}" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/><path d="M${(9.5 * Math.cos(a)).toFixed(1)},${(-72 + 9.5 * Math.sin(a)).toFixed(1)} L${(15 * Math.cos(a)).toFixed(1)},${(-72 + 15 * Math.sin(a)).toFixed(1)}" stroke="${L.rays}" stroke-width="2.2" stroke-linecap="round"/>`; }).join("")}</g>` : ""}
    <path d="M-13,-66 V-72 Q0,-86 13,-72 V-66Z" fill="${L.gable || R}" ${S}/>
    ${clockFace(0, -72.5, 7.2, L.clockRim || CREAM, CREAM)}
    ${L.top ? L.top(0, -84.5) : trophy(0, -80.6, .92)}
    ${checker(-40, -67, 16)}
    <ellipse cx="0" cy="-15" rx="64" ry="18" fill="${L.verge || GRASS2}" ${S}/>
    <ellipse cx="0" cy="-16" rx="61" ry="15.5" fill="#c3b6ad" stroke="none"/>
    <ellipse cx="0" cy="-16" rx="61" ry="15.5" fill="none" stroke="${CREAM}" stroke-width="3"/>
    <ellipse cx="0" cy="-16" rx="61" ry="15.5" fill="none" stroke="#f0745c" stroke-width="3" stroke-dasharray="5.5 5.5"/>
    <ellipse cx="0" cy="-16" rx="62.6" ry="17" fill="none" stroke="${INK}" stroke-width="1.4"/>
    <ellipse cx="0" cy="-16" rx="40" ry="6.4" fill="${L.infield || GRASS2}" ${S}/>
    ${ex.infield || `<path d="M-22,-17.5 q2,-2 4,0 M14,-15.5 q2,-2 4,0" fill="none" stroke="${CREAM}" stroke-width="1.3" stroke-linecap="round"/>`}
    ${(() => { let c = ""; for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) c += `<rect x="${-2 + r * 2.4}" y="${-9.2 + k * 2.4}" width="2.4" height="2.4" fill="${(r + k) % 2 ? INK : CREAM}"/>`; return c; })()}
    ${o.move ? `<style>${lapFrames()}</style><g class="mv-kart" style="${still};animation:tw-lap 7s linear infinite"><g transform="scale(1.3)">${kart}</g></g>` : `<g transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${sa.toFixed(1)}) scale(1.3)">${kart}</g>`}
    <path d="M-33,4 V-24 M33,4 V-24" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/><path d="M-33,3 V-24 M33,3 V-24" stroke="${P}" stroke-width="2.2" stroke-linecap="round"/>
    ${ex.posts || ""}
    <path d="M-38,-23 V-33 Q-38,-38 -33,-38 Q0,-44 33,-38 Q38,-38 38,-33 V-23 Q0,-28 -38,-23Z" fill="${L.banner}" ${S}/>
    <text x="0" y="-27.4" text-anchor="middle" font-size="8.4" font-weight="900" fill="${CREAM}" stroke="${INK}" stroke-width="2.2" paint-order="stroke" letter-spacing=".1">Toot Toot Rally</text>
    ${L.archTop ? L.archTop() : `<circle cx="-38" cy="-38" r="2.6" fill="${L.flags[1]}" ${S15}/><circle cx="38" cy="-38" r="2.6" fill="${L.flags[1]}" ${S15}/>`}`;
  }
  // a wooden flower planter
  const planter = (x, y, s = 1) => g(x, y, s, `<path d="M-9,0 L-8,-7 H8 L9,0Z" fill="${WOOD}" ${S15}/><path d="M-8,-4 H8" stroke="${INK}" stroke-width="1"/>${flowers(-4, -9)}${flowers(4, -10, PINK)}`);
  const SPEED_BOX = [-68, -92, 136, 108];
  // the six looks (round 2): each its own touches, not only colours
  const archBulbs = () => { let b = ""; for (let i = 0; i <= 6; i++) { const u = i / 6, x = -34 + 68 * u, y = -39.4 - 4 * Math.sin(Math.PI * u); b += bulb(x.toFixed(1), y.toFixed(1), 1.2); } return b; };
  const SPEED_LOOKS = [
    { id: "classic", name: "Classic red", roof: "#f0745c", stripes: CREAM, scallop: [CREAM, "#f0745c"], seats: ["#f0745c", CREAM, "#f0745c"], banner: "#e8574a", flags: ["#f0745c", CREAM, "#f0745c"], kart: "#ffc800", helm: "#f0745c" },
    { id: "seaside", name: "Seaside blue", roof: "#7cbbe8", gable: "#5aa9e0", scallop: [CREAM], seats: ["#5aa9e0", CREAM, "#9cc7ea"], banner: "#4f97d6", flags: ["#5aa9e0", CREAM, YEL], pen: "round", clockRim: "#e0b04a", pole: "#ffd9d0",
      kart: CREAM, helm: "#4f97d6", verge: "#f6e3b4",
      extra: { behind: `<circle cx="-50" cy="-40" r="5.4" fill="none" stroke="${INK}" stroke-width="5.6"/><circle cx="-50" cy="-40" r="5.4" fill="none" stroke="${CREAM}" stroke-width="3.4"/><circle cx="-50" cy="-40" r="5.4" fill="none" stroke="#f0745c" stroke-width="3.4" stroke-dasharray="4.24 4.24"/><path d="M-50,-46 V-52" stroke="${INK}" stroke-width="1.2"/>`,
        roof: `<path d="M-40,-62 q3,-2.4 6,0 q3,2.4 6,0 M28,-62 q3,-2.4 6,0 q3,2.4 6,0" fill="none" stroke="${CREAM}" stroke-width="1.5" stroke-linecap="round"/>`,
        infield: `<path d="M-24,-17 q3,-2 6,0 q3,2 6,0 M12,-15.5 q3,-2 6,0 q3,2 6,0" fill="none" stroke="#5aa9e0" stroke-width="1.3" stroke-linecap="round"/>` },
      infield: "#a8dcf0", top: (x, y) => g(x, y + 3.2, 1, `<path d="M0,-9 V0" ${S15}/><path d="M0,-9 L6,-2 H0Z" fill="${CREAM}" ${S15}/><path d="M-5,0 H5 L3,2.6 H-3Z" fill="#f0745c" ${S15}/>`) },
    { id: "garden", name: "Garden mint", roof: TEAL, gable: "#5fb8ad", scallop: [CREAM, PINK], seats: ["#9fe0b8", PINK, "#9fe0b8"], banner: "#3fae9f", flags: [PINK, YEL, MINT], pen: "round", pole: "#9fe0b8", kart: PINK, helm: "#3fae9f",
      extra: { roof: `${flowers(-30, -61)}${flowers(26, -61, PINK)}`, behind: `${planter(-49, -24)}${planter(49, -24)}`,
        posts: `<path d="M-33,-4 q-3,-3 0,-6 q3,-3 0,-6 q-3,-3 0,-6 M33,-4 q3,-3 0,-6 q-3,-3 0,-6 q3,-3 0,-6" fill="none" stroke="#5fae6c" stroke-width="1.8" stroke-linecap="round"/><circle cx="-35.5" cy="-11" r="1.6" fill="${PINK}"/><circle cx="35.5" cy="-17" r="1.6" fill="${YEL}"/>`,
        infield: `${flowers(-20, -18)}${flowers(14, -16, PINK)}` },
      top: (x, y) => g(x, y + 5.4, 1, `<path d="M0,0 V-6" stroke="#5fae6c" stroke-width="1.8" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(3 * Math.sin(a * Math.PI / 180)).toFixed(2)}" cy="${(-8 - 3 * Math.cos(a * Math.PI / 180)).toFixed(2)}" r="2.3" fill="${PINK}" stroke="${INK}" stroke-width="1"/>`).join("")}<circle cx="0" cy="-8" r="1.8" fill="${YEL}" stroke="${INK}" stroke-width="1"/>`) },
    { id: "sunny", name: "Sunny gold", roof: "#ffd166", gable: "#f2b544", scallop: ["#fff1c4", "#ffb35c"], seats: ["#ffb35c", "#fff1c4", "#ffd166"], banner: "#e8984a", flags: ["#ffb35c", YEL, "#f0745c"], rays: "#ffd166", clockRim: "#ffe9a8",
      kart: "#f0745c", helm: YEL, top: (x, y) => trophy(x, y + 3.4, 1.25),
      archTop: () => `${star(-38, -38, 4.2)}${star(38, -38, 4.2)}`, extra: { roof: `${star(-28, -61.5, 2.6, CREAM)}${star(28, -61.5, 2.6, CREAM)}` } },
    { id: "berry", name: "Berry hearts", roof: "#ff8fb0", gable: "#f2739a", scallop: [CREAM, PINK], seats: [PINK, CREAM, "#ff8fb0"], banner: "#e0607e", flags: ["#ff7f9c", CREAM, "#c7a6ef"], pen: "heart", kart: "#c7a6ef", helm: "#ff7f9c",
      archTop: () => `${heart(-38, -38, 1, "#ff7f9c")}${heart(38, -38, 1, "#ff7f9c")}`, top: (x, y) => heart(x, y + 1, 1.25, "#ff7f9c"),
      poleTop: (x, y) => heart(x, y, .7, "#ff7f9c"), extra: { roof: `${heart(-28, -62, .55, CREAM)}${heart(28, -62, .55, CREAM)}`, infield: `${heart(-16, -16.5, .5, "#ff7f9c")}${heart(18, -15.5, .5, "#ff7f9c")}` } },
    { id: "midnight", name: "Midnight lights", roof: "#6c6a9e", gable: "#57558a", scallop: ["#8d8bc0"], seats: ["#c7a6ef", "#ffe36b", "#c7a6ef"], banner: "#4f4d84", flags: [YEL, "#c7a6ef", CREAM], pen: "star", wall: "#e9e4f4", kart: "#7cc9c0", helm: YEL,
      clockRim: "#ffe36b", top: (x, y) => `<path transform="translate(${x} ${y - 1})" d="M1.5,-6.4 A6.4,6.4 0 1 0 6.6,3.4 A5,5 0 0 1 1.5,-6.4Z" fill="#ffe36b" ${S15}/>`,
      archTop: archBulbs, poleTop: (x, y) => bulb(x, y, 2),
      extra: { roof: `${[-38, -27, -16, 16, 27, 38].map((x) => bulb(x, -66.6, 1.4)).join("")}` } },
  ].map((L) => ({ ...L, draw: (o = {}) => speedwayArt(L, o), box: SPEED_BOX }));
  const speedDraw = (pick, o = {}) => speedwayArt(version("speedway", pick.speedway), o);
  // the phone band's own scenery, right of the road down to the dock (the Speedway stands on the left)
  const speedBand = () => `${patch(70, 600, 1.1)}${sTree(232, 540, .9)}${sTree(372, 546, .85)}${sPine(366, 586, .75)}${bush(344, 590, .8, "#8fcf8a")}${planter(178, 596)}${bush(214, 552, .8)}${bush(222, 553, .7, "#8fcf8a")}${flowers(240, 604)}${flowers(358, 604)}`;
  // the "New!" sticker on the Speedway's sign until the racer has been opened (town.js says when): a little tilted coral tag
  const newTag = (x, y) => `<g transform="translate(${x} ${y}) rotate(9)"><rect x="-15" y="-8" width="30" height="16" rx="8" fill="#f0745c" ${S}/><text x="0" y="3.6" text-anchor="middle" font-size="9.5" font-weight="900" fill="${CREAM}">New!</text></g>`;

  // ---------- the places: names and the order things are listed and tabbed in ----------
  const PLACES = {
    observatory: { name: "Observatory", sub: "stars & sky" }, castle: { name: "Castle", sub: "chess, cards, gems" },
    windmill: { name: "Windmill Garden", sub: "garden puzzles" }, booknook: { name: "Book Nook", sub: "words & numbers" },
    bakery: { name: "Bakery", sub: "sweet treats" }, clock: { name: "Town Square", sub: "your favourites" },
    cottage: { name: "Cozy Cottage", sub: "cozy at home" }, fair: { name: "Fairground", sub: "circus & rides" },
    station: { name: "Station", sub: "things that go" }, harbour: { name: "Harbour", sub: "water puzzles" },
  };
  const ORDER = ["observatory", "castle", "windmill", "booknook", "bakery", "clock", "cottage", "fair", "station", "harbour"];

  // ---------- the layouts: every position lives here, one table per layout ----------
  // pos: building anchor [x, y, phone scale] (drawn at scale x K). sign: sign top-centre (drawn at K). taps: [x, y, w, h]
  // (null = worked out from the building and its sign). friends: feet of the clock, island, windmill and cottage
  // friends (the castle friend stands on the castle version's perch). back / front: the landscape behind and in front.
  const road = (d, w = 11) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const roadTop = (d, w = 11) => `<path d="${d}" fill="none" stroke="#f6e7c6" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const rails = (t) => `<path d="${t}" fill="none" stroke="${INK}" stroke-width="12"/><path d="${t}" fill="none" stroke="#e7d2a8" stroke-width="8.5"/>
    <path d="${t}" fill="none" stroke="#c9a27a" stroke-width="8.5" stroke-dasharray="2.5 5.5"/>
    <path d="${t}" fill="none" stroke="#9a6e50" stroke-width="1.6" transform="translate(0 -2.8)"/><path d="${t}" fill="none" stroke="#9a6e50" stroke-width="1.6" transform="translate(0 2.8)"/>`;
  const dock = (dx, dy, b = 566) => `<g><path d="M${dx - 12},${dy} V${b} H${dx + 12} V${dy}Z" fill="${WOOD}" ${S}/><path d="M${dx - 12},${b - 46} h24 M${dx - 12},${b - 34} h24 M${dx - 12},${b - 22} h24 M${dx - 12},${b - 10} h24" stroke="${INK}" stroke-width="1.3"/>
    <path d="M${dx - 14},${b} v8 M${dx + 14},${b} v8 M${dx - 14},${b - 26} v8 M${dx + 14},${b - 26} v8" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>`;
  const waves = (list) => `<path d="${list.map((w) => `M${w[0]},${w[1]} q6,-5 12,0 q6,5 12,0`).join(" ")}" fill="none" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>`;
  const square = (x, y, k) => `<ellipse cx="${x}" cy="${y - 2 * k}" rx="${50 * k}" ry="${19 * k}" fill="#f6e7c6" ${S}/>
    <path d="M${x - 30},${y - 4} h8 m7,10 h8 m17,1 h8 m7,-11 h8 M${x - 23},${y - 12} h7 m33,-1 h7" stroke="#dcc79c" stroke-width="2" stroke-linecap="round" fill="none"/>`;

  const phoneRoads = (D) => ["M195,156 V300", "M60,112 Q64,186 195,200", "M330,114 Q326,186 195,200", "M64,262 Q64,300 110,300 H280 Q326,300 326,262",
    "M195,300 V430", `M195,434 V${512 + D}`, "M195,462 Q120,466 74,424", "M195,462 Q280,466 330,426"];
  // The Speedway (Jaime, 2026-12-25: "everybody needs to see it") has a band of its own on the phone town, between the
  // railway and the beach: everything from the beach down moves D lower and the picture is D taller (town.js then draws
  // it a little smaller to fit, as it already did on short phones). In the App Store app there is no Speedway yet, so
  // D is 0 there and the town is exactly as before.
  const phoneLayout = (D) => ({
    // the phone town (round 5): a 390 x 652 picture, width of the phone. `spread` (tablets) adds scenery either side.
      viewBox: `0 0 390 ${652 + D}`, K: 1, H: 652 + D, harbourY: 624 + D,
      pos: { observatory: [58, 108, .9], castle: [195, 120, .88], windmill: [332, 110, .92], booknook: [62, 258, .95], bakery: [328, 258, .95],
        clock: [195, 302, .95], cottage: [74, 416, .95], fair: [195, 428, .92], station: [334, 420, .9], harbour: [36, 570 + D, .95] },
      sign: { observatory: [60, 126], castle: [190, 145], windmill: [314, 128], booknook: [64, 264], bakery: [326, 264], clock: [195, 316],
        cottage: [74, 427], fair: [208, 438], station: [334, 428], harbour: [208, 580 + D] },
      taps: { observatory: [4, 38, 112, 122], castle: [130, 4, 126, 176], windmill: [250, 22, 136, 140], booknook: [12, 176, 104, 122], bakery: [276, 176, 104, 122],
        clock: [146, 192, 98, 158], cottage: [10, 312, 136, 150], fair: [150, 348, 116, 124], station: [286, 346, 96, 116], harbour: [10, 498 + D, 256, 132] },
      // (walking friends, Jaime 2026-12-30) each friend's feet at the left end of a short walk of walk[spot] map px; the
      // castle's friend came down to the meadow between the Bakery and the Station (the castle has its top flag back)
      friends: { clock: [140, 308], island: [334, 582 + D], windmill: [262, 124], cottage: [18, 354], meadow: [332, 352] },
      walk: { clock: 22, island: 16, windmill: 22, cottage: 22, meadow: 26 },
      // the museum (Jaime 2026-12-27: its sand island looked cut off from the beach): with the Speedway's band it stands on
      // dry land in that band, right of the road, its sign in line with the Speedway's and a short path to the road; the
      // palm island keeps its own corner of the sea. With no band (the app) there is no room above the beach: it stands
      // on a sand headland that flows out of the beach (shore -47 meets the beach's edge), the island in the harbour bay.
      museum: !D ? { pos: [320, 566, .86], shore: -47, sign: [320, 574], tap: [264, 498, 122, 114], island: [122, 568], friend: [140, 572], boat: [88, 632] } : { pos: [296, 484 + D, .86], shore: null, sign: [296, 490 + D], tap: [242, 408 + D, 108, 118], island: [332, 584 + D], friend: [334, 588 + D], boat: [108, 626 + D],
        under: `<path d="M203,${482 + D} H262" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M190,${482 + D} H262" fill="none" stroke="#f6e7c6" stroke-width="8" stroke-linecap="round"/>` },
      // the Speedway: in its band on the left, above the lighthouse; the grass and trees to its right fill the band
      speedway: D ? { pos: [104, 591, 1], sign: [104, 594] } : null,
      back(o) {
        const sp = !!o.spread, X0 = sp ? -400 : -4, X1 = sp ? 790 : 394;
        const hills = `M${X0},118 ${sp ? "Q-300,66 -200,104 Q-150,84 -90,104 Q-50,84 -4,118" : ""} Q60,62 128,112 Q195,58 262,112 Q330,64 394,118 ${sp ? "Q450,78 520,110 Q640,60 790,112" : ""} V150 H${X0}Z`;
        const extras = sp ? `${g(-110, 62, .9, balloonRide())}${cloud(-40, 30, .7)}${cloud(470, 26, .8)}${cloud(-160, 96, .5)}
          ${sPine(-150, 190)}${sPine(-128, 200, .8)}${sTree(-60, 240)}${sTree(-100, 330, 1.1)}${sPine(-40, 400)}${sTree(-150, 420)}${sTree(-30, 150, .8, "#a5d99a")}
          ${sPine(450, 180)}${sTree(480, 250, 1.1)}${sPine(430, 330)}${sTree(520, 380)}${sTree(440, 440, .9)}${sPine(560, 200, .9)}${sTree(420, 160, .8, "#a5d99a")}
          ${sPine(-250, 300)}${sTree(-300, 220)}${sTree(620, 300)}${sPine(660, 420)}${sTree(-260, 440, .9)}
          ${afloat(-110, 606 + D, .9, boat(YEL), -7)}${afloat(480, 600 + D, .8, boat(), -11)}${waves([[-160, 570 + D], [-60, 630 + D], [420, 560 + D], [530, 630 + D]])}` : "";
        const track = sp ? `M${X0},497 Q-100,499 -6,493 Q195,481 396,493 Q700,503 ${X1},497` : "M-6,493 Q195,481 396,493";
        return `<rect x="${X0}" width="${X1 - X0}" height="140" fill="#dff0fb"/>
  <g>${cloud(292, 34, .8)}${cloud(22, 26, .6)}${cloud(248, 12, .5)}</g><g class="mv-float">${g(112, 28, .7, blimp())}</g>
  <path d="${hills}" fill="#b4dfa0" ${S}/><rect x="${X0}" y="130" width="${X1 - X0}" height="${390 + D}" fill="${GRASS}"/>${scallop(X0, X1, 132)}${lawn(X0, X1, 146, 500 + D, 30, 5, .2, clearOf(this.pos, this.sign, 1, [this.museum.tap, ...(this.speedway ? [[this.speedway.pos[0] - 80, this.speedway.pos[1] - 70, 160, 90]] : [])]))}
  <path d="M${X0},${530 + D} H${X1} V${654 + D} H${X0}Z" fill="${SEA}"/>
  <path d="M${X0},${506 + D} L-4,${506 + D} Q100,${500 + D} 195,${506 + D} T394,${506 + D} L${X1},${506 + D} V${525 + D} L394,${524 + D} Q300,${530 + D} 195,${524 + D} T-4,${526 + D} L${X0},${525 + D}Z" fill="#f6e3b4" ${S}/>
  ${waves([[30, 618 + D], [210, 630 + D], [330, 612 + D]])}<path d="M96,${548 + D} q5,-4 10,0 q5,4 10,0 M262,${552 + D} q5,-4 10,0 q5,4 10,0" fill="none" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>
  ${patch(44, 338, 1.1)}${patch(322, 338, 1.2)}${patch(258, 414, .8)}${sp ? patch(-150, 300, 1.2) + patch(500, 322, 1.2) + patch(-60, 440, 1) : ""}
  ${phoneRoads(D).map((d) => road(d)).join("")}${phoneRoads(D).map((d) => roadTop(d)).join("")}${D ? speedBand() : ""}
  <ellipse cx="195" cy="300" rx="50" ry="19" fill="#f6e7c6" ${S}/>
  <path d="M165,298 h8 M180,308 h8 M205,309 h8 M220,298 h8 M172,290 h7 M212,289 h7" stroke="#dcc79c" stroke-width="2" stroke-linecap="round"/>
  ${rails(track)}
  <g>${extras}${sTree(14, 196, 1)}${sTree(376, 200, .95)}${sPine(134, 236, .9)}${sPine(256, 240, .85)}${sTree(124, 362, .9)}${sTree(268, 372, .9)}${sPine(386, 374, .8)}</g>`;
      },
      track: (o) => o.spread ? "M-400,497 Q-100,499 -6,493 Q195,481 396,493 Q700,503 790,497" : "M-6,493 Q195,481 396,493", train: [132, 488, .68],
      front: (B, Boat, Train, M) => M ? `${Train()}${M.art}${dock(195, 508 + D, 566 + D)}${B("harbour")}${Boat(M.boat[0], M.boat[1], .95)}${g(M.island[0], M.island[1], 1, island2())}`
        : `${Train()}${dock(195, 508 + D, 566 + D)}${B("harbour")}${Boat(108, 626 + D, .95)}${g(326, 578 + D, 1, island2())}`,
  });
  const LAYOUTS = { phone: phoneLayout(speedwayOn() ? SPEED_BAND : 0) };

  // Desktop, round 6 option B (Jaime's pick, 2026-12-23): a landscape of its own in a 1100 x 622 picture, everything
  // at K = 1.18 its phone size, staggered along a main street and a lower street, the harbour in a bay on the right.
  // The landscape runs far past the picture (x -700..1800, sky to -400, sea to 1300) so any window shape shows more sky
  // and sea, never bars. Signs and friends are given as offsets from their building (x K), as the spec's table does.
  (function () {
    const K = 1.18, X0 = -700, X1 = 1800;
    const pos = { observatory: [150, 110, .9], castle: [470, 138, .88], windmill: [800, 110, .92], booknook: [300, 266, .95], clock: [600, 300, .95],
      bakery: [906, 262, .95], cottage: [124, 420, .95], fair: [420, 430, .92], station: [724, 424, .9], harbour: [1016, 560, .95] };
    const OFF = { observatory: [2, 18], castle: [-5, 25], windmill: [-18, 18], booknook: [2, 6], bakery: [-2, 6], clock: [0, 14], cottage: [0, 11], fair: [13, 10], station: [0, 8] };
    const sign = {}; Object.keys(OFF).forEach((id) => { sign[id] = [pos[id][0] + OFF[id][0] * K, pos[id][1] + OFF[id][1] * K]; });
    sign.harbour = [906, 580];
    const at = (id, dx, dy) => [pos[id][0] + dx * K, pos[id][1] + dy * K];
    const island = [250, 590];
    const hs = [-200, 150, 470, 800, 1090, 1400];
    let hill = `M${X0},118`;
    hs.forEach((h, i) => { const nx = i < hs.length - 1 ? (h + hs[i + 1]) / 2 : X1; hill += ` Q${h},${i % 2 ? 54 : 62} ${nx},116`; });
    hill += ` V150 H${X0}Z`;
    const roads = ["M300,270 Q300,300 344,300 H862 Q906,300 906,266", "M152,114 Q150,262 300,300", "M470,176 Q474,256 560,296", "M800,114 Q800,230 650,298", "M600,300 V464", "M128,426 Q132,464 220,464 H650 Q706,464 724,430"];
    const track = `M${X0},492 Q400,482 740,492 Q880,496 956,424 Q1010,372 ${X1},340`;
    const coast = `M${X0},518 Q400,508 760,518 Q900,522 982,446 Q1040,390 ${X1},366`;
    const trees = [[36, 200, 1], [236, 176, .9, 1], [330, 150, .8], [640, 170, .9, 1], [690, 222, .9], [960, 170, .9], [1050, 230, 1, 1], [200, 330, .9, 1], [44, 310, 1], [450, 250, .85, 1],
      [480, 372, .9], [760, 262, .85, 1], [804, 366, .9, 1], [1010, 330, 1], [280, 414, .85], [570, 420, .8, 1], [860, 430, .8],
      [-60, 180, 1], [-140, 260, .9, 1], [-40, 380, 1.1], [-200, 400, .9], [-120, 470, .9, 1], [1160, 200, 1, 1], [1220, 280, 1], [1140, 320, .9, 1], [1300, 220, .9]];
    LAYOUTS.wide = {
      viewBox: "0 0 1100 622", aspect: "xMidYMid meet", K, pos, sign, taps: {},
      // walking friends (2026-12-30): the phone's rules, its own spots; walk lengths in phone map px (x K)
      friends: { clock: at("clock", -62, 6), island: [island[0] + 8 * K, island[1] + 4 * K], windmill: at("windmill", -78, 14), cottage: at("cottage", -56, -62), meadow: [846, 376] },
      walk: { clock: 22, island: 16, windmill: 22, cottage: 22, meadow: 26 },
      // the museum stands on the shore of the lower street; the palm island keeps its place here
      museum: { pos: [566, 570, .78], shore: -45, sign: [566, 578] },
      // the Speedway: on the meadow between the Cozy Cottage and the Fairground, just above the lower street
      speedway: speedwayOn() ? { pos: [266, 434, .8], sign: [266, 438] } : null,
      back: () => `<rect x="${X0}" y="-400" width="${X1 - X0}" height="540" fill="#dff0fb"/>
  ${g(1010, 66, .9, balloonRide())}${cloud(300, 34, .8)}${cloud(640, 22, .6)}${cloud(930, 30, .7)}${cloud(60, 40, .6)}${cloud(-200, 20, .7)}${cloud(1250, 40, .6)}<g class="mv-float">${g(310, 62, .7, blimp())}</g>
  <path d="${hill}" fill="#b4dfa0" ${S}/><rect x="${X0}" y="130" width="${X1 - X0}" height="480" fill="${GRASS}"/>${scallop(X0, X1, 132)}${lawn(X0, X1, 146, 500, 34, 9, .2, clearOf(pos, sign, K, [[566 - 80, 470, 160, 120], ...(speedwayOn() ? [[266 - 90, 434 - 80, 180, 100]] : [])]))}${[[66, 244, 1.25], [380, 205, 1.25], [806, 212, 1.2]].map((b) => bed(...b)).join("")}
  <path d="${coast}" fill="none" stroke="${INK}" stroke-width="24"/><path d="${coast}" fill="none" stroke="#f6e3b4" stroke-width="20"/>
  <path d="${coast} V1300 H${X0}Z" fill="${SEA}" transform="translate(0 10)"/><path d="${coast}" fill="none" stroke="${INK}" stroke-width="2" transform="translate(0 10)"/>
  ${waves([[80, 590], [380, 560], [520, 604], [680, 570], [1050, 470], [960, 610], [1060, 600], [-200, 600], [1200, 520], [-80, 660], [700, 680], [300, 700]])}
  ${[[150, 250, 1.2], [420, 330, 1], [760, 350, 1.1], [1020, 290, 1], [270, 380, .8], [620, 400, .8], [-120, 330, 1.1], [1200, 360, 1]].map((p) => patch(...p)).join("")}
  ${roads.map((d) => road(d)).join("")}${roads.map((d) => roadTop(d)).join("")}
  ${square(pos.clock[0], pos.clock[1], K)}
  ${rails(track)}
  ${trees.filter((t) => !(speedwayOn() && t[0] === 280 && t[1] === 414)).map((t) => t[3] ? sPine(t[0], t[1], t[2] * K) : sTree(t[0], t[1], t[2] * K)).join("")}`,
      track: () => track, train: [330, 487, .68 * K],
      front: (B, Boat, Train, M) => `${Train()}${M ? M.art : ""}${dock(880, 500)}${B("harbour")}${Boat(798, 608, .95 * K)}${g(island[0], island[1], K, island2())}${M ? afloat(410, 604, .8, boat(YEL), -9) : afloat(560, 600, .8, boat(YEL), -9)}`,
    };
  })();

  // ---------- signs ----------
  const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif';
  let mctx = null;
  const textW = (t, f) => { try { mctx = mctx || document.createElement("canvas").getContext("2d"); mctx.font = f + " " + FONT; return mctx.measureText(t).width; } catch (e) { return t.length * 6.5; } };
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  function signSize(id, count) {
    const p = PLACES[id] || id, nw = textW(p.name, "900 11.5px"), sw = textW(p.sub, "800 10.5px");
    return { nw, w: Math.max(nw + (count != null ? 20 : id === "clock" ? 14 : 0), sw) + 16, h: 32 };
  }
  // one sign, its top-centre at 0,0
  function sign(id, count, on) {
    const p = PLACES[id] || id, fs = 11.5, ss = 10.5, clock = id === "clock", { nw, w, h } = signSize(id, count);
    const tx = count != null ? -10 : clock ? -7 : 0;
    return `<rect x="${(-w / 2).toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${h}" rx="11" fill="${on ? PINK : CREAM}" stroke="${INK}" stroke-width="2"/>
    <text x="${tx}" y="${fs + 2}" text-anchor="middle" font-size="${fs}" font-weight="900" fill="${INK}">${esc(p.name)}</text>
    ${count != null ? `<circle cx="${(tx + nw / 2 + 11).toFixed(1)}" cy="${fs * .5 + 4}" r="7.5" fill="${INK}"/><text x="${(tx + nw / 2 + 11).toFixed(1)}" y="${fs * .5 + 7.5}" text-anchor="middle" font-size="9.5" font-weight="900" fill="${CREAM}">${count}</text>` : clock ? heart(tx + nw / 2 + 9, 9, 1.1) : ""}
    <text x="0" y="26.5" text-anchor="middle" font-size="${ss}" font-weight="800" fill="${SOFT}">${esc(p.sub)}</text>`;
  }
  const signAt = (L, id, count, on) => { const [x, y] = L.sign[id]; return `<g class="lb" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${L.K})">${sign(id, count, on)}</g>`; };

  // ---------- one function draws every layout ----------
  const layoutOf = (l) => typeof l === "string" ? LAYOUTS[l] : l;
  const placed = (L, id, pick) => { const v = version(id, pick), [x, y, s] = L.pos[id]; return { v, x, y, k: s * L.K }; };
  function perchAt(L, pick) {
    const c = placed(L, "castle", pick), p = c.v.perch || [0, -76];
    return [c.x + p[0] * c.k, c.y + p[1] * c.k];
  }
  // where a place can be tapped: the layout's own rectangle, or the building's box joined to its sign
  function tapOf(L, id, pick, count) {
    if (L.taps[id]) return L.taps[id];
    const b = placed(L, id, pick), box = id === "harbour" ? [-24, -76, 48, 80] : b.v.box;
    const s = signSize(id, id === "clock" ? null : count), [sx, sy] = L.sign[id], K = L.K;
    let x0 = b.x + box[0] * b.k, y0 = b.y + box[1] * b.k, x1 = b.x + (box[0] + box[2]) * b.k, y1 = b.y + (box[1] + box[3]) * b.k;
    x0 = Math.min(x0, sx - s.w * K / 2); x1 = Math.max(x1, sx + s.w * K / 2); y1 = Math.max(y1, sy + s.h * K);
    if (id === "harbour") { x0 = Math.min(x0, 860); y0 = Math.min(y0, 490); }
    const pad = 6;
    return [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad].map((n) => +n.toFixed(1));
  }
  // ---------- gentle motion: the toy train drives along the track (CSS keyframes, transforms only) ----------
  // The train is placed by a CSS transform; with motion off (prefers-reduced-motion) it simply stays at its spot.
  function trackPoints(d) {   // "M x,y Q cx,cy x,y ..." -> points along the curve
    const n = d.match(/-?[\d.]+/g).map(Number), pts = [[n[0], n[1]]];
    for (let i = 2; i + 3 < n.length; i += 4) {
      const [x0, y0] = pts[pts.length - 1], cx = n[i], cy = n[i + 1], x1 = n[i + 2], y1 = n[i + 3];
      for (let k = 1; k <= 24; k++) { const u = k / 24, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; pts.push([a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1]); }
    }
    return pts;
  }
  function trainOn(L, o) {
    const [x, y, k] = L.train, still = `transform:translate(${x}px,${y}px) scale(${k})`;
    if (!L.track || o.still) return `<g class="mv-train" style="${still}">${train()}</g>`;
    // from just off the left edge to just off the right edge of what is shown, a steady pace, then round again
    let pts = trackPoints(L.track(o));
    const [r0, r1] = o.trainRange || [pts[0][0] - 90, pts[pts.length - 1][0] + 90];
    const ext = (p, q, X) => [X, p[1] + (q[1] - p[1]) * (X - p[0]) / ((q[0] - p[0]) || 1)];
    if (r0 < pts[0][0]) pts.unshift(ext(pts[0], pts[1], r0));
    if (r1 > pts[pts.length - 1][0]) pts.push(ext(pts[pts.length - 2], pts[pts.length - 1], r1));
    // keep the stretch from r0 to r1, with exact end points where the track crosses them (the samples are far apart,
    // so dropping the outside ones made the train pop in well inside the left edge on desktop)
    const cut = (X) => { for (let i = 1; i < pts.length; i++) if ((pts[i - 1][0] - X) * (pts[i][0] - X) <= 0 && pts[i][0] !== pts[i - 1][0]) return ext(pts[i - 1], pts[i], X); return null; };
    const a0 = cut(r0), a1 = cut(r1);
    pts = pts.filter((p) => p[0] > r0 && p[0] < r1);
    if (a0) pts.unshift(a0);
    if (a1) pts.push(a1);
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1], dur = Math.max(25, Math.min(40, total / 22)), N = 40, frames = [];
    for (let f = 0; f <= N; f++) {
      const want = total * f / N; let i = 1; while (i < len.length - 1 && len[i] < want) i++;
      const u = (want - len[i - 1]) / ((len[i] - len[i - 1]) || 1), px = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, py = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u;
      const ang = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) * 180 / Math.PI;
      frames.push(`${(100 * f / N).toFixed(2)}%{transform:translate(${px.toFixed(1)}px,${py.toFixed(1)}px) rotate(${ang.toFixed(1)}deg) scale(${k})}`);
    }
    let j = 0; while (j < pts.length - 1 && pts[j][0] < x) j++;   // start where it usually stands, already on its way
    const name = "tw-train-" + Math.round(r0) + "-" + Math.round(r1) + "-" + Math.round(total), delay = -(len[j] / total) * dur;
    return `<style>@keyframes ${name}{${frames.join("")}}</style><g class="mv-train" style="${still};animation:${name} ${dur.toFixed(1)}s linear ${delay.toFixed(1)}s infinite">${train()}</g>`;
  }

  // o.pick: { place: version id }. o.counts: { place: n }. o.friends: up to 5, in the order clock, island, castle,
  //   windmill, cottage; each { id, img, ar, k } (a picture) or { id, svg, ar, k } (a dressed closet drawing); null = nobody.
  // o.on: the place whose sign is pink. o.hide: a place left out (drawn again on top by spotlight()). o.spread: tablets.
  // The friends are small pictures, so their outlines come out about half as heavy as the buildings' (1 px against
  // 2 px on a phone). In the town only, this filter lays a rounded outline-brown rim just outside each friend's shape
  // (its solid part, not the soft shadow at the feet), so the line round them is as heavy as the buildings'. Faces
  // and the art itself are untouched. INK_GROW: how far the rim reaches out, in map units.
  const INK_GROW = .65;
  const INKY = (K, grow = INK_GROW) => `<defs><filter id="twInk" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB">
    <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 .478  0 0 0 0 .306  0 0 0 0 .196  0 0 0 8 -6"/><feGaussianBlur stdDeviation="${(grow * K).toFixed(2)}"/>
    <feComponentTransfer><feFuncA type="linear" slope="12" intercept="-1.4"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="over" result="rim"/>
    <feMerge><feMergeNode in="rim"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  function draw(layout, o = {}) {
    const L = layoutOf(layout), pick = o.pick || {}, counts = o.counts || {}, fr = o.friends || [], K = L.K;
    // o.museum: true / false to force it (tests); left out, museumOn() decides (the app, or the localhost test switch)
    const mus = (o.museum != null ? o.museum : museumOn()) && L.museum ? L.museum : null;
    SEASON_HOOK = o.season || null;
    try {
    const mark = (id, vid, inner) => (SEASON_HOOK ? `<g data-b="${id}" data-v="${esc(vid)}">${inner}</g>` : inner);
    const mv0 = version("museum", pick.museum);
    const M = mus ? { ...mus, art: (mus.under || "") + g(mus.pos[0], mus.pos[1], mus.pos[2] * K, (mus.shore != null ? museumSand(mus.shore) : "") + mark("museum", mv0.id, mv0.draw())) } : null;
    // the Speedway (website only for now): o.speedway true / false forces it (tests); o.speedNew: its sign wears "New!"
    const sp = (o.speedway != null ? o.speedway : speedwayOn()) && L.speedway ? L.speedway : null;
    const SP = sp ? g(sp.pos[0], sp.pos[1], sp.pos[2] * K, mark("speedway", version("speedway", pick.speedway).id, speedDraw(pick, { move: !o.still }))) : "";
    // friend 2 stands in the meadow where the layout has one, else on the castle's perch (drawn behind the castle)
    const meadow = !!L.friends.meadow, feet = [L.friends.clock, mus && mus.friend ? mus.friend : L.friends.island, meadow ? L.friends.meadow : perchAt(L, pick.castle), L.friends.windmill, L.friends.cottage];
    const SPOT = ["clock", "island", "meadow", "windmill", "cottage"], walk = L.walk || {};
    const friend = (i) => {
      const f = fr[i]; if (!f) return "";
      const [x, y] = feet[i], hgt = 55 * K * (f.k || 1), w = hgt * (f.ar || .7);
      const box = `x="${(x - w / 2).toFixed(1)}" y="${(y - hgt).toFixed(1)}" width="${w.toFixed(1)}" height="${hgt.toFixed(1)}"`;
      const inner = f.svg ? f.svg.replace(/^\s*<svg/, `<svg ${box} preserveAspectRatio="xMidYMax meet"`) : `<image href="${esc(f.img)}" ${box} preserveAspectRatio="xMidYMax meet"/>`;
      // town.js lifts each friend off the map into its walking layer (data-walk: how far it walks, in map px)
      return `<g class="friend" data-friend="${esc(f.id)}" data-spot="${SPOT[i]}" data-walk="${(walk[SPOT[i]] || 0) * K}" filter="url(#twInk)">${inner}</g>`;
    };
    const B = (id) => { if (o.hide === id) return ""; const b = placed(L, id, pick[id]); return g(b.x, b.y, b.k, mark(id, b.v.id, b.v.draw({ perched: id === "castle" && !!fr[2] && !meadow }))); };
    const signs = ORDER.map((id) => o.hide === id ? "" : signAt(L, id, id === "clock" ? null : (counts[id] || 0), o.on === id)).join("");
    let vb = L.viewBox;
    return `<svg class="town-map" viewBox="${vb}" preserveAspectRatio="${L.aspect || "xMinYMin slice"}" font-family='${FONT}' role="img" aria-label="The arcade town">
  ${INKY(K, o.ink)}
  ${L.back(o)}
  ${B("observatory")}${meadow ? "" : friend(2)}${B("castle")}${B("windmill")}
  ${B("booknook")}${B("bakery")}${B("clock")}
  ${B("cottage")}${B("fair")}${B("station")}
  ${SP}
  ${L.front(B, (x, y, k) => afloat(x, y, k, (version("harbour", pick.harbour).boat || boat)()), () => "", M)}
  ${(meadow ? [0, 1, 2, 3, 4] : [0, 1, 3, 4]).map(friend).join("")}
  ${signs}${M ? `<g class="lb" transform="translate(${M.sign[0]} ${M.sign[1]}) scale(${K})">${sign(MUSEUM, null, false)}</g>` : ""}
  ${sp ? `<g class="lb" transform="translate(${sp.sign[0]} ${sp.sign[1]}) scale(${K})">${sign(SPEEDWAY, null, false)}${o.speedNew ? newTag(signSize(SPEEDWAY, null).w / 2 + 6, -5) : ""}</g>` : ""}
  ${trainOn(L, o)}
  </svg>`;
    } finally { SEASON_HOOK = null; }
  }
  // tap areas for a layout, in the same coordinates as draw()
  const taps = (layout, pick = {}, counts = {}) => { const L = layoutOf(layout); const out = {}; ORDER.forEach((id) => { out[id] = tapOf(L, id, pick[id], counts[id]); }); return out; };
  // one building and its pink sign alone in a pale spotlight (the swap sheet, a picked place on desktop)
  function spotlight(layout, id, pick, count) {
    const L = layoutOf(layout), b = placed(L, id, pick), K = L.K, box = id === "harbour" ? [-24, -76, 48, 80] : b.v.box;
    const cx = b.x + (box[0] + box[2] / 2) * b.k, cy = b.y + (box[1] + box[3] / 2) * b.k + 6 * K;
    const r = Math.max(box[2], box[3]) * b.k * .56 + 8 * K;
    return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 1.03).toFixed(1)}" fill="#fff3d1" stroke="${INK}" stroke-width="2.5" stroke-dasharray="1 7" stroke-linecap="round"/>${g(b.x, b.y, b.k, b.v.draw({}))}${signAt(L, id, id === "clock" ? null : count, true)}`;
  }

  // where the museum can be tapped in a layout ([x, y, w, h], as taps() gives for the places), or null when it is not on show
  function museumTap(layout, on) {
    const L = layoutOf(layout), m = L.museum;
    if (!m || !(on != null ? on : museumOn())) return null;
    if (m.tap) return m.tap;
    const k = m.pos[2] * L.K, s = signSize(MUSEUM, null), pad = 6;
    const x0 = Math.min(m.pos[0] - 44 * k, m.sign[0] - s.w * L.K / 2), x1 = Math.max(m.pos[0] + 44 * k, m.sign[0] + s.w * L.K / 2), y0 = m.pos[1] - 80 * k, y1 = m.sign[1] + s.h * L.K;
    return [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad].map((n) => +n.toFixed(1));
  }

  // where the Speedway can be tapped in a layout ([x, y, w, h]), or null when it is not on show
  function speedwayTap(layout) {
    const L = layoutOf(layout), m = L.speedway;
    if (!m || !speedwayOn()) return null;
    const k = m.pos[2] * L.K, b = SPEED_BOX, s = signSize(SPEEDWAY, null), pad = 4;
    const x0 = Math.min(m.pos[0] + b[0] * k, m.sign[0] - s.w * L.K / 2), x1 = Math.max(m.pos[0] + (b[0] + b[2]) * k, m.sign[0] + s.w * L.K / 2);
    const y0 = m.pos[1] + b[1] * k, y1 = m.sign[1] + s.h * L.K;
    return [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad].map((n) => +n.toFixed(1));
  }

  // (Jaime 2026-12-27, later: the separate Garage sign cluttered the map) the Garage room is now the "Go inside" door at
  // the end of the Speedway's own sheet, like every other building's room (town.js placeBody)
  window.TOWN_ART = { BUILDINGS, PLACES, ORDER, LAYOUTS, add, version, icon, draw, taps, spotlight, FONT, INK, museumOn, museumQ, museumTap, MUSEUM,
    speedwayOn, speedwayTap, SPEEDWAY };
})();
