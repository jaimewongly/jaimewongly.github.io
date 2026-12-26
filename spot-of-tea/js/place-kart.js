// Spot of Tea: the kart track after hours (Toot Toot Rally). The pit lane at dusk, after the race: the friends' karts
// parked in a row (the racer's own karts, js/karts.js), the finish arch with its bunting and checkered banner, the
// trophy podium, the pit garage with its tyres and toolbox, the scoreboard, and a tiny train parked up on the hill.
// Baba stands by the pit wall.
(function () {
  "use strict";
  const T = window.TEA_SCENE, P = T.P, COL = T.COL, K = T.PAL, { S, tube, shadow, icon, sparkle, cloud } = T.art;
  const INK = K.INK, CREAM = K.CREAM, GOLD = K.GOLD, GOLD2 = K.GOLD2;
  const SKY1 = "#c9b9d3", SKY2 = "#e6c3c4", SKY3 = "#f4d6b2", HILL = "#a9bf8b", HILL2 = "#93ad78", VERGE = "#b9cc93", VERGE2 = "#a5bb80",
    TAR = "#aa9a90", TAR2 = "#9a8a80", WALL = "#f3e6cc", WALL2 = "#e2d0ae", GAR = "#efdcbc", GAR2 = "#dcc49c", BAY = "#6e5448", BAY2 = "#5e463b";
  const METAL = { gold: [GOLD, GOLD2], silver: ["#dfe3e5", "#a9b2b8"], bronze: ["#d69c66", "#a8703f"] };
  const KA = () => (window.TEA_KARTS || {}).art || {};
  const KK = 0.22;   // the racer's 260 x 300 kart canvas, at the picture's size

  // ---------- the parts (all prefixed rt, for race track) ----------
  // a parked kart: the racer's own drawing, seen from behind (v.who), maybe with a helmet left on the seat
  P.rtkart = { name: "kart", box: [-28, -38, 28, 2],
    details: [{ key: "hel", vals: [false, true], kind: "detail", say: (f) => (f ? "No helmet on that seat. Just as it was." : "The helmet is back on the seat.") }],
    draw(v) {
      const a = KA()[v.who]; if (!a) return "";
      const hel = v.hel ? `<g transform="translate(0 -26)"><path d="M-8.6,0 C-8.6,-12 8.6,-12 8.6,0 Z" fill="${CREAM}" ${S(1.7)}/><path d="M-8.6,-2.6 C-3,-5 3,-5 8.6,-2.6" fill="none" stroke="${COL.coral}" stroke-width="2.4"/><path d="M-2,-9.6 H2" stroke="${GOLD}" stroke-width="2.2" stroke-linecap="round"/><rect x="-9.6" y="-1.6" width="19.2" height="3.2" rx="1.6" fill="${COL.sky}" ${S(1.2)}/></g>` : "";
      return `<g transform="scale(${KK}) translate(-130 -294)">${a.svg}</g>` + hel;
    },
    // swapped for another friend's kart (always one not in the row), or gone from its bay
    more(it) {
      const A = KA(), me = A[it.v.who], alt = A[it.v.alt], who = me ? `${me.name}'s ${me.kart}` : "the kart";
      const out = [{ kind: "missing", to: { gone: true }, noun: "kart", say: `${who} is back in its bay!` }];
      if (alt) out.push({ kind: "swap", to: { v: { who: it.v.alt } }, noun: "kart", say: `There's ${who}, parked where it was!` });
      return out;
    } };
  // the scoreboard on the garage roof: a navy board with the top three, a row of lamps and a star on top
  P.rtboard = { name: "scoreboard", box: [-44, -2, 44, 60], cols: ["butter", "coral", "cream"], colName: { butter: "gold" }, noun: "scoreboard's frame",
    details: [{ key: "n", vals: [4, 3], kind: "count", say: "All four lamps on the scoreboard are lit again." },
      { key: "top", vals: [true, false], kind: "detail", bold: true, say: "The star is back on top of the scoreboard." },
      { key: "ord", vals: ["a", "b"], kind: "swap", say: "The scoreboard shows the right order again." }],
    draw(v) {
      const c = COL[v.c], row = (y, col, w) => `<circle cx="-26" cy="${y}" r="4.4" fill="${col}" ${S(1.2)}/><rect x="-18" y="${y - 2.6}" width="${w}" height="5.2" rx="2.6" fill="${CREAM}"/>`;
      const o = v.ord === "b" ? [[COL.butter, 34], [COL.terra, 44], ["#dfe3e5", 26]] : [[COL.butter, 44], ["#dfe3e5", 34], [COL.terra, 26]];
      let lamps = ""; for (let i = 0; i < 4; i++) { const on = i < (v.n === 3 ? 3 : 4); lamps += `<circle cx="${-24 + i * 16}" cy="48" r="4.6" fill="${on ? "#f6e3a0" : "#5a5470"}" ${S(1.3)}/>` + (on ? `<circle cx="${-25.4 + i * 16}" cy="46.6" r="1.4" fill="${CREAM}"/>` : ""); }
      return `<path d="M-30,52 V60 M30,52 V60" ${S(4.6)}/><path d="M-30,52 V60 M30,52 V60" stroke="${K.WOOD}" stroke-width="2.2"/>` +
        (v.top === false ? "" : `<path d="M0,-1 L3,5 L9.4,5.6 L4.6,9.8 L6,16 L0,12.6 L-6,16 L-4.6,9.8 L-9.4,5.6 L-3,5 Z" fill="${COL.butter}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`) +
        `<rect x="-42" y="12" width="84" height="44" rx="6" fill="${c}" ${S(2.2)}/><rect x="-37" y="16" width="74" height="36" rx="3.6" fill="${COL.sky}" ${S(1.4)}/>` +
        row(22, o[0][0], o[0][1]) + row(31, o[1][0], o[1][1]) + row(40, o[2][0], o[2][1]) + lamps;
    } };
  // a swag of bunting: little pennants on a string
  P.rtbunt = { name: "bunting", box: [-57, -2, 57, 25], cols: ["coral", "sky", "sage"], colName: { sky: "navy" }, noun: "bunting",
    details: [{ key: "n", vals: [9, 8], kind: "count", say: "Every little flag is back on the bunting." }],
    draw(v) {
      const c = COL[v.c], sw = (t) => 8 * 4 * t * (1 - t);
      let s = `<path d="M-55,0 Q0,16 55,0" fill="none" ${S(1.6)}/>`;
      for (let i = 0; i < 9; i++) {
        if (v.n === 8 && i === 5) continue;
        const t = (i + 0.5) / 9, x = -55 + 110 * t, y = sw(t), col = i % 3 === 0 ? c : i % 3 === 1 ? COL.butter : CREAM;
        s += `<path d="M${(x - 5.6).toFixed(1)},${y.toFixed(1)} L${(x + 5.6).toFixed(1)},${y.toFixed(1)} L${x.toFixed(1)},${(y + 13).toFixed(1)} Z" fill="${col}" ${S(1.4)}/>`;
      }
      return s;
    } };
  // the checkered banner under the finish arch's beam, with a gold star in the middle
  P.rtcheck = { name: "checkered banner", box: [-40, -1, 40, 19], cols: ["sky", "terra"], colName: { sky: "navy", terra: "orange" }, noun: "checkered banner",
    details: [{ key: "st", vals: [true, false], kind: "detail", say: "The star is back on the checkered banner." }],
    draw(v) {
      const c = COL[v.c]; let sq = "";
      for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) if ((i + r) % 2 === 0) sq += `<rect x="${-36 + i * 6}" y="${2 + r * 6}" width="6" height="6" fill="${c}"/>`;
      return `<path d="M-30,-1 V2 M30,-1 V2" ${S(1.8)}/><rect x="-38" y="1" width="76" height="14" rx="2" fill="${CREAM}" ${S(2)}/>` + sq +
        `<rect x="-38" y="1" width="76" height="14" rx="2" fill="none" ${S(2)}/>` +
        (v.st === false ? "" : `<circle cx="0" cy="8" r="7.6" fill="${CREAM}" ${S(1.6)}/>` + icon("star", 0, 8, 11));
    } };
  // a paper lantern hanging from the arch, glowing
  P.rtlant = { name: "lantern", box: [-11, -1, 11, 34], cols: ["butter", "coral", "cream"], noun: "lantern",
    draw(v) {
      const c = COL[v.c];
      return `<path d="M0,0 V6" ${S(1.6)}/><rect x="-5" y="5" width="10" height="4" rx="1.4" fill="${GOLD}" ${S(1.3)}/>` +
        `<ellipse cx="0" cy="17" rx="10" ry="9" fill="${c}" ${S(2)}/><path d="M-6,10 C-8.6,14 -8.6,20 -6,24 M6,10 C8.6,14 8.6,20 6,24" fill="none" stroke="${INK}" stroke-width="1.1" opacity=".5"/>` +
        `<ellipse cx="-3.6" cy="14" rx="2.2" ry="3" fill="${CREAM}" opacity=".6"/><rect x="-5" y="24.6" width="10" height="3.6" rx="1.4" fill="${GOLD}" ${S(1.3)}/>` +
        `<path d="M0,28 V33" stroke="${COL.coral}" stroke-width="2.6" stroke-linecap="round"/>`;
    } };
  // three little evening stars coming out
  P.rtstars = { name: "evening stars", box: [-20, -15, 20, 15], noun: "stars", noSize: true,
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three evening stars are twinkling again." }],
    draw(v) {
      return sparkle(-11, -6, 7, "#fbe7a6", 1.5) + sparkle(11, -3, 5.4, "#fbe7a6", 1.4) + (v.n === 2 ? "" : sparkle(0, 9, 6, "#fbe7a6", 1.5));
    } };
  // the tiny train parked on the siding up the hill: a little engine and a carriage
  P.rttrain = { name: "little train", box: [-38, -43, 38, 1], lop: true, cols: ["coral", "sky", "sage"], colName: { sky: "navy" }, noun: "little engine",
    details: [{ key: "puff", vals: [true, false], kind: "detail", say: "A little puff of steam is back over the engine." },
      { key: "car", vals: [true, false], kind: "count", bold: true, say: "The little train has its carriage again." }],
    draw(v) {
      const c = COL[v.c], wheel = (x, r = 4.4) => `<circle cx="${x}" cy="-4.6" r="${r}" fill="#4f4247" ${S(1.5)}/><circle cx="${x}" cy="-4.6" r="1.5" fill="${GOLD}"/>`;
      const car = v.car === false ? "" : `<rect x="-36" y="-20" width="30" height="14" rx="3" fill="${COL.butter}" ${S(1.8)}/><rect x="-32" y="-17" width="9" height="7" rx="1.6" fill="${CREAM}" ${S(1.1)}/><rect x="-19" y="-17" width="9" height="7" rx="1.6" fill="${CREAM}" ${S(1.1)}/><path d="M-38,-21 H-4" ${S(2.6)}/>` + wheel(-29, 3.6) + wheel(-13, 3.6) + `<path d="M-6,-10 H0" ${S(1.6)}/>`;
      return car + `<rect x="0" y="-18" width="26" height="12" rx="3" fill="${c}" ${S(1.8)}/><rect x="20" y="-28" width="14" height="22" rx="2.4" fill="${c}" ${S(1.8)}/>` +
        `<rect x="22.6" y="-25" width="8.6" height="7" rx="1.6" fill="${CREAM}" ${S(1.1)}/><rect x="18" y="-31" width="18" height="4" rx="1.6" fill="#4f4247" ${S(1.3)}/>` +
        `<rect x="5" y="-26" width="6" height="9" rx="1.2" fill="#4f4247" ${S(1.4)}/><rect x="3.6" y="-28" width="8.8" height="3" rx="1.2" fill="${GOLD}" ${S(1)}/>` +
        `<path d="M2,-12 H18" stroke="${GOLD}" stroke-width="1.6"/>` + wheel(7) + wheel(26, 5.4) + `<path d="M-1,-7 L-4,-2" ${S(1.6)}/>` +
        (v.puff === false ? "" : `<g transform="translate(6 -33)">${cloud(0, -2, 0.52, 1.4)}</g>`);
    } };
  // a trophy on the podium: gold, silver or bronze (v.m), a cup or a star on top, with a ribbon on the base
  P.rttrophy = { name: "trophy", box: [-14, -34, 14, 0], noun: "trophy",
    kinds: ["cup", "star"], kindNoun: "trophy",
    details: [{ key: "hd", vals: [true, false], kind: "detail", when: (v) => v.k !== "star", say: "The trophy has both its handles again." }],
    draw(v) {
      const [m, m2] = METAL[v.m] || METAL.gold;
      const top = v.k === "star"
        ? `<path d="M0,-34 L3.6,-26.6 L11.4,-25.8 L5.6,-20.6 L7.2,-13 L0,-17 L-7.2,-13 L-5.6,-20.6 L-11.4,-25.8 L-3.6,-26.6 Z" fill="${m}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M0,-14 V-11" ${S(3.6)}/>`
        : (v.hd === false ? "" : `<path d="M-8.6,-27 C-15,-27 -15,-17 -6,-16 M8.6,-27 C15,-27 15,-17 6,-16" fill="none" ${S(4.4)}/><path d="M-8.6,-27 C-15,-27 -15,-17 -6,-16 M8.6,-27 C15,-27 15,-17 6,-16" fill="none" stroke="${m}" stroke-width="2"/>`) +
          `<path d="M-10,-30 H10 C10,-18 6,-13 0,-12 C-6,-13 -10,-18 -10,-30 Z" fill="${m}" ${S(2)}/><path d="M-6,-26 C-6,-21 -4,-18 -2,-17" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` +
          `<rect x="-11.4" y="-32" width="22.8" height="3.6" rx="1.6" fill="${m}" ${S(1.6)}/>`;
      return `<path d="M-2.2,-13 V-8" ${S(4)}/><path d="M-2.2,-13 V-8 M2.2,-13 V-8" stroke="${m2}" stroke-width="1"/>` + top +
        `<path d="M-6,-9 H6 L8,-5 H-8 Z" fill="${m}" ${S(1.6)}/><rect x="-10" y="-5.4" width="20" height="5.4" rx="1.6" fill="${K.WOOD_D}" ${S(1.6)}/>` +
        `<path d="M-4,-2.7 H4" stroke="${m}" stroke-width="2" stroke-linecap="round"/>`;
    } };
  // Baba's flag on the top of the arch: a cream flag with a big gold star (the racer's own star flag)
  P.rtflag = { name: "star flag", box: [-4, -29, 31, 1], turn: 10, cols: ["cream", "coral", "sky"], colName: { sky: "navy" }, noun: "flag",
    draw(v) {
      const c = COL[v.c] === COL.cream ? CREAM : COL[v.c], em = icon("star", 15, -19, 13);
      return `<path d="M0,0 V-27" ${S(3.6)}/><path d="M0,0 V-27" stroke="${K.WOOD2}" stroke-width="1.6"/><circle cx="0" cy="-27.4" r="2.2" fill="${GOLD}" ${S(1.2)}/>` +
        `<path d="M1.4,-26 Q15,-30 29,-25 V-12 Q15,-17 1.4,-13 Z" fill="${c}" ${S(1.8)}/>` + em;
    } };
  // the garage's pegboard: a spanner, a hammer and a screwdriver
  P.rttools = { name: "tool board", box: [-24, -16, 24, 16], cols: ["terra", "cream"], noun: "tool board",
    details: [{ key: "n", vals: [3, 2], kind: "count", bold: true, say: "All three tools are back on the board." },
      { key: "sw", vals: [false, true], kind: "swap", say: "The tools hang in their own places again." }],
    draw(v) {
      const spanner = (x) => `<g transform="translate(${x} 0)"><path d="M0,-9 V9" ${S(4.6)}/><path d="M0,-9 V9" stroke="#c9d0d4" stroke-width="2.2"/><circle cx="0" cy="-10" r="3.6" fill="#c9d0d4" ${S(1.4)}/><rect x="-1.2" y="-14.4" width="2.4" height="4" fill="${COL[v.c]}"/></g>`;
      const hammer = (x) => `<g transform="translate(${x} 0)"><path d="M0,-6 V10" ${S(4.6)}/><path d="M0,-6 V10" stroke="${K.WOOD2}" stroke-width="2.2"/><rect x="-6" y="-11" width="12" height="6" rx="1.4" fill="#9aa3a8" ${S(1.5)}/></g>`;
      const driver = (x) => `<g transform="translate(${x} 0)"><rect x="-2.6" y="-10" width="5.2" height="9" rx="2" fill="${COL.butter}" ${S(1.4)}/><path d="M0,-1 V9" ${S(3.2)}/><path d="M0,-1 V9" stroke="#c9d0d4" stroke-width="1.4"/></g>`;
      const xs = v.sw ? [12, -12, 0] : [-12, 0, 12];
      let dots = ""; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) dots += `<circle cx="${-17.5 + i * 7}" cy="${-8 + r * 8}" r=".9" fill="${INK}" opacity=".35"/>`;
      return `<rect x="-23" y="-15" width="46" height="30" rx="3" fill="${COL[v.c]}" ${S(2)}/>` + dots + spanner(xs[0]) + (v.n === 2 ? "" : hammer(xs[1])) + driver(xs[2]);
    } };
  // a stack of racing tyres with coloured hubs
  P.rttyres = { name: "tyre stack", box: [-18, -40, 18, 1], cols: ["butter", "coral", "cream", "sky"], colName: { sky: "navy" }, noun: "tyre stack's hubs", slide: true,
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "The tyre stack is three tyres tall again." }],
    draw(v) {
      const c = COL[v.c], ty = (y) => `<rect x="-17" y="${y - 12.6}" width="34" height="12.6" rx="5" fill="#4f4247" ${S(1.9)}/><path d="M-12,${y - 6.3} H12" stroke="#6e5f64" stroke-width="2"/><ellipse cx="0" cy="${y - 6.3}" rx="6.4" ry="3.6" fill="${c}" ${S(1.3)}/>`;
      return shadow(30) + ty(0) + ty(-13) + (v.n === 2 ? "" : ty(-26));
    } };
  // a red-or-navy toolbox, its lid open with a spanner peeking out, or shut
  P.rttoolbox = { name: "toolbox", box: [-18, -27, 18, 1], cols: ["coral", "sky", "sage", "butter"], colName: { sky: "navy" }, noun: "toolbox",
    details: [{ key: "open", vals: [true, false], kind: "swap", say: (f) => (f ? "The toolbox lid is open again." : "The toolbox is shut again.") }],
    draw(v) {
      const c = COL[v.c];
      const lid = v.open === false ? `<path d="M-15,-16 H15 V-12 H-15 Z" fill="${c}" ${S(1.8)}/><path d="M-6,-16 V-21 H6 V-16" fill="none" ${S(2.2)}/>`
        : `<path d="M-15,-16 L-19,-25 H11 L15,-16 Z" fill="${c}" ${S(1.8)}/><path d="M3,-17 L11,-27" ${S(3.6)}/><path d="M3,-17 L11,-27" stroke="#c9d0d4" stroke-width="1.6"/><circle cx="11.6" cy="-27" r="2.6" fill="#c9d0d4" ${S(1.2)}/>`;
      return shadow(32) + `<rect x="-15" y="-16" width="30" height="16" rx="2" fill="${c}" ${S(2)}/><path d="M-15,-9 H15" stroke="${INK}" stroke-width="1.2" opacity=".5"/><rect x="-3" y="-11" width="6" height="4" rx="1" fill="${GOLD}" ${S(1)}/>` + lid;
    } };
  // a pair of traffic cones with cream bands
  P.rtcones = { name: "traffic cones", box: [-19, -26, 19, 1], cols: ["terra", "butter"], colName: { terra: "orange", butter: "yellow" }, noun: "traffic cones",
    details: [{ key: "n", vals: [2, 1], kind: "count", bold: true, say: "Both traffic cones are back." }],
    draw(v) {
      const c = COL[v.c], cone = (x, k) => `<g transform="translate(${x} 0) scale(${k})"><rect x="-11" y="-3.4" width="22" height="3.4" rx="1.2" fill="${c}" ${S(1.6 / k)}/><path d="M-8,-3.4 L-2.6,-24 H2.6 L8,-3.4 Z" fill="${c}" ${S(1.8 / k)}/><path d="M-5.6,-12 H5.6 L5,-14.6 H-5 Z" fill="${CREAM}"/></g>`;
      return shadow(36) + cone(-8, 1) + (v.n === 1 ? "" : cone(9, 0.9));
    } };
  // a lamp post by the pit wall, its lantern lit
  P.rtlamp = { name: "lamp post", box: [-10, -82, 10, 1], cols: ["butter", "coral", "cream"], noun: "lamp post's glass",
    details: [{ key: "lit", vals: [true, false], kind: "detail", say: "The lamp post is shining again." }],
    draw(v) {
      return shadow(18) + (v.lit === false ? "" : `<circle cx="0" cy="-68" r="12" fill="#f6e3a0" opacity=".85"/>`) + tube("M0,0 V-58", "#4f4247", 2.4, 5.6) +
        `<rect x="-6" y="-4" width="12" height="4" rx="1.6" fill="#4f4247" ${S(1.4)}/>` +
        `<path d="M-6,-60 L-7.6,-75 H7.6 L6,-60 Z" fill="${COL[v.c]}" ${S(1.8)}/><path d="M-9,-75 H9 L0,-81 Z" fill="#4f4247" ${S(1.5)}/><rect x="-7.6" y="-61" width="15.2" height="3.4" rx="1.4" fill="#4f4247" ${S(1.3)}/>` +
        `<path d="M-3,-63 L-3.6,-72" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`;
    } };
  // an oil can on the pit wall (Hard only)
  P.rtoil = { name: "oil can", box: [-15, -30, 16, 1], lop: true, cols: ["coral", "butter", "sky"], colName: { sky: "navy" }, noun: "oil can",
    draw(v) {
      return `<path d="M6,-17 L15,-25" ${S(3.6)}/><path d="M6,-17 L15,-25" stroke="${GOLD}" stroke-width="1.6"/>` +
        `<path d="M-10,0 V-14 C-10,-20 10,-20 10,-14 V0 Z" fill="${COL[v.c]}" ${S(2)}/><path d="M-10,-6 H10" stroke="${CREAM}" stroke-width="2"/><rect x="-3" y="-21" width="6" height="4" rx="1.2" fill="${GOLD}" ${S(1.2)}/>` +
        `<path d="M-10,-14 C-17,-14 -17,-4 -10,-4" fill="none" ${S(3.6)}/><path d="M-10,-14 C-17,-14 -17,-4 -10,-4" fill="none" stroke="${COL[v.c]}" stroke-width="1.6"/>`;
    } };

  // ---------- the track ----------
  // the host: Baba the black bear (Toot Toot Rally's toot-toot is his little train). Lines as Rosie's, none longer
  const H = window.TEA_HOST;
  const HOST = {
    who: "baba", top: 42,
    hello: "Welcome to the kart track! Will you help me tidy the pits?",
    lines: {
      open: ["Toot toot! The pit lane's in a muddle. Tap anything that changed.", "The pits are in a muddle! Tap what changed."],
      back: (n) => [`Back on track! ${H.num(n)} more to tidy.`],
      more: (n) => (n === 1 ? "Just one more lap to go!" : `${H.num(n)} more to go!`),
      oops: [["Hmm, that looks just as it was. Have another look!", "Hmm, that looks just as it was."], ["Not that one. No need to race!"], ["That one's just as it was."]],
      hint: (w) => [`Psst! Something's different ${w}. See the little puff?`, `Psst! Look ${w}.`],
      nudge: (w) => [`No need to race. Maybe have a look ${w}.`, `No rush. Maybe look ${w}.`],
      win: ["All tidy! Thank you. The karts are all set for tomorrow.", "All tidy! Toot toot!"],
      tidy: ["All tidy!"] } };

  const ROS = T.rosieAt(56, 252, HOST.top);
  // the podium's three steps never change (the trophies stand on them)
  const STEP1 = [176, 168, 216, 198], STEP2 = [146, 180, 176, 198], STEP3 = [216, 186, 246, 198];
  function sky() {
    let s = `<rect width="366" height="200" fill="${SKY1}"/><path d="M-4,40 C70,30 150,46 230,36 C290,30 330,40 370,34 V200 H-4 Z" fill="${SKY2}"/>` +
      `<path d="M-4,76 C80,68 160,82 240,72 C300,66 340,74 370,70 V200 H-4 Z" fill="${SKY3}"/>`;
    // the crescent moon coming up, and soft dusk clouds
    const mc = T.nid("moon");
    s += `<clipPath id="${mc}"><circle cx="34" cy="32" r="13"/></clipPath><circle cx="34" cy="32" r="13" fill="#fbf1d6" ${S(1.8)}/><g clip-path="url(#${mc})"><circle cx="41" cy="27" r="12" fill="${SKY1}" ${S(1.8)}/></g>`;
    s += cloud(112, 16, 0.8) + cloud(252, 62, 0.7) + cloud(176, 74, 0.55);
    return s;
  }
  function hills() {
    return `<path d="M-4,118 C40,96 96,100 150,112 C200,96 262,92 300,106 C330,100 352,104 370,108 V200 H-4 Z" fill="${HILL}" ${S(2)}/>` +
      `<path d="M150,112 C186,122 228,120 262,122" fill="none" stroke="${HILL2}" stroke-width="2"/>` +
      // the little siding the tiny train is parked on
      `<path d="M152,131 H252" ${S(3.4)}/><path d="M152,131 H252" stroke="${K.WOOD2}" stroke-width="1.4"/>` +
      Array.from({ length: 9 }, (_, i) => `<rect x="${155 + i * 11.4}" y="130" width="4.4" height="4" rx="1" fill="${K.WOOD}" ${S(1)}/>`).join("") +
      `<path d="M-4,136 H370 V178 H-4 Z" fill="${VERGE}"/><path d="M-4,136 H370" ${S(2)}/>` +
      [[24, 150], [92, 160], [300, 146], [348, 162], [232, 154]].map(([x, y]) => `<path d="M${x - 4},${y} l2,-5 l2,5 l2,-6 l2,6" fill="none" stroke="${VERGE2}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  }
  // the pit garage: a cream building with a terracotta roof and one big open bay, its roll-up door pushed up
  function garage() {
    let s = `<rect x="272" y="76" width="98" height="122" fill="${GAR}" ${S(2.2)}/><rect x="284" y="98" width="86" height="100" fill="${BAY}" ${S(2)}/>`;
    s += `<path d="M284,150 H370" stroke="${BAY2}" stroke-width="2"/><path d="M284,174 H370" stroke="${BAY2}" stroke-width="1.6"/>`;
    s += `<rect x="284" y="98" width="86" height="11" fill="${GAR2}" ${S(1.8)}/><path d="M284,102.6 H370 M284,106 H370" stroke="${INK}" stroke-width=".9" opacity=".4"/>`;
    s += `<path d="M264,80 L272,66 H370 V80 Z" fill="${COL.terra}" ${S(2.2)}/><path d="M268,74 H370" stroke="#b5643f" stroke-width="1.6"/>`;
    s += `<rect x="276" y="118" width="4" height="70" rx="1.6" fill="${GAR2}"/>`;
    return s;
  }
  // the string of little lights across the track (they light up in the win)
  const WIRE = `<path d="M-4,84 Q66,96 129,86 M139,86 Q196,98 253,86 M263,86 Q316,96 370,84" fill="none" stroke="${INK}" stroke-width="1.3"/>`;
  // the finish arch: two posts and a cream beam with gold trim and painted stars (never changes)
  function arch() {
    const post = (x) => `<rect x="${x - 5}" y="40" width="10" height="160" rx="2" fill="${CREAM}" ${S(2.2)}/>` + [70, 104, 138, 172].map((y) => `<rect x="${x - 5}" y="${y}" width="10" height="10" fill="${COL.coral}" ${S(1.4)}/>`).join("") + `<rect x="${x - 8}" y="194" width="16" height="6" rx="2" fill="${K.WOOD}" ${S(1.8)}/>`;
    return post(134) + post(258) + `<rect x="122" y="30" width="148" height="18" rx="4" fill="${CREAM}" ${S(2.2)}/><path d="M126,44.4 H266" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/>` +
      [140, 170, 222, 252].map((x) => icon("star", x, 38.4, 9)).join("") + `<circle cx="196" cy="38.6" r="5" fill="${GOLD}" ${S(1.4)}/>`;
  }
  // the pit wall: cream panels with a burgundy-and-cream kerb along the top
  function pitwall() {
    let s = `<rect x="-4" y="174" width="276" height="24" fill="${WALL}" ${S(2)}/>`;
    for (let x = -4; x < 272; x += 16) s += `<rect x="${x}" y="170" width="${Math.min(16, 272 - x)}" height="6" fill="${((x + 4) / 16) % 2 ? CREAM : COL.coral}"/>`;
    s += `<rect x="-4" y="170" width="276" height="6" fill="none" ${S(1.8)}/>`;
    for (let x = 40; x < 272; x += 58) s += `<path d="M${x},178 V196" stroke="${WALL2}" stroke-width="1.6"/>`;
    return s;
  }
  // the podium: three walnut steps with gold, silver and bronze fronts
  function podium() {
    const step = ([x0, y0, x1], m, n) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${198 - y0}" rx="2" fill="${K.WOOD}" ${S(2)}/><rect x="${x0 + 4}" y="${y0 + 4}" width="${x1 - x0 - 8}" height="5" rx="2" fill="${METAL[m][0]}" ${S(1.2)}/>` +
      Array.from({ length: n }, (_, i) => icon("star", (x0 + x1) / 2 + (i - (n - 1) / 2) * 8, y0 + 17, 7.6)).join("");
    return step(STEP2, "silver", 2) + step(STEP3, "bronze", 1) + step(STEP1, "gold", 3);
  }
  function lane() {
    let s = `<rect x="0" y="198" width="366" height="62" fill="${TAR}"/><path d="M0,198 H366" ${S(2)}/>`;
    // the parking bays: short cream lines between the karts
    s += [146, 208, 270, 332].map((x) => `<path d="M${x},222 V258" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round"/>`).join("");
    s += `<path d="M140,220 H338" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="10 8"/>`;
    [[30, 210], [118, 252], [356, 214], [230, 214]].forEach(([x, y]) => s += `<ellipse cx="${x}" cy="${y}" rx="4" ry="1.6" fill="${TAR2}"/>`);
    return s;
  }

  // the karts that can park here: the racer's own, all low at the back so the row lines up
  const POOL = ["lion", "capy", "daisy", "skunky", "jingles", "leelee", "snowball", "hazel", "snowpig", "rosie", "pip", "gator", "lenteja", "tumble", "luigi", "pepper"];
  function layout(R) {
    const items = [], add = (o) => items.push(Object.assign({ v: {} }, o));
    const pick = (part) => R.pick(P[part].cols);
    add({ id: "stars", part: "rtstars", x: 88, y: 62, region: "sky" });
    add({ id: "bunt", part: "rtbunt", x: 62, y: 14, region: "sky", v: { c: pick("rtbunt") } });
    add({ id: "board", part: "rtboard", x: 318, y: 6, region: "board", v: { c: pick("rtboard"), ord: "a" } });
    add({ id: "flag", part: "rtflag", x: 196, y: 30, region: "arch", v: { c: pick("rtflag") } });
    add({ id: "check", part: "rtcheck", x: 196, y: 48, region: "arch", v: { c: pick("rtcheck") } });
    const lc = R.shuffle(P.rtlant.cols);
    add({ id: "lantL", part: "rtlant", x: 145, y: 48, region: "arch", group: "lanterns", v: { c: lc[0] } });
    add({ id: "lantR", part: "rtlant", x: 247, y: 48, region: "arch", group: "lanterns", v: { c: lc[1] } });
    add({ id: "train", part: "rttrain", x: 210, y: 131, region: "hill", v: { c: pick("rttrain") }, flip: R.next() < 0.5 });
    add({ id: "gold", part: "rttrophy", x: 196, y: 168, region: "podium", v: { m: "gold", k: "cup" } });
    add({ id: "silver", part: "rttrophy", x: 161, y: 180, region: "podium", v: { m: "silver", k: R.pick(["cup", "star"]) } });
    add({ id: "bronze", part: "rttrophy", x: 231, y: 186, region: "podium", v: { m: "bronze", k: R.pick(["cup", "star"]) } });
    add({ id: "lantG", part: "rtlant", x: 300, y: 80, region: "garage", v: { c: pick("rtlant") } });
    add({ id: "tools", part: "rttools", x: 338, y: 128, region: "garage", v: { c: pick("rttools") } });
    add({ id: "tyresG", part: "rttyres", x: 302, y: 197, region: "garage", v: { c: pick("rttyres") } });
    add({ id: "toolbox", part: "rttoolbox", x: 346, y: 197, region: "garage", v: { c: pick("rttoolbox"), open: R.next() < 0.6 } });
    add({ id: "lamp", part: "rtlamp", x: 117, y: 197, region: "lane", v: { c: pick("rtlamp") } });
    add({ id: "cones", part: "rtcones", x: 128, y: 240, region: "lane", v: { c: pick("rtcones") } });
    add({ id: "tyres", part: "rttyres", x: 348, y: 256, region: "lane", v: { c: pick("rttyres") } });
    const ks = R.shuffle(POOL);
    [177, 239, 301].forEach((x, i) => add({ id: "kart" + i, part: "rtkart", x, y: 256, region: "karts", v: { who: ks[i], alt: ks[3 + i] } }));
    return { items };
  }

  function draw(puz, which, o = {}) {
    return T.scenePic(puz, which, o, ({ all, rosie }) =>
      sky() + all("sky") + hills() + all("hill") + garage() + all("board") + WIRE + `<g class="mark-floor"></g>` +
      arch() + all("arch") + pitwall() + podium() + all("podium", "garage") + lane() + rosie + all("lane", "karts"));
  }

  // the win: the little train toots and puffs (step 4), twelve lights come on along the string over the track (step 5),
  // and the karts bounce in turn while the trophies sparkle and the flag waves (step 6). Stars, pennants and sparkles fall.
  const win = {
    swing: /^(lant|bunt|check)/,
    chime(k) {
      k.S.clock(0);
      const tr = k.svg.querySelector('.it[data-id="train"]');
      if (tr) {
        k.A(tr, [{ transform: "translateY(0)" }, { transform: "translateY(-4px)" }, { transform: "translateY(0)" }, { transform: "translateY(-4px)" }, { transform: "translateY(0)" }], { duration: 700 });
        const b = tr.getBBox(), cx = b.x + b.width * 0.62;
        [0, 260, 520].forEach((dl, i) => { const p = k.tmp(k.fx, cloud(cx + i * 4, b.y + 4, 0.4 + i * 0.1, 1.5)); k.box(p).style.transformOrigin = "50% 50%"; k.A(p, [{ transform: "translateY(4px) scale(.4)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "translateY(-24px) scale(1)", opacity: 0 }], { duration: 640, delay: dl, easing: "ease-out" }); });
      }
    },
    parade: { n: 12, x0: 14, x1: 352, y: 90, from: "up",
      draw: (x, i, full) => { const y = 84 + 12 * (1 - Math.pow(((x % 124) - 62) / 62, 2)) * 0.6; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0,0 V3" stroke="${INK}" stroke-width="1.2"/>${full ? `<circle cx="0" cy="8" r="6.6" fill="#f6e3a0" opacity=".7"/>` : ""}<ellipse cx="0" cy="8" rx="3.6" ry="4.4" fill="${full ? [COL.butter, "#e7a0aa", "#9fd0b4", "#f2c48a"][i % 4] : CREAM}" ${S(1.3)}/><rect x="-2.4" y="2.4" width="4.8" height="2.6" rx="1" fill="#4f4247"/></g>`; } },
    finale(k) {
      k.S.whistle(0);
      k.svg.querySelectorAll('.it[data-id^="kart"]').forEach((g, i) => k.A(g, [{ transform: "translateY(0)" }, { transform: "translateY(-7px)" }, { transform: "translateY(0)" }, { transform: "translateY(-3px)" }, { transform: "translateY(0)" }], { duration: 560, delay: i * 200 }));
      k.svg.querySelectorAll('.it[data-id="gold"], .it[data-id="silver"], .it[data-id="bronze"]').forEach((g, i) => {
        const b = g.getBBox(); [0, 240].forEach((dl, j) => { const n = k.tmp(k.fx, sparkle(b.x + b.width / 2 + (j ? 8 : -8), b.y + 2, 4 + j)); k.box(n).style.transformOrigin = "50% 50%"; k.A(n, [{ transform: "translateY(4px) scale(.3)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "translateY(-18px) scale(1)", opacity: 0 }], { duration: 640, delay: i * 180 + dl, easing: "ease-out" }); });
      });
      const f = k.svg.querySelector('.it[data-id="flag"]');
      if (f) { k.box(f).style.transformOrigin = "0% 100%"; k.A(f, [{ transform: "rotate(0deg)" }, { transform: "rotate(-6deg)" }, { transform: "rotate(5deg)" }, { transform: "rotate(-3deg)" }, { transform: "rotate(0deg)" }], { duration: 1100 }); }
    },
    bits: [sparkle(0, 0, 7, COL.butter, 1.5), `<path d="M-6,-5 H6 L0,7 Z" fill="${COL.coral}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`, `<path d="M-6,-5 H6 L0,7 Z" fill="${COL.sky}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`],
  };

  // Hard only: a few more small things to scan
  const extra = (R) => [
    { id: "stars2", part: "rtstars", x: 152, y: 110, region: "hill" },
    { id: "oil", part: "rtoil", x: 268, y: 197, region: "garage", v: { c: R.pick(P.rtoil.cols) }, flip: R.next() < 0.5 },
  ];

  T.addScene({ id: "kart", extra, name: "the kart track", short: "Kart track", tag: "the kart track", the: "the pit lane", word: "pit lane", layout, draw, win,
    fixed: [ROS.rosieBox, STEP1, STEP2, STEP3], rosie: ROS.rosie, rosieBox: ROS.rosieBox,
    regions: { sky: "up in the evening sky", board: "up at the scoreboard", arch: "up on the finish arch", hill: "up on the hill, by the little train", podium: "at the podium", garage: "in the pit garage", lane: "down on the pit lane", karts: "along the row of karts" },
    host: HOST });
})();
