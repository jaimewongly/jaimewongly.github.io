/* Cozy Arcade Museum: the Bug Zoo's giant tree (museum.html#bugzoo), the art and the layout (update 2, 2026-12-27).
 *
 * Jaime's approved mock-up (the "bug zoo giant tree"), done for real. A cutaway of one huge tree, bottom to top:
 *   the Roots   the soil in layers, the tree's roots running down from the trunk's own feet, burrows, a buried acorn,
 *               a worm, an ammonite, and an underground spring in a clean rock basin at the very bottom;
 *   the Forest floor   moss, ferns, mushrooms, fallen leaves and a mossy log with a snail, round the trunk's foot,
 *               where the trunk flares out into its root buttresses (Jaime: no "wacky" join);
 *   the Trunk   bark, a big hollow, knotholes, shelf fungus and two side branches;
 *   the Treetop the crown, blossoms, vines and, above it, the night sky, the moon and fireflies (light dots).
 * The room OPENS AT THE BOTTOM and you climb up (Jaime, 2026-12-27): the treetop is saved for last.
 * Every beetle is Beetle Match's own drawing (../beetle-match/img/beetles/<id>.svg), placed over the scene as a button
 * by js/museum-bugzoo.js. Nothing in this file moves: the scene is one still picture, and the few things that move
 * (fireflies, the playthings) are small pictures of their own laid over it (TOYS), so a frame stays cheap.
 * House style: flat colours, one ink outline (#7a4e32), no gradients or blur; light is flat see-through rings.
 * No other bugs here: beetles and fireflies (which are beetles), plus a snail and a worm.
 *
 * MUSEUM_BUGTREE = { W, H, ZONES, SPOTS, spot(id), scene(o), TOYS, WELCOME, shadeAt(id) }
 *   scene(o)  the still picture, an <svg> string; o.counts { roots: [got, of], ... } for the zone signs
 *   SPOTS     id -> [zone, x, y, size, turn (deg, 0 = head up), walk-in heading (deg) or null, ground]
 *   TOYS      the playthings' own small pictures: [{ id, x, y, w, h, svg, label }] in scene units */
