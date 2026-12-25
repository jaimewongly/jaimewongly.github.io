// Spot of Tea: Rosie's tea shop after closing time, built from parts, and the seeded puzzle maker.
// A shop is a list of items (a part, a place, its colours). A puzzle is a shop plus N changes; the same seed always
// makes the same puzzle, so the Daily is just the date. Drawing space: 366 x 260 (about 1px per unit on a 390 phone).
// The look is the "tea merchant" palette (2026-12-24): navy, soft burgundy, antique gold and bottle green on walnut.
//
// Fairness rules (design note + Mr. Picky's critiques), all checked by tools/check.html:
//   - anything that can change is at least 30 units on its longer side; the changed area is about 24 across
//   - colour changes only between pairs that stay clearly different for colour-blind players (PAIRS)
//   - moves are at least 20 units; flips only on lopsided parts
//   - one change per item and per group (the cup rail, the tin shelf), and changes sit at least 44 apart
//   - a changed item never overlaps another item or Rosie, in either picture
//   - Rosie, the brass dragon kettle and the table never change; nobody visits after hours
//   - every change shows clearly at 320 wide: tools/check.html draws each one and counts the pixels that differ
//
// What may change is data on each part (see "the parts" below): cols, lop, gone, slide, kinds, turn, and details,
// a list of small changes of its own (a pattern, a count, a little piece missing). Each change is bold or subtle;
// Easy mostly deals bold ones, Hard mostly subtle ones, spread over the whole picture (WEIGHT, TIER, SPREAD).
// Every small thing may also be a little bigger or smaller (size), and one in a deep colour a step lighter (shade).
// Hard deals small things rather than big ones (SMALLER), and a scene's extra(R, items) adds a few more small things
// to its Hard picture.
// A scene (SCENES) is a layout of parts plus its own fixed things and its own drawing; the puzzle maker is the same
// for every scene. TEA_SCENE.make(seed, diff, { scene }) picks one; Rosie's tea shop is "shop", the default.
//   TEA_SCENE.make(seed, diff) -> puzzle { seed, diff, n, items, changes, ceiling }
//   TEA_SCENE.svg(puzzle, "was" | "now", { found, rosie, friend }) -> an <svg> string (friend: the menu's picture only)
//   TEA_SCENE.itemSvg(item), .state(puzzle, id, which), .hit(change), .box(item)
(function () {
  "use strict";
  const W = 366, H = 260;
  const INK = "#7a4e32", CREAM = "#fffaf3", TIN = "#f9efd9", WOOD = "#b9794a", WOOD2 = "#dba673", RAIL = "#a86c42", WOOD_D = "#8f5a36",
    GOLD = "#e0b040", GOLD2 = "#b98528", GRN = "#8db47a", GRN2 = "#5f9a58", GRN3 = "#79a569", CH = "#ffb0c0", GLASS = "#f1ecd8",
    KETTLE = "#f5cf60", KETTLE2 = "#e2b445", SLAB = "#fbf1dc", SHADOW = "#cdab7c", BURLAP = "#d9bf8d", BURLAP2 = "#c4a570", SIGN = "#2f5a45";
  const COL = { coral: "#ae4650", butter: "#ebc452", sage: "#3f7758", sky: "#2f4479", cream: "#f7ecd2", terra: "#c9764f", heir: "#b2585d", oat: "#f3e8cd" };
  const COLNAME = { coral: "burgundy", butter: "gold", sage: "green", sky: "navy", cream: "cream", terra: "terracotta", heir: "brick red", oat: "oatmeal" };
  // colour steps that stay far apart with and without colour blindness (OKLab distance x 100 of 17 or more for normal,
  // red-weak, green-weak and blue-weak sight). Burgundy/navy, burgundy/green and green/navy are left out on purpose.
  const PAIRS = [["coral", "butter"], ["butter", "sage"], ["butter", "sky"], ["coral", "cream"], ["sage", "cream"], ["sky", "cream"], ["terra", "butter"], ["terra", "cream"], ["terra", "sky"], ["heir", "oat"]];
  const partners = (c, allowed) => PAIRS.filter((p) => p.includes(c)).map((p) => (p[0] === c ? p[1] : p[0])).filter((x) => allowed.includes(x));
  const S = (w = 2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let uid = 0;
  const nid = (p) => "sot-" + p + (++uid);

  // ---------- small shared shapes ----------
  // star, flower, heart, sparkle and sun come from the shared icon set (house-icons.js), toned to the palette here
  const icon = (name, cx, cy, size) => (window.HOUSE_ICONS ? window.HOUSE_ICONS.svg(name) : "")
    .replace(/#ffd45e/g, COL.butter).replace(/#ff9fb2/g, "#c8505c")
    .replace(/class="[^"]*"/, `x="${(cx - size / 2).toFixed(1)}" y="${(cy - size / 2).toFixed(1)}" width="${size}" height="${size}" overflow="visible"`);
  const leaf = (x, y, k = 1, rot = 0, fill = GRN2) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M-6,4.5 C-7,-4 0,-7.5 6.5,-6.5 C7.5,1 3,6.5 -6,4.5 Z" fill="${fill}" ${S(1.3 / k)}/><path d="M-4,3 L4,-4" stroke="${INK}" stroke-width="${1 / k}" stroke-linecap="round" opacity=".55"/></g>`;
  const sparkle = (x, y, r, c = COL.butter, w = 1.6) => `<path d="M${x},${y - r} Q${x + r * 0.2},${y - r * 0.2} ${x + r},${y} Q${x + r * 0.2},${y + r * 0.2} ${x},${y + r} Q${x - r * 0.2},${y + r * 0.2} ${x - r},${y} Q${x - r * 0.2},${y - r * 0.2} ${x},${y - r} Z" fill="${c}" ${S(w)}/>`;
  // one smooth bumpy cloud with a flat bottom and a brown line (Wobble Rock's)
  const cloud = (x, y, k, w = 1.8) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14,6 C-20,6 -21,-2 -15,-4 C-16,-11 -7,-14 -3,-9 C1,-15 11,-13 11,-6 C17,-7 20,1 15,5 C14,6 13,6 12,6 Z" fill="${CREAM}" stroke="${INK}" stroke-width="${(w / k).toFixed(2)}" stroke-linejoin="round"/></g>`;
  const tube = (d, col, core = 2.6, out = 6.5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${out}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${core}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // the same flat floor shadow under everything that stands on the floor
  const shadow = (w) => `<ellipse cx="0" cy="1" rx="${(w * 0.45).toFixed(1)}" ry="2.6" fill="${SHADOW}"/>`;

  // ---------- the parts ----------
  // Each part: name, box [x0,y0,x1,y1] about its anchor (before any flip), draw(v), and what may change.
  //   cols: colours v.c may take (colSubtle: a small print, so a subtle change); lop: has a clear left and right, so it
  //   may flip; kinds: values v.k may swap between (kindSubtle); gone: may go missing; slide: may move sideways;
  //   turn: may hang tilted by this many degrees, about its anchor; more(it): any other changes of its own;
  //   details: [{ key, vals, kind, say, when, bold }]: v[key] may take any other of vals (vals[0] is the usual one);
  //   kind is "detail" (a little piece missing or added), "count", "pattern", "swap" or "colour"; say is Rosie's
  //   line (a string, or (from, to) => string); when(v) limits it; every detail is subtle unless bold is set.
  //   Parts are shared by every scene: give a new scene's parts names of their own.
  const P = {};

  // fine china: white porcelain with a gold rim and a gold handle, and a little rose print whose colour may change
  const CHINA = "#fffdf8";
  const rose = (x, y, r, col) => `<ellipse cx="${x - r * 1.25}" cy="${y + r * 0.2}" rx="${r * 0.62}" ry="${r * 0.36}" fill="${GRN2}" transform="rotate(-24 ${x - r * 1.25} ${y + r * 0.2})"/><ellipse cx="${x + r * 1.25}" cy="${y + r * 0.2}" rx="${r * 0.62}" ry="${r * 0.36}" fill="${GRN2}" transform="rotate(24 ${x + r * 1.25} ${y + r * 0.2})"/>` +
    [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${y - r * 0.56}" r="${r * 0.5}" fill="${col}" transform="rotate(${a} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="${col === COL.butter ? CHINA : GOLD}"/>`;

  // ===== the shop kit shared with the sister game: keep in step with the art reference (tea-shop-art-ref-v2.js) =====
  // a tea tin, 30 wide: cream body, a coloured lid and band, a gold line on the lid, a gold-rimmed label with a picture
  P.tin = { name: "tea tin", box: [-15, -37, 15, 0], cols: ["coral", "butter", "sage", "sky"], gone: true,
    details: [
      { key: "sq", vals: [false, true], kind: "detail", say: "The tea tin's label is the right shape again." },
    ],
    draw(v) {
      const c = COL[v.c], body = "M-13,-28 H13 V-5 C13,-2 11,0 8,0 H-8 C-11,0 -13,-2 -13,-5 Z";
      const lab = v.sq ? `<rect x="-7.6" y="-23.8" width="15.2" height="15.2" rx="3" fill="${GOLD}" ${S(1.4)}/><rect x="-5.6" y="-21.8" width="11.2" height="11.2" rx="1.8" fill="${CREAM}"/>`
        : `<circle cx="0" cy="-16.2" r="8" fill="${GOLD}" ${S(1.4)}/><circle cx="0" cy="-16.2" r="6" fill="${CREAM}"/>`;
      const pic = v.m === "leaf" ? leaf(0, -16.2, 0.78, 0, GRN2) : v.m === "sparkle" ? sparkle(0, -16.2, 4.6, COL.butter, 1.2) : icon(v.m, 0, -16.2, 10.5);
      return `<path d="${body}" fill="${TIN}"/><path d="M-13,-8 H13 V-3.5 H-13 Z" fill="${c}"/><path d="${body}" fill="none" ${S(2)}/>` +
        `<rect x="-15" y="-37" width="30" height="10" rx="4" fill="${c}" ${S(2)}/><path d="M-11,-30.2 H11" stroke="${v.c === "butter" ? CREAM : GOLD}" stroke-width="1.5" stroke-linecap="round"/>${lab}${pic}`;
    } };
  // the yellow kettle with the sleepy happy face, on its little trivet; spout to the left. It rests yellow.
  P.kettle = { name: "kettle", box: [-30, -39, 22, 0], lop: true, cols: ["butter", "sky", "coral"], colName: { butter: "yellow" },
    draw(v) {
      const c = v.c === "butter" ? KETTLE : COL[v.c], c2 = v.c === "butter" ? KETTLE2 : COL[v.c];
      const body = "M-19,-4 C-23,-19 -13,-31 0,-31 C13,-31 23,-19 19,-4 Z";
      return `<rect x="-17" y="-4.5" width="34" height="4.5" rx="2" fill="${RAIL}" ${S(1.8)}/>` +
        tube("M-10,-30 C-10,-40.5 10,-40.5 10,-30", WOOD, 2.6, 6.4) +
        `<path d="M-16,-13 C-23,-14 -24,-21 -29,-25 L-25,-29.5 C-20,-25 -19,-21 -14,-21 Z" fill="${c2}" ${S(2)}/>` +
        `<path d="${body}" fill="${c}" ${S(2.2)}/>` +
        `<ellipse cx="0" cy="-31" rx="9" ry="3" fill="${c}" ${S(1.7)}/><circle cx="0" cy="-34.6" r="2.8" fill="${v.c === "coral" ? GOLD : COL.coral}" ${S(1.5)}/>` +
        `<ellipse cx="-11" cy="-13" rx="3.4" ry="2.1" fill="${CH}"/><ellipse cx="11" cy="-13" rx="3.4" ry="2.1" fill="${CH}"/>` +
        `<path d="M-9,-17.5 q2.6,-3.4 5.2,0 M3.8,-17.5 q2.6,-3.4 5.2,0" fill="none" ${S(1.7)}/><path d="M-2.4,-13.4 q2.4,2.4 4.8,0" fill="none" ${S(1.5)}/>`;
    } };
  // Jaime's antique brass dragon kettle (drawn from her photo): stands on 0,0, x from -45 to 27, the handle's top at -48.
  // A slim bail handle with little curled shoulders, an S-curve neck with two scale arcs, and a friendly dragon head.
  const dragonPot = (b = GOLD, d = GOLD2, O = INK) => {
    const st = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const tb = (p, w, c = b, o = 3.6) => `<path d="${p}" fill="none" stroke="${O}" stroke-width="${w + o}" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return tb("M-12.4,-38.6 q-3.4,-.4 -3.8,-3.4 M24.4,-38.6 q3.4,-.4 3.8,-3.4", 1, b, 2.2) +                      // the two little curls on the handle's shoulders
      tb("M-7.5,-25 C-8,-30 -13,-32 -12,-38 C-10.6,-45 -2,-47 6,-47 C14,-47 22.6,-45 24,-38 C25,-32 20,-30 19.5,-25", 1.5, b, 2.7) +   // the slim arched bail handle
      tb("M-8,-7 C-19,-6 -19,-17 -27,-21", 5) +                                                              // the S-curve neck
      `<path d="M-16.5,-12.6 Q-16.7,-9.7 -19.3,-9.8 M-20,-17.4 Q-20.2,-14.4 -22.9,-14.6" fill="none" stroke="${d}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<rect x="-5" y="-3.6" width="22" height="3.6" rx="1.5" fill="${d}" ${st(1.8)}/>` +                     // the ring foot
      `<path d="M-6,-3 C-15,-10 -12,-27 6,-27 C24,-27 27,-10 18,-3 Z" fill="${b}" ${st(2.2)}/>` +             // the squat ball
      `<path d="M-10.8,-10.6 C-1,-7.4 13,-7.4 22.8,-10.6" fill="none" stroke="${d}" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M-6.5,-15.6 q2.5,3 5,.6 q2.5,2.6 5,.4 q2.5,2.4 5,0 q2.5,2.2 5,-.4 q2.5,2.4 5,-.6" fill="none" stroke="${d}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="-4.5" y="-29.4" width="21" height="3.8" rx="1.8" fill="${d}" ${st(1.7)}/>` +                  // the flat lid, its acorn knob and the two lugs
      `<path d="M6,-29.8 V-31" ${st(3.4)}/><circle cx="6" cy="-33" r="2.5" fill="${b}" ${st(1.6)}/>` +
      `<circle cx="-7.5" cy="-25" r="2.3" fill="${d}" ${st(1.5)}/><circle cx="19.5" cy="-25" r="2.3" fill="${d}" ${st(1.5)}/>` +
      `<g transform="translate(-1 2.4)">` +
      `<path d="M-25,-27.4 q4,-.6 3.6,2.6 q2.4,1.2 .2,3.4 q-1.2,1.6 -4.2,.4 Z" fill="${d}" ${st(1.3)}/>` +    // the frill behind the head
      `<path d="M-30.6,-18.6 q-.4,3.4 -3.4,3.8 q1.6,-1.4 .8,-3.6 Z" fill="${d}" ${st(1.2)}/>` +               // the beard tuft
      `<path d="M-30.5,-28 C-28.5,-32.6 -23.6,-34.4 -19.6,-32.6 C-22.4,-32 -24.6,-30.4 -25.6,-27.4 Z" fill="${b}" ${st(1.4)}/>` +   // the swept-back horn
      `<path d="M-39.6,-23.6 L-33,-22.6 L-38.2,-20.6 Z" fill="#c9715a"/>` +                                    // inside the open mouth
      `<path d="M-24,-22.4 C-24,-27.4 -27.5,-29.4 -31.5,-28.2 C-34.5,-27.3 -37,-27.6 -41,-27.4 C-42.9,-26.2 -42.1,-24.2 -40.5,-23.8 L-33,-22.8 L-38.4,-20.8 C-39.4,-19.8 -38.4,-18.5 -36.9,-18.7 L-28,-19 C-25.5,-19.1 -24,-20.3 -24,-22.4 Z" fill="${b}" ${st(1.9)}/>` +
      `<ellipse cx="-27.6" cy="-21.8" rx="1.9" ry="1.2" fill="${CH}"/>` +
      `<path d="M-41.4,-25.4 c-2.4,.6 -3.6,-1 -2.6,-2.8 M-40,-27.4 c-1.2,-2 .2,-3.6 2,-3" fill="none" ${st(1.1)}/>` +   // two little curly whiskers
      `<circle cx="-30.6" cy="-24.8" r="1.6" fill="${O}"/><circle cx="-31.1" cy="-25.3" r=".55" fill="${CREAM}"/><circle cx="-39.6" cy="-25.9" r=".6" fill="${O}"/></g>`;
  };

  // the two-tier truffle stand: an antique-gold foot, stem and ring, two cream plates with a gold rim line, and three
  // real Sweet Sleuth truffles (js/truffles.js). Stands on 0,0, 58 wide, 80 tall. v.a and v.b sit below, v.c on top.
  const SHELL = { rose: "w", coconut: "w", vanilla: "w", caramel: "m", hazelnut: "m", pbcup: "m", cherry: "d", mint: "d", pistachio: "d", orange: "d" };
  const TRUFS = Object.keys(SHELL);
  const TRUF_NAME = { rose: "rose water heart", coconut: "coconut snowball", vanilla: "vanilla bean", caramel: "salted caramel", hazelnut: "hazelnut praline", pbcup: "peanut butter cup", cherry: "cherry cordial", mint: "mint leaf", pistachio: "pistachio", orange: "candied orange" };
  const truf = (kind, cx, base, k) => (kind && kind !== "none" && window.TEA_TRUF ? `<g transform="translate(${(cx - 30 * k).toFixed(1)} ${(base - 47 * k).toFixed(1)}) scale(${k})">${window.TEA_TRUF.inner(kind, false)}</g>` : "");
  const plate = (w, y) => `<rect x="${-w / 2}" y="${y}" width="${w}" height="5.5" rx="2.7" fill="${SLAB}" ${S(2)}/><path d="M${-w / 2 + 4},${y + 3.6} H${w / 2 - 4}" stroke="${GOLD}" stroke-width="1.5" stroke-linecap="round"/>`;
  P.stand = { name: "truffle stand", box: [-29, -80, 29, 0],
    draw(v) {
      return `<rect x="-12" y="-4" width="24" height="4" rx="2" fill="${GOLD}" ${S(1.8)}/><path d="M-3.5,-4 C-3.5,-7 -6,-8 -6,-10 H6 C6,-8 3.5,-7 3.5,-4 Z" fill="${GOLD}" ${S(1.8)}/>` +
        tube("M0,-12 V-70", GOLD, 2, 5) + `<circle cx="0" cy="-74.4" r="3.6" fill="none" ${S(4.6)}/><circle cx="0" cy="-74.4" r="3.6" fill="none" stroke="${GOLD}" stroke-width="1.8"/>` +
        `<g class="tr tr-a">${truf(v.a, -14, -13.5, 0.6)}</g><g class="tr tr-b">${truf(v.b, 14, -13.5, 0.6)}</g>${plate(58, -15)}` +
        `<g class="tr tr-c">${truf(v.c, 0, -45, 0.56)}</g>${plate(36, -46.5)}`;
    },
    // one truffle swaps flavour (always to a different kind of chocolate, so the shape and the colour both change) or is gone
    more(it) {
      const out = [];
      for (const k of ["a", "b", "c"]) {
        const now = it.v[k]; if (!now || now === "none") continue;
        out.push({ kind: "missing", subtle: true, to: { v: { [k]: "none" } }, say: `The ${TRUF_NAME[now]} is back!` });
        for (const t of TRUFS) if (SHELL[t] !== SHELL[now] && !["a", "b", "c"].some((j) => it.v[j] === t)) out.push({ kind: "swap", subtle: true, to: { v: { [k]: t } }, say: `There's the ${TRUF_NAME[now]} I remember!` });
      }
      return out;
    } };

  // a grandfather clock, the shop's showpiece: five designs, one per shop (v.d). Stands on 0,0, 40 wide, up to 165 tall.
  // The hands (v.k) are what may change; the pendulum swings gently in both pictures alike.
  const CLOCKS = [
    { name: "walnut moon-dial", c: WOOD, c2: WOOD_D, t: WOOD2, top: "moon", inlay: "fan" },
    { name: "green lacquer", c: COL.sage, c2: "#2f5a45", t: GOLD, top: "cornice", inlay: "sprig" },
    { name: "burgundy with brass finials", c: COL.coral, c2: "#8f3540", t: GOLD, top: "finials", inlay: "diamond" },
    { name: "slim ivory and gold", c: "#efdcae", c2: "#d6bd85", t: GOLD, top: "point", inlay: "diamond", slim: true },
    { name: "scroll-top sun and moon", c: WOOD_D, c2: "#754829", t: WOOD2, top: "scroll", inlay: "star" },
  ];
  const HANDS = { four: [[0, -10.6], [6.4, 3.7]], half8: [[0, 10.6], [-7.3, 1.9]] };   // [the long hand, the short hand]
  // From the floor up: bracket feet, a plinth with a little marquetry, the trunk with its glass door (two brass weights
  // on chains and the pendulum behind it), the hood with a square brass dial plate and a chapter ring, and the top.
  function clockArt(d, k) {
    const D = CLOCKS[d] || CLOCKS[0], c = D.c, c2 = D.c2, t = D.t, hw = D.slim ? 11 : 13, bw = D.slim ? 15 : 17, hd = D.slim ? 16 : 18;
    const R = (x, y, w, h, f, rx = 2, sw = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${S(sw)}/>`;
    const arch = D.top === "moon" || D.top === "scroll", pr = D.slim ? 11.8 : 13.2, fy = arch ? -126 : -131.5, dr = pr - 1.5, hands = HANDS[k] || HANDS.four, GL = "#f8f0dc";
    const ball = (x, y, r = 2.5) => `<path d="M${x},${y + r + 2.4} V${y + r - 0.5}" ${S(2.4)}/><circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" ${S(1.3)}/>`;
    let top = "";
    if (D.top === "moon") top = ball(-hd + 2.5, -158) + ball(hd - 2.5, -158) + `<path d="M${-hd},-153 C${-hd},-167 ${hd},-167 ${hd},-153 Z" fill="${c}" ${S(2)}/><path d="M-9,-155.4 Q0,-162.6 9,-155.4" fill="none" stroke="${t}" stroke-width="1.5" stroke-linecap="round"/><circle cx="0" cy="-156.2" r="1.5" fill="${GOLD}" ${S(1)}/>`;
    else if (D.top === "cornice") top = ball(-13, -164.2, 2.2) + ball(13, -164.2, 2.2) + R(-16, -164.5, 32, 6, c, 2) + R(-20, -160, 40, 7, t, 2.5) + `<path d="M-15,-156.5 H15" stroke="${c2}" stroke-width="1.4" stroke-linecap="round"/><path d="M-11,-161.6 H11" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/>`;
    else if (D.top === "finials") top = `<path d="M-19,-153 L-4,-162 V-153 Z M19,-153 L4,-162 V-153 Z" fill="${c}" ${S(2)}/><path d="M-14.5,-154.8 L-6,-159.8 M14.5,-154.8 L6,-159.8" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/>` + ball(-15.5, -158.6) + ball(15.5, -158.6) + ball(0, -161.4, 2.8);
    else if (D.top === "point") top = ball(-hd + 2, -157.6, 2.2) + ball(hd - 2, -157.6, 2.2) + `<path d="M${-hd - 1},-153 L0,-165 L${hd + 1},-153 Z" fill="${c}" ${S(2)}/><path d="M0,-155 L-8.5,-155.2 M0,-155 L-5.4,-158.6 M0,-155 V-161 M0,-155 L5.4,-158.6 M0,-155 L8.5,-155.2" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/><circle cx="0" cy="-155" r="1.6" fill="${GOLD}" ${S(0.9)}/>`;
    else top = tube("M-18,-153 C-18,-162 -8,-164 -5.4,-158.6", c, 2.6, 5.8) + tube("M18,-153 C18,-162 8,-164 5.4,-158.6", c, 2.6, 5.8) +
      `<circle cx="-5.2" cy="-157.6" r="2.3" fill="${GOLD}" ${S(1.3)}/><circle cx="5.2" cy="-157.6" r="2.3" fill="${GOLD}" ${S(1.3)}/>` + ball(0, -161.6, 2.6);
    // the painted arch over the dial: a navy night with a gold moon and two stars, or the sun and the moon together
    const lun = !arch ? "" : `<path d="M${-pr + 2.6},${fy - pr + 0.5} C${-pr + 2.6},${fy - pr - 11.5} ${pr - 2.6},${fy - pr - 11.5} ${pr - 2.6},${fy - pr + 0.5} Z" fill="${COL.sky}" ${S(1.4)}/>` +
      (D.top === "scroll" ? `<circle cx="-4.4" cy="${fy - pr - 3.6}" r="2.5" fill="${GOLD}"/><path d="M-4.4,${fy - pr - 7.4} v.1 M-8.1,${fy - pr - 3.6} h.1 M-7,${fy - pr - 6.3} h.1 M-1.8,${fy - pr - 6.3} h.1" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/><circle cx="4.6" cy="${fy - pr - 3.8}" r="2.4" fill="${CREAM}"/><circle cx="5.9" cy="${fy - pr - 4.6}" r="2" fill="${COL.sky}"/>`
        : `<circle cx="0" cy="${fy - pr - 3.8}" r="2.7" fill="${GOLD}"/><circle cx="1.5" cy="${fy - pr - 4.7}" r="2.2" fill="${COL.sky}"/><path d="M-6.4,${fy - pr - 2.6} h.1 M6,${fy - pr - 3.4} h.1 M4.2,${fy - pr - 6.4} h.1" stroke="${CREAM}" stroke-width="1.2" stroke-linecap="round"/>`);
    const inlay = D.inlay === "fan" ? `<path d="M-7,-12.6 A7,7 0 0 1 7,-12.6 Z" fill="${t}" ${S(1.1)}/><path d="M0,-12.6 V-19 M0,-12.6 L-4.6,-17.4 M0,-12.6 L4.6,-17.4" ${S(0.9)}/>`
      : D.inlay === "sprig" ? `<path d="M-7,-12 C-3,-13 2,-15 6.5,-20.5" fill="none" stroke="${GOLD}" stroke-width="1.3" stroke-linecap="round"/><circle cx="-2.6" cy="-17" r="1.7" fill="${GOLD}"/><circle cx="3.4" cy="-14" r="1.7" fill="${GOLD}"/><circle cx="6.6" cy="-20.6" r="1.6" fill="${GOLD}"/><circle cx="-6" cy="-14.6" r="1.1" fill="${GOLD}"/>`
      : D.inlay === "star" ? sparkle(0, -16.4, 5, GOLD, 1.1)
      : `<path d="M-6,-16.4 L0,-21.2 L6,-16.4 L0,-11.6 Z" fill="${GOLD}" ${S(1.1)}/><circle cx="0" cy="-16.4" r="1.2" fill="${c}"/>`;
    const wx = D.slim ? 4.3 : 5.6, weight = (x, y) => `<path d="M${x},-97 V${y - 9}" stroke="${GOLD2}" stroke-width="0.9" stroke-dasharray="1.4 1.2"/><rect x="${x - 1.8}" y="${y - 9}" width="3.6" height="9" rx="1.3" fill="${GOLD}" ${S(1.1)}/>`;
    return shadow(44) +
      R(-bw - 1, -4.5, 8, 4.5, c2, 1.5, 1.7) + R(bw - 7, -4.5, 8, 4.5, c2, 1.5, 1.7) + R(-bw - 2, -8, bw * 2 + 4, 4.5, t, 2, 1.7) +   // the feet and the base moulding
      R(-bw, -27, bw * 2, 20, c) + `<rect x="${-bw + 3.4}" y="-24" width="${bw * 2 - 6.8}" height="14" rx="1.5" fill="none" stroke="${c2}" stroke-width="1.2"/>` + inlay +   // the plinth and its marquetry
      R(-hw, -104, hw * 2, 76, c) +                                                                                                  // the trunk
      `<rect x="${-hw + 3.6}" y="-99.5" width="${hw * 2 - 7.2}" height="66" rx="${arch ? hw - 3.6 : 2.4}" fill="${GL}" ${S(1.7)}/>` +  // the glass door
      weight(-wx, -66) + weight(wx, -74) +
      `<g transform="translate(0 -96)"><g class="pend"><path d="M0,0 V40" stroke="${GOLD2}" stroke-width="1.5" stroke-linecap="round"/><circle cx="0" cy="43" r="5" fill="${GOLD}" ${S(1.5)}/><circle cx="0" cy="43" r="2.5" fill="none" stroke="${GOLD2}" stroke-width="1"/></g></g>` +
      `<circle cx="${hw - 1.9}" cy="-66" r="0.9" fill="${GOLD}"/>` +
      R(-bw - 1.5, -31.5, bw * 2 + 3, 5, t, 2, 1.7) +                                                                                // the two waist mouldings
      `<path d="M${-hw},-104.5 h${-(hd - hw)} q0,7 ${hd - hw},8 Z M${hw},-104.5 h${hd - hw} q0,7 ${-(hd - hw)},8 Z" fill="${c2}" ${S(1.5)}/>` +
      R(-hd - 1.5, -110.5, hd * 2 + 3, 5.5, t, 2, 1.8) +
      top + R(-hd, -154, hd * 2, 45, c) +                                                                                            // the hood
      `<path d="M${-hd + 2.3},-150.5 V-113.5 M${hd - 2.3},-150.5 V-113.5" stroke="${t}" stroke-width="1.4" stroke-linecap="round"/>` + lun +
      `<g class="dial">` + R(-pr, fy - pr, pr * 2, pr * 2, GOLD, 1.6, 1.6) +                                                          // the square brass dial plate
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${a * (pr - 2.1)}" cy="${fy + b * (pr - 2.1)}" r="0.9" fill="${GOLD2}"/>`).join("") +
      `<circle cx="0" cy="${fy}" r="${dr}" fill="${CREAM}" ${S(1.1)}/><circle cx="0" cy="${fy}" r="${(dr * 0.56).toFixed(1)}" fill="none" stroke="${GOLD}" stroke-width="0.9"/>` +
      Array.from({ length: 12 }, (_, i) => i % 3 ? `<circle cx="0" cy="${-dr + 1.9}" r="0.5" fill="${INK}" transform="translate(0 ${fy}) rotate(${i * 30})"/>` : `<path d="M0,${-dr + 1.2} v2" transform="translate(0 ${fy}) rotate(${i * 30})" ${S(1.2)}/>`).join("") +
      `<g transform="translate(0 ${fy}) scale(${(dr / 13.6).toFixed(3)})"><path d="M0,0 L${hands[0][0]},${hands[0][1] * 0.84}" ${S(1.6)}/><path d="M0,0 L${hands[1][0]},${hands[1][1]}" ${S(2.3)}/><circle cx="${hands[1][0] * 0.74}" cy="${hands[1][1] * 0.74}" r="1.7" fill="${INK}"/><circle r="1.9" fill="${GOLD}" ${S(1)}/></g></g>`;
  }
  P.gclock = { name: "grandfather clock", box: [-20, -166, 20, 2], kinds: ["four", "half8"], kindSubtle: true, kindSay: "The clock tells the right time again.",
    draw(v) { return clockArt(v.d, v.k); } };

  // a brass easel frame with a friend's photo in it (the house head-and-shoulders portrait, baked in js/friends.js)
  P.photo = { name: "photo", box: [-17, -36, 17, 0],
    draw(v) {
      const F = (window.TEA_FRIENDS || {}).art || {}, f = F[v.who], c = nid("ph");
      const pic = f ? `<svg x="-13" y="-32" width="26" height="27" viewBox="${f.vb}" preserveAspectRatio="xMidYMid slice" overflow="hidden">${f.svg}</svg>` : icon("heart", 0, -18, 16);
      return `<path d="M-11,-3 L-15,0 M11,-3 L15,0" ${S(2.4)}/><rect x="-16.5" y="-35.5" width="33" height="34" rx="4" fill="${GOLD}" ${S(2)}/>` +
        `<clipPath id="${c}"><rect x="-13" y="-32" width="26" height="27" rx="2"/></clipPath><rect x="-13" y="-32" width="26" height="27" rx="2" fill="#f3ead0"/><g clip-path="url(#${c})">${pic}</g>` +
        `<rect x="-13" y="-32" width="26" height="27" rx="2" fill="none" ${S(1.5)}/><circle cx="-14.6" cy="-33.6" r="1" fill="${GOLD2}"/><circle cx="14.6" cy="-33.6" r="1" fill="${GOLD2}"/>`;
    },
    // the photo shows a different friend: only ever one whose colours are far from this one's (measured when baked)
    more(it) {
      const T = window.TEA_FRIENDS || {}, far = (T.far || {})[it.v.who] || [], name = ((T.art || {})[it.v.who] || {}).name || "my friend";
      return far.map((who) => ({ kind: "swap", to: { v: { who } }, say: `That's ${name}'s photo, just as it was!` }));
    } };

  // a Persian-style rug, flat and seen from the front: a border band, a gold line, a middle medallion with two
  // pendants, a fan in each corner and a cream fringe at both ends. Anchor: the middle of its bottom edge.
  const RUGS = {   // field, border, medallion, the medallion's heart, the two pendants, the inner line, the corner fans
    coral: { f: COL.coral, bd: COL.sky, med: COL.butter, inn: COL.sky, pen: COL.cream, line: COL.butter, fan: COL.butter },
    sky: { f: COL.sky, bd: COL.coral, med: COL.butter, inn: COL.coral, pen: COL.cream, line: COL.butter, fan: COL.butter },
    cream: { f: COL.cream, bd: COL.sky, med: COL.coral, inn: COL.butter, pen: COL.coral, line: COL.butter, fan: COL.butter },
    rose: { f: "#d9949a", bd: COL.sage, med: COL.cream, inn: COL.sage, pen: COL.cream, line: COL.butter, fan: COL.butter },
    gold: { f: COL.butter, bd: COL.sky, med: COL.coral, inn: COL.cream, pen: COL.sky, line: COL.cream, fan: COL.coral },
    // the heirloom rug (Jaime's pick): the same design with a second border line, corner motifs, worn specks and a lighter
    // band, in colours halfway between the bold rug and a faded one. "oat" is its pale-field twin, used as a difference.
    heir: { f: COL.heir, bd: "#455884", med: "#dfbc61", inn: "#455884", pen: COL.oat, line: "#dfbc61", fan: "#dfbc61", fine: "#c4767a" },
    oat: { f: COL.oat, bd: "#455884", med: COL.heir, inn: "#dfbc61", pen: COL.heir, line: "#dfbc61", fan: "#dfbc61", fine: "#e7d8b4" },
    terra: { f: "#c48a6a", bd: "#7d949c", med: "#d3b46f", inn: "#7d949c", pen: COL.oat, line: COL.oat, fan: "#d3b46f" },
  };
  P.rug = { name: "rug", box: [-77, -27, 77, 1], cols: ["heir", "oat"],
    draw(v) {
      const K = RUGS[v.c] || RUGS.heir;
      const loz = (x, w, h, fill, sw = 1.3) => `<path d="M${x - w},-13 L${x},${-13 - h} L${x + w},-13 L${x},${-13 + h} Z" fill="${fill}" ${S(sw)}/>`;
      let fr = ""; for (let y = -23.5; y < -1; y += 3.6) fr += `M-76.4,${y} H-72 M72,${y} H76.4 `;
      const fan = (x, y, sx, sy) => `<path d="M${x},${y} h${7 * sx} a7,6 0 0 ${sx * sy > 0 ? 1 : 0} ${-7 * sx},${6 * sy} Z" fill="${K.fan}" ${S(1.1)}/>`;
      return `<path d="${fr}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="${fr}" stroke="${CREAM}" stroke-width="1.1" stroke-linecap="round"/>` +
        `<rect x="-72" y="-26" width="144" height="26" rx="2.5" fill="${K.bd}" ${S(2.2)}/>` +
        `<rect x="-67.6" y="-21.8" width="135.2" height="17.6" rx="1.5" fill="${K.f}" stroke="${K.line}" stroke-width="1.6"/>` +
        (K.fine ? `<rect x="-70" y="-24" width="140" height="22" rx="2" fill="none" stroke="${COL.oat}" stroke-width="0.8"/><rect x="-52" y="-21" width="12" height="16" fill="${K.fine}"/><rect x="40" y="-21" width="12" height="16" fill="${K.fine}"/>` +
          [[-46, -17.5], [46, -17.5], [-46, -8.5], [46, -8.5]].map(([x, y]) => `<path d="M${x - 2.6},${y} L${x},${y - 2.2} L${x + 2.6},${y} L${x},${y + 2.2} Z" fill="${K.pen}" ${S(0.8)}/>`).join("") +
          `<path d="M-60,-10 h2 M-14,-18.6 h1.6 M24,-7 h2 M58,-16 h1.6 M9,-19 h1.4 M-25,-7.4 h1.6" stroke="${K.pen}" stroke-width="1.1" stroke-linecap="round"/>` : "") +
        fan(-66.6, -20.8, 1, 1) + fan(66.6, -20.8, -1, 1) + fan(-66.6, -5.2, 1, -1) + fan(66.6, -5.2, -1, -1) +
        loz(-33, 5, 3.4, K.pen, 1.1) + loz(33, 5, 3.4, K.pen, 1.1) + `<path d="M-27,-13 H-21 M21,-13 H27" stroke="${K.line}" stroke-width="1.5" stroke-linecap="round"/>` +
        loz(0, 19, 7.4, K.med, 1.4) + loz(0, 11.5, 4.4, K.inn, 1.1) + `<circle cx="0" cy="-13" r="1.7" fill="${K.pen === K.inn ? K.med : K.pen}"/>`;
    } };
  // ===== the end of the shared shop kit =====

  // -- the wall --
  P.window = { name: "window", box: [-6, -11, 50, 49], cols: ["coral", "sky", "butter", "sage"], noun: "awning", sun: true,
    details: [
      { key: "pot", vals: [false, true], kind: "detail", say: (a) => (a ? "The flowerpot is back on the sill." : "The windowsill is just as it was.") },
    ],
    draw(v) {
      const c = nid("w"), sx = v.sun === "l" ? 11 : 33, cx = v.sun === "l" ? 33 : 11;
      let aw = "M-6,-11 H50 V1"; for (let i = 0; i < 4; i++) aw += " q-7,8 -14,0";
      return `<rect x="-4" y="-5" width="52" height="48" rx="6" fill="${WOOD2}" ${S(2.2)}/>` +
        `<clipPath id="${c}"><rect width="44" height="38" rx="2"/></clipPath><g clip-path="url(#${c})"><rect width="44" height="38" fill="#d9ecf2"/>` +
        icon("sun", sx, 9.5, 15) + cloud(cx, 11, 0.42, 1.2) +
        `<path d="M-6,42 C6,20 20,22 32,42 Z" fill="${GRN}"/><path d="M16,42 C28,26 42,26 52,42 Z" fill="#a9c990"/></g>` +
        `<rect width="44" height="38" rx="2" fill="none" ${S(2)}/><path d="M22,0 V38 M0,19 H44" ${S(2.2)}/>` +
        `<path d="${aw} Z" fill="${COL[v.c]}" ${S(2.2)}/><rect x="-6" y="42" width="56" height="7" rx="3" fill="${WOOD2}" ${S(2.2)}/>` +
        (v.pot ? leaf(32.4, 29, 0.62, -30, GRN) + leaf(39.6, 28.6, 0.62, 120, GRN3) + icon("flower", 36, 24.4, 10) +
          `<path d="M31.4,42.4 L32.6,35.6 H39.4 L40.6,42.4 Z" fill="${COL.terra}" ${S(1.6)}/><rect x="30.6" y="33.4" width="10.8" height="3.6" rx="1.4" fill="${COL.terra}" ${S(1.5)}/>` : "");
    } };

  // -- the ceiling: a rail of hanging cups, or a tea-leaf garland --
  // a china cup hung from a little hook: white with a gold rim, a gold D-loop handle and a rose print
  P.railcup = { name: "hanging cup", box: [-12, 0, 18.5, 27.5], lop: true, cols: ["coral", "butter", "sky"], colSubtle: true, gone: true, noun: "rose on the hanging cup",
    details: [{ key: "nh", vals: [false, true], kind: "detail", say: "The hanging cup has its handle back." }],
    draw(v) {
      const body = "M-11,7 H11 V15 C11,23 7,27 0,27 C-7,27 -11,23 -11,15 Z";
      return `<path d="M0,0 V2.2 a2.5,2.5 0 1 0 2.5,2.5" fill="none" ${S(1.7)}/>` + (v.nh ? "" : tube("M11,10 C17.4,9.4 17.4,19.6 9.6,19", GOLD, 1.9, 5.5)) +
        `<path d="${body}" fill="${CHINA}"/><path d="M-10,9.4 H10" stroke="${GOLD}" stroke-width="1.7" stroke-linecap="round"/>${rose(0, 18, 4.6, COL[v.c])}<path d="${body}" fill="none" ${S(2)}/>`;
    } };
  // a trail of ivy hanging from the vine (the ivy ceiling)
  const ivyLeaf = (x, y, k = 1, rot = 0, fill = GRN2) => `<path d="M0,-4.6 L2,-1.6 L5.2,-2.2 L3.7,1.6 L0,4.8 L-3.7,1.6 L-5.2,-2.2 L-2,-1.6 Z" fill="${fill}" ${S(1.1 / k)} transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"/>`;
  P.trail = { name: "ivy trail", box: [-10, 0, 10, 31], lop: true, gone: true,
    draw() {
      return `<path d="M0,0 C4,7 -5,13 -1,20 C1,24 3,25 2,28" fill="none" ${S(1.7)}/>` + ivyLeaf(4.6, 5.6, 0.95, 40, GRN) + ivyLeaf(-4.8, 12, 1, -50, GRN2) + ivyLeaf(4, 19.4, 0.9, 60, GRN3) + ivyLeaf(1.6, 27, 0.8, 170, GRN2);
    } };
  P.bloom = { name: "blossom", box: [-17, -11, 17, 15], cols: ["cream", "coral"], gone: true,
    draw(v) {
      return leaf(-11, 2, 1, -20, GRN) + leaf(11, 2, 1, 110, GRN3) +
        [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5.8" rx="4.8" ry="6" fill="${COL[v.c]}" transform="translate(0 2) rotate(${a})" ${S(1.4)}/>`).join("") + `<circle cx="0" cy="2" r="4" fill="${COL.butter}" ${S(1.4)}/>`;
    } };

  // -- the counter --
  P.sugar = { name: "sugar jar", box: [-15, -27, 15, 0], cols: ["coral", "sky", "butter", "sage"], gone: true, noun: "sugar jar lid",
    draw(v) {
      const cube = (x, y, r) => `<rect x="${x - 3.8}" y="${y - 3.8}" width="7.6" height="7.6" rx="1.5" fill="#fff" ${S(1.2)} transform="rotate(${r} ${x} ${y})"/>`;
      return `<rect x="-13.5" y="-19.5" width="27" height="19.5" rx="5.5" fill="${GLASS}" ${S(2)}/>${cube(-5.2, -5.6, 8)}${cube(5, -6, -10)}${cube(0, -12.6, 18)}` +
        `<rect x="-13.5" y="-19.5" width="27" height="19.5" rx="5.5" fill="none" ${S(2)}/><rect x="-4.5" y="-26.4" width="9" height="3.4" rx="1.4" fill="${COL[v.c]}" ${S(1.5)}/><rect x="-12" y="-24.2" width="24" height="6" rx="2.5" fill="${COL[v.c]}" ${S(1.8)}/>`;
    } };
  // two china cups on a saucer: white, a gold rim and a gold handle each, and a little rose print
  P.cups = { name: "stack of cups", box: [-16, -26, 19, 2], cols: ["coral", "butter", "sky"], colSubtle: true, gone: true, noun: "rose print on the cups",
    details: [{ key: "one", vals: [false, true], kind: "count", say: "Both cups are back on the saucer." }],
    draw(v) {
      const c = (y) => tube(`M9.4,${y - 9.6} C15.6,${y - 10} 15.6,${y - 3} 8.4,${y - 3.4}`, GOLD, 1.7, 5) +
        `<path d="M-10,${y - 12.4} h20 v5.6 c0,5 -4,6.8 -10,6.8 s-10,-1.8 -10,-6.8 Z" fill="${CHINA}" ${S(1.9)}/><path d="M-9,${y - 9.8} h18" stroke="${GOLD}" stroke-width="1.5" stroke-linecap="round"/>${rose(0, y - 4.8, 2.9, COL[v.c])}`;
      return `<ellipse cx="0" cy="-1.5" rx="15" ry="3" fill="${CHINA}" ${S(1.8)}/><path d="M-10.5,-.6 C-4,.9 4,.9 10.5,-.6" fill="none" stroke="${GOLD}" stroke-width="1.3" stroke-linecap="round"/>${c(-2)}${v.one ? "" : c(-12.6)}`;
    } };
  // a little print for cloth: polka dots or tiny five-dot flowers (new cloth never gets stripes)
  const PRINT = { band: "banded", dots: "polka-dot", flowers: "little flower", plain: "plain" };
  const dots = (pts, col, r = 1.8) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`).join("");
  const posies = (pts, col, mid, k = 1) => pts.map(([x, y]) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${y - 1.7 * k}" r="${1.35 * k}" fill="${col}" transform="rotate(${a} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${0.95 * k}" fill="${mid}"/>`).join("");
  const printSay = (noun) => (from) => (from === "plain" ? `The ${noun} is plain again.` : `The ${noun} has its ${PRINT[from]} print again.`);
  P.towel = { name: "tea towel", box: [-14, -2, 14, 35], cols: ["sky", "coral", "butter", "sage"], gone: true,
    details: [{ key: "p", vals: ["band", "dots", "flowers"], kind: "pattern", say: printSay("tea towel") }],
    draw(v) {
      const d = "M-12,0 H12 V30 q-3,4 -6,0 q-3,4 -6,0 q-3,4 -6,0 q-3,4 -6,0 Z", c = COL[v.c];
      const pr = v.p === "dots" ? dots([[-7, 6.5], [0, 6.5], [7, 6.5], [-10, 13], [-3.5, 13], [3.5, 13], [10, 13], [-7, 19.5], [0, 19.5], [7, 19.5], [-3.5, 26], [3.5, 26]], c)
        : v.p === "flowers" ? posies([[-6, 8], [6, 8], [0, 16.5], [-6, 25], [6, 25]], c, v.c === "butter" ? CREAM : COL.butter)
        : `<path d="M-12,17 H12 V25 H-12 Z" fill="${c}"/><path d="M-12,8 H12" stroke="${c}" stroke-width="3"/>`;
      return `<path d="${d}" fill="${TIN}"/>${pr}` +
        `<path d="${d}" fill="none" ${S(2)}/><rect x="-14" y="-2" width="28" height="4.5" rx="2" fill="${GOLD}" ${S(1.7)}/>`;
    } };

  // -- the floor --
  P.bigplant = { name: "big plant", box: [-31, -77, 31, 2], cols: ["terra", "butter", "cream"], kinds: ["leafy", "flower"], kindNoun: "big plant", noun: "big plant pot",
    details: [
      { key: "n", vals: [3, 2], kind: "count", when: (v) => v.k === "flower", say: "All three flowers are back on the big plant." },
      { key: "nl", vals: [false, true], kind: "detail", when: (v) => v.k !== "flower", say: "The big plant has its tall leaf back." },
    ],
    draw(v) {
      const c = COL[v.c];
      return shadow(50) +
        `<path d="M0,-30 C-6,-46 -22,-52 -30,-46 C-26,-36 -14,-30 0,-30 Z M0,-30 C6,-48 22,-56 31,-50 C28,-38 14,-30 0,-30 Z${v.nl ? "" : " M0,-30 C-10,-52 -8,-70 0,-76 C8,-70 10,-52 0,-30 Z"}" fill="${GRN}" ${S(2)}/>` +
        `<path d="M0,-30 C-4,-44 -16,-58 -24,-62 C-26,-50 -14,-36 0,-30 Z M0,-30 C4,-44 16,-60 24,-64 C27,-52 14,-36 0,-30 Z" fill="${GRN2}" ${S(2)}/>` +
        (v.k === "flower" ? (v.n === 2 ? "" : icon("flower", -19, -52, 15)) + icon("flower", 20, -55, 15) + icon("flower", 1, -66, 15) : "") +
        `<path d="M-15,0 l-3,-28 h36 l-3,28 Z" fill="${c}" ${S(2.2)}/><rect x="-20" y="-33" width="40" height="8" rx="3" fill="${c}" ${S(2.2)}/>`;
    } };
  // a burlap sack of tea leaves, its top rolled open (swap this part for another floor piece if the sack goes)
  P.sack = { name: "sack of tea leaves", box: [-18, -37, 18, 2], gone: true, slide: true,
    details: [{ key: "nl", vals: [false, true], kind: "detail", say: "The sack of tea leaves has its label back." }],
    draw(v) {
      return shadow(34) + leaf(-6, -30, 1.15, 20, GRN2) + leaf(6, -31, 1.15, 80, GRN) + leaf(0, -34, 1.1, 50, GRN3) +
        `<path d="M-13,-25 C-19,-17 -18,-6 -15,-1 C-14,.4 -12,1 -10,1 H10 C12,1 14,.4 15,-1 C18,-6 19,-17 13,-25 Z" fill="${BURLAP}" ${S(2.2)}/>` +
        `<path d="M-9,-8 q2,2 4,0 M3,-5 q2,2 4,0 M-12,-15 q1.6,1.6 3.2,0 M9,-16 q1.6,1.6 3.2,0" fill="none" stroke="${BURLAP2}" stroke-width="1.3" stroke-linecap="round"/>` +
        `<rect x="-15" y="-29" width="30" height="7" rx="3.5" fill="${BURLAP2}" ${S(2)}/>` +
        (v.nl ? "" : `<rect x="-6.5" y="-19" width="13" height="12" rx="2" fill="${CREAM}" ${S(1.3)}/>` + leaf(0, -13, 0.72, 0, GRN2));
    } };
  P.stool = { name: "stool", box: [-18, -33, 18, 2], cols: ["coral", "sky", "butter", "sage"], gone: true, slide: true, noun: "stool cushion",
    details: [{ key: "nleg", vals: [false, true], kind: "detail", say: "The stool has all three legs again." }],
    draw(v) {
      const legs = "M-11,-20 L-14,0 M11,-20 L14,0" + (v.nleg ? "" : " M0,-20 V-1");
      return shadow(34) + `<path d="${legs}" ${S(4.6)}/><path d="${legs}" stroke="${WOOD}" stroke-width="1.6" stroke-linecap="round"/>` +
        `<rect x="-17" y="-24" width="34" height="6" rx="3" fill="${WOOD2}" ${S(2)}/><path d="M-15,-24 C-15,-34 15,-34 15,-24 Z" fill="${COL[v.c]}" ${S(2)}/>`;
    } };
  // a watering can with a proper rose on its spout
  P.can = { name: "watering can", box: [-27, -31, 22, 2], lop: true, cols: ["butter", "coral", "sky", "sage"], gone: true, slide: true,
    details: [{ key: "nh", vals: [false, true], kind: "detail", say: "The watering can has its handle back." }],
    draw(v) {
      const c = COL[v.c], body = "M-12,-22 H12 V-4 C12,-1.5 10,0 8,0 H-8 C-10,0 -12,-1.5 -12,-4 Z";
      return shadow(32) + `<path d="M11,-18 C24,-20 24,-3 11,-5" fill="none" ${S(2.2)}/>` + tube("M-11,-9 L-20.5,-22.5", c, 3.4, 7.2) +
        `<g transform="translate(-21.6 -24) rotate(-35)"><rect x="-5" y="-5.2" width="10" height="5.6" rx="2.2" fill="${c}" ${S(1.7)}/><circle cx="-2.4" cy="-2.6" r=".7" fill="${INK}"/><circle cx="0" cy="-2.6" r=".7" fill="${INK}"/><circle cx="2.4" cy="-2.6" r=".7" fill="${INK}"/></g>` +
        `<path d="${body}" fill="${c}"/><path d="M-12,-15 H12" stroke="${v.c === "butter" ? CREAM : GOLD}" stroke-width="2.2"/><path d="${body}" fill="none" ${S(2.2)}/>` +
        (v.nh ? "" : `<path d="M-8,-22 C-8,-31 8,-31 8,-22" fill="none" ${S(2)}/>`);
    } };

  // -- the table --
  P.pot = { name: "little teapot", box: [-25, -29, 21, 0], lop: true, cols: ["coral", "butter", "sky"], colSubtle: true, gone: true, noun: "rose on the little teapot",
    details: [{ key: "nl", vals: [false, true], kind: "detail", say: "The little teapot has its lid back on." }],
    draw(v) {   // the same china: white, gold rim, gold handle and knob, a rose on its side
      const body = "M-13,-16 C-13,-25 13,-25 13,-16 V-5 C13,-2 10,0 7,0 H-7 C-10,0 -13,-2 -13,-5 Z";
      return tube("M12,-13.5 C20,-15 20,-4.6 11.6,-5.2", GOLD, 1.8, 5.2) + `<path d="M-11,-6 C-19,-7 -18,-15 -24,-20 L-20,-24 C-15,-19 -15,-14 -11,-13 Z" fill="${CHINA}" ${S(1.8)}/><path d="M-22.6,-21.2 L-20.6,-23.2" stroke="${GOLD}" stroke-width="1.6" stroke-linecap="round"/>` +
        `<path d="${body}" fill="${CHINA}"/><path d="M-10.6,-2.6 H10.6" stroke="${GOLD}" stroke-width="1.5" stroke-linecap="round"/>${rose(0, -10.6, 4.8, COL[v.c])}<path d="${body}" fill="none" ${S(2)}/>` +
        (v.nl ? `<ellipse cx="0" cy="-22.4" rx="7" ry="2.2" fill="${SHADOW}" ${S(1.4)}/>`
          : `<ellipse cx="0" cy="-22" rx="8.5" ry="3" fill="${CHINA}" ${S(1.6)}/><path d="M-5.4,-21.4 C-2,-20.4 2,-20.4 5.4,-21.4" fill="none" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/><circle cx="0" cy="-26" r="2.4" fill="${GOLD}" ${S(1.4)}/>`);
    } };

  // -- new corners of the shop (2026-12-25), so a change can be anywhere --
  // a little framed picture hung from a nail on the left wall. Its anchor is the nail, so a tilt swings it from there.
  P.frame = { name: "little picture", box: [-13, 0, 13, 42], gone: true, turn: 9,
    details: [{ key: "m", vals: ["flower", "heart", "star", "sun"], kind: "swap", say: "The little picture on the wall is the right one again." }],
    draw(v) {
      return `<path d="M0,1.6 L-9,12 M0,1.6 L9,12" fill="none" ${S(1.3)}/><rect x="-13" y="11" width="26" height="30" rx="3" fill="${WOOD2}" ${S(2)}/>` +
        `<rect x="-9.5" y="14.5" width="19" height="23" rx="1.5" fill="${CREAM}" ${S(1.3)}/>` + icon(v.m || "flower", 0, 26, 15.5) +
        `<circle cx="0" cy="1.6" r="1.7" fill="${GOLD2}" ${S(1)}/>`;
    } };
  // an oven mitt hung by its loop from the counter's edge; the thumb gives it a left and a right
  P.mitt = { name: "oven mitt", box: [-16, -3, 10, 36], lop: true, cols: ["coral", "sky", "sage", "butter"], gone: true,
    details: [{ key: "p", vals: ["plain", "dots", "flowers"], kind: "pattern", say: printSay("oven mitt") }],
    draw(v) {
      const c = COL[v.c], dot = v.c === "butter" ? CREAM : COL.cream;
      const pr = v.p === "dots" ? dots([[-4, 15.5], [4, 15.5], [0, 21], [-4, 26.5], [4, 26.5], [0, 31.6], [-12, 20]], dot, 1.7)
        : v.p === "flowers" ? posies([[-3.4, 16.4], [3.8, 23.4], [-2.6, 30]], dot, v.c === "butter" ? COL.terra : COL.butter) : "";
      return `<path d="M-2.6,5 C-3.2,-1.8 3.2,-1.8 2.6,5" fill="none" ${S(1.7)}/>` +
        `<path d="M-8.4,14 C-13.6,13.4 -15.4,20 -12.4,24.6 C-11.2,26.4 -9.4,26 -8.4,24.6 Z" fill="${c}" ${S(1.8)}/>` +
        `<path d="M-8.5,9 H8.5 V26.5 C8.5,32.6 4.8,35.5 0,35.5 C-4.8,35.5 -8.5,32.6 -8.5,26.5 Z" fill="${c}" ${S(2)}/>` + pr +
        `<rect x="-9.6" y="4" width="19.2" height="6.4" rx="2.4" fill="${TIN}" ${S(1.8)}/>`;
    } };
  // a wicker basket of lemons on the floor, with a cloth tucked round the rim
  P.basket = { name: "basket of lemons", box: [-17, -28, 17, 2], cols: ["coral", "sky", "sage", "cream"], gone: true, slide: true, noun: "cloth in the lemon basket",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "Three lemons in the basket again." }],
    draw(v) {
      const lemon = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="6.6" ry="5" fill="${KETTLE}" ${S(1.6)}/><path d="M${x + 6.2},${y - 0.6} l2,-.7" ${S(1.5)}/><path d="M${x - 3.4},${y - 1.8} q2,-1.4 4.2,-.7" fill="none" stroke="${CREAM}" stroke-width="1.2" stroke-linecap="round"/>`;
      let cl = "M-15.5,-17 H15.5 V-14"; for (let i = 0; i < 5; i++) cl += " q-3.1,4.4 -6.2,0";
      return shadow(30) + (v.n === 2 ? "" : leaf(3.6, -26.6, 0.62, 30, GRN2) + lemon(0, -21.6)) + lemon(-8, -17.6) + lemon(7.6, -17) +
        `<path d="M-15,-14 L-12,-1.4 C-11.6,.2 -10.8,1 -9.6,1 H9.6 C10.8,1 11.6,.2 12,-1.4 L15,-14 Z" fill="${WOOD2}" ${S(2.2)}/>` +
        `<path d="M-9.6,-7.6 q2,2 4,0 M1.6,-7.6 q2,2 4,0 M-4,-3.4 q2,2 4,0 M6.6,-3.4 q2,2 4,0 M-10.6,-3.4 q1.6,1.6 3.2,0" fill="none" stroke="${WOOD}" stroke-width="1.3" stroke-linecap="round"/>` +
        `<path d="${cl} Z" fill="${COL[v.c]}" ${S(1.7)}/>`;
    } };

  // a little bud vase of three flowers on the table
  P.vase = { name: "little vase", box: [-10, -33, 10, 0], cols: ["sky", "sage", "butter", "cream"], gone: true,
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "Three flowers in the little vase again." }],
    draw(v) {
      const c = COL[v.c];
      return `<path d="M0,-14 C-1,-19 -4,-21 -5,-24 M0,-14 C1,-19 4,-20 5,-23.4${v.n === 2 ? "" : " M0,-14 V-27"}" fill="none" ${S(1.5)}/>` + leaf(-3.6, -17, 0.5, -30, GRN) +
        icon("flower", -5, -24, 10.5) + icon("flower", 5, -23.4, 10.5) + (v.n === 2 ? "" : icon("flower", 0, -28.8, 12)) +
        `<path d="M-4.2,-13.4 C-9,-11.6 -9.4,-2.6 -6,0 H6 C9.4,-2.6 9,-11.6 4.2,-13.4 Z" fill="${c}" ${S(2)}/><rect x="-5" y="-15.6" width="10" height="3.4" rx="1.4" fill="${c}" ${S(1.6)}/>` +
        `<path d="M-5.6,-6 C-2,-4.6 2,-4.6 5.6,-6" fill="none" stroke="${v.c === "butter" ? CREAM : GOLD}" stroke-width="1.5" stroke-linecap="round"/>`;
    } };

  // ---------- item geometry ----------
  function box(it) {
    if (!it || it.gone) return null;
    const b = P[it.part].box, x = it.x + (it.dx || 0);
    let f = it.flip ? [-b[2], b[1], -b[0], b[3]] : b;
    if (it.sz) f = f.map((u) => u * it.sz);   // a little bigger or smaller, about its anchor
    if (!it.rot) return [x + f[0], it.y + f[1], x + f[2], it.y + f[3]];
    // tilted about its anchor: the box round the four turned corners
    const a = (it.rot * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), xs = [], ys = [];
    for (const [px, py] of [[f[0], f[1]], [f[2], f[1]], [f[0], f[3]], [f[2], f[3]]]) { xs.push(px * co - py * si); ys.push(px * si + py * co); }
    return [x + Math.min(...xs), it.y + Math.min(...ys), x + Math.max(...xs), it.y + Math.max(...ys)];
  }
  const overlap = (a, b, pad = 0) => !!a && !!b && a[0] < b[2] + pad && b[0] < a[2] + pad && a[1] < b[3] + pad && b[1] < a[3] + pad;
  const union = (a, b) => (!a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  const apply = (it, to) => Object.assign({}, it, to, { v: Object.assign({}, it.v, to.v || {}) });
  // a shade change: the whole item a step lighter or darker (lightness only, so it reads the same for colour-blind players)
  const SHADES = { dk: [0.7, 0], lt: [0.72, 0.28] };
  function shaded(sh, inner) {
    const f = SHADES[sh]; if (!f) return inner;
    const id = nid("sh"), fn = (c) => `<feFunc${c} type="linear" slope="${f[0]}" intercept="${f[1]}"/>`;
    return `<filter id="${id}" color-interpolation-filters="sRGB"><feComponentTransfer>${fn("R")}${fn("G")}${fn("B")}</feComponentTransfer></filter><g filter="url(#${id})">${inner}</g>`;
  }
  function itemSvg(it) {
    if (!it || it.gone) return "";
    return `<g transform="translate(${it.x + (it.dx || 0)} ${it.y})${it.rot ? ` rotate(${it.rot})` : ""}${it.sz ? ` scale(${it.sz})` : ""}${it.flip ? " scale(-1 1)" : ""}">${shaded(it.sh, P[it.part].draw(it.v))}</g>`;
  }
  // where a change is: the item's box in both pictures together
  function hit(puz, ch) {
    const was = puz.items.find((i) => i.id === ch.id), b = union(box(was), box(apply(was, ch.to)));
    return { x0: b[0], y0: b[1], x1: b[2], y1: b[3], cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2 };
  }

  // things that never change but must never be hidden or hide a change: Rosie (drawn at nine tenths), the dragon
  // kettle on its shelf, and the table. FRIEND is where Lenteja stands in the menu's picture only.
  const ROSIE = { x: 156.8, y: 35.9, w: 104.4, h: 116.1 }, ROSIE_BOX = [159, 50, 260, 138];
  const DRAGON = { x: 303, y: 98, k: 0.8 }, DRAGON_BOX = [266, 58, 326, 98];
  const TABLE = { x: 322, y: 226, rx: 40 }, TABLE_BOX = [301, 230, 343, 260];
  const FRIEND = { cx: 268, feet: 256, k: 0.38 }, YOUR_CUP = { x: 292, y: 213 };
  const FIXED = [ROSIE_BOX, DRAGON_BOX];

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
  const SIZES = { easy: 5, medium: 8, hard: 12 };
  // the puzzle maker's version: a saved half-tidied puzzle from an older one starts fresh (the same seed deals new changes)
  const GEN = 2;
  // how often each kind of change turns up, then how much a subtle or a bold one counts (TIER): Easy keeps to the bold
  // ones, Hard mostly deals the subtle ones. SPREAD is the most changes one region of a picture may have.
  const WEIGHT = {
    easy: { missing: 4, swap: 3, colour: 2.4, flip: 1, move: 0.6, detail: 1, count: 1, pattern: 1, turn: 0.6, size: 0.3, shade: 0.3 },
    medium: { missing: 2.2, swap: 2, colour: 2.2, flip: 1.6, move: 1.4, detail: 2, count: 2, pattern: 2, turn: 1.4, size: 1, shade: 0.9 },
    hard: { missing: 0.6, swap: 1.8, colour: 1.4, flip: 1.6, move: 1.4, detail: 2.6, count: 2.6, pattern: 2.4, turn: 2, size: 1.2, shade: 1.4 },
  };
  const TIER = { easy: { bold: 1, subtle: 0.15 }, medium: { bold: 1, subtle: 1.3 }, hard: { bold: 0.12, subtle: 3 } };
  const SPREAD = { easy: 3, medium: 3, hard: 4 };
  // Hard deals small things far more than big ones (the host's room-sized furniture is the easy look); by longest side
  const SMALLER = { easy: () => 1, medium: (s) => (s > 90 ? 0.7 : 1), hard: (s) => (s <= 44 ? 1.5 : s <= 64 ? 1.1 : s <= 90 ? 0.6 : 0.2) };
  const REGION = { ceil: "up along the ceiling", wall: "on the wall", shelf: "on the shelves", counter: "along the counter", floor: "down on the floor", table: "at the little table", clock: "at the grandfather clock" };

  function shop(R, O = {}) {
    const items = [], add = (o) => { items.push(Object.assign({ v: {} }, o)); };
    const cols = (part) => R.pick(P[part].cols);
    // wall
    add({ id: "window", part: "window", x: 47, y: 46, region: "wall", v: { c: cols("window"), sun: R.pick(["l", "r"]) } });
    // ceiling
    const ceiling = O.ceiling || (R.next(), "rail");   // every shop has the teacup rail; the garland and the ivy vine are kept but not dealt
    if (ceiling === "rail") {
      const cs = R.shuffle(P.railcup.cols);
      [92, 129, 166, 203, 240].forEach((x, i) => add({ id: "rail" + i, part: "railcup", x, y: 7, region: "ceil", group: "rail", v: { c: cs[i % 3] }, flip: R.next() < 0.5 }));
    } else if (ceiling === "ivy") {
      [116, 167, 221].forEach((x, i) => add({ id: "railivy" + i, part: "trail", x, y: [6.5, 10.5, 9][i], region: "ceil", group: "ivy", flip: R.next() < 0.5 }));
    } else {
      [[112, 14.5], [166, 19], [220, 14.5]].forEach(([x, y], i) => add({ id: "bloom" + i, part: "bloom", x, y: y + 2, region: "ceil", group: "garland", v: { c: "cream" } }));
    }
    // shelves: three tins above; the dragon kettle (never changes) and a friend's photo below
    const tc = R.shuffle(P.tin.cols), tm = R.shuffle(["leaf", "flower", "star", "sparkle", "heart"]);
    [281, 314, 347].forEach((x, i) => add({ id: "tin" + i, part: "tin", x, y: 50, region: "shelf", group: "shelf1", v: { c: tc[i], m: tm[i], sq: R.next() < 0.4 } }));
    const cast = (window.TEA_FRIENDS || {}).order || [];
    add({ id: "photo", part: "photo", x: 345, y: 98, region: "shelf", v: { who: cast.length ? R.pick(cast) : "" } });
    // counter
    add({ id: "kettle", part: "kettle", x: 71, y: 138, region: "counter", v: { c: "butter" }, flip: R.next() < 0.3 });
    const tr = R.shuffle(TRUFS), three = [tr[0]]; for (const t of tr) if (three.length < 3 && three.every((u) => SHELL[u] !== SHELL[t])) three.push(t);
    add({ id: "stand", part: "stand", x: 130, y: 138, region: "counter", v: { a: three[0], b: three[1], c: three[2] } });
    add({ id: "sugar", part: "sugar", x: 283, y: 138, region: "counter", v: { c: cols("sugar") } });
    add({ id: "cups", part: "cups", x: 332, y: 137, region: "counter", v: { c: cols("cups") } });
    add({ id: "towel", part: "towel", x: 314, y: 150, region: "counter", v: { c: cols("towel") } });
    // floor
    add({ id: "rug", part: "rug", x: 284, y: 257, region: "rug", v: { c: O.rug || (R.next(), "heir") } });
    add({ id: "clock", part: "gclock", x: 21, y: 252, region: "clock", v: { d: R.int(CLOCKS.length), k: R.pick(P.gclock.kinds) } });
    add({ id: "bigplant", part: "bigplant", x: 72, y: 250, region: "floor", v: { c: R.pick(["terra", "terra", "cream"]), k: R.pick(P.bigplant.kinds) } });
    const fl = R.shuffle(["sack", "stool", "can"]);
    [131, 180].forEach((x, i) => add({ id: "floor" + i, part: fl[i], x, y: 250, region: "floor", v: P[fl[i]].cols ? { c: cols(fl[i]) } : {}, flip: fl[i] === "can" && R.next() < 0.5 }));
    // the little table: a teapot left out
    add({ id: "tpot", part: "pot", x: 330, y: 226, region: "table", v: { c: cols("pot") }, flip: R.next() < 0.5 });
    // the new corners (dealt after everything above, so the older items keep their looks): a little picture over the
    // clock, an oven mitt on the left cabinet, a basket of lemons in front of the counter; and the small looks
    add({ id: "frame", part: "frame", x: 21, y: 34, region: "wall", v: { m: R.pick(P.frame.details[0].vals) } });
    add({ id: "mitt", part: "mitt", x: 120, y: 148, region: "counter", v: { c: cols("mitt"), p: R.pick(["plain", "dots", "flowers"]) }, flip: R.next() < 0.5 });
    add({ id: "basket", part: "basket", x: 230, y: 228, region: "floor", v: { c: cols("basket") } });
    add({ id: "vase", part: "vase", x: 290, y: 226, region: "table", v: { c: cols("vase") } });
    items.find((i) => i.id === "towel").v.p = R.pick(["band", "dots", "flowers"]);
    items.find((i) => i.id === "window").v.pot = R.next() < 0.5;
    return { items, ceiling };
  }

  // every change an item allows, each marked subtle or not
  const SMALL = 64, SIZE_STEPS = [0.82, 1.2], DARK = ["coral", "sky", "sage", "terra", "heir"];
  function options(it) {
    const p = P[it.part], out = [];
    if (p.cols && p.cols.length > 1 && it.v.c) for (const c of partners(it.v.c, p.cols)) out.push({ kind: "colour", subtle: !!p.colSubtle, to: { v: { c } }, noun: p.noun || p.name, col: (p.colName || {})[it.v.c] || COLNAME[it.v.c] });
    if (p.lop) out.push({ kind: "flip", subtle: true, to: { flip: !it.flip }, noun: p.name });
    if (p.gone) out.push({ kind: "missing", to: { gone: true }, noun: p.name });
    if (p.slide) for (const d of [-20, 20]) out.push({ kind: "move", subtle: true, to: { dx: d }, noun: p.name });
    if (p.turn) for (const d of [-p.turn, p.turn]) out.push({ kind: "turn", subtle: true, to: { rot: d }, noun: p.name });
    if (p.sun) out.push({ kind: "move", subtle: true, to: { v: { sun: it.v.sun === "l" ? "r" : "l" } }, noun: "sun in the window" });
    if (p.kinds) for (const k of p.kinds) if (k !== it.v.k) out.push({ kind: "swap", subtle: !!p.kindSubtle, to: { v: { k } }, noun: p.kindNoun || p.name, say: p.kindSay });
    for (const d of p.details || []) {
      if (d.when && !d.when(it.v)) continue;
      const cur = it.v[d.key] === undefined ? d.vals[0] : it.v[d.key];
      for (const val of d.vals) if (val !== cur) out.push({ kind: d.kind, subtle: !d.bold, to: { v: { [d.key]: val } }, noun: p.name, say: typeof d.say === "function" ? d.say(cur, val) : d.say });
    }
    if (p.more) out.push(...p.more(it));
    // two sneaky changes small items may have (2026-12-25): a little bigger or smaller, or a shade lighter or darker
    const side = Math.max(p.box[2] - p.box[0], p.box[3] - p.box[1]);
    if (!p.noSize && side <= SMALL) for (const k of SIZE_STEPS) out.push({ kind: "size", subtle: true, to: { sz: +((it.sz || 1) * k).toFixed(3) }, noun: p.name, say: `The ${p.name} is its own size again.` });
    // (only on a thing in a deep colour, which goes a step lighter: darkening would turn its white and cream parts grubby)
    if (!p.noShade && side <= SMALL && p.cols && DARK.includes(it.v.c)) out.push({ kind: "shade", subtle: true, to: { sh: "lt" }, noun: p.name, say: `The ${p.name} is its own colour again.` });
    return out;
  }
  const SAY = {
    missing: (c) => `The ${c.noun} is back!`, colour: (c) => `The ${c.noun} is ${c.col} again.`, flip: (c) => `The ${c.noun} faces the right way again.`,
    move: (c) => `The ${c.noun} is back in its spot.`, swap: (c) => `There's the ${c.noun} I remember!`, turn: (c) => `The ${c.noun} hangs straight again.`,
    size: (c) => `The ${c.noun} is its own size again.`, shade: (c) => `The ${c.noun} is its own colour again.`,
    detail: (c) => `The ${c.noun} is just as it was.`, count: (c) => `The ${c.noun} is just as it was.`, pattern: (c) => `The ${c.noun} is just as it was.`,
  };

  // the puzzle maker, the same for every scene. Every round deals items one at a time, weighted by how well their
  // best change suits this size (and, so changes spread out, less in a region that already has some), then picks one
  // change of that item, weighted the same way, and keeps it if it is fair (fits). The fullest of 60 rounds wins.
  function make(seed, diff, O = {}) {
    const sc = SCENES[O.scene] || SCENES.shop, n = SIZES[diff] || SIZES.medium, wt = WEIGHT[diff] || WEIGHT.medium, tier = TIER[diff] || TIER.medium, cap = SPREAD[diff] || 3;
    const R = rng(String(seed) + "/" + diff + (sc.id === "shop" ? "" : "/" + sc.id));
    const { items, ...extra } = sc.layout(R, O);
    // Hard has a few more small things in the picture, so the eye has more to scan (dealt after the rest, so the
    // other things keep their looks)
    if (diff === "hard" && sc.extra) for (const o of sc.extra(R, items)) items.push(Object.assign({ v: {} }, o));
    const boxes = new Map(items.map((i) => [i.id, box(i)]));
    const fits = (it, ch, chosen) => {
      const now = apply(it, ch.to), nb = box(now), hb = union(boxes.get(it.id), nb);
      if (nb && (nb[0] < 0 || nb[2] > W || nb[1] < 0 || nb[3] > H)) return false;
      if (sc.fixed.some((b) => overlap(hb, b)) || (sc.keepOff && sc.keepOff(it, hb))) return false;
      for (const o of items) if (o.id !== it.id && overlap(hb, boxes.get(o.id))) return false;   // never over a neighbour, in either picture
      const c = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2];
      for (const q of chosen) {
        if (it.group && q.group === it.group) return false;
        if (Math.hypot(q.c[0] - c[0], q.c[1] - c[1]) < 44) return false;
        if (overlap(hb, q.hb, 2)) return false;
      }
      return { hb, c };
    };
    const ow = (o) => (wt[o.kind] || 1) * (o.subtle ? tier.subtle : tier.bold), small = SMALLER[diff] || SMALLER.medium;
    const all = items.map((it) => {
      const opts = options(it); const per = {};
      for (const o of opts) per[o.kind] = (per[o.kind] || 0) + 1;
      for (const o of opts) o.w = ow(o) / per[o.kind];   // one kind with many options (the truffles) does not crowd the rest
      const pb = P[it.part].box;
      return { it, opts, best: opts.length ? Math.max(...opts.map(ow)) : 0, small: small(Math.max(pb[2] - pb[0], pb[3] - pb[1])) };
    }).filter((e) => e.opts.length);
    // a spot with many neighbours is often crowded out, so it is dealt a little sooner: every spot gets a fair share
    for (const e of all) { const b = boxes.get(e.it.id), m = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; e.near = 0;
      for (const f of all) { if (f === e) continue; const c = boxes.get(f.it.id); if ((e.it.group && f.it.group === e.it.group) || Math.hypot((c[0] + c[2]) / 2 - m[0], (c[1] + c[3]) / 2 - m[1]) < 60) e.near++; } }
    const top = Math.max(...all.map((e) => e.best));
    let best = [];
    for (let attempt = 0; attempt < 60 && best.length < n; attempt++) {
      const chosen = [], left = all.slice(), inRegion = {};
      while (chosen.length < n && left.length) {
        const iw = left.map((e) => (inRegion[e.it.region] || 0) >= cap ? 0 : e.small * Math.sqrt(e.best / top) * Math.pow(1 + e.near, 0.8) / (1 + (inRegion[e.it.region] || 0)));
        let tot = 0; for (const w of iw) tot += w;
        if (tot <= 0) break;
        let r = R.next() * tot, k = left.length - 1;
        for (let i = 0; i < left.length; i++) { r -= iw[i]; if (r <= 0) { k = i; break; } }
        const { it, opts } = left.splice(k, 1)[0];
        let total = 0; for (const o of opts) total += o.w;
        let r2 = R.next() * total, ch = opts[opts.length - 1];
        for (const o of opts) { r2 -= o.w; if (r2 <= 0) { ch = o; break; } }
        const f = fits(it, ch, chosen); if (!f) continue;
        inRegion[it.region] = (inRegion[it.region] || 0) + 1;
        chosen.push({ id: it.id, kind: ch.kind, subtle: !!ch.subtle, to: ch.to, say: ch.say || SAY[ch.kind](ch), region: it.region, group: it.group, hb: f.hb, c: f.c });
      }
      if (chosen.length > best.length) best = chosen;
    }
    const changes = best.map((c) => ({ id: c.id, kind: c.kind, subtle: c.subtle, to: c.to, say: c.say, region: sc.regions[c.region] || Object.values(sc.regions)[0] }));
    return Object.assign({ seed: String(seed), diff, scene: sc.id, n: changes.length, items, changes }, extra);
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
    let s = `<rect width="${W}" height="200" fill="#f8ecd0"/>`;
    [[108, 112], [150, 44], [246, 52], [258, 120], [50, 126], [352, 128], [20, 60], [112, 40], [28, 20], [356, 8]].forEach(([x, y]) => s += `<path d="M${x},${y - 3.5} l3.5,3.5 l-3.5,3.5 l-3.5,-3.5 Z" fill="#ecd9ac"/>`);
    // the plank floor
    s += `<rect x="0" y="196" width="${W}" height="${H - 196}" fill="#dfc197"/>`;
    [212, 230, 248].forEach((y) => s += `<path d="M0,${y} H${W}" stroke="#caa878" stroke-width="1.6"/>`);
    [[60, 196], [200, 196], [320, 196], [130, 212], [250, 212], [40, 230], [180, 230], [110, 248], [230, 248], [340, 230]].forEach(([x, y]) => s += `<path d="M${x},${y} v${y === 248 ? 12 : y === 196 ? 16 : 18}" stroke="#caa878" stroke-width="1.6"/>`);
    return s + `<path d="M0,196 H${W}" ${S(2)}/>`;
  }
  function shelves() {
    const x0 = 262, x1 = 365;
    const board = (y) => `<path d="M${x0 + 3},${y + 7} v5 l6,-5 M${x1 - 3},${y + 7} v5 l-6,-5" fill="${WOOD}" ${S(1.8)}/><rect x="${x0}" y="${y}" width="${x1 - x0}" height="7" rx="3" fill="${WOOD2}" ${S(2)}/>`;
    return board(50) + board(98) + `<g class="dragon" transform="translate(${DRAGON.x} ${DRAGON.y}) scale(${DRAGON.k})">${dragonPot()}</g>`;
  }
  // the framed shop sign: an antique-gold frame, a bottle-green plate, gold lettering, a rivet at each end
  const sign = (cx, y) => `<rect x="${cx - 49}" y="${y}" width="98" height="26" rx="7" fill="${GOLD}" ${S(2)}/><rect x="${cx - 43.5}" y="${y + 4}" width="87" height="18" rx="3.5" fill="${SIGN}" ${S(1.3)}/>` +
    `<text x="${cx}" y="${y + 17.8}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="12.5" letter-spacing="1.5" fill="${COL.butter}">ROSIE'S</text>` +
    `<circle cx="${cx - 46.3}" cy="${y + 13}" r="1.2" fill="${GOLD2}"/><circle cx="${cx + 46.3}" cy="${y + 13}" r="1.2" fill="${GOLD2}"/>`;
  // the walnut counter: a pale top, three door fronts (the two side cabinets match: two brass knobs each and a carved
  // curl in every corner), the shop sign on the middle one
  function counter() {
    const CY = 138, knob = (x) => `<circle cx="${x}" cy="${CY + 27}" r="2.6" fill="${GOLD}" ${S(1.4)}/>`;
    const curl = (x, y, sx, sy) => `<path d="M12,4.2 H8 C5.2,4.2 4.2,6 4.2,8 C4.2,10.6 7.6,10.6 7.6,8.2 C7.6,7 6.3,6.8 6,7.6 M4.2,8 V12" transform="translate(${x} ${y}) scale(${sx} ${sy})" fill="none" stroke="#bd8a57" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
    const door = (x, w) => `<rect x="${x}" y="${CY + 18}" width="${w}" height="32" rx="5" fill="${WOOD2}" ${S(2)}/>`;
    const side = (x) => door(x, 92) + curl(x, CY + 18, 1, 1) + curl(x + 92, CY + 18, -1, 1) + curl(x, CY + 50, 1, -1) + curl(x + 92, CY + 50, -1, -1) + knob(x + 17) + knob(x + 75);
    return `<rect x="-4" y="${CY + 10}" width="${W + 8}" height="50" fill="${WOOD}" ${S(2.2)}/>` +
      side(52) + door(152, 114) + side(271) + sign(209, CY + 21) +
      `<rect x="-6" y="${CY}" width="${W + 12}" height="12" rx="4" fill="${SLAB}" ${S(2.4)}/><path d="M48,${CY + 6} l12,2 M176,${CY + 4.5} l10,3 M246,${CY + 7.5} l14,-3 M300,${CY + 5} l10,2.5" stroke="#e3d0b0" stroke-width="1.5" stroke-linecap="round"/>`;
  }
  function rail() {
    return `<path d="M76,0 V5 M256,0 V5" ${S(2)}/><rect x="70" y="3.5" width="192" height="5" rx="2.5" fill="${RAIL}" ${S(1.8)}/>`;
  }
  const swagY = (x) => { const t = (x - 70) / 192; return 3 + 64 * t * (1 - t); };
  function garland() {
    let s = `<path d="M70,3 Q166,35 262,3" fill="none" ${S(2)}/><circle cx="70" cy="3" r="2.6" fill="${INK}"/><circle cx="262" cy="3" r="2.6" fill="${INK}"/>`;
    [84, 139, 193, 248].forEach((x, i) => { const y = swagY(x); s += leaf(x - 5, y + 5, 0.95, -30 + (i % 2) * 12, GRN) + leaf(x + 6, y + 5.5, 0.95, 105 - (i % 2) * 10, GRN3); });
    return s;
  }
  function ivy() {
    let s = `<path d="M70,4 C96,12 118,2 142,8 C166,14 190,2 214,8 C236,13 250,6 262,4" fill="none" ${S(2)}/><circle cx="70" cy="4" r="2.6" fill="${INK}"/><circle cx="262" cy="4" r="2.6" fill="${INK}"/>`;
    [[82, 10, 150, 0], [97, 5, 20, 1], [128, 10, 200, 2], [141, 3, -10, 0], [154, 14, 160, 1], [180, 3, 10, 2], [194, 11, 190, 0], [205, 2, -20, 1], [234, 14, 170, 2], [247, 4, 20, 0]].forEach(([x, y, r, f]) => s += ivyLeaf(x, y, 1.05, r, [GRN2, GRN, GRN3][f]));
    return s;
  }
  function table() {
    const { x, y, rx } = TABLE;
    return `<path d="M${x - 5},${y + 6} V${y + 24} M${x + 5},${y + 6} V${y + 24}" ${S(2.2)}/><rect x="${x - 5}" y="${y + 5}" width="10" height="20" fill="${WOOD}"/><path d="M${x - 5},${y + 6} V${y + 25} M${x + 5},${y + 6} V${y + 25}" ${S(2.2)}/>` +
      `<path d="M${x - 19},${y + 31} C${x - 19},${y + 22} ${x + 19},${y + 22} ${x + 19},${y + 31} Z" fill="${WOOD}" ${S(2.2)}/>` +
      `<ellipse cx="${x}" cy="${y + 3}" rx="${rx}" ry="7.5" fill="${INK}"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="7.5" fill="${SLAB}" ${S(2.4)}/>`;
  }

  // a picture of a puzzle: the scene draws it (each item through g(), which the game's taps and the win show look for)
  function svg(puz, which, o = {}) {
    return (SCENES[puz.scene] || SCENES.shop).draw(puz, which, o);
  }
  function drawShop(puz, which, o = {}) {
    const cc = nid("sc"), found = o.found, by = (region) => puz.items.filter((i) => i.region === region && !(o.friend && (i.id === "basket" || i.id === "vase")));   // the menu's picture: Lenteja and her cup stand there
    const g = (it) => `<g class="it" data-id="${it.id}">${itemSvg(state(puz, it.id, which, found))}</g>`;
    let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" class="scene" data-which="${which}"><clipPath id="${cc}"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#${cc})">${room()}`;
    s += by("wall").map(g).join("");
    s += `<g class="ceil">${puz.ceiling === "rail" ? rail() : puz.ceiling === "ivy" ? ivy() : garland()}${by("ceil").map(g).join("")}</g>`;
    s += shelves() + by("shelf").map(g).join("");
    const rosie = (o.rosie || window.TEA_ROSIE.pot("idle")).replace("<svg ", `<svg x="${ROSIE.x}" y="${ROSIE.y}" width="${ROSIE.w}" height="${ROSIE.h}" overflow="visible" `);
    s += `<g class="rosie">${rosie}</g>` + counter() + by("counter").map(g).join("");
    s += `<g class="mark-floor"></g>` + by("rug").map(g).join("") + by("clock").map(g).join("") + by("floor").map(g).join("");
    if (o.friend) {   // the menu's picture: Lenteja at the table with her cup
      const fw = 240 * FRIEND.k, fh = 290 * FRIEND.k;
      s += `<g class="friend">${o.friend.replace("<svg ", `<svg x="${(FRIEND.cx - fw / 2).toFixed(1)}" y="${(FRIEND.feet - fh).toFixed(1)}" width="${fw.toFixed(1)}" height="${fh.toFixed(1)}" overflow="visible" `)}</g>` +
        `<g class="table">${table()}</g>` + by("table").map(g).join("") +
        `<g class="your-cup"><g transform="translate(${YOUR_CUP.x} ${YOUR_CUP.y}) scale(.7)">${window.TEA_ROSIE.cupInner({ steam: true, tea: true })}</g></g>`;
    } else s += `<g class="table">${table()}</g>` + by("table").map(g).join("");
    return s + `<g class="fx"></g></g></svg>`;
  }

  // ---------- the scenes ----------
  // A scene: id, name, layout(R, O) -> { items, ...anything its drawing needs }, fixed (boxes no change may touch),
  // keepOff(item, box) (any rule of its own), regions (a region's words for the host's hints), draw(puz, which, o).
  // Every scene uses the same 366 x 260 drawing space, the same parts registry P and the same puzzle maker.
  // For the game: short (the scene card's name), the (how the host says it), rosie (where the host stands: x, y, w, h as
  // in ROSIE) and rosieBox, host (who looks after it and their lines; see hosts.js), and win (the win show's
  // showpieces; see win.js). ORDER is the picker's order, and the Daily's turn: the tea shop first.
  const SCENES = {
    shop: { id: "shop", name: "Rosie's tea shop", short: "Tea shop", the: "the shop", layout: shop, fixed: FIXED, regions: REGION, draw: drawShop,
      keepOff: (it, hb) => it.region === "floor" && overlap(hb, TABLE_BOX), rosie: ROSIE, rosieBox: ROSIE_BOX },
  };
  const ORDER = ["shop"];
  // a new scene (js/place-*.js) adds itself here
  function addScene(sc) { SCENES[sc.id] = sc; if (!ORDER.includes(sc.id)) ORDER.push(sc.id); }
  // the place's host (Rosie, or the friend in sc.host; see hosts.js) standing with their feet at (cx, feet), at the
  // shop's size: the drawing box and the box no change may touch. top: the host's head top (hosts.js), so ears count
  function rosieAt(cx, feet, top) { const x = cx - 52.2, y = feet - 113; return { rosie: { x, y, w: ROSIE.w, h: ROSIE.h }, rosieBox: [x + 2.2, window.TEA_HOST.boxTop(y, top), x + 103, y + 113] }; }
  // the frame every new scene's picture is drawn in: body({ all(region), g(item), by(region), rosie }) gives its insides
  function scenePic(puz, which, o, body) {
    const sc = SCENES[puz.scene], cc = nid("sc"), found = o.found;
    const by = (region) => puz.items.filter((i) => i.region === region);
    const g = (it) => `<g class="it" data-id="${it.id}">${itemSvg(state(puz, it.id, which, found))}</g>`;
    const all = (...regions) => regions.map((r) => by(r).map(g).join("")).join("");
    const R0 = sc.rosie, rosie = `<g class="rosie">${(o.rosie || window.TEA_HOST.pose(sc.id, "idle")).replace("<svg ", `<svg x="${R0.x}" y="${R0.y}" width="${R0.w}" height="${R0.h}" overflow="visible" `)}</g>`;
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" class="scene" data-which="${which}" data-scene="${sc.id}"><clipPath id="${cc}"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#${cc})">` +
      body({ all, g, by, rosie }) + `<g class="fx"></g></g></svg>`;
  }

  window.TEA_SCENE = { W, H, GEN, make, svg, SCENES, ORDER, addScene, rosieAt, scenePic, nid, PRINT, printSay, WEIGHT, TIER, SPREAD, overlap, union, itemSvg, state, hit, box, apply, options, rng, P, COL, PAIRS, SIZES, REGION, ROSIE, FRIEND, TABLE, YOUR_CUP, ROSIE_BOX, DRAGON_BOX, TABLE_BOX, FIXED, CLOCKS, TRUFS,
    RUGS,
    art: { cloud, sparkle, leaf, icon, tube, S, INK, CREAM, GOLD, GOLD2, dragonPot, clockArt, sign, rose, counter, shadow, dots, posies, ivyLeaf },
    PAL: { INK, CREAM, TIN, WOOD, WOOD2, RAIL, WOOD_D, GOLD, GOLD2, GRN, GRN2, GRN3, CH, GLASS, KETTLE, KETTLE2, SLAB, SHADOW, BURLAP, BURLAP2, SIGN, CHINA } };
})();
