/* Clockwork Workshop: the clockmaker's room behind the game. A peacock-teal damask wallpaper over chestnut wainscot
 * panelling (2026-12-30, replacing the claret clock-and-gear paper), a walnut workbench under the gear tray with the clockmaker's tools on it (a loupe, springs, an oil can, a
 * screwdriver), and, wherever the screen has open wall, a window onto the castle garden, a long regulator clock, a
 * shelf of finished clocks, a framed gear drawing and a hanging lamp. Flat fills, the one brown outline, no gradients.
 * ROOM.svg(w, h, busy, benchY) -> the whole wall as an SVG string in screen pixels. busy: rectangles {x,y,w,h} the
 * game's own controls cover (nothing is hung there); benchY: the bench top's y (or null for no bench). */
window.ROOM = (function () {
  "use strict";
  const INK = "#7a4e32", f1 = (n) => Math.round(n * 10) / 10;
  // the wallpaper colourways (?wall=teal|blue|gold to compare; Jaime 2026-12-30 asked to try royal blue and dark gold)
  const WALLS = { teal: ["#2f5a66", "#43737f", "#264b56", "#c99a48"], blue: ["#2d4a86", "#41619e", "#243c6e", "#d6a84e"], gold: ["#8a6626", "#a07a34", "#72531e", "#efcf7c"],
    navy: ["#34466a", "#475a7e", "#2b3a58", "#c99a48"], bronze: ["#6b5530", "#7f6840", "#584627", "#d9b467"] };   // the in-betweens: a softer dusky navy, a deeper bronze-gold
  const WALL = WALLS[new URLSearchParams(location.search).get("wall")] || WALLS.teal;
  const C = {
    paper: WALL[0], tone: WALL[1], deep: WALL[2], gilt: WALL[3],
    chest: "#a0643a", chestD: "#84502f", chestL: "#bd8153", brass: "#e0a940", brassD: "#b98222", brassL: "#fbe39a",
    walnut: "#83452a", walnutD: "#6a3520", walnutL: "#a35a35", oak: "#c48e58", oakD: "#a8743f", oakL: "#d8a874",
    dial: "#fff4e0", steel: "#a3b3c0", steelL: "#d4dee6", steelD: "#7c8fa0", copper: "#d27a4a", copperL: "#f0a477",
    sky: "#bfe0ea", glass: "#d5e9ee", navy: "#2d3f7a", red: "#b5413a",
  };
  const gearD = (r, t) => {   // a little gear outline, radius r, t teeth
    const a = (2 * Math.PI) / t, ro = r, rr = r * 0.78, p = (rad, th) => `${f1(rad * Math.sin(th))} ${f1(-rad * Math.cos(th))}`;
    let d = "";
    for (let i = 0; i < t; i++) { const c = i * a; d += (i ? "L" : "M") + p(rr, c - 0.3 * a) + "L" + p(ro, c - 0.16 * a) + "L" + p(ro, c + 0.16 * a) + "L" + p(rr, c + 0.3 * a) + "L" + p(rr, c + 0.7 * a); }
    return d + "Z";
  };
  const dialAt = (x, y, r, hand = INK, rim = C.brass) => {
    let s = `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${rim}" stroke="${INK}" stroke-width="2.2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.78)}" fill="${C.dial}" stroke="${INK}" stroke-width="1.6"/>`;
    for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 2; s += `<circle cx="${f1(x + r * 0.6 * Math.sin(t))}" cy="${f1(y - r * 0.6 * Math.cos(t))}" r="${f1(Math.max(1, r * 0.07))}" fill="${INK}"/>`; }
    return s + `<path d="M${f1(x)} ${f1(y)}V${f1(y - r * 0.55)}M${f1(x)} ${f1(y)}L${f1(x + r * 0.4)} ${f1(y + r * 0.12)}" stroke="${hand}" stroke-width="${f1(Math.max(1.6, r * 0.12))}" stroke-linecap="round"/>`;
  };

  // ---------- the wallpaper: a peacock-teal damask, tone on tone, half-drop: a tall flourish (a pointed centre leaf, curled
  // side leaves, low leaves and a bud, after the Spider Solitaire damask back) with a gilt seed, small diamonds between ----------
  const mirror = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${-x},${y}`);
  function damaskMed(x, y, k) {
    const L = C.tone, G = C.paper;
    const leaf = "M4,-2 C14,-17 31,-13 29,2 C28,11 18,13 14,6 C20,6 22,0 18,-3 C14,-6 8,-2 4,-2 Z";
    const low = "M3,15 C10,10 21,14 21,23 C15,20 9,20 3,23 Z";
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">` +
      `<path d="${leaf}" fill="${L}"/><path d="${mirror(leaf)}" fill="${L}"/><path d="${low}" fill="${L}"/><path d="${mirror(low)}" fill="${L}"/>` +
      `<path d="M0,-46 C4.5,-41 4.5,-36 0,-33 C-4.5,-36 -4.5,-41 0,-46 Z" fill="${L}"/><circle cx="-7" cy="-36" r="2" fill="${L}"/><circle cx="7" cy="-36" r="2" fill="${L}"/>` +
      `<path d="M0,-30 C11,-18 11,10 0,27 C-11,10 -11,-18 0,-30 Z" fill="${L}"/>` +
      `<path d="M0,-19 C4.5,-10 4.5,6 0,17 C-4.5,6 -4.5,-10 0,-19 Z" fill="${G}"/><circle cx="0" cy="-1" r="3.2" fill="${C.gilt}"/>` +
      `<circle cx="20" cy="0" r="2.4" fill="${G}"/><circle cx="-20" cy="0" r="2.4" fill="${G}"/><circle cx="0" cy="33" r="2.8" fill="${C.gilt}"/></g>`;
  }
  function paper(w, h) {
    const SX = 62, SY = 84, k = 0.72;
    let s = `<rect width="${w}" height="${h}" fill="${C.paper}"/>`, m = "", dots = "";
    for (let j = -1, row = 0; j * SY < h + SY; j++, row++) for (let i = -1; i * SX < w + SX; i++) {
      const x = i * SX + (row % 2 ? SX / 2 : 0), y = j * SY;
      m += damaskMed(x, y, k);
      dots += `M${f1(x + SX / 2)} ${f1(y - 4)}l3.4 4l-3.4 4l-3.4 -4Z`;
    }
    return s + m + `<path d="${dots}" fill="${C.deep}"/>`;
  }

  // ---------- the wainscot: chestnut panelling on the lower wall, an oak chair rail on top, raised panels ----------
  function wainscot(w, top, bottom) {
    const hgt = bottom - top;
    if (hgt < 24) return "";
    let s = `<rect x="-4" y="${f1(top)}" width="${w + 8}" height="${f1(hgt + 4)}" fill="${C.chest}"/>`;
    const n = Math.max(2, Math.round(w / 92)), pw = w / n, py0 = top + 22, py1 = bottom - 14;
    if (py1 - py0 >= 20) for (let i = 0; i < n; i++) {
      const x = i * pw + 9, ww = pw - 18, hh = py1 - py0;
      s += `<rect x="${f1(x)}" y="${f1(py0)}" width="${f1(ww)}" height="${f1(hh)}" rx="3" fill="${C.chestD}" stroke="${INK}" stroke-width="2"/>`;
      s += `<rect x="${f1(x + 7)}" y="${f1(py0 + 7)}" width="${f1(ww - 14)}" height="${f1(Math.max(4, hh - 14))}" rx="2" fill="${C.chest}" stroke="${C.chestD}" stroke-width="1.6"/>`;
      s += `<path d="M${f1(x + 10)} ${f1(py0 + 11)}H${f1(x + ww - 10)}" stroke="${C.chestL}" stroke-width="2" stroke-linecap="round"/>`;
    }
    // the chair rail: an oak moulding with a light top edge
    s += `<rect x="-6" y="${f1(top - 4)}" width="${w + 12}" height="12" fill="${C.oak}" stroke="${INK}" stroke-width="2.4"/>`;
    s += `<path d="M0 ${f1(top - 0.5)}H${w}" stroke="${C.oakL}" stroke-width="2" stroke-linecap="round"/>`;
    s += `<rect x="-6" y="${f1(top + 8)}" width="${w + 12}" height="5" fill="${C.oakD}" stroke="${INK}" stroke-width="1.8"/>`;
    return s;
  }

  // ---------- the workbench: an oak top, walnut drawers under it ----------
  function bench(w, h, y, board) {
    let s = `<rect x="-4" y="${f1(y + 16)}" width="${w + 8}" height="${f1(h - y)}" fill="${C.walnut}"/>`;
    // a row of drawers, centred: wide ones with a brass label holder and a pull, narrow ones with a round knob
    const unit = 150, n = Math.max(2, Math.round(w / unit)), pw = w / n, top = y + 26;
    if (h - top >= 30) for (let i = 0; i < n; i++) {
      const x = i * pw + 8, dw = pw - 16, dh = Math.min(70, h - top - 6), cx = x + dw / 2;
      if (board && x < board.x + board.w + 8 && board.x - 8 < x + dw && board.y + board.h > top) continue;   // none half hidden behind the board
      s += `<rect x="${f1(x)}" y="${f1(top)}" width="${f1(dw)}" height="${f1(dh)}" rx="6" fill="${C.walnutD}" stroke="#4e2414" stroke-width="2"/>`;
      s += `<path d="M${f1(x + 6)} ${f1(top + 5)}H${f1(x + dw - 6)}" stroke="${C.walnutL}" stroke-width="2.4" stroke-linecap="round"/>`;
      if (i % 2 === 0) {
        s += `<rect x="${f1(cx - 15)}" y="${f1(top + 10)}" width="30" height="13" rx="2" fill="#f4e6cf" stroke="${C.brass}" stroke-width="2.6"/>`;
        s += `<path d="M${f1(cx - 9)} ${f1(top + 16.5)}H${f1(cx + 9)}" stroke="#b9a58a" stroke-width="1.8" stroke-linecap="round"/>`;
        if (dh > 36) s += `<path d="M${f1(cx - 10)} ${f1(top + 30)}Q${f1(cx)} ${f1(top + 38)} ${f1(cx + 10)} ${f1(top + 30)}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M${f1(cx - 10)} ${f1(top + 30)}Q${f1(cx)} ${f1(top + 38)} ${f1(cx + 10)} ${f1(top + 30)}" fill="none" stroke="${C.brass}" stroke-width="2.2" stroke-linecap="round"/>`;
      } else s += `<circle cx="${f1(cx)}" cy="${f1(top + 18)}" r="4.5" fill="${C.brass}" stroke="${INK}" stroke-width="1.6"/>`;
    }
    s += `<rect x="-6" y="${f1(y)}" width="${w + 12}" height="11" fill="${C.oak}" stroke="${INK}" stroke-width="2.6"/>`;
    s += `<path d="M0 ${f1(y + 3.5)}H${w}" stroke="${C.oakL}" stroke-width="2" stroke-linecap="round"/>`;
    s += `<rect x="-6" y="${f1(y + 11)}" width="${w + 12}" height="7" fill="${C.oakD}" stroke="${INK}" stroke-width="2.2"/>`;
    return s;
  }
  // the tools on the bench, each standing on its base point (x, y): about 40 to 60 wide, up to 34 tall
  const TOOLS = {
    loupe: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})">` +
      `<path d="M-2 -5L22 -3L22 1L-2 0Z" fill="${C.walnut}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
      `<circle cx="-12" cy="-15" r="14" fill="${C.brass}" stroke="${INK}" stroke-width="2.4"/><circle cx="-12" cy="-15" r="9.5" fill="${C.glass}" stroke="${INK}" stroke-width="1.8"/>` +
      `<path d="M-17 -19A6 6 0 0 1 -12 -22" fill="none" stroke="#f4fafb" stroke-width="2.2" stroke-linecap="round"/></g>`,
    oilcan: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})">` +
      `<path d="M6 -14L22 -26" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M6 -14L22 -26" stroke="${C.brass}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M-13 0L-10 -16Q0 -24 10 -16L13 0Z" fill="${C.red}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M-8 -14Q-3 -18 1 -18.5" fill="none" stroke="#e98a7c" stroke-width="2.2" stroke-linecap="round"/>` +
      `<rect x="-15" y="-3" width="30" height="4" rx="2" fill="${C.brass}" stroke="${INK}" stroke-width="2"/>` +
      `<rect x="-3.5" y="-25" width="7" height="5" rx="1.5" fill="${C.brass}" stroke="${INK}" stroke-width="1.8"/>` +
      `<path d="M-12 -12Q-22 -10 -18 -2" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></g>`,
    screwdriver: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})">` +
      `<path d="M2 -5H26L30 -3.5L26 -2H2Z" fill="${C.steel}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<rect x="-22" y="-9" width="25" height="9" rx="4.5" fill="#3f6fb5" stroke="${INK}" stroke-width="2.2"/><path d="M-18 -6.2H-2" stroke="#8fb3e0" stroke-width="1.8" stroke-linecap="round"/></g>`,
    springs: (x, y) => {
      let d = "M-14 -6";
      for (let i = 0; i < 7; i++) d += `q2 -7 4 0`;
      return `<g transform="translate(${f1(x)} ${f1(y)})"><path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C.steel}" stroke-width="2" stroke-linecap="round"/>` +
        `<g transform="translate(22 -6) rotate(12)"><path d="${gearD(7, 8)}" fill="${C.copper}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><circle r="2.2" fill="${INK}"/></g></g>`;
    },
    gears: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})"><g transform="translate(-6 -11) rotate(8)"><path d="${gearD(11, 10)}" fill="${C.brass}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle r="3.2" fill="${INK}"/></g>` +
      `<g transform="translate(12 -7) rotate(20)"><path d="${gearD(7, 8)}" fill="${C.steel}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><circle r="2.2" fill="${INK}"/></g></g>`,
    mug: (x, y) => (window.HOUSE_PROPS ? HOUSE_PROPS.svg("mug", { x, y, size: 34 }) : ""),
    // two slim ones for the bench's ends beside the board, where a small phone leaves only a narrow strip (16 wide):
    // a brass pot of screwdrivers and tweezers, and a steel tin of brass screws with an oil pen
    caddy: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})">` +
      `<path d="M-0.5 -15L-2.5 -33M1.5 -15L3 -33" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M-0.5 -15L-2.5 -33M1.5 -15L3 -33" fill="none" stroke="${C.steelL}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<rect x="-7" y="-29" width="5" height="14" rx="2.5" fill="#3f6fb5" stroke="${INK}" stroke-width="1.8"/>` +
      `<rect x="3" y="-26" width="5" height="11" rx="2.5" fill="${C.red}" stroke="${INK}" stroke-width="1.8"/>` +
      `<path d="M-8 -16H8L7 0H-7Z" fill="${C.brass}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M-7.6 -10H7.6" stroke="${C.brassD}" stroke-width="2"/><path d="M-4.5 -13.5V-3" stroke="${C.brassL}" stroke-width="1.8" stroke-linecap="round"/></g>`,
    tin: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})">` +
      `<path d="M2 -12L5 -32" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M2 -12L5 -32" stroke="${C.copper}" stroke-width="2.4" stroke-linecap="round"/><path d="M4.4 -28L5 -32" stroke="${C.steelL}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<g fill="${C.brass}" stroke="${INK}" stroke-width="1.4"><circle cx="-4" cy="-12.5" r="2.6"/><circle cx="-0.5" cy="-14" r="2.6"/><circle cx="5" cy="-12.8" r="2.4"/></g>` +
      `<rect x="-8" y="-12" width="16" height="12" rx="2" fill="${C.steel}" stroke="${INK}" stroke-width="2"/>` +
      `<path d="M-5 -8H5" stroke="${C.steelL}" stroke-width="1.8" stroke-linecap="round"/></g>`,
  };

  // ---------- the open-wall pieces: each draws into its box (0,0)-(w,h) ----------
  const PIECES = {
    // a long regulator clock: a walnut case, the dial on top, a glass door with the pendulum
    regulator: { w: 84, h: 236, draw() {
      let s = `<path d="M10 20Q42 -4 74 20V214H10Z" fill="${C.walnut}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
      s += `<path d="M30 6Q42 -2 54 6" fill="none" stroke="${C.walnutL}" stroke-width="2.4" stroke-linecap="round"/>`;
      s += `<circle cx="42" cy="-2" r="6" fill="${C.brass}" stroke="${INK}" stroke-width="2"/>`;
      s += dialAt(42, 52, 25, C.navy);
      s += `<rect x="20" y="88" width="44" height="112" rx="8" fill="${C.glass}" stroke="${INK}" stroke-width="2.2"/>`;
      s += `<path d="M42 92V170" stroke="${C.brassD}" stroke-width="3"/><circle cx="42" cy="176" r="12" fill="${C.brass}" stroke="${INK}" stroke-width="2.2"/><path d="M36 172A7 7 0 0 1 42 168" fill="none" stroke="${C.brassL}" stroke-width="2.2" stroke-linecap="round"/>`;
      s += `<path d="M27 96V130" stroke="#f4fafb" stroke-width="3" stroke-linecap="round"/>`;
      s += `<rect x="4" y="212" width="76" height="12" rx="4" fill="${C.walnutD}" stroke="${INK}" stroke-width="2.4"/>`;
      s += `<path d="M24 224Q42 236 60 224Z" fill="${C.walnut}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
      return s;
    } },
    // an arched window onto the castle garden: sky, a far hill, a tree, a fern on the sill
    window: { w: 150, h: 200, draw() {
      let s = `<path d="M8 186V70A67 67 0 0 1 142 70V186Z" fill="${C.walnut}" stroke="${INK}" stroke-width="2.8"/>`;
      s += `<path d="M20 180V72A55 55 0 0 1 130 72V180Z" fill="${C.sky}" stroke="${INK}" stroke-width="2.2"/>`;
      s += `<path d="M20 150Q60 124 100 140Q118 132 130 136V180H20Z" fill="#9cc98a"/><path d="M20 166Q70 150 130 160V180H20Z" fill="#7fb46e"/>`;
      s += `<path d="M38 64Q46 56 56 62Q64 56 72 64Q66 70 56 68Q46 72 38 64Z" fill="#eef6f8"/>`;
      if (window.HOUSE_TREES) s += HOUSE_TREES.svg("oak", 98, 160, 1.3, 0.2) + HOUSE_TREES.svg("pine", 46, 166, 0.9, 0.6);
      s += `<path d="M75 22V180M20 116H130" stroke="${C.walnut}" stroke-width="6"/><path d="M75 22V180M20 116H130" stroke="${INK}" stroke-width="1.6" fill="none" stroke-dasharray="0"/>`;
      s += `<path d="M20 180V72A55 55 0 0 1 130 72V180Z" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
      s += `<rect x="0" y="182" width="150" height="14" rx="4" fill="${C.oak}" stroke="${INK}" stroke-width="2.4"/><path d="M6 186H144" stroke="${C.oakL}" stroke-width="2" stroke-linecap="round"/>`;
      if (window.HOUSE_PROPS) s += HOUSE_PROPS.svg("fern-pot", { x: 118, y: 183, size: 40 });
      return s;
    } },
    // a wall shelf of finished clocks: a mantel clock, a carriage clock, a pocket watch on its stand, two books
    shelf: { w: 236, h: 120, draw() {
      let s = "";
      // the mantel clock
      s += `<path d="M10 96V52Q10 26 44 24Q78 26 78 52V96Z" fill="${C.walnutL}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += `<path d="M18 50Q22 34 40 31" fill="none" stroke="#c47a48" stroke-width="2.4" stroke-linecap="round"/>`;
      s += dialAt(44, 58, 21, C.red) + `<rect x="6" y="94" width="76" height="6" rx="2" fill="${C.walnut}" stroke="${INK}" stroke-width="2"/>`;
      // the carriage clock
      s += `<path d="M104 74Q104 62 116 62Q128 62 128 74" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M104 74Q104 62 116 62Q128 62 128 74" fill="none" stroke="${C.brass}" stroke-width="2.4" stroke-linecap="round"/>`;
      s += `<rect x="96" y="72" width="40" height="28" rx="3" fill="${C.brass}" stroke="${INK}" stroke-width="2.2"/><rect x="92" y="70" width="48" height="6" rx="2" fill="${C.brassD}" stroke="${INK}" stroke-width="2"/>`;
      s += `<rect x="102" y="78" width="28" height="18" rx="2" fill="${C.dial}" stroke="${INK}" stroke-width="1.6"/><path d="M116 87V81M116 87L121 88" stroke="${C.navy}" stroke-width="1.8" stroke-linecap="round"/>`;
      // the pocket watch on its little stand
      s += `<path d="M158 100L166 66L174 100Z" fill="${C.walnut}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
      s += `<circle cx="166" cy="54" r="5" fill="none" stroke="${C.brassD}" stroke-width="2.4"/>` + dialAt(166, 72, 13, C.navy);
      // two books
      if (window.HOUSE_PROPS) s += HOUSE_PROPS.svg("book", { x: 206, y: 100, size: 38, variant: 1 });
      // the shelf and its brackets
      s += `<rect x="0" y="100" width="236" height="10" rx="3" fill="${C.oak}" stroke="${INK}" stroke-width="2.4"/><path d="M5 103.5H230" stroke="${C.oakL}" stroke-width="2" stroke-linecap="round"/>`;
      [26, 210].forEach((x) => { s += `<path d="M${x - 6} 110H${x + 6}V114Q${x + 6} 120 ${x} 122Q${x - 6} 120 ${x - 6} 114Z" fill="${C.brass}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`; });
      return s;
    } },
    // a framed drawing of a gear train, on blue paper
    drawing: { w: 124, h: 100, maxY: 0.5, draw() {
      let s = `<rect x="2" y="2" width="120" height="96" rx="6" fill="${C.walnut}" stroke="${INK}" stroke-width="2.6"/><rect x="11" y="11" width="102" height="78" rx="2" fill="${C.navy}" stroke="${INK}" stroke-width="2"/>`;
      s += `<g fill="none" stroke="#e6ecf4" stroke-width="1.8"><path transform="translate(46 50)" d="${gearD(24, 12)}"/><circle cx="46" cy="50" r="6"/><path transform="translate(84 40) rotate(15)" d="${gearD(15, 8)}"/><circle cx="84" cy="40" r="4"/><path d="M20 80H104M20 77V83M104 77V83" stroke-width="1.4"/></g>`;
      s += `<circle cx="62" cy="2" r="4" fill="${C.brass}" stroke="${INK}" stroke-width="1.8"/>`;
      return s;
    } },
    // a hanging brass lamp, its light a flat pale wedge on the wallpaper
    lamp: { w: 120, h: 110, top: true, draw() {
      let s = `<path d="M60 -10V64" stroke="${INK}" stroke-width="3"/>`;
      s += `<path d="M46 -4H74V4Q60 12 46 4Z" fill="${C.brass}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;   // the ceiling rose it hangs from
      s += `<path d="M34 92Q36 62 60 60Q84 62 86 92Z" fill="${C.brass}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
      s += `<path d="M42 84Q44 70 56 67" fill="none" stroke="${C.brassL}" stroke-width="2.6" stroke-linecap="round"/>`;
      s += `<rect x="28" y="90" width="64" height="7" rx="3" fill="${C.brassD}" stroke="${INK}" stroke-width="2.2"/>`;
      s += `<path d="M50 97Q60 112 70 97Z" fill="#f8e6b0" stroke="${INK}" stroke-width="2"/>`;
      return s;
    } },
  };

  const hit = (a, b, m = 0) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;

  // the picture rail the pegboard hangs from: a walnut moulding right across the wall, two brass chains to the frame
  function rail(w, y, hang) {
    let s = "";
    const c = (x) => {
      let d = "", n = Math.max(1, Math.floor((hang.y - y - 6) / 9));
      for (let k = 0; k < n; k++) d += `<ellipse cx="${f1(x)}" cy="${f1(y + 10 + k * 9)}" rx="${k % 2 ? 1.6 : 3.2}" ry="4.6" fill="none" stroke="${INK}" stroke-width="3.6"/><ellipse cx="${f1(x)}" cy="${f1(y + 10 + k * 9)}" rx="${k % 2 ? 1.6 : 3.2}" ry="4.6" fill="none" stroke="${C.brass}" stroke-width="1.6"/>`;
      return d + `<circle cx="${f1(x)}" cy="${f1(y + 5)}" r="4.4" fill="${C.brass}" stroke="${INK}" stroke-width="1.8"/>`;
    };
    s += `<rect x="-6" y="${f1(y - 5)}" width="${w + 12}" height="10" fill="${C.walnut}" stroke="${INK}" stroke-width="2.4"/><path d="M0 ${f1(y - 1.6)}H${w}" stroke="${C.walnutL}" stroke-width="2" stroke-linecap="round"/>`;
    return s + c(hang.x0) + c(hang.x1);
  }

  function svg(w, h, busy, benchY, hang, tight, board) {
    tight = tight || busy;
    let s = paper(w, h);
    // the panelling: up to the chair rail, about a third of the open wall above the bench (or the foot of the screen)
    const foot = benchY == null ? h : benchY, chair = foot - Math.max(70, Math.min(250, foot * 0.3));
    s += wainscot(w, chair, foot + 4);
    if (hang && hang.y - hang.top > 14) s += rail(w, hang.top + Math.min(22, Math.max(6, (hang.y - hang.top) * 0.4)), hang);
    const taken = busy.slice();
    // the open-wall pieces, biggest first, each where it fits, nearest its favourite spot
    const order = [["window", 0.3, 0.12], ["regulator", 0.85, 0.3], ["shelf", 0.2, 0.18], ["drawing", 0.95, 0.3], ["lamp", 0.5, 0]];
    const placed = [];
    const floor = chair - 10;   // the pieces hang on the wallpaper, above the chair rail (the long regulator may stand lower)
    order.forEach(([k, fx, fy]) => {
      const P = PIECES[k], sc0 = Math.min(1.25, Math.max(0.8, Math.min(w, h) / 700));
      // full size where it fits, else a little smaller (a narrow margin beside a tall iPad's board still gets a clock)
      for (const sc of [sc0, sc0 * 0.8, 0.62]) {
        const pw = P.w * sc, ph = P.h * sc;
        let best = null, bs = Infinity;
        const ys = P.top ? [0] : [];
        const fl = k === "regulator" ? foot - 12 : floor;
        if (!P.top) for (let y = 16; y + ph <= fl - 12 && y <= h * (P.maxY || 1); y += 12) ys.push(y);
        for (const y of ys) for (let x = 8; x + pw <= w - 8; x += 8) {
          const box = { x, y, w: pw, h: P.top ? ph * 0.62 : ph };
          if (taken.some((b) => hit(box, b, 12))) continue;
          const sc2 = Math.abs(x + pw / 2 - fx * w) / w + Math.abs(y - fy * h) / h;
          if (sc2 < bs) { bs = sc2; best = box; }
        }
        if (best) { taken.push(best); placed.push([k, best.x, best.y, sc]); break; }
      }
    });
    placed.forEach(([k, x, y, sc]) => { s += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${sc.toFixed(3)})">${PIECES[k].draw()}</g>`; });
    if (benchY != null) {
      s += bench(w, h, benchY, board);
      // the tools along the bench, where nothing covers them
      const tools = [["loupe", 0.08], ["oilcan", 0.9], ["springs", 0.34], ["screwdriver", 0.62], ["gears", 0.2], ["mug", 0.78]];
      const ts0 = Math.max(1.25, Math.min(1.6, w / 500));
      tools.forEach(([k, fx]) => {
        // its favourite spot first, then nearer and nearer the middle of whatever open bench there is; a little smaller
        // where the board hangs low over the bench. Kept 16px in from the screen's edges.
        let box = null, ts = ts0;
        for (const t of [ts0, ts0 * 0.8, 0.9, 0.75]) {
          for (let n = 0; n < 60 && !box; n++) {
            const x0 = fx * w + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 14, x = Math.max(16 + 30 * t, Math.min(w - 16 - 34 * t, x0));
            const b = { x: x - 30 * t, y: benchY - 36 * t, w: 64 * t, h: 34 * t, cx: x };
            if (!tight.some((r) => hit(b, r, 2)) && !taken.some((r) => r.tool && hit(b, r, 6))) box = b;
          }
          if (box) { ts = t; break; }
        }
        if (!box) return;
        const x = box.cx;
        taken.push(Object.assign(box, { tool: 1 }));
        s += `<g transform="translate(${f1(x)} ${f1(benchY + 1)}) scale(${ts.toFixed(2)})">${TOOLS[k](0, 0)}</g>`;
      });
      // a small phone: the board stands on the bench and covers its top, so the slim tools stand at its two ends,
      // in the strip beside the board, only where one fits whole (16 x 34 at its own size)
      if (board && !taken.some((r) => r.tool)) {
        [["caddy", 0, board.x, -1], ["tin", board.x + board.w, w, 1]].forEach(([k, a, b, side]) => {
          const t = Math.min(1.25, (b - a - 4) / 16);
          if (t < 0.7) return;
          // as big as the strip allows, 3px off the board's edge, 1px or more in from the screen's
          const x = side < 0 ? Math.min((a + b) / 2, b - 3 - 8 * t) : Math.max((a + b) / 2, a + 3 + 8 * t), box = { x: x - 8 * t, y: benchY - 34 * t, w: 16 * t, h: 34 * t };
          if (tight.some((r) => hit(box, r))) return;
          s += `<g transform="translate(${f1(x)} ${f1(benchY + 1)}) scale(${t.toFixed(2)})">${TOOLS[k](0, 0)}</g>`;
        });
      }
    }
    return s;
  }

  return { svg, PIECES, TOOLS, C };
})();
