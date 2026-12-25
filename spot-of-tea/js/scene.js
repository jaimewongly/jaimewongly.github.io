// Spot of Tea: Rosie's tea shop, built from parts, and the seeded puzzle maker.
// A shop is a list of items (a part, a place, its colours). A puzzle is a shop plus N changes; the same seed always
// makes the same puzzle, so the Daily is just the date. Drawing space: 366 x 260 (about 1px per unit on a 390 phone).
//
// Fairness rules (design note + Mr. Picky's critique, 2026-12-24), all checked by tools/check.html:
//   - anything that can change is at least 30 units on its longer side; the changed area is at least 24 across
//   - colour changes only between pairs that stay clearly different for colour-blind players (PAIRS)
//   - moves are at least 20 units; flips only on lopsided parts
//   - one change per item and per group (the cup rail, the garland, each shelf), and changes sit at least 44 apart
//   - a changed item never overlaps another item, Rosie or the visiting friend, in either picture
//   - Rosie and the visiting friend never change
//   TEA_SCENE.make(seed, diff) -> puzzle { seed, diff, n, items, changes, ceiling, friendRoll }
//   TEA_SCENE.svg(puzzle, "was" | "now", { found, friend, rosie }) -> an <svg> string
//   TEA_SCENE.itemSvg(item), .state(puzzle, id, which), .hit(change), .box(item)
(function () {
  "use strict";
  const W = 366, H = 260;
  const INK = "#7a4e32", CREAM = "#fffaf3", TIN = "#fff9ec", WOOD = "#e0a86a", WOOD2 = "#f3cf9a", RAIL = "#c99560", GOLD = "#f2c14e",
    GRN = "#a9d18c", GRN2 = "#7cc46a", CH = "#ffb0c0", GLASS = "#eef8fb", KETTLE = "#ffd97a";
  const COL = { coral: "#f39a8b", butter: "#f7d774", sage: "#a9d18c", sky: "#8fb8ea", cream: "#fff9ec", red: "#ee6a6a" };
  const COLNAME = { coral: "coral", butter: "yellow", sage: "green", sky: "blue", cream: "cream", red: "red" };
  // colour steps that stay far apart with and without red-green colour blindness (measured: tools/check.html lists them)
  const PAIRS = [["coral", "butter"], ["coral", "sky"], ["butter", "sky"], ["sage", "sky"], ["cream", "coral"], ["red", "sky"]];
  const partners = (c, allowed) => PAIRS.filter((p) => p.includes(c)).map((p) => (p[0] === c ? p[1] : p[0])).filter((x) => allowed.includes(x));
  const S = (w = 2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let uid = 0;
  const nid = (p) => "sot-" + p + (++uid);

  // ---------- small shared shapes ----------
  // star, flower, heart, sparkle and sun come from the shared icon set (house-icons.js); the leaf is Tile Garden's
  const icon = (name, cx, cy, size) => (window.HOUSE_ICONS ? window.HOUSE_ICONS.svg(name) : "")
    .replace(/class="[^"]*"/, `x="${(cx - size / 2).toFixed(1)}" y="${(cy - size / 2).toFixed(1)}" width="${size}" height="${size}" overflow="visible"`);
  const leaf = (x, y, k = 1, rot = 0, fill = GRN2) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M-6,4.5 C-7,-4 0,-7.5 6.5,-6.5 C7.5,1 3,6.5 -6,4.5 Z" fill="${fill}" ${S(1.3 / k)}/><path d="M-4,3 L4,-4" stroke="${INK}" stroke-width="${1 / k}" stroke-linecap="round" opacity=".55"/></g>`;
  const sparkle = (x, y, r, c = "#ffd45e", w = 1.6) => `<path d="M${x},${y - r} Q${x + r * 0.2},${y - r * 0.2} ${x + r},${y} Q${x + r * 0.2},${y + r * 0.2} ${x},${y + r} Q${x - r * 0.2},${y + r * 0.2} ${x - r},${y} Q${x - r * 0.2},${y - r * 0.2} ${x},${y - r} Z" fill="${c}" ${S(w)}/>`;
  // one smooth bumpy cloud with a flat bottom and a brown line (Wobble Rock's)
  const cloud = (x, y, k, w = 1.8) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14,6 C-20,6 -21,-2 -15,-4 C-16,-11 -7,-14 -3,-9 C1,-15 11,-13 11,-6 C17,-7 20,1 15,5 C14,6 13,6 12,6 Z" fill="${CREAM}" stroke="${INK}" stroke-width="${(w / k).toFixed(2)}" stroke-linejoin="round"/></g>`;
  const tube = (d, col, core = 2.6, out = 6.5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${out}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${core}" stroke-linecap="round"/>`;

  // ---------- the parts ----------
  // Each part: name, box [x0,y0,x1,y1] about its anchor (before any flip), draw(v), and what may change.
  //   cols: colours v.c may take; lop: has a clear left and right, so it may flip; kinds: values v.k may swap between
  //   gone: may go missing; slide: may move sideways
  const P = {};

  // -- the shop kit shared with the sister game (tins, kettle): keep in step with tea-shop-art-ref.js --
  // a tea tin, 34 wide: cream body, a coloured lid and band, a round or square label with a small picture
  P.tin = { name: "tea tin", box: [-17, -37, 17, 0], cols: ["coral", "butter", "sage", "sky"], gone: true,
    draw(v) {
      const c = COL[v.c], lab = v.sq ? `<rect x="-8" y="-24" width="16" height="16" rx="3" fill="${CREAM}" ${S(1.5)}/>` : `<circle cx="0" cy="-16" r="8.5" fill="${CREAM}" ${S(1.5)}/>`;
      const pic = v.m === "leaf" ? leaf(0, -16, 0.9) : v.m === "dot" ? `<circle cx="0" cy="-16" r="4" fill="${COL.coral}" ${S(1.3)}/>` : icon(v.m, 0, -16, 12.5);
      const body = "M-15,-28 H15 V-5 C15,-2 13,0 10,0 H-10 C-13,0 -15,-2 -15,-5 Z";
      return `<path d="${body}" fill="${TIN}"/><path d="M-15,-8 H15 V-3.5 H-15 Z" fill="${c}"/><path d="${body}" fill="none" ${S(2)}/>` +
        `<rect x="-17" y="-37" width="34" height="10" rx="4" fill="${c}" ${S(2)}/>${lab}${pic}`;
    } };
  // the butter kettle with the sleepy happy face, on its little trivet; spout to the left
  P.kettle = { name: "kettle", box: [-30, -41, 22, 0], lop: true, cols: ["butter", "sky", "coral"],
    draw(v) {
      const c = v.c === "butter" ? KETTLE : COL[v.c], c2 = v.c === "butter" ? "#f6c85a" : COL[v.c];
      const body = "M-19,-4 C-23,-19 -13,-31 0,-31 C13,-31 23,-19 19,-4 Z";
      return `<rect x="-17" y="-4.5" width="34" height="4.5" rx="2" fill="#b98352" ${S(1.8)}/>` +
        tube("M-10,-30 C-10,-43 10,-43 10,-30", "#d79a5a", 2.6, 6.4) +
        `<path d="M-16,-13 C-23,-14 -24,-21 -29,-25 L-25,-29.5 C-20,-25 -19,-21 -14,-21 Z" fill="${c2}" ${S(2)}/>` +
        `<path d="${body}" fill="${c}" ${S(2.2)}/>` +
        `<ellipse cx="0" cy="-31" rx="9" ry="3" fill="${c}" ${S(1.7)}/><circle cx="0" cy="-35" r="3" fill="${COL.coral}" ${S(1.5)}/>` +
        `<ellipse cx="-11" cy="-13" rx="3.4" ry="2.1" fill="${CH}"/><ellipse cx="11" cy="-13" rx="3.4" ry="2.1" fill="${CH}"/>` +
        `<path d="M-9,-17.5 q2.6,-3.4 5.2,0 M3.8,-17.5 q2.6,-3.4 5.2,0" fill="none" ${S(1.7)}/><path d="M-2.4,-13.4 q2.4,2.4 4.8,0" fill="none" ${S(1.5)}/>`;
    } };

  // -- the wall --
  P.window = { name: "window", box: [-9, -11, 75, 49], cols: ["coral", "sky", "butter"], noun: "awning", sun: true,
    draw(v) {
      const c = nid("w"), sx = v.sun === "l" ? 17 : 49, cx = v.sun === "l" ? 49 : 17;
      let aw = "M-9,-11 H75 V1"; for (let i = 0; i < 5; i++) aw += " q-8.4,9 -16.8,0";
      return `<rect x="-5" y="-5" width="76" height="48" rx="6" fill="${WOOD2}" ${S(2.2)}/>` +
        `<clipPath id="${c}"><rect width="66" height="38" rx="2"/></clipPath><g clip-path="url(#${c})"><rect width="66" height="38" fill="#d6eefa"/>` +
        icon("sun", sx, 13, 19) + cloud(cx, 13, 0.52, 1.3) +
        `<path d="M-6,42 C10,18 30,20 46,42 Z" fill="${GRN}"/><path d="M26,42 C40,24 60,24 76,42 Z" fill="#bfe0a2"/></g>` +
        `<rect width="66" height="38" rx="2" fill="none" ${S(2)}/><path d="M33,0 V38 M0,19 H66" ${S(2.2)}/>` +
        `<path d="${aw} Z" fill="${COL[v.c]}" ${S(2.2)}/><rect x="-9" y="42" width="84" height="7" rx="3" fill="${WOOD2}" ${S(2.2)}/>`;
    } };
  const PICS = {
    cup: () => `<path d="M7,-2 c6,-1 6,7 0,6" fill="none" ${S(1.8)}/><path d="M-9,-5 h17 v5 c0,6 -3,8 -8.5,8 s-8.5,-2 -8.5,-8 Z" fill="${COL.coral}" ${S(1.8)}/><path d="M-11,11 h21" ${S(1.8)}/><path d="M-3,-9 c-2,-3 2,-4 0,-7 M3,-9 c-2,-3 2,-4 0,-7" fill="none" stroke="#d9b8a6" stroke-width="1.6" stroke-linecap="round"/>`,
    heart: () => icon("heart", 0, 0, 24), flower: () => icon("flower", 0, 0, 24), star: () => icon("star", 0, 0, 24),
    leaf: () => leaf(0, 0, 1.7),
  };
  P.frame = { name: "picture", box: [-20, -27, 20, 22], kinds: ["cup", "heart", "flower", "star", "leaf"], gone: true,
    draw(v) {
      return `<path d="M0,-27 L-9,-21 M0,-27 L9,-21" ${S(1.6)}/><circle cx="0" cy="-27" r="1.8" fill="${INK}"/><rect x="-20" y="-22" width="40" height="44" rx="4" fill="${GOLD}" ${S(2.2)}/>` +
        `<rect x="-15" y="-17" width="30" height="34" rx="2" fill="#eaf4dc" ${S(1.6)}/>${PICS[v.k]()}`;
    } };
  P.clock = { name: "clock", box: [-20, -21, 20, 21], cols: ["coral", "sky", "butter"], gone: true,
    draw(v) {
      return `<circle r="19.5" fill="${COL[v.c]}" ${S(2.2)}/><circle r="14" fill="${CREAM}" ${S(1.6)}/>` +
        [0, 90, 180, 270].map((a) => `<path d="M0,-11.5 v2.5" transform="rotate(${a})" ${S(1.5)}/>`).join("") + `<path d="M0,0 V-8.5 M0,0 L6,3" ${S(2)}/><circle r="1.8" fill="${INK}"/>`;
    } };

  // -- the ceiling: a rail of hanging cups, or a tea-leaf garland --
  P.railcup = { name: "hanging cup", box: [-12, 0, 18.5, 27], lop: true, cols: ["coral", "butter", "sage", "sky"], gone: true,
    draw(v) {
      const body = "M-11,6 H11 V14 C11,22 7,26 0,26 C-7,26 -11,22 -11,14 Z";
      return `<path d="M0,0 V6" ${S(1.8)}/>` + tube("M11,9.5 c6.5,-1 6.5,10 -1,9", TIN, 1.9, 5.5) +
        `<path d="${body}" fill="${TIN}"/><path d="M-11,10.5 H11 V17.5 H-11 Z" fill="${COL[v.c]}"/><path d="${body}" fill="none" ${S(2)}/>`;
    } };
  P.bloom = { name: "blossom", box: [-17, -11, 17, 15], cols: ["cream", "coral"], gone: true,
    draw(v) {
      return leaf(-11, 2, 1, -20, GRN) + leaf(11, 2, 1, 110, "#8fc27a") +
        [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5.8" rx="4.8" ry="6" fill="${COL[v.c]}" transform="translate(0 2) rotate(${a})" ${S(1.4)}/>`).join("") + `<circle cx="0" cy="2" r="4" fill="#ffd45e" ${S(1.4)}/>`;
    } };

  // -- the shelves --
  P.pot = { name: "little teapot", box: [-25, -29, 21, 0], lop: true, cols: ["butter", "coral", "sky"], gone: true,
    draw(v) {
      const c = COL[v.c], body = "M-13,-16 C-13,-25 13,-25 13,-16 V-5 C13,-2 10,0 7,0 H-7 C-10,0 -13,-2 -13,-5 Z";
      return `<path d="M11,-13 c9,-2 9,9 0,8" fill="none" ${S(2)}/><path d="M-11,-6 C-19,-7 -18,-15 -24,-20 L-20,-24 C-15,-19 -15,-14 -11,-13 Z" fill="${CREAM}" ${S(1.8)}/>` +
        `<path d="${body}" fill="${CREAM}"/><path d="M-13,-12 H13 V-6.5 H-13 Z" fill="${c}"/><path d="${body}" fill="none" ${S(2)}/>` +
        `<ellipse cx="0" cy="-22" rx="8.5" ry="3" fill="${c}" ${S(1.6)}/><circle cx="0" cy="-26" r="2.4" fill="${c}" ${S(1.4)}/>`;
    } };
  P.plant = { name: "little plant", box: [-13, -31, 13, 0], cols: ["coral", "sky", "butter"], gone: true, noun: "little plant pot",
    draw(v) {
      return `<path d="M0,-12 C-11,-15 -13,-27 -5,-31 C-2,-25 0,-20 0,-12 C0,-21 4,-28 11,-29 C13,-21 8,-14 0,-12" fill="${GRN}" ${S(1.8)}/>` +
        `<path d="M-9,0 l-1.5,-9 h21 l-1.5,9 Z" fill="${COL[v.c]}" ${S(1.8)}/><rect x="-11.5" y="-13" width="23" height="5" rx="2" fill="${COL[v.c]}" ${S(1.8)}/>`;
    } };
  P.leafjar = { name: "jar of tea leaves", box: [-12, -30, 12, 0], cols: ["coral", "sky", "butter"], gone: true, noun: "tea jar lid",
    draw(v) {
      return `<rect x="-11" y="-23" width="22" height="23" rx="5" fill="${GLASS}" ${S(1.9)}/><path d="M-9.5,-12 q5,-4 9.5,0 q5,3 9.5,-1 V-5 C9.5,-2.5 8,-1.5 6,-1.5 H-6 C-8,-1.5 -9.5,-2.5 -9.5,-5 Z" fill="${GRN2}"/>` +
        `<rect x="-11" y="-23" width="22" height="23" rx="5" fill="none" ${S(1.9)}/><rect x="-9.5" y="-29" width="19" height="7" rx="2.5" fill="${COL[v.c]}" ${S(1.8)}/>`;
    } };

  // -- the counter --
  const CAKES = { strawberry: ["#f9e3c4", "#ffd6e0", "#ef6f6f"], chocolate: ["#d9a877", "#9a6a45", "#fff9ec"] };
  P.dome = { name: "cake dome", box: [-26, -49, 26, 0], kinds: ["strawberry", "chocolate", "none"], kindNoun: "cake",
    draw(v) {
      const k = CAKES[v.k];
      const cake = k ? `<path d="M-16,-8 V-21 C-16,-27 16,-27 16,-21 V-8 Z" fill="${k[0]}" ${S(2)}/><path d="M-16,-20 C-16,-27 16,-27 16,-20 C11,-15 7,-20 2,-16 C-3,-20 -8,-15 -16,-20 Z" fill="${k[1]}" ${S(1.6)}/><circle cx="0" cy="-28" r="3.4" fill="${k[2]}" ${S(1.4)}/>` : "";
      return `<path d="M-4,0 V-6 H4 V0 Z" fill="${CREAM}" ${S(2)}/><ellipse cx="0" cy="-6" rx="25" ry="4.4" fill="${CREAM}" ${S(2.2)}/><g class="cake">${cake}</g>` +
        `<g class="glass"><path d="M-22,-8 C-22,-50 22,-50 22,-8" fill="${GLASS}" fill-opacity=".45" ${S(2.2)}/><circle cx="0" cy="-42" r="3" fill="${GOLD}" ${S(1.8)}/>` +
        `<path d="M-15.5,-20 C-14.5,-27 -11,-33 -6,-36" fill="none" stroke="${CREAM}" stroke-width="2.2" stroke-linecap="round"/></g>`;
    } };
  P.sugar = { name: "sugar jar", box: [-16, -30, 16, 0], cols: ["coral", "sky", "butter"], gone: true, noun: "sugar jar lid",
    draw(v) {
      const cube = (x, y, r) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" rx="1.6" fill="#fff" ${S(1.2)} transform="rotate(${r} ${x} ${y})"/>`;
      return `<rect x="-14" y="-23" width="28" height="23" rx="6" fill="${GLASS}" ${S(2)}/>${cube(-5.5, -6, 8)}${cube(5, -6.5, -10)}${cube(0, -14, 18)}` +
        `<rect x="-14" y="-23" width="28" height="23" rx="6" fill="none" ${S(2)}/><rect x="-12" y="-28" width="24" height="6.5" rx="2.5" fill="${COL[v.c]}" ${S(1.8)}/><circle cx="0" cy="-29.5" r="2.3" fill="${COL[v.c]}" ${S(1.4)}/>`;
    } };
  P.cups = { name: "stack of cups", box: [-16, -27, 19, 2], cols: ["sage", "sky", "butter", "coral"], gone: true,
    draw(v) {
      const c = (y, col) => `<path d="M9,${y - 10} c7,-1 7,8 -1,7" fill="none" ${S(1.8)}/><path d="M-10,${y - 13} h20 v6 c0,5 -4,7 -10,7 s-10,-2 -10,-7 Z" fill="${col}" ${S(1.9)}/>`;
      return `<ellipse cx="0" cy="-1.5" rx="15" ry="3" fill="${CREAM}" ${S(1.8)}/>${c(-2, COL[v.c])}${c(-13, COL[v.c])}`;
    } };
  P.towel = { name: "tea towel", box: [-14, -2, 14, 35], cols: ["sky", "coral", "butter"], gone: true,
    draw(v) {
      const d = "M-12,0 H12 V30 q-3,4 -6,0 q-3,4 -6,0 q-3,4 -6,0 q-3,4 -6,0 Z";
      return `<path d="${d}" fill="${TIN}"/><path d="M-12,17 H12 V25 H-12 Z" fill="${COL[v.c]}"/><path d="M-12,8 H12" stroke="${COL[v.c]}" stroke-width="3"/>` +
        `<path d="${d}" fill="none" ${S(2)}/><rect x="-14" y="-2" width="28" height="4.5" rx="2" fill="${WOOD2}" ${S(1.7)}/>`;
    } };

  // -- the floor --
  P.bigplant = { name: "big plant", box: [-31, -77, 31, 2], cols: ["coral", "sky", "butter"], kinds: ["leafy", "flower"], kindNoun: "big plant", noun: "big plant pot",
    draw(v) {
      const c = COL[v.c];
      return `<ellipse cx="0" cy="1" rx="24" ry="4" fill="#000" opacity=".08"/>` +
        `<path d="M0,-30 C-6,-46 -22,-52 -30,-46 C-26,-36 -14,-30 0,-30 Z M0,-30 C6,-48 22,-56 31,-50 C28,-38 14,-30 0,-30 Z M0,-30 C-10,-52 -8,-70 0,-76 C8,-70 10,-52 0,-30 Z" fill="${GRN}" ${S(2)}/>` +
        `<path d="M0,-30 C-4,-44 -16,-58 -24,-62 C-26,-50 -14,-36 0,-30 Z M0,-30 C4,-44 16,-60 24,-64 C27,-52 14,-36 0,-30 Z" fill="${GRN2}" ${S(2)}/>` +
        (v.k === "flower" ? icon("flower", -19, -52, 15) + icon("flower", 20, -55, 15) + icon("flower", 1, -66, 15) : "") +
        `<path d="M-15,0 l-3,-28 h36 l-3,28 Z" fill="${c}" ${S(2.2)}/><rect x="-20" y="-33" width="40" height="8" rx="3" fill="${c}" ${S(2.2)}/>`;
    } };
  P.basket = { name: "yarn basket", box: [-18, -37, 18, 1], cols: ["coral", "sky", "butter"], gone: true, slide: true, noun: "yarn",
    draw(v) {
      const ball = (x, y) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${COL[v.c]}" ${S(1.7)}/><path d="M${x - 5},${y - 2} q5,-4 10,1 M${x - 4},${y + 3} q4,-3 9,0" fill="none" ${S(1.1)}/>`;
      return tube("M-13,-18 C-13,-40 13,-40 13,-18", WOOD2, 2.4, 6) + ball(-7, -21) + ball(7, -22) + ball(0, -27) +
        `<path d="M-17,-19 H17 L14,-3 C13.5,-1 12,0 10,0 H-10 C-12,0 -13.5,-1 -14,-3 Z" fill="${WOOD}" ${S(2.2)}/><path d="M-15.5,-12 H15.5 M-14.5,-6 H14.5" stroke="${RAIL}" stroke-width="1.8" stroke-linecap="round"/>`;
    } };
  P.stool = { name: "stool", box: [-18, -33, 18, 1], cols: ["coral", "sky", "butter"], gone: true, slide: true, noun: "stool cushion",
    draw(v) {
      const legs = "M-11,-20 L-14,0 M11,-20 L14,0 M0,-20 V-1";
      return `<path d="${legs}" ${S(4.6)}/><path d="${legs}" stroke="${WOOD}" stroke-width="1.6" stroke-linecap="round"/>` +
        `<rect x="-17" y="-24" width="34" height="6" rx="3" fill="${WOOD2}" ${S(2)}/><path d="M-15,-24 C-15,-34 15,-34 15,-24 Z" fill="${COL[v.c]}" ${S(2)}/>`;
    } };
  P.can = { name: "watering can", box: [-26, -31, 22, 1], lop: true, cols: ["sky", "coral", "butter"], gone: true, slide: true,
    draw(v) {
      const c = COL[v.c], body = "M-12,-22 H12 V-4 C12,-1.5 10,0 8,0 H-8 C-10,0 -12,-1.5 -12,-4 Z";
      return `<path d="M11,-18 C24,-20 24,-3 11,-5" fill="none" ${S(2.2)}/><path d="M-11,-8 L-22,-24 L-26,-21 L-24,-28 L-17,-29 L-19,-25 L-11,-15 Z" fill="${c}" ${S(2)}/>` +
        `<path d="${body}" fill="${c}"/><path d="M-12,-15 H12" stroke="${CREAM}" stroke-width="2.6"/><path d="${body}" fill="none" ${S(2.2)}/>` +
        `<path d="M-8,-22 C-8,-31 8,-31 8,-22" fill="none" ${S(2)}/>`;
    } };

  // -- the table --
  P.teacup = { name: "teacup", box: [-17, -11, 19, 11], cols: ["red", "sky"], gone: true,
    draw(v) { return `<g transform="scale(.7)">${window.TEA_ROSIE.cupInner({ rim: COL[v.c] })}</g>`; } };
  P.treat = { name: "slice of cake", box: [-17, -22, 17, 4], kinds: ["strawberry", "chocolate"], gone: true,
    draw(v) {
      const k = CAKES[v.k], d = "M-12,-1 L-9.5,-17 L12,-9.5 L12,-1 Z";
      return `<ellipse cx="0" cy="0" rx="16" ry="3.8" fill="${CREAM}" ${S(1.8)}/><path d="${d}" fill="${k[0]}"/><path d="M-9.5,-17 L12,-9.5 L12,-5.5 L-10.2,-13 Z" fill="${k[1]}"/>` +
        `<path d="${d}" fill="none" ${S(1.8)}/><circle cx="-4" cy="-18.5" r="3" fill="${k[2]}" ${S(1.3)}/>`;
    } };

  // ---------- item geometry ----------
  function box(it) {
    if (!it || it.gone) return null;
    const b = P[it.part].box, x = it.x + (it.dx || 0);
    return it.flip ? [x - b[2], it.y + b[1], x - b[0], it.y + b[3]] : [x + b[0], it.y + b[1], x + b[2], it.y + b[3]];
  }
  const overlap = (a, b, pad = 0) => !!a && !!b && a[0] < b[2] + pad && b[0] < a[2] + pad && a[1] < b[3] + pad && b[1] < a[3] + pad;
  const union = (a, b) => (!a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  const apply = (it, to) => Object.assign({}, it, to, { v: Object.assign({}, it.v, to.v || {}) });
  function itemSvg(it) {
    if (!it || it.gone) return "";
    return `<g transform="translate(${it.x + (it.dx || 0)} ${it.y})${it.flip ? " scale(-1 1)" : ""}">${P[it.part].draw(it.v)}</g>`;
  }
  // where a change is: the item's box in both pictures together
  function hit(puz, ch) {
    const was = puz.items.find((i) => i.id === ch.id), b = union(box(was), box(apply(was, ch.to)));
    return { x0: b[0], y0: b[1], x1: b[2], y1: b[3], cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2 };
  }

  // things that never change but must never be hidden or hide a change: Rosie, and the visiting friend
  const ROSIE = { x: 132, y: 29, w: 116, h: 129 }, ROSIE_BOX = [139, 50, 250, 138];
  const FRIEND = { cx: 318, feet: 258, k: 0.39 }, FRIEND_BOX = [276, 145, 366, 260];
  const TABLE = { x: 246, y: 226, rx: 50 };

  // ---------- the puzzle maker ----------
  function rng(seed) {
    let h = 1779033703 ^ seed.length;
    for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = (h ^= h >>> 16) >>> 0;
    const next = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < 4; i++) next();
    return { next, int: (n) => Math.floor(next() * n), pick: (a2) => a2[Math.floor(next() * a2.length)],
      shuffle: (a2) => { a2 = a2.slice(); for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; } return a2; } };
  }
  const SIZES = { easy: 5, medium: 7, hard: 10 };
  // how often each kind of change turns up; Hard leans on the gentler ones (flips, moves, colours)
  const WEIGHT = { easy: { missing: 4, swap: 3, colour: 2, flip: 1, move: 0.6 }, medium: { missing: 2.4, swap: 2, colour: 2.4, flip: 2, move: 1.6 }, hard: { missing: 1, swap: 1.2, colour: 2.6, flip: 3, move: 3 } };
  const REGION = { ceil: "up along the ceiling", wall: "on the wall", shelf: "on the shelves", counter: "along the counter", floor: "down on the floor", table: "at the little table" };

  function shop(R) {
    const items = [], add = (o) => { items.push(Object.assign({ v: {} }, o)); };
    const cols = (part) => R.pick(P[part].cols);
    // wall
    add({ id: "window", part: "window", x: 11, y: 47, region: "wall", v: { c: cols("window"), sun: R.pick(["l", "r"]) } });
    if (R.next() < 0.72) add({ id: "frame", part: "frame", x: 114, y: 66, region: "wall", v: { k: R.pick(P.frame.kinds) } });
    else add({ id: "frame", part: "clock", x: 114, y: 66, region: "wall", v: { c: cols("clock") } });
    // ceiling
    const ceiling = R.next() < 0.6 ? "rail" : "garland";
    if (ceiling === "rail") {
      const cs = R.shuffle(["coral", "butter", "sage", "sky"]); cs.push(cs[0]);
      [92, 129, 166, 203, 240].forEach((x, i) => add({ id: "rail" + i, part: "railcup", x, y: 7, region: "ceil", group: "rail", v: { c: cs[i] }, flip: R.next() < 0.5 }));
    } else {
      [[112, 14.5], [166, 19], [220, 14.5]].forEach(([x, y], i) => add({ id: "bloom" + i, part: "bloom", x, y: y + 2, region: "ceil", group: "garland", v: { c: "cream" } }));
    }
    // shelves
    const tc = R.shuffle(P.tin.cols), tm = R.shuffle(["leaf", "flower", "star", "dot", "heart"]);
    [280, 314, 348].forEach((x, i) => add({ id: "tin" + i, part: "tin", x, y: 58, region: "shelf", group: "shelf1", v: { c: tc[i], m: tm[i], sq: R.next() < 0.4 } }));
    add({ id: "pot", part: "pot", x: 287, y: 98, region: "shelf", group: "shelf2", v: { c: cols("pot") }, flip: false });
    const small = R.shuffle(["plant", "leafjar"]);
    [325, 351].forEach((x, i) => add({ id: "sh" + i, part: small[i], x, y: 98, region: "shelf", group: "shelf2", v: { c: cols(small[i]) } }));
    // counter
    add({ id: "kettle", part: "kettle", x: 42, y: 138, region: "counter", v: { c: "butter" }, flip: R.next() < 0.3 });
    add({ id: "dome", part: "dome", x: 113, y: 138, region: "counter", v: { k: R.pick(["strawberry", "chocolate"]) } });
    add({ id: "sugar", part: "sugar", x: 286, y: 138, region: "counter", v: { c: cols("sugar") } });
    add({ id: "cups", part: "cups", x: 335, y: 137, region: "counter", v: { c: cols("cups") } });
    add({ id: "towel", part: "towel", x: 96, y: 150, region: "counter", v: { c: cols("towel") } });
    // floor
    add({ id: "bigplant", part: "bigplant", x: 40, y: 250, region: "floor", v: { c: cols("bigplant"), k: R.pick(P.bigplant.kinds) } });
    const fl = R.shuffle(["basket", "stool", "can"]);
    [112, 168].forEach((x, i) => add({ id: "floor" + i, part: fl[i], x, y: 250, region: "floor", v: { c: cols(fl[i]) }, flip: fl[i] === "can" && R.next() < 0.5 }));
    // table (drawn in front of the friend)
    add({ id: "teacup", part: "teacup", x: 220, y: 213, region: "table", front: true, v: { c: "red" } });
    add({ id: "treat", part: "treat", x: 268, y: 223, region: "table", front: true, v: { k: R.pick(P.treat.kinds) } });
    return { items, ceiling };
  }

  // every change an item allows
  function options(it) {
    const p = P[it.part], out = [];
    if (p.cols && p.cols.length > 1 && it.v.c) for (const c of partners(it.v.c, p.cols)) out.push({ kind: "colour", to: { v: { c } }, noun: p.noun || p.name, col: COLNAME[it.v.c] });
    if (p.lop) out.push({ kind: "flip", to: { flip: !it.flip }, noun: p.name });
    if (p.gone) out.push({ kind: "missing", to: { gone: true }, noun: p.name });
    if (p.slide) for (const d of [-20, 20]) out.push({ kind: "move", to: { dx: d }, noun: p.name });
    if (p.sun) out.push({ kind: "move", to: { v: { sun: it.v.sun === "l" ? "r" : "l" } }, noun: "sun in the window" });
    if (p.kinds) for (const k of p.kinds) if (k !== it.v.k) {
      if (k === "none") out.push({ kind: "missing", to: { v: { k } }, noun: p.kindNoun });
      else out.push({ kind: "swap", to: { v: { k } }, noun: p.kindNoun || p.name });
    }
    if (it.id === "frame") out.push(it.part === "frame" ? { kind: "swap", to: { part: "clock", v: { c: "sky" } }, noun: "picture" } : { kind: "swap", to: { part: "frame", v: { k: "cup" } }, noun: "clock" });
    return out;
  }
  const SAY = {
    missing: (c) => `The ${c.noun} is back!`, colour: (c) => `The ${c.noun} is ${c.col} again.`, flip: (c) => `The ${c.noun} faces the right way again.`,
    move: (c) => `The ${c.noun} is back in its spot.`, swap: (c) => `There's the ${c.noun} I remember!`,
  };

  function make(seed, diff) {
    const n = SIZES[diff] || SIZES.medium, wt = WEIGHT[diff] || WEIGHT.medium;
    const R = rng(String(seed) + "/" + diff);
    const { items, ceiling } = shop(R);
    const friendRoll = R.next();
    const boxes = new Map(items.map((i) => [i.id, box(i)]));
    const fits = (it, ch, chosen) => {
      const now = apply(it, ch.to), nb = box(now), hb = union(boxes.get(it.id), nb);
      if (nb && (nb[0] < 1 || nb[2] > W - 1 || nb[1] < 0 || nb[3] > H - 2)) return false;
      if (overlap(hb, ROSIE_BOX) || (!it.front && overlap(hb, FRIEND_BOX))) return false;
      for (const o of items) if (o.id !== it.id && overlap(hb, boxes.get(o.id))) return false;   // never over a neighbour, in either picture
      const c = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2];
      for (const q of chosen) {
        if (it.group && q.group === it.group) return false;
        if (Math.hypot(q.c[0] - c[0], q.c[1] - c[1]) < 44) return false;
        if (overlap(hb, q.hb, 2)) return false;
      }
      return { hb, c };
    };
    let best = [];
    for (let attempt = 0; attempt < 60 && best.length < n; attempt++) {
      const chosen = [];
      for (const it of R.shuffle(items)) {
        if (chosen.length >= n) break;
        const opts = options(it); if (!opts.length) continue;
        // a weighted pick: first the kind of change, then one option of that kind
        let total = 0; for (const o of opts) total += (o.w = wt[o.kind] / opts.filter((x) => x.kind === o.kind).length);
        let r = R.next() * total, ch = opts[opts.length - 1];
        for (const o of opts) { r -= o.w; if (r <= 0) { ch = o; break; } }
        const f = fits(it, ch, chosen); if (!f) continue;
        chosen.push({ id: it.id, kind: ch.kind, to: ch.to, say: SAY[ch.kind](ch), region: it.region, group: it.group, hb: f.hb, c: f.c });
      }
      if (chosen.length > best.length) best = chosen;
    }
    const changes = best.map((c) => ({ id: c.id, kind: c.kind, to: c.to, say: c.say, region: REGION[c.region] }));
    return { seed: String(seed), diff, n: changes.length, items, changes, ceiling, friendRoll };
  }
  // an item as it is in one picture: "was" is the shop as it should be; "now" has every unfound change in it
  function state(puz, id, which, found) {
    const it = puz.items.find((i) => i.id === id); if (!it) return null;
    if (which === "was") return it;
    const ch = puz.changes.find((c) => c.id === id);
    return ch && !(found && found.has(id)) ? apply(it, ch.to) : it;
  }

  // ---------- the room ----------
  function room() {
    let s = `<rect width="${W}" height="200" fill="#fdf0d5"/>`;
    [[100, 104], [150, 96], [232, 48], [250, 118], [8, 118], [352, 128], [246, 70], [62, 112], [150, 60], [20, 14], [48, 26]].forEach(([x, y]) => s += `<path d="M${x},${y - 3.5} l3.5,3.5 l-3.5,3.5 l-3.5,-3.5 Z" fill="#f6dfb4"/>`);
    // the plank floor
    s += `<rect x="0" y="196" width="${W}" height="${H - 196}" fill="#efd2a6"/>`;
    [212, 230, 248].forEach((y) => s += `<path d="M0,${y} H${W}" stroke="#e2bf8c" stroke-width="1.6"/>`);
    [[60, 196], [200, 196], [320, 196], [130, 212], [250, 212], [40, 230], [180, 230], [110, 248], [230, 248], [340, 230]].forEach(([x, y]) => s += `<path d="M${x},${y} v${y === 248 ? 12 : y === 196 ? 16 : 18}" stroke="#e2bf8c" stroke-width="1.6"/>`);
    return s + `<path d="M0,196 H${W}" ${S(2)}/>`;
  }
  function shelves() {
    const x0 = 261, x1 = 365;
    const board = (y) => `<path d="M${x0 + 3},${y + 7} v5 l6,-5 M${x1 - 3},${y + 7} v5 l-6,-5" fill="${WOOD}" ${S(1.8)}/><rect x="${x0}" y="${y}" width="${x1 - x0}" height="7" rx="3" fill="${WOOD2}" ${S(2)}/>`;
    return board(58) + board(98);
  }
  // the honey counter: a pale top, three door fronts, the shop sign on the middle one
  function counter() {
    const CY = 138;
    return `<rect x="-4" y="${CY + 10}" width="${W + 8}" height="50" fill="${WOOD}" ${S(2.2)}/>` +
      [[8, 110], [128, 110], [248, 110]].map(([x, w]) => `<rect x="${x}" y="${CY + 18}" width="${w}" height="32" rx="5" fill="${WOOD2}" ${S(2)}/>`).join("") +
      `<rect x="139" y="${CY + 23}" width="88" height="22" rx="6" fill="${CREAM}" ${S(2)}/><text x="183" y="${CY + 39.2}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="13" letter-spacing="1.3" fill="#d9604f">ROSIE'S</text>` +
      `<rect x="-6" y="${CY}" width="${W + 12}" height="12" rx="4" fill="#fff6ea" ${S(2.4)}/><path d="M22,${CY + 6} l12,2 M160,${CY + 4.5} l10,3 M236,${CY + 7.5} l14,-3 M300,${CY + 5} l10,2.5" stroke="#e6d2bd" stroke-width="1.5" stroke-linecap="round"/>`;
  }
  function rail() {
    return `<path d="M76,0 V5 M256,0 V5" ${S(2)}/><rect x="70" y="3.5" width="192" height="5" rx="2.5" fill="${RAIL}" ${S(1.8)}/>`;
  }
  const swagY = (x) => { const t = (x - 70) / 192; return 3 + 64 * t * (1 - t); };
  function garland() {
    let s = `<path d="M70,3 Q166,35 262,3" fill="none" ${S(2)}/><circle cx="70" cy="3" r="2.6" fill="${INK}"/><circle cx="262" cy="3" r="2.6" fill="${INK}"/>`;
    [84, 139, 193, 248].forEach((x, i) => { const y = swagY(x); s += leaf(x - 5, y + 5, 0.95, -30 + (i % 2) * 12, GRN) + leaf(x + 6, y + 5.5, 0.95, 105 - (i % 2) * 10, "#8fc27a"); });
    return s;
  }
  function table() {
    const { x, y, rx } = TABLE;
    return `<path d="M${x - 5},${y + 6} V${y + 24} M${x + 5},${y + 6} V${y + 24}" ${S(2.2)}/><rect x="${x - 5}" y="${y + 5}" width="10" height="20" fill="${WOOD}"/><path d="M${x - 5},${y + 6} V${y + 25} M${x + 5},${y + 6} V${y + 25}" ${S(2.2)}/>` +
      `<path d="M${x - 19},${y + 31} C${x - 19},${y + 22} ${x + 19},${y + 22} ${x + 19},${y + 31} Z" fill="${WOOD}" ${S(2.2)}/>` +
      `<ellipse cx="${x}" cy="${y + 3}" rx="${rx}" ry="7.5" fill="${INK}"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="7.5" fill="${CREAM}" ${S(2.4)}/>`;
  }

  function svg(puz, which, o = {}) {
    const cc = nid("sc"), found = o.found, by = (region) => puz.items.filter((i) => i.region === region);
    const g = (it) => `<g class="it" data-id="${it.id}">${itemSvg(state(puz, it.id, which, found))}</g>`;
    let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" class="scene" data-which="${which}"><clipPath id="${cc}"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#${cc})">${room()}`;
    s += by("wall").map(g).join("");
    s += `<g class="ceil">${puz.ceiling === "rail" ? rail() : garland()}${by("ceil").map(g).join("")}</g>`;
    s += shelves() + by("shelf").map(g).join("");
    const rosie = (o.rosie || window.TEA_ROSIE.pot("idle")).replace("<svg ", `<svg x="${ROSIE.x}" y="${ROSIE.y}" width="${ROSIE.w}" height="${ROSIE.h}" overflow="visible" `);
    s += `<g class="rosie">${rosie}</g>` + counter() + by("counter").map(g).join("") + by("floor").map(g).join("");
    s += `<ellipse cx="282" cy="252" rx="78" ry="7.5" fill="#cfe3b8"/>`;
    const fw = 240 * FRIEND.k, fh = 290 * FRIEND.k;
    const fr = (o.friend || "").replace("<svg ", `<svg x="${(FRIEND.cx - fw / 2).toFixed(1)}" y="${(FRIEND.feet - fh).toFixed(1)}" width="${fw.toFixed(1)}" height="${fh.toFixed(1)}" overflow="visible" `);
    s += `<g class="friend">${fr}</g><g class="table">${table()}</g>` + by("table").map(g).join("");
    return s + `<g class="fx"></g></g></svg>`;
  }

  window.TEA_SCENE = { W, H, make, svg, itemSvg, state, hit, box, apply, options, rng, P, COL, PAIRS, SIZES, REGION, ROSIE, FRIEND, TABLE, ROSIE_BOX, FRIEND_BOX,
    art: { cloud, sparkle, leaf, icon, tube, S, INK, CREAM } };
})();
