/* Cozy Arcade rooms: the Cozy Cottage bedroom, REFINED STUDY (room.html?b=cottage2). Unlisted (Jaime, 2026-12-26 night).
 *
 * Jaime: "can we take some inspiration from Studio Ghibli styled rooms... whimsical, lots of detail, beautiful
 * things... lean a little bit away from things being so kind of kid-ish". This is the same bedroom as room-cottage.js
 * (same slots, the same hamster visit, the same nods), redrawn in the REFINED look (REFINED.md in the hub notes):
 *   - a deeper, muted palette: sage, olive, ochre, dusty teal, warm woods
 *   - 2 to 3 flat tones per surface, light from the window, a light shaft
 *   - a lived-in wall of mismatched frames, plants, real furniture proportions
 *   - thinner lines
 * It sits beside the original so the two can be compared. Characters and plushies keep the house chibi art.
 *
 * The cottage's games, each with a nod:
 *   Stuffy Sort     the plushie on the quilt
 *   Sock Drawer     the nightstand drawer with a sock hanging out
 *   Yarn Paws       the yarn basket (the corner's first pick)
 *   Hamster Tubes   its hamster house and hamster on the shelf, a glass play tube up to the beam
 *   Pixel Pals      its pictures in the little standing frame
 *   Dress-Up Closet the hat on the bedpost
 *
 * Scene: 390 x 600, a soft 3/4 front view. The wall meets the floor at y 430. The bed's headboard stands against the
 * wall; its foot comes toward you. The window (left) lights the room. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK, C = R.C;
  // thinner lines than the kid rooms (REFINED.md): S(2.2) on furniture, S(1.6) on small things
  const S = (w = 2.2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const W = 390, H = 600, FLOOR = 430;
  const SUN = "#fff3d6", DIM = "#3a2a1a";
  const WOOD = { oak: ["#c48e58", "#a8743f", "#d8a874"], walnut: ["#8a5a3a", "#74482d", "#9e6c48"] };
  const LINEN = "#efe4cc", LINEN2 = "#dccfae", PAPER = "#f5ecd6";
  const g = (x, y, k, s) => `<g transform="translate(${x} ${y})${k === 1 ? "" : ` scale(${k})`}">${s}</g>`;
  const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, "");
  // contact shadows: the shared refined helper (rooms.js rooms8), with the same look drawn here if it is missing
  const contact = (cx, cy, rx, ry) => R.refined ? R.refined.contactShadow({ cx, cy, rx, ry }) : `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#5a3e2a" opacity=".16"/>`;

  // the cottage's own small drawings (snack, hat, sock, corner things) are kept, their candy colours turned to the
  // refined palette
  const MUTE = {
    "#ff9fb3": "#c98478", "#ffc2cf": "#dcb0a2", "#ff7f9c": "#b85a4a", "#e5747f": "#b85a4a", "#e57d96": "#a86a5c", "#ffd3dd": "#e3c4b6",
    "#a9d4f5": "#8fb8d8", "#7fb6e8": "#7d97b5", "#5f97cf": "#5f7a9c", "#bfe6f5": "#cfe3e6", "#e8f3fb": "#dfe8e6",
    "#ffe08a": "#e6cc96", "#ffd46b": "#e2b45e", "#f5bf4f": "#d4a843", "#fff1c9": "#efe0b8", "#ffd24d": "#d4a843", "#f3d38a": "#d9bd84",
    "#9fd68f": "#97b872", "#7cc58f": "#6e9a52", "#8cc98a": "#7d8f55", "#6fbf6a": "#6e9a52", "#9fdcb4": "#9fb88f", "#c6ebd3": "#c4d2b4",
    "#cdb8ef": "#a99ab8", "#a088d6": "#8a7aa0", "#e0a25a": "#c48e58", "#e3a55e": "#c48e58", "#e8b46a": "#c99a5a", "#fbe0a8": "#efd6a6",
    "#c98d5a": "#a8743f", "#e0a874": "#c48e58", "#fffdf8": "#f5ecd6", "#ef5b6a": "#b85a4a", "#e5534b": "#b85a4a", "#f3ead8": "#e6dcc4",
  };
  const mute = (svg) => svg.replace(/#[0-9a-fA-F]{6}/g, (h) => MUTE[h.toLowerCase()] || h);

  // ---------- refined patterns (low contrast; no stripes or gingham) ----------
  function pattern(id, p, k = 1) {
    const t = (n) => +(n * k).toFixed(2), open = (w, h = w) => `<pattern id="${id}" width="${t(w)}" height="${t(h)}" patternUnits="userSpaceOnUse"><rect width="${t(w)}" height="${t(h)}" fill="${p.base}"/>`;
    const leaf = (x, y, r, l, f) => `<path transform="translate(${t(x)} ${t(y)}) rotate(${r}) scale(${k})" d="M0,0 C${l * .3},-${l * .34} ${l * .7},-${l * .34} ${l},0 C${l * .7},${l * .34} ${l * .3},${l * .34} 0,0Z" fill="${f}"/>`;
    if (p.kind === "damask") {
      // a symmetric flourish, a small one at the corners (the half-drop)
      const m = (x, y, s) => `<g transform="translate(${t(x)} ${t(y)}) scale(${t(s)})"><path d="M0,-14 C5,-8 7,-3 0,4 C-7,-3 -5,-8 0,-14Z M0,4 C3,8 6,10 9,8 C9,4 5,2 0,4Z M0,4 C-3,8 -6,10 -9,8 C-9,4 -5,2 0,4Z M0,-8 C6,-14 12,-12 12,-6 C9,-4 5,-5 3,-8 M0,-8 C-6,-14 -12,-12 -12,-6 C-9,-4 -5,-5 -3,-8" fill="${p.a}"/><path d="M0,6 V14" stroke="${p.a}" stroke-width="2"/></g>`;
      return open(40, 48) + m(20, 22, 1) + m(0, 46, .6) + m(40, 46, .6) + m(0, -2, .6) + m(40, -2, .6) + `</pattern>`;
    }
    if (p.kind === "sprig") {
      const sp = (x, y, r) => `<g transform="translate(${t(x)} ${t(y)}) rotate(${r}) scale(${k})"><path d="M0,0 C1,-5 1,-9 0,-13" fill="none" stroke="${p.b}" stroke-width="1.3" stroke-linecap="round"/>` +
        `<path d="M0,-5 C-4,-7 -6,-10 -5,-12 C-2,-11 0,-8 0,-5Z M0,-8 C4,-10 6,-13 5,-15 C2,-14 0,-11 0,-8Z" fill="${p.b}"/><circle cx="0" cy="-14.5" r="2.6" fill="${p.a}"/></g>`;
      return open(38) + sp(9, 16, -12) + sp(28, 36, 14) + `</pattern>`;
    }
    if (p.kind === "vine") return open(44) + `<path d="M${t(-2)},${t(46)} C${t(10)},${t(30)} ${t(30)},${t(16)} ${t(46)},${t(-2)}" fill="none" stroke="${p.b}" stroke-width="${t(1.6)}"/>` +
      leaf(10, 30, -60, 11, p.a) + leaf(22, 20, 20, 10, p.a) + leaf(32, 10, -70, 11, p.a) + leaf(3, 42, 30, 8, p.a) + `</pattern>`;
    if (p.kind === "diamond") {
      // small diamonds in a half-drop, each with a soft dot of the second tone (a tile print)
      const dm = (x, y) => `<path d="M${t(x)},${t(y - 6)} L${t(x + 5)},${t(y)} L${t(x)},${t(y + 6)} L${t(x - 5)},${t(y)}Z" fill="${p.a}"/>`;
      return open(26) + dm(6.5, 6.5) + dm(19.5, 19.5) + `<circle cx="${t(19.5)}" cy="${t(6.5)}" r="${t(1.8)}" fill="${p.b || p.a}"/><circle cx="${t(6.5)}" cy="${t(19.5)}" r="${t(1.8)}" fill="${p.b || p.a}"/></pattern>`;
    }
    if (p.kind === "seigaiha") {
      // overlapping wave arcs, the old Japanese sea pattern, in the second tone on the base
      const arc = (x, y) => [10, 7, 4].map((r) => `<path d="M${t(x - r)},${t(y)} A${t(r)},${t(r)} 0 0 1 ${t(x + r)},${t(y)}" fill="none" stroke="${p.a}" stroke-width="${t(1.3)}"/>`).join("");
      return open(24, 12) + `<path d="M0,${t(12)} A${t(12)},${t(12)} 0 0 1 ${t(24)},${t(12)}" fill="${p.base}"/>` + arc(12, 12) + arc(0, 6) + arc(24, 6) + `</pattern>`;
    }
    if (p.kind === "floral") {
      const bloom = (x, y, r) => `<circle cx="${t(x)}" cy="${t(y)}" r="${t(r)}" fill="${p.a}"/><path d="M${t(x - r * .45)},${t(y + r * .1)} C${t(x - r * .5)},${t(y - r * .5)} ${t(x + r * .4)},${t(y - r * .5)} ${t(x + r * .4)},${t(y)} C${t(x + r * .4)},${t(y + r * .3)} ${t(x)},${t(y + r * .35)} ${t(x)},${t(y)}" fill="none" stroke="${p.c || "#00000022"}" stroke-width="${t(1.2)}"/>`;
      return open(46) + leaf(14, 16, 150, 10, p.b) + leaf(16, 18, 40, 9, p.b) + bloom(12, 12, 6) + leaf(36, 38, -30, 10, p.b) + leaf(34, 36, 200, 8, p.b) + bloom(36, 34, 5) + `<circle cx="${t(36)}" cy="${t(10)}" r="${t(2.2)}" fill="${p.a}"/><circle cx="${t(10)}" cy="${t(38)}" r="${t(2.2)}" fill="${p.a}"/></pattern>`;
    }
    if (p.kind === "quilt") {
      // patchwork, the patches quilted with a diamond in each, the stitching in the darker thread
      const cols = p.q, sz = 22, order = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
      let s = `<pattern id="${id}" width="${t(sz * 4)}" height="${t(sz * 4)}" patternUnits="userSpaceOnUse">`;
      order.forEach((row, r) => row.forEach((c, i) => {
        const x = i * sz, y = r * sz;
        s += `<rect x="${t(x)}" y="${t(y)}" width="${t(sz)}" height="${t(sz)}" fill="${cols[c]}"/>` +
          `<path d="M${t(x + sz / 2)},${t(y + 4)} L${t(x + sz - 4)},${t(y + sz / 2)} L${t(x + sz / 2)},${t(y + sz - 4)} L${t(x + 4)},${t(y + sz / 2)}Z" fill="none" stroke="${p.thread}" stroke-width="${t(1)}" stroke-dasharray="${t(2)} ${t(2)}"/>`;
      }));
      return s + `<path d="M0,0 H${t(sz * 4)} M0,${t(sz)} H${t(sz * 4)} M0,${t(sz * 2)} H${t(sz * 4)} M0,${t(sz * 3)} H${t(sz * 4)} M0,0 V${t(sz * 4)} M${t(sz)},0 V${t(sz * 4)} M${t(sz * 2)},0 V${t(sz * 4)} M${t(sz * 3)},0 V${t(sz * 4)}" stroke="${p.thread}" stroke-width="${t(1)}" opacity=".55"/></pattern>`;
    }
    return open(20) + `</pattern>`;   // plain
  }

  // ---------- the slots (same ids and order of features as the Cottage; refined options) ----------
  const SHEETS = [
    { id: "patch", name: "Patchwork Quilt", kind: "quilt", base: "#d4a843", q: ["#b06a4c", "#cba65e", "#8c9c76", "#8399ae"], thread: "#5a3e2a" },
    { id: "bluedamask", name: "Blue Damask", kind: "damask", base: "#7d97b5", a: "#6b84a1" },
    { id: "madder", name: "Madder Roses", kind: "floral", base: LINEN, a: "#c98478", b: "#7d8f55", c: "#a86a5c" },
    { id: "indigo", name: "Indigo Waves", kind: "seigaiha", base: "#4f6688", a: "#9fb0c8" },
    { id: "ochre", name: "Ochre Tiles", kind: "diamond", base: "#d9b878", a: "#c4a263", b: "#b8643e" },
    { id: "moss", name: "Moss Sprigs", kind: "sprig", base: "#8f9a63", a: "#e6cc96", b: "#6e7a45" },
  ];
  const STUFFIES = [
    { id: "lion", name: "Lion" }, { id: "baba", name: "Baba" }, { id: "jingles", name: "Jingles" },
    { id: "cheese", name: "Cheese" }, { id: "skunky", name: "Skunky" }, { id: "snowpig", name: "Snowball" },
  ];
  const HATS = [
    { id: "sun", name: "Sun Hat" }, { id: "cowboy", name: "Cowboy Hat" }, { id: "beret", name: "Beret" },
    { id: "beanie", name: "Bobble Hat" }, { id: "flowers", name: "Flower Crown" },
  ];
  const WALLS = [
    { id: "sage", name: "Sage Damask", kind: "damask", base: "#b9c4a0", a: "#aab593" },
    { id: "ochre", name: "Ochre Sprigs", kind: "sprig", base: "#e2c891", a: "#c98478", b: "#a4a066" },
    { id: "teal", name: "Teal Vine", kind: "vine", base: "#94b6b2", a: "#82a5a1", b: "#7c9e9a" },
    { id: "linen", name: "Linen Roses", kind: "sprig", base: "#ece0c4", a: "#d3a596", b: "#a8ae86" },
    { id: "rose", name: "Rose Plaster", kind: "diamond", base: "#dcbcae", a: "#d0ab9c", b: "#c99a8a" },
    { id: "olive", name: "Plain Olive", kind: "plain", base: "#a4ae78" },
  ];
  const CURTAINS = [
    { id: "linen", name: "Plain Linen", kind: "plain", base: "#e6dcc4" },
    { id: "madder", name: "Madder Roses", kind: "floral", base: "#efe4cc", a: "#c98478", b: "#7d8f55", c: "#a86a5c" },
    { id: "sage", name: "Sage Damask", kind: "damask", base: "#a3af8b", a: "#94a07c" },
    { id: "indigo", name: "Indigo Waves", kind: "seigaiha", base: "#4f6688", a: "#9fb0c8" },
    { id: "mustard", name: "Mustard Sprigs", kind: "sprig", base: "#d4a843", a: "#efe4cc", b: "#8a7a3a" },
    { id: "rose", name: "Dusty Rose", kind: "diamond", base: "#c98478", a: "#b8746a", b: "#e3c4b6" },
  ];
  const GARLANDS = [
    { id: "flags", name: "Linen Flags" }, { id: "dried", name: "Dried Flowers" }, { id: "stars", name: "Paper Stars" },
    { id: "poms", name: "Felt Balls" }, { id: "leaves", name: "Eucalyptus" },
  ];
  const PHOTOS = [
    { id: "baba", name: "Baba", bg: "#b9c8d6" }, { id: "jingles", name: "Jingles", bg: "#c4d2b4" }, { id: "cheese", name: "Cheese", bg: "#e6cc96" },
    { id: "capy", name: "Capy", bg: "#dcbcae" }, { id: "skunky", name: "Skunky", bg: "#c8bfd2" }, { id: "tumble", name: "Tumble", bg: "#e2c9a8" },
  ];
  const FRAMES = [
    { id: "oak", name: "Oak" }, { id: "gilt", name: "Old Gilt" }, { id: "walnut", name: "Walnut" },
    { id: "sage", name: "Painted Sage" }, { id: "cameo", name: "Oval Cameo" }, { id: "snap", name: "Snapshot" },
    { id: "ornate", name: "Carved Brass" },
  ];
  const PICTURES = [
    { id: "heart", name: "Pixel Heart", px: "heart" }, { id: "mushroom", name: "Pixel Mushroom", px: "mushroom" },
    { id: "strawberry", name: "Pixel Strawberry", px: "strawberry" }, { id: "cottage", name: "Pixel Cottage", px: "cottage" },
    { id: "pressed", name: "Pressed Flower" }, { id: "sunset", name: "Little Painting" }, { id: "lion", name: "Lion's Photo", photo: { id: "lion", bg: "#e6cc96" } },
  ];
  const FLOORS = [
    { id: "oak", name: "Honey Oak", a: "#c48e58", b: "#a8743f", c: "#d8a874" }, { id: "walnut", name: "Walnut", a: "#8a5a3a", b: "#74482d", c: "#9e6c48" },
    { id: "weathered", name: "Weathered Pine", a: "#a89a84", b: "#8f8270", c: "#bdb09a" }, { id: "maple", name: "Maple", a: "#d8b07c", b: "#c09460", c: "#e6c496" },
    { id: "sage", name: "Painted Sage", a: "#a3af8b", b: "#8f9b78", c: "#b6c19f" },
  ];
  // rugs: real woven rugs in muted, room-friendly tones (Jaime: the old ones were "an eyesore"). a field, b motif,
  // c second motif / guard, d border ground. style picks the weave: kilim, persian, braided, flatweave, oushak
  const RUGS = [
    { id: "kilim", name: "Madder Kilim", style: "kilim", a: "#a8604a", b: "#56657a", c: "#c9a45a", d: "#e6dac0" },
    { id: "indigo", name: "Indigo Persian", style: "persian", a: "#56657a", b: "#9a5a48", c: "#e6dac0", d: "#8a9aa8" },
    { id: "sage", name: "Sage Braided", style: "braided", a: "#8a9a72", b: "#d9cfb2", c: "#6e7a55", d: "#b59a7a", oval: true },
    { id: "ochre", name: "Ochre Flatweave", style: "flatweave", a: "#a8604a", b: "#7a5a42", c: "#e6dac0", d: "#c9a45a" },
    { id: "rose", name: "Faded Rose Oushak", style: "oushak", a: "#c99a8c", b: "#ece2cc", c: "#7d8a62", d: "#a8706a" },
  ];
  const SNACKS = [
    { id: "cookies", name: "Milk and Cookies" }, { id: "berries", name: "Strawberries" }, { id: "cocoa", name: "Hot Cocoa" },
    { id: "toast", name: "Honey Toast" }, { id: "cupcake", name: "Cupcake" }, { id: "pizza", name: "Pizza Slice" },
  ];
  const SOCKS = [
    { id: "sky", name: "Cornflower", c: "#8fb8d8", t: "#efe4cc" }, { id: "hearts", name: "Rose Hearts", c: "#dcb0a2", t: "#b85a4a", m: "heart" },
    { id: "dots", name: "Mustard Zigzag", c: "#d4a843", t: "#a8823a", m: "dots" }, { id: "mint", name: "Sage Toes", c: "#9fb88f", t: "#c98478" },
    { id: "stars", name: "Plum Stars", c: "#a99ab8", t: "#efe4cc", m: "star" },
  ];
  const HAMSTERS = [
    { id: "golden", name: "Crumbs", k: 6 }, { id: "orange", name: "Blossom", k: 1 }, { id: "specs", name: "Specs", k: 2 },
    { id: "cream", name: "Bow", k: 3 }, { id: "grey", name: "Sprout", k: 4 }, { id: "patch", name: "Patches", k: 5 },
  ];
  const CORNERS = [
    { id: "yarn", name: "Yarn Basket" }, { id: "boots", name: "Cowboy Boots" }, { id: "fern", name: "Fern" },
    { id: "knit", name: "Knitting" }, { id: "books", name: "Story Books" },
  ];

  // the cottage's own little helpers (hearts, stars, daisies, berries) for its small drawings
  const heart = (x, y, k, fill) => `<path d="M${x},${y + 5 * k} C${x - 8 * k},${y - 1 * k} ${x - 5 * k},${y - 8 * k} ${x},${y - 4 * k} C${x + 5 * k},${y - 8 * k} ${x + 8 * k},${y - 1 * k} ${x},${y + 5 * k}Z" fill="${fill}"/>`;
  const star = (x, y, r, fill) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + "," + (y + q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${fill}" stroke="${fill}" stroke-width="1.6" stroke-linejoin="round"/>`; };
  const daisy = (x, y, k, petal, mid) => { let s = ""; for (let i = 0; i < 5; i++) { const a = i * 72 * Math.PI / 180; s += `<ellipse cx="${(x + 4.6 * k * Math.sin(a)).toFixed(1)}" cy="${(y - 4.6 * k * Math.cos(a)).toFixed(1)}" rx="${2.9 * k}" ry="${2.9 * k}" fill="${petal}"/>`; } return s + `<circle cx="${x}" cy="${y}" r="${2.6 * k}" fill="${mid}"/>`; };
  const berry = (x, y, k) => `<path d="M${x},${y + 7 * k} C${x - 6 * k},${y + 2 * k} ${x - 6 * k},${y - 4 * k} ${x},${y - 4 * k} C${x + 6 * k},${y - 4 * k} ${x + 6 * k},${y + 2 * k} ${x},${y + 7 * k}Z" fill="#ef5b6a"/>` +
    `<path d="M${x - 4 * k},${y - 4 * k} L${x},${y - 1.5 * k} L${x + 4 * k},${y - 4 * k} L${x},${y - 6.5 * k}Z" fill="#6fbf6a"/>`;

  // ---------- the Cottage's own small drawings, kept as they are (shown muted) ----------
  // ---------- drawing bits ----------
  // a snack sitting on y (its middle at x); k scales it
  function snack(id, x, y, k = 1) {
    const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    const plate = `<ellipse cx="0" cy="-3" rx="24" ry="6" fill="#fffdf8" ${S(2.4)}/><ellipse cx="0" cy="-4" rx="15" ry="3" fill="#f3ead8"/>`;
    // a glass of milk: wider at the rim than at the base, milk most of the way up
    if (id === "cookies") return g(`<path d="M10,-1 L8,-34 H32 L30,-1Z" fill="#e8f3fb" ${S(2.4)}/><path d="M9.6,-8 L8.7,-25 H31.3 L30.4,-8 C30,-3 10,-3 9.6,-8Z" fill="#fffdf8"/>` +
      `<path d="M8.7,-25 H31.3" stroke="${INK}" stroke-width="1.6" opacity=".45"/><path d="M10,-1 L8,-34 H32 L30,-1Z" fill="none" ${S(2.4)}/>` +
      `<ellipse cx="-12" cy="-4" rx="20" ry="5" fill="#fffdf8" ${S(2.4)}/><ellipse cx="-17" cy="-9" rx="10" ry="4.5" fill="#e3a55e" ${S(2.2)}/><ellipse cx="-8" cy="-15" rx="10" ry="4.5" fill="#e3a55e" ${S(2.2)}/>` +
      `<circle cx="-11" cy="-16" r="1.6" fill="${INK}"/><circle cx="-5" cy="-14" r="1.6" fill="${INK}"/><circle cx="-20" cy="-9" r="1.6" fill="${INK}"/>`);
    if (id === "berries") return g(`<path d="M-22,-14 H22 C20,0 12,2 0,2 C-12,2 -20,0 -22,-14Z" fill="#a9d4f5" ${S(2.4)}/>` +
      `<g>${berry(-9, -19, 1.25)}${berry(8, -20, 1.25)}${berry(0, -26, 1.25)}</g><path d="M-22,-14 H22" fill="none" ${S(2.4)}/>`);
    if (id === "cocoa") return g(`<path d="M-16,-30 H14 V-6 C14,0 10,2 -1,2 C-12,2 -16,0 -16,-6Z" fill="#ff9fb3" ${S(2.4)}/><path d="M14,-24 C24,-24 24,-10 14,-11" fill="none" ${S(2.4)}/>` +
      `<ellipse cx="-1" cy="-30" rx="15" ry="3.5" fill="#9a6040" ${S(2.2)}/><rect x="-8" y="-36" width="7" height="7" rx="2" fill="#fffdf8" ${S(1.8)}/><rect x="1" y="-35" width="7" height="7" rx="2" fill="#fffdf8" ${S(1.8)}/>` +
      `<path class="rm-steam" d="M-6,-42 C-10,-48 -2,-52 -6,-58 M5,-42 C1,-48 9,-52 5,-58" fill="none" stroke="#c9b6a8" stroke-width="2.4" stroke-linecap="round"/>` + heart(-1, -16, .9, "#fffdf8"));
    if (id === "toast") return g(plate + `<path d="M-14,-6 L-14,-26 C-20,-28 -20,-40 -10,-40 H10 C20,-40 20,-28 14,-26 L14,-6Z" fill="#e8b46a" ${S(2.4)}/><path d="M-9,-10 V-28 C-12,-30 -12,-35 -6,-35 H6 C12,-35 12,-30 9,-28 V-10Z" fill="#fbe0a8"/>` +
      `<path d="M-6,-30 C-2,-34 6,-31 4,-26 C2,-22 -6,-24 -6,-30Z" fill="#f5bf4f" ${S(1.8)}/><path d="M2,-22 C3,-18 1,-16 1,-14" fill="none" stroke="#f5bf4f" stroke-width="2.6" stroke-linecap="round"/>`);
    if (id === "cupcake") return g(`<path d="M-14,-18 L-10,0 H10 L14,-18Z" fill="#7fb6e8" ${S(2.4)}/><path d="M-6,-18 L-4,0 M2,-18 L1,0 M9,-18 L6,0" stroke="#5f97cf" stroke-width="1.8"/>` +
      `<path d="M-18,-18 C-22,-26 -14,-30 -10,-30 C-10,-38 0,-42 4,-36 C10,-40 18,-32 13,-28 C20,-26 20,-18 14,-18Z" fill="#ffc2cf" ${S(2.4)}/>` +
      `<circle cx="3" cy="-42" r="5" fill="#e5534b" ${S(2.2)}/><path d="M3,-47 C4,-52 8,-53 10,-53" fill="none" ${S(2)}/><circle cx="-8" cy="-25" r="1.8" fill="#7fb6e8"/><circle cx="6" cy="-27" r="1.8" fill="#ffe08a"/><circle cx="-1" cy="-31" r="1.8" fill="#8cc98a"/>`);
    // pizza: a Sunny Slice slice lying on a plate
    return g(plate + `<path d="M-20,-7 C-8,-5 8,-5 20,-7 L2,-30Z" fill="#ffd46b" ${S(2.4)}/><path d="M-22,-8 C-8,-3 8,-3 22,-8 L21,-4 C8,0 -8,0 -21,-4Z" fill="#e0a25a" ${S(2.2)}/>` +
      `<circle cx="-6" cy="-12" r="3.4" fill="#e5534b" ${S(1.6)}/><circle cx="7" cy="-12" r="3" fill="#e5534b" ${S(1.6)}/><circle cx="1" cy="-21" r="2.6" fill="#e5534b" ${S(1.6)}/><path d="M-12,-9 l2,-3 M5,-19 l3,-1" stroke="#6fbf6a" stroke-width="2.4" stroke-linecap="round"/>`);
  }

  // a friend's photo: their own character art, head and shoulders, on a soft colour (the plushie stands in until the
  // character art has loaded)
  function photo(p, api, x, y, w, h) {
    const id = api.uid("ph"), art = api.cast(p.id), top = (TOPS[p.id] == null ? 30 : TOPS[p.id]) - 12;
    const inner = `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="10 ${top} 180 180" preserveAspectRatio="xMidYMin slice">${(art || api.plush(p.id)).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
    return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/></clipPath></defs><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.bg}"/>` +
      `<circle cx="${x + w * .82}" cy="${y + h * .2}" r="${w * .1}" fill="#fffdf8" opacity=".7"/>${inner}</g>`;
  }
  // the top of each friend's head (ears, mane) in their art's own units, measured, so every photo frames the face alike
  const TOPS = { baba: 42, jingles: 40, cheese: 44, capy: 45, skunky: 22, tumble: 29, lion: 15, snowpig: 23 };
  // the little standing picture's inside
  function picture(o, api, x, y, w, h) {
    if (o.px) {
      const P = (window.PUZZLES || []).find((q) => q.id === o.px);
      if (!P) return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fffdf8"/>`;
      const rows = P.rows, n = Math.max(rows.length, rows[0].length), c = Math.min(w, h) / n, ox = x + (w - c * rows[0].length) / 2, oy = y + (h - c * rows.length) / 2;
      let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fffdf8"/>`;
      rows.forEach((row, r) => [...row].forEach((ch, i) => { const f = P.palette[ch]; if (f) s += `<rect x="${(ox + i * c).toFixed(2)}" y="${(oy + r * c).toFixed(2)}" width="${(c + .15).toFixed(2)}" height="${(c + .15).toFixed(2)}" fill="${f}"/>`; }));
      return s;
    }
    if (o.photo) return photo(o.photo, api, x, y, w, h);
    if (o.id === "pressed") return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff6ea"/><path d="M${x + w / 2},${y + h - 3} C${x + w / 2 - 2},${y + h * .6} ${x + w / 2 + 2},${y + h * .4} ${x + w / 2},${y + h * .34}" fill="none" stroke="#7cc58f" stroke-width="1.8"/>` +
      `<path d="M${x + w / 2},${y + h * .7} c-6,-2 -8,-6 -7,-8 c4,0 7,3 7,8z" fill="#9fd68f"/>` + `<g transform="translate(${x + w / 2} ${y + h * .32}) scale(${w / 32})">${daisy(0, 0, 1, "#ffc2cf", "#f5bf4f")}</g>`;
    // a little painting of the sunset sea
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffc9a8"/><circle cx="${x + w / 2}" cy="${y + h * .62}" r="${w * .22}" fill="#ffe08a"/><rect x="${x}" y="${y + h * .62}" width="${w}" height="${h * .38}" fill="#7fb6e8"/>` +
      `<path d="M${x + w * .3},${y + h * .76} h${w * .4}" stroke="#ffe08a" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  // a hat, its crown's middle at (0, 0) before the transform the caller gives it
  function hat(id) {
    if (id === "cowboy") return `<path d="M-30,4 C-34,-6 -26,-2 -16,0 C-8,2 8,2 16,0 C26,-2 34,-6 30,4 C20,12 -20,12 -30,4Z" fill="#c98d5a" ${S(2.4)}/><path d="M-15,1 C-16,-12 -12,-20 -6,-18 C-3,-14 3,-14 6,-18 C12,-20 16,-12 15,1Z" fill="#c98d5a" ${S(2.4)}/>` +
      `<path d="M-15,-3 C-6,0 6,0 15,-3 L15,1 C6,4 -6,4 -15,1Z" fill="#8a5a3a" ${S(1.6)}/><path d="M-3,-15 C-1,-12 1,-12 3,-15" fill="none" ${S(1.4)} opacity=".6"/>`;
    if (id === "beret") return `<path d="M-24,0 C-26,-12 -10,-18 4,-17 C18,-16 26,-8 22,0 C10,4 -12,4 -24,0Z" fill="#e5747f" ${S(2.4)}/><path d="M-1,-17 C-1,-21 2,-23 4,-22" fill="none" ${S(2.4)}/><path d="M-20,-1 C-8,2 8,2 19,-1" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".4"/>`;
    if (id === "beanie") return `<path d="M-16,2 C-18,-14 -8,-22 0,-22 C8,-22 18,-14 16,2Z" fill="#a9d4f5" ${S(2.4)}/><rect x="-18" y="-4" width="36" height="9" rx="4" fill="#fffdf8" ${S(2.2)}/><circle cx="0" cy="-25" r="6" fill="#fffdf8" ${S(2.2)}/>`;
    if (id === "flowers") { let s = `<path d="M-20,0 C-10,-6 10,-6 20,0" fill="none" stroke="#7cc58f" stroke-width="4" stroke-linecap="round"/>`; [[-17, -1, "#ffc2cf"], [-6, -5, "#fffdf8"], [6, -5, "#ffe08a"], [17, -1, "#cdb8ef"]].forEach(([fx, fy, f]) => { for (let j = 0; j < 5; j++) { const a = j * 72 * Math.PI / 180; s += `<circle cx="${(fx + 4 * Math.sin(a)).toFixed(1)}" cy="${(fy - 4 * Math.cos(a)).toFixed(1)}" r="3.2" fill="${f}" ${S(1.4)}/>`; } s += `<circle cx="${fx}" cy="${fy}" r="2.4" fill="#f5bf4f"/>`; }); return s; }
    // the sun hat
    return `<ellipse cx="0" cy="4" rx="26" ry="7" fill="#f3d38a" ${S(2.4)}/><path d="M-14,3 C-14,-18 14,-18 14,3Z" fill="#f3d38a" ${S(2.4)}/><path d="M-13,-2 C-5,1 5,1 13,-2 L13,2 C5,5 -5,5 -13,2Z" fill="#ff7f9c" ${S(1.8)}/>`;
  }
  // the sock hanging out of the drawer: its top at (x, y)
  // the sock, drawn as Sock Drawer draws its socks (sock-drawer/js/art.js): the same sock outline in a 40 cell, a
  // ribbed rolled cuff, a heel patch and a toe cap in the trim colour, the pattern below the face, dot eyes, a smile
  // and pink cheeks. Its cuff at the top (x, y is the cell's top left; k scales the 40 cell).
  const SD_SOCK = "M12 6 C12 4 14 3 16 3 H26 C28 3 29 4 29 6 V21 C29 24 31 25 34 25.5 C37.5 26 39 29 39 31.5 C39 35.5 36 37.5 31.5 37.5 H18 C13.5 37.5 11 34.5 11 30 V6 Z";
  function sock(o, x, y, k = .8) {
    const c = R.uid("sdk"), rib = o.t === "#efe4cc" ? "#cfc3a6" : "#8a6a5a";
    let pat = "";
    if (o.m === "heart") pat = `<path d="M17 30 c-2.6 -2.6 -3.8 -4.4 -2 -6 c1.3 -1 2 0 2 .7 c0 -.7 .8 -1.7 2 -.7 c1.8 1.6 .6 3.4 -2 6 Z M28.5 34 c-2.6 -2.6 -3.8 -4.4 -2 -6 c1.3 -1 2 0 2 .7 c0 -.7 .8 -1.7 2 -.7 c1.8 1.6 .6 3.4 -2 6 Z" fill="${o.t}"/>`;
    else if (o.m === "dots") pat = `<path d="M11 27 L15 24.2 L19 27 L23 24.2 L27 27 L31 24.2 L35 27 L39 24.2 M11 33.4 L15 30.6 L19 33.4 L23 30.6 L27 33.4 L31 30.6 L35 33.4 L39 30.6" fill="none" stroke="#f5ecd6" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    else if (o.m === "star") { const st = (sx, sy, r) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += (i ? "L" : "M") + (sx + q * Math.cos(a)).toFixed(2) + " " + (sy + q * Math.sin(a)).toFixed(2); } return d + "Z"; }; pat = `<path d="${st(16, 28.5, 3.4)}${st(26.5, 33, 3.4)}${st(33.5, 28.6, 2.4)}" fill="#f5ecd6"/>`; }
    return `<g transform="translate(${x} ${y}) scale(${k})"><clipPath id="${c}"><path d="${SD_SOCK}"/></clipPath><path d="${SD_SOCK}" fill="${o.c}"/>` +
      `<g clip-path="url(#${c})">${pat}<path d="M8 2 H42 V10 H8 Z" fill="${o.t}"/><path d="M8 31.4 C12.6 30.8 15.8 33 16.4 38 H8 Z" fill="${o.t}" opacity=".9"/>` +
      `<path d="M33 25 C38 26 40 29 40 32 C40 36 36 38 31 38 H29 C32 34 32 29 33 25 Z" fill="${o.t}"/>` +
      `<path d="M13.4 4.6 V9 M16.6 4.4 V9 M19.8 4.4 V9 M23 4.4 V9 M26.2 4.4 V9" stroke="${rib}" stroke-width="1.05" stroke-linecap="round"/><path d="M8 2 H42 V4.6 H8 Z" fill="${rib}" opacity=".55"/></g>` +
      `<path d="${SD_SOCK}" fill="none" ${S(2.2)}/><path d="M12 10 H29" fill="none" ${S(1.6)}/>` +
      `<circle cx="16.6" cy="15.2" r="1.45" fill="${INK}"/><circle cx="23.4" cy="15.2" r="1.45" fill="${INK}"/><path d="M18.6 18.4 Q20 19.8 21.4 18.4" fill="none" ${S(1.1)}/>` +
      `<ellipse cx="14.6" cy="18.4" rx="2.1" ry="1.3" fill="#e3b0a8"/><ellipse cx="25.4" cy="18.4" rx="2.1" ry="1.3" fill="#e3b0a8"/></g>`;
  }
  // the corner spot on the floor, its middle at x, its bottom at y
  function corner(id, x, y) {
    const g = (s) => `<g transform="translate(${x} ${y})">${s}</g>`;
    if (id === "boots") {
      const boot = (dx, f, d) => `<g transform="translate(${dx} 0)"><path d="M-8,-46 H10 L11,-18 C11,-14 14,-12 22,-10 C28,-8 28,-2 26,0 H-6 L-8,-6Z" fill="${f}" ${S(2.4)}/><path d="M-6,0 H2 V-6 H-7Z" fill="${d}" ${S(2)}/>` +
        `<path d="M-9,-46 H11 L10,-40 H-8Z" fill="${d}" ${S(2)}/><path d="M-2,-34 C2,-30 2,-24 -2,-20 M4,-34 C0,-30 0,-24 4,-20" fill="none" stroke="#fff1c9" stroke-width="2" stroke-linecap="round"/>` +
        `<circle cx="1" cy="-27" r="2.4" fill="#ff9fb3" ${S(1.4)}/></g>`;
      return g(boot(-14, "#c98d5a", "#8a5a3a") + boot(8, "#e0a874", "#a86c3a"));
    }
    if (id === "fern") {
      let s = `<path d="M-14,0 L-17,-24 H17 L14,0Z" fill="#ff9fb3" ${S(2.4)}/><rect x="-19" y="-29" width="38" height="8" rx="3" fill="#ffc2cf" ${S(2.2)}/>`;
      [[-30, -52], [-18, -66], [0, -72], [18, -66], [30, -52], [-10, -58], [10, -58]].forEach(([fx, fy]) => { s += `<path d="M0,-28 Q${fx * .4},${fy * .7} ${fx},${fy}" fill="none" stroke="#7cc58f" stroke-width="7" stroke-linecap="round"/><path d="M0,-28 Q${fx * .4},${fy * .7} ${fx},${fy}" fill="none" stroke="#9fd68f" stroke-width="3" stroke-linecap="round"/>`; });
      return g(`<g class="rm-anim rm-rustle" style="transform-origin:0px -28px">${s.slice(s.indexOf("<path d=\"M0,-28"))}</g>` + s.slice(0, s.indexOf("<path d=\"M0,-28")));
    }
    if (id === "knit") return g(`<circle cx="16" cy="-12" r="12" fill="#cdb8ef" ${S(2.2)}/><path d="M8,-18 C14,-12 18,-8 26,-6 M8,-6 C14,-14 20,-18 28,-16" fill="none" stroke="#a088d6" stroke-width="1.8"/>` +
      `<path d="M-34,-2 C-30,-12 -6,-14 4,-8 L2,0 C-8,-2 -26,-2 -34,-2Z" fill="#ff9fb3" ${S(2.2)}/><path d="M-28,-4 v-6 M-20,-4 v-8 M-12,-4 v-8 M-4,-4 v-6" stroke="#fffdf8" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M-6,-10 L22,-40 M0,-8 L30,-34" ${S(2.6)}/><circle cx="22" cy="-40" r="3" fill="#ffe08a" ${S(1.6)}/><circle cx="30" cy="-34" r="3" fill="#ffe08a" ${S(1.6)}/><path d="M4,-8 C8,-10 6,-14 10,-16" fill="none" stroke="#cdb8ef" stroke-width="2"/>`);
    if (id === "books") return g(`<rect x="-30" y="-12" width="56" height="12" rx="3" fill="#7fb6e8" ${S(2.2)}/><rect x="-26" y="-24" width="50" height="12" rx="3" fill="#ffd46b" ${S(2.2)}/><rect x="-32" y="-36" width="54" height="12" rx="3" fill="#ff9fb3" ${S(2.2)}/>` +
      `<path d="M20,-12 V0 M18,-24 V-12 M16,-36 V-24" stroke="${INK}" stroke-width="1.6" opacity=".45"/>` + `<g transform="translate(-6 -36)">${heart(0, -6, 1, "#e5747f")}</g>` + `<path d="M8,-36 V-48 L12,-44 L16,-48 V-36" fill="#e5747f" ${S(1.6)}/>`);
    // the Yarn Paws yarn basket
    return g(`<path d="M-26,0 C-26,-20 26,-20 26,0 C26,10 -26,10 -26,0Z" fill="#e0a25a" ${S(2.4)}/>` +
      `<circle cx="-12" cy="-20" r="11" fill="#7fb6e8" ${S(2.2)}/><path d="M-20,-26 C-14,-20 -10,-16 -4,-14 M-18,-16 C-14,-22 -8,-24 -2,-24" fill="none" stroke="#5f97cf" stroke-width="1.8"/>` +
      `<circle cx="10" cy="-22" r="12" fill="#ff9fb3" ${S(2.2)}/><path d="M1,-28 C7,-22 12,-18 19,-16 M2,-17 C8,-24 14,-27 21,-26" fill="none" stroke="#e57d96" stroke-width="1.8"/>` +
      `<path d="M-8,-35 L6,-52 M-2,-33 L14,-48" ${S(2.6)}/><circle cx="6" cy="-52" r="3" fill="#ffe08a" ${S(1.6)}/><circle cx="14" cy="-48" r="3" fill="#ffe08a" ${S(1.6)}/>` +
      `<path d="M-28,-6 C-36,-2 -40,4 -26,6 C-46,10 -76,2 -90,8" fill="none" stroke="#ff9fb3" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M-26,0 C-6,6 10,6 26,0" fill="none" stroke="${C.woodDark}" stroke-width="2"/>`);
  }
  // a Hamster Tubes hamster (its own drawing), its feet at (x, y), w wide; the game's art is loaded as this room's script
  function hamster(o, x, y, w = 46, api) {
    const A = window.ART && typeof window.ART.hamster === "function" ? window.ART : null;
    if (!A) return "";
    // the bow put on in the hamster visit (room-hamster.js) shows here too
    // (the refined visit's own art first, so he looks exactly as he did in the visit)
    const HV = window.COTTAGE2_HAMSTER || window.HAMSTER_VISIT;
    if (api && HV && HV.hamsterArt) return HV.hamsterArt(o, x, y + w * 46 / 62 * .1, w, { bow: api.pick("hambow").id, col: api.pick("hambowc").id });
    const h = w * 46 / 62;
    return A.hamster(w, false, o.k).replace(/<svg class="ham" viewBox="-1 -2 62 46"/, `<svg x="${x - w / 2}" y="${y - h * .9}" width="${w}" height="${h}" viewBox="-1 -2 62 46"`);
  }
  // Hamster Tubes' own little house (its doorway empty: the hamster sits outside)
  function hamHouse(x, y, k) {
    const A = window.ART && typeof window.ART.house === "function" ? window.ART : null;
    if (!A) return "";
    return `<g transform="translate(${x} ${y}) scale(${k}) translate(-20 -32.5)">${A.house("#dcbca0", true, 40 * k).replace(/<g class="hm">[\s\S]*?<\/g>/, "")}</g>`;
  }


  // ---------- refined frames: real mouldings in wood, brass or paint, a light edge (top, left) and a shade edge ----------
  // frame(id, x, y, w, h, inner, nail, k): inner(x, y, w, h) draws the picture; k sizes the moulding
  function frame(id, x, y, w, h, innerFn, nail = true, k = 1) {
    const q = (n) => +(n * k).toFixed(2), m = q(id === "snap" ? 5 : 7);
    const hang = nail ? `<path d="M${x + w / 2 - q(12)},${y + 2} L${x + w / 2},${y - q(12)} L${x + w / 2 + q(12)},${y + 2}" fill="none" stroke="#6a4a34" stroke-width="1.2"/><circle cx="${x + w / 2}" cy="${y - q(12)}" r="${q(2.2)}" fill="#a8823a" ${S(1.2)}/>` : "";
    const shadow = `<rect x="${x + q(3)}" y="${y + q(4)}" width="${w}" height="${h}" rx="${q(2)}" fill="${DIM}" opacity=".14"/>`;
    const pic = innerFn(x + m, y + m, w - 2 * m, h - 2 * m);
    const mould = (base, shade, light) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q(1.5)}" fill="${base}" ${S(1.8 * Math.max(k, .7))}/>` +
      `<path d="M${x + w - q(2)},${y + q(2)} V${y + h - q(2)} H${x + q(2)}" fill="none" stroke="${shade}" stroke-width="${q(3)}"/><path d="M${x + q(2)},${y + h - q(3)} V${y + q(2)} H${x + w - q(3)}" fill="none" stroke="${light}" stroke-width="${q(2)}"/>` +
      pic + `<rect x="${x + m}" y="${y + m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" ${S(1.4)}/>`;
    if (id === "snap") {
      return `<g transform="rotate(-3 ${x + w / 2} ${y + h / 2})">${shadow}<rect x="${x}" y="${y}" width="${w}" height="${h + q(9)}" rx="1" fill="${PAPER}" ${S(1.6)}/>${pic}<rect x="${x + m}" y="${y + m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" ${S(1.2)}/>` +
        `<rect x="${x + w / 2 - q(13)}" y="${y - q(6)}" width="${q(26)}" height="${q(10)}" fill="#c98478" opacity=".75" transform="rotate(5 ${x + w / 2} ${y})"/></g>`;
    }
    if (id === "cameo") {
      const cx = x + w / 2, cy = y + h / 2, cid = R.uid("cam");
      return hang + `<ellipse cx="${cx + q(3)}" cy="${cy + q(4)}" rx="${w / 2}" ry="${h / 2}" fill="${DIM}" opacity=".14"/><ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" fill="#c9a050" ${S(1.8)}/>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2 - q(2.5)}" ry="${h / 2 - q(2.5)}" fill="none" stroke="#a8823a" stroke-width="${q(2)}"/>` +
        `<defs><clipPath id="${cid}"><ellipse cx="${cx}" cy="${cy}" rx="${w / 2 - m}" ry="${h / 2 - m}"/></clipPath></defs><g clip-path="url(#${cid})">${pic}</g>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2 - m}" ry="${h / 2 - m}" fill="none" ${S(1.4)}/><path d="M${cx - q(5)},${y + q(1)} Q${cx},${y - q(5)} ${cx + q(5)},${y + q(1)}" fill="#c9a050" ${S(1.4)}/>`;
    }
    if (id === "ornate") {
      // carved brass: a moulding with a small shell at the top and bead corners
      let s = hang + shadow + mould("#c9a050", "#a8823a", "#e0c27a");
      s += `<path d="M${x + w / 2 - q(8)},${y + q(1)} C${x + w / 2 - q(8)},${y - q(8)} ${x + w / 2 + q(8)},${y - q(8)} ${x + w / 2 + q(8)},${y + q(1)}Z" fill="#c9a050" ${S(1.4)}/><path d="M${x + w / 2},${y} V${y - q(5)} M${x + w / 2 - q(4)},${y} L${x + w / 2 - q(5)},${y - q(4)} M${x + w / 2 + q(4)},${y} L${x + w / 2 + q(5)},${y - q(4)}" stroke="#a8823a" stroke-width="${q(1.2)}"/>`;
      [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([cx, cy]) => { s += `<circle cx="${cx}" cy="${cy}" r="${q(3.2)}" fill="#c9a050" ${S(1.3)}/>`; });
      return s;
    }
    const M = { oak: ["#c48e58", "#a8743f", "#d8a874"], gilt: ["#c9a050", "#a8823a", "#e0c27a"], walnut: ["#8a5a3a", "#6a4430", "#a07050"], sage: ["#a3af8b", "#8f9b78", "#bcc6a6"] }[id] || ["#c48e58", "#a8743f", "#d8a874"];
    return hang + shadow + mould(M[0], M[1], M[2]);
  }

  // ---------- the garland under the beam: a string from x0 to x1, sagging ----------
  function garland(id, x0 = 176, x1 = W + 6, y0 = 18, sag = 9, k = 1) {
    const mid = (x0 + x1) / 2, half = (x1 - x0) / 2, yAt = (x) => y0 + sag * (1 - Math.pow((x - mid) / half, 2));
    const pal = ["#c98478", "#d4a843", "#8fa07a", "#7d97b5", LINEN], str = `M${x0},${y0} Q${mid},${y0 + sag * 2} ${x1},${y0}`;
    let s = id === "leaves" ? `<path d="${str}" fill="none" stroke="#7d8a6a" stroke-width="${2.4 * k}"/>` : `<path d="${str}" fill="none" stroke="#6a4a34" stroke-width="${1.4 * k}"/>`;
    const step = (id === "poms" || id === "leaves" ? 20 : id === "dried" ? 34 : 26) * k, n = Math.floor((x1 - x0 - 10 * k) / step) + 1, first = mid - (n - 1) * step / 2;
    for (let i = 0; i < n; i++) {
      const x = first + i * step, y = yAt(x), f = pal[i % 5], gg = (s2) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})">${s2}</g>`;
      if (id === "stars") s += gg(`<path d="M0,2 V6" stroke="#6a4a34" stroke-width="1"/>` + star(0, 13, 7.5, i % 2 ? "#d4a843" : LINEN).replace(/stroke="[^"]*" stroke-width="1.6"/, `stroke="${INK}" stroke-width="1.3"`));
      else if (id === "poms") s += gg(`<circle cx="0" cy="5" r="5.4" fill="${f}" ${S(1.3)}/><path d="M-2.6,3.4 A3.4,3.4 0 0 1 1.8,2.4" fill="none" stroke="#fff3d6" stroke-opacity=".55" stroke-width="1.4"/>`);
      else if (id === "leaves") s += gg(`<path d="M0,0 c${i % 2 ? 7 : -7},3 ${i % 2 ? 9 : -9},10 ${i % 2 ? 4 : -4},13 c${i % 2 ? -5 : 5},-2 ${i % 2 ? -7 : 7},-8 ${i % 2 ? -4 : 4},-13z" fill="${i % 3 ? "#9aa88a" : "#7d8a6a"}" ${S(1.2)}/>`);
      else if (id === "dried") s += gg(`<path d="M0,0 V6" stroke="#6a4a34" stroke-width="1"/><path d="M-3,6 L0,24 L3,6Z" fill="#c4a263" ${S(1.2)}/><path d="M0,9 C-6,12 -8,20 -6,26 M0,9 C6,12 8,20 6,26 M0,9 V28" fill="none" stroke="#8a8a52" stroke-width="1.3"/>` +
        `<circle cx="-6" cy="27" r="3" fill="${i % 2 ? "#c98478" : "#d4a843"}" ${S(1)}/><circle cx="6" cy="27" r="3" fill="${i % 2 ? "#e6cc96" : "#a99ab8"}" ${S(1)}/><circle cx="0" cy="30" r="3.2" fill="${i % 2 ? "#efe4cc" : "#c98478"}" ${S(1)}/>`);
      else s += gg(`<path d="M-9,-.6 L9,.6 L0,15Z" fill="${f}" ${S(1.3)}/><path d="M-5,2 L5,2.6" stroke="${DIM}" stroke-opacity=".18" stroke-width="1.4"/>`);
    }
    return s;
  }

  // ---------- the rug, flat on the floor in perspective: a trapezoid from (x0..x1 at y0) to (X0..X1 at y1) ----------
  // Every motif is drawn in the rug's own flat space (RW x RD) and mapped onto the floor, so borders, medallions and
  // diamonds all foreshorten correctly. A soft weft texture runs across; linen fringe on both short (left, right) ends.
  function rug(o, api, x0 = 50, x1 = 334, y0 = 532, X0 = 14, X1 = 372, y1 = 602) {
    const cl = api.uid("rc"), RW = 330, RD = 190, B = 26, G = 6;
    const lerp = (a, b, t) => a + (b - a) * t;
    const at = (x, y) => { const u = x / RW, v = y / RD; return [lerp(lerp(x0, x1, u), lerp(X0, X1, u), v), lerp(y0, y1, v)]; };
    const fx = (q) => q.map((n) => n.toFixed(1)).join(",");
    const P = (pts) => "M" + pts.map(([x, y]) => fx(at(x, y))).join(" L") + "Z";
    const rect = (x, y, w, h) => P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
    const ring = (cx, cy, rx, ry, n = 36, lobe = 0) => P(Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, k = 1 + lobe * Math.cos(t * 12); return [cx + rx * k * Math.cos(t), cy + ry * k * Math.sin(t)]; }));
    const dia = (cx, cy, w, h) => P([[cx, cy - h], [cx + w, cy], [cx, cy + h], [cx - w, cy]]);
    // a stepped (kilim) diamond: stair-stepped edges, k steps a side
    const stepD = (cx, cy, w, h, k = 4) => {
      const q = [];
      for (let i = 0; i < k; i++) q.push([i * w / k, -h + i * h / k], [(i + 1) * w / k, -h + i * h / k]);
      q.push([w, 0]);
      const r = q.slice().reverse();
      const all = [...q, ...r.slice(1).map(([x, y]) => [x, -y]), ...q.slice(1).map(([x, y]) => [-x, -y]), ...r.slice(1, -1).map(([x, y]) => [-x, y])];
      return P(all.map(([x, y]) => [cx + x, cy + y]));
    };
    const fill = (d, c, extra = "") => `<path d="${d}" fill="${c}" ${extra}/>`;
    const line = (pts, c, w = 1.4, op = 1) => `<path d="M${pts.map(([x, y]) => fx(at(x, y))).join(" L")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${op}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const leafAt = (x, y, ang, k, c) => { const t = ang * Math.PI / 180, ca = Math.cos(t), sa = Math.sin(t), pt = (a, b) => [x + a * ca - b * sa, y + a * sa + b * ca]; return fill(P([pt(0, 0), pt(4 * k, -3 * k), pt(9 * k, 0), pt(4 * k, 3 * k)]), c); };
    if (o.style === "braided") {
      // a braided oval: seven coils of plaited strands; each coil has slanted strand marks crossing it
      const cx = RW / 2, cy = RD / 2, n = 7, cols = [o.c, o.a, o.b, o.d, o.a, o.c, o.b];
      let s = fill(ring(cx, cy + 6, RW / 2, RD / 2, 48), "#5a3e2a", 'opacity=".16"');
      for (let i = 0; i < n; i++) {
        const f = 1 - i / n, m = Math.round(64 * f) + 10, w = 1 / n;
        s += fill(ring(cx, cy, RW / 2 * f, RD / 2 * f, 48), cols[i], i === 0 ? S(1.8) : `stroke="#3a2a1a" stroke-opacity=".25" stroke-width="1.1"`);
        for (let j = 0; j < m; j++) {
          const t = j / m * Math.PI * 2, t2 = t + Math.PI * 1.4 / m, r1 = f - w * .15, r2 = f - w * .85;
          s += line([[cx + RW / 2 * r1 * Math.cos(t), cy + RD / 2 * r1 * Math.sin(t)], [cx + RW / 2 * r2 * Math.cos(t2), cy + RD / 2 * r2 * Math.sin(t2)]], j % 2 ? "#fff3d6" : "#3a2a1a", 1.7, j % 2 ? .3 : .16);
        }
      }
      return s + fill(ring(cx, cy, RW / 2 * .14, RD / 2 * .14, 24), o.d, `stroke="#3a2a1a" stroke-opacity=".25" stroke-width="1.1"`);
    }
    const shape = P([[0, 0], [RW, 0], [RW, RD], [0, RD]]);
    const field = rect(B + G, B + G, RW - 2 * (B + G), RD - 2 * (B + G));
    let s = fill(P([[-2, 8], [RW + 2, 8], [RW + 2, RD + 5], [-2, RD + 5]]), "#5a3e2a", 'opacity=".16"');
    // fringe on both short ends, linen tassels under the rug's edge
    for (let i = 0; i <= 14; i++) { const y = 6 + i * (RD - 12) / 14, [ax, ay] = at(0, y), [bx, by] = at(RW, y); s += `<path d="M${ax.toFixed(1)},${ay.toFixed(1)} l-7,${(i % 2) * 1.5} M${bx.toFixed(1)},${by.toFixed(1)} l7,${(i % 2) * 1.5}" stroke="${LINEN2}" stroke-width="1.8" stroke-linecap="round"/>`; }
    s += `<defs><clipPath id="${cl}"><path d="${shape}"/></clipPath></defs><g clip-path="url(#${cl})">` + fill(shape, o.d);
    if (o.style === "kilim") {
      // border: cream ground with running rows of small stepped diamonds; an ochre guard stripe; a madder field
      for (let x = 14; x < RW; x += 24) s += fill(stepD(x, B / 2, 7, 8, 3), x % 48 < 24 ? o.b : o.a) + fill(stepD(x, RD - B / 2, 7, 8, 3), x % 48 < 24 ? o.b : o.a);
      for (let y = 46; y < RD - 36; y += 33) s += fill(stepD(B / 2, y, 7, 8, 3), o.b) + fill(stepD(RW - B / 2, y, 7, 8, 3), o.b);
      s += fill(rect(B, B, RW - 2 * B, RD - 2 * B), o.c) + fill(field, o.a);
      // three big stepped guls, each nested twice with a heart, little hooks at the points
      [[RW * .25, o.b, o.c], [RW * .5, o.c, o.b], [RW * .75, o.b, o.c]].forEach(([x, c1, c2]) => {
        s += fill(stepD(x, RD / 2, 38, 50, 5), o.d) + fill(stepD(x, RD / 2, 31, 41, 5), c1) + fill(stepD(x, RD / 2, 19, 26, 4), c2) + fill(stepD(x, RD / 2, 8, 11, 2), o.a);
        [[0, -55], [0, 55], [-43, 0], [43, 0]].forEach(([dx, dy]) => { s += fill(rect(x + dx - 3, RD / 2 + dy - 4, 6, 8), c1); });
      });
      [RW * .375, RW * .625].forEach((x) => [RD * .3, RD * .7].forEach((y) => { s += fill(rect(x - 8, y - 2.5, 16, 5), o.d) + fill(rect(x - 2.5, y - 8, 5, 16), o.d); }));
    } else if (o.style === "persian") {
      // border: madder ground with a cream vine of rosettes, a blue-grey guard; an indigo field
      s += fill(shape, o.b);
      const vp = (h, f, len) => Array.from({ length: Math.round(len / 6) + 1 }, (_, i) => { const t = i * 6, w = Math.sin(t / 22 * Math.PI) * 5; return h ? [t, f + w] : [f + w, t]; });
      s += line(vp(true, B / 2, RW), o.c, 1.6, .9) + line(vp(true, RD - B / 2, RW), o.c, 1.6, .9) + line(vp(false, B / 2, RD), o.c, 1.6, .9) + line(vp(false, RW - B / 2, RD), o.c, 1.6, .9);
      const rosette = (x, y) => fill(dia(x, y, 3, 6), o.c) + fill(dia(x, y, 6, 3), o.c) + fill(dia(x, y, 2, 2), o.a);
      for (let x = 22; x < RW; x += 44) s += rosette(x, B / 2) + rosette(x, RD - B / 2);
      for (let y = 52; y < RD - 40; y += 43) s += rosette(B / 2, y) + rosette(RW - B / 2, y);
      s += fill(rect(B - 2, B - 2, RW - 2 * B + 4, RD - 2 * B + 4), o.d) + fill(field, o.a);
      const cx = RW / 2, cy = RD / 2;
      [[B + G, B + G], [RW - B - G, B + G], [B + G, RD - B - G], [RW - B - G, RD - B - G]].forEach(([x, y]) => { s += fill(ring(x, y, 40, 30, 36, .05), o.c) + fill(ring(x, y, 28, 20, 36), o.b) + fill(ring(x, y, 14, 10, 24), o.d); });
      s += [-1, 1].map((k) => fill(dia(cx + k * 72, cy, 14, 10), o.c) + fill(dia(cx + k * 72, cy, 6, 4), o.b)).join("");
      s += fill(ring(cx, cy, 58, 46, 72, .06), o.c) + fill(ring(cx, cy, 48, 37, 72, .05), o.b) + fill(ring(cx, cy, 34, 26, 48), o.d) + fill(ring(cx, cy, 22, 17, 48, .08), o.c);
      s += [0, 45, 90, 135, 180, 225, 270, 315].map((r) => { const t = r * Math.PI / 180; return fill(P([[cx, cy], [cx + Math.cos(t + .3) * 14, cy + Math.sin(t + .3) * 11], [cx + Math.cos(t) * 20, cy + Math.sin(t) * 15], [cx + Math.cos(t - .3) * 14, cy + Math.sin(t - .3) * 11]]), o.b); }).join("");
      [[96, 60], [96, 130], [234, 60], [234, 130]].forEach(([x, y]) => { s += line([[x - 9, y + 6], [x, y], [x + 9, y + 6]], o.d, 1.6) + fill(dia(x, y - 3, 3, 5), o.d); });
    } else if (o.style === "flatweave") {
      // border: a running sawtooth band; an ochre field with a brown diamond lattice, madder stepped diamonds inside
      s += fill(shape, o.b);
      for (let x = 0; x < RW; x += 16) s += fill(P([[x, B - 4], [x + 8, 6], [x + 16, B - 4]]), o.d) + fill(P([[x, RD - B + 4], [x + 8, RD - 6], [x + 16, RD - B + 4]]), o.d);
      for (let y = 22; y < RD - 30; y += 16) s += fill(P([[B - 4, y], [6, y + 8], [B - 4, y + 16]]), o.d) + fill(P([[RW - B + 4, y], [RW - 6, y + 8], [RW - B + 4, y + 16]]), o.d);
      s += fill(rect(B - 2, B - 2, RW - 2 * B + 4, RD - 2 * B + 4), o.c) + `<g clip-path="url(#${cl}f)">` + fill(field, o.d);
      const cw = 46, ch = 46;
      for (let r = 0; r * ch <= RD; r++) for (let c = -1; c * cw <= RW + cw; c++) {
        const x = c * cw + (r % 2 ? cw / 2 : 0) + B, y = r * ch + B + G;
        s += fill(dia(x, y, cw / 2, ch / 2), "none", `stroke="${o.b}" stroke-width="2.2" stroke-linejoin="round"`) + fill(stepD(x, y, 11, 13, 3), o.a) + fill(dia(x, y, 3.5, 4.5), o.c);
      }
      s += `</g>`;
      s = s.replace(`<defs><clipPath id="${cl}">`, `<defs><clipPath id="${cl}f"><path d="${field}"/></clipPath><clipPath id="${cl}">`);
    } else {
      // oushak: a sage border with a leafy vine, a dusty rose field, an open octagon medallion with a rose
      s += fill(shape, o.c);
      for (let x = 10; x < RW - 10; x += 22) s += line([[x, B / 2 + 4], [x + 11, B / 2 - 4], [x + 22, B / 2 + 4]], o.b, 1.4, .8) + leafAt(x + 11, B / 2 - 4, -30, 1, o.b) + line([[x, RD - B / 2 - 4], [x + 11, RD - B / 2 + 4], [x + 22, RD - B / 2 - 4]], o.b, 1.4, .8) + leafAt(x + 11, RD - B / 2 + 4, 30, 1, o.b);
      for (let y = 34; y < RD - 40; y += 26) s += leafAt(B / 2 - 4, y, 90, 1, o.b) + leafAt(RW - B / 2 + 4, y, 90, 1, o.b);
      s += fill(rect(B - 2, B - 2, RW - 2 * B + 4, RD - 2 * B + 4), o.d) + fill(field, o.a);
      const cx = RW / 2, cy = RD / 2, oct = (r, rr) => P(Array.from({ length: 8 }, (_, i) => { const t = (i + .5) / 8 * Math.PI * 2; return [cx + Math.cos(t) * r, cy + Math.sin(t) * rr]; }));
      s += fill(oct(64, 52), o.b) + fill(oct(54, 43), o.a) + fill(oct(30, 24), o.b);
      s += [0, 90, 180, 270].map((r) => { const t = r * Math.PI / 180; return fill(ring(cx + Math.cos(t) * 9, cy + Math.sin(t) * 7, 9, 7, 20), o.d); }).join("") + fill(ring(cx, cy, 6, 5, 16), o.a) + leafAt(cx + 17, cy + 4, 20, 1.5, o.c) + leafAt(cx - 17, cy - 4, 200, 1.5, o.c);
      [[78, 62], [252, 62], [78, 128], [252, 128]].forEach(([x, y], i) => { s += leafAt(x, y, i * 90 + 20, 1.6, o.c) + leafAt(x, y, i * 90 + 110, 1.6, o.c) + leafAt(x, y, i * 90 + 200, 1.6, o.c) + fill(ring(x, y, 4, 3, 12), o.d); });
    }
    // the weave: a soft weft texture across the whole rug, and a faint shade toward the far (bed) side
    for (let y = 3; y < RD; y += 4.5) s += line([[0, y], [RW, y]], Math.round(y / 4.5) % 2 ? "#3a2a1a" : "#fff3d6", .8, Math.round(y / 4.5) % 2 ? .07 : .09);
    s += fill(rect(0, 0, RW, RD * .2), "#3a2a1a", 'opacity=".06"') + `</g>` + fill(shape, "none", S(1.8));
    return s;
  }

  // the room's wallpaper drawer, shared so the Hamster Visit shows the same wall as the room
  window.COTTAGE2_ROOM = { pattern, WALLS, uid: () => R.uid("hw") };

  // the little cottage for the top bar, in the refined colours
  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M40,12 V4 H47 V18" fill="#a8743f" ${S(2)}/><path d="M6,22 L30,4 L54,22Z" fill="#b8643e" ${S(2.2)}/>` +
    `<rect x="11" y="21" width="38" height="21" rx="1" fill="#ece0c4" ${S(2.2)}/><path d="M25,42 V31 C25,27 35,27 35,31 V42" fill="#8a5a3a" ${S(2)}/><rect x="14.5" y="26" width="7" height="7" rx="1" fill="#cfe3e6" ${S(1.6)}/><rect x="38.5" y="26" width="7" height="7" rx="1" fill="#cfe3e6" ${S(1.6)}/></svg>`;

  // leafy(cx, cy, rx, ry, fill, seed, dark): a far tree or bush as a LEAFY silhouette, never a round blob (Jaime hates
  // circle foliage): an uneven outline of pointed leaf tips, with a few leaf strokes inside in a darker green
  function leafy(cx, cy, rx, ry, fill, seed = 1, dark) {
    const n = Math.max(9, Math.round((rx + ry) / 3)), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, wob = 1 + .12 * Math.sin(i * 2.7 + seed * 1.9) + .06 * Math.cos(i * 5.1 + seed);
      const flat = Math.sin(a) > .55 ? .86 : 1;   // a flatter underside
      pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob * flat]);
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      // dip in between the tips, toward the middle: each tip reads as a pointed leaf
      const ix = mx + (cx - mx) * .16, iy = my + (cy - my) * .16;
      d += ` Q${ix.toFixed(1)},${iy.toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}`;
    }
    let s = `<path d="${d}Z" fill="${fill}"/>`;
    if (dark) for (let i = 0; i < Math.round(n / 3); i++) {
      const a = i * 2.39 + seed, r = .55 * Math.sqrt((i + .5) / (n / 3)), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      s += `<path d="M${x.toFixed(1)},${y.toFixed(1)} q${(rx * .12).toFixed(1)},${(-ry * .14).toFixed(1)} ${(rx * .24).toFixed(1)},${(-ry * .05).toFixed(1)}" fill="none" stroke="${dark}" stroke-width="${Math.max(1, rx / 14).toFixed(1)}" stroke-linecap="round"/>`;
    }
    return s;
  }

  // ---------- small wall things that are not slots (the lived-in wall) ----------
  // a botanical print: a fern frond on old paper
  const botanical = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PAPER}"/><path d="M${x + w / 2},${y + h - 4} C${x + w / 2 - 2},${y + h * .6} ${x + w / 2 + 2},${y + h * .3} ${x + w / 2 + 1},${y + 5}" fill="none" stroke="#6e7a45" stroke-width="1.2"/>` +
    [.25, .38, .5, .62, .74].map((t, i) => `<path d="M${x + w / 2},${y + h * t + 6} q-${7 - i},-2 -${9 - i},-7 M${x + w / 2},${y + h * t + 6} q${7 - i},-2 ${9 - i},-7" fill="none" stroke="#7d8f55" stroke-width="1.8" stroke-linecap="round"/>`).join("") +
    `<path d="M${x + 4},${y + h - 6} H${x + w - 4}" stroke="#a89a84" stroke-width="1"/>`;
  // a little landscape painting: hills, a path, a far tree
  const landscape = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d9e2d6"/><path d="M${x},${y + h * .6} Q${x + w * .3},${y + h * .35} ${x + w * .6},${y + h * .55} T${x + w},${y + h * .45} V${y + h} H${x}Z" fill="#9fbf98"/>` +
    `<path d="M${x},${y + h * .8} Q${x + w * .5},${y + h * .62} ${x + w},${y + h * .78} V${y + h} H${x}Z" fill="#7d9a64"/>${leafy(x + w * .72, y + h * .4, h * .11, h * .12, "#5d7a4a", 3)}<path d="M${x + w * .72},${y + h * .5} v${h * .08}" stroke="#5a4636" stroke-width="1.2"/>`;
  // an oval silhouette (a cut-paper portrait of a little bird)
  const silhouette = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PAPER}"/><path d="M${x + w * .3},${y + h * .7} C${x + w * .25},${y + h * .45} ${x + w * .45},${y + h * .3} ${x + w * .6},${y + h * .38} L${x + w * .78},${y + h * .34} L${x + w * .64},${y + h * .46} C${x + w * .68},${y + h * .62} ${x + w * .55},${y + h * .74} ${x + w * .3},${y + h * .7}Z" fill="#4a4a48"/><path d="M${x + w * .45},${y + h * .72} V${y + h * .82}" stroke="#4a4a48" stroke-width="1.2"/>`;
  // an embroidery hoop with a few stitched flowers
  const hoop = (cx, cy, r) => `<circle cx="${cx + 2}" cy="${cy + 3}" r="${r}" fill="${DIM}" opacity=".12"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${LINEN}" ${S(1.6)}/><circle cx="${cx}" cy="${cy}" r="${r - 2.4}" fill="none" stroke="#c48e58" stroke-width="3"/>` +
    `<rect x="${cx - 3}" y="${cy - r - 5}" width="6" height="6" rx="1.4" fill="#a8743f" ${S(1.2)}/>` +
    `<path d="M${cx - 6},${cy + 8} C${cx - 5},${cy} ${cx - 4},${cy - 4} ${cx - 6},${cy - 7} M${cx + 4},${cy + 8} C${cx + 4},${cy + 2} ${cx + 5},${cy - 1} ${cx + 7},${cy - 3}" fill="none" stroke="#6e9a52" stroke-width="1.3"/>` +
    `<circle cx="${cx - 6}" cy="${cy - 7}" r="3.2" fill="#c98478"/><circle cx="${cx + 7}" cy="${cy - 3}" r="2.8" fill="#d4a843"/><circle cx="${cx}" cy="${cy + 1}" r="2.4" fill="#7d97b5"/>`;

  // ---------- books (strict Picky: real thickness, big page blocks, spine bands) ----------
  // a standing book, its spine toward you: x, the shelf y, w wide, h tall
  const spineBook = (x, y, w, h, f, band = "#e6cc96") => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="1" fill="${f}" ${S(1.3)}/>` +
    `<path d="M${x + 1},${y - h + 3.5} H${x + w - 1} M${x + 1},${y - 3.5} H${x + w - 1}" stroke="${band}" stroke-width="1.3"/><rect x="${x + 1.5}" y="${y - h * .62}" width="${w - 3}" height="${h * .2}" rx=".6" fill="${PAPER}" opacity=".9"/>` +
    `<path d="M${x + w - 1.6},${y - h + 1} V${y - 1}" stroke="${DIM}" stroke-opacity=".18" stroke-width="1.6"/>`;
  // a book lying on its side, seen from the front: cover boards, a big cream page block, the rounded spine at one end, a ribbon
  const flatBook = (x, y, w, h, f, ribbon) => `<path d="M${x + 3},${y - h} H${x + w} V${y} H${x + 3} C${x - 1},${y} ${x - 1},${y - h} ${x + 3},${y - h}Z" fill="${f}" ${S(1.3)}/>` +
    `<rect x="${x + 4}" y="${y - h + 1.8}" width="${w - 5.5}" height="${h - 3.6}" fill="${PAPER}"/>` +
    Array.from({ length: Math.max(1, Math.floor(h / 3) - 1) }, (_, i) => `<path d="M${x + 5},${(y - h + 1.8 + (i + 1) * (h - 3.6) / Math.floor(h / 3)).toFixed(1)} H${x + w - 2}" stroke="#d8cbb0" stroke-width=".8"/>`).join("") +
    `<path d="M${x + 4},${y - h + 1.8} V${y - 1.8}" stroke="${DIM}" stroke-opacity=".2" stroke-width="1.4"/>` + (ribbon ? `<path d="M${x + w - 8},${y - 1} V${y + 6} l2,-1.6 l2,1.6 V${y - 1}" fill="${ribbon}" ${S(.9)}/>` : "");

  function draw(api) {
    const P = (id) => api.pick(id);
    const sh = P("sheets"), st = P("stuffy"), cu = P("curtains"), sn = P("snack"), ph = P("photo"), fr = P("frame");
    const wl = P("wall"), fl = P("floor"), ga = P("garland"), rgo = P("rug"), sk = P("sock"), hm = P("hamster"), co = P("corner"), ht = P("hat"), pc = P("picture"), sf = P("shelfframe");
    const pS = api.uid("sheet"), pT = api.uid("sheett"), pC = api.uid("curt"), pW = api.uid("wall"), cw = api.uid("win"), live = !api.reduced, A = live ? "rm-anim " : "";
    const [o0, o1, o2] = WOOD.oak, [w0, w1, w2] = WOOD.walnut;
    let s = `<defs>${pattern(pS, sh, .9)}${pattern(pT, sh, .9).replace('patternUnits="userSpaceOnUse"', 'patternUnits="userSpaceOnUse" patternTransform="translate(0 438) scale(1 .6)"')}${pattern(pC, cu, .8)}${pattern(pW, wl, 1.1)}<clipPath id="${cw}"><rect x="58" y="76" width="92" height="156"/></clipPath>` +
      `<style>.rm-anim.c2-sway{animation:c2-sway 7s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}.rm-anim.c2-sway.r{animation-delay:-3.5s}` +
      `.rm-anim.c2-bob{animation:c2-bob 3.2s ease-in-out infinite}.rm-anim.rm-rustle{animation:c2-rustle 5s ease-in-out infinite}.rm-steam{animation:c2-steam 3s ease-in-out infinite}` +
      `.rm-anim.c2-swing{animation:c2-swing 7s ease-in-out infinite}.rm-anim.c2-light{animation:c2-light 11s ease-in-out infinite}.rm-anim.c2-leaf{animation:c2-rustle 6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}` +
      `.rm-anim.c2-cloud{animation:c2-cloud 40s linear infinite}` +
      `@keyframes c2-sway{0%,100%{transform:skewX(0)}50%{transform:skewX(1.4deg)}}@keyframes c2-bob{0%,60%,100%{transform:translateY(0)}70%{transform:translateY(-3px)}80%{transform:translateY(0)}}` +
      `@keyframes c2-rustle{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}}@keyframes c2-swing{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}` +
      `@keyframes c2-steam{0%,100%{opacity:.2;transform:translateY(2px)}50%{opacity:.8;transform:translateY(-3px)}}@keyframes c2-light{0%,100%{transform:translateX(0);opacity:1}50%{transform:translateX(6px);opacity:.8}}` +
      `@keyframes c2-cloud{from{transform:translateX(-40px)}to{transform:translateX(120px)}}</style></defs>`;

    // ---------- the wall (tap to change it): wallpaper above oak panelling; a narrow side wall on the left ----------
    s += `<rect data-slot="wall" width="${W}" height="${FLOOR}" fill="url(#${pW})"/>`;
    s += `<path d="M0,0 L22,18 V${FLOOR - 8} L0,${FLOOR + 14}Z" fill="${DIM}" opacity=".16" pointer-events="none"/>`;
    // the far corner shade (away from the window), soft and flat
    s += `<path d="M290,0 H${W} V${FLOOR} H336Z" fill="${DIM}" opacity=".12" pointer-events="none"/>`;
    // oak panelling: a rail, panels with a light edge (left, top) and a shade edge
    let pan = `<rect x="22" y="334" width="${W - 22}" height="${FLOOR - 334}" fill="${o0}"/><rect x="22" y="328" width="${W - 22}" height="8" fill="${o2}" ${S(1.8)}/><path d="M22,336 H${W}" stroke="${o1}" stroke-width="2"/>`;
    for (let x = 34; x < W; x += 72) pan += `<rect x="${x}" y="346" width="60" height="${FLOOR - 364}" fill="none" stroke="${o1}" stroke-width="2.2"/><path d="M${x + 1},${FLOOR - 19} V347 H${x + 59}" fill="none" stroke="${o2}" stroke-width="1.6"/>`;
    s += `<g data-slot="wall">${pan}<rect x="22" y="${FLOOR - 10}" width="${W - 22}" height="10" fill="${w0}"/><path d="M22,${FLOOR - 10} H${W}" stroke="${w2}" stroke-width="1.6"/></g>`;

    // ---------- the floor (tap it): wide planks in two tones, a few grain lines, running toward you ----------
    let fb = `<path d="M22,${FLOOR} H${W} V${H} H0 V${FLOOR + 14}Z" fill="${fl.a}"/>`;
    const vx = (u, y) => 195 + (u - 195) * (1 + (y - FLOOR) / 260);   // floorboard lines fan out toward you
    for (let i = -6; i <= 7; i++) {
      const u = 195 + i * 32, xa = vx(u, FLOOR), xb = vx(u, H), xa2 = vx(u + 32, FLOOR), xb2 = vx(u + 32, H);
      if (i % 2) fb += `<path d="M${xa.toFixed(1)},${FLOOR} L${xb.toFixed(1)},${H} L${xb2.toFixed(1)},${H} L${xa2.toFixed(1)},${FLOOR}Z" fill="${fl.c}" opacity=".45"/>`;
      fb += `<path d="M${xa.toFixed(1)},${FLOOR} L${xb.toFixed(1)},${H}" stroke="${fl.b}" stroke-width="1.6"/>`;
      const jy = FLOOR + 30 + ((i * 47 + 200) % 130);
      fb += `<path d="M${vx(u, jy).toFixed(1)},${jy} L${vx(u + 32, jy).toFixed(1)},${jy}" stroke="${fl.b}" stroke-width="1.4"/>`;
    }
    s += `<g data-slot="floor" data-hop="floor">${fb}<path d="M22,${FLOOR} H${W}" ${S(1.8)}/></g>`;

    // ---------- the ceiling beam, and the garland under it ----------
    s += `<rect x="0" y="0" width="${W}" height="16" fill="${w0}"/><rect x="0" y="12" width="${W}" height="4" fill="${w1}"/><path d="M0,16 H${W}" ${S(1.8)}/>` +
      `<path d="M40,6 H120 M180,8 H260 M300,5 H370" stroke="${w1}" stroke-width="1.4"/>`;
    s += `<g data-slot="garland" data-hop="garland">${garland(ga.id)}<circle cx="176" cy="18" r="2.6" fill="#c9a050" ${S(1.1)}/></g>`;

    // ---------- the window: deep frame, six panes, the view; the sill with a mug and a pot ----------
    s += `<rect x="46" y="64" width="116" height="180" fill="${LINEN}" ${S(2)}/><path d="M48,242 V66 H160" fill="none" stroke="#f8f0de" stroke-width="2.4"/>` +
      `<g clip-path="url(#${cw})"><rect x="58" y="76" width="92" height="156" fill="#cfe3e6"/>` +
      `<rect x="58" y="76" width="92" height="60" fill="#c4dade"/>` +
      // two fluffy clouds, flat lobes with a soft grey underside
      `<g class="${A}c2-cloud">${[[74, 100, 1], [124, 88, .8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-16,4 C-20,4 -20,-3 -14,-3 C-14,-10 -5,-12 -1,-7 C2,-13 12,-12 13,-5 C19,-6 21,3 15,4Z" fill="#f2f5ef"/><path d="M-16,4 C-8,6 8,6 15,4 C12,1 -12,1 -16,4Z" fill="#d6e0dc"/></g>`).join("")}</g>` +
      // far hills in blue-green with a line of far trees, a middle field with furrows, a hedge row and a fence, the near meadow
      `<path d="M58,150 C74,138 92,142 106,146 C120,138 136,136 150,142 V232 H58Z" fill="#a9c3ae"/>` +
      [[64, 147, 5], [72, 145, 4], [114, 142, 5], [122, 140, 6], [131, 139, 4], [142, 141, 5]].map(([x, y, r], i) => leafy(x, y, r, r * 1.1, "#8aab90", i + 3)).join("") +
      `<path d="M58,162 Q88,150 116,158 T150,154 V232 H58Z" fill="#a3bd8a"/>` +
      [168, 175, 183, 192].map((y, i) => `<path d="M58,${y} Q${96 + i * 4},${y - 8 + i} 150,${y - 4}" fill="none" stroke="#8ea874" stroke-width="1.3" opacity=".8"/>`).join("") +
      `<path d="M58,196 C70,190 84,192 96,194 C110,190 130,190 150,193 V202 H58Z" fill="#5f7d4c"/>` +
      Array.from({ length: 12 }, (_, i) => { const x = 60 + i * 8; return `<path d="M${x},196 c2,-4 5,-4 6,0" fill="#6e8f58"/>`; }).join("") +
      `<path d="M58,200 Q100,194 150,198 V232 H58Z" fill="#7d9a64"/>` +
      // the fence along the hedge: posts and two rails, in weathered wood
      `<path d="M58,204 L150,200 M58,210 L150,206" stroke="#c4b294" stroke-width="1.6"/>` + [62, 78, 94, 110, 126, 142].map((x, i) => `<path d="M${x},${212 - i * .7} V${200 - i * .7}" stroke="#a8977a" stroke-width="2.2" stroke-linecap="round"/>`).join("") +
      // a refined tree on the middle field: a trunk that forks into limbs, a layered leafy crown in three tones, its shadow on the grass
      `<ellipse cx="124" cy="190" rx="14" ry="2.4" fill="#3a2a1a" opacity=".18"/><path d="M122,190 C123,182 122,176 124,170 M124,176 C128,172 132,170 134,166 M123,178 C119,174 116,172 114,168" fill="none" stroke="#6a5240" stroke-width="2.6" stroke-linecap="round"/>` +
      leafy(124, 160, 15, 12, "#4f6a40", 5) + leafy(121, 158, 13, 10, "#5d7a4a", 2, "#4f6a40") + leafy(117, 154, 8, 6, "#7a9a5e", 7) + leafy(128, 153, 6, 5, "#7a9a5e", 9) +
      // grass tufts in the near meadow
      [[66, 222], [86, 216], [100, 226], [140, 220]].map(([x, y]) => `<path d="M${x - 3},${y} l1,-5 M${x},${y} V${y - 6} M${x + 3},${y} l-1,-5" stroke="#5f7d4c" stroke-width="1.2" stroke-linecap="round"/>`).join("") +
      `<path d="M58,232 V76 H64 V226 H150 V232Z" fill="${DIM}" opacity=".12"/></g>` +
      `<path d="M150,76 V232 H58" fill="none" stroke="${LINEN2}" stroke-width="5"/><rect x="58" y="76" width="92" height="156" fill="none" ${S(1.8)}/>` +
      `<path d="M104,76 V232 M58,128 H150 M58,180 H150" stroke="${INK}" stroke-width="4.4"/><path d="M104,77 V231 M59,128 H149 M59,180 H149" stroke="${LINEN}" stroke-width="2.4"/>` +
      `<path d="M64,120 L76,84 L84,84 L72,120Z M110,120 L120,92 L125,92 L115,120Z" fill="#f2f6f0" opacity=".55"/>`;
    s += `<rect x="38" y="242" width="132" height="8" fill="${LINEN}" ${S(1.8)}/><rect x="40" y="250" width="128" height="5" fill="${LINEN2}" ${S(1.4)}/>`;
    // on the sill: a dusty blue mug, a terracotta pot with a trailing plant spilling over the edge
    s += `<path d="M66,242 V231 H80 V242Z" fill="#7d97b5" ${S(1.6)}/><ellipse cx="73" cy="231" rx="7" ry="1.8" fill="#5f7a9c" ${S(1.2)}/><path d="M66,236 H80" stroke="#efe4cc" stroke-width="1.6"/><path d="M80,233.5 C87,233 87,241 80,240.5" fill="none" ${S(2.6)}/><path d="M80,233.5 C87,233 87,241 80,240.5" fill="none" stroke="#7d97b5" stroke-width="1.2"/>` +
      `<path d="M126,242 L124,226 H144 L142,242Z" fill="#b87048" ${S(1.6)}/><rect x="122" y="223" width="24" height="5" rx="1" fill="#c98a5a" ${S(1.4)}/>` +
      `<g class="${A}c2-leaf"><path d="M134,224 C128,214 124,210 118,208 M134,224 C138,212 144,208 150,207 M134,224 V210" fill="none" stroke="#5d8a50" stroke-width="1.6"/>` +
      [[118, 208, -30, 1], [150, 207, 30, 1], [134, 208, 0, 1.1], [126, 214, -50, .9], [143, 213, 50, .9], [122, 202, -15, .8], [146, 200, 20, .8], [130, 218, -70, .8], [138, 218, 70, .8]].map(([x, y, r, k], i) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="M0,0 C-6,-3 -6,-10 0,-13 C6,-10 6,-3 0,0Z" fill="${i % 2 ? "#6e9a52" : "#5d8a50"}" ${S(1.1)}/><path d="M0,-1 V-11" stroke="#4f7a45" stroke-width=".9"/></g>`).join("") + `</g>` +
      `<path d="M144,236 C152,244 154,256 150,270 C148,280 152,288 156,294" fill="none" stroke="#5d8a50" stroke-width="1.6"/>` +
      [[150, 252, 40], [151, 268, -30], [152, 284, 30], [156, 294, -10]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0,0 C-4,-3 -4,-8 0,-10 C4,-8 4,-3 0,0Z" fill="#7d9a5a" ${S(1.1)}/></g>`).join("");

    // ---------- the curtains (tap them): a brass rod, two long panels tied back with a tassel ----------
    const panel = (l) => {
      const x0 = l ? 30 : 140, x1 = l ? 66 : 178, tie = 212, tx = l ? 44 : 164;
      const d = l ? `M${x0},56 H${x1} C${x1 - 6},120 ${x1 - 20},180 ${tx + 6},${tie} C${tx + 8},${tie + 30} ${x0 + 22},${tie + 60} ${x0 + 24},304 C${x0 + 14},306 ${x0 + 4},304 ${x0 - 2},300Z`
        : `M${x1},56 H${x0} C${x0 + 6},120 ${x0 + 20},180 ${tx - 6},${tie} C${tx - 8},${tie + 30} ${x1 - 22},${tie + 60} ${x1 - 24},304 C${x1 - 14},306 ${x1 - 4},304 ${x1 + 2},300Z`;
      const fold = l ? `M${x0 + 10},58 C${x0 + 12},120 ${x0 + 14},170 ${tx},${tie} M${x0 + 22},58 C${x0 + 22},110 ${x0 + 20},160 ${tx + 4},${tie - 4} M${tx + 2},${tie + 6} C${x0 + 12},${tie + 40} ${x0 + 12},${tie + 66} ${x0 + 12},300`
        : `M${x1 - 10},58 C${x1 - 12},120 ${x1 - 14},170 ${tx},${tie} M${x1 - 22},58 C${x1 - 22},110 ${x1 - 20},160 ${tx - 4},${tie - 4} M${tx - 2},${tie + 6} C${x1 - 12},${tie + 40} ${x1 - 12},${tie + 66} ${x1 - 12},300`;
      return `<g class="${A}c2-sway${l ? "" : " r"}"><path d="${d}" fill="url(#${pC})" ${S(1.8)}/><path d="${d}" fill="${DIM}" opacity="${l ? .06 : .14}"/>` +
        `<path d="${fold}" fill="none" stroke="${DIM}" stroke-opacity=".22" stroke-width="2"/>` +
        // the tieback wraps the curtain's waist from edge to edge, hooked to the wall on the outer side; the tassel hangs from the hook
        (() => { const a = l ? x0 - 4 : tx - 8, b = l ? tx + 8 : x1 + 4, m = (a + b) / 2, hx = l ? a : b;
          return `<path d="M${a},${tie - 3} Q${m},${tie + 3} ${b},${tie - 3} L${b},${tie + 3} Q${m},${tie + 9} ${a},${tie + 3}Z" fill="#d4a843" ${S(1.4)}/>` +
            `<circle cx="${hx}" cy="${tie}" r="3" fill="#c9a050" ${S(1.2)}/><path d="M${hx},${tie + 3} V${tie + 8}" stroke="#a8823a" stroke-width="1.4"/><path d="M${hx - 3},${tie + 8} L${hx},${tie + 24} L${hx + 3},${tie + 8}Z" fill="#c4a263" ${S(1.1)}/>`; })() + `</g>`;
    };
    s += `<g data-slot="curtains" data-hop="curtains">${panel(true)}${panel(false)}<rect x="22" y="51" width="164" height="5" rx="2.5" fill="#c9a050" ${S(1.6)}/>` +
      `<circle cx="22" cy="53.5" r="5" fill="#c9a050" ${S(1.4)}/><circle cx="186" cy="53.5" r="5" fill="#c9a050" ${S(1.4)}/></g>`;

    // ---------- the wall of mismatched frames ----------
    s += `<g data-slot="photo" data-hop="photo">${frame(fr.id, 196, 66, 64, 78, (x, y, w, h) => photo(ph, api, x, y, w, h))}</g>`;
    s += frame("walnut", 272, 50, 40, 54, botanical) + frame("cameo", 324, 56, 38, 48, silhouette) + hoop(292, 134, 17) +
      frame("gilt", 320, 120, 38, 34, landscape, true, .8);
    // a drawing pinned up with tape, a little crooked
    s += `<g transform="rotate(4 210 172)"><rect x="196" y="156" width="34" height="30" fill="${PAPER}" ${S(1.3)}/><path d="M202,178 Q206,166 212,172 T226,168 M204,170 l4,-6 l4,6 M216,164 a3,3 0 1 0 0.1,0" fill="none" stroke="#7d97b5" stroke-width="1.4" stroke-linecap="round"/>` +
      `<rect x="206" y="152" width="14" height="7" fill="#d4a843" opacity=".7"/></g>`;

    // ---------- the shelf: the glass play tube up to the beam, the hamster house, the hamster, books, the little picture ----------
    s += `<path d="M366,182 V16" stroke="${INK}" stroke-width="12"/><path d="M366,182 V16" stroke="#cfe3e6" stroke-width="8.4"/><path d="M363,176 V20" stroke="#eef4f0" stroke-width="1.6"/>` +
      [40, 100, 160].map((y) => `<rect x="359" y="${y}" width="14" height="5" rx="1" fill="#c9a050" ${S(1.2)}/>`).join("");
    s += contact(310, 216, 70, 3) + `<rect x="238" y="206" width="146" height="6" fill="${w2}" ${S(1.6)}/><rect x="238" y="212" width="146" height="6" fill="${w0}" ${S(1.6)}/>` +
      `<path d="M252,218 V232 C252,236 258,236 262,232 M370,218 V232 C370,236 364,236 360,232" fill="none" stroke="#4a4a48" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<g data-slot="picture" data-hop="picture">${flatBook(238, 206, 42, 8, "#8a5a7a", "#c9a050")}<path d="M254,198 L266,168" stroke="${w1}" stroke-width="2"/>${frame(sf.id, 242, 158, 34, 40, (x, y, w, h) => picture(pc, api, x, y, w, h), false, .5)}</g>`;
    // books: two standing, one lying, a little jar
    s += spineBook(281, 206, 8, 34, "#7d8f55") + spineBook(289, 206, 7, 29, "#b85a4a") + `<g transform="rotate(14 300 206)">${spineBook(297, 206, 7, 30, "#4f6688")}</g>` +
      "";
    s += hamHouse(366, 206, 1.45) + `<rect x="358" y="170" width="16" height="7" rx="1.5" fill="#c9a050" ${S(1.3)}/>` + `<g data-slot="hamster" data-hop="hamster" data-act="hamster"><g class="${A}c2-bob">${hamster(hm, 326, 206, 34, api)}</g></g>`;
    // ivy trailing from the shelf's front edge
    s += `<g class="${A}c2-leaf"><path d="M244,212 C240,228 246,244 240,262 C238,270 242,276 246,282" fill="none" stroke="#5d8a50" stroke-width="1.6"/>` +
      [[242, 224, 30], [245, 240, -30], [240, 256, 40], [244, 272, -20], [246, 282, 10]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0,0 C-5,-2 -6,-8 -1,-11 C3,-8 5,-3 0,0Z" fill="#6e9a52" ${S(1.1)}/></g>`).join("") + `</g>`;

    // a little wall clock under the shelf
    s += `<circle cx="296" cy="262" r="14" fill="${DIM}" opacity=".12" transform="translate(2 3)"/><circle cx="296" cy="262" r="14" fill="${w0}" ${S(1.6)}/><circle cx="296" cy="262" r="10.5" fill="${PAPER}"/>` +
      `<path d="M296,253 V255 M296,269 V271 M287,262 H289 M303,262 H305" stroke="#8a7a68" stroke-width="1.4"/><path d="M296,262 V256 M296,262 L301,265" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
    // a peg rail on the right wall: a cardigan and a cloth bag hanging
    s += `<rect x="336" y="262" width="54" height="7" fill="${w0}" ${S(1.6)}/><circle cx="350" cy="266" r="2.4" fill="#c9a050"/><circle cx="376" cy="266" r="2.4" fill="#c9a050"/>` +
      `<path d="M342,268 C338,290 340,312 336,330 H364 C360,312 362,290 358,268 Z" fill="#8f9a63" ${S(1.6)}/><path d="M343,269 L350,290 L357,269" fill="#7b8653" ${S(1.2)}/><path d="M350,290 V330" stroke="#6a7546" stroke-width="2.4"/>` +
      `<rect x="339" y="312" width="9" height="8" rx="1" fill="#7b8653" ${S(1)}/><path d="M337,325 H363" stroke="#6a7546" stroke-width="2"/><path d="M344,276 C340,296 340,316 338,324" fill="none" stroke="#a4ae78" stroke-width="1.6"/>` +
      `<path d="M370,268 L366,300 H390 V276 C386,270 380,268 376,268" fill="#d9c7a2" ${S(1.6)}/><path d="M371,269 C368,256 384,256 382,269" fill="none" ${S(1.4)}/>${g(378, 288, .5, `<circle r="7" fill="#c98478"/><circle cx="9" cy="3" r="5" fill="#d4a843"/>`)}`;

    // ---------- the rug on the floor, partly under the bed and the nightstand ----------
    s += `<g data-slot="rug" data-hop="rug">${rug(rgo, api)}</g>`;

    // ---------- the bed: headboard against the wall, the foot toward you ----------
    // the posts and the headboard panel (walnut), finials on top
    s += contact(246, 446, 100, 6);
    // the headboard: posts a little taller than the pillows, an arched walnut panel with spindles
    s += `<g data-slot="sheets"><rect x="154" y="350" width="12" height="100" fill="${w0}" ${S(2)}/><rect x="326" y="350" width="12" height="100" fill="${w0}" ${S(2)}/>` +
      `<path d="M156,352 V448 M328,352 V448" stroke="${w2}" stroke-width="2"/>` +
      `<circle cx="160" cy="346" r="7" fill="${w0}" ${S(1.8)}/><circle cx="332" cy="346" r="7" fill="${w0}" ${S(1.8)}/><path d="M156,343 A4,4 0 0 1 162,340 M328,343 A4,4 0 0 1 334,340" fill="none" stroke="${w2}" stroke-width="1.6"/>` +
      `<path d="M166,364 C210,352 282,352 326,364 V414 H166Z" fill="${w0}" ${S(2)}/><path d="M176,369 C214,360 278,360 316,369 V408 H176Z" fill="${w1}"/>` +
      `<path d="M176,369 C214,360 278,360 316,369" fill="none" stroke="${w2}" stroke-width="1.6"/>` +
      [196, 221, 246, 271, 296].map((x) => { const t = x === 246 ? 360 : x === 221 || x === 271 ? 361 : 364; return `<rect x="${x - 4}" y="${t}" width="8" height="${408 - t}" fill="${w0}" ${S(1.2)}/><path d="M${x - 3},${t + 2} V406" stroke="${w2}" stroke-width="1.2"/>`; }).join("") + `</g>`;
    // the pillows, then the quilt: the top lies flat (a trapezoid toward you), the front falls over the edge
    s += `<g data-slot="sheets"><path d="M172,424 C168,400 176,392 196,394 H238 C250,394 252,410 248,426Z" fill="${LINEN}" ${S(1.8)}/><path d="M174,418 C200,424 228,424 248,418 L248,426 H172Z" fill="${LINEN2}"/>` +
      `<path d="M244,426 C240,402 248,392 268,394 H306 C320,394 322,410 318,426Z" fill="#e6dcc4" ${S(1.8)}/><path d="M246,418 C270,424 296,424 318,418 L318,426 H246Z" fill="${LINEN2}"/>` +
      `<path d="M186,404 C200,400 220,400 232,404 M258,404 C272,400 292,400 304,404" fill="none" stroke="${LINEN2}" stroke-width="1.6"/></g>`;
    const top = "M164,438 H328 L358,486 H132Z", front = "M132,486 H358 L362,534 C336,540 312,532 286,538 C258,544 232,534 204,540 C176,545 150,538 128,534Z";
    s += `<g data-slot="sheets" data-hop="sheets"><path d="M160,426 H332 L336,440 H156Z" fill="${LINEN}" ${S(1.6)}/>` +
      `<path d="${top}" fill="url(#${pT})" ${S(2)}/><path d="${front}" fill="url(#${pS})" ${S(2)}/><path d="${front}" fill="${DIM}" opacity=".16"/>` +
      `<path d="M150,488 C148,506 146,522 144,536 M240,488 V538 M318,488 C322,506 326,522 330,535" fill="none" stroke="${DIM}" stroke-opacity=".18" stroke-width="2.4"/>` +
      `<path d="M132,486 H358" ${S(1.6)}/><path d="M164,438 L132,486" stroke="#fff3d6" stroke-opacity=".35" stroke-width="3"/></g>`;
    // the bed frame under the quilt's hem, its legs on the floor
    s += `<path d="M126,548 H366 L372,574 H120Z" fill="${DIM}" opacity=".1"/>` + contact(246, 572, 128, 7) + `<rect x="126" y="534" width="240" height="13" fill="${w0}" ${S(1.8)}/><path d="M128,537 H364" stroke="${w2}" stroke-width="1.4"/>` +
      `<rect x="130" y="547" width="11" height="22" fill="${w1}" ${S(1.6)}/><rect x="351" y="547" width="11" height="22" fill="${w1}" ${S(1.6)}/>`;
    // the plushie on the quilt, by the pillows (Stuffy Sort)
    s += `<ellipse cx="243" cy="468" rx="34" ry="4" fill="#5a3e2a" opacity=".16" pointer-events="none"/>`;
    s += `<g data-slot="stuffy" data-say="stuffy"><g data-hop="stuffy"><svg x="196" y="363" width="94" height="108" viewBox="-34 -50 268 306" overflow="visible">${inner(api.plush(st.id))}</svg></g></g>` +
      `<path d="M220,466 C214,469 208,469 204,467 M266,466 C272,469 278,469 282,467" fill="none" stroke="${DIM}" stroke-opacity=".3" stroke-width="1.6" stroke-linecap="round" pointer-events="none"/>`;
    // the hat on the left bedpost's finial, swinging a little
    s += `<g data-slot="hat" data-hop="hat"><g class="${A}c2-swing" style="transform-origin:160px 344px"><g transform="translate(160 352) rotate(-8) scale(.82)">${mute(hat(ht.id))}</g></g></g>`;

    // ---------- the nightstand under the window: a lamp, the snack, the drawer with a sock ----------
    s += `<g transform="translate(0 -64)">`;
    s += contact(84, 548, 46, 4) + `<rect x="40" y="440" width="88" height="7" fill="${o2}" ${S(1.8)}/><rect x="44" y="447" width="80" height="86" fill="${o0}" ${S(1.8)}/>` +
      `<rect x="44" y="447" width="9" height="86" fill="${o2}" opacity=".5"/><rect x="116" y="447" width="8" height="86" fill="${o1}" opacity=".6"/>` +
      `<rect x="52" y="458" width="62" height="27" fill="${o0}" ${S(1.4)}/><rect x="53" y="455" width="60" height="4" fill="#3a2a1a" opacity=".55"/><circle cx="70" cy="471" r="2.6" fill="#c9a050" ${S(1.1)}/>` +
      `<rect x="52" y="492" width="62" height="34" fill="${DIM}" opacity=".22"/><rect x="52" y="492" width="62" height="34" fill="none" ${S(1.4)}/>` +
      flatBook(56, 526, 50, 9, "#7d8f55", "#b85a4a") + flatBook(60, 517, 42, 8, "#b8643e") + flatBook(57, 509, 36, 7, "#4f6688") +
      `<rect x="46" y="533" width="8" height="12" fill="${o1}" ${S(1.4)}/><rect x="114" y="533" width="8" height="12" fill="${o1}" ${S(1.4)}/>`;
    s += `<ellipse cx="64" cy="439" rx="10" ry="2.6" fill="#a8823a" ${S(1.3)}/><path d="M60,437 C58,432 62,428 62,424 H66 C66,428 70,432 68,437Z" fill="#c9a050" ${S(1.3)}/><path d="M64,424 V400" stroke="#a8823a" stroke-width="2.2"/><ellipse cx="64" cy="412" rx="3" ry="2" fill="#c9a050" ${S(1)}/><path d="M50,402 L54,382 H74 L78,402Z" fill="#d4a843" ${S(1.6)}/>` +
      `<path d="M56,384 L54,400 M62,383 V401 M68,383 V401 M74,384 L76,400" stroke="#b8902e" stroke-width="1.1"/>`;
    s += `<g data-slot="sock" data-hop="sock">${sock(sk, 76, 451, .8)}<path d="M50,451 H116 V456 H50Z" fill="${o0}"/><path d="M50,456 H116" fill="none" ${S(1.4)}/></g>`;
    s += `<g data-slot="snack" data-hop="snack">${mute(snack(sn.id, 100, 441, .82))}</g></g>`;

    // ---------- the slippers, the corner, a tall plant ----------
    // slippers on the floorboards by the nightstand, one a little turned (fully in view, clear of the pill)
    s += contact(26, 515, 16, 2.6) + contact(58, 521, 16, 2.6) + `<g transform="translate(26 510) rotate(-8)"><path d="M-14,1 C-14,-5 -6,-7 4,-7 C12,-7 15,-3 15,1 C15,5 8,6 0,6 C-8,6 -14,5 -14,1Z" fill="#efe4cc" ${S(1.4)}/><path d="M-12,1 C-12,-3 -6,-4 2,-4 C10,-4 13,-2 13,1" fill="none" stroke="#d8cbb0" stroke-width="1.2"/>` +
      `<path d="M0,-6.5 C8,-8 14,-5 15,0 C10,2 4,1 0,-6.5Z" fill="#c98478" ${S(1.3)}/><path d="M4,-6 L10,0 M8,-7 L13,-2" stroke="#a86a5c" stroke-width="1"/></g>` +
      `<g transform="translate(58 516) rotate(10)"><path d="M-14,1 C-14,-5 -6,-7 4,-7 C12,-7 15,-3 15,1 C15,5 8,6 0,6 C-8,6 -14,5 -14,1Z" fill="#efe4cc" ${S(1.4)}/><path d="M-12,1 C-12,-3 -6,-4 2,-4 C10,-4 13,-2 13,1" fill="none" stroke="#d8cbb0" stroke-width="1.2"/>` +
      `<path d="M0,-6.5 C8,-8 14,-5 15,0 C10,2 4,1 0,-6.5Z" fill="#c98478" ${S(1.3)}/><path d="M4,-6 L10,0 M8,-7 L13,-2" stroke="#a86a5c" stroke-width="1"/></g>`;
    // a tall plant in a basket at the right, by the foot of the bed (cropped by the edge)
    s += contact(380, 524, 24, 4) + `<g class="${A}c2-leaf">` + [[352, 360, -24], [372, 340, -8], [392, 350, 10], [364, 400, -36], [398, 396, 30], [382, 372, 4]].map(([x, y, r]) => `<path d="M380,500 Q${(380 + x) / 2},${(500 + y) / 2 + 10} ${x},${y}" fill="none" stroke="#4f7a45" stroke-width="2"/>` +
      `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0,0 C-12,8 -12,30 0,40 C12,30 12,8 0,0Z" fill="${r % 2 ? "#6e9a52" : "#5d8a50"}" ${S(1.4)}/><path d="M0,4 V36" stroke="#4f7a45" stroke-width="1.2"/></g>`).join("") + `</g>` +
      `<path d="M358,522 L362,494 H398 L400,522Z" fill="#c4a263" ${S(1.6)}/><rect x="358" y="490" width="44" height="6" rx="2" fill="#b0904e" ${S(1.4)}/>` +
      [502, 509, 516].map((y, r) => Array.from({ length: 6 }, (_, k) => `<path d="M${360 + k * 7 + (r % 2) * 3.5},${y} h5" stroke="#a8823a" stroke-width="3" stroke-linecap="round"/>`).join("")).join("") + `<path d="M360,522 H400" stroke="#8a6a30" stroke-width="2"/>`;
    // the corner spot: the front left, standing on the floor
    s += contact(50, 576, 30, 4) + `<g data-slot="corner" data-hop="corner">${mute(corner(co.id, 50, 574))}</g>`;

    // ---------- the light shaft from the window: flat warm light, drifting a little ----------
    s += `<g pointer-events="none"><g class="${A}c2-light"><path d="M58,80 L150,76 L330,600 L150,600Z" fill="${SUN}" opacity=".16"/><path d="M80,120 L150,110 L292,600 L190,600Z" fill="${SUN}" opacity=".16"/>` +
      `<path d="M150,566 L300,566 L322,600 L156,600Z" fill="${SUN}" opacity=".14"/></g></g>`;
    return s;
  }

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const swatch = (o, api, k = 1) => { const id = api.uid("sw"); return `<defs>${pattern(id, o, k)}</defs><rect x="6" y="6" width="68" height="68" rx="14" fill="url(#${id})" ${S(2.2)}/>`; };
  const sheetTile = (o, api) => { const id = api.uid("sw"); return `<defs>${pattern(id, o, .8)}</defs><path d="M18,18 H62 L74,52 H6Z" fill="url(#${id})" ${S(2)}/><path d="M6,52 H74 L75,70 H5Z" fill="url(#${id})" ${S(2)}/><path d="M6,52 H74 L75,70 H5Z" fill="${DIM}" opacity=".16"/><path d="M16,12 H64 L66,20 H14Z" fill="${LINEN}" ${S(1.6)}/>`; };
  const plushTile = (o, api) => `<svg x="-2" y="0" width="84" height="80" viewBox="-34 -50 268 306">${inner(api.plush(o.id))}</svg>`;
  const photoTile = (o, api) => frame("oak", 10, 6, 60, 68, (x, y, w, h) => photo(o, api, x, y, w, h), false);
  const frameTile = (o) => frame(o.id, 16, 14, 48, 54, (x, y, w, h) => landscape(x, y, w, h), false);
  const pictureTile = (o, api) => frame(api.pick("shelfframe").id, 16, 12, 48, 56, (x, y, w, h) => picture(o, api, x, y, w, h), false, .7);
  const shelfFrameTile = (o, api) => frame(o.id, 16, 12, 48, 56, (x, y, w, h) => picture(api.pick("picture"), api, x, y, w, h), false, .7);
  const hatTile = (o) => `<g transform="translate(40 46) scale(1.35)">${mute(hat(o.id))}</g>`;
  const garlandTile = (o) => `<rect x="4" y="6" width="72" height="68" rx="12" fill="#b9c4a0" ${S(2)}/><rect x="4" y="6" width="72" height="9" fill="${WOOD.walnut[0]}"/>${garland(o.id, 6, 74, 18, 10, .9)}`;
  const floorTile = (o, api) => { const id = api.uid("fc"); return `<defs><clipPath id="${id}"><rect x="6" y="6" width="68" height="68" rx="12"/></clipPath></defs><g clip-path="url(#${id})"><rect x="6" y="6" width="68" height="68" fill="#b9c4a0"/>` +
    `<rect x="6" y="30" width="68" height="44" fill="${o.a}"/><path d="M26,30 L18,74 M46,30 L48,74 M66,30 L78,74" stroke="${o.b}" stroke-width="2"/><path d="M26,30 L18,74 L48,74 L46,30Z" fill="${o.c}" opacity=".45"/><path d="M30,50 H46 M50,62 H70" stroke="${o.b}" stroke-width="1.6"/><rect x="2" y="25" width="76" height="6" fill="${WOOD.walnut[0]}" ${S(1.6)}/></g>` +
    `<rect x="6" y="6" width="68" height="68" rx="12" fill="none" ${S(2.2)}/>`; };
  const rugTile = (o, api) => rug(o, api, 14, 66, 22, 6, 74, 62);
  const snackTile = (o) => mute(snack(o.id, 40, 66, 1.12));
  const sockTile = (o) => sock(o, 12, 4, 1.7);
  const hamsterTile = (o) => hamster(o, 40, 66, 62);
  const cornerTile = (o) => `<g transform="translate(40 74) scale(${o.id === "fern" ? .82 : .95}) translate(-40 -74)">${mute(corner(o.id, o.id === "yarn" ? 46 : 40, 74))}</g>`;

  R.add({
    id: "cottage2", title: "My Room", sub: "Cottage, refined study", building: "cottage", view: [W, H], mark: MARK,
    needs: ["plush", "pixelpals"], scripts: ["../hamster-tubes/js/art.js?v=20261224r2", "js/room-hamster.js?v=20261226ham1", "js/room-cottage2-hamster.js?v=20261226rf2"], later: ["cast"],
    slots: [
      { id: "sheets", label: "Quilt", options: SHEETS, tile: sheetTile, pickTitle: "Pick your quilt" },
      { id: "stuffy", label: "Stuffy", options: STUFFIES, tile: plushTile, pickTitle: "Who sleeps on your bed?" },
      { id: "hat", label: "Hat", options: HATS, tile: hatTile, pickTitle: "Which hat hangs on the bed?" },
      { id: "wall", label: "Wallpaper", options: WALLS, tile: (o, api) => swatch(o, api, 1) },
      { id: "curtains", label: "Curtains", options: CURTAINS, tile: swatch },
      { id: "garland", label: "Garland", options: GARLANDS, tile: garlandTile },
      { id: "photo", label: "Photo", options: PHOTOS, tile: photoTile, pickTitle: "Whose photo is on the wall?" },
      { id: "frame", label: "Friend Frame", options: FRAMES, tile: frameTile, pickTitle: "Pick your friend's frame" },
      { id: "picture", label: "Shelf Picture", options: PICTURES, tile: pictureTile, pickTitle: "Pick the shelf picture" },
      { id: "shelfframe", label: "Shelf Frame", options: FRAMES, tile: shelfFrameTile, pickTitle: "Pick the shelf picture's frame" },
      { id: "floor", label: "Floor", options: FLOORS, tile: floorTile },
      { id: "rug", label: "Rug", options: RUGS, tile: rugTile },
      { id: "corner", label: "Corner", options: CORNERS, tile: cornerTile, pickTitle: "What sits in the corner?" },
      { id: "snack", label: "Snack", options: SNACKS, tile: snackTile, pickTitle: "Pick your bedtime snack" },
      { id: "sock", label: "Sock", options: SOCKS, tile: sockTile, pickTitle: "Which sock is peeking out?" },
      { id: "hamster", label: "Hamster", options: HAMSTERS, tile: hamsterTile, pickTitle: "Pick your hamster" },
      { id: "hambow", label: "Hamster Bow", hidden: true, options: [{ id: "none", name: "None" }, { id: "tie", name: "Bow Tie" }, { id: "bow", name: "Head Bow" }], tile: () => "" },
      { id: "hambowc", label: "Bow Colour", hidden: true, options: ["rose", "red", "sky", "mint", "butter", "lilac"].map((id) => ({ id, name: id })), tile: () => "" },
    ],
    groups: [
      { id: "bed", label: "Bed", slots: ["sheets", "stuffy", "hat"] },
      { id: "walls", label: "Walls", slots: ["wall", "curtains", "garland", "photo", "frame", "picture", "shelfframe"] },
      { id: "things", label: "Floor and Things", slots: ["floor", "rug", "corner", "snack", "sock", "hamster"] },
    ],
    // the hamster visit: the refined one (room-cottage2-hamster.js, sets window.COTTAGE2_HAMSTER) when it is there,
    // else the Cottage's own (room-hamster.js)
    activities: [{
      id: "hamster", label: (api) => `Visit ${api.pick("hamster").name}`, title: "Hamster Visit", sub: (api) => `with ${api.pick("hamster").name}, in My Room`,
      icon: `<svg viewBox="0 0 24 24"><path d="M12,20 C4,14 3,9 6,6.5 C8.5,4.5 11,5.5 12,8 C13,5.5 15.5,4.5 18,6.5 C21,9 20,14 12,20Z" fill="#c98478" ${S(2)}/></svg>`,
      pin: { x: 36, y: 99 },
      open: (host) => window.COTTAGE2_HAMSTER ? window.COTTAGE2_HAMSTER(host) : window.HAMSTER_VISIT ? window.HAMSTER_VISIT.open(host, host.pick("hamster")) : null,
    }],
    talk: {
      stuffy: (api) => {
        const n = api.pick("stuffy").name, out = ["Mmm... five more minutes.", "This is my favourite spot.", "Did somebody say bedtime story?",
          "I'm keeping the pillow warm for you.", `${n} is all comfy. Thank you!`, "The sun's on the quilt again. Lovely."];
        if (api.pick("stuffy").id === "lion") out.push("Years and years of hugs, and still fluffy!");
        return out;
      },
    },
    draw,
  });
})();
