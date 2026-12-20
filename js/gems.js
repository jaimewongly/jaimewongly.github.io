// Sparkle Swap: ALL the art lives here (gems, sparkles, the title ornament, the backdrop).
// Swap a gem set by changing one word; the game only asks for GEMS.url(set, kind) and friends.
//
// Every gem is drawn in a 40-unit box in the house style: one warm-brown outline (#7a4e32, 2.2),
// round joins, flat fills. Gems are allowed a little flat facet shading and one white sparkle,
// because sparkly is the point (match3-game-brief.md). No gradients, no blur, no gloss.
//
// Colour-blind friendly: every kind has its own colour AND its own shape, and the shape for a
// kind is the same in every set (except Birthstones, which use real gem cuts, still all different).
window.GEMS = (function () {
  "use strict";
  const INK = "#7a4e32";
  const SW = 2.2;

  // ---- colours: [lightest (table), light, base, dark] --------------------------------------
  const PAL = {
    red:    ["#ffd0d6", "#ff9fac", "#f0606f", "#c8414f"],
    yellow: ["#fff4c2", "#ffe383", "#ffcb3d", "#e3a21e"],
    green:  ["#cdf3dc", "#8fe0b2", "#4cc386", "#2c9963"],
    blue:   ["#d3e8ff", "#94c6ff", "#4f9bf0", "#2f70c6"],
    purple: ["#eadbfc", "#c8a2f2", "#a06ce0", "#7647b6"],
    pink:   ["#ffe0f0", "#ffb9dc", "#ff86c0", "#de5f9f"],
    orange: ["#ffe3c6", "#ffc286", "#ff9b40", "#dc741c"],
  };
  // Kinds, in the order the game uses them: the first six are the everyday set, orange is the 7th.
  const KINDS = ["red", "yellow", "green", "blue", "purple", "pink", "orange"];
  const NAMES = { red: "ruby", yellow: "topaz", green: "emerald", blue: "sapphire", purple: "amethyst", pink: "rose", orange: "amber" };

  // ---- shapes ---------------------------------------------------------------------------------
  // A shape is a list of points around the outline (clockwise from the top), a smooth svg path for
  // the outline when it is curved, and the "heart" of the gem (where the table and face sit).
  const P = (pts) => "M" + pts.map((p) => p[0].toFixed(2) + " " + p[1].toFixed(2)).join(" L") + " Z";
  function sampleCubics(start, segs, per) {
    // segs: [[c1, c2, end], ...] cubic beziers; returns points along them (per segment)
    const out = []; let p0 = start;
    for (const [c1, c2, p1] of segs) {
      for (let i = 0; i < per; i++) {
        const t = i / per, u = 1 - t;
        out.push([
          u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0],
          u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1],
        ]);
      }
      p0 = p1;
    }
    return out;
  }
  const cubicPath = (start, segs) => "M" + start.join(" ") + segs.map(([a, b, c]) => " C" + [a, b, c].map((p) => p.join(" ")).join(", ")).join("") + " Z";
  function ring(cx, cy, rx, ry, n, rot) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (rot || 0) + (i / n) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return pts;
  }

  const heartStart = [20, 36.5];
  const heartSegs = [
    [[9, 29], [3, 22], [3, 14.5]], [[3, 8.6], [7.3, 5], [12, 5]], [[15.6, 5], [18.6, 7], [20, 10.2]],
    [[21.4, 7], [24.4, 5], [28, 5]], [[32.7, 5], [37, 8.6], [37, 14.5]], [[37, 22], [31, 29], [20, 36.5]],
  ];
  const pearStart = [20, 3];
  const pearSegs = [[[24.5, 9.5], [34, 15.5], [34, 24.5]], [[34, 32], [27.7, 37], [20, 37]], [[12.3, 37], [6, 32], [6, 24.5]], [[6, 15.5], [15.5, 9.5], [20, 3]]];
  const marqStart = [20, 2.5];
  const marqSegs = [[[30, 9], [33, 15], [33, 20]], [[33, 25], [30, 31], [20, 37.5]], [[10, 31], [7, 25], [7, 20]], [[7, 15], [10, 9], [20, 2.5]]];

  const SHAPES = {
    // round brilliant
    round: { pts: ring(20, 20, 16.5, 16.5, 8, Math.PI / 8), path: "M20 3.5 A16.5 16.5 0 1 1 19.99 3.5 Z", c: [20, 19], sp: [13.5, 12] },
    // a tall diamond (rhombus)
    rhombus: { pts: [[20, 2.5], [34.5, 20], [20, 37.5], [5.5, 20]], c: [20, 19], sp: [16.5, 13] },
    // emerald cut: a tall rectangle with its corners clipped (step cut)
    emerald: { pts: [[13, 3.5], [27, 3.5], [33, 9.5], [33, 30.5], [27, 36.5], [13, 36.5], [7, 30.5], [7, 9.5]], c: [20, 19.5], sp: [14.5, 11], step: true },
    // pear / teardrop, point up
    pear: { pts: sampleCubics(pearStart, pearSegs, 3), path: cubicPath(pearStart, pearSegs), c: [20, 25], sp: [15.5, 21] },
    // trillion: a softly rounded triangle
    trillion: { pts: [[20, 4], [37, 34], [3, 34]], c: [20, 24], sp: [17, 22.5] },
    // heart
    heart: { pts: sampleCubics(heartStart, heartSegs, 2), path: cubicPath(heartStart, heartSegs), c: [20, 17.5], sp: [11.5, 12] },
    // hexagon, wide
    hexagon: { pts: [[11, 5], [29, 5], [37, 20], [29, 35], [11, 35], [3, 20]], c: [20, 19], sp: [12.5, 12] },
    // birthstone-only cuts
    cushion: { pts: ring(20, 20, 17.5, 17.5, 12, Math.PI / 12).map(([x, y]) => [20 + Math.sign(x - 20) * Math.min(Math.abs(x - 20), 15.5), 20 + Math.sign(y - 20) * Math.min(Math.abs(y - 20), 15.5)]),
      path: "M11 4.5 H29 Q35.5 4.5 35.5 11 V29 Q35.5 35.5 29 35.5 H11 Q4.5 35.5 4.5 29 V11 Q4.5 4.5 11 4.5 Z", c: [20, 19.5], sp: [12.5, 12], step: true },
    oval: { pts: ring(20, 20, 17.5, 12.5, 10, 0), path: "M20 7.5 A17.5 12.5 0 1 1 19.99 7.5 Z", c: [20, 19], sp: [9.5, 15.5] },
    marquise: { pts: sampleCubics(marqStart, marqSegs, 3), path: cubicPath(marqStart, marqSegs), c: [20, 20], sp: [16.5, 13.5] },
  };
  // the shape for each kind (the same in every set but Birthstones)
  const SHAPE_OF = { red: "round", yellow: "rhombus", green: "emerald", blue: "pear", purple: "trillion", pink: "heart", orange: "hexagon" };

  const outlinePath = (s) => s.path || P(s.pts);
  const scaleAbout = (pts, c, k, dy) => pts.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k + (dy || 0)]);
  // the shape's outline, scaled about its heart (for tables, faces and candy bodies)
  function scaledOutline(s, k, dx, dy) {
    const tx = s.c[0] * (1 - k) + (dx || 0), ty = s.c[1] * (1 - k) + (dy || 0);
    return `<path d="${outlinePath(s)}" transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k})"/>`;
  }

  // a 4-point sparkle star (inner detail: no outline)
  function sparkle(x, y, r, fill) {
    x = +x; y = +y; const k = r * 0.28;
    return `<path d="M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z" fill="${fill || "#fff"}"/>`;
  }

  // ---- set 1: Classic cut gems — flat facets, lit from the top-left ---------------------------
  function faceted(kind, shapeName, palette, opts) {
    const s = SHAPES[shapeName], [lt, li, ba, dk] = palette, o = opts || {};
    const k = s.step ? 0.62 : 0.5;
    const tab = scaleAbout(s.pts, s.c, k, -0.6);
    const n = s.pts.length;
    let facets = "";
    for (let i = 0; i < n; i++) {
      const a = s.pts[i], b = s.pts[(i + 1) % n], ta = tab[i], tb = tab[(i + 1) % n];
      const mx = (a[0] + b[0] + ta[0] + tb[0]) / 4 - s.c[0], my = (a[1] + b[1] + ta[1] + tb[1]) / 4 - s.c[1];
      const d = (-mx - my) / (Math.SQRT2 * Math.hypot(mx, my) || 1);
      const fill = d > 0.45 ? li : d < -0.35 ? dk : (i % 2 ? ba : li);
      facets += `<path d="${P([a, b, tb, ta])}" fill="${fill}" stroke="${fill}" stroke-width="0.4" stroke-linejoin="round"/>`;
    }
    const clip = `cl-${kind}-${shapeName}-${o.id || "c"}`;
    // facet edges: thin lines in the gem's dark tone, so the cut reads at small sizes
    let lines = "";
    if (o.lines !== false) {
      for (let i = 0; i < n; i++) lines += `<line x1="${s.pts[i][0].toFixed(2)}" y1="${s.pts[i][1].toFixed(2)}" x2="${tab[i][0].toFixed(2)}" y2="${tab[i][1].toFixed(2)}"/>`;
      lines = `<g stroke="${dk}" stroke-width="0.8" stroke-linecap="round" opacity="0.55">${lines}<path d="${P(tab)}" fill="none" stroke-linejoin="round"/></g>`;
    }
    return `<defs><clipPath id="${clip}"><path d="${outlinePath(s)}"/></clipPath></defs>` +
      `<path d="${outlinePath(s)}" fill="${ba}"/>` +
      `<g clip-path="url(#${clip})">${facets}<path d="${P(tab)}" fill="${lt}"/>${lines}</g>` +
      `<path d="${outlinePath(s)}" fill="none" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"/>` +
      sparkle(s.sp[0], s.sp[1], 4.2);
  }

  // ---- set 2: Candy cabochons — smooth jelly sweets, a flat shine band ------------------------
  function candy(kind) {
    const s = SHAPES[SHAPE_OF[kind]], [lt, li, ba, dk] = PAL[kind];
    const clip = `cc-${kind}`;
    return `<defs><clipPath id="${clip}"><path d="${outlinePath(s)}"/></clipPath></defs>` +
      `<path d="${outlinePath(s)}" fill="${dk}"/>` +
      `<g clip-path="url(#${clip})">` +
      `<g fill="${ba}">${scaledOutline(s, 0.92, -0.8, -1.8)}</g>` +
      `<g fill="${li}" opacity="0.9">${scaledOutline(s, 0.5, -2.4, -3.2)}</g>` +
      // the shine: a flat white comma near the top-left, kept inside the sweet
      `<path d="M${s.sp[0] - 2.5} ${s.sp[1] + 6} q0.4 -5 5 -7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>` +
      `<circle cx="${s.sp[0] + 5.2}" cy="${s.sp[1] - 2.2}" r="1.3" fill="#fff" opacity="0.9"/>` +
      `</g>` +
      `<path d="${outlinePath(s)}" fill="none" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  }

  // ---- set 3: Birthstones — real cuts and jewel colours, named for their months ---------------
  const BIRTH = {
    red:    { shape: "round",    month: "January",   stone: "garnet",     pal: ["#f6c3c8", "#e9798a", "#c93a52", "#962638"] },
    yellow: { shape: "cushion",  month: "November",  stone: "citrine",    pal: ["#fff0c0", "#ffd66e", "#f2ad2a", "#c9851a"] },
    green:  { shape: "emerald",  month: "May",       stone: "emerald",    pal: ["#c4f0d6", "#6fd29c", "#25a76a", "#16784b"] },
    blue:   { shape: "oval",     month: "September", stone: "sapphire",   pal: ["#cfe0ff", "#7fa8f2", "#3d6fd8", "#2a4ea6"] },
    purple: { shape: "marquise", month: "February",  stone: "amethyst",   pal: ["#ead7fb", "#bb8ff0", "#8d56d4", "#653aa3"] },
    pink:   { shape: "heart",    month: "October",   stone: "tourmaline", pal: ["#ffdcec", "#ffa3cb", "#f06aa6", "#c4467f"] },
    orange: { shape: "pear",     month: "March",     stone: "aquamarine", pal: ["#d6f6f8", "#94e2ea", "#4cc3d2", "#2b97a6"] },
  };

  // ---- set 4: Cute faces — house-style chibi gems (dot eyes, pink cheeks) ----------------------
  function face(kind, sleepy) {
    const s = SHAPES[SHAPE_OF[kind]], [lt, li, ba] = PAL[kind];
    const [cx, cy0] = s.c, cy = cy0 + (kind === "purple" ? 2 : kind === "pink" ? 1.5 : 1);
    const eyes = sleepy
      ? `<path d="M${cx - 6.4} ${cy} q1.6 1.6 3.2 0 M${cx + 3.2} ${cy} q1.6 1.6 3.2 0" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`
      : `<circle cx="${cx - 4.8}" cy="${cy}" r="1.75" fill="${INK}"/><circle cx="${cx + 4.8}" cy="${cy}" r="1.75" fill="${INK}"/>`;
    return `<path d="${outlinePath(s)}" fill="${ba}"/>` +
      `<g fill="${li}">${scaledOutline(s, 0.66, 0, -0.5)}</g>` +
      `<ellipse cx="${cx - 8}" cy="${cy + 3.2}" rx="2.4" ry="1.5" fill="#ffb0c0"/><ellipse cx="${cx + 8}" cy="${cy + 3.2}" rx="2.4" ry="1.5" fill="#ffb0c0"/>` +
      eyes +
      `<path d="M${cx - 1.8} ${cy + 3} q1.8 1.8 3.6 0" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="${outlinePath(s)}" fill="none" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>` +
      sparkle(s.sp[0], s.sp[1] - 0.5, 2.6);
  }

  const SETS = {
    classic: { name: "Classic cuts", blurb: "Cut gems with flat facets and a sparkle", draw: (k) => faceted(k, SHAPE_OF[k], PAL[k], { id: "cl" }) },
    candy:   { name: "Candy jewels", blurb: "Smooth, sweet cabochons like jelly sweets", draw: (k) => candy(k) },
    birth:   { name: "Birthstones", blurb: "Real cuts in birthstone colours", draw: (k) => faceted(k, BIRTH[k].shape, BIRTH[k].pal, { id: "bs" }) },
    faces:   { name: "Gem buddies", blurb: "Cute house-style gems with little faces", draw: (k) => face(k) },
  };
  const DEFAULT_SET = "classic";

  const svg = (inner, vb) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb || "0 0 40 40"}">${inner}</svg>`;
  const cache = new Map();
  function url(set, kind) {
    const key = set + "/" + kind;
    if (!cache.has(key)) cache.set(key, "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg((SETS[set] || SETS[DEFAULT_SET]).draw(kind))));
    return cache.get(key);
  }
  const markup = (set, kind) => svg((SETS[set] || SETS[DEFAULT_SET]).draw(kind));

  // ---- the "sparkly gem" special (only used if the setting is on) -----------------------------
  // a ring of little stars around the gem; the game spins it gently
  function specialRing() {
    let s = "";
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 - Math.PI / 4;
      s += sparkle(+(20 + Math.cos(a) * 17.5).toFixed(1), +(20 + Math.sin(a) * 17.5).toFixed(1), 4.2, "#ffc93a");
    }
    return svg(`<circle cx="20" cy="20" r="17.5" fill="none" stroke="#e08fc6" stroke-width="1.6" stroke-dasharray="0.1 3.6" stroke-linecap="round"/>` + s);
  }

  // ---- little pieces of UI art -------------------------------------------------------------------
  // the title plate's ornament: a small round ruby with a sparkle that twinkles (see CSS .orn-twinkle)
  function ornament() {
    return svg(faceted("red", "round", PAL.pink, { id: "orn" }).replace(/<path d="M[\d.]+ [\d.]+ Q[^"]+" fill="#fff"\/>$/, "") +
      `<g class="orn-twinkle">${sparkle(30, 9, 6.5)}</g>`, "0 0 40 40");
  }
  // a sparkle used for the burst when gems clear and for the idle twinkle
  const twinkle = (fill) => svg(sparkle(20, 20, 18, fill || "#fff"));
  // the backdrop: a soft lilac sky scattered with flat sparkles (scenery may use a soft gradient)
  function backdropTile() {
    const stars = [[30, 40, 5, 0.75], [150, 20, 3.5, 0.6], [210, 110, 6, 0.7], [90, 150, 3, 0.55], [20, 200, 4, 0.6], [170, 220, 3, 0.5], [120, 80, 2.4, 0.5], [235, 250, 4.5, 0.65], [60, 250, 2.6, 0.5]];
    return svg(stars.map(([x, y, r, o]) => `<g opacity="${o}">${sparkle(x, y, r, "#fff")}</g>`).join(""), "0 0 260 280");
  }

  return { KINDS, NAMES, PAL, SETS, BIRTH, SHAPE_OF, DEFAULT_SET, url, markup, specialRing, ornament, twinkle, backdropTile, sparkle, svg };
})();
