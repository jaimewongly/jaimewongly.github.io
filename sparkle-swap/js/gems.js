// Sparkle Swap: ALL the art lives here (gems, sparkles, the title ornament, the backdrop).
// Swap a gem set by changing one word; the game only asks for GEMS.url(set, kind) and friends.
//
// Every gem is drawn in a 40-unit box in the house style: one warm-brown outline (#7a4e32, 2.2),
// round joins, flat fills. Gems are allowed a little flat facet shading and one white sparkle,
// because sparkly is the point (match3-game-brief.md). No gradients, no blur, no gloss.
//
// Colour-blind friendly: every kind has its own colour AND its own shape, and the shape for a
// kind is the same in every set.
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
  function ring(cx, cy, rx, ry, n, rot) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (rot || 0) + (i / n) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return pts;
  }

  // The seven cuts the game draws (Brilliant v2.1 and the Gem buddies, 2026-12-20): the classic "diamond" outline
  // (flat top, wide shoulders, pointed at the bottom), a square, an octagon, a rhombus, a trillion, a round and a hexagon.
  // (2026-12-27, Jaime: "delete those old Sparkle Swap drawings so they stop haunting us": the older cuts, the
  // round-2 brilliant and step patterns, the Royal and Pastel tones, the first cute-face set and the unpicked
  // special-gem looks are gone.)
  const ROUND = "M20 3.2 A16.8 16.8 0 1 1 19.99 3.2 Z", ROUNDED_SQUARE = "M11 4.5 H29 Q35.5 4.5 35.5 11 V29 Q35.5 35.5 29 35.5 H11 Q4.5 35.5 4.5 29 V11 Q4.5 4.5 11 4.5 Z";
  const SHAPES = {
    diamond: { pts: [[11, 6], [29, 6], [37.5, 15], [20, 36.5], [2.5, 15]], c: [20, 17], sp: [13, 10.5] },
    square12: { pts: [[4.5, 4.5], [35.5, 4.5], [35.5, 35.5], [4.5, 35.5]], path: ROUNDED_SQUARE, c: [20, 20], sp: [12, 12] }, // square steps inside a rounded outline
    octagon8: { pts: ring(20, 20, 17.8, 17.8, 8, Math.PI / 8), c: [20, 20], sp: [12.5, 12.5] },
    rhombus4: { pts: [[20, 2.5], [34.5, 20], [20, 37.5], [5.5, 20]], c: [20, 20], sp: [16.5, 13] },
    trillion3: { pts: [[20, 4], [37, 34], [3, 34]], c: [20, 24], sp: [17.5, 22] },
    round16: { pts: ring(20, 20, 16.8, 16.8, 10, 0), path: ROUND, c: [20, 20], sp: [13, 12.5] },
    hexagon6: { pts: [[11, 5], [29, 5], [37, 20], [29, 35], [11, 35], [3, 20]], c: [20, 20], sp: [12.5, 12.5] },
  };

  const outlinePath = (s) => s.path || P(s.pts);
  const scaleAbout = (pts, c, k, dy) => pts.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k + (dy || 0)]);
  // a 4-point sparkle star (inner detail: no outline)
  function sparkle(x, y, r, fill) {
    x = +x; y = +y; const k = r * 0.28;
    return `<path d="M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z" fill="${fill || "#fff"}"/>`;
  }

  // ---- cut gems ------------------------------------------------------------------------------
  // Each gem is a cut seen from the top, made of a few clean flat facet planes: the lit planes (top-left)
  // take the light tones, the planes facing away take the dark tones. Two patterns: the classic diamond
  // (diamondCut) and the simple cut (simpleCut: a lit side, a shaded side and a big flat table).
  const LIGHT = [-0.6, -0.8]; // light from the top-left
  const cen = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  function lit(pts, c) { // -1 (facing away) .. 1 (facing the light)
    const [mx, my] = cen(pts), dx = mx - c[0], dy = my - c[1], d = Math.hypot(dx, dy) || 1;
    return (dx * LIGHT[0] + dy * LIGHT[1]) / d;
  }
  const poly = (pts, fill) => `<path d="${P(pts)}" fill="${fill}" stroke="${fill}" stroke-width="0.35" stroke-linejoin="round"/>`;
  // thin seams between the facet planes, in the gem's own dark tone, so the cut reads at small sizes
  const seams = (list, t) => `<g fill="none" stroke="${t[3]}" stroke-width="0.55" stroke-linejoin="round" opacity="0.5">${list.map((q) => `<path d="${P(q)}"/>`).join("")}</g>`;

  // the classic diamond: a crown of five planes above the girdle line, a pavilion of four below it
  function diamondCut(s, t) {
    const [TL, TR, R, P, L] = s.pts, TM = [20, 6], A = [11.5, 15], B = [28.5, 15], M = [20, 15];
    const planes = [
      [[TL, L, A], 1], [[TL, A, TM], 0], [[TM, A, B], 0], [[TM, B, TR], 1], [[TR, B, R], 2],
      [[L, A, P], 2], [[A, M, P], 1], [[M, B, P], 3], [[B, R, P], 4],
    ];
    let f = "";
    for (const [q, i] of planes) f += poly(q, t[i]);
    // a lighter inner table so the top reads as a flat face
    f += poly([[17, 8.5], [23, 8.5], [24.6, 13.4], [15.4, 13.4]], t[0]);
    return f + seams(planes.map((x) => x[0]).concat([[L, R]]), t);
  }

  // v2.1 "simple" cut (Jaime: v2 had too many facet lines): just a lit side, a shaded side and a big
  // flat table, with a single seam round the table. Same shapes and colours as v2.
  function simpleCut(s, t, o) {
    const G = s.pts, n = G.length, c = s.c;
    let f = "";
    for (let i = 0; i < n; i++) {
      const tri = [c, G[i], G[(i + 1) % n]], v = lit(tri, c);
      if (v > 0.25) f += poly(tri, t[1]); else if (v < -0.3) f += poly(tri, t[3]);
    }
    const T = scaleAbout(G, c, (o && o.table) || 0.56, -0.4);
    f += poly(T, mix(t[0], t[1], 0.55)); // a softly lighter table that keeps the gem's own colour
    return f + seams([T], t);
  }

  // which cut each colour gets ("d" the diamond's crown and pavilion, "p" the simple lit and shaded cut); every
  // colour has its own outline, so the board reads without colour
  const CUTS = {
    v21: { blue: ["diamond", "d"], red: ["square12", "p"], green: ["octagon8", "p"], yellow: ["rhombus4", "p"], purple: ["trillion3", "p"], pink: ["round16", "p"], orange: ["hexagon6", "p"] },
  };
  // five flat tones per colour, lightest (the table) to darkest (planes facing away)
  const JEWEL = {
    blue:   ["#e6f3ff", "#a8d6ff", "#5aaaf6", "#2d78d4", "#1d539e"],
    red:    ["#ffdfe2", "#ff9ead", "#f2566c", "#c8324b", "#93203a"],
    green:  ["#d7f8e4", "#8fe6b4", "#3ec383", "#209560", "#136a44"],
    yellow: ["#fff7cf", "#ffe689", "#ffca38", "#e09f16", "#ae740d"],
    purple: ["#f0e2ff", "#caa8f6", "#9d67e1", "#7342b8", "#52288b"],
    pink:   ["#ffe6f3", "#ffb7db", "#ff80c0", "#de5a9f", "#ad3c79"],
    orange: ["#ffe9d1", "#ffc488", "#ff9a42", "#da6f15", "#a64f0c"],
  };
  const mix = (hex, to, k) => {
    const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    const ch = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
    return "#" + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
  };
  // v2 swaps the pink heart for a clear white round gem (cool lilac-grey planes so it shows on the light board)
  const JEWEL2 = Object.assign({}, JEWEL, { pink: ["#ffffff", "#f4f2fc", "#dddbef", "#b8b4d6", "#8f8ab5"] });

  function cutGem(kind, cuts, tones, id) {
    const [shapeName, pattern] = cuts[kind], s = SHAPES[shapeName], t = tones[kind];
    const clip = `cg-${id}-${kind}`;
    const facets = pattern === "d" ? diamondCut(s, t) : simpleCut(s, t, { table: shapeName === "trillion3" ? 0.44 : shapeName === "rhombus4" ? 0.48 : 0.52 });
    return `<defs><clipPath id="${clip}"><path d="${outlinePath(s)}"/></clipPath></defs>` +
      `<path d="${outlinePath(s)}" fill="${t[2]}"/>` +
      `<g clip-path="url(#${clip})">${facets}</g>` +
      `<path d="${outlinePath(s)}" fill="none" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"/>` +
      sparkle(s.sp[0], s.sp[1], 3.4);
  }

  // Art pass (2026-12-24, Jaime: "I kind of like the gems having faces"): Gem buddies are now the Brilliant
  // cuts (same outlines, same flat light and shade) with a little house face on the table.
  const BUDDY_CUTS = Object.assign({}, CUTS.v21, { blue: ["diamond", "p"] }); // the simple cut leaves the diamond's table clear for its face
  function buddy(kind) {
    const s = SHAPES[BUDDY_CUTS[kind][0]], cx = s.c[0], cy = s.c[1] + (kind === "purple" ? 0.4 : kind === "blue" ? 0.2 : 1), ck = kind === "purple" ? 6.8 : 7.6;
    // the cut gem without its big sparkle (it sat on the eyes); a smaller one goes up by the rim instead
    const gem = cutGem(kind, BUDDY_CUTS, JEWEL2, "bud").replace(/<path d="M[\d.]+ [\d.]+ Q[^"]+" fill="#fff"\/>$/, "");
    const sx = kind === "purple" ? 20 : s.c[0] + (s.sp[0] - s.c[0]) * 1.25, sy = kind === "purple" ? 13.5 : s.c[1] + (s.sp[1] - s.c[1]) * 1.25 - 0.6;
    return gem + sparkle(+sx.toFixed(1), +sy.toFixed(1), 2.3) +
      `<ellipse cx="${cx - ck}" cy="${cy + 3.4}" rx="2.5" ry="1.6" fill="#ffb0c0"/><ellipse cx="${cx + ck}" cy="${cy + 3.4}" rx="2.5" ry="1.6" fill="#ffb0c0"/>` +
      `<circle cx="${cx - 4.6}" cy="${cy}" r="1.7" fill="${INK}"/><circle cx="${cx + 4.6}" cy="${cy}" r="1.7" fill="${INK}"/>` +
      `<path d="M${cx - 1.8} ${cy + 2.6} q1.8 1.8 3.6 0" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`;
  }

  // Jaime kept two sets (2026-12-20): Brilliant (the v2.1 cut gems) and Gem buddies. The other cut
  // patterns stay in the code above (the style sheet, ornament and icons still use some of them).
  const SETS = {
    v21:     { name: "Brilliant", blurb: "Classic cut gems in bright jewel colours", draw: (k) => cutGem(k, CUTS.v21, JEWEL2, "b21") },
    faces:   { name: "Gem buddies", blurb: "The same cut gems with little faces", draw: (k) => buddy(k) },
  };
  const DEFAULT_SET = "faces"; // Gem buddies since the art pass (2026-12-24); Brilliant stays as the other set

  const svg = (inner, vb) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb || "0 0 40 40"}">${inner}</svg>`;
  const cache = new Map();
  function url(set, kind) {
    const key = set + "/" + kind;
    if (!cache.has(key)) cache.set(key, "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg((SETS[set] || SETS[DEFAULT_SET]).draw(kind))));
    return cache.get(key);
  }
  const markup = (set, kind) => svg((SETS[set] || SETS[DEFAULT_SET]).draw(kind));

  // ---- the three special gems (Jaime's picks, 2026-12-20): burst = the cute bomb, cross = gold arrowheads,
  // rainbow = the many-colour facet diamond in a rainbow ring (game.js SP_LOOK) ----
  // Each special is ONE drawing: the gem (scaled down about the centre) plus its decoration, all inside the
  // same 40 x 40 box and symmetric about its centre, so it can never sit off-centre on any browser.
  const shrink = (inner, k) => `<g transform="translate(20 20) scale(${k}) translate(-20 -20)">${inner}</g>`;
  const RAINBOW = ["#f2566c", "#ff9a42", "#ffca38", "#3ec383", "#5aaaf6", "#9d67e1", "#ff80c0"];
  const SPECIAL_LOOKS = {
    // starry gem, C "cute bomb" (Jaime's pick, 2026-12-20): a round bomb in the gem's own colour, the gem
    // on its tummy, a lit fuse on top. Needs the kind for its colour, so it takes (gem, kind).
    bomb: (gem, kind) => {
      const t = (JEWEL2[kind] || JEWEL2.red), fuse = "M24.4 8.6 C26 4.6 29.4 3.6 31.4 5.2";
      let sp = ""; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 4, q = i % 2 ? 1.85 : 4.4; sp += (i ? "L" : "M") + (33 + Math.cos(a) * q).toFixed(2) + " " + (4.6 + Math.sin(a) * q).toFixed(2); }
      return `<path d="${fuse}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="${fuse}" fill="none" stroke="#e8c48a" stroke-width="1.6" stroke-linecap="round"/>` +
        `<rect x="19.6" y="7.4" width="7" height="4.4" rx="1.2" transform="rotate(30 23 9.6)" fill="#9aa3b5" stroke="${INK}" stroke-width="1.3"/>` +
        `<circle cx="19" cy="23" r="14.4" fill="${t[3]}" stroke="${INK}" stroke-width="2"/><circle cx="19" cy="23" r="11.4" fill="${t[2]}"/>` +
        `<path d="M10.6 17.4c1.4-3 3.8-4.8 6.8-5.4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.85"/>` +
        `<g transform="translate(19 24) scale(0.5) translate(-20 -20)">${gem}</g>` +
        `<path d="${sp}Z" fill="#ffd25a" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/><circle cx="33" cy="4.6" r="1.3" fill="#ff7a3d"/>`;
    },
    // cross gem, B: four gold arrowheads pointing out along the row and the column
    crossB: (gem) => shrink(gem, 0.7) + [0, 90, 180, 270].map((a) => `<path d="M20 0.8 L25.4 6.8 H14.6 Z" fill="#ffd25a" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round" transform="rotate(${a} 20 20)"/>`).join(""),
  };
  // ---- super rainbow (Jaime: the clear diamond looked "a little dull"; lean into super rainbow) ----
  // a ring of the seven colours; o.R / o.r its outer and inner size, o.inner the disc inside it
  function rbRing(o) {
    const R = o.R || 18.6, r = o.r || 14.2;
    const pt = (a, q) => `${(20 + Math.cos(a) * q).toFixed(2)} ${(20 + Math.sin(a) * q).toFixed(2)}`;
    let f = "";
    for (let i = 0; i < 7; i++) {
      const a0 = -Math.PI / 2 + (i / 7) * Math.PI * 2, a1 = -Math.PI / 2 + ((i + 1) / 7) * Math.PI * 2;
      f += `<path d="M${pt(a0, R)} A${R} ${R} 0 0 1 ${pt(a1, R)} L${pt(a1, r)} A${r} ${r} 0 0 0 ${pt(a0, r)} Z" fill="${(o.cols || RAINBOW)[i]}"/>`;
    }
    if (o.shine) f += `<path d="M${pt(-2.5, (R + r) / 2)} A${(R + r) / 2} ${(R + r) / 2} 0 0 1 ${pt(-1.75, (R + r) / 2)}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>`;
    return f + `<circle cx="20" cy="20" r="${R}" fill="none" stroke="${INK}" stroke-width="1.5"/><circle cx="20" cy="20" r="${r}" fill="${o.inner || "#fffaf3"}" stroke="${INK}" stroke-width="1.3"/>`;
  }
  // the classic diamond with every facet a different colour of the rainbow
  function facetDiamond(o) {
    const [TL, TR, R, PT, L] = [[11, 7], [29, 7], [37.5, 16], [20, 37.5], [2.5, 16]];
    const TM = [20, 7], A = [11.5, 16], B = [28.5, 16], M = [20, 16];
    const planes = [[TL, L, A], [TL, A, TM], [TM, A, B], [TM, B, TR], [TR, B, R], [L, A, PT], [A, M, PT], [M, B, PT], [B, R, PT]];
    const col = o.bold ? ["#ff4f6d", "#ff9a2e", "#ffd23a", "#36c97e", "#3f9cff", "#9a5cf0", "#ff6ec2", "#3f9cff", "#36c97e"]
      : ["#f2566c", "#ff9a42", "#ffca38", "#3ec383", "#5aaaf6", "#9d67e1", "#ff80c0", "#5aaaf6", "#3ec383"];
    let f = planes.map((q, n) => poly(q, n < 5 ? mix(col[n], "#ffffff", o.bold ? 0.12 : 0.22) : col[n])).join("");
    f += `<g fill="none" stroke="${INK}" stroke-width="0.7" opacity="0.5">${planes.map((q) => `<path d="${P(q)}"/>`).join("")}</g>`;
    return f + `<path d="${P([TL, TR, R, PT, L])}" fill="none" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>` + sparkle(15, 11, o.bold ? 3.8 : 3.2);
  }
  // D: the many-colour facet diamond in the ring
  const SUPER = {
    // Jaime's pick (2026-12-20), with the inside of the ring left clear so the board square shows through
    rainbowD: () => rbRing({ inner: "none" }) + shrink(facetDiamond({}), 0.66),
  };
  // one special gem as a data URL: look = bomb / crossB (need set + kind) or rainbowD
  const spCache = new Map();
  function specialGemUrl(look, set, kind) {
    const key = look + "/" + set + "/" + kind;
    if (!spCache.has(key)) {
      const body = SUPER[look] ? SUPER[look]()
        : SPECIAL_LOOKS[look]((SETS[set] || SETS[DEFAULT_SET]).draw(kind), kind);
      spCache.set(key, "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(body)));
    }
    return spCache.get(key);
  }

  // ---- little pieces of UI art -------------------------------------------------------------------
  // the title plate's ornament: a small blue round brilliant with a sparkle that twinkles (see CSS .orn-twinkle)
  function ornament() {
    // the blue classic diamond, gently swaying, with a twinkle that comes and goes
    return svg(`<g class="orn-gem">${cutGem("blue", CUTS.v21, JEWEL2, "orn").replace(/<path d="M[\d.]+ [\d.]+ Q[^"]+" fill="#fff"\/>$/, "")}</g>` +
      `<g class="orn-twinkle">${sparkle(31, 7, 6.5)}</g>`, "0 0 40 40");
  }
  // a sparkle used for the burst when gems clear and for the idle twinkle
  const twinkle = (fill) => svg(sparkle(20, 20, 18, fill || "#fff"));
  // the backdrop: a soft lilac sky scattered with flat sparkles (scenery may use a soft gradient)
  function backdropTile() {
    // a starry night: tiny sparkles and dots on a 260 x 280 repeat. Kept small (no outlined gems any more),
    // so nothing half-hidden behind a card or cut at the screen edge reads as a stray shape (hub review 2026-12-20).
    const stars = [[30, 40, 3, 0.7], [150, 20, 2.4, 0.55], [210, 110, 3.2, 0.65], [90, 150, 2.2, 0.5], [20, 200, 2.6, 0.55], [170, 220, 2.2, 0.5], [120, 80, 2, 0.5], [235, 250, 2.8, 0.6], [60, 250, 2, 0.5]];
    const dots = [[70, 30], [200, 60], [40, 120], [140, 130], [240, 180], [100, 210], [190, 270], [10, 270]];
    return svg(
      dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff" opacity="0.7"/>`).join("") +
      stars.map(([x, y, r, o]) => `<g opacity="${o}">${sparkle(x, y, r, "#fff")}</g>`).join(""), "0 0 260 280");
  }
  // the jewellery-box lining along the bottom of the screen: soft scallops with a stitched edge
  function scallops() {
    // Midnight lining: deep navy velvet, a soft lilac edge and a gold stitch
    return svg(`<path d="M0 30 V14 a10 10 0 0 1 20 0 a10 10 0 0 1 20 0 a10 10 0 0 1 20 0 a10 10 0 0 1 20 0 V30 Z" fill="#191d4c"/>` +
      `<path d="M0 14 a10 10 0 0 1 20 0 a10 10 0 0 1 20 0 a10 10 0 0 1 20 0 a10 10 0 0 1 20 0" fill="none" stroke="#b9a7f0" stroke-width="2.2"/>` +
      `<path d="M4 18 a6 6 0 0 1 12 0 M24 18 a6 6 0 0 1 12 0 M44 18 a6 6 0 0 1 12 0 M64 18 a6 6 0 0 1 12 0" fill="none" stroke="#ffd25a" stroke-width="1.5" stroke-dasharray="1.6 2.4" stroke-linecap="round"/>` +
      `<circle cx="20" cy="22" r="1.3" fill="#ffd25a"/><circle cx="60" cy="22" r="1.3" fill="#ffd25a"/>`, "0 0 80 30");
  }



  // ---- house icons (no emojis in the game UI; Jaime, 2026-12-20) ----------------------------------
  // 24-unit drawings: flat fills, the house brown outline, round joins. icon(name) returns inline svg.
  const IW = 1.7;
  const st = `stroke="${INK}" stroke-width="${IW}" stroke-linejoin="round" stroke-linecap="round"`;
  function starPath(cx, cy, R, r) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R;
      d += (i ? " L" : "M") + (cx + Math.cos(a) * rr).toFixed(2) + " " + (cy + Math.sin(a) * rr).toFixed(2);
    }
    return d + " Z";
  }
  const ICON_ART = {
    // Relax: a five-petal flower
    flower: () => [0, 1, 2, 3, 4].map((i) => `<ellipse cx="12" cy="6.6" rx="3.6" ry="4.6" fill="#ffb3d4" ${st} transform="rotate(${i * 72} 12 12.4)"/>`).join("") +
      `<circle cx="12" cy="12.4" r="3.3" fill="#ffd86b" ${st}/>`,
    // Levels: a rounded star
    star: () => `<path d="${starPath(12, 12.8, 10, 4.6)}" fill="#ffd25a" ${st}/>`,
    starOff: () => `<path d="${starPath(12, 12.8, 10, 4.6)}" fill="#efe4dc" ${st}/>`,
    // Daily: a little calendar page with a heart on it
    calendar: () => `<rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="#fffaf3" ${st}/>` +
      `<path d="M3.5 10 V8 a3 3 0 0 1 3 -3 h11 a3 3 0 0 1 3 3 V10 Z" fill="#ff9fc8" ${st}/>` +
      `<path d="M8 3 V6.8 M16 3 V6.8" fill="none" ${st}/>` +
      `<path d="M12 17.6 c-2.6 -1.7 -3.6 -2.8 -3.6 -4 a1.8 1.8 0 0 1 3.6 -0.6 a1.8 1.8 0 0 1 3.6 0.6 c0 1.2 -1 2.3 -3.6 4 Z" fill="#f2566c" stroke="none"/>`,
    // New board / start over: a round arrow
    refresh: () => `<path d="M19 12 a7 7 0 1 1 -2.2 -5.1" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>` +
      `<path d="M18.6 3.2 L18.4 8.2 L13.6 7.6 Z" fill="${INK}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`,
    // Hint (the house hint icon): a light bulb with three little rays that pulse
    bulb: () => `<g class="rays"><path d="M12 1.6 V3.4 M4.6 4.8 L5.9 6.1 M19.4 4.8 L18.1 6.1 M2.4 11.4 H4.1 M21.6 11.4 H19.9" fill="none" stroke="#e7a51e" stroke-width="1.7" stroke-linecap="round"/></g>` +
      `<path d="M12 5.2 a6.2 6.2 0 0 0 -3.7 11.2 c0.6 0.5 0.9 1.1 0.9 1.8 h5.6 c0 -0.7 0.3 -1.3 0.9 -1.8 A6.2 6.2 0 0 0 12 5.2 Z" fill="#ffe27a" ${st}/>` +
      `<path d="M9.2 18.2 h5.6 v1.6 a2 2 0 0 1 -2 2 h-1.6 a2 2 0 0 1 -2 -2 Z" fill="#cdb8e6" ${st}/>` +
      `<path d="M10 10.2 q-0.2 -2 1.8 -2.6" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`,
    // Sound: a speaker with two waves
    sound: () => `<path d="M3.5 9.2 h3.6 l5 -4.2 v14 l-5 -4.2 h-3.6 Z" fill="#cdb8e6" ${st}/>` +
      `<path d="M15.6 9.2 q1.8 2.8 0 5.6 M18.4 6.8 q3.4 5.2 0 10.4" fill="none" ${st}/>`,
    // sparkly gems, milestones: a four-point sparkle
    sparkle: () => `<path d="M12 2 Q13.4 10.6 22 12 Q13.4 13.4 12 22 Q10.6 13.4 2 12 Q10.6 10.6 12 2 Z" fill="#ffd25a" ${st}/>`,
    // the how-to-play demo's "tap here": a fingertip dot with a ring
    tap: () => `<circle cx="12" cy="12" r="9.5" fill="none" stroke="#b4569a" stroke-width="1.6" opacity="0.6"/><circle cx="12" cy="12" r="5.2" fill="#ffb3d4" ${st}/>`,
    // back to the arcade: a little arcade cabinet (the house icon, drawn the same as in house-icons.js)
    arcade: () => `<path d="M6.2 2.8h11.6v18.4H6.2Z" fill="#ff9fb2" ${st}/><path d="M6.2 2.8h11.6v3.4H6.2Z" fill="#ffd45e" ${st}/>` +
      `<path d="M8.4 8h7.2v5.4H8.4Z" fill="#8fc6f0" ${st}/><path d="M6.2 15.6h11.6M10 17.6v-2" fill="none" ${st}/>` +
      `<circle cx="10" cy="17.8" r="1.3" fill="#ff7a6b" ${st}/><circle cx="14.2" cy="18.2" r="1" fill="#ffd45e" ${st}/>`,
    chevron: () => `<path d="M6.5 9.5 L12 15 L17.5 9.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    arrow: () => `<path d="M4.5 12 H18.5 M13 6.5 L18.5 12 L13 17.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    check: () => `<path d="M6 12.5 L10.2 16.6 L18 8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  };
  const icon = (name, cls) => `<svg class="ic ic-${name}${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICON_ART[name]()}</svg>`;
  const iconUrl = (name) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${ICON_ART[name]()}</svg>`);

  return { specialGemUrl, icon, iconUrl, KINDS, NAMES, PAL, JEWEL, CUTS, SETS, DEFAULT_SET, url, markup, ornament, twinkle, backdropTile, scallops, sparkle, svg };
})();
