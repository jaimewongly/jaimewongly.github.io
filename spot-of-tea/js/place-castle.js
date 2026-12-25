// Spot of Tea: the castle hall (the town's castle, where the chess, cards and gems games live). Lion stands on the
// royal runner in front of the throne. Same parts registry, puzzle maker and fairness rules as the tea shop.
(function () {
  "use strict";
  const T = window.TEA_SCENE, P = T.P, COL = T.COL, K = T.PAL, { S, tube, shadow, icon, sparkle, leaf, cloud } = T.art;
  const INK = K.INK, CREAM = K.CREAM, GOLD = K.GOLD, GOLD2 = K.GOLD2;
  const STONE = "#efe3c8", STONE2 = "#e0cfab", STONE3 = "#d3bd93", FLOOR = "#dcc69d", FLOOR2 = "#c7ad80", IRON = "#6d5a52";
  const flame = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,-8.5 C3.4,-4.6 3.8,-1.4 0,1 C-3.8,-1.4 -3.4,-4.6 0,-8.5 Z" fill="${COL.butter}" ${S(1.3 / k)}/><ellipse cx="0" cy="-1.6" rx="1.3" ry="2.1" fill="${COL.terra}"/></g>`;
  const candle = (x, base, h, lit = true, w = 4.6, fk = 0.78) => `<rect x="${x - w / 2}" y="${base - h}" width="${w}" height="${h}" rx="1.2" fill="${CREAM}" ${S(1.4)}/>` +
    (lit ? flame(x, base - h - 1.5, fk) : `<path d="M${x},${base - h} v-2.4" ${S(1.2)}/>`);
  // the emblems on the banners and the shield: a crown, or a house icon
  const crown = (x, y, k = 1, f = GOLD) => `<path d="M${x - 7 * k},${y + 4 * k} L${x - 7.6 * k},${y - 3.6 * k} L${x - 3.4 * k},${y - 0.4 * k} L${x},${y - 5.6 * k} L${x + 3.4 * k},${y - 0.4 * k} L${x + 7.6 * k},${y - 3.6 * k} L${x + 7 * k},${y + 4 * k} Z" fill="${f}" ${S(1.3)}/>`;
  const emblem = (m, x, y, sz) => (m === "crown" ? crown(x, y + 1, sz / 15) : m === "sparkle" ? sparkle(x, y, sz * 0.36, COL.butter, 1.2) : icon(m, x, y, sz));
  const EMB = { crown: "crown", star: "star", flower: "flower", heart: "heart" };
  const embSay = (noun) => (from) => `The ${noun} has its ${EMB[from] || "own"} back.`;

  // ---------- the parts (all prefixed c, for castle) ----------
  // an arched stained-glass window in a stone surround: diamond lattice panes, a round medallion in the middle.
  // Anchor: the middle of the sill's bottom edge.
  P.cwin = { name: "stained-glass window", box: [-25, -96, 25, 0], cols: ["coral", "sky", "sage", "butter"], noun: "glass in the window's middle",
    details: [{ key: "m", vals: ["flower", "star", "heart"], kind: "swap", say: "The window has its own picture in the middle again." },
      { key: "rows", vals: ["gold", "rose"], kind: "pattern", say: "The little glass panes are their own colours again." }],
    draw(v) {
      const c = T.nid("cw"), glass = "M-17,-8 V-66 C-17,-77 -9,-84 0,-84 C9,-84 17,-77 17,-66 V-8 Z";
      const rows = v.rows === "rose" ? ["#e2a6ae", "#cfdde6", "#e8d8c2"] : ["#f2d98f", "#cfdde6", "#e8d8c2"];
      let d = ""; for (let j = 0; j < 17; j++) for (let i = -3; i <= 3; i++) {
        const x = i * 9 + (j % 2) * 4.5, y = -6 - j * 5.4;
        d += `<path d="M${x},${y - 5.4} L${x + 4.5},${y} L${x},${y + 5.4} L${x - 4.5},${y} Z" fill="${rows[j % 3]}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`;
      }
      return `<path d="M-25,0 V-66 C-25,-83 -13,-96 0,-96 C13,-96 25,-83 25,-66 V0 Z" fill="${STONE3}" ${S(2.2)}/>` +
        `<path d="M-25,-66 C-25,-83 -13,-96 0,-96 C13,-96 25,-83 25,-66" fill="none" stroke="${STONE}" stroke-width="2" transform="translate(0 4) scale(.84 .92)"/>` +
        `<clipPath id="${c}"><path d="${glass}"/></clipPath><path d="${glass}" fill="#cfdde6"/><g clip-path="url(#${c})">${d}</g>` +
        `<circle cx="0" cy="-48" r="13.4" fill="${COL[v.c]}" ${S(1.8)}/><circle cx="0" cy="-48" r="9.6" fill="${CREAM}" ${S(1.4)}/>` + emblem(v.m || "flower", 0, -48, 15) +
        `<path d="${glass}" fill="none" ${S(2)}/><path d="M0,-84 V-61.4 M0,-34.6 V-8" ${S(1.6)}/>` +
        `<rect x="-27" y="-8" width="54" height="8" rx="3" fill="${STONE2}" ${S(2.2)}/>`;
    } };

  // a hanging banner on a little rod with gold knobs: a pointed hem, a gold border, an emblem and a tassel
  P.cbanner = { name: "banner", box: [-17, 0, 17, 66], cols: ["coral", "sky", "sage", "cream"], gone: true,
    details: [{ key: "m", vals: ["crown", "flower", "heart"], kind: "swap", say: embSay("banner") },
      { key: "nt", vals: [false, true], kind: "detail", say: "The banner has its gold tassel back." }],
    draw(v) {
      const c = COL[v.c], cloth = "M-13,4 H13 V48 L0,58 L-13,48 Z";
      return `<path d="${cloth}" fill="${c}" ${S(2)}/><path d="M-9.5,8 H9.5 V45.6 L0,53 L-9.5,45.6 Z" fill="none" stroke="${GOLD}" stroke-width="1.5" stroke-linejoin="round"/>` +
        emblem(v.m || "crown", 0, 26, 17) +
        (v.nt ? "" : `<path d="M0,58 V61" ${S(1.6)}/><path d="M-2.6,60.6 H2.6 L3.4,66 H-3.4 Z" fill="${GOLD}" ${S(1.3)}/>`) +
        tube("M-15.5,3.5 H15.5", "#a86c42", 2.2, 5.6) + `<circle cx="-16" cy="3.5" r="2.6" fill="${GOLD}" ${S(1.3)}/><circle cx="16" cy="3.5" r="2.6" fill="${GOLD}" ${S(1.3)}/>` +
        `<path d="M0,0 V1" ${S(1.4)}/>`;
    } };

  // the candle chandelier: a gold ring on a chain, five candles, little drops under the ring
  P.cchand = { name: "chandelier", box: [-25, 0, 25, 38], turn: 8,
    details: [{ key: "n", vals: [5, 4], kind: "count", say: "All five candles are back on the chandelier." }],
    draw(v) {
      const xs = v.n === 4 ? [-18, -9, 9, 18] : [-18, -9, 0, 9, 18];
      let ch = ""; for (let y = 1; y < 14; y += 4) ch += `<ellipse cx="0" cy="${y + 1.6}" rx="1.5" ry="2.1" fill="none" ${S(1.2)}/>`;
      const drops = [-15, -5, 5, 15].map((x) => `<path d="M${x},28.6 V30.4" ${S(1)}/><path d="M${x},30 C${x + 2.6},33 ${x + 2},35.4 ${x},35.4 C${x - 2},35.4 ${x - 2.6},33 ${x},30 Z" fill="${COL.sky}" ${S(1.1)}/>`).join("");
      return ch + `<path d="M0,15 L-19,24 M0,15 L19,24 M0,15 V24" ${S(1.4)}/>` + drops +
        xs.map((x) => candle(x, 24, 8.4, true, 5, 1)).join("") +
        `<ellipse cx="0" cy="25.6" rx="23" ry="3.6" fill="${GOLD}" ${S(1.8)}/><circle cx="0" cy="31" r="2.6" fill="${GOLD}" ${S(1.3)}/><circle cx="0" cy="15" r="2.2" fill="${GOLD}" ${S(1.2)}/>`;
    } };

  // a hanging lantern: a coloured cap and frame, cream glass, a candle inside
  P.clant = { name: "lantern", box: [-11, 0, 11, 38], cols: ["sky", "coral", "sage", "butter"], gone: true, turn: 10,
    draw(v) {
      const c = COL[v.c];
      return `<path d="M0,0 V6" ${S(1.5)}/><circle cx="0" cy="7.6" r="2" fill="none" ${S(1.3)}/>` +
        `<rect x="-8" y="14" width="16" height="17" rx="2.5" fill="#fbf0d6" ${S(1.8)}/>` + candle(0, 29, 6, true, 4) +
        `<path d="M-8,22.5 H8" stroke="${INK}" stroke-width="1" opacity=".35"/>` +
        `<path d="M-10,14.6 L-6,9.6 H6 L10,14.6 Z" fill="${c}" ${S(1.7)}/><rect x="-10" y="30" width="20" height="4.6" rx="2" fill="${c}" ${S(1.6)}/><path d="M-3,34.6 L0,38 L3,34.6" fill="${c}" ${S(1.4)}/>`;
    } };

  // the gold crest on top of the throne: a little crown over a scalloped plate with a gem
  P.ccrest = { name: "crest on the throne", box: [-19, -30, 19, 0], cols: ["coral", "sky", "cream"], colSubtle: true, noun: "gem on the throne's crest",
    details: [{ key: "nb", vals: [false, true], kind: "detail", say: "The throne's crest has both its gold balls again." }],
    draw(v) {
      return (v.nb ? "" : `<circle cx="-15.4" cy="-6" r="3.2" fill="${GOLD}" ${S(1.4)}/><circle cx="15.4" cy="-6" r="3.2" fill="${GOLD}" ${S(1.4)}/>`) +
        `<path d="M-12,0 C-14,-8 -11,-15 -6,-16 C-3,-18.6 3,-18.6 6,-16 C11,-15 14,-8 12,0 Z" fill="${GOLD}" ${S(2)}/>` +
        crown(0, -21, 1.15) + `<circle cx="0" cy="-8" r="4.6" fill="${COL[v.c]}" ${S(1.5)}/><circle cx="-1.4" cy="-9.4" r="1.1" fill="${CREAM}"/>`;
    } };

  // a heater shield hung on a nail: a coloured field, a gold border and chevron, an emblem
  P.cshield = { name: "shield", box: [-17, 0, 17, 41], cols: ["sky", "coral", "sage", "cream"], gone: true, turn: 8,
    details: [{ key: "m", vals: ["crown", "heart", "flower"], kind: "swap", say: embSay("shield") }],
    draw(v) {
      const sh = "M-15,4 H15 V18 C15,30 7,36.6 0,40 C-7,36.6 -15,30 -15,18 Z";
      return `<path d="${sh}" fill="${COL[v.c]}" ${S(2.2)}/><path d="M-11,8 H11 V18 C11,27.4 5.4,32.6 0,35.4 C-5.4,32.6 -11,27.4 -11,18 Z" fill="none" stroke="${GOLD}" stroke-width="1.6"/>` +
        `<path d="M-11,28 L0,21.6 L11,28" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` + emblem(v.m || "crown", 0, 13.4, 13.4) +
        `<circle cx="0" cy="1.6" r="1.6" fill="${GOLD2}" ${S(1)}/>`;
    } };

  // a gilded oval portrait of a friend (the house portrait, as in the shop's photo frame), hung from a ribbon bow
  P.cportrait = { name: "portrait", box: [-19, 0, 19, 50], turn: 7,
    draw(v) {
      const F = (window.TEA_FRIENDS || {}).art || {}, f = F[v.who], c = T.nid("cp");
      const pic = f ? `<svg x="-13" y="13" width="26" height="31" viewBox="${f.vb}" preserveAspectRatio="xMidYMid slice" overflow="hidden">${f.svg}</svg>` : icon("heart", 0, 27, 16);
      return `<path d="M0,2 L-8,11 M0,2 L8,11" fill="none" ${S(1.3)}/><path d="M0,3 C-6,-1.6 -8,4.6 -3,5 Z M0,3 C6,-1.6 8,4.6 3,5 Z" fill="${COL.coral}" ${S(1.2)}/>` +
        `<ellipse cx="0" cy="29" rx="18" ry="20.5" fill="${GOLD}" ${S(2)}/>` + [0, 60, 120, 180, 240, 300].map((a) => `<circle cx="0" cy="-18.6" r="1.6" fill="${GOLD2}" transform="translate(0 29) rotate(${a})"/>`).join("") +
        `<clipPath id="${c}"><ellipse cx="0" cy="29" rx="12.6" ry="15.4"/></clipPath><ellipse cx="0" cy="29" rx="12.6" ry="15.4" fill="#e6d6ee"/><g clip-path="url(#${c})">${pic}</g>` +
        `<ellipse cx="0" cy="29" rx="12.6" ry="15.4" fill="none" ${S(1.5)}/>`;
    },
    more(it) {
      const TF = window.TEA_FRIENDS || {}, far = (TF.far || {})[it.v.who] || [], name = ((TF.art || {})[it.v.who] || {}).name || "my friend";
      return far.map((who) => ({ kind: "swap", to: { v: { who } }, say: `That's ${name}'s portrait, just as it was!` }));
    } };

  // two gold goblets on the little wall shelf, each with a gem
  P.cgoblet = { name: "pair of goblets", box: [-17, -22, 17, 0], gone: true, noun: "goblets",
    details: [{ key: "one", vals: [false, true], kind: "count", say: "Both goblets are back on the shelf." }],
    draw(v) {
      const gob = (x) => `<path d="M${x - 5},0 H${x + 5} L${x + 3.6},-2.6 H${x - 3.6} Z" fill="${GOLD}" ${S(1.5)}/><path d="M${x},-2.6 V-9" ${S(3.6)}/><path d="M${x},-2.6 V-9" stroke="${GOLD}" stroke-width="1.6"/>` +
        `<path d="M${x - 7},-21 H${x + 7} C${x + 7},-14 ${x + 4},-9.6 ${x},-9.6 C${x - 4},-9.6 ${x - 7},-14 ${x - 7},-21 Z" fill="${GOLD}" ${S(1.7)}/><circle cx="${x}" cy="-16" r="2.4" fill="${COL[v.c]}" ${S(1.1)}/>`;
      return gob(-8) + (v.one ? "" : gob(8.5));
    } };

  // an iron key ring on a hook, three big keys and a little ribbon
  P.ckeys = { name: "keys", box: [-14, 0, 14, 34], turn: 10, noun: "keys",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three keys are back on the ring." }],
    draw(v) {
      const key = (rot, len) => `<g transform="translate(0 11) rotate(${rot})"><path d="M0,4 V${len}" ${S(4.6)}/><path d="M0,4 V${len}" stroke="${GOLD}" stroke-width="2"/>` +
        `<path d="M0,${len - 4} h4.6 M0,${len - 0.6} h3.4" ${S(2.6)}/><circle cx="0" cy="4.6" r="3.6" fill="${GOLD}" ${S(1.4)}/><circle cx="0" cy="4.6" r="1.4" fill="${STONE}"/></g>`;
      return `<path d="M-3,1.4 C-3,-1 3,-1 3,1.4 V5" fill="none" ${S(1.8)}/>` + key(28, 21) + (v.n === 2 ? "" : key(-30, 19)) + key(2, 23) +
        `<circle cx="0" cy="11" r="5.4" fill="none" stroke="${INK}" stroke-width="3.6"/><circle cx="0" cy="11" r="5.4" fill="none" stroke="${IRON}" stroke-width="1.4"/>` +
        `<path d="M4,8 C9,5 12,8 10,11 C8,13 6,11 5,10 Z" fill="${COL[v.c]}" ${S(1.2)}/>`;
    } };

  // a treasure chest of gems: walnut with gold bands and a lock plate; open (gems showing) or shut
  P.cchest = { name: "treasure chest", box: [-24, -42, 24, 2], kinds: ["open", "shut"], kindNoun: "treasure chest", kindSay: "The treasure chest is just as it was.",
    details: [{ key: "n", vals: [3, 2], kind: "count", when: (v) => v.k !== "shut", say: "All three gems are back in the chest." },
      { key: "lc", vals: ["coral", "cream"], kind: "colour", when: (v) => v.k === "shut", say: (f) => `The chest's ribbon is ${f === "coral" ? "red" : "cream"} again.` }],
    draw(v) {
      const W0 = K.WOOD, W2 = K.WOOD2, open = v.k !== "shut";
      const gems = open ? `<path d="M-14,-24 L-9.6,-31 L-5.2,-24 L-9.6,-20.6 Z" fill="${COL.sky}" ${S(1.3)}/>` +
        (v.n === 2 ? "" : `<circle cx="1.6" cy="-28" r="6.4" fill="${COL.coral}" ${S(1.5)}/><circle cx="-0.2" cy="-30" r="1.6" fill="${CREAM}"/>` + sparkle(-3, -37, 3.6, COL.butter, 1)) +
        `<path d="M8,-24 L12.4,-31.6 L16.8,-24 L12.4,-20.6 Z" fill="${COL.sage}" ${S(1.3)}/>` : "";
      const lid = open ? `<path d="M-22,-24 V-38 C-22,-42 -18,-44 -12,-44 H12 C18,-44 22,-42 22,-38 V-24 Z" fill="${W2}" ${S(2)}/><rect x="-18" y="-40" width="36" height="17" rx="3" fill="#7a4b2c"/>`
        : `<path d="M-22,-22 V-30 C-22,-36 -16,-40 -8,-40 H8 C16,-40 22,-36 22,-30 V-22 Z" fill="${W2}" ${S(2)}/><path d="M-13,-39 V-22 M13,-39 V-22" stroke="${GOLD}" stroke-width="3"/><path d="M-22,-22 H22" ${S(2)}/>` +
          `<path d="M-4,-30 C-9,-37 -2,-40 0,-34 C2,-40 9,-37 4,-30 Z" fill="${COL[v.lc || "coral"]}" ${S(1.2)}/>`;
      return shadow(46) + lid + gems + `<path d="M-23,-22 H23 V-3 C23,-1 21.4,0 19.6,0 H-19.6 C-21.4,0 -23,-1 -23,-3 Z" fill="${W0}" ${S(2.2)}/>` +
        `<path d="M-13,-21 V-1 M13,-21 V-1" stroke="${GOLD}" stroke-width="3"/><path d="M-23,-22 H23" ${S(2)}/>` +
        `<rect x="-5" y="-21" width="10" height="11" rx="2" fill="${GOLD}" ${S(1.5)}/><circle cx="0" cy="-16.6" r="1.6" fill="${INK}"/><path d="M0,-16 v3" ${S(1.4)}/>`;
    } };

  // a tall gold candle stand on the floor: three candles on curled arms
  P.ccandel = { name: "candle stand", box: [-15, -100, 15, 2],
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three candles are back on the stand." }],
    draw(v) {
      return shadow(28) + `<path d="M-10,0 C-10,-5 -4,-6 -3,-10 H3 C4,-6 10,-5 10,0 Z" fill="${GOLD}" ${S(1.8)}/>` + tube("M0,-10 V-72", GOLD, 2.6, 6.2) +
        `<circle cx="0" cy="-40" r="3.6" fill="${GOLD}" ${S(1.5)}/>` + tube("M0,-72 C-4,-74 -12,-72 -12,-80 M0,-72 C4,-74 12,-72 12,-80", GOLD, 2.2, 5.6) +
        `<rect x="-16" y="-81" width="8" height="3" rx="1.4" fill="${GOLD}" ${S(1.3)}/><rect x="8" y="-81" width="8" height="3" rx="1.4" fill="${GOLD}" ${S(1.3)}/><rect x="-4" y="-75" width="8" height="3" rx="1.4" fill="${GOLD}" ${S(1.3)}/>` +
        candle(-12, -81, 10, true) + (v.n === 2 ? "" : candle(12, -81, 10, true)) + candle(0, -75, 12, true);
    } };

  // the crown on its velvet cushion, on a stone pedestal: the hall's treasure
  P.ccrown = { name: "crown cushion", box: [-19, -76, 19, 2], cols: ["coral", "sky", "butter"], noun: "crown's cushion",
    details: [{ key: "g", vals: ["sky", "cream"], kind: "colour", say: "The crown's big jewel is its own colour again." },
      { key: "pts", vals: [5, 3], kind: "count", say: "The crown has all five points again." }],
    draw(v) {
      const c = COL[v.c], g = COL[v.g || "sky"];
      const pts = v.pts === 3 ? "M-12,-50 L-13,-63 L-6,-56 L0,-67 L6,-56 L13,-63 L12,-50 Z" : "M-12,-50 L-14,-62 L-9,-56 L-5,-66 L0,-57 L5,-66 L9,-56 L14,-62 L12,-50 Z";
      return shadow(36) + `<rect x="-15" y="-6" width="30" height="6" rx="2" fill="${STONE2}" ${S(1.8)}/><rect x="-11" y="-36" width="22" height="31" rx="2" fill="${STONE}" ${S(2)}/>` +
        `<path d="M-6,-32 V-9 M0,-32 V-9 M6,-32 V-9" stroke="${STONE3}" stroke-width="1.6" stroke-linecap="round"/><rect x="-16" y="-41" width="32" height="6" rx="2" fill="${STONE2}" ${S(1.8)}/>` +
        `<path d="M-17,-41 C-18,-48 -12,-50 0,-50 C12,-50 18,-48 17,-41 Z" fill="${c}" ${S(2)}/>` +
        `<path d="M-17,-42 l-2,5 h3.6 Z M17,-42 l2,5 h-3.6 Z" fill="${GOLD}" ${S(1.1)}/>` +
        `<path d="${pts}" fill="${GOLD}" ${S(2)}/><rect x="-13" y="-52.6" width="26" height="5" rx="2" fill="${GOLD2}" ${S(1.5)}/>` +
        `<circle cx="0" cy="-58.4" r="4.4" fill="${g}" ${S(1.3)}/><circle cx="-7" cy="-50.2" r="1.3" fill="${CREAM}"/><circle cx="7" cy="-50.2" r="1.3" fill="${CREAM}"/>`;
    } };

  // a chess set on the little round table (Chess Pals' pieces): a knight, a rook or a bishop, and the king
  P.cchess = { name: "chess set", box: [-25, -31, 25, 0], lop: true, noun: "chess knight",
    details: [{ key: "p", vals: ["rook", "bishop"], kind: "swap", say: "The chess set has its own piece in the middle again." },
      { key: "nk", vals: [false, true], kind: "count", say: "The white king is back on the board." }],
    draw(v) {
      const DK = K.WOOD_D, LT = "#f7ecd2";
      const base = (x, f) => `<path d="M${x - 6},-5 H${x + 6} C${x + 6},-7.6 ${x + 4},-8.4 ${x + 3},-9 H${x - 3} C${x - 4},-8.4 ${x - 6},-7.6 ${x - 6},-5 Z" fill="${f}" ${S(1.5)}/>`;
      const knight = base(-14, LT) + `<path d="M-18,-9 C-19,-14 -18,-19 -15,-22 L-16.6,-25.4 C-13,-26 -9,-24 -8,-19 L-9.4,-14 C-10,-12 -10,-10.6 -10,-9 Z" fill="${LT}" ${S(1.6)}/><circle cx="-12.4" cy="-20.4" r="1" fill="${INK}"/><path d="M-17.6,-17 L-15,-16.4" ${S(1.2)}/>`;
      const mid = v.p === "bishop" ? base(1, DK) + `<path d="M-2.6,-9 C-4.6,-13 -4.4,-19 1,-24 C6.4,-19 6.6,-13 4.6,-9 Z" fill="${DK}" ${S(1.6)}/><circle cx="1" cy="-26" r="2" fill="${DK}" ${S(1.3)}/><path d="M-0.6,-19.6 L2.8,-16" stroke="${LT}" stroke-width="1.3" stroke-linecap="round"/>`
        : base(1, DK) + `<path d="M-3.4,-9 L-2.6,-19 H4.6 L5.4,-9 Z" fill="${DK}" ${S(1.6)}/><path d="M-4.4,-19 V-24 H-1.6 V-21.6 H0.2 V-24 H1.8 V-21.6 H3.6 V-24 H6.4 V-19 Z" fill="${DK}" ${S(1.5)}/>`;
      const king = v.nk ? "" : base(15, LT) + `<path d="M12,-9 L11,-20 C11,-23 19,-23 19,-20 L18,-9 Z" fill="${LT}" ${S(1.6)}/><path d="M15,-22.6 V-29 M12.6,-26.6 H17.4" ${S(2.2)}/>`;
      let sq = ""; for (let i = 0; i < 8; i++) sq += `<rect x="${-23 + i * 5.75}" y="-4.6" width="5.75" height="3.6" fill="${i % 2 ? DK : LT}"/>`;
      return `<rect x="-24" y="-5.4" width="48" height="5.4" rx="1.6" fill="${K.WOOD2}"/>${sq}<rect x="-24" y="-5.4" width="48" height="5.4" rx="1.6" fill="none" ${S(1.7)}/>` + knight + mid + king;
    } };

  // a lute leaning on the wall, its neck up and to one side; a ribbon tied on the neck
  P.clute = { name: "lute", box: [-16, -58, 16, 2], lop: true, cols: ["terra", "butter"], noun: "lute",
    details: [{ key: "nr", vals: [false, true], kind: "detail", say: "The lute has its ribbon back." }],
    draw(v) {
      const c = COL[v.c];
      return shadow(22) + `<g transform="rotate(-9 0 0)"><path d="M-2,-27 L-3,-50 H3 L2,-27 Z" fill="${K.WOOD_D}" ${S(1.6)}/><path d="M-4.4,-50 L-6,-57 H6 L4.4,-50 Z" fill="${K.WOOD}" ${S(1.6)}/>` +
        `<path d="M0,-30 C10,-30 13,-18 12,-10 C11,-3 6,0 0,0 C-6,0 -11,-3 -12,-10 C-13,-18 -10,-30 0,-30 Z" fill="${c}" ${S(2)}/>` +
        `<circle cx="0" cy="-15" r="4.6" fill="${INK}"/><circle cx="0" cy="-15" r="6.6" fill="none" stroke="${v.c === "butter" ? K.WOOD : GOLD}" stroke-width="1.3"/><rect x="-5" y="-6.4" width="10" height="2.6" rx="1.2" fill="${K.WOOD_D}" ${S(1)}/>` +
        `<path d="M-1.4,-48 V-5 M1.4,-48 V-5" stroke="${CREAM}" stroke-width=".8"/>` +
        (v.nr ? "" : `<path d="M0,-40 C-7,-45 -9,-38 -3,-38 M0,-40 C5,-45 9,-40 3,-38 M-1,-39 L-6,-31 M1,-39 L4,-31" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M0,-40 C-7,-45 -9,-38 -3,-38 M0,-40 C5,-45 9,-40 3,-38 M-1,-39 L-6,-31 M1,-39 L4,-31" fill="none" stroke="${COL.coral}" stroke-width="1.6" stroke-linecap="round"/>`) + `</g>`;
    } };

  // an evergreen wreath hung on the wainscot: holly leaves, red berries, a ribbon bow
  P.cwreath = { name: "wreath", box: [-16, 0, 16, 32], cols: ["coral", "sky", "butter"], gone: true, noun: "wreath's bow",
    details: [{ key: "nb", vals: [false, true], kind: "detail", say: "The wreath has its red berries again." }],
    draw(v) {
      let lv = ""; for (let i = 0; i < 10; i++) { const a = (i * 36 * Math.PI) / 180, x = 11 * Math.sin(a), y = 17 - 11 * Math.cos(a); lv += leaf(x, y, 0.78, i * 36 + 30, i % 2 ? K.GRN2 : K.GRN3); }
      const be = (x, y) => (v.nb ? "" : `<circle cx="${x}" cy="${y}" r="3" fill="#c8505c" ${S(1.2)}/>`);
      return `<path d="M0,0 V5" ${S(1.4)}/><circle cx="0" cy="17" r="11" fill="none" stroke="${INK}" stroke-width="8"/><circle cx="0" cy="17" r="11" fill="none" stroke="${K.GRN2}" stroke-width="5"/>` + lv +
        be(-9.4, 24.6) + be(9.6, 23) + be(-1.6, 28.8) + be(3.4, 28) +
        `<path d="M0,7 C-7,1 -10,8 -3,9 Z M0,7 C7,1 10,8 3,9 Z" fill="${COL[v.c]}" ${S(1.3)}/><path d="M-1,8 L-4,15 M1,8 L4,15" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M-1,8 L-4,15 M1,8 L4,15" stroke="${COL[v.c]}" stroke-width="1.5" stroke-linecap="round"/><circle cx="0" cy="7.6" r="2" fill="${COL[v.c]}" ${S(1.2)}/>`;
    } };

  // a parchment map of the town hung from a nail, its ends rolled: the castle on its hill, the sea, and one more
  // landmark (the windmill or the lighthouse), with a red heart where the castle is
  P.cmap = { name: "map of the town", box: [-23, 0, 23, 36], turn: 7,
    details: [{ key: "lm", vals: ["windmill", "lighthouse"], kind: "swap", say: "The map shows the right landmark again." },
      { key: "nh", vals: [false, true], kind: "detail", say: "The map has its little red heart back." }],
    draw(v) {
      const PAPER = "#f6e7c4", roll = (x) => `<rect x="${x - 3}" y="7" width="6" height="28" rx="3" fill="#ead6a8" ${S(1.6)}/>`;
      const lm = v.lm === "lighthouse" ? `<path d="M10,26 L11.4,13 H14.6 L16,26 Z" fill="${CREAM}" ${S(1.2)}/><path d="M10.7,19.6 H15.3" stroke="${COL.coral}" stroke-width="2.4"/><path d="M11,13 L13,9.6 L15,13 Z" fill="${COL.coral}" ${S(1.1)}/>`
        : `<path d="M10.4,26 L11.6,16 H14.4 L15.6,26 Z" fill="${CREAM}" ${S(1.2)}/><path d="M13,15.6 L7,10 M13,15.6 L19,10 M13,15.6 L8,21 M13,15.6 L18,21" ${S(2)}/><circle cx="13" cy="15.6" r="1.5" fill="${GOLD}" ${S(0.9)}/>`;
      return `<path d="M0,1.6 L-12,7.6 M0,1.6 L12,7.6" fill="none" ${S(1.3)}/><rect x="-19" y="8" width="38" height="26" rx="2" fill="${PAPER}" ${S(1.8)}/>` +
        `<path d="M-19,28 C-12,25 -6,30 2,27 C8,25 13,29 19,27 V34 H-19 Z" fill="#b8d3dd"/><path d="M-15,31 q2,-1.6 4,0 M4,31.4 q2,-1.6 4,0" fill="none" stroke="${CREAM}" stroke-width="1.1" stroke-linecap="round"/>` +
        `<path d="M-15,27 C-12,18 -2,17 1,26" fill="#c9dca8" ${S(1.2)}/><path d="M-10,21 V15.6 H-8.4 V17 H-7 V15.6 H-5.6 V21 Z" fill="${STONE3}" ${S(1)}/>` + lm +
        (v.nh ? "" : `<path d="M-7.4,12.4 C-9.6,9.4 -5.6,8 -4.6,10.6 C-3.6,8 0.4,9.4 -1.8,12.4 L-4.6,15 Z" fill="#c8505c" ${S(0.8)} transform="translate(-4.6 12) scale(1.6) translate(4.6 -12)"/>`) +
        `<path d="M-2,22 C2,20 4,24 8,21" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="1.6 1.6" opacity=".6"/>` +
        roll(-19) + roll(19) + `<circle cx="0" cy="1.6" r="1.6" fill="${GOLD2}" ${S(1)}/>`;
    } };

  // ---------- the hall ----------
  // the host: Lion (Chess Pals lives in the castle). Lines as Rosie's (see hosts.js), none longer than hers
  const H = window.TEA_HOST;
  const HOST = {
    who: "lion", top: 15.5,
    hello: "Welcome to the castle hall! Will you help me tidy it up?",
    lines: {
      open: ["Someone's muddled my castle hall! Tap anything that changed.", "My hall's in a muddle! Tap what changed."],
      back: (n) => [`Back again! ${H.num(n)} more to put right.`],
      more: (n) => (n === 1 ? "Just one more to go." : `${H.num(n)} more to go.`),
      oops: [["Hmm, that one looks just right to me. Look again!", "Hmm, that one looks just right."], ["Not that one. Take your time."], ["That one's just as it was."]],
      hint: (w) => [`Psst! Something's different ${w}. See the little puff?`, `Psst! Look ${w}.`],
      nudge: (w) => [`No hurry at all. Try a look ${w}.`, `No hurry. Try ${w}.`],
      win: ["All tidy! Thank you. Fit for a king, this hall!", "All tidy! How royal!"],
      tidy: ["All tidy!"] } };

  const ROS = T.rosieAt(183, 240, HOST.top);
  const THRONE_BOX = [139, 75, 227, 141];   // the throne's back, above Lion
  function hall() {
    let s = `<rect width="366" height="200" fill="${STONE}"/>`;
    // a few soft stone blocks here and there, like the shop's little wall diamonds
    [[86, 92, 30], [118, 132, 26], [8, 128, 22], [236, 40, 30], [70, 14, 26], [290, 136, 24], [226, 144, 22], [120, 58, 22], [340, 18, 20], [268, 92, 22], [10, 18, 24]]
      .forEach(([x, y, w]) => s += `<rect x="${x}" y="${y}" width="${w}" height="13" rx="3" fill="none" stroke="${STONE2}" stroke-width="1.6"/>`);
    // the ceiling beam
    s += `<rect x="-4" y="-4" width="374" height="9" rx="2" fill="${K.WOOD_D}" ${S(2)}/>`;
    return s;
  }
  // the throne's tall back (it never changes): walnut, burgundy velvet, gold studs and two finials
  function throne() {
    const studs = []; for (let a = -70; a <= 70; a += 28) studs.push(`<circle cx="${183 + 22.4 * Math.sin((a * Math.PI) / 180)}" cy="${104 - 22 * Math.cos((a * Math.PI) / 180)}" r="1.5" fill="${GOLD}"/>`);
    return `<path d="M144,210 V100 C144,84 160,75 183,75 C206,75 222,84 222,100 V210 Z" fill="${K.WOOD}" ${S(2.2)}/>` +
      `<path d="M153,206 V104 C153,92 166,85 183,85 C200,85 213,92 213,104 V206 Z" fill="${COL.coral}" ${S(1.8)}/>` + studs.join("") +
      `<path d="M163,107 C170,101 176,102 183,107 C190,102 196,101 203,107" fill="none" stroke="${GOLD}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M144,99 V91" ${S(3)}/><circle cx="144" cy="87" r="4" fill="${GOLD}" ${S(1.5)}/><path d="M222,99 V91" ${S(3)}/><circle cx="222" cy="87" r="4" fill="${GOLD}" ${S(1.5)}/>`;
  }
  // the carved wainscot: walnut panels with a carved curl in each corner (the shop cabinets' curls), and a rail on top
  function wainscot() {
    const Y = 168;
    const curl = (x, y, sx, sy) => `<path d="M10,3.6 H7 C4.6,3.6 3.6,5.2 3.6,7 C3.6,9.2 6.6,9.2 6.6,7.2 C6.6,6.2 5.4,6 5.2,6.6 M3.6,7 V10" transform="translate(${x} ${y}) scale(${sx} ${sy})" fill="none" stroke="#bd8a57" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    let s = `<rect x="-4" y="${Y}" width="374" height="32" fill="${K.WOOD}" ${S(2.2)}/>`;
    [4, 64, 246, 306].forEach((x) => { s += `<rect x="${x}" y="${Y + 7}" width="56" height="19" rx="4" fill="${K.WOOD2}" ${S(1.8)}/>` + curl(x, Y + 7, 1, 1) + curl(x + 56, Y + 7, -1, 1) + curl(x, Y + 26, 1, -1) + curl(x + 56, Y + 26, -1, -1); });
    return s + `<rect x="-6" y="${Y - 4}" width="378" height="8" rx="3" fill="${K.WOOD2}" ${S(2.2)}/>`;
  }
  function floor() {
    let s = `<rect x="0" y="200" width="366" height="60" fill="${FLOOR}"/><path d="M0,200 H366" ${S(2)}/>`;
    [[0, 222], [0, 244]].forEach(([x, y]) => s += `<path d="M${x},${y} H366" stroke="${FLOOR2}" stroke-width="1.5"/>`);
    [[40, 200, 22], [128, 200, 22], [250, 200, 22], [330, 200, 22], [84, 222, 22], [196, 222, 22], [300, 222, 22], [30, 244, 16], [150, 244, 16], [262, 244, 16]].forEach(([x, y, h]) => s += `<path d="M${x},${y} v${h}" stroke="${FLOOR2}" stroke-width="1.5"/>`);
    return s;
  }
  // the royal runner Lion stands on: burgundy with a gold edge and a cream fringe at the front
  function runner() {
    let fr = ""; for (let x = 147; x <= 219; x += 4.5) fr += `M${x},256 v5 `;
    return `<path d="${fr}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="${fr}" stroke="${CREAM}" stroke-width="1" stroke-linecap="round"/>` +
      `<rect x="143" y="226" width="80" height="31" rx="2" fill="${COL.coral}" ${S(2.2)}/><rect x="148" y="230" width="70" height="23" rx="1.5" fill="none" stroke="${GOLD}" stroke-width="1.6"/>` +
      `<path d="M183,236 L192,241.5 L183,247 L174,241.5 Z" fill="${GOLD}" ${S(1.2)}/>`;
  }
  // the little wall shelf for the goblets, and the round table the chess set sits on
  const shelf = (x, y) => `<path d="M${x + 4},${y + 6} v5 l6,-5 M${x + 40},${y + 6} v5 l-6,-5" fill="${K.WOOD}" ${S(1.6)}/><rect x="${x}" y="${y}" width="44" height="6" rx="2.6" fill="${K.WOOD2}" ${S(1.8)}/>`;
  const table = (x, y) => `<path d="M${x - 3.5},${y + 5} V${y + 33}" ${S(7.6)}/><path d="M${x - 3.5},${y + 5} V${y + 33}" stroke="${K.WOOD}" stroke-width="3.4"/><path d="M${x + 3.5},${y + 5} V${y + 33}" ${S(7.6)}/><path d="M${x + 3.5},${y + 5} V${y + 33}" stroke="${K.WOOD}" stroke-width="3.4"/>` +
    `<path d="M${x - 16},${y + 38} C${x - 16},${y + 31} ${x + 16},${y + 31} ${x + 16},${y + 38} Z" fill="${K.WOOD}" ${S(2)}/><rect x="${x - 30}" y="${y}" width="60" height="7" rx="3" fill="${K.WOOD2}" ${S(2.2)}/>`;

  function layout(R) {
    const items = [], add = (o) => items.push(Object.assign({ v: {} }, o));
    const pick = (part) => R.pick(P[part].cols);
    const gl = R.shuffle(["coral", "sky", "sage", "butter"]), em = R.shuffle(["flower", "star", "heart"]);
    add({ id: "winL", part: "cwin", x: 40, y: 124, region: "left", v: { c: gl[0], m: em[0] } });
    add({ id: "winR", part: "cwin", x: 326, y: 124, region: "right", v: { c: gl[1], m: em[1], rows: R.next() < 0.5 ? "gold" : "rose" } });
    const bc = R.shuffle(["coral", "sky", "sage", "cream"]), be = R.shuffle(["crown", "flower", "heart"]);
    add({ id: "banL", part: "cbanner", x: 88, y: 5, region: "top", group: "banners", v: { c: bc[0], m: be[0] } });
    add({ id: "banR", part: "cbanner", x: 278, y: 5, region: "top", group: "banners", v: { c: bc[1], m: be[1] } });
    add({ id: "chand", part: "cchand", x: 183, y: 5, region: "top", v: { n: 5 } });
    const lc = R.shuffle(P.clant.cols);
    add({ id: "lantL", part: "clant", x: 131, y: 5, region: "top", group: "lanterns", v: { c: lc[0] } });
    add({ id: "lantR", part: "clant", x: 235, y: 5, region: "top", group: "lanterns", v: { c: lc[1] } });
    add({ id: "crest", part: "ccrest", x: 183, y: 75, region: "throne", v: { c: pick("ccrest") } });
    add({ id: "shield", part: "cshield", x: 113, y: 76, region: "left", v: { c: pick("cshield"), m: R.pick(["crown", "heart", "flower"]) } });
    const cast = (window.TEA_FRIENDS || {}).order || [];
    add({ id: "portrait", part: "cportrait", x: 256, y: 75, region: "right", v: { who: cast.includes("lion") && R.next() < 0.5 ? "lion" : cast.length ? R.pick(cast) : "" } });
    add({ id: "goblets", part: "cgoblet", x: 40, y: 148, region: "left", v: { c: "coral" } });
    add({ id: "map", part: "cmap", x: 266, y: 128, region: "right", v: { lm: R.pick(["windmill", "lighthouse"]) } });
    add({ id: "keys", part: "ckeys", x: 344, y: 127, region: "right", v: { c: "coral" } });
    add({ id: "wreath", part: "cwreath", x: 57, y: 168, region: "wain", v: { c: R.pick(P.cwreath.cols) } });
    add({ id: "chest", part: "cchest", x: 57, y: 250, region: "floorL", v: { k: R.next() < 0.6 ? "open" : "shut", lc: R.pick(["coral", "sky"]) } });
    add({ id: "candel", part: "ccandel", x: 103, y: 250, region: "floorL", v: {} });
    add({ id: "lute", part: "clute", x: 17, y: 250, region: "floorL", v: { c: pick("clute") }, flip: R.next() < 0.5 });
    add({ id: "crown", part: "ccrown", x: 257, y: 250, region: "floorR", v: { c: pick("ccrown"), g: R.pick(["sky", "cream"]) } });
    add({ id: "chess", part: "cchess", x: 320, y: 212, region: "floorR", v: { p: R.pick(["rook", "bishop"]) }, flip: R.next() < 0.5 });
    return { items };
  }

  function draw(puz, which, o = {}) {
    return T.scenePic(puz, which, o, ({ all, rosie }) =>
      hall() + all("left", "right") + all("top") + throne() + all("throne") + shelf(18, 148) + wainscot() + all("wain") + `<g class="mark-floor"></g>` + floor() + runner() +
      rosie + all("floorL") + `<g class="table">${table(320, 212)}</g>` + all("floorR"));
  }

  // the win show's showpieces: the chandelier rings out (step 4), twelve candles light along the wainscot rail (step 5),
  // and the crown and the chest's gems hop while the banners and lanterns swing (step 6). Gems and sparkles fall.
  const win = {
    swing: /^(lant|chand|keys|ban)/,
    chime(k) {
      k.S.clock(0);
      const ch = k.svg.querySelector('.it[data-id="chand"]');
      if (ch) { k.box(ch).style.transformOrigin = "50% 0%"; k.A(ch, [{ transform: "rotate(0deg)" }, { transform: "rotate(9deg)" }, { transform: "rotate(-8deg)" }, { transform: "rotate(5deg)" }, { transform: "rotate(-3deg)" }, { transform: "rotate(0deg)" }], { duration: 1100 }); }
      [[150, 30, 0], [216, 26, 200], [183, 44, 380]].forEach(([x, y, dl]) => { const n = k.tmp(k.fx, sparkle(x, y, 5)); k.box(n).style.transformOrigin = "50% 50%"; k.A(n, [{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1)", opacity: 1, offset: 0.4 }, { transform: "scale(.6)", opacity: 0 }], { duration: 620, delay: dl }); });
    },
    parade: { n: 12, x0: 14, x1: 352, y: 164, from: "left",
      draw: (x, i, full) => `<g transform="translate(${x.toFixed(1)} 164)"><path d="M-4.6,0 H4.6 L3,-2.6 H-3 Z" fill="${GOLD}" ${S(1.3)}/>${candle(0, -2.6, 8, full, 3.8)}</g>` },
    finale(k) {
      k.S.whistle(0);
      const crownG = k.svg.querySelector('.it[data-id="crown"]');
      if (crownG) {
        k.A(crownG, [{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }, { transform: "translateY(-9px)" }, { transform: "translateY(0)" }], { duration: 1000 });
        const b = crownG.getBBox(); [0, 280, 560].forEach((dl, i) => { const n = k.tmp(k.fx, sparkle(b.x + b.width / 2 + (i - 1) * 12, b.y - 2, 4 + i)); k.box(n).style.transformOrigin = "50% 50%"; k.A(n, [{ transform: "translateY(4px) scale(.3)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "translateY(-20px) scale(1)", opacity: 0 }], { duration: 640, delay: dl, easing: "ease-out" }); });
      }
      const chest = k.svg.querySelector('.it[data-id="chest"]');
      if (chest) k.A(chest, [{ transform: "translateY(0)" }, { transform: "translateY(-5px)" }, { transform: "translateY(0)" }, { transform: "translateY(-4px)" }, { transform: "translateY(0)" }], { duration: 560, delay: 280 });
      k.svg.querySelectorAll('.it[data-id^="lant"], .it[data-id^="ban"], .it[data-id="chand"]').forEach((g, i) => { k.box(g).style.transformOrigin = "50% 0%"; k.A(g, [{ transform: "rotate(0deg)" }, { transform: "rotate(-9deg)" }, { transform: "rotate(7deg)" }, { transform: "rotate(0deg)" }], { duration: 900, delay: i * 90 }); });
    },
    bits: [`<path d="M0,-7 L6,0 L0,7 L-6,0 Z" fill="${COL.coral}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`, sparkle(0, 0, 7, COL.butter, 1.5), `<path d="M0,-7 L6,0 L0,7 L-6,0 Z" fill="${COL.sky}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`],
  };

  // Hard only: one more small thing to scan (2026-12-25)
  const extra = (R) => [
    { id: "lant3", part: "clant", x: 74, y: 126, region: "left", v: { c: R.pick(P.clant.cols) } },
  ];

  T.addScene({ id: "castle", extra, name: "the castle hall", short: "Castle", the: "the castle hall", word: "castle hall", layout, draw, win,
    fixed: [ROS.rosieBox, THRONE_BOX, [288, 212, 352, 252]], rosie: ROS.rosie, rosieBox: ROS.rosieBox,
    regions: { top: "up by the chandelier", left: "by the left window", right: "by the right window", throne: "at the top of the throne", floorL: "down on the floor, on the left", wain: "low on the left wall", floorR: "down on the floor, on the right" },
    host: HOST });
})();
