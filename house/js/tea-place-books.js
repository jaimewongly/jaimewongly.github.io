// Spot of Tea: the book nook (the town's words-and-numbers games). A snug reading room: a tall bookcase and its
// ladder, an arched window over the writing desk, the wingback reading chair and its lamp, a garland of letters.
(function () {
  "use strict";
  const T = window.TEA_SCENE, P = T.P, COL = T.COL, K = T.PAL, { S, tube, shadow, icon, sparkle, leaf, cloud } = T.art;
  const INK = K.INK, CREAM = K.CREAM, GOLD = K.GOLD, GOLD2 = K.GOLD2;
  const WALL = "#e9dcc0", WALL2 = "#dccaa5", PANEL = "#c58d5c", FLOOR = "#c99a68", FLOOR2 = "#b3845a", GLASSC = "#d9ecf2";
  const BOOKC = { coral: COL.coral, sky: COL.sky, sage: COL.sage, butter: COL.butter, cream: COL.cream, terra: COL.terra };
  // a row of book spines standing on a shelf at y = 0; each [x, w, h, colour, mark]
  const spines = (list) => list.map(([x, w, h, c, m]) => `<rect x="${x}" y="${-h}" width="${w}" height="${h}" rx="1.4" fill="${BOOKC[c] || c}" ${S(1.6)}/>` +
    `<path d="M${x + 1.4},${-h + 3.6} H${x + w - 1.4} M${x + 1.4},-3.6 H${x + w - 1.4}" stroke="${c === "butter" || c === "cream" ? K.WOOD : GOLD}" stroke-width="1.2"/>` +
    (m ? `<circle cx="${x + w / 2}" cy="${-h / 2}" r="${Math.min(2.2, w / 2 - 1)}" fill="${c === "butter" ? COL.coral : GOLD}"/>` : "")).join("");

  // ---------- the parts (all prefixed b, for book nook) ----------
  // a shelf's worth of books (three matched rows: only one changes); v.c is the big book's colour
  P.bshelf = { name: "row of books", box: [-34, -30, 34, 0], cols: ["coral", "butter", "sky", "cream"], noun: "big book",
    details: [{ key: "gap", vals: [false, true], kind: "count", say: "Every book is back on the shelf." },
      { key: "lean", vals: [false, true], kind: "detail", say: "The books stand up straight again." },
      { key: "flip", vals: [false, true], kind: "swap", say: "The books are back in their own order." }],
    draw(v) {
      const a = [[-32, 9, 27, v.c, true], [-22.6, 7, 24, "sage", false], [-15.2, 8, 28, "terra", true]];
      const mid = v.gap ? [] : [[-6.8, 7, 23, "cream", false]];
      const b = [[1, 9, 26, "sky", true], [10.6, 6.4, 22, "butter", false]];
      const end = v.lean ? `<g transform="rotate(18 32 0)">${spines([[19, 7.6, 25, "coral", false]])}</g>` : spines([[18, 7.6, 25, "coral", false]]);
      const row = (v.flip ? [...b.map(([x, ...r]) => [x - 33, ...r]), ...mid, ...a.map(([x, ...r]) => [x + 33.4, ...r])] : [...a, ...mid, ...b]);
      return spines(row) + end;
    } };
  // a pair of brass beetle bookends (a beetle each, facing in)
  P.bbeetle = { name: "beetle bookend", box: [-13, -30, 13, 0], lop: true, cols: ["butter", "sage", "coral"], colName: { butter: "brass", sage: "green", coral: "red" }, noun: "beetle bookend",
    draw(v) {
      const c = v.c === "butter" ? GOLD : COL[v.c];
      return `<rect x="-12" y="-4" width="24" height="4" rx="1.6" fill="${K.WOOD_D}" ${S(1.6)}/><path d="M-10,-4 V-12 H8" fill="none" ${S(1.6)}/>` +
        `<path d="M-6,-14 C-12,-14 -12,-26 -2,-28 C8,-28 11,-20 9,-14 Z" fill="${c}" ${S(1.8)}/><path d="M-1,-28 L1,-14" ${S(1.2)}/>` +
        `<circle cx="10" cy="-17" r="4.2" fill="${INK}"/><path d="M12,-20 q3,-4 5,-3 M12,-16 q4,-1 5,1" fill="none" ${S(1.2)}/><circle cx="11.4" cy="-18" r=".9" fill="${CREAM}"/>` +
        `<circle cx="-5" cy="-22" r="1.6" fill="${CREAM}" opacity=".8"/><circle cx="4" cy="-19" r="1.4" fill="${CREAM}" opacity=".8"/>`;
    } };
  // a little potted fern on the windowsill
  P.bfern = { name: "potted fern", box: [-15, -32, 15, 0], cols: ["terra", "butter", "cream"], gone: true, noun: "fern pot",
    details: [{ key: "nf", vals: [false, true], kind: "detail", say: "The fern has its tall frond back." }],
    draw(v) {
      const fr = (rot, len) => `<g transform="rotate(${rot})"><path d="M0,0 V${-len}" ${S(1.4)}/>${[0.3, 0.55, 0.8].map((t) => leaf(-3.4, -len * t, 0.5, 200, K.GRN) + leaf(3.4, -len * t, 0.5, -20, K.GRN3)).join("")}</g>`;
      return `<g transform="translate(0 -12)">${fr(-50, 15)}${fr(50, 15)}${v.nf ? "" : fr(0, 19)}</g>` +
        `<path d="M-9,-13 L-7,0 H7 L9,-13 Z" fill="${COL[v.c]}" ${S(1.8)}/><rect x="-10.6" y="-15.6" width="21.2" height="4.6" rx="1.8" fill="${COL[v.c]}" ${S(1.6)}/>`;
    } };
  // the green banker's lamp on the desk
  P.blamp = { name: "desk lamp", box: [-16, -34, 16, 0], cols: ["sage", "coral", "butter"], noun: "lamp shade", lop: true,
    draw(v) {
      return `<rect x="-10" y="-4" width="20" height="4" rx="1.8" fill="${GOLD}" ${S(1.6)}/>` + tube("M0,-4 V-20", GOLD, 2, 5) +
        `<path d="M-15,-20 C-15,-30 15,-30 15,-20 Z" fill="${COL[v.c]}" ${S(2)}/><rect x="-15.6" y="-21.4" width="31.2" height="3.4" rx="1.6" fill="${GOLD}" ${S(1.4)}/>` +
        `<path d="M8,-18 V-9" ${S(1.3)}/><circle cx="8" cy="-8" r="1.6" fill="${GOLD}" ${S(1)}/>` + `<circle cx="0" cy="-28.6" r="2" fill="${GOLD}" ${S(1.1)}/>`;
    } };
  // an inkpot with a quill
  P.bquill = { name: "inkpot and quill", box: [-12, -34, 12, 0], cols: ["sky", "coral", "sage"], noun: "inkpot", lop: true, gone: true,
    draw(v) {
      return `<path d="M3,-10 C6,-20 10,-28 14,-33 C10,-31 4,-26 1,-16 Z" fill="${CREAM}" ${S(1.5)}/><path d="M3,-11 L12,-31" stroke="${INK}" stroke-width="1" opacity=".5"/>` +
        `<path d="M-9,-2 C-11,-8 -8,-13 -5,-13 H5 C8,-13 11,-8 9,-2 C8,-.6 7,0 5.6,0 H-5.6 C-7,0 -8,-.6 -9,-2 Z" fill="${COL[v.c]}" ${S(1.8)}/>` +
        `<rect x="-5" y="-16.6" width="10" height="4.4" rx="1.6" fill="${COL[v.c]}" ${S(1.5)}/><path d="M-5.6,-7 H5.6" stroke="${GOLD}" stroke-width="1.3"/>`;
    } };
  // a typewriter with a page in it
  P.btype = { name: "typewriter", box: [-20, -28, 20, 0], cols: ["sky", "sage", "coral", "cream"], noun: "typewriter",
    details: [{ key: "np", vals: [false, true], kind: "detail", say: "The typewriter has its page back in." }],
    draw(v) {
      let keys = ""; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) keys += `<circle cx="${-11 + i * 5.5 + r * 2.4}" cy="${-8 + r * 4}" r="1.6" fill="${CREAM}" ${S(0.9)}/>`;
      return (v.np ? "" : `<rect x="-9" y="-28" width="18" height="12" fill="${CREAM}" ${S(1.4)}/><path d="M-6,-24 h11 M-6,-21 h8" stroke="${INK}" stroke-width="1" opacity=".5"/>`) +
        `<rect x="-17" y="-20" width="34" height="6" rx="3" fill="${INK}"/><path d="M-18,0 L-15,-15 H15 L18,0 Z" fill="${COL[v.c]}" ${S(2)}/>` + keys +
        `<rect x="-19" y="-21" width="38" height="5" rx="2.4" fill="${COL[v.c]}" ${S(1.6)}/><circle cx="-19" cy="-18.6" r="2.4" fill="${GOLD}" ${S(1.2)}/><circle cx="19" cy="-18.6" r="2.4" fill="${GOLD}" ${S(1.2)}/>`;
    } };
  // a teacup on the arm of the chair
  P.bcup = { name: "teacup", box: [-14, -21, 16, 1], lop: true, gone: true,
    draw(v) {
      return `<ellipse cx="0" cy="-1.6" rx="12" ry="2.6" fill="${K.CHINA}" ${S(1.6)}/>` + tube("M8,-14 C13.6,-14.4 13.6,-7 7.6,-7.4", GOLD, 1.7, 5) +
        `<path d="M-9,-16 h18 v5 c0,4.6 -3.6,6.6 -9,6.6 s-9,-2 -9,-6.6 Z" fill="${K.CHINA}" ${S(1.8)}/><path d="M-8,-13.6 h16" stroke="${GOLD}" stroke-width="1.4" stroke-linecap="round"/>` + T.art.rose(0, -9, 2.8, COL.coral) +
        `<path d="M-3,-19 c-2,-3 2,-4 0,-8" fill="none" stroke="#d9b8a6" stroke-width="1.8" stroke-linecap="round"/>`;
    } };
  // the tall floor lamp with a scalloped shade and a little fringe of beads
  P.bfloor = { name: "floor lamp", box: [-19, -112, 19, 2], cols: ["coral", "butter", "sky", "cream"], noun: "floor lamp's shade", slide: true,
    details: [{ key: "nb", vals: [false, true], kind: "detail", say: "The lamp shade has its gold beads back." }],
    draw(v) {
      let sc = "M-17,-86"; for (let i = 0; i < 5; i++) sc += " q3.4,4.6 6.8,0";
      return shadow(30) + `<path d="M-12,0 C-12,-5 -4,-6 -3,-9 H3 C4,-6 12,-5 12,0 Z" fill="${GOLD}" ${S(1.8)}/>` + tube("M0,-9 V-88", GOLD, 2.4, 5.8) +
        `<path d="M-11,-110 H11 L17,-86 H-17 Z" fill="${COL[v.c]}" ${S(2)}/><path d="${sc} H17" fill="${COL[v.c]}" ${S(1.6)}/>` +
        (v.nb ? "" : [-13.6, -6.8, 0, 6.8, 13.6].map((x) => `<circle cx="${x}" cy="-79" r="1.8" fill="${GOLD}" ${S(0.9)}/>`).join("")) + `<path d="M-8,-104 H8" stroke="${v.c === "butter" ? COL.coral : GOLD}" stroke-width="1.6" stroke-linecap="round"/>`;
    } };
  // a little framed picture: a word in the house letters
  P.bframe = { name: "little picture", box: [-17, 0, 17, 40], turn: 8, gone: true,
    details: [{ key: "m", vals: ["heart", "flower", "star"], kind: "swap", say: "The little picture shows its own picture again." }],
    draw(v) {
      return `<path d="M0,1.6 L-11,10 M0,1.6 L11,10" fill="none" ${S(1.3)}/><rect x="-16" y="9" width="32" height="30" rx="3" fill="${K.WOOD2}" ${S(2)}/><rect x="-12.4" y="12.6" width="24.8" height="22.8" rx="1.5" fill="${CREAM}" ${S(1.3)}/>` +
        icon(v.m || "heart", 0, 24, 16) + `<circle cx="0" cy="1.6" r="1.7" fill="${GOLD2}" ${S(1)}/>`;
    } };
  // a hanging pot of trailing ivy on three cords
  P.bivy = { name: "hanging plant", box: [-18, 0, 18, 56], cols: ["terra", "cream", "sky"], turn: 8, noun: "hanging pot",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All the ivy trails are back on the hanging plant." }],
    draw(v) {
      const trail = (x, len, f) => `<path d="M${x},38 C${x + 3},${38 + len * 0.4} ${x - 3},${38 + len * 0.7} ${x},${38 + len}" fill="none" ${S(1.4)}/>` + T.art.ivyLeaf(x + 2, 38 + len * 0.45, 0.8, 30, K.GRN) + T.art.ivyLeaf(x - 2, 38 + len * 0.85, 0.8, -30, f);
      return `<path d="M0,0 L-11,26 M0,0 L11,26 M0,0 V26" ${S(1.2)}/><circle cx="0" cy="1.6" r="1.8" fill="${GOLD}" ${S(1)}/>` +
        trail(-9, 16, K.GRN2) + (v.n === 2 ? "" : trail(0, 18, K.GRN3)) + trail(9, 14, K.GRN2) +
        leaf(-8, 25, 0.8, -40, K.GRN) + leaf(8, 25, 0.8, 130, K.GRN3) +
        `<path d="M-13,27 C-13,37 -8,40 0,40 C8,40 13,37 13,27 Z" fill="${COL[v.c]}" ${S(1.9)}/><path d="M-13,27 H13" ${S(2)}/>`;
    } };
  // a garland of letter pennants (three letters on a string)
  const WORDS = { tea: ["T", "E", "A"], abc: ["A", "B", "C"], cup: ["C", "U", "P"] };
  P.bflags = { name: "letter garland", box: [-30, 0, 30, 28], noun: "letter garland",
    details: [{ key: "w", vals: ["tea", "cup"], kind: "swap", say: "The letters spell their own word again." },
      { key: "fc", vals: ["coral", "cream"], kind: "colour", say: (f) => `The middle pennant is ${f === "coral" ? "red" : "cream"} again.` }],
    draw(v) {
      const L = WORDS[v.w] || WORDS.tea, cols = [COL.sky, COL[v.fc || "coral"], COL.sage];
      return `<path d="M-30,2 Q0,10 30,2" fill="none" ${S(1.4)}/>` + [-20, 0, 20].map((x, i) => {
        const y = 4 + (x === 0 ? 2 : 0.6);
        return `<path d="M${x - 9},${y} H${x + 9} L${x},${y + 22} Z" fill="${cols[i]}" ${S(1.7)}/><text x="${x}" y="${y + 11.4}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="10" fill="${i === 1 && v.fc === "cream" ? COL.coral : CREAM}">${L[i]}</text>`;
      }).join("");
    } };
  // a stack of books on the floor, with a bookmark ribbon
  P.bstack = { name: "stack of books", box: [-18, -30, 18, 2], cols: ["coral", "butter", "sky"], noun: "top book", gone: true, slide: true,
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three books are back on the pile." }],
    draw(v) {
      const bk = (y, w, h, c, dx = 0) => `<rect x="${-w / 2 + dx}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}" ${S(1.8)}/><path d="M${-w / 2 + dx + 3},${y - h + 2} V${y - 2}" stroke="${GOLD}" stroke-width="1.3"/><path d="M${w / 2 + dx - 2},${y - h + 1.6} H${w / 2 + dx - 8}" stroke="${CREAM}" stroke-width="1.2"/>`;
      return shadow(34) + bk(0, 34, 9, COL.sage) + bk(-9, 30, 8, COL.terra, 2) + (v.n === 2 ? "" : bk(-17, 26, 8, COL[v.c], -2)) +
        `<path d="M6,${v.n === 2 ? -17 : -25} v12 l2,-2 l2,2 v-12" fill="${COL.coral}" ${S(1.1)}/>`;
    } };
  // a basket of wool and knitting needles (Yarn Paws' yarn)
  P.byarn = { name: "basket of wool", box: [-18, -32, 18, 2], cols: ["coral", "sky", "butter", "sage"], noun: "big ball of wool", slide: true,
    details: [{ key: "nn", vals: [false, true], kind: "detail", say: "The knitting needles are back in the basket." }],
    draw(v) {
      const ball = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${S(1.6)}/><path d="M${x - r * 0.7},${y - r * 0.3} C${x - r * 0.2},${y + r * 0.4} ${x + r * 0.4},${y + r * 0.4} ${x + r * 0.8},${y - r * 0.1} M${x - r * 0.4},${y - r * 0.8} C${x},${y - r * 0.1} ${x + r * 0.5},${y} ${x + r * 0.7},${y + r * 0.5}" fill="none" stroke="${INK}" stroke-width="1" opacity=".55"/>`;
      return shadow(32) + (v.nn ? "" : `<path d="M-2,-14 L-10,-31 M2,-14 L8,-32" ${S(3.6)}/><path d="M-2,-14 L-10,-31 M2,-14 L8,-32" stroke="${K.WOOD2}" stroke-width="1.6" stroke-linecap="round"/><circle cx="-10" cy="-31" r="1.8" fill="${COL.coral}" ${S(1)}/><circle cx="8" cy="-32" r="1.8" fill="${COL.coral}" ${S(1)}/>`) +
        ball(-6, -17, 7, COL[v.c]) + ball(6, -15, 6, COL.cream) +
        `<path d="M-16,-13 L-13,-1.4 C-12.6,.2 -11.6,1 -10.4,1 H10.4 C11.6,1 12.6,.2 13,-1.4 L16,-13 Z" fill="${K.WOOD2}" ${S(2)}/>` +
        `<path d="M-10.6,-7.6 q2,2 4,0 M1,-7.6 q2,2 4,0 M-4.6,-3.4 q2,2 4,0 M6.6,-3.4 q2,2 4,0" fill="none" stroke="${K.WOOD}" stroke-width="1.3" stroke-linecap="round"/><rect x="-17" y="-15" width="34" height="4.6" rx="2.2" fill="${K.WOOD}" ${S(1.7)}/>`;
    } };
  // a round footstool with a buttoned top
  P.bfoot = { name: "footstool", box: [-19, -24, 19, 2], cols: ["coral", "sky", "sage", "butter"], noun: "footstool", slide: true,
    draw(v) {
      return shadow(34) + `<path d="M-13,-6 L-15,0 M13,-6 L15,0" ${S(4)}/><path d="M-13,-6 L-15,0 M13,-6 L15,0" stroke="${K.WOOD}" stroke-width="1.6" stroke-linecap="round"/>` +
        `<rect x="-18" y="-12" width="36" height="7" rx="3" fill="${K.WOOD2}" ${S(1.8)}/><path d="M-17,-12 C-17,-25 17,-25 17,-12 Z" fill="${COL[v.c]}" ${S(2)}/>` +
        `<circle cx="0" cy="-17.6" r="2.4" fill="${GOLD}" ${S(1.2)}/>` + `<path d="M-10,-14 q2,-3 4,-3 M10,-14 q-2,-3 -4,-3" fill="none" stroke="${CREAM}" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>`;
    } };
  // the knitted blanket over the chair's arm, with a print that may change
  P.bblanket = { name: "blanket", box: [-15, 0, 15, 34], cols: ["sky", "coral", "sage", "butter"], noun: "blanket",
    details: [{ key: "p", vals: ["dots", "flowers", "plain"], kind: "pattern", say: T.printSay("blanket") }],
    draw(v) {
      const c = COL[v.c], dot = v.c === "butter" ? COL.coral : COL.cream, d = "M-13,0 H13 V28 q-3.25,4 -6.5,0 q-3.25,4 -6.5,0 q-3.25,4 -6.5,0 q-3.25,4 -6.5,0 Z";
      const pr = v.p === "dots" ? T.art.dots([[-7, 7], [0, 7], [7, 7], [-3.5, 14], [3.5, 14], [-7, 21], [0, 21], [7, 21]], dot, 1.7) : v.p === "flowers" ? T.art.posies([[-6, 9], [6, 9], [0, 18], [-6, 25], [6, 25]], dot, v.c === "butter" ? CREAM : COL.butter) : "";
      return `<path d="${d}" fill="${c}"/>${pr}<path d="${d}" fill="none" ${S(1.9)}/><rect x="-14.6" y="-2" width="29.2" height="5" rx="2.2" fill="${c}" ${S(1.6)}/>`;
    } };

  // ---------- the room ----------
  // the host: Leelee the panda (Dim Sums lives at the book nook). Lines as Rosie's (see hosts.js), none longer than hers
  const H = window.TEA_HOST;
  const HOST = {
    who: "leelee", top: 33.8,
    hello: "Hello! The book nook needs a tidy. Will you help me?",
    lines: {
      open: ["Someone's muddled the book nook! Tap anything that changed.", "The book nook's in a muddle! Tap what changed."],
      back: (n) => [`Welcome back! ${H.num(n)} more to find.`],
      more: (n) => (n === 1 ? "Just one more to find." : `${H.num(n)} more to find.`),
      oops: [["Hmm, that one looks the same to me. Look again!", "Hmm, that one looks the same."], ["Not that one. Take your time."], ["That one's just as it was."]],
      hint: (w) => [`Psst! Something's different ${w}. See the little puff?`, `Psst! Look ${w}.`],
      nudge: (w) => [`No rush at all. Maybe peek ${w}.`, `No rush. Peek ${w}.`],
      win: ["All tidy! Thank you. Tea and a good book now!", "All tidy! Book and tea!"],
      tidy: ["All tidy!"] } };

  const ROS = T.rosieAt(136, 246, HOST.top);
  const CHAIR_BOX = [306, 150, 328, 186];
  function room() {
    let s = `<rect width="366" height="200" fill="${WALL}"/>`;
    // the wall's lower half: warm wood panelling with raised panels
    s += `<rect x="-4" y="150" width="374" height="50" fill="${PANEL}" ${S(2)}/>`;
    [86, 150, 214, 278, 330].forEach((x) => s += `<rect x="${x}" y="158" width="44" height="32" rx="3" fill="#d39c69" ${S(1.6)}/>`);
    s += `<rect x="-4" y="146" width="374" height="7" rx="3" fill="${K.WOOD2}" ${S(2)}/>`;
    [[110, 20], [240, 16], [300, 120], [96, 120], [232, 112]].forEach(([x, y]) => s += `<path d="M${x},${y - 3.5} l3.5,3.5 l-3.5,3.5 l-3.5,-3.5 Z" fill="${WALL2}"/>`);
    // the ceiling beam
    return s + `<rect x="-4" y="-4" width="374" height="9" rx="2" fill="${K.WOOD_D}" ${S(2)}/>`;
  }
  // the arched window over the desk: blue sky, a cloud and a branch of the tree outside
  function windowArt() {
    const c = T.nid("bw");
    return `<g transform="translate(44 0)"><path d="M150,140 V64 C150,40 166,28 188,28 C210,28 226,40 226,64 V140 Z" fill="${K.WOOD2}" ${S(2.2)}/>` +
      `<clipPath id="${c}"><path d="M157,134 V66 C157,46 170,36 188,36 C206,36 219,46 219,66 V134 Z"/></clipPath><g clip-path="url(#${c})"><rect x="150" y="30" width="80" height="110" fill="${GLASSC}"/>` + cloud(172, 64, 0.7, 1.4) +
      `<path d="M150,126 C170,112 198,114 226,124 V140 H150 Z" fill="${K.GRN}"/><path d="M226,52 C214,58 206,60 198,58" fill="none" ${S(2)}/>` + leaf(204, 56, 0.9, 20, K.GRN2) + leaf(214, 52, 0.9, 100, K.GRN3) + `</g>` +
      `<path d="M157,134 V66 C157,46 170,36 188,36 C206,36 219,46 219,66 V134 Z" fill="none" ${S(2)}/><path d="M188,36 V134 M157,86 H219" ${S(2.2)}/>` +
      `<rect x="144" y="134" width="88" height="8" rx="3" fill="${K.WOOD2}" ${S(2.2)}/></g>`;
  }
  // the tall bookcase on the left, and its rolling ladder
  function bookcase() {
    const sh = (y) => `<rect x="2" y="${y}" width="80" height="6" rx="2.4" fill="${K.WOOD2}" ${S(2)}/>`;
    return `<rect x="2" y="14" width="80" height="188" rx="3" fill="${K.WOOD}" ${S(2.2)}/><rect x="8" y="20" width="68" height="176" rx="2" fill="#8f5a36"/>` + sh(60) + sh(104) + sh(148) +
      `<rect x="-2" y="10" width="88" height="8" rx="3" fill="${K.WOOD2}" ${S(2)}/>` +
      // the ladder, hooked on the top rail and leaning out to the floor
      `<path d="M74,16 L100,248 M88,16 L114,248" ${S(5.4)}/><path d="M74,16 L100,248 M88,16 L114,248" stroke="${K.WOOD2}" stroke-width="2.2" stroke-linecap="round"/>` +
      [50, 92, 134, 176, 218].map((y) => { const t = (y - 16) / 232; return `<path d="M${74 + t * 26},${y} H${88 + t * 26}" ${S(3.6)}/>`; }).join("");
  }
  // the writing desk under the window (its lamp, inkpot and typewriter are items)
  function desk() {
    return `<g transform="translate(44 0)"><rect x="150" y="190" width="10" height="56" fill="${K.WOOD}" ${S(2)}/><rect x="216" y="190" width="10" height="56" fill="${K.WOOD}" ${S(2)}/>` +
      `<rect x="156" y="186" width="64" height="18" rx="2" fill="${K.WOOD2}" ${S(2)}/><circle cx="188" cy="195" r="2.2" fill="${GOLD}" ${S(1.1)}/>` +
      `<rect x="144" y="180" width="88" height="8" rx="3" fill="${K.WOOD2}" ${S(2.2)}/></g>`;
  }
  // the wingback reading chair (it never changes; its blanket and teacup are items)
  function chair() {
    return `<g transform="translate(30 0)"><path d="M252,250 V236 M322,250 V236" ${S(5)}/>` +
      `<path d="M256,232 V170 C256,150 270,144 287,144 C304,144 318,150 318,170 V232 Z" fill="${COL.coral}" ${S(2.2)}/>` +
      `<path d="M266,226 V176 C266,162 276,156 287,156 C298,156 308,162 308,176 V226" fill="none" stroke="#8f3540" stroke-width="1.6"/>` +
      `<rect x="260" y="206" width="54" height="16" rx="6" fill="${COL.coral}" ${S(2)}/>` +
      `<path d="M244,240 V200 C244,192 250,188 256,188 C262,188 266,192 266,200 V240 Z M330,240 V200 C330,192 324,188 318,188 C312,188 308,192 308,200 V240 Z" fill="${COL.coral}" ${S(2.2)}/>` +
      `<rect x="250" y="234" width="74" height="10" rx="4" fill="#8f3540" ${S(2)}/>` + [270, 287, 304].map((x) => `<circle cx="${x}" cy="166" r="1.6" fill="${GOLD}"/>`).join("") + `</g>`;
  }
  function floor() {
    let s = `<rect x="0" y="198" width="366" height="62" fill="${FLOOR}"/><path d="M0,198 H366" ${S(2)}/>`;
    [218, 240].forEach((y) => s += `<path d="M0,${y} H366" stroke="${FLOOR2}" stroke-width="1.6"/>`);
    [[60, 198, 20], [190, 198, 20], [320, 198, 20], [130, 218, 22], [260, 218, 22], [40, 240, 20], [210, 240, 20], [340, 240, 20]].forEach(([x, y, h]) => s += `<path d="M${x},${y} v${h}" stroke="${FLOOR2}" stroke-width="1.6"/>`);
    // a round rag rug in rings (soft bands of colour, not stripes)
    return s + `<ellipse cx="136" cy="248" rx="58" ry="11" fill="${COL.sky}" ${S(2.2)}/><ellipse cx="136" cy="248" rx="44" ry="7.8" fill="${COL.cream}"/><ellipse cx="136" cy="248" rx="29" ry="5" fill="${COL.coral}"/>`;
  }

  function layout(R) {
    const items = [], add = (o) => items.push(Object.assign({ v: {} }, o));
    const pick = (part) => R.pick(P[part].cols);
    const sc = R.shuffle(P.bshelf.cols);
    [60, 104, 148].forEach((y, i) => add({ id: "shelf" + i, part: "bshelf", x: 42, y, region: "case", group: "shelves", v: { c: sc[i], flip: R.next() < 0.3 } }));
    add({ id: "beetles", part: "bbeetle", x: 64, y: 192, region: "case", v: { c: pick("bbeetle") }, flip: R.next() < 0.5 });
    add({ id: "fern", part: "bfern", x: 252, y: 134, region: "window", v: { c: pick("bfern") } });
    add({ id: "flags", part: "bflags", x: 188, y: 6, region: "top", v: { w: R.pick(["tea", "cup"]), fc: R.pick(["coral", "cream"]) } });
    add({ id: "ivy", part: "bivy", x: 290, y: 5, region: "top", v: { c: pick("bivy") } });
    add({ id: "frame", part: "bframe", x: 132, y: 34, region: "wall", v: { m: R.pick(["heart", "flower", "star"]) } });
    add({ id: "frame2", part: "bframe", x: 330, y: 44, region: "right", v: { m: R.pick(["heart", "flower", "star"]) } });
    add({ id: "dlamp", part: "blamp", x: 210, y: 180, region: "desk", v: { c: pick("blamp") } });
    add({ id: "type", part: "btype", x: 249, y: 180, region: "desk", v: { c: pick("btype") } });
    add({ id: "quill", part: "bquill", x: 212, y: 134, region: "window", v: { c: pick("bquill") }, flip: R.next() < 0.5 });
    add({ id: "blanket", part: "bblanket", x: 349, y: 188, region: "chair", v: { c: pick("bblanket"), p: R.pick(["dots", "flowers", "plain"]) } });
    add({ id: "cup", part: "bcup", x: 287, y: 188, region: "chair", flip: R.next() < 0.5 });
    add({ id: "stack", part: "bstack", x: 24, y: 252, region: "floor", v: { c: pick("bstack") } });
    add({ id: "yarn", part: "byarn", x: 232, y: 254, region: "floor", v: { c: pick("byarn") } });
    add({ id: "foot", part: "bfoot", x: 64, y: 256, region: "floor2", v: { c: pick("bfoot") } });
    return { items };
  }

  function draw(puz, which, o = {}) {
    return T.scenePic(puz, which, o, ({ all, rosie }) =>
      room() + windowArt() + all("window", "wall", "top") + bookcase() + all("case") + `<g class="mark-floor"></g>` + floor() + desk() + all("desk") + chair() + all("chair") +
      rosie + all("right", "floor", "floor2"));
  }

  // the win: the desk lamp clicks on and the typewriter rings (step 4), twelve books slide onto the panelling rail
  // (step 5), the letter garland and the hanging plant swing while the wool and the footstool hop (step 6)
  const win = {
    swing: /^(flags|ivy|frame)/,
    chime(k) {
      k.S.clock(0);
      const t = k.svg.querySelector('.it[data-id="type"]');
      if (t) k.A(t, [{ transform: "translateX(0)" }, { transform: "translateX(-3px)" }, { transform: "translateX(3px)" }, { transform: "translateX(-2px)" }, { transform: "translateX(0)" }], { duration: 600 });
      const l = k.svg.querySelector('.it[data-id="dlamp"]');
      if (l) { const b = l.getBBox(); const g = k.tmp(k.fx, sparkle(b.x + b.width / 2, b.y + b.height - 4, 6)); k.box(g).style.transformOrigin = "50% 50%"; k.A(g, [{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1)", opacity: 1, offset: 0.4 }, { transform: "scale(.7)", opacity: 0 }], { duration: 700 }); }
    },
    parade: { n: 12, x0: 90, x1: 272, y: 146, from: "right",
      draw: (x, i, full) => { const c = ["coral", "sky", "butter", "sage", "cream", "terra"][i % 6], h = full ? 17 + (i % 3) * 2 : 12; return `<g transform="translate(${(x - 4.6).toFixed(1)} 146)">${spines([[0, 9.2, h, c, full && i % 2 === 0]])}</g>`; } },
    finale(k) {
      k.S.whistle(0);
      k.svg.querySelectorAll('.it[data-id="flags"], .it[data-id="ivy"]').forEach((g, i) => { k.box(g).style.transformOrigin = "50% 0%"; k.A(g, [{ transform: "rotate(0deg)" }, { transform: "rotate(-8deg)" }, { transform: "rotate(6deg)" }, { transform: "rotate(0deg)" }], { duration: 900, delay: i * 140 }); });
      k.svg.querySelectorAll('.it[data-id="yarn"], .it[data-id="foot"], .it[data-id="stack"], .it[data-id="cup"]').forEach((g, i) => k.A(g, [{ transform: "translateY(0)" }, { transform: "translateY(-7px)" }, { transform: "translateY(0)" }, { transform: "translateY(-4px)" }, { transform: "translateY(0)" }], { duration: 560, delay: i * 180 }));
    },
    bits: [`<text x="0" y="5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="15" fill="${COL.coral}" stroke="${INK}" stroke-width="1" paint-order="stroke">A</text>`, sparkle(0, 0, 7, COL.butter, 1.5), `<text x="0" y="5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="15" fill="${COL.sky}" stroke="${INK}" stroke-width="1" paint-order="stroke">B</text>`],
  };

  // Hard only: a few more small things to scan (2026-12-25)
  const extra = (R) => [
    { id: "hour", part: "ohour", x: 26, y: 192, region: "case", v: { c: R.pick(P.ohour.cols) } },
    { id: "frame3", part: "bframe", x: 172, y: 84, region: "wall", v: { m: R.pick(["heart", "flower", "star"]) } },
    { id: "trail", part: "trail", x: 245, y: 4, region: "top", flip: R.next() < 0.5 },
    { id: "sconce", part: "asconce", x: 294, y: 92, region: "right", v: { c: R.pick(P.asconce.cols) } },
  ];

  T.addScene({ id: "books", extra, name: "the book nook", short: "Book nook", the: "the book nook", word: "book nook", layout, draw, win,
    fixed: [ROS.rosieBox, CHAIR_BOX], rosie: ROS.rosie, rosieBox: ROS.rosieBox,
    regions: { case: "on the bookcase", window: "on the windowsill", top: "up by the ceiling", wall: "on the wall by the window", right: "on the wall over the chair", desk: "on the writing desk", chair: "at the reading chair", floor: "down on the floor", floor2: "down on the floor, by the bookcase" },
    host: HOST });
})();
