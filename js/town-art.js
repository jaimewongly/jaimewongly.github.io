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
const S = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const S15 = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
const g = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;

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
  <path d="M16,-37 q-5,-3 -2,-7 q-1,-5 5,-5 q6,0 5,5 q4,3 0,7Z" fill="${CREAM}" ${S15}/>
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
  const carrot = (x) => `<g transform="translate(${x} -3)"><path d="M0,-2 q-2,-7 -5,-8 M0,-2 q2,-8 5,-9 M0,-2 v-10" fill="none" stroke="#5aa86a" stroke-width="2" stroke-linecap="round"/><path d="M-3.5,0 a3.5,3.5 0 0 1 7,0Z" fill="#f6a05c" ${S15}/></g>`;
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
  const version = (place, id) => (BUILDINGS[place] || []).find((e) => e.id === id) || (BUILDINGS[place] || [])[0];

  // option tile picture for one version
  function icon(place, id, px, maxH) {
    const e = version(place, id); if (!e) return "";
    const b = e.box; let w = px, h = px * b[3] / b[2];
    if (maxH && h > maxH) { h = maxH; w = maxH * b[2] / b[3]; }
    return `<svg viewBox="${b.join(" ")}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" aria-hidden="true" focusable="false" style="display:block;overflow:visible">${(e.icon || e.draw)({})}</svg>`;
  }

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
  const dock = (dx, dy) => `<g><path d="M${dx - 12},${dy} V566 H${dx + 12} V${dy}Z" fill="${WOOD}" ${S}/><path d="M${dx - 12},520 h24 M${dx - 12},532 h24 M${dx - 12},544 h24 M${dx - 12},556 h24" stroke="${INK}" stroke-width="1.3"/>
    <path d="M${dx - 14},566 v8 M${dx + 14},566 v8 M${dx - 14},540 v8 M${dx + 14},540 v8" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>`;
  const waves = (list) => `<path d="${list.map((w) => `M${w[0]},${w[1]} q6,-5 12,0 q6,5 12,0`).join(" ")}" fill="none" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>`;
  const square = (x, y, k) => `<ellipse cx="${x}" cy="${y - 2 * k}" rx="${50 * k}" ry="${19 * k}" fill="#f6e7c6" ${S}/>
    <path d="M${x - 30},${y - 4} h8 m7,10 h8 m17,1 h8 m7,-11 h8 M${x - 23},${y - 12} h7 m33,-1 h7" stroke="#dcc79c" stroke-width="2" stroke-linecap="round" fill="none"/>`;

  const PHONE_ROADS = ["M195,156 V300", "M60,112 Q64,186 195,200", "M330,114 Q326,186 195,200", "M64,262 Q64,300 110,300 H280 Q326,300 326,262",
    "M195,300 V430", "M195,434 V512", "M195,462 Q120,466 74,424", "M195,462 Q280,466 330,426"];
  const LAYOUTS = {
    // the phone town (round 5): a 390 x 652 picture, width of the phone. `spread` (tablets) adds scenery either side.
    phone: {
      viewBox: "0 0 390 652", K: 1,
      pos: { observatory: [58, 108, .9], castle: [195, 120, .88], windmill: [332, 110, .92], booknook: [62, 258, .95], bakery: [328, 258, .95],
        clock: [195, 302, .95], cottage: [74, 416, .95], fair: [195, 428, .92], station: [334, 420, .9], harbour: [36, 570, .95] },
      sign: { observatory: [60, 126], castle: [190, 145], windmill: [314, 128], booknook: [64, 264], bakery: [326, 264], clock: [195, 316],
        cottage: [86, 427], fair: [208, 438], station: [334, 428], harbour: [208, 580] },
      taps: { observatory: [4, 38, 112, 122], castle: [130, 4, 126, 176], windmill: [250, 22, 136, 140], booknook: [12, 176, 104, 122], bakery: [276, 176, 104, 122],
        clock: [146, 192, 98, 158], cottage: [28, 322, 118, 140], fair: [150, 348, 116, 124], station: [286, 346, 96, 116], harbour: [10, 498, 256, 132] },
      friends: { clock: [154, 308], island: [344, 582], windmill: [286, 124], cottage: [27, 424] },
      back(o) {
        const sp = !!o.spread, X0 = sp ? -400 : -4, X1 = sp ? 790 : 394;
        const hills = `M${X0},118 ${sp ? "Q-300,66 -200,104 Q-150,84 -90,104 Q-50,84 -4,118" : ""} Q60,62 128,112 Q195,58 262,112 Q330,64 394,118 ${sp ? "Q450,78 520,110 Q640,60 790,112" : ""} V150 H${X0}Z`;
        const extras = sp ? `${g(-110, 62, .9, balloonRide())}${cloud(-40, 30, .7)}${cloud(470, 26, .8)}${cloud(-160, 96, .5)}
          ${pine(-150, 190)}${pine(-128, 200, .8)}${tree(-60, 240)}${tree(-100, 330, 1.1)}${pine(-40, 400)}${tree(-150, 420)}${tree(-30, 150, .8, "#a5d99a")}
          ${pine(450, 180)}${tree(480, 250, 1.1)}${pine(430, 330)}${tree(520, 380)}${tree(440, 440, .9)}${pine(560, 200, .9)}${tree(420, 160, .8, "#a5d99a")}
          ${pine(-250, 300)}${tree(-300, 220)}${tree(620, 300)}${pine(660, 420)}${tree(-260, 440, .9)}
          ${g(-110, 606, .9, boat(YEL))}${g(480, 600, .8, boat())}${waves([[-160, 570], [-60, 630], [420, 560], [530, 630]])}` : "";
        const track = sp ? `M${X0},497 Q-100,499 -6,493 Q195,481 396,493 Q700,503 ${X1},497` : "M-6,493 Q195,481 396,493";
        return `<rect x="${X0}" width="${X1 - X0}" height="140" fill="#dff0fb"/>
  <g>${cloud(292, 34, .8)}${cloud(22, 26, .6)}${cloud(248, 12, .5)}</g>${g(112, 28, .7, blimp())}
  <path d="${hills}" fill="#b4dfa0" ${S}/><rect x="${X0}" y="130" width="${X1 - X0}" height="390" fill="${GRASS}"/>${scallop(X0, X1, 132)}
  <path d="M${X0},530 H${X1} V654 H${X0}Z" fill="${SEA}"/>
  <path d="M${X0},506 L-4,506 Q100,500 195,506 T394,506 L${X1},506 V525 L394,524 Q300,530 195,524 T-4,526 L${X0},525Z" fill="#f6e3b4" ${S}/>
  ${waves([[30, 618], [210, 630], [330, 612]])}<path d="M96,548 q5,-4 10,0 q5,4 10,0 M262,552 q5,-4 10,0 q5,4 10,0" fill="none" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>
  ${patch(44, 338, 1.1)}${patch(322, 338, 1.2)}${patch(258, 414, .8)}${sp ? patch(-150, 300, 1.2) + patch(500, 322, 1.2) + patch(-60, 440, 1) : ""}
  ${PHONE_ROADS.map((d) => road(d)).join("")}${PHONE_ROADS.map((d) => roadTop(d)).join("")}
  <ellipse cx="195" cy="300" rx="50" ry="19" fill="#f6e7c6" ${S}/>
  <path d="M165,298 h8 M180,308 h8 M205,309 h8 M220,298 h8 M172,290 h7 M212,289 h7" stroke="#dcc79c" stroke-width="2" stroke-linecap="round"/>
  ${rails(track)}
  <g>${extras}${tree(14, 196, 1)}${tree(376, 200, .95)}${pine(134, 236, .9)}${pine(256, 240, .85)}${tree(124, 362, .9)}${tree(268, 372, .9)}${pine(374, 368, .9)}</g>`;
      },
      front: (B) => `${g(132, 488, .68, train())}${dock(195, 508)}${B("harbour")}${g(108, 626, .95, boat())}${g(326, 578, 1, island2())}`,
    },
  };

  // Desktop, round 6 option B (Jaime's pick, 2026-12-23): a landscape of its own in a 1100 x 622 picture, everything
  // at K = 1.18 its phone size, staggered along a main street and a lower street, the harbour in a bay on the right.
  // The landscape runs far past the picture (x -700..1800, sky to -400, sea to 1300) so any window shape shows more sky
  // and sea, never bars. Signs and friends are given as offsets from their building (x K), as the spec's table does.
  (function () {
    const K = 1.18, X0 = -700, X1 = 1800;
    const pos = { observatory: [150, 110, .9], castle: [470, 138, .88], windmill: [800, 110, .92], booknook: [300, 266, .95], clock: [600, 300, .95],
      bakery: [906, 262, .95], cottage: [124, 420, .95], fair: [420, 430, .92], station: [724, 424, .9], harbour: [1016, 560, .95] };
    const OFF = { observatory: [2, 18], castle: [-5, 25], windmill: [-18, 18], booknook: [2, 6], bakery: [-2, 6], clock: [0, 14], cottage: [12, 11], fair: [13, 10], station: [0, 8] };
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
      [480, 372, .9], [760, 262, .85, 1], [820, 372, .9, 1], [1010, 330, 1], [280, 414, .85], [570, 420, .8, 1], [860, 430, .8],
      [-60, 180, 1], [-140, 260, .9, 1], [-40, 380, 1.1], [-200, 400, .9], [-120, 470, .9, 1], [1160, 200, 1, 1], [1220, 280, 1], [1140, 320, .9, 1], [1300, 220, .9]];
    LAYOUTS.wide = {
      viewBox: "0 0 1100 622", aspect: "xMidYMid meet", K, pos, sign, taps: {},
      friends: { clock: at("clock", -41, 6), island: [island[0] + 18 * K, island[1] + 4 * K], windmill: at("windmill", -46, 14), cottage: at("cottage", -47, 8) },
      back: () => `<rect x="${X0}" y="-400" width="${X1 - X0}" height="540" fill="#dff0fb"/>
  ${g(1010, 66, .9, balloonRide())}${cloud(300, 34, .8)}${cloud(640, 22, .6)}${cloud(930, 30, .7)}${cloud(60, 40, .6)}${cloud(-200, 20, .7)}${cloud(1250, 40, .6)}${g(310, 62, .7, blimp())}
  <path d="${hill}" fill="#b4dfa0" ${S}/><rect x="${X0}" y="130" width="${X1 - X0}" height="480" fill="${GRASS}"/>${scallop(X0, X1, 132)}
  <path d="${coast}" fill="none" stroke="${INK}" stroke-width="24"/><path d="${coast}" fill="none" stroke="#f6e3b4" stroke-width="20"/>
  <path d="${coast} V1300 H${X0}Z" fill="${SEA}" transform="translate(0 10)"/><path d="${coast}" fill="none" stroke="${INK}" stroke-width="2" transform="translate(0 10)"/>
  ${waves([[80, 590], [380, 560], [520, 604], [680, 570], [1050, 470], [960, 610], [1060, 600], [-200, 600], [1200, 520], [-80, 660], [700, 680], [300, 700]])}
  ${[[150, 250, 1.2], [420, 330, 1], [760, 350, 1.1], [1020, 290, 1], [270, 380, .8], [620, 400, .8], [-120, 330, 1.1], [1200, 360, 1]].map((p) => patch(...p)).join("")}
  ${roads.map((d) => road(d)).join("")}${roads.map((d) => roadTop(d)).join("")}
  ${square(pos.clock[0], pos.clock[1], K)}
  ${rails(track)}
  ${trees.map((t) => t[3] ? pine(t[0], t[1], t[2] * K) : tree(t[0], t[1], t[2] * K)).join("")}`,
      front: (B) => `${g(330, 487, .68 * K, train())}${dock(880, 500)}${B("harbour")}${g(798, 608, .95 * K, boat())}${g(island[0], island[1], K, island2())}${g(560, 600, .8, boat(YEL))}`,
    };
  })();

  // ---------- signs ----------
  const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif';
  let mctx = null;
  const textW = (t, f) => { try { mctx = mctx || document.createElement("canvas").getContext("2d"); mctx.font = f + " " + FONT; return mctx.measureText(t).width; } catch (e) { return t.length * 6.5; } };
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  function signSize(id, count) {
    const p = PLACES[id], nw = textW(p.name, "900 11.5px"), sw = textW(p.sub, "800 10.5px");
    return { nw, w: Math.max(nw + (count != null ? 20 : id === "clock" ? 14 : 0), sw) + 16, h: 32 };
  }
  // one sign, its top-centre at 0,0
  function sign(id, count, on) {
    const p = PLACES[id], fs = 11.5, ss = 10.5, clock = id === "clock", { nw, w, h } = signSize(id, count);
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
  // o.pick: { place: version id }. o.counts: { place: n }. o.friends: up to 5, in the order clock, island, castle,
  //   windmill, cottage; each { id, img, ar, k } (a picture) or { id, svg, ar, k } (a dressed closet drawing); null = nobody.
  // o.on: the place whose sign is pink. o.hide: a place left out (drawn again on top by spotlight()). o.spread: tablets.
  function draw(layout, o = {}) {
    const L = layoutOf(layout), pick = o.pick || {}, counts = o.counts || {}, fr = o.friends || [], K = L.K;
    const feet = [L.friends.clock, L.friends.island, perchAt(L, pick.castle), L.friends.windmill, L.friends.cottage];
    const friend = (i) => {
      const f = fr[i]; if (!f) return "";
      const [x, y] = feet[i], hgt = 55 * K * (f.k || 1), w = hgt * (f.ar || .7);
      const box = `x="${(x - w / 2).toFixed(1)}" y="${(y - hgt).toFixed(1)}" width="${w.toFixed(1)}" height="${hgt.toFixed(1)}"`;
      const inner = f.svg ? f.svg.replace(/^\s*<svg/, `<svg ${box} preserveAspectRatio="xMidYMax meet"`) : `<image href="${esc(f.img)}" ${box} preserveAspectRatio="xMidYMax meet"/>`;
      return `<g class="friend" data-friend="${esc(f.id)}">${inner}</g>`;
    };
    const B = (id) => { if (o.hide === id) return ""; const b = placed(L, id, pick[id]); return g(b.x, b.y, b.k, b.v.draw({ perched: id === "castle" && !!fr[2] })); };
    const signs = ORDER.map((id) => o.hide === id ? "" : signAt(L, id, id === "clock" ? null : (counts[id] || 0), o.on === id)).join("");
    let vb = L.viewBox;
    return `<svg class="town-map" viewBox="${vb}" preserveAspectRatio="${L.aspect || "xMinYMin slice"}" font-family='${FONT}' role="img" aria-label="The arcade town">
  ${L.back(o)}
  ${B("observatory")}${friend(2)}${B("castle")}${B("windmill")}
  ${B("booknook")}${B("bakery")}${B("clock")}
  ${B("cottage")}${B("fair")}${B("station")}
  ${L.front(B)}
  ${[0, 1, 3, 4].map(friend).join("")}
  ${signs}
  </svg>`;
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

  window.TOWN_ART = { BUILDINGS, PLACES, ORDER, LAYOUTS, add, version, icon, draw, taps, spotlight, FONT, INK };
})();
