/* The house tree set (2026-12-25, Mr. Picky round 2: "no more lollipop trees").
 * Proper flat-chibi trees with layered canopies: a darker back layer, the outlined crown, lighter lobes on the sunny
 * (upper-left) side and soft shade curves underneath. One warm-brown outline, flat fills, no gradients.
 *
 * Every tree stands on its ground point (0, 0) and rises upwards, about 32 wide and 46 tall at scale 1 (the pine and
 * poplar are narrower, the shrub is low). The same drawings work two ways:
 *   HOUSE_TREES.svg(kind, x, y, s, look)  -> an SVG <g> string (for pages drawn in SVG, like the arcade town)
 *   HOUSE_TREES.draw(ctx, kind, look)     -> draws on a canvas at the current transform (for games like Beep Beep Crossing)
 *   HOUSE_TREES.pick(r)                   -> a kind for a 0..1 random number, so a scene gets a natural mix
 *   opts (last argument of svg and draw, optional): { simple: true } draws the plainer map version (the arcade town,
 *   2026-12-25: "too detailed next to the buildings"): the same kinds and colours, but one simple crown, ONE light
 *   shade shape and no inner lines; { line: n } sets the outline width in the tree's own units (default 2.1).
 *   Without opts everything draws exactly as before (Beep Beep Crossing keeps its trees).
 * look: 0..1 picks the colour family (and which side the fruit/blossoms sit), so neighbours differ.
 * Kinds: oak, pine, blossom, apple, poplar, birch, shrub. Shared by every game: keep it free of page logic. */
