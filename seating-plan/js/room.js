/* Seating Plan: the dining room's wall and floor ("Navy & Rust": a navy posy wallpaper over cream panelling, a
 * cream glass-pane kitchen door, an oval landscape, rust curtains on a wood pelmet, a rust and navy rug). The wall
 * rises above the board's top edge (to y = ART.TOP), so the tables keep their places. Flat colour, house outlines.
 * Loaded after art.js; it replaces ART.wall and ART.floor. */
(function () {
  "use strict";
  const TOP = -46, BASE = 67, FLOOR_END = 358;   // the wall runs from TOP to the skirting at BASE; the floor ends at the tray
  const OL = ART.OL, C = ART.C;
  const r1 = (v) => Math.round(v * 10) / 10;
  const rng = ART.rng;
  const T = {
    wall: "#34475a", motif: "#c9a24a", bud: "#efe3c8", dot: "#c9a24a", panel: "#efe3c8", panelLine: "#c9ad7e", dado: 32,
    rug: "#b8613b", rugDeep: "#8a4428", rugBand: "#34475a", rugLine: "#efe3c8", rugAccent: "#d9a441", rugGold: "#eab85a",
    curtain: "#b8613b", curtainDeep: "#96492b", doorCol: "#efe3c8", doorDeep: "#e0cfab",
  };
  // the chairs' cushions and the floorboards in this room's colours
  Object.assign(C, { rug: T.rug, cushion: "#d9a441", cushionDeep: "#b8862f", floor: "#c08a55", floorDeep: "#a97845" });

  /* ---------- wallpaper ---------- */
  function posy(x, y, s, col, mid) {
    // a little five-petal flower with two leaves
    let p = "";
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; p += `<circle cx="${r1(x + Math.cos(a) * 2.6 * s)}" cy="${r1(y + Math.sin(a) * 2.6 * s)}" r="${r1(1.9 * s)}" fill="${col}"/>`; }
    return `<ellipse cx="${r1(x - 4.6 * s)}" cy="${r1(y + 3 * s)}" rx="${r1(3.2 * s)}" ry="${r1(1.5 * s)}" transform="rotate(-30 ${r1(x - 4.6 * s)} ${r1(y + 3 * s)})" fill="${T.motif}"/>` +
      `<ellipse cx="${r1(x + 4.6 * s)}" cy="${r1(y + 3.4 * s)}" rx="${r1(3.2 * s)}" ry="${r1(1.5 * s)}" transform="rotate(30 ${r1(x + 4.6 * s)} ${r1(y + 3.4 * s)})" fill="${T.motif}"/>` +
      p + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(1.4 * s)}" fill="${mid}"/>`;
  }
  function wallpaper(W, bottom) {
    let s = `<rect x="0" y="${TOP}" width="${W}" height="${BASE - TOP}" fill="${T.wall}"/>`;
    const r = rng(69);
    const sx = 46, sy = 27;
    for (let row = 0; TOP + 8 + row * sy < bottom - 4; row++) for (let col = -1; col < W / sx + 1; col++) {
      const x = col * sx + (row % 2 ? sx / 2 : 0) + (r() - 0.5) * 3, y = TOP + 10 + row * sy + (r() - 0.5) * 2;
      s += posy(x, y, 0.8, T.bud, "#f4c65a");
      if ((row * 5 + col * 3) % 4 === 0) s += `<circle cx="${r1(x + sx / 2)}" cy="${r1(y + sy / 2 - 2)}" r="1.5" fill="${T.dot}"/>`;
    }
    return s;
  }
  function wainscot(W) {
    const y = T.dado;
    let s = `<rect x="0" y="${y}" width="${W}" height="${BASE - y}" fill="${T.panel}"/>`;
    for (let x = 8; x + 40 <= W; x += 48) s += `<rect x="${x}" y="${y + 7}" width="40" height="${BASE - y - 13}" rx="3" fill="none" stroke="${T.panelLine}" stroke-width="2"/>`;
    s += `<rect x="0" y="${y - 3}" width="${W}" height="6" rx="1.5" fill="${C.rail}" stroke="${OL}" stroke-width="1.8"/>`;
    return s;
  }

  /* ---------- the door ---------- */
  function door(x) {
    const w = 52, y = TOP + 12, h = BASE + 4 - y;
    let s = `<g class="door">`;
    // the frame with a little cornice
    s += `<rect x="${x - w / 2 - 6}" y="${y - 6}" width="${w + 12}" height="${h + 6}" rx="2" fill="${C.rail}" stroke="${OL}" stroke-width="2.4"/>`;
    s += `<rect x="${x - w / 2 - 10}" y="${y - 12}" width="${w + 20}" height="7" rx="2" fill="${C.rail}" stroke="${OL}" stroke-width="2.2"/>`;
    // a cream door with four glass panes glowing from the kitchen, a panel below and a brass knob
    s += `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="2" fill="${T.doorCol}" stroke="${OL}" stroke-width="2.2"/>`;
    s += `<rect x="${x - 19}" y="${y + 7}" width="38" height="40" rx="2" fill="#f7d7ae" stroke="${OL}" stroke-width="1.8"/>`;
    s += `<path d="M${x} ${y + 7} v40 M${x - 19} ${y + 27} h38" stroke="${T.doorCol}" stroke-width="3.4"/><path d="M${x} ${y + 7} v40 M${x - 19} ${y + 27} h38" stroke="${OL}" stroke-width="1" opacity="0.5"/>`;
    s += `<path d="M${x - 15} ${y + 15} l5 -5 M${x + 4} ${y + 35} l5 -5" stroke="#fff1cf" stroke-width="1.8" stroke-linecap="round"/>`;
    s += `<rect x="${x - 18}" y="${y + 55}" width="36" height="${h - 63}" rx="2.5" fill="${T.doorDeep}" stroke="${OL}" stroke-width="1.6"/>`;
    s += `<circle cx="${x + 18}" cy="${y + 52}" r="3.4" fill="${C.brass}" stroke="${OL}" stroke-width="1.4"/>`;
    return s + `</g>`;
  }

  /* ---------- the window and curtains ---------- */
  let uid = 0;
  function windowArt(x) {
    const w = 96, y = TOP + 22, h = 58, L = x - w / 2, id = "win" + uid++;
    const shape = `M${L} ${y} H${L + w} V${y + h} H${L} Z`;
    let s = `<g class="window"><clipPath id="${id}"><path d="${shape}"/></clipPath>`;
    // the casing
    const cas = `M${L - 6} ${y - 6} H${L + w + 6} V${y + h + 6} H${L - 6} Z`;
    s += `<path d="${cas}" fill="${C.rail}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
    // the view at golden hour: a low sun, two soft clouds, far and near hills, a round tree and a little path
    s += `<g clip-path="url(#${id})"><rect x="${L}" y="${y - 10}" width="${w}" height="${h + 10}" fill="#f7d3a6"/>` +
      `<rect x="${L}" y="${y + h * 0.42}" width="${w}" height="${h}" fill="#f9dfb6"/>` +
      `<circle cx="${L + w * 0.66}" cy="${y + h * 0.6}" r="10" fill="#fff1cf"/>` +
      `<path d="M${L + 12} ${y + 22} h18 a4 4 0 0 0 -6 -6 a5 5 0 0 0 -9 2 a3 3 0 0 0 -3 4 Z M${L + w - 30} ${y + 30} h16 a3.5 3.5 0 0 0 -5 -5 a4.5 4.5 0 0 0 -8 2 a3 3 0 0 0 -3 3 Z" fill="#fcebcc"/>` +
      `<path d="M${L} ${y + h * 0.7} Q${L + w * 0.22} ${y + h * 0.5} ${L + w * 0.45} ${y + h * 0.68} T${L + w} ${y + h * 0.6} V${y + h} H${L} Z" fill="${C.hillFar}"/>` +
      `<path d="M${L} ${y + h * 0.86} Q${L + w * 0.35} ${y + h * 0.7} ${L + w * 0.7} ${y + h * 0.85} T${L + w} ${y + h * 0.82} V${y + h} H${L} Z" fill="${C.hillNear}" stroke="${OL}" stroke-width="1.5"/>` +
      `<path d="M${L + w * 0.5} ${y + h} q4 -5 12 -8" fill="none" stroke="#e9cf98" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M${L + w * 0.18} ${y + h * 0.8} v-8" stroke="${OL}" stroke-width="1.6"/><circle cx="${L + w * 0.18}" cy="${y + h * 0.63}" r="6" fill="#7fae74" stroke="${OL}" stroke-width="1.5"/>` +
      `<circle cx="${L + w * 0.82}" cy="${y + h * 0.74}" r="3.6" fill="#7fae74" stroke="${OL}" stroke-width="1.3"/></g>`;
    // glazing bars
    const bars = `M${x} ${y} V${y + h} M${L} ${y + 26} H${L + w}` + ` M${L + w / 4} ${y} V${y + h} M${L + 3 * w / 4} ${y} V${y + h}`;
    s += `<path d="${bars}" stroke="${C.rail}" stroke-width="3.6"/><path d="${bars}" stroke="${OL}" stroke-width="1.2" opacity="0.5"/>`;
    s += `<path d="${shape}" fill="none" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
    // the sill
    s += `<rect x="${L - 12}" y="${y + h + 1}" width="${w + 24}" height="6" rx="2" fill="${C.rail}" stroke="${OL}" stroke-width="2"/>`;
    const sy = y + h + 1;
    // a window box of flowers
    s += `<rect x="${L + 6}" y="${sy - 10}" width="${w - 12}" height="10" rx="2" fill="#d98a6a" stroke="${OL}" stroke-width="1.6"/>`;
    for (let i = 0; i < 7; i++) { const fx = L + 14 + i * ((w - 28) / 6), fy = sy - 14 - (i % 2) * 3;
      s += `<path d="M${r1(fx)} ${sy - 10} V${r1(fy)}" stroke="${C.leafDeep}" stroke-width="1.6"/>` + `<circle cx="${r1(fx)}" cy="${r1(fy)}" r="3.4" fill="${["#f6e6cf", "#e8aa98", "#f4c65a"][i % 3]}" stroke="${OL}" stroke-width="1.1"/><circle cx="${r1(fx)}" cy="${r1(fy)}" r="1.1" fill="#d98a6a"/>`; }
    s += `<ellipse cx="${L + 20}" cy="${sy - 11}" rx="5" ry="2.4" fill="${C.leaf}" stroke="${OL}" stroke-width="1"/><ellipse cx="${L + w - 22}" cy="${sy - 11}" rx="5" ry="2.4" fill="${C.leaf}" stroke="${OL}" stroke-width="1"/>`;
    // the curtains: full length, gathered at a tie-back, with a fabric valance across the top
    const cy0 = y - 10, cy1 = BASE - 1, tie = y + h * 0.62;
    const cur = (k) => {
      const ox = k < 0 ? L - 6 : L + w + 6, out = ox + k * 22;
      let c = `<path d="M${ox} ${cy0} H${out} V${cy1} C${out - k * 3} ${cy1 - 12} ${ox + k * 4} ${tie + 20} ${ox + k * 7} ${tie} C${ox + k * 2} ${tie - 14} ${ox} ${y + 10} ${ox} ${cy0} Z" fill="${T.curtain}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
      c += `<path d="M${ox + k * 11} ${cy0 + 4} C${ox + k * 12} ${y + 14} ${ox + k * 12} ${tie - 14} ${ox + k * 11} ${tie - 4} M${out - k * 6} ${tie + 8} C${out - k * 7} ${tie + 24} ${out - k * 6} ${cy1 - 14} ${out - k * 5} ${cy1 - 2}" fill="none" stroke="${T.curtainDeep}" stroke-width="1.6" stroke-linecap="round"/>`;
      // a cord tie-back with a tassel
      const tx = ox + k * 7, tx2 = out + k * 1;
      c += `<path d="M${tx} ${tie} Q${(tx + tx2) / 2} ${tie + 4} ${tx2} ${tie - 1}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><path d="M${tx} ${tie} Q${(tx + tx2) / 2} ${tie + 4} ${tx2} ${tie - 1}" fill="none" stroke="${C.brass}" stroke-width="2.2" stroke-linecap="round"/>`;
      c += `<circle cx="${tx2}" cy="${tie - 1}" r="2.6" fill="${C.brass}" stroke="${OL}" stroke-width="1.3"/><path d="M${tx2 - 2.6} ${tie + 1} h5.2 l1.2 9 h-7.6 Z" fill="${C.brass}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>`;
      return c;
    };
    s += cur(-1) + cur(1);
    // a wood pelmet board with a trim
    const vl = L - 32, vr = L + w + 32;
    s += `<rect x="${vl}" y="${cy0 - 6}" width="${vr - vl}" height="11" rx="3" fill="#c08650" stroke="${OL}" stroke-width="2"/><path d="M${vl + 6} ${cy0} H${vr - 6}" stroke="#d39a62" stroke-width="1.6" stroke-linecap="round"/>`;
    return s + `</g>`;
  }

  /* ---------- the painting: an oval gilt frame round a meadow landscape ---------- */
  function painting(x, w) {
    const y = TOP + 18, h = 56, L = x - w / 2;
    let s = `<g class="painting">`;
    s += `<path d="M${L + 10} ${y + 2} L${x} ${y - 12} L${L + w - 10} ${y + 2}" fill="none" stroke="${OL}" stroke-width="1.4"/><circle cx="${x}" cy="${y - 12}" r="2.4" fill="${C.brass}" stroke="${OL}" stroke-width="1.2"/>`;
    const id = "art" + uid++;
    s += `<ellipse cx="${x}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${C.frame}" stroke="${OL}" stroke-width="2.2"/>`;
    s += `<clipPath id="${id}"><ellipse cx="${x}" cy="${y + h / 2}" rx="${w / 2 - 6}" ry="${h / 2 - 6}"/></clipPath>`;
    s += `<g clip-path="url(#${id})"><rect x="${L}" y="${y}" width="${w}" height="${h}" fill="#bfdbe0"/>` +
      `<circle cx="${x + 10}" cy="${y + 20}" r="6" fill="#fff1cf"/>` +
      `<path d="M${L} ${y + 34} Q${x - 10} ${y + 22} ${x + 6} ${y + 32} T${L + w} ${y + 30} V${y + h} H${L} Z" fill="#9cc08f"/>` +
      `<path d="M${L} ${y + 42} Q${x} ${y + 32} ${L + w} ${y + 40} V${y + h} H${L} Z" fill="#7fa77a"/>` +
      `<circle cx="${x - 12}" cy="${y + 33}" r="5" fill="#5f8c5f"/><path d="M${x - 12} ${y + 38} v4" stroke="#8a5a32" stroke-width="1.6"/>` +
      [[-6, 46], [4, 44], [12, 48], [-16, 48]].map(([dx, dy], i) => `<circle cx="${x + dx}" cy="${y + dy}" r="1.6" fill="${i % 2 ? "#f6e6cf" : "#e8aa98"}"/>`).join("") + `</g>`;
    s += `<ellipse cx="${x}" cy="${y + h / 2}" rx="${w / 2 - 6}" ry="${h / 2 - 6}" fill="none" stroke="${C.frameDeep}" stroke-width="1.4"/>`;
    return s + `</g>`;
  }

  /* ---------- the wall light: two candle arms from a brass back plate ---------- */
  function sconce(x) {
    const y = TOP + 40;
    const cand = (cx, cy) => `<rect x="${cx - 3}" y="${cy - 13}" width="6" height="13" rx="1.5" fill="#fbf3e2" stroke="${OL}" stroke-width="1.5"/>` +
      `<path d="M${cx} ${cy - 24} c3 4 3 8 0 9 c-3 -1 -3 -5 0 -9 Z" fill="#f6a944" stroke="${OL}" stroke-width="1.3"/><path d="M${cx} ${cy - 20} c1 2 1 3 0 4 c-1 -1 -1 -2 0 -4 Z" fill="#ffe08c"/>` +
      `<ellipse cx="${cx}" cy="${cy + 1}" rx="7" ry="2.6" fill="${C.brass}" stroke="${OL}" stroke-width="1.5"/>`;
    let s = `<g class="sconce">`;
    s += `<rect x="${x - 4}" y="${y - 2}" width="8" height="20" rx="4" fill="${C.brass}" stroke="${OL}" stroke-width="1.6"/>`;
    s += `<path d="M${x} ${y + 12} C${x - 12} ${y + 14} ${x - 12} ${y + 8} ${x - 11} ${y + 3} M${x} ${y + 12} C${x + 12} ${y + 14} ${x + 12} ${y + 8} ${x + 11} ${y + 3}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M${x} ${y + 12} C${x - 12} ${y + 14} ${x - 12} ${y + 8} ${x - 11} ${y + 3} M${x} ${y + 12} C${x + 12} ${y + 14} ${x + 12} ${y + 8} ${x + 11} ${y + 3}" fill="none" stroke="${C.brass}" stroke-width="2" stroke-linecap="round"/>`;
    s += cand(x - 11, y + 2) + cand(x + 11, y + 2);
    return s + `</g>`;
  }

  function wall(P) {
    const doorX = 44, winX = Math.max(236, Math.min(298, P.windowX || 262));
    let s = wallpaper(P.W, T.dado) + wainscot(P.W);
    s += `<rect x="0" y="${BASE}" width="${P.W}" height="9" fill="${C.skirt}" stroke="${OL}" stroke-width="2"/>`;
    // a crown moulding along the top
    s += `<rect x="0" y="${TOP}" width="${P.W}" height="6" fill="${C.rail}" stroke="${OL}" stroke-width="1.8"/>`;
    s += door(doorX) + windowArt(winX);
    const gapL = doorX + 38, gapR = winX - 82, pw = Math.min(66, gapR - gapL - 10);
    if (pw > 36) s += painting((gapL + gapR) / 2, pw);
    if (P.W - (winX + 82) > 22) s += sconce((winX + 82 + P.W) / 2 + 1);
    return s;
  }
  /* ---------- floor and rug ---------- */
  function rosette(x, y, col, mid) {
    let p = "";
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; p += `<circle cx="${r1(x + Math.cos(a) * 2.4)}" cy="${r1(y + Math.sin(a) * 2.4)}" r="2" fill="${col}"/>`; }
    return p + `<circle cx="${r1(x)}" cy="${r1(y)}" r="1.3" fill="${mid}"/>`;
  }
  function leafPair(x, y, horiz) {
    const a = horiz ? 0 : 90;
    return `<ellipse cx="${r1(x - 3.4 * (horiz ? 1 : 0))}" cy="${r1(y - 3.4 * (horiz ? 0 : 1))}" rx="3.4" ry="1.6" transform="rotate(${a + 25} ${r1(x - 3.4 * (horiz ? 1 : 0))} ${r1(y - 3.4 * (horiz ? 0 : 1))})" fill="${T.rugAccent}"/>` +
      `<ellipse cx="${r1(x + 3.4 * (horiz ? 1 : 0))}" cy="${r1(y + 3.4 * (horiz ? 0 : 1))}" rx="3.4" ry="1.6" transform="rotate(${a - 25} ${r1(x + 3.4 * (horiz ? 1 : 0))} ${r1(y + 3.4 * (horiz ? 0 : 1))})" fill="${T.rugAccent}"/>`;
  }
  function floor(P) {
    const y = BASE + 9;
    let s = `<rect x="0" y="${y}" width="${P.W}" height="${FLOOR_END - y}" fill="${C.floor}"/>`;
    const r = rng(7);
    for (let i = 0; i < 18; i++) { const x = r() * P.W, yy = y + 6 + r() * (FLOOR_END - y - 12); s += `<path d="M${r1(x)} ${r1(yy)} h${r1(10 + r() * 14)}" stroke="${C.floorDeep}" stroke-width="1.6" stroke-linecap="round"/>`; }
    const x0 = 14, y0 = y + 9, w = P.W - 28, h = 352 - y0, rx = 12;
    // fringe at the two short ends
    for (let i = 0; i < 16; i++) { const fy = y0 + 16 + ((h - 32) * i) / 15; const d = `M${x0 + 2} ${r1(fy)} h-6 M${x0 + w - 2} ${r1(fy)} h6`; s += `<path d="${d}" stroke="${OL}" stroke-width="3.4" stroke-linecap="round"/><path d="${d}" stroke="${T.rugLine}" stroke-width="1.6" stroke-linecap="round"/>`; }
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="${rx}" fill="${T.rugDeep}" stroke="${OL}" stroke-width="2.2"/>`;
    // the border band
    s += `<rect x="${x0 + 5}" y="${y0 + 5}" width="${w - 10}" height="${h - 10}" rx="${Math.max(6, rx - 5)}" fill="${T.rugBand}" stroke="${T.rugLine}" stroke-width="1.6"/>`;
    // the field, with a scalloped edge
    const fx = x0 + 18, fy = y0 + 18, fw = w - 36, fh = h - 36, frx = Math.max(4, rx - 18);
    {
      let d = `M${fx} ${fy}`;
      const sc = (x1, y1, x2, y2, nx, ny) => { const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 18); for (let i = 1; i <= n; i++) { const px = x1 + ((x2 - x1) * i) / n, py = y1 + ((y2 - y1) * i) / n, mx = x1 + ((x2 - x1) * (i - 0.5)) / n + nx * 4, my = y1 + ((y2 - y1) * (i - 0.5)) / n + ny * 4; d += ` Q${r1(mx)} ${r1(my)} ${r1(px)} ${r1(py)}`; } };
      sc(fx, fy, fx + fw, fy, 0, -1); sc(fx + fw, fy, fx + fw, fy + fh, 1, 0); sc(fx + fw, fy + fh, fx, fy + fh, 0, 1); sc(fx, fy + fh, fx, fy, -1, 0);
      s += `<path d="${d} Z" fill="${T.rug}" stroke="${T.rugDeep}" stroke-width="1.6" stroke-linejoin="round"/>`;
    }
    s += `<rect x="${fx + 9}" y="${fy + 9}" width="${fw - 18}" height="${fh - 18}" rx="${frx + 4}" fill="none" stroke="${T.rugLine}" stroke-width="1.4" stroke-dasharray="1 4" stroke-linecap="round"/>`;
    // the border garland: little rosettes between leaf pairs
    const bx = x0 + 11.5, by = y0 + 11.5, bw = w - 23, bh = h - 23;
    const nH = Math.round(bw / 22), nV = Math.round(bh / 22);
    for (let i = 1; i < nH; i++) {
      const xx = bx + (bw * i) / nH;
      s += i % 2 ? rosette(xx, by, T.rugLine, T.rugGold) + rosette(xx, by + bh, T.rugLine, T.rugGold) : leafPair(xx, by, true) + leafPair(xx, by + bh, true);
    }
    for (let i = 1; i < nV; i++) {
      const yy = by + (bh * i) / nV;
      s += i % 2 ? rosette(bx, yy, T.rugLine, T.rugGold) + rosette(bx + bw, yy, T.rugLine, T.rugGold) : leafPair(bx, yy, false) + leafPair(bx + bw, yy, false);
    }
    // corner sprays in the field
    const spray = (cx, cy, kx, ky) => `<circle cx="${cx}" cy="${cy}" r="4.2" fill="${T.rugLine}"/><circle cx="${cx}" cy="${cy}" r="1.8" fill="${T.rugGold}"/>` +
      `<circle cx="${cx + kx * 9}" cy="${cy + ky * 3}" r="2.2" fill="${T.rugLine}"/><circle cx="${cx + kx * 3}" cy="${cy + ky * 9}" r="2.2" fill="${T.rugLine}"/>`;
    const ins = 22;
    s += spray(fx + ins, fy + ins, 1, 1) + spray(fx + fw - ins, fy + ins, -1, 1) + spray(fx + ins, fy + fh - ins, 1, -1) + spray(fx + fw - ins, fy + fh - ins, -1, -1);
    return s;
  }

  ART.wall = wall; ART.floor = floor;
  Object.assign(ART.VIEW, { y: TOP, h: 444 - TOP });
})();
