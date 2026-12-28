/* Comfy Clues: the bookplates. One small flat picture for each puzzle's theme, drawn 96 x 64.
   On the menu a puzzle's picture is a pale outline until the puzzle is solved, then it shows in colour;
   in play it sits at the top of the book page beside the puzzle's name.
   House style: flat fills, one outline colour #7a4e32, no gradients. No bugs in any picture.
   RULE: every new puzzle ships with its own picture here, under the puzzle's id.
   The pale state is made by css (.bp-off): fills are dropped and only shapes that carry a stroke stay,
   so the main shapes each have their own stroke and small unstroked details simply vanish.
   PLATES.svg(id, off) -> <svg> string, or "" when a puzzle has no picture yet. */
window.PLATES = (function () {
  "use strict";
  const OL = "#7a4e32";
  const S = `stroke="${OL}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const T = `stroke="${OL}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  const L = `fill="none" ${S}`;
  const bg = (c) => `<rect width="96" height="64" fill="${c}"/>`;
  const ground = (y, c) => `<rect x="0" y="${y}" width="96" height="${64 - y}" fill="${c}"/><path d="M0 ${y} H96" ${L}/>`;
  const dots = (pts, c, r = 1.4) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("");
  const star = (x, y, r, c) => `<path d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z" fill="${c}"/>`;
  const steam = (x, y) => `<path d="M${x} ${y} q-3 -4 0 -7 q3 -3 0 -7" fill="none" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round"/>`;

  const P = {
    // Breakfast in Bed: a tray with buttered toast and a cup, crumbs on the sheet
    m1: bg("#fbe9b8") + `<rect x="0" y="50" width="96" height="14" fill="#fffaf0"/>` +
      `<path d="M22 46 V54 M74 46 V54" ${L}/>` +
      `<path d="M12 40 H84 L80 47 H16 Z" fill="#d9a066" ${S}/>` +
      `<path d="M24 40 V27 Q20 25 20 21 Q20 16 31 16 Q42 16 42 21 Q42 25 38 27 V40 Z" fill="#f0c27a" ${S}/>` +
      `<rect x="27" y="24" width="8" height="7" rx="1.5" fill="#ffe9a0" ${T}/>` +
      steam(57, 22) + steam(64, 21) +
      `<path d="M70 30 Q78 30 78 35 Q78 39 70 39" ${L}/>` +
      `<path d="M50 26 H72 V34 Q72 40 66 40 H56 Q50 40 50 34 Z" fill="#fffaf0" ${S}/>` +
      `<path d="M50 30 H72" stroke="#e0715c" stroke-width="2.4"/>` +
      dots([[10, 55], [30, 58], [47, 54], [62, 59], [86, 56]], "#c98a4a"),

    // Rainy Day: yellow boots by the door, rain at the window
    m2: bg("#d7e8f5") + ground(54, "#e2c79c") +
      `<rect x="8" y="10" width="30" height="44" rx="2" fill="#c9774f" ${S}/>` +
      `<rect x="13" y="15" width="20" height="14" rx="1.5" fill="#e39a6a" ${T}/><rect x="13" y="33" width="20" height="16" rx="1.5" fill="#e39a6a" ${T}/>` +
      `<circle cx="33" cy="32" r="2" fill="#f2c66d" ${T}/>` +
      `<path d="M46 30 H56 V46 H63 Q67 46 67 51 V54 H46 Z" fill="#f2c66d" ${S}/><path d="M46 34 H56" ${L}/>` +
      `<path d="M66 28 H76 V44 H83 Q87 44 87 49 V54 H66 Z" fill="#f2c66d" ${S}/><path d="M66 32 H76" ${L}/>` +
      [[50, 10], [62, 16], [74, 8], [86, 18], [56, 22], [82, 30]].map(([x, y]) => `<path d="M${x} ${y} l-2 5 a2.2 2.2 0 1 0 4 0 Z" fill="#7fb0d6"/>`).join(""),

    // The Garden: a watering can and a rose
    m3: bg("#dcecc8") + ground(54, "#c99560") +
      `<path d="M30 34 Q16 30 18 44 Q19 50 30 48" ${L}/>` +
      `<path d="M52 40 L70 24" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M52 40 L70 24" stroke="#8fb9a8" stroke-width="3.4" stroke-linecap="round"/>` +
      `<ellipse cx="71" cy="23" rx="3.6" ry="7.6" transform="rotate(-42 71 23)" fill="#f2c66d" ${S}/>` +
      `<rect x="28" y="30" width="26" height="24" rx="3" fill="#8fb9a8" ${S}/><path d="M28 37 H54" stroke="#f2c66d" stroke-width="3"/>` +
      `<rect x="28" y="30" width="26" height="24" rx="3" ${L}/>` +
      dots([[77, 20], [80, 26], [75, 28]], "#7fb0d6", 1.6) +
      `<path d="M84 54 V40" ${L}/><path d="M84 48 Q78 46 77 41 Q83 42 84 48 Z" fill="#8fcf6e" ${T}/>` +
      `<circle cx="84" cy="38" r="6" fill="#e0715c" ${S}/><path d="M81 38 Q84 34 87 38 Q84 41 82.5 38.5" ${L} stroke-width="1.4"/>` +
      `<path d="M8 54 Q9 46 12 54 Q13 44 16 54" fill="#8fcf6e" ${T}/>`,

    // Bedtime: a bed under the moon
    m4: bg("#4f6d8f") + star(14, 14, 4, "#f6dc8e") + star(40, 9, 3, "#f6dc8e") + star(58, 20, 3.4, "#f6dc8e") + star(26, 28, 2.6, "#f6dc8e") +
      `<path d="M80 8 A11 11 0 1 0 88 26 A9 9 0 0 1 80 8 Z" fill="#f6dc8e" ${S}/>` +
      ground(56, "#7a5a44") +
      `<path d="M10 56 V26 Q10 22 14 22 H18 Q22 22 22 26 V56 Z" fill="#c9774f" ${S}/>` +
      `<rect x="20" y="38" width="66" height="18" rx="3" fill="#fffaf0" ${S}/>` +
      `<rect x="23" y="32" width="20" height="10" rx="5" fill="#fffaf0" ${S}/>` +
      `<path d="M44 38 H83 Q86 38 86 41 V56 H44 Z" fill="#e9a46a" ${S}/><path d="M44 44 H86" stroke="#f6dc8e" stroke-width="3"/>` +
      `<path d="M44 38 H83 Q86 38 86 41 V56 H44 Z" ${L}/>`,

    // The Seaside: a bucket and spade under a sunshade
    p5: bg("#d7e8f5") + `<rect x="0" y="36" width="96" height="10" fill="#8fc7d4"/><path d="M0 36 H96" ${L}/>` + ground(45, "#f6dc8e") +
      `<circle cx="80" cy="14" r="7" fill="#f2c66d" ${S}/>` +
      `<path d="M30 20 V56" ${L}/>` +
      `<path d="M6 30 Q10 12 30 12 Q50 12 54 30 Q48 25 42 30 Q36 25 30 30 Q24 25 18 30 Q12 25 6 30 Z" fill="#e0715c" ${S}/>` +
      `<path d="M58 42 H78 L75 58 H61 Z" fill="#e0715c" ${S}/><path d="M59 47 H77" stroke="#fffaf0" stroke-width="2.4"/><path d="M58 42 H78 L75 58 H61 Z" ${L}/>` +
      `<path d="M60 42 Q68 30 76 42" ${L}/>` +
      `<path d="M86 40 V52" ${L}/><path d="M82.5 50 H89.5 V56 Q86 60 82.5 56 Z" fill="#8fb9a8" ${S}/>` +
      `<path d="M44 51 l1.6 3.4 3.6 .4 -2.7 2.5 .8 3.6 -3.3 -1.9 -3.3 1.9 .8 -3.6 -2.7 -2.5 3.6 -.4 Z" fill="#e9a46a" ${T}/>`,

    // The Toolbox: a red toolbox, a hammer and a tape
    p6: bg("#eadfc4") + ground(54, "#c99560") +
      `<path d="M22 26 V18 H46 V26" ${L} stroke-width="3"/>` +
      `<rect x="8" y="26" width="52" height="28" rx="3" fill="#e0715c" ${S}/><path d="M8 36 H60" ${L}/>` +
      `<rect x="29" y="32" width="10" height="8" rx="1.5" fill="#f2c66d" ${T}/>` +
      `<g transform="rotate(10 72 54)"><rect x="69.5" y="16" width="5" height="38" rx="2" fill="#d9a066" ${S}/><path d="M62 10 H80 Q84 10 84 14 V19 H68 Q64 19 62 15 Z" fill="#b9b3aa" ${S}/></g>` +
      `<circle cx="86" cy="46" r="7" fill="#f2c66d" ${S}/><circle cx="86" cy="46" r="2.4" fill="#fffaf0" ${T}/><path d="M79 52 H72" ${L} stroke-width="3"/>`,

    // Baking Day: a bowl and whisk, a rolling pin, flour on the counter
    p7: bg("#f6d9c4") + ground(52, "#fffaf0") +
      `<path d="M44 10 L52 30" ${L} stroke-width="2.6"/><path d="M52 30 Q44 38 50 44 Q58 40 52 30 Z" ${L}/><path d="M52 30 L50 44" ${L} stroke-width="1.4"/>` +
      `<path d="M14 30 H62 Q62 52 38 52 Q14 52 14 30 Z" fill="#8fb9d9" ${S}/><path d="M17 38 Q38 44 59 38" stroke="#fffaf0" stroke-width="2.4" fill="none"/>` +
      `<path d="M14 30 H62 Q62 52 38 52 Q14 52 14 30 Z" ${L}/>` +
      `<path d="M62 46 H68 M88 46 H93" ${L} stroke-width="3"/><rect x="67" y="41" width="22" height="10" rx="3" fill="#d9a066" ${S}/>` +
      dots([[70, 57], [78, 59], [84, 56], [10, 58], [24, 59]], "#e9dcc6", 1.8) +
      `<circle cx="78" cy="24" r="8" fill="#f0c27a" ${S}/>` + dots([[75, 22], [80, 21], [78, 27], [82, 25]], "#7a4e32", 1.2),

    // Snow Day: a sled on the hill and a mug of cocoa
    p8: bg("#cfe3f0") + dots([[10, 10], [26, 18], [44, 8], [60, 16], [78, 10], [90, 22], [16, 30], [70, 28]], "#fffaf0", 1.9) +
      `<path d="M0 46 Q30 30 60 44 Q80 52 96 46 V64 H0 Z" fill="#fffaf0" ${S}/>` +
      `<path d="M12 44 Q8 44 8 40 M12 44 H50 M18 44 V36 M40 44 V37" ${L}/>` +
      `<path d="M12 34 H46 Q50 34 50 38 H12 Z" fill="#e0715c" ${S}/>` +
      steam(71, 30) + steam(77, 29) +
      `<path d="M84 40 Q91 40 91 45 Q91 49 84 49" ${L}/>` +
      `<path d="M64 35 H86 V48 Q86 54 80 54 H70 Q64 54 64 48 Z" fill="#f2c66d" ${S}/>` +
      `<ellipse cx="75" cy="35" rx="11" ry="2.6" fill="#8a5a3c" ${T}/>`,

    // The Picnic: a basket on a blanket, with an apple
    p9: bg("#d7e8f5") + ground(42, "#b9d89a") +
      `<path d="M4 58 L18 46 H84 L94 58 Z" fill="#e9a46a" ${S}/>` +
      `<path d="M30 34 Q46 8 62 34" ${L} stroke-width="3"/>` +
      `<path d="M24 32 H68 L64 52 H28 Z" fill="#d9a066" ${S}/><path d="M26 39 H66 M27.5 45.5 H64.5 M36 32 L37.5 52 M46 32 V52 M56 32 L54.5 52" ${L} stroke-width="1.4"/>` +
      `<path d="M22 32 H70" ${L} stroke-width="3"/>` +
      `<path d="M38 32 Q40 24 48 26 Q54 22 58 32 Z" fill="#fffaf0" ${S}/>` +
      `<circle cx="80" cy="49" r="5.5" fill="#e0715c" ${S}/><path d="M80 44 Q81 41 83 40" ${L} stroke-width="1.6"/>` +
      `<circle cx="14" cy="14" r="6" fill="#f2c66d" ${S}/>`,

    // Something Tasty: chips with a pot of dip
    p10: bg("#fbe9b8") + ground(54, "#e9a46a") +
      [[24, 12, -8], [30, 9, -2], [36, 11, 4], [42, 9, 8], [47, 14, 14]].map(([x, y, r]) => `<rect x="${x - 2.5}" y="${y}" width="5" height="26" rx="1.5" fill="#f2c66d" ${T} transform="rotate(${r} ${x} ${y + 26})"/>`).join("") +
      `<path d="M18 28 Q35 34 52 28 L48 54 H22 Z" fill="#e0715c" ${S}/>` +
      `<circle cx="35" cy="42" r="5" fill="#fffaf0" ${T}/>` +
      `<path d="M60 42 H88 Q88 54 74 54 Q60 54 60 42 Z" fill="#fffaf0" ${S}/><ellipse cx="74" cy="42" rx="14" ry="3.4" fill="#c9553f" ${T}/>` +
      `<rect x="71" y="18" width="5" height="24" rx="1.5" fill="#f2c66d" ${T} transform="rotate(16 73 42)"/>`,

    // Circus Day: the big tent with its flag, and a star ball
    p11: bg("#d7e8f5") + ground(54, "#b9d89a") +
      `<path d="M44 14 V4" ${L}/><path d="M44 4 L54 7 L44 10 Z" fill="#f2c66d" ${T}/>` +
      `<path d="M44 14 Q30 26 10 30 H78 Q58 26 44 14 Z" fill="#e0715c" ${S}/>` +
      `<path d="M10 30 H78 V54 H10 Z" fill="#fffaf0" ${S}/>` +
      `<path d="M10 30 Q15.7 37 21.3 30 Q27 37 32.7 30 Q38.3 37 44 30 Q49.7 37 55.3 30 Q61 37 66.7 30 Q72.3 37 78 30 Z" fill="#f2c66d" ${T}/>` +
      `<path d="M36 54 Q36 40 44 38 Q52 40 52 54 Z" fill="#e0715c" ${S}/><path d="M44 38 V54" ${L} stroke-width="1.4"/>` +
      `<circle cx="86" cy="47" r="6.5" fill="#8fb9d9" ${S}/>` + star(86, 47, 4, "#fffaf0"),

    // Rodeo Day: a hat, a horseshoe and a hay bale
    p12: bg("#f3dcae") + ground(54, "#d9a066") +
      `<rect x="56" y="34" width="32" height="20" rx="2" fill="#f2c66d" ${S}/><path d="M66 34 V54 M78 34 V54" stroke="#c9774f" stroke-width="2.4"/>` +
      `<rect x="56" y="34" width="32" height="20" rx="2" ${L}/>` +
      `<path d="M4 44 Q14 50 28 48 Q42 50 52 44 Q44 40 40 40 H16 Q12 40 4 44 Z" fill="#c9774f" ${S}/>` +
      `<path d="M16 41 Q14 22 22 22 Q28 26 34 22 Q42 22 40 41 Z" fill="#c9774f" ${S}/><path d="M16.5 37 Q28 41 39.5 37" stroke="#f2c66d" stroke-width="3" fill="none"/>` +
      `<path d="M64 26 V16 A8 8 0 0 1 80 16 V26" fill="none" stroke="${OL}" stroke-width="7.4" stroke-linecap="round"/>` +
      `<path d="M64 26 V16 A8 8 0 0 1 80 16 V26" fill="none" stroke="#b9b3aa" stroke-width="3.6" stroke-linecap="round"/>`,

    // The Kitchen: a pot on the stove with a ladle
    p13: bg("#dfeadf") + ground(52, "#fffaf0") +
      steam(34, 18) + steam(44, 16) +
      `<path d="M58 30 L74 8" ${L} stroke-width="3"/>` +
      `<path d="M14 34 H8 M68 34 H74" ${L} stroke-width="3.4"/>` +
      `<path d="M14 28 H68 V44 Q68 52 60 52 H22 Q14 52 14 44 Z" fill="#e0715c" ${S}/><path d="M14 36 H68" stroke="#fffaf0" stroke-width="2.4"/>` +
      `<path d="M14 28 H68 V44 Q68 52 60 52 H22 Q14 52 14 44 Z" ${L}/>` +
      `<ellipse cx="41" cy="28" rx="27" ry="4" fill="#f2c66d" ${S}/>` +
      `<circle cx="84" cy="34" r="8" fill="#b9b3aa" ${S}/>` + dots([[81, 31], [87, 31], [84, 34], [81, 37], [87, 37]], OL, 1) + `<path d="M84 42 V54" ${L} stroke-width="3"/>`,

    // Laundry Day: socks and a shirt pegged on the line
    p14: bg("#d7e8f5") + ground(56, "#b9d89a") +
      `<path d="M4 14 Q48 22 92 14" ${L}/>` +
      `<path d="M14 17 H22 V32 H28 Q32 32 32 37 V40 H14 Z" fill="#e0715c" ${S}/><path d="M14 22 H22" stroke="#fffaf0" stroke-width="2.4"/>` +
      `<path d="M38 20 L46 18 Q50 23 54 18 L62 20 L66 28 L60 31 V46 H40 V31 L34 28 Z" fill="#fffaf0" ${S}/>` +
      `<path d="M72 18 H80 V33 H86 Q90 33 90 38 V41 H72 Z" fill="#f2c66d" ${S}/><path d="M72 23 H80" stroke="#fffaf0" stroke-width="2.4"/>` +
      [[18, 15], [42, 17.5], [58, 17.5], [76, 16]].map(([x, y]) => `<rect x="${x - 1.6}" y="${y - 3}" width="3.2" height="7" rx="1" fill="#d9a066" ${T} stroke-width="1.2"/>`).join("") +
      `<path d="M30 50 H66 L62 60 H34 Z" fill="#d9a066" ${S}/>`,

    // Camping Trip: a tent and a little fire under the stars
    p15: bg("#f3c9a0") + star(12, 10, 3, "#fffaf0") + star(60, 8, 3.4, "#fffaf0") + star(84, 18, 2.6, "#fffaf0") + ground(54, "#a7b06a") +
      `<path d="M34 14 L6 54 H62 Z" fill="#8fb9a8" ${S}/><path d="M34 26 L24 54 H44 Z" fill="#5f8d80" ${S}/><path d="M34 14 V26" ${L}/>` +
      `<path d="M78 34 Q86 42 84 49 Q83 54 78 54 Q72 54 71 49 Q70 44 74 41 Q75 45 77 44 Q76 39 78 34 Z" fill="#e9a46a" ${S}/>` +
      `<path d="M78 45 Q81 49 78 52 Q75 49 78 45 Z" fill="#f6dc8e"/>` +
      `<path d="M68 58 L88 52 M68 52 L88 58" stroke="${OL}" stroke-width="5.4" stroke-linecap="round"/><path d="M68 58 L88 52 M68 52 L88 58" stroke="#c9774f" stroke-width="2.4" stroke-linecap="round"/>`,
    // Tea Time: a teapot with steam, and a scone with jam and cream on a plate
    p16: bg("#f6d9c4") + ground(50, "#fffaf0") +
      steam(13, 22) +
      `<path d="M23 36 Q13 34 11 25 L15.5 24 Q17 31 24 32" fill="#8fb9d9" ${S}/>` +
      `<path d="M50 30 Q59 30 59 37 Q59 44 49 44" ${L}/>` +
      `<ellipse cx="36" cy="37" rx="16" ry="13" fill="#8fb9d9" ${S}/><path d="M21 38 H51" stroke="#fffaf0" stroke-width="2.4"/>` +
      `<ellipse cx="36" cy="37" rx="16" ry="13" ${L}/>` +
      `<ellipse cx="36" cy="24" rx="8" ry="3" fill="#8fb9d9" ${S}/><circle cx="36" cy="19.5" r="2.4" fill="#f2c66d" ${T}/>` +
      `<ellipse cx="75" cy="51" rx="16" ry="4" fill="#fffaf0" ${S}/>` +
      `<path d="M63 49 Q63 37 75 37 Q87 37 87 49 Z" fill="#f0c27a" ${S}/>` +
      `<path d="M64 44.5 H86" stroke="#e0715c" stroke-width="2.6"/><path d="M66 41 Q75 35.5 84 41" fill="none" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M63 49 Q63 37 75 37 Q87 37 87 49 Z" ${L}/>`,

    // By the Pond: a mossy stone, a lily pad and the reeds
    p17: bg("#dcecc8") +
      `<ellipse cx="48" cy="48" rx="46" ry="14" fill="#8fc7d4" ${S}/>` +
      `<path d="M40 52 q4 -2.4 8 0 M52 56 q4 -2.4 8 0" fill="none" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<ellipse cx="15" cy="43" rx="11" ry="7" fill="#b9b3aa" ${S}/><path d="M6 41 Q10 36 16 36 Q22 36 24 40 Q18 39 14 41 Q10 42 6 41 Z" fill="#8fcf6e"/>` +
      `<ellipse cx="38" cy="48" rx="11" ry="4.2" fill="#8fcf6e" ${T}/><path d="M38 48 L49 46 L49.4 49.4 Z" fill="#8fc7d4"/>` +
      `<circle cx="34" cy="45.5" r="3.2" fill="#f2b8b0" ${T}/><circle cx="34" cy="45.5" r="1.2" fill="#f2c66d"/>` +
      `<path d="M74 50 V22 M80 50 V14 M86 50 V20 M70 50 Q66 38 62 34 M90 50 Q94 40 94 34" ${L}/>` +
      `<rect x="72" y="22" width="4" height="11" rx="2" fill="#8a5a3c" ${T}/><rect x="78" y="14" width="4" height="12" rx="2" fill="#8a5a3c" ${T}/><rect x="84" y="20" width="4" height="11" rx="2" fill="#8a5a3c" ${T}/>`,

    // Autumn Walk: an acorn and falling leaves
    p18: bg("#f3dcae") + ground(54, "#c99560") +
      `<path d="M30 21 Q30 16 33 14" ${L}/>` +
      `<path d="M20 31 H40 Q40 47 30 49 Q20 47 20 31 Z" fill="#c9774f" ${S}/>` +
      `<path d="M17 31 Q17 21 30 21 Q43 21 43 31 Z" fill="#8a5a3c" ${S}/>` +
      `<path d="M0 -8 Q7 0 0 8 Q-7 0 0 -8 Z" transform="translate(62 18) rotate(35)" fill="#e0715c" ${T}/><path d="M0 -8 V8" transform="translate(62 18) rotate(35)" fill="none" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="M0 -7 Q6 0 0 7 Q-6 0 0 -7 Z" transform="translate(80 34) rotate(-40)" fill="#f2c66d" ${T}/><path d="M0 -7 V7" transform="translate(80 34) rotate(-40)" fill="none" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="M0 -7 Q6 0 0 7 Q-6 0 0 -7 Z" transform="translate(58 42) rotate(70)" fill="#e9a46a" ${T}/><path d="M0 -7 V7" transform="translate(58 42) rotate(70)" fill="none" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="M0 -6 Q5 0 0 6 Q-5 0 0 -6 Z" transform="translate(84 58) rotate(80)" fill="#e0715c" ${T}/><path d="M0 -6 Q5 0 0 6 Q-5 0 0 -6 Z" transform="translate(12 58) rotate(-70)" fill="#f2c66d" ${T}/>`,

    // Market Day: a fruit stall under a scalloped awning, with a pineapple
    p19: bg("#d7e8f5") + ground(54, "#e2c79c") +
      `<path d="M14 24 V54 M82 24 V54" fill="none" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="M8 12 H88 V22 Q83 29 78 22 Q73 29 68 22 Q63 29 58 22 Q53 29 48 22 Q43 29 38 22 Q33 29 28 22 Q23 29 18 22 Q13 29 8 22 Z" fill="#e0715c" ${S}/>` +
      `<path d="M66 26 L69 20 L71 26 L74 21 L74 27 Z" fill="#8fcf6e" ${T}/><ellipse cx="70" cy="33" rx="5.4" ry="7.4" fill="#f2c66d" ${S}/><path d="M66.5 30 L73.5 36 M73.5 30 L66.5 36" fill="none" stroke="${OL}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<circle cx="22" cy="36.5" r="4" fill="#e0715c" ${T}/><circle cx="30" cy="36.5" r="4" fill="#e0715c" ${T}/><circle cx="26" cy="31" r="4" fill="#e0715c" ${T}/>` +
      `<circle cx="42" cy="36.5" r="4" fill="#e9a46a" ${T}/><circle cx="50" cy="36.5" r="4" fill="#e9a46a" ${T}/><circle cx="46" cy="31" r="4" fill="#e9a46a" ${T}/>` +
      `<rect x="10" y="40" width="76" height="14" rx="1.5" fill="#d9a066" ${S}/><path d="M10 45 H86" fill="none" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>`,

    // Birthday Party: a cake with candles and a balloon
    p20: bg("#f6d9c4") + ground(54, "#fffaf0") +
      `<path d="M78 33 Q73 42 80 54" fill="none" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<ellipse cx="78" cy="21" rx="9" ry="11" fill="#8fb9d9" ${S}/><path d="M76 32 H80 L78 34.5 Z" fill="#8fb9d9" ${T}/>` +
      `<path d="M74 15 Q75 12 78 11" fill="none" stroke="#fffaf0" stroke-width="2" stroke-linecap="round"/>` +
      `<ellipse cx="40" cy="54" rx="27" ry="3.5" fill="#fffaf0" ${S}/>` +
      `<rect x="20" y="32" width="40" height="20" rx="2" fill="#f0c27a" ${S}/>` +
      `<path d="M20 35 Q20 30 24 30 H56 Q60 30 60 35 Q55 40 50 35 Q45 40 40 35 Q35 40 30 35 Q25 40 20 35 Z" fill="#fffaf0" ${S}/>` +
      dots([[25, 45], [33, 42], [41, 47], [49, 43], [55, 47]], "#e0715c", 1.3) + dots([[29, 48], [37, 45], [45, 44], [52, 49]], "#8fb9d9", 1.3) +
      `<rect x="28.5" y="20" width="3" height="10" rx="1" fill="#8fb9d9" ${T}/><rect x="38.5" y="20" width="3" height="10" rx="1" fill="#e0715c" ${T}/><rect x="48.5" y="20" width="3" height="10" rx="1" fill="#8fcf6e" ${T}/>` +
      `<path d="M30 13 Q33 17 30 19 Q27 17 30 13 Z M40 13 Q43 17 40 19 Q37 17 40 13 Z M50 13 Q53 17 50 19 Q47 17 50 13 Z" fill="#f2c66d"/>`,

    // The Library: a full bookshelf and a stack of books
    p21: bg("#eadfc4") + ground(58, "#c99560") +
      `<rect x="8" y="6" width="50" height="52" rx="2" fill="#c9774f" ${S}/>` +
      `<rect x="12" y="10" width="42" height="20" fill="#8a5a3c" ${T}/><rect x="12" y="34" width="42" height="20" fill="#8a5a3c" ${T}/>` +
      `<rect x="14" y="14" width="6" height="16" fill="#e0715c" ${T}/><rect x="20" y="12" width="5" height="18" fill="#f2c66d" ${T}/><rect x="25" y="15" width="6" height="15" fill="#8fb9d9" ${T}/>` +
      `<rect x="31" y="13" width="5" height="17" fill="#8fcf6e" ${T}/><rect x="36" y="16" width="6" height="14" fill="#fffaf0" ${T}/><rect x="44" y="15" width="5" height="15" transform="rotate(14 49 30)" fill="#e9a46a" ${T}/>` +
      `<rect x="14" y="37" width="5" height="17" fill="#8fb9d9" ${T}/><rect x="19" y="39" width="6" height="15" fill="#e9a46a" ${T}/><rect x="25" y="36" width="5" height="18" fill="#e0715c" ${T}/>` +
      `<rect x="30" y="38" width="6" height="16" fill="#f2c66d" ${T}/><rect x="36" y="40" width="5" height="14" fill="#8fcf6e" ${T}/><rect x="41" y="37" width="6" height="17" fill="#fffaf0" ${T}/>` +
      `<rect x="68" y="50" width="22" height="8" rx="1" fill="#8fb9d9" ${S}/><rect x="70" y="42" width="19" height="8" rx="1" fill="#e0715c" ${S}/><rect x="66" y="34" width="24" height="8" rx="1" fill="#f2c66d" ${S}/>` +
      `<path d="M70 38 H86 M72 46 H87 M70 54 H88" stroke="#fffaf0" stroke-width="1.4"/>`,

    // Knitting Night: a ball of yarn with needles, and a scarf
    p22: bg("#f3c9a0") + ground(58, "#c99560") +
      `<path d="M46 46 Q60 40 70 47 Q80 53 90 45 V55 Q80 63 70 57 Q60 51 48 56 Z" fill="#8fb9a8" ${S}/>` +
      `<path d="M90 55 l2 4 M86 57.5 l1.4 4.4 M90 45 l3 -2 M90 49 l4 -1" fill="none" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<circle cx="32" cy="40" r="16" fill="#e0715c" ${S}/>` +
      `<path d="M19 33 Q32 28 45 36 M17 42 Q32 37 48 46 M22 51 Q33 45 42 55 M24 27 Q22 40 28 55" fill="none" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="M44 14 L24 52 M22 14 L42 52" fill="none" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<circle cx="44" cy="13" r="2.8" fill="#f2c66d" ${T}/><circle cx="22" cy="13" r="2.8" fill="#f2c66d" ${T}/>`,

    // Fruit Picking: an apple tree with a ladder, and a full basket
    p23: bg("#d7e8f5") + ground(54, "#b9d89a") +
      `<rect x="20" y="30" width="8" height="24" fill="#8a5a3c" ${S}/>` +
      `<circle cx="24" cy="22" r="18" fill="#8fcf6e" ${S}/>` +
      `<circle cx="16" cy="18" r="2.8" fill="#e0715c" ${T}/><circle cx="28" cy="12" r="2.8" fill="#e0715c" ${T}/><circle cx="32" cy="26" r="2.8" fill="#e0715c" ${T}/><circle cx="18" cy="30" r="2.8" fill="#e0715c" ${T}/>` +
      `<path d="M38 54 L44 12 M48 54 L54 12 M39.5 44 H49.5 M41 34 H51 M42.5 24 H52.5" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="M68 40 Q77 26 86 40" fill="none" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<circle cx="71" cy="39" r="4" fill="#e0715c" ${T}/><circle cx="78" cy="37.5" r="4" fill="#e0715c" ${T}/><circle cx="85" cy="39" r="4" fill="#e0715c" ${T}/>` +
      `<path d="M64 40 H90 L86 54 H68 Z" fill="#d9a066" ${S}/><path d="M66 46 H88" fill="none" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>`,

    // Music Lesson: piano keys and a musical note
    p24: bg("#fbe9b8") + ground(54, "#c99560") +
      `<rect x="8" y="22" width="64" height="9" rx="2" fill="#c9774f" ${S}/>` +
      `<rect x="8" y="31" width="64" height="23" fill="#fffaf0" ${S}/>` +
      `<path d="M16 31 V54 M24 31 V54 M32 31 V54 M40 31 V54 M48 31 V54 M56 31 V54 M64 31 V54" fill="none" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<rect x="13.5" y="31" width="5" height="13" fill="#7a5a44"/><rect x="21.5" y="31" width="5" height="13" fill="#7a5a44"/><rect x="37.5" y="31" width="5" height="13" fill="#7a5a44"/><rect x="45.5" y="31" width="5" height="13" fill="#7a5a44"/><rect x="53.5" y="31" width="5" height="13" fill="#7a5a44"/>` +
      `<path d="M87 38 V12 Q93 16 93 24" ${L}/><ellipse cx="83" cy="38.5" rx="5" ry="3.8" transform="rotate(-20 83 38.5)" fill="#e0715c" ${S}/>` +
      `<path d="M80 14 V4" fill="none" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="77.4" cy="14.5" rx="3" ry="2.3" transform="rotate(-20 77.4 14.5)" fill="#8fb9d9" ${T}/>`,

    // Our Pets: paw prints, a bone and a full food bowl
    p25: bg("#dcecc8") + ground(56, "#e2c79c") +
      `<ellipse cx="22" cy="20" rx="5" ry="4.2" fill="#c9774f" ${T}/>` + dots([[16, 14], [20.5, 11], [25.5, 11], [29, 15]], "#c9774f", 2) +
      `<ellipse cx="44" cy="12" rx="5" ry="4.2" fill="#c9774f" ${T}/>` + dots([[38, 6], [42.5, 3], [47.5, 3], [51, 7]], "#c9774f", 2) +
      `<circle cx="14" cy="45" r="3.6" fill="#fffaf0" ${S}/><circle cx="14" cy="51" r="3.6" fill="#fffaf0" ${S}/><circle cx="38" cy="45" r="3.6" fill="#fffaf0" ${S}/><circle cx="38" cy="51" r="3.6" fill="#fffaf0" ${S}/>` +
      `<rect x="14" y="44.5" width="24" height="7" fill="#fffaf0"/><path d="M15 44.5 H37 M15 51.5 H37" ${L}/>` +
      `<path d="M58 40 Q71 34 84 40 Z" fill="#c9774f" ${T}/>` + dots([[63, 39], [68, 37.5], [74, 37.5], [79, 39]], "#8a5a3c", 1.4) +
      `<path d="M54 40 H88 L84 56 H58 Z" fill="#e0715c" ${S}/><path d="M56 45 H86" stroke="#fffaf0" stroke-width="2.4"/><path d="M54 40 H88 L84 56 H58 Z" ${L}/>`,

    // The Train Ride: a little steam engine heading for a tunnel
    p26: bg("#d7e8f5") + ground(52, "#b9d89a") + `<path d="M0 56 H96" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="M2 52 V32 A13 13 0 0 1 28 32 V52 Z" fill="#b9b3aa" ${S}/><path d="M7 52 V35 A8 8 0 0 1 23 35 V52 Z" fill="#4f6d8f" ${S}/>` +
      `<circle cx="46" cy="13" r="5" fill="#fffaf0" ${S}/><circle cx="55" cy="8" r="4" fill="#fffaf0" ${S}/><circle cx="63" cy="5" r="3" fill="#fffaf0" ${S}/>` +
      `<rect x="40" y="20" width="7" height="11" fill="#7a5a44" ${S}/>` +
      `<path d="M36 40 L30 49 H36 Z" fill="#b9b3aa" ${S}/>` +
      `<rect x="36" y="31" width="40" height="16" rx="3" fill="#e0715c" ${S}/>` +
      `<rect x="64" y="18" width="20" height="29" rx="2" fill="#e0715c" ${S}/><path d="M62 18 H86" fill="none" stroke="${OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<rect x="68" y="22" width="12" height="9" rx="1.5" fill="#fffaf0" ${T}/>` +
      `<circle cx="46" cy="48" r="6" fill="#7a5a44" ${S}/><circle cx="60" cy="48" r="6" fill="#7a5a44" ${S}/><circle cx="76" cy="48" r="6" fill="#7a5a44" ${S}/>` +
      dots([[46, 48], [60, 48], [76, 48]], "#b9b3aa", 2),

    // Spring Cleaning: a bucket of bubbles, a broom and a blossom branch
    p27: bg("#dfeadf") + ground(56, "#e2c79c") +
      `<path d="M0 12 Q14 8 26 16" ${L}/>` +
      `<circle cx="7" cy="9" r="3.2" fill="#f2b8b0" ${T}/><circle cx="16" cy="9" r="3.2" fill="#f2b8b0" ${T}/><circle cx="25" cy="15" r="3.2" fill="#f2b8b0" ${T}/>` + dots([[7, 9], [16, 9], [25, 15]], "#f2c66d", 1) +
      `<path d="M26 34 Q36 22 46 34" ${L}/>` +
      `<circle cx="29" cy="30" r="4" fill="#fffaf0" ${T}/><circle cx="37" cy="26" r="5" fill="#fffaf0" ${T}/><circle cx="44" cy="30" r="3.4" fill="#fffaf0" ${T}/>` +
      `<path d="M22 34 H50 L46 56 H26 Z" fill="#8fb9d9" ${S}/><path d="M23.5 40 H48.5" stroke="#fffaf0" stroke-width="2.4"/><path d="M22 34 H50 L46 56 H26 Z" ${L}/>` +
      `<path d="M64 6 L74 40" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M64 6 L74 40" stroke="#d9a066" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M66 40 H82 L88 56 H60 Z" fill="#f2c66d" ${S}/><path d="M66 45 H83" fill="none" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M66 50 L64 56 M72 50 L71.5 56 M78 50 L79 56 M83 50 L85 56" fill="none" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/>`,

    // Harvest Supper: a warm pie, and wheat in a jug on the table
    p28: bg("#f3dcae") + ground(50, "#c9774f") +
      steam(30, 30) + steam(38, 28) +
      `<path d="M72 30 L66 10 M75 30 V8 M78 30 L84 10" fill="none" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<ellipse cx="66" cy="9" rx="2.4" ry="5" transform="rotate(-16 66 9)" fill="#f2c66d" ${T}/><ellipse cx="75" cy="7" rx="2.4" ry="5" fill="#f2c66d" ${T}/><ellipse cx="84" cy="9" rx="2.4" ry="5" transform="rotate(16 84 9)" fill="#f2c66d" ${T}/>` +
      `<path d="M66 50 V34 Q66 30 70 30 H80 Q84 30 84 34 V50 Z" fill="#8fb9a8" ${S}/><path d="M84 35 Q90 35 90 40 Q90 45 84 45" ${L}/>` +
      `<path d="M14 46 H54 L50 53 H18 Z" fill="#8fb9d9" ${S}/>` +
      `<path d="M16 46 Q34 30 52 46 Z" fill="#f0c27a" ${S}/><path d="M28 41 L30 43 M34 38.5 V41.5 M40 41 L38 43" fill="none" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>`,

    // Art Class: a palette of paints and a brush
    p29: bg("#eadfc4") +
      `<path d="M10 34 Q10 12 38 12 Q64 12 64 30 Q64 40 54 38 Q46 37 46 45 Q46 54 34 54 Q10 54 10 34 Z" fill="#d9a066" ${S}/>` +
      `<circle cx="52" cy="25" r="3.4" fill="#eadfc4" ${T}/>` +
      `<circle cx="22" cy="26" r="4.4" fill="#e0715c" ${T}/><circle cx="35" cy="21" r="4.4" fill="#f2c66d" ${T}/><circle cx="21" cy="40" r="4.4" fill="#8fb9d9" ${T}/><circle cx="33" cy="45" r="4.4" fill="#8fcf6e" ${T}/>` +
      `<g transform="rotate(30 80 32)"><rect x="77" y="4" width="6" height="34" rx="3" fill="#e0715c" ${S}/><rect x="77" y="38" width="6" height="7" fill="#b9b3aa" ${S}/>` +
      `<path d="M77 45 H83 Q84 54 80 59 Q76 54 77 45 Z" fill="#8fb9d9" ${S}/></g>`,

    // Stargazing: a telescope on the hill under the moon and stars
    p30: bg("#4f6d8f") + star(10, 10, 3, "#f6dc8e") + star(30, 20, 2.6, "#f6dc8e") + star(50, 8, 3.4, "#f6dc8e") + star(62, 26, 2.4, "#f6dc8e") + star(90, 34, 2.6, "#f6dc8e") +
      `<path d="M14 30 L26 26" stroke="#f6dc8e" stroke-width="1.6" stroke-linecap="round"/>` +
      `<circle cx="80" cy="15" r="8" fill="#f6dc8e" ${S}/>` + dots([[77, 13], [82, 18]], "#e9cf78", 1.6) +
      `<path d="M0 50 Q30 36 60 46 Q80 52 96 46 V64 H0 Z" fill="#5f8d80" ${S}/>` +
      `<path d="M40 40 L33 53 M40 40 L47 53 M40 40 V53" ${L}/>` +
      `<g transform="rotate(-32 40 38)"><rect x="28" y="34.5" width="24" height="7" rx="2" fill="#f2c66d" ${S}/><rect x="51" y="33" width="4.5" height="10" rx="1" fill="#e9a46a" ${T}/></g>`,
  };

  let n = 0;
  function svg(id, off) {
    if (!P[id]) return "";
    const c = "bpc" + (++n);   // each copy clips to its own rounded card, so ids never clash
    return `<svg class="bp${off ? " bp-off" : ""}" viewBox="0 0 96 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">` +
      `<defs><clipPath id="${c}"><rect width="96" height="64" rx="7"/></clipPath></defs><g clip-path="url(#${c})">${P[id]}</g>` +
      `<rect class="bp-edge" x="1.25" y="1.25" width="93.5" height="61.5" rx="6" fill="none" stroke="${OL}" stroke-width="2.5"/></svg>`;
  }
  return { svg, has: (id) => !!P[id] };
})();