(function () {
  "use strict";
  const O = "#7a4e32";
  // colour families for the leafy crowns: [back layer, crown, light lobes, shade curves]
  const GREENS = [["#4fa86a", "#62c07c", "#93dca0", "#4a9f62"], ["#5aa95a", "#78c46a", "#a8dd8a", "#55a252"], ["#469c78", "#5cb88e", "#93d9b4", "#43936c"]];
  const PINES = [["#3f8f6a", "#57ad80", "#86cfa3"], ["#4b9a5e", "#62b46f", "#93d39a"]];
  const BLOSSOM = [["#e98fae", "#ffb8cc", "#ffe0ea", "#e07fa0"], ["#d99ad8", "#f2c0ee", "#fbe4f8", "#c98ac8"]];
  const TRUNK = "#a9744f", TRUNK_D = "#8a5c3c", BIRCH = "#fbf6ec";

  // each layer: [path, fill, outline width (0: none), stroke colour for line-only layers]
  const trunk = (w = 3.4) => `M${-w} 0 C${-w + 0.4} -6 ${-w + 0.6} -12 ${-w - 0.6} -17 L-1 -15 L0 -19 L1.6 -15 L${w + 0.6} -18 C${w - 0.4} -12 ${w - 0.6} -6 ${w} 0 Z`;
  const CROWN = "M-15 -21 C-19 -26 -17 -34 -10 -35 C-9 -43 3 -47 8 -40 C14 -42 20 -36 17 -29 C20 -23 15 -16 9 -18 C5 -14 -3 -14 -6 -17 C-11 -14 -17 -16 -15 -21 Z";
  const BACK = "M-13 -19 C-17 -23 -16 -30 -11 -31 C-11 -38 -1 -41 3 -36 C9 -39 16 -33 14 -27 C17 -22 13 -16 8 -17 Z";
  const LIGHT = "M-12 -25 C-14 -29 -11 -33 -7 -32 C-6 -38 2 -40 5 -36 C1 -35 -2 -32 -3 -28 C-6 -29 -9 -28 -12 -25 Z M8 -36 C11 -37 14 -35 14 -32 C12 -33 10 -33 8 -32 Z";
  const SHADE = "M-7 -18.5 C-3 -20.5 2 -20.5 6 -19.5 M10 -23 C12.5 -24 14 -26 14.5 -28.5 M-13 -23 C-11.5 -22 -10 -21.5 -8.5 -21.5";
  const LAYERS = {
    oak: (c) => [[trunk(), TRUNK, 2], ["M-1 -9 C0 -11 1 -12 1.6 -14", null, 0, TRUNK_D],
      [BACK, c[0], 0], [CROWN, c[1], 2.1], [LIGHT, c[2], 0], [SHADE, null, 0, c[3]]],
    apple: (c, flip) => [...LAYERS.oak(c),
      ...[[-8, -24], [5, -30], [11, -22], [-2, -36], [-12, -30]].map(([x, y]) => [fruit(flip ? -x : x, y), "#f2826f", 1.4]),
      ...[[-8, -24], [5, -30], [11, -22], [-2, -36], [-12, -30]].map(([x, y]) => [`M${(flip ? -x : x) - 1.4} ${y - 1} l1.2 -1.2`, null, 0, "#fff6ee"])],
    blossom: (c, flip) => [[trunk(3), TRUNK, 2], [BACK, c[0], 0], [CROWN, c[1], 2.1], [LIGHT, c[2], 0], [SHADE, null, 0, c[3]],
      ...[[-9, -27], [4, -33], [12, -25], [-3, -21], [7, -21]].map(([x, y]) => [petals(flip ? -x : x, y, 2.3), "#fffaf3", 0])],
    pine: (c) => [["M-2.6 0 V-9 H2.6 V0 Z", TRUNK, 1.8],
      ["M-13 -7 Q-6.5 -3.5 0 -7 Q6.5 -3.5 13 -7 L2.5 -25 H-2.5 Z", c[0], 2],
      ["M-11 -9 L-2 -23 V-8.5 C-5 -7 -8 -7 -11 -9 Z", c[1], 0],
      ["M-10.5 -19 Q-5 -15.5 0 -19 Q5 -15.5 10.5 -19 L1.8 -36 H-1.8 Z", c[1], 2],
      ["M-8.5 -21 L-1.4 -34 V-20 C-4 -19 -6.5 -19.5 -8.5 -21 Z", c[2], 0],
      ["M-8 -31 Q-4 -28 0 -31 Q4 -28 8 -31 L0 -48 Z", c[1], 2],
      ["M-6 -32.5 L-0.8 -44 V-31.6 C-2.6 -31 -4.4 -31.4 -6 -32.5 Z", c[2], 0]],
    poplar: (c) => [["M-2.4 0 V-10 H2.4 V0 Z", TRUNK, 1.8],
      ["M0 -50 C7 -45 9.5 -31 8.5 -20 C8 -13 4.5 -8.5 0 -8.5 C-4.5 -8.5 -8 -13 -8.5 -20 C-9.5 -31 -7 -45 0 -50 Z", c[1], 2.1],
      ["M-1 -46 C-5 -42 -6.5 -33 -6 -24 C-5.6 -18 -4 -14 -2 -12.5 C-3.4 -20 -3.6 -32 -1 -46 Z", c[2], 0],
      ["M3.5 -14 C5.5 -16 6.5 -19 6.6 -23 M2 -28 C4 -29.5 5.5 -32 5.8 -35", null, 0, c[3]]],
    birch: (c) => [["M-2.6 0 C-2.2 -10 -2.6 -20 -2 -28 H2 C2.6 -20 2.2 -10 2.6 0 Z", BIRCH, 1.8],
      ["M-2 -7 h2.4 M0.4 -14 h1.8 M-2 -21 h2", null, 0, O],
      ["M-14 -26 C-17 -30 -14 -36 -9 -35 C-8 -41 0 -42 2 -38 C3 -43 12 -43 13 -36 C18 -35 18 -28 14 -26 C14 -21 7 -19 3 -22 C-1 -18 -7 -19 -8 -22 C-12 -21 -15 -23 -14 -26 Z", c[1], 2],
      ["M-11 -29 C-12 -32 -10 -34 -7 -33 C-6 -37 -1 -38 1 -35 C-2 -34 -4 -32 -4.5 -30 C-7 -31 -9.5 -30.5 -11 -29 Z M5 -38 C7 -40 10.5 -39.5 11 -37 C9 -37 7 -37 5 -38 Z", c[2], 0],
      ["M-6 -22.5 C-3 -24 0 -23.5 2 -23 M8 -24 C10 -24.6 12 -26 12.5 -28", null, 0, c[3]]],
    // a low round shrub with a few blossoms: 24 wide, 16 tall
    shrub: (c, flip) => [["M-12 0 C-14 -5 -11 -10 -6 -9.5 C-5 -15 5 -16 6.5 -10.5 C11 -12 14.5 -7 12 0 Z", c[1], 2],
      ["M-9 -5.5 C-10 -8 -8 -9 -5.5 -8.5 C-4.5 -12 1 -13 3 -10.5 C-0.5 -10 -2.5 -8.5 -3 -6.5 C-5 -7 -7.5 -6.6 -9 -5.5 Z", c[2], 0],
      ["M-6 -1.5 C-2 -3 3 -3 7 -1.8", null, 0, c[3]],
      ...[[-6, -6], [4, -9], [8, -4]].map(([x, y], k) => [petals(flip ? -x : x, y, 1.9), k === 1 ? "#ffd76e" : "#fff2f5", 0])],
  };
  // the plainer map versions: one crown shape, one light shade, no inner lines (fruit and birch marks kept, fewer)
  const S_CROWN = "M-14 -20 C-18 -26 -14 -33 -8 -32 C-6 -41 8 -42 10 -33 C16 -33 19 -26 15 -20 C12 -15 -11 -15 -14 -20 Z";
  const S_LIGHT = "M-10 -23.5 C-12 -27.5 -9 -30.5 -6 -29.5 C-5 -34.5 1 -36.5 4 -33.5 C-1 -32.5 -4 -29.5 -5 -25.5 C-7 -26.5 -9 -25.5 -10 -23.5 Z";
  const S_TRUNK = "M-3 0 V-17 H3 V0 Z";
  const SIMPLE = {
    oak: (c) => [[S_TRUNK, TRUNK, 1], [S_CROWN, c[1], 1], [S_LIGHT, c[2], 0]],
    apple: (c) => [...SIMPLE.oak(c), ...[[-7, -23], [6, -27], [1, -34]].map(([x, y]) => [fruit(x, y), "#f2826f", 0.7])],
    blossom: (c) => [[S_TRUNK, TRUNK, 1], [S_CROWN, c[1], 1], [S_LIGHT, c[2], 0]],
    birch: (c) => [["M-2.6 0 V-20 H2.6 V0 Z", BIRCH, 1], ["M-2.6 -7 h3 M-0.4 -13 h3", null, 0, O], [S_CROWN, c[1], 1], [S_LIGHT, c[2], 0]],
    pine: (c) => [["M-2.6 0 V-9 H2.6 V0 Z", TRUNK, 1],
      ["M0 -48 L8 -32 Q5.5 -30.6 3 -31 L10.5 -20 Q7 -18 4 -19 L13 -7 Q6.5 -4 0 -6 Q-6.5 -4 -13 -7 L-4 -19 Q-7 -18 -10.5 -20 L-3 -31 Q-5.5 -30.6 -8 -32 Z", c[1], 1],
      ["M-0.5 -44 L-6 -32.6 Q-4 -31.6 -2 -31.8 L-8.6 -21 Q-5.6 -19.4 -2.6 -20 L-10 -8.6 Q-6 -6.6 -2 -7.2 Z", c[2], 0]],
    poplar: (c) => [["M-2.4 0 V-10 H2.4 V0 Z", TRUNK, 1],
      ["M0 -50 C7 -45 9.5 -31 8.5 -20 C8 -13 4.5 -8.5 0 -8.5 C-4.5 -8.5 -8 -13 -8.5 -20 C-9.5 -31 -7 -45 0 -50 Z", c[1], 1],
      ["M-1 -46 C-5 -42 -6.5 -33 -6 -24 C-5.6 -18 -4 -14 -2 -12.5 C-3.4 -20 -3.6 -32 -1 -46 Z", c[2], 0]],
    shrub: (c) => [["M-12 0 C-14 -6 -9 -11 -4 -9.5 C-1 -14 8 -13 9 -8 C13 -8 15 -3 12 0 Z", c[1], 1], ["M-8 -5 C-9 -8 -6 -9 -4 -8 C-2 -11 2 -11 4 -9.5 C0 -9 -2 -7.5 -3 -5.5 Z", c[2], 0]],
  };
  function fruit(x, y) { return `M${x - 3} ${y} a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z`; }
  // a little five-petal flower as one path (petals as round lobes)
  function petals(x, y, r = 2) {
    let d = "";
    for (let k = 0; k < 5; k++) {
      const a = (k * 2 * Math.PI) / 5 - Math.PI / 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      d += `M${(px - r * 0.75).toFixed(2)} ${py.toFixed(2)} a${(r * 0.75).toFixed(2)} ${(r * 0.75).toFixed(2)} 0 1 0 ${(r * 1.5).toFixed(2)} 0 a${(r * 0.75).toFixed(2)} ${(r * 0.75).toFixed(2)} 0 1 0 ${(-r * 1.5).toFixed(2)} 0 Z`;
    }
    return d;
  }

  const KINDS = ["oak", "pine", "blossom", "apple", "poplar", "birch", "shrub"];
  // a natural mix: mostly oaks, then pines and poplars, a few blossom, apple and birch trees
  const MIX = [["oak", 0.34], ["pine", 0.2], ["poplar", 0.14], ["apple", 0.12], ["blossom", 0.1], ["birch", 0.1]];
  function pick(r) { let a = 0; for (const [k, w] of MIX) { a += w; if (r < a) return k; } return "oak"; }
  function colours(kind, look) {
    const i = (n) => Math.floor(((look || 0) * 7.31) % 1 * n);
    if (kind === "pine") { const p = PINES[i(PINES.length)]; return [p[0], p[1], p[2], p[0]]; }
    if (kind === "blossom") return BLOSSOM[i(BLOSSOM.length)];
    return GREENS[i(GREENS.length)];
  }
  const layers = (kind, look, o) => o && o.simple ? (SIMPLE[kind] || SIMPLE.oak)(colours(kind, look))
    : (LAYERS[kind] || LAYERS.oak)(colours(kind, look), false);   // (a mirrored tree is flipped whole by svg/draw)

  // outline widths: the detailed trees keep their own; the simple ones are "w x line" (line defaults to 2.1)
  const widths = (o) => o && o.simple ? (w) => w * (o.line || 2.1) : (w) => w;

  // ---------- SVG ----------
  function svg(kind, x, y, s = 1, look = 0, opts) {
    const flip = (look || 0) > 0.5 && kind !== "pine" && kind !== "poplar";
    const lw = widths(opts);
    const inner = layers(kind, look, opts).map(([d, fill, w, line]) => fill
      ? `<path d="${d}" fill="${fill}"${w ? ` stroke="${O}" stroke-width="${+lw(w).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"` : ""}/>`
      : `<path d="${d}" fill="none" stroke="${line}" stroke-width="1.6" stroke-linecap="round"/>`).join("");
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${inner}</g>`;
  }

  // ---------- canvas ----------
  const cache = new Map();
  const path = (d) => { let p = cache.get(d); if (!p) { p = new Path2D(d); cache.set(d, p); } return p; };
  function draw(ctx, kind, look = 0, opts) {
    const flip = (look || 0) > 0.5 && kind !== "pine" && kind !== "poplar";
    ctx.save();
    if (flip) ctx.scale(-1, 1);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const lw = widths(opts);
    for (const [d, fill, w, line] of layers(kind, look, opts)) {
      const p = path(d);
      if (fill) { ctx.fillStyle = fill; ctx.fill(p); if (w) { ctx.lineWidth = lw(w); ctx.strokeStyle = O; ctx.stroke(p); } }
      else { ctx.lineWidth = 1.6; ctx.strokeStyle = line; ctx.stroke(p); }
    }
    ctx.restore();
  }

  window.HOUSE_TREES = { KINDS, pick, svg, draw };
})();
