// eye rings: a cream oval behind every open eye, as Tumble has (Jaime, 2026-12-21)
// Tile Garden art: flat retro chibi, one warm-brown outline (#7a4e32), all drawn in code.
// Everything you see lives here, so the tile sets, tile looks and the mascot can be swapped
// without touching the game.
(function () {
  const O = "#7a4e32";

  // ---------- little drawing helpers (40 x 40 icon box, centre 20,20) ----------
  const S = (d, fill, sw = 2.2, x = "") => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
  const C = (cx, cy, r, fill, sw = 2.2) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${O}" stroke-width="${sw}"/>`;
  const E = (cx, cy, rx, ry, fill, sw = 2.2, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${O}" stroke-width="${sw}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ""}/>`;
  const L = (d, col = O, sw = 2) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const D = (cx, cy, r, fill) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`; // a detail: no outline
  // one silhouette for overlapping parts: every part in brown at double width, then every fill on top
  const U = (parts, fill, sw = 2.2) => `<g stroke="${O}" stroke-width="${sw * 2}" stroke-linejoin="round" fill="${O}">${parts.join("")}</g><g fill="${fill}">${parts.join("")}</g>`;
  const pc = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
  const pe = (cx, cy, rx, ry, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ""}/>`;
  const pp = d => `<path d="${d}"/>`;
  const face = (x1, x2, y, opt = {}) => // dot eyes, pink cheeks, a little smile
    D(x1, y, opt.eye || 1.7, O) + D(x2, y, opt.eye || 1.7, O) +
    (opt.cheeks === false ? "" : `<ellipse cx="${x1 - 2.6}" cy="${y + 3.4}" rx="2.4" ry="1.5" fill="#ffb0c0"/><ellipse cx="${x2 + 2.6}" cy="${y + 3.4}" rx="2.4" ry="1.5" fill="#ffb0c0"/>`) +
    (opt.mouth === false ? "" : L(`M${(x1 + x2) / 2 - 1.8},${y + 2.6} q1.8,1.8 3.6,0`, O, 1.4));
  const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join("");
  const LEAF = "#7cc46a", LEAF2 = "#9bd583", STEM = "#6fb35a";

  // ---------- Theme 1, Garden Party: 4 suits x 9 icons ----------
  const BLOOMS = [
    ["Tulip", () => L("M20,22 V36", STEM, 2.6) + S("M20,34 C14,33 11,28 12,24 C17,25 20,29 20,34 Z", LEAF2, 1.8) + S("M11,9 L15.5,13.5 L20,7 L24.5,13.5 L29,9 C30,18 27,23 20,23 C13,23 10,18 11,9 Z", "#ff8fa6")],
    ["Daisy", () => ring(8, a => `<g transform="rotate(${a} 20 20)">${E(20, 10.5, 4.4, 7.2, "#fffdf8", 1.8)}</g>`) + C(20, 20, 5, "#ffd45c", 1.8)],
    ["Rose", () => S("M10,33 C5,33 4,27 9,25 C11,28 11,31 10,33 Z M30,33 C35,33 36,27 31,25 C29,28 29,31 30,33 Z", LEAF2, 1.8) + C(20, 19, 12, "#ff9fb8") + L("M20,19 c3,0 4,3 1,5 c-4,2 -8,-2 -6,-6 c2,-5 10,-6 12,0 c1.6,4.5 -1,9 -5,10.5", "#d9577a", 1.8)],
    ["Sunflower", () => S(Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, r = i % 2 ? 10.5 : 16; return (i ? "L" : "M") + (20 + r * Math.cos(a)).toFixed(1) + "," + (20 + r * Math.sin(a)).toFixed(1); }).join(" ") + " Z", "#ffd45c", 1.9) + C(20, 20, 7.5, "#b5794a", 1.9) + D(17.5, 18.5, 1.1, "#7a4e32") + D(22, 18, 1.1, "#7a4e32") + D(19.5, 22.5, 1.1, "#7a4e32") + D(23, 22, 1.1, "#7a4e32")],
    ["Bluebell", () => L("M8,9 C18,3 30,6 31,16", STEM, 2.4) + S("M8,13 C8,6 18,6 18,13 L20,20 L16,18 L13,21 L10,18 L6,20 Z", "#8fb8f0") + S("M22,20 C22,13 32,13 32,20 L34,27 L30,25 L27,28 L24,25 L20,27 Z", "#8fb8f0")],
    ["Poppy", () => U([pc(13.5, 13.5, 8), pc(26.5, 13.5, 8), pc(13.5, 26.5, 8), pc(26.5, 26.5, 8)], "#ff7a5c") + L("M20,6 V34 M6,20 H34", "#e0574b", 1.3) + C(20, 20, 4.2, "#5a4636", 1.6) + D(20, 20, 1.3, "#fff3b0")],
    ["Lavender", () => L("M20,37 V9", STEM, 2.4) + [10, 15, 20, 25, 30].map((y, i) => E(i % 2 ? 23.4 : 16.6, y, 3.6, 4.6, "#b89be0", 1.7, i % 2 ? 25 : -25)).join("") + E(20, 6.5, 3, 3.8, "#b89be0", 1.7)],
    ["Blossom", () => ring(5, a => S("M20,20 C13.5,14 12.5,5.5 17.6,4.6 L20,8 L22.4,4.6 C27.5,5.5 26.5,14 20,20 Z", "#ffc4d6", 1.8, ` transform="rotate(${a} 20 20.5)"`)) + D(20, 20.5, 3, "#ff8fa6") + D(20, 20.5, 1.3, "#ffd45c")],
    ["Violet", () => U([pc(14.5, 13, 7.2), pc(25.5, 13, 7.2)], "#9b7fd6") + U([pc(11.5, 22.5, 6.8), pc(28.5, 22.5, 6.8), pc(20, 28, 7.2)], "#cdb8f4") + C(20, 20, 3.4, "#ffd45c", 1.6)],
  ];
  const FRUITS = [
    ["Strawberry", () => S("M20,36 C9,31 7,19 11.5,14.5 C15.5,11.5 24.5,11.5 28.5,14.5 C33,19 31,31 20,36 Z", "#ff6f7d") + S("M11,15 L15,8.5 L20,12.5 L25,8.5 L29,15 C24.5,17.5 15.5,17.5 11,15 Z", LEAF, 1.8) + [[15, 21], [22, 20], [18, 26], [25, 26], [20, 31], [14, 28]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1" ry="1.5" fill="#fff3b0"/>`).join("")],
    ["Cherries", () => L("M14,26 C16,16 20,10 27,6 M27,28 C26,19 26,13 27,6", STEM, 2) + S("M27,6 C30,2 36,4 36,8 C32,10 29,9 27,6 Z", LEAF2, 1.6) + C(13.5, 28, 6.2, "#ff5f6d") + C(27, 29, 6.2, "#ff5f6d") + D(11.5, 26, 1.3, "#ffd0d6") + D(25, 27, 1.3, "#ffd0d6")],
    ["Lemon", () => S("M4,21 C4,19 6,18 7,17 C11,8 29,8 33,17 C34,18 36,19 36,21 C36,23 34,24 33,25 C29,33 11,33 7,25 C6,24 4,23 4,21 Z", "#fff07a") + S("M22,9 C25,4 31,4 32,6 C29,9 25,10 22,9 Z", LEAF2, 1.6)],
    ["Pear", () => L("M20,9 C20,6 21,4 23,3", "#a8703f", 2.2) + S("M20,8 C24.5,8 24,13 25.5,16.5 C33,20.5 32.5,35 20,35 C7.5,35 7,20.5 14.5,16.5 C16,13 15.5,8 20,8 Z", "#c6e27a") + S("M23,6 C26,2 32,3 32,5 C29,8 26,8 23,6 Z", LEAF, 1.6)],
    ["Carrot", () => S("M15,11 C12,4 15,2 18,8 C17.5,2.5 22.5,2.5 22,8 C25,2 28,4 25,11 Z", LEAF, 1.8) + S("M20,37 L11.5,14 C14,10 26,10 28.5,14 Z", "#ff9a4d") + L("M15,19 L18,19 M22,24 L25,24 M16.5,28 L19,28", O, 1.4)],
    ["Mushroom", () => S("M15,23 C14,30 15,35 20,35 C25,35 26,30 25,23 Z", "#fff3e2") + S("M5,23 C5,9 35,9 35,23 C35,25 5,25 5,23 Z", "#ff6f7d") + D(13, 17, 2.4, "#fffdf8") + D(22, 13.5, 2.2, "#fffdf8") + D(28.5, 19, 1.8, "#fffdf8")],
    ["Apple", () => L("M20,12 C20,8 21,6 23,4", "#a8703f", 2.2) + S("M23,7 C26,3 32,4 32,6 C29,9 26,9 23,7 Z", LEAF, 1.6) + S("M20,12 C26,7 34,11 33,21 C32,31 26,35 20,32 C14,35 8,31 7,21 C6,11 14,7 20,12 Z", "#ff7a6b") + D(13, 17, 1.8, "#ffd0cc")],
    ["Blueberries", () => U([pc(13, 25, 7.2), pc(27, 25, 7.2), pc(20, 14, 7.2)], "#7d9be0") + L("M18.4,12.4 l1.6,1.6 l1.6,-1.6 M11.4,23.4 l1.6,1.6 l1.6,-1.6 M25.4,23.4 l1.6,1.6 l1.6,-1.6", "#4b5f9e", 1.4)],
    ["Peapod", () => S("M4,24 C11,13 28,11 36,15 C31,26 14,30 4,24 Z", LEAF2) + C(13, 22, 3.6, "#c6ec9a", 1.6) + C(20.5, 20, 3.6, "#c6ec9a", 1.6) + C(28, 18, 3.6, "#c6ec9a", 1.6) + L("M36,15 C37,11 35,9 33,9", STEM, 2)],
  ];
  const CRITTERS = [
    ["Ladybug", () => S("M12,13 C13,6.5 27,6.5 28,13 Z", "#5a4636") + C(20, 23, 12, "#ff5f6d") + L("M20,11.5 V35", O, 1.8) + D(14, 20, 2.4, "#5a4636") + D(26, 20, 2.4, "#5a4636") + D(15, 28, 2.1, "#5a4636") + D(25, 28, 2.1, "#5a4636") + D(17, 9.5, 1, "#fffdf8") + D(23, 9.5, 1, "#fffdf8")],
    ["Bee", () => E(13.5, 11, 5.4, 6.4, "#eef6ff", 1.8, -20) + E(25, 10.5, 5.4, 6.4, "#eef6ff", 1.8, 20) + E(20, 23, 12.5, 9.5, "#ffd45c") + L("M17,14 V32 M23.5,14 V32", "#5a4636", 3) + L("M32.5,23 L35.5,23", O, 2) + D(11.5, 21.5, 1.5, O) + `<ellipse cx="10.5" cy="25.5" rx="2" ry="1.3" fill="#ffb0c0"/>`],
    ["Snail", () => S("M4,33 C4,30 9,29 15,29 L27,29 C30,27 31,22 30,19 C31,16 35,16 35.5,20 C36,25 33,33 27,34 L8,34 C5,34 4,34 4,33 Z", "#ffe2b8") + L("M31,18 L29,11 M34,18 L35,11", O, 1.6) + D(29, 10.5, 1.5, O) + D(35, 10.5, 1.5, O) + C(17, 20.5, 9.5, "#f5b26b") + L("M17,20.5 c2,0 3,2 1,3.6 c-3,1.6 -6,-1.4 -4.6,-4.4 c1.6,-3.6 8,-3.6 9.4,0.4 c1.3,3.6 -1.2,7 -4.6,7.6", "#c27a3c", 1.6)],
    ["Butterfly", () => E(12, 14, 8, 9, "#ffb0d0", 2, -18) + E(28, 14, 8, 9, "#ffb0d0", 2, 18) + E(13, 28, 6, 6.4, "#cdb8f4", 2, 20) + E(27, 28, 6, 6.4, "#cdb8f4", 2, -20) + D(11, 13, 2.2, "#fffdf8") + D(29, 13, 2.2, "#fffdf8") + E(20, 21, 2.6, 11, "#7a4e32", 0) + L("M19,10.5 C17,6 15,5 13.5,5 M21,10.5 C23,6 25,5 26.5,5", O, 1.5)],
    ["Frog", () => U([pc(12, 14, 6.6), pc(28, 14, 6.6), pp("M5,25 C5,16 11,13.5 20,14 C29,13.5 35,16 35,25 C35,32 28,35.5 20,35.5 C12,35.5 5,32 5,25 Z")], "#8fd07a") + D(12, 14, 2.4, O) + D(28, 14, 2.4, O) + D(12.8, 13.2, 0.8, "#fff") + D(28.8, 13.2, 0.8, "#fff") + `<ellipse cx="11" cy="27" rx="2.8" ry="1.7" fill="#ffb0c0"/><ellipse cx="29" cy="27" rx="2.8" ry="1.7" fill="#ffb0c0"/>` + L("M15,26.5 Q20,31 25,26.5", O, 1.6)],
    ["Chick", () => L("M18,8 C17,5 19,3 21,5 M21,8 C21,4 24,3 25,5", O, 1.6) + U([pc(20, 22, 12.5)], "#ffe066") + S("M30,21 L36,23 L30,25.5 Z", "#ff9a4d", 1.6) + E(15, 27, 4.4, 3, "#ffd23f", 1.5, -20) + D(23, 18.5, 1.7, O) + `<ellipse cx="25.5" cy="23" rx="2.2" ry="1.4" fill="#ffb0c0"/>`],
    ["Bunny", () => U([pe(13.5, 10, 4.2, 9, -8), pe(26.5, 10, 4.2, 9, 8), pp("M6,26 C6,18 12,15.5 20,15.5 C28,15.5 34,18 34,26 C34,33 28,35.5 20,35.5 C12,35.5 6,33 6,26 Z")], "#fffdf8") + `<ellipse cx="13.6" cy="10.4" rx="1.8" ry="5.6" transform="rotate(-8 13.6 10.4)" fill="#ffb8c8"/><ellipse cx="26.4" cy="10.4" rx="1.8" ry="5.6" transform="rotate(8 26.4 10.4)" fill="#ffb8c8"/>` + face(15, 25, 24.5) + `<path d="M18.8,26 L21.2,26 L20,27.4 Z" fill="#ff7f9c"/>`],
    ["Caterpillar", () => U([pc(7.5, 26, 5.4), pc(14.5, 24, 5.6), pc(21.5, 25, 5.6), pc(29, 20, 7.4)], LEAF2) + L("M26,13.5 L24,8.5 M31.5,13 L33,8", O, 1.5) + D(24, 8, 1.5, O) + D(33, 7.5, 1.5, O) + D(27, 19.5, 1.4, O) + D(31.6, 19.5, 1.4, O) + `<ellipse cx="33.6" cy="22.6" rx="1.8" ry="1.2" fill="#ffb0c0"/>`],
    ["Bluebird", () => S("M30,25 C33,27 36,31 37,34 C33,33 29,31 27,29 Z", "#6f9fd6", 1.8) + U([pc(16, 14.5, 8.4), pp("M8,18 C6,30 14,36 22,35 C30,34 33,27 29,21 C26,17 18,14 8,18 Z")], "#8fb8f0") + S("M24.6,24 C26,30 20,32 16,29 C19,28.5 22,27 24.6,24 Z", "#6f9fd6", 1.6) + S("M7.4,14 L2.5,15.6 L7.4,17.4 Z", "#ffd45c", 1.5) + D(13, 12.5, 1.6, O) + `<ellipse cx="11.5" cy="16.6" rx="2" ry="1.3" fill="#ffb0c0"/>`],
  ];
  const GARDEN = [
    ["Watering can", () => L("M8,16 C8,7 22,7 22,16", O, 2.4) + S("M27,21 L36,13 L38,15 L31,25 Z", "#6fa6e6", 1.8) + S("M6,15 L28,15 L26,34 L8,34 Z", "#8fbdf0") + L("M9,20 H25", "#6fa6e6", 1.6) + D(37.5, 11, 1, "#8fbdf0") + D(35, 9.5, 1, "#8fbdf0")],
    ["Sun", () => `<g><path d="M16.67 10.57L18.78 2.64Q20 0.4 21.22 2.64L23.33 10.57ZM24.31 10.98L31.41 6.87Q33.86 6.14 33.13 8.59L29.02 15.69ZM29.43 16.67L37.36 18.78Q39.6 20 37.36 21.22L29.43 23.33ZM29.02 24.31L33.13 31.41Q33.86 33.86 31.41 33.13L24.31 29.02ZM23.33 29.43L21.22 37.36Q20 39.6 18.78 37.36L16.67 29.43ZM15.69 29.02L8.59 33.13Q6.14 33.86 6.87 31.41L10.98 24.31ZM10.57 23.33L2.64 21.22Q0.4 20 2.64 18.78L10.57 16.67ZM10.98 15.69L6.87 8.59Q6.14 6.14 8.59 6.87L15.69 10.98Z" fill="#ffa94d" stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></g><circle cx="20" cy="20" r="12" fill="#ffd45e" stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="13.4" cy="23" rx="2.3" ry="1.5" fill="#ffb0c0"/><ellipse cx="26.6" cy="23" rx="2.3" ry="1.5" fill="#ffb0c0"/><ellipse cx="16.3" cy="19.34" rx="1.38" ry="2.68" fill="${O}"/><ellipse cx="23.7" cy="19.34" rx="1.38" ry="2.68" fill="${O}"/><path d="M18 22.8Q20 25 22 22.8" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`],   // the house sun: Noon & Moon's shape and face
    ["Raincloud", () => U([pc(13, 18, 6.5), pc(21, 14, 8), pc(28.5, 19, 6), `<rect x="7" y="17" width="27" height="8.5" rx="4.2"/>`], "#eef3fb") +S("M13,29 C11,32 12,35 14,35 C16,35 17,32 13,29 Z", "#8fbdf0", 1.5) + S("M21,30 C19,33 20,36 22,36 C24,36 25,33 21,30 Z", "#8fbdf0", 1.5) + S("M28.5,29 C26.5,32 27.5,35 29.5,35 C31.5,35 32.5,32 28.5,29 Z", "#8fbdf0", 1.5)],
    ["Leaf", () => S("M6,34 C5,18 16,6 34,5 C35,22 24,34 6,34 Z", LEAF) + L("M6,34 C14,26 22,17 30,10 M15,25 L13,18 M20,20 L26,21", "#5a9a48", 1.6)],
    ["Acorn", () => S("M10,19 C10,28 14,35 20,35 C26,35 30,28 30,19 Z", "#e0a868") + S("M7,19 C7,11 33,11 33,19 C33,21 7,21 7,19 Z", "#a8703f") + L("M20,11.5 C20,8 21,6 23,5", "#a8703f", 2.4) + L("M12,15.5 L28,15.5", "#8a5a32", 1.3)],
    ["Seedling pot", () => L("M20,21 V12", STEM, 2.4) + S("M20,13 C14,13 10,9 10,5 C15,5 19,8 20,13 Z", LEAF, 1.8) + S("M20,11 C25,11 29,7 30,3.5 C25,3.5 21,6 20,11 Z", LEAF2, 1.8) + S("M11,25 L29,25 L27,36 L13,36 Z", "#e88f63") + S("M9,20.5 L31,20.5 L31,25.5 L9,25.5 Z", "#f2a679")],
    ["Rainbow", () => [["#ff8fa6", 14], ["#ffd45c", 10], ["#8fbdf0", 6]].map(([c, r]) => L(`M${20 - r},27 A${r},${r} 0 0 1 ${20 + r},27`, O, 6.4) + L(`M${20 - r},27 A${r},${r} 0 0 1 ${20 + r},27`, c, 2.6)).join("") + U([pc(7, 28, 4.2), pc(11.5, 29, 3.4)], "#fffdf8", 1.8) + U([pc(33, 28, 4.2), pc(28.5, 29, 3.4)], "#fffdf8", 1.8)],
    ["Trowel", () => S("M26.5,24.5 L35,33 C36.5,34.5 35,37 33,35.6 L24.5,27 Z", "#c99560") + L("M21,21 L26,26", "#a9b6c4", 3.2) + S("M4,4 C13,2 24,7 25,17 C25,20 23,22 20,22 C10,21 4,13 4,4 Z", "#d0dbe6") + L("M8,8 L20,18", "#b3c0ce", 1.6)],
    ["Birdhouse", () => S("M10,19 L30,19 L30,36 L10,36 Z", "#f5b26b") + S("M5,21 L20,7 L35,21 Z", "#e0574b") + C(20, 26.5, 3.4, "#5a4636", 1.6) + L("M20,32 V34", O, 2) + L("M20,7 V4", O, 2)],
  ];


  // ---------- Garden Party: Jaime's final 60 (picked 2026-12-20) ----------
  // Faces only on the sky friends and the animals and bugs; round fruit and veg share one shine.
  const SHINE = (x, y, rx, ry, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="#fff" opacity=".55"/>`;
  const CH = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="2.3" ry="1.5" fill="#ffb0c0"/>`;
  const CHEEK = CH;
  const EY = (x1, x2, y, r = 1.7) => D(x1, y, r, O) + D(x2, y, r, O);
  const eyes = EY;
  const SM = (x, y, w = 1.8) => L(`M${x - w},${y} q${w},${w} ${w * 2},0`, O, 1.4);
  const smile = SM;
  const byName = {};
  [BLOOMS, FRUITS, CRITTERS, GARDEN].forEach(l => l.forEach(([n, d]) => { byName[n] = d; }));
  const plus = (n, extra) => [n, () => byName[n]() + extra];
  const PICKED = [
    ["Picket fence", () => [5, 13, 21, 29].map(x => S(`M${x},34 V11 L${x + 3},7 L${x + 6},11 V34 Z`, "#fffaf0")).join("") + S("M3,15 H37 V19 H3 Z M3,26 H37 V30 H3 Z", "#fffaf0", 1.8) +
      `<g transform="translate(23,22) scale(.38)">${BLOOMS[0][1]()}</g>` + L("M3,36 C10,34 30,34 37,36", STEM, 2.4)],
    ["Seed packet", () => S("M8,5 H32 V36 H8 Z", "#ffe9b8") + S("M8,5 H32 V10 H8 Z", "#ff9a8a", 1.8) + L("M10,7.6 l2,-1 l2,1 l2,-1 l2,1 l2,-1 l2,1 l2,-1 l2,1 l2,-1 l2,1", "#fffaf0", 1) +
      `<g transform="translate(9,10) scale(.55)">${BLOOMS[3][1]()}</g>` + D(13, 32, 1.3, "#a8703f") + D(18, 33, 1.3, "#a8703f") + D(23, 32, 1.3, "#a8703f") + D(28, 33, 1.3, "#a8703f")],
    ["Berry basket", () => L("M8,22 C8,4 32,4 32,22", O, 2.4) + [[12.6, 18, "#ff5f6d"], [27.4, 18, "#ff5f6d"], [20, 15.6, "#7d9be0"], [16.4, 19.6, "#7d9be0"], [23.6, 19.6, "#ff5f6d"]].map(([x, y, c]) => C(x, y, 4, c, 1.6)).join("") +
      S("M5,21 H35 L31,35 H9 Z", "#e0a868") + L("M7.6,26 H32.4 M8.8,30.6 H31.2 M14,21 L15,35 M20,21 V35 M26,21 L25,35", "#b5794a", 1.3)],
    ["Raindrop", () => S("M20,4 C26,13 31,19 31,25 C31,31.6 26,36 20,36 C14,36 9,31.6 9,25 C9,19 14,13 20,4 Z", "#8fbdf0") + SHINE(15, 23, 2.2, 4, 15)],
    ["Porcini", () => S("M13,21 C10,29 11,36 20,36 C29,36 30,29 27,21 Z", "#fff0d8") + S("M4,22 C4,10 36,10 36,22 C36,24 4,24 4,22 Z", "#b5794a") + `<ellipse cx="13" cy="15.6" rx="4" ry="1.8" transform="rotate(-20 13 15.6)" fill="#d0a070"/>`],
    ["Cosmos", () => ring(8, a => S("M20,19 C15.6,13 16,4 18.4,3.4 L20,5.6 L21.6,3.4 C24,4 24.4,13 20,19 Z", "#ffae6e", 1.6, ` transform="rotate(${a} 20 20)"`)) + C(20, 20, 4.2, "#ffe066", 1.6)],
    ["Tomato", () => C(20, 22, 13, "#ff6347") + S("M20,13.6 L14,10 L17,15.6 L11,15.8 L17.6,17.6 L20,22 L22.4,17.6 L29,15.8 L23,15.6 L26,10 Z", LEAF, 1.5) + L("M20,13 V8.6", STEM, 2.4) + SHINE(13, 22, 2.4, 3.8, 20)],
    ["Radish", () => S("M14,13 C10,6 12,3 17,9 C17,3 23,3 23,9 C28,3 30,6 26,13 Z", LEAF, 1.7) + L("M20,32 C20,35 21,37 22.6,38", O, 1.6) + S("M20,33 C10,32 8,22 13,16 C16,13 24,13 27,16 C32,22 30,32 20,33 Z", "#ff6f91") + `<path d="M16,31 C19,32.6 23,32.6 25,30.6 C22,33 18,33 16,31 Z" fill="#fff"/>` + SHINE(15, 21, 2, 3.4, 15)],
    ["Pumpkin", () => L("M20,11 C20,7 21,5 23.6,4", "#8a5a32", 3) + S("M23,7 C27,4 32,6 31,8.6 C28,9 25,9 23,7 Z", LEAF, 1.5) +
      U([pe(12, 22, 8, 11), pe(28, 22, 8, 11), pe(20, 22, 8.6, 12)], "#ff9a3d") + L("M14.4,13 C12,19 12,26 14.4,32 M25.6,13 C28,19 28,26 25.6,32", O, 1.6) + SHINE(9.6, 19, 1.8, 3.6, 10)],
    ["Robin", () => S("M30,25 L37.5,21 L36,30 Z", "#9c6f4a", 1.8) + L("M17,32 V37 M23,32 V37", O, 1.8) + C(20, 21, 12, "#b98a62") +
      `<path d="M9.4,19 C8.8,28 15,33.4 22,32.8 C17.6,29.6 16.6,23.4 18.6,16.2 C14.4,13.6 10.2,15.4 9.4,19 Z" fill="#ff8a5c"/>` +
      S("M8.6,17.4 L3,19.6 L8.8,21.2 Z", "#ffd45c", 1.5) + D(13.6, 15.6, 1.7, O) + S("M24,19 C30,20 31,27 26,29 C24,25 23,22 24,19 Z", "#a07850", 1.5) + CH(12, 20.4)],
    ["Firefly", () => C(20, 28, 11, "#fff5b8", 0).replace(/stroke="[^"]*" stroke-width="0"/, "") + E(12.6, 14, 6, 4.2, "#eef6ff", 1.6, -30) + E(27.4, 14, 6, 4.2, "#eef6ff", 1.6, 30) +
      E(20, 21.6, 6, 7.5, "#7d6bb0") + C(20, 11, 5.8, "#d6ccf6") + C(20, 29.4, 5.4, "#ffe066") + L("M18,5.6 C16,2 13,2 12,3 M22,5.6 C24,2 27,2 28,3", O, 1.4) + EY(17.8, 22.2, 10.8, 1.3) + CH(16, 13.4) + CH(24, 13.4)],
    ["Flower pot", () => U([pc(13, 12, 5), pc(20, 9, 5.4), pc(27, 12, 5)], "#ff8fa6") + D(13, 12, 2, "#ffd45c") + D(20, 9, 2, "#ffd45c") + D(27, 12, 2, "#ffd45c") +
      S("M9,17 C12,19 16,19 20,17 C24,19 28,19 31,17 L30,21 H10 Z", LEAF, 1.6) + S("M11,25 L29,25 L27,36 L13,36 Z", "#7d9be0") + S("M9,20.5 L31,20.5 L31,25.5 L9,25.5 Z", "#9cb4ec") + D(20, 30.6, 2, "#fffaf0")],
    ["Wellies", () => [[6, "#ffd45c"], [20, "#ff8fa6"]].map(([x, c]) => S(`M${x + 2},6 H${x + 11} V25 C${x + 15},25 ${x + 16},28 ${x + 15.6},33 H${x + 1} V8 C${x + 1},7 ${x + 1.4},6 ${x + 2},6 Z`, c) + L(`M${x + 1},30 H${x + 15.6}`, O, 1.6) + D(x + 6.5, 12, 1.6, "#fff")).join("")],
    ["Wheelbarrow", () => L("M27,20 L37,13", O, 2.6) + L("M10,27 L8,34 M23,27 L25,33", O, 2.2) + C(26, 31, 4.6, "#b5794a") + D(26, 31, 1.4, O) +
      U([pc(10, 15, 3.6), pc(15.6, 12.6, 4), pc(21.6, 14, 3.4)], LEAF) + D(15, 11, 1.4, "#ff8fa6") + D(21, 13, 1.3, "#ffd45c") + S("M3,16 H31 L26,27 H8 Z", "#8fd07a") + L("M5,20 H29", "#6fb35a", 1.4)],
    ["Rake", () => S("M18.6,4 H21.4 L22,26 H18 Z", "#c99560", 1.7) + S("M8,25 H32 V29 H8 Z", "#a9b6c4", 1.7) + L("M10,29 V36 M14.6,29 V36 M20,29 V36 M25.4,29 V36 M30,29 V36", O, 2.2)],
    ["Sun and cloud", () => `<g><path d="M11.93 8.15L13.25 3.24Q14 1.85 14.75 3.24L16.07 8.15ZM16.67 8.4L21.08 5.86Q22.59 5.41 22.14 6.92L19.6 11.33ZM19.85 11.93L24.76 13.25Q26.15 14 24.76 14.75L19.85 16.07ZM19.6 16.67L22.14 21.08Q22.59 22.59 21.08 22.14L16.67 19.6ZM16.07 19.85L14.75 24.76Q14 26.15 13.25 24.76L11.93 19.85ZM11.33 19.6L6.92 22.14Q5.41 22.59 5.86 21.08L8.4 16.67ZM8.15 16.07L3.24 14.75Q1.85 14 3.24 13.25L8.15 11.93ZM8.4 11.33L5.86 6.92Q5.41 5.41 6.92 5.86L11.33 8.4Z" fill="#ffa94d" stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></g><circle cx="14" cy="14" r="7.44" fill="#ffd45e" stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>` +
      // the cloud: one bumpy shape with a flat bottom (was three stacked circles), same face
      `<path d="M15.8,35 C12.4,35 10.7,32.5 11.5,30 C12.2,27.7 14.5,26.5 16.7,27 C17.4,22.8 20.9,19.9 25.1,20.3 C28.8,20.6 31.7,23.1 32.3,26.5 C35.5,26.1 38,28.3 38,31.2 C38,33.5 36.2,35 33.8,35 Z" fill="#fffdf8" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="21.6" cy="28.6" r="1.6" fill="#7a4e32"/><circle cx="28.6" cy="28.6" r="1.6" fill="#7a4e32"/><ellipse cx="18.8" cy="31.2" rx="2.2" ry="1.4" fill="#ffb0c0"/><ellipse cx="31.4" cy="31.2" rx="2.2" ry="1.4" fill="#ffb0c0"/><path d="M23.4,30.2 q1.7,1.7 3.4,0" fill="none" stroke="#7a4e32" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`],
    ["Moon", () => `<path d="M26.68 4.37A17 17 0 1 0 34.36 29.1A13 13 0 0 1 26.68 4.37Z" fill="#ffd45e" stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="6.6" cy="24.4" rx="2.1" ry="1.4" fill="#ffb0c0"/><ellipse cx="16.3" cy="24.4" rx="2.1" ry="1.4" fill="#ffb0c0"/><path d="M6.9 20.6Q8.5 22.6 10.1 20.6M12.8 20.6Q14.4 22.6 16 20.6M10.6 24.2Q11.45 25.2 12.3 24.2" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="30" cy="10" r="1.4" fill="#ffd45e"/><circle cx="34" cy="18" r="1" fill="#ffd45e"/>`],   // the house crescent, in yellow
    ["Star", () => S("M20,4 L24.6,13.6 L35,14.8 L27.4,22 L29.4,32.4 L20,27.4 L10.6,32.4 L12.6,22 L5,14.8 L15.4,13.6 Z", "#ffd45c") + face(16.8, 23.2, 18.8)],
    ["Iris", () => L("M20,26 V37", STEM, 2.4) + S("M20,4 C24,7 24,14 20,18 C16,14 16,7 20,4 Z", "#9b7fd6", 1.6) +
      S("M19,18 C14,13 8,13 5,16 C6,22 12,24 19,21 Z M21,18 C26,13 32,13 35,16 C34,22 28,24 21,21 Z", "#b89be0", 1.6) +
      S("M18,20 C14,24 13,29 16,31 C19,30 20,25 20,21 Z M22,20 C26,24 27,29 24,31 C21,30 20,25 20,21 Z", "#7d5fb0", 1.5) + L("M11,17.6 L15,19 M29,17.6 L25,19", "#ffd45c", 2)],
    ["Water lily", () => S("M3,30 C3,22 14,19 22,20 L20,27 L27,22 C33,23 37,26 37,30 C37,35 3,35 3,30 Z", LEAF) +
      S("M14,27 C8,24 6,18 7,14 C11,15 15,19 17,25 Z", "#ffc4d6", 1.6) + S("M26,27 C32,24 34,18 33,14 C29,15 25,19 23,25 Z", "#ffc4d6", 1.6) +
      S("M14,26 C13,17 17,10 20,7 C23,10 27,17 26,26 C22,28 18,28 14,26 Z", "#ff9fb8", 1.7) + D(20, 22, 2.4, "#ffd45c")],
    ["Four-leaf clover", () => L("M20,21 C21,28 24,33 29,37", STEM, 2.4) + ring(4, a => S("M20,20 C14,16 10.6,11 13.4,7.6 C15.6,5.4 19,6.4 20,9.6 C21,6.4 24.4,5.4 26.6,7.6 C29.4,11 26,16 20,20 Z", LEAF, 1.6, ` transform="rotate(${a} 20 20)"`)) +
      ring(4, a => L("M20,19 V12", "#5a9a48", 1.2).replace("/>", ` transform="rotate(${a} 20 20)"/>`))],
    ["Forget-me-not", () => [[13, 14, 1], [27, 16, 0.92], [19, 28, 1]].map(([x, y, s]) => `<g transform="translate(${x},${y}) scale(${s})">` + ring(5, a => `<circle cx="0" cy="-5.4" r="4.4" fill="#8fbdf0" stroke="${O}" stroke-width="1.6" transform="rotate(${a})"/>`) + `<circle r="3" fill="#fff4b0" stroke="${O}" stroke-width="1.4"/><circle r="1.1" fill="#ffb347"/></g>`).join("")],
    ["Dandelion clock", () => L("M20,20 V37", STEM, 2.4) + C(20, 14, 11.6, "#fffdf8", 1.4).replace('stroke-width="1.4"', 'stroke-width="1.4" stroke-dasharray="1.5 2.2"') +
      ring(14, a => `<g transform="rotate(${a} 20 14)"><path d="M20,14 V4.6" stroke="#c9c3cf" stroke-width="1"/><circle cx="20" cy="4" r="1.3" fill="#fff" stroke="${O}" stroke-width="0.9"/></g>`) + C(20, 14, 2.6, "#c9b38a", 1.4) +
      `<g transform="translate(33,8) rotate(30)"><path d="M0,0 V5" stroke="#c9c3cf" stroke-width="1"/><circle cx="0" cy="-0.6" r="1.2" fill="#fff" stroke="${O}" stroke-width="0.9"/></g>`],
    ["Corn", () => S("M20,5 C27,7 29,18 26,30 C24,34 16,34 14,30 C11,18 13,7 20,5 Z", "#ffe066") +
      [9, 13, 17, 21, 25, 29].map(y => L(`M${14.4},${y} H${25.6}`, "#e8b830", 1.2)).join("") + L("M17.4,6.4 V32 M22.6,6.4 V32", "#e8b830", 1.2) +
      S("M14,30 C8,24 7,16 10,10 C14,16 16,23 20,34 Z", LEAF, 1.7) + S("M26,30 C32,24 33,16 30,10 C26,16 24,23 20,34 Z", LEAF2, 1.7)],
    ["Mole", () => U([pe(20, 21, 10.5, 11.5)], "#7d6f73") + S("M3,37 C5,27 35,27 37,37 Z", "#b5794a") + D(10, 33, 1.2, "#8a5a32") + D(29, 32, 1.2, "#8a5a32") + D(21, 35, 1.1, "#8a5a32") +
      E(12.4, 28.6, 3.6, 2.6, "#ffb8c8", 1.6, -20) + E(27.6, 28.6, 3.6, 2.6, "#ffb8c8", 1.6, 20) + E(20, 24, 4.2, 3.2, "#ff9fb3", 1.8) +
      L("M15,17.6 q1.2,-1.2 2.4,0 M22.6,17.6 q1.2,-1.2 2.4,0", O, 1.6) + CHEEK(13.4, 21.6) + CHEEK(26.6, 21.6)],
    ["Squirrel", () => S("M21,34 C33,35 39,25 35,14 C32,5 22,4 21,11 C20,16 26,17 27,21 C28,26 25,29 21,29 Z", "#b98058") + L("M26,10 C30,10 33,13 33,17", "#c2763c", 1.6) +
      U([pe(15, 27, 8.5, 8), pc(14, 15, 7.4), pp("M8.5,11 L8,4.5 L13,8.5 Z"), pp("M19.5,11 L20,4.5 L15,8.5 Z")], "#c99468") +
      `<ellipse cx="15" cy="28" rx="4.8" ry="5" fill="#fbe2c4"/>` + eyes(11.5, 16.5, 14.6) + CHEEK(9.4, 18) + CHEEK(18.6, 18) + D(14, 17.4, 1.2, "#7a4e32") +
      S("M12,24 C12,29 18,29 18,24 Z", "#c99560", 1.6) + S("M11.4,24 C11.4,21 18.6,21 18.6,24 Z", "#8a5a32", 1.6)],
    ["Fox", () => U([pp("M6,6 L14,13.5 L26,13.5 L34,6 L33.5,20 C31.5,29 25.5,34.5 20,34.5 C14.5,34.5 8.5,29 6.5,20 Z")], "#f39a4f") +
      `<path d="M9,10.5 L12.6,13.6 L9.8,15.4 Z M31,10.5 L27.4,13.6 L30.2,15.4 Z" fill="#ffd2b0"/>` +
      `<path d="M8.6,23 C12.6,24.4 16.6,26.4 20,31 C23.4,26.4 27.4,24.4 31.4,23 C29.4,30.6 24.6,34.5 20,34.5 C15.4,34.5 10.6,30.6 8.6,23 Z" fill="#fffaf0"/>` +
      eyes(14.6, 25.4, 20.6) + D(20, 30.4, 2, "#5a4636") + CHEEK(11.6, 24.4) + CHEEK(28.4, 24.4)],
    ["Dandelion", () => L("M20,22 V37", STEM, 2.6) + S("M20,35.4 L13.6,33.4 L15.6,31.4 L10.6,29.6 L13.4,28 L9.4,25.4 C14.6,25.6 19,29 20,35.4 Z", LEAF2, 1.8) +
      U([pc(20, 13.5, 8.4), ...Array.from({ length: 12 }, (_, i) => pc(20 + 8.8 * Math.cos(i * Math.PI / 6), 13.5 + 8.8 * Math.sin(i * Math.PI / 6), 3.4))], "#ffd23f") +
      ring(12, a => `<path d="M20,13.5 V5.4" stroke="#eaa520" stroke-width="1.3" stroke-linecap="round" transform="rotate(${a + 15} 20 13.5)"/>`) + D(20, 13.5, 2.4, "#ffe066")],
    // Turtle "Classic, dark lines" (Jaime's pick, 2026-12-20): round dome, centre plate, every plate line in the house outline;
    // head out front on a short neck, a little smile, no blush. Drawn at 92.5% so his nose (outline and all) clears the tile edge.
    ["Turtle", () => `<g transform="translate(0.76,2.48) scale(.925)">` + E(11, 31, 3.6, 3, "#c6e27a") + E(24, 31, 3.6, 3, "#c6e27a") + S("M4.4,27 L1.6,28.6 L4.6,29.8 Z", "#c6e27a", 1.6) +
      U([pp("M27,24 C28,21 30,19 32,19"), pe(33.4, 20.6, 5.4, 4.8)], "#c6e27a") + D(35, 19.4, 1.7, O) + D(35.5, 18.8, 0.55, "#fff") + L("M35.4,23 q1.4,0.8 2.6,-0.4", O, 1.3) +
      `<clipPath id="tg-shell"><path d="M3.5,28 C3.5,12 30,12 30,28 Z"/></clipPath>` + S("M3.5,28 C3.5,12 30,12 30,28 Z", "#8fd07a") +
      `<g clip-path="url(#tg-shell)">` + S("M12.6,28 L13.6,19.6 H19.9 L20.9,28 Z", "#b2e09a", 1.6) + L("M13.6,19.6 L11.4,14 M19.9,19.6 L22.1,14 M12.6,23.8 H4 M20.9,23.8 H30", O, 1.6) + `</g>` +
      S("M2.4,27.4 H31.2 V30.2 H2.4 Z", "#c6e27a", 1.8) + `</g>`],
  ];
  PICKED.forEach(([n, d]) => { byName[n] = d; });
  const KEPT_FIX = {
    Rose: () => S("M10,33 C5,33 4,27 9,25 C11,28 11,31 10,33 Z M30,33 C35,33 36,27 31,25 C29,28 29,31 30,33 Z", LEAF2, 1.8) + C(20, 19, 12, "#ff7088") + L("M20,19 c3,0 4,3 1,5 c-4,2 -8,-2 -6,-6 c2,-5 10,-6 12,0 c1.6,4.5 -1,9 -5,10.5", "#c43c5c", 1.8),
    Cherries: () => byName.Cherries().replace('<circle cx="11.5" cy="26" r="1.3" fill="#ffd0d6"/><circle cx="25" cy="27" r="1.3" fill="#ffd0d6"/>', "") + SHINE(11.4, 25.8, 1.4, 2.2, 30) + SHINE(24.9, 26.8, 1.4, 2.2, 30),
    Apple: () => byName.Apple().replace('<circle cx="13" cy="17" r="1.8" fill="#ffd0cc"/>', "") + SHINE(12.6, 18, 2, 3.4, 20),
    Lemon: () => byName.Lemon() + SHINE(13, 17, 1.8, 3.4, 60),
    Pear: () => byName.Pear() + SHINE(14, 24, 1.8, 3.6, 10),
    Strawberry: () => byName.Strawberry() + SHINE(12.6, 21, 1.4, 3, 15),
    Blueberries: () => byName.Blueberries() + SHINE(10.4, 22.4, 1.2, 2, 30) + SHINE(24.4, 22.4, 1.2, 2, 30) + SHINE(17.4, 11.4, 1.2, 2, 30),
    Ladybug: () => L("M17.6,8 C16,4 14,3 12.4,3.4 M22.4,8 C24,4 26,3 27.6,3.4", O, 1.6) + C(20, 24.6, 11.6, "#ff5f6d") + L("M20,14 V36", O, 1.8) +
      D(14, 22, 2.4, "#5a4636") + D(26, 22, 2.4, "#5a4636") + D(15, 30, 2.1, "#5a4636") + D(25, 30, 2.1, "#5a4636") +
      C(20, 12.4, 6.6, "#5a4636") + D(17.4, 12, 1.5, "#fffdf8") + D(22.6, 12, 1.5, "#fffdf8") + CH(15.4, 15) + CH(24.6, 15) + L("M18.6,14.6 q1.4,1.4 2.8,0", "#fffdf8", 1.3),
    Snail: () => byName.Snail() + SM(32.4, 22.4, 1.2) + CH(34.4, 24.6),
    Butterfly: () => E(12, 14, 8, 9, "#ffb0d0", 2, -18) + E(28, 14, 8, 9, "#ffb0d0", 2, 18) + E(13, 28, 6, 6.4, "#cdb8f4", 2, 20) + E(27, 28, 6, 6.4, "#cdb8f4", 2, -20) +
      D(11, 13, 2.2, "#fffdf8") + D(29, 13, 2.2, "#fffdf8") + E(20, 24, 2.8, 9.4, "#b98a62", 1.8) + L("M18.6,9 C17,5 15,4 13.6,4 M21.4,9 C23,5 25,4 26.4,4", O, 1.5) +
      C(20, 12.4, 4.6, "#fbe2c4", 1.8) + D(18.3, 12.2, 1, O) + D(21.7, 12.2, 1, O),
  };
  // ---------- Mr. Picky's animal pass (2026-12-23, Jaime's picks) ----------
  // Bunny = Daisy, Squirrel = Hazel, the fox on the house head, the birds on the closet's hat songbird, a one-shape raincloud,
  // the Lagoons turtle swimming toward you, cast eyes on the frog, and face fixes for the bugs. Each drawing is plain markup
  // (40 x 40 box, 2.2 line). They replace the older drawings of the same name above, in the game and in the picker.
  const REDRAWN = {
    "Bunny": () => `<g stroke="#7a4e32" stroke-width="4.4" stroke-linejoin="round" fill="#7a4e32"><path d="M11,17 C9.6,11.6 9.8,6 11.2,3.9 C12.4,2.2 15.4,2.2 16.4,3.9 C17.8,6 18,11.6 17.2,16 Z"/><path d="M29,17 C30.4,11.6 30.2,6 28.8,3.9 C27.6,2.2 24.6,2.2 23.6,3.9 C22.2,6 22,11.6 22.8,16 Z"/><path d="M20,12.6 C29.2,12.6 34.4,17 34.4,24.6 C34.4,32.2 28.4,35.8 20,35.8 C11.6,35.8 5.6,32.2 5.6,24.6 C5.6,17 10.8,12.6 20,12.6 Z"/></g><g fill="#f8e5d8"><path d="M11,17 C9.6,11.6 9.8,6 11.2,3.9 C12.4,2.2 15.4,2.2 16.4,3.9 C17.8,6 18,11.6 17.2,16 Z"/><path d="M29,17 C30.4,11.6 30.2,6 28.8,3.9 C27.6,2.2 24.6,2.2 23.6,3.9 C22.2,6 22,11.6 22.8,16 Z"/><path d="M20,12.6 C29.2,12.6 34.4,17 34.4,24.6 C34.4,32.2 28.4,35.8 20,35.8 C11.6,35.8 5.6,32.2 5.6,24.6 C5.6,17 10.8,12.6 20,12.6 Z"/></g><path d="M12.7,13.8 C12.1,10.4 12.2,7 13,5.7 C13.5,4.9 14.5,4.9 14.9,5.7 C15.7,7 15.7,10.4 15.3,13.4 Z" fill="#ffc2d0"/><path d="M27.3,13.8 C27.9,10.4 27.8,7 27,5.7 C26.5,4.9 25.5,4.9 25.1,5.7 C24.3,7 24.3,10.4 24.7,13.4 Z" fill="#ffc2d0"/><ellipse cx="15.6" cy="19.9" rx="1.3" ry="0.72" fill="#fffaf2"/><ellipse cx="24.4" cy="19.9" rx="1.3" ry="0.72" fill="#fffaf2"/><ellipse cx="15.6" cy="24.9" rx="1.9" ry="2.85" fill="#fffaf2"/><ellipse cx="15.6" cy="24.9" rx="1.25" ry="2.1" fill="#7a4e32"/><circle cx="15.975" cy="23.955" r="0.45" fill="#fff"/><ellipse cx="24.4" cy="24.9" rx="1.9" ry="2.85" fill="#fffaf2"/><ellipse cx="24.4" cy="24.9" rx="1.25" ry="2.1" fill="#7a4e32"/><circle cx="24.775" cy="23.955" r="0.45" fill="#fff"/><ellipse cx="11.9" cy="28.9" rx="2.4" ry="1.5" fill="#ffb0c0"/><ellipse cx="28.1" cy="28.9" rx="2.4" ry="1.5" fill="#ffb0c0"/><path d="M19,26.9 L21,26.9 L20,28 Z" fill="#ff8fb0" stroke="#7a4e32" stroke-width="0.6" stroke-linejoin="round"/><path d="M18.2,29.3 Q19.1,30.3 20,29.3 Q20.9,30.3 21.8,29.3" fill="none" stroke="#7a4e32" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>`,
    "Squirrel": () => `<path d="M16,35.4 C8.6,36.4 2.6,31 2.6,22.6 C2.6,13.4 7.6,5.4 14,4.4 C18.6,3.8 20.6,7.6 18.6,10.4 C16.8,12.8 13.8,11.8 13.4,14.6 C12.8,20 14.6,28 18,34 Z" fill="#d98c52" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M8.4,29.6 C5.6,23 7,13.6 12.6,8.8" fill="none" stroke="#f2b47a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><g stroke="#7a4e32" stroke-width="4.4" stroke-linejoin="round" fill="#7a4e32"><path d="M14.7,22.5 C13,18.8 13.4,14.3 15.8,12.6 C17.1,15 18.1,17.4 18.5,19.8 Z"/><path d="M34.5,22.5 C36.2,18.8 35.8,14.3 33.4,12.6 C32.1,15 31.1,17.4 30.7,19.8 Z"/><path d="M24.6,16.7 C32.4,16.7 36.8,20.5 36.8,26.6 C36.8,32.7 31.7,35.8 24.6,35.8 C17.5,35.8 12.4,32.7 12.4,26.6 C12.4,20.5 16.8,16.7 24.6,16.7 Z"/></g><g fill="#f2ad6c"><path d="M14.7,22.5 C13,18.8 13.4,14.3 15.8,12.6 C17.1,15 18.1,17.4 18.5,19.8 Z"/><path d="M34.5,22.5 C36.2,18.8 35.8,14.3 33.4,12.6 C32.1,15 31.1,17.4 30.7,19.8 Z"/><path d="M24.6,16.7 C32.4,16.7 36.8,20.5 36.8,26.6 C36.8,32.7 31.7,35.8 24.6,35.8 C17.5,35.8 12.4,32.7 12.4,26.6 C12.4,20.5 16.8,16.7 24.6,16.7 Z"/></g><path d="M15.7,20.4 C15,18.1 15.2,16.2 15.9,15.2 C16.6,16.5 17.2,17.8 17.4,19.3 Z M33.5,20.4 C34.2,18.1 34,16.2 33.3,15.2 C32.6,16.5 32,17.8 31.8,19.3 Z" fill="#ffc9b4"/><ellipse cx="24.6" cy="30" rx="4.7" ry="3.3" fill="#fde6c8"/><ellipse cx="20.8" cy="21.9" rx="1.15" ry="0.65" fill="#fde6c8"/><ellipse cx="28.4" cy="21.9" rx="1.15" ry="0.65" fill="#fde6c8"/><ellipse cx="20.8" cy="26.2" rx="1.75" ry="2.6" fill="#fffaf2"/><ellipse cx="20.8" cy="26.2" rx="1.1" ry="1.85" fill="#7a4e32"/><circle cx="21.13" cy="25.3675" r="0.40" fill="#fff"/><ellipse cx="28.4" cy="26.2" rx="1.75" ry="2.6" fill="#fffaf2"/><ellipse cx="28.4" cy="26.2" rx="1.1" ry="1.85" fill="#7a4e32"/><circle cx="28.729999999999997" cy="25.3675" r="0.40" fill="#fff"/><ellipse cx="17.4" cy="29.9" rx="2.1" ry="1.3" fill="#ffb0c0"/><ellipse cx="31.8" cy="29.9" rx="2.1" ry="1.3" fill="#ffb0c0"/><path d="M23.4,28.3 Q24.6,27.6 25.8,28.3 Q25.3,29.3 24.6,29.5 Q23.9,29.3 23.4,28.3 Z" fill="#5a4636" stroke="#7a4e32" stroke-width="0.5" stroke-linejoin="round"/><path d="M23,30.7 Q23.8,31.6 24.6,30.7 Q25.4,31.6 26.2,30.7" fill="none" stroke="#7a4e32" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`,
    "Fox": () => `<g stroke="#7a4e32" stroke-width="4.4" stroke-linejoin="round" fill="#7a4e32"><path d="M6.6,21 C4.6,15 4.6,8.4 6,3.6 C11,5.4 15.6,9.6 17.6,15 Z"/><path d="M33.4,21 C35.4,15 35.4,8.4 34,3.6 C29,5.4 24.4,9.6 22.4,15 Z"/><path d="M20,13.2 C29.2,13.2 34.8,17.4 34.8,24.8 C34.8,32.2 28.6,35.8 20,35.8 C11.4,35.8 5.2,32.2 5.2,24.8 C5.2,17.4 10.8,13.2 20,13.2 Z"/></g><g fill="#f0834a"><path d="M6.6,21 C4.6,15 4.6,8.4 6,3.6 C11,5.4 15.6,9.6 17.6,15 Z"/><path d="M33.4,21 C35.4,15 35.4,8.4 34,3.6 C29,5.4 24.4,9.6 22.4,15 Z"/><path d="M20,13.2 C29.2,13.2 34.8,17.4 34.8,24.8 C34.8,32.2 28.6,35.8 20,35.8 C11.4,35.8 5.2,32.2 5.2,24.8 C5.2,17.4 10.8,13.2 20,13.2 Z"/></g><path d="M8,16.6 C7.2,13 7.2,9.8 7.8,7.4 C10.4,8.8 12.6,11 13.8,13.6 Z" fill="#fffaf0"/><path d="M32,16.6 C32.8,13 32.8,9.8 32.2,7.4 C29.6,8.8 27.4,11 26.2,13.6 Z" fill="#fffaf0"/><clipPath id="tg-fox"><path d="M20,13.2 C29.2,13.2 34.8,17.4 34.8,24.8 C34.8,32.2 28.6,35.8 20,35.8 C11.4,35.8 5.2,32.2 5.2,24.8 C5.2,17.4 10.8,13.2 20,13.2 Z"/></clipPath><path clip-path="url(#tg-fox)" d="M3,25.6 C8.6,25.4 12.4,30.4 16.4,30.6 C18,30.6 19.2,29.2 20,27.4 C20.8,29.2 22,30.6 23.6,30.6 C27.6,30.4 31.4,25.4 37,25.6 V38 H3 Z" fill="#fffaf0"/><ellipse cx="15.4" cy="19.3" rx="1.3" ry="0.72" fill="#fffaf0"/><ellipse cx="24.6" cy="19.3" rx="1.3" ry="0.72" fill="#fffaf0"/><ellipse cx="15.4" cy="24.2" rx="1.9" ry="2.85" fill="#fffaf2"/><ellipse cx="15.4" cy="24.2" rx="1.25" ry="2.1" fill="#7a4e32"/><circle cx="15.775" cy="23.255" r="0.45" fill="#fff"/><ellipse cx="24.6" cy="24.2" rx="1.9" ry="2.85" fill="#fffaf2"/><ellipse cx="24.6" cy="24.2" rx="1.25" ry="2.1" fill="#7a4e32"/><circle cx="24.975" cy="23.255" r="0.45" fill="#fff"/><ellipse cx="11.4" cy="30" rx="2.3" ry="1.4" fill="#ffb0c0"/><ellipse cx="28.6" cy="30" rx="2.3" ry="1.4" fill="#ffb0c0"/><path d="M18.5,29.6 Q20,28.8 21.5,29.6 Q20.9,31 20,31.3 Q19.1,31 18.5,29.6 Z" fill="#5a4636" stroke="#7a4e32" stroke-width="0.5" stroke-linejoin="round"/><path d="M18.3,32.6 Q19.15,33.5 20,32.6 Q20.85,33.5 21.7,32.6" fill="none" stroke="#7a4e32" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`,
    "Bluebird": () => `<g transform="translate(19.6 19.8) scale(.56)"><path d="M-4,16 L-5,25 M5,17 L5,25" fill="none" stroke="#e8984a" stroke-width="3.4" stroke-linecap="round"/><g stroke="#7a4e32" stroke-width="3.9" stroke-linejoin="round" stroke-linecap="round"><path d="M-15 2 L-30 -5 L-26 4 L-31 11 L-14 12Z" fill="#6f9fd6"/><path d="M-5 -17 q-5 -9 2 -11 q0 4 2 6 q1 -8 8 -7 q-3 4 -1 10" fill="#8fb8f0"/><ellipse rx="20" ry="19" fill="#8fb8f0"/><path d="M-13 1 C-9 -3 -1 -2 1 3 C-1 9 -8 11 -12 8 C-10.5 6 -10.5 3.5 -13 1Z" fill="#6f9fd6" stroke="none"/><path d="M17.5 -6.5 L29.5 -0.5 L17.5 5.5Z" fill="#ffad5c" stroke-width="2.9"/><path d="M19 -0.5 L27 -0.5" fill="none" stroke-width="1.9"/><ellipse cx="8.5" cy="-6" rx="3.1" ry="4.5" fill="#7a4e32" stroke="none"/><circle cx="9.7" cy="-8" r="1.2" fill="#fff" stroke="none"/><ellipse cx="5" cy="5" rx="4.4" ry="2.9" fill="#ffb0c0" stroke="none"/></g></g>`,
    "Robin": () => `<g transform="translate(19.6 19.8) scale(.56)"><path d="M-4,16 L-5,25 M5,17 L5,25" fill="none" stroke="#e8984a" stroke-width="3.4" stroke-linecap="round"/><g stroke="#7a4e32" stroke-width="3.9" stroke-linejoin="round" stroke-linecap="round"><path d="M-15 2 L-30 -5 L-26 4 L-31 11 L-14 12Z" fill="#9c6f4a"/><path d="M-5 -17 q-5 -9 2 -11 q0 4 2 6 q1 -8 8 -7 q-3 4 -1 10" fill="#b98a62"/><ellipse rx="20" ry="19" fill="#b98a62"/><clipPath id="tg-robin"><ellipse rx="20" ry="19"/></clipPath><g clip-path="url(#tg-robin)" stroke="none"><path d="M26,-9 C16,-7 10,1 9,9 C8,15 2,19 -9,20 L-4,27 L27,25 Z" fill="#ff8a5c"/></g><ellipse rx="20" ry="19" fill="none"/><path d="M-13 1 C-9 -3 -1 -2 1 3 C-1 9 -8 11 -12 8 C-10.5 6 -10.5 3.5 -13 1Z" fill="#9c6f4a" stroke="none"/><path d="M17.5 -6.5 L29.5 -0.5 L17.5 5.5Z" fill="#ffad5c" stroke-width="2.9"/><path d="M19 -0.5 L27 -0.5" fill="none" stroke-width="1.9"/><ellipse cx="8.5" cy="-6" rx="3.1" ry="4.5" fill="#7a4e32" stroke="none"/><circle cx="9.7" cy="-8" r="1.2" fill="#fff" stroke="none"/><ellipse cx="5" cy="5" rx="4.4" ry="2.9" fill="#ffb0c0" stroke="none"/></g></g>`,
    "Chick": () => `<g transform="translate(19.6 19.8) scale(.56)"><path d="M-4,16 L-5,25 M5,17 L5,25" fill="none" stroke="#e8984a" stroke-width="3.4" stroke-linecap="round"/><g stroke="#7a4e32" stroke-width="3.9" stroke-linejoin="round" stroke-linecap="round"><path d="M-15 2 L-30 -5 L-26 4 L-31 11 L-14 12Z" fill="#f2bb38"/><path d="M-5 -17 q-5 -9 2 -11 q0 4 2 6 q1 -8 8 -7 q-3 4 -1 10" fill="#ffe066"/><ellipse rx="20" ry="19" fill="#ffe066"/><path d="M-13 1 C-9 -3 -1 -2 1 3 C-1 9 -8 11 -12 8 C-10.5 6 -10.5 3.5 -13 1Z" fill="#f2bb38" stroke="none"/><path d="M17.5 -6.5 L29.5 -0.5 L17.5 5.5Z" fill="#ffad5c" stroke-width="2.9"/><path d="M19 -0.5 L27 -0.5" fill="none" stroke-width="1.9"/><ellipse cx="8.5" cy="-6" rx="3.1" ry="4.5" fill="#7a4e32" stroke="none"/><circle cx="9.7" cy="-8" r="1.2" fill="#fff" stroke="none"/><ellipse cx="5" cy="5" rx="4.4" ry="2.9" fill="#ffb0c0" stroke="none"/></g></g>`,
    "Raincloud": () => `<path d="M9.5,26.5 C5.5,26.5 3.5,23.6 4.4,20.6 C5.2,17.8 8,16.4 10.6,17 C11.4,12 15.6,8.6 20.6,9 C25,9.4 28.4,12.4 29.2,16.4 C33,16 36,18.6 36,22 C36,24.8 33.8,26.5 31,26.5 Z" fill="#eef3fb" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M13,29 C11,32 12,35 14,35 C16,35 17,32 13,29 Z" fill="#8fbdf0" stroke="#7a4e32" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M21,30 C19,33 20,36 22,36 C24,36 25,33 21,30 Z" fill="#8fbdf0" stroke="#7a4e32" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M28.5,29 C26.5,32 27.5,35 29.5,35 C31.5,35 32.5,32 28.5,29 Z" fill="#8fbdf0" stroke="#7a4e32" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`,
    "Frog": () => `<g stroke="#7a4e32" stroke-width="4.4" stroke-linejoin="round" fill="#7a4e32"><circle cx="12" cy="14" r="6.6"/><circle cx="28" cy="14" r="6.6"/><path d="M5,25 C5,16 11,13.5 20,14 C29,13.5 35,16 35,25 C35,32 28,35.5 20,35.5 C12,35.5 5,32 5,25 Z"/></g><g fill="#8fd07a"><circle cx="12" cy="14" r="6.6"/><circle cx="28" cy="14" r="6.6"/><path d="M5,25 C5,16 11,13.5 20,14 C29,13.5 35,16 35,25 C35,32 28,35.5 20,35.5 C12,35.5 5,32 5,25 Z"/></g><ellipse cx="12" cy="14.2" rx="2.35" ry="3.55" fill="#fffaf2"/><ellipse cx="12" cy="14.2" rx="1.7" ry="2.8" fill="#7a4e32"/><circle cx="12.51" cy="12.94" r="0.61" fill="#fff"/><ellipse cx="28" cy="14.2" rx="2.35" ry="3.55" fill="#fffaf2"/><ellipse cx="28" cy="14.2" rx="1.7" ry="2.8" fill="#7a4e32"/><circle cx="28.51" cy="12.94" r="0.61" fill="#fff"/><ellipse cx="11" cy="27" rx="2.8" ry="1.7" fill="#ffb0c0"/><ellipse cx="29" cy="27" rx="2.8" ry="1.7" fill="#ffb0c0"/><path d="M15,26.5 Q20,31 25,26.5" fill="none" stroke="#7a4e32" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    "Turtle": () => `<g stroke="#7a4e32" stroke-width="4" stroke-linejoin="round" fill="#7a4e32"><ellipse cx="10.6" cy="10.6" rx="4.2" ry="2.8" transform="rotate(-38 10.6 10.6)"/><ellipse cx="29.4" cy="10.6" rx="4.2" ry="2.8" transform="rotate(38 29.4 10.6)"/><ellipse cx="9" cy="25" rx="5.4" ry="3.1" transform="rotate(34 9 25)"/><ellipse cx="31" cy="25" rx="5.4" ry="3.1" transform="rotate(-34 31 25)"/><path d="M18.4,8 L20,3 L21.6,8 Z"/></g><g fill="#c6e27a"><ellipse cx="10.6" cy="10.6" rx="4.2" ry="2.8" transform="rotate(-38 10.6 10.6)"/><ellipse cx="29.4" cy="10.6" rx="4.2" ry="2.8" transform="rotate(38 29.4 10.6)"/><ellipse cx="9" cy="25" rx="5.4" ry="3.1" transform="rotate(34 9 25)"/><ellipse cx="31" cy="25" rx="5.4" ry="3.1" transform="rotate(-34 31 25)"/><path d="M18.4,8 L20,3 L21.6,8 Z"/></g><ellipse cx="20" cy="18.4" rx="10.6" ry="11.2" fill="#8fd07a" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M20,11.8 L24.8,14.8 L24.8,21.4 L20,24.4 L15.2,21.4 L15.2,14.8 Z" fill="#b2e09a" stroke="#7a4e32" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M20,11.8 V7.6 M24.8,14.8 L29,12.2 M24.8,21.4 L29,24.2 M15.2,21.4 L11,24.2 M15.2,14.8 L11,12.2" fill="none" stroke="#7a4e32" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="31" r="6" fill="#c6e27a" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="17.6" cy="30.4" r="1.15" fill="#7a4e32"/><circle cx="22.4" cy="30.4" r="1.15" fill="#7a4e32"/><ellipse cx="16" cy="32.9" rx="1.5" ry="0.95" fill="#ffb0c0"/><ellipse cx="24" cy="32.9" rx="1.5" ry="0.95" fill="#ffb0c0"/><path d="M18.9,32.5 q1.1,1.1 2.2,0" fill="none" stroke="#7a4e32" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`,
    "Caterpillar": () => `<g stroke="#7a4e32" stroke-width="4.4" stroke-linejoin="round" fill="#7a4e32"><circle cx="7.5" cy="26" r="5.4"/><circle cx="14.5" cy="24" r="5.6"/><circle cx="21.5" cy="25" r="5.6"/><circle cx="29" cy="20" r="7.4"/></g><g fill="#9bd583"><circle cx="7.5" cy="26" r="5.4"/><circle cx="14.5" cy="24" r="5.6"/><circle cx="21.5" cy="25" r="5.6"/><circle cx="29" cy="20" r="7.4"/></g><path d="M26,13.5 L24,8.5 M31.5,13 L33,8" fill="none" stroke="#7a4e32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="8" r="1.5" fill="#7a4e32"/><circle cx="33" cy="7.5" r="1.5" fill="#7a4e32"/><circle cx="27" cy="19.5" r="1.4" fill="#7a4e32"/><circle cx="31.6" cy="19.5" r="1.4" fill="#7a4e32"/><ellipse cx="24.8" cy="22.6" rx="1.8" ry="1.2" fill="#ffb0c0"/><ellipse cx="33.8" cy="22.6" rx="1.8" ry="1.2" fill="#ffb0c0"/>`,
    "Snail": () => `<path d="M4,33 C4,30 9,29 15,29 L27,29 C30,27 31,22 30,19 C31,16 35,16 35.5,20 C36,25 33,33 27,34 L8,34 C5,34 4,34 4,33 Z" fill="#ffe2b8" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M31,18 L29,11 M34,18 L35,11" fill="none" stroke="#7a4e32" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="29" cy="10.5" r="1.5" fill="#7a4e32"/><circle cx="35" cy="10.5" r="1.5" fill="#7a4e32"/><circle cx="17" cy="20.5" r="9.5" fill="#f5b26b" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M17,20.5 c2,0 3,2 1,3.6 c-3,1.6 -6,-1.4 -4.6,-4.4 c1.6,-3.6 8,-3.6 9.4,0.4 c1.3,3.6 -1.2,7 -4.6,7.6" fill="none" stroke="#c27a3c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M31.2,22.4 q1.2,1.2 2.4,0" fill="none" stroke="#7a4e32" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    "Ladybug": () => `<circle cx="20" cy="15.6" r="11.6" fill="#ff5f6d" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M20,4 V26" fill="none" stroke="#7a4e32" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="12" r="2.4" fill="#5a4636"/><circle cx="26" cy="12" r="2.4" fill="#5a4636"/><circle cx="15" cy="20" r="2.1" fill="#5a4636"/><circle cx="25" cy="20" r="2.1" fill="#5a4636"/><path d="M15.4,25 C12.6,24.6 9.6,23.4 7.6,20.4 M24.6,25 C27.4,24.6 30.4,23.4 32.4,20.4" fill="none" stroke="#7a4e32" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="28" r="6.8" fill="#5a4636" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="17.4" cy="26.8" r="1.5" fill="#fffdf8"/><circle cx="22.6" cy="26.8" r="1.5" fill="#fffdf8"/><ellipse cx="15.2" cy="29.8" rx="2" ry="1.3" fill="#ffb0c0"/><ellipse cx="24.8" cy="29.8" rx="2" ry="1.3" fill="#ffb0c0"/><path d="M18.6,29.2 q1.4,1.4 2.8,0" fill="none" stroke="#fffdf8" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`,
    "Bee": () => `<ellipse cx="15.5" cy="11" rx="5.4" ry="6.4" fill="#eef6ff" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" transform="rotate(-20 15.5 11)"/><ellipse cx="27" cy="10.5" rx="5.4" ry="6.4" fill="#eef6ff" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" transform="rotate(20 27 10.5)"/><ellipse cx="20" cy="23" rx="12.5" ry="9.5" fill="#ffd45c" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><clipPath id="tg-bee"><ellipse cx="20" cy="23" rx="11.4" ry="8.4"/></clipPath><path clip-path="url(#tg-bee)" d="M21.6,13 V33 M27.6,13 V33" fill="none" stroke="#5a4636" stroke-width="3"/><path d="M32.5,23 L35.5,23" fill="none" stroke="#7a4e32" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="11.2" cy="21.6" r="1.4" fill="#7a4e32"/><circle cx="16.4" cy="21.6" r="1.4" fill="#7a4e32"/><ellipse cx="9.9" cy="24.6" rx="1.7" ry="1.1" fill="#ffb0c0"/><ellipse cx="17.7" cy="24.6" rx="1.7" ry="1.1" fill="#ffb0c0"/><path d="M12.600000000000001,23.4 q1.2,1.2 2.4,0" fill="none" stroke="#7a4e32" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    "Butterfly": () => `<ellipse cx="12" cy="14" rx="8" ry="9" fill="#ffb0d0" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(-18 12 14)"/><ellipse cx="28" cy="14" rx="8" ry="9" fill="#ffb0d0" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(18 28 14)"/><ellipse cx="13" cy="28" rx="6" ry="6.4" fill="#cdb8f4" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(20 13 28)"/><ellipse cx="27" cy="28" rx="6" ry="6.4" fill="#cdb8f4" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(-20 27 28)"/><circle cx="11" cy="13" r="2.2" fill="#fffdf8"/><circle cx="29" cy="13" r="2.2" fill="#fffdf8"/><ellipse cx="20" cy="24" rx="2.8" ry="9.4" fill="#b98a62" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M18.6,9 C17,5 15,4 13.6,4 M21.4,9 C23,5 25,4 26.4,4" fill="none" stroke="#7a4e32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="12.4" r="4.6" fill="#fbe2c4" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="18.2" cy="11.8" r="1" fill="#7a4e32"/><circle cx="21.8" cy="11.8" r="1" fill="#7a4e32"/><path d="M18.9,13.4 q1.1,1.1 2.2,0" fill="none" stroke="#7a4e32" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`,
    "Firefly": () => `<circle cx="20" cy="28" r="11" fill="#fff5b8"/><ellipse cx="12.6" cy="14" rx="6" ry="4.2" fill="#eef6ff" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" transform="rotate(-30 12.6 14)"/><ellipse cx="27.4" cy="14" rx="6" ry="4.2" fill="#eef6ff" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" transform="rotate(30 27.4 14)"/><ellipse cx="20" cy="21.6" rx="6" ry="7.5" fill="#7d6bb0" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="20" cy="11" r="5.8" fill="#d6ccf6" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="20" cy="29.4" r="5.4" fill="#ffe066" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M18,5.6 C16,2 13,2 12,3 M22,5.6 C24,2 27,2 28,3" fill="none" stroke="#7a4e32" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17.8" cy="10.4" r="1.3" fill="#7a4e32"/><circle cx="22.2" cy="10.4" r="1.3" fill="#7a4e32"/><ellipse cx="16" cy="13" rx="1.7" ry="1.1" fill="#ffb0c0"/><ellipse cx="24" cy="13" rx="1.7" ry="1.1" fill="#ffb0c0"/><path d="M18.8,12.2 q1.2,1.2 2.4,0" fill="none" stroke="#7a4e32" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>`,
    // the mole follows Carrot Patch's mole, awake (Jaime)
    "Mole": () => `<g stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M5.5 34 C4.5 20 10.5 8.5 20 8.5 C29.5 8.5 35.5 20 34.5 34 Z" fill="#b6a1b8"/><path d="M12 34 C11.5 27 15 23.5 20 23.5 C25 23.5 28.5 27 28 34 Z" fill="#e6dae6" stroke="none"/><path d="M2.5 35.5 C6 31.5 34 31.5 37.5 35.5 C37.5 38.2 2.5 38.2 2.5 35.5 Z" fill="#d9b48c"/><path d="M9.5 33.6 C9.5 30.6 15 30.6 15 33.6 C15 35 9.5 35 9.5 33.6 Z M25 33.6 C25 30.6 30.5 30.6 30.5 33.6 C30.5 35 25 35 25 33.6 Z" fill="#ffb8c8" stroke-width="1.8"/></g><ellipse cx="11" cy="23" rx="2.8" ry="1.9" fill="#ffb0c0"/><ellipse cx="29" cy="23" rx="2.8" ry="1.9" fill="#ffb0c0"/><circle cx="13.8" cy="17.8" r="1.8" fill="#7a4e32"/><circle cx="26.2" cy="17.8" r="1.8" fill="#7a4e32"/><path d="M17.8 28.4 C19 30 21 30 22.2 28.4" fill="none" stroke="#7a4e32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.00 17.50L21.23 19.70L23.71 20.19L22.00 22.05L22.29 24.56L20.00 23.50L17.71 24.56L18.00 22.05L16.29 20.19L18.77 19.70Z" fill="#ff7f9c" stroke="#7a4e32" stroke-width="1.5" stroke-linejoin="round"/>`,
  };
  [BLOOMS, FRUITS, CRITTERS, GARDEN, PICKED].forEach(l => l.forEach(e => { if (REDRAWN[e[0]]) e[1] = REDRAWN[e[0]]; }));
  Object.keys(REDRAWN).forEach(n => { byName[n] = REDRAWN[n]; delete KEPT_FIX[n]; });
  const PARTY_GROUPS = [
    ["Flowers", ["Tulip", "Daisy", "Rose", "Sunflower", "Bluebell", "Lavender", "Blossom", "Iris", "Cosmos", "Water lily", "Four-leaf clover", "Forget-me-not", "Dandelion", "Dandelion clock", "Leaf"]],
    ["Fruit and veg", ["Strawberry", "Cherries", "Lemon", "Pear", "Carrot", "Apple", "Blueberries", "Peapod", "Corn", "Pumpkin", "Radish", "Tomato", "Porcini", "Acorn"]],
    ["Critters", ["Ladybug", "Bee", "Snail", "Butterfly", "Frog", "Bunny", "Caterpillar", "Bluebird", "Turtle", "Firefly", "Mole", "Squirrel", "Robin", "Fox"]],
    ["Sky", ["Sun", "Sun and cloud", "Moon", "Star", "Raindrop", "Rainbow"]],
    ["Garden things", ["Watering can", "Seedling pot", "Trowel", "Birdhouse", "Picket fence", "Flower pot", "Berry basket", "Wellies", "Seed packet", "Wheelbarrow", "Rake"]],
  ];
  const PARTY = PARTY_GROUPS.map(([g, names]) => [g, names.map(n => [n, KEPT_FIX[n] || byName[n]])]);
  // the tiles that didn't make the final set, for the picker
  const RETIRED = [BLOOMS, FRUITS, CRITTERS, GARDEN].flat().filter(([n]) => !PARTY_GROUPS.some(([, l]) => l.includes(n)));

  // ---------- Theme 2, Garden Pips: counting suits, like the classic game but cute ----------
  // spots for 1 to 9 pips in a 40 x 44 box
  const SPOTS = {
    1: [[20, 22]], 2: [[20, 11], [20, 33]], 3: [[11, 10], [20, 22], [29, 34]], 4: [[12, 11], [28, 11], [12, 33], [28, 33]],
    5: [[11, 10], [29, 10], [20, 22], [11, 34], [29, 34]], 6: [[13, 9], [27, 9], [13, 22], [27, 22], [13, 35], [27, 35]],
    7: [[8, 8], [20, 12], [32, 16], [13, 26], [27, 26], [13, 36], [27, 36]], 8: [[13, 7], [27, 7], [13, 17], [27, 17], [13, 27], [27, 27], [13, 37], [27, 37]],
    9: [[9, 9], [20, 9], [31, 9], [9, 22], [20, 22], [31, 22], [9, 35], [20, 35], [31, 35]],
  };
  const berry = (x, y, r) => C(x, y, r, "#ff5f6d", 1.7) + D(x - r * 0.35, y - r * 0.35, r * 0.28, "#ffd0d6");
  const sprout = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})">` + L("M0,7 V-3", STEM, 2.6) + S("M0,-1 C-5,-1 -8,-4 -8,-8 C-3,-8 0,-5 0,-1 Z", LEAF, 1.8) + S("M0,-3 C5,-3 8,-6 8,-9.5 C3,-9.5 0,-7 0,-3 Z", LEAF2, 1.8) + `</g>`;
  const pipR = n => (n <= 2 ? 6.4 : n <= 4 ? 5.6 : n <= 6 ? 5 : 4.4);
  const BERRIES = Array.from({ length: 9 }, (_, i) => [`${i + 1} berr${i ? "ies" : "y"}`, () => `<g transform="translate(0,-2)">${SPOTS[i + 1].map(([x, y]) => berry(x, y, pipR(i + 1))).join("")}</g>`]);
  const SPROUTS = Array.from({ length: 9 }, (_, i) => [`${i + 1} sprout${i ? "s" : ""}`, () => `<g transform="translate(0,-2)">${SPOTS[i + 1].map(([x, y]) => sprout(x, y, pipR(i + 1) / 6.6)).join("")}</g>`]);
  const PETALS = Array.from({ length: 9 }, (_, i) => [`Petal ${i + 1}`, () =>
    `<text x="20" y="31" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="28" fill="#e0577a" stroke="${O}" stroke-width="1.6" paint-order="stroke" stroke-linejoin="round">${i + 1}</text>` +
    `<g transform="translate(31,8) scale(.42) translate(-20,-20)">${BLOOMS[7][1]()}</g>`]);

  const SETS = {
    garden: { name: "Garden Party", suits: PARTY },
    pips: { name: "Garden Pips", suits: [["Berries", BERRIES], ["Sprouts", SPROUTS], ["Petals", PETALS], ["Garden", GARDEN]] },
  };
  // the 36 kinds of a set, in order: kind k is suit floor(k / 9), item k % 9
  const kindsOf = set => { let k = 0; return SETS[set].suits.flatMap(([suit, list], s) => list.map(([name, draw]) => ({ k: k++, suit: s, suitName: suit, name, draw, num: /^\d /.test(name) ? +name[0] : 0 }))); };
  const KINDS = {}; Object.keys(SETS).forEach(s => { KINDS[s] = kindsOf(s); });

  // ---------- tile looks ----------
  const LOOKS = {
    ivory: { name: "Ivory", face: ["#fffaf0"], side: "#e9d3b4", under: "#dcc19c" },
    meadow: { name: "Meadow", face: ["#fbfff7"], side: "#bfe3c4", under: "#a6d3ad" },
    tinted: { name: "Suit colours", face: ["#fff0f4", "#fff8df", "#edf4ff", "#f3eeff", "#eefae8"], side: "#e9d3b4", under: "#dcc19c" },
    wood: { name: "Honey wood", face: ["#f9e6c8"], side: "#dcb688", under: "#c99f6f" },
  };
  // tile face size in board units; tiles stack up and to the left by DEPTH per layer
  const TW = 40, TH = 52, DEPTH = 6, R = 7;
  // one tile, face top-left at 0,0. st: "" | "sel" | "hint" | "blocked"
  function tile(set, look, k, st = "", opt = {}) { return tileOf(KINDS[set][k], look, st, opt); }
  // any icon on a tile body: kind = { draw, suit, num }
  function tileOf(kind, look, st = "", opt = {}) {
    const lk = LOOKS[look] || LOOKS.ivory;
    const fill = st === "sel" ? "#fff2b0" : lk.face[kind.suit % lk.face.length];
    const d = opt.depth == null ? DEPTH : opt.depth;
    let g = `<rect x="${d}" y="${d}" width="${TW}" height="${TH}" rx="${R}" fill="${lk.side}" stroke="${O}" stroke-width="2"/>`;
    g += `<rect x="0" y="0" width="${TW}" height="${TH}" rx="${R}" fill="${fill}" stroke="${O}" stroke-width="2"/>`;
    if (kind.num) { // counting tiles get their number written underneath, so 7, 8 and 9 are easy to tell apart on a phone
      g += `<g transform="translate(5,2.5) scale(0.75)">${kind.draw()}</g>`;
      g += `<text x="${TW / 2}" y="${TH - 6}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="14" fill="${kind.suit ? "#4f9a5b" : "#e0577a"}" stroke="#fffaf0" stroke-width="3" paint-order="stroke">${kind.num}</text>`;
    } else g += `<g transform="translate(${(TW - 38) / 2},${(TH - 38) / 2}) scale(0.95)">${kind.draw()}</g>`;
    if (st === "sel") g += `<rect x="2.5" y="2.5" width="${TW - 5}" height="${TH - 5}" rx="${R - 2}" fill="none" stroke="#f7b733" stroke-width="3"/>`;
    if (st === "hint") g += `<rect class="hint-ring" x="2.5" y="2.5" width="${TW - 5}" height="${TH - 5}" rx="${R - 2}" fill="none" stroke="#3fb8a6" stroke-width="3"/>`;
    if (st === "blocked") g += `<rect x="1" y="1" width="${TW - 2}" height="${TH - 2}" rx="${R - 1}" fill="#7a4e32" opacity=".13"/>`;
    return g;
  }

  // ---------- Hazel the squirrel, the garden's helper (Mabel's body: viewBox 0 0 200 250) ----------
  // Jaime picked her on 2026-12-20: a big fluffy tail on her left, an acorn held in her right paw.
  // pose: "idle" | "wave" | "think" | "cheer"; opt.happy closes her eyes in a smile
  let hazelId = 0;
  function hazel(pose = "idle", opt = {}) {
    const FUR = "#f2ad6c", BODY = FUR,   // one orange, head and body alike (Jaime, 2026-12-22)
      BELLY = "#fde6c8", SW = 5;
    const head = "M100,56 C146,56 172,78 172,114 C172,150 142,168 100,168 C58,168 28,150 28,114 C28,78 54,56 100,56 Z";
    const ears = ["M42,90 C32,68 34,42 48,32 C56,46 62,60 64,74 Z", "M158,90 C168,68 166,42 152,32 C144,46 138,60 136,74 Z"];
    const body = "M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z";
    const armR0 = "M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z";
    const armL0 = "M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z";
    const RAISE = 80, upR = pose === "cheer", upL = pose === "wave" || pose === "cheer";
    const tfR = upR ? `transform="rotate(-${RAISE} 136 182)"` : "", tfL = upL ? `transform="rotate(${RAISE} 64 182)"` : "";
    // waving: her head tips away from the waving paw, so it reads apart from standing at a glance
    const HU = pose === "wave" ? `transform="translate(0,-6) rotate(7 100 166)"` : pose === "think" ? `transform="translate(0,-6) rotate(-6 100 166)"` : `transform="translate(0,-6)"`;
    const joint = cx => `M${cx - 11},168 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0 Z`;
    const P = ([d, up, tf]) => `<path d="${d}"${up ? " " + HU : ""}${tf ? " " + tf : ""}/>`;
    const furParts = [[body], ...(upL ? [[joint(76)]] : []), ...(upR ? [[joint(124)]] : []), [armL0, 0, tfL], [armR0, 0, tfR]];
    const headParts = [...ears.map(e => [e, 1]), [head, 1]];
    const ey = 115, ex1 = 78, ex2 = 122, my = 137;
    let s = `<svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg" class="hazel"><g transform="translate(112,242) scale(.88) translate(-100,-242)">`;
    s += `<ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>`;
    // the tail (Jaime, 2026-12-20): one plume of soft tufts that taper to a point, sweeping up on her left.
    // Generated once (tufted edges along a curved spine) and kept as paths: the outline, a lighter inner stripe, fur strokes.
    const TAIL = "M87.2,205.0 Q84.1,189.3 70.3,183.8 Q73.6,188.3 75.0,192.2 Q79.1,179.1 69.0,172.6 Q70.2,178.0 70.0,182.1 Q76.6,170.4 67.4,160.9 Q67.1,166.4 65.6,170.3 Q72.9,158.3 64.2,145.2 Q62.7,150.6 60.6,154.0 Q68.2,141.2 60.1,124.9 Q57.9,130.0 55.3,133.2 Q63.2,119.5 55.9,100.7 Q53.2,105.6 50.3,108.5 Q58.5,94.2 51.9,73.7 Q48.9,78.3 45.7,81.0 Q54.1,66.6 48.0,44.9 Q44.7,49.3 41.4,51.8 Q38.4,36.7 21.5,13.5 Q17.9,17.7 14.5,19.9 L16.0,20.0 Q-6.4,35.0 -18.5,57.3 Q-15.7,54.8 -12.9,50.4 Q-23.5,67.3 -21.9,90.8 Q-19.3,88.2 -16.8,83.6 Q-25.3,101.1 -21.1,124.2 Q-18.7,121.4 -16.6,116.6 Q-22.8,134.3 -15.8,156.3 Q-13.7,153.3 -12.0,148.3 Q-15.5,165.9 -5.2,186.1 Q-3.5,182.8 -2.6,177.7 Q-2.4,195.0 11.7,212.2 Q12.6,208.6 12.6,203.4 Q17.6,219.6 36.0,231.7 Q35.9,228.0 34.3,223.0 Q45.1,235.5 66.8,239.1 Q65.3,235.8 61.9,231.7 Q75.8,235.2 96.2,226.3 Q93.4,223.8 88.7,221.5 Z";
    const TAIL_IN = "M87.6,209.5 Q80.2,199.7 65.3,194.3 Q67.6,197.7 68.0,200.3 Q66.5,188.6 55.6,178.9 Q56.1,183.0 55.4,185.5 Q56.2,171.7 47.2,156.9 Q46.5,161.0 45.1,163.2 Q47.4,146.9 40.1,127.8 Q38.8,131.6 37.0,133.5 Q40.6,115.3 35.0,93.1 Q33.2,96.7 31.2,98.4 Q35.9,79.2 31.9,55.2 Q29.7,58.6 27.6,60.1 Q27.5,40.5 19.2,15.3 Q16.8,18.6 14.5,19.9 L16.0,20.0 Q3.6,39.9 -3.1,64.9 Q-1.3,63.4 0.6,59.9 Q-5.2,80.9 -3.3,106.4 Q-1.6,104.7 -0.0,101.1 Q-3.1,121.7 2.1,145.9 Q3.6,144.0 4.7,140.2 Q4.9,159.6 13.9,181.1 Q15.0,179.0 15.4,175.1 Q20.0,192.3 33.5,209.2 Q34.0,206.9 33.3,203.0 Q43.5,216.1 61.8,225.1 Q61.3,222.8 58.9,219.7 Q73.7,223.7 93.6,220.2 Q91.9,218.5 88.3,217.0 Z";
    const TAIL_FUR = "M65.1,182.6 q-0.5,-3.3 -4.6,-6.6 M26.1,209.9 q-2.9,-1.6 -4.6,-6.6 M55.2,160.7 q0.4,-3.3 -2.6,-7.6 M5.2,178.1 q-2.4,-2.3 -2.6,-7.6 M46.8,130.2 q1.0,-3.2 -1.3,-7.9 M-6.2,139.2 q-2.0,-2.7 -1.3,-7.9 M40.3,93.6 q1.3,-3.1 -0.4,-8.0 M-10.0,96.3 q-1.7,-2.9 -0.4,-8.0";
    s += `<path d="${TAIL}" fill="#d98c52" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/><path d="${TAIL_IN}" fill="#f2b47a"/><path d="${TAIL_FUR}" fill="none" stroke="#c0763e" stroke-width="2.6" stroke-linecap="round"/>`;
    // the acorn sits on top of her right paw (Jaime, 2026-12-21)
    const acorn = `<path d="M-11,0 C-11,13 -5,20 0,20 C5,20 11,13 11,0 Z" fill="#f0c88a" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>` +
      `<path d="M-14,1 C-14,-10 14,-10 14,1 C14,4 -14,4 -14,1 Z" fill="#9c6436" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/><path d="M-8,-3 h16 M-6,-7 h12" stroke="#8a5a32" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M0,-7 C0,-12 2,-15 5,-16" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="-5" cy="9" rx="2.4" ry="4" fill="#fff" opacity=".5"/>`;
    // body, arms and head: one silhouette, so the outline wraps them all
    s += `<g stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${O}">` + [...furParts, ...headParts].map(P).join("") + `</g>`;
    s += `<g fill="${BODY}">` + furParts.map(P).join("") + `</g>`;
    s += `<g fill="${FUR}">` + headParts.map(P).join("") + `</g>`;
    s += `<ellipse cx="100" cy="198" rx="20" ry="20" fill="${BELLY}"/>`; // round belly, like the rest of the cast (Jaime, 2026-12-21)
    // chin line (the house neck rule): the head's lower outline drawn over the body, so the head sits on top of it
    const u = ++hazelId, out = `hzo${u}`, low = `hzl${u}`;
    s += `<defs><clipPath id="${out}"><path d="M-80,-80 H280 V340 H-80 Z ${head}" clip-rule="evenodd" ${HU}/></clipPath><clipPath id="${low}"><rect x="-80" y="120" width="360" height="240" ${HU}/></clipPath></defs>` +
      `<g clip-path="url(#${out})"><g clip-path="url(#${low})"><path d="${head}" fill="none" stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" ${HU}/></g></g>`;
    if (!upR) s += `<g transform="translate(166,204) rotate(16) scale(1.2)">${acorn}</g>`;
    // face
    s += `<g ${HU}>`;
    s += `<path d="M47,78 C43,64 44,52 49,46 C53,54 57,62 58,72 Z M153,78 C157,64 156,52 151,46 C147,54 143,62 142,72 Z" fill="#ffc9b4"/>`;
    s += `<ellipse cx="100" cy="133" rx="27" ry="19" fill="${BELLY}"/>`;
    // soft snout-cream brows and one lash tucked behind each eye (Jaime, 2026-12-22); thinking, the brows tip up at the inner ends
    { const t = pose === "think" ? 20 : 0, by = ey - 27 - (t ? 1 : 0);
      s += [ex1, ex2].map((x, i) => `<ellipse cx="${x}" cy="${by}" rx="6.5" ry="3.6" fill="#fde6c8"${t ? ` transform="rotate(${i ? t : -t} ${x} ${by})"` : ""}/>`).join("");
      if (!opt.happy) s += `<path d="M${ex1 - 3.98},${ey - 1 - 5.81} L${ex1 - 11.91},${ey - 1 - 8.86} M${ex2 + 3.98},${ey - 1 - 5.81} L${ex2 + 11.91},${ey - 1 - 8.86}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`; }
    if (opt.happy) s += `<path d="M${ex1 - 8},${ey + 1} Q${ex1},${ey - 9} ${ex1 + 8},${ey + 1} M${ex2 - 8},${ey + 1} Q${ex2},${ey - 9} ${ex2 + 8},${ey + 1}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
    else s += `<ellipse cx="${ex1}" cy="${ey - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${ex1}" cy="${ey - 1}" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="${ex2}" cy="${ey - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${ex2}" cy="${ey - 1}" rx="5.33" ry="10.4" fill="${O}"/><circle cx="${ex1 + 1.82}" cy="${ey - 5.68}" r="1.71" fill="#fff"/><circle cx="${ex2 + 1.82}" cy="${ey - 5.68}" r="1.71" fill="#fff"/>`;
    s += `<ellipse cx="${ex1 - 18}" cy="${ey + 19}" rx="11" ry="6.5" fill="#ffb0c0"/><ellipse cx="${ex2 + 18}" cy="${ey + 19}" rx="11" ry="6.5" fill="#ffb0c0"/>`;
    s += `<path d="M93,124 Q100,120 107,124 Q104,130 100,131 Q96,130 93,124 Z" fill="#5a4636" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
    // whiskers, like the cats and Cheese (Jaime, 2026-12-21)
    s += `<path d="M45,127 L23,122 M44,133 L20,133 M155,127 L177,122 M156,133 L180,133" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
    s += pose === "cheer" || pose === "wave" ? `<path d="M90,${my + 1} Q100,${my + 14} 110,${my + 1} Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
      : pose === "think" ? `<path d="M93,${my + 2} Q100,${my - 1} 107,${my + 2}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>`
        : `<path d="M91,${my} Q95.5,${my + 5} 100,${my} Q104.5,${my + 5} 109,${my}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `</g>`;
    // her straw sun hat (Jaime, 2026-12-21): worn in front with a green hatband and a flower; her ears come up through
    // two outlined slits in the brim (each ear is drawn again on top, cut off at its slit)
    const ear = `hze${u}`;
    s += `<defs><clipPath id="${ear}"><rect x="-40" y="-60" width="280" height="126" ${HU}/></clipPath></defs><g ${HU}>` +
      `<path d="M16,71 C16,52 184,52 184,71 C184,90 16,90 16,71 Z" fill="#f3d47e" stroke="${O}" stroke-width="5"/>` +
      `<path d="M36,73 Q66,79 100,79 Q134,79 164,73" fill="none" stroke="#d9a845" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M62,66 C58,30 80,14 100,14 C120,14 142,30 138,66 Z" fill="#f6db8c"/><path d="M66,40 Q100,32 134,40" fill="none" stroke="#d9a845" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M60,54 C86,48 114,48 140,54 L139,66 L61,66 Z" fill="#8fd47a"/><path d="M60,54 C86,48 114,48 140,54" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M62,66 C58,30 80,14 100,14 C120,14 142,30 138,66 Z" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><circle cx="128.0" cy="59.0" r="4.2" fill="#ff9ab5" stroke="${O}" stroke-width="1.8"/><circle cx="123.9" cy="64.7" r="4.2" fill="#ff9ab5" stroke="${O}" stroke-width="1.8"/><circle cx="117.1" cy="62.5" r="4.2" fill="#ff9ab5" stroke="${O}" stroke-width="1.8"/><circle cx="117.1" cy="55.5" r="4.2" fill="#ff9ab5" stroke="${O}" stroke-width="1.8"/><circle cx="123.9" cy="53.3" r="4.2" fill="#ff9ab5" stroke="${O}" stroke-width="1.8"/><circle cx="122" cy="59" r="3" fill="#ffd45a" stroke="${O}" stroke-width="1.6"/><ellipse cx="48" cy="66" rx="15" ry="5" fill="#b9873a" stroke="${O}" stroke-width="3"/><ellipse cx="152" cy="66" rx="15" ry="5" fill="#b9873a" stroke="${O}" stroke-width="3"/></g>` +
      `<g clip-path="url(#${ear})">` + ears.map(e => `<path d="${e}" fill="${O}" stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" ${HU}/>`).join("") +
      `<g ${HU}>` + ears.map(e => `<path d="${e}" fill="${FUR}"/>`).join("") +
      `<path d="M47,78 C43,64 44,52 49,46 C53,54 57,62 58,72 Z M153,78 C157,64 156,52 151,46 C147,54 143,62 142,72 Z" fill="#ffc9b4"/></g></g>`;
    // ta-da: she lifts the acorn up high, resting on her raised paw
    if (upR) s += `<g transform="translate(176,134) rotate(-4) scale(1.15)">${acorn}</g>`;
    // little motion marks beside the waving paw
    if (pose === "wave") s += `<path d="M20,142 q-6,-9 0,-19 M10,150 q-10,-14 0,-31" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`;
    return s + `</g></svg>`;
  }
  const hedgehog = hazel; // the old name, for the tools that still call it

  // ---------- the garden background (phone glow-up G1, 2026-12-31): a garden wall of painted trellis ----------
  // pale green laths crossing on a soft mint wall, with a climbing-rose sprig at some crossings; calm and low
  // contrast so the tiles stay the brightest things on screen
  function backdrop() {
    const T = 132, h = T / 2, LA = "#dce9c8", LD = "#cddfb3", LL = "#e9f1dc";
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="${T}" viewBox="0 0 ${T} ${T}">`;
    s += `<rect width="${T}" height="${T}" fill="#eef5e0"/>`;
    // the laths: each diagonal is a flat strip with a light top edge and a shade edge (the shade one crosses over)
    const lath = (x1, y1, x2, y2) => `<path d="M${x1},${y1} L${x2},${y2}" stroke="${LD}" stroke-width="7" stroke-linecap="square"/>` +
      `<path d="M${x1},${y1} L${x2},${y2}" stroke="${LA}" stroke-width="5" stroke-linecap="square"/>` +
      `<path d="M${x1 + 1.4},${y1 - 1.4} L${x2 + 1.4},${y2 - 1.4}" stroke="${LL}" stroke-width="1.2"/>`;
    for (const o of [-T, 0, T]) s += lath(o, 0, o + T, T);
    for (const o of [0, T, 2 * T]) s += lath(o, 0, o - T, T);
    // little pins where the laths cross
    s += `<g fill="${LD}">` + [[h, h], [0, 0], [T, 0], [0, T], [T, T]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join("") + `</g>`;
    // a climbing-rose sprig at the centre crossing: two leaves and a small pale bloom
    const F = "#c7d9ae";
    const leaf = (x, y, r) => `<path transform="translate(${x},${y}) rotate(${r})" d="M0,0 C3,-6 10,-7 14,-6 C11,-1 6,2 0,0 Z" fill="#dcebc8" stroke="${F}" stroke-width="1.2" stroke-linejoin="round"/>`;
    s += leaf(h + 3, h + 2, -20) + leaf(h - 3, h - 1, 160);
    s += ring(5, a => `<ellipse cx="${h}" cy="${h - 4}" rx="3" ry="4" transform="rotate(${a} ${h} ${h})" fill="#f8dfe5" stroke="#ead0c8" stroke-width="1"/>`) + `<circle cx="${h}" cy="${h}" r="2" fill="#f6e7b6"/>`;
    return s + `</svg>`;
  }

  // ---------- the garden bed under the buttons (phone glow-up G1): fills the empty band at the bottom of tall phones ----------
  // W x H in CSS-ish units, the ground line near the bottom. A clipped hedge with a far windmill behind it, a flower
  // border, a slatted bench on the gravel path, and the gardener's things (house props) seated on the ground.
  function scene(W, H) {
    const prop = (name, o) => (window.HOUSE_PROPS ? HOUSE_PROPS.svg(name, o) : "");
    const gy = H - 30, hy = gy - Math.round(Math.min(64, Math.max(44, (H - 30) * 0.48)));     // the path's top edge; the hedge top
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" aria-hidden="true">`;
    // far back: a little windmill over the hedge (soft, thin lines, low contrast)
    if (hy > 40) {
      const mx = W * 0.82, my = hy + 4, th = Math.min(66, hy - 6);
      const F = "#b9a58c", sw = 1.3;
      s += `<g opacity=".9"><path d="M${mx - 13},${my} L${mx - 8},${my - th} L${mx + 8},${my - th} L${mx + 13},${my} Z" fill="#f6efdf" stroke="${F}" stroke-width="${sw}" stroke-linejoin="round"/>` +
        `<path d="M${mx - 11},${my - th} Q${mx},${my - th - 14} ${mx + 11},${my - th} Z" fill="#e7b9a6" stroke="${F}" stroke-width="${sw}" stroke-linejoin="round"/>` +
        `<path d="M${mx - 3},${my} v-10 a3,3 0 0 1 6,0 v10" fill="#d9c7ae" stroke="${F}" stroke-width="${sw}"/>` +
        `<rect x="${mx - 3}" y="${my - th * 0.62}" width="6" height="7" rx="1.5" fill="#dce9ef" stroke="${F}" stroke-width="${sw}"/>` +
        `<g transform="translate(${mx},${my - th + 4})"><g class="sails">` + [20, 110, 200, 290].map(a => `<g transform="rotate(${a})"><path d="M2,-2 L30,-5 L30,5 L2,2 Z" fill="#fbf7ee" stroke="${F}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M10,-3 V3 M18,-3.6 V3.6 M25,-4.4 V4.4" stroke="#e2d6c2" stroke-width="1"/></g>`).join("") +
        `</g><circle r="3" fill="#e7b9a6" stroke="${F}" stroke-width="${sw}"/></g></g>`;
    }
    // the clipped hedge: a scalloped top, two greens of flat leaf flecks, a shade band at its foot
    let top = `M-4,${gy} V${hy + 8}`;
    for (let x = -4; x < W + 4; x += 26) top += ` q6,-10 13,-9 q7,-1 13,9`;
    top += ` V${gy} Z`;
    s += `<path d="${top}" fill="#8cc276" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<rect x="-4" y="${gy - 10}" width="${W + 8}" height="10" fill="#79b062"/>`;
    let fl = "";
    for (let x = 8, i = 0; x < W; x += 17, i++) {
      const y = hy + 14 + (i % 3) * 8;
      fl += `<path transform="translate(${x},${y}) rotate(${i % 2 ? -25 : 20})" d="M0,0 C2,-4 7,-5 9,-4 C7,0 3,1 0,0 Z" fill="${i % 2 ? "#a3d38c" : "#76ad60"}"/>`;
    }
    s += fl;
    // the gravel path: a lawn edge, then pale gravel with flat pebbles
    s += `<path d="M-4,${gy} H${W + 4} V${H + 4} H-4 Z" fill="#ecdfc2" stroke="${O}" stroke-width="2"/>`;
    s += `<path d="M-4,${gy + 1} H${W + 4}" stroke="#9fcf86" stroke-width="5"/>`;
    let pb = "";
    for (let x = 10, i = 0; x < W; x += 23, i++) {
      const y = gy + 11 + (i * 7) % 15;
      pb += `<ellipse cx="${x + (i % 3) * 4}" cy="${y}" rx="${3 + (i % 2)}" ry="2" fill="${i % 2 ? "#d9c9a6" : "#f6eedb"}"/>`;
    }
    s += pb;
    // the flower border along the hedge foot (house tulips and wildflowers)
    const fls = [["tulips", 0], ["wildflowers", 1], ["tulips", 2], ["wildflowers", 0], ["tulips", 1], ["wildflowers", 2]];
    const n = Math.max(3, Math.round(W / 70));
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * W / n, [name, v] = fls[i % fls.length];
      if (Math.abs(x - W * 0.42) < 58) continue;   // the bench stands here
      s += prop(name, { x, y: gy + 2, size: name === "tulips" ? 30 : 32, variant: v });
    }
    // the bench: slats on two end frames, a back rail, nail heads, a flat shadow on the gravel
    const bx = W * 0.42, by = gy + 16, bw = 96;
    s += `<ellipse cx="${bx}" cy="${by + 1}" rx="${bw / 2 + 4}" ry="4" fill="#5a3e2a" opacity=".14"/>`;
    const leg = (x) => `<path d="M${x - 3},${by} V${by - 20} h6 V${by} Z" fill="#a8743f" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
    s += leg(bx - bw / 2 + 10) + leg(bx + bw / 2 - 10);
    s += `<path d="M${bx - bw / 2 + 8},${by - 46} V${by - 20} M${bx + bw / 2 - 8},${by - 46} V${by - 20}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M${bx - bw / 2 + 8},${by - 46} V${by - 20} M${bx + bw / 2 - 8},${by - 46} V${by - 20}" stroke="#a8743f" stroke-width="3.6" stroke-linecap="round"/>`;
    const slat = (y, h, c) => `<rect x="${bx - bw / 2}" y="${y}" width="${bw}" height="${h}" rx="2" fill="${c}" stroke="${O}" stroke-width="1.8"/>`;
    s += slat(by - 46, 8, "#d8a874") + slat(by - 36, 8, "#c48e58");
    s += slat(by - 24, 6, "#d8a874") + `<rect x="${bx - bw / 2 - 2}" y="${by - 19}" width="${bw + 4}" height="5" rx="2" fill="#a8743f" stroke="${O}" stroke-width="1.6"/>`;
    s += `<path d="M${bx - bw / 2 + 14},${by - 42} H${bx - 8} M${bx + 10},${by - 32} H${bx + bw / 2 - 16} M${bx - 30},${by - 21} H${bx + 6}" stroke="#a8743f" stroke-width="1.2" stroke-linecap="round"/>`;
    s += `<g fill="${O}">` + [-1, 1].map(k => [by - 42, by - 32, by - 21].map(y => `<circle cx="${bx + k * (bw / 2 - 8)}" cy="${y}" r="1.1"/>`).join("")).join("") + `</g>`;
    // on the bench: a straw sun hat with a green band (Hazel's spare) and a seed packet
    s += `<g transform="translate(${bx + 18},${by - 25})"><ellipse cx="0" cy="0" rx="17" ry="4.5" fill="#f3d47e" stroke="${O}" stroke-width="1.8"/><path d="M-9,-1 C-9,-12 9,-12 9,-1 Z" fill="#f6db8c" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M-9,-3 H9" stroke="#8fd47a" stroke-width="3"/><path d="M-13,1.5 Q0,4 13,1.5" stroke="#d9a845" stroke-width="1.2" fill="none"/><circle cx="6" cy="-4" r="2.2" fill="#ff9ab5" stroke="${O}" stroke-width="1"/></g>`;
    s += `<g transform="translate(${bx - 24},${by - 24}) rotate(-8)"><rect x="-7" y="-15" width="14" height="15" rx="1.5" fill="#fffaf0" stroke="${O}" stroke-width="1.6"/><circle cx="0" cy="-8.5" r="3.4" fill="#ff8fa6" stroke="${O}" stroke-width="1"/><path d="M-5,-2.5 H5" stroke="#9bd583" stroke-width="1.6"/></g>`;
    // the gardener's things, seated on the path
    s += prop("watering-can", { x: bx + bw / 2 + 24, y: gy + 15, size: 34, variant: 0 });
    if (W > 330) s += prop("wheelbarrow", { x: Math.min(W - 40, bx + bw / 2 + 96), y: gy + 20, size: 58 });
    s += prop("seed-crate", { x: Math.max(26, bx - bw / 2 - 34), y: gy + 18, size: 36 });
    return s + `</svg>`;
  }

  // ---------- small UI icons (no emoji anywhere in the game): 24-unit, flat fill, brown outline ----------
  // the Hint sparkle and the heart are the same shapes as the arcade's house icon set
  const IL = `stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const ICONS = {
    hint: `<path d="M12 2.8 C 12.9 8.4 15.6 11.1 21.2 12 C 15.6 12.9 12.9 15.6 12 21.2 C 11.1 15.6 8.4 12.9 2.8 12 C 8.4 11.1 11.1 8.4 12 2.8 Z" fill="#ffe08a" ${IL}/>`,
    undo: `<path d="M9.5 5 L4.5 9.5 L9.5 14" fill="none" ${IL} stroke-width="2.4"/><path d="M5 9.5 H14 C 17.6 9.5 20 12 20 15 C 20 18 17.6 20 14 20 H10" fill="none" ${IL} stroke-width="2.4"/>`,
    shuffle: `<path d="M19 9.5 A7.4 7.4 0 0 0 5.4 8" fill="none" ${IL} stroke-width="2.4"/><path d="M5 14.5 A7.4 7.4 0 0 0 18.6 16" fill="none" ${IL} stroke-width="2.4"/><path d="M19.6 4.6 V9.8 H14.4" fill="none" ${IL} stroke-width="2.4"/><path d="M4.4 19.4 V14.2 H9.6" fill="none" ${IL} stroke-width="2.4"/>`,
    clock: `<circle cx="12" cy="13" r="8.2" fill="#fffaf2" ${IL}/><path d="M12 8.6 V13 L15 15" fill="none" ${IL}/><path d="M10 2.6 H14 M12 2.6 V4.8" fill="none" ${IL}/>`,
    check: `<circle cx="12" cy="12" r="9" fill="#c8eec0" ${IL}/><path d="M7.8 12.3 L10.9 15.3 L16.4 9.1" fill="none" ${IL} stroke-width="2.4"/>`,
    next: `<path d="M9 5.5 L15.5 12 L9 18.5" fill="none" ${IL} stroke-width="2.6"/>`,
    heartOff: `<path d="M12 20.2 C 6.2 16.4 3 13.1 3 9.3 C 3 6.6 5.1 4.6 7.6 4.6 C 9.5 4.6 11 5.7 12 7.3 C 13 5.7 14.5 4.6 16.4 4.6 C 18.9 4.6 21 6.6 21 9.3 C 21 13.1 17.8 16.4 12 20.2 Z" fill="#fffaf2" ${IL}/>`,
    heartOn: `<path d="M12 20.2 C 6.2 16.4 3 13.1 3 9.3 C 3 6.6 5.1 4.6 7.6 4.6 C 9.5 4.6 11 5.7 12 7.3 C 13 5.7 14.5 4.6 16.4 4.6 C 18.9 4.6 21 6.6 21 9.3 C 21 13.1 17.8 16.4 12 20.2 Z" fill="#ff8fab" ${IL}/><path d="M6.6 8.6 C 6.9 7.5 7.8 6.9 8.8 7" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`,
  };
  const icon = name => `<svg class="ic ic-${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;


  // ---------- edge flourishes: kept to the edges of the page so the busy board stays calm ----------
  const flower = (x, y, sc, petal, mid = "#ffd45c", n = 5) => `<g transform="translate(${x},${y}) scale(${sc})">` +
    ring(n, a => `<ellipse cx="0" cy="-6.4" rx="4.4" ry="6.2" fill="${petal}" stroke="${O}" stroke-width="2" transform="rotate(${a})"/>`) + `<circle r="3.4" fill="${mid}" stroke="${O}" stroke-width="1.8"/></g>`;
  const leafAt = (x, y, rot, sc = 1, c = LEAF) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})"><path d="M0,0 C4,-8 14,-10 20,-8 C16,-1 8,3 0,0 Z" fill="${c}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M2,-1 C8,-4 13,-6 17,-7" fill="none" stroke="#5a9a48" stroke-width="1.2" stroke-linecap="round"/></g>`;
  function flourish(kind) {
    if (kind === "vine") { // climbs up from the bottom-left corner of a wide screen
      let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 300">`;
      s += L("M-4,300 C20,250 4,210 30,170 C52,136 40,100 66,70 C80,54 84,36 80,18", STEM, 3.2);
      s += L("M26,176 C50,170 70,184 86,176 M48,112 C24,104 12,86 8,70", STEM, 2.4);
      s += leafAt(14, 248, -60) + leafAt(16, 220, 200, 0.9, LEAF2) + leafAt(36, 160, -30) + leafAt(44, 128, 190, 0.85, LEAF2) + leafAt(62, 80, -50, 0.9) + leafAt(72, 50, 210, 0.8, LEAF2) + leafAt(70, 182, 10, 0.8, LEAF2);
      s += flower(86, 174, 1.15, "#ffc4d6") + flower(8, 68, 1, "#cdb8f4") + flower(80, 16, 1.2, "#fff3b0", "#ffb347") + flower(30, 200, 0.7, "#ffd0b4");
      s += `<g transform="translate(118,118) scale(.9) translate(-20,-20)">${CRITTERS[3][1]()}</g>`;
      s += `<path d="M150,250 l3,-7 l3,7 l7,3 l-7,3 l-3,7 l-3,-7 l-7,-3 Z" fill="#ffe08a" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`;
      return s + `</svg>`;
    }
    if (kind === "sprig") { // hangs down from the hedge in the top corners
      let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 110">`;
      s += L("M0,4 C30,10 50,30 60,62 M24,8 C40,28 36,50 30,76 M70,2 C90,16 104,26 120,30", STEM, 2.4);
      s += leafAt(40, 22, 40, 0.8) + leafAt(52, 44, 80, 0.75, LEAF2) + leafAt(32, 46, 110, 0.7) + leafAt(96, 18, 20, 0.7, LEAF2);
      s += flower(60, 66, 0.9, "#ffc4d6") + flower(30, 80, 0.7, "#fff3b0", "#ffb347") + flower(122, 32, 0.75, "#cdb8f4");
      return s + `</svg>`;
    }
    // "border": a strip of grass and little flowers that repeats along the bottom on phones
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 44" width="240" height="44">`;
    const tufts = Array.from({ length: 20 }, (_, i) => `q${i % 3 ? 5 : 6},${-[12, 16, 10, 14][i % 4]} 12,0`).join(" ");
    s += `<path d="M-2,44 V30 H0 ${tufts} H242 V44 Z" fill="#b6e39e" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
    s += L("M30,30 V18 M110,30 V14 M184,30 V20", STEM, 2) + flower(30, 16, 0.6, "#ffc4d6") + flower(110, 12, 0.66, "#fff3b0", "#ffb347") + flower(184, 18, 0.55, "#cdb8f4");
    s += leafAt(72, 30, -70, 0.6) + leafAt(150, 30, -110, 0.6, LEAF2) + leafAt(214, 30, -80, 0.55);
    return s + `</svg>`;
  }

  // the small ornament for the title plate: a tulip
  const ornament = () => `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">${BLOOMS[0][1]()}</svg>`;

  window.ART = { RETIRED, O, flourish, icon, ICONS, tileOf, H: { S, C, E, L, D, U, pc, pe, pp, face, ring, LEAF, LEAF2, STEM }, SETS, KINDS, LOOKS, TW, TH, DEPTH, tile, hazel, hedgehog, backdrop, scene, ornament };
})();
