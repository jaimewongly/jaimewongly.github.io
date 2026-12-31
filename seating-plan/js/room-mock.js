/* MOCK ONLY (not shipped): three refined dining rooms for Seating Plan, picked with ?room=A|B|C on mock.html.
 * The wall grows upward by TALL board units (the board's viewBox starts at -TALL), so the tables and the sideboard
 * keep their places and the door, wallpaper, painting, window and curtains get room. Flat colour, house outlines. */
(function () {
  "use strict";
  const KEY = (new URLSearchParams(location.search).get("room") || "").toUpperCase();
  if (!KEY) return;
  const TALL = 46, TOP = -TALL, BASE = 67;   // the wall runs from TOP to the skirting at BASE
  const OL = ART.OL, C = ART.C;
  const r1 = (v) => Math.round(v * 10) / 10;
  const rng = ART.rng;

  const THEMES = {
    // A: sage panelled room, dusty-rose rug
    A: { wall: "#8fb99d", wallDeep: "#7aa98a", motif: "#b9d8c0", bud: "#f4ead3", dot: "#e8aa98", dado: 30, panel: "#86b294", panelLine: "#f0e4c9",
      rug: "#dc9a8e", rugDeep: "#b56a61", rugBand: "#c47e75", rugLine: "#f3e5c9", rugAccent: "#7fa77a", rugGold: "#e4b452", rugShape: "rect",
      curtain: "#d8958b", curtainDeep: "#c07b72", door: "A", win: "A", art: "A", lamp: "A" },
    // B: butter-yellow room with teal painted panelling, brick-terracotta rug
    B: { wall: "#efd59b", wallDeep: "#e3c483", motif: "#9cc08f", bud: "#e2876a", dot: "#f7e9c6", dado: 32, panel: "#7fa89c", panelLine: "#f0e4c9",
      rug: "#c9764f", rugDeep: "#9e5236", rugBand: "#b0603f", rugLine: "#f4e3c3", rugAccent: "#9cc08f", rugGold: "#eab85a", rugShape: "rect",
      curtain: "#8fb99d", curtainDeep: "#73a083", door: "B", win: "B", art: "B", lamp: "B" },
    // C: blush room with a cream wainscot, sage rug
    C: { wall: "#e7b2a3", wallDeep: "#d99d8e", motif: "#f6e6cf", bud: "#f6e6cf", dot: "#e4b452", dado: 40, panel: "#9cbf98", panelLine: "#f4e7cf",
      rug: "#9cc095", rugDeep: "#6a956a", rugBand: "#7fa77a", rugLine: "#f4e7cf", rugAccent: "#e39a88", rugGold: "#e4b452", rugShape: "rect",
      curtain: "#7fa98a", curtainDeep: "#668f72", door: "C", win: "C", art: "C", lamp: "C" },
    // round 2: magazine palettes on B's pieces
    D: {"wall": "#c9a24a", "motif": "#6f7a3a", "bud": "#f1e2c0", "dot": "#f1e2c0", "panel": "#6f7a45", "panelLine": "#e9dcbc", "rug": "#b8613b", "rugDeep": "#8f4528", "rugBand": "#9e4f2e", "rugLine": "#f1e2c0", "rugAccent": "#c9a24a", "curtain": "#efe3c8", "curtainDeep": "#d8c6a2", "doorCol": "#34475a", "doorDeep": "#2b3b4b", "cushion": "#8a9455", "cushionDeep": "#6f7a45", "floor": "#c99a62", "floorDeep": "#b4864f", "page": "#ece2cd", "pageMotif": "#d9cbb0", "name": "Olive & Ochre", "dado": 32, "rugGold": "#eab85a", "rugShape": "rect", "door": "B", "win": "B", "art": "B", "lamp": "B", "pattern": "posy", "accent": "#d9c98a", "accentLedge": "#9a8540", "accentText": "#4a3f1c"},
    E: {"wall": "#34475a", "motif": "#c9a24a", "bud": "#efe3c8", "dot": "#c9a24a", "panel": "#efe3c8", "panelLine": "#c9ad7e", "rug": "#b8613b", "rugDeep": "#8a4428", "rugBand": "#34475a", "rugLine": "#efe3c8", "rugAccent": "#d9a441", "curtain": "#b8613b", "curtainDeep": "#96492b", "doorCol": "#efe3c8", "doorDeep": "#e0cfab", "cushion": "#d9a441", "cushionDeep": "#b8862f", "floor": "#c08a55", "floorDeep": "#a97845", "page": "#e6dccb", "pageMotif": "#d3c5ab", "name": "Navy & Rust", "dado": 32, "rugGold": "#eab85a", "rugShape": "rect", "door": "B", "win": "B", "art": "B", "lamp": "B", "pattern": "posy", "accent": "#b9c6d6", "accentLedge": "#5d7088", "accentText": "#24384d"},
    F: {"wall": "#3f5e4a", "motif": "#9cb88a", "bud": "#f1e6cc", "dot": "#d6a44a", "panel": "#efe3c8", "panelLine": "#c9ad7e", "rug": "#d6a44a", "rugDeep": "#3f5e4a", "rugBand": "#3f5e4a", "rugLine": "#f1e6cc", "rugAccent": "#c26a45", "curtain": "#efe3c8", "curtainDeep": "#d8c6a2", "doorCol": "#f1e6cc", "doorDeep": "#e0d2b0", "cushion": "#c26a45", "cushionDeep": "#a35535", "floor": "#c99a62", "floorDeep": "#b4864f", "page": "#e9e4d2", "pageMotif": "#cfd6bd", "name": "Forest & Cream", "dado": 32, "rugGold": "#eab85a", "rugShape": "rect", "door": "B", "win": "B", "art": "B", "lamp": "B", "pattern": "posy", "accent": "#b9cfae", "accentLedge": "#5f8a5f", "accentText": "#2a4430"},
    G: {"wall": "#d7a73f", "motif": "#8a5a32", "bud": "#f3e5c4", "dot": "#f3e5c4", "panel": "#7a5236", "panelLine": "#a87a52", "rug": "#4a5d70", "rugDeep": "#2f3f50", "rugBand": "#2f3f50", "rugLine": "#f1e2c0", "rugAccent": "#d7a73f", "curtain": "#f1e2c0", "curtainDeep": "#d8c6a2", "doorCol": "#7a5236", "doorDeep": "#6a4630", "cushion": "#3f5e4a", "cushionDeep": "#2f4a3a", "floor": "#c99a62", "floorDeep": "#b4864f", "page": "#efe3c6", "pageMotif": "#e0cfa3", "name": "Walnut & Mustard", "dado": 32, "rugGold": "#eab85a", "rugShape": "rect", "door": "B", "win": "B", "art": "B", "lamp": "B", "pattern": "posy", "accent": "#e8c779", "accentLedge": "#a87d2c", "accentText": "#4a3510"},
    H: {"wall": "#c4704d", "motif": "#f0d9bd", "bud": "#2f3f50", "dot": "#f0d9bd", "panel": "#2f3f50", "panelLine": "#7d8a99", "rug": "#34475a", "rugDeep": "#263545", "rugBand": "#c4704d", "rugLine": "#f0e2c6", "rugAccent": "#d9a441", "curtain": "#34475a", "curtainDeep": "#263545", "doorCol": "#f0e2c6", "doorDeep": "#ddcba8", "cushion": "#d9a441", "cushionDeep": "#b8862f", "floor": "#c08a55", "floorDeep": "#a97845", "page": "#eedccb", "pageMotif": "#dfc6b0", "name": "Ink & Terracotta", "dado": 32, "rugGold": "#eab85a", "rugShape": "rect", "door": "B", "win": "B", "art": "B", "lamp": "B", "pattern": "posy", "accent": "#e9b69c", "accentLedge": "#b0603f", "accentText": "#4a2414"},
    I: {"wall": "#5b3d4f", "motif": "#c9a24a", "bud": "#efe3c8", "dot": "#c9a24a", "panel": "#efe3c8", "panelLine": "#c9ad7e", "rug": "#d0a046", "rugDeep": "#8a6a2f", "rugBand": "#5b3d4f", "rugLine": "#efe3c8", "rugAccent": "#7f9a6a", "curtain": "#d0a046", "curtainDeep": "#b0852f", "doorCol": "#7f9a6a", "doorDeep": "#6a8558", "cushion": "#7f9a6a", "cushionDeep": "#66804f", "floor": "#c99a62", "floorDeep": "#b4864f", "page": "#ebe2d6", "pageMotif": "#dacdbf", "name": "Aubergine & Ochre", "dado": 32, "rugGold": "#eab85a", "rugShape": "rect", "door": "B", "win": "B", "art": "B", "lamp": "B", "pattern": "posy", "accent": "#d9c08a", "accentLedge": "#8a6a2f", "accentText": "#3e2c10"},
    J: {"wall": "#2f6466", "motif": "#e4b452", "bud": "#f1e6cc", "dot": "#e4b452", "panel": "#e9dcbf", "panelLine": "#c9ad7e", "rug": "#b8613b", "rugDeep": "#8a4428", "rugBand": "#2f6466", "rugLine": "#f1e6cc", "rugAccent": "#e4b452", "curtain": "#d9a441", "curtainDeep": "#b8862f", "doorCol": "#f1e6cc", "doorDeep": "#e0d2b0", "cushion": "#b8613b", "cushionDeep": "#96492b", "floor": "#c99a62", "floorDeep": "#b4864f", "page": "#e3e6dc", "pageMotif": "#cdd5c6", "name": "Teal & Brass", "dado": 32, "rugGold": "#eab85a", "rugShape": "rect", "door": "B", "win": "B", "art": "B", "lamp": "B", "pattern": "posy", "accent": "#a9cdc6", "accentLedge": "#3f7f7a", "accentText": "#173c3a"},
    K: {"wall": "#efd59b", "motif": "#7f8a4a", "bud": "#c26a45", "dot": "#c26a45", "panel": "#7f8a4a", "panelLine": "#efe3c8", "rug": "#c9764f", "rugDeep": "#9e5236", "rugBand": "#7f8a4a", "rugLine": "#f4e3c3", "rugAccent": "#efd59b", "curtain": "#7f8a4a", "curtainDeep": "#67713a", "doorCol": "#34475a", "doorDeep": "#2b3b4b", "cushion": "#e4b452", "cushionDeep": "#c4952f", "floor": "#d8a466", "floorDeep": "#c9945a", "page": "#f1e8d2", "pageMotif": "#e3d6b3", "name": "Butter & Olive", "dado": 32, "rugGold": "#eab85a", "rugShape": "rect", "door": "B", "win": "B", "art": "B", "lamp": "B", "pattern": "posy", "accent": "#cdd39a", "accentLedge": "#7f8a4a", "accentText": "#3a4018"},
    L: {"wall": "#e9dcc0", "motif": "#b8613b", "bud": "#3f5e4a", "dot": "#b8613b", "panel": "#a9573a", "panelLine": "#e9dcc0", "rug": "#3f5e4a", "rugDeep": "#2c4636", "rugBand": "#a9573a", "rugLine": "#efe3c8", "rugAccent": "#d9a441", "curtain": "#b8613b", "curtainDeep": "#96492b", "doorCol": "#3f5e4a", "doorDeep": "#2f4a3a", "cushion": "#d9a441", "cushionDeep": "#b8862f", "floor": "#c99a62", "floorDeep": "#b4864f", "page": "#e2d7c3", "pageMotif": "#d1c3aa", "name": "Rust & Linen", "dado": 32, "rugGold": "#eab85a", "rugShape": "rect", "door": "B", "win": "B", "art": "B", "lamp": "B", "pattern": "posy", "accent": "#e3b49a", "accentLedge": "#a9573a", "accentText": "#4a2414"},
    M: {"wall": "#45474d", "motif": "#d9a441", "bud": "#efe3c8", "dot": "#d9a441", "panel": "#d9a441", "panelLine": "#f1e2c0", "rug": "#e0b04f", "rugDeep": "#45474d", "rugBand": "#45474d", "rugLine": "#f1e2c0", "rugAccent": "#b8613b", "curtain": "#efe3c8", "curtainDeep": "#d8c6a2", "doorCol": "#b8613b", "doorDeep": "#96492b", "cushion": "#b8613b", "cushionDeep": "#96492b", "floor": "#c08a55", "floorDeep": "#a97845", "page": "#e5e1d8", "pageMotif": "#d3cec2", "name": "Charcoal & Saffron", "dado": 32, "rugGold": "#eab85a", "rugShape": "rect", "door": "B", "win": "B", "art": "B", "lamp": "B", "pattern": "posy", "accent": "#ecca7c", "accentLedge": "#a9822f", "accentText": "#3e2e0c"},
  };
  const T = THEMES[KEY];
  if (!T) return;
  SEAT.H = 440 + TALL;   // the board fits by its new height
  document.addEventListener("DOMContentLoaded", () => { const b = document.getElementById("board"); if (b) b.setAttribute("viewBox", `0 ${TOP} 390 ${440 + TALL}`); });

  /* ---------- wallpaper ---------- */
  function sprig(x, y, s, flip, col, bud) {
    const k = flip ? -1 : 1;
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s * k} ${s})">` +
      `<path d="M0 7C0 3 1 -1 3 -5" fill="none" stroke="${col}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M1 2C-3 1 -5 -2 -5 -4C-2 -4 0 -2 1 2Z" fill="${col}"/><path d="M2 -1C5 -2 7 -5 7 -7C4 -7 2 -5 2 -1Z" fill="${col}"/>` +
      `<circle cx="3.2" cy="-6.4" r="2" fill="${bud}"/></g>`;
  }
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
    const r = rng(KEY.charCodeAt(0) * 13);
    const posyOn = KEY === "B" || T.pattern === "posy", sx = posyOn ? 46 : 34, sy = posyOn ? 27 : 21;
    for (let row = 0; TOP + 8 + row * sy < bottom - 4; row++) for (let col = -1; col < W / sx + 1; col++) {
      const x = col * sx + (row % 2 ? sx / 2 : 0) + (r() - 0.5) * 3, y = TOP + 10 + row * sy + (r() - 0.5) * 2;
      if (posyOn) s += posy(x, y, 0.8, T.bud, "#f4c65a");
      else s += sprig(x, y, 0.85, (row + col) % 2 === 0, T.motif, T.bud);
      if ((row * 5 + col * 3) % 4 === 0) s += `<circle cx="${r1(x + sx / 2)}" cy="${r1(y + sy / 2 - 2)}" r="1.5" fill="${T.dot}"/>`;
    }
    return s;
  }
  function wainscot(W) {
    const y = T.dado;
    let s = "";
    if (T.wood) {
      s += `<rect x="0" y="${y}" width="${W}" height="${BASE - y}" fill="#c08650"/>`;
      for (let x = 8; x + 40 <= W; x += 48) s += `<rect x="${x}" y="${y + 7}" width="40" height="${BASE - y - 13}" rx="2" fill="#b07842" stroke="${C.woodDeep}" stroke-width="1.4"/>` +
        `<path d="M${x + 3} ${y + 10} h34" stroke="#d39a62" stroke-width="1.4" stroke-linecap="round"/>`;
    } else {
      s += `<rect x="0" y="${y}" width="${W}" height="${BASE - y}" fill="${T.panel}"/>`;
      for (let x = 8; x + 40 <= W; x += 48) s += `<rect x="${x}" y="${y + 7}" width="40" height="${BASE - y - 13}" rx="3" fill="none" stroke="${T.panelLine}" stroke-width="2"/>`;
    }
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
    if (T.door === "A") {
      // a cream kitchen swing door: porthole, two raised panels, a brass push plate and kick plate
      s += `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="2" fill="#f7efdc" stroke="${OL}" stroke-width="2.2"/>`;
      s += `<circle cx="${x}" cy="${y + 21}" r="13" fill="${C.brass}" stroke="${OL}" stroke-width="2.2"/><circle cx="${x}" cy="${y + 21}" r="9.6" fill="${C.sky}" stroke="${OL}" stroke-width="1.6"/>`;
      s += `<path d="M${x - 5} ${y + 16} q3 -3 7 -2" fill="none" stroke="#fffaf0" stroke-width="1.8" stroke-linecap="round"/>`;
      s += `<rect x="${x - 18}" y="${y + 42}" width="36" height="24" rx="2.5" fill="#efe3c8" stroke="${OL}" stroke-width="1.6"/>`;
      s += `<rect x="${x - 18}" y="${y + 72}" width="36" height="${h - 84}" rx="2.5" fill="#efe3c8" stroke="${OL}" stroke-width="1.6"/>`;
      s += `<rect x="${x + 13}" y="${y + 36}" width="6" height="16" rx="2" fill="${C.brass}" stroke="${OL}" stroke-width="1.4"/>`;
      s += `<rect x="${x - w / 2 + 3}" y="${y + h - 9}" width="${w - 6}" height="6" rx="1.5" fill="${C.brass}" stroke="${OL}" stroke-width="1.4"/>`;
    } else if (T.door === "B") {
      // a sage-green door with four glass panes glowing from the kitchen, a panel below and a brass knob
      s += `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="2" fill="${T.doorCol || "#5f8f86"}" stroke="${OL}" stroke-width="2.2"/>`;
      s += `<rect x="${x - 19}" y="${y + 7}" width="38" height="40" rx="2" fill="#f7d7ae" stroke="${OL}" stroke-width="1.8"/>`;
      s += `<path d="M${x} ${y + 7} v40 M${x - 19} ${y + 27} h38" stroke="${T.doorCol || "#5f8f86"}" stroke-width="3.4"/><path d="M${x} ${y + 7} v40 M${x - 19} ${y + 27} h38" stroke="${OL}" stroke-width="1" opacity="0.5"/>`;
      s += `<path d="M${x - 15} ${y + 15} l5 -5 M${x + 4} ${y + 35} l5 -5" stroke="#fff1cf" stroke-width="1.8" stroke-linecap="round"/>`;
      s += `<rect x="${x - 18}" y="${y + 55}" width="36" height="${h - 63}" rx="2.5" fill="${T.doorDeep || "#55807a"}" stroke="${OL}" stroke-width="1.6"/>`;
      s += `<circle cx="${x + 18}" cy="${y + 52}" r="3.4" fill="${C.brass}" stroke="${OL}" stroke-width="1.4"/>`;
    } else {
      // a cream door with an arched fanlight, a porthole, a sprig wreath and a brass knob
      s += `<path d="M${x - w / 2} ${BASE + 4} V${y + 16} A${w / 2} 16 0 0 1 ${x + w / 2} ${y + 16} V${BASE + 4} Z" fill="#f7efdc" stroke="${OL}" stroke-width="2.2"/>`;
      s += `<path d="M${x - 18} ${y + 20} A18 12 0 0 1 ${x + 18} ${y + 20} Z" fill="${C.sky}" stroke="${OL}" stroke-width="1.6"/>` +
        `<path d="M${x} ${y + 8} V${y + 20} M${x} ${y + 20} L${x - 12} ${y + 12} M${x} ${y + 20} L${x + 12} ${y + 12}" stroke="${OL}" stroke-width="1.3"/>`;
      // a ring of leaves with three little rosebuds
      let wr = "";
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, lx = x + Math.cos(a) * 10, ly = y + 42 + Math.sin(a) * 10; wr += `<ellipse cx="${r1(lx)}" cy="${r1(ly)}" rx="4.2" ry="2.2" transform="rotate(${r1(a * 57.3 + 90)} ${r1(lx)} ${r1(ly)})" fill="${i % 2 ? C.leaf : C.leafDeep}" stroke="${OL}" stroke-width="1"/>`; }
      [0.6, 2.3, 4.2].forEach((a, i) => { wr += `<circle cx="${r1(x + Math.cos(a) * 10)}" cy="${r1(y + 42 + Math.sin(a) * 10)}" r="2.6" fill="${i === 1 ? "#f6e6cf" : "#e39a88"}" stroke="${OL}" stroke-width="1"/>`; });
      s += `<path d="M${x} ${y + 26} v6" stroke="#e39a88" stroke-width="2" stroke-linecap="round"/>` + wr;
      s += `<rect x="${x - 18}" y="${y + 60}" width="36" height="${h - 68}" rx="2.5" fill="#efe3c8" stroke="${OL}" stroke-width="1.6"/>`;
      s += `<circle cx="${x + 17}" cy="${y + 56}" r="3.4" fill="${C.brass}" stroke="${OL}" stroke-width="1.4"/>`;
    }
    return s + `</g>`;
  }

  /* ---------- the window and curtains ---------- */
  let uid = 0;
  function windowArt(x) {
    const w = 96, y = TOP + 22, h = 58, L = x - w / 2, arch = T.win !== "B", id = "mockwin" + KEY + uid++;
    const shape = arch ? `M${L} ${y + h} V${y + 18} A${w / 2} 18 0 0 1 ${L + w} ${y + 18} V${y + h} Z` : `M${L} ${y} H${L + w} V${y + h} H${L} Z`;
    let s = `<g class="window"><clipPath id="${id}"><path d="${shape}"/></clipPath>`;
    // the casing
    const cas = arch ? `M${L - 6} ${y + h + 6} V${y + 18} A${w / 2 + 6} 24 0 0 1 ${L + w + 6} ${y + 18} V${y + h + 6} Z` : `M${L - 6} ${y - 6} H${L + w + 6} V${y + h + 6} H${L - 6} Z`;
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
    const bars = `M${x} ${y} V${y + h} M${L} ${y + 26} H${L + w}` + (arch ? ` M${L} ${y + 18} H${L + w}` : ` M${L + w / 4} ${y} V${y + h} M${L + 3 * w / 4} ${y} V${y + h}`);
    s += `<path d="${bars}" stroke="${C.rail}" stroke-width="3.6"/><path d="${bars}" stroke="${OL}" stroke-width="1.2" opacity="0.5"/>`;
    s += `<path d="${shape}" fill="none" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
    // the sill
    s += `<rect x="${L - 12}" y="${y + h + 1}" width="${w + 24}" height="6" rx="2" fill="${C.rail}" stroke="${OL}" stroke-width="2"/>`;
    const sy = y + h + 1;
    if (T.win === "B") {
      // a window box of flowers
      s += `<rect x="${L + 6}" y="${sy - 10}" width="${w - 12}" height="10" rx="2" fill="#d98a6a" stroke="${OL}" stroke-width="1.6"/>`;
      for (let i = 0; i < 7; i++) { const fx = L + 14 + i * ((w - 28) / 6), fy = sy - 14 - (i % 2) * 3;
        s += `<path d="M${r1(fx)} ${sy - 10} V${r1(fy)}" stroke="${C.leafDeep}" stroke-width="1.6"/>` + `<circle cx="${r1(fx)}" cy="${r1(fy)}" r="3.4" fill="${["#f6e6cf", "#e8aa98", "#f4c65a"][i % 3]}" stroke="${OL}" stroke-width="1.1"/><circle cx="${r1(fx)}" cy="${r1(fy)}" r="1.1" fill="#d98a6a"/>`; }
      s += `<ellipse cx="${L + 20}" cy="${sy - 11}" rx="5" ry="2.4" fill="${C.leaf}" stroke="${OL}" stroke-width="1"/><ellipse cx="${L + w - 22}" cy="${sy - 11}" rx="5" ry="2.4" fill="${C.leaf}" stroke="${OL}" stroke-width="1"/>`;
    } else {
      // two pots: herbs and a little flowering plant
      const pot = (px, fl) => `<path d="M${px - 6} ${sy} l-1.5 -9 h15 l-1.5 9 Z" fill="#d98a6a" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>` +
        (fl ? `<path d="M${px} ${sy - 9} v-8 M${px} ${sy - 12} l-5 -4 M${px} ${sy - 12} l5 -5" stroke="${C.leafDeep}" stroke-width="1.6" stroke-linecap="round"/><circle cx="${px}" cy="${sy - 18}" r="3" fill="#f6e6cf" stroke="${OL}" stroke-width="1"/><circle cx="${px - 5}" cy="${sy - 16}" r="2.6" fill="#e8aa98" stroke="${OL}" stroke-width="1"/><circle cx="${px + 5}" cy="${sy - 17}" r="2.6" fill="#e8aa98" stroke="${OL}" stroke-width="1"/>`
          : `<circle cx="${px - 4}" cy="${sy - 12}" r="3" fill="${C.leaf}"/><circle cx="${px + 4}" cy="${sy - 12}" r="3" fill="${C.leaf}"/><circle cx="${px}" cy="${sy - 15}" r="3.2" fill="${C.leafDeep}"/>`);
      s += pot(L + 16, true) + pot(L + w - 16, false);
    }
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
    // valance: a soft swag with scallops (A, C) or a straight pelmet board with a trim (B)
    const vl = L - 32, vr = L + w + 32;
    if (T.win === "B") {
      s += `<rect x="${vl}" y="${cy0 - 6}" width="${vr - vl}" height="11" rx="3" fill="#c08650" stroke="${OL}" stroke-width="2"/><path d="M${vl + 6} ${cy0} H${vr - 6}" stroke="#d39a62" stroke-width="1.6" stroke-linecap="round"/>`;
    } else {
      const n = 5, step = (vr - vl) / n;
      let d = `M${vl} ${cy0 - 6} H${vr} V${cy0 + 3}`;
      for (let i = n - 1; i >= 0; i--) d += ` Q${r1(vl + step * (i + 0.5))} ${cy0 + 13} ${r1(vl + step * i)} ${cy0 + 3}`;
      s += `<path d="${d} Z" fill="${T.curtain}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
      for (let i = 1; i < n; i++) s += `<circle cx="${r1(vl + step * i)}" cy="${cy0 + 4}" r="2.4" fill="${C.brass}" stroke="${OL}" stroke-width="1.2"/>`;
      s += `<rect x="${vl - 3}" y="${cy0 - 9}" width="${vr - vl + 6}" height="5" rx="2.5" fill="${C.brass}" stroke="${OL}" stroke-width="1.6"/>`;
    }
    return s + `</g>`;
  }

  /* ---------- the painting ---------- */
  function painting(x, w) {
    const y = TOP + 18, h = 56, L = x - w / 2;
    let s = `<g class="painting">`;
    // a cord from a brass hook (A and C) or a picture light (B)
    s += `<path d="M${L + 10} ${y + 2} L${x} ${y - 12} L${L + w - 10} ${y + 2}" fill="none" stroke="${OL}" stroke-width="1.4"/><circle cx="${x}" cy="${y - 12}" r="2.4" fill="${C.brass}" stroke="${OL}" stroke-width="1.2"/>`;
    if (T.art === "B") {
      // an oval gilt frame round a meadow landscape
      const id = "mockart" + uid++;
      s += `<ellipse cx="${x}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${C.frame}" stroke="${OL}" stroke-width="2.2"/>`;
      s += `<clipPath id="${id}"><ellipse cx="${x}" cy="${y + h / 2}" rx="${w / 2 - 6}" ry="${h / 2 - 6}"/></clipPath>`;
      s += `<g clip-path="url(#${id})"><rect x="${L}" y="${y}" width="${w}" height="${h}" fill="#bfdbe0"/>` +
        `<circle cx="${x + 10}" cy="${y + 20}" r="6" fill="#fff1cf"/>` +
        `<path d="M${L} ${y + 34} Q${x - 10} ${y + 22} ${x + 6} ${y + 32} T${L + w} ${y + 30} V${y + h} H${L} Z" fill="#9cc08f"/>` +
        `<path d="M${L} ${y + 42} Q${x} ${y + 32} ${L + w} ${y + 40} V${y + h} H${L} Z" fill="#7fa77a"/>` +
        `<circle cx="${x - 12}" cy="${y + 33}" r="5" fill="#5f8c5f"/><path d="M${x - 12} ${y + 38} v4" stroke="#8a5a32" stroke-width="1.6"/>` +
        [[-6, 46], [4, 44], [12, 48], [-16, 48]].map(([dx, dy], i) => `<circle cx="${x + dx}" cy="${y + dy}" r="1.6" fill="${i % 2 ? "#f6e6cf" : "#e8aa98"}"/>`).join("") + `</g>`;
      s += `<ellipse cx="${x}" cy="${y + h / 2}" rx="${w / 2 - 6}" ry="${h / 2 - 6}" fill="none" stroke="${C.frameDeep}" stroke-width="1.4"/>`;
    } else {
      s += `<rect x="${L}" y="${y}" width="${w}" height="${h}" rx="2" fill="${C.frame}" stroke="${OL}" stroke-width="2.2"/>`;
      s += `<rect x="${L + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="1" fill="none" stroke="${C.frameDeep}" stroke-width="1.2"/>`;
      const bg = T.art === "A" ? "#4f7f78" : "#46645a";
      s += `<rect x="${L + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" fill="${bg}" stroke="${C.frameDeep}" stroke-width="1.4"/>`;
      s += `<rect x="${L + 7}" y="${y + h - 17}" width="${w - 14}" height="10" fill="#8d6a4c"/>`;
      if (T.art === "A") {
        // still life: a blue jug, two lemons, a pear and a cloth
        const b = y + h - 17;
        s += `<path d="M${x - 10} ${b} c-6 -5 -6 -14 -1 -19 h9 c4 5 4 14 -1 19 Z" fill="#7aa3cf" stroke="${OL}" stroke-width="1.3"/><path d="M${x - 2} ${b - 16} c5 0 6 5 2 8" fill="none" stroke="${OL}" stroke-width="1.3"/>` +
          `<path d="M${x - 12} ${b - 12} h8" stroke="#f3e5c9" stroke-width="1.6" stroke-linecap="round"/>` +
          `<ellipse cx="${x + 7}" cy="${b - 3.5}" rx="5" ry="3.8" fill="#f2d25e" stroke="${OL}" stroke-width="1.2"/><ellipse cx="${x + 15}" cy="${b - 3}" rx="4.4" ry="3.4" fill="#f2d25e" stroke="${OL}" stroke-width="1.2"/>` +
          `<path d="M${x - 19} ${b} c-4 0 -5 -5 -2 -8 c1 -2 0 -5 2 -5 c2 0 1 3 2 5 c3 3 2 8 -2 8 Z" fill="#a9c76a" stroke="${OL}" stroke-width="1.2"/>` ;
      } else {
        // a bouquet of roses in a cream vase
        const b = y + h - 17;
        s += `<path d="M${x - 6} ${b} c-3 -5 -2 -10 1 -12 h10 c3 2 4 7 1 12 Z" fill="#f3e5c9" stroke="${OL}" stroke-width="1.3"/>`;
        [[-9, -22], [0, -27], [9, -22], [-4, -18], [5, -17]].forEach(([dx, dy], i) => {
          s += `<circle cx="${x + dx}" cy="${b + dy}" r="${i < 3 ? 5 : 4.2}" fill="${["#e8aa98", "#f6e6cf", "#e39a88", "#f4c65a", "#e8aa98"][i]}" stroke="${OL}" stroke-width="1.1"/>` +
            `<circle cx="${x + dx}" cy="${b + dy}" r="1.4" fill="${i === 1 ? "#e4b452" : "#c97a6c"}"/>`;
        });
        s += `<ellipse cx="${x - 14}" cy="${b - 14}" rx="4" ry="2" transform="rotate(-30 ${x - 14} ${b - 14})" fill="#7fa77a"/><ellipse cx="${x + 14}" cy="${b - 13}" rx="4" ry="2" transform="rotate(30 ${x + 14} ${b - 13})" fill="#7fa77a"/>`;
      }
    }
    return s + `</g>`;
  }

  /* ---------- the wall light ---------- */
  function sconce(x) {
    const y = TOP + 40;
    const cand = (cx, cy) => `<rect x="${cx - 3}" y="${cy - 13}" width="6" height="13" rx="1.5" fill="#fbf3e2" stroke="${OL}" stroke-width="1.5"/>` +
      `<path d="M${cx} ${cy - 24} c3 4 3 8 0 9 c-3 -1 -3 -5 0 -9 Z" fill="#f6a944" stroke="${OL}" stroke-width="1.3"/><path d="M${cx} ${cy - 20} c1 2 1 3 0 4 c-1 -1 -1 -2 0 -4 Z" fill="#ffe08c"/>` +
      `<ellipse cx="${cx}" cy="${cy + 1}" rx="7" ry="2.6" fill="${C.brass}" stroke="${OL}" stroke-width="1.5"/>`;
    let s = `<g class="sconce">`;
    if (T.lamp === "B") {
      // two arms from a brass back plate
      s += `<rect x="${x - 4}" y="${y - 2}" width="8" height="20" rx="4" fill="${C.brass}" stroke="${OL}" stroke-width="1.6"/>`;
      s += `<path d="M${x} ${y + 12} C${x - 12} ${y + 14} ${x - 12} ${y + 8} ${x - 11} ${y + 3} M${x} ${y + 12} C${x + 12} ${y + 14} ${x + 12} ${y + 8} ${x + 11} ${y + 3}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M${x} ${y + 12} C${x - 12} ${y + 14} ${x - 12} ${y + 8} ${x - 11} ${y + 3} M${x} ${y + 12} C${x + 12} ${y + 14} ${x + 12} ${y + 8} ${x + 11} ${y + 3}" fill="none" stroke="${C.brass}" stroke-width="2" stroke-linecap="round"/>`;
      s += cand(x - 11, y + 2) + cand(x + 11, y + 2);
    } else {
      s += `<ellipse cx="${x}" cy="${y + 4}" rx="5" ry="8" fill="${C.brass}" stroke="${OL}" stroke-width="1.6"/>`;
      s += `<path d="M${x} ${y + 8} q0 8 0 10" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/><path d="M${x} ${y + 8} q0 8 0 10" stroke="${C.brass}" stroke-width="1.8" stroke-linecap="round"/>`;
      s += cand(x, y + 18);
      if (T.lamp === "C") s += `<path d="M${x - 9} ${y + 22} q9 6 18 0" fill="none" stroke="${C.brassDeep}" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    return s + `</g>`;
  }

  function wall(P) {
    const doorX = 44, winX = Math.max(236, Math.min(298, P.windowX || 262));
    let s = wallpaper(P.W, T.dado) + wainscot(P.W);
    s += `<rect x="0" y="${BASE}" width="${P.W}" height="9" fill="${C.skirt}" stroke="${OL}" stroke-width="2"/>`;
    // a crown moulding along the top
    s += `<rect x="0" y="${TOP}" width="${P.W}" height="6" fill="${C.rail}" stroke="${OL}" stroke-width="1.8"/>`;
    s += door(doorX) + windowArt(winX);
    const gapL = doorX + 38, gapR = winX - 82, pw = Math.min(T.art === "B" ? 66 : 74, gapR - gapL - 10);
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
    let s = `<rect x="0" y="${y}" width="${P.W}" height="${P.H - y}" fill="${C.floor}"/>`;
    const r = rng(7);
    for (let i = 0; i < 18; i++) { const x = r() * P.W, yy = y + 6 + r() * (P.H - y - 12); s += `<path d="M${r1(x)} ${r1(yy)} h${r1(10 + r() * 14)}" stroke="${C.floorDeep}" stroke-width="1.6" stroke-linecap="round"/>`; }
    const x0 = 14, y0 = y + 9, w = P.W - 28, h = 352 - y0, rx = T.rugShape === "oval" ? 46 : 12;
    // fringe at the two short ends
    for (let i = 0; i < 16; i++) { const fy = y0 + 16 + ((h - 32) * i) / 15; const d = `M${x0 + 2} ${r1(fy)} h-6 M${x0 + w - 2} ${r1(fy)} h6`; s += `<path d="${d}" stroke="${OL}" stroke-width="3.4" stroke-linecap="round"/><path d="${d}" stroke="${T.rugLine}" stroke-width="1.6" stroke-linecap="round"/>`; }
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="${rx}" fill="${T.rugDeep}" stroke="${OL}" stroke-width="2.2"/>`;
    // the cream border band
    s += `<rect x="${x0 + 5}" y="${y0 + 5}" width="${w - 10}" height="${h - 10}" rx="${Math.max(6, rx - 5)}" fill="${T.rugBand}" stroke="${T.rugLine}" stroke-width="1.6"/>`;
    // the field, with a scalloped edge for A and C, smooth for B
    const fx = x0 + 18, fy = y0 + 18, fw = w - 36, fh = h - 36, frx = Math.max(4, rx - 18);
    if (T.rugShape === "oval") s += `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="${frx + 10}" fill="${T.rug}" stroke="${T.rugDeep}" stroke-width="1.6"/>`;
    else {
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
      if (T.rugShape === "oval" && (i < 2 || i > nH - 2)) continue;
      s += i % 2 ? rosette(xx, by, T.rugLine, T.rugGold) + rosette(xx, by + bh, T.rugLine, T.rugGold) : leafPair(xx, by, true) + leafPair(xx, by + bh, true);
    }
    for (let i = 1; i < nV; i++) {
      const yy = by + (bh * i) / nV;
      if (T.rugShape === "oval" && (i < 2 || i > nV - 2)) continue;
      s += i % 2 ? rosette(bx, yy, T.rugLine, T.rugGold) + rosette(bx + bw, yy, T.rugLine, T.rugGold) : leafPair(bx, yy, false) + leafPair(bx + bw, yy, false);
    }
    // corner sprays in the field
    const spray = (cx, cy, kx, ky) => `<circle cx="${cx}" cy="${cy}" r="4.2" fill="${T.rugLine}"/><circle cx="${cx}" cy="${cy}" r="1.8" fill="${T.rugGold}"/>` +
      `<circle cx="${cx + kx * 9}" cy="${cy + ky * 3}" r="2.2" fill="${T.rugLine}"/><circle cx="${cx + kx * 3}" cy="${cy + ky * 9}" r="2.2" fill="${T.rugLine}"/>`;
    const ins = T.rugShape === "oval" ? 34 : 22;
    s += spray(fx + ins, fy + ins, 1, 1) + spray(fx + fw - ins, fy + ins, -1, 1) + spray(fx + ins, fy + fh - ins, 1, -1) + spray(fx + fw - ins, fy + fh - ins, -1, -1);
    return s;
  }

  // the whole room again, with the new wall and rug (chairs, tables and settings exactly as the game draws them)
  const baseRoom = ART.room;
  ART.room = function (P) {
    const s = baseRoom(P);
    // swap the first two drawn pieces (the old wall + floor) for the new ones
    const old = ART.wall(P) + ART.floor(P);
    return wall(P) + floor(P) + s.slice(old.length);
  };
  if (T.cushion) Object.assign(C, { cushion: T.cushion, cushionDeep: T.cushionDeep, floor: T.floor, floorDeep: T.floorDeep });
  if (T.page) {
    const css = document.createElement("style");
    css.textContent = `:root{--wall:${T.page};--accent:${T.accent};--accent-ledge:${T.accentLedge};--accent-text:${T.accentText}} #board-wrap{background:${T.floor}}`;
    document.head.appendChild(css);
    const paint = () => {
      const svg = document.getElementById("page-wall"); if (!svg) return;
      const w = innerWidth, h = innerHeight, r = rng(5151);
      let p = `<rect width="${w}" height="${h}" fill="${T.page}"/>`;
      for (let row = 0; row * 44 < h + 44; row++) for (let col = 0; col * 52 < w + 52; col++) {
        const x = col * 52 + (row % 2 ? 26 : 0) + (r() - 0.5) * 8, y = row * 44 + (r() - 0.5) * 6;
        p += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">` + posy(0, 0, 0.9, T.pageMotif, T.pageMotif).replace(new RegExp(T.motif, "g"), T.pageMotif) + `</g>`;
      }
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`); svg.innerHTML = p;
    };
    addEventListener("load", () => setTimeout(paint, 0)); addEventListener("resize", () => setTimeout(paint, 0));
  }
  window.ROOM_MOCK = { KEY, TALL };
})();
