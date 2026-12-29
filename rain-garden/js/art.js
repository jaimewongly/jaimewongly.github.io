/* Rain Garden art: every drawing is an SVG string in flat fills with the one house outline (#7a4e32), no gradients.
 * The board is drawn in units of one cell = 58. ART.cell(r, c) gives a cell's centre. */
window.ART = (function () {
  "use strict";
  const O = "#7a4e32", PAPER = "#fffaf3";
  const COL = {
    grass: "#b9dc8c", grassLine: "#a6cd78", grassDk: "#9cc56c", arrow: "#56853a", tuft: "#8fbf5f",
    soil: "#c98f5e", soilDk: "#a87148", soilLt: "#d9a273",
    water: "#8fc6f0", waterDk: "#5f9fd6", waterLt: "#c4e2f8", puddle: "#cfe7f8",
    pink: "#ff9fb2", yellow: "#ffd45e", coral: "#f08a6e", leaf: "#7cc46a", leafDk: "#5ea94f",
    can: "#7fd3c8", canDk: "#5fb8ac", canLt: "#b4e8df",
    cloud: "#f4f1ea", cloudDk: "#dcd8cf", rainCloud: "#c9d3dd", rainCloudDk: "#aebccb",
    sky: "#d7ecf4", hill1: "#cfe6ad", hill2: "#bfdc98", hill3: "#acd085",
  };
  const CELL = 58, PAD = 9, BROOK = 40;
  const cell = (r, c) => [c * CELL + CELL / 2, r * CELL + CELL / 2];
  const f1 = (n) => (Math.round(n * 10) / 10).toString();
  // a tiny seeded random, so the same garden always gets the same tufts and pebbles
  const rnd = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // ---------- small pieces ----------
  function drop(x, y, s = 1, fill = COL.water, sw = 1.8) {
    return `<path d="M${f1(x)},${f1(y - 7 * s)} C${f1(x + 4 * s)},${f1(y - 2 * s)} ${f1(x + 5.5 * s)},${f1(y + 1 * s)} ${f1(x + 5.5 * s)},${f1(y + 3 * s)} A${f1(5.5 * s)},${f1(5.5 * s)} 0 0 1 ${f1(x - 5.5 * s)},${f1(y + 3 * s)} C${f1(x - 5.5 * s)},${f1(y + 1 * s)} ${f1(x - 4 * s)},${f1(y - 2 * s)} ${f1(x)},${f1(y - 7 * s)}Z" fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
  // a five-petal flower: petal colour, centre colour
  function flower(x, y, s = 1, petal = COL.pink, centre = COL.yellow, rot = 0) {
    let o = "";
    for (let i = 0; i < 5; i++) {
      const a = ((-90 + rot + i * 72) * Math.PI) / 180;
      o += `<circle cx="${f1(x + Math.cos(a) * 8.2 * s)}" cy="${f1(y + Math.sin(a) * 8.2 * s)}" r="${f1(6.2 * s)}" fill="${petal}" stroke="${O}" stroke-width="${f1(Math.max(1.4, 2 * s))}"/>`;
    }
    return o + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(5 * s)}" fill="${centre}" stroke="${O}" stroke-width="${f1(Math.max(1.4, 2 * s))}"/>`;
  }
  // a tiny meadow flower for the grass (the win's garden-wide bloom)
  function daisy(x, y, s = 1, petal = PAPER) {
    let o = "";
    for (let i = 0; i < 6; i++) { const a = (i * 60 * Math.PI) / 180; o += `<ellipse cx="${f1(x + Math.cos(a) * 4.2 * s)}" cy="${f1(y + Math.sin(a) * 4.2 * s)}" rx="${f1(2.8 * s)}" ry="${f1(2.8 * s)}" fill="${petal}" stroke="${O}" stroke-width="1.2"/>`; }
    return o + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(2.4 * s)}" fill="${COL.yellow}" stroke="${O}" stroke-width="1.2"/>`;
  }
  function stem(x, y0, y1, w = 2.4) {
    return `<path d="M${f1(x)},${f1(y0)} L${f1(x)},${f1(y1)}" stroke="${O}" stroke-width="${f1(w + 2.6)}" stroke-linecap="round"/>` +
      `<path d="M${f1(x)},${f1(y0)} L${f1(x)},${f1(y1)}" stroke="${COL.leafDk}" stroke-width="${f1(w)}" stroke-linecap="round"/>`;
  }
  function leaves(x, y, s = 1) {
    return `<path d="M${f1(x)},${f1(y)} c${f1(-2 * s)},${f1(-6 * s)} ${f1(-8 * s)},${f1(-8 * s)} ${f1(-12 * s)},${f1(-6 * s)} c${f1(1 * s)},${f1(5 * s)} ${f1(6 * s)},${f1(8 * s)} ${f1(12 * s)},${f1(6 * s)}z" fill="${COL.leaf}" stroke="${O}" stroke-width="2"/>` +
      `<path d="M${f1(x)},${f1(y)} c${f1(2 * s)},${f1(-6 * s)} ${f1(8 * s)},${f1(-8 * s)} ${f1(12 * s)},${f1(-6 * s)} c${f1(-1 * s)},${f1(5 * s)} ${f1(-6 * s)},${f1(8 * s)} ${f1(-12 * s)},${f1(6 * s)}z" fill="${COL.leaf}" stroke="${O}" stroke-width="2"/>`;
  }
  // the seedling in a bed: a stem and two leaves; taller with each drop, a bud when one drop short
  function sprout(x, y, grow = 0) {
    const top = y - 2 - grow * 3;
    let o = stem(x, y + 9, top) + leaves(x, top + 1, 0.9 + grow * 0.08);
    return o;
  }
  // too much water: the stem bends over and a leaf hangs, a little yellow
  function droop(x, y) {
    return `<path d="M${x},${y + 10} C${x},${y} ${x + 2},${y - 6} ${x + 8},${y - 6}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M${x},${y + 10} C${x},${y} ${x + 2},${y - 6} ${x + 8},${y - 6}" fill="none" stroke="${COL.leafDk}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M${x + 8},${y - 6} c4,0 6,3 5,8 c-4,0 -6,-3 -5,-8z" fill="#d8c06a" stroke="${O}" stroke-width="2"/>` +
      `<path d="M${x},${y + 4} c-3,1 -8,1 -9,5 c4,2 8,0 9,-5z" fill="${COL.leaf}" stroke="${O}" stroke-width="2"/>`;
  }
  function check(x, y) {
    return `<circle cx="${x}" cy="${y}" r="8" fill="${COL.leaf}" stroke="${O}" stroke-width="2"/>` +
      `<path d="M${f1(x - 3.6)},${y} l2.6,2.8 l4.8,-5.4" fill="none" stroke="${PAPER}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // the petal colours the beds bloom in, picked per bed so a garden is a mix
  const BLOOMS = [[COL.pink, COL.yellow], ["#ffd45e", "#f08a6e"], ["#9ec9f2", "#ffd45e"], ["#f6a07a", "#fff1c7"], ["#ffc2d0", "#f08a6e"], ["#fff1c7", "#ffb347"]];
  const bloomOf = (i) => BLOOMS[(i * 7 + 3) % BLOOMS.length];

  // ---------- a flower bed ----------
  // state: "dry", "part", "ok", "over"; big: the win's full bloom (three flowers)
  function bed(x, y, need, have, key, big) {
    const over = have > need, ok = have === need;
    const [pc, cc] = bloomOf(key);
    let o = "";
    if (over) o += `<ellipse cx="${x}" cy="${y + 7}" rx="25" ry="13.5" fill="${COL.puddle}" stroke="${O}" stroke-width="2"/>`;
    o += `<ellipse cx="${x}" cy="${y + 3}" rx="19.5" ry="11" fill="${COL.soil}" stroke="${O}" stroke-width="2.4"/>`;
    o += `<path d="M${x - 11},${y + 8} q5,-3 10,0 M${x + 2},${y + 11} q5,-3 9,0" fill="none" stroke="${COL.soilDk}" stroke-width="2" stroke-linecap="round"/>`;
    if (big) {
      const [p2, c2] = bloomOf(key + 2);
      o += stem(x - 13, y + 6, y - 5) + stem(x + 13, y + 6, y - 5) + stem(x, y + 6, y - 16);
      o += leaves(x - 6, y + 4, 0.6) + leaves(x + 6, y + 5, 0.55);
      o += flower(x - 14, y - 6, 0.58, p2, c2, 20) + flower(x + 14, y - 6, 0.58, p2, c2, -15) + flower(x, y - 20, 0.82, pc, cc);
      return `<g class="bed-art">${o}</g>`;
    }
    if (ok) o += sprout(x, y + 2, 1) + flower(x, y - 9, 0.82, pc, cc);
    else if (over) o += droop(x - 2, y + 4);
    else o += sprout(x, y + 2, Math.min(have, 2) * 0.5);
    return `<g class="bed-art">${o}</g>`;
  }
  // the number badge and the drop dots, drawn above the water
  function bedMarks(x, y, need, have) {
    const over = have > need, ok = have === need;
    let o = "";
    const bx = x - 16, by = y - 16;
    o += `<circle cx="${bx}" cy="${by}" r="10.5" fill="${over ? COL.coral : PAPER}" stroke="${O}" stroke-width="2.2"/>`;
    o += `<text x="${bx}" y="${by + 5.2}" text-anchor="middle" font-size="15" font-weight="700" fill="${over ? PAPER : O}">${need}</text>`;
    const n = Math.max(need, have);
    o += `<rect x="${x - n * 6 - 3}" y="${y + 14}" width="${n * 12 + 6}" height="13" rx="6.5" fill="${PAPER}" stroke="${O}" stroke-width="1.8"/>`;
    for (let i = 0; i < n; i++) {
      const px = x - (n - 1) * 6 + i * 12;
      const col = i < have ? (i < need ? COL.water : COL.coral) : PAPER;
      o += `<circle class="dot${i < have ? " full" : ""}" cx="${px}" cy="${y + 20.5}" r="4.4" fill="${col}" stroke="${O}" stroke-width="1.6"/>`;
    }
    if (ok) o += check(x + 17, y - 16);
    if (over) o += drop(x - 25, y - 1, 0.75) + drop(x - 23, y + 13, 0.55);
    return o;
  }

  // ---------- a watering can, its spout pointing the way the water runs ----------
  // Drawn facing right; the left-facing can is the same drawing with its x numbers turned round (not a flip), and the
  // down-pouring can is tipped forward so the spout points down into the cell.
  function canShape(sx) {
    const X = (v) => f1(v * sx);
    const P = (pts) => pts.map(([a, b], i) => `${i ? "L" : "M"}${X(a)},${f1(b)}`).join(" ") + "Z";
    // body, handle arc over the top, a spout from the lower front, and its rose (the sprinkler head)
    return `<path d="M${X(-6)},-12 C${X(-6)},-21 ${X(7)},-21 ${X(7)},-12" fill="none" stroke="${O}" stroke-width="5.8" stroke-linecap="round"/>` +
      `<path d="M${X(-6)},-12 C${X(-6)},-21 ${X(7)},-21 ${X(7)},-12" fill="none" stroke="${COL.canDk}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="${P([[8, 1], [21, -7], [23.5, -3.5], [11, 6]])}" fill="${COL.can}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="${P([[20, -10.5], [26.5, -5.5], [24, -1.5], [18.5, -6]])}" fill="${COL.canDk}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<rect x="-11" y="-12" width="22" height="20" rx="5" fill="${COL.can}" stroke="${O}" stroke-width="2.4"/>` +
      `<rect x="${sx > 0 ? -7 : 2}" y="-8" width="5" height="9" rx="2.5" fill="${COL.canLt}"/>` +
      `<path d="M-11,3.5 H11" stroke="${COL.canDk}" stroke-width="2.4"/>`;
  }
  // a can in a cell (centre x, y), spout towards dir: the rose sits just past the centre, over where the stream starts
  function can(x, y, dir, s = 1) {
    if (dir === "D") {
      // tipped well forward: the spout points down into the cell, two drops falling from the rose
      return `<g transform="translate(${f1(x - 9 * s)} ${f1(y - 10 * s)}) scale(${s}) rotate(62)">${canShape(1)}</g>` +
        drop(x + 1 * s, y + 9 * s, 0.5 * s) + drop(x - 4 * s, y + 15 * s, 0.42 * s);
    }
    const sx = dir === "L" ? -1 : 1;
    return `<g transform="translate(${f1(x - 13 * s * sx)} ${f1(y + 1 * s)}) scale(${s}) rotate(${22 * sx})">${canShape(sx)}</g>` +
      drop(x + 15 * s * sx, y + 6 * s, 0.5 * s);
  }
  // a little can for the status line and buttons (upright, facing right)
  function canIcon() { return `<svg viewBox="-16 -24 46 36" aria-hidden="true"><g transform="rotate(12)">${canShape(1)}</g></svg>`; }

  // ---------- arrows ----------
  function arrow(x, y, d, wet) {
    const rot = { D: 0, L: 90, R: -90 }[d];
    const ch = `M-6.5,-3.2 L0,3.8 L6.5,-3.2`;
    if (wet) return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="${ch}" fill="none" stroke="${O}" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${ch}" fill="none" stroke="${PAPER}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    // sideways arrows are a touch bolder: they're the ones to watch
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="${ch}" fill="none" stroke="${d === "D" ? "#78a858" : COL.arrow}" stroke-width="${d === "D" ? 2.8 : 3.9}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }

  // ---------- the garden plot ----------
  function plot(p, seed) {
    const W = p.C * CELL, H = p.R * CELL, r = rnd(seed || 7);
    let o = `<rect x="${-PAD}" y="${-PAD}" width="${W + 2 * PAD}" height="${H + 2 * PAD}" rx="17" fill="${COL.grassDk}" stroke="${O}" stroke-width="3" transform="translate(0 4)"/>`;
    o += `<rect x="${-PAD}" y="${-PAD}" width="${W + 2 * PAD}" height="${H + 2 * PAD}" rx="17" fill="${COL.grass}" stroke="${O}" stroke-width="3"/>`;
    for (let c = 1; c < p.C; c++) o += `<line x1="${c * CELL}" y1="0" x2="${c * CELL}" y2="${H}" stroke="${COL.grassLine}" stroke-width="2"/>`;
    for (let y = 1; y < p.R; y++) o += `<line x1="0" y1="${y * CELL}" x2="${W}" y2="${y * CELL}" stroke="${COL.grassLine}" stroke-width="2"/>`;
    // a few grass tufts tucked in cell corners (never over an arrow)
    for (let i = 0; i < p.R * p.C; i++) {
      if (r() > 0.32) continue;
      const rr = (i / p.C) | 0, cc = i % p.C, [x, y] = cell(rr, cc), dx = r() < 0.5 ? -18 : 18, dy = r() < 0.5 ? -17 : 19;
      o += tuft(x + dx, y + dy, 0.8 + r() * 0.3);
    }
    return o;
  }
  function tuft(x, y, s = 1) {
    return `<path d="M${f1(x - 5 * s)},${f1(y)} q${f1(1 * s)},${f1(-6 * s)} ${f1(-1 * s)},${f1(-9 * s)} M${f1(x)},${f1(y)} q0,${f1(-7 * s)} ${f1(1 * s)},${f1(-11 * s)} M${f1(x + 5 * s)},${f1(y)} q${f1(-1 * s)},${f1(-6 * s)} ${f1(2 * s)},${f1(-8 * s)}" fill="none" stroke="${COL.tuft}" stroke-width="2.2" stroke-linecap="round"/>`;
  }
  // the brook along the foot of the garden, where all the water ends up; reeds at each end
  function brook(p, level = 0) {
    const W = p.C * CELL, y = p.R * CELL + PAD + 18 - level;
    let o = `<path d="M${-PAD + 4},${y - 8} C${W * 0.2},${y - 14} ${W * 0.35},${y - 3} ${W / 2},${y - 8} C${W * 0.65},${y - 14} ${W * 0.8},${y - 3} ${W + PAD - 4},${y - 8} L${W + PAD - 4},${y + 12 + level} C${W * 0.8},${y + 18 + level} ${W * 0.65},${y + 7 + level} ${W / 2},${y + 12 + level} C${W * 0.35},${y + 18 + level} ${W * 0.2},${y + 7 + level} ${-PAD + 4},${y + 12 + level} Z" fill="${COL.water}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
    o += `<g class="ripples"><path d="M${W * 0.16},${y + 3} q8,-4 16,0 M${W * 0.52},${y + 5} q8,-4 16,0 M${W * 0.8},${y + 2} q7,-4 14,0" fill="none" stroke="${COL.waterLt}" stroke-width="2.4" stroke-linecap="round"/></g>`;
    o += reeds(-PAD + 2, y + 4) + reeds(W + PAD - 2, y + 4, true);
    return o;
  }
  function reeds(x, y, right) {
    const s = right ? -1 : 1;
    const blade = (dx, h, lean) => `<path d="M${f1(x + dx * s)},${f1(y)} q${f1(lean * s)},${f1(-h * 0.6)} ${f1(lean * 1.6 * s)},${f1(-h)}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M${f1(x + dx * s)},${f1(y)} q${f1(lean * s)},${f1(-h * 0.6)} ${f1(lean * 1.6 * s)},${f1(-h)}" fill="none" stroke="${COL.leafDk}" stroke-width="2.4" stroke-linecap="round"/>`;
    // a cattail: a brown head on its blade
    return blade(0, 26, -3) + blade(6, 20, 3) + blade(-4, 16, -6) +
      `<rect x="${f1(x - 3.5 + (-3 * 1.6) * s)}" y="${f1(y - 34)}" width="7" height="14" rx="3.5" fill="#b07a4f" stroke="${O}" stroke-width="2"/>`;
  }

  // ---------- the water ----------
  // the streams as segment lists: { a:[x,y], b:[x,y], n } (n cans share it)
  function streamPts(p, cells) {
    const pts = cells.map((i) => cell((i / p.C) | 0, i % p.C));
    const last = cells[cells.length - 1];
    pts.push([cell(0, last % p.C)[0], p.R * CELL + PAD + 12]);   // over the plot's edge and into the brook
    return pts;
  }
  const width = (n) => Math.min(17, 7.5 + (n - 1) * 3.6);
  function streams(segs) {
    let o = "";
    segs.forEach((s) => { o += `<path d="M${f1(s.a[0])},${f1(s.a[1])} L${f1(s.b[0])},${f1(s.b[1])}" stroke="${O}" stroke-width="${f1(width(s.n) + 5.4)}" stroke-linecap="round"/>`; });
    segs.forEach((s) => { o += `<path d="M${f1(s.a[0])},${f1(s.a[1])} L${f1(s.b[0])},${f1(s.b[1])}" stroke="${COL.water}" stroke-width="${f1(width(s.n))}" stroke-linecap="round"/>`; });
    // a light glint along the wider streams
    segs.forEach((s) => { if (s.n >= 2) o += `<path d="M${f1(s.a[0])},${f1(s.a[1])} L${f1(s.b[0])},${f1(s.b[1])}" stroke="${COL.waterLt}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="6 14"/>`; });
    return o;
  }

  // ---------- the win: clouds, rain, a rainbow, a snail ----------
  // a long flat cloud (one bumpy top, a flat bottom: the house cloud, never stacked circles)
  function cloud(x, y, w, fill = COL.rainCloud, edge = O) {
    const h = w * 0.36, l = x - w / 2, r = x + w / 2;
    return `<path d="M${f1(l + 6)},${f1(y)} C${f1(l - 6)},${f1(y)} ${f1(l - 4)},${f1(y - h * 0.62)} ${f1(l + w * 0.14)},${f1(y - h * 0.6)} C${f1(l + w * 0.2)},${f1(y - h * 1.15)} ${f1(l + w * 0.5)},${f1(y - h * 1.2)} ${f1(l + w * 0.58)},${f1(y - h * 0.78)} C${f1(l + w * 0.68)},${f1(y - h * 1.05)} ${f1(r - w * 0.06)},${f1(y - h * 0.86)} ${f1(r - w * 0.1)},${f1(y - h * 0.5)} C${f1(r + 4)},${f1(y - h * 0.5)} ${f1(r + 6)},${f1(y)} ${f1(r - 6)},${f1(y)} Z" fill="${fill}" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M${f1(l + w * 0.22)},${f1(y - h * 0.55)} q${f1(w * 0.1)},${f1(-h * 0.35)} ${f1(w * 0.22)},${f1(-h * 0.22)}" fill="none" stroke="${fill === COL.rainCloud ? "#dde5ec" : PAPER}" stroke-width="3" stroke-linecap="round"/>`;
  }
  // one raindrop streak
  function rain(x, y) { return drop(x, y, 0.62, COL.water, 1.6); }
  // the rainbow, a tall arch over the whole plot (each band its own path, so the show can draw them in turn)
  const RAINBOW = ["#f08a6e", "#ffb45e", "#ffd45e", "#9ed27a", "#8fc6f0", "#5f9fd6"];
  // sky > 0: a wide arch in the sky band over the plot, its feet hidden behind the plot's top edge; else a tall arch
  // standing on the plot's foot (the win card's picture, and short phones with no sky band)
  function rainbowBands(p, sky) {
    const W = p.C * CELL, H = p.R * CELL, bw = 5;
    // in the sky the arch stands clear of Hazel, who peeks over the plot's top-right corner
    const cx = sky ? (W - 92) / 2 + 4 : W / 2;
    const base = sky ? PAD : H + PAD, rx0 = sky ? (W - 92) / 2 - 4 : W / 2 - 4, ry0 = sky ? sky + PAD - 2 : H + PAD + 8;
    return RAINBOW.map((c, i) => {
      const rx = rx0 - i * bw, ry = ry0 - i * bw;
      const d = `M${f1(cx - rx)},${f1(base)} A${f1(rx)},${f1(ry)} 0 0 1 ${f1(cx + rx)},${f1(base)}`;
      return { d, c, w: bw };
    });
  }
  function rainbow(p) {
    const b = rainbowBands(p);
    return b.map((x) => `<path class="rb" d="${x.d}" fill="none" stroke="${x.c}" stroke-width="${f1(x.w + 0.6)}" stroke-linecap="butt"/>`).join("");
  }
  // a snail out for a stroll after the rain (the house's friendly critter; a shell spiral, two eye stalks)
  function snail(x, y, s = 1) {
    const S = (v) => f1(v * s);
    return `<g transform="translate(${f1(x)} ${f1(y)})">` +
      `<path d="M${S(-16)},0 C${S(-16)},${S(-5)} ${S(-4)},${S(-6)} ${S(6)},${S(-6)} L${S(13)},${S(-14)} M${S(9)},${S(-6)} L${S(17)},${S(-12)}" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M${S(-18)},0 C${S(-18)},${S(-6)} ${S(4)},${S(-7)} ${S(12)},${S(-6)} C${S(18)},${S(-5)} ${S(20)},0 ${S(16)},0 Z" fill="#e8c9a0" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<circle cx="${S(13)}" cy="${S(-14)}" r="${S(2.2)}" fill="${O}"/><circle cx="${S(17)}" cy="${S(-12)}" r="${S(2.2)}" fill="${O}"/>` +
      `<circle cx="${S(-4)}" cy="${S(-11)}" r="${S(10)}" fill="#f2a66e" stroke="${O}" stroke-width="2.2"/>` +
      `<path d="M${S(-4)},${S(-11)} m${S(-1.5)},0 a${S(1.5)},${S(1.5)} 0 1 1 ${S(3)},0 a${S(3.5)},${S(3.5)} 0 1 1 ${S(-6.5)},0 a${S(5.5)},${S(5.5)} 0 1 1 ${S(11)},${S(1)}" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>` +
      `</g>`;
  }

  // ---------- the page wall: a soft sky over rolling hills, a few far flowers ----------
  function wall(w, h) {
    const r = rnd(1234);
    let s = `<rect width="${w}" height="${h}" fill="${COL.sky}"/>`;
    const hill = (y0, amp, col, ph) => {
      let d = `M0,${f1(h)} L0,${f1(y0)}`;
      const n = Math.max(3, Math.round(w / 260));
      for (let i = 0; i < n; i++) {
        const x0 = (i / n) * w, x1 = ((i + 1) / n) * w, up = ((i + ph) % 2 ? -1 : 1) * amp;
        d += ` C${f1(x0 + (x1 - x0) * 0.35)},${f1(y0 + up)} ${f1(x0 + (x1 - x0) * 0.65)},${f1(y0 + up)} ${f1(x1)},${f1(y0)}`;
      }
      return `<path d="${d} L${f1(w)},${f1(h)} Z" fill="${col}"/>`;
    };
    s += hill(h * 0.27, -h * 0.05, COL.hill1, 0) + hill(h * 0.45, h * 0.04, COL.hill2, 1) + hill(h * 0.7, -h * 0.04, COL.hill3, 0);
    // far flowers dotted on the lower hills (a loose scatter, never a grid)
    const n = Math.ceil((w * h) / 9000);
    const cols = ["#ffd45e", "#ff9fb2", PAPER, "#f6a07a"];
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = h * (0.32 + r() * 0.68), c = cols[(r() * cols.length) | 0];
      s += r() < 0.7 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(2 + r() * 1.6)}" fill="${c}"/>` : tuft(x, y + 4, 0.7).replace(COL.tuft, "#97c46c");
    }
    return s;
  }
  // the header ornament: a little raindrop that bobs on the plate's corner
  function ornament() { return `<svg viewBox="-12 -14 24 26" aria-hidden="true"><g class="orn-bob">${drop(0, 0, 1.5, COL.water, 1.6)}<path d="M-3.6,-1 q-1,4 2,6" fill="none" stroke="${COL.waterLt}" stroke-width="1.8" stroke-linecap="round"/></g></svg>`; }
  // the win card's picture: a bed in full bloom under a little rainbow
  function thumb(key) {
    const b = rainbowBands({ C: 2, R: 1 });
    return `<svg viewBox="-28 -60 172 128" aria-hidden="true">` + b.map((x) => `<path d="${x.d}" fill="none" stroke="${x.c}" stroke-width="${f1(x.w + 0.6)}"/>`).join("") +
      `<path d="${b[0].d}" fill="none" stroke="${O}" stroke-width="1.6" transform="translate(0 0)"/>` +
      `<path d="M-14,70 C10,40 106,40 130,70 Z" fill="${COL.hill2}" stroke="${O}" stroke-width="2.4"/>` +
      `<g transform="translate(58 24) scale(1.35)">${bed(0, 0, 1, 1, key, true)}</g>` + `</svg>`;
  }


  // ---------- a whole garden, as layer strings (the board draws them into its own groups; pictures join them) ----------
  // counts: Map bed -> drops shown (default: from the cans); big: Set of beds in full bloom; noCans: hide the cans
  function layers(p, cans, o = {}) {
    const G = window.Garden, beds = new Map(p.beds.map(([i, n]) => [i, n]));
    const shown = o.waterCans || cans;
    const counts = o.counts || G.drops(p, shown);
    const segs = new Map(), wet = new Set();
    shown.forEach((c) => {
      const cells = G.path(p, c), pts = streamPts(p, cells);
      cells.forEach((k) => wet.add(k));
      for (let k = 0; k + 1 < pts.length; k++) {
        const key = pts[k].join(",") + ">" + pts[k + 1].join(",");
        const sg = segs.get(key) || { a: pts[k], b: pts[k + 1], n: 0 };
        sg.n++; segs.set(key, sg);
      }
    });
    const canSet = new Set(cans);
    let arrows = "", bedsS = "", marks = "", cansS = "";
    for (let i = 0; i < p.R * p.C; i++) {
      if (beds.has(i) || canSet.has(i)) continue;
      const [x, y] = cell((i / p.C) | 0, i % p.C);
      arrows += arrow(x, y, p.g[i], wet.has(i));
    }
    p.beds.forEach(([i, n]) => {
      const [x, y] = cell((i / p.C) | 0, i % p.C), have = counts.get(i) || 0;
      bedsS += `<g class="bed" data-i="${i}">${bed(x, y, n, have, i, o.big && o.big.has(i))}</g>`;
      marks += `<g class="marks" data-i="${i}">${bedMarks(x, y, n, have)}</g>`;
    });
    if (!o.noCans) cans.forEach((i) => { const [x, y] = cell((i / p.C) | 0, i % p.C); cansS += `<g class="can" data-i="${i}">${can(x, y, p.g[i])}</g>`; });
    return { water: streams([...segs.values()]), arrows, beds: bedsS, marks, cans: cansS, counts };
  }
  function picture(p, cans, o = {}) {
    const L = layers(p, cans, o);
    return plot(p, o.seed) + brook(p) + L.water + L.arrows + L.beds + L.cans + L.marks;
  }

  return { layers, picture, O, PAPER, COL, CELL, PAD, BROOK, cell, drop, flower, daisy, bed, bedMarks, can, canIcon, arrow, plot, tuft, brook, streamPts, streams, cloud, rain, rainbowBands, rainbow, snail, wall, ornament, thumb, bloomOf, check, rnd, RAINBOW };
})();
