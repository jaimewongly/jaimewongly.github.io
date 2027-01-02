/* Seating Plan art: the dining room ("Linen supper": a sage room, cream linen on the table, lit candles), the chairs,
 * plates, place cards on little brass stands, the dishes and the pie. Every function returns an SVG string in board
 * units (390 x 440). Flat colour, house brown outlines, no gradients or blur. */
(function () {
  "use strict";
  const OL = "#7a4e32";
  const C = {
    wall: "#8fb99d", wallDeep: "#7aa98a", sprig: "#b5d5bd", bud: "#f4ead3", rose: "#e8aa98",
    rail: "#f0e4c9", skirt: "#a8703f", floor: "#d8a466", floorDeep: "#c9945a",
    rug: "#9fb4c9", rugDeep: "#8aa1b8", rugBand: "#f1e4c8", rugDot: "#d98f7f",
    wood: "#a8703f", woodDeep: "#8a5a32", woodLight: "#c08650", cushion: "#d9968c", cushionDeep: "#c47e75", piping: "#f4e4cc",
    cloth: "#f6eddb", clothEdge: "#eadcbf", hem: "#d9c6a2", stitch: "#c9ad7e",
    plate: "#fcf6ea", plateRim: "#9cbf98", gold: "#d9a441", brass: "#e4b452", brassDeep: "#c99437", silver: "#dcd4c6",
    card: "#fcf4e5", ink: "#6b4429", leaf: "#7fa77a", leafDeep: "#5f8c5f", blossom: "#f6e7d0", blush: "#efb4a6",
    curtain: "#d8958b", curtainDeep: "#c07b72", sky: "#f7d7ae", sun: "#fff1cf", hillFar: "#bcd29c", hillNear: "#95c08a",
    frame: "#e1b45a", frameDeep: "#c08f3c", canvas: "#3f6f6a",
  };
  const r1 = (v) => Math.round(v * 10) / 10;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- the wall ---------- */
  const WALL_H = 66;
  function sprig(x, y, s, flip) {
    const k = flip ? -1 : 1;
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s * k} ${s})">` +
      `<path d="M0 7C0 3 1 -1 3 -5" fill="none" stroke="${C.sprig}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M1 2C-3 1 -5 -2 -5 -4C-2 -4 0 -2 1 2Z" fill="${C.sprig}"/><path d="M2 -1C5 -2 7 -5 7 -7C4 -7 2 -5 2 -1Z" fill="${C.sprig}"/>` +
      `<circle cx="3.2" cy="-6.4" r="2" fill="${C.bud}"/></g>`;
  }
  // wallpaper: a quiet sprig on sage, set in a half-drop so it never lines up into stripes
  function wallpaper(w) {
    let s = `<rect x="0" y="0" width="${w}" height="${WALL_H}" fill="${C.wall}"/>`;
    const r = rng(31);
    for (let row = 0; row < 3; row++) for (let col = -1; col < w / 38 + 1; col++) {
      const x = col * 38 + (row % 2 ? 19 : 0) + (r() - 0.5) * 4, y = 10 + row * 21 + (r() - 0.5) * 3;
      s += sprig(x, y, 0.9, (row + col) % 2 === 0);
      if ((row * 7 + col * 3) % 5 === 0) s += `<circle cx="${r1(x + 12)}" cy="${r1(y + 8)}" r="1.6" fill="${C.rose}"/>`;
    }
    return s;
  }
  function door(x) {
    // the kitchen door: a cream swing door with two panels, a round porthole and a brass push plate
    const w = 46, y = 5, h = WALL_H + 6 - y;
    return `<g class="door">` +
      `<rect x="${x - w / 2 - 5}" y="${y - 5}" width="${w + 10}" height="${h + 5}" rx="3" fill="${C.rail}" stroke="${OL}" stroke-width="2.4"/>` +
      `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="2" fill="#f7efdc" stroke="${OL}" stroke-width="2.2"/>` +
      `<circle cx="${x}" cy="${y + 17}" r="10" fill="${C.sky}" stroke="${OL}" stroke-width="2.2"/><circle cx="${x}" cy="${y + 17}" r="10" fill="none" stroke="${C.brass}" stroke-width="1.6" transform="translate(0 0)"/>` +
      `<path d="M${x - 5} ${y + 13} q3 -3 7 -2" fill="none" stroke="#fffaf0" stroke-width="1.8" stroke-linecap="round"/>` +
      `<rect x="${x - 15}" y="${y + 34}" width="30" height="${h - 40}" rx="2" fill="none" stroke="${C.hem}" stroke-width="1.8"/>` +
      `<rect x="${x + 11}" y="${y + 30}" width="5" height="14" rx="1.5" fill="${C.brass}" stroke="${OL}" stroke-width="1.4"/></g>`;
  }
  function windowArt(x) {
    // a sash window at golden hour: hills, a low sun, dusty-rose curtains tied back with brass, a sill with a little pot
    const w = 92, h = 46, y = 9, L = x - w / 2;
    let s = `<g class="window">`;
    s += `<rect x="${L - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="3" fill="${C.rail}" stroke="${OL}" stroke-width="2.4"/>`;
    s += `<rect x="${L}" y="${y}" width="${w}" height="${h}" fill="${C.sky}" stroke="${OL}" stroke-width="2.2"/>`;
    s += `<circle cx="${L + w * 0.68}" cy="${y + h * 0.62}" r="9" fill="${C.sun}"/>`;
    s += `<path d="M${L} ${y + h * 0.7} Q${L + w * 0.22} ${y + h * 0.45} ${L + w * 0.45} ${y + h * 0.66} T${L + w} ${y + h * 0.58} V${y + h} H${L} Z" fill="${C.hillFar}"/>`;
    s += `<path d="M${L} ${y + h * 0.86} Q${L + w * 0.35} ${y + h * 0.66} ${L + w * 0.7} ${y + h * 0.84} T${L + w} ${y + h * 0.8} V${y + h} H${L} Z" fill="${C.hillNear}" stroke="${OL}" stroke-width="1.6"/>`;
    s += `<path d="M${L + w * 0.18} ${y + h * 0.78} v-7" stroke="${OL}" stroke-width="1.6"/><circle cx="${L + w * 0.18}" cy="${y + h * 0.62}" r="5" fill="#7fae74" stroke="${OL}" stroke-width="1.5"/>`;
    s += `<path d="M${x} ${y} V${y + h} M${L} ${y + h / 2} H${L + w}" stroke="${C.rail}" stroke-width="4"/><path d="M${x} ${y} V${y + h} M${L} ${y + h / 2} H${L + w}" stroke="${OL}" stroke-width="1.4" opacity="0.55"/>`;
    s += `<rect x="${L}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${OL}" stroke-width="2.2"/>`;
    // sill and a little pot of herbs
    s += `<rect x="${L - 10}" y="${y + h + 4}" width="${w + 20}" height="6" rx="2" fill="${C.rail}" stroke="${OL}" stroke-width="2"/>`;
    s += `<path d="M${L + w - 22} ${y + h + 4} l2 -9 h10 l2 9 Z" fill="#d98a6a" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M${L + w - 16} ${y + h - 5} c-4 -4 -6 -8 -4 -12 M${L + w - 16} ${y + h - 5} c3 -4 6 -6 7 -11 M${L + w - 16} ${y + h - 5} v-11" fill="none" stroke="${C.leafDeep}" stroke-width="1.8" stroke-linecap="round"/>` +
      `<circle cx="${L + w - 20}" cy="${y + h - 17}" r="2.6" fill="${C.leaf}"/><circle cx="${L + w - 9}" cy="${y + h - 16}" r="2.6" fill="${C.leaf}"/><circle cx="${L + w - 16}" cy="${y + h - 17}" r="2.6" fill="${C.leaf}"/>`;
    // the curtains, gathered at a brass tie-back
    const cur = (side) => {
      const k = side, ox = side < 0 ? L - 4 : L + w + 4, out = ox + k * 18;
      return `<path d="M${ox} ${y - 9} H${out} V${y + h + 14} C${out - k * 2} ${y + h + 4} ${out - k * 4} ${y + h * 0.62} ${ox + k * 6} ${y + h * 0.5} C${ox + k * 1} ${y + h * 0.36} ${ox} ${y + 8} ${ox} ${y - 9} Z" fill="${C.curtain}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<path d="M${ox + k * 9} ${y - 7} C${ox + k * 10} ${y + 8} ${ox + k * 10} ${y + 16} ${ox + k * 9} ${y + h * 0.44} M${out - k * 5} ${y + h * 0.62} C${out - k * 6} ${y + h * 0.8} ${out - k * 5} ${y + h} ${out - k * 4} ${y + h + 12}" fill="none" stroke="${C.curtainDeep}" stroke-width="1.6" stroke-linecap="round"/>` +
        `<rect x="${Math.min(ox + k * 4, out - k * 2) - (k < 0 ? 0 : 0)}" y="${y + h * 0.5 - 3}" width="${Math.abs(out - k * 2 - ox - k * 4)}" height="5" rx="2.5" fill="${C.brass}" stroke="${OL}" stroke-width="1.4"/>`;
    };
    s += cur(-1) + cur(1);
    s += `<rect x="${L - 30}" y="${y - 12}" width="${w + 60}" height="5" rx="2.5" fill="${C.brass}" stroke="${OL}" stroke-width="1.6"/>` +
      `<circle cx="${L - 31}" cy="${y - 9.5}" r="4" fill="${C.brass}" stroke="${OL}" stroke-width="1.6"/><circle cx="${L + w + 31}" cy="${y - 9.5}" r="4" fill="${C.brass}" stroke="${OL}" stroke-width="1.6"/>`;
    return s + `</g>`;
  }
  function painting(x, w) {
    // a gilt-framed still life: a blue jug, two lemons and a pear on a ledge, on a deep teal ground
    const h = 42, y = 10, L = x - w / 2;
    return `<g class="painting">` +
      `<rect x="${L}" y="${y}" width="${w}" height="${h}" rx="2" fill="${C.frame}" stroke="${OL}" stroke-width="2.2"/>` +
      `<rect x="${L + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" fill="${C.canvas}" stroke="${C.frameDeep}" stroke-width="1.4"/>` +
      `<rect x="${L + 5}" y="${y + h - 13}" width="${w - 10}" height="8" fill="#8d6a4c"/>` +
      `<path d="M${x - 9} ${y + h - 13} c-4 -4 -4 -10 -1 -14 h7 c3 4 3 10 -1 14 Z" fill="#7aa3cf" stroke="${OL}" stroke-width="1.3"/><path d="M${x - 3} ${y + h - 24} c4 0 5 4 2 6" fill="none" stroke="${OL}" stroke-width="1.3"/>` +
      `<ellipse cx="${x + 5}" cy="${y + h - 16}" rx="4.4" ry="3.3" fill="#f2d25e" stroke="${OL}" stroke-width="1.2"/><ellipse cx="${x + 12}" cy="${y + h - 15.5}" rx="3.8" ry="3" fill="#f2d25e" stroke="${OL}" stroke-width="1.2"/>` +
      `<path d="M${x - 15} ${y + h - 13} c-3 0 -4 -4 -2 -6 c1 -2 0 -4 2 -4 c2 0 1 2 2 4 c2 2 1 6 -2 6 Z" fill="#a9c76a" stroke="${OL}" stroke-width="1.2"/></g>`;
  }
  function sconce(x) {
    return `<g class="sconce"><path d="M${x} 22 v14" stroke="${OL}" stroke-width="2"/><ellipse cx="${x}" cy="37" rx="8" ry="3" fill="${C.brass}" stroke="${OL}" stroke-width="1.6"/>` +
      `<rect x="${x - 3}" y="24" width="6" height="12" rx="1.5" fill="#fbf3e2" stroke="${OL}" stroke-width="1.5"/>` +
      `<path d="M${x} 13 c3 4 3 8 0 9 c-3 -1 -3 -5 0 -9 Z" fill="#f6a944" stroke="${OL}" stroke-width="1.3"/><path d="M${x} 17 c1 2 1 3 0 4 c-1 -1 -1 -2 0 -4 Z" fill="#ffe08c"/>` +
      `<rect x="${x - 5}" y="40" width="10" height="5" rx="2" fill="${C.brass}" stroke="${OL}" stroke-width="1.4"/></g>`;
  }
  function wall(P) {
    const doorX = 44, winX = Math.max(236, Math.min(300, P.windowX || 262));
    let s = wallpaper(P.W);
    // the dado rail and the skirting board under the wallpaper
    s += `<rect x="0" y="${WALL_H - 4}" width="${P.W}" height="5" fill="${C.rail}" stroke="${OL}" stroke-width="1.8"/>`;
    s += `<rect x="0" y="${WALL_H + 1}" width="${P.W}" height="9" fill="${C.skirt}" stroke="${OL}" stroke-width="2"/>`;
    s += door(doorX) + windowArt(winX);
    const gapL = doorX + 30, gapR = winX - 58, pw = Math.min(64, gapR - gapL - 16);
    if (pw > 36) s += painting((gapL + gapR) / 2, pw);
    if (P.W - (winX + 58) > 26) s += sconce((winX + 58 + P.W) / 2 + 2);
    return s;
  }

  /* ---------- floor and rug ---------- */
  function floor(P) {
    const y = WALL_H + 10;
    let s = `<rect x="0" y="${y}" width="${P.W}" height="${P.H - y}" fill="${C.floor}"/>`;
    // a few board ends, scattered (never lines of stripes)
    const r = rng(7);
    for (let i = 0; i < 16; i++) { const x = r() * P.W, yy = y + 8 + r() * (P.H - y - 16); s += `<path d="M${r1(x)} ${r1(yy)} h${r1(10 + r() * 14)}" stroke="${C.floorDeep}" stroke-width="1.6" stroke-linecap="round"/>`; }
    // the rug: dusty blue with a cream band, little rose knots in the band and a medallion of dots in the corners
    const x0 = 12, y0 = y + 10, w = P.W - 24, h = 346 - y0 + 10;
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="14" fill="${C.rug}" stroke="${OL}" stroke-width="2.2"/>`;
    s += `<rect x="${x0 + 8}" y="${y0 + 8}" width="${w - 16}" height="${h - 16}" rx="9" fill="none" stroke="${C.rugBand}" stroke-width="7"/>`;
    s += `<rect x="${x0 + 18}" y="${y0 + 18}" width="${w - 36}" height="${h - 36}" rx="5" fill="none" stroke="${C.rugDeep}" stroke-width="1.6"/>`;
    for (let i = 0; i <= 12; i++) {
      const tx = x0 + 8 + ((w - 16) * i) / 12;
      s += `<circle cx="${r1(tx)}" cy="${y0 + 8}" r="1.9" fill="${C.rugDot}"/><circle cx="${r1(tx)}" cy="${y0 + h - 8}" r="1.9" fill="${C.rugDot}"/>`;
    }
    [[x0 + 30, y0 + 30], [x0 + w - 30, y0 + 30], [x0 + 30, y0 + h - 30], [x0 + w - 30, y0 + h - 30]].forEach(([cx, cy]) => {
      s += `<path d="M${cx} ${cy - 7} L${cx + 7} ${cy} L${cx} ${cy + 7} L${cx - 7} ${cy} Z" fill="none" stroke="${C.rugBand}" stroke-width="1.8"/><circle cx="${cx}" cy="${cy}" r="2" fill="${C.rugDot}"/>`;
    });
    // fringe at the two short ends
    for (let i = 0; i < 18; i++) { const fy = y0 + 10 + ((h - 20) * i) / 17; s += `<path d="M${x0} ${r1(fy)} h-5 M${x0 + w} ${r1(fy)} h5" stroke="${C.rugBand}" stroke-width="1.6" stroke-linecap="round"/>`; }
    return s;
  }

  /* ---------- chairs ---------- */
  // a chair seen from above, its back away from the table: (x, y) where the seat meets the table edge
  function chair(x, y, ox, oy) {
    const a = Math.atan2(oy, ox) * 180 / Math.PI + 90;   // 0: the chair sits above the table (back at the top)
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(a)})">` +
      `<rect x="-17" y="-26" width="34" height="27" rx="7" fill="${C.wood}" stroke="${OL}" stroke-width="2.2"/>` +
      `<rect x="-12.5" y="-21" width="25" height="18" rx="6" fill="${C.cushion}" stroke="${OL}" stroke-width="1.6"/>` +
      `<rect x="-9.5" y="-18" width="19" height="12" rx="4" fill="none" stroke="${C.piping}" stroke-width="1.3" stroke-dasharray="2.2 2.2"/>` +
      `<path d="M-19 -26 Q0 -36 19 -26" fill="none" stroke="${OL}" stroke-width="7.5" stroke-linecap="round"/>` +
      `<path d="M-19 -26 Q0 -36 19 -26" fill="none" stroke="${C.woodDeep}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M-8 -30.5 v3 M0 -32 v3.5 M8 -30.5 v3" stroke="${C.woodLight}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  }

  /* ---------- the tables ---------- */
  function scallopRect(x, y, w, h, rr, step) {
    // a cloth edge with soft scallops (the hem of the linen cloth)
    let d = `M${x + rr} ${y}`;
    const edge = (x1, y1, x2, y2, nx, ny) => {
      const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(len / step));
      for (let i = 1; i <= n; i++) { const px = x1 + ((x2 - x1) * i) / n, py = y1 + ((y2 - y1) * i) / n, mx = x1 + ((x2 - x1) * (i - 0.5)) / n + nx * 3, my = y1 + ((y2 - y1) * (i - 0.5)) / n + ny * 3; d += ` Q${r1(mx)} ${r1(my)} ${r1(px)} ${r1(py)}`; }
    };
    edge(x + rr, y, x + w - rr, y, 0, -1); d += ` Q${x + w} ${y} ${x + w} ${y + rr}`;
    edge(x + w, y + rr, x + w, y + h - rr, 1, 0); d += ` Q${x + w} ${y + h} ${x + w - rr} ${y + h}`;
    edge(x + w - rr, y + h, x + rr, y + h, 0, 1); d += ` Q${x} ${y + h} ${x} ${y + h - rr}`;
    edge(x, y + h - rr, x, y + rr, -1, 0); d += ` Q${x} ${y} ${x + rr} ${y} Z`;
    return d;
  }
  function scallopCircle(cx, cy, R, n) {
    let d = "";
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      if (i === 0) { d = `M${r1(x)} ${r1(y)}`; continue; }
      const am = ((i - 0.5) / n) * Math.PI * 2, mx = cx + (R + 3.4) * Math.cos(am), my = cy + (R + 3.4) * Math.sin(am);
      d += ` Q${r1(mx)} ${r1(my)} ${r1(x)} ${r1(y)}`;
    }
    return d + " Z";
  }
  function Lpath(t, g) {
    const { x, y, w, h, A } = t;
    return `M${x + g} ${y + g} H${x + w - g} V${y + A - g} H${x + A - g} V${y + h - g} H${x + g} Z`;
  }
  function tableTop(t) {
    let s = "";
    const shadow = (d) => `<path d="${d}" fill="#7a4e32" opacity="0.16" transform="translate(0 5)"/>`;
    if (t.kind === "round") {
      const d = scallopCircle(t.x, t.y, t.r + 4, Math.round(t.r / 5.2));
      s += shadow(d) + `<path d="${d}" fill="${C.clothEdge}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += `<circle cx="${t.x}" cy="${t.y}" r="${t.r - 3}" fill="${C.cloth}"/>`;
      s += `<circle cx="${t.x}" cy="${t.y}" r="${t.r - 8}" fill="none" stroke="${C.stitch}" stroke-width="1.3" stroke-dasharray="1 4" stroke-linecap="round"/>`;
    } else if (t.kind === "L") {
      const outer = Lpath(t, -4);
      s += shadow(outer) + `<path d="${outer}" fill="${C.clothEdge}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += `<path d="${Lpath(t, 2)}" fill="${C.cloth}" stroke-linejoin="round"/>`;
      s += `<path d="${Lpath(t, 7)}" fill="none" stroke="${C.stitch}" stroke-width="1.3" stroke-dasharray="1 4" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else {
      const d = scallopRect(t.x - 4, t.y - 4, t.w + 8, t.h + 8, 10, 13);
      s += shadow(d) + `<path d="${d}" fill="${C.clothEdge}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += `<rect x="${t.x + 2}" y="${t.y + 2}" width="${t.w - 4}" height="${t.h - 4}" rx="6" fill="${C.cloth}"/>`;
      s += `<rect x="${t.x + 7}" y="${t.y + 7}" width="${t.w - 14}" height="${t.h - 14}" rx="4" fill="none" stroke="${C.stitch}" stroke-width="1.3" stroke-dasharray="1 4" stroke-linecap="round"/>`;
    }
    return s;
  }
  // where the chair goes for a seat: just past the table edge
  const EDGE = 25;   // plate centre from the table edge (a seat may carry its own: the two small tables use less)
  const chairAt = (st) => { const e = (st.inset || EDGE) + 1; return [st.x + st.ox * e, st.y + st.oy * e]; };

  /* ---------- the place settings ---------- */
  function plate(x, y, r = 17) {
    return `<circle cx="${r1(x)}" cy="${r1(y + 1.5)}" r="${r}" fill="#7a4e32" opacity="0.12"/>` +
      `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${C.plate}" stroke="${OL}" stroke-width="2"/>` +
      `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r - 4.5}" fill="none" stroke="${C.plateRim}" stroke-width="1.6"/>` +
      `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r - 6.8}" fill="none" stroke="${C.gold}" stroke-width="0.9" opacity="0.8"/>`;
  }
  function cutlery(st) {
    // read from the diner's chair: a fork on their left, a knife on their right, both pointing in toward the
    // middle of the table (handles by the diner), and a glass beyond the knife
    const fx = -st.oy, fy = st.ox;   // across the seat: +f is the diner's left (the diner faces -o)
    const at = (d, k) => [st.x + fx * d - st.ox * k, st.y + fy * d - st.oy * k];
    const ang = Math.atan2(st.oy, st.ox) * 180 / Math.PI + 270;   // local -y points in, away from the chair
    const [lx, ly] = at(24, 0), [kx, ky] = at(-24, 0), [gx, gy] = at(-23, 22);
    const fork = `<g transform="translate(${r1(lx)} ${r1(ly)}) rotate(${r1(ang)})"><path d="M0 -12 V11" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/><path d="M0 -12 V11" stroke="${C.silver}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M-2.6 -6 V-12 M0 -6 V-13 M2.6 -6 V-12" stroke="${OL}" stroke-width="1.3" stroke-linecap="round"/></g>`;
    const knife = `<g transform="translate(${r1(kx)} ${r1(ky)}) rotate(${r1(ang)})"><path d="M0 -13 C2.8 -11 2.8 -4 1.6 0 V11 H-1.2 V-13 Z" fill="${C.silver}" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/></g>`;
    const glass = `<circle cx="${r1(gx)}" cy="${r1(gy)}" r="5.4" fill="#d7ebee" stroke="${OL}" stroke-width="1.6"/><circle cx="${r1(gx - 1.5)}" cy="${r1(gy - 1.5)}" r="1.6" fill="#fbf7ee"/>`;
    return fork + knife + glass;
  }
  function candle(x, y, bright) {
    return `<g class="candle${bright ? " lit" : ""}" transform="translate(${r1(x)} ${r1(y)})">` +
      `<ellipse cx="0" cy="1" rx="10.5" ry="4.2" fill="${C.brass}" stroke="${OL}" stroke-width="1.8"/><ellipse cx="0" cy="-0.5" rx="5.2" ry="2" fill="${C.brassDeep}"/>` +
      `<path d="M-4.2 -0.5 V-19 Q0 -21 4.2 -19 V-0.5 Z" fill="#fbf3e2" stroke="${OL}" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M1.6 -18.5 v6" stroke="#efe1c6" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M0 -20 v-2.6" stroke="${OL}" stroke-width="1.3"/>` +
      flame(1, "flame-n") + flame(1.45, "flame-b") + `</g>`;
  }
  // a flat flame standing on the wick at (0, -21.6), k times its everyday size (drawn bigger, never moved or blurred)
  function flame(k, cls) {
    const W = -21.6, p = (x, y) => `${r1(x * k)} ${r1(W + (y - W) * k)}`;
    return `<g class="${cls}"><g class="flame"><path d="M${p(0, -35)} C${p(4.6, -29)} ${p(5.2, -24)} ${p(0, -21.6)} C${p(-5.2, -24)} ${p(-4.6, -29)} ${p(0, -35)} Z" fill="#f6a23e" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M${p(0, -30)} C${p(2.2, -27)} ${p(2.4, -24.4)} ${p(0, -23.2)} C${p(-2.4, -24.4)} ${p(-2.2, -27)} ${p(0, -30)} Z" fill="#ffdb74"/><ellipse cx="0" cy="${p(0, -24.6).split(" ")[1]}" rx="${r1(k)}" ry="${r1(1.5 * k)}" fill="#fff6d6"/></g></g>`;
  }
  // the win's candle light: no pool or glow (house rule); the candles' bigger flames are the light
  function candleLight() { return ""; }
  function greenery(x, y, r, seed) {
    // a ring of leaves and little blossoms round the pie stand
    const g = rng(seed);
    let s = "";
    const n = Math.round(r * 0.75);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + g() * 0.3, d = r + 3 + g() * 3, lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d;
      s += `<ellipse cx="${r1(lx)}" cy="${r1(ly)}" rx="6.2" ry="3.2" transform="rotate(${r1((a * 180) / Math.PI + 60 + g() * 40)} ${r1(lx)} ${r1(ly)})" fill="${i % 3 ? C.leaf : C.leafDeep}" stroke="${OL}" stroke-width="1.2"/>`;
    }
    for (let i = 0; i < Math.round(n / 3); i++) {
      const a = (i / Math.round(n / 3)) * Math.PI * 2 + 0.4, d = r + 6, bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d;
      s += `<circle cx="${r1(bx)}" cy="${r1(by)}" r="3.4" fill="${i % 2 ? C.blossom : C.blush}" stroke="${OL}" stroke-width="1.1"/><circle cx="${r1(bx)}" cy="${r1(by)}" r="1.1" fill="#f0c45a"/>`;
    }
    return s;
  }
  function stand(x, y, r) {
    return `<circle cx="${x}" cy="${y + 2}" r="${r}" fill="#7a4e32" opacity="0.14"/><circle cx="${x}" cy="${y}" r="${r}" fill="${C.brass}" stroke="${OL}" stroke-width="2"/>` +
      `<circle cx="${x}" cy="${y}" r="${r - 4}" fill="${C.plate}" stroke="${OL}" stroke-width="1.4"/>`;
  }
  function pie(x, y, r) {
    // a golden pie with a crimped edge, leaf cut-outs and steam vents
    let crimp = "";
    const n = Math.round(r * 1.25);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, cx = x + Math.cos(a) * (r - 1.6), cy = y + Math.sin(a) * (r - 1.6); crimp += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="2.3" fill="#e3a14c" stroke="${OL}" stroke-width="0.9"/>`; }
    return `<g class="pie"><circle cx="${x}" cy="${y}" r="${r}" fill="#eab35f" stroke="${OL}" stroke-width="1.8"/>${crimp}` +
      `<circle cx="${x}" cy="${y}" r="${r - 4.5}" fill="#f0c071"/>` +
      `<path d="M${x - 5} ${y - 2} q5 -5 10 0 q-5 5 -10 0 Z M${x - 2} ${y + 5} q2 -4 6 -3 q-1 4 -6 3 Z" fill="#d8933f" stroke="${OL}" stroke-width="0.9"/>` +
      `<path d="M${x - 7} ${y + 1} l2.5 -1.5 M${x + 6} ${y + 3} l-2 -2 M${x} ${y - 8} v3" stroke="#a35f28" stroke-width="1.6" stroke-linecap="round"/></g>`;
  }
  function steam(x, y) {
    // three short wisps rising from the pie's vents, outlined like everything else, kept over the pie
    return `<g class="steam">` + [-6, 0, 6].map((dx, i) => { const d = `M${x + dx} ${y + 8} c-3.5 -4 3.5 -6 0 -10 c-3.5 -4 3.5 -5 0 -8`;
      return `<g class="puff" style="animation-delay:${i * 0.5}s"><path d="${d}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fffaf0" stroke-width="2" stroke-linecap="round"/></g>`; }).join("") + `</g>`;
  }
  // dinner on a plate: five dishes, chosen by seat
  function dish(x, y, kind) {
    const o = `stroke="${OL}" stroke-width="1.2"`;
    switch (kind % 5) {
      case 0: return `<g class="dish">` +   // a green salad with tomatoes
        `<ellipse cx="${x - 4}" cy="${y - 2}" rx="6.5" ry="5" fill="#8cc16b" ${o}/><ellipse cx="${x + 4}" cy="${y - 3}" rx="5.5" ry="4.6" fill="#6fae58" ${o}/><ellipse cx="${x + 1}" cy="${y + 4}" rx="6" ry="4.4" fill="#9bcb77" ${o}/>` +
        `<circle cx="${x - 3}" cy="${y + 4}" r="2.8" fill="#e8624f" ${o}/><circle cx="${x + 5}" cy="${y + 2}" r="2.5" fill="#e8624f" ${o}/><circle cx="${x + 1}" cy="${y - 5}" r="1.6" fill="#f5d24a"/></g>`;
      case 1: return `<g class="dish">` +   // a nest of pasta with basil
        `<circle cx="${x}" cy="${y}" r="9.5" fill="#f2cd78" ${o}/>` +
        `<path d="M${x} ${y} m-1.5 0 a1.5 1.5 0 1 1 3 0 a3.5 3.5 0 1 1 -6.5 0 a5.5 5.5 0 1 1 10.5 0 a7.5 7.5 0 1 1 -14 0.5" fill="none" stroke="#d29a3c" stroke-width="1.5" stroke-linecap="round"/>` +
        `<circle cx="${x - 2}" cy="${y - 3}" r="2" fill="#d9553f" ${o}/><circle cx="${x + 3}" cy="${y + 2.5}" r="1.8" fill="#d9553f" ${o}/><ellipse cx="${x + 5}" cy="${y - 5}" rx="2.8" ry="1.6" fill="#5f9e4f" ${o} transform="rotate(-25 ${x + 5} ${y - 5})"/></g>`;
      case 2: return `<g class="dish">` +   // roast potatoes and green beans
        `<ellipse cx="${x - 4}" cy="${y - 3}" rx="4.4" ry="3.6" fill="#e6b45c" ${o}/><ellipse cx="${x + 3}" cy="${y - 4}" rx="4" ry="3.4" fill="#ecc06c" ${o}/><ellipse cx="${x - 1}" cy="${y + 3}" rx="4.2" ry="3.4" fill="#e2ab52" ${o}/>` +
        `<path d="M${x + 3} ${y + 1} l6 4 M${x + 2} ${y + 4} l6 3.5 M${x + 4} ${y - 1} l5 4" stroke="${OL}" stroke-width="3.2" stroke-linecap="round"/><path d="M${x + 3} ${y + 1} l6 4 M${x + 2} ${y + 4} l6 3.5 M${x + 4} ${y - 1} l5 4" stroke="#79b15a" stroke-width="1.8" stroke-linecap="round"/></g>`;
      case 3: return `<g class="dish">` +   // a slice of vegetable quiche with a sprig
        `<path d="M${x} ${y - 9} L${x - 8.5} ${y + 5} Q${x} ${y + 9.5} ${x + 8.5} ${y + 5} Z" fill="#c98a3e" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>` +
        `<path d="M${x} ${y - 6} L${x - 6.2} ${y + 3.6} Q${x} ${y + 6.4} ${x + 6.2} ${y + 3.6} Z" fill="#f6dc8a"/>` +
        `<circle cx="${x - 1.6}" cy="${y + 1}" r="1.4" fill="#6fae58"/><circle cx="${x + 2}" cy="${y - 1.5}" r="1.3" fill="#6fae58"/><circle cx="${x + 1}" cy="${y + 3}" r="1.1" fill="#e9b94a"/>` +
        `<ellipse cx="${x + 8}" cy="${y - 5}" rx="2.8" ry="1.5" fill="#5f9e4f" ${o} transform="rotate(-30 ${x + 8} ${y - 5})"/></g>`;
      default: return `<g class="dish">` +   // a bowl of tomato soup with a swirl of cream
        `<circle cx="${x}" cy="${y}" r="10" fill="${C.plate}" ${o}/><circle cx="${x}" cy="${y}" r="7.6" fill="#e5794f" ${o}/>` +
        `<path d="M${x - 3} ${y} c0 -3 5 -3 5 0 c0 2 -3 3 -4 1" fill="none" stroke="#fbeedd" stroke-width="1.5" stroke-linecap="round"/><circle cx="${x + 3.5}" cy="${y + 3}" r="1.3" fill="#6fae58"/>` +
        `<path d="M${x + 8} ${y + 8} l5 5" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/><path d="M${x + 8} ${y + 8} l5 5" stroke="#d9dde0" stroke-width="1.8" stroke-linecap="round"/></g>`;
    }
  }

  /* ---------- the place cards ---------- */
  const CARD_W = 40, CARD_H = 48;
  // each friend's own nudge for the photo inside the circle, [right, down] as a share of the photo, so the eyes, nose
  // and mouth sit in the middle whatever their ears or hair are doing (tall ears may run off the top)
  // (check them all: tools/faces.html, #g adds a crosshair)
  const FACE = {
    tumble: [0, -0.082], capy: [0, -0.065], baba: [0, -0.079], skunky: [0, 0.016], leelee: [0, -0.095],
    jingles: [0, -0.057], daisy: [0, -0.13], mabel: [0, -0.082], snowball: [0, -0.087], hazel: [0, 0.016],
    lion: [0, -0.043], pepper: [0, -0.103], lenteja: [0, -0.095], pip: [0, -0.06], luigi: [0, -0.082],
    cheese: [0, -0.079], snowpig: [0, -0.068], blueberry: [0, -0.098], camel: [0, -0.046], typhoon: [0, -0.06]
  };
  // a place card on its little brass stand, centred on (0, 0). photo: a data URL of the friend's portrait or null
  function card(id, name, photo, uid) {
    // the photo takes most of the card (the friend's face zoomed to fill it) and the name sits on one tight line
    const w = CARD_W, h = CARD_H, top = -h / 2 - 3, R = 15.5, py = top + 3.5 + R, Z = 1.32, ir = R * Z;
    const fs = Math.min(9.6, 64 / Math.max(1, name.length)), fit = name.length * fs * 0.5 > 33 ? ` textLength="33" lengthAdjust="spacingAndGlyphs"` : "";
    const fo = FACE[id] || [0, 0];
    const face = photo
      ? `<clipPath id="pc-${uid}"><circle cx="0" cy="${py}" r="${R - 1}"/></clipPath><image href="${photo}" x="${r1(-ir + fo[0] * ir * 2)}" y="${r1(py - ir + 1.6 + fo[1] * ir * 2)}" width="${r1(ir * 2)}" height="${r1(ir * 2)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#pc-${uid})"/>`
      : `<text x="0" y="${py + 6}" text-anchor="middle" class="pc-name" font-family="'Playfair Display', Georgia, serif" font-style="italic" font-weight="700" font-size="17" fill="${C.ink}">${name[0]}</text>`;
    return `<rect x="${-w / 2 + 1.5}" y="${top + 3}" width="${w}" height="${h}" rx="3" fill="#7a4e32" opacity="0.22"/>` +
      `<path d="M-11 ${top + h - 1} v4 M11 ${top + h - 1} v4" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/><path d="M-11 ${top + h - 1} v4 M11 ${top + h - 1} v4" stroke="${C.brass}" stroke-width="1.8" stroke-linecap="round"/>` +
      `<rect x="-16" y="${top + h + 2}" width="32" height="5" rx="2.5" fill="${C.brass}" stroke="${OL}" stroke-width="1.5"/>` +
      `<rect class="pc-body" x="${-w / 2}" y="${top}" width="${w}" height="${h}" rx="3" fill="${C.card}" stroke="${OL}" stroke-width="1.8"/>` +
      `<rect x="${-w / 2 + 2}" y="${top + 2}" width="${w - 4}" height="${h - 4}" rx="1.8" fill="none" stroke="${C.gold}" stroke-width="1"/>` +
      `<circle cx="0" cy="${py}" r="${R}" fill="#f3dfb8"/>` + face +
      `<circle cx="0" cy="${py}" r="${R}" fill="none" stroke="${C.gold}" stroke-width="1.6"/>` +
      `<text x="0" y="${top + h - 4.6}" text-anchor="middle" class="pc-name" font-family="'Playfair Display', Georgia, serif" font-style="italic" font-weight="700" font-size="${r1(fs)}"${fit} fill="${C.ink}">${name}</text>`;
  }

  /* ---------- the sideboard strip where the cards wait, under the room ---------- */
  // the board runs from y = VIEW.y (the top of the wall, set by room.js) to the bottom of the strip
  const TRAY = { x: 8, y: 366, w: 374, h: 78 }, STRIP_Y = 358, VIEW = { y: 0, h: 444 };
  function sideboard() {
    const { x, y, w, h } = TRAY, y0 = STRIP_Y;
    return `<rect x="0" y="${y0}" width="390" height="${VIEW.y + VIEW.h - y0}" fill="${C.wood}"/>` +
      `<path d="M0 ${y0} H390" stroke="${OL}" stroke-width="3"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h - 8}" rx="5" fill="${C.cloth}" stroke="${OL}" stroke-width="1.8"/>` +
      `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 18}" rx="3" fill="none" stroke="${C.stitch}" stroke-width="1.2" stroke-dasharray="1 4" stroke-linecap="round"/>`;
  }

  /* ---------- the whole room (everything that never moves) ---------- */
  function room(P) {
    let s = ART.wall(P) + ART.floor(P);
    P.seats.forEach((st) => { const [x, y] = chairAt(st); s += chair(x, y, st.ox, st.oy); });
    P.tables.forEach((t) => { s += tableTop(t); });
    P.stands.forEach((st, i) => { s += `<g class="greens">${greenery(st.x, st.y, st.r, 11 + i)}</g>` + stand(st.x, st.y, st.r); });
    P.seats.forEach((st) => { s += cutlery(st); });
    s += sideboard();
    return s;
  }

  window.ART = { C, OL, WALL_H, room, plate, candle, candleLight, card, FACE, dish, pie, steam, stand, chairAt, sideboard, TRAY, VIEW, CARD_W, CARD_H, chair, wall, floor, greenery, rng };
})();
