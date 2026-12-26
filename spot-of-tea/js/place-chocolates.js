// Spot of Tea: the chocolate shop (Sweet Sleuth: Pudding's shop). The chocolate fountain on its little table, glass
// jars on the shelf, ribbon boxes and a cocoa tin, a gift box of truffles, a cake under a glass dome, and the counter's
// glass front full of Sweet Sleuth's chocolates with their little faces (js/truffles.js, a copy of Sweet Sleuth's own).
// Mabel minds the shop for Pudding.
(function () {
  "use strict";
  const T = window.TEA_SCENE, P = T.P, COL = T.COL, K = T.PAL, { S, tube, shadow, icon, sparkle, cloud, leaf } = T.art;
  const INK = K.INK, CREAM = K.CREAM, GOLD = K.GOLD, GOLD2 = K.GOLD2;
  const WALL = "#f1dfc6", WALL2 = "#e3cba9", PANEL = "#9b5f3f", PANEL2 = "#86502f", FLOOR = "#c99a68", FLOOR2 = "#b3845a", GLASS = "#e6f0ee",
    MILK = "#b97c4b", DARK = "#5e3624", WHITE = "#fbf0d9", BERRY = "#d75a4a", PINK = "#e7a0aa";
  // the chocolates (Sweet Sleuth's ten), each with its shell: a swap always goes to another shell, so it reads by shape and colour
  const SHELL = { rose: "w", coconut: "w", vanilla: "w", caramel: "m", hazelnut: "m", pbcup: "m", cherry: "d", mint: "d", pistachio: "d", orange: "d" };
  const TRUFS = Object.keys(SHELL);
  const TNAME = { rose: "rose water heart", coconut: "coconut snowball", vanilla: "vanilla bean", caramel: "salted caramel", hazelnut: "hazelnut praline", pbcup: "peanut butter cup", cherry: "cherry cordial", mint: "mint leaf", pistachio: "pistachio", orange: "candied orange" };
  // one chocolate, d across (about), standing on (cx, base); face: its little face
  const truf = (kind, cx, base, d, face) => { if (!kind || kind === "none" || !window.TEA_TRUF) return ""; const k = d / 40; return `<g transform="translate(${(cx - 30 * k).toFixed(2)} ${(base - 47 * k).toFixed(2)}) scale(${k.toFixed(3)})">${window.TEA_TRUF.inner(kind, !!face)}</g>`; };
  // three of a kind of shell apart, from the shuffled list
  const three = (R) => { const tr = R.shuffle(TRUFS), out = [tr[0]]; for (const t of tr) if (out.length < 3 && out.every((u) => SHELL[u] !== SHELL[t])) out.push(t); return out; };
  // one chocolate of a row swaps flavour (another shell, not one already in the row) or is gone
  const swaps = (it, keys) => {
    const out = [];
    for (const k of keys) {
      const now = it.v[k]; if (!now || now === "none") continue;
      out.push({ kind: "missing", subtle: true, to: { v: { [k]: "none" } }, say: `The ${TNAME[now]} is back!` });
      for (const t of TRUFS) if (SHELL[t] !== SHELL[now] && !keys.some((j) => it.v[j] === t)) out.push({ kind: "swap", subtle: true, to: { v: { [k]: t } }, say: `There's the ${TNAME[now]} I remember!` });
    }
    return out;
  };

  // ---------- the parts (all prefixed ch, for chocolate) ----------
  // a row of three chocolates with their little faces, on a lace doily in the counter's glass front
  P.chrow = { name: "row of chocolates", box: [-26, -21, 26, 1], noSize: true,
    draw(v) {
      return `<path d="M-25,0 H25" ${S(1.6)}/><path d="M-22,-1 q2.2,2.6 4.4,0 q2.2,2.6 4.4,0 q2.2,2.6 4.4,0 q2.2,2.6 4.4,0 q2.2,2.6 4.4,0 q2.2,2.6 4.4,0 q2.2,2.6 4.4,0 q2.2,2.6 4.4,0 q2.2,2.6 4.4,0 q2.2,2.6 4.4,0" fill="${CREAM}" stroke="${INK}" stroke-width=".9"/>` +
        truf(v.a, -16, -1, 17, true) + truf(v.b, 0, -1, 17, true) + truf(v.c, 16, -1, 17, true);
    },
    more(it) { return swaps(it, ["a", "b", "c"]); } };
  // the chocolate fountain: three gold tiers with chocolate pouring down, milk, dark or white (v.k)
  P.chfount = { name: "chocolate fountain", box: [-27, -74, 27, 1], kinds: ["milk", "dark", "white"], kindNoun: "chocolate fountain",
    kindSay: "The fountain is flowing with its own chocolate again.",
    details: [{ key: "tip", vals: [true, false], kind: "detail", bold: true, say: "The swirl is back on top of the fountain." }],
    draw(v) {
      const c = v.k === "dark" ? DARK : v.k === "white" ? WHITE : MILK, c2 = v.k === "white" ? "#e6d3ad" : v.k === "dark" ? "#46271a" : "#9a6238";
      const bowl = (y, w) => `<path d="M${-w},${y} H${w} C${w - 2},${y + 7} ${-w + 2},${y + 7} ${-w},${y} Z" fill="${GOLD}" ${S(1.9)}/><path d="M${-w + 2},${y} C${-w / 2},${y - 2.6} ${w / 2},${y - 2.6} ${w - 2},${y}" fill="${c}" ${S(1.4)}/>`;
      const curtain = (y0, y1, w) => `<path d="M${-w},${y0} C${-w - 1},${(y0 + y1) / 2} ${-w + 2},${y1 - 4} ${-w + 1},${y1} H${w - 1} C${w - 2},${y1 - 4} ${w + 1},${(y0 + y1) / 2} ${w},${y0} Z" fill="${c}" ${S(1.6)}/><path d="M${-w + 4},${y0 + 3} V${y1 - 3}" stroke="${CREAM}" stroke-width="1.4" stroke-linecap="round" opacity=".45"/>`;
      return shadow(46) + `<rect x="-14" y="-6" width="28" height="6" rx="2.4" fill="${GOLD}" ${S(1.8)}/>` + tube("M0,-6 V-66", GOLD2, 2.4, 5.6) +
        curtain(-22, -8, 23) + bowl(-24, 25) + curtain(-44, -27, 15) + bowl(-45, 17) + curtain(-62, -48, 9) + bowl(-62, 10.6) +
        (v.tip === false ? "" : `<path d="M-5,-64 C-6,-70 0,-71 1,-67 C2,-71 7,-69 5,-64 Z" fill="${c}" ${S(1.5)}/><circle cx="0" cy="-71" r="2.4" fill="${BERRY}" ${S(1.2)}/>`) +
        `<path d="M-23,-10 C-22,-16 -20,-20 -18,-22" fill="none" stroke="${c2}" stroke-width="1.2" opacity=".6"/>`;
    } };
  // a plate of strawberries dipped in chocolate
  P.chberry = { name: "plate of strawberries", box: [-16, -20, 16, 1], noun: "strawberries",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three dipped strawberries are back on the plate." }],
    draw(v) {
      const sb = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0,7 C-6,4 -6.4,-3 -4.4,-5 C-2,-7 2,-7 4.4,-5 C6.4,-3 6,4 0,7 Z" fill="${BERRY}" ${S(1.5)}/><path d="M-5.2,0.6 C-5,4 -3,5.6 0,7 C3,5.6 5,4 5.2,0.6 C2,2.4 -2,2.4 -5.2,0.6 Z" fill="${DARK}" ${S(1.2)}/><path d="M-3.6,-5.4 L-1,-8 L0,-5.6 L1.6,-8 L3.6,-5.4 Z" fill="${K.GRN2}" ${S(1)}/><circle cx="-1.6" cy="-2" r=".7" fill="${CREAM}"/><circle cx="1.8" cy="-1" r=".7" fill="${CREAM}"/></g>`;
      return `<ellipse cx="0" cy="-2" rx="15" ry="3.4" fill="#fffdf8" ${S(1.6)}/>` + sb(-7, -10, -16) + (v.n === 2 ? "" : sb(0, -12, 0)) + sb(7, -10, 16);
    } };
  // a glass jar of chocolates on the shelf, with a coloured lid and a heart label
  P.chjar = { name: "jar of chocolates", box: [-15, -46, 15, 1], cols: ["coral", "butter", "sage", "sky"], colName: { coral: "burgundy", sky: "navy" }, noun: "jar's lid",
    details: [{ key: "kn", vals: [true, false], kind: "detail", say: "The jar has its knob back." }, { key: "lb", vals: [true, false], kind: "detail", say: "The jar has its heart label again." }],
    draw(v) {
      const c = COL[v.c];
      return `<path d="M-12,-34 C-14,-34 -14,-30 -12,-28 V-4 C-12,-1 -10,0 -7,0 H7 C10,0 12,-1 12,-4 V-28 C14,-30 14,-34 12,-34 Z" fill="${GLASS}" ${S(2)}/>` +
        truf(v.t, -5, -2, 11) + truf(v.t, 5, -2, 11) + truf(v.t, 0, -13, 11) + truf(v.t, -5, -24, 10) + truf(v.t, 5, -24, 10) +
        (v.lb === false ? "" : `<path d="M0,-6.6 C-7,-10.6 -6.4,-16 -3.2,-16 C-1.6,-16 -.6,-15 0,-13.8 C.6,-15 1.6,-16 3.2,-16 C6.4,-16 7,-10.6 0,-6.6 Z" fill="${PINK}" ${S(1.4)}/>`) +
        `<path d="M-8.6,-28 V-9" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>` +
        `<rect x="-13.4" y="-38" width="26.8" height="5.4" rx="2.4" fill="${c}" ${S(1.8)}/>` + (v.kn === false ? "" : `<circle cx="0" cy="-41.4" r="4.4" fill="${GOLD}" ${S(1.6)}/>`);
    },
    more(it) { const now = it.v.t; return TRUFS.filter((t) => SHELL[t] !== SHELL[now]).map((t) => ({ kind: "swap", to: { v: { t } }, noun: "jar", say: `The jar of ${TNAME[now]}s is back!` })); } };
  // two round ribbon boxes, stacked, each tied with a ribbon
  P.chhat = { name: "ribbon boxes", box: [-20, -38, 20, 1], cols: ["coral", "butter", "sky", "cream"], colName: { coral: "pink", sky: "navy" }, noun: "top ribbon box",
    details: [{ key: "bow", vals: [true, false], kind: "detail", say: "The top box has its bow again." }, { key: "n", vals: [2, 1], kind: "count", bold: true, say: "The ribbon boxes are stacked two high again." }],
    draw(v) {
      const c = v.c === "coral" ? PINK : COL[v.c], rib = v.c === "coral" ? COL.coral : v.c === "butter" ? COL.coral : GOLD;
      const rnd = (y, w, h, col, r2) => `<path d="M${-w},${y - h} V${y - 2} C${-w},${y + 1.6} ${w},${y + 1.6} ${w},${y - 2} V${y - h} Z" fill="${col}" ${S(1.8)}/><ellipse cx="0" cy="${y - h}" rx="${w}" ry="3.4" fill="${col}" ${S(1.6)}/><path d="M0,${y - h + 3} V${y + 0.6}" stroke="${r2}" stroke-width="3"/>`;
      const two = v.n !== 1, top = two ? -17 : 0;
      return rnd(0, 18, 14, PINK === c ? "#f3d1c8" : "#e9c08f", COL.coral) + (two ? rnd(-17, 13, 13, c, rib) : "") +
        (v.bow === false ? "" : `<g transform="translate(0 ${top - (two ? 13 : 14) - 1})"><path d="M0,0 L-8,-5 L-8,4 Z M0,0 L8,-5 L8,4 Z" fill="${two ? rib : COL.coral}" ${S(1.4)}/><circle cx="0" cy="-0.4" r="2.2" fill="${two ? rib : COL.coral}" ${S(1.2)}/></g>`);
    } };
  // a ribbon garland strung under the ceiling, with little bows
  P.chgarl = { name: "ribbon garland", box: [-62, -2, 62, 24], cols: ["coral", "sky", "sage"], colName: { coral: "burgundy", sky: "navy" }, noun: "garland's bows",
    details: [{ key: "n", vals: [5, 4], kind: "count", say: "All five bows are back on the garland." }],
    draw(v) {
      const c = COL[v.c], sw = (t) => 16 * 4 * t * (1 - t);
      let s = `<path d="M-60,0 Q0,32 60,0" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M-60,0 Q0,32 60,0" fill="none" stroke="${GOLD}" stroke-width="2.2" stroke-linecap="round"/>`;
      for (let i = 0; i < 5; i++) {
        if (v.n === 4 && i === 3) continue;
        const t = (i + 0.5) / 5, x = -60 + 120 * t, y = sw(t);
        s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0,0 L-8,-5 L-8,5 Z M0,0 L8,-5 L8,5 Z" fill="${c}" ${S(1.4)}/><path d="M-1,1 L-4,8 M1,1 L4,8" ${S(2.6)}/><path d="M-1,1 L-4,8 M1,1 L4,8" stroke="${c}" stroke-width="1.2"/><circle r="2.4" fill="${c}" ${S(1.2)}/></g>`;
      }
      return s;
    } };
  // an open gift box of truffles: the lid leaning behind it, three chocolates in their papers
  P.chgift = { name: "gift box of truffles", box: [-24, -30, 24, 1], cols: ["coral", "sky", "sage", "butter"], colName: { coral: "burgundy", sky: "navy" }, noun: "gift box's lid",
    draw(v) {
      const c = COL[v.c];
      return `<path d="M-20,-12 L-16,-30 H18 L22,-12 Z" fill="${c}" ${S(1.9)}/><path d="M1,-30 L3,-12" stroke="${GOLD}" stroke-width="3"/>` +
        `<path d="M-19,-9 q3.17,-3 6.33,0 q3.17,-3 6.33,0 q3.17,-3 6.33,0 q3.17,-3 6.33,0 q3.17,-3 6.33,0 q3.17,-3 6.33,0" fill="#a8703f" ${S(1)}/>` +
        truf(v.a, -14, -6, 15) + truf(v.b, 0, -6, 15) + truf(v.d, 14, -6, 15) +
        `<rect x="-22" y="-9" width="44" height="9" rx="2" fill="${c}" ${S(1.9)}/><path d="M-22,-4.6 H22" stroke="${GOLD}" stroke-width="2"/>`;
    },
    more(it) { return swaps(it, ["a", "b", "d"]).filter((o) => o.kind !== "missing"); } };
  // a stack of chocolate bars in coloured wrappers, the top one's foil peeking out
  P.chbars = { name: "stack of chocolate bars", box: [-19, -24, 19, 1], cols: ["coral", "sky", "sage", "butter"], colName: { coral: "burgundy", sky: "navy" }, noun: "top bar's wrapper", slide: true,
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "The chocolate bars are stacked three high again." }],
    draw(v) {
      const bar = (y, col, w) => `<rect x="${-w}" y="${y - 7}" width="${w * 2}" height="7" rx="1.6" fill="${col}" ${S(1.7)}/><rect x="${-w / 3}" y="${y - 7}" width="${(w * 2) / 3}" height="7" fill="${CREAM}" ${S(1.2)}/>`;
      const n3 = v.n !== 2, top = n3 ? -14 : -7;
      return shadow(34) + bar(0, COL.terra === COL[v.c] ? COL.sky : "#a8703f", 17) + (n3 ? bar(-7, COL.cream === COL[v.c] ? COL.coral : COL.sage === COL[v.c] ? COL.butter : COL.sage, 16) : "") +
        `<path d="M10,${top - 6} L17,${top - 12} L18,${top - 5} Z" fill="${GOLD}" ${S(1.3)}/>` + bar(top, COL[v.c], 15);
    } };
  // a chocolate cake on a stand, under a glass dome
  P.chdome = { name: "cake dome", box: [-18, -38, 18, 1], noun: "cake",
    details: [{ key: "gl", vals: [true, false], kind: "detail", bold: true, say: "The glass dome is back over the cake." }, { key: "sl", vals: [false, true], kind: "count", say: "The cake has all its slices again." }],
    draw(v) {
      const cake = v.sl ? `<path d="M-11,-9 V-20 H1 L1,-9 Z" fill="${DARK}" ${S(1.7)}/><path d="M1,-20 L11,-17 V-9 L1,-9 Z" fill="${MILK}" ${S(1.5)}/><path d="M-11,-20 C-11,-23 1,-23 1,-20" fill="${DARK}" ${S(1.5)}/>`
        : `<rect x="-11" y="-20" width="22" height="11" rx="2" fill="${DARK}" ${S(1.7)}/><path d="M-11,-20 C-11,-24 11,-24 11,-20" fill="${DARK}" ${S(1.5)}/><path d="M-11,-15 H11" stroke="${MILK}" stroke-width="1.8"/>`;
      return `<rect x="-10" y="-4" width="20" height="4" rx="1.6" fill="${GOLD}" ${S(1.5)}/><path d="M-2.4,-4 V-8 H2.4 V-4" fill="${GOLD}" ${S(1.3)}/><rect x="-15" y="-10" width="30" height="3" rx="1.4" fill="#fffdf8" ${S(1.4)}/>` +
        cake + `<circle cx="-4" cy="-24.6" r="3.4" fill="${BERRY}" ${S(1.3)}/><path d="M-4,-27.6 q1,-3 3.6,-3.6" fill="none" ${S(1)}/>` +
        (v.gl === false ? "" : `<path d="M-14,-8.4 C-15,-24 -10,-32 0,-32 C10,-32 15,-24 14,-8.4" fill="${GLASS}" fill-opacity=".45" ${S(1.8)}/><circle cx="0" cy="-34.6" r="2.8" fill="${GOLD}" ${S(1.3)}/>` +
        `<path d="M-9,-14 C-9.6,-20 -7,-26 -3,-28" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`);
    } };
  // a gift box with a big bow, and a little one on top
  P.chgifts = { name: "gift boxes", box: [-20, -40, 20, 1], cols: ["coral", "sky", "sage", "butter"], colName: { coral: "burgundy", sky: "navy" }, noun: "big gift box", gone: true,
    details: [{ key: "bow", vals: [true, false], kind: "detail", say: "The gift box has its big bow again." }, { key: "n", vals: [2, 1], kind: "count", say: "The little gift box is back on top." }],
    draw(v) {
      const c = COL[v.c], rib = v.c === "butter" ? COL.coral : GOLD;
      return shadow(36) + `<rect x="-16" y="-22" width="32" height="22" rx="2" fill="${c}" ${S(2)}/><path d="M0,-22 V0" stroke="${rib}" stroke-width="3.4"/><rect x="-17.4" y="-24" width="34.8" height="6" rx="2" fill="${c}" ${S(1.7)}/>` +
        (v.n === 1 ? (v.bow === false ? "" : `<g transform="translate(0 -24)"><path d="M0,0 L-11,-7 L-11,5 Z M0,0 L11,-7 L11,5 Z" fill="${rib}" ${S(1.5)}/><circle cx="0" cy="-0.4" r="3" fill="${rib}" ${S(1.3)}/></g>`)
          : `<rect x="-9" y="-36" width="18" height="12" rx="1.6" fill="${CREAM}" ${S(1.7)}/><path d="M0,-36 V-24" stroke="${COL.coral}" stroke-width="2.4"/>` + (v.bow === false ? "" : `<g transform="translate(0 -36)"><path d="M0,0 L-8,-5 L-8,4 Z M0,0 L8,-5 L8,4 Z" fill="${COL.coral}" ${S(1.4)}/><circle cx="0" cy="-0.4" r="2.2" fill="${COL.coral}" ${S(1.2)}/></g>`));
    } };
  // a sack of cocoa beans with a cocoa pod leaning on it
  P.chsack = { name: "sack of cocoa beans", box: [-19, -36, 19, 1], lop: true, noun: "cocoa sack", gone: true,
    details: [{ key: "pod", vals: [true, false], kind: "detail", bold: true, say: "The cocoa pod is back by the sack." }],
    draw(v) {
      let beans = ""; [[-6, -25], [0, -27], [6, -25], [-3, -22], [4, -22]].forEach(([x, y]) => beans += `<ellipse cx="${x}" cy="${y}" rx="3" ry="2" fill="${PANEL2}" ${S(1)}/>`);
      return shadow(32) + `<path d="M-13,0 C-16,-10 -14,-19 -11,-23 C-6,-27 6,-27 11,-23 C14,-19 16,-10 13,0 Z" fill="${K.BURLAP}" ${S(2)}/>` + beans +
        `<path d="M-11,-23 C-6,-19 6,-19 11,-23" fill="none" stroke="${K.BURLAP2}" stroke-width="1.6"/><path d="M-7,-10 H7" stroke="${K.BURLAP2}" stroke-width="1.6"/>` +
        (v.pod === false ? "" : `<g transform="translate(13 -1) rotate(-20)"><ellipse cx="0" cy="-9" rx="5.4" ry="10" fill="#d08a3c" ${S(1.6)}/><path d="M0,-18 V0 M-3,-16 C-4,-10 -4,-6 -2.6,-1 M3,-16 C4,-10 4,-6 2.6,-1" fill="none" stroke="${INK}" stroke-width=".9" opacity=".5"/></g>`);
    } };
  // a tall glass jar of foil-wrapped chocolates on the floor
  P.chbig = { name: "jar of wrapped chocolates", box: [-16, -40, 16, 1], cols: ["coral", "sky", "sage"], colName: { coral: "burgundy", sky: "navy" }, noun: "big jar's lid",
    details: [{ key: "n", vals: [5, 4], kind: "count", say: "The big jar is full of wrapped chocolates again." }],
    draw(v) {
      const wr = (x, y, col) => `<g transform="translate(${x} ${y})"><path d="M-5,0 L-8,-3 V3 Z M5,0 L8,-3 V3 Z" fill="${col}" ${S(1)}/><ellipse rx="5" ry="3.6" fill="${col}" ${S(1.2)}/></g>`;
      const ws = [[-5, -7, GOLD], [5, -7, COL.coral], [0, -14, COL.sky], [-5, -21, COL.sage], [5, -21, GOLD]].slice(0, v.n === 4 ? 4 : 5);
      return shadow(30) + `<path d="M-13,-30 C-15,-30 -15,-26 -13,-24 V-4 C-13,-1 -11,0 -8,0 H8 C11,0 13,-1 13,-4 V-24 C15,-26 15,-30 13,-30 Z" fill="${GLASS}" ${S(2)}/>` +
        ws.map(([x, y, c]) => wr(x, y, c)).join("") + `<path d="M-9,-24 V-8" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>` +
        `<rect x="-14.4" y="-34" width="28.8" height="5.4" rx="2.4" fill="${COL[v.c]}" ${S(1.8)}/><circle cx="0" cy="-36.6" r="3.2" fill="${GOLD}" ${S(1.5)}/>`;
    } };
  // a basket of wrapped bonbons under the fountain's table
  P.chbasket = { name: "basket of bonbons", box: [-20, -26, 20, 1], noun: "basket of bonbons", lop: true,
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three bonbons are back in the basket." }],
    draw(v) {
      const bb = (x, y, col) => `<g transform="translate(${x} ${y})"><path d="M-6,0 L-10,-4 V4 Z M6,0 L10,-4 V4 Z" fill="${col}" ${S(1.2)}/><circle r="6" fill="${col}" ${S(1.5)}/><circle cx="-2" cy="-2" r="1.6" fill="${CREAM}" opacity=".7"/></g>`;
      return shadow(36) + bb(-9, -13, GOLD) + (v.n === 2 ? "" : bb(0, -17, PINK)) + bb(9, -13, COL.sage) +
        `<path d="M-16,-11 L-13,0 H13 L16,-11 Z" fill="#d9b072" ${S(2)}/><path d="M-14.4,-6 H14.4" stroke="#b98c52" stroke-width="1.5"/>` +
        `<g transform="translate(-14 -9)"><path d="M0,0 L-5,-3.6 V3.6 Z M0,0 L5,-3.6 V3.6 Z" fill="${COL.coral}" ${S(1.2)}/><circle r="1.8" fill="${COL.coral}" ${S(1)}/></g>`;
    } };
  // a little heart-shaped chocolate box on the wall shelf (Hard only)
  P.chheart = { name: "heart box", box: [-16, -22, 16, 1], cols: ["coral", "butter", "sky"], colName: { coral: "burgundy", sky: "navy" }, noun: "heart box",
    draw(v) {
      return `<path d="M0,0 C-20,-9 -17,-22 -8,-22 C-4,-22 -1.4,-19.6 0,-17 C1.4,-19.6 4,-22 8,-22 C17,-22 20,-9 0,0 Z" fill="${COL[v.c]}" ${S(2)}/>` +
        `<path d="M0,-4.4 C-12,-10 -10,-17.6 -5,-17.6 C-2.6,-17.6 -1,-16 0,-14.4 C1,-16 2.6,-17.6 5,-17.6 C10,-17.6 12,-10 0,-4.4 Z" fill="none" stroke="${GOLD}" stroke-width="1.6"/>`;
    } };

  // ---------- the shop ----------
  // the host: Mabel the mouse, minding Pudding's chocolate shop. Lines as Rosie's (see hosts.js), none longer than hers
  const H = window.TEA_HOST;
  const HOST = {
    who: "mabel", top: 8.4,
    hello: "Welcome to the chocolate shop! Will you help me tidy it up?",
    lines: {
      open: ["Oh my, Pudding's shop is in a muddle! Tap anything that changed.", "The shop's in a muddle! Tap what changed."],
      back: (n) => [`Welcome back! ${H.num(n)} more to tidy.`],
      more: (n) => (n === 1 ? "Just one more to tidy." : `${H.num(n)} more to tidy.`),
      oops: [["Hmm, that looks just as it was. Have another look!", "Hmm, that looks just as it was."], ["Not that one. No rush at all."], ["That one's just as it was."]],
      hint: (w) => [`Psst! Something's different ${w}. See the little puff?`, `Psst! Look ${w}.`],
      nudge: (w) => [`No rush at all. Maybe have a look ${w}.`, `No rush. Maybe look ${w}.`],
      win: ["All tidy! Thank you. Pudding will be so pleased!", "All tidy! Chocolate time!"],
      tidy: ["All tidy!"] } };

  const ROS = T.rosieAt(304, 252, HOST.top);
  function room() {
    let s = `<rect width="366" height="210" fill="${WALL}"/>`;
    [[96, 112], [24, 140], [262, 22], [356, 108], [100, 40]].forEach(([x, y]) => s += `<path d="M${x},${y - 3.5} l3.5,3.5 l-3.5,3.5 l-3.5,-3.5 Z" fill="${WALL2}"/>`);
    s += `<rect x="-4" y="-4" width="374" height="9" fill="${K.WOOD_D}" ${S(2)}/>`;
    return s;
  }
  // a slim gold-bracketed ledge under the jar shelf, where the win's chocolates line up
  const ledge = () => `<path d="M122,103 v4 l5,-4 M238,103 v4 l-5,-4" fill="${GOLD}" ${S(1.3)}/><rect x="114" y="100" width="132" height="4.4" rx="2" fill="${K.WOOD2}" ${S(1.6)}/>`;
  const shelf = (x0, x1, y) => `<path d="M${x0 + 6},${y + 6} v6 l7,-6 M${x1 - 6},${y + 6} v6 l-7,-6" fill="${K.WOOD}" ${S(1.6)}/><rect x="${x0}" y="${y}" width="${x1 - x0}" height="6.4" rx="2.6" fill="${K.WOOD2}" ${S(1.9)}/>`;
  // the fountain's little round table with a lace cloth
  function table() {
    let lace = "M10,170"; for (let i = 0; i < 9; i++) lace += ` q5.33,7 10.67,0`;
    return `<path d="M24,170 V246 M88,170 V246" ${S(6)}/><path d="M24,170 V246 M88,170 V246" stroke="${K.WOOD}" stroke-width="2.6"/><rect x="18" y="242" width="12" height="5" rx="2" fill="${K.WOOD_D}" ${S(1.4)}/><rect x="82" y="242" width="12" height="5" rx="2" fill="${K.WOOD_D}" ${S(1.4)}/>` +
      `<path d="${lace} V164 H10 Z" fill="${CREAM}" ${S(1.6)}/><rect x="6" y="160" width="100" height="8" rx="3" fill="${K.WOOD}" ${S(2.2)}/>`;
  }
  // the counter: a chocolate-brown front with a glass display, two shelves of chocolates inside, a walnut top
  function counter() {
    return `<rect x="110" y="150" width="140" height="60" fill="${PANEL}" ${S(2.2)}/><rect x="118" y="157" width="124" height="50" rx="4" fill="${GLASS}" ${S(1.8)}/>` +
      `<path d="M120,183.4 H240 M120,207 H240" ${S(2.6)}/><path d="M120,183.4 H240" stroke="${GOLD}" stroke-width="1.2"/>` +
      `<rect x="106" y="145" width="148" height="8" rx="3" fill="${K.WOOD}" ${S(2.2)}/>`;
  }
  const counterGlass = () => `<path d="M124,176 L134,162 M126,200 L142,186" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`;
  // the arched window on the right wall: the town after dark, with the moon
  function windowArt() {
    const c = T.nid("chw");
    let s = `<path d="M264,128 V40 C264,14 344,14 344,40 V128 Z" fill="${K.WOOD}" ${S(2.2)}/><clipPath id="${c}"><path d="M270,124 V42 C270,22 338,22 338,42 V124 Z"/></clipPath>`;
    s += `<g clip-path="url(#${c})"><rect x="264" y="14" width="80" height="114" fill="#5d5a86"/><circle cx="318" cy="44" r="7" fill="#fbf1d6" ${S(1.4)}/>` + sparkle(286, 50, 2.6, "#fbe7a6", 1) + sparkle(326, 70, 2.2, "#fbe7a6", 1) +
      `<path d="M264,110 C290,102 310,108 344,100 V128 H264 Z" fill="#4a4872"/></g><path d="M270,124 V42 C270,22 338,22 338,42 V124 Z" fill="none" ${S(1.8)}/><path d="M304,22 V124" ${S(3.4)}/><path d="M304,22 V124" stroke="${K.WOOD}" stroke-width="1.4"/>` +
      `<rect x="258" y="127" width="92" height="7" rx="2.6" fill="${K.WOOD2}" ${S(2)}/>`;
    return s;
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
    const cast = (window.TEA_FRIENDS || {}).order || [];
    add({ id: "garland", part: "chgarl", x: 180, y: 6, region: "top", v: { c: pick("chgarl") } });
    add({ id: "portrait", part: "cportrait", x: 54, y: 12, region: "left", v: { who: cast.includes("snowball") && R.next() < 0.6 ? "snowball" : cast.length ? R.pick(cast) : "" } });
    add({ id: "fount", part: "chfount", x: 44, y: 160, region: "left", v: { k: R.pick(["milk", "dark", "white"]) } });
    add({ id: "berry", part: "chberry", x: 87, y: 160, region: "left", v: {} });
    const jc = R.shuffle(P.chjar.cols), jt = three(R);
    [136, 180, 224].forEach((x, i) => add({ id: "jar" + i, part: "chjar", x, y: 76, region: "shelf", group: "jars", v: { c: jc[i], t: jt[i] } }));
    const g = three(R);
    add({ id: "gift", part: "chgift", x: 136, y: 145, region: "counter", v: { c: pick("chgift"), a: g[0], b: g[1], d: g[2] } });
    add({ id: "bars", part: "chbars", x: 181, y: 145, region: "counter", v: { c: pick("chbars") } });
    add({ id: "dome", part: "chdome", x: 225, y: 145, region: "counter", v: {} });
    [[150, 182, "rowTL"], [210, 182, "rowTR"], [150, 206, "rowBL"], [210, 206, "rowBR"]].forEach(([x, y, id]) => { const t = three(R); add({ id, part: "chrow", x, y, region: "case", v: { a: t[0], b: t[1], c: t[2] } }); });
    add({ id: "hat", part: "chhat", x: 284, y: 128, region: "right", v: { c: pick("chhat") } });
    add({ id: "tin", part: "tin", x: 328, y: 128, region: "right", v: { c: R.pick(P.tin.cols), m: R.pick(["leaf", "flower", "star", "heart"]), sq: R.next() < 0.4 } });
    add({ id: "basket", part: "chbasket", x: 56, y: 252, region: "floorL", v: {}, flip: R.next() < 0.5 });
    add({ id: "gifts", part: "chgifts", x: 130, y: 252, region: "floor", v: { c: pick("chgifts") } });
    add({ id: "sack", part: "chsack", x: 180, y: 252, region: "floor", v: {}, flip: R.next() < 0.5 });
    add({ id: "big", part: "chbig", x: 228, y: 252, region: "floor", v: { c: pick("chbig") } });
    return { items };
  }

  function draw(puz, which, o = {}) {
    return T.scenePic(puz, which, o, ({ all, rosie }) =>
      room() + windowArt() + shelf(112, 248, 76) + ledge() + all("top", "shelf") + shelf(30, 80, 84) + table() + all("left") + counter() + all("case") + counterGlass() + all("counter", "right") +
      floor() + `<g class="mark-floor"></g>` + rosie + all("floor", "floorL"));
  }

  // the win: the fountain bubbles over (step 4), twelve sleepy chocolates slide in along the ledge and wake up, faces and
  // all (step 5), and the chocolates in the counter hop while the garland and the portrait swing (step 6).
  const win = {
    swing: /^(garland|portrait)/,
    chime(k) {
      k.S.clock(0);
      const f = k.svg.querySelector('.it[data-id="fount"]');
      if (f) {
        k.box(f).style.transformOrigin = "50% 100%";
        k.A(f, [{ transform: "scale(1)" }, { transform: "scale(1.04, .97)" }, { transform: "scale(.98, 1.03)" }, { transform: "scale(1)" }], { duration: 700 });
        const b = f.getBBox(), cx = b.x + b.width / 2;
        [[-10, 0], [10, 220], [0, 440]].forEach(([dx, dl]) => { const n = k.tmp(k.fx, sparkle(cx + dx, b.y + 6, 5)); k.box(n).style.transformOrigin = "50% 50%"; k.A(n, [{ transform: "translateY(4px) scale(.3)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "translateY(-18px) scale(1)", opacity: 0 }], { duration: 620, delay: dl, easing: "ease-out" }); });
      }
    },
    parade: { n: 12, x0: 121, x1: 239, y: 100, from: "left",
      draw: (x, i, full) => truf(TRUFS[i % TRUFS.length], x, 100.4, 11.4, full) },
    finale(k) {
      k.S.whistle(0);
      k.svg.querySelectorAll('.it[data-id^="row"], .it[data-id="gift"], .it[data-id^="jar"], .it[data-id="big"]').forEach((g, i) => k.A(g, [{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }, { transform: "translateY(-3px)" }, { transform: "translateY(0)" }], { duration: 560, delay: i * 100 }));
      const d = k.svg.querySelector('.it[data-id="dome"]');
      if (d) { const b = d.getBBox(); [0, 300].forEach((dl, i) => { const n = k.tmp(k.fx, sparkle(b.x + b.width / 2 + (i ? 9 : -9), b.y, 4 + i)); k.box(n).style.transformOrigin = "50% 50%"; k.A(n, [{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1)", opacity: 1, offset: 0.4 }, { transform: "scale(.6)", opacity: 0 }], { duration: 620, delay: dl }); }); }
    },
    bits: [`<circle r="6.4" fill="${MILK}" stroke="${INK}" stroke-width="1.5"/><path d="M-3.4,-2 q3.4,-2.6 6.8,0" fill="none" stroke="${WHITE}" stroke-width="1.4" stroke-linecap="round"/>`,
      `<path d="M0,6 C-9,0 -8,-6 -4,-6 C-2,-6 -.8,-5 0,-3.4 C.8,-5 2,-6 4,-6 C8,-6 9,0 0,6 Z" fill="${COL.coral}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`, sparkle(0, 0, 7, COL.butter, 1.5)],
  };

  // Hard only: a few more small things to scan
  const extra = (R) => [
    { id: "heart", part: "chheart", x: 55, y: 84, region: "left", v: { c: R.pick(P.chheart.cols) } },
  ];

  T.addScene({ id: "chocolates", extra, name: "the chocolate shop", short: "Chocolate", tag: "the chocolates", the: "the chocolate shop", word: "chocolate shop", layout, draw, win,
    fixed: [ROS.rosieBox], rosie: ROS.rosie, rosieBox: ROS.rosieBox,
    regions: { top: "up by the ceiling", left: "by the chocolate fountain", shelf: "on the jar shelf", counter: "on the counter", case: "in the counter's glass front", right: "by the window", floor: "down on the floor", floorL: "under the fountain's table" },
    host: HOST });
})();
