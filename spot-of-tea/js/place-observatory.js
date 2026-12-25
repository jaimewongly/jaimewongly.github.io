// Spot of Tea: the observatory (the town's stars-and-sky games). Night under a painted dome: the shutter is open
// on the real sky and the big brass telescope points up through it. Pudding stands on the star rug.
(function () {
  "use strict";
  const T = window.TEA_SCENE, P = T.P, COL = T.COL, K = T.PAL, { S, tube, shadow, icon, sparkle, leaf } = T.art;
  const INK = K.INK, CREAM = K.CREAM, GOLD = K.GOLD, GOLD2 = K.GOLD2;
  const WALL = "#f3e8cf", WALL2 = "#e8d9b4", DOME = "#2f4479", SKY = "#455f9a", FLOOR = "#cf9f6e", FLOOR2 = "#b8875a", MOON = "#f6dc8a";
  const star5 = (x, y, r, f = GOLD, w = 1.2) => { let d = ""; for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; d += (i ? "L" : "M") + (x + rr * Math.cos(a)).toFixed(2) + "," + (y + rr * Math.sin(a)).toFixed(2); } return `<path d="${d}Z" fill="${f}" ${S(w)}/>`; };
  const planet = (x, y, r, c, ring) => (ring ? `<ellipse cx="${x}" cy="${y}" rx="${r * 1.9}" ry="${r * 0.55}" fill="none" stroke="${INK}" stroke-width="3.4" transform="rotate(-16 ${x} ${y})"/>` : "") +
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${S(1.6)}/><path d="M${x - r * 0.7},${y - r * 0.15} q${r * 0.7},${r * 0.35} ${r * 1.4},0" fill="none" stroke="${CREAM}" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>` +
    (ring ? `<path d="M${x - r * 1.9},${y} A${r * 1.9},${r * 0.55} 0 0 0 ${x + r * 1.9},${y}" fill="none" stroke="${GOLD}" stroke-width="1.8" transform="rotate(-16 ${x} ${y})"/>` : "");

  // ---------- the parts (all prefixed o, for observatory) ----------
  // the moon in the open shutter: a sleepy crescent or a round moon, both with the house moon's soft face
  P.omoon = { name: "moon", box: [-15, -15, 15, 15], kinds: ["crescent", "round"], kindNoun: "moon", kindSay: "The moon is its own shape again.",
    draw(v) {
      if (v.k === "round") return `<circle r="13.6" fill="${MOON}" ${S(2)}/>` + (`<circle cx="-5" cy="-5.6" r="3" fill="#e9c66c"/><circle cx="6" cy="-1" r="2.2" fill="#e9c66c"/><circle cx="-1" cy="7" r="1.8" fill="#e9c66c"/>`) +
        `<path d="M-6.6,1.6 q2.2,2 4.4,0 M2.4,1.6 q2.2,2 4.4,0" fill="none" ${S(1.4)}/><ellipse cx="-7.6" cy="5.4" rx="2.4" ry="1.5" fill="${K.CH}"/><ellipse cx="7.6" cy="5.4" rx="2.4" ry="1.5" fill="${K.CH}"/>`;
      return `<path d="M3,-13.6 C-6,-13 -12.6,-6.6 -12.6,0.6 C-12.6,8.6 -6,14 2,14 C7.6,14 11.6,11.4 13.6,8 C3.4,10 -4,3 -2,-5 C-1,-9.4 1,-12 3,-13.6 Z" fill="${MOON}" ${S(2)}/>` +
        `<path d="M-9.2,1.6 q1.8,1.8 3.6,0" fill="none" ${S(1.4)}/><ellipse cx="-6" cy="6.4" rx="2.2" ry="1.4" fill="${K.CH}"/>`;
    } };
  // a shooting star with a three-line tail
  P.ocomet = { name: "shooting star", box: [-18, -11, 18, 11], lop: true, gone: true, noun: "shooting star",
    draw(v) {
      const c = COL[v.c || "butter"];
      return `<path d="M-17,-6 L2,-1 M-17,0.6 L2,0.6 M-15,6.4 L2,2.4" ${S(3.6)}/><path d="M-17,-6 L2,-1 M-17,0.6 L2,0.6 M-15,6.4 L2,2.4" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>` + star5(8, 0.4, 9.4, c, 1.6);
    } };
  // a little painted constellation on the dome: gold stars joined by a dotted cream line
  const CONST = { dipper: [[-16, -6], [-7, -3], [0, 1], [8, 0], [9, 8], [17, 9], [16, 1]], kite: [[-14, 2], [-4, -8], [8, -4], [14, 7], [0, 9]] };
  P.oconst = { name: "constellation", box: [-19, -11, 19, 11], lop: true,
    details: [{ key: "k", vals: ["dipper", "kite"], kind: "swap", say: "The stars on the dome make their own shape again." },
      { key: "n", vals: [0, 1], kind: "count", say: "Every star of the constellation is back." }],
    draw(v) {
      const pts = CONST[v.k] || CONST.dipper, use = v.n === 1 ? pts.slice(0, -1) : pts;
      return `<path d="M${use.map((p) => p.join(",")).join(" L")}" fill="none" stroke="${CREAM}" stroke-width="1.2" stroke-dasharray="2 2.4" stroke-linecap="round"/>` + use.map(([x, y], i) => star5(x, y, i === pts.length - 1 ? 5.8 : i % 3 ? 3.6 : 4.6, GOLD, 1.1)).join("");
    } };
  // a paper star lamp hanging from the dome on a cord
  P.olamp = { name: "star lamp", box: [-15, 0, 15, 44], cols: ["butter", "coral", "cream"], gone: true, turn: 9, noun: "star lamp",
    draw(v) {
      return `<path d="M0,0 V13" ${S(1.5)}/>` + star5(0, 26, 14, COL[v.c], 2) + `<circle cx="0" cy="26" r="4" fill="${CREAM}" ${S(1.2)}/>` +
        (`<path d="M0,38 V40" ${S(1.4)}/><path d="M-2.4,40 H2.4 L3.2,44 H-3.2 Z" fill="${COL.coral}" ${S(1.2)}/>`);
    } };
  // a planet mobile: a little gold bar with three planets on threads, the middle one ringed
  P.omobile = { name: "planet mobile", box: [-25, 0, 25, 70], turn: 7, cols: ["coral", "butter", "cream"], noun: "ringed planet",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three planets are back on the mobile." },
      { key: "sm", vals: ["sage", "cream"], kind: "colour", say: "The little planet is its own colour again." }],
    draw(v) {
      return `<path d="M0,0 V10 M-20,12 V40 M0,12 V54 M20,12 V30" ${S(1.2)}/>` + tube("M-21,11 H21", GOLD, 2, 5) + `<circle cx="0" cy="9" r="2" fill="${GOLD}" ${S(1)}/>` +
        planet(-20, 46, 6.4, COL[v.sm || "sage"], false) + planet(0, 58, 8, COL[v.c], true) + (v.n === 2 ? "" : planet(20, 35, 5.4, COL.sky, false));
    } };
  // two rows of star books on the bookcase (a matched pair: only one changes)
  P.obooks = { name: "row of books", box: [-15, -30, 15, 0], cols: ["coral", "butter", "sky"], noun: "big book",
    details: [{ key: "n", vals: [4, 3], kind: "count", say: "All the books are back on the shelf." },
      { key: "lean", vals: [false, true], kind: "detail", say: "The books stand up straight again." }],
    draw(v) {
      const b = (x, w, h, c, mark) => `<rect x="${x}" y="${-h}" width="${w}" height="${h}" rx="1.4" fill="${c}" ${S(1.6)}/><path d="M${x + 1.6},${-h + 4} H${x + w - 1.6} M${x + 1.6},-4 H${x + w - 1.6}" stroke="${GOLD}" stroke-width="1.2"/>` + (mark ? star5(x + w / 2, -h / 2, 2.6, GOLD, 0.8) : "");
      const last = v.lean ? `<g transform="rotate(16 14 0)">${b(7, 7, 22, COL.terra, false)}</g>` : b(8, 6.6, 22, COL.terra, false);
      return b(-14, 8, 27, COL[v.c], true) + b(-5.6, 6.4, 24, COL.cream, false) + b(1, 7, 28, COL.sage, true) + (v.n === 3 ? "" : last);
    } };
  // an hourglass in a walnut frame
  P.ohour = { name: "hourglass", box: [-11, -32, 11, 0], gone: true, cols: ["butter", "coral"], colName: { butter: "golden", coral: "pink" }, noun: "sand in the hourglass",
    details: [{ key: "up", vals: [false, true], kind: "detail", say: "The sand is back in the bottom of the hourglass." }],
    draw(v) {
      const sand = v.c === "coral" ? "#e7a2a6" : COL[v.c];
      return `<rect x="-10" y="-4" width="20" height="4" rx="1.6" fill="${K.WOOD}" ${S(1.6)}/><rect x="-10" y="-32" width="20" height="4" rx="1.6" fill="${K.WOOD}" ${S(1.6)}/>` +
        `<path d="M-7,-28 C-7,-20 -1.6,-18 -1.6,-16 C-1.6,-14 -7,-12 -7,-4 H7 C7,-12 1.6,-14 1.6,-16 C1.6,-18 7,-20 7,-28 Z" fill="#eef1ea"/>` +
        (v.up ? `<path d="M-6.4,-27 H6.4 C6,-22 3,-20 1.4,-18 H-1.4 C-3,-20 -6,-22 -6.4,-27 Z" fill="${sand}"/>` : `<path d="M-6.4,-5 H6.4 C6,-9 3,-11 0,-11.6 C-3,-11 -6,-9 -6.4,-5 Z" fill="${sand}"/><path d="M0,-16 V-11.6" stroke="${sand}" stroke-width="1.2"/>`) +
        `<path d="M-7,-28 C-7,-20 -1.6,-18 -1.6,-16 C-1.6,-14 -7,-12 -7,-4 H7 C7,-12 1.6,-14 1.6,-16 C1.6,-18 7,-20 7,-28 Z" fill="none" ${S(1.6)}/><path d="M-9,-28 V-4 M9,-28 V-4" ${S(2.4)}/>`;
    } };
  // a jar of paper stars with a cloth lid
  P.ojar = { name: "jar of paper stars", box: [-13, -30, 13, 0], cols: ["coral", "sky", "sage", "cream"], gone: true, slide: true, noun: "cloth on the star jar",
    draw(v) {
      const st = [[-5, -7, COL.butter], [5, -8, "#e7a2a6"], [0, -15, COL.cream], [4, -19, COL.butter]].map(([x, y, c]) => star5(x, y, 4.6, c, 1));
      let cl = "M-13,-26 C-13,-31 13,-31 13,-26 V-19"; for (let i = 0; i < 4; i++) cl += " q-3.25,4.6 -6.5,0";
      return `<rect x="-11" y="-22" width="22" height="22" rx="5" fill="#e9efe8" ${S(2)}/>` + st.join("") + `<rect x="-11" y="-22" width="22" height="22" rx="5" fill="none" ${S(2)}/>` +
        `<path d="${cl} Z" fill="${COL[v.c]}" ${S(1.6)}/><path d="M-11,-21.4 H11" ${S(2.6)}/><path d="M-11,-21.4 H11" stroke="${GOLD}" stroke-width="1.2"/>`;
    } };
  // the moon clock: a round brass wall clock with a painted moon window over the dial
  P.oclock = { name: "moon clock", box: [-21, 0, 21, 50], kinds: ["ten", "two"], kindSubtle: true, kindSay: "The moon clock tells the right time again.",
    details: [{ key: "ph", vals: ["moon", "sun"], kind: "swap", say: "The moon clock's little window is just as it was." }],
    draw(v) {
      const h = v.k === "two" ? [[6, -8.6], [7.4, 4]] : [[-6, -8.6], [-7.4, -3]];
      const win = v.ph === "sun" ? icon("sun", 0, 13, 13) : `<circle cx="0" cy="13.4" r="5" fill="${MOON}" ${S(1.1)}/><circle cx="2.4" cy="12" r="4.2" fill="${COL.sky}"/>` + star5(-7, 11, 2, GOLD, 0.7) + star5(7.4, 15, 1.8, GOLD, 0.7);
      return `<path d="M0,1.4 V5" ${S(1.6)}/><circle cx="0" cy="1.6" r="1.6" fill="${GOLD2}" ${S(1)}/>` +
        `<path d="M-17,10 C-17,-1 17,-1 17,10" fill="${K.WOOD}" ${S(2)}/><circle cx="0" cy="28" r="19.6" fill="${K.WOOD}" ${S(2.2)}/><circle cx="0" cy="28" r="16" fill="${GOLD}" ${S(1.6)}/>` +
        `<path d="M-11,15 C-11,4 11,4 11,15 Z" fill="${COL.sky}" ${S(1.4)}/>` + win.replace(/cy="13\.4"/, 'cy="11.4"') +
        `<circle cx="0" cy="29" r="12" fill="${CREAM}" ${S(1.3)}/>` + [0, 90, 180, 270].map((a) => `<path d="M0,-10.4 v2.2" transform="translate(0 29) rotate(${a})" ${S(1.2)}/>`).join("") +
        `<g transform="translate(0 29)"><path d="M0,0 L${h[0][0]},${h[0][1]}" ${S(1.6)}/><path d="M0,0 L${h[1][0] * 0.8},${h[1][1] * 0.8}" ${S(2.3)}/><circle r="1.7" fill="${GOLD}" ${S(1)}/></g>`;
    } };
  // a star chart on a scroll, hung from a nail: a cream sheet with a navy circle of stars
  P.ochart = { name: "star chart", box: [-21, 0, 21, 44], turn: 7,
    details: [{ key: "k", vals: ["dipper", "kite"], kind: "swap", say: "The star chart shows its own stars again." }],

    draw(v) {
      const pts = (CONST[v.k] || CONST.dipper).map(([x, y]) => [x * 0.62, 23 + y * 0.62]);
      return `<path d="M0,1.6 L-14,8 M0,1.6 L14,8" fill="none" ${S(1.3)}/><rect x="-18" y="8" width="36" height="32" rx="2" fill="#f6e7c4" ${S(1.8)}/>` +
        `<circle cx="0" cy="23.6" r="12.6" fill="${COL.sky}" ${S(1.5)}/><circle cx="0" cy="23.6" r="12.6" fill="none" stroke="${GOLD}" stroke-width="1" transform="translate(0 23.6) scale(.85) translate(0 -23.6)"/>` +
        `<path d="M${pts.map((p) => p.join(",")).join(" L")}" fill="none" stroke="${CREAM}" stroke-width="1" stroke-dasharray="1.6 1.6"/>` + pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${GOLD}"/>`).join("") +
        (`<path d="M12,32 C9,32 7,30 7,27.4 C7,25 9,23 11.6,22.6 C10,24.6 10.4,29.4 15,30 C14.2,31.2 13.2,32 12,32 Z" fill="${MOON}" ${S(1)}/>`) +
        `<rect x="-21" y="6" width="42" height="5" rx="2.4" fill="${K.WOOD2}" ${S(1.6)}/><rect x="-21" y="37" width="42" height="5" rx="2.4" fill="${K.WOOD2}" ${S(1.6)}/><circle cx="0" cy="1.6" r="1.6" fill="${GOLD2}" ${S(1)}/>`;
    } };
  // a framed chart of three moon phases
  P.ophases = { name: "moon chart", box: [-21, 0, 21, 30], turn: 6, cols: ["sky", "coral", "cream"], noun: "moon chart's frame",
    details: [{ key: "mid", vals: ["half", "full"], kind: "swap", say: "The moon chart has its own moon in the middle again." }],
    draw(v) {
      const mid = v.mid === "full" ? `<circle cx="0" cy="17.6" r="7" fill="${MOON}" ${S(1.2)}/>` : `<path d="M0,10.6 A7,7 0 0 1 0,24.6 Z" fill="${MOON}"/><circle cx="0" cy="17.6" r="7" fill="none" ${S(1.2)}/>`;
      return `<path d="M0,1.6 L-12,6 M0,1.6 L12,6" fill="none" ${S(1.2)}/><rect x="-20" y="5" width="40" height="25" rx="3" fill="${COL[v.c]}" ${S(1.8)}/><rect x="-16.4" y="8.6" width="32.8" height="18" rx="1.5" fill="#24365f" ${S(1.2)}/>` +
        `<path d="M-12,12.6 A5.4,5.4 0 0 0 -12,23.4 A3.2,5.4 0 0 1 -12,12.6 Z" fill="${MOON}" ${S(1)}/>` + mid + `<path d="M12,12.6 A5.4,5.4 0 0 1 12,23.4 A3.2,5.4 0 0 0 12,12.6 Z" fill="${MOON}" ${S(1)}/><circle cx="0" cy="1.6" r="1.4" fill="${GOLD2}" ${S(1)}/>`;
    } };
  // the orrery: a brass sun on a stand, with planets on curved arms (the observatory's showpiece clockwork)
  P.oorrery = { name: "orrery", box: [-24, -50, 24, 0], cols: ["coral", "cream", "sky"], noun: "orrery's big planet",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All the orrery's planets are back." },
      { key: "ring", vals: [true, false], kind: "detail", say: "The orrery's big planet has its ring again." }],
    draw(v) {
      return `<path d="M-11,0 C-11,-4 -4,-5 -3,-8 H3 C4,-5 11,-4 11,0 Z" fill="${GOLD}" ${S(1.8)}/>` + tube("M0,-8 V-28", GOLD, 2.2, 5.4) +
        tube("M0,-30 C-8,-30 -18,-31 -20,-38", GOLD, 1.6, 4.4) + tube("M0,-30 C8,-29 16,-25 18,-19", GOLD, 1.6, 4.4) + (v.n === 2 ? "" : tube("M0,-30 C4,-36 9,-42 13,-44", GOLD, 1.6, 4.4)) +
        `<ellipse cx="0" cy="-29" rx="7" ry="2.4" fill="${GOLD2}" ${S(1.4)}/>` + planet(0, -36, 6.6, COL.butter, false).replace(/fill="#ebc452"/, `fill="${GOLD}"`) +
        planet(-20, -40, 5.4, COL[v.c], v.ring !== false) + planet(18, -18, 4.2, COL.cream, false) + (v.n === 2 ? "" : planet(13, -45, 3.6, COL.sky, false));
    } };
  // a celestial globe on a walnut floor stand, with a gold meridian ring
  P.oglobe = { name: "globe", box: [-18, -62, 18, 2], lop: true, cols: ["sky", "cream", "sage"], noun: "globe",
    details: [{ key: "nr", vals: [false, true], kind: "detail", say: "The globe has its gold ring back." }],
    draw(v) {
      const c = COL[v.c];
      return shadow(32) + `<path d="M-12,0 L-4,-18 M12,0 L4,-18 M0,0 V-18" ${S(4.4)}/><path d="M-12,0 L-4,-18 M12,0 L4,-18 M0,0 V-18" stroke="${K.WOOD}" stroke-width="1.8" stroke-linecap="round"/>` +
        `<rect x="-7" y="-21" width="14" height="4" rx="1.8" fill="${K.WOOD2}" ${S(1.5)}/>` +
        `<circle cx="0" cy="-40" r="15" fill="${c}" ${S(2)}/>` + star5(-5, -45, 3.4, GOLD, 1) + star5(6, -36, 2.6, GOLD, 0.9) + star5(-2, -32, 2, GOLD, 0.8) +
        `<path d="M-14,-37 C-6,-33 6,-33 14,-37" fill="none" stroke="${CREAM}" stroke-width="1.2" opacity=".8"/>` +
        (v.nr ? "" : `<path d="M-6,-21 C-21,-28 -21,-52 -2,-57" fill="none" ${S(4.6)}/><path d="M-6,-21 C-21,-28 -21,-52 -2,-57" fill="none" stroke="${GOLD}" stroke-width="2"/>`) + `<circle cx="0" cy="-56" r="2.2" fill="${GOLD}" ${S(1.2)}/>`;
    } };
  // a stack of big star books on the floor, the top one open
  P.ostack = { name: "stack of books", box: [-17, -27, 17, 2], cols: ["coral", "butter", "sky"], gone: true, slide: true, noun: "bottom book",
    details: [{ key: "op", vals: [true, false], kind: "detail", say: "The top book is open again." }],
    draw(v) {
      const bk = (y, w, h, c) => `<rect x="${-w / 2}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}" ${S(1.8)}/><path d="M${-w / 2 + 3},${y - h + 2} V${y - 2}" stroke="${GOLD}" stroke-width="1.3"/>`;
      return shadow(32) + bk(0, 32, 8, COL[v.c]) + bk(-8, 28, 7, COL.butter) +
        (v.op !== false ? `<path d="M0,-15 C-6,-18 -12,-18 -16,-16 V-24 C-12,-26 -6,-26 0,-23 C6,-26 12,-26 16,-24 V-16 C12,-18 6,-18 0,-15 Z" fill="${CREAM}" ${S(1.6)}/><path d="M0,-23 V-15" ${S(1.2)}/>` + star5(-8, -20.6, 2.4, GOLD, 0.8) + `<path d="M4,-21 h8 M4,-18.4 h6" stroke="${INK}" stroke-width="1" opacity=".5"/>`
          : bk(-15, 26, 7, COL.cream));
    } };
  // a little three-legged stool with a round cushion
  P.ostool = { name: "stool", box: [-15, -30, 15, 2], cols: ["coral", "sky", "butter", "sage"], gone: true, noun: "stool cushion",
    details: [{ key: "nleg", vals: [false, true], kind: "detail", say: "The stool has all three legs again." }],
    draw(v) {
      const legs = "M-9,-18 L-12,0 M9,-18 L12,0" + (v.nleg ? "" : " M0,-18 V-1");
      return shadow(28) + `<path d="${legs}" ${S(4.4)}/><path d="${legs}" stroke="${K.WOOD}" stroke-width="1.6" stroke-linecap="round"/>` +
        `<rect x="-14" y="-22" width="28" height="5.6" rx="2.6" fill="${K.WOOD2}" ${S(1.8)}/><path d="M-12.6,-22 C-12.6,-31 12.6,-31 12.6,-22 Z" fill="${COL[v.c]}" ${S(1.8)}/>`;
    } };

  // a wicker basket of rolled-up star maps, each tied with a ribbon
  P.oscrolls = { name: "basket of star maps", box: [-18, -30, 18, 2], cols: ["coral", "sky", "cream"], colSubtle: true, gone: true, noun: "ribbons on the star maps",
    details: [{ key: "n", vals: [3, 2], kind: "count", say: "All three star maps are back in the basket." }],
    draw(v) {
      const roll = (x, top, rot) => `<g transform="rotate(${rot} ${x} -10)"><rect x="${x - 4.4}" y="${top}" width="8.8" height="${-top - 6}" rx="3" fill="#f6e7c4" ${S(1.6)}/><ellipse cx="${x}" cy="${top + 1}" rx="4.4" ry="2" fill="#ead6a8" ${S(1.2)}/>` +
        `<path d="M${x - 4.4},${top + 9} H${x + 4.4}" stroke="${INK}" stroke-width="3.6"/><path d="M${x - 4.4},${top + 9} H${x + 4.4}" stroke="${COL[v.c]}" stroke-width="1.8"/></g>`;
      return shadow(32) + roll(-8, -29, -10) + (v.n === 2 ? "" : roll(1, -31, 2)) + roll(9, -27, 12) +
        `<path d="M-16,-14 L-13,-1.4 C-12.6,.2 -11.6,1 -10.4,1 H10.4 C11.6,1 12.6,.2 13,-1.4 L16,-14 Z" fill="${K.WOOD2}" ${S(2)}/>` +
        `<path d="M-10.6,-8.6 q2,2 4,0 M1,-8.6 q2,2 4,0 M-4.6,-4 q2,2 4,0 M6.6,-4 q2,2 4,0" fill="none" stroke="${K.WOOD}" stroke-width="1.3" stroke-linecap="round"/><rect x="-17" y="-16" width="34" height="5" rx="2.4" fill="${K.WOOD}" ${S(1.7)}/>`;
    } };

  // ---------- the room ----------
  // the host: Pudding the polar bear (Snowfall Stars lives at the observatory; his id is still "snowball"). Lines as Rosie's (see hosts.js), none longer than hers
  const H = window.TEA_HOST;
  const HOST = {
    who: "snowball", top: 46,
    hello: "Hello from the star dome! Will you help me tidy it up?",
    lines: {
      open: ["Oh my stars, the dome's in a muddle! Tap anything that changed.", "Starry muddle! Tap what changed."],
      back: (n) => [`Hello again! ${H.num(n)} more to tidy.`],
      more: (n) => (n === 1 ? "Just one more to find." : `${H.num(n)} more to find.`),
      oops: [["Hmm, that looks the same to me. Try another spot!", "Hmm, that one looks the same."], ["Not that one. No hurry."], ["That one's just as it was."]],
      hint: (w) => [`Psst! Something's different ${w}. See the little puff?`, `Psst! Look ${w}.`],
      nudge: (w) => [`Take your time. Maybe look ${w}.`, `Maybe look ${w}.`],
      win: ["All tidy! Thank you. Tea under the stars now!", "All tidy! Tea time!"],
      tidy: ["All tidy!"] } };

  const ROS = T.rosieAt(128, 242, HOST.top), RX = 128;
  const TUBE_BOX = [203, 102, 294, 200], TRIPOD_BOX = [214, 166, 294, 253], TABLE_BOX = [296, 204, 358, 214];
  function room() {
    let s = `<rect width="366" height="200" fill="${WALL}"/>`;
    [[96, 160], [180, 132], [260, 186], [24, 22], [300, 168], [178, 186]].forEach(([x, y]) => s += star5(x, y, 3.4, WALL2, 0));
    // the painted dome: navy with gold stars, a gold rim; the open shutter shows the real sky
    s += `<path d="M-4,-4 H370 V66 Q183,42 -4,66 Z" fill="${DOME}"/>`;
    [[20, 12], [44, 40], [112, 26], [130, 50], [248, 30], [264, 50], [344, 12], [302, 46], [356, 46], [82, 50]].forEach(([x, y], i) => s += i % 2 ? `<circle cx="${x}" cy="${y}" r="1.4" fill="${GOLD}"/>` : sparkle(x, y, 3, GOLD, 0));
    s += `<rect x="148" y="-4" width="70" height="58" fill="${SKY}"/>` + [[160, 48], [196, 40], [174, 10], [210, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${CREAM}"/>`).join("") +
      `<rect x="141" y="-4" width="8" height="60" rx="2" fill="${K.WOOD}" ${S(2)}/><rect x="217" y="-4" width="8" height="60" rx="2" fill="${K.WOOD}" ${S(2)}/>` +
      `<path d="M-4,66 Q183,42 370,66" fill="none" stroke="${INK}" stroke-width="7"/><path d="M-4,66 Q183,42 370,66" fill="none" stroke="${GOLD}" stroke-width="3"/>`;
    return s;
  }
  // the walnut bookcase on the left (its books are items)
  function bookcase() {
    const sh = (y) => `<rect x="4" y="${y}" width="72" height="6" rx="2.4" fill="${K.WOOD2}" ${S(2)}/>`;
    return `<rect x="4" y="74" width="72" height="128" rx="3" fill="${K.WOOD}" ${S(2.2)}/><rect x="10" y="80" width="60" height="116" rx="2" fill="#8f5a36"/>` + sh(112) + sh(158) + `<rect x="0" y="70" width="80" height="7" rx="3" fill="${K.WOOD2}" ${S(2)}/>`;
  }
  function floor() {
    let s = `<rect x="0" y="198" width="366" height="62" fill="${FLOOR}"/>`;
    [216, 236].forEach((y) => s += `<path d="M0,${y} H366" stroke="${FLOOR2}" stroke-width="1.6"/>`);
    [[50, 198, 18], [170, 198, 18], [300, 198, 18], [110, 216, 20], [240, 216, 20], [30, 236, 24], [200, 236, 24], [330, 236, 24]].forEach(([x, y, h]) => s += `<path d="M${x},${y} v${h}" stroke="${FLOOR2}" stroke-width="1.6"/>`);
    return s + `<path d="M0,198 H366" ${S(2)}/>` +
      // the skirting board
      `<rect x="-4" y="190" width="374" height="9" fill="${K.WOOD_D}" ${S(2)}/>`;
  }
  // the round star rug under Pudding: navy with a gold eight-point star and a cream edge
  function rug() {
    let d = ""; for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, r = i % 2 ? 8 : 20; d += (i ? "L" : "M") + (RX + r * Math.cos(a)).toFixed(1) + "," + (246 + r * 0.3 * Math.sin(a)).toFixed(1); }
    return `<ellipse cx="${RX}" cy="246" rx="58" ry="12" fill="${COL.cream}" ${S(2.2)}/><ellipse cx="${RX}" cy="246" rx="52" ry="9.6" fill="${COL.sky}"/><path d="${d}Z" fill="${GOLD}"/>`;
  }
  // the big brass telescope on its walnut tripod, pointing up through the shutter (it never changes)
  function telescope() {
    const leg = (d) => `<path d="${d}" ${S(6.6)}/><path d="${d}" stroke="${K.WOOD}" stroke-width="3.2" stroke-linecap="round"/>`;
    return `<g class="scope">` + leg("M254,172 L222,250") + leg("M254,172 L286,250") + leg("M254,172 V246") +
      `<path d="M232,226 H276" ${S(3)}/>` + `<rect x="246" y="164" width="16" height="12" rx="3" fill="${GOLD2}" ${S(1.8)}/>` +
      `<g transform="rotate(48 254 160)"><rect x="214" y="150" width="70" height="20" rx="6" fill="${GOLD}" ${S(2.2)}/><rect x="198" y="146" width="20" height="28" rx="5" fill="${GOLD}" ${S(2.2)}/>` +
      `<rect x="232" y="150" width="6" height="20" fill="${COL.sky}" ${S(1.6)}/><rect x="262" y="150" width="6" height="20" fill="${COL.sky}" ${S(1.6)}/>` +
      `<path d="M220,155 H280" stroke="#f3d77e" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="282" y="154" width="12" height="12" rx="3" fill="${GOLD2}" ${S(1.8)}/><rect x="226" y="140" width="26" height="8" rx="3" fill="${GOLD2}" ${S(1.6)}/></g>` +
      `<circle cx="254" cy="160" r="4.4" fill="${GOLD}" ${S(1.6)}/></g>`;
  }
  const table = (x, y) => `<path d="M${x - 22},${y + 4} L${x - 26},${y + 46} M${x + 22},${y + 4} L${x + 26},${y + 46}" ${S(5.6)}/><path d="M${x - 22},${y + 4} L${x - 26},${y + 46} M${x + 22},${y + 4} L${x + 26},${y + 46}" stroke="${K.WOOD}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M${x - 24},${y + 30} H${x + 24}" ${S(2.4)}/><rect x="${x - 29}" y="${y}" width="58" height="7" rx="3" fill="${K.WOOD2}" ${S(2.2)}/>`;

  function layout(R) {
    const items = [], add = (o) => items.push(Object.assign({ v: {} }, o));
    const pick = (part) => R.pick(P[part].cols);
    add({ id: "moon", part: "omoon", x: 168, y: 26, region: "skyM", v: { k: R.next() < 0.6 ? "crescent" : "round" } });
    add({ id: "comet", part: "ocomet", x: 203, y: 14, region: "skyM", v: {}, flip: R.next() < 0.5 });
    const ck = R.shuffle(["dipper", "kite"]);
    add({ id: "constL", part: "oconst", x: 76, y: 22, region: "skyL", group: "const", v: { k: ck[0] }, flip: R.next() < 0.5 });
    add({ id: "constR", part: "oconst", x: 338, y: 24, region: "skyR", group: "const", v: { k: ck[1] }, flip: R.next() < 0.5 });
    add({ id: "lamp", part: "olamp", x: 112, y: 30, region: "skyL", v: { c: pick("olamp") } });
    add({ id: "mobile", part: "omobile", x: 276, y: 30, region: "skyR", v: { c: pick("omobile"), sm: R.pick(["sage", "cream"]) } });
    const bc = R.shuffle(P.obooks.cols);
    add({ id: "booksA", part: "obooks", x: 26, y: 112, region: "case", group: "books", v: { c: bc[0] } });
    add({ id: "booksB", part: "obooks", x: 56, y: 112, region: "case", group: "books", v: { c: bc[1] } });
    add({ id: "hour", part: "ohour", x: 24, y: 158, region: "case", v: { c: pick("ohour") } });
    add({ id: "jar", part: "ojar", x: 56, y: 158, region: "case", v: { c: pick("ojar") } });
    add({ id: "mclock", part: "oclock", x: 117, y: 78, region: "wall", v: { k: R.pick(["ten", "two"]) } });
    add({ id: "chart", part: "ochart", x: 330, y: 74, region: "right", v: { k: ck[0] } });
    add({ id: "phases", part: "ophases", x: 330, y: 124, region: "right", v: { c: pick("ophases"), mid: R.pick(["half", "full"]) } });
    add({ id: "orrery", part: "oorrery", x: 327, y: 204, region: "table", v: { c: pick("oorrery") } });
    const cast = (window.TEA_FRIENDS || {}).order || [];
    add({ id: "photo", part: "cportrait", x: 172, y: 70, region: "mid", v: { who: cast.length ? R.pick(cast) : "" } });
    add({ id: "scrolls", part: "oscrolls", x: 327, y: 250, region: "table", v: { c: pick("oscrolls") } });
    add({ id: "globe", part: "oglobe", x: 24, y: 250, region: "floor", v: { c: pick("oglobe") }, flip: R.next() < 0.5 });
    add({ id: "stack", part: "ostack", x: 60, y: 250, region: "floor", v: { c: pick("ostack") } });
    add({ id: "stool", part: "ostool", x: 196, y: 250, region: "floor", v: { c: pick("ostool") } });
    return { items };
  }

  function draw(puz, which, o = {}) {
    return T.scenePic(puz, which, o, ({ all, rosie }) =>
      room() + all("skyM", "skyL", "skyR") + bookcase() + all("case", "wall", "mid", "right") + floor() + `<g class="mark-floor"></g>` + rug() + telescope() +
      rosie + `<g class="table">${table(327, 204)}</g>` + all("table", "floor"));
  }

  // the win: the moon clock rings and the telescope nods (step 4), twelve stars light along the dome's rim (step 5),
  // the planets swing and the orrery spins its planets while a shooting star crosses the sky (step 6)
  const rimY = (x) => { const t = (x + 4) / 374; return 66 - 48 * t * (1 - t); };
  const win = {
    swing: /^(lamp|mobile)/,
    chime(k) {
      k.S.clock(0);
      const c = k.svg.querySelector('.it[data-id="mclock"]'), sc = k.svg.querySelector(".scope");
      if (c) { k.box(c).style.transformOrigin = "50% 0%"; k.A(c, [{ transform: "rotate(0deg)" }, { transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }, { transform: "rotate(-3deg)" }, { transform: "rotate(0deg)" }], { duration: 800 }); }
      if (sc) { k.box(sc).style.transformOrigin = "50% 100%"; k.A(sc, [{ transform: "translateY(0)" }, { transform: "translateY(-4px)" }, { transform: "translateY(0)" }, { transform: "translateY(-2px)" }, { transform: "translateY(0)" }], { duration: 800, delay: 200 }); }
    },
    parade: { n: 12, x0: 14, x1: 352, from: "up",
      draw: (x, i, full) => `<g transform="translate(${x.toFixed(1)} ${(rimY(x) + 9).toFixed(1)})">${full ? star5(0, 0, 5.4, GOLD, 1.3) : star5(0, 0, 4.4, "#e8d9b4", 1.1)}</g>` },
    finale(k) {
      k.S.whistle(0);
      k.svg.querySelectorAll('.it[data-id="mobile"], .it[data-id="lamp"]').forEach((g, i) => { k.box(g).style.transformOrigin = "50% 0%"; k.A(g, [{ transform: "rotate(0deg)" }, { transform: "rotate(-10deg)" }, { transform: "rotate(8deg)" }, { transform: "rotate(0deg)" }], { duration: 900, delay: i * 120 }); });
      const orr = k.svg.querySelector('.it[data-id="orrery"]');
      if (orr) k.A(orr, [{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }, { transform: "translateY(-8px)" }, { transform: "translateY(0)" }], { duration: 1000 });
      const shoot = k.tmp(k.fx, `<g transform="translate(150 14)">${P.ocomet.draw({ c: "cream" })}</g>`);
      k.A(shoot, [{ transform: "translate(0,0)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "translate(60px,26px)", opacity: 0 }], { duration: 900, delay: 300, easing: "ease-out" });
    },
    bits: [star5(0, 0, 7, GOLD, 1.6), sparkle(0, 0, 7, COL.cream, 1.5), `<path d="M2,-7 C-4,-7 -7,-3 -7,1 C-7,5 -3,8 1.6,7.6 C4,7.4 6,6 7,4.4 C1,5 -2,0 -1,-3.6 C-0.4,-5.4 0.6,-6.4 2,-7 Z" fill="${MOON}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`],
  };

  // Hard only: a few more small things to scan (2026-12-25)
  const extra = (R) => [
    { id: "const3", part: "oconst", x: 122, y: 16, region: "skyL", v: { k: R.pick(["dipper", "kite"]) }, flip: R.next() < 0.5 },
    { id: "const4", part: "oconst", x: 268, y: 16, region: "skyR", v: { k: R.pick(["dipper", "kite"]) }, flip: R.next() < 0.5 },
  ];

  T.addScene({ id: "observatory", extra, name: "the observatory", short: "Star dome", the: "the star dome", word: "observatory", layout, draw, win,
    fixed: [ROS.rosieBox, TUBE_BOX, TRIPOD_BOX, TABLE_BOX], rosie: ROS.rosie, rosieBox: ROS.rosieBox,
    regions: { skyM: "up in the open sky", skyL: "up on the dome, on the left", skyR: "up on the dome, on the right", case: "on the bookcase", wall: "by the moon clock", mid: "on the wall above me", right: "on the right-hand wall", table: "at the little table", floor: "down on the floor" },
    host: HOST });
})();