(function () {
  "use strict";
  const INK = "#7a4e32", W = 390, HO = 2960;
  // ---- the tree grows (update 3, 2026-12-30: room for 100 beetles). The scene is still DRAWN in the first tree's
  // coordinates (0..HO); remap() then opens a gap at each GAPS height, moving everything below it down, and the
  // things that grow across a gap (the trunk, the big limb, the far trees, the soil) simply grow longer. What fills a
  // gap is drawn in the NEW coordinates and wrapped in NS() so remap() leaves it alone. Y(old y) -> new y.
  const GAPS = [[640, 560], [1545, 620], [1960, 240], [2550, 110]];
  const Y = (y) => { let o = y; for (const [g, d] of GAPS) if (y > g) o += d; return o; };
  // a new y back to the old drawing's y (null: inside a gap, where the old drawing has nothing)
  const INV = (y) => { let o = y; for (const [g, d] of GAPS) { const at = Y(g); if (y > at + d) o -= d; else if (y > at) return null; } return o; };
  const H = Y(HO);
  const NS = (svg) => `<!--N-->${svg}<!--/N-->`;
  const r1 = (n) => Math.round(n * 10) / 10;
  const S = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let UID = 0; const uid = (p) => "bt" + p + (++UID);
  const circ = (x, y, r, fill, w) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}"${w ? " " + S(w) : ""}/>`;
  const ell = (x, y, rx, ry, fill, w, rot) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${fill}"${w ? " " + S(w) : ""}${rot ? ` transform="rotate(${r1(rot)} ${r1(x)} ${r1(y)})"` : ""}/>`;
  const path = (d, fill, w) => `<path d="${d}" fill="${fill}"${w ? " " + S(w) : ""}/>`;
  const line = (d, col = INK, w = 2, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op ? ` opacity="${op}"` : ""}/>`;
  const poly = (pts, close = true) => "M" + pts.map((p) => r1(p[0]) + "," + r1(p[1])).join(" L") + (close ? " Z" : "");
  function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const bez = (p, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
  const along = (p, t) => { const a = bez(p, Math.max(0, t - .01)), b = bez(p, Math.min(1, t + .01)); return Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI; };

  // ---------------- colours ----------------
  const BARK = "#a06d4b", BARK2 = "#87583a", BARK3 = "#bb8a62", GROOVE = "#86573a", GROOVE2 = "#6f4630";
  const LEAF = "#67b46f", LEAF2 = "#519d5d", LEAF3 = "#86c97f", BACK = "#4f9463", BACK2 = "#437f55";
  const SKY = "#33416e", SKY2 = "#3b4a7b", SKY3 = "#44548a";
  const MOSS = "#a8d07c", MOSS2 = "#93c069", LIP = "#8fbf66";
  const SOIL = ["#bf855a", "#cc9668", "#d8aa7c", "#c9b8a4"], DEN = "#8f5d3e", DEN2 = "#a36d49";
  const WATER = "#8fcfe3", WATER2 = "#7cbfd6", FOAM = "#d6f1f8";

  // ---------------- the zones (y: where each starts; foot: where its view ends, climbing up) ----------------
  const ZONES = [
    { id: "roots", name: "Roots", sign: "THE ROOTS", y: Y(2062), foot: H },
    { id: "floor", name: "Forest floor", sign: "FOREST FLOOR", y: Y(1772), foot: Y(2140) },
    { id: "trunk", name: "Trunk", sign: "THE TRUNK", y: Y(1000), foot: Y(1790) },
    { id: "top", name: "Treetop", sign: "TREETOP", y: 0, foot: Y(1010) },
  ];

  // ---------------- the tree's shape ----------------
  const xl = (y) => 150 - (y - 930) * .012, xr = (y) => 240 + (y - 930) * .014;
  const GROUND = 2062;   // the front edge of the forest floor: the trunk's feet stand on it and the cutaway starts there
  const LIMB = {
    C: [[196, 998], [200, 800], [184, 600], [196, 330]],
    L: [[176, 998], [142, 860], [110, 780], [62, 700]],
    R: [[216, 998], [252, 860], [288, 780], [330, 700]],
    UL: [[192, 610], [152, 548], [122, 505], [80, 468]],
    UR: [[196, 600], [240, 540], [270, 496], [304, 458]],
    TW: [[200, 290], [202, 250], [206, 215], [207, 192]],
    SL: [[162, 1172], [110, 1150], [60, 1120], [18, 1090]],
    SR: [[238, 1522], [290, 1500], [330, 1480], [374, 1452]],
    // the roots go on from the trunk's three feet (same middles and widths), down and outwards
    RL: [[63, GROUND - 2], [52, 2140], [24, 2220], [-8, 2290]],
    RC: [[195, GROUND - 2], [201, 2280], [174, 2520], [190, 2790]],
    RR: [[327, GROUND - 2], [340, 2150], [372, 2230], [402, 2280]],
    R4: [[188, 2290], [150, 2320], [104, 2350], [52, 2368]],
    R5: [[202, 2200], [246, 2252], [300, 2300], [352, 2330]],
  };
  // the trunk's outline: down the left side, flaring into three root buttresses at the ground, up the right side.
  // FEET: where each buttress meets the ground (the roots carry on from there); the gaps between are little arches.
  const FEET = [[30, 96], [158, 232], [294, 360]];
  function trunkD() {
    let d = `M${r1(xl(900))},900`;
    for (let y = 906; y <= 1900; y += 6) d += ` L${r1(xl(y))},${y}`;
    d += ` C${r1(xl(1900) - 2)},1985 80,${GROUND - 10} ${FEET[0][0]},${GROUND}`;
    d += ` L${FEET[0][1]},${GROUND} C102,${GROUND - 30} 116,${GROUND - 44} 127,${GROUND - 44} C138,${GROUND - 44} 152,${GROUND - 30} ${FEET[1][0]},${GROUND}`;
    d += ` L${FEET[1][1]},${GROUND} C238,${GROUND - 30} 252,${GROUND - 44} 263,${GROUND - 44} C274,${GROUND - 44} 288,${GROUND - 30} ${FEET[2][0]},${GROUND}`;
    d += ` L${FEET[2][1]},${GROUND} C310,${GROUND - 10} ${r1(xr(1900) + 2)},1985 ${r1(xr(1900))},1900`;
    for (let y = 1894; y >= 900; y -= 6) d += ` L${r1(xr(y))},${y}`;
    return d + " Z";
  }
  // the same outline without the feet's bottom edges (those run on into the roots, so no line is drawn there)
  function trunkEdge() {
    let d = `M${r1(xl(1004))},1004`;
    for (let y = 1010; y <= 1900; y += 6) d += ` L${r1(xl(y))},${y}`;
    d += ` C${r1(xl(1900) - 2)},1985 80,${GROUND - 10} ${FEET[0][0]},${GROUND}`;
    d += ` M${FEET[0][1]},${GROUND} C102,${GROUND - 30} 116,${GROUND - 44} 127,${GROUND - 44} C138,${GROUND - 44} 152,${GROUND - 30} ${FEET[1][0]},${GROUND}`;
    d += ` M${FEET[1][1]},${GROUND} C238,${GROUND - 30} 252,${GROUND - 44} 263,${GROUND - 44} C274,${GROUND - 44} 288,${GROUND - 30} ${FEET[2][0]},${GROUND}`;
    d += ` M${FEET[2][1]},${GROUND} C310,${GROUND - 10} ${r1(xr(1900) + 2)},1985 ${r1(xr(1900))},1900`;
    for (let y = 1894; y >= 1004; y -= 6) d += ` L${r1(xr(y))},${y}`;
    return d;
  }
  // the trunk's left and right edge at a height (the flare included), for the bark lines
  function edgeAt(y) {
    if (y <= 1900) return [xl(y), xr(y)];
    const t = ss(1900, GROUND, y);
    return [xl(1900) + (FEET[0][0] + 20 - xl(1900)) * Math.pow(t, 2.2), xr(1900) + (FEET[2][1] - 20 - xr(1900)) * Math.pow(t, 2.2)];
  }

  // ---------------- the beetles: where each lives ----------------
  // [zone, x, y, size, turn, walk-in heading (null: the way it faces), on]  on: what it stands on, for its unfound shade
  // (leaf, bark, sky, moss, soil, den, water). A spot on a limb: [zone, limb, t, size, extra turn, heading, on].
  const SPOTS = {
    // ---- the treetop (16)
    firefly: ["top", 207, 176, 40, 0, null, "sky"],
    golden: ["top", 168, 322, 44, -8, 60, "leaf"], glorious: ["top", 224, 346, 42, 12, null, "leaf"],
    ladybird: ["top", 56, 452, 32, -15, null, "leaf"], "ladybird-pink": ["top", 98, 434, 32, 20, null, "leaf"], "ladybird-lemon": ["top", 82, 490, 32, 5, null, "leaf"],
    "ladybird-twin": ["top", 288, 438, 32, -10, null, "leaf"], "ladybird-cream": ["top", 332, 458, 32, 18, null, "leaf"], "ladybird-eyed": ["top", 302, 494, 32, 0, null, "leaf"],
    christmas: ["top", 50, 694, 42, -10, null, "leaf"], "silver-chafer": ["top", 94, 724, 40, 15, null, "leaf"],
    japanese: ["top", 334, 690, 40, 10, null, "leaf"], "ladybird-steel": ["top", 298, 728, 32, -12, null, "leaf"],
    elephant: ["top", "C", .42, 52, 0, null, "bark"], "net-winged": ["top", "L", .5, 40, 0, null, "bark"], "five-horned": ["top", "R", .64, 40, 0, null, "bark"],
    // ---- the trunk (16)
    click: ["trunk", 222, 1072, 38, 8, null, "bark"], "rainbow-stag": ["trunk", 168, 1138, 44, -8, null, "bark"],
    stag: ["trunk", 198, 1240, 44, 0, null, "den"], "mirror-stag": ["trunk", 236, 1318, 42, 10, null, "bark"], rosalia: ["trunk", 162, 1322, 44, -10, null, "bark"],
    "giraffe-stag": ["trunk", "SL", .42, 48, 0, null, "bark"], cardinal: ["trunk", "SL", .8, 36, 0, null, "bark"],
    violin: ["trunk", 168, 1424, 42, -5, null, "bark"], hercules: ["trunk", 280, 1374, 50, 0, 90, "bark"],
    harlequin: ["trunk", 214, 1464, 48, 6, null, "bark"], jewel: ["trunk", 166, 1530, 38, -6, null, "bark"],
    rhino: ["trunk", "SR", .55, 46, 0, null, "bark"], "jewel-spotted": ["trunk", 234, 1578, 38, 8, null, "bark"],
    "starry-sky": ["trunk", 188, 1620, 44, -4, null, "bark"], atlas: ["trunk", 116, 1626, 48, 0, -90, "bark"], goliath: ["trunk", 222, 1700, 52, 0, null, "bark"],
    // ---- the forest floor (14)
    fungus: ["floor", 110, 1808, 32, 20, 90, "moss"], "giraffe-weevil": ["floor", 28, 1868, 40, -10, null, "moss"],
    tortoise: ["floor", 100, 1866, 38, 6, null, "moss"], colorado: ["floor", 62, 1924, 36, 10, null, "moss"], tiger: ["floor", 24, 1990, 40, 28, null, "moss"],
    weevil: ["floor", 96, 1972, 34, -8, null, "moss"], picasso: ["floor", 296, 1812, 40, 8, null, "moss"], fiddler: ["floor", 352, 1858, 38, -6, null, "moss"],
    "pie-dish": ["floor", 290, 1880, 38, 0, null, "moss"], "tortoise-target": ["floor", 368, 1994, 38, 0, null, "moss"],
    "frog-legged": ["floor", 340, 1808, 44, 12, null, "moss"], milkweed: ["floor", 318, 2000, 36, 0, null, "moss"], sun: ["floor", 127, 2036, 30, 0, null, "moss"],
    "tortoise-teddy": ["floor", 306, 1926, 36, 84, 90, "bark"],
    // ---- the roots (14)
    dung: ["roots", 88, 2182, 42, 84, 90, "den"], scarab: ["roots", 154, 2192, 40, -20, null, "den"],
    rove: ["roots", "RR", .4, 38, 0, null, "bark"], "violet-ground": ["roots", 262, 2150, 40, 70, null, "soil"], "rainbow-scarab": ["roots", 28, 2362, 42, 0, null, "soil"],
    cockchafer: ["roots", 150, 2420, 44, -6, null, "soil"], bombardier: ["roots", 356, 2416, 38, -10, null, "soil"],
    burying: ["roots", 78, 2470, 40, 70, 90, "den"], "acorn-weevil": ["roots", 252, 2470, 38, -70, null, "den"],
    ironclad: ["roots", 272, 2600, 44, 0, null, "soil"], "desert-blue": ["roots", 106, 2600, 42, -8, null, "soil"],
    trilobite: ["roots", 44, 2716, 42, 8, null, "soil"], diving: ["roots", 252, 2880, 44, 74, 90, "water"], whirligig: ["roots", 128, 2836, 32, 0, null, "water"],
    // ---- update 3: forty more, in the grown tree's own coordinates (the 8th item, true)
    // the new treetop (14): flower and leaf beetles on the new clumps, two on the new branches
    "rose-chafer": ["top", 54, 692, 40, -10, null, "leaf", true], dogbane: ["top", 94, 714, 34, 15, null, "leaf", true], "flower-gralli": ["top", 196, 714, 42, 0, null, "leaf", true],
    checkered: ["top", 304, 690, 34, 10, null, "leaf", true], asparagus: ["floor", 306, 3362, 32, -12, null, "moss", true],
    rosemary: ["floor", 314, 3246, 34, 10, null, "moss", true], headlight: ["top", "NL1", .55, 34, 0, null, "bark", true], lily: ["floor", 366, 3146, 32, 0, null, "moss", true],
    figeater: ["top", 56, 982, 40, -8, null, "leaf", true], calligrapher: ["top", 196, 962, 32, 12, null, "leaf", true], malachite: ["top", "NR2", .34, 30, 0, null, "bark", true], "tortoise-palmetto": ["top", 94, 864, 36, 0, null, "leaf", true],
    "tortoise-green": ["top", 332, 1076, 38, 0, null, "leaf", true], "tortoise-spotted": ["top", 300, 1100, 34, 10, null, "leaf", true],
    // the new stretch of trunk (13): wood borers and longhorns, a hollow for the hermit, three on the new branches
    titan: ["trunk", 196, 2162, 52, 0, null, "bark", true], wallace: ["trunk", 168, 2246, 44, -6, null, "bark", true], "golden-jewel": ["trunk", 228, 2236, 34, 10, null, "bark", true],
    hermit: ["trunk", 196, 2342, 34, 0, null, "den", true], musk: ["trunk", 168, 2430, 38, -8, null, "bark", true], elderberry: ["trunk", 226, 2468, 36, 8, null, "bark", true],
    sabertooth: ["trunk", 176, 2584, 44, -4, null, "bark", true], "bearded-weevil": ["trunk", 218, 2604, 32, 10, null, "bark", true],
    "easter-egg-weevil": ["trunk", 172, 2342, 30, -6, null, "bark", true], "diamond-weevil": ["trunk", "NSR2", .5, 34, 0, null, "bark", true],
    tamamushi: ["trunk", "NSL", .5, 34, 0, null, "bark", true], "golden-stag": ["trunk", "NSR", .52, 38, 0, null, "bark", true], "eastern-hercules": ["trunk", "NSL2", .48, 42, 0, null, "bark", true],
    // the new patch of forest floor (8), with a puddle for the reed beetle
    manticora: ["floor", 36, 3166, 40, 20, null, "moss", true], "splendid-tiger": ["floor", 100, 3184, 32, -30, null, "moss", true], "fog-basking": ["floor", 296, 3174, 36, 0, null, "moss", true],
    "hairy-jewel": ["floor", 356, 3204, 34, 10, null, "moss", true], reed: ["floor", 80, 3254, 30, 12, null, "water", true], bess: ["floor", 332, 3304, 36, -14, null, "moss", true],
    "ground-golden": ["floor", 30, 3334, 34, 10, null, "moss", true], oil: ["floor", 98, 3344, 32, -10, null, "moss", true],
    // the roots (2 in the soil) and the spring (3 more swimmers)
    "june-ten-lined": ["roots", 92, 4024, 40, -10, null, "soil", true], minotaur: ["roots", 300, 4030, 40, 0, null, "den", true],
    "sunburst-diving": ["roots", 76, 4406, 38, -20, null, "water", true], screech: ["roots", 186, 4414, 36, 10, null, "water", true], "silver-water": ["roots", 322, 4398, 40, 20, null, "water", true],
  };
  // the grown tree's new branches (new coordinates)
  const NLIMB = {
    NL1: [[188, 784], [150, 754], [112, 732], [58, 702]], NR1: [[190, 884], [230, 852], [272, 830], [332, 806]],
    NL2: [[190, 1062], [150, 1032], [112, 1012], [60, 990]], NR2: [[192, 1150], [236, 1124], [278, 1104], [330, 1086]],
    NSL: [[150, 2204], [104, 2184], [60, 2154], [14, 2124]], NSR: [[244, 2424], [290, 2404], [330, 2384], [376, 2356]], NSL2: [[148, 2642], [104, 2626], [60, 2604], [16, 2580]], NSR2: [[244, 2700], [292, 2684], [332, 2668], [378, 2640]],
  };
  // where a beetle actually is: [x, y, size, turn]. A spot marked NEW (its 8th item) is in the grown tree's coordinates.
  function spotOld(id) {
    const s = SPOTS[id]; if (!s) return null;
    if (s[7]) { const q = spot(id), y = INV(q[1]); return y == null ? null : [q[0], y, q[2], q[3]]; }
    if (typeof s[1] === "string") { const p = LIMB[s[1]], q = bez(p, s[2]); return [q[0], q[1], s[3], along(p, s[2]) + s[4]]; }
    return [s[1], s[2], s[3], s[4]];
  }
  function spot(id) {
    const s = SPOTS[id]; if (!s) return null;
    if (s[7] && typeof s[1] === "string") { const p = NLIMB[s[1]], q = bez(p, s[2]); return [q[0], q[1], s[3], along(p, s[2]) + s[4]]; }
    if (s[7]) return [s[1], s[2], s[3], s[4]];
    const q = spotOld(id); return [q[0], Y(q[1]), q[2], q[3]];
  }

  // ---------------- drawing helpers (each returns svg text) ----------------
  // a clump of leaves: circles under one outline, each with a darker lower-right half-moon, a light fleck and a vein arc
  function clump(cs, base, dark, light, lw = 3, tex) {
    const id = uid("c");
    let s = cs.map(([x, y, r]) => circ(x, y, r + lw, INK)).join("");
    s += `<clipPath id="${id}">${cs.map(([x, y, r]) => circ(x, y, r, "#000")).join("")}</clipPath><g clip-path="url(#${id})">`;
    cs.forEach(([x, y, r]) => { s += circ(x, y, r, dark) + circ(x - r * .12, y - r * .2, r * .92, base); });
    if (tex) { const xs = cs.map((c) => c[0]), ys = cs.map((c) => c[1]); s += `<rect x="${Math.min(...xs) - 130}" y="${Math.min(...ys) - 130}" width="${Math.max(...xs) - Math.min(...xs) + 260}" height="${Math.max(...ys) - Math.min(...ys) + 260}" fill="url(#${tex})"/>`; }
    if (light) cs.forEach(([x, y, r]) => { s += ell(x - r * .38, y - r * .42, r * .26, r * .15, light, 0, -34); });
    cs.forEach(([x, y, r]) => { const cx = x - r * .1, cy = y - r * .25, R = r * .62, a0 = .5, a1 = 2.0;
      s += line(`M${r1(cx + R * Math.cos(a0))},${r1(cy + R * Math.sin(a0))} A${r1(R)},${r1(R)} 0 0 1 ${r1(cx + R * Math.cos(a1))},${r1(cy + R * Math.sin(a1))}`, dark, 2.4); });
    return s + "</g>";
  }
  // a single leaf: x, y its stalk end, len, ang the way the tip points (radians, 0 = up); the right half a shade darker
  function leaf(x, y, len, ang, fill, dark, w = .42, lw = 2.2) {
    const b = len * w, d = `M0,0 C${r1(b)},${r1(-len * .25)} ${r1(b * .8)},${r1(-len * .75)} 0,${r1(-len)} C${r1(-b * .8)},${r1(-len * .75)} ${r1(-b)},${r1(-len * .25)} 0,0Z`;
    const half = `M0,0 C${r1(b)},${r1(-len * .25)} ${r1(b * .8)},${r1(-len * .75)} 0,${r1(-len)} Z`;
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang * 180 / Math.PI)})">${path(d, fill)}${path(half, dark)}${path(d, "none", lw)}${line(`M0,${r1(-len * .08)} L0,${r1(-len * .8)}`, INK, 1.5)}</g>`;
  }
  // a branch or a root that thins as it goes: bark, a darker right-hand side, a light streak, one outline (none across its start)
  function limb(p, w0, w1, o = {}) {
    const N = 26, L = [], R = [], M = [];
    for (let i = 0; i <= N; i++) { const t = i / N, q = bez(p, t), a = bez(p, Math.max(0, t - .02)), b = bez(p, Math.min(1, t + .02));
      let dx = b[0] - a[0], dy = b[1] - a[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m; const w = (w0 + (w1 - w0) * Math.pow(t, o.k || 1)) / 2;
      L.push([q[0] - dy * w, q[1] + dx * w]); R.push([q[0] + dy * w, q[1] - dx * w]); M.push(q); }
    const cap = `A${r1(w1 / 2)},${r1(w1 / 2)} 0 0 0 ${r1(R[N][0])},${r1(R[N][1])}`;
    const fwd = "M" + L.map((q) => r1(q[0]) + "," + r1(q[1])).join(" L"), back = R.slice().reverse().map((q) => r1(q[0]) + "," + r1(q[1])).join(" L");
    let s = path(`${fwd} ${cap} L${back} Z`, o.fill || BARK);
    s += path(poly(M.map((q, i) => [q[0] * .45 + R[i][0] * .55, q[1] * .45 + R[i][1] * .55]).concat(R.slice().reverse()), true), o.dark || BARK2);
    if (w0 >= 16 && o.grain !== false) s += path(`${fwd} ${cap} L${back} Z`, "url(#btpBark)");
    // matte bark (round 2: no light streak, Jaime found it "suspiciously shiny"): broken grain lines along the limb
    if (o.grain !== false) { const rg = rnd(Math.round(p[0][0] * 31 + p[0][1] * 7 + w0) || 1);
      (w0 >= 16 ? [.2, .38, .7, .86] : [.34, .74]).forEach((f) => { let i = 1 + Math.floor(rg() * 3);
        while (i < N - 1) { const n = 2 + Math.floor(rg() * 5), seg = [];
          for (let j = i; j <= Math.min(N - 1, i + n); j++) { if (Math.hypot(R[j][0] - L[j][0], R[j][1] - L[j][1]) < 7) break; seg.push([L[j][0] + (R[j][0] - L[j][0]) * f, L[j][1] + (R[j][1] - L[j][1]) * f]); }
          if (seg.length > 1) s += line(poly(seg, false), f > .55 ? GROOVE2 : GROOVE, w0 >= 16 ? 1.7 : 1.3);
          i += n + 2 + Math.floor(rg() * 3); } }); }
    // root hairs: fine wisps off both sides
    if (o.hairs) { const rh = rnd(Math.round(p[0][1] + w0 * 13) || 1);
      for (let k = 0; k < o.hairs; k++) { const i = 2 + Math.floor(rh() * (N - 4)), side = rh() > .5 ? L : R, sg = side === L ? -1 : 1, q = side[i], a = bez(p, Math.max(0, i / N - .02)), b = bez(p, Math.min(1, i / N + .02));
        let dx = b[0] - a[0], dy = b[1] - a[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m; const nx = -dy * sg * -1, ny = dx * sg * -1, len = 5 + rh() * 8;
        s += line(`M${r1(q[0])},${r1(q[1])} q${r1(nx * len * .5 + dx * 3)},${r1(ny * len * .5 + dy * 3)} ${r1(nx * len + dx * 4)},${r1(ny * len + dy * 4)}`, "#8a5c40", 1.2); } }
    s += line(`${fwd} ${cap} L${back}`, INK, o.lw || 2.6);
    return s;
  }
  function blossom(x, y, r = 5, petal = "#ffc6d3", dark = "#f59ab2") {
    let s = ""; for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; s += circ(x + Math.cos(a) * r, y + Math.sin(a) * r, r * .82, i % 2 ? dark : petal, 1.6); }
    return s + circ(x, y, r * .55, "#ffe08a", 1.4);
  }
  function pebble(x, y, rx, ry, base = "#d9cfc2", dark = "#bfb3a4") {
    const id = uid("p");
    return `<clipPath id="${id}"><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}"/></clipPath>${ell(x, y, rx, ry, base)}<g clip-path="url(#${id})">${ell(x + rx * .35, y + ry * .45, rx, ry, dark)}</g>${ell(x, y, rx, ry, "none", 2)}`;
  }
  // a toadstool: x, y the foot of its stem
  function mushroom(x, y, s, cap = "#e8604c", capD = "#c94c3b", spots = true) {
    const st = `M${r1(x - s * .22)},${r1(y)} C${r1(x - s * .26)},${r1(y - s * .5)} ${r1(x - s * .18)},${r1(y - s * .7)} ${r1(x - s * .16)},${r1(y - s * .78)} L${r1(x + s * .16)},${r1(y - s * .78)} C${r1(x + s * .18)},${r1(y - s * .7)} ${r1(x + s * .26)},${r1(y - s * .5)} ${r1(x + s * .22)},${r1(y)}Z`;
    const stD = `M${r1(x + s * .04)},${r1(y)} L${r1(x + s * .04)},${r1(y - s * .78)} L${r1(x + s * .16)},${r1(y - s * .78)} C${r1(x + s * .18)},${r1(y - s * .7)} ${r1(x + s * .26)},${r1(y - s * .5)} ${r1(x + s * .22)},${r1(y)}Z`;
    const capP = `M${r1(x - s * .62)},${r1(y - s * .7)} C${r1(x - s * .6)},${r1(y - s * 1.25)} ${r1(x + s * .6)},${r1(y - s * 1.25)} ${r1(x + s * .62)},${r1(y - s * .7)} C${r1(x + s * .3)},${r1(y - s * .62)} ${r1(x - s * .3)},${r1(y - s * .62)} ${r1(x - s * .62)},${r1(y - s * .7)}Z`;
    const id = uid("m");
    let sp = ""; if (spots) [[-.3, -.95, .1], [.1, -1.06, .09], [.35, -.86, .08], [-.05, -.82, .07]].forEach(([a, b, r]) => { sp += circ(x + a * s, y + b * s, r * s, "#fffdf8"); });
    return path(st, "#fbf1dd") + path(stD, "#ead9bb") + path(st, "none", 2.2)
      + `<clipPath id="${id}"><path d="${capP}"/></clipPath>` + path(capP, cap) + `<g clip-path="url(#${id})">${ell(x + s * .35, y - s * .7, s * .5, s * .3, capD)}${sp}</g>` + path(capP, "none", 2.4);
  }
  const grassTuft = (x, y, s, col = "#7fb85a") => path(`M${r1(x - s)},${r1(y)} L${r1(x - s * .6)},${r1(y - s * 1.4)} L${r1(x - s * .2)},${r1(y - s * .4)} L${r1(x + s * .1)},${r1(y - s * 1.8)} L${r1(x + s * .4)},${r1(y - s * .4)} L${r1(x + s * .8)},${r1(y - s * 1.2)} L${r1(x + s)},${r1(y)}Z`, col, 1.8);
  function fern(x, y, len, ang, col = "#6fb46a", dark = "#5a9c58") {
    let s = line(`M0,0 Q${r1(len * .12)},${r1(-len * .5)} 0,${r1(-len)}`, INK, 2.2);
    for (let i = 1; i < 9; i++) { const t = i / 9, yy = -len * t, l = len * .26 * (1 - t * .7), xx = len * .04 * Math.sin(t * 3); s += leaf(xx, yy, l, -1.15, col, dark, .32, 1.8) + leaf(xx, yy, l, 1.15, col, dark, .32, 1.8); }
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang * 180 / Math.PI)})">${s}${leaf(0, -len * .95, len * .14, 0, col, dark, .34, 1.8)}</g>`;
  }
  // a little wooden sign with a brass plate: the zone's name and count
  function sign(x, y, text) {
    const h = 26, w = text.length * 7.2 + 30, x0 = x - w / 2, y0 = y - h / 2;
    const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif';
    return `<rect x="${r1(x0)}" y="${r1(y0 + 2.5)}" width="${r1(w)}" height="${h}" rx="6" fill="${INK}"/><rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(w)}" height="${h}" rx="6" fill="#8a5c40" ${S(2.6)}/>
      <rect x="${r1(x0 + 5)}" y="${r1(y0 + 4)}" width="${r1(w - 10)}" height="${h - 8}" rx="3" fill="#e8c069" ${S(2)}/><rect x="${r1(x0 + 8.5)}" y="${r1(y0 + 7)}" width="${r1(w - 17)}" height="${h - 14}" rx="2" fill="none" stroke="#cf9f45" stroke-width="1.2"/>
      <text x="${r1(x)}" y="${r1(y + 4)}" font-family='${FONT}' font-size="10.5" font-weight="900" fill="${INK}" text-anchor="middle" letter-spacing=".8">${text}</text>`;
  }
  const nail = (x, y) => circ(x, y, 2.4, "#cf9f45", 1.4);
  // flat light: a bright dot with two see-through rings (no blur)
  const glow = (x, y, s = 1) => circ(x, y, 12 * s, "#ffe878") .replace("/>", ' opacity=".16"/>') + circ(x, y, 7 * s, "#ffe878").replace("/>", ' opacity=".3"/>') + circ(x, y, 2.8 * s, "#fff4a8");
  const sparkle = (x, y, k, col) => path(`M${r1(x)},${r1(y - k * 1.6)} Q${r1(x + k * .25)},${r1(y - k * .25)} ${r1(x + k * 1.6)},${r1(y)} Q${r1(x + k * .25)},${r1(y + k * .25)} ${r1(x)},${r1(y + k * 1.6)} Q${r1(x - k * .25)},${r1(y + k * .25)} ${r1(x - k * 1.6)},${r1(y)} Q${r1(x - k * .25)},${r1(y - k * .25)} ${r1(x)},${r1(y - k * 1.6)}Z`, col);
  // is a point clear of every beetle (and of the welcome card)?
  const clear = (x, y, pad) => Object.keys(SPOTS).every((id) => { const q = spotOld(id); return !q || Math.hypot(q[0] - x, q[1] - y) > q[2] * .5 + pad; });   // old coordinates
  const clearN = (x, y, pad) => Object.keys(SPOTS).every((id) => { const q = spot(id); return Math.hypot(q[0] - x, q[1] - y) > q[2] * .5 + pad; });       // new coordinates

  // ---------------- round 2: texture, all flat (Jaime: "we need more texture", seen big) ----------------
  // a flat leaf silhouette, no outline (for the far, quiet layers): x, y its stalk end, ang radians (0 = up)
  const leafSil = (x, y, len, ang, col, w = .42) => { const b = len * w; return `<path transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang * 180 / Math.PI)})" d="M0,0 C${r1(b)},${r1(-len * .25)} ${r1(b * .8)},${r1(-len * .75)} 0,${r1(-len)} C${r1(-b * .8)},${r1(-len * .75)} ${r1(-b)},${r1(-len * .25)} 0,0Z" fill="${col}"/>`; };
  // a far fern, one flat colour
  function silFern(x, y, len, ang, col) {
    let s = line(`M0,0 Q${r1(len * .1)},${r1(-len * .5)} 0,${r1(-len)}`, col, 2);
    for (let i = 1; i < 8; i++) { const t = i / 8, l = len * .28 * (1 - t * .7); s += leafSil(0, -len * t, l, -1.2, col, .3) + leafSil(0, -len * t, l, 1.2, col, .3); }
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang * 180 / Math.PI)})">${s}</g>`;
  }
  // the repeating flat textures: bark pores and ticks, soil grains, moss tufts, leaf marks in the crown
  function defs() {
    const P = (id, w, h, body) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>`;
    let bark = "", soil = "", moss = "", lb = "", lf = "";
    { const r = rnd(201); for (let i = 0; i < 14; i++) { const x = r() * 72, y = r() * 104, l = 4 + r() * 9; bark += `M${r1(x)},${r1(y)} q${r1(1 + r() * 1.5)},${r1(l / 2)} 0,${r1(l)} `; }
      for (let i = 0; i < 6; i++) { const x = r() * 72, y = r() * 104; bark += `M${r1(x - 3)},${r1(y)} q3,2 6,0 `; } }
    { const r = rnd(203); for (let i = 0; i < 34; i++) soil += ell(r() * 170, r() * 130, .8 + r() * 1.8, .6 + r() * 1, INK, 0, r() * 180).replace("/>", ' opacity=".15"/>');
      for (let i = 0; i < 10; i++) soil += circ(r() * 170, r() * 130, .5 + r() * .6, "#fff3df").replace("/>", ' opacity=".35"/>');
      for (let i = 0; i < 5; i++) { const x = r() * 170, y = r() * 130; soil += line(`M${r1(x)},${r1(y)} q${r1(3 + r() * 3)},${r1(-1 + r() * 2)} ${r1(6 + r() * 5)},${r1(-1 + r() * 3)}`, INK, .9).replace("/>", ' opacity=".18"/>'); } }
    { const r = rnd(205); for (let i = 0; i < 5; i++) { const x = 4 + r() * 48, y = 6 + r() * 30; moss += `M${r1(x - 3)},${r1(y)} l1.2,-4 l1.6,3 l1.4,-4.6 l1.4,4 l1.2,-3 l1,4.6 `; }
      moss = line(moss, "#86b35e", 1.3); for (let i = 0; i < 4; i++) moss += circ(r() * 56, r() * 40, 1 + r(), "#bcdc93"); }
    { const r = rnd(207); for (let i = 0; i < 7; i++) lb += leafSil(r() * 80, r() * 70, 9 + r() * 5, r() * 6.28, BACK2, .38);
      for (let i = 0; i < 6; i++) lf += leafSil(r() * 80, r() * 70, 8 + r() * 4, r() * 6.28, "#5eac69", .38); }
    return `<defs>${P("btpBark", 72, 104, `<path d="${bark}" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" opacity=".32"/>`)}${P("btpSoil", 170, 130, soil)}${P("btpMoss", 56, 40, moss)}${P("btpLeafB", 80, 70, lb)}${P("btpLeafF", 80, 70, lf)}</defs>`;
  }
  // a stone with flat facets: a darker lower-right face, a pale chip of light, an optional crack
  function rock(x, y, rx, ry, seed, o = {}) {
    const r = rnd(seed), n = 8, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (r() - .5) * .35, k = .84 + r() * .2; pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
    const c = [x + rx * .12, y + ry * .02];
    let s = path(poly(pts), o.base || "#d2c6b8");
    s += path(poly([c, pts[7], pts[0], pts[1], pts[2], pts[3]]), o.dark || "#b9ab9a");
    s += path(poly([[x - rx * .55, y - ry * .3], [x - rx * .25, y - ry * .72], [x + rx * .1, y - ry * .62], [x - rx * .2, y - ry * .25]]), o.light || "#e4dbd0");
    if (o.crack) s += line(`M${r1(pts[5][0] + rx * .05)},${r1(pts[5][1] + ry * .1)} l${r1(rx * .22)},${r1(ry * .3)} l${r1(-rx * .08)},${r1(ry * .25)} l${r1(rx * .2)},${r1(ry * .22)}`, o.line || INK, 1.3);
    return s + `<path d="${poly(pts)}" fill="none" stroke="${o.line || INK}" stroke-width="${o.lw || 2.2}" stroke-linejoin="round"/>`;
  }
  // the wood behind the tree (round 3): three layers of trees stepping back into the shade. The farthest are pale and
  // blue-green with no outline; each nearer layer is a step deeper green with a clearer (tinted) outline. Bark marks and
  // leaf marks are flat patterns; hanging vines, a back row of bushes and ferns, a mossy stump, a far mushroom ring and
  // flat light dapples. All of it stays softer than the big trunk and the beetles (no INK outlines back here).
  const WOOD = [
    // far ............................................................................. near
    { f: "#bcd7cd", d: "#aecbc1", leaf: "#b2d0c4", mark: "#a4c3b7", bark: "#a8c6bb", o: null, lw: 0 },
    { f: "#a3c6ad", d: "#93ba9f", leaf: "#9fc3a8", mark: "#87b195", bark: "#7ca78a", o: "#86ad92", lw: 1.4 },
    { f: "#89b48c", d: "#79a87e", leaf: "#8ab389", mark: "#6c9c71", bark: "#5f8e65", o: "#638f68", lw: 2 },
  ];
  function backWood() {
    const AIR = "#d6e9de", DAPPLE = "#e0edc6";
    // patterns: bark ticks and leaf marks for each layer (one tile each, so the node count stays small)
    let pd = "";
    WOOD.forEach((L, k) => { const r = rnd(400 + k); let bk = "", lf = "";
      for (let i = 0; i < (k ? 9 : 5); i++) { const x = r() * 40, y = r() * 90, l = 4 + r() * 14; bk += `M${r1(x)},${r1(y)} q${r1(1 + r() * 2)},${r1(l / 2)} 0,${r1(l)} `; }
      for (let i = 0; i < 3; i++) { const x = r() * 40, y = r() * 90; bk += `M${r1(x - 3)},${r1(y)} q3,2.4 6,0 `; }
      for (let i = 0; i < 7; i++) lf += leafSil(r() * 60, r() * 54, 7 + r() * 4 + k, r() * 6.28, L.mark, .4);
      pd += `<pattern id="btpWB${k}" width="40" height="90" patternUnits="userSpaceOnUse"><path d="${bk}" fill="none" stroke="${L.bark}" stroke-width="${1.3 + k * .4}" stroke-linecap="round"/></pattern>`
        + `<pattern id="btpWL${k}" width="60" height="54" patternUnits="userSpaceOnUse">${lf}</pattern>`; });
    // a light dapple: three flat pale blobs
    pd += `<g id="btWDap">${ell(0, 0, 7, 3.2, DAPPLE)}${ell(9, 4, 4, 2, DAPPLE)}${ell(-6, 6, 3, 1.6, DAPPLE)}</g>`;
    let s = `<defs>${pd}</defs><rect x="0" y="720" width="${W}" height="1080" fill="${AIR}"/>`;
    // a tree trunk: x its middle at the top, w its width, lean how far its foot sits from there; br: branches [y, x2, y2]
    const tree = (k, x, w, lean, y0, y1, br = []) => { const L = WOOD[k], st = L.o ? ` stroke="${L.o}" stroke-width="${L.lw}" stroke-linejoin="round"` : "";
      const a = x - w / 2, b = x + w / 2, fa = a + lean - w * .18, fb = b + lean + w * .18;
      let d = `M${r1(a)},${y0} C${r1(a + lean * .2)},${r1(y0 + (y1 - y0) * .4)} ${r1(a + lean * .8)},${r1(y0 + (y1 - y0) * .7)} ${r1(fa)},${y1} H${r1(fb)} C${r1(b + lean * .8)},${r1(y0 + (y1 - y0) * .7)} ${r1(b + lean * .2)},${r1(y0 + (y1 - y0) * .4)} ${r1(b)},${y0}Z`;
      let t = "";
      br.forEach(([by, x2, y2]) => { const t0 = (by - y0) / (y1 - y0), cx = x + lean * t0 * t0, dir = Math.sign(x2 - cx), bw = Math.max(3, w * .28);
        t += `<path d="M${r1(cx)},${r1(by - bw)} Q${r1((cx + x2) / 2)},${r1((by + y2) / 2 - bw * 1.6)} ${r1(x2)},${r1(y2)} Q${r1((cx + x2) / 2 + dir * 2)},${r1((by + y2) / 2 + bw * .4)} ${r1(cx)},${r1(by + bw)}Z" fill="${L.f}"${st}/>`; });
      return t + `<path d="${d}" fill="${L.f}"${st}/><path d="${d}" fill="url(#btpWB${k})"/>` + (k ? `<path d="M${r1(b - w * .3)},${y0} C${r1(b - w * .3 + lean * .2)},${r1(y0 + (y1 - y0) * .4)} ${r1(b - w * .3 + lean * .8)},${r1(y0 + (y1 - y0) * .7)} ${r1(fb - w * .4)},${y1} H${r1(fb)} C${r1(b + lean * .8)},${r1(y0 + (y1 - y0) * .7)} ${r1(b + lean * .2)},${r1(y0 + (y1 - y0) * .4)} ${r1(b)},${y0}Z" fill="${L.d}" opacity=".55"/>` : ""); };
    // a leaf mass: circles under one (tinted) outline, leaf marks inside, a few leaves breaking the edge
    const mass = (k, cs, seed) => { const L = WOOD[k], r = rnd(seed);
      let t = L.o ? cs.map(([x, y, rr]) => circ(x, y, rr + L.lw, L.o)).join("") : "";
      t += cs.map(([x, y, rr]) => circ(x, y, rr, L.leaf)).join("");
      cs.forEach(([x, y, rr]) => { for (let i = 0; i < 3; i++) { const a = r() * 6.283; t += leafSil(x + Math.cos(a) * rr * .8, y + Math.sin(a) * rr * .8, 8 + k * 2 + r() * 4, a + 1.57, L.leaf); } });
      t += cs.map(([x, y, rr]) => circ(x, y, rr * .86, `url(#btpWL${k})`)).join("");
      if (k) cs.forEach(([x, y, rr]) => { t += ell(x - rr * .1, y + rr * .45, rr * .62, rr * .26, L.d); });
      return t; };
    // a hanging vine: a wavy stem with pairs of leaves, nearest-layer colours
    const vine = (k, x, y0, y1, seed) => { const L = WOOD[k], r = rnd(seed); let t = line(`M${x},${y0} q7,${r1((y1 - y0) * .3)} 1,${r1((y1 - y0) * .6)} t2,${r1((y1 - y0) * .4)}`, L.o || L.d, 1.6 + k * .3);
      for (let y = y0 + 12; y < y1 - 4; y += 13 + r() * 9) { const side = r() > .5 ? 1 : -1, xx = x + Math.sin((y - y0) / 26) * 3; t += leafSil(xx, y, 9 + r() * 4 + k, side * (2 + r() * .5), k === 2 ? L.leaf : L.mark); }
      return t; };

    // ---- layer 1, the farthest: thin pale trees and soft crowns
    [[12, 10, -3], [60, 7, 4], [128, 9, 2], [262, 8, 3], [314, 13, -4], [382, 9, -2]].forEach(([x, w, l]) => { s += tree(0, x, w, l, 900, 1730); });
    s += mass(0, [[0, 980, 40], [50, 996, 32], [104, 984, 36], [290, 988, 38], [340, 1000, 30], [392, 978, 40]], 410);
    [[[12, 1330, 18], [30, 1322, 13]], [[128, 1420, 15], [114, 1430, 11]], [[262, 1360, 15], [278, 1352, 13]], [[382, 1250, 16], [366, 1262, 12]], [[60, 1560, 15], [76, 1552, 11]], [[314, 1580, 16], [330, 1570, 12]]]
      .forEach((cs, i) => { s += mass(0, cs, 420 + i); });
    s += vine(0, 76, 1004, 1130, 430) + vine(0, 316, 1010, 1100, 431);
    { const r = rnd(435); [12, 128, 314, 382, 60, 262].forEach((x, i) => { s += `<use href="#btWDap" transform="translate(${r1(x + (r() - .5) * 4)} ${r1(1120 + i * 90 + r() * 60)}) scale(.55)"/>`; }); }

    // ---- layer 2, the middle trees: deeper, thinly outlined, with branches, crowns and vines
    s += tree(1, 34, 20, 6, 900, 1740, [[1330, 112, 1262], [1150, 0, 1110]]) + tree(1, 362, 22, -5, 900, 1740, [[1230, 280, 1170], [1520, 392, 1488]]);
    s += mass(1, [[-4, 1010, 30], [30, 1024, 24], [68, 1012, 22]], 440) + mass(1, [[330, 1016, 24], [366, 1028, 28], [396, 1010, 26]], 441);
    s += mass(1, [[108, 1250, 18], [126, 1262, 13], [92, 1262, 12]], 442) + mass(1, [[278, 1160, 17], [262, 1172, 12], [294, 1174, 12]], 443);
    s += vine(1, 18, 1030, 1220, 444) + vine(1, 112, 1268, 1360, 445) + vine(1, 378, 1040, 1250, 446) + vine(1, 270, 1180, 1290, 447);
    { const r = rnd(448); [[30, 1300], [38, 1460], [356, 1340], [366, 1620], [32, 1640]].forEach(([x, y]) => { s += `<use href="#btWDap" transform="translate(${r1(x + (r() - .5) * 6)} ${y}) scale(.8)"/>`; }); }

    // ---- layer 3, the nearest back trees: deeper again, a clearer outline, big leafy crowns low on the sides
    s += tree(2, 66, 26, -8, 1250, 1750, [[1470, 8, 1424]]) + tree(2, 300, 30, 8, 1280, 1750, [[1380, 388, 1340]]);
    s += mass(2, [[52, 1262, 24], [80, 1254, 20], [100, 1270, 14], [64, 1284, 16]], 450);
    s += mass(2, [[282, 1270, 24], [312, 1262, 26], [338, 1280, 18], [298, 1292, 16]], 451);
    s += mass(2, [[2, 1416, 18], [22, 1410, 14]], 452) + mass(2, [[388, 1334, 20], [370, 1326, 14]], 453);
    s += vine(2, 38, 1280, 1400, 454) + vine(2, 100, 1280, 1360, 455) + vine(2, 326, 1286, 1420, 456) + vine(2, 24, 1420, 1520, 457);
    [[62, 1340], [70, 1560], [304, 1450], [296, 1640], [110, 1690]].forEach(([x, y]) => { s += `<use href="#btWDap" transform="translate(${x} ${y})"/>`; });

    // ---- the back of the floor: a far bush row, a mossy stump, the mushroom ring, then nearer bushes and ferns
    const F = WOOD[1], N = WOOD[2];
    s += path("M-10,1800 V1716 C20,1690 60,1700 80,1712 C110,1692 150,1700 170,1716 L230,1716 C250,1696 290,1694 310,1710 C340,1690 380,1696 400,1712 V1800Z", F.leaf) + `<path d="M-10,1800 V1716 C20,1690 60,1700 80,1712 C110,1692 150,1700 170,1716 L230,1716 C250,1696 290,1694 310,1710 C340,1690 380,1696 400,1712 V1800Z" fill="url(#btpWL1)"/>`;
    // the mossy stump (left, behind the bushes)
    s += path("M92,1760 L95,1722 C96,1716 100,1714 106,1716 L112,1712 L118,1718 C124,1716 128,1718 128,1724 L131,1760Z", N.f, 0).replace("/>", ` stroke="${N.o}" stroke-width="2" stroke-linejoin="round"/>`);
    s += ell(111.5, 1719, 16, 5, "#c6d9b4").replace("/>", ` stroke="${N.o}" stroke-width="1.6"/>`) + ell(111.5, 1719, 9, 2.6, "none").replace('fill="none"', `fill="none" stroke="#a9c294" stroke-width="1.2"`);
    s += path("M95,1730 C102,1724 110,1732 118,1726 C122,1724 126,1728 128,1730 L129,1742 C120,1738 108,1744 95,1740Z", "#9cc08a");
    s += line("M104,1746 q1,6 0,12 M120,1744 q1.5,7 0,14", N.mark, 1.6);
    // the far mushroom ring (right): small, soft-coloured caps in a little arc
    [[262, 1748, .7], [276, 1742, .8], [292, 1740, .9], [308, 1743, .8], [322, 1749, .7]].forEach(([x, y, k]) => {
      s += path(`M${x - 2 * k},${y} L${x - 1.6 * k},${y - 8 * k} H${x + 1.6 * k} L${x + 2 * k},${y}Z`, "#e4dccb") + path(`M${x - 8 * k},${y - 7 * k} C${x - 7 * k},${y - 15 * k} ${x + 7 * k},${y - 15 * k} ${x + 8 * k},${y - 7 * k}Z`, "#d9a99a").replace("/>", ` stroke="${N.o}" stroke-width="1.3" stroke-linejoin="round"/>`)
        + circ(x - 2.5 * k, y - 10 * k, 1.3 * k, "#efe3d6") + circ(x + 3 * k, y - 9.2 * k, 1 * k, "#efe3d6"); });
    // nearer bushes along the back, outlined in the near tint, with leaf marks
    s += mass(2, [[66, 1742, 16], [90, 1752, 12], [44, 1750, 12]], 460) + mass(2, [[146, 1748, 13], [130, 1756, 10]], 461) + mass(2, [[252, 1752, 12], [236, 1758, 9]], 462) + mass(2, [[338, 1746, 15], [316, 1756, 11]], 463);
    [[24, 1766, 46, -.3], [112, 1766, 36, .2], [76, 1768, 30, -.1], [268, 1768, 30, .25], [356, 1764, 42, -.25], [300, 1770, 26, .1]].forEach(([x, y, l, a], i) => { s += silFern(x, y, l, a, i % 2 ? N.mark : "#76a876"); });
    [[60, 1738], [246, 1744], [340, 1732]].forEach(([x, y]) => { s += `<use href="#btWDap" transform="translate(${x} ${y}) scale(.7)"/>`; });
    // (update 3) the wood beside the new stretch of trunk: middle and near crowns, vines and dapples, in the grown tree's coordinates
    { let t = mass(1, [[30, 2240, 20], [12, 2252, 14], [50, 2252, 12]], 470) + mass(1, [[364, 2190, 20], [382, 2202, 14], [346, 2200, 12]], 471) + mass(1, [[362, 2560, 18], [344, 2570, 12]], 472) + mass(1, [[34, 2470, 18], [52, 2480, 12]], 473);
      t += mass(2, [[70, 2330, 22], [92, 2322, 16], [52, 2342, 14]], 474) + mass(2, [[300, 2290, 22], [322, 2284, 18], [282, 2300, 14]], 475) + mass(2, [[296, 2650, 20], [316, 2642, 14]], 476) + mass(2, [[66, 2690, 18], [84, 2682, 12]], 477);
      t += vine(1, 18, 2262, 2400, 478) + vine(1, 374, 2214, 2350, 479) + vine(2, 78, 2350, 2470, 480) + vine(2, 310, 2312, 2440, 481) + vine(2, 40, 2700, 2760, 482);
      [[100, 2230], [270, 2260], [40, 2400], [356, 2470], [110, 2560], [276, 2560], [60, 2620], [330, 2700]].forEach(([x, y]) => { t += `<use href="#btWDap" transform="translate(${x} ${y}) scale(.8)"/>`; });
      s += NS(t); }
    return s;
  }
  // a knot in the bark: a lens of darker wood with a ring, the grain bending round it
  const knot = (x, y, k) => path(`M${r1(x)},${r1(y - k * 1.7)} C${r1(x + k * 1.1)},${r1(y - k * .6)} ${r1(x + k * 1.1)},${r1(y + k * .6)} ${r1(x)},${r1(y + k * 1.7)} C${r1(x - k * 1.1)},${r1(y + k * .6)} ${r1(x - k * 1.1)},${r1(y - k * .6)} ${r1(x)},${r1(y - k * 1.7)}Z`, BARK2, 1.6)
    + ell(x, y + k * .1, k * .42, k * .75, "#6b4330") + line(`M${r1(x - k * 1.5)},${r1(y - k * 2.6)} C${r1(x - k * 1.9)},${r1(y - k)} ${r1(x - k * 1.9)},${r1(y + k)} ${r1(x - k * 1.5)},${r1(y + k * 2.6)} M${r1(x + k * 1.5)},${r1(y - k * 2.6)} C${r1(x + k * 1.9)},${r1(y - k)} ${r1(x + k * 1.9)},${r1(y + k)} ${r1(x + k * 1.5)},${r1(y + k * 2.6)}`, GROOVE, 1.4);
  // a moss patch: soft bumps in one flat green with a darker rim and a few bright tips
  function mossPatch(x, y, w, seed) {
    const r = rnd(seed), n = 9, rx = w / 2, ry = w * .3, pts = [];
    for (let i = 0; i < n; i++) { const t = i / n * 6.283, k = .8 + r() * .25; pts.push([x + Math.cos(t) * rx * k, y + Math.sin(t) * ry * k]); }
    let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], o = 1.45 + r() * .2; d += ` Q${r1(x + (m[0] - x) * o)},${r1(y + (m[1] - y) * o)} ${r1(b[0])},${r1(b[1])}`; }
    let s = `<path d="${d}Z" fill="${MOSS2}" stroke="#7aab55" stroke-width="1.4" stroke-linejoin="round"/>`;
    s += ell(x - rx * .15, y - ry * .25, rx * .55, ry * .45, MOSS);
    for (let i = 0; i < 5; i++) s += circ(x + (r() - .5) * rx * 1.3, y + (r() - .5) * ry * 1.1, 1 + r() * .8, i % 2 ? "#c4e29c" : "#7aab55");
    return s;
  }
  // a lichen rosette: pale grey-green lobes round a dot
  function lichen(x, y, k) {
    const r = rnd(Math.round(x * 3 + y)), n = 7, pts = [];
    for (let i = 0; i < n; i++) { const t = i / n * 6.283 + r() * .4, m = .55 + r() * .6; pts.push([x + Math.cos(t) * k * 1.3 * m, y + Math.sin(t) * k * .8 * m]); }
    let s = `<path d="${poly(pts)}" fill="#c3cd98" stroke="#a5ae78" stroke-width="1" stroke-linejoin="round"/>`;
    for (let i = 0; i < 4; i++) s += circ(x + (r() - .5) * k * 1.4, y + (r() - .5) * k * .8, .7 + r() * .9, i % 2 ? "#e0e6c4" : "#a5ae78");
    return s;
  }

  // ---------------- the playthings' own pictures (laid over the scene; js/museum-bugzoo.js runs them) ----------------
  // the pool: water (a basin of its own) at the bottom. Its rings are drawn by the zoo when tapped.
  const POOL = { x0: 44, x1: 346, top: 2770, line: 2826, bot: 2912 };
  const TOYS = [];
  const toy = (id, x, y, w, h, svg, label) => TOYS.push({ id, x, y, w, h, label, svg: `<svg viewBox="${r1(x)} ${r1(y)} ${r1(w)} ${r1(h)}" aria-hidden="true">${svg}</svg>` });
  // the snail on the log (it tucks into its shell)
  const SN = [328, 1915];
  function snail() {
    const [sx, sy] = SN;
    const body = `<g class="bt-snail-body">${path(`M${sx - 16},${sy + 5} C${sx - 16},${sy - 1} ${sx + 4},${sy - 1} ${sx + 13},${sy - 3} C${sx + 18},${sy - 5} ${sx + 19},${sy + 4} ${sx + 12},${sy + 5}Z`, "#fbe3c4", 2.2)}
      ${line(`M${sx + 13},${sy - 3} L${sx + 16},${sy - 12} M${sx + 9},${sy - 3} L${sx + 8},${sy - 11}`, INK, 1.8)}${circ(sx + 16, sy - 13, 2, INK)}${circ(sx + 8, sy - 12, 2, INK)}
      ${circ(sx + 12.4, sy + .6, .9, INK)}${line(`M${sx + 14},${sy + 2} q1.4,1 2.6,0`, INK, 1.1)}</g>`;
    const shell = `<g class="bt-snail-shell">${circ(sx - 4, sy - 6, 10.5, "#e9a86a", 2.4)}${path(`M${sx - 4},${sy + 4.5} A10.5,10.5 0 0 0 ${sx + 6.5},${sy - 6} L${sx - 4},${sy - 6} Z`, "#d98f52")}${circ(sx - 4, sy - 6, 10.5, "none", 2.4)}
      ${line(`M${sx - 4},${sy - 6} m0,-3 a3,3 0 1 1 -3,3 a6,6 0 0 1 6,-6 a8.5,8.5 0 0 1 7.5,8.5`, INK, 1.8)}</g>`;
    toy("snail", sx - 20, sy - 22, 44, 32, body + shell, "The snail");
  }
  // the toadstools by the trunk's foot (they puff spores)
  function shrooms() {
    toy("shrooms", 6, 1764, 86, 50, `<g class="bt-shroom bt-s1">${mushroom(24, 1808, 22)}</g><g class="bt-shroom bt-s2">${mushroom(54, 1804, 28)}</g><g class="bt-shroom bt-s3">${mushroom(76, 1810, 14)}</g>`, "The toadstools");
  }
  // the buried acorn (it wobbles)
  const AC = [300, 2471];
  function acorn() {
    const [x, y] = AC, id = uid("a");
    toy("acorn", x - 22, y - 30, 44, 52, `<g class="bt-acorn">${`<clipPath id="${id}"><ellipse cx="${x}" cy="${y + 6}" rx="15" ry="18"/></clipPath>`}${ell(x, y + 6, 15, 18, "#c98a4e")}<g clip-path="url(#${id})">${ell(x + 8, y + 14, 14, 16, "#ad7040")}</g>${ell(x, y + 6, 15, 18, "none", 2.6)}
      ${path(`M${x - 18},${y - 3} C${x - 17},${y - 19} ${x + 17},${y - 19} ${x + 18},${y - 3} C${x + 8},${y + 3} ${x - 8},${y + 3} ${x - 18},${y - 3}Z`, "#8a6a46", 2.6)}
      ${line(`M${x - 11},${y - 7} l4,-4 M${x - 3},${y - 9} l4,-4 M${x + 5},${y - 9} l4,-4 M${x + 11},${y - 6} l3,-3`, "#6e5236", 1.6)}${line(`M${x},${y - 14} q2,-8 7,-9`, INK, 3)}</g>`, "The acorn");
  }
  // the earthworm (it wriggles): a round body with soft rings, a pinker band, one end its little face
  const WM = [248, 2112];
  function worm() {
    const [x, y] = WM, d = `M${x - 26},${y + 4} C${x - 14},${y - 10} ${x + 2},${y + 12} ${x + 14},${y - 2} C${x + 22},${y - 12} ${x + 32},${y - 4} ${x + 34},${y + 4}`;
    toy("worm", x - 34, y - 18, 76, 34, `<g class="bt-worm">${line(d, INK, 10)}${line(d, "#f4a7a3", 6.4)}${line(`M${x + 4},${y + 5} l2,-6`, "#e98a86", 6)}
      ${line(`M${x - 18},${y - 4} l1,6 M${x - 8},${y + 1} l-1,6 M${x + 18},${y - 7} l2,5 M${x + 26},${y - 6} l-1,6`, "#d9857f", 1.4)}${circ(x + 32, y + 1.6, 1.3, INK)}</g>`, "The worm");
  }
  // the moon (a tap sends a shooting star)
  function moon() {
    const id = uid("mo");
    toy("moon", 286, 36, 74, 74, `${circ(322, 72, 31.3, INK)}${circ(322, 72, 28.7, "#ffe08a")}<clipPath id="${id}"><circle cx="322" cy="72" r="28.7"/></clipPath><g clip-path="url(#${id})">${circ(312, 88, 20, "#f2c862")}</g>
      <clipPath id="${id}b"><circle cx="322" cy="72" r="31.3"/></clipPath><g clip-path="url(#${id}b)">${circ(338, 60, 27.3, INK)}${circ(338, 60, 24.7, SKY)}</g>`, "The moon");
  }
  // the ammonite in the soil (a cousin of the Dinosaur Hall's fossils): it gleams
  const AM = [350, 2540];
  function ammonite() {
    const [x, y] = AM, id = uid("am");
    let ribs = ""; for (let i = 0; i < 9; i++) { const a = i * .7; ribs += line(`M${r1(x + Math.cos(a) * 12)},${r1(y + Math.sin(a) * 12)} L${r1(x + Math.cos(a) * 19.5)},${r1(y + Math.sin(a) * 19.5)}`, "#c9ad84", 1.6); }
    toy("ammonite", x - 26, y - 26, 52, 52, `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="21"/></clipPath>${circ(x, y, 21, "#efe0c4")}<g clip-path="url(#${id})">${circ(x + 8, y + 9, 20, "#e0cba6")}</g>${ribs}${circ(x, y, 21, "none", 2.6)}
      ${line(`M${x},${y} m0,-4 a4,4 0 1 1 -4,4 a8,8 0 0 1 8,-8 a12,12 0 0 1 12,12 a16,16 0 0 1 -16,16`, INK, 2)}<g class="bt-gleam">${sparkle(x - 9, y - 11, 3.2, "#fffdf6")}</g>`, "The ammonite");
  }
  snail(); shrooms(); acorn(); worm(); moon(); ammonite();
  TOYS.forEach((t) => { t.y = Y(t.y); });   // (each toy's own picture keeps the old coordinates in its viewBox)

  // ---------------- the growing: move the old drawing's y values to the grown tree's ----------------
  // A small shape (under 60 tall) moves as one piece; a long one (the trunk, a limb, a far tree) stretches across the gap.
  const NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g;
  const shiftOf = (y) => Y(y) - y;
  function remapD(d) {
    const tk = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []; const N = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
    const segs = []; let i = 0, cmd = "", x = 0, y = 0, sx = 0, sy = 0;
    while (i < tk.length) {
      if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++]; else if (cmd === "M") cmd = "L"; else if (cmd === "m") cmd = "l";
      const C = cmd.toUpperCase(), rel = cmd !== C, n = N[C]; if (n == null) return d;
      if (!n) { segs.push(["Z"]); x = sx; y = sy; continue; }
      const a = tk.slice(i, i + n).map(Number); i += n; if (a.length < n || a.some(isNaN)) return d;
      if (C === "H") { x = rel ? x + a[0] : a[0]; segs.push(["L", x, y]); continue; }
      if (C === "V") { y = rel ? y + a[0] : a[0]; segs.push(["L", x, y]); continue; }
      if (C === "A") { const ex = rel ? x + a[5] : a[5], ey = rel ? y + a[6] : a[6]; segs.push(["A", a[0], a[1], a[2], a[3], a[4], ex, ey]); x = ex; y = ey; continue; }
      const pts = []; for (let k = 0; k < n; k += 2) pts.push(rel ? [x + a[k], y + a[k + 1]] : [a[k], a[k + 1]]);
      segs.push([C, ...pts.flat()]); [x, y] = pts[pts.length - 1]; if (C === "M") { sx = x; sy = y; }
    }
    const ys = []; segs.forEach((g) => { if (g[0] === "A") ys.push(g[7]); else for (let k = 2; k < g.length; k += 2) ys.push(g[k]); });
    if (!ys.length) return d;
    const lo = Math.min(...ys), hi = Math.max(...ys), dy = hi - lo < 60 ? shiftOf(ys[0]) : null;
    const m = (v) => r1(dy == null ? Y(v) : v + dy);
    return segs.map((g) => g[0] === "Z" ? "Z" : g[0] === "A" ? `A${g[1]},${g[2]} ${g[3]} ${g[4]} ${g[5]} ${r1(g[6])},${m(g[7])}`
      : g[0] + g.slice(1).map((v, k) => (k % 2 ? m(v) : r1(v))).reduce((o, v, k) => o + (k ? (k % 2 ? "," : " ") : "") + v, "")).join(" ");
  }
  const attr = (t, k) => { const m = new RegExp(`\\s${k}="([^"]*)"`).exec(t); return m ? m[1] : null; };
  const setA = (t, k, v) => t.replace(new RegExp(`(\\s${k}=")[^"]*(")`), `$1${v}$2`);
  function remapTag(t) {
    const name = (/^<(\w+)/.exec(t) || [])[1]; let dy = null;
    if (name === "circle" || name === "ellipse") { const cy = +attr(t, "cy"); dy = shiftOf(cy); t = setA(t, "cy", r1(cy + dy)); }
    else if (name === "rect") { const y0 = +attr(t, "y"), h = +attr(t, "height"); if (!isNaN(y0) && !isNaN(h)) { if (h < 60) { dy = shiftOf(y0); t = setA(t, "y", r1(y0 + dy)); } else { t = setA(setA(t, "y", r1(Y(y0))), "height", r1(Y(y0 + h) - Y(y0))); } } }
    else if (name === "text") { const ty = +attr(t, "y"); dy = shiftOf(ty); t = setA(t, "y", r1(ty + dy)); }
    if (name === "path" || name === "clipPath") { const d = attr(t, "d"); if (d && !attr(t, "transform")) t = setA(t, "d", remapD(d)); }
    const tr = attr(t, "transform");
    if (tr) t = setA(t, "transform", tr.replace(/translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)\s*\)/, (q, a, b) => `translate(${a} ${r1(Y(+b))})`)
      .replace(/rotate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)[ ,]+(-?[\d.]+)\s*\)/, (q, a, b, c) => `rotate(${a} ${b} ${r1(+c + (dy == null ? shiftOf(+c) : dy))})`));
    return t;
  }
  function remap(svg) {
    return svg.split(/(<!--N-->[\s\S]*?<!--\/N-->|<pattern[\s\S]*?<\/pattern>|<g id="btWDap">[\s\S]*?<\/g>)/).map((part, k) => k % 2 ? part : part.replace(/<\w+\b[^>]*>/g, remapTag)).join("");
  }

  // ---------------- the scene ----------------
  function scene(o = {}) {
    UID = 1000; const counts = o.counts || {};
    const cnt = (z) => { const c = counts[z] || [0, 0]; return `${c[0]} of ${c[1]}`; };
    let s = defs();
    // ---- the night sky
    s += `<rect x="0" y="0" width="${W}" height="720" fill="${SKY}"/>`;
    s += path("M-10,150 C40,110 90,150 120,130 C160,100 220,140 250,120 C300,90 350,130 400,110 V720 H-10Z", SKY2);
    s += path("M-10,250 C50,220 100,250 150,236 C210,220 260,250 320,232 C350,224 380,236 400,230 V720 H-10Z", SKY3);
    { const r = rnd(7); for (let i = 0; i < 46; i++) { const x = r() * 390, y = r() * 300; if (Math.hypot(x - 322, y - 72) < 46) continue; const k = r();
      if (k > .8) s += sparkle(x, y, 2.6 + r() * 2, "#fff4c8"); else s += circ(x, y, .9 + r() * 1.1, "#d8def5"); } }
    // the moon's place (the moon itself is a plaything, TOYS)
    // the far fireflies: light dots over the night
    { const r = rnd(53), seen = []; for (let i = 0; i < 34; i++) { const x = 10 + r() * 370, y = 14 + r() * 290, k = .6 + r() * .55; if (Math.hypot(x - 322, y - 72) < 44 || seen.some(([a, b]) => Math.hypot(a - x, b - y) < 24) || !clear(x, y, 10)) continue; seen.push([x, y]); s += glow(x, y, k); } }

    // ---- under the crown: a soft, shady wood with pale far trees
    s += backWood();

    // ---- the forest floor (seen from a little above), down to the cut
    const groundTop = "M-10,1772 C40,1762 80,1770 120,1766 C200,1758 280,1770 330,1764 C360,1760 380,1766 400,1764";
    s += path(`${groundTop} V${GROUND + 4} H-10Z`, MOSS, 3);
    { const id = uid("g"); s += `<clipPath id="${id}"><path d="${groundTop} V${GROUND + 4} H-10Z"/></clipPath><g clip-path="url(#${id})">`;
      [[40, 1900, 60, 22], [330, 1850, 70, 20], [60, 2030, 70, 18], [340, 2030, 60, 16], [190, 1800, 60, 14]].forEach(([x, y, a, b]) => { s += ell(x, y, a, b, MOSS2); });
      s += `<rect x="-10" y="1750" width="${W + 20}" height="${GROUND - 1740}" fill="url(#btpMoss)"/>`;
      // bare earth showing through the moss in little patches
      [[160, 1790, 16, 5], [236, 1800, 14, 4], [20, 1950, 12, 4], [372, 1874, 12, 4]].forEach(([x, y, a, b]) => { s += ell(x, y, a, b, "#c9a77a") + ell(x + 2, y + 1, a * .7, b * .5, "#b8925f") + pebble(x - a * .35, y - 1, 2.8, 2.1) + pebble(x + a * .4, y + .5, 2, 1.6); });
      s += "</g>"; }
    // clover sprigs and a fallen twig or two
    [[150, 1830], [248, 1858], [30, 2002], [364, 1956], [140, 2040], [282, 1810]].forEach(([x, y]) => { if (!clear(x, y, 6)) return; [0, 2.1, 4.2].forEach((a) => { s += circ(x + Math.cos(a - 1.57) * 3.4, y + Math.sin(a - 1.57) * 3.4, 3.2, "#7fbf68", 1.2); }); s += line(`M${x},${y + 2} l1,6`, "#5f9e4f", 1.3); });
    [["M136,1880 l26,-6 M150,1877 l6,-7", 149, 1877], ["M232,1962 l-24,8 M220,1966 l-4,7", 220, 1966], ["M330,2042 l26,4", 343, 2044]].forEach(([d, x, y]) => { if (clear(x, y, 8)) s += line(d, INK, 4.6) + line(d, "#a8784f", 2.2); });
    // a soft flat shade round the trunk's foot
    s += ell(195, 2050, 190, 22, "#86b260", 0).replace("/>", ' opacity=".55"/>');
    // bushes along the back of the floor
    s += clump([[20, 1768, 22], [52, 1760, 18], [348, 1762, 20], [378, 1770, 22]], "#8cc072", "#78ad62", null, 2.6);
    // fallen leaves, pebbles, grass and little flowers (under everything standing on the floor)
    [[50, 1960, .8, "#f2b35c", "#de9444"], [236, 1906, -1.2, "#e7795e", "#cf6250"], [270, 1846, 2.2, "#f2c86a", "#ddb04e"], [12, 1840, -.4, "#e7795e", "#cf6250"],
      [128, 1924, 1.9, "#f2c86a", "#ddb04e"], [380, 1902, .5, "#f2b35c", "#de9444"], [70, 2010, -.7, "#e7795e", "#cf6250"], [262, 1990, .2, "#f2c86a", "#ddb04e"], [118, 1830, 2.6, "#f2b35c", "#de9444"]]
      .forEach(([x, y, a, f, d]) => { if (clear(x, y - 8, 4)) s += leaf(x, y, 20, a, f, d, .5); });
    [[132, 1898, 5, 4], [262, 1950, 6, 4], [384, 1950, 5, 3.5], [8, 1930, 5, 4], [40, 2040, 4, 3], [348, 2044, 4, 3]].forEach(([x, y, a, b]) => { s += pebble(x, y, a, b); });
    [[124, 1790], [276, 1790], [50, 1840], [386, 1820], [142, 1950], [258, 1920], [12, 2050]].forEach(([x, y]) => { s += grassTuft(x, y, 5); });
    [[40, 1990], [380, 2032], [128, 1860], [268, 2036]].forEach(([x, y]) => { s += blossom(x, y, 3.4, "#fffdf8", "#f3e6cc"); });
    // ferns at the edges
    s += fern(6, 1830, 66, .35) + fern(388, 1846, 58, -.5) + fern(376, 1770, 40, -.2, "#7fbf72", "#67a85e");
    // (update 3) the new patch of floor: moss, a little rain puddle with reeds and a lily pad, leaves, pebbles, clover, ferns
    { let t = ""; [[60, 3200, 60, 18], [340, 3240, 60, 20], [200, 3330, 80, 16], [40, 3360, 50, 14]].forEach(([x, y, a, b]) => { t += ell(x, y, a, b, MOSS2); });
      // the puddle
      { const px = 66, py = 3258, id = uid("pd"); t += ell(px, py + 2, 56, 18, "#7aab55") + `<clipPath id="${id}"><ellipse cx="${px}" cy="${py}" rx="50" ry="15"/></clipPath>` + ell(px, py, 50, 15, WATER) + `<g clip-path="url(#${id})">${ell(px + 14, py + 10, 46, 10, WATER2)}${line(`M${px - 34},${py - 4} q8,-3 16,0 M${px + 4},${py - 7} q7,-3 14,0`, FOAM, 1.8)}</g>` + ell(px, py, 50, 15, "none", 2.4);
        t += ell(px + 14, py + 1, 16, 7, "#7fbf68", 2) + path(`M${px + 14},${py + 1} L${px + 30},${py - 2} L${px + 28},${py + 3}Z`, WATER) + line(`M${px + 14},${py + 1} L${px + 8},${py - 4}`, "#5f9e4f", 1.3);
        [[22, 34, -.15], [30, 44, .1], [114, 40, .2], [106, 30, -.1]].forEach(([x, h, a]) => { const d = `M${x},${py + 4} q${r1(a * 20)},${-h / 2} ${r1(a * 30)},${-h}`; t += line(d, INK, 5) + line(d, "#86b85a", 2.6) + ell(x + a * 30, py + 4 - h + 6, 3, 7, "#a0703e", 1.6); }); }
      [[150, 3180, 2.1, "#f2c86a", "#ddb04e"], [254, 3220, -.8, "#e7795e", "#cf6250"], [14, 3290, .4, "#f2b35c", "#de9444"], [372, 3340, -1.6, "#f2c86a", "#ddb04e"], [130, 3300, 1.2, "#e7795e", "#cf6250"], [262, 3360, .6, "#f2b35c", "#de9444"]]
        .forEach(([x, y, a, f, d]) => { if (clearN(x, y - 8, 4)) t += leaf(x, y, 20, a, f, d, .5); });
      [[140, 3150, 5, 4], [380, 3170, 5, 3.5], [8, 3220, 4, 3], [266, 3310, 6, 4], [140, 3360, 4, 3]].forEach(([x, y, a, b]) => { if (clearN(x, y, 4)) t += pebble(x, y, a, b); });
      [[70, 3150], [270, 3150], [380, 3270], [150, 3240], [16, 3380], [250, 3270]].forEach(([x, y]) => { if (clearN(x, y, 6)) t += grassTuft(x, y, 5); });
      [[120, 3210], [376, 3236], [250, 3180], [60, 3320]].forEach(([x, y]) => { if (clearN(x, y, 5)) t += blossom(x, y, 3.4, "#fffdf8", "#f3e6cc"); });
      [[136, 3270], [276, 3200], [362, 3360]].forEach(([x, y]) => { if (!clearN(x, y, 6)) return; [0, 2.1, 4.2].forEach((a) => { t += circ(x + Math.cos(a - 1.57) * 3.4, y + Math.sin(a - 1.57) * 3.4, 3.2, "#7fbf68", 1.2); }); t += line(`M${x},${y + 2} l1,6`, "#5f9e4f", 1.3); });
      t += fern(2, 3240, 56, .4) + fern(390, 3270, 60, -.45) + mushroom(140, 3330, 12, "#e8a05c", "#cf8644");
      s += NS(t); }

    // ---- the soil (the cutaway), layer by layer
    const top = `M-10,${GROUND} C40,${GROUND - 4} 90,${GROUND + 4} 140,${GROUND} C200,${GROUND - 4} 260,${GROUND + 4} 320,${GROUND} C350,${GROUND - 2} 380,${GROUND + 2} 400,${GROUND}`;
    s += path(`${top} V${HO + 10} H-10Z`, SOIL[0], 3);
    s += path("M-10,2258 C50,2248 100,2268 160,2258 C230,2246 290,2266 400,2252 V2970 H-10Z", SOIL[1], 2.6);
    s += path("M-10,2508 C60,2498 120,2518 200,2504 C270,2492 330,2514 400,2502 V2970 H-10Z", SOIL[2], 2.6);
    s += path("M-10,2690 C50,2678 90,2696 140,2686 C200,2676 250,2694 300,2686 C340,2680 370,2690 400,2684 V2970 H-10Z", SOIL[3], 2.6);
    s += `<rect x="-10" y="${GROUND}" width="${W + 20}" height="${HO - GROUND + 10}" fill="url(#btpSoil)"/>`;
    // the strata: thin broken bands inside each layer
    { const r = rnd(37); [[2120, "#b37b51"], [2196, "#b37b51"], [2330, "#bd8a5f"], [2420, "#bd8a5f"], [2580, "#cb9d72"], [2640, "#cb9d72"]].forEach(([y0, col]) => {
      for (let x = -10 + r() * 30; x < 400; ) { const len = 40 + r() * 80, pts = []; for (let xx = x; xx < Math.min(400, x + len); xx += 8) pts.push([xx, y0 + 4 * Math.sin(xx / 47 + y0) + r() * 1.5]);
        if (pts.length > 1) s += line(poly(pts, false), col, 1.8); x += len + 14 + r() * 40; } }); }
    // little pebble clusters
    [[44, 2300], [330, 2296], [196, 2560], [60, 2648], [318, 2654], [236, 2400]].forEach(([x, y], k) => { const r = rnd(60 + k);
      for (let i = 0; i < 4; i++) { const px = x + (r() - .5) * 26, py = y + (r() - .5) * 12; if (clear(px, py, 5)) s += pebble(px, py, 2.6 + r() * 2.4, 2 + r() * 1.6, i % 2 ? "#e2d8cb" : "#d3c6b6", "#bcae9c"); } });
    // the bedrock: a bed of faceted stones (the spring's cave is cut into it, drawn over them)
    { const r = rnd(41), P0 = POOL; let k = 0;
      for (let y = 2704; y < HO + 14; y += 22) for (let x = -12 + (Math.round(y / 22) % 2) * 17 + r() * 8; x < 402; x += 30 + r() * 10) {
        if (x > P0.x0 + 12 && x < P0.x1 - 12 && y > P0.top + 12 && y < P0.bot - 8) continue;
        const sh = ["#cfc3b5", "#c6b9a9", "#d6cbbe"][k % 3]; k++;
        s += rock(x + (r() - .5) * 6, y + (r() - .5) * 4, 14 + r() * 4, 9.5 + r() * 2.5, 900 + k, { base: sh, dark: "#b8aa98", light: "#e2d9ce", line: "#a39282", lw: 1.5, crack: r() > .8 }); } }
    { const r = rnd(31); for (let i = 0; i < 90; i++) { const x = r() * 390, y = GROUND + 14 + r() * 620, col = y < 2258 ? "#a8714a" : y < 2508 ? "#b8835a" : "#c4976b"; const a = 2 + r() * 3, b = 1.2 + r() * 1.4; if (clear(x, y, 6)) s += ell(x, y, a, b, col); } }
    [[22, 2110, 9, 6], [372, 2120, 10, 7], [228, 2350, 8, 6], [18, 2450, 11, 8], [364, 2360, 9, 6], [160, 2650, 12, 8], [372, 2640, 8, 6], [200, 2470, 7, 5], [330, 2512, 6, 4], [24, 2600, 8, 6]]
      .forEach(([x, y, a, b]) => { if (clear(x, y, 6)) s += pebble(x, y, a, b); });
    // the bedrock: big rounded stones round the spring (never over its water)
    [[6, 2764, 30, 20], [384, 2764, 30, 20], [4, 2882, 22, 24], [386, 2884, 22, 24], [110, 2722, 24, 12], [292, 2724, 26, 13]].forEach(([x, y, a, b], k) => { s += rock(x, y, a, b, 70 + k, { crack: k % 2 === 0 }); });

    // ---- burrows (dug-out dens)
    const den = (x, y, a, b) => { const id = uid("d"); return `<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}"/></clipPath>${ell(x, y, a, b, DEN)}<g clip-path="url(#${id})">${ell(x, y + b * .75, a * 1.1, b * .55, DEN2)}</g>${ell(x, y, a, b, "none", 3)}`; };
    s += den(112, 2190, 62, 30);   // the dung beetles' den
    s += den(84, 2470, 52, 28);    // the burying beetle's
    s += den(272, 2470, 58, 30);   // the acorn weevil's, with its acorn (TOYS)
    // (update 3) the new band of soil: the minotaur beetle's deep burrow (with its stash of snacks), the June beetle's chamber
    { let t = den(300, 4030, 40, 24) + den(92, 4026, 42, 24);
      [[332, 4044, 3.4], [338, 4036, 3], [326, 4050, 2.8]].forEach(([x, y, k]) => { t += circ(x, y, k, "#9a6a44", 1.4); });
      { const r = rnd(43); for (let x = -10 + r() * 30; x < 400;) { const len = 40 + r() * 80, pts = []; for (let xx = x; xx < Math.min(400, x + len); xx += 8) pts.push([xx, 4062 + 4 * Math.sin(xx / 47) + r() * 1.5]);
        if (pts.length > 1) t += line(poly(pts, false), "#cb9d72", 1.8); x += len + 14 + r() * 40; } }
      [[160, 3990, 4, 3], [220, 4010, 5, 3.5], [24, 3996, 4, 3], [370, 4000, 5, 3.5], [200, 4060, 3, 2.4]].forEach(([x, y, a, b]) => { if (clearN(x, y, 5)) t += pebble(x, y, a, b); });
      s += NS(t); }
    // the spring: a cave in the bedrock, half full of clear water, with a clean waterline (no rocks over the water)
    { const P = POOL, cave = `M${P.x0},${P.bot - 30} C${P.x0},${P.top + 10} ${P.x0 + 60},${P.top} 195,${P.top} C${P.x1 - 60},${P.top} ${P.x1},${P.top + 10} ${P.x1},${P.bot - 30} C${P.x1},${P.bot - 6} ${P.x1 - 40},${P.bot} 195,${P.bot} C${P.x0 + 40},${P.bot} ${P.x0},${P.bot - 6} ${P.x0},${P.bot - 30}Z`, id = uid("cv");
      s += path(cave, "#5e3b28") + `<clipPath id="${id}"><path d="${cave}"/></clipPath><g clip-path="url(#${id})">`;
      s += path(`M${P.x0 - 4},${P.top + 4} H${P.x1 + 4} V${P.top + 22} C300,${P.top + 30} 90,${P.top + 30} ${P.x0 - 4},${P.top + 22}Z`, "#4d3021");
      [[96, 2786], [150, 2780], [236, 2781], [292, 2788], [124, 2783], [262, 2784]].forEach(([x, y], k) => { const h = 7 + (k % 3) * 3; s += path(`M${x - 4},${y - 6} C${x - 4},${y + h * .5} ${x - 3.4},${y + h} ${x},${y + h} C${x + 3.4},${y + h} ${x + 4},${y + h * .5} ${x + 4},${y - 6}Z`, "#6e4a35", 1.4); });   // rounded root tips (no points: they read as teeth)
      s += line(`M${P.x0 + 30},${P.top + 26} l18,-3 l12,4 M${P.x1 - 70},${P.top + 24} l16,3 l14,-4 M${P.x0 + 8},${P.top + 52} l10,8 M${P.x1 - 8},${P.top + 48} l-9,10`, "#7a5440", 1.6);
      s += `<rect x="${P.x0 - 4}" y="${P.line}" width="${P.x1 - P.x0 + 8}" height="${P.bot - P.line + 4}" fill="${WATER}"/>`;
      s += ell(195, P.bot + 6, 150, 34, WATER2);
      s += line(`M${P.x0 - 4},${P.line} H${P.x1 + 4}`, INK, 2.6);
      s += line(`M${P.x0 + 6},${P.line + 3.5} H${P.x1 - 6}`, FOAM, 2);
      [[90, 2856, 18], [300, 2862, 14], [196, 2894, 22]].forEach(([x, y, w]) => { s += line(`M${x - w},${y} q${w / 2},-4 ${w},0 q${w / 2},4 ${w},0`, FOAM, 1.8); });
      // little stones on the pool's floor, under water
      [[100, 2892, 11, 6], [300, 2891, 12, 6], [150, 2899, 9, 5], [200, 2903, 8, 4]].forEach(([x, y, a, b], k) => { s += rock(x, y, a, b, 80 + k, { base: "#86c3d6", dark: "#74b2c7", light: "#a6d8e6", line: "#5a9db3", lw: 1.4 }); });
      s += "</g>" + path(cave, "none", 3); }

    // ---- the roots (over the soil, under the dens' beetles)
    s += limb(LIMB.R4, 18, 5, { hairs: 7 }) + limb(LIMB.R5, 20, 5, { hairs: 7 });
    s += limb(LIMB.RL, 66, 8, { k: .7, hairs: 10 }) + limb(LIMB.RR, 66, 8, { k: .7, hairs: 10 }) + limb(LIMB.RC, 74, 7, { k: .6, hairs: 14 });
    // rootlets
    [[[170, 2380], [146, 2400], [134, 2420], [128, 2440]], [[184, 2560], [212, 2590], [222, 2620], [214, 2650]], [[40, 2200], [18, 2230], [8, 2260], [4, 2290]],
      [[250, 2250], [270, 2280], [264, 2310], [252, 2330]], [[356, 2190], [340, 2220], [344, 2250], [334, 2280]], [[182, 2660], [162, 2690], [152, 2720], [154, 2744]],
      [[188, 2740], [204, 2760], [210, 2784], [208, 2816]], [[180, 2760], [168, 2778], [166, 2796], [170, 2808]]]
      .forEach((p) => { s += limb(p, 7, 2.6, { lw: 2, grain: false, hairs: 4 }); });
    // the dung beetle's ball, in its den
    { const id = uid("db"); s += `<clipPath id="${id}"><circle cx="118" cy="2204" r="11"/></clipPath>` + circ(118, 2204, 11, "#9a6a44") + `<g clip-path="url(#${id})">${ell(123, 2210, 10, 7, "#7f5236")}</g>`;
      [[112, 2199, 1.6], [120, 2197, 1.3], [124, 2204, 1.5], [114, 2208, 1.4], [119, 2210, 1.2]].forEach(([x, y, k]) => { s += circ(x, y, k, "#b5835a"); });
      s += line("M108,2203 l5,-2 M121,2201 l4,3 M116,2213 l5,-1", "#d9b277", 1.2) + circ(118, 2204, 11, "none", 2.4); }
    // pale toadstools sprouting in the lower left den
    s += mushroom(54, 2494, 15, "#f3dcb0", "#e2c18f", false) + mushroom(118, 2496, 11, "#f3dcb0", "#e2c18f", false);

    // ---- the cut edge: a mossy lip with grass, the roots going down through it
    s += path(`${top} L400,${GROUND + 10} C360,${GROUND + 16} 320,${GROUND + 8} 280,${GROUND + 14} C230,${GROUND + 20} 180,${GROUND + 8} 130,${GROUND + 14} C80,${GROUND + 20} 40,${GROUND + 10} -10,${GROUND + 14}Z`, LIP, 2.6);
    { const rg = rnd(13); for (let x = 4; x < 390; x += 12 + rg() * 18) { if (FEET.some(([a, b]) => x > a - 6 && x < b + 6)) continue; s += grassTuft(x, GROUND + 4 + Math.sin(x) * 2, 3.5 + rg() * 3.5, rg() > .5 ? LIP : "#9ccb72"); } }

    // ---- the two side branches (drawn first, so they grow out from behind the trunk's edge), each ending in a leafy tuft
    s += leaf(18, 1092, 30, -1.1, LEAF, LEAF2) + leaf(22, 1094, 26, -.3, LEAF3, LEAF) + limb(LIMB.SL, 24, 7) + clump([[16, 1078, 16], [34, 1068, 12]], LEAF, LEAF2, LEAF3, 2.6);
    s += leaf(372, 1452, 30, 1.2, LEAF, LEAF2) + leaf(370, 1450, 26, .4, LEAF3, LEAF) + limb(LIMB.SR, 22, 7) + clump([[378, 1440, 16], [360, 1432, 11]], LEAF, LEAF2, LEAF3, 2.6);
    s += NS(leaf(14, 2126, 30, -1.1, LEAF, LEAF2) + leaf(18, 2128, 26, -.3, LEAF3, LEAF) + limb(NLIMB.NSL, 24, 7) + clump([[12, 2112, 16], [30, 2102, 12]], LEAF, LEAF2, LEAF3, 2.6)
      + leaf(374, 2356, 30, 1.2, LEAF, LEAF2) + leaf(372, 2354, 26, .4, LEAF3, LEAF) + limb(NLIMB.NSR, 22, 7) + clump([[380, 2344, 16], [362, 2336, 11]], LEAF, LEAF2, LEAF3, 2.6)
      + leaf(376, 2642, 30, 1.2, LEAF, LEAF2) + leaf(374, 2640, 26, .4, LEAF3, LEAF) + limb(NLIMB.NSR2, 22, 7) + clump([[382, 2630, 16], [364, 2622, 11]], LEAF, LEAF2, LEAF3, 2.6)
      + leaf(16, 2582, 30, -1.1, LEAF, LEAF2) + leaf(20, 2584, 26, -.3, LEAF3, LEAF) + limb(NLIMB.NSL2, 24, 7) + clump([[14, 2568, 16], [32, 2558, 12]], LEAF, LEAF2, LEAF3, 2.6));
    // ---- the trunk: bark, a shady side, a sunny edge, long grooves; it flares into its three root buttresses
    const TD = trunkD(), tid = uid("t");
    s += `<clipPath id="${tid}"><path d="${TD}"/></clipPath>` + path(TD, BARK) + `<g clip-path="url(#${tid})">`;
    { let sh = "", hi = "";
      const ys = []; for (let y = 900; y <= GROUND + 6; y += 6) ys.push(y);
      sh = poly(ys.map((y) => { const [a, b] = edgeAt(y); return [a + (b - a) * (.64 + .04 * Math.sin(y / 60)), y]; }).concat([[420, GROUND + 6], [420, 900]]));
      hi = poly(ys.filter((y) => y < 2040).map((y) => [edgeAt(y)[0] + 8 + 3 * Math.sin(y / 40), y]).concat(ys.filter((y) => y < 2040).reverse().map((y) => [edgeAt(y)[0] + 16 + 3 * Math.sin(y / 40), y])));
      s += path(sh, BARK2) + path(hi, "#a97551"); }
    s += `<rect x="0" y="900" width="${W}" height="${GROUND - 894}" fill="url(#btpBark)"/>`;
    { const rr = rnd(6); [.14, .29, .43, .57, .7, .84].forEach((f, k) => { let y = 920 + rr() * 90;
      while (y < GROUND - 20) { const len = 26 + rr() * 60; const pts = []; for (let yy = y; yy < Math.min(GROUND - 4, y + len); yy += 5) { const [a, b] = edgeAt(yy); pts.push([a + (b - a) * f + 2.5 * Math.sin(yy / 15 + k * 2), yy]); }
        if (pts.length > 1 && clear(pts[0][0], y + len / 2, 2)) s += line(poly(pts, false), f > .62 ? GROOVE2 : GROOVE, 1.6); y += len + 30 + rr() * 50; } }); }
    // little cross-cracks between the bark plates
    { const r = rnd(8); for (let i = 0, n = 0; i < 140 && n < 46; i++) { const y = 930 + r() * (GROUND - 990), [a, b] = edgeAt(y), x = a + (b - a) * (.08 + r() * .84); if (!clear(x, y, 4)) continue; n++;
      s += line(`M${r1(x - 4)},${r1(y)} q4,${r1(1.5 + r() * 2)} 8,${r1(-1 + r() * 2)}`, x > a + (b - a) * .62 ? GROOVE2 : GROOVE, 1.4); } }
    // knots, moss and lichen (never under a beetle)
    [[170, 1188, 5], [226, 1132, 4.5], [158, 1590, 5.5], [252, 1450, 4.5], [184, 1716, 5], [266, 1860, 6], [130, 1900, 6], [216, 1390, 4]].forEach(([x, y, k]) => { if (clear(x, y, k * 2.6)) s += knot(x, y, k); });
    [[edgeAt(1110)[0] + 16, 1110, 22], [edgeAt(1352)[0] + 15, 1352, 20], [edgeAt(1560)[0] + 17, 1560, 24], [edgeAt(1780)[0] + 19, 1780, 26], [edgeAt(1930)[0] + 22, 1930, 30], [edgeAt(1980)[1] - 22, 1980, 26], [edgeAt(1250)[1] - 15, 1250, 18], [70, 2036, 30], [196, 2040, 26], [320, 2034, 28]]
      .forEach(([x, y, w], k) => { if (clear(x, y, w * .4)) s += mossPatch(x, y, w, 500 + k); });
    [[180, 1036, 5], [236, 1200, 4.5], [146, 1286, 5], [244, 1520, 5], [196, 1556, 4], [150, 1700, 5], [250, 1752, 4.5], [204, 1880, 5.5], [110, 1990, 5]].forEach(([x, y, k]) => { if (clear(x, y, k + 4)) s += lichen(x, y, k); });
    { const rr = rnd(5); [.22, .36, .5, .63, .78, .9].forEach((f, k) => { let y = 900 + rr() * 60;
      while (y < GROUND - 20) { const len = 70 + rr() * 110; const pts = []; for (let yy = y; yy < Math.min(GROUND - 4, y + len); yy += 5) { const [a, b] = edgeAt(yy); pts.push([a + (b - a) * f + 3 * Math.sin(yy / 18 + k), yy]); }
        if (pts.length > 1) s += line(poly(pts, false), f > .62 ? GROOVE2 : GROOVE, 2.2); y += len + 16 + rr() * 30; } }); }
    // (update 3) the new stretch of trunk gets its own bark marks, knots, moss and lichen
    { const g0 = Y(1545) + 4, g1 = g0 + 612, E0 = edgeAt(1545), r = rnd(19); let t = "";
      for (let i = 0, n = 0; i < 160 && n < 30; i++) { const y = g0 + r() * (g1 - g0), x = E0[0] + (E0[1] - E0[0]) * (.08 + r() * .84); if (!clearN(x, y, 4)) continue; n++;
        t += line(`M${r1(x - 4)},${r1(y)} q4,${r1(1.5 + r() * 2)} 8,${r1(-1 + r() * 2)}`, x > E0[0] + (E0[1] - E0[0]) * .62 ? GROOVE2 : GROOVE, 1.4); }
      [.14, .29, .43, .57, .7, .84].forEach((f, k) => { let y = g0 + r() * 60; while (y < g1 - 20) { const len = 26 + r() * 50, x0 = E0[0] + (E0[1] - E0[0]) * f, pts = [];
        for (let yy = y; yy < Math.min(g1, y + len); yy += 5) pts.push([x0 + 2.5 * Math.sin(yy / 15 + k * 2), yy]);
        if (pts.length > 1 && clearN(x0, y + len / 2, 2)) t += line(poly(pts, false), f > .62 ? GROOVE2 : GROOVE, 1.6); y += len + 40 + r() * 60; } });
      [[150, 2200, 5], [240, 2290, 4.5], [156, 2510, 5], [244, 2610, 5], [200, 2700, 4]].forEach(([x, y, k]) => { if (clearN(x, y, k * 2.6)) t += knot(x, y, k); });
      [[E0[0] + 16, 2300, 22], [E0[0] + 15, 2520, 20], [E0[1] - 16, 2380, 20], [E0[1] - 15, 2600, 18]].forEach(([x, y, w], k) => { if (clearN(x, y, w * .4)) t += mossPatch(x, y, w, 540 + k); });
      [[150, 2140, 5], [242, 2150, 4.5], [214, 2400, 5], [148, 2610, 4.5], [206, 2500, 4]].forEach(([x, y, k]) => { if (clearN(x, y, k + 4)) t += lichen(x, y, k); });
      s += NS(t); }
    // moss at the buttresses' feet
    s += "</g>" + line(trunkEdge(), INK, 3);
    [[48, GROUND], [84, GROUND], [176, GROUND], [214, GROUND], [312, GROUND], [346, GROUND]].forEach(([x, y]) => { s += grassTuft(x, y + 2, 4.5, "#8fbf66"); });
    // knotholes and the big hollow (the stag beetle's home)
    [[176, 1088, 9, 12], [238, 1656, 8, 10], [150, 1474, 6, 8], [244, 1980, 7, 9]].forEach(([x, y, a, b]) => { s += ell(x, y, a + 4, b + 4, BARK3, 2.4) + ell(x, y, a, b, "#5b3826", 2.2); });
    { const x = 198, y = 1240, id = uid("h"); s += ell(x, y, 34, 42, BARK3, 2.8) + `<clipPath id="${id}"><ellipse cx="${x}" cy="${y + 2}" rx="26" ry="34"/></clipPath>` + ell(x, y + 2, 26, 34, "#4e2f20") + `<g clip-path="url(#${id})">${ell(x - 8, y - 8, 22, 30, "#3f2619")}</g>` + ell(x, y + 2, 26, 34, "none", 2.6);
      s += line(`M${x - 30},${y - 18} q-6,10 -4,22 M${x + 31},${y - 12} q5,10 2,24`, GROOVE, 2); }
    // (update 3) the hermit beetle's hollow and two more knotholes on the new stretch
    { const x = 196, y = 2344, id = uid("h2"); let t = ell(x, y, 26, 31, BARK3, 2.8) + `<clipPath id="${id}"><ellipse cx="${x}" cy="${y + 2}" rx="19" ry="24"/></clipPath>` + ell(x, y + 2, 19, 24, "#4e2f20") + `<g clip-path="url(#${id})">${ell(x - 6, y - 6, 16, 22, "#3f2619")}</g>` + ell(x, y + 2, 19, 24, "none", 2.6);
      t += line(`M${x - 23},${y - 13} q-5,8 -3,17 M${x + 24},${y - 9} q4,8 1,18`, GROOVE, 2);
      [[232, 2188, 7, 9], [156, 2346, 6, 8], [202, 2470, 6, 8]].forEach(([a, b, c, d]) => { if (clearN(a, b, 10)) t += ell(a, b, c + 4, d + 4, BARK3, 2.4) + ell(a, b, c, d, "#5b3826", 2.2); });
      s += NS(t); }
    // shelf fungus: right (the Hercules beetle's ledge) and left (the Atlas beetle's)
    const shelf = (x, y, w, dir) => { const d = `M${x},${y - 8} C${x + dir * w * .5},${y - 16} ${x + dir * w},${y - 10} ${x + dir * w},${y - 2} C${x + dir * w},${y + 8} ${x + dir * w * .4},${y + 10} ${x},${y + 8}Z`, id = uid("f");
      return path(d, "#f3dcb0") + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${path(`M${x},${y + 1} C${x + dir * w * .5},${y - 2} ${x + dir * w},${y} ${x + dir * w + dir * 2},${y + 1} V${y + 14} H${x}Z`, "#e9a86a")}</g>` + path(d, "none", 2.4) + line(`M${x + dir * w * .25},${y - 9} q${dir * w * .3},-3 ${dir * w * .55},2`, "#d99a5c", 1.6); };
    s += shelf(r1(xr(1394) - 4), 1394, 52, 1) + shelf(r1(xr(1416) - 4), 1416, 40, 1) + shelf(r1(xl(1648) + 4), 1648, 52, -1) + shelf(r1(xl(1668) + 4), 1668, 38, -1);

    // ---- the crown: leaves poking into the night, the dark back crown, vines, the big limbs, the bright front clumps
    [[30, 300, -.5], [70, 262, -.2], [120, 236, .1], [160, 214, -.3], [252, 214, .3], [294, 238, -.1], [338, 262, .25], [376, 300, .5], [110, 250, -.8], [282, 228, .8], [8, 340, -1]]
      .forEach(([x, y, a], i) => { s += leaf(x, y + 30, 34, a, i % 2 ? BACK : "#5fa86c", BACK2); });
    const BC = [[20, 420, 100], [110, 330, 88], [200, 300, 92], [290, 330, 88], [380, 420, 100], [0, 610, 110], [390, 620, 110], [110, 560, 110], [280, 560, 110], [195, 470, 110],
      [50, 800, 110], [340, 800, 110], [195, 760, 120], [120, 900, 80], [270, 900, 80], [195, 930, 60], [30, 930, 60], [360, 930, 60], [100, 690, 80], [290, 690, 80]];
    // (update 3) the back crown is drawn once in the grown tree's coordinates: the old circles moved, new ones in the gap
    const GBC = [[0, 700, 110], [100, 690, 100], [195, 660, 100], [290, 690, 100], [390, 700, 110], [40, 820, 110], [150, 800, 100], [250, 800, 100], [360, 820, 110],
      [0, 960, 110], [110, 940, 110], [200, 920, 100], [290, 940, 110], [390, 960, 110], [60, 1080, 110], [195, 1060, 110], [330, 1080, 110], [0, 1190, 100], [390, 1190, 100], [120, 1190, 90], [270, 1190, 90]];
    s += NS(clump(BC.map(([x, y, r]) => [x, Y(y), r]).concat(GBC), BACK, BACK2, null, 3, "btpLeafB"));
    { const r3 = rnd(78); let t = "", n = 0; for (let i = 0; i < 600 && n < 26; i++) { const x = r3() * 390, y = 660 + r3() * 540, a = r3() * 6.28;
      if (!clearN(x, y, 24) || [[56, 702], [332, 806], [60, 990], [330, 1086], [196, 716], [196, 962], [304, 690], [92, 862]].some(([cx, cy]) => Math.hypot(cx - x, cy - y) < 62)) continue; n++;
      t += leaf(x, y, 21, a, "#6cb877", "#57a265", .44) + leaf(x, y, 18, a + .8, "#62ad6e", BACK, .44); } s += NS(t); }
    // little sprigs all over the back crown, so it reads as leaves, not a lawn
    { const r3 = rnd(77); let n = 0; for (let i = 0; i < 800 && n < 30; i++) { const x = r3() * 390, y = 280 + r3() * 640, a = r3() * 6.28;
      if (!BC.slice(0, 13).some(([cx, cy, cr]) => Math.hypot(x - cx, y - cy) < cr - 22) || !clear(x, y, 22)) continue; n++;
      s += leaf(x, y, 21, a, "#6cb877", "#57a265", .44) + leaf(x, y, 18, a + .8, "#62ad6e", BACK, .44); } }
    // vines hanging under the crown, each from a branch's underside
    [[34, 930, 1050], [362, 940, 1180], [128, 940, 1020], [270, 940, 1010]].forEach(([x, y0, y1], k) => { const d = `M${x},${y0} C${x + 14},${y0 + 80} ${x - 14},${y0 + 160} ${x + 6},${y1}`;
      s += line(d, INK, 5.6) + line(d, "#6aa85c", 2.6);
      for (let i = 1; i < 6; i++) { const t = i / 6, u = 1 - t, xx = u * u * u * x + 3 * u * u * t * (x + 14) + 3 * u * t * t * (x - 14) + t * t * t * (x + 6), yy = u * u * u * y0 + 3 * u * u * t * (y0 + 80) + 3 * u * t * t * (y0 + 160) + t * t * t * y1;
        s += leaf(xx, yy, 15, (i % 2 ? 1 : -1) * 1.9, LEAF3, LEAF); } });
    s += limb(LIMB.UL, 22, 10) + limb(LIMB.UR, 22, 10) + limb(LIMB.L, 44, 18) + limb(LIMB.R, 44, 18) + limb(LIMB.C, 56, 16);
    s += NS(limb(NLIMB.NL1, 26, 10) + limb(NLIMB.NR1, 26, 10) + limb(NLIMB.NL2, 26, 10) + limb(NLIMB.NR2, 26, 10));
    // the top twig climbs out of the crown into the night, for the firefly
    s += leaf(205, 214, 24, -.9, LEAF, LEAF2) + leaf(206, 232, 22, .9, LEAF3, LEAF) + limb(LIMB.TW, 10, 5, { lw: 2.4 });
    const FC = [
      [[60, 455, 46], [100, 440, 40], [80, 496, 40], [36, 492, 30]],
      [[300, 450, 46], [336, 462, 40], [292, 494, 36], [352, 498, 28]],
      [[176, 324, 44], [222, 344, 42], [198, 296, 34], [146, 346, 28], [252, 360, 26]],
      [[54, 700, 46], [92, 722, 40], [26, 732, 34]],
      [[334, 698, 44], [300, 726, 36], [364, 728, 34]],
      [[112, 898, 44], [72, 918, 36], [146, 924, 28]],
      [[282, 902, 44], [322, 920, 36], [248, 926, 28]],
    ];
    FC.forEach((cs) => { s += clump(cs, LEAF, LEAF2, LEAF3, 3, "btpLeafF"); });
    { const NFC = [
        [[50, 690, 42], [88, 678, 32], [28, 722, 30], [84, 718, 32]], [[304, 688, 34], [334, 700, 26], [278, 702, 22]], [[196, 718, 36], [166, 734, 26], [226, 736, 26]],
        [[338, 796, 42], [302, 784, 30], [362, 826, 30], [306, 822, 30]], [[94, 862, 32], [66, 872, 24], [120, 876, 20]], [[196, 962, 30], [222, 980, 22], [170, 980, 22]],
        [[56, 984, 42], [92, 972, 32], [30, 1012, 30], [90, 1010, 32]], [[332, 1080, 42], [298, 1068, 30], [358, 1108, 30], [302, 1104, 32]]];
      let t = ""; NFC.forEach((cs) => { t += clump(cs, LEAF, LEAF2, LEAF3, 3, "btpLeafF"); });
      [[28, 676], [112, 668], [14, 740], [120, 734], [262, 698], [340, 672], [178, 696], [228, 700], [290, 770], [376, 800], [374, 846], [62, 852], [128, 862], [176, 960], [232, 966],
        [24, 960], [112, 962], [14, 1030], [120, 1018], [292, 1050], [366, 1060], [366, 1118], [280, 1124]].forEach(([x, y], i) => { if (!clearN(x, y, 6)) return; t += blossom(x, y, 5); if (i % 2 && clearN(x + 11, y + 6, 6)) t += blossom(x + 11, y + 6, 4, "#fff1d6", "#f3d7a8"); });
      s += NS(t); }
    // blossoms in little sprays (none under a beetle)
    [[40, 420], [120, 452], [26, 470], [318, 418], [362, 478], [268, 476], [150, 312], [250, 322], [196, 268], [20, 680], [120, 700], [362, 676], [272, 712],
      [96, 870], [140, 900], [300, 878], [250, 914], [190, 400], [140, 610], [250, 606], [60, 600], [330, 590], [110, 380], [280, 386]].forEach(([x, y], i) => {
      if (!clear(x, y, 6)) return; s += blossom(x, y, 5); if (i % 2 && clear(x + 11, y + 6, 6)) s += blossom(x + 11, y + 6, 4, "#fff1d6", "#f3d7a8"); });

    // the firefly beetle's own light, behind its tail (flat see-through rings)
    { const q = spotOld("firefly"); s += glow(q[0], q[1] + q[2] * .3, 1.5); }
    // ---- the floor's log (the snail and the tortoise-teddy's), lying along the right
    { const lg = "M262,1934 C262,1922 274,1920 282,1920 H368 C378,1920 384,1926 384,1934 C384,1942 378,1948 368,1948 H282 C272,1948 262,1946 262,1934Z", id = uid("lg");
      s += `<clipPath id="${id}"><path d="${lg}"/></clipPath>` + path(lg, BARK) + `<g clip-path="url(#${id})"><rect x="258" y="1937" width="130" height="16" fill="${BARK2}"/>${line("M290,1928 H340 M300,1942 H360 M272,1932 H284 M318,1934 H332 M348,1928 H362", GROOVE, 1.8)}${line("M278,1946 H296 M330,1945 H352 M306,1938 H318", GROOVE2, 1.6)}<g transform="rotate(90 342 1933)">${knot(342, 1933, 3)}</g>${mossPatch(296, 1921, 26, 77)}</g>` + path(lg, "none", 2.6);
      s += ell(370, 1934, 10, 13, "#e8c69a", 2.4) + line("M370,1934 m0,-6 a6,6 0 1 1 -5,5 M370,1934 m0,-9.5 a9,9.5 0 0 1 8,6", "#c9a070", 1.6);
    }

    // ---- the zone signs
    s += line("M150,946 L156,980 M240,946 L234,980", INK, 2.2) + sign(195, 990, `TREETOP · ${cnt("top")}`);
    s += sign(195, 1756, `THE TRUNK · ${cnt("trunk")}`);
    { const w = sign(195, 2002, `FOREST FLOOR · ${cnt("floor")}`); s += w; }
    s += sign(195, HO - 24, `THE ROOTS · ${cnt("roots")}`);
    return `<svg class="mu-bg bt-bg" viewBox="0 0 ${W} ${H}" aria-hidden="true">${remap(s)}</svg>`;
  }

  // the background under each beetle, for its not-found shade
  const SHADE = { leaf: "#3f8558", bark: "#6e4630", sky: "#55639a", moss: "#6f9a4e", soil: "#8e5a3a", den: "#5e3b28", water: "#5aa3bb" };
  const shadeAt = (id) => SHADE[(SPOTS[id] || [])[6]] || SHADE.bark;
  // where the welcome sits when no beetle is found yet (on the first screen, the soil above the spring, clear of beetles)
  const WELCOME = { x: 70, y: Y(2640), w: 250, h: 92 };
  // the front fireflies (light dots that slowly glow), in the crown and the night: [x, y, size]
  // (never on the wood: a light dot on a branch read as a shine, round 2)
  const offWood = (x, y) => ["C", "L", "R", "UL", "UR", "SL", "SR"].every((k) => { for (let t = 0; t <= 1; t += .05) { const q = bez(LIMB[k], t); if (Math.hypot(q[0] - x, q[1] - y) < 30) return false; } return true; }) && !(y > 900 && x > xl(y) - 16 && x < xr(y) + 16);
  const FLIES = []; { const r = rnd(91); for (let i = 0; i < 120 && FLIES.length < 12; i++) { const x = 14 + r() * 362, y = 200 + r() * 1000; if (!clear(x, y, 14) || !offWood(x, y) || FLIES.some(([a, b]) => Math.hypot(a - x, b - y) < 60)) continue; FLIES.push([r1(x), r1(y), r1(.8 + r() * .3)]); } FLIES.forEach((f) => { f[1] = Y(f[1]); }); }

  const POOLN = { x0: POOL.x0, x1: POOL.x1, top: Y(POOL.top), line: Y(POOL.line), bot: Y(POOL.bot) };
  window.MUSEUM_BUGTREE = { W, H, Y, ZONES, SPOTS, spot, scene, TOYS, POOL: POOLN, WELCOME, FLIES, shadeAt, LIMB };
})();
