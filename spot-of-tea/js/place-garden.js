// Spot of Tea: the windmill garden (the town's garden-puzzle corner, and Carrot Patch's carrots). A sunny afternoon:
// the windmill turns slowly, an apple tree, the hedge and the vegetable beds. Snowball stands on the garden path.
(function () {
  "use strict";
  const T = window.TEA_SCENE, P = T.P, COL = T.COL, K = T.PAL, { S, tube, shadow, icon, sparkle, leaf, cloud } = T.art;
  const INK = K.INK, CREAM = K.CREAM, GOLD = K.GOLD, GOLD2 = K.GOLD2;
  const SKYC = "#d9ecf2", HILL = "#b9d69b", HILL2 = "#a3c784", HEDGE = "#5f9a58", HEDGE2 = "#6ea862", GRASS = "#a9cd8a", GRASS2 = "#97bf78",
    PATH = "#ead5a8", PATH2 = "#d8be8c", SOIL = "#b9875a", TOWER = "#f7ecd2", CARROT = "#e98a45", APPLE = "#d0505a";
  const carrotTop = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,0 C-5,-6 -7,-12 -5,-16 C-2,-12 0,-7 0,0 Z M0,0 C1,-8 4,-14 8,-15 C7,-10 4,-5 0,0 Z M0,0 C-1,-9 0,-15 2,-19 C4,-14 3,-7 0,0 Z" fill="${K.GRN}" ${S(1.3 / k)}/></g>`;

  // ---------- the parts (all prefixed g, for garden) ----------
  // the sun with its soft face (the house sun, as in the shop window)
  P.gsun = { name: "sun", box: [-17, -17, 17, 17], slide: true,
    draw(v) {
      let r = ""; for (let i = 0; i < 8; i++) r += `<path d="M0,-12 L2.6,-15.6 L0,-17 L-2.6,-15.6 Z" transform="rotate(${i * 45})" fill="${COL.butter}" ${S(1.2)}/>`;
      const eyes = v.face === "sleepy" ? `<path d="M-6,-1 q2,2 4,0 M2,-1 q2,2 4,0" fill="none" ${S(1.4)}/>` : `<ellipse cx="-4" cy="-1.6" rx="1.3" ry="2" fill="${INK}"/><ellipse cx="4" cy="-1.6" rx="1.3" ry="2" fill="${INK}"/>`;
      return r + `<circle r="11.6" fill="${COL.butter}" ${S(2)}/>` + eyes + `<ellipse cx="-7" cy="3.4" rx="2.2" ry="1.4" fill="${K.CH}"/><ellipse cx="7" cy="3.4" rx="2.2" ry="1.4" fill="${K.CH}"/><path d="M-2.4,3.6 q2.4,2.4 4.8,0" fill="none" ${S(1.4)}/>`;
    } };
  // a diamond kite with a bow tail
  P.gkite = { name: "kite", box: [-18, -22, 18, 22], lop: true, gone: true, cols: ["coral", "butter", "sky"], noun: "kite",
    details: [{ key: "nb", vals: [false, true], kind: "detail", say: "The kite has its little bows back on the tail." }],
    draw(v) {
      const c = COL[v.c], c2 = v.c === "butter" ? COL.coral : COL.butter;
      return `<path d="M0,10 C-3,14 4,16 2,20 C0,23 -6,21 -10,22" fill="none" ${S(1.4)}/>` + (v.nb ? "" : `<path d="M-1,14.6 l-4,-2.6 v5.2 Z M-1,14.6 l4,-2.6 v5.2 Z" fill="${c2}" ${S(1.1)}/><path d="M-7,20.4 l-3.4,-2.8 l-.6,5 Z M-7,20.4 l3.4,-1.8 l-.2,4.8 Z" fill="${c}" ${S(1.1)}/>`) +
        `<path d="M0,-21 L13,-4 L0,10 L-13,-4 Z" fill="${c}" ${S(2)}/><path d="M0,-21 L0,10 M-13,-4 H13" ${S(1.3)}/><path d="M0,-21 L13,-4 L0,-4 Z" fill="${c2}" ${S(1.3)}/><path d="M0,10 L-13,-4 L0,-4 Z" fill="${c2}" ${S(1.3)}/>` +
        `<path d="M13,-4 C20,4 18,12 18,22" fill="none" stroke="${INK}" stroke-width=".9" opacity=".6"/>`;
    } };
  // the town's hot-air balloon: a round envelope with panels, a gold band and a wicker basket
  P.gballoon = { name: "hot-air balloon", box: [-19, -2, 19, 56], cols: ["coral", "sky", "sage", "butter"], noun: "balloon", slide: true, gone: true,
    draw(v) {
      const c = COL[v.c], c2 = v.c === "butter" ? COL.cream : COL.cream;
      return `<path d="M0,2 V-2" ${S(1.4)}/><path d="M0,-2 L7,0 L0,2.4 Z" fill="${COL.coral}" ${S(1)}/>` +
        `<path d="M0,2 C-22,2 -22,32 -6,40 H6 C22,32 22,2 0,2 Z" fill="${c}" ${S(2)}/><path d="M0,2 C-9,10 -9,32 -3,40 H3 C9,32 9,10 0,2 Z" fill="${c2}" ${S(1.4)}/>` +
        `<path d="M-15.6,26 C-6,29 6,29 15.6,26" fill="none" stroke="${GOLD}" stroke-width="2.4"/><path d="M-5,40 L-6,46 M5,40 L6,46" ${S(1.2)}/>` +
        `<path d="M-7,46 H7 L6,54 C6,55 5,56 4,56 H-4 C-5,56 -6,55 -6,54 Z" fill="${K.WOOD2}" ${S(1.7)}/><path d="M-6.4,49.6 H6.4" stroke="${K.WOOD}" stroke-width="1.3"/>`;
    } };
  // a cluster of apples on the tree, with a leaf
  P.gapples = { name: "apples", box: [-15, -10, 15, 12], cols: ["coral", "butter"], colName: { coral: "red", butter: "golden" }, noun: "apples",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three apples are back on the tree." }],
    draw(v) {
      const c = v.c === "butter" ? "#e6c14e" : APPLE, ap = (x, y) => `<path d="M${x},${y - 6.4} C${x - 8},${y - 9} ${x - 9},${y + 4} ${x},${y + 6.4} C${x + 9},${y + 4} ${x + 8},${y - 9} ${x},${y - 6.4} Z" fill="${c}" ${S(1.6)}/><path d="M${x},${y - 6.4} v-2.6" ${S(1.3)}/><path d="M${x - 3.6},${y - 2.4} q1.6,-1.4 3,-.6" fill="none" stroke="${CREAM}" stroke-width="1.1" stroke-linecap="round"/>`;
      return leaf(-1, -6, 0.8, -30, K.GRN3) + ap(-7, 2) + ap(7, 3) + (v.n === 2 ? "" : ap(0, -3));
    } };
  // a birdhouse on a post: a coloured roof, a round door and a perch
  P.gbird = { name: "birdhouse", box: [-16, -78, 16, 2], cols: ["coral", "sky", "sage", "butter"], noun: "birdhouse roof",
    details: [{ key: "fl", vals: [true, false], kind: "detail", say: "The flower is back on the birdhouse." }],
    draw(v) {
      return shadow(14) + `<rect x="-3" y="-46" width="6" height="46" fill="${K.WOOD}" ${S(1.8)}/>` +
        `<path d="M-12,-46 V-66 L0,-74 L12,-66 V-46 Z" fill="${TOWER}" ${S(2)}/><circle cx="0" cy="-59" r="4" fill="${K.WOOD_D}" ${S(1.4)}/>` +
        `<path d="M0,-52 h5" ${S(2.6)}/>` + `<path d="M-15,-63 L0,-77 L15,-63" fill="none" stroke="${INK}" stroke-width="7.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-15,-63 L0,-77 L15,-63" fill="none" stroke="${COL[v.c]}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
        (v.fl === false ? "" : `<circle cx="0" cy="-36" r="8.6" fill="${CREAM}" ${S(1.5)}/>` + icon("flower", 0, -36, 13));
    } };
  // the windmill's little window with a flower box under it
  P.gwinbox = { name: "window box", box: [-16, -24, 16, 8], cols: ["coral", "sky", "sage", "butter"], noun: "window shutters",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three flowers are back in the window box." }],
    draw(v) {
      const c = COL[v.c];
      return `<rect x="-14" y="-23" width="9" height="20" rx="1.6" fill="${c}" ${S(1.6)}/><rect x="5" y="-23" width="9" height="20" rx="1.6" fill="${c}" ${S(1.6)}/>` +
        `<rect x="-6" y="-23" width="12" height="20" rx="1.6" fill="#cfe3ec" ${S(1.6)}/><path d="M0,-23 V-3 M-6,-13 H6" ${S(1.2)}/>` +
        icon("flower", -9, -3.6, 10) + icon("flower", 9, -3.6, 10) + (v.n === 2 ? "" : icon("flower", 0, -6, 14)) +
        `<rect x="-14" y="-1" width="28" height="8" rx="2" fill="${K.WOOD}" ${S(1.8)}/>`;
    } };
  // the windmill's arched door, with a heart cut-out and a ring handle
  P.gdoor = { name: "windmill door", box: [-13, -36, 13, 0], cols: ["coral", "sky", "sage", "butter"], noun: "windmill door",
    details: [{ key: "m", vals: ["heart", "star"], kind: "swap", say: "The door has its own little window again." }],
    draw(v) {
      return `<path d="M-12,0 V-24 C-12,-32 -6,-36 0,-36 C6,-36 12,-32 12,-24 V0 Z" fill="${COL[v.c]}" ${S(2)}/><path d="M-7,-2 V-23 M0,-2 V-31 M7,-2 V-23" stroke="${INK}" stroke-width="1" opacity=".35"/>` +
        `<circle cx="0" cy="-24" r="7.6" fill="${CREAM}" ${S(1.5)}/>` + icon(v.m || "heart", 0, -24, 12.6) + `<circle cx="6.6" cy="-12" r="2" fill="none" stroke="${GOLD}" stroke-width="1.6"/><rect x="-15" y="-2" width="30" height="4" rx="1.6" fill="${PATH2}" ${S(1.6)}/>`;
    } };
  // a wheelbarrow of flower pots
  P.gbarrow = { name: "wheelbarrow", box: [-33, -40, 30, 2], lop: true, cols: ["coral", "butter", "sky"], noun: "wheelbarrow",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three flower pots are back in the wheelbarrow." }],
    draw(v) {
      const pot = (x, y, f) => `<path d="M${x - 6},${y} L${x - 5},${y + 9} H${x + 5} L${x + 6},${y} Z" fill="${COL.terra}" ${S(1.5)}/><rect x="${x - 7}" y="${y - 2.6}" width="14" height="4" rx="1.4" fill="${COL.terra}" ${S(1.4)}/>` + leaf(x - 4, y - 5, 0.6, -30, K.GRN) + leaf(x + 4, y - 5, 0.6, 120, K.GRN3) + icon(f, x, y - 10, 11);
      return shadow(54) + `<path d="M-26,-6 L-31,-1" ${S(4.6)}/><path d="M-26,-6 L-31,-1" stroke="${K.WOOD}" stroke-width="2" stroke-linecap="round"/>` +
        pot(-14, -30, "flower") + (v.n === 2 ? "" : pot(0, -33, "heart")) + pot(13, -30, "flower") +
        `<path d="M-24,-22 H21 L15,-7 H-18 Z" fill="${COL[v.c]}" ${S(2.2)}/><path d="M-20,-18 H18" stroke="${v.c === "butter" ? COL.cream : GOLD}" stroke-width="1.6" stroke-linecap="round"/>` +
        tube("M20,-16 L30,-24", K.WOOD, 2.4, 5.6) + `<path d="M-10,-7 L-12,0 M8,-7 L10,0" ${S(3.6)}/>` +
        `<circle cx="-18" cy="-4" r="7.4" fill="${K.WOOD_D}" ${S(2)}/><circle cx="-18" cy="-4" r="2.4" fill="${GOLD}" ${S(1.2)}/>`;
    } };
  // a big round pumpkin with a curly vine
  P.gpump = { name: "pumpkin", box: [-17, -27, 17, 2], cols: ["terra", "butter", "cream"], noun: "pumpkin", gone: true, slide: true,
    details: [{ key: "nl", vals: [false, true], kind: "detail", say: "The pumpkin has its leaf back." }],
    draw(v) {
      const c = v.c === "terra" ? "#e08a4a" : v.c === "butter" ? "#ebc452" : "#f3ead4";
      return shadow(30) + `<path d="M0,-20 C-17,-21 -18,0 -6,0 H6 C18,0 17,-21 0,-20 Z" fill="${c}" ${S(2)}/><path d="M-7,-19.6 C-12,-12 -11,-4 -6,0 M7,-19.6 C12,-12 11,-4 6,0 M0,-20 V0" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".55"/>` +
        `<path d="M0,-19 C-1,-23 1,-25 3,-26" ${S(3.4)}/>` + (v.nl ? "" : leaf(-7, -23, 0.9, -20, K.GRN2) + `<path d="M3,-25 c5,-1 6,3 3,4 c-2,1 -3,-1 -1,-2" fill="none" ${S(1.2)}/>`);
    } };
  // a big round cabbage with a ladybird (a beetle!) on it
  P.gcabbage = { name: "cabbage", box: [-17, -26, 17, 2], noun: "cabbage", slide: true,
    details: [{ key: "lb", vals: ["top", "side", "none"], kind: "swap", say: (f) => (f === "none" ? "The cabbage is just as it was." : "The ladybird is back in its spot on the cabbage.") }
    ],
    draw(v) {
      const lb = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><circle cx="0" cy="-4.6" r="2.4" fill="${INK}"/><ellipse cx="0" cy="0" rx="5.4" ry="5" fill="#d0505a" ${S(1.3)}/><path d="M0,-5 V5" ${S(1)}/>` +
        `<circle cx="-2.4" cy="-1" r="1.2" fill="${INK}"/><circle cx="2.4" cy="0.6" r="1.2" fill="${INK}"/><circle cx="-2" cy="2.6" r="1" fill="${INK}"/></g>`;
      return shadow(32) + `<path d="M-16,-6 C-18,-14 -10,-22 -2,-20 C-6,-14 -6,-6 -2,0 H-12 C-14,0 -15.6,-3 -16,-6 Z M16,-6 C18,-14 10,-22 2,-20 C6,-14 6,-6 2,0 H12 C14,0 15.6,-3 16,-6 Z" fill="${K.GRN}" ${S(1.8)}/>` +
        `<circle cx="0" cy="-11" r="10" fill="#cfe2a6" ${S(1.8)}/><path d="M-6,-14 C-3,-9 3,-9 6,-14 M0,-21 V-12" fill="none" stroke="${K.GRN2}" stroke-width="1.4" stroke-linecap="round"/>` +
        (v.lb === "none" ? "" : v.lb === "side" ? lb(-12, -12, -30) : lb(3, -18, 20));
    } };
  // a bunch of carrots in the raised bed, one pulled up a little to show off
  P.gcarrots = { name: "carrots", box: [-17, -30, 17, 2], noun: "carrots",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three carrots are back in the bed." },
      { key: "up", vals: [true, false], kind: "detail", say: "The big carrot is peeking out again." }],
    draw(v) {
      const peek = v.up !== false ? `<path d="M0,-13 C-6,-13 -6,-4 -3.4,0 H3.4 C6,-4 6,-13 0,-13 Z" fill="${CARROT}" ${S(1.7)}/><path d="M-4,-8.6 h3 M1,-5 h2.6" ${S(1.1)}/>` + carrotTop(0, -13, 1.08) : carrotTop(0, -2, 1.08);
      return `<ellipse cx="0" cy="0" rx="17" ry="2.6" fill="#a2734a"/>` + `<path d="M-13,-1 C-15,-5 -11,-7 -9,-5 C-8,-7 -5,-6 -6,-1 Z M9,-1 C7,-5 11,-7 13,-5 C14,-6 16,-4 14,-1 Z" fill="${CARROT}" ${S(1.3)}/>`.replace(v.n === 2 ? / M9,-1 C7,-5 11,-7 13,-5 C14,-6 16,-4 14,-1 Z/ : /^$/, "") + carrotTop(-9.6, -3, 0.92) + (v.n === 2 ? "" : carrotTop(11, -3, 0.92)) + peek;
    } };
  // a little painted sign on a stake in the bed
  P.gsign = { name: "garden sign", box: [-15, -40, 15, 2], turn: 8,
    details: [{ key: "m", vals: ["carrot", "flower", "heart"], kind: "swap", say: "The garden sign shows its own picture again." }],
    draw(v) {
      const pic = v.m === "carrot" ? `<path d="M-1,-28 C-5,-28 -4,-21 0,-17 C4,-21 3,-28 -1,-28 Z" fill="${CARROT}" ${S(1.2)} transform="rotate(30 0 -24)"/>` + carrotTop(-3, -28, 0.5) : icon(v.m, 0, -24, 13);
      return `<rect x="-2.4" y="-14" width="4.8" height="16" fill="${K.WOOD}" ${S(1.6)}/><rect x="-14" y="-38" width="28" height="26" rx="3" fill="${CREAM}" ${S(2)}/><rect x="-11" y="-35" width="22" height="20" rx="2" fill="none" stroke="${K.WOOD2}" stroke-width="1.3"/>` + pic;
    } };
  // a tall terracotta pot of tulips by the hedge
  P.gtulips = { name: "pot of tulips", box: [-14, -46, 14, 2], cols: ["coral", "butter", "cream"], colName: { coral: "red", butter: "yellow", cream: "white" }, noun: "tulips", gone: true,
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three tulips are back in the pot." }],
    draw(v) {
      const c = COL[v.c] === COL.cream ? "#f7ecd2" : COL[v.c], tul = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0,0 V16" ${S(1.5)}/><path d="M-5,-8 L-5,0 C-5,4 5,4 5,0 L5,-8 L2.4,-4.4 L0,-9 L-2.4,-4.4 Z" fill="${c}" ${S(1.5)}/></g>`;
      return shadow(26) + leaf(-6, -22, 0.9, -40, K.GRN) + leaf(6, -22, 0.9, 130, K.GRN3) + tul(-6, -36, -14) + (v.n === 2 ? "" : tul(0, -40, 0)) + tul(6, -35, 14) +
        `<path d="M-10,-17 L-8,0 H8 L10,-17 Z" fill="${COL.terra}" ${S(2)}/><rect x="-12" y="-20" width="24" height="5.6" rx="2" fill="${COL.terra}" ${S(1.8)}/>`;
    } };

  // ---------- the garden ----------
  // the host: Snowball the white pig. Lines as Rosie's (see hosts.js), none longer than hers
  const H = window.TEA_HOST;
  const HOST = {
    who: "snowpig", top: 23.1,
    hello: "Welcome to the windmill garden! Will you help me tidy it up?",
    lines: {
      open: ["Oh no, my garden's in a muddle! Tap anything that changed.", "The garden's in a muddle! Tap what changed."],
      back: (n) => [`Hi again! ${H.num(n)} more to tidy.`],
      more: (n) => (n === 1 ? "Only one more to tidy!" : `${H.num(n)} more to tidy!`),
      oops: [["Hmm, that looks just the same to me. Look again!", "Hmm, that one looks the same."], ["Not that one. No rush at all!"], ["That one's as it was."]],
      hint: (w) => [`Oink! Something's different ${w}. See the little puff?`, `Oink! Look ${w}.`],
      nudge: (w) => [`No rush at all. Have a peek ${w}.`, `No rush. Peek ${w}.`],
      win: ["All tidy! Thank you. Let's have tea in the sun.", "All tidy! Teatime!"],
      tidy: ["All tidy!"] } };

  const ROS = T.rosieAt(198, 246, HOST.top);
  const SAILS_BOX = [4, 2, 108, 108];
  function sky() {
    return `<rect width="366" height="200" fill="${SKYC}"/>` + cloud(160, 26, 1.2) + cloud(226, 86, 0.9) + cloud(128, 96, 0.7) +
      `<path d="M-4,150 C40,118 92,124 150,140 C200,120 262,112 300,132 C330,124 352,128 370,134 V200 H-4 Z" fill="${HILL}" ${S(2)}/>` +
      `<path d="M150,140 C186,150 230,148 262,150" fill="none" stroke="${HILL2}" stroke-width="2"/>`;
  }
  // the windmill: a cream tower, a burgundy cap, and four sails that turn slowly (they never change)
  function windmill() {
    const sail = (a) => `<g transform="rotate(${a} 56 56)"><path d="M56,56 V6" ${S(4.4)}/><path d="M56,56 V6" stroke="${K.WOOD}" stroke-width="2"/><rect x="58" y="8" width="13" height="40" rx="1.6" fill="${CREAM}" ${S(1.7)}/><path d="M58,21 H71 M58,34 H71" stroke="${K.WOOD2}" stroke-width="1.3"/></g>`;
    return `<path d="M26,198 L38,70 H74 L86,198 Z" fill="${TOWER}" ${S(2.2)}/><path d="M31,150 H81" stroke="#e6d6b4" stroke-width="2"/><path d="M35,104 H77" stroke="#e6d6b4" stroke-width="2"/>` +
      `<path d="M33,72 C33,50 79,50 79,72 Z" fill="${COL.coral}" ${S(2.2)}/><rect x="30" y="69" width="52" height="7" rx="3" fill="#8f3540" ${S(1.8)}/>` +
      `<g class="sails">${[0, 90, 180, 270].map(sail).join("")}<circle cx="56" cy="56" r="6" fill="${K.WOOD_D}" ${S(1.8)}/><circle cx="56" cy="56" r="2.2" fill="${GOLD}"/></g>`;
  }
  // the apple tree on the right (its apples are items)
  function tree() {
    return `<path d="M326,198 C328,176 326,150 322,130 H340 C336,150 334,176 338,198 Z" fill="${K.WOOD}" ${S(2.2)}/><path d="M330,140 C324,134 316,134 312,130" fill="none" ${S(2)}/>` +
      `<path d="M300,118 C286,114 284,92 298,86 C294,68 314,56 328,64 C336,50 362,52 366,68 V126 C356,134 340,132 332,126 C322,134 304,130 300,118 Z" fill="${K.GRN}" ${S(2.2)}/>` +
      `<path d="M312,100 q6,-4 12,0 M340,86 q6,-4 12,0 M344,112 q5,-4 10,0" fill="none" stroke="${K.GRN2}" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  // the hedge across the back of the garden, and the grass, the path and the raised bed
  function ground() {
    let hd = "M96,198 V164"; for (let x = 96; x < 366; x += 18) hd += ` c2,-10 16,-10 18,0`;
    let s = `<path d="${hd} V198 Z" fill="${HEDGE}" ${S(2)}/>` + [[120, 176], [168, 182], [222, 174], [276, 182], [346, 176]].map(([x, y]) => `<path d="M${x},${y} q4,-4 8,0" fill="none" stroke="${HEDGE2}" stroke-width="2" stroke-linecap="round"/>`).join("");
    s += `<rect x="0" y="196" width="366" height="64" fill="${GRASS}"/><path d="M0,196 H366" ${S(2)}/>`;
    [[20, 216], [110, 236], [250, 206], [60, 252], [300, 258], [12, 240]].forEach(([x, y]) => s += `<path d="M${x},${y} l2,-5 l2,5 M${x + 6},${y} l2,-4 l2,4" fill="none" stroke="${GRASS2}" stroke-width="1.6" stroke-linecap="round"/>`);
    // the sandy path Snowball stands on, curving to the front
    s += `<path d="M176,196 C164,214 152,236 144,260 H256 C248,236 234,214 220,196 Z" fill="${PATH}" ${S(2)}/>` + [[188, 212], [208, 228], [176, 246], [228, 250]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2" fill="${PATH2}"/>`).join("");
    return s;
  }
  function bed() {
    return `<rect x="252" y="230" width="118" height="22" rx="3" fill="${K.WOOD}" ${S(2.2)}/><rect x="252" y="226" width="118" height="7" rx="3" fill="${SOIL}" ${S(2)}/>` +
      `<path d="M258,238 H366 M258,245 H366" stroke="${K.WOOD_D}" stroke-width="1.2" opacity=".5"/>`;
  }

  function layout(R) {
    const items = [], add = (o) => items.push(Object.assign({ v: {} }, o));
    const pick = (part) => R.pick(P[part].cols);
    add({ id: "sun", part: "gsun", x: 270, y: 26, region: "sky", v: { face: R.pick(["smile", "sleepy"]) } });
    add({ id: "kite", part: "gkite", x: 140, y: 50, region: "sky", v: { c: pick("gkite") }, flip: R.next() < 0.5 });
    add({ id: "balloon", part: "gballoon", x: 210, y: 18, region: "sky", v: { c: pick("gballoon") } });
    const ac = R.pick(["coral", "butter"]);
    add({ id: "applesA", part: "gapples", x: 314, y: 96, region: "tree", group: "apples", v: { c: ac } });
    add({ id: "applesB", part: "gapples", x: 350, y: 80, region: "tree", group: "apples", v: { c: ac } });
    add({ id: "winbox", part: "gwinbox", x: 56, y: 132, region: "mill", v: { c: pick("gwinbox") } });
    add({ id: "door", part: "gdoor", x: 56, y: 196, region: "mill", v: { c: pick("gdoor"), m: R.pick(["heart", "star"]) } });
    add({ id: "bird", part: "gbird", x: 268, y: 196, region: "hedge", v: { c: pick("gbird") } });
    add({ id: "tulips", part: "gtulips", x: 120, y: 196, region: "hedge", v: { c: pick("gtulips") } });
    add({ id: "barrow", part: "gbarrow", x: 60, y: 250, region: "left", v: { c: pick("gbarrow") }, flip: R.next() < 0.5 });
    add({ id: "can", part: "can", x: 120, y: 252, region: "left", v: { c: R.pick(["butter", "sky", "sage"]) }, flip: R.next() < 0.5 });
    add({ id: "pumpkin", part: "gpump", x: 348, y: 258, region: "right", v: { c: R.pick(["terra", "terra", "butter"]) } });
    add({ id: "cabbage", part: "gcabbage", x: 270, y: 258, region: "right", v: { lb: R.pick(["top", "side"]) } });
    const cs = R.next() < 0.5;
    add({ id: "carrotsA", part: "gcarrots", x: 283, y: 228, region: "bed", group: "carrots", v: { up: cs } });
    add({ id: "carrotsB", part: "gcarrots", x: 317, y: 228, region: "bed", group: "carrots", v: { up: !cs } });
    add({ id: "sign", part: "gsign", x: 350, y: 226, region: "bed", v: { m: R.pick(["carrot", "flower", "heart"]) } });
    return { items };
  }

  function draw(puz, which, o = {}) {
    return T.scenePic(puz, which, o, ({ all, rosie }) =>
      sky() + all("sky") + tree() + all("tree") + ground() + windmill() + all("mill", "hedge") + `<g class="mark-floor"></g>` + bed() + all("bed") +
      rosie + all("left", "right"));
  }

  // the win: the sails turn a little faster (step 4), twelve flowers pop up along the hedge (step 5), the carrots and the apples
  // hop while the balloon bobs and the kite dances (step 6). Petals and leaves fall.
  const win = {
    swing: /^(kite)/,
    chime(k) {
      k.S.clock(0);
      const s = k.svg.querySelector(".sails");
      // speed the steady turn up smoothly (no jump, no whirl): the same turn, about three times as quick
      if (s && s.getAnimations) s.getAnimations().forEach((a) => { a.playbackRate = 3; });
    },
    parade: { n: 12, x0: 104, x1: 356, from: "up",
      draw: (x, i, full) => `<g transform="translate(${x.toFixed(1)} 196)">${full ? `<path d="M0,0 V-8" ${S(1.4)}/>` + icon(i % 3 === 1 ? "heart" : "flower", 0, -11, 11) : leaf(0, -4, 0.6, -60, K.GRN)}</g>` },
    finale(k) {
      k.S.whistle(0);
      k.svg.querySelectorAll('.it[data-id^="carrots"], .it[data-id^="apples"], .it[data-id="pumpkin"]').forEach((g, i) => k.A(g, [{ transform: "translateY(0)" }, { transform: "translateY(-7px)" }, { transform: "translateY(0)" }, { transform: "translateY(-4px)" }, { transform: "translateY(0)" }], { duration: 560, delay: i * 160 }));
      const b = k.svg.querySelector('.it[data-id="balloon"]');
      if (b) k.A(b, [{ transform: "translateY(0)" }, { transform: "translateY(-8px)" }, { transform: "translateY(0)" }, { transform: "translateY(-8px)" }, { transform: "translateY(0)" }], { duration: 1200 });
      const kt = k.svg.querySelector('.it[data-id="kite"]');
      if (kt) { k.box(kt).style.transformOrigin = "50% 100%"; k.A(kt, [{ transform: "rotate(0deg)" }, { transform: "rotate(-14deg)" }, { transform: "rotate(12deg)" }, { transform: "rotate(0deg)" }], { duration: 1000 }); }
    },
    bits: [`<ellipse cx="0" cy="0" rx="4.6" ry="7" fill="#f3c7cf" stroke="${INK}" stroke-width="1.5"/>`, leaf(0, 0, 1.15, 0, K.GRN), `<ellipse cx="0" cy="0" rx="4.6" ry="7" fill="${COL.butter}" stroke="${INK}" stroke-width="1.5"/>`],
  };

  // Hard only: a few more small things to scan (2026-12-25)
  const extra = (R, items) => [
    { id: "kite2", part: "gkite", x: 334, y: 34, region: "sky", v: { c: R.pick(P.gkite.cols) }, flip: R.next() < 0.5 },
    { id: "applesC", part: "gapples", x: 346, y: 118, region: "tree", group: "apples", v: { c: items.find((i) => i.id === "applesA").v.c } },
    { id: "balloon2", part: "gballoon", x: 262, y: 52, sz: 0.7, region: "sky", v: { c: R.pick(P.gballoon.cols) } },   // a second one, further off
    { id: "tulips2", part: "gtulips", x: 304, y: 196, region: "hedge", v: { c: R.pick(P.gtulips.cols) } },
  ];

  T.addScene({ id: "garden", extra, name: "the windmill garden", short: "Garden", tag: "the garden", the: "the windmill garden", word: "garden", layout, draw, win,
    fixed: [ROS.rosieBox, SAILS_BOX], rosie: ROS.rosie, rosieBox: ROS.rosieBox,
    regions: { sky: "up in the sky", tree: "in the apple tree", mill: "on the windmill", hedge: "along the hedge", left: "down on the grass, on the left", right: "down at the front, on the right", bed: "in the vegetable bed" },
    host: HOST });
})();
