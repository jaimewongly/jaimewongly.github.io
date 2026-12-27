/* Cozy Arcade rooms: the Conservatory by the Windmill (room.html?b=conservatory). Unlisted (Jaime, 2026-12-26 night).
 *
 * Jaime: "maybe we should have gone with a... conservatory instead of a garden. That would be so stunning", and the
 * Studio Ghibli direction: "whimsical, lots of detail, beautiful things", less kid-ish. Drawn in the REFINED look
 * from the start (REFINED.md in the hub notes; room-cottage2.js is the worked example).
 *
 * A Victorian glass house: an iron frame with arched panes over a low knee wall, a glass roof, a tiled floor, lush
 * plants, a wicker chair with a plushie, a little tea table, and a potting bench.
 *
 * The games, each with a nod:
 *   Tile Garden       the floor tiles (the first pick is a tile with a flower in the middle)
 *   Carrot Patch      the potting bench: seed trays of carrot tops and seedlings, and a watering can
 *   Lantern Festival  the paper lanterns hanging from the roof (the lanterns' first pick)
 *   Beetle Match      beetles you have found visiting the leaves (read only: finds only, no counts)
 *
 * Movement (all off with reduced motion): leaves stir, lanterns sway, the light drifts, rain runs down the glass
 * (the weather slot), steam from the teapot.
 *
 * Scene: 390 x 600, a front view. The knee wall meets the floor at y 420. The light comes from the upper left. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK;
  const S = (w = 2.2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const W = 390, H = 600, FLOOR = 420, EAVE = 96, KNEE = 336;
  const SUN = "#fff3d6", DIM = "#3a2a1a";
  const g = (x, y, k, s) => `<g transform="translate(${x} ${y})${k === 1 ? "" : ` scale(${k})`}">${s}</g>`;
  const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, "");
  // contact shadows: the shared refined helper (rooms.js rooms8), with the same look drawn here if it is missing
  const contact = (cx, cy, rx, ry) => R.refined ? R.refined.contactShadow({ cx, cy, rx, ry }) : `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#5a3e2a" opacity=".16"/>`;
  const G1 = "#4f7a45", G2 = "#6e9a52", G3 = "#97b872", G4 = "#5d8a50", GD = "#3f6338";

  // ---------- options ----------
  // the iron frame: a base, its shade, its light edge
  const FRAMES = [
    { id: "verdigris", name: "Verdigris", a: "#7fa39a", b: "#5f8279", c: "#a3c2b8" },
    { id: "white", name: "Painted White", a: "#ece6d8", b: "#c9c1ae", c: "#faf6ec" },
    { id: "sage", name: "Sage Green", a: "#9aa886", b: "#7b8a68", c: "#b9c4a6" },
    { id: "iron", name: "Black Iron", a: "#4a4a48", b: "#33332f", c: "#6a6a66" },
    { id: "cream", name: "Cream and Brass", a: "#e6d5b0", b: "#c9a050", c: "#f4e8cc" },   // b: brass trim (picky run1)
  ];
  const PLANTS = [
    { id: "classic", name: "Palm and Citrus" },
    { id: "fernery", name: "Fernery" },
    { id: "tropical", name: "Monstera and Orchids" },
    { id: "lemons", name: "Lemon Trees" },
  ];
  const TILES = [
    { id: "garden", name: "Tile Garden", a: "#e2d4b4", b: "#a86a4c", c: "#4f6688", d: "#c9a050" },
    { id: "terracotta", name: "Terracotta", a: "#c47a52", b: "#a8603e", c: "#d89a70", d: "#e6c49a" },
    { id: "slate", name: "Slate and Cream", a: "#e8dfca", b: "#5a6470", c: "#8a96a0", d: "#c9bfa6" },
    { id: "green", name: "Green Glaze", a: "#e6dcc0", b: "#5d8a6a", c: "#3f6a55", d: "#c9a050" },
    { id: "rose", name: "Dusty Rose", a: "#ecdcc8", b: "#b87a6e", c: "#8a5a5a", d: "#d9b878" },
  ];
  const CHAIRS = [
    { id: "peacock", name: "Peacock Chair" },
    { id: "wicker", name: "Wicker Armchair" },
    { id: "bistro", name: "Iron Bistro Chair" },
    { id: "rocker", name: "Rocking Chair" },
  ];
  const CUSHIONS = [
    { id: "madder", name: "Madder", a: "#c98478", b: "#a86a5c" },
    { id: "indigo", name: "Indigo", a: "#4f6688", b: "#3e5270" },
    { id: "mustard", name: "Mustard", a: "#d4a843", b: "#b08a30" },
    { id: "moss", name: "Moss", a: "#7d8f55", b: "#65763f" },
    { id: "linen", name: "Linen", a: "#efe4cc", b: "#d2c3a0" },
  ];
  const SETTINGS = [
    { id: "tea", name: "Tea for Two" },
    { id: "cake", name: "Cake Stand" },
    { id: "citrus", name: "Bowl of Oranges" },
    { id: "books", name: "Books and Spectacles" },
    { id: "posy", name: "A Little Posy" },
    { id: "choc", name: "Chocolate Fountain" },
  ];
  const LANTERNS = [
    { id: "paper", name: "Paper Lanterns" },
    { id: "brass", name: "Brass Lanterns" },
    { id: "globes", name: "Glass Terrariums" },
    { id: "star", name: "Star Lanterns" },
    { id: "lotus", name: "Lotus Lanterns" },
    { id: "none", name: "No Lanterns" },
  ];
  const STUFFIES = [
    { id: "lion", name: "Lion" }, { id: "baba", name: "Baba" }, { id: "jingles", name: "Jingles" },
    { id: "cheese", name: "Cheese" }, { id: "skunky", name: "Skunky" }, { id: "snowpig", name: "Snowball" },
  ];
  // the knee wall under the glass
  const WALLS = [
    { id: "brick", name: "Old Brick", a: "#b8735a", b: "#9a5a44", c: "#d0957a" },
    { id: "stone", name: "Pale Stone", a: "#d6cbb2", b: "#b5a88a", c: "#e8dfca" },
    { id: "tile", name: "Green Tile", a: "#7f9f86", b: "#62826a", c: "#a3bfa8" },
    { id: "panel", name: "Painted Panels", a: "#c9d0b4", b: "#a7b090", c: "#dde2cc" },
  ];
  const WEATHER = [
    { id: "sun", name: "Sunny" },
    { id: "rain", name: "Soft Rain" },
    { id: "dusk", name: "Evening" },
  ];

  // ---------- plants (each drawn with its foot at 0,0) ----------
  const leafP = (l, w) => `M0,0 C${w},${-l * .3} ${w},${-l * .75} 0,${-l} C${-w},${-l * .75} ${-w},${-l * .3} 0,0Z`;
  const leaf = (x, y, r, l, w, f, cls = "") => `<g transform="translate(${x} ${y}) rotate(${r})"><path class="${cls}" d="${leafP(l, w)}" fill="${f}" ${S(1.4)}/><path d="M0,-2 V${-l + 3}" stroke="${GD}" stroke-opacity=".5" stroke-width="1.1"/></g>`;
  // a pot: terracotta, a rim; w wide, h tall, foot at 0
  // a pot: an overhanging lip (shadow under it), a body with a light side and a shade side, a foot band at the base;
  // clay pots get a faint salt bloom under the lip, glazed ones (glaze true) a long highlight
  const pot = (w, h, f = "#b87048", rim = "#c98a5a", glaze = false) => {
    const t = w / 2, b = t - 5;
    return `<path d="M${-t},${-h} L${-b},0 H${b} L${t},${-h}Z" fill="${f}" ${S(1.8)}/>` +
      `<path d="M${t - 1},${-h} L${b - .5},-1 L${b - 7},-1 L${t - 8},${-h}Z" fill="${DIM}" opacity=".16"/><path d="M${-t + 4},${-h + 2} L${-b + 3},-2" stroke="#fff3d6" stroke-opacity="${glaze ? .5 : .22}" stroke-width="${glaze ? 3 : 2}" stroke-linecap="round"/>` +
      `<path d="M${-b - .6},-5 H${b + .6}" stroke="${DIM}" stroke-opacity=".22" stroke-width="2.4"/>` +
      (glaze ? "" : `<path d="M${-t + 3},${-h + 4} Q0,${-h + 6} ${t - 3},${-h + 4}" fill="none" stroke="#efe0c4" stroke-opacity=".35" stroke-width="1.6"/>`) +
      `<path d="M${-t + 1},${-h + 1.5} H${t - 1}" stroke="${DIM}" stroke-opacity=".3" stroke-width="2.4"/>` +
      `<rect x="${-t - 3}" y="${-h - 8}" width="${w + 6}" height="9" rx="2" fill="${rim}" ${S(1.6)}/><path d="M${-t - 1.5},${-h - 6} H${t + 1.5}" stroke="#fff3d6" stroke-opacity=".35" stroke-width="1.4"/>`;
  };
  // ---------- foliage helpers: real leaves, never round blobs (Jaime hates circle foliage) ----------
  // leafy(cx, cy, rx, ry, fill, seed, dark): a far tree or bush as an uneven outline of pointed leaf tips
  // bush(x, y, r, seed, dusk): a garden bush with depth: a dark back mass, the main mass, a shaded underside, two lit
  // masses on the sun (upper left) side with leaf strokes, and a few single lit leaves on the edge. Never a flat blob.
  function bush(x, y, r, seed, dusk) {
    const t = dusk ? ["#3c4834", "#4f5e46", "#62704f", "#7d8a62"] : ["#3c5f36", "#4f7a45", "#679253", "#8fb46c"];
    const lf = (lx, ly, ang, l, c) => `<path d="M0,0 C${(l * .3).toFixed(1)},${(-l * .3).toFixed(1)} ${(l * .7).toFixed(1)},${(-l * .3).toFixed(1)} ${l.toFixed(1)},0 C${(l * .7).toFixed(1)},${(l * .3).toFixed(1)} ${(l * .3).toFixed(1)},${(l * .3).toFixed(1)} 0,0Z" transform="translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(${ang.toFixed(0)})" fill="${c}"/>`;
    // the silhouette (leaf-tipped, never round), with a darker back mass to its right for depth
    let s = leafy(x + r * .3, y + r * .05, r * .85, r * .78, t[0], seed + 11) + leafy(x, y, r, r * .9, t[1], seed);
    // leaves all over it, pointing outward: shade tones low and right, mid tones in the middle, lit tones upper left
    let k = seed * 97 + 13;
    const rnd = () => (k = (k * 9301 + 49297) % 233280) / 233280;
    const n = Math.round(r * 1.5);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * .82, lx = x + Math.cos(a) * r * d, ly = y + Math.sin(a) * r * .88 * d;
      const light = -(Math.cos(a) * .7 + Math.sin(a) * .7) * d + (rnd() - .5) * .5;
      const c = light > .35 ? t[3] : light > -.05 ? t[2] : light > -.4 ? t[1] : t[0];
      s += lf(lx, ly, a * 57.3 + (rnd() - .5) * 50, Math.max(6, r * (.2 + rnd() * .1)), c);
    }
    // (no separate ground arc: it floated under the bushes as a stray grey line)
    return s;
  }
  function leafy(cx, cy, rx, ry, fill, seed = 1, dark) {
    const n = Math.max(9, Math.round((rx + ry) / 3)), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, wob = 1 + .12 * Math.sin(i * 2.7 + seed * 1.9) + .06 * Math.cos(i * 5.1 + seed);
      pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob * (Math.sin(a) > .55 ? .86 : 1)]);
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      d += ` Q${(mx + (cx - mx) * .16).toFixed(1)},${(my + (cy - my) * .16).toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}`;
    }
    let s = `<path d="${d}Z" fill="${fill}"/>`;
    if (dark) for (let i = 0; i < Math.round(n / 3); i++) {
      const a = i * 2.39 + seed, r = .55 * Math.sqrt((i + .5) / (n / 3)), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      s += `<path d="M${x.toFixed(1)},${y.toFixed(1)} q${(rx * .12).toFixed(1)},${(-ry * .14).toFixed(1)} ${(rx * .24).toFixed(1)},${(-ry * .05).toFixed(1)}" fill="none" stroke="${dark}" stroke-width="${Math.max(1, rx / 14).toFixed(1)}" stroke-linecap="round"/>`;
    }
    return s;
  }
  // a leaf cluster: many small pointed leaves around (cx, cy), the back ones darker, each pointing outward;
  // r its reach, n how many, sz the leaf length
  function cluster(cx, cy, r, n, sz, seed = 0, cols = [G1, G4, G2, G3]) {
    let back = "", front = "";
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, d = r * Math.sqrt((i + .6) / n), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .85;
      const rot = (a * 180 / Math.PI) + 90 + Math.sin(i * 3.1) * 25, l = sz * (.8 + .4 * ((i * 7) % 5) / 5);
      const lf = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"><path d="${leafP(l, l * .3)}" fill="${cols[(i * 3) % 4]}" ${S(1)}/><path d="M0,-1.5 V${(-l + 2.5).toFixed(1)}" stroke="${GD}" stroke-opacity=".35" stroke-width=".9"/></g>`;
      if (i < n * .45) back += lf; else front += lf;
    }
    return back + front;
  }
  // a fern frond along +x, then turned by a: an arching rib with PAIRED leaflets that taper to the tip
  function fernFrond(len, a) {
    const P0 = [0, 0], P1 = [len * .5, -len * .2], P2 = [len, len * .12];
    const at = (t) => [(1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
    const tan = (t) => Math.atan2(2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]));
    let lo = "", hi = "";
    const n = Math.max(7, Math.round(len / 6));
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), [x, y] = at(t), th = tan(t) * 180 / Math.PI, l = (len * .2) * (1 - t * .8) + 2.5, w = l * .32;
      lo += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(th + 90 + 58).toFixed(0)})"><path d="${leafP(l, w)}" fill="${G4}"/></g>`;
      hi += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(th + 90 - 58).toFixed(0)})"><path d="${leafP(l, w)}" fill="${i % 2 ? G2 : G3}"/></g>`;
    }
    const tip = at(.98);
    return `<g transform="rotate(${a})">${lo}<path d="M0,0 Q${P1[0].toFixed(1)},${P1[1].toFixed(1)} ${tip[0].toFixed(1)},${tip[1].toFixed(1)}" fill="none" stroke="${GD}" stroke-width="1.6"/>${hi}</g>`;
  }
  // the citrus tree: a trunk that forks into limbs, leaf clusters on each, fruit hanging on little stems among them
  const citrusTree = (fruit, A) => {
    const limbs = `<path d="M0,-44 C-2,-80 2,-104 0,-118 M0,-104 C-10,-114 -22,-122 -30,-134 M0,-112 C10,-124 22,-132 30,-140 M0,-118 C-2,-136 2,-152 4,-166 M-18,-122 C-26,-118 -34,-114 -40,-108 M16,-126 C26,-122 34,-116 38,-110" fill="none" stroke="#6a4a34" stroke-width="4" stroke-linecap="round"/><path d="M-3,-46 C-4,-80 0,-102 -2,-114" fill="none" stroke="#8a6a4a" stroke-width="1.4"/>`;
    const C = [[-28, -140, 22, 34], [28, -146, 22, 34], [2, -170, 24, 38], [-38, -112, 16, 22], [36, -114, 16, 22], [0, -134, 20, 28]];
    const fr = [[-24, -126], [20, -132], [36, -104], [-38, -100], [8, -150], [-8, -116]].map(([x, y]) => `<path d="M${x},${y - 9} V${y - 6}" stroke="#6a4a34" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="6.5" fill="${fruit}" ${S(1.3)}/><path d="M${x - 3},${y - 2.5} a3.5,3.5 0 0 1 3.5,-2" fill="none" stroke="#fff3d6" stroke-opacity=".65" stroke-width="1.4"/>` + leaf(x + 2, y - 8, 50, 8, 3, G2));
    return contact(0, 2, 30, 5) + limbs + `<g class="${A}cv-sway">` + C.slice(0, 3).map(([x, y, r, n], i) => cluster(x, y, r, n, 15, i)).join("") + fr.slice(0, 3).join("") +
      C.slice(3).map(([x, y, r, n], i) => cluster(x, y, r, n, 14, i + 4)).join("") + fr.slice(3).join("") + `</g>` + g(0, 0, 1, pot(50, 42, "#d9cdb2", "#e8dfca"));
  };
  // a palm frond: a curved rib with leaflets
  function frond(len, ang, A) {
    // an arching rib; broad leaflets hang from both sides (a kentia palm)
    const pt = (t) => [len * .55 * Math.sin(t * Math.PI * .8), -len * (t - .35 * t * t)];
    let lo = "", hi = "";
    for (let i = 1; i <= 9; i++) {
      const t = i / 10, [x, y] = pt(t), l = 34 * (1 - t * .45);
      lo += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${-150 + t * 30})"><path d="${leafP(l, l * .2)}" fill="${G1}"/></g>`;
      hi += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${150 - t * 50})"><path d="${leafP(l, l * .2)}" fill="${i % 2 ? G2 : G3}"/><path d="M0,-2 V${(-l + 4).toFixed(1)}" stroke="${GD}" stroke-opacity=".35" stroke-width="1"/></g>`;
    }
    const d = [0, .25, .5, .75, 1].map(pt).map((q) => q.map((n) => n.toFixed(1)).join(",")).join(" L");
    return `<g transform="rotate(${ang})">${lo}<path d="M${d}" fill="none" stroke="${GD}" stroke-width="2"/>${hi}</g>`;
  }
  const palm = (A) => contact(0, 2, 34, 5) + `<g class="${A}cv-sway" transform="translate(0 -96)">` + [[-74, 110], [-44, 140], [-16, 156], [12, 150], [40, 124], [66, 100], [-98, 84]].map(([a, l]) => frond(l, a, A)).join("") + `</g>` +
    `<path d="M-3,-40 C-6,-70 -4,-100 -2,-120 M3,-40 C3,-70 4,-100 2,-120" stroke="#7a5a3e" stroke-width="3"/>` + g(0, 0, 1, pot(56, 46));
  // a fern growing in its pot: every frond springs from the soil in the pot's mouth. The back fronds rise and arch
  // out behind, then the pot, then the soil, then the front fronds spill over the rim (so it reads as IN the pot).
  // mouth: the soil line's y; half: half the mouth's width; len: the longest frond
  const fernCrown = (mouth, half, len, A) => {
    const back = [[-128, 1], [-104, .96], [-84, 1], [-62, .94], [-40, .9], [-150, .86], [-20, .82]];
    const front = [[-172, .78], [-8, .78], [-116, .7], [-70, .72], [-160, .62], [-22, .62]];
    const at = (i, n) => (n < 2 ? 0 : -half * .6 + (half * 1.2) * i / (n - 1));
    return {
      back: `<g class="${A}cv-sway" transform="translate(0 ${mouth})">` + back.map(([a, k], i) => `<g transform="translate(${at(i % 4, 4).toFixed(1)} 0)">${fernFrond(len * k, a)}</g>`).join("") + `</g>`,
      front: `<ellipse cx="0" cy="${mouth}" rx="${half}" ry="${(half * .22).toFixed(1)}" fill="#6a4a34" ${S(1.3)}/>` +
        `<g class="${A}cv-sway" transform="translate(0 ${mouth})">` + front.map(([a, k], i) => `<g transform="translate(${at(i % 3, 3).toFixed(1)} 0)">${fernFrond(len * k, a)}</g>`).join("") + `</g>`,
    };
  };
  // the big sword fern, in a terracotta pot raised on a little slatted wooden plant stand
  const treeFern = (A) => {
    const c = fernCrown(-90, 22, 104, A);
    return contact(0, 2, 32, 5) + `<path d="M-24,0 L-20,-40 M24,0 L20,-40" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-24,0 L-20,-40 M24,0 L20,-40" stroke="#8a5f3e" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M-22,-16 H22" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-22,-16 H22" stroke="#a87a50" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="-30" y="-44" width="60" height="6" rx="2" fill="#a87a50" ${S(1.6)}/>` + c.back + g(0, -44, 1, pot(50, 38)) + c.front;
  };
  // a Boston fern in a brass planter on iron legs
  const bostonFern = (A) => {
    const c = fernCrown(-57, 24, 74, A);
    return contact(0, 41, 30, 4) + `<path d="M-18,-2 L-22,40 M18,-2 L22,40 M0,-2 V40" stroke="#4a4a48" stroke-width="2.6"/><path d="M-20,20 H20" stroke="#4a4a48" stroke-width="1.8"/>` +
      c.back + `<path d="M-26,-50 H26 L22,-2 H-22Z" fill="#c9a050" ${S(1.6)}/><path d="M18,-48 L15,-4 H20 L23,-48Z" fill="${DIM}" opacity=".16"/><path d="M-30,-58 H30 V-48 H-30Z" fill="#a8823a" ${S(1.4)}/>` +
      `<path d="M-22,-28 H22" stroke="#a8823a" stroke-width="1.6"/>` + c.front;
  };
  const monstera = (A) => {
    // (picky run1: the leaves were circle blobs) a real monstera leaf: a heart-shaped blade with its base notch, deep
    // wedge splits cut in from the edge toward the midrib on both sides, and the midrib and side veins
    const MPATH = (() => {
      const P = (phi, f = 1) => [30 * f * Math.cos(phi * Math.PI / 180), -30 + 31 * f * Math.sin(phi * Math.PI / 180)];
      const slits = [52, 20, -12, -44], right = [];
      for (let phi = 84; phi >= -90; phi -= 4) {
        const sl = slits.find((q) => Math.abs(phi - q) < 6);
        if (sl !== undefined) { if (phi - sl >= 2) right.push(P(sl + 6), P(sl + 1.5, .38), P(sl - 1.5, .38), P(sl - 6)); continue; }
        right.push(P(phi));
      }
      const left = right.slice(0, -1).reverse().map(([x, y]) => [-x, y]);
      return "M0,-5 " + right.concat(left).map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join(" ") + "Z";
    })();
    const mleaf = (x, y, r, k) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="${MPATH}" fill="${G4}" ${S(1.6)}/>` +
      `<path d="M0,-3 C-1,-22 0,-42 0,-58" fill="none" stroke="${GD}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M0,-14 L-18,-8 M0,-14 L18,-8 M0,-26 L-22,-24 M0,-26 L22,-24 M0,-38 L-20,-42 M0,-38 L20,-42 M0,-48 L-12,-55 M0,-48 L12,-55" stroke="${GD}" stroke-width="1" stroke-opacity=".55" stroke-linecap="round"/></g>`;
    return contact(0, 2, 34, 5) + [[-10, -50, -30, 1], [8, -60, 20, 1.1], [-2, -90, -5, 1.15], [20, -96, 40, .9], [-26, -84, -55, .9]].map(([x, y, r, k]) => `<path d="M0,-40 Q${x / 2},${(y - 40) / 2} ${x},${y}" fill="none" stroke="${G1}" stroke-width="2.4"/>`).join("") +
      `<g class="${A}cv-sway">` + [[-10, -50, -30, 1], [8, -60, 20, 1.1], [-2, -90, -5, 1.15], [20, -96, 40, .9], [-26, -84, -55, .9]].map(([x, y, r, k]) => mleaf(x, y, r, k)).join("") + `</g>` + g(0, 0, 1, pot(54, 44, "#4f6688", "#6a7fa0", true));
  };
  const orchids = (A) => {
    const bloom = (x, y, f) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-5.5" rx="4" ry="6" fill="${f}" transform="rotate(${r})" ${S(1)}/>`).join("")}<circle r="2.6" fill="#d4a843" ${S(.9)}/></g>`;
    return contact(0, 2, 28, 4) + `<g class="${A}cv-sway"><path d="M-10,-40 C-16,-90 -6,-130 18,-140 M8,-40 C10,-80 26,-104 44,-108" fill="none" stroke="#6a7a4a" stroke-width="2"/>` +
      [[10, -138], [-2, -128], [-10, -112], [-14, -96], [30, -108], [42, -104], [20, -100]].map(([x, y], i) => bloom(x, y, i % 3 === 2 ? "#e6cc96" : i % 2 ? "#efe4cc" : "#c9a0b8")).join("") + `</g>` +
      leaf(-6, -40, -70, 30, 9, G2) + leaf(6, -40, 70, 30, 9, G4) + leaf(0, -42, -20, 24, 8, G1) + g(0, 0, 1, pot(40, 38, "#e6dcc4", "#efe4cc", true));
  };
  // a hanging basket on a chain from the eave beam: x, the length of chain
  const basket = (x, len, kind, A) => {
    let s = `<path d="M${x},${EAVE + 8} V${EAVE + len}" stroke="#6a6a66" stroke-width="1.4"/><path d="M${x},${EAVE + len} L${x - 20},${EAVE + len + 22} M${x},${EAVE + len} L${x + 20},${EAVE + len + 22}" stroke="#6a6a66" stroke-width="1.2"/>`;
    const y = EAVE + len + 22;
    const bowl = `<path d="M${x - 22},${y} C${x - 22},${y + 16} ${x + 22},${y + 16} ${x + 22},${y}Z" fill="#a8823a" ${S(1.6)}/><path d="M${x - 18},${y + 6} H${x + 18} M${x - 12},${y + 11} H${x + 12}" stroke="#8a6a30" stroke-width="1.2"/>`;
    if (kind === "ivy" || kind === "orchid") {
      // (picky run2: "bare basket tops; ivy strands start under the bowl") a mossy soil top with leaves tucked in, and
      // the trailing strands rooted in it, spilling over the rim in front of the bowl; the orchid basket carries its
      // spray of five-petal blooms (the floor orchid's) on arching stems above the leaves
      const bloom = (bx, by, f) => `<g transform="translate(${bx} ${by}) scale(.8)">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-5.5" rx="4" ry="6" fill="${f}" transform="rotate(${r})" ${S(1.1)}/>`).join("")}<circle r="2.6" fill="#d4a843" ${S(.9)}/></g>`;
      let top = "", hang = "";
      if (kind === "orchid") top += `<path d="M${x - 4},${y - 2} C${x - 8},${y - 18} ${x - 2},${y - 30} ${x + 10},${y - 34} M${x + 2},${y - 2} C${x + 8},${y - 14} ${x + 16},${y - 20} ${x + 24},${y - 20}" fill="none" stroke="#6a7a4a" stroke-width="1.6"/>`;
      top += leaf(x - 10, y - 1, -62, 16, 6, G2) + leaf(x + 10, y - 1, 62, 16, 6, G4) + leaf(x - 2, y - 2, -18, 14, 5.4, G3) + leaf(x + 4, y - 2, 24, 13, 5, G2);
      if (kind === "orchid") top += [[x - 6, y - 26], [x + 6, y - 33], [x + 16, y - 24], [x + 24, y - 18]].map(([bx, by], i) => bloom(bx, by, i % 2 ? "#efe4cc" : "#c9a0b8")).join("");
      for (let i = 0; i < 5; i++) {
        const sx = x - 18 + i * 9, l = 40 + (i * 23) % 36;
        hang += `<path d="M${sx},${y - 1} C${sx - 3},${y + 6} ${sx - 4},${y + l * .4} ${sx},${y + l * .55} S${sx + 3},${y + l * .85} ${sx},${y + l}" fill="none" stroke="${G4}" stroke-width="1.4"/>` +
          [.3, .55, .8, 1].map((t, j) => leaf(sx + (j % 2 ? 3 : -3), y + l * t, j % 2 ? 150 : -150, 9, 4, j % 2 ? G2 : G3)).join("");
      }
      s += `<g class="${A}cv-sway">${top}</g>${bowl}<ellipse cx="${x}" cy="${y}" rx="21" ry="3.2" fill="#6a4a34" ${S(1.2)}/>` +
        `<path d="M${x - 16},${y - .6} q3,-2.4 6,0 q3,-2.4 6,0 M${x + 4},${y - .6} q3,-2.4 6,0 q3,-2.4 6,0" fill="#7d8f55" stroke="#5f6e3e" stroke-width=".8"/><g class="${A}cv-sway">${hang}</g>`;
      return s;
    }
    const hang = [-150, -120, -60, -30, 160, 130, 100, 80, 50, 20].map((a, i) => g(x, y + 4, 1, fernFrond(i < 4 ? 30 : 46, a))).join("");
    return s + `<g class="${A}cv-sway">${hang}</g>` + bowl;
  };
  // which plants a pick puts where: the big one on the left, the right one, the hanging baskets
  const plantSet = (id, A) => ({
    classic: { L: palm(A), Rt: citrusTree("#e8a33a", A), hang: "fern" },
    fernery: { L: treeFern(A), Rt: bostonFern(A), hang: "fern" },
    tropical: { L: monstera(A), Rt: orchids(A), hang: "orchid" },
    lemons: { L: citrusTree("#e6cc5a", A), Rt: citrusTree("#e6cc5a", A), hang: "ivy" },
  })[id] || { L: palm(A), Rt: citrusTree("#e8a33a", A), hang: "fern" };

  // ---------- the lanterns hanging from the roof ribs ----------
  // an iron S-hook over a bar at (x, top): the lantern's string hangs from it
  const hookAt = (x, top) => `<path d="M${x - 3.4},${top + 1.5} C${x - 3.4},${top - 4.5} ${x + 3.4},${top - 4.5} ${x + 3.4},${top + 1.5}" fill="none" stroke="#4a4a48" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="M${x + 3.4},${top + 1.5} C${x + 3.4},${top + 4} ${x},${top + 4} ${x},${top + 6}" fill="none" stroke="#4a4a48" stroke-width="1.5" stroke-linecap="round"/>`;
  // lantern(id, x, y, lit, top): hung from a bar at y = top (default 30 above), its hook on the bar
  function lantern(id, x, y, lit, top = y - 30) {
    return hookAt(x, top) + lanternBody(id, x, y, lit, top + 5);
  }
  function lanternBody(id, x, y, lit, top) {
    const glow = "";   // no glows (house rule): a lit lantern just shows its warm lit colour
    if (id === "paper") {
      const f = ["#d9574a", "#e8a33a", "#c98478"][Math.round(x) % 3];
      return glow + `<path d="M${x},${top} V${y}" stroke="#6a4a34" stroke-width="1.2"/><rect x="${x - 6}" y="${y - 2}" width="12" height="4" fill="#4a4a48"/>` +
        `<ellipse cx="${x}" cy="${y + 14}" rx="13" ry="14" fill="${lit ? "#f0b860" : f}" ${S(1.6)}/><path d="M${x - 12},${y + 9} Q${x},${y + 5} ${x + 12},${y + 9} M${x - 12},${y + 19} Q${x},${y + 23} ${x + 12},${y + 19}" fill="none" stroke="${DIM}" stroke-opacity=".22" stroke-width="1.2"/>` +
        `<rect x="${x - 6}" y="${y + 27}" width="12" height="4" fill="#4a4a48"/><path d="M${x},${y + 31} V${y + 40}" stroke="#d4a843" stroke-width="2"/>`;
    }
    if (id === "brass") return glow + `<path d="M${x},${top} V${y}" stroke="#6a6a66" stroke-width="1.2"/><path d="M${x - 8},${y + 4} L${x},${y - 2} L${x + 8},${y + 4}Z" fill="#c9a050" ${S(1.4)}/>` +
      `<rect x="${x - 8}" y="${y + 4}" width="16" height="20" fill="${lit ? "#f6d890" : "#e8f2ee"}" ${S(1.4)}/><path d="M${x},${y + 4} V${y + 24}" stroke="#a8823a" stroke-width="1.4"/><rect x="${x - 10}" y="${y + 24}" width="20" height="4" fill="#c9a050" ${S(1.4)}/>` +
      `<rect x="${x - 2}" y="${y + 12}" width="4" height="8" fill="${lit ? "#e8a33a" : "#efe4cc"}"/>`;
    if (id === "globes") {
      // a hanging glass terrarium: a brass cap and ring, a round glass bowl with a pebble and soil layer, a tiny
      // succulent and a fern sprig growing inside, the glass's reflection over them
      const cy = y + 16, r = 11;
      const soil = `M${x - r + 1.4},${cy + 4} C${x - 5},${cy + 2.4} ${x + 5},${cy + 2.4} ${x + r - 1.4},${cy + 4} A${r},${r} 0 0 1 ${x - r + 1.4},${cy + 4}Z`;
      const pebbles = `M${x - r + 3},${cy + 7.4} C${x - 4},${cy + 6.4} ${x + 4},${cy + 6.4} ${x + r - 3},${cy + 7.4} A${r},${r} 0 0 1 ${x - r + 3},${cy + 7.4}Z`;
      return `<path d="M${x},${top} V${y + 1}" stroke="#6a6a66" stroke-width="1.2"/><circle cx="${x}" cy="${y + 1}" r="2" fill="none" stroke="#a8823a" stroke-width="1.3"/>` +
        `<circle cx="${x}" cy="${cy}" r="${r}" fill="${lit ? "#f6e6bc" : "#e6f0ec"}" ${S(1.4)}/><path d="${soil}" fill="#7a5a3e"/><path d="${pebbles}" fill="#c9bfae"/>` +
        `<path d="M${x - 3},${cy + 3.4} C${x - 6},${cy} ${x - 6},${cy - 3} ${x - 3.6},${cy - 4} C${x - 2},${cy - 1} ${x - 2},${cy + 1} ${x - 3},${cy + 3.4}Z M${x - 3},${cy + 3.4} C${x},${cy} ${x + 1},${cy - 2} ${x},${cy - 4} C${x - 2.4},${cy - 2} ${x - 3.4},${cy} ${x - 3},${cy + 3.4}Z" fill="${G3}" stroke="${G1}" stroke-width=".8"/>` +
        `<path d="M${x + 3},${cy + 3.6} Q${x + 4},${cy - 1} ${x + 7},${cy - 4}" fill="none" stroke="${G1}" stroke-width="1"/><path d="M${x + 3.6},${cy + 1} l-2,-1.4 M${x + 4.4},${cy - 1} l2,-1.6 M${x + 5.4},${cy - 2.6} l-1.6,-1.6" stroke="${G2}" stroke-width="1.4" stroke-linecap="round"/>` +
        `<path d="M${x - r},${cy} A${r},${r} 0 0 1 ${x + r},${cy}" fill="none" stroke="${INK}" stroke-width="1.4"/><path d="M${x - 6.4},${cy - 5} a7,7 0 0 1 4.6,-3.6" fill="none" stroke="#fffaf0" stroke-opacity=".8" stroke-width="1.5" stroke-linecap="round"/>` +
        `<path d="M${x - 4.4},${cy - r + 1.2} H${x + 4.4} L${x + 3.4},${cy - r - 2.4} H${x - 3.4}Z" fill="#c9a050" ${S(1.1)}/>`;
    }
    if (id === "star") {
      // a brass-framed star lantern with pierced points (picky run2: "flat 8-point star with one disc"): each point
      // folded into a lit and a shaded facet, a pierced hole in every point, a brass cap and ring on top, a tassel below
      const cy = y + 16, P = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? 6 : 14; return [x + Math.cos(a) * r, cy + Math.sin(a) * r]; });
      const pts = P.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
      let fac = "", holes = "";
      for (let i = 0; i < 16; i += 2) { const [tx, ty] = P[i], [nx, ny] = P[i + 1]; fac += `M${x},${cy} L${tx.toFixed(1)},${ty.toFixed(1)} L${nx.toFixed(1)},${ny.toFixed(1)}Z`;
        holes += `<circle cx="${(x + (tx - x) * .62).toFixed(1)}" cy="${(cy + (ty - cy) * .62).toFixed(1)}" r="1" fill="${lit ? "#fff3c8" : "#8a6a30"}"/>`; }
      return glow + `<path d="M${x},${top} V${y - 1}" stroke="#6a6a66" stroke-width="1.2"/><circle cx="${x}" cy="${y - 1}" r="1.8" fill="none" stroke="#a8823a" stroke-width="1.2"/>` +
        `<polygon points="${pts}" fill="${lit ? "#f6d890" : "#e6cc96"}" ${S(1.4)}/><path d="${fac}" fill="#3a2a1a" opacity=".15"/>${holes}` +
        `<path d="M${x - 3},${y + 2.4} H${x + 3} L${x + 2},${y + .6} H${x - 2}Z" fill="#c9a050" ${S(1)}/>` +
        `<circle cx="${x}" cy="${cy}" r="3.6" fill="${lit ? "#e8a33a" : "#c9a050"}" ${S(1)}/><path d="M${x},${cy + 14} V${cy + 20}" stroke="#a8823a" stroke-width="1.2"/><path d="M${x - 1.6},${cy + 20} H${x + 1.6} L${x + 1},${cy + 26} H${x - 1}Z" fill="#b85a4a" ${S(.8)}/>`;
    }
    if (id === "lotus") {
      const f = lit ? "#f6d0b0" : "#e3b8b0";
      return glow + `<path d="M${x},${top} V${y + 2}" stroke="#6a4a34" stroke-width="1.2"/>` + [-50, -25, 0, 25, 50].map((r) => `<path transform="rotate(${r} ${x} ${y + 26})" d="M${x},${y + 26} C${x - 8},${y + 16} ${x - 6},${y + 6} ${x},${y + 2} C${x + 6},${y + 6} ${x + 8},${y + 16} ${x},${y + 26}Z" fill="${r ? f : "#efe4cc"}" ${S(1.2)}/>`).join("") +
        `<path d="M${x - 12},${y + 26} Q${x},${y + 32} ${x + 12},${y + 26}" fill="${G2}" ${S(1.2)}/><path d="M${x},${y + 30} V${y + 38}" stroke="#d4a843" stroke-width="2"/>`;
    }
    return "";
  }

  // ---------- the chair (seat top at about y 470, middle x 0) ----------
  function chair(id, cu) {
    // rattan: a woven cane fill (its own pattern, so a picker tile can draw it too), cane-wrapped rims
    const wid = R.uid("wv"), WV = `url(#${wid})`;
    const defs = `<defs><pattern id="${wid}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#c9a46a"/>` +
      `<path d="M0,2.5 H5 M5,7.5 H10" stroke="#dcbc84" stroke-width="3.2" stroke-linecap="round"/><path d="M7.5,0 V5 M2.5,5 V10" stroke="#b08a52" stroke-width="3.2" stroke-linecap="round"/>` +
      `<path d="M0,2.5 H5 M5,7.5 H10 M7.5,0 V5 M2.5,5 V10" stroke="#8a6a3a" stroke-opacity=".35" stroke-width=".6"/></pattern></defs>`;
    const cane = (d, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 2.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#dcbc84" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="#b08a52" stroke-width="${w}" stroke-dasharray="1.6 3.4" stroke-linejoin="round"/>`;
    const cushion = `<path d="M-40,-6 C-40,-17 40,-17 40,-6 C40,5 -40,5 -40,-6Z" fill="${cu.a}" ${S(1.6)}/><path d="M-36,-1 C-20,3 20,3 36,-1" fill="none" stroke="${cu.b}" stroke-width="2"/><path d="M-30,-11 C-10,-14 10,-14 30,-11" fill="none" stroke="#fff3d6" stroke-opacity=".35" stroke-width="2"/>`;
    if (id === "peacock") {
      const back = "M-14,-10 C-70,-30 -86,-120 -50,-170 C-30,-196 30,-196 50,-170 C86,-120 70,-30 14,-10Z";
      let fan = ""; for (let a = -66; a <= 66; a += 11) fan += `<path d="M0,-34 L${(Math.sin(a * Math.PI / 180) * 74).toFixed(1)},${(-34 - Math.cos(a * Math.PI / 180) * 142).toFixed(1)}" stroke="#a8823a" stroke-width="2.2"/>`;
      // the open lattice of the fan: diamond holes between the ribs
      let holes = ""; for (let r = 0; r < 3; r++) for (let a = -55; a <= 55; a += 22) { const rad = (a + (r % 2) * 11) * Math.PI / 180, d = 70 + r * 26, x = Math.sin(rad) * d * .55, y = -34 - Math.cos(rad) * d; holes += `<path d="M${x.toFixed(1)},${(y - 6).toFixed(1)} l4,6 l-4,6 l-4,-6Z" fill="#6a4a2a" opacity=".55"/>`; }
      return defs + `<path d="${back}" fill="${WV}" ${S(1.8)}/>` + fan + holes + `<path d="${back}" fill="${DIM}" opacity=".08"/>` + cane(back, 6) +
        // the back cushion, a little sunk into the fan
        `<path d="M-30,-20 C-36,-60 -30,-96 0,-100 C30,-96 36,-60 30,-20Z" fill="${cu.a}" ${S(1.6)}/><path d="M-22,-30 C-26,-60 -20,-86 0,-90" fill="none" stroke="#fff3d6" stroke-opacity=".3" stroke-width="3"/><path d="M0,-96 V-24" stroke="${cu.b}" stroke-width="1.6"/>` +
        // the hourglass base: a waist wrapped in cane, flaring to the floor
        `<path d="M-32,6 C-14,22 -14,40 -34,80 H34 C14,40 14,22 32,6Z" fill="${WV}" ${S(1.8)}/><path d="M-32,6 C-14,22 -14,40 -34,80 H34 C14,40 14,22 32,6Z" fill="${DIM}" opacity=".12"/>` +
        cane("M-17,32 H17", 7) + cane("M-34,80 H34", 5) +
        `<path d="M-46,-4 C-46,-14 46,-14 46,-4 L42,8 H-42Z" fill="${WV}" ${S(1.8)}/>` + cane("M-44,7 H44", 5) + cushion;
    }
    if (id === "wicker") return defs + `<path d="M-52,-8 C-56,-60 -50,-100 -40,-108 H40 C50,-100 56,-60 52,-8Z" fill="${WV}" ${S(1.8)}/>` + `<path d="M-52,-8 C-56,-60 -50,-100 -40,-108 H40 C50,-100 56,-60 52,-8Z" fill="${DIM}" opacity=".1"/>` + cane("M-52,-8 C-56,-60 -50,-100 -40,-108 H40 C50,-100 56,-60 52,-8", 5) +
      `<path d="M-30,-90 C-30,-96 30,-96 30,-90 V-20 H-30Z" fill="${cu.a}" ${S(1.6)}/><path d="M-22,-80 C-10,-76 10,-76 22,-80" fill="none" stroke="${cu.b}" stroke-width="2"/>` +
      `<path d="M-64,-60 C-70,-60 -70,-46 -64,-44 V40 H-48 V-44 C-46,-52 -54,-60 -64,-60Z" fill="${WV}" ${S(1.8)}/><path d="M64,-60 C70,-60 70,-46 64,-44 V40 H48 V-44 C46,-52 54,-60 64,-60Z" fill="${WV}" ${S(1.8)}/>` + cane("M-66,-56 C-60,-58 -52,-56 -50,-46", 5) + cane("M66,-56 C60,-58 52,-56 50,-46", 5) +
      `<path d="M-48,-4 H48 V50 C30,56 -30,56 -48,50Z" fill="${WV}" ${S(1.8)}/><path d="M-48,-4 H48 V50 C30,56 -30,56 -48,50Z" fill="${DIM}" opacity=".14"/>` + cane("M-48,50 C-30,56 30,56 48,50", 5) + cushion;
    // (picky run2: "thin wire, mostly hidden by the plush") a wrought-iron bistro chair in inked iron: a wide hoop back
    // with scrolled curls at the shoulders and a heart in the middle, a round seat with a rim, splayed legs, a ring
    const iron = (d, w = 3.6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 2.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#5a5a56" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (id === "bistro") return iron("M-40,-6 C-44,-50 -42,-92 -30,-110 C-14,-124 14,-124 30,-110 C42,-92 44,-50 40,-6", 4.4) +
      `<path d="M-38,-20 C-42,-56 -40,-90 -29,-106" fill="none" stroke="#8a8a84" stroke-width="1.2" stroke-linecap="round"/>` +
      iron("M-30,-110 C-40,-104 -44,-92 -36,-88 C-30,-86 -28,-94 -33,-96 M30,-110 C40,-104 44,-92 36,-88 C30,-86 28,-94 33,-96", 2.6) +
      iron("M0,-116 V-20 M-38,-58 C-20,-46 20,-46 38,-58", 2.8) +
      iron("M0,-74 C-10,-86 -20,-74 -10,-64 L0,-56 L10,-64 C20,-74 10,-86 0,-74Z", 2.4) +
      iron("M-30,0 L-42,72 M30,0 L42,72 M-10,4 L-16,74 M10,4 L16,74", 3.4) + iron("M-36,42 Q0,54 36,42", 2.4) +
      `<ellipse cx="0" cy="-4" rx="44" ry="10" fill="#5a5a56" ${S(1.8)}/><ellipse cx="0" cy="-5.4" rx="36" ry="6.6" fill="none" stroke="#8a8a84" stroke-width="1.4"/>` + cushion;
    // the rocking chair (picky run2: "one flat brown, no grain"): walnut in two tones, inked posts with turned finials,
    // a carved crest rail with grain, spindles with a lit edge, a seat board with its apron, legs down to curved rockers
    const wood = (d, w, f = "#9a663e") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 2.4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round"/>`;
    return wood("M-38,8 L-44,62 M38,8 L44,62", 5, "#74482d") + wood("M-74,56 Q0,78 74,56", 6) + `<path d="M-68,57 Q0,76 68,57" fill="none" stroke="#c99a68" stroke-width="1.4"/>` +
      wood("M-40,-6 V-120 M40,-6 V-120", 6) + `<path d="M-41.4,-10 V-116 M38.6,-10 V-116" stroke="#c99a68" stroke-width="1.4"/>` +
      `<circle cx="-40" cy="-128" r="5" fill="#9a663e" ${S(1.6)}/><circle cx="40" cy="-128" r="5" fill="#9a663e" ${S(1.6)}/>` +
      [-24, -8, 8, 24].map((x) => wood(`M${x},-112 V-10`, 3.4) + `<path d="M${x - 1},-108 V-14" stroke="#c99a68" stroke-width=".9"/><ellipse cx="${x}" cy="-62" rx="3.4" ry="5" fill="#9a663e" ${S(1.2)}/>`).join("") +
      `<path d="M-46,-126 C-22,-140 22,-140 46,-126 V-108 C22,-120 -22,-120 -46,-108Z" fill="#9a663e" ${S(1.6)}/><path d="M-38,-124 C-18,-133 18,-133 38,-124 M-36,-116 C-16,-124 16,-124 36,-116" fill="none" stroke="#74482d" stroke-width="1.1" opacity=".8"/>` +
      `<path d="M-6,-130 C-3,-134 3,-134 6,-130 C3,-127 -3,-127 -6,-130Z" fill="#74482d"/>` +
      `<path d="M-30,-100 C-30,-106 30,-106 30,-100 V-24 H-30Z" fill="${cu.a}" opacity=".9" ${S(1.4)}/>` +
      `<path d="M-48,-5 H48 L44,10 H-44Z" fill="#9a663e" ${S(1.8)}/><path d="M-44,3 H44" stroke="#74482d" stroke-width="1.2"/><path d="M-30,7 c6,1 10,-1 16,0 M8,6 c5,1 9,-1 14,0" fill="none" stroke="#74482d" stroke-width="1" opacity=".7"/>` + cushion;
  }

  // ---------- the tea table (top at y 0, middle x 0) and what is set on it ----------
  const table = (fr) => contact(0, 96, 46, 6) + `<ellipse cx="0" cy="4" rx="50" ry="13" fill="${DIM}" opacity=".18"/>` +
    // three feet from the foot of the column, a turned column with a knop, then the top
    `<path d="M-4,84 C-14,88 -26,90 -36,96 M4,84 C14,88 26,90 36,96 M0,86 V97" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M-4,84 C-14,88 -26,90 -36,96 M4,84 C14,88 26,90 36,96 M0,86 V97" fill="none" stroke="${fr.b}" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M-4,16 H4 L5,84 H-5Z" fill="${fr.b}" ${S(1.4)}/><ellipse cx="0" cy="50" rx="8" ry="5" fill="${fr.a}" ${S(1.3)}/><rect x="-8" y="80" width="16" height="7" rx="2" fill="${fr.a}" ${S(1.3)}/>` +
    `<ellipse cx="0" cy="0" rx="50" ry="13" fill="${fr.a}" ${S(1.8)}/><path d="M-50,0 V5 C-50,22 50,22 50,5 V0" fill="${fr.b}" ${S(1.6)}/><ellipse cx="0" cy="-1" rx="40" ry="9" fill="none" stroke="${fr.c}" stroke-width="1.4"/>`;
  // ---------- what's on the table ----------
  // The china, the chocolate fountain and the dipped strawberries are the tea shop's own drawings (spot-of-tea js/scene.js
  // and js/place-chocolates.js), ported here in the room palette: porcelain (never pure white) with a gold rim and handle
  // and a little rose print. Each stands on 0,0, which sits on the table top.
  const CHINA = "#fbf6ea", GILT = "#d4a843", CHINA_S = "#e6dcc4";
  const tube = (d, col, core = 2.6, out = 6.5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${out}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${core}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // the tea shop's rose print: five petals round a gold heart, two leaves
  const rosePrint = (x, y, r, col) => `<ellipse cx="${x - r * 1.25}" cy="${y + r * .2}" rx="${r * .62}" ry="${r * .36}" fill="${G4}" transform="rotate(-24 ${x - r * 1.25} ${y + r * .2})"/><ellipse cx="${x + r * 1.25}" cy="${y + r * .2}" rx="${r * .62}" ry="${r * .36}" fill="${G4}" transform="rotate(24 ${x + r * 1.25} ${y + r * .2})"/>` +
    [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - r * .56}" rx="${r * .44}" ry="${r * .52}" fill="${col}" transform="rotate(${a} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * .28}" fill="${GILT}"/>`;
  // a china cup on its saucer (the tea shop's), facing right (f -1 faces left); its foot at 0,0
  const chinaCup = (x, col = "#b85a4a", f = 1, steam = "") => `<g transform="translate(${x} 0) scale(${f} 1)">` +
    `<ellipse cx="0" cy="-1.5" rx="15" ry="3.2" fill="${CHINA}" ${S(1.6)}/><path d="M-10.5,-.6 C-4,.9 4,.9 10.5,-.6" fill="none" stroke="${GILT}" stroke-width="1.2" stroke-linecap="round"/>` +
    tube("M9.4,-11.6 C15.6,-12 15.6,-5 8.4,-5.4", GILT, 1.6, 4.6) +
    `<path d="M-10,-14.4 h20 v5.6 c0,5 -4,6.8 -10,6.8 s-10,-1.8 -10,-6.8 Z" fill="${CHINA}" ${S(1.7)}/><ellipse cx="0" cy="-14.4" rx="10" ry="2.2" fill="#9a6238" ${S(1.2)}/>` +
    `<path d="M-9,-11.6 h18" stroke="${GILT}" stroke-width="1.3" stroke-linecap="round"/><path d="M5.5,-9 c0,3 -1.5,5 -4,5.6" fill="none" stroke="${CHINA_S}" stroke-width="2" stroke-linecap="round"/>${rosePrint(-2, -7, 2.6, col)}</g>` + steam;
  // the tea shop's little china teapot: a rose on its side, a gold rim, handle and knob; spout to the left
  const chinaPot = (col = "#b85a4a") => {
    const body = "M-13,-16 C-13,-25 13,-25 13,-16 V-5 C13,-2 10,0 7,0 H-7 C-10,0 -13,-2 -13,-5 Z";
    return tube("M12,-13.5 C20,-15 20,-4.6 11.6,-5.2", GILT, 1.8, 5.2) + `<path d="M-11,-6 C-19,-7 -18,-15 -24,-20 L-20,-24 C-15,-19 -15,-14 -11,-13 Z" fill="${CHINA}" ${S(1.6)}/><path d="M-22.6,-21.2 L-20.6,-23.2" stroke="${GILT}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="${body}" fill="${CHINA}"/><path d="M8,-20 C11,-16 11,-7 8,-3 H12 C13,-8 13,-16 11,-20Z" fill="${CHINA_S}"/><path d="M-10.6,-2.6 H10.6" stroke="${GILT}" stroke-width="1.5" stroke-linecap="round"/>${rosePrint(0, -11, 4.6, col)}<path d="${body}" fill="none" ${S(1.8)}/>` +
      `<ellipse cx="0" cy="-22" rx="8.5" ry="3" fill="${CHINA}" ${S(1.5)}/><path d="M-5.4,-21.4 C-2,-20.4 2,-20.4 5.4,-21.4" fill="none" stroke="${GILT}" stroke-width="1.2" stroke-linecap="round"/><circle cx="0" cy="-26" r="2.4" fill="${GILT}" ${S(1.3)}/>`;
  };
  // a stoneware mug: a thick rim showing the tea, a glaze that pools darker at the foot, a sprig motif, a loop handle
  const mug = (x, glaze = "#7d97b5", deep = "#647e9c") => `<g transform="translate(${x} 0)">` + tube("M7,-13 C14,-13 14,-4 7,-4.6", glaze, 2.4, 5.4) +
    `<path d="M-8,-17 V-3 C-8,-1 -6,0 -4,0 H4 C6,0 8,-1 8,-3 V-17Z" fill="${glaze}" ${S(1.6)}/><path d="M-8,-5 C-4,-3.4 4,-3.4 8,-5 V-3 C8,-1 6,0 4,0 H-4 C-6,0 -8,-1 -8,-3Z" fill="${deep}"/>` +
    `<path d="M-8,-5 C-6,-6.4 -5,-4.6 -3,-5.4 C-1,-6.6 1,-4.4 3,-5.2 C5,-6.2 6,-4.8 8,-5.4" fill="none" stroke="${deep}" stroke-width="1.3"/>` +
    [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-12.6" rx="1.3" ry="1.8" fill="#efe4cc" transform="rotate(${a} 0 -11)"/>`).join("") + `<circle cx="0" cy="-11" r="1" fill="${GILT}"/>` +
    `<ellipse cx="0" cy="-17" rx="8" ry="2.2" fill="#efe4cc" ${S(1.3)}/><ellipse cx="0" cy="-16.6" rx="6" ry="1.4" fill="#9a6238"/><path d="M-6,-14 V-6" stroke="#fff3d6" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="round"/></g>`;
  // (picky run2: "three wide plates with almost no food"; Jaime: food at the level of the dim sums, cookies and
  // chocolates) the afternoon tea, each piece inked and finished: Black Forest slices with cream and jam layers, a piped
  // rosette and a glossy cherry; split scones with clotted cream and a jam drip; iced fancies with icing running down
  // the sides and a sugared flower; macarons with ruffled feet; little strawberries with seeds and a leafy calyx
  const slice = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-7,0 V-8 L6,-11 V-3Z" fill="#6a3a26" ${S(1.2)}/>` +
    `<path d="M-7,-2.8 L6,-5.8 M-7,-5.6 L6,-8.6" stroke="#efe4cc" stroke-width="1.4"/><path d="M-7,-4.2 L6,-7.2" stroke="#a8323a" stroke-width=".9"/>` +
    `<path d="M-7,-8 L6,-11 L4,-12.4 L-8,-9.6Z" fill="#efe4cc" ${S(1.1)}/><circle cx="-3.6" cy="-10.2" r=".55" fill="#5a3020"/><circle cx="2" cy="-11.4" r=".55" fill="#5a3020"/>` +
    `<circle cx="-1" cy="-12.4" r="2.3" fill="#fbf6ea" ${S(.9)}/><path d="M-2,-12.6 q1,-1 2,0" fill="none" stroke="#d9cdb2" stroke-width=".7"/>` +
    `<path d="M-.6,-15 C.4,-18 2,-19 3.4,-19.4" fill="none" stroke="#5e7a3e" stroke-width=".9" stroke-linecap="round"/><circle cx="-.8" cy="-14.6" r="2" fill="#a8323a" ${S(.9)}/><circle cx="-1.5" cy="-15.3" r=".55" fill="#f6d0c8"/></g>`;
  const fancy = (x, y, col, dk) => `<g transform="translate(${x} ${y})"><path d="M-5,0 V-7 H5 V0Z" fill="#e6cc96" ${S(1.1)}/><path d="M-5,-3.6 H5" stroke="#fbf6ea" stroke-width="1.3"/><path d="M-5,-2.6 H5" stroke="#b85a4a" stroke-width=".7"/>` +
    `<path d="M-5.6,-7 C-5.6,-9.8 5.6,-9.8 5.6,-7 V-5.4 C4.6,-4 4,-6 3,-5 C2,-3.6 1.2,-5.6 0,-5 C-1,-4.4 -1.6,-6 -2.8,-5 C-3.8,-4 -4.6,-5.6 -5.6,-5.4Z" fill="${col}" ${S(1.1)}/>` +
    `<path d="M-3.8,-8.2 C-2,-9.2 1,-9.2 2.6,-8.6" fill="none" stroke="#fffaf0" stroke-opacity=".6" stroke-width=".9" stroke-linecap="round"/>` +
    [0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-11.4" rx="1.1" ry="1.7" fill="#fbf6ea" stroke="${dk}" stroke-width=".5" transform="rotate(${r} 0 -9.9)"/>`).join("") + `<circle cx="0" cy="-9.9" r=".9" fill="${GILT}"/></g>`;
  const scone = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-6.5,0 C-7,-3.4 -6,-5.4 -5,-5.6 H5 C6,-5.4 7,-3.4 6.5,0Z" fill="#d8a874" ${S(1.1)}/><path d="M-5.6,-1.4 C-3,-.6 3,-.6 5.6,-1.4" fill="none" stroke="#efd2a4" stroke-width="1"/>` +
    `<path d="M-5.4,-5.6 C-5,-6.6 5,-6.6 5.4,-5.6" fill="none" stroke="#a8743f" stroke-width="1.1"/>` +
    `<path d="M-5,-6 C-5,-9.6 -2,-10.6 0,-10.2 C2.6,-10.6 5.4,-9.4 5,-6Z" fill="#fbf6ea" ${S(1)}/><path d="M-1.6,-8.4 q1.4,-1.2 3,-.4" fill="none" stroke="#e6dcc4" stroke-width=".8"/>` +
    `<path d="M-2.4,-9.6 C-2.4,-12.4 3,-12.4 3,-9.6 C3,-8.8 2.6,-8.2 2.2,-8 C2.2,-6.8 1.2,-6.8 1.2,-7.8 C.2,-7.8 -2.4,-8.4 -2.4,-9.6Z" fill="#b85a4a" ${S(.9)}/><circle cx="-.6" cy="-10.4" r=".6" fill="#f2b0a8"/></g>`;
  const macaron = (x, y, c, d) => `<g transform="translate(${x} ${y})"><path d="M-4.6,-.4 C-4.6,-4 4.6,-4 4.6,-.4Z" fill="${c}" ${S(.9)}/><rect x="-4.4" y="-5.4" width="8.8" height="2" rx="1" fill="#fbf6ea" ${S(.8)}/>` +
    `<path d="M-4.4,-5.2 C-4.6,-9.6 4.6,-9.6 4.4,-5.2Z" fill="${c}" ${S(.9)}/><path d="M-4,-5.4 h8 M-4,-.6 h8" stroke="${d}" stroke-width=".7" stroke-dasharray=".8 .7"/><path d="M-2.6,-7.6 q1.2,-.9 2.6,-.8" fill="none" stroke="#fffaf0" stroke-opacity=".7" stroke-width=".8" stroke-linecap="round"/></g>`;
  const berry = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0,0 C-3.6,-1.6 -4.4,-5.4 -3,-7 C-1.6,-8 1.6,-8 3,-7 C4.4,-5.4 3.6,-1.6 0,0Z" fill="#c4463a" ${S(.9)}/>` +
    `<circle cx="-1.4" cy="-4.6" r=".4" fill="#f5e0a8"/><circle cx="1.2" cy="-5.2" r=".4" fill="#f5e0a8"/><circle cx="0" cy="-2.6" r=".4" fill="#f5e0a8"/><circle cx="1.8" cy="-3" r=".4" fill="#f5e0a8"/>` +
    `<path d="M-2.8,-7.2 L-1.2,-8.8 L0,-7.6 L1.2,-8.8 L2.8,-7.2 L0,-6.6Z" fill="#6e9a52" ${S(.7)}/></g>`;
  // one china plate of a stand, w wide, its top at y
  const standPlate = (w, y) => `<path d="M${-w / 2},${y} C${-w / 2 + 3},${y + 4.6} ${w / 2 - 3},${y + 4.6} ${w / 2},${y} Z" fill="${CHINA}" ${S(1.6)}/><ellipse cx="0" cy="${y}" rx="${w / 2}" ry="2.2" fill="${CHINA}" ${S(1.4)}/><path d="M${-w / 2 + 3},${y + 2} C${-w / 4},${y + 3.6} ${w / 4},${y + 3.6} ${w / 2 - 3},${y + 2}" fill="none" stroke="${GILT}" stroke-width="1.2"/>`;
  // the tea shop's chocolate fountain: three gold tiers with milk chocolate pouring down, a strawberry on top
  const MILK = "#b97c4b", DARKC = "#5e3624";
  // (picky run1: read as dry stacked pots) the chocolate fountain: gold tiers with chocolate pouring over every lip in
  // a sheet with flow lines and a drippy hem, drips down each bowl, a bubbling crown at the top and a pool in the basin
  const fountain = () => {
    const c = "#7e4a2c", fall = "#9a5e36", hi = "#c99060";
    const drips = (y, w) => [-.7, -.25, .2, .62].map((u, i) => { const x = u * w, l = 3 + (i % 2) * 2.4;
      return `<path d="M${(x - 2).toFixed(1)},${y} V${(y + l).toFixed(1)} C${(x - 2).toFixed(1)},${(y + l + 2.4).toFixed(1)} ${(x + 2).toFixed(1)},${(y + l + 2.4).toFixed(1)} ${(x + 2).toFixed(1)},${(y + l).toFixed(1)} V${y}Z" fill="${c}" ${S(1.1)}/>`; }).join("");
    const bowl = (y, w) => `<path d="M${-w},${y} H${w} C${w - 2},${y + 8} ${-w + 2},${y + 8} ${-w},${y} Z" fill="${GILT}" ${S(1.7)}/><path d="M${-w + 3},${y + 3.4} C${-w / 2},${y + 5} ${w / 2},${y + 5} ${w - 3},${y + 3.4}" fill="none" stroke="#f0d68a" stroke-width="1.3" stroke-linecap="round"/>` + drips(y + .4, w * .8) +
      `<path d="M${-w - 1},${y + .6} C${-w / 2},${y - 3.2} ${w / 2},${y - 3.2} ${w + 1},${y + .6} C${w / 2},${y + 2} ${-w / 2},${y + 2} ${-w - 1},${y + .6}Z" fill="${c}" ${S(1.3)}/>` +
      `<path d="M${-w / 2},${y - 1.2} C${-w / 4},${y - 2} ${w / 6},${y - 2} ${w / 3},${y - 1.4}" fill="none" stroke="${hi}" stroke-width="1.2" stroke-linecap="round"/>`;
    // a falling sheet from y0 to y1, a touch narrower as it falls, with a wavy hem where it lands
    const curtain = (y0, y1, w) => { let hem = ""; const n = Math.max(3, Math.round(w / 4.5)), wb = w - 1.5, m = (y0 + y1) / 2;
      for (let i = 0; i < n; i++) { const x0 = -wb + 2 * wb * i / n, x1 = -wb + 2 * wb * (i + 1) / n; hem += ` C${x0.toFixed(1)},${y1 + 2.8} ${x1.toFixed(1)},${y1 + 2.8} ${x1.toFixed(1)},${y1}`; }
      return `<path d="M${-w},${y0} C${-w + .5},${m} ${-wb},${y1 - 3} ${-wb},${y1}${hem} C${wb},${y1 - 3} ${w - .5},${m} ${w},${y0}Z" fill="${fall}" ${S(1.4)}/>` +
        [-.55, -.1, .35, .7].map((u, i) => `<path d="M${(u * w).toFixed(1)},${y0 + 2} V${(y1 - 1).toFixed(1)}" stroke="${i % 2 ? DARKC : hi}" stroke-width="${i % 2 ? .9 : 1.3}" stroke-linecap="round" opacity="${i % 2 ? .45 : .8}"/>`).join(""); };
    return `<path d="M-28,-5 H28 C26,2 -26,2 -28,-5Z" fill="${GILT}" ${S(1.6)}/><ellipse cx="0" cy="-5" rx="28" ry="3.4" fill="${c}" ${S(1.4)}/><path d="M-18,-5.6 C-10,-7.4 6,-7.4 14,-6" fill="none" stroke="${hi}" stroke-width="1.2" stroke-linecap="round"/>` +
      tube("M0,-6 V-66", "#a8823a", 2.4, 5.4) +
      curtain(-23, -6, 23) + bowl(-24, 25) + curtain(-44, -27, 15) + bowl(-45, 17) + curtain(-62, -48, 9) + bowl(-62, 10.6) +
      // the bubbling crown where the chocolate wells up out of the top
      `<path d="M-6.4,-63 C-7,-68 -3.4,-71.6 0,-71.6 C3.4,-71.6 7,-68 6.4,-63Z" fill="${c}" ${S(1.4)}/><path d="M-3,-68.4 C-1.6,-69.8 1.2,-70 2.6,-68.8" fill="none" stroke="${hi}" stroke-width="1.2" stroke-linecap="round"/>` +
      `<circle cx="4.4" cy="-73.4" r="1.3" fill="${c}" ${S(.9)}/>` +
      // a strawberry on a skewer, dipped in the falling chocolate
      `<path d="M44,-58 L22,-38" stroke="#d8b888" stroke-width="1.6" stroke-linecap="round"/><g transform="translate(19 -35) rotate(-48)"><path d="M0,7 C-5.4,4 -5.8,-2.6 -4,-4.6 C-1.8,-6.4 1.8,-6.4 4,-4.6 C5.8,-2.6 5.4,4 0,7Z" fill="#d75a4a" ${S(1.1)}/>` +
      `<path d="M-4.8,.6 C-4.6,3.8 -2.8,5.4 0,7 C2.8,5.4 4.6,3.8 4.8,.6 C2,2.2 -2,2.2 -4.8,.6Z" fill="${DARKC}" ${S(1)}/><path d="M-3.2,-5 L-1,-7.4 L0,-5.2 L1.4,-7.4 L3.2,-5Z" fill="${G2}" ${S(.8)}/></g>`;
  };
  // the tea shop's plate of strawberries dipped in chocolate
  const dipped = () => {
    const sb = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0,7 C-6,4 -6.4,-3 -4.4,-5 C-2,-7 2,-7 4.4,-5 C6.4,-3 6,4 0,7 Z" fill="#d75a4a" ${S(1.3)}/><path d="M-5.2,.6 C-5,4 -3,5.6 0,7 C3,5.6 5,4 5.2,.6 C2,2.4 -2,2.4 -5.2,.6 Z" fill="${DARKC}" ${S(1.1)}/><path d="M-3.6,-5.4 L-1,-8 L0,-5.6 L1.6,-8 L3.6,-5.4 Z" fill="${G2}" ${S(.9)}/><path d="M-2.2,-2.4 l.5,.9 M1.6,-1.4 l.5,.9" stroke="#efe4cc" stroke-width=".9" stroke-linecap="round"/></g>`;
    return `<ellipse cx="0" cy="-2" rx="15" ry="3.4" fill="${CHINA}" ${S(1.5)}/><path d="M-11,-1 C-4,.6 4,.6 11,-1" fill="none" stroke="${GILT}" stroke-width="1.1"/>` + sb(-7, -10, -16) + sb(0, -12, 0) + sb(7, -10, 16);
  };
  // an orange: a dimpled skin, a navel, a stalk and a leaf; and a half, cut, showing its segments
  const orange = (x, y, r, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><circle r="${r}" fill="#e8a33a" ${S(1.3)}/><path d="M${r * .35},${-r * .2} C${r * .5},${r * .3} ${r * .2},${r * .75} ${-r * .35},${r * .8}" fill="none" stroke="#c4802a" stroke-width="1.6" stroke-opacity=".7"/>` +
    `<path d="M${-r * .55},${-r * .25} a${r * .5},${r * .5} 0 0 1 ${r * .45},${-r * .4}" fill="none" stroke="#fff3d6" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/><path d="M0,${-r} v-2" stroke="#6a4a34" stroke-width="1.4" stroke-linecap="round"/></g>`;
  const halfOrange = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-8,0 C-8,-3 8,-3 8,0 C8,2.6 -8,2.6 -8,0Z" fill="#e8a33a" ${S(1.2)}/><ellipse cx="0" cy="-1.4" rx="7.6" ry="3.4" fill="#f3c26a" ${S(1.2)}/><ellipse cx="0" cy="-1.4" rx="6" ry="2.4" fill="#eaa848"/>` +
    [0, 45, 90, 135].map((a) => `<path d="M${(-6 * Math.cos(a * Math.PI / 180)).toFixed(1)},${(-1.4 - 2.4 * Math.sin(a * Math.PI / 180)).toFixed(1)} L${(6 * Math.cos(a * Math.PI / 180)).toFixed(1)},${(-1.4 + 2.4 * Math.sin(a * Math.PI / 180)).toFixed(1)}" stroke="#f6d690" stroke-width=".9"/>`).join("") + `</g>`;
  // a book lying flat, spine out (cover colour, two gilt bands, a title label) or page edge out (a deep cream page
  // block between the cover boards, with the page lines); w wide, t thick, its bottom left at x, y
  const book = (x, y, w, t, col, out, ribbon) => {
    const top = `<path d="M${x},${y - t} L${x + 4},${y - t - 3.4} H${x + w + 4} L${x + w},${y - t}Z" fill="${col}" ${S(1.2)}/>`;
    if (out === "pages") return top + `<rect x="${x}" y="${y - t}" width="${w}" height="${t}" fill="#f5ecd6" ${S(1.3)}/><path d="M${x},${y - t + 1.2} H${x + w} M${x},${y - 1.2} H${x + w}" stroke="${col}" stroke-width="2.2"/>` +
      `<path d="M${x + 2},${y - t / 2 - .8} H${x + w - 2} M${x + 2},${y - t / 2 + 1} H${x + w - 2}" stroke="#d8cbb0" stroke-width=".8"/><path d="M${x + w},${y - t} L${x + w + 4},${y - t - 3.4} V${y - 3.4} L${x + w},${y}Z" fill="${col}" ${S(1.1)}/>` +
      (ribbon ? `<path d="M${x + w * .6},${y - 1} q1,5 -1,8 l2,-1 l1,2 q1,-4 0,-9" fill="${ribbon}" ${S(.8)}/>` : "");
    return top + `<rect x="${x}" y="${y - t}" width="${w}" height="${t}" fill="${col}" ${S(1.3)}/><path d="M${x + 5},${y - t} V${y} M${x + w - 5},${y - t} V${y}" stroke="${GILT}" stroke-width="1.4"/>` +
      `<rect x="${x + w * .32}" y="${y - t + 1.6}" width="${w * .36}" height="${t - 3.2}" rx="1" fill="#efe4cc"/><path d="M${x + w * .38},${y - t / 2} H${x + w * .62}" stroke="#8a6a4a" stroke-width=".9"/>` +
      `<path d="M${x + w},${y - t} L${x + w + 4},${y - t - 3.4} V${y - 3.4} L${x + w},${y}Z" fill="#f5ecd6" ${S(1.1)}/><path d="M${x + w + 1},${y - t * .55} L${x + w + 3},${y - t * .55 - 1.7}" stroke="#d8cbb0" stroke-width=".7"/>` +
      (ribbon ? `<path d="M${x + w * .7},${y - 1} q1,5 -1,8 l2,-1 l1,2 q1,-4 0,-9" fill="${ribbon}" ${S(.8)}/>` : "");
  };
  // reading spectacles, folded: two round wire lenses, the bridge, the arms tucked behind
  const specs = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-9,-1 L-15,1.6 M9,-1 L15,1.6" stroke="${GILT}" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="-5" cy="-2" rx="4.6" ry="2.6" fill="#e8f2ee" fill-opacity=".6" stroke="#a8823a" stroke-width="1.3"/><ellipse cx="5.4" cy="-2" rx="4.6" ry="2.6" fill="#e8f2ee" fill-opacity=".6" stroke="#a8823a" stroke-width="1.3"/>` +
    `<path d="M-.6,-2.8 Q.2,-4.2 1,-2.8" fill="none" stroke="#a8823a" stroke-width="1.1"/><path d="M-7.4,-3 l2,-1" stroke="#fffaf0" stroke-width=".9" stroke-linecap="round"/></g>`;
  // one small flower: five pointed petals and a centre, on a stem (never a circle on a stick)
  const bloom = (x, y, col, mid, r = 5, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">` + [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a})"><path d="M0,0 C${-r * .5},${-r * .3} ${-r * .45},${-r} 0,${-r * 1.1} C${r * .45},${-r} ${r * .5},${-r * .3} 0,0Z" fill="${col}" ${S(.9)}/></g>`).join("") +
    `<circle r="${r * .32}" fill="${mid}" ${S(.8)}/></g>`;
  const bud = (x, y, col, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0,0 C-3.4,-2 -3,-7 0,-9 C3,-7 3.4,-2 0,0Z" fill="${col}" ${S(.9)}/><path d="M-2.4,-1 L0,1.2 L2.4,-1" fill="${G2}" ${S(.8)}/></g>`;
  function setting(id, A) {
    const steam = (x) => `<path class="${A ? "cv-steam" : ""}" d="M${x},-19 c-3,-5 3,-8 0,-13" fill="none" stroke="#fffaf0" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/>`;
    if (id === "tea") return chinaCup(-33, "#b85a4a", 1) + chinaCup(33, "#7d97b5", -1, steam(30)) + chinaPot("#b85a4a") + `<path class="${A ? "cv-steam" : ""}" d="M-23,-26 c-3,-5 3,-8 0,-13" fill="none" stroke="#fffaf0" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/>`;
    if (id === "cake") return `<rect x="-11" y="-3.6" width="22" height="3.6" rx="1.8" fill="${GILT}" ${S(1.4)}/><path d="M-3,-3.6 C-3,-6 -5,-6.6 -5,-8 H5 C5,-6.6 3,-6 3,-3.6Z" fill="${GILT}" ${S(1.3)}/>` +
      tube("M0,-8 V-64", "#a8823a", 2, 4.6) + `<circle cx="0" cy="-68" r="3.4" fill="none" ${S(4.2)}/><circle cx="0" cy="-68" r="3.4" fill="none" stroke="${GILT}" stroke-width="1.6"/>` +
      slice(-14, -15, 1) + slice(13, -15.4, 1) + scone(-20, -12) + berry(-5, -12, -12) + scone(2, -12) + berry(22, -12, 14) + standPlate(58, -13) +
      fancy(-4.4, -37.4, "#e6cc96", "#c9a046") + fancy(5.6, -37.4, "#d9b0a4", "#b8807a") + fancy(-14, -36.4, "#c98478", "#a86a5c") + fancy(14, -36.4, "#a3b58e", "#7d8f55") + standPlate(42, -36) +
      macaron(0, -55.4, "#e6cc96", "#c4a058") + macaron(-7.4, -54, "#d99a9a", "#b87a7a") + macaron(7.4, -54, "#a3b58e", "#7d8f55") + standPlate(28, -54);
    if (id === "choc") return g(-12, 0, .82, fountain()) + g(30, 0, 1, dipped());
    if (id === "citrus") {
      // a footed bowl the right way up: the far rim, the oranges in it, then the bowl's front over their lower half
      return `<path d="M-8,0 H8 L6,-5 H-6Z" fill="#647e9c" ${S(1.3)}/><ellipse cx="0" cy="-19" rx="25" ry="5" fill="#647e9c" ${S(1.4)}/>` +
        orange(-12, -21, 7.4, -10) + orange(10, -22, 7.4, 20) + orange(-1, -27, 7.6, 0) + orange(-17, -15, 6.6, 0) + orange(16, -15, 6.6, 30) +
        leaf(4, -34, 40, 12, 4, G2) + leaf(-4, -34, -30, 10, 3.6, G3) +
        `<path d="M-25,-19 C-24,-8 -14,-4 0,-4 C14,-4 24,-8 25,-19 C20,-15 -20,-15 -25,-19Z" fill="#7d97b5" ${S(1.5)}/><path d="M-19,-13 C-12,-9 12,-9 19,-13" fill="none" stroke="#efe4cc" stroke-width="1.4" stroke-opacity=".8"/>` +
        `<path d="M-14,-11 l2,2.6 l2,-2.6 l2,2.6 l2,-2.6 l2,2.6 l2,-2.6 l2,2.6 l2,-2.6 l2,2.6 l2,-2.6 l2,2.6 l2,-2.6 l2,2.6" fill="none" stroke="#efe4cc" stroke-width="1" stroke-opacity=".7"/><path d="M-21,-16 C-19,-11 -15,-8 -10,-7" fill="none" stroke="#fff3d6" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>` +
        halfOrange(36, -2) + mug(-38, "#c98478", "#a86a5c");
    }
    if (id === "books") return book(-38, 0, 42, 8, "#4f6688", "spine") + book(-35, -8, 38, 9, "#b85a4a", "pages", "#d4a843") + book(-36, -17, 34, 7, "#7d8f55", "spine", "#b85a4a") +
      specs(-18, -27) + mug(30, "#7d8f55", "#65763f");
    // a little posy in a stoneware jug tied with a ribbon: two kinds of flowers, buds, leafy sprigs
    return `<g>` + [[-3, -14, -14, -38], [0, -14, 2, -44], [3, -14, 14, -36], [-2, -14, -8, -30], [2, -14, 9, -28], [0, -14, -2, -34]].map(([x0, y0, x1, y1]) => `<path d="M${x0},${y0} Q${(x0 + x1) / 2},${(y0 + y1) / 2 + 3} ${x1},${y1}" fill="none" stroke="${G1}" stroke-width="1.3"/>`).join("") +
      leaf(-6, -24, -50, 10, 3.6, G3) + leaf(6, -22, 55, 10, 3.6, G2) + leaf(-10, -30, -70, 8, 3, G2) + leaf(10, -30, 65, 8, 3, G3) +
      bloom(-14, -39, "#c98478", "#d4a843", 5.4, 10) + bloom(2, -45, "#efe4cc", "#e8a33a", 5.8, -8) + bloom(14, -37, "#a99ab8", "#efe4cc", 5, 20) + bloom(-8, -31, "#efe4cc", "#e8a33a", 4.2, 30) +
      bud(9, -29, "#c98478", 30) + bud(-2, -34, "#a99ab8", -10) + `</g>` +
      `<path d="M-6,-14 C-9,-10 -10,-4 -7,0 H7 C10,-4 9,-10 6,-14Z" fill="#a3b58e" ${S(1.4)}/><ellipse cx="0" cy="-14" rx="6.4" ry="1.8" fill="#8a9a6a" ${S(1.1)}/><path d="M-5,-12 C-7,-8 -7,-4 -5,-2" fill="none" stroke="#fff3d6" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M-7.6,-9 C-3,-7.4 3,-7.4 7.6,-9" fill="none" stroke="#c98478" stroke-width="2.2"/><path d="M1,-8 C4,-6 5,-2 3,0 M1,-8 C-1,-5 0,-2 -2,0" fill="none" stroke="#c98478" stroke-width="1.4" stroke-linecap="round"/><path d="M1,-8.4 l-3,-2 v3.6Z M1,-8.4 l3,-2 v3.6Z" fill="#c98478" ${S(.7)}/>` +
      chinaCup(32, "#c98478", -1);
  }

  // ---------- the floor tiles in perspective ----------
  function floor(t, api) {
    const vx = (u, y) => 195 + (u - 195) * (1 + (y - FLOOR) / 220), rows = [FLOOR, 436, 456, 482, 514, 552, 600, 650];
    let s = `<rect x="0" y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${t.a}"/>`;
    for (let r = 0; r < rows.length - 1; r++) {
      const y0 = rows[r], y1 = rows[r + 1];
      for (let i = -7; i <= 7; i++) {
        const u0 = 195 + (i - .5) * 34, u1 = u0 + 34, p = [[vx(u0, y0), y0], [vx(u1, y0), y0], [vx(u1, y1), y1], [vx(u0, y1), y1]];
        const cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, cy = (y0 + y1) / 2, hw = (p[1][0] - p[0][0] + p[2][0] - p[3][0]) / 4, hh = (y1 - y0) / 2;
        const odd = (r + i) % 2 !== 0;
        if (t.id === "terracotta") {
          s += `<path d="M${p.map((q) => q[0].toFixed(1) + "," + q[1]).join(" L")}Z" fill="${odd ? t.a : t.c}"/>`;
        } else if (odd) {
          // the plain tile
          s += `<path d="M${p.map((q) => q[0].toFixed(1) + "," + q[1]).join(" L")}Z" fill="${t.a}"/>`;
        } else {
          // the patterned tile: a diamond, and a four-petal flower in the middle (Tile Garden)
          s += `<path d="M${p.map((q) => q[0].toFixed(1) + "," + q[1]).join(" L")}Z" fill="${t.d}" opacity=".35"/>` +
            `<path d="M${cx.toFixed(1)},${(cy - hh).toFixed(1)} L${(cx + hw).toFixed(1)},${cy} L${cx.toFixed(1)},${(cy + hh).toFixed(1)} L${(cx - hw).toFixed(1)},${cy}Z" fill="${t.b}"/>`;
          if (t.id === "garden" || t.id === "green" || t.id === "rose") s += [[0, -.5], [.5, 0], [0, .5], [-.5, 0]].map(([dx, dy]) => `<ellipse cx="${(cx + dx * hw).toFixed(1)}" cy="${(cy + dy * hh).toFixed(1)}" rx="${(hw * .22).toFixed(1)}" ry="${(hh * .22).toFixed(1)}" fill="${t.a}"/>`).join("") +
            `<ellipse cx="${cx.toFixed(1)}" cy="${cy}" rx="${(hw * .16).toFixed(1)}" ry="${(hh * .16).toFixed(1)}" fill="${t.c}"/>`;
          else s += `<path d="M${cx.toFixed(1)},${(cy - hh * .5).toFixed(1)} L${(cx + hw * .5).toFixed(1)},${cy} L${cx.toFixed(1)},${(cy + hh * .5).toFixed(1)} L${(cx - hw * .5).toFixed(1)},${cy}Z" fill="${t.c}"/>`;
        }
      }
      s += `<path d="M0,${y1} H${W}" stroke="${DIM}" stroke-opacity=".22" stroke-width="1.2"/>`;
    }
    for (let i = -7; i <= 8; i++) { const u = 195 + (i - .5) * 34; s += `<path d="M${vx(u, FLOOR).toFixed(1)},${FLOOR} L${vx(u, H).toFixed(1)},${H}" stroke="${DIM}" stroke-opacity=".22" stroke-width="1.2"/>`; }
    return s + `<path d="M0,${FLOOR} H${W}" ${S(1.8)}/>`;
  }

  // ---------- the glass house ----------
  const MULL = [8, 72, 136, 195, 254, 318, 382];
  const purY = (x) => { const t = x / 390; return 44 - 20 * t * (1 - t); };
  function glasshouse(fr, wl, wx, A) {
    const dusk = wx.id === "dusk", sky = dusk ? "#d9b8a8" : wx.id === "rain" ? "#c9d4d4" : "#dcece8", far = dusk ? "#8a8a78" : "#9fbf98", near = dusk ? "#6a7a5e" : "#7d9a64";
    let s = `<rect width="${W}" height="${KNEE}" fill="${sky}"/>`;
    if (dusk) s += `<path d="M0,180 H${W} V${KNEE} H0Z" fill="#e8c49a" opacity=".6"/><circle cx="300" cy="230" r="24" fill="#f0d0a0" opacity=".8"/>`;
    // the garden outside: far trees, a hedge, the windmill's sails far off (the zone's own windmill)
    s += `<path d="M0,250 C40,226 70,240 100,230 C140,214 170,236 210,226 C250,214 300,232 330,222 C360,214 380,226 ${W},222 V${KNEE} H0Z" fill="${far}"/>` +
      `<path d="M270,236 C282,222 318,222 330,236Z" fill="${dusk ? "#9a9a86" : "#b2cca8"}"/><path d="M298,232 C294,242 300,250 292,262 H306 C310,250 304,242 302,232Z" fill="${dusk ? "#b0a898" : "#d9cfb2"}" opacity=".85"/>` +
      `<ellipse cx="300" cy="231" rx="11" ry="2.2" fill="#3a2a1a" opacity=".2"/><g transform="translate(300 230)"><rect x="-9" y="-2" width="18" height="3" rx="1" fill="${dusk ? "#7a6a5a" : "#a8743f"}"/><path d="M-7,0 L-4,-28 H4 L7,0Z" fill="${dusk ? "#a89a8a" : "#e6dcc4"}" ${S(1.2)}/><path d="M-5,-28 Q0,-35 5,-28Z" fill="${dusk ? "#7a6a5a" : "#a8743f"}" ${S(1)}/><path d="M-2,0 V-6 Q0,-8 2,-6 V0" fill="${dusk ? "#6a5a4a" : "#8a5a3a"}"/>` +
        `<g class="${A}cv-sails">${[0, 90, 180, 270].map((r) => `<g transform="translate(0 -30) rotate(${r + 45})"><path d="M0,0 V-20" stroke="${dusk ? "#7a6a5a" : "#8a5a3a"}" stroke-width="1.6"/><rect x="0.8" y="-20" width="5" height="16" fill="${dusk ? "#c9bfb0" : "#efe4cc"}" opacity=".9" stroke="${dusk ? "#7a6a5a" : "#8a5a3a"}" stroke-width=".8"/><path d="M.8,-15 H5.8 M.8,-10 H5.8" stroke="${dusk ? "#7a6a5a" : "#8a5a3a"}" stroke-width=".6"/></g>`).join("")}</g></g>` +
      [[30, 220, 46, 1], [110, 238, 34, 2], [250, 236, 30, 3], [372, 210, 50, 4]].map(([x, y, r, k]) => bush(x, y, r, k, dusk)).join("") +
      `<path d="M0,290 C30,276 60,284 90,278 C130,270 160,286 200,280 C240,272 280,288 320,280 C350,274 370,282 ${W},280 V${KNEE} H0Z" fill="${near}"/>`;
    if (!dusk) s += `<g class="${A}cv-cloud"><path d="M40,60 c0,-8 10,-10 14,-5 c3,-8 17,-7 17,1 c6,0 6,8 1,8 h-28 c-6,0 -6,-4 -4,-4z" fill="#f2f6f2"/><path d="M200,110 c0,-6 8,-8 11,-4 c2,-6 13,-5 13,1 c5,0 5,6 1,6 h-22 c-5,0 -5,-3 -3,-3z" fill="#f2f6f2"/></g>`;
    // the glass itself: a pale tint, a few gleams
    s += `<rect width="${W}" height="${KNEE}" fill="#cfe3e6" opacity=".22"/>`;
    // the roof: ribs fanning up from the eave to a ridge above the top; a purlin
    s += `<path d="M0,${EAVE} H${W} V0 H0Z" fill="#e8f2ee" opacity=".25"/>`;
    for (let i = 0; i <= 8; i++) { const x = -60 + i * 64; s += `<path d="M${x},${EAVE} L${195 + (x - 195) * .35},-4" stroke="${fr.b}" stroke-width="6"/><path d="M${x},${EAVE} L${195 + (x - 195) * .35},-4" stroke="${fr.a}" stroke-width="3.6"/>`; }
    s += `<path d="M0,44 Q195,34 ${W},44" fill="none" stroke="${fr.b}" stroke-width="5"/><path d="M0,44 Q195,34 ${W},44" fill="none" stroke="${fr.a}" stroke-width="3"/>`;
    // the eave beam
    s += `<rect x="0" y="${EAVE - 4}" width="${W}" height="14" fill="${fr.a}" ${S(1.8)}/><path d="M0,${EAVE + 8} H${W}" stroke="${fr.b}" stroke-width="3"/><path d="M0,${EAVE - 2} H${W}" stroke="${fr.c}" stroke-width="1.6"/>` +
      [40, 104, 166, 224, 286, 350].map((x) => `<path d="M${x - 14},${EAVE + 10} Q${x},${EAVE + 26} ${x + 14},${EAVE + 10}" fill="none" stroke="${fr.a}" stroke-width="3"/>`).join("");
    // a climbing jasmine along the eave beam and down two mullions
    let vine = `<path d="M0,${EAVE + 14} C60,${EAVE + 26} 120,${EAVE + 8} 195,${EAVE + 18} C260,${EAVE + 26} 320,${EAVE + 10} ${W},${EAVE + 18}" fill="none" stroke="${G1}" stroke-width="2"/>`;
    for (let x = 6; x < W; x += 13) { const y = EAVE + 16 + Math.sin(x / 31) * 6; vine += leaf(x, y, (x * 37) % 360, 11, 4, (x / 13) % 3 < 1 ? G3 : (x / 13) % 3 < 2 ? G2 : G4); }
    [30, 92, 160, 230, 300, 360].forEach((x, i) => { const y = EAVE + 14 + Math.sin(x / 31) * 6; vine += [[0, 0], [5, 4], [-4, 5]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy + 6}" r="2.6" fill="#f5ecd6" ${S(.9)}/>`).join(""); });
    [[72, 1], [318, -1]].forEach(([x, k]) => { vine += `<path d="M${x},${EAVE + 16} C${x + 8 * k},${EAVE + 60} ${x - 6 * k},${EAVE + 100} ${x + 4 * k},${EAVE + 150}" fill="none" stroke="${G1}" stroke-width="1.6"/>` + [40, 70, 100, 130].map((d, j) => leaf(x + (j % 2 ? 5 : -5) * k, EAVE + 16 + d, j % 2 ? 140 : -140, 10, 4, j % 2 ? G2 : G3)).join(""); });
    const vineOut = vine;
    // the wall glazing: mullions, an arched head in every bay, a transom bar
    MULL.forEach((x) => { s += `<rect x="${x - 4}" y="${EAVE + 10}" width="8" height="${KNEE - EAVE - 10}" fill="${fr.a}" ${S(1.6)}/><path d="M${x + 2.5},${EAVE + 12} V${KNEE}" stroke="${fr.b}" stroke-width="2"/>`; });
    for (let i = 0; i < MULL.length - 1; i++) {
      const a = MULL[i] + 4, b = MULL[i + 1] - 4, m = (a + b) / 2, r = (b - a) / 2;
      s += `<path d="M${a},${EAVE + 10} V${EAVE + 22 + r} A${r},${r} 0 0 1 ${b},${EAVE + 22 + r} V${EAVE + 10}Z" fill="${fr.a}" ${S(1.2)}/>` +
        `<path d="M${a},${EAVE + 22 + r} A${r},${r} 0 0 1 ${b},${EAVE + 22 + r}" fill="none" stroke="${fr.b}" stroke-width="2"/>` +
        `<circle cx="${m}" cy="${EAVE + 20}" r="4" fill="none" stroke="${fr.b}" stroke-width="1.6"/>` +
        `<path d="M${a},236 H${b}" stroke="${fr.a}" stroke-width="5"/><path d="M${a},238 H${b}" stroke="${fr.b}" stroke-width="1.6"/>` +
        `<path d="M${a + 8},${EAVE + 60} L${a + 20},${EAVE + 46} M${a + 8},${EAVE + 78} L${a + 30},${EAVE + 54}" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>`;
    }
    // the knee wall (tap it)
    let kw = `<rect x="0" y="${KNEE}" width="${W}" height="${FLOOR - KNEE}" fill="${wl.a}"/>`;
    if (wl.id === "brick") for (let y = KNEE + 10, r = 0; y < FLOOR; y += 12, r++) { kw += `<path d="M0,${y} H${W}" stroke="${wl.b}" stroke-width="1.6"/>`; for (let x = (r % 2) * 14; x < W; x += 28) kw += `<path d="M${x},${y - 12} V${y}" stroke="${wl.b}" stroke-width="1.4"/>`; }
    else if (wl.id === "stone") for (let y = KNEE + 22, r = 0; y < FLOOR + 10; y += 24, r++) { kw += `<path d="M0,${y} H${W}" stroke="${wl.b}" stroke-width="1.6"/>`; for (let x = (r % 2) * 30 + 10; x < W; x += 60) kw += `<path d="M${x},${y - 24} V${y}" stroke="${wl.b}" stroke-width="1.4"/>`; }
    else if (wl.id === "tile") for (let x = 0; x < W; x += 16) kw += `<path d="M${x},${KNEE + 8} V${FLOOR}" stroke="${wl.b}" stroke-width="1.2"/>` + (x % 32 ? "" : `<path d="M${x},${KNEE + 30} h16 M${x + 16},${KNEE + 56} h16" stroke="${wl.b}" stroke-width="1.2"/>`);
    else for (let x = 14; x < W; x += 64) kw += `<rect x="${x}" y="${KNEE + 18}" width="50" height="${FLOOR - KNEE - 32}" fill="none" stroke="${wl.b}" stroke-width="2"/><path d="M${x + 1},${FLOOR - 15} V${KNEE + 19} H${x + 49}" fill="none" stroke="${wl.c}" stroke-width="1.6"/>`;
    kw += `<rect x="0" y="${KNEE - 2}" width="${W}" height="10" fill="${wl.c}" ${S(1.6)}/><path d="M0,${KNEE + 8} H${W}" stroke="${wl.b}" stroke-width="2.4"/>`;
    return { glass: s, knee: kw, vine: vineOut };
  }

  // the potting bench against the knee wall (Carrot Patch): seed trays, carrot tops, little pots, a trowel
  function bench(A, pp, pt) {
    let s = contact(195, 422, 80, 4) + `<rect x="118" y="352" width="154" height="9" fill="#a8743f" ${S(1.8)}/><path d="M120,354 H270" stroke="#c48e58" stroke-width="1.6"/>` +
      `<path d="M126,361 V420 M264,361 V420 M126,396 H264" stroke="#8a5a3a" stroke-width="5"/>`;
    // the plant you potted at the bench (the activity), standing at the right end
    // (picky run1: the right tree hid it) a little further left, and the right tree stands further right
    if (pt && pt.id !== "none") s += contact(282, KNEE + 1, 17, 2.6) + `<g class="${A}cv-sway">${g(282, KNEE, .85, potted(pp.id, pt.id))}</g>`;
    // a seed tray of carrot tops
    s += `<path d="M194,352 V336 H264 V352Z" fill="#a8743f" ${S(1.6)}/><path d="M194,344 H264" stroke="#8a5a3a" stroke-width="1.4"/><path d="M212,336 V352 M246,336 V352" stroke="#c48e58" stroke-width="1.6"/>` +
      `<path d="M196,338 C214,334 244,334 262,338" fill="#5a3e2a" ${S(1.2)}/>` +
      [204, 218, 232, 246, 258].map((x, i) => `<path d="M${x - 4},338 C${x - 4},331 ${x + 4},331 ${x + 4},338Z" fill="#e8a33a" ${S(1.1)}/><path d="M${x - 3},335 H${x + 3}" stroke="#c4802a" stroke-width=".9"/>`).join("") +
      `<g class="${A}cv-sway">` + [204, 218, 232, 246, 258].map((x, i) => [-16, 0, 14].map((a, j) => `<g transform="translate(${x} 332) rotate(${a + (i % 2 ? 4 : -4)})"><path d="M0,0 V${-18 - (j === 1 ? 6 : 0)}" stroke="${G1}" stroke-width="1.2"/>` +
        [6, 11, 16].map((y) => `<path d="M0,${-y} l-4,-3 M0,${-y} l4,-3" stroke="${(i + j) % 2 ? G2 : G3}" stroke-width="2.2" stroke-linecap="round"/>`).join("") + `</g>`).join("")).join("") + `</g>`;
    // little pots of seedlings
    s += [[140, "#b87048"], [158, "#c98a5a"], [176, "#b87048"]].map(([x, f], i) => g(x, 352, 1, pot(14, 12, f, "#d9a070")) + `<path d="M${x},${332} C${x - 6},${326 - i * 2} ${x - 8},${324 - i * 2} ${x - 7},${320 - i * 2} M${x},332 C${x + 5},${326 - i} ${x + 8},${324 - i} ${x + 7},${321 - i}" fill="none" stroke="${G2}" stroke-width="1.8"/>` +
      leaf(x - 7, 322 - i * 2, -60, 8, 3.4, G3) + leaf(x + 7, 322 - i, 60, 8, 3.4, G2)).join("");
    // a trowel and seed packets
    s += `<path d="M124,340 L118,322" stroke="#8a5a3a" stroke-width="3.4" stroke-linecap="round"/><path d="M117.4,321 C115,318 115,315 117,314 M117.4,321 L118.4,313.6 M117.4,321 C120,318 121,315 119.6,314" fill="none" stroke="#8a8a84" stroke-width="1.3" stroke-linecap="round"/>` +
      `<path d="M128,340 L131,326" stroke="#8a5a3a" stroke-width="3.4" stroke-linecap="round"/><path d="M131,326 L133,314 C137,315 138,321 134,327Z" fill="#a8a8a2" ${S(1.2)}/>` +
      `<path d="M120,352 L121,338 H133 L134,352Z" fill="#7d97b5" ${S(1.4)}/><path d="M120.6,341 H133.4" stroke="#647e9c" stroke-width="1.4"/><path d="M123,344 V350" stroke="#fff3d6" stroke-opacity=".4" stroke-width="1.4" stroke-linecap="round"/>` +
      `<g transform="rotate(-8 140 400)"><rect x="132" y="380" width="18" height="16" fill="#efe4cc" ${S(1.1)}/><path d="M132,383 H150" stroke="#d8cbb0" stroke-width="1.4"/><path d="M138,385 L141,394 L144,385Z" fill="#e8a33a" ${S(.9)}/><path d="M141,385 l-2,-3 M141,385 l2,-3" stroke="${G2}" stroke-width="1.2"/></g>` +
      `<rect x="155" y="381" width="18" height="15" fill="#c9d6c8" ${S(1.1)}/><path d="M155,384 H173" stroke="#a8b8a8" stroke-width="1.4"/>` + leaf(164, 394, 0, 9, 3.4, G2) +
      contact(214, 397, 30, 3) + `<rect x="190" y="372" width="48" height="24" fill="#a8743f" ${S(1.4)}/><path d="M190,380 H238 M190,388 H238" stroke="#8a5a3a" stroke-width="1.4"/><path d="M200,372 V396 M228,372 V396" stroke="#c48e58" stroke-width="2"/>` +
      `<path d="M196,372 L198,364 H212 L214,372Z M216,372 L218,362 H232 L234,372Z" fill="#b87048" ${S(1.2)}/><rect x="195" y="361" width="20" height="4" rx="1" fill="#c98a5a" ${S(1)}/><rect x="215" y="359" width="20" height="4" rx="1" fill="#c98a5a" ${S(1)}/>`;
    return s;
  }
  // a watering can on the floor (the Garden's own, in brass and copper)
  const can = `<path d="M-20,-1 C-24,-14 -22,-30 -16,-34 H16 C22,-30 24,-14 20,-1Z" fill="#b87048" ${S(1.8)}/>` +
    `<path d="M10,-33 C16,-28 18,-14 15,-2 H20 C24,-14 22,-30 16,-34Z" fill="${DIM}" opacity=".16"/><path d="M-15,-28 C-18,-18 -17,-10 -15,-4" fill="none" stroke="#d49a70" stroke-width="2.6" stroke-opacity=".8" stroke-linecap="round"/>` +
    `<path d="M-21,-16 H21" stroke="#9a5a38" stroke-width="2"/><path d="M-20,-1 H20" stroke="#9a5a38" stroke-width="2.6"/>` +
    `<path d="M-16,-34 C-12,-40 12,-40 16,-34Z" fill="#c98a5a" ${S(1.5)}/><ellipse cx="-4" cy="-38" rx="6" ry="2.2" fill="#9a5a38" ${S(1.2)}/>` +
    // the spout: from low on the body, long and thin, to the rose
    `<path d="M18,-12 L44,-46 L47,-43 L22,-6Z" fill="#b87048" ${S(1.5)}/><path d="M20,-10 L45,-44" stroke="#d49a70" stroke-width="1" stroke-opacity=".8"/>` +
    `<g transform="translate(43.8 -42.2) rotate(37)"><path d="M-3,-2 H3 L6,-7 H-6Z" fill="#c9a050" ${S(1.2)}/><ellipse cx="0" cy="-7.5" rx="6.5" ry="2.4" fill="#e0c27a" ${S(1.2)}/><path d="M-3.5,-7.5 H3.5 M0,-9 V-6" stroke="#a8823a" stroke-width=".9"/></g>` +
    // the handle arching over the top to the back, a double line for depth
    `<path d="M-14,-36 C-14,-56 14,-58 16,-36" fill="none" ${S(5.6)}/><path d="M-14,-36 C-14,-56 14,-58 16,-36" fill="none" stroke="#b87048" stroke-width="3"/><path d="M-12,-40 C-11,-52 10,-54 13,-40" fill="none" stroke="#d49a70" stroke-width="1" stroke-opacity=".8"/>` +
    `<path d="M-20,-24 C-30,-24 -30,-8 -20,-8" fill="none" ${S(5)}/><path d="M-20,-24 C-30,-24 -30,-8 -20,-8" fill="none" stroke="#b87048" stroke-width="2.4"/>`;

  // ---------- Potting Bench (the activity): pick a pot, scoop soil, plant, water; it grows, then sits on the bench ----------
  // Gentle: every tap moves it along, nothing can go wrong, no counts. The finished plant is saved (hidden slots pot and
  // potplant) and drawn on the room's potting bench.
  const POTS = [
    { id: "terracotta", name: "Terracotta", f: "#b87048", rim: "#c98a5a" },
    { id: "blue", name: "Blue Glaze", f: "#4f6688", rim: "#6a7fa0" },
    { id: "cream", name: "Cream", f: "#e6dcc4", rim: "#efe4cc" },
    { id: "copper", name: "Copper", f: "#c97a4c", rim: "#e0a272", band: "#c9a050" },
    { id: "moss", name: "Mossy Stone", f: "#a8a08a", rim: "#bdb59c", moss: true },
  ];
  const POTPLANTS = [
    { id: "carrot", name: "Carrot" }, { id: "fern", name: "Fern Cutting" }, { id: "basil", name: "Basil" },
    { id: "orchid", name: "Orchid" }, { id: "lemon", name: "Lemon Pip" }, { id: "succulent", name: "Succulent" },
  ];
  // a pot of soil, foot at 0,0, about 40 wide and 34 tall; soil 0 to 3 (how full)
  function potArt(p, soil = 3) {
    const glaze = p.id === "blue" || p.id === "cream" || p.id === "copper";
    let s = `<path d="M-20,-32 L-16,0 H16 L20,-32Z" fill="${p.f}" ${S(1.8)}/>`;
    if (p.id === "cream") s += `<path d="M-12,-30 L-10,-2 M-4,-30 V-2 M4,-30 V-2 M12,-30 L10,-2" stroke="#cfc3a6" stroke-width="1.6"/>`;
    if (p.band) s += `<path d="M-18.5,-16 H18.5" stroke="${p.band}" stroke-width="3"/><path d="M-18.2,-14.6 H18.2" stroke="#a8823a" stroke-width=".8"/>`;
    if (p.moss) s += [[-19.5, -30, 13, 7], [5, -14, 12, 6], [-17, -8, 8, 5]].map(([mx, my, mw, mh]) => `<path d="M${mx},${my} C${mx + mw * .15},${my - mh * .5} ${mx + mw * .4},${my - mh * .2} ${mx + mw * .5},${my - mh * .45} C${mx + mw * .65},${my - mh * .1} ${mx + mw * .85},${my - mh * .5} ${mx + mw},${my} C${mx + mw * .7},${my + mh * .55} ${mx + mw * .3},${my + mh * .55} ${mx},${my}Z" fill="#7d8f55"/>` +
      `<path d="M${mx + mw * .1},${my - mh * .15} C${mx + mw * .3},${my - mh * .45} ${mx + mw * .6},${my - mh * .35} ${mx + mw * .8},${my - mh * .2}" fill="none" stroke="#a3b37a" stroke-width="1.2" stroke-linecap="round"/>`).join("") + `<path d="M-12,-14 l4,-2 M2,-24 l5,1" stroke="#8a8270" stroke-width="1"/>`;
    s += `<path d="M19,-32 L15.5,-1 L9,-1 L12,-32Z" fill="${DIM}" opacity=".16"/><path d="M-15,-29 L-12.5,-3" stroke="#fff3d6" stroke-opacity="${glaze ? .55 : .22}" stroke-width="${glaze ? 3 : 2}" stroke-linecap="round"/>`;
    if (!glaze) s += `<path d="M-17,-29 Q0,-27 17,-29" fill="none" stroke="#efe0c4" stroke-opacity=".35" stroke-width="1.6"/>`;
    s += `<path d="M-16.4,-4.5 H16.4" stroke="${DIM}" stroke-opacity=".22" stroke-width="2.2"/><path d="M-19.5,-31 H19.5" stroke="${DIM}" stroke-opacity=".3" stroke-width="2.2"/>`;
    s += `<rect x="-23" y="-40" width="46" height="9" rx="2" fill="${p.rim}" ${S(1.6)}/><path d="M-21.5,-38 H21.5" stroke="#fff3d6" stroke-opacity=".4" stroke-width="1.3"/>`;
    if (soil > 0) s += `<ellipse cx="0" cy="${-40 + (3 - soil) * 1.2}" rx="${15 + soil * 2}" ry="${2 + soil}" fill="#5a3e2a"/>` + (soil > 1 ? `<path d="M-9,-40.5 q2,-1.6 4,0 M4,-41.5 q2,-1.6 4,0" fill="none" stroke="#7a5a3e" stroke-width=".9" stroke-linecap="round"/>` : "");
    return s;
  }
  // the plant in a pot, growing: stage 0 a seed, 1 a sprout, 2 young, 3 grown. Its base at 0,-40 (the soil)
  function potPlant(id, stage) {
    const y = -40, k = [0, .45, .8, 1.25][stage] || 0;
    if (!stage) return `<ellipse cx="0" cy="${y - 1}" rx="3" ry="2" fill="#c4a263" ${S(1)}/>`;
    if (stage === 1) return `<path d="M0,${y} C-1,${y - 8} 0,${y - 12} 0,${y - 14}" fill="none" stroke="${G2}" stroke-width="2"/>` + leaf(0, y - 13, -55, 9, 3.6, G3) + leaf(0, y - 13, 55, 9, 3.6, G2);
    const sc = (s) => `<g transform="translate(0 ${y}) scale(${k})">${s}</g>`;
    // (picky run2) the carrot keeps its feathery tops over a shouldered orange root; the fern cutting's long fronds get a
    // fine ink outline round every leaflet
    if (id === "carrot") return sc([-20, -8, 4, 16].map((a, i) => `<g transform="rotate(${a})"><path d="M0,0 V-46" stroke="${G1}" stroke-width="2"/>${[-12, -22, -32, -42].map((yy, j) => `<path d="M0,${yy} l-7,-6 M0,${yy} l7,-6" stroke="${(i + j) % 2 ? G2 : G3}" stroke-width="3.4" stroke-linecap="round"/>`).join("")}</g>`).join("") +
      (stage === 3 ? `<path d="M-9,4 C-10,-5 -6,-7 0,-7 C6,-7 10,-5 9,4Z" fill="#e0893a" ${S(1.3)}/><path d="M-5,-2 h3 M3,0 h3 M-4,2.6 h2.4" stroke="#b8643e" stroke-width="1" stroke-linecap="round"/><path d="M-5,-5 C-2,-6.4 2,-6.4 5,-5" fill="none" stroke="#f2b070" stroke-width="1.2" stroke-linecap="round"/>` : ""));
    if (id === "fern") { const fr = [-160, -132, -104, -76, -48, -20].map((a, i) => fernFrond(i % 2 ? 50 : 58, a)).join(""); return sc(fr.replace(/fill="#[0-9a-f]{6}"/g, `fill="${INK}" stroke="${INK}" stroke-width="1.1"`) + fr); }
    if (id === "basil") return sc(`<path d="M0,0 V-44" stroke="${G1}" stroke-width="2.4"/>` + [[-8, 60], [-20, 50], [-32, 40], [-42, 30]].map(([yy, r], i) => leaf(0, yy, -r - 20, 18 - i * 2, 8, i % 2 ? G2 : G3) + leaf(0, yy, r + 20, 18 - i * 2, 8, i % 2 ? G3 : G2)).join(""));
    if (id === "orchid") {
      const bloom = (x, yy, f) => `<g transform="translate(${x} ${yy})">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-5.5" rx="4" ry="6" fill="${f}" transform="rotate(${r})" ${S(1)}/>`).join("")}<circle r="2.4" fill="#d4a843"/></g>`;
      return sc(leaf(-2, 0, -70, 26, 8, G2) + leaf(2, 0, 70, 26, 8, G4) + `<path d="M0,-2 C-4,-30 4,-54 18,-62" fill="none" stroke="#6a7a4a" stroke-width="2"/>` +
        (stage === 3 ? bloom(18, -62, "#c9a0b8") + bloom(6, -54, "#efe4cc") + bloom(-1, -42, "#c9a0b8") : `<circle cx="16" cy="-60" r="3" fill="#c9a0b8"/>`));
    }
    if (id === "lemon") return sc(`<path d="M0,0 C-1,-20 1,-36 0,-44 M0,-36 L-10,-46 M0,-40 L10,-52" fill="none" stroke="#6a4a34" stroke-width="3" stroke-linecap="round"/>` + cluster(-10, -50, 10, 12, 10, 1) + cluster(10, -56, 10, 12, 10, 2) + cluster(0, -64, 9, 10, 10, 3) +
      (stage === 3 ? `<path d="M8,-52 V-48 M-10,-62 V-58" stroke="#6a4a34" stroke-width="1"/><circle cx="8" cy="-43" r="5" fill="#e6cc5a" ${S(1.2)}/><circle cx="-10" cy="-53" r="4.6" fill="#e6cc5a" ${S(1.2)}/>` : ""));
    return sc([0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<g transform="translate(0 -8) rotate(${r})"><path d="M0,0 C-6,-6 -5,-16 0,-20 C5,-16 6,-6 0,0Z" fill="${r % 90 ? "#8fae9a" : "#a3c2a8"}" ${S(1.2)}/></g>`).join("") +
      [0, 60, 120, 180, 240, 300].map((r) => `<g transform="translate(0 -8) rotate(${r + 30})"><path d="M0,0 C-4,-4 -3,-10 0,-12 C3,-10 4,-4 0,0Z" fill="#b9d4bc" ${S(1)}/></g>`).join("") + (stage === 3 ? `<circle cx="0" cy="-30" r="3.4" fill="#d9574a" ${S(1)}/><path d="M0,-12 V-27" stroke="${G1}" stroke-width="1.4"/>` : ""));
  }
  const potted = (potId, plantId, k = 1) => { const p = POTS.find((o) => o.id === potId) || POTS[0]; return `<g transform="scale(${k})">${potArt(p, 3)}${potPlant(plantId, 3)}</g>`; };

  const potShape = pot;   // (the activity keeps its chosen pot in a variable named pot)
  function openPotting(host) {
    const api = host.api, reduced = host.reduced, snd = host.sound, timers = [], fr = host.pick("frame"), wl = host.pick("wall"), lnp = host.pick("lanterns"), st = host.pick("stuffy"), wx = host.pick("weather") || { id: "sun" }, dusk = wx.id === "dusk";
    const later = (f, ms) => timers.push(setTimeout(f, reduced ? Math.min(ms, 120) : ms));
    let step = "pot", pot = null, soil = 0, plant = null, grown = 0, busy = false;
    host.el.innerHTML = `<style>.pb-hint{margin:6px 4px 0;text-align:center;font-size:15px;font-weight:900;color:var(--ink);min-height:20px}` +
      `.pb-row{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:10px}.pb-box{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}` +
      `.pb-svg{display:block;border:3px solid var(--ink);border-radius:22px;cursor:pointer}` +
      `.pb-opts{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:none;justify-content:safe center;min-height:68px}.pb-opts::-webkit-scrollbar{display:none}` +
      `.pb-opt{flex:none;width:62px;height:62px;padding:0;border-radius:16px;background:var(--cream);border:2.5px solid var(--ink);box-shadow:0 3px 0 var(--ink);cursor:pointer;font:inherit}` +
      `.pb-opt.on{background:var(--yel)}.pb-opt:active{transform:translateY(2px);box-shadow:none}.pb-opt svg{width:100%;height:100%;display:block}` +
      `.pb-again{flex:none;height:52px;padding:0 20px;border-radius:26px;background:var(--yel);border:2.5px solid var(--ink);box-shadow:0 3px 0 var(--ink);font-weight:900;font-size:16px;color:var(--ink);cursor:pointer;font-family:inherit}` +
      `.pb-tool{transition:transform .5s ease-in-out}.pb-drops{opacity:0}.pb-drops.on{opacity:1}.pb-drops.on .pb-d{animation:pb-fall .5s linear infinite}` +
      `.pb-pop{animation:pb-pop .5s ease-out;transform-box:fill-box;transform-origin:50% 100%}.pb-cheer{animation:rm-hop .5s ease-out;transform-box:fill-box;transform-origin:50% 100%}` +
      `.pb-sway{animation:cv-sway 6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes cv-sway{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg)}}` +
      `@keyframes pb-fall{from{transform:translateY(0)}to{transform:translateY(16px)}}@keyframes pb-pop{0%{transform:scale(.7)}60%{transform:scale(1.1)}100%{transform:scale(1)}}` +
      `@media (orientation: landscape) and (max-height: 560px){.pb-row{flex-direction:row}.pb-opts{flex-direction:column;flex-wrap:wrap;overflow:visible;justify-content:flex-start;align-content:flex-start;padding:2px 4px 4px 0;max-height:100%;min-width:68px}}` +
      `@media (prefers-reduced-motion: reduce){.pb-tool{transition:none}}</style>` +
      `<p class="pb-hint" id="pb-hint" aria-live="polite"></p><div class="pb-row"><div class="pb-box" id="pb-box"><svg class="pb-svg" id="pb-svg" role="img" aria-label="The potting bench, close up"></svg></div>` +
      `<div class="pb-opts" id="pb-opts" role="group" aria-label="Choices"></div></div>`;
    const $ = (id) => host.el.querySelector("#" + id), svg = $("pb-svg"), hint = (t) => { $("pb-hint").textContent = t; };
    const BENCH = 380, PX = 195, PK = 2.6, canHome = "translate(352px,380px) rotate(0deg)", trHome = "translate(104px,377px) rotate(55deg)";
    function scene() {
      // the glass wall and the garden behind run tall and wide, so any screen shape shows more glass house, never a bare band
      let s = `<rect x="-300" y="-300" width="990" height="${BENCH + 300}" fill="${dusk ? "#d9b8a8" : wx.id === "rain" ? "#c9d4d4" : "#dcece8"}"/>` + (dusk ? `<path d="M-300,150 H690 V${BENCH} H-300Z" fill="#e8c49a" opacity=".6"/>` : "") +
        `<path d="M-300,250 C-200,226 -100,240 0,230 C80,214 170,236 230,226 C300,214 380,232 450,222 C560,214 640,226 690,222 V${BENCH} H-300Z" fill="${dusk ? "#8a8a78" : "#9fbf98"}"/>` +
        [[-120, 230, 50], [30, 236, 40], [240, 230, 34], [400, 220, 54], [560, 230, 44]].map(([x, y, r], k) => bush(x, y, r, k + 1, dusk)).join("") +
        `<path d="M-300,290 C-200,276 -60,284 60,278 C160,270 260,288 360,280 C460,274 560,282 690,280 V${BENCH} H-300Z" fill="${dusk ? "#6a7a5e" : "#7d9a64"}"/>` + (wx.id === "rain" ? Array.from({ length: 40 }, (_, i) => `<path d="M${-280 + (i * 61) % 960},${-60 + (i * 41) % 300} v12" stroke="#f2f6f6" stroke-opacity=".8" stroke-width="1.8" stroke-linecap="round"/>`).join("") + `<rect x="-300" y="-300" width="990" height="${BENCH + 300}" fill="#8a9aa0" opacity=".12"/>` : "") + `<rect x="-300" y="-300" width="990" height="${BENCH + 300}" fill="#cfe3e6" opacity=".2"/>`;
      for (let x = -290; x < 690; x += 96) s += `<rect x="${x - 5}" y="-300" width="10" height="${BENCH + 300}" fill="${fr.a}" ${S(1.6)}/><path d="M${x + 3},-300 V${BENCH}" stroke="${fr.b}" stroke-width="2.4"/>` +
        `<path d="M${x + 5},40 A43,43 0 0 1 ${x + 91},40" fill="none" stroke="${fr.a}" stroke-width="6"/><path d="M${x + 5},236 H${x + 91}" stroke="${fr.a}" stroke-width="6"/>` +
        `<path d="M${x + 20},90 L${x + 36},70 M${x + 20},114 L${x + 48},80" stroke="#fff" stroke-opacity=".35" stroke-width="4"/>`;
      // jasmine along the top, a lantern
      s += `<path d="M-300,-10 C-100,4 100,-18 300,-4 C450,6 560,-12 690,-4" fill="none" stroke="${G1}" stroke-width="2.4"/>` + Array.from({ length: 40 }, (_, i) => leaf(-296 + i * 25, -6 + Math.sin(i) * 6, i * 47, 13, 5, i % 3 ? G2 : G3)).join("");
      // hanging from the roof: two ferns in baskets and a paper lantern; a shelf of little pots on the glass bar
      // the glass roof above (seen on tall screens): ribs rising to the ridge, an eave beam with brackets
      for (let i = 0; i <= 10; i++) { const x = -300 + i * 96; s += `<path d="M${x},-96 L${(195 + (x - 195) * .4).toFixed(1)},-420" stroke="${fr.b}" stroke-width="7"/><path d="M${x},-96 L${(195 + (x - 195) * .4).toFixed(1)},-420" stroke="${fr.a}" stroke-width="4.4"/>`; }
      s += `<path d="M-300,-210 Q195,-226 690,-210" fill="none" stroke="${fr.b}" stroke-width="5"/><path d="M-300,-210 Q195,-226 690,-210" fill="none" stroke="${fr.a}" stroke-width="3"/>` +
        `<rect x="-300" y="-100" width="990" height="14" fill="${fr.a}" ${S(1.8)}/><path d="M-300,-88 H690" stroke="${fr.b}" stroke-width="3"/><path d="M-300,-98 H690" stroke="${fr.c}" stroke-width="1.6"/>` +
        Array.from({ length: 11 }, (_, i) => -300 + i * 96).map((x) => `<path d="M${x - 16},-86 Q${x},-68 ${x + 16},-86" fill="none" stroke="${fr.a}" stroke-width="3"/>`).join("");
      // the room's own lanterns hang from the roof (a tall screen shows them); then the hanging baskets, bigger, and a palm frond reaching in
      if (lnp.id !== "none") Array.from({ length: 13 }, (_, i) => -260 + i * 76).forEach((x, i) => { const t = (x + 300) / 990, by = -210 - 32 * t * (1 - t); s += lantern(lnp.id, x, by + 20 + (i % 2) * 6, dusk, by + 1); });
      s += `<g transform="translate(40 -110) scale(1.4) translate(-40 -96)">${basket(40, 10, "fern", "")}</g><g transform="translate(350 -110) scale(1.4) translate(-350 -96)">${basket(350, 26, "ivy", "")}</g>`;
      s += `<g transform="translate(-30 170) rotate(28)">${frond(150, 70, "")}</g>`;
      s += `<rect x="-300" y="232" width="990" height="7" fill="#a8743f" ${S(1.4)}/>` + `<path d="M132,232 V220 H262 V232Z" fill="#a8743f" ${S(1.4)}/><path d="M132,226 H262" stroke="#8a5a3a" stroke-width="1.2"/><path d="M134,221.5 C170,219 224,219 260,221.5" fill="#5a3e2a" ${S(1)}/>` +
        Array.from({ length: 9 }, (_, i) => { const x = 142 + i * 13.5, h = 10 + (i * 5) % 7; return `<path d="M${x},221 C${x - 1},${221 - h * .5} ${x + 1},${221 - h * .8} ${x},${221 - h}" fill="none" stroke="${G1}" stroke-width="1.3"/>` + leaf(x, 221 - h, -58, 8, 3.4, i % 2 ? G2 : G3) + leaf(x, 221 - h, 58, 8, 3.4, i % 2 ? G3 : G2); }).join("") +
        [[-60, "#b87048"], [-20, "#c98a5a"], [420, "#e6dcc4"], [456, "#b87048"]].map(([x, f], i) => g(x, 232, .55, potShape(30, 24, f, "#d9a070") + leaf(0, -34, -40, 18, 6, G2) + leaf(0, -34, 30, 20, 6, G3) + (i % 2 ? leaf(0, -34, 0, 22, 6, G4) : ""))).join("");
      // the bench top (wide), the knee wall under it
      s += `<rect x="-300" y="${BENCH + 30}" width="990" height="400" fill="${wl.a}"/>` + (wl.id === "brick" ? Array.from({ length: 8 }, (_, r) => { const y = BENCH + 44 + r * 14; let b = `<path d="M-300,${y} H690" stroke="${wl.b}" stroke-width="1.6"/>`; for (let x = -300 + (r % 2) * 16; x < 690; x += 32) b += `<path d="M${x},${y} V${y + 14}" stroke="${wl.b}" stroke-width="1.4"/>`; return b; }).join("") : `<path d="M-300,${BENCH + 60} H690 M-300,${BENCH + 92} H690" stroke="${wl.b}" stroke-width="2"/>`) +
        `<rect x="-300" y="${BENCH}" width="990" height="24" fill="#a8743f" ${S(2)}/><path d="M-300,${BENCH + 4} H690" stroke="#c48e58" stroke-width="2.4"/><path d="M-300,${BENCH + 24} H690" stroke="#74482d" stroke-width="5"/>` +
        `<path d="M-300,${BENCH + 30} H690 V${BENCH + 44} H-300Z" fill="${DIM}" opacity=".14"/>` +
        Array.from({ length: 9 }, (_, i) => -250 + i * 120).map((x) => `<path d="M${x},${BENCH + 2} V${BENCH + 22}" stroke="#8a5a3a" stroke-width="1.6"/>`).join("") +
        `<path d="M-300,${BENCH + 9} C-100,${BENCH + 7} 200,${BENCH + 11} 690,${BENCH + 9}" fill="none" stroke="#b07a46" stroke-width="1.2"/>` +
        `<path d="M40,${BENCH + 1} L250,${BENCH + 1} L272,${BENCH + 22} L64,${BENCH + 22}Z" fill="${SUN}" opacity=".22"/>`;
      // the soil sack (left), a seed tray behind, the plushie watching (right), the can
      const bur = R.uid("bur");
      s += `<defs><pattern id="${bur}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#c4a882"/><path d="M0,1.5 H6 M0,4.5 H6" stroke="#b39672" stroke-width="1"/><path d="M1.5,0 V6 M4.5,0 V6" stroke="#d2b894" stroke-width=".8"/></pattern></defs>` +
        `<path d="M20,${BENCH} C14,${BENCH - 40} 22,${BENCH - 80} 36,${BENCH - 96} L104,${BENCH - 96} C118,${BENCH - 80} 126,${BENCH - 40} 120,${BENCH}Z" fill="url(#${bur})" ${S(2)}/>` +
        `<path d="M98,${BENCH - 92} C112,${BENCH - 70} 118,${BENCH - 40} 114,${BENCH - 2} H120 C126,${BENCH - 40} 118,${BENCH - 80} 104,${BENCH - 96}Z" fill="${DIM}" opacity=".16"/>` +
        `<path d="M30,${BENCH - 86} C40,${BENCH - 60} 34,${BENCH - 30} 30,${BENCH - 4}" fill="none" stroke="#a88a62" stroke-width="1.8"/>` +
        `<path d="M22,${BENCH - 6} H118" stroke="#8a6a46" stroke-width="1.4" stroke-dasharray="4 3"/>` +
        `<path d="M36,${BENCH - 96} C50,${BENCH - 110} 90,${BENCH - 110} 104,${BENCH - 96} C90,${BENCH - 88} 50,${BENCH - 88} 36,${BENCH - 96}Z" fill="#5a3e2a" ${S(1.6)}/>` +
        `<path d="M50,${BENCH - 100} q4,-3 8,0 M66,${BENCH - 103} q4,-3 8,0 M82,${BENCH - 99} q4,-3 8,0" fill="none" stroke="#7a5a3e" stroke-width="1.8" stroke-linecap="round"/>` +
        `<path d="M126,${BENCH} C130,${BENCH - 5} 142,${BENCH - 5} 146,${BENCH}Z" fill="#5a3e2a"/>` +
        `<rect x="40" y="${BENCH - 66}" width="60" height="30" rx="3" fill="#efe4cc" ${S(1.4)}/><rect x="44" y="${BENCH - 62}" width="52" height="22" rx="2" fill="none" stroke="#a88a62" stroke-width="1" stroke-dasharray="3 2"/><path d="M58,${BENCH - 43} C57,${BENCH - 49} 59,${BENCH - 53} 58,${BENCH - 57}" fill="none" stroke="${G1}" stroke-width="1.6" stroke-linecap="round"/>${leaf(58, BENCH - 51, -62, 9, 3.6, G2)}${leaf(58, BENCH - 54, 58, 9, 3.6, G3)}<path d="M52,${BENCH - 43} H64" stroke="#8a6a46" stroke-width="1.6" stroke-linecap="round"/><path d="M70,${BENCH - 56} H90 M70,${BENCH - 50} H88 M70,${BENCH - 44} H84" stroke="#a88a62" stroke-width="2" stroke-linecap="round"/>` +
        `<path d="M24,${BENCH - 20} C60,${BENCH - 12} 90,${BENCH - 14} 118,${BENCH - 24}" fill="none" stroke="#a88a62" stroke-width="2"/>` + contact(70, BENCH + 2, 54, 4) +
        `<g transform="translate(-108 0) rotate(8 132 ${BENCH})"><rect x="122" y="${BENCH - 30}" width="22" height="30" fill="#c9d6c8" ${S(1.4)}/><circle cx="133" cy="${BENCH - 18}" r="5" fill="#e8a33a" ${S(1)}/><path d="M126,${BENCH - 6} H140" stroke="#7d8f55" stroke-width="1.6"/></g>` +
        `<rect x="-36" y="${BENCH - 34}" width="26" height="34" rx="4" fill="#cfe3e6" opacity=".8" ${S(1.6)}/><rect x="-38" y="${BENCH - 40}" width="30" height="7" rx="2" fill="#c9a050" ${S(1.4)}/><path d="M-32,${BENCH - 4} V${BENCH - 18} H-14 V${BENCH - 4}Z" fill="#c4a263"/>` +
        [0, 10, 20].map((d) => g(-90, BENCH - d, .9, `<path d="M-20,-14 L-16,0 H16 L20,-14Z" fill="#b87048" ${S(1.6)}/>`)).join("");
      s += `<ellipse id="pb-trs" cx="132" cy="${BENCH + 1}" rx="30" ry="2.6" fill="#3a2a1a" opacity=".18"/>`;
      s += `<g class="pb-tool" id="pb-tr" style="transform:${trHome}"><path d="M0,0 L18,-26" stroke="#8a5a3a" stroke-width="5" stroke-linecap="round"/><path d="M18,-26 L30,-46 C38,-44 40,-34 30,-28Z" fill="#a8a8a2" ${S(1.4)}/><g id="pb-scoop" opacity="0"><ellipse cx="31" cy="-37" rx="7" ry="4" fill="#5a3e2a"/></g></g>`;
      // the pot, then the watering can (it faces the pot, so its spout points left), then the plushie on the shelf
      s += contact(PX, BENCH + 2, 56, 5) + `<g transform="translate(${PX} ${BENCH}) scale(${PK})"><g id="pb-pot"></g><g id="pb-plant"></g></g>`;
      s += contact(356, BENCH + 1, 32, 3) + `<g class="pb-tool" id="pb-can" style="transform:${canHome}"><g transform="scale(-1.3 1.3)">${can}</g><g class="pb-drops" id="pb-drops" transform="translate(-64 -65.4) rotate(40)">` +
        [[0, 2], [-5, 10], [5, 13], [-1, 21]].map(([x, y], k) => `<g class="pb-d" style="animation-delay:${-k * .12}s"><ellipse cx="${x}" cy="${y}" rx="2.6" ry="3.6" fill="#8fb8d8" ${S(1.2)}/></g>`).join("") + `</g></g>`;
      // (picky run1: on the bench it stood over the can's spout while the hint asks for the can) the plushie watches from
      // the glass shelf above, beside the seedling tray, so the can is always in full view
      s += contact(316, 233, 32, 3) + `<g id="pb-pl"><svg x="272" y="${232 - 100}" width="90" height="104" viewBox="-34 -50 268 306" overflow="visible">${inner(api.plush(st.id))}</svg></g>`;
      // light from the upper left, in two layers; the right side in shade
      s += `<g pointer-events="none"><path d="M-300,-300 L40,-300 L300,${BENCH} L120,${BENCH}Z" fill="${SUN}" opacity=".14"/><path d="M-200,-300 L-60,-300 L230,${BENCH} L160,${BENCH}Z" fill="${SUN}" opacity=".12"/>` +
        `<path d="M360,-300 H690 V${BENCH + 430} H420Z" fill="${DIM}" opacity=".1"/></g>`;
      svg.innerHTML = s;
    }
    const pop = (el) => { if (reduced) return; el.setAttribute("class", ""); void el.getBoundingClientRect(); el.setAttribute("class", "pb-pop"); };
    function drawPot(p) { $("pb-pot").innerHTML = pot ? potArt(POTS.find((o) => o.id === pot), soil) : `<ellipse cx="0" cy="0" rx="22" ry="3" fill="${DIM}" opacity=".12"/>`; if (p) pop($("pb-pot")); }
    function drawPlant(p) { $("pb-plant").innerHTML = plant ? `<g class="${grown === 3 && !reduced ? "pb-sway" : ""}">${potPlant(plant, grown)}</g>` : ""; if (p) pop($("pb-plant")); }
    function cheer() { const f = $("pb-pl"); if (reduced) return; f.setAttribute("class", ""); void f.getBoundingClientRect(); f.setAttribute("class", "pb-cheer"); }
    const tile = (inner) => `<svg viewBox="0 0 80 80" aria-hidden="true">${inner}</svg>`;
    function opts() {
      const o = $("pb-opts");
      if (step === "pot" || step === "soil") o.innerHTML = POTS.map((p) => `<button type="button" class="pb-opt${p.id === pot ? " on" : ""}" data-pot="${p.id}" aria-pressed="${p.id === pot}" aria-label="${p.name} pot">${tile(g(40, 70, 1.25, potArt(p, 0)))}</button>`).join("");
      else if (step === "plant") o.innerHTML = POTPLANTS.map((p) => `<button type="button" class="pb-opt" data-plant="${p.id}" aria-label="Plant ${p.name}">${tile(`<rect x="16" y="10" width="48" height="60" rx="3" fill="#efe4cc" ${S(2)}/><path d="M16,24 H64" stroke="#c4a882" stroke-width="2"/>` + g(40, 104, .62, potPlant(p.id, 3)))}</button>`).join("");
      else if (step === "done") o.innerHTML = `<button type="button" class="pb-again" id="pb-again">Pot another</button>`;
      else o.innerHTML = "";
    }
    function say() {
      hint({ pot: "Pick a pot.", soil: soil ? "A bit more soil..." : "Tap the soil to scoop some in.", plant: "What will you plant?", water: grown ? "It's growing! A little more water." : "Tap the watering can.",
        done: "All potted! It's on your bench now." }[step]);
    }
    function scoop() {
      busy = true; const tr = $("pb-tr"); $("pb-trs").setAttribute("opacity", "0");
      tr.style.transform = "translate(60px,300px) rotate(-10deg)"; $("pb-scoop").setAttribute("opacity", "1");
      snd.hush(0, .25, { freq: 900, vol: .12 });
      later(() => { tr.style.transform = `translate(${PX - 64}px,${BENCH - 110}px) rotate(70deg)`; }, 420);
      later(() => { $("pb-scoop").setAttribute("opacity", "0"); soil++; drawPot(true); snd.tone(440 + soil * 80, 0, .12); }, 900);
      later(() => { tr.style.transform = trHome; $("pb-trs").setAttribute("opacity", ".18"); busy = false; if (soil >= 3) { step = "plant"; opts(); } say(); }, 1250);
    }
    function water() {
      busy = true; const c = $("pb-can"), d = $("pb-drops");
      c.style.transform = `translate(${PX + 92}px,${BENCH - 183}px) rotate(-40deg)`;   // the rose over the pot, the spout tipped down
      later(() => { d.classList.add("on"); snd.hush(0, .7, { freq: 2600, vol: .16 }); }, 520);
      later(() => {
        d.classList.remove("on"); grown++; drawPlant(true);
        snd.notes(grown === 3 ? [[523, 0, 1], [659, 1, 1], [784, 2, 2]] : [[523, 0, 1], [659, 1, 1]], 300);
      }, 1300);
      later(() => {
        c.style.transform = canHome; busy = false;
        if (grown >= 3) { step = "done"; host.setPick("pot", pot); host.setPick("potplant", plant); cheer(); snd.notes([[784, 0, 1], [988, 1, 2]], 320); opts(); }
        say();
      }, 1650);
    }
    svg.addEventListener("click", () => { if (busy) return; if (step === "soil") scoop(); else if (step === "water") water(); });
    $("pb-opts").addEventListener("click", (e) => {
      const b = e.target.closest && e.target.closest("button"); if (!b || busy) return;
      if (b.id === "pb-again") { step = "pot"; pot = null; soil = 0; plant = null; grown = 0; drawPot(); drawPlant(); opts(); say(); snd.tone(587, 0, .12); return; }
      if (b.getAttribute("data-pot")) { pot = b.getAttribute("data-pot"); if (step === "pot") step = "soil"; drawPot(true); opts(); say(); snd.tone(523, 0, .12); return; }
      if (b.getAttribute("data-plant")) { plant = b.getAttribute("data-plant"); grown = 0; step = "water"; drawPlant(true); opts(); say(); snd.tone(659, 0, .14); }
    });
    scene(); drawPot(); drawPlant(); opts(); say();
    const refit = host.fit($("pb-box"), svg, { w: 390, h: 470, maxH: 680 });
    // a wide screen: show more bench either side rather than a letterbox
    const wide = () => { const W = $("pb-box").clientWidth, Hb = $("pb-box").clientHeight; if (W && Hb && W / Hb > 390 / 470) { const w = 470 * W / Hb, x = 195 - w / 2; svg.setAttribute("viewBox", `${x.toFixed(1)} 0 ${w.toFixed(1)} 470`); const k = Hb / 470; svg.style.width = Math.floor(w * k) + "px"; svg.style.height = Math.floor(Hb) + "px"; } };
    wide(); addEventListener("resize", wide); if (window.ResizeObserver) new ResizeObserver(wide).observe($("pb-box"));
    return () => { timers.forEach(clearTimeout); removeEventListener("resize", wide); };
  }

  // the little glass house for the top bar
  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M8,20 C8,8 52,8 52,20 V42 H8Z" fill="#dcece8" ${S(2.2)}/><path d="M18,12 V42 M30,8 V42 M42,12 V42 M8,26 H52" stroke="#7fa39a" stroke-width="2"/>` +
    `<path d="M8,32 H52 V42 H8Z" fill="#b8735a" ${S(2)}/><path d="M20,30 C16,22 24,18 26,24 M38,30 C40,20 46,22 44,28" fill="none" stroke="#5d8a50" stroke-width="2.4"/></svg>`;

  function draw(api) {
    const P = (id) => api.pick(id);
    const fr = P("frame"), pl = P("plants"), tl = P("tiles"), ch = P("chair"), cu = P("cushion"), se = P("setting"), ln = P("lanterns"), st = P("stuffy"), wl = P("wall"), wx = P("weather");
    const live = !api.reduced, A = live ? "rm-anim " : "", lit = wx.id === "dusk", set = plantSet(pl.id, A), gh = glasshouse(fr, wl, wx, A);
    let s = `<defs><style>.rm-anim.cv-sway{animation:cv-sway 6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}` +
      `.rm-anim.cv-swing{animation:cv-swing 5s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}.rm-anim.cv-light{animation:cv-light 12s ease-in-out infinite}` +
      `.rm-anim.cv-rain{animation:cv-rain 1.6s linear infinite}.rm-anim.cv-rain.b{animation-delay:-.8s}.rm-anim .cv-steam,.cv-steam.rm-anim{animation:cv-steam 3s ease-in-out infinite}` +
      `.rm-anim.cv-cloud{animation:cv-cloud 50s linear infinite}.rm-anim.cv-sails{animation:cv-spin 14s linear infinite;transform-origin:0 -30px}` +
      `@keyframes cv-sway{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg)}}@keyframes cv-swing{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}` +
      `@keyframes cv-light{0%,100%{transform:translateX(0);opacity:1}50%{transform:translateX(8px);opacity:.75}}@keyframes cv-rain{from{transform:translateY(-60px);opacity:0}15%{opacity:.8}to{transform:translateY(120px);opacity:0}}` +
      `@keyframes cv-steam{0%,100%{opacity:.2;transform:translateY(2px)}50%{opacity:.85;transform:translateY(-3px)}}@keyframes cv-cloud{from{transform:translateX(-60px)}to{transform:translateX(120px)}}@keyframes cv-spin{to{transform:rotate(360deg)}}</style></defs>`;

    // the glass and the frame (tap the frame or the glass for the frame colour; the sky for the weather)
    s += `<g data-slot="frame" data-hop="frame">${gh.glass}</g>`;
    if (wx.id === "rain") {
      let rn = "";
      for (let i = 0; i < 22; i++) { const x = 14 + (i * 53) % 370, y = 110 + (i * 37) % 200; rn += `<path class="${A}cv-rain${i % 2 ? " b" : ""}" d="M${x},${y} v10" stroke="#f2f6f6" stroke-opacity=".85" stroke-width="1.6" stroke-linecap="round"/>`; }
      s += `<g pointer-events="none">${rn}<rect width="${W}" height="${KNEE}" fill="#8a9aa0" opacity=".12"/></g>`;
    }
    s += `<g pointer-events="none" class="${A}cv-sway">${gh.vine}</g>`;
    // the hanging baskets from the eave beam
    s += `<g data-slot="plants">${basket(58, 26, set.hang, A)}${basket(334, 40, set.hang, A)}</g>`;
    // the lanterns from the roof ribs (Lantern Festival)
    // ten of them, all the way across the roof, at two drops; no lanterns: nothing hangs there (just a clear tap area)
    if (ln.id !== "none") s += `<g data-slot="lanterns" data-hop="lanterns">` + Array.from({ length: 10 }, (_, i) => { const x = Math.round(22 + i * 38.4), y = Math.round(purY(x)) + (i % 2 ? 10 : 5); return `<g class="${A}cv-swing" style="animation-delay:-${i * .9}s">${lantern(ln.id, x, y, lit, purY(x) + 1)}</g>`; }).join("") + `</g>`;
    else s += `<g data-slot="lanterns" data-hop="lanterns"><rect x="0" y="34" width="${W}" height="40" fill="transparent"/></g>`;
    // the knee wall, and the potting bench against it (Carrot Patch)
    s += `<g data-slot="wall" data-hop="wall">${gh.knee}</g>` + `<g data-say="bench">${bench(A, P("pot"), P("potplant"))}</g>`;
    // the floor tiles (Tile Garden)
    s += `<g data-slot="tiles" data-hop="tiles">${floor(tl, api)}</g>`;
    // the shade side and the floor under the far plants
    s += `<path d="M300,${FLOOR} H${W} V${H} H360Z" fill="${DIM}" opacity=".1" pointer-events="none"/><path d="M0,${FLOOR} H${W} V${FLOOR + 10} H0Z" fill="${DIM}" opacity=".12" pointer-events="none"/>`;
    // the big plants left and right
    s += `<g data-slot="plants" data-hop="plants">${g(46, 470, .95, set.L)}${g(368, 452, .92, set.Rt)}</g>`;
    // visiting beetles you have found (read only), on the palm's pot rim and the bench
    const got = api.found.beetles().slice(-3), spots = [[70, 418, -20], [244, 346, 10], [354, 404, 15]];
    got.forEach((b, i) => { const [x, y, r] = spots[i]; s += `<g pointer-events="none" transform="rotate(${r} ${x} ${y})"><image href="${b.img}" x="${x - 13}" y="${y - 22}" width="26" height="26"/></g>`; });
    // the watering can by the bench
    s += contact(200, 540, 30, 5) + g(196, 540, 1.05, can);
    // the tea table (left front) and its setting
    s += `<g data-slot="setting" data-hop="setting">${g(112, 452, .96, table(fr) + setting(se.id, live))}</g>`;
    // the chair (right front), its cushion, and the plushie on it
    s += contact(298, 582, 50, 6) + `<g data-slot="chair" data-hop="chair">${g(298, 528, .7, chair(ch.id, cu))}</g>`;
    // (picky run1) the picked cushion was all under the plushie, so the chair also holds the tile's square tufted
    // cushion; (Jaime) it sits BEHIND the plushie, leaning on the chair back at its side, so the plushie shows whole
    s += `<g data-slot="cushion" data-hop="cushion">${g(315, 490, 1, `<g transform="rotate(12) scale(.78) translate(-40 -41)">${cushionTile(cu)}</g>`)}</g>`;
    s += `<g data-slot="stuffy" data-say="stuffy"><g data-hop="stuffy"><svg x="253" y="440" width="86" height="99" viewBox="-34 -50 268 306" overflow="visible">${inner(api.plush(st.id))}</svg></g></g>`;
    // a fern in a pot at the front left, cropped by the edge, for depth
    const ff = fernCrown(-40, 20, 64, A);
    s += `<g pointer-events="none">${g(-6, 612, 1.1, ff.back + pot(50, 34) + ff.front)}</g>`;
    // the light from the upper left: two layered shafts, a pool on the floor
    if (!lit) s += `<g pointer-events="none"><g class="${A}cv-light"><path d="M20,0 L160,0 L330,600 L120,600Z" fill="${SUN}" opacity="${wx.id === "rain" ? .08 : .16}"/><path d="M60,0 L130,0 L260,600 L170,600Z" fill="${SUN}" opacity="${wx.id === "rain" ? .06 : .14}"/></g></g>`;
    else s += `<rect width="${W}" height="${H}" fill="#3a2a4a" opacity=".12" pointer-events="none"/>`;
    return s;
  }

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const clip = (api, bg, body) => { const id = api.uid("cvt"); return `<defs><clipPath id="${id}"><rect x="6" y="6" width="68" height="68" rx="12"/></clipPath></defs><g clip-path="url(#${id})"><rect x="6" y="6" width="68" height="68" fill="${bg}"/>${body}</g><rect x="6" y="6" width="68" height="68" rx="12" fill="none" ${S(2.2)}/>`; };
  const frameTile = (o, api) => clip(api, "#dcece8", `<path d="M22,74 V36 A18,18 0 0 1 58,36 V74" fill="none" stroke="${o.b}" stroke-width="8"/><path d="M22,74 V36 A18,18 0 0 1 58,36 V74" fill="none" stroke="${o.a}" stroke-width="5"/><path d="M40,18 V74 M22,52 H58" stroke="${o.a}" stroke-width="4"/>`);
  const plantTile = (o, api) => clip(api, "#dcece8", g(40, 74, .34, plantSet(o.id, "").L));
  const tileTile = (o, api) => clip(api, o.a, `<path d="M40,14 L66,40 L40,66 L14,40Z" fill="${o.b}"/>` + (o.id === "terracotta" ? `<path d="M6,40 H74 M40,6 V74" stroke="${o.c}" stroke-width="3"/>` : [[40, 27], [53, 40], [40, 53], [27, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${o.a}"/>`).join("") + `<circle cx="40" cy="40" r="5" fill="${o.c}"/>`));
  const chairTile = (o, api) => g(40, 50, .36, chair(o.id, api.pick("cushion")));
  const cushionTile = (o) => `<path d="M12,20 C28,16 52,16 68,20 C72,34 72,48 68,62 C52,66 28,66 12,62 C8,48 8,34 12,20Z" fill="${o.a}" ${S(2)}/>` +
    `<path d="M40,41 L18,24 M40,41 L62,24 M40,41 L18,58 M40,41 L62,58" stroke="${o.b}" stroke-width="1.8" stroke-linecap="round"/><path d="M14,22 C28,18.5 52,18.5 66,22" fill="none" stroke="#fff3d6" stroke-opacity=".4" stroke-width="2"/>` +
    `<path d="M12,20 C28,16 52,16 68,20 C72,34 72,48 68,62 C52,66 28,66 12,62 C8,48 8,34 12,20Z" fill="none" stroke="${o.b}" stroke-width="1.4" stroke-dasharray="3 2" transform="translate(40 41) scale(.9) translate(-40 -41)"/><circle cx="40" cy="41" r="3.6" fill="${o.b}" ${S(1.2)}/>`;
  const settingTile = (o) => g(40, 54, 1, setting(o.id, false));
  const lanternTile = (o, api) => o.id === "none" ? clip(api, "#dcece8", `<rect x="0" y="2" width="80" height="5" fill="#7d9a94" ${S(1.2)}/><path d="M28,34 L52,58 M52,34 L28,58" stroke="#b9c9c4" stroke-width="3" stroke-linecap="round"/>`) : clip(api, "#dcece8", `<rect x="0" y="2" width="80" height="5" fill="#7d9a94" ${S(1.2)}/>` + g(40, 0, 1.3, lantern(o.id, 0, 24, false, 4.5)));
  const plushTile = (o, api) => `<svg x="-2" y="0" width="84" height="80" viewBox="-34 -50 268 306">${inner(api.plush(o.id))}</svg>`;
  const wallTile = (o, api) => clip(api, o.a, `<rect x="6" y="6" width="68" height="10" fill="${o.c}"/>` + (o.id === "brick" ? [28, 40, 52, 64].map((y, r) => `<path d="M6,${y} H74" stroke="${o.b}" stroke-width="2"/>` + [0, 1, 2].map((k) => `<path d="M${(r % 2) * 12 + 12 + k * 24},${y - 12} V${y}" stroke="${o.b}" stroke-width="2"/>`).join("")).join("") : `<rect x="16" y="26" width="48" height="38" fill="none" stroke="${o.b}" stroke-width="3"/>`));
  const weatherTile = (o, api) => clip(api, o.id === "dusk" ? "#d9b8a8" : o.id === "rain" ? "#c9d4d4" : "#dcece8", `<path d="M6,56 C26,46 46,58 74,48 V74 H6Z" fill="${o.id === "dusk" ? "#6a7a5e" : "#7d9a64"}"/>` +
    (o.id === "sun" ? `<circle cx="54" cy="26" r="9" fill="#f4dc9a" ${S(1.6)}/>` : o.id === "rain" ? [20, 34, 48, 62].map((x, i) => `<path d="M${x},${18 + i * 5} v12" stroke="#7d97b5" stroke-width="2.4" stroke-linecap="round"/>`).join("") : `<circle cx="52" cy="38" r="10" fill="#f0d0a0"/>` + lantern("paper", 24, 14, true)));

  // the room's music (room-music.js plays it; Jaime 2026-12-27: "add some music to all of the special rooms"):
  // light acoustic guitar picking, a flute with the tune and now and then a bird or two
  // (gently: two tiny chirps in a gap). G major, 4/4 at 76; A, its second ending, B; about 2.5 minutes
  const MUSIC = {
    bpm: 76, meter: 4, level: 4.15, echo: [1.7, 0.22], accLo: 43, pattern: "pick4",
    inst: { lead: "flute", alt: "guitar", acc: "guitar", bass: "guitar" }, mix: { acc: 0.5, bass: 0.6 },
    sections: {
      A: { chords: "G Em C D G Em Am7 D7",
        tune: "D5:1.5 B4:0.5 D5:1 G5:1 | E5:1.5 D5:0.5 B4:2 | C5:1 E5:1 G5:1 E5:1 | F#5:3 r:1 | G5:1.5 F#5:0.5 D5:1 B4:1 | E5:1 G5:1 B4:2 | C5:1 E5:0.5 D5:0.5 C5:1 A4:1 | A4:3 r:1" },
      A2: { chords: "G Em C D G Em Am7,D7 G",
        tune: "D5:1.5 B4:0.5 D5:1 G5:1 | E5:1.5 D5:0.5 B4:2 | C5:1 E5:1 G5:1 E5:1 | F#5:3 r:1 | G5:1.5 F#5:0.5 D5:1 B4:1 | E5:1 G5:1 B4:2 | C5:1 B4:0.5 A4:0.5 C5:1 F#4:1 | G4:3 r:1" },
      B: { chords: "C G Am Em C G Am7 D7",
        tune: "G5:0.5 E5:0.5 G5:1 r:1 C5:1 | B4:1 D5:1 G5:2 | A5:0.5 G5:0.5 E5:1 r:1 C5:1 | B4:3 r:1 | G5:0.5 E5:0.5 G5:0.5 C6:0.5 B5:1 G5:1 | D5:1 G5:1 B5:2 | C6:1 B5:0.5 A5:0.5 G5:1 E5:1 | F#5:2 D5:1 r:1" },
    },
    form: [{ s: "A" }, { s: "A2", birds: true }, { s: "B", birds: true }, { s: "A", lead: "alt", oct: -1 }, { s: "B", birds: true }, { s: "A2", birds: true }],
  };
  R.add({
    music: MUSIC,
    rain: (api) => (api.pick("weather") || {}).id === "rain",   // a soft rain sound under the music (room-music.js)
    id: "conservatory", title: "Conservatory", sub: "by the Windmill", building: "windmill", view: [W, H], mark: MARK, needs: ["plush", "beetles"],
    slots: [
      { id: "plants", label: "Plants", options: PLANTS, tile: plantTile, pickTitle: "Pick the plants" },
      { id: "stuffy", label: "Stuffy", options: STUFFIES, tile: plushTile, pickTitle: "Who's sitting in the chair?" },
      { id: "chair", label: "Chair", options: CHAIRS, tile: chairTile, pickTitle: "Pick your chair" },
      { id: "cushion", label: "Cushion", options: CUSHIONS, tile: cushionTile, pickTitle: "Pick the cushion" },
      { id: "setting", label: "Table", options: SETTINGS, tile: settingTile, pickTitle: "What's on the table?" },
      { id: "frame", label: "Frame", options: FRAMES, tile: frameTile, pickTitle: "Pick the frame colour" },
      { id: "lanterns", label: "Lanterns", options: LANTERNS, tile: lanternTile, pickTitle: "Pick the lanterns" },
      { id: "weather", label: "Weather", options: WEATHER, tile: weatherTile, pickTitle: "What's it like outside?" },
      { id: "wall", label: "Low Wall", options: WALLS, tile: wallTile, pickTitle: "Pick the low wall" },
      { id: "tiles", label: "Floor", options: TILES, tile: tileTile, pickTitle: "Pick the floor tiles" },
      // what you potted at the bench (set by the Potting Bench activity, not picked here)
      { id: "potplant", label: "Potted Plant", hidden: true, options: [{ id: "none", name: "None" }].concat(POTPLANTS), tile: () => "" },
      { id: "pot", label: "Pot", hidden: true, options: POTS, tile: () => "" },
    ],
    groups: [
      { id: "green", label: "Plants", slots: ["plants", "stuffy", "chair", "cushion", "setting"] },
      { id: "house", label: "Glass House", slots: ["frame", "lanterns", "weather", "wall", "tiles"] },
    ],
    activities: [{
      id: "potting", label: "Potting Bench", title: "Potting Bench", sub: "in the Conservatory",
      icon: `<svg viewBox="0 0 24 24"><path d="M6,12 H18 L16,21 H8Z" fill="#b87048" ${S(1.8)}/><path d="M12,12 C11,8 8,6 6,6 C6,9 9,11 12,12 C13,8 16,5 19,5 C19,9 15,11 12,12Z" fill="#6e9a52" ${S(1.6)}/></svg>`,
      pin: { x: 3, y: 97 }, open: openPotting,
    }],
    talk: {
      stuffy: (api) => ["It's like summer in here.", "Listen... you can hear the leaves.", "Tea's still warm. Want some?", `${api.pick("stuffy").name} loves this chair.`,
        "I think the lemons are nearly ripe.", api.pick("weather").id === "rain" ? "I love the sound of rain on the glass." : "Mmm, the sun's lovely through the glass."],
      bench: () => ["Little carrot tops, coming along nicely.", "Seeds today, a garden tomorrow.", "The seedlings say thank you for the water.", "Shh, they're growing."],
    },
    draw,
  });
})();
