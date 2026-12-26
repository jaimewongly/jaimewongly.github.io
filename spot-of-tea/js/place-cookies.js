// Spot of Tea: the cookie shop (Cookie Box). The little bakery after closing: the glass display case of cookie trays,
// cookie jars on the shelf, the cutters and rolling pins on the wall, the oven with a batch inside and the cooling rack on
// top, the cash bell, and Cookie Box's own boxes tied with bows. The cookies are Cookie Box's real ones (js/cookies.js).
// Skunky minds the shop.
(function () {
  "use strict";
  const T = window.TEA_SCENE, P = T.P, COL = T.COL, K = T.PAL, { S, tube, shadow, icon, sparkle, cloud, leaf } = T.art;
  const INK = K.INK, CREAM = K.CREAM, GOLD = K.GOLD, GOLD2 = K.GOLD2;
  const WALL = "#f6dcd2", WALL2 = "#ecc6ba", PINK = "#e9a3ab", PINK2 = "#d98791", FLOOR = "#d8a978", FLOOR2 = "#c4925f", GLASS = "#e3f0ee",
    NIGHT = "#5d5a86", NIGHT2 = "#4a4872", OVEN = "#f1e4c8", OVEN2 = "#dccaa4", STEEL = "#c9d0d4";
  const CK = () => (window.TEA_COOKIES || {}).art || {};
  // one of Cookie Box's cookies, about d across, centred on x, y (its outline drawn a little bolder, so it holds at this size)
  const ck = (key, x, y, d) => { const a = CK()[key]; if (!a) return ""; const k = d / 92; return `<g transform="translate(${x} ${y}) scale(${k.toFixed(3)})">${a.svg.replace(/stroke-width="3.4"/, 'stroke-width="7"')}</g>`; };
  const name = (key) => ((CK()[key] || {}).name || "cookie").toLowerCase();
  // the cookies the shop bakes; each pair a clearly different look (shape and colour), for the swaps
  const BAKE = ["chocChip", "pinkLace-heart", "twinkleStar", "mintFlower", "cocoaTeddy", "jamSwirl", "sprinkle-scallop", "pinwheel", "chocDip-heart", "pbCross", "macadamia", "pinkLace-flower"];
  const LOOK = { chocChip: "round", pbCross: "round", macadamia: "round", pinwheel: "round", jamSwirl: "scallop", "sprinkle-scallop": "scallop", "pinkLace-heart": "heart", "chocDip-heart": "heart", twinkleStar: "star", mintFlower: "flower", "pinkLace-flower": "flower", cocoaTeddy: "teddy" };
  const other = (key, salt) => { const c = BAKE.filter((k) => LOOK[k] !== LOOK[key]); return c[(salt * 7 + key.length) % c.length]; };

  // ---------- the parts (all prefixed ck, for cookie) ----------
  // a tray of cookies in the display case: a cream tray with a lace doily and a row of one kind of cookie
  P.cktray = { name: "tray of cookies", box: [-23, -20, 23, 1], noun: "cookies",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three cookies are back on the tray." }],
    draw(v) {
      const xs = v.n === 2 ? [-13, 13] : [-13, 0, 13], d = 15.6;
      return `<path d="M-22,-3 H22 L20,0 H-20 Z" fill="${CREAM}" ${S(1.6)}/><path d="M-18,-3.4 q2,-2.4 4,0 q2,-2.4 4,0 q2,-2.4 4,0 q2,-2.4 4,0 q2,-2.4 4,0 q2,-2.4 4,0 q2,-2.4 4,0 q2,-2.4 4,0 q2,-2.4 4,0" fill="${CREAM}" stroke="${INK}" stroke-width="1" opacity=".9"/>` +
        xs.map((x, i) => ck(v.d, x, -11 + (i % 2 ? -1 : 0), d)).join("");
    },
    more(it) { const o = other(it.v.d, it.x); return [{ kind: "swap", to: { v: { d: o } }, noun: "tray", say: `The ${name(it.v.d)} cookies are back on their tray!` }]; } };
  // a glass cookie jar on the shelf, with a coloured lid and a knob
  P.ckjar = { name: "cookie jar", box: [-15, -38, 15, 1], cols: ["coral", "butter", "sage", "sky"], colName: { sky: "navy" }, noun: "cookie jar's lid",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "The cookie jar is full again." }, { key: "kn", vals: [true, false], kind: "detail", say: "The cookie jar has its knob back." }],
    draw(v) {
      const c = COL[v.c], ins = (v.n === 2 ? [[-4, -8], [5, -9]] : [[-5, -8], [5, -9], [0, -19]]).map(([x, y]) => ck(v.d, x, y, 13)).join("");
      return `<path d="M-13,-28 C-15,-28 -15,-24 -13,-22 V-4 C-13,-1 -11,0 -8,0 H8 C11,0 13,-1 13,-4 V-22 C15,-24 15,-28 13,-28 Z" fill="${GLASS}" ${S(2)}/>` + ins +
        `<path d="M-9,-22 V-8" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>` +
        `<rect x="-14" y="-32" width="28" height="6" rx="2.6" fill="${c}" ${S(1.8)}/>` + (v.kn === false ? "" : `<circle cx="0" cy="-34.6" r="3.4" fill="${c}" ${S(1.6)}/>`) +
        `<path d="M-10,-29.4 H10" stroke="${v.c === "butter" ? CREAM : GOLD}" stroke-width="1.3" stroke-linecap="round"/>`;
    },
    more(it) { const o = other(it.v.d, it.x); return [{ kind: "swap", to: { v: { d: o } }, noun: "cookie jar", say: `The jar of ${name(it.v.d)} cookies is back!` }]; } };
  // a pendant lamp hanging from the ceiling
  P.cklamp = { name: "lamp", box: [-15, -1, 15, 30], cols: ["coral", "butter", "sage", "cream"], noun: "lamp shade",
    details: [{ key: "lit", vals: [true, false], kind: "detail", say: "The lamp is shining again." }],
    draw(v) {
      return `<path d="M0,0 V8" ${S(1.6)}/>` + (v.lit === false ? "" : `<ellipse cx="0" cy="24" rx="13" ry="5.4" fill="#f6e3a0" opacity=".85"/>`) +
        `<path d="M-14,21 C-14,11 -7,6 0,6 C7,6 14,11 14,21 Z" fill="${COL[v.c]}" ${S(2)}/><path d="M-14,21 H14" ${S(2)}/>` +
        `<circle cx="0" cy="22.6" r="3.6" fill="${v.lit === false ? CREAM : "#fbe7a6"}" ${S(1.4)}/><path d="M-8,15 C-7,12 -4,10 -1,9.4" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`;
    } };
  // the heart sign hanging in the window
  P.cksign = { name: "heart sign", box: [-15, 0, 15, 32], turn: 10, cols: ["coral", "cream", "butter"], colName: { coral: "pink" }, noun: "heart sign",
    kinds: ["heart", "star"], kindNoun: "sign", kindSay: "The sign in the window is its own shape again.",
    draw(v) {
      const c = v.c === "coral" ? PINK : COL[v.c];
      const sh = v.k === "star" ? `<path d="M0,10 L4,18 L13,19 L6.6,25 L8.4,33 L0,29 L-8.4,33 L-6.6,25 L-13,19 L-4,18 Z" transform="translate(0 -1.4) scale(.92)" fill="${c}" ${S(1.9)}/>`
        : `<path d="M0,31 C-17,21 -16,9 -8,9 C-4,9 -1.6,11 0,14 C1.6,11 4,9 8,9 C16,9 17,21 0,31 Z" fill="${c}" ${S(1.9)}/>`;
      return `<path d="M0,0 L-6,11 M0,0 L6,11" fill="none" ${S(1.2)}/><circle cx="0" cy="0.4" r="1.6" fill="${GOLD2}"/>` + sh + `<circle cx="0" cy="${v.k === "star" ? 22 : 19}" r="2.6" fill="${CREAM}" ${S(1)}/>`;
    } };
  // a pot of daisies on the windowsill
  P.ckpot = { name: "pot of daisies", box: [-15, -34, 15, 1], cols: ["terra", "sky", "cream"], colName: { sky: "navy" }, noun: "flower pot",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three daisies are back in the pot." }],
    draw(v) {
      const dz = (x, y) => [0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="${x}" cy="${y - 3.6}" rx="2" ry="3.4" fill="${CREAM}" ${S(1)} transform="rotate(${a} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="2.4" fill="${COL.butter}" ${S(1)}/>`;
      return `<path d="M-6,-14 L-8,-24 M0,-14 V-29 M6,-14 L8,-23" ${S(2.6)}/><path d="M-6,-14 L-8,-24 M0,-14 V-29 M6,-14 L8,-23" stroke="${K.GRN2}" stroke-width="1.2"/>` +
        leaf(-5, -16, 0.7, -30, K.GRN) + dz(-8, -24) + (v.n === 2 ? "" : dz(0, -29)) + dz(8, -23) +
        `<path d="M-10,-14 L-8,0 H8 L10,-14 Z" fill="${COL[v.c]}" ${S(1.9)}/><rect x="-12" y="-17" width="24" height="5" rx="2" fill="${COL[v.c]}" ${S(1.7)}/>`;
    } };
  // cookie cutters on pegs: a heart, a star and a flower, in brass
  P.ckcutters = { name: "cookie cutters", box: [-27, -2, 27, 26], noun: "cookie cutters",
    details: [{ key: "n", vals: [3, 2], kind: "count", bold: true, say: "All three cookie cutters are back on their pegs." }, { key: "sw", vals: [false, true], kind: "swap", say: "The cookie cutters hang in their own order again." }],
    draw(v) {
      const heart = (x) => `<path d="M${x},22 C${x - 11},15 ${x - 10},7 ${x - 5},7 C${x - 2.4},7 ${x - 1},8.4 ${x},10.4 C${x + 1},8.4 ${x + 2.4},7 ${x + 5},7 C${x + 10},7 ${x + 11},15 ${x},22 Z" fill="none" ${S(4.4)}/><path d="M${x},22 C${x - 11},15 ${x - 10},7 ${x - 5},7 C${x - 2.4},7 ${x - 1},8.4 ${x},10.4 C${x + 1},8.4 ${x + 2.4},7 ${x + 5},7 C${x + 10},7 ${x + 11},15 ${x},22 Z" fill="none" stroke="${GOLD}" stroke-width="2"/>`;
      const star = (x) => { const d = `M${x},4 L${x + 3},10.4 L${x + 9.6},11 L${x + 4.6},15.4 L${x + 6},22 L${x},18.6 L${x - 6},22 L${x - 4.6},15.4 L${x - 9.6},11 L${x - 3},10.4 Z`; return `<path d="${d}" fill="none" ${S(4.4)}/><path d="${d}" fill="none" stroke="${GOLD}" stroke-width="2" stroke-linejoin="round"/>`; };
      const flower = (x) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${9.6}" r="4" fill="none" ${S(3.8)} transform="rotate(${a} ${x} 14.4)"/>`).join("") + [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${9.6}" r="4" fill="none" stroke="${GOLD}" stroke-width="1.6" transform="rotate(${a} ${x} 14.4)"/>`).join("");
      const xs = v.sw ? [18, -18, 0] : [-18, 0, 18], peg = (x) => `<circle cx="${x}" cy="3" r="2" fill="${K.WOOD_D}" ${S(1.1)}/>`;
      return `<rect x="-27" y="0" width="54" height="5" rx="2.4" fill="${K.WOOD2}" ${S(1.7)}/>` + peg(-18) + peg(0) + peg(18) + heart(xs[0]) + (v.n === 2 ? "" : star(xs[1])) + flower(xs[2]);
    } };
  // two rolling pins on a little wall rack
  P.ckpins = { name: "rolling pins", box: [-28, -2, 28, 24], cols: ["coral", "sky", "sage", "cream"], colName: { sky: "navy" }, noun: "rolling pins' handles",
    details: [{ key: "n", vals: [2, 1], kind: "count", bold: true, say: "Both rolling pins are back on the rack." }],
    draw(v) {
      const c = COL[v.c], pin = (y) => `<rect x="-17" y="${y - 4.6}" width="34" height="9.2" rx="4.4" fill="${K.WOOD2}" ${S(1.8)}/><path d="M-13,${y - 1.6} H13" stroke="#e9c08f" stroke-width="1.6" stroke-linecap="round"/>` +
        `<rect x="-26" y="${y - 2.4}" width="10" height="4.8" rx="2.4" fill="${c}" ${S(1.5)}/><rect x="16" y="${y - 2.4}" width="10" height="4.8" rx="2.4" fill="${c}" ${S(1.5)}/>`;
      return `<path d="M-20,0 V20 M20,0 V20" ${S(3.6)}/><path d="M-20,0 V20 M20,0 V20" stroke="${K.WOOD}" stroke-width="1.6"/>` + pin(8) + (v.n === 1 ? "" : pin(19));
    } };
  // the shop's cash bell, a brass call bell on a little stand
  P.ckbell = { name: "cash bell", box: [-15, -22, 15, 1], cols: ["coral", "sky", "sage"], colName: { sky: "navy" }, noun: "bell's stand", gone: true,
    details: [{ key: "btn", vals: [true, false], kind: "detail", say: "The bell has its button again." }],
    draw(v) {
      return `<rect x="-14" y="-5" width="28" height="5" rx="2" fill="${COL[v.c]}" ${S(1.8)}/><path d="M-11,-5 C-11,-17 11,-17 11,-5 Z" fill="${GOLD}" ${S(2)}/>` +
        `<path d="M-6,-8 C-6,-11 -4,-13 -1,-14" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` +
        (v.btn === false ? "" : `<path d="M0,-15 V-18" ${S(3)}/><ellipse cx="0" cy="-19" rx="4" ry="2" fill="${GOLD2}" ${S(1.4)}/>`);
    } };
  // the cooling rack on top of the oven: a wire rack of fresh cookies, steam rising
  P.ckrack = { name: "cooling rack", box: [-26, -24, 26, 1], noun: "cooling rack",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three cookies are cooling on the rack again." }],
    draw(v) {
      const xs = v.n === 2 ? [-14, 14] : [-14, 0, 14];
      return `<path d="M-23,0 V-4 M23,0 V-4" ${S(2)}/><rect x="-25" y="-6" width="50" height="3" rx="1.4" fill="${STEEL}" ${S(1.4)}/>` +
        xs.map((x) => ck(v.d, x, -12, 13.6)).join("") +
        (`<path d="M-8,-20 q-3,-3 0,-6 M8,-20 q3,-3 0,-6 M0,-21 q-3,-3 0,-6" fill="none" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round"/><path d="M-8,-20 q-3,-3 0,-6 M8,-20 q3,-3 0,-6 M0,-21 q-3,-3 0,-6" fill="none" stroke="${INK}" stroke-width=".9" stroke-linecap="round" opacity=".5"/>`);
    },
    more(it) { const o = other(it.v.d, it.x); return [{ kind: "swap", to: { v: { d: o } }, noun: "cooling rack", say: `The ${name(it.v.d)} cookies are back on the rack!` }]; } };
  // the oven door's window, with a batch baking inside, and its little light
  P.ckovenwin = { name: "oven window", box: [-24, -14, 24, 14], noun: "oven",
    details: [{ key: "on", vals: [true, false], kind: "detail", bold: true, say: "The oven light is on again." }],
    draw(v) {
      const on = v.on !== false;
      return `<rect x="-23" y="-13" width="46" height="26" rx="5" fill="${on ? "#f6cf8a" : "#8a7466"}" ${S(2)}/>` +
        `<path d="M-19,6 H19" stroke="${STEEL}" stroke-width="2"/>` + [-12, 0, 12].map((x) => ck(v.d, x, -1, 11.4)).join("") +
        `<path d="M-18,-9 L-12,-9" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
    },
    more(it) { const o = other(it.v.d, it.x); return [{ kind: "swap", to: { v: { d: o } }, noun: "oven", say: `The ${name(it.v.d)} cookies are back in the oven!` }]; } };
  // the oven's three dials
  P.ckdials = { name: "oven dials", box: [-23, -10, 23, 10], cols: ["coral", "sky", "sage"], colName: { sky: "navy" }, noun: "oven dials", noSize: true,
    details: [{ key: "t", vals: ["up", "side"], kind: "swap", say: "The oven dials point the right way again." }],
    draw(v) {
      const dial = (x, a) => `<circle cx="${x}" cy="0" r="7" fill="${COL[v.c]}" ${S(1.8)}/><path d="M${x},0 L${(x + Math.sin(a) * 6).toFixed(1)},${(-Math.cos(a) * 6).toFixed(1)}" stroke="${CREAM}" stroke-width="2.6" stroke-linecap="round"/>`;
      const side = v.t === "side";
      return `<rect x="-23" y="-9.6" width="46" height="19.2" rx="4.6" fill="${OVEN2}" ${S(1.6)}/>` + dial(-14.6, 0) + dial(0, side ? Math.PI / 2 : 0) + dial(14.6, side ? -Math.PI / 2 : 0);
    } };
  // a stack of Cookie Box's own boxes, each tied with a ribbon and a bow
  P.ckboxes = { name: "cookie boxes", box: [-21, -40, 21, 1], cols: ["coral", "butter", "sky", "cream"], colName: { coral: "pink", sky: "navy" }, noun: "cookie boxes", slide: true,
    details: [{ key: "bow", vals: [true, false], kind: "detail", say: "The top box has its bow again." }, { key: "n", vals: [2, 1], kind: "count", bold: true, say: "The cookie boxes are stacked two high again." }],
    draw(v) {
      const c = v.c === "coral" ? PINK : COL[v.c], rib = v.c === "butter" || v.c === "cream" ? COL.coral : CREAM;
      const bx = (y, w, h) => `<rect x="${-w / 2}" y="${y - h}" width="${w}" height="${h}" rx="2.4" fill="${c}" ${S(1.9)}/><rect x="${-w / 2 - 1.4}" y="${y - h}" width="${w + 2.8}" height="5" rx="2" fill="${c}" ${S(1.6)}/><path d="M0,${y - h} V${y}" stroke="${rib}" stroke-width="3"/>`;
      const two = v.n !== 1, top = two ? -18 : 0;
      return shadow(38) + bx(0, 38, 18) + (two ? bx(-18, 30, 15) : "") +
        (v.bow === false ? "" : `<g transform="translate(0 ${top - (two ? 15 : 18)})"><path d="M0,0 L-9,-6 L-9,4 Z M0,0 L9,-6 L9,4 Z" fill="${rib}" ${S(1.5)}/><circle cx="0" cy="-0.6" r="2.4" fill="${rib}" ${S(1.3)}/></g>`);
    } };
  // a sack of flour with a scoop in it
  P.ckflour = { name: "flour sack", box: [-17, -38, 17, 1], noun: "flour sack", lop: true, gone: true, cols: ["coral", "sky", "sage"], colSubtle: false, colName: { sky: "navy" },
    details: [{ key: "sc", vals: [true, false], kind: "detail", say: "The scoop is back in the flour." }],
    draw(v) {
      return shadow(30) + (v.sc === false ? "" : `<path d="M3,-24 L13,-36" ${S(4.6)}/><path d="M3,-24 L13,-36" stroke="${K.WOOD2}" stroke-width="2.2"/><ellipse cx="1" cy="-24" rx="7" ry="4" fill="${STEEL}" ${S(1.5)}/>`) +
        `<path d="M-13,0 C-16,-10 -14,-20 -11,-24 C-6,-28 6,-28 11,-24 C14,-20 16,-10 13,0 Z" fill="#f4ead6" ${S(2)}/><path d="M-11,-24 C-6,-20 6,-20 11,-24" fill="#fffaf3" ${S(1.5)}/>` +
        `<rect x="-8" y="-15" width="16" height="10" rx="2" fill="${COL[v.c]}" ${S(1.3)}/>` + `<path d="M-3.4,-10 H3.4" stroke="${CREAM}" stroke-width="1.8" stroke-linecap="round"/>`;
    } };
  // a crate of milk bottles (milk and cookies!) with coloured caps
  P.ckmilk = { name: "milk crate", box: [-20, -32, 20, 1], cols: ["coral", "sky", "butter", "cream"], colName: { sky: "navy" }, noun: "milk crate", gone: true,
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three milk bottles are back in the crate." }],
    draw(v) {
      const bot = (x) => `<path d="M${x - 4.6},-12 V-22 C${x - 4.6},-25 ${x - 2.6},-26 ${x - 2.6},-28 H${x + 2.6} C${x + 2.6},-26 ${x + 4.6},-25 ${x + 4.6},-22 V-12 Z" fill="#fffdf8" ${S(1.6)}/><rect x="${x - 3.2}" y="-31" width="6.4" height="3.6" rx="1.2" fill="${GOLD}" ${S(1.2)}/>`;
      return shadow(36) + (v.n === 2 ? bot(-11) + bot(11) : bot(-11) + bot(0) + bot(11)) +
        `<rect x="-18" y="-14" width="36" height="14" rx="2" fill="${COL[v.c]}" ${S(1.9)}/><path d="M-18,-7 H18" stroke="${INK}" stroke-width="1.2" opacity=".45"/><rect x="-6" y="-12" width="12" height="4" rx="1.6" fill="${INK}" opacity=".45"/>`;
    } };
  // a crock of whisks and spatulas on the counter (Hard only)
  P.ckcrock = { name: "utensil crock", box: [-12, -34, 12, 1], cols: ["coral", "sky", "butter"], colName: { sky: "navy" }, noun: "utensil crock", lop: true,
    details: [{ key: "wh", vals: [true, false], kind: "detail", say: "The whisk is back in the crock." }],
    draw(v) {
      return (v.wh === false ? "" : `<path d="M-3,-14 L-6,-24" ${S(2.4)}/><path d="M-6,-24 C-11,-28 -9,-35 -6,-34 C-3,-35 -1,-28 -6,-24 Z M-6,-24 V-34" fill="${STEEL}" ${S(1.2)}/>`) +
        `<path d="M3,-14 L6,-27" ${S(3.2)}/><path d="M3,-14 L6,-27" stroke="${K.WOOD2}" stroke-width="1.4"/><rect x="3.4" y="-33" width="6" height="7" rx="2" fill="${COL.butter}" ${S(1.2)}/>` +
        `<path d="M-9,-15 L-8,0 H8 L9,-15 Z" fill="${COL[v.c]}" ${S(1.9)}/><rect x="-10.6" y="-17" width="21.2" height="4" rx="1.8" fill="${COL[v.c]}" ${S(1.6)}/>`;
    } };

  // ---------- the shop ----------
  // the host: Skunky (Cookie Box is his). Lines as Rosie's (see hosts.js), none longer than hers
  const H = window.TEA_HOST;
  const HOST = {
    who: "skunky", top: 8.4,
    hello: "Welcome to the cookie shop! Will you help me tidy it up?",
    lines: {
      open: ["Oh dear, the cookie shop's in a muddle! Tap anything that changed.", "The shop's in a muddle! Tap what changed."],
      back: (n) => [`Welcome back! ${H.num(n)} more to tidy.`],
      more: (n) => (n === 1 ? "Just one more to tidy." : `${H.num(n)} more to tidy.`),
      oops: [["Hmm, that looks just as it was. Have another look!", "Hmm, that looks just as it was."], ["Not that one. No rush at all."], ["That one's just as it was."]],
      hint: (w) => [`Psst! Something's different ${w}. See the little puff?`, `Psst! Look ${w}.`],
      nudge: (w) => [`No rush at all. Maybe have a look ${w}.`, `No rush. Maybe look ${w}.`],
      win: ["All tidy! Thank you. Have a cookie, fresh from the oven!", "All tidy! Cookie time!"],
      tidy: ["All tidy!"] } };

  const ROS = T.rosieAt(62, 252, HOST.top);
  // Skunky's big tail curls up behind him, out past his frame: nothing changes there either
  const TAIL_BOX = [ROS.rosie.x - 11, ROS.rosie.y + 2, ROS.rosieBox[0] + 1, ROS.rosie.y + 112];
  const CASE = { x0: 146, x1: 270, y0: 92, y1: 146 };
  function room() {
    let s = `<rect width="366" height="210" fill="${WALL}"/>`;
    // a soft scatter of little hearts on the wall, like the shop's little wall diamonds
    [[118, 22], [292, 120], [20, 128], [140, 86], [350, 90], [104, 140]].forEach(([x, y]) => s += `<path d="M${x},${y + 3} c-4,-3 -4,-7 -1.6,-7 c1,0 1.6,.8 1.6,1.6 c0,-.8 .6,-1.6 1.6,-1.6 c2.4,0 2.4,4 -1.6,7 Z" fill="${WALL2}"/>`);
    s += `<rect x="-4" y="-4" width="374" height="9" fill="${K.WOOD_D}" ${S(2)}/>`;
    return s;
  }
  // the shop window: the street after dark, a moon and a lamp, under a scalloped pink awning
  function windowArt() {
    const c = T.nid("ckw");
    let s = `<rect x="8" y="26" width="88" height="82" rx="4" fill="${K.WOOD}" ${S(2.2)}/>`;
    s += `<clipPath id="${c}"><rect x="14" y="32" width="76" height="70" rx="2"/></clipPath><g clip-path="url(#${c})"><rect x="14" y="32" width="76" height="70" fill="${NIGHT}"/>`;
    s += `<path d="M14,86 C30,80 50,84 66,80 C76,78 84,80 90,79 V102 H14 Z" fill="${NIGHT2}"/>`;
    s += [[24, 44], [70, 40], [82, 58]].map(([x, y]) => sparkle(x, y, 2.6, "#fbe7a6", 1)).join("") + `<circle cx="74" cy="48" r="6" fill="#fbf1d6" ${S(1.4)}/>`;
    s += `</g><path d="M52,32 V102 M14,66 H90" ${S(3.4)}/><path d="M52,32 V102 M14,66 H90" stroke="${K.WOOD}" stroke-width="1.4"/><rect x="14" y="32" width="76" height="70" rx="2" fill="none" ${S(1.8)}/>`;
    s += `<rect x="4" y="106" width="96" height="7" rx="2.6" fill="${K.WOOD2}" ${S(2)}/>`;
    // the awning: a plain pink scallop edge
    let sc = `M2,14 H102 V22`; for (let i = 0; i < 8; i++) sc += ` q-6.25,8 -12.5,0`; sc += " Z";
    s += `<path d="${sc}" fill="${PINK}" ${S(2)}/><path d="M2,14 H102" ${S(2)}/><rect x="0" y="10" width="104" height="5" rx="2" fill="${PINK2}" ${S(1.6)}/>`;
    return s;
  }
  // the shelf the cookie jars stand on, and the oven's hood rail
  const shelf = (x0, x1, y) => `<path d="M${x0 + 6},${y + 6} v6 l7,-6 M${x1 - 6},${y + 6} v6 l-7,-6" fill="${K.WOOD}" ${S(1.6)}/><rect x="${x0}" y="${y}" width="${x1 - x0}" height="6.4" rx="2.6" fill="${K.WOOD2}" ${S(1.9)}/>`;
  // the counter: a walnut top, a pink front with cream scallops and round knobs
  function counter() {
    let s = `<rect x="120" y="150" width="178" height="60" fill="${PINK}" ${S(2.2)}/>`;
    let sc = "M120,160"; for (let i = 0; i < 14; i++) sc += ` q6.36,7 12.71,0`; s += `<path d="${sc} V156 H120 Z" fill="${CREAM}" ${S(1.6)}/>`;
    [150, 209, 268].forEach((x) => s += `<rect x="${x - 22}" y="170" width="44" height="30" rx="5" fill="${PINK2}" ${S(1.6)}/><circle cx="${x}" cy="185" r="3" fill="${GOLD}" ${S(1.2)}/>`);
    s += `<rect x="116" y="145" width="186" height="8" rx="3" fill="${K.WOOD}" ${S(2.2)}/>`;
    // the little ledge along the counter's front, where the win's cookies line up
    s += `<rect x="122" y="165" width="174" height="4.6" rx="2" fill="${K.WOOD2}" ${S(1.6)}/>`;
    return s;
  }
  // the glass display case on the counter (its trays are items)
  function displayCase() {
    const { x0, x1, y0, y1 } = CASE;
    return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="5" fill="${GLASS}" ${S(2.2)}/><rect x="${x0 - 4}" y="${y0 - 5}" width="${x1 - x0 + 8}" height="7" rx="3" fill="${K.WOOD}" ${S(2)}/>` +
      `<path d="M${x0 + 3},119.5 H${x1 - 3}" ${S(3.6)}/><path d="M${x0 + 3},119.5 H${x1 - 3}" stroke="${STEEL}" stroke-width="1.6"/>`;
  }
  function caseGlass() {   // the shine over the glass, on top of the trays
    const { x0, y0 } = CASE;
    return `<path d="M${x0 + 8},${y0 + 24} L${x0 + 20},${y0 + 8} M${x0 + 10},${y0 + 46} L${x0 + 30},${y0 + 22}" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>`;
  }
  // the oven: a cream stove with a steel top, its door handle and feet (the window and dials are items)
  function oven() {
    return `<rect x="300" y="150" width="64" height="98" rx="6" fill="${OVEN}" ${S(2.2)}/><rect x="296" y="146" width="72" height="8" rx="3" fill="${STEEL}" ${S(2)}/>` +
      `<rect x="306" y="182" width="52" height="44" rx="5" fill="${OVEN2}" ${S(1.8)}/>` + tube("M314,186 H350", STEEL, 2.2, 5.4) +
      `<rect x="306" y="248" width="8" height="6" rx="2" fill="${K.WOOD_D}" ${S(1.4)}/><rect x="350" y="248" width="8" height="6" rx="2" fill="${K.WOOD_D}" ${S(1.4)}/>` +
      // the hood over it, on the wall
      `<path d="M304,104 H360 L352,84 H312 Z" fill="${STEEL}" ${S(2)}/><rect x="324" y="18" width="16" height="66" fill="${STEEL}" ${S(2)}/>`;
  }
  function floor() {
    let s = `<rect x="0" y="208" width="366" height="52" fill="${FLOOR}"/><path d="M0,208 H366" ${S(2)}/>`;
    [226, 244].forEach((y) => s += `<path d="M0,${y} H366" stroke="${FLOOR2}" stroke-width="1.5"/>`);
    [[60, 208, 18], [170, 208, 18], [262, 208, 18], [120, 226, 18], [220, 226, 18], [330, 226, 18], [40, 244, 16], [180, 244, 16], [300, 244, 16]].forEach(([x, y, h]) => s += `<path d="M${x},${y} v${h}" stroke="${FLOOR2}" stroke-width="1.5"/>`);
    return s;
  }

  function layout(R) {
    const items = [], add = (o) => items.push(Object.assign({ v: {} }, o));
    const pick = (part) => R.pick(P[part].cols);
    const bk = R.shuffle(BAKE);
    const lc = R.shuffle(P.cklamp.cols);
    add({ id: "lampL", part: "cklamp", x: 172, y: 4, region: "top", group: "lamps", v: { c: lc[0] } });
    add({ id: "lampR", part: "cklamp", x: 248, y: 4, region: "top", group: "lamps", v: { c: lc[1] } });
    add({ id: "sign", part: "cksign", x: 33, y: 40, region: "window", v: { c: pick("cksign"), k: "heart" } });
    add({ id: "pot", part: "ckpot", x: 74, y: 106, region: "window", v: { c: pick("ckpot") } });
    const jc = R.shuffle(P.ckjar.cols);
    [150, 196, 242].forEach((x, i) => add({ id: "jar" + i, part: "ckjar", x, y: 72, region: "shelf", group: "jars", v: { c: jc[i], d: bk[i] } }));
    add({ id: "cutters", part: "ckcutters", x: 296, y: 30, region: "wall", v: {} });
    add({ id: "pins", part: "ckpins", x: 128, y: 9, region: "wall", v: { c: pick("ckpins") } });
    add({ id: "bell", part: "ckbell", x: 130, y: 145, region: "counter", v: { c: pick("ckbell") } });
    add({ id: "trayTL", part: "cktray", x: 178, y: 117.5, region: "case", v: { d: bk[3] } });
    add({ id: "trayTR", part: "cktray", x: 238, y: 117.5, region: "case", v: { d: bk[4] } });
    add({ id: "trayBL", part: "cktray", x: 178, y: 144, region: "case", v: { d: bk[5] } });
    add({ id: "trayBR", part: "cktray", x: 238, y: 144, region: "case", v: { d: bk[6] } });
    add({ id: "rack", part: "ckrack", x: 332, y: 146, region: "oven", v: { d: bk[7] } });
    add({ id: "dials", part: "ckdials", x: 332, y: 166, region: "oven", v: { c: pick("ckdials"), t: "up" } });
    add({ id: "ovenwin", part: "ckovenwin", x: 332, y: 208, region: "oven", v: { d: bk[8] } });
    add({ id: "boxes", part: "ckboxes", x: 160, y: 252, region: "floor", v: { c: pick("ckboxes") } });
    add({ id: "flour", part: "ckflour", x: 214, y: 252, region: "floor", v: { c: pick("ckflour") } });
    add({ id: "milk", part: "ckmilk", x: 264, y: 252, region: "floor", v: { c: pick("ckmilk") } });
    return { items };
  }

  function draw(puz, which, o = {}) {
    return T.scenePic(puz, which, o, ({ all, rosie }) =>
      room() + windowArt() + all("window") + shelf(124, 268, 72) + all("top", "shelf", "wall") + displayCase() + all("case") + caseGlass() +
      counter() + all("counter") + floor() + oven() + all("oven") + `<g class="mark-floor"></g>` + rosie + all("floor"));
  }

  // the win: the cash bell dings (step 4), twelve plain cookies roll in along the counter's ledge and are iced one by one (step 5),
  // and the oven glows while the trays and jars hop and steam puffs off the rack (step 6). Cookies, hearts and sparkles fall.
  const win = {
    swing: /^(lamp|sign)/,
    chime(k) {
      k.S.clock(0);
      const b = k.svg.querySelector('.it[data-id="bell"]');
      if (b) {
        k.A(b, [{ transform: "translateY(0)" }, { transform: "translateY(-5px)" }, { transform: "translateY(0)" }, { transform: "translateY(-3px)" }, { transform: "translateY(0)" }], { duration: 600 });
        const r = b.getBBox(), cx = r.x + r.width / 2;
        [[-1, 0], [1, 300]].forEach(([sd, dl]) => { const n = k.tmp(k.fx, `<path d="M${cx + sd * 14},${r.y + 4} q${sd * 5},5 0,10 M${cx + sd * 19},${r.y} q${sd * 7},8 0,16" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`); k.A(n, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 460, delay: dl }); });
      }
    },
    parade: { n: 12, x0: 132, x1: 286, y: 158, from: "right",
      draw: (x, i, full) => `<g transform="translate(${x.toFixed(1)} 158)">${full ? ck(BAKE[i % BAKE.length], 0, 0, 14) : `<circle r="6.6" fill="#f8d7a4" ${S(1.5)}/><circle cx="-2" cy="-1.6" r="1.1" fill="#cf8a52"/><circle cx="2.4" cy="1.6" r="1.1" fill="#cf8a52"/>`}</g>` },
    finale(k) {
      k.S.whistle(0);
      k.svg.querySelectorAll('.it[data-id^="tray"], .it[data-id^="jar"], .it[data-id="boxes"]').forEach((g, i) => k.A(g, [{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }, { transform: "translateY(-3px)" }, { transform: "translateY(0)" }], { duration: 560, delay: i * 110 }));
      const r = k.svg.querySelector('.it[data-id="rack"]');
      if (r) { const b = r.getBBox(); [0, 280, 560].forEach((dl, i) => { const p = k.tmp(k.fx, cloud(b.x + b.width / 2 + (i - 1) * 12, b.y - 2, 0.4 + i * 0.08, 1.5)); k.box(p).style.transformOrigin = "50% 50%"; k.A(p, [{ transform: "translateY(4px) scale(.4)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "translateY(-22px) scale(1)", opacity: 0 }], { duration: 620, delay: dl, easing: "ease-out" }); }); }
      const ow = k.svg.querySelector('.it[data-id="ovenwin"]');
      if (ow) k.A(ow, [{ filter: "brightness(1)" }, { filter: "brightness(1.25)" }, { filter: "brightness(1)" }, { filter: "brightness(1.25)" }, { filter: "brightness(1)" }], { duration: 1100 });
    },
    bits: [`<circle r="6.6" fill="#dfa260" stroke="${INK}" stroke-width="1.5"/><circle cx="-2.4" cy="-1.6" r="1.3" fill="#6b4630"/><circle cx="2.2" cy="1.8" r="1.3" fill="#6b4630"/><circle cx="2" cy="-2.6" r="1" fill="#6b4630"/>`,
      `<path d="M0,6 C-9,0 -8,-6 -4,-6 C-2,-6 -.8,-5 0,-3.4 C.8,-5 2,-6 4,-6 C8,-6 9,0 0,6 Z" fill="${PINK}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`, sparkle(0, 0, 7, COL.butter, 1.5)],
  };

  // Hard only: a few more small things to scan
  const extra = (R) => [
    { id: "crock", part: "ckcrock", x: 284, y: 145, region: "counter", v: { c: R.pick(P.ckcrock.cols) } },
    { id: "pot2", part: "ckpot", x: 30, y: 106, region: "window", v: { c: R.pick(P.ckpot.cols) } },
  ];

  T.addScene({ id: "cookies", extra, name: "the cookie shop", short: "Cookies", tag: "the cookie shop", the: "the cookie shop", word: "cookie shop", layout, draw, win,
    fixed: [ROS.rosieBox, TAIL_BOX], rosie: ROS.rosie, rosieBox: ROS.rosieBox,
    regions: { top: "up by the lamps", window: "at the shop window", shelf: "on the cookie jar shelf", wall: "up on the wall", counter: "on the counter", case: "in the display case", oven: "at the oven", floor: "down on the floor" },
    host: HOST });
})();
