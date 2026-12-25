// Spot of Tea: the museum aquarium (the town museum's specimen fish). The big tank window: fish, a turtle, a jelly,
// a puffer, the sandy floor with a treasure chest and a little lighthouse ornament. Capy stands at the glass.
(function () {
  "use strict";
  const T = window.TEA_SCENE, P = T.P, COL = T.COL, K = T.PAL, { S, tube, shadow, icon, sparkle, leaf } = T.art;
  const INK = K.INK, CREAM = K.CREAM, GOLD = K.GOLD, GOLD2 = K.GOLD2;
  const WATER = "#a6d6e0", WATER2 = "#8cc4d3", SAND = "#ecd8aa", SAND2 = "#d9bf8a", WALL = "#e7d6b6", WALL2 = "#d7c19a", TILE = "#c9a477", TILE2 = "#b48f63",
    ROCK = "#9aa7a4", ROCK2 = "#86938f", WEED = "#4f8f5c", WEED2 = "#6aa66d", ORANGE = "#e98a45";
  const fishPath = (w, h) => `M${w / 2},0 C${w / 4},${-h / 2} ${-w / 4},${-h / 2} ${-w / 2 + 4},0 C${-w / 4},${h / 2} ${w / 4},${h / 2} ${w / 2},0 Z`;
  const eye = (x, y, r = 2.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.4}" fill="${CREAM}"/>`;

  // ---------- the parts (all prefixed a, for aquarium) ----------
  // the big fancy goldfish with a flowing tail
  P.afish = { name: "goldfish", box: [-24, -16, 24, 16], lop: true, slide: true, cols: ["coral", "butter", "cream"], colName: { coral: "red", butter: "gold", cream: "white" }, noun: "goldfish",
    details: [{ key: "sp", vals: [true, false], kind: "detail", say: "The goldfish has its spots back." }],
    draw(v) {
      const c = v.c === "coral" ? "#d75a4a" : v.c === "butter" ? ORANGE : "#f7ecd2", c2 = v.c === "cream" ? ORANGE : CREAM;
      return `<path d="M-14,0 C-20,-12 -26,-14 -23,-4 C-25,0 -25,0 -23,4 C-26,14 -20,12 -14,0 Z" fill="${c}" ${S(1.8)}/>` +
        `<path d="M-2,-9 C2,-16 8,-15 9,-9 Z" fill="${c}" ${S(1.6)}/>` + `<path d="${fishPath(36, 22)}" fill="${c}" ${S(2)}/>` +
        (v.sp === false ? "" : `<circle cx="-2" cy="-3" r="2.6" fill="${c2}"/><circle cx="5" cy="3" r="2.2" fill="${c2}"/><circle cx="-7" cy="3.4" r="1.8" fill="${c2}"/>`) +
        `<path d="M1,4 C3,9 7,10 9,7" fill="none" ${S(1.4)}/>` + eye(11, -2.4, 2.6) + `<path d="M16,3 q-2,1.6 -3.6,.4" fill="none" ${S(1.3)}/>`;
    } };
  // a little school of round fish
  P.aschool = { name: "school of little fish", box: [-24, -18, 24, 18], lop: true, cols: ["butter", "sky", "cream"], colName: { butter: "yellow", sky: "navy", cream: "white" }, noun: "little fish",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three little fish are swimming together again." }],
    draw(v) {
      const c = COL[v.c], f = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-7,0 L-12,-5 V5 Z" fill="${c}" ${S(1.4)}/><path d="${fishPath(18, 13)}" fill="${c}" ${S(1.6)}/>${eye(4.4, -1.2, 1.6)}</g>`;
      return f(-10, -9) + f(10, -6) + (v.n === 2 ? "" : f(-2, 9));
    } };
  // a sea turtle paddling, with a patterned shell
  P.aturtle = { name: "sea turtle", box: [-28, -20, 28, 20], lop: true, slide: true, noun: "turtle",
    details: [{ key: "p", vals: ["dots", "plain"], kind: "pattern", say: T.printSay("turtle's shell") },
      { key: "fl", vals: ["down", "up"], kind: "swap", say: "The turtle's flippers are back the way they were." }],
    draw(v) {
      const up = v.fl === "up", fl = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="4.6" transform="rotate(${r} ${x} ${y})" fill="#9cc07a" ${S(1.6)}/>`;
      return fl(-12, up ? -13 : 12, up ? 30 : -30) + fl(12, up ? -13 : 12, up ? -30 : 30) + fl(-17, 6, -10) +
        `<circle cx="21" cy="-1" r="6.6" fill="#9cc07a" ${S(1.8)}/>` + eye(23.4, -2.6, 1.8) + `<path d="M23,2.4 q2,1 3.6,-.6" fill="none" ${S(1.2)}/>` +
        `<ellipse cx="0" cy="0" rx="17" ry="12" fill="${K.GRN}" ${S(2)}/>` +
        (v.p === "dots" ? `<circle cx="0" cy="-1" r="4.4" fill="#9cc07a" ${S(1.2)}/><circle cx="-9" cy="2" r="3" fill="#9cc07a" ${S(1.1)}/><circle cx="9" cy="2" r="3" fill="#9cc07a" ${S(1.1)}/><circle cx="-4" cy="-8" r="2.4" fill="#9cc07a" ${S(1)}/><circle cx="5" cy="-8" r="2.4" fill="#9cc07a" ${S(1)}/>` : "");
    } };
  // a jellyfish with a round bell and curly tentacles
  P.ajelly = { name: "jellyfish", box: [-17, -16, 17, 30], slide: true, cols: ["coral", "cream", "butter"], colName: { coral: "pink", cream: "white", butter: "gold" }, noun: "jellyfish",
    details: [{ key: "n", vals: [4, 3], kind: "count", say: "The jellyfish has all four of its tentacles again." }],
    draw(v) {
      const c = v.c === "coral" ? "#e7a0aa" : v.c === "butter" ? COL.butter : "#f7ecd2", xs = v.n === 3 ? [-8, 0, 8] : [-9, -3, 3, 9];
      return xs.map((x, i) => `<path d="M${x},-1 C${x + 4},6 ${x - 4},12 ${x},18 C${x + 3},22 ${x - 2},26 ${x + (i % 2 ? 2 : -2)},29" fill="none" ${S(1.8)}/>`).join("") +
        `<path d="M-15,0 C-15,-20 15,-20 15,0 C10,3 5,-1 0,2 C-5,-1 -10,3 -15,0 Z" fill="${c}" ${S(2)}/>` + eye(-5, -6, 1.7) + eye(5, -6, 1.7) + `<path d="M-2,-2 q2,1.6 4,0" fill="none" ${S(1.2)}/>`;
    } };
  // a round puffer fish
  P.apuffer = { name: "puffer fish", box: [-20, -18, 20, 18], lop: true, cols: ["butter", "sage", "cream"], colName: { butter: "yellow", sage: "green", cream: "white" }, noun: "puffer fish", gone: true,
    details: [{ key: "sp", vals: [true, false], kind: "detail", say: "The puffer fish has its spikes back." }],
    draw(v) {
      const c = COL[v.c] === COL.sage ? "#7fb08a" : COL[v.c];
      let sp = ""; if (v.sp !== false) for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3; sp += `<path d="M${(Math.cos(a) * 12.4).toFixed(1)},${(Math.sin(a) * 12.4).toFixed(1)} L${(Math.cos(a) * 17).toFixed(1)},${(Math.sin(a) * 17).toFixed(1)}" ${S(1.8)}/>`; }
      return sp + `<path d="M-12,0 L-19,-6 V6 Z" fill="${c}" ${S(1.5)}/><circle r="13" fill="${c}" ${S(2)}/>` + eye(5, -3, 2.4) + `<ellipse cx="11" cy="3.4" rx="2.2" ry="2.6" fill="${INK}"/><path d="M-4,4 q3,3 6,0" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>`;
    } };
  // a column of bubbles rising from the sand
  P.abubbles = { name: "bubbles", box: [-12, -46, 12, 0], noun: "bubbles",
    details: [{ key: "n", vals: [5, 4], kind: "count", say: "All five bubbles are rising again." }, { key: "big", vals: [true, false], kind: "detail", say: "The big bubble is back at the top." }],
    draw(v) {
      const b = [[0, -4, 3], [4, -13, 3.6], [-3, -22, 4], [3, -31, 4.4]].slice(0, v.n === 4 ? 3 : 4);
      return b.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dff1f4" ${S(1.4)}/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.3}" fill="${CREAM}"/>`).join("") +
        (v.big === false ? "" : `<circle cx="-2" cy="-40" r="6" fill="#dff1f4" ${S(1.6)}/><circle cx="-4" cy="-42" r="1.8" fill="${CREAM}"/>`);
    } };
  // the treasure chest on the sand, open with gold or shut
  P.achest = { name: "treasure chest", box: [-19, -30, 19, 2], cols: ["terra", "coral", "sky"], noun: "treasure chest", slide: true,
    details: [{ key: "open", vals: [true, false], kind: "swap", say: (f) => (f ? "The treasure chest is open again." : "The treasure chest is shut again.") }],
    draw(v) {
      const c = COL[v.c];
      const lid = v.open === false ? `<path d="M-16,-15 C-16,-25 16,-25 16,-15 Z" fill="${c}" ${S(2)}/><rect x="-2.6" y="-18" width="5.2" height="6" rx="1" fill="${GOLD}" ${S(1.2)}/>`
        : `<path d="M-16,-15 L-18,-29 C-10,-33 10,-33 18,-29 L16,-15" fill="${c}" ${S(2)}/><path d="M-14,-15 C-12,-21 -4,-23 0,-20 C4,-23 12,-21 14,-15 Z" fill="${GOLD}" ${S(1.6)}/><circle cx="-6" cy="-18" r="2" fill="${COL.butter}" ${S(1)}/><circle cx="5" cy="-18.6" r="2.2" fill="${COL.butter}" ${S(1)}/>` + sparkle(10, -25, 3.4, CREAM, 1);
      return `<rect x="-16" y="-16" width="32" height="16" rx="2" fill="${c}" ${S(2)}/><path d="M-10,-16 V0 M10,-16 V0" stroke="${GOLD}" stroke-width="2.6"/><path d="M-10,-16 V0 M10,-16 V0" stroke="${INK}" stroke-width=".9" opacity=".5"/>` + lid;
    } };
  // a clump of seaweed (two clumps: one changes)
  P.aweed = { name: "seaweed", box: [-15, -46, 15, 0], turn: 8, noun: "seaweed",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three seaweed fronds are back." }],
    draw(v) {
      const fr = (x, h, c, d) => `<path d="M${x - 2.6},0 C${x - 2.6 + d},${-h * 0.3} ${x - 2.6 - d},${-h * 0.6} ${x},${-h} C${x + 2.6 + d},${-h * 0.6} ${x + 2.6 - d},${-h * 0.3} ${x + 2.6},0 Z" fill="${c}" ${S(1.6)}/>`;
      return fr(-7, 34, WEED, 6) + (v.n === 2 ? "" : fr(0, 44, WEED2, -6)) + fr(7, 30, WEED, 5);
    } };
  // a little lighthouse ornament on a rock (like the harbour's)
  P.alight = { name: "lighthouse ornament", box: [-16, -52, 16, 2], cols: ["coral", "sky", "sage"], noun: "lighthouse's bands",
    details: [{ key: "lit", vals: [true, false], kind: "detail", say: "The little lighthouse is shining again." }],
    draw(v) {
      const c = COL[v.c];
      return (v.lit === false ? "" : `<circle cx="0" cy="-40" r="11.4" fill="#f6e3a0"/><path d="M-11,-44 L-15.6,-46.4 M11,-44 L15.6,-46.4 M-11,-36 L-15.6,-33.6 M11,-36 L15.6,-33.6" stroke="${COL.butter}" stroke-width="2.6" stroke-linecap="round"/>`) + `<path d="M-15,0 C-15,-8 -8,-11 0,-11 C8,-11 15,-8 15,0 Z" fill="${ROCK}" ${S(1.8)}/><path d="M-6,-6 q3,-2 6,0" fill="none" stroke="${ROCK2}" stroke-width="1.4"/>` +
        `<path d="M-8,-10 L-6,-38 H6 L8,-10 Z" fill="${CREAM}" ${S(1.9)}/><path d="M-7.3,-20 L-6.7,-28 H6.7 L7.3,-20 Z" fill="${c}" ${S(1.4)}/>` +
        `<rect x="-2" y="-35" width="4" height="5" rx="1" fill="${K.WOOD_D}"/>` +
        `<rect x="-7.6" y="-42" width="15.2" height="5" rx="1.6" fill="${COL.butter}" ${S(1.5)}/><path d="M-6,-42 L0,-51 L6,-42 Z" fill="${c}" ${S(1.6)}/>`;
    } };
  // a starfish lying on the sand
  P.astar = { name: "starfish", box: [-15, -15, 15, 13], cols: ["coral", "butter", "terra"], colName: { coral: "red", butter: "yellow", terra: "orange" }, noun: "starfish", turn: 20, gone: true,
    draw(v) {
      let d = ""; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5, b = a + Math.PI / 5; d += `${i ? "L" : "M"}${(Math.cos(a) * 14).toFixed(1)},${(Math.sin(a) * 14).toFixed(1)} L${(Math.cos(b) * 6).toFixed(1)},${(Math.sin(b) * 6).toFixed(1)} `; }
      const c = v.c === "coral" ? "#d75a4a" : v.c === "terra" ? ORANGE : COL.butter;
      return `<path d="${d}Z" fill="${c}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` + [0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return `<circle cx="${(Math.cos(a) * 7).toFixed(1)}" cy="${(Math.sin(a) * 7).toFixed(1)}" r="1.1" fill="${CREAM}"/>`; }).join("");
    } };
  // a clam shell with a pearl
  P.aclam = { name: "clam", box: [-15, -22, 15, 2], noun: "clam", slide: true, cols: ["cream", "coral"], colName: { cream: "white", coral: "pink" },
    details: [{ key: "pearl", vals: [true, false], kind: "detail", say: "The pearl is back in the clam." }],
    draw(v) {
      const c = v.c === "coral" ? "#e7a0aa" : "#f7ecd2";
      return `<path d="M-14,-4 C-14,-24 14,-24 14,-4 Z" fill="${c}" ${S(1.8)}/><path d="M0,-20 V-6 M-7,-18 L-4,-6 M7,-18 L4,-6" stroke="${INK}" stroke-width="1" opacity=".45"/>` +
        `<path d="M-14,-4 C-14,2 14,2 14,-4 Z" fill="${c}" ${S(1.8)}/>` + (v.pearl === false ? "" : `<circle cx="0" cy="-4" r="4.4" fill="#fbf6ec" ${S(1.5)}/><circle cx="-1.4" cy="-5.4" r="1.2" fill="#fff"/>`);
    } };
  // the museum's brass plaque over the tank: a little emblem in a cream oval
  P.aplaque = { name: "museum plaque", box: [-26, -2, 26, 24], noun: "plaque",
    details: [{ key: "m", vals: ["fish", "shell", "star"], kind: "swap", say: "The museum plaque shows its own picture again." }],
    draw(v) {
      const em = v.m === "fish" ? `<g transform="translate(0 11)"><path d="M-6,0 L-11,-4.4 V4.4 Z" fill="${ORANGE}" ${S(1.2)}/><path d="${fishPath(16, 11)}" fill="${ORANGE}" ${S(1.3)}/>${eye(3.6, -1, 1.3)}</g>`
        : v.m === "shell" ? `<g transform="translate(0 15)"><path d="M-8,-1 C-8,-14 8,-14 8,-1 Z" fill="#e7a0aa" ${S(1.3)}/><path d="M0,-11 V-2 M-4,-10 L-2,-2 M4,-10 L2,-2" stroke="${INK}" stroke-width=".9" opacity=".5"/></g>` : icon("star", 0, 11, 14);
      return `<rect x="-25" y="0" width="50" height="22" rx="5" fill="${GOLD}" ${S(2)}/><ellipse cx="0" cy="11" rx="15" ry="8.4" fill="${CREAM}" ${S(1.4)}/>` + em +
        `<circle cx="-20" cy="11" r="1.6" fill="${GOLD2}"/><circle cx="20" cy="11" r="1.6" fill="${GOLD2}"/>`;
    } };
  // a framed specimen picture on the side wall
  P.aframe = { name: "specimen picture", box: [-20, 0, 20, 46], turn: 8,
    details: [{ key: "m", vals: ["fish", "shell", "star"], kind: "swap", say: "The picture on the wall shows its own specimen again." }],
    draw(v) {
      return `<path d="M0,1.6 L-13,10 M0,1.6 L13,10" fill="none" ${S(1.3)}/><rect x="-19" y="9" width="38" height="36" rx="3" fill="${K.WOOD}" ${S(2)}/><rect x="-15" y="13" width="30" height="28" rx="1.5" fill="${CREAM}" ${S(1.3)}/>` +
        `<g transform="translate(0 16) scale(1.15)">${pic(v.m)}</g><circle cx="0" cy="1.6" r="1.8" fill="${GOLD2}" ${S(1)}/>`;
    } };
  const pic = (m) => m === "fish" ? `<g transform="translate(0 10)"><path d="M-6,0 L-11,-4.4 V4.4 Z" fill="#d75a4a" ${S(1.2)}/><path d="${fishPath(16, 11)}" fill="#d75a4a" ${S(1.3)}/>${eye(3.6, -1, 1.3)}</g>`
    : m === "shell" ? `<g transform="translate(0 15)"><path d="M-8,-1 C-8,-14 8,-14 8,-1 Z" fill="#e7a0aa" ${S(1.3)}/><path d="M0,-11 V-2 M-4,-10 L-2,-2 M4,-10 L2,-2" stroke="${INK}" stroke-width=".9" opacity=".5"/></g>` : icon("star", 0, 10, 14);
  // a brass wall lamp with a glass shade
  P.asconce = { name: "wall lamp", box: [-8, -4, 19, 31], cols: ["butter", "coral", "cream"], noun: "wall lamp's shade",
    draw(v) {
      return `<rect x="-4" y="-2" width="8" height="12" rx="2" fill="${GOLD}" ${S(1.6)}/>` + tube("M0,4 H8 V10", GOLD, 2, 4.6) +
        `<circle cx="8" cy="20" r="9.4" fill="${COL[v.c]}" ${S(1.9)}/><rect x="4" y="8.4" width="8" height="4" rx="1.4" fill="${GOLD}" ${S(1.3)}/><circle cx="5" cy="17" r="2.4" fill="${CREAM}" opacity=".75"/>`;
    } };
  // a sand pail with a little spade (a souvenir from the gift shop)
  P.apail = { name: "sand pail", box: [-15, -30, 17, 2], cols: ["coral", "butter", "sky"], noun: "pail", lop: true, slide: true,
    details: [{ key: "sp", vals: [true, false], kind: "detail", say: "The little spade is back in the pail." }],
    draw(v) {
      return shadow(26) + (v.sp === false ? "" : `<path d="M4,-18 L12,-28" ${S(3.6)}/><path d="M4,-18 L12,-28" stroke="${K.WOOD2}" stroke-width="1.6" stroke-linecap="round"/><path d="M10,-27 L16,-31 L15,-24 Z" fill="${COL.butter}" ${S(1.2)}/>`) +
        `<path d="M-11,-18 C-11,-30 11,-30 11,-18" fill="none" ${S(1.6)}/><path d="M-12,-18 L-9,0 H9 L12,-18 Z" fill="${COL[v.c]}" ${S(2)}/><rect x="-13" y="-20" width="26" height="4.6" rx="2" fill="${COL[v.c]}" ${S(1.6)}/>` +
        icon("star", 0, -9, 10);
    } };
  // a potted palm by the tank
  P.apalm = { name: "potted palm", box: [-20, -54, 20, 2], cols: ["terra", "cream", "sky"], noun: "palm's pot", slide: true,
    details: [{ key: "n", vals: [5, 4], kind: "count", say: "The palm has all five of its fronds again." }],
    draw(v) {
      const fr = (r, len, c) => `<g transform="translate(0 -34) rotate(${r})"><path d="M0,0 C${len * 0.3},${-len * 0.3} ${len * 0.75},${-len * 0.25} ${len},${len * 0.1} C${len * 0.7},${len * 0.05} ${len * 0.3},${len * 0.1} 0,0 Z" fill="${c}" ${S(1.6)}/></g>`;
      const fs = [[-170, 18, K.GRN], [-130, 20, K.GRN3], [-90, 16, K.GRN], [-50, 20, K.GRN3], [-10, 18, K.GRN]].filter((_, i) => v.n !== 4 || i !== 2);
      return shadow(32) + tube("M0,-18 C1,-24 -1,-30 0,-34", K.WOOD, 2.4, 5) + fs.map(([r, l, c]) => fr(r, l, c)).join("") +
        `<path d="M-12,-18 L-9,0 H9 L12,-18 Z" fill="${COL[v.c]}" ${S(2)}/><rect x="-14" y="-21" width="28" height="5.4" rx="2" fill="${COL[v.c]}" ${S(1.8)}/>`;
    } };

  // ---------- the hall ----------
  // the host: Capy the capybara (Little Lagoons lives at the harbour). Lines as Rosie's (see hosts.js), none longer than hers
  const H = window.TEA_HOST;
  const HOST = {
    who: "capy", top: 18,
    hello: "Welcome to the aquarium! Will you help me tidy it up?",
    lines: {
      open: ["Oh dear, the aquarium's in a muddle! Tap anything that changed.", "The aquarium's in a muddle! Tap what changed."],
      back: (n) => [`You're back! ${H.num(n)} more to tidy.`],
      more: (n) => (n === 1 ? "Only one more to go." : `${H.num(n)} more to go.`),
      oops: [["Hmm, that looks just as it was. Have another look!", "Hmm, that looks just as it was."], ["Not that one. Nice and slow."], ["That one's all as it was."]],
      hint: (w) => [`Psst! Something's different ${w}. See the little puff?`, `Psst! Look ${w}.`],
      nudge: (w) => [`Nice and slow. Maybe look ${w}.`, `Maybe look ${w}.`],
      win: ["All tidy! Thank you. The fish say thank you too!", "All tidy! Happy fish!"],
      tidy: ["All tidy!"] } };

  const ROS = T.rosieAt(62, 246, HOST.top);
  const TK = { x0: 96, y0: 34, x1: 360, y1: 198 };
  function hall() {
    let s = `<rect width="366" height="204" fill="${WALL}"/>`;
    [[30, 18], [48, 132], [16, 94]].forEach(([x, y]) => s += `<path d="M${x},${y - 3.5} l3.5,3.5 l-3.5,3.5 l-3.5,-3.5 Z" fill="${WALL2}"/>`);
    // the cornice over the tank
    s += `<rect x="-4" y="-4" width="374" height="10" fill="${K.WOOD_D}" ${S(2)}/>`;
    return s;
  }
  function tank() {
    const c = T.nid("aq");
    let s = `<rect x="${TK.x0 - 8}" y="${TK.y0 - 8}" width="${TK.x1 - TK.x0 + 16}" height="${TK.y1 - TK.y0 + 12}" rx="8" fill="${K.WOOD}" ${S(2.2)}/>`;
    s += `<clipPath id="${c}"><rect x="${TK.x0}" y="${TK.y0}" width="${TK.x1 - TK.x0}" height="${TK.y1 - TK.y0}" rx="4"/></clipPath><g clip-path="url(#${c})">`;
    s += `<rect x="${TK.x0}" y="${TK.y0}" width="${TK.x1 - TK.x0}" height="${TK.y1 - TK.y0}" fill="${WATER}"/><path d="M${TK.x0},120 C150,110 220,128 ${TK.x1},116 V${TK.y1} H${TK.x0} Z" fill="${WATER2}" opacity=".7"/>`;
    s += `<path d="M${TK.x0},${TK.y0 + 8} q9,-5 18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0" fill="none" stroke="#dff1f4" stroke-width="2.4" stroke-linecap="round"/>`;
    // the sand, rocks and a big arch rock
    s += `<path d="M${TK.x0},178 C140,170 200,176 250,172 C300,168 330,174 ${TK.x1},170 V${TK.y1} H${TK.x0} Z" fill="${SAND}" ${S(2)}/>`;
    [[136, 186], [214, 190], [300, 186]].forEach(([x, y]) => s += `<ellipse cx="${x}" cy="${y}" rx="5" ry="1.8" fill="${SAND2}"/>`);
    s += `<path d="M322,176 C318,150 334,136 350,140 C362,142 366,160 362,176 Z" fill="${ROCK}" ${S(2)}/><path d="M334,176 C334,166 350,164 350,176 Z" fill="${WATER2}" ${S(1.6)}/><path d="M330,150 q6,-4 12,0" fill="none" stroke="${ROCK2}" stroke-width="1.6"/>`;
    s += `<path d="M104,178 C102,166 112,160 120,164 C126,160 136,166 134,178 Z" fill="${ROCK2}" ${S(1.8)}/>`;
    return s;
  }
  function tankEnd() {
    // the glass shine and the frame's rivets on top of the water
    let s = `</g><path d="M${TK.x0 + 10},${TK.y0 + 22} L${TK.x0 + 26},${TK.y0 + 6} M${TK.x0 + 12},${TK.y0 + 36} L${TK.x0 + 38},${TK.y0 + 10}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
    s += `<rect x="${TK.x0}" y="${TK.y0}" width="${TK.x1 - TK.x0}" height="${TK.y1 - TK.y0}" rx="4" fill="none" ${S(2)}/>`;
    for (let x = TK.x0 + 10; x < TK.x1; x += 36) s += `<circle cx="${x}" cy="${TK.y0 - 4}" r="1.6" fill="${GOLD}"/><circle cx="${x}" cy="${TK.y1 + 1}" r="1.6" fill="${GOLD}"/>`;
    return s;
  }
  function floor() {
    let s = `<rect x="0" y="202" width="366" height="58" fill="${TILE}"/><path d="M0,202 H366" ${S(2)}/>`;
    [[0, 222], [0, 242]].forEach(([x, y]) => s += `<path d="M0,${y} H366" stroke="${TILE2}" stroke-width="1.4"/>`);
    for (let x = 30; x < 366; x += 48) s += `<path d="M${x},202 V222 M${x + 24},222 V242 M${x},242 V260" stroke="${TILE2}" stroke-width="1.4"/>`;
    // a brass rail along the front of the tank (posts and a soft velvet rope)
    s += [170, 262, 352].map((x) => `<rect x="${x - 3}" y="214" width="6" height="34" rx="2" fill="${GOLD}" ${S(1.6)}/><circle cx="${x}" cy="213" r="4.4" fill="${GOLD}" ${S(1.6)}/><ellipse cx="${x}" cy="249" rx="8" ry="3" fill="${GOLD}" ${S(1.6)}/>`).join("");
    s += `<path d="M174,218 Q216,232 258,218 M266,218 Q308,232 348,218" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M174,218 Q216,232 258,218 M266,218 Q308,232 348,218" fill="none" stroke="${COL.coral}" stroke-width="3" stroke-linecap="round"/>`;
    return s;
  }

  function layout(R) {
    const items = [], add = (o) => items.push(Object.assign({ v: {} }, o));
    const pick = (part) => R.pick(P[part].cols);
    add({ id: "plaque", part: "aplaque", x: 228, y: 4, region: "top", v: { m: R.pick(["fish", "shell", "star"]) } });
    add({ id: "frame", part: "aframe", x: 46, y: 22, region: "wall", v: { m: R.pick(["fish", "shell", "star"]) } });
    add({ id: "sconce", part: "asconce", x: 40, y: 98, region: "wall", v: { c: pick("asconce") } });
    add({ id: "fish", part: "afish", x: 150, y: 70, region: "tankL", v: { c: pick("afish") }, flip: R.next() < 0.5 });
    add({ id: "jelly", part: "ajelly", x: 130, y: 104, region: "tankL", v: { c: pick("ajelly") } });
    add({ id: "bubbles", part: "abubbles", x: 196, y: 108, region: "tankM" });
    add({ id: "turtle", part: "aturtle", x: 252, y: 82, region: "tankM", v: { p: R.pick(["dots", "plain"]), fl: R.pick(["down", "up"]) }, flip: R.next() < 0.5 });
    add({ id: "school", part: "aschool", x: 322, y: 60, region: "tankR", v: { c: pick("aschool") }, flip: R.next() < 0.5 });
    add({ id: "puffer", part: "apuffer", x: 304, y: 114, region: "tankR", v: { c: pick("apuffer") }, flip: R.next() < 0.5 });
    add({ id: "weedA", part: "aweed", x: 146, y: 180, region: "sand", group: "weed" });
    add({ id: "chest", part: "achest", x: 182, y: 188, region: "sand", v: { c: pick("achest"), open: R.next() < 0.6 } });
    add({ id: "clam", part: "aclam", x: 226, y: 190, region: "sand", v: { c: pick("aclam") } });
    add({ id: "light", part: "alight", x: 270, y: 186, region: "sand2", v: { c: pick("alight") } });
    add({ id: "star", part: "astar", x: 306, y: 182, region: "sand2", v: { c: pick("astar") } });
    add({ id: "weedB", part: "aweed", x: 342, y: 176, region: "sand2", group: "weed" });
    add({ id: "pail", part: "apail", x: 140, y: 252, region: "floor", v: { c: pick("apail") }, flip: R.next() < 0.5 });
    add({ id: "palm", part: "apalm", x: 214, y: 256, region: "floor", v: { c: pick("apalm") } });
    return { items };
  }

  function draw(puz, which, o = {}) {
    return T.scenePic(puz, which, o, ({ all, rosie }) =>
      hall() + all("top", "wall") + tank() + all("tankL", "tankM", "tankR", "sand", "sand2") + `<g class="mark-floor"></g>` + tankEnd() + floor() + rosie + all("floor"));
  }

  // the win: bubbles stream up all over the tank (step 4), twelve little fish swim in along the sand (step 5),
  // the chest pops open, the turtle and the fish hop and the jelly bobs (step 6); bubbles, shells and stars fall
  const win = {
    swing: /^(frame|sconce)/,
    chime(k) {
      k.S.clock(0);
      [116, 160, 210, 250, 300, 340].forEach((x, i) => {
        const g = k.tmp(k.fx, `<circle cx="${x}" cy="180" r="${3 + (i % 3)}" fill="#dff1f4" stroke="${INK}" stroke-width="1.3"/>`);
        k.A(g, [{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-130px)", opacity: 0 }], { duration: 1300, delay: i * 120, easing: "ease-in" });
      });
    },
    parade: { n: 12, x0: 110, x1: 346, y: 160, from: "left",
      draw: (x, i, full) => { const c = ["#d75a4a", COL.butter, ORANGE, "#e7a0aa"][i % 4]; return `<g transform="translate(${x.toFixed(1)} ${158 + (i % 2) * 6})"><path d="M-6,0 L-10,-4 V4 Z" fill="${c}" ${S(1.2)}/><path d="${fishPath(full ? 15 : 12, full ? 10 : 8)}" fill="${c}" ${S(1.3)}/>${eye(3.4, -1, 1.2)}</g>`; } },
    finale(k) {
      k.S.whistle(0);
      k.svg.querySelectorAll('.it[data-id="fish"], .it[data-id="turtle"], .it[data-id="puffer"], .it[data-id="school"], .it[data-id="chest"]').forEach((g, i) => k.A(g, [{ transform: "translateY(0)" }, { transform: "translateY(-7px)" }, { transform: "translateY(0)" }, { transform: "translateY(-4px)" }, { transform: "translateY(0)" }], { duration: 600, delay: i * 150 }));
      const j = k.svg.querySelector('.it[data-id="jelly"]');
      if (j) k.A(j, [{ transform: "translateY(0)" }, { transform: "translateY(-10px)" }, { transform: "translateY(0)" }, { transform: "translateY(-10px)" }, { transform: "translateY(0)" }], { duration: 1400, easing: "ease-in-out" });
    },
    bits: [`<circle r="5.4" fill="#dff1f4" stroke="${INK}" stroke-width="1.5"/>`, `<path d="M-7,1 C-7,-9 7,-9 7,1 Z" fill="#e7a0aa" stroke="${INK}" stroke-width="1.5"/>`, sparkle(0, 0, 7, COL.butter, 1.5)],
  };

  // Hard only: a few more small things to scan (2026-12-25)
  const extra = (R) => [
    { id: "fish2", part: "afish", x: 200, y: 138, region: "tankM", v: { c: R.pick(P.afish.cols) }, flip: R.next() < 0.5 },
    { id: "clam2", part: "aclam", x: 300, y: 254, region: "floor", v: { c: R.pick(P.aclam.cols) } },
    { id: "sconce2", part: "asconce", x: 276, y: 8, region: "top", v: { c: R.pick(P.asconce.cols) } },
  ];

  T.addScene({ id: "aquarium", extra, name: "the museum aquarium", short: "Aquarium", the: "the aquarium", word: "aquarium", layout, draw, win,
    fixed: [ROS.rosieBox], rosie: ROS.rosie, rosieBox: ROS.rosieBox,
    regions: { top: "up over the tank", wall: "on the wall by the tank", tankL: "in the tank, on the left", tankM: "in the middle of the tank", tankR: "in the tank, on the right", sand: "on the sand", sand2: "on the sand, on the right", floor: "on the floor by the rail" },
    host: HOST });
})();
