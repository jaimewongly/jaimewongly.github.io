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
    ["Sun", () => ring(8, a => L("M20,4.5 V8.5", "#f7b733", 2.8).replace("/>", ` transform="rotate(${a} 20 20)"/>`)) + C(20, 20, 9.5, "#ffd45c") + face(16.8, 23.2, 19.3)],
    ["Raincloud", () => U([pc(13, 18, 6.5), pc(21, 14, 8), pc(28.5, 19, 6), `<rect x="7" y="17" width="27" height="8.5" rx="4.2"/>`], "#eef3fb") +S("M13,29 C11,32 12,35 14,35 C16,35 17,32 13,29 Z", "#8fbdf0", 1.5) + S("M21,30 C19,33 20,36 22,36 C24,36 25,33 21,30 Z", "#8fbdf0", 1.5) + S("M28.5,29 C26.5,32 27.5,35 29.5,35 C31.5,35 32.5,32 28.5,29 Z", "#8fbdf0", 1.5)],
    ["Leaf", () => S("M6,34 C5,18 16,6 34,5 C35,22 24,34 6,34 Z", LEAF) + L("M6,34 C14,26 22,17 30,10 M15,25 L13,18 M20,20 L26,21", "#5a9a48", 1.6)],
    ["Acorn", () => S("M10,19 C10,28 14,35 20,35 C26,35 30,28 30,19 Z", "#e0a868") + S("M7,19 C7,11 33,11 33,19 C33,21 7,21 7,19 Z", "#a8703f") + L("M20,11.5 C20,8 21,6 23,5", "#a8703f", 2.4) + L("M12,15.5 L28,15.5", "#8a5a32", 1.3)],
    ["Seedling pot", () => L("M20,21 V12", STEM, 2.4) + S("M20,13 C14,13 10,9 10,5 C15,5 19,8 20,13 Z", LEAF, 1.8) + S("M20,11 C25,11 29,7 30,3.5 C25,3.5 21,6 20,11 Z", LEAF2, 1.8) + S("M11,25 L29,25 L27,36 L13,36 Z", "#e88f63") + S("M9,20.5 L31,20.5 L31,25.5 L9,25.5 Z", "#f2a679")],
    ["Rainbow", () => [["#ff8fa6", 14], ["#ffd45c", 10], ["#8fbdf0", 6]].map(([c, r]) => L(`M${20 - r},27 A${r},${r} 0 0 1 ${20 + r},27`, O, 6.4) + L(`M${20 - r},27 A${r},${r} 0 0 1 ${20 + r},27`, c, 2.6)).join("") + U([pc(7, 28, 4.2), pc(11.5, 29, 3.4)], "#fffdf8", 1.8) + U([pc(33, 28, 4.2), pc(28.5, 29, 3.4)], "#fffdf8", 1.8)],
    ["Trowel", () => S("M26.5,24.5 L35,33 C36.5,34.5 35,37 33,35.6 L24.5,27 Z", "#c99560") + L("M21,21 L26,26", "#a9b6c4", 3.2) + S("M4,4 C13,2 24,7 25,17 C25,20 23,22 20,22 C10,21 4,13 4,4 Z", "#d0dbe6") + L("M8,8 L20,18", "#b3c0ce", 1.6)],
    ["Birdhouse", () => S("M10,19 L30,19 L30,36 L10,36 Z", "#f5b26b") + S("M5,21 L20,7 L35,21 Z", "#e0574b") + C(20, 26.5, 3.4, "#5a4636", 1.6) + L("M20,32 V34", O, 2) + L("M20,7 V4", O, 2)],
  ];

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
    garden: { name: "Garden Party", suits: [["Blooms", BLOOMS], ["Fruits", FRUITS], ["Critters", CRITTERS], ["Garden", GARDEN]] },
    pips: { name: "Garden Pips", suits: [["Berries", BERRIES], ["Sprouts", SPROUTS], ["Petals", PETALS], ["Garden", GARDEN]] },
  };
  // the 36 kinds of a set, in order: kind k is suit floor(k / 9), item k % 9
  const kindsOf = set => SETS[set].suits.flatMap(([suit, list], s) => list.map(([name, draw], i) => ({ k: s * 9 + i, suit: s, suitName: suit, name, draw, num: /^\d /.test(name) ? +name[0] : 0 })));
  const KINDS = {}; Object.keys(SETS).forEach(s => { KINDS[s] = kindsOf(s); });

  // ---------- tile looks ----------
  const LOOKS = {
    ivory: { name: "Ivory", face: ["#fffaf0"], side: "#e9d3b4", under: "#dcc19c" },
    meadow: { name: "Meadow", face: ["#fbfff7"], side: "#bfe3c4", under: "#a6d3ad" },
    tinted: { name: "Suit colours", face: ["#fff0f4", "#fff8df", "#edf4ff", "#eefae8"], side: "#e9d3b4", under: "#dcc19c" },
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

  // ---------- Hazel the hedgehog, the garden's helper (Mabel's body: viewBox 0 0 200 250) ----------
  // pose: "idle" | "wave" | "cheer" | "think"; opt.happy closes her eyes in a smile
  let clipN = 0;
  function hedgehog(pose = "idle", opt = {}) {
    const FACE = "#fbe9d2", BODY = "#f1d3ae", SPINE = "#b98a62", SPINED = "#9c6f4a", INNER = "#ffbccb";
    const SW = 5;
    const head = "M100,56 C146,56 172,78 172,114 C172,150 142,168 100,168 C58,168 28,150 28,114 C28,78 54,56 100,56 Z";
    // the spiny coat: a soft zigzag dome behind the head, from ear to ear over the top
    const spines = (() => {
      const pts = [], n = 22;
      for (let i = 0; i <= n; i++) {
        const a = (150 + i * 240 / n) * Math.PI / 180, r = i % 2 ? 1 : 0.83;
        pts.push([100 + 94 * r * Math.cos(a), 110 + 90 * r * Math.sin(a)]);
      }
      return "M" + pts.map(p => p.map(v => v.toFixed(1)).join(",")).join(" L") + " Z";
    })();
    const earL = "M44,80 C34,74 34,60 44,56 C54,52 64,60 62,70 Z", earR = "M156,80 C166,74 166,60 156,56 C146,52 136,60 138,70 Z";
    const body = "M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z";
    const armR0 = "M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z";
    const armL0 = "M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z";
    const RAISE = 80, upR = pose === "cheer", upL = pose === "wave" || pose === "cheer";
    const tfR = upR ? `transform="rotate(-${RAISE} 136 182)"` : "", tfL = upL ? `transform="rotate(${RAISE} 64 182)"` : "";
    const UP = 6, HU = `transform="translate(0,-${UP})"`;
    const joint = (cx) => `M${cx - 11},168 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0 Z`;
    const P = ([d, up, tf]) => `<path d="${d}"${up ? " " + HU : ""}${tf ? " " + tf : ""}/>`;
    const furParts = [[body], ...(upL ? [[joint(76)]] : []), ...(upR ? [[joint(124)]] : []), [armL0, 0, tfL], [armR0, 0, tfR]];
    const headParts = [[earL, 1], [earR, 1], [head, 1]];
    let s = `<svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg" class="hazel">`;
    s += `<ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>`;
    // the coat, outlined as its own shape (it sits behind)
    s += `<path d="${spines}" ${HU} fill="${SPINE}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    s += `<g ${HU}>` + [[60, 40, 68, 54], [96, 26, 98, 42], [132, 34, 126, 48], [164, 64, 152, 70], [30, 82, 42, 86], [176, 112, 164, 112], [20, 120, 32, 118]].map(([x1, y1, x2, y2]) => L(`M${x1},${y1} L${x2},${y2}`, SPINED, 4)).join("") + `</g>`;
    // body, arms and head: one silhouette, so the outline wraps them all
    const all = [...furParts, ...headParts];
    s += `<g stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${O}">` + all.map(P).join("") + `</g>`;
    s += `<g fill="${BODY}">` + furParts.map(P).join("") + `</g>`;
    s += `<g fill="${FACE}">` + headParts.map(P).join("") + `</g>`;
    // belly patch and inner ears (no outlines)
    s += `<path d="M82,178 C80,196 84,214 100,216 C116,214 120,196 118,178 C110,172 90,172 82,178 Z" fill="${FACE}"/>`;
    s += `<g ${HU}><path d="M46,74 C41,70 41,62 46,60 C51,58 56,63 55,68 Z" fill="${INNER}"/><path d="M154,74 C159,70 159,62 154,60 C149,58 144,63 145,68 Z" fill="${INNER}"/></g>`;
    // a daisy tucked in her spines
    s += `<g ${HU}><g transform="translate(150,40) scale(1.2) translate(-20,-20)">${BLOOMS[1][1]()}</g></g>`;
    // face
    s += `<g ${HU}>`;
    if (opt.happy) s += `<path d="M70,116 Q78,106 86,116 M114,116 Q122,106 130,116" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
    else s += `<ellipse cx="78" cy="115" rx="5.4" ry="6.2" fill="${O}"/><ellipse cx="122" cy="115" rx="5.4" ry="6.2" fill="${O}"/><circle cx="80" cy="112.5" r="1.7" fill="#fff"/><circle cx="124" cy="112.5" r="1.7" fill="#fff"/>`;
    if (pose === "think") s += `<path d="M66,101 L84,96 M134,101 L116,96" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/>`;
    s += `<ellipse cx="60" cy="134" rx="11" ry="6.5" fill="#ffb0c0"/><ellipse cx="140" cy="134" rx="11" ry="6.5" fill="#ffb0c0"/>`;
    s += `<ellipse cx="100" cy="127" rx="8" ry="6" fill="#5a4636" stroke="${O}" stroke-width="2.4"/><circle cx="97.5" cy="125" r="1.8" fill="#fff" opacity=".8"/>`;
    s += pose === "cheer" ? `<path d="M90,138 Q100,151 110,138 Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
      : `<path d="M91,137 Q95.5,142 100,137 Q104.5,142 109,137" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `</g>`;
    if (pose === "cheer") s += `<path d="M14,108 l8,-3 M18,92 l8,2 M186,108 l-8,-3 M182,92 l-8,2" stroke="#f7cf55" stroke-width="4" stroke-linecap="round"/>`;
    clipN++;
    return s + `</svg>`;
  }

  // ---------- the garden background: a faint tiled pattern ----------
  function backdrop() {
    const F = "#e2ecd2", P = (x, y, sc, rot, inner) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})" opacity="1">${inner}</g>`;
    const faint = svg => svg.replace(/stroke="#7a4e32"/g, `stroke="${F}"`).replace(/fill="#7a4e32"/g, `fill="${F}"`);
    const fl = (c) => faint(ring(5, a => `<ellipse cx="0" cy="-6" rx="4" ry="6" transform="rotate(${a})" fill="${c}" stroke="#7a4e32" stroke-width="2"/>`) + `<circle r="3" fill="#fbeec0"/>`);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">`;
    s += P(40, 50, 1, 0, fl("#fbe1e6"));
    s += P(190, 40, 0.9, -15, faint(S("M6,34 C5,18 16,6 34,5 C35,22 24,34 6,34 Z", "#e6f2d8") + L("M6,34 C14,26 22,17 30,10", "#7a4e32", 1.8)));
    s += P(270, 120, 0.8, 0, fl("#efe6fb"));
    s += P(120, 140, 0.9, 10, faint(E(12, 14, 8, 9, "#fbe3ee", 2, -18) + E(28, 14, 8, 9, "#fbe3ee", 2, 18) + E(13, 28, 6, 6.4, "#efe6fb", 2, 20) + E(27, 28, 6, 6.4, "#efe6fb", 2, -20) + E(20, 21, 2.2, 10, "#7a4e32", 0)));
    s += P(30, 200, 0.85, -8, faint(GARDEN[0][1]().replace(/#8fbdf0|#6fa6e6/g, "#e6eefa")));
    s += P(230, 230, 1, 0, fl("#fff0c8"));
    s += P(150, 270, 0.8, 20, faint(S("M6,34 C5,18 16,6 34,5 C35,22 24,34 6,34 Z", "#e6f2d8") + L("M6,34 C14,26 22,17 30,10", "#7a4e32", 1.8)));
    s += P(290, 290, 0.7, 0, faint(BLOOMS[0][1]().replace(/#ff8fa6/g, "#fbe1e6").replace(/#9bd583|#6fb35a/g, "#e6f2d8")));
    s += `<g fill="#f3e3b8">` + [[100, 90], [215, 175], [70, 290]].map(([x, y]) => `<path transform="translate(${x},${y})" d="M0,-5 L1.5,-1.5 L5,0 L1.5,1.5 L0,5 L-1.5,1.5 L-5,0 L-1.5,-1.5 Z"/>`).join("") + `</g>`;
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

  window.ART = { O, flourish, icon, ICONS, tileOf, H: { S, C, E, L, D, U, pc, pe, pp, face, ring, LEAF, LEAF2, STEM }, SETS, KINDS, LOOKS, TW, TH, DEPTH, tile, hedgehog, backdrop, ornament };
})();
